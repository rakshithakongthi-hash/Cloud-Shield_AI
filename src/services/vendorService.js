import { dependencies, vendors as seedVendors, vulnerabilities as seedVulnerabilities } from '../utils/demoData';
import {
  SIMULATION_LABEL,
  delay,
  getRiskLevelFromScore,
  loadCollection,
  requireAdminCaller,
  saveCollection,
} from './storageHelper';

/**
 * Prototype Vendor Service (localStorage-backed).
 * Designed to be replaced cleanly by Supabase queries without changing page components.
 */

export const VENDORS_STORAGE_KEY = 'cloudshield_vendors';
const VULNS_STORAGE_KEY = 'cloudshield_vulnerabilities';
const DEPS_STORAGE_KEY = 'cloudshield_dependencies';

function enrichVendor(vendor, allVulns, allDeps) {
  // Only count/associate vulnerabilities whose affectedVendorId explicitly matches this vendor
  const vendorVulns = allVulns.filter(
    (v) => Boolean(v.affectedVendorId) && v.affectedVendorId === vendor.id
  );
  const vendorDeps = allDeps.filter(
    (d) => d.sourceId === vendor.id || d.targetId === vendor.id
  );
  const connectedApps = Array.isArray(vendor.connectedApplications)
    ? vendor.connectedApplications
    : vendorDeps.map((d) => d.targetName).filter(Boolean);

  const riskScore = Math.max(0, Math.min(100, Number(vendor.riskScore) || 0));

  return {
    ...vendor,
    riskScore,
    riskLevel: getRiskLevelFromScore(riskScore),
    serviceType: vendor.serviceType || vendor.category || 'Cloud Service',
    monitoringStatus: vendor.monitoringStatus || vendor.status || 'Active',
    lastReviewedDate: vendor.lastReviewedDate || '2026-12-01',
    connectedApplications: connectedApps,
    vulnerabilityCount: vendorVulns.length,
    dependencyCount: vendorDeps.length,
    dataClassification: vendor.dataClassification || SIMULATION_LABEL,
  };
}

export async function getVendors() {
  await delay(120);
  const vendors = loadCollection(VENDORS_STORAGE_KEY, seedVendors);
  const vulns = loadCollection(VULNS_STORAGE_KEY, seedVulnerabilities);
  const deps = loadCollection(DEPS_STORAGE_KEY, dependencies);

  return vendors.map((vendor) => enrichVendor(vendor, vulns, deps));
}

export async function getVendorById(id) {
  const list = await getVendors();
  return list.find((v) => v.id === id) || null;
}

export async function createVendor(payload) {
  await delay(200);
  if (!(await requireAdminCaller())) {
    return { vendor: null, error: 'You do not have permission to add vendors.' };
  }

  const name = (payload.name || '').trim();
  const serviceType = (payload.serviceType || '').trim();
  const website = (payload.website || '').trim();
  const riskScore = Number(payload.riskScore);
  const monitoringStatus = (payload.monitoringStatus || 'Active').trim();
  const lastReviewedDate = (payload.lastReviewedDate || '').trim();
  const description = (payload.description || '').trim();

  if (!name || !serviceType || !website || !lastReviewedDate || Number.isNaN(riskScore)) {
    return { vendor: null, error: 'Please complete all required vendor fields.' };
  }

  if (riskScore < 0 || riskScore > 100) {
    return { vendor: null, error: 'Risk score must be between 0 and 100.' };
  }

  const vendors = loadCollection(VENDORS_STORAGE_KEY, seedVendors);
  if (vendors.some((v) => v.name.toLowerCase() === name.toLowerCase())) {
    return { vendor: null, error: `A vendor named "${name}" already exists.` };
  }

  const newVendor = {
    id: `vendor-${Date.now()}`,
    name,
    serviceType,
    category: serviceType,
    website,
    riskScore: Math.round(riskScore),
    riskLevel: getRiskLevelFromScore(riskScore),
    monitoringStatus,
    status: monitoringStatus,
    lastReviewedDate,
    description: description || `${name} third-party service integration (${SIMULATION_LABEL}).`,
    connectedApplications: Array.isArray(payload.connectedApplications)
      ? payload.connectedApplications
      : [],
    tier: riskScore >= 75 ? 'Tier 1 — Critical' : 'Tier 2 — High',
    uptime: '99.95%',
    dataClassification: SIMULATION_LABEL,
  };

  saveCollection(VENDORS_STORAGE_KEY, [newVendor, ...vendors]);

  const vulns = loadCollection(VULNS_STORAGE_KEY, seedVulnerabilities);
  const deps = loadCollection(DEPS_STORAGE_KEY, dependencies);
  return { vendor: enrichVendor(newVendor, vulns, deps), error: null };
}

export async function updateVendor(id, payload) {
  await delay(200);
  if (!(await requireAdminCaller())) {
    return { vendor: null, error: 'You do not have permission to edit vendors.' };
  }

  const vendors = loadCollection(VENDORS_STORAGE_KEY, seedVendors);
  const index = vendors.findIndex((v) => v.id === id);
  if (index === -1) {
    return { vendor: null, error: 'Vendor record not found.' };
  }

  const name = (payload.name || '').trim();
  const serviceType = (payload.serviceType || '').trim();
  const website = (payload.website || '').trim();
  const riskScore = Number(payload.riskScore);
  const monitoringStatus = (payload.monitoringStatus || 'Active').trim();
  const lastReviewedDate = (payload.lastReviewedDate || '').trim();
  const description = (payload.description || '').trim();

  if (!name || !serviceType || !website || !lastReviewedDate || Number.isNaN(riskScore)) {
    return { vendor: null, error: 'Please complete all required vendor fields.' };
  }

  if (riskScore < 0 || riskScore > 100) {
    return { vendor: null, error: 'Risk score must be between 0 and 100.' };
  }

  if (vendors.some((v) => v.id !== id && v.name.toLowerCase() === name.toLowerCase())) {
    return { vendor: null, error: `Another vendor named "${name}" already exists.` };
  }

  const existing = vendors[index];
  const updated = {
    ...existing,
    name,
    serviceType,
    category: serviceType,
    website,
    riskScore: Math.round(riskScore),
    riskLevel: getRiskLevelFromScore(riskScore),
    monitoringStatus,
    status: monitoringStatus,
    lastReviewedDate,
    description: description || existing.description,
    connectedApplications: Array.isArray(payload.connectedApplications)
      ? payload.connectedApplications
      : existing.connectedApplications,
  };

  const nextVendors = [...vendors];
  nextVendors[index] = updated;
  saveCollection(VENDORS_STORAGE_KEY, nextVendors);

  const vulns = loadCollection(VULNS_STORAGE_KEY, seedVulnerabilities);
  const deps = loadCollection(DEPS_STORAGE_KEY, dependencies);
  return { vendor: enrichVendor(updated, vulns, deps), error: null };
}

export async function deleteVendor(id) {
  await delay(200);
  if (!(await requireAdminCaller())) {
    return { error: 'You do not have permission to delete vendors.' };
  }

  const vendors = loadCollection(VENDORS_STORAGE_KEY, seedVendors);
  if (!vendors.some((v) => v.id === id)) {
    return { error: 'Vendor record not found.' };
  }

  saveCollection(
    VENDORS_STORAGE_KEY,
    vendors.filter((v) => v.id !== id)
  );
  return { error: null };
}
