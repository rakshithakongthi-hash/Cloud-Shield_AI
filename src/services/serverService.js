import {
  dependencies,
  servers as seedServers,
  vendors as seedVendors,
  vulnerabilities as seedVulnerabilities,
} from '../utils/demoData';
import {
  SIMULATION_LABEL,
  delay,
  loadCollection,
  requireAdminCaller,
  saveCollection,
} from './storageHelper';

/**
 * Prototype Server Service (localStorage-backed).
 * All server monitoring metrics and IPs are strictly Simulated.
 */

export const SERVERS_STORAGE_KEY = 'cloudshield_servers';
const VENDORS_STORAGE_KEY = 'cloudshield_vendors';
const VULNS_STORAGE_KEY = 'cloudshield_vulnerabilities';
const DEPS_STORAGE_KEY = 'cloudshield_dependencies';

function mapStatusToHealth(status) {
  if (status === 'Online') return 'Healthy';
  if (status === 'Warning') return 'Warning';
  if (status === 'Critical' || status === 'Offline') return 'Critical';
  return 'Warning';
}

function enrichServer(server, allVendors, allVulns, allDeps) {
  const vendor = allVendors.find((v) => v.id === server.vendorId || v.name === server.vendorName);
  const serverVulns = allVulns.filter((v) => v.serverId === server.id);
  const serverDeps = allDeps.filter(
    (d) => d.targetId === server.id || d.sourceId === server.id
  );
  const connectedServices = Array.isArray(server.connectedServices) && server.connectedServices.length > 0
    ? server.connectedServices
    : serverDeps.map((d) => d.relation).filter(Boolean);

  const riskScore = Math.max(0, Math.min(100, Number(server.riskScore) || 0));
  const status = server.status || 'Online';

  return {
    ...server,
    vendorId: vendor?.id || server.vendorId || '',
    vendorName: vendor?.name || server.vendorName || 'Unassigned',
    type: server.type || 'Application',
    status,
    healthStatus: mapStatusToHealth(status),
    riskScore,
    privateIp: server.privateIp || '10.0.0.1',
    lastChecked: server.lastChecked || 'Just now (Simulated)',
    connectedServices,
    vulnerabilityCount: serverVulns.length,
    dependencyCount: serverDeps.length,
    cpuUsage: server.cpuUsage ?? 45,
    memoryUsage: server.memoryUsage ?? 52,
    uptime: status === 'Offline' ? '0.00%' : server.uptime || '99.95%',
    dataClassification: server.dataClassification || SIMULATION_LABEL,
  };
}

export async function getServers() {
  await delay(120);
  const servers = loadCollection(SERVERS_STORAGE_KEY, seedServers);
  const vendors = loadCollection(VENDORS_STORAGE_KEY, seedVendors);
  const vulns = loadCollection(VULNS_STORAGE_KEY, seedVulnerabilities);
  const deps = loadCollection(DEPS_STORAGE_KEY, dependencies);

  return servers.map((srv) => enrichServer(srv, vendors, vulns, deps));
}

export async function getServerById(id) {
  const list = await getServers();
  return list.find((s) => s.id === id) || null;
}

export async function createServer(payload) {
  await delay(200);
  if (!(await requireAdminCaller())) {
    return { server: null, error: 'You do not have permission to add servers.' };
  }

  const name = (payload.name || '').trim();
  const type = (payload.type || '').trim();
  const vendorId = (payload.vendorId || '').trim();
  const operatingSystem = (payload.operatingSystem || '').trim();
  const softwareVersion = (payload.softwareVersion || '').trim();
  const privateIp = (payload.privateIp || '').trim();
  const status = (payload.status || 'Online').trim();
  const riskScore = Number(payload.riskScore);
  const lastChecked = (payload.lastChecked || '').trim();

  if (
    !name ||
    !type ||
    !vendorId ||
    !operatingSystem ||
    !softwareVersion ||
    !privateIp ||
    !lastChecked ||
    Number.isNaN(riskScore)
  ) {
    return { server: null, error: 'Please complete all required server fields.' };
  }

  if (riskScore < 0 || riskScore > 100) {
    return { server: null, error: 'Risk score must be between 0 and 100.' };
  }

  const servers = loadCollection(SERVERS_STORAGE_KEY, seedServers);
  if (servers.some((s) => s.name.toLowerCase() === name.toLowerCase())) {
    return { server: null, error: `A server named "${name}" already exists.` };
  }

  const vendors = loadCollection(VENDORS_STORAGE_KEY, seedVendors);
  const matchedVendor = vendors.find((v) => v.id === vendorId || v.name === vendorId);

  const newServer = {
    id: `srv-${Date.now()}`,
    name,
    type,
    vendorId: matchedVendor?.id || vendorId,
    vendorName: matchedVendor?.name || payload.vendorName || 'Unassigned',
    operatingSystem,
    softwareVersion,
    privateIp,
    ipAddress: `${privateIp} (${SIMULATION_LABEL})`,
    status,
    healthStatus: mapStatusToHealth(status),
    riskScore: Math.round(riskScore),
    lastChecked: lastChecked.includes(SIMULATION_LABEL)
      ? lastChecked
      : `${lastChecked} (${SIMULATION_LABEL})`,
    role: payload.role || `${type} Server Node`,
    environment: payload.environment || 'Production',
    cpuUsage: status === 'Offline' ? 0 : Math.min(95, Math.max(15, Math.round(riskScore * 0.9))),
    memoryUsage: status === 'Offline' ? 0 : Math.min(92, Math.max(20, Math.round(riskScore * 0.85))),
    uptime: status === 'Offline' ? '0.00%' : '99.95%',
    connectedServices: Array.isArray(payload.connectedServices)
      ? payload.connectedServices
      : [],
    dataClassification: SIMULATION_LABEL,
  };

  saveCollection(SERVERS_STORAGE_KEY, [newServer, ...servers]);

  const vulns = loadCollection(VULNS_STORAGE_KEY, seedVulnerabilities);
  const deps = loadCollection(DEPS_STORAGE_KEY, dependencies);
  return { server: enrichServer(newServer, vendors, vulns, deps), error: null };
}

export async function updateServer(id, payload) {
  await delay(200);
  if (!(await requireAdminCaller())) {
    return { server: null, error: 'You do not have permission to edit servers.' };
  }

  const servers = loadCollection(SERVERS_STORAGE_KEY, seedServers);
  const index = servers.findIndex((s) => s.id === id);
  if (index === -1) {
    return { server: null, error: 'Server record not found.' };
  }

  const name = (payload.name || '').trim();
  const type = (payload.type || '').trim();
  const vendorId = (payload.vendorId || '').trim();
  const operatingSystem = (payload.operatingSystem || '').trim();
  const softwareVersion = (payload.softwareVersion || '').trim();
  const privateIp = (payload.privateIp || '').trim();
  const status = (payload.status || 'Online').trim();
  const riskScore = Number(payload.riskScore);
  const lastChecked = (payload.lastChecked || '').trim();

  if (
    !name ||
    !type ||
    !vendorId ||
    !operatingSystem ||
    !softwareVersion ||
    !privateIp ||
    !lastChecked ||
    Number.isNaN(riskScore)
  ) {
    return { server: null, error: 'Please complete all required server fields.' };
  }

  if (riskScore < 0 || riskScore > 100) {
    return { server: null, error: 'Risk score must be between 0 and 100.' };
  }

  if (servers.some((s) => s.id !== id && s.name.toLowerCase() === name.toLowerCase())) {
    return { server: null, error: `Another server named "${name}" already exists.` };
  }

  const vendors = loadCollection(VENDORS_STORAGE_KEY, seedVendors);
  const matchedVendor = vendors.find((v) => v.id === vendorId || v.name === vendorId);
  const existing = servers[index];

  const updated = {
    ...existing,
    name,
    type,
    vendorId: matchedVendor?.id || vendorId,
    vendorName: matchedVendor?.name || existing.vendorName,
    operatingSystem,
    softwareVersion,
    privateIp,
    ipAddress: `${privateIp} (${SIMULATION_LABEL})`,
    status,
    healthStatus: mapStatusToHealth(status),
    riskScore: Math.round(riskScore),
    lastChecked,
    connectedServices: Array.isArray(payload.connectedServices)
      ? payload.connectedServices
      : existing.connectedServices,
  };

  const nextServers = [...servers];
  nextServers[index] = updated;
  saveCollection(SERVERS_STORAGE_KEY, nextServers);

  const vulns = loadCollection(VULNS_STORAGE_KEY, seedVulnerabilities);
  const deps = loadCollection(DEPS_STORAGE_KEY, dependencies);
  return { server: enrichServer(updated, vendors, vulns, deps), error: null };
}

export async function deleteServer(id) {
  await delay(200);
  if (!(await requireAdminCaller())) {
    return { error: 'You do not have permission to delete servers.' };
  }

  const servers = loadCollection(SERVERS_STORAGE_KEY, seedServers);
  if (!servers.some((s) => s.id === id)) {
    return { error: 'Server record not found.' };
  }

  saveCollection(
    SERVERS_STORAGE_KEY,
    servers.filter((s) => s.id !== id)
  );
  return { error: null };
}
