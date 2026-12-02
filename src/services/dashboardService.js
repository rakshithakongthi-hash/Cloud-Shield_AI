import { dependencies as seedDependencies } from '../utils/demoData';
import { getVendors } from './vendorService';
import { getServers } from './serverService';
import { getVulnerabilities } from './vulnerabilityService';
import { getAlerts, getRecentActivity } from './alertService';
import { loadCollection } from './storageHelper';

const DEPS_STORAGE_KEY = 'cloudshield_dependencies';

export async function getDashboardData() {
  const [vendors, servers, vulnerabilities, alerts, recentActivity] = await Promise.all([
    getVendors(),
    getServers(),
    getVulnerabilities(),
    getAlerts(),
    getRecentActivity(),
  ]);

  const dependencies = loadCollection(DEPS_STORAGE_KEY, seedDependencies);

  const totalVendors = vendors.length;
  const totalServers = servers.length;
  const totalVulnerabilities = vulnerabilities.length;
  const criticalVulnerabilities = vulnerabilities.filter(
    (v) => v.severity === 'Critical'
  ).length;
  const activeIncidents = alerts.filter((a) => a.status === 'Active').length;
  const connectedDependencies = dependencies.length;

  const avgVendorRisk =
    totalVendors > 0
      ? vendors.reduce((sum, v) => sum + (Number(v.riskScore) || 0), 0) / totalVendors
      : 0;
  const avgServerRisk =
    totalServers > 0
      ? servers.reduce((sum, s) => sum + (Number(s.riskScore) || 0), 0) / totalServers
      : 0;

  const criticalRatioBonus =
    (criticalVulnerabilities / Math.max(1, totalVulnerabilities)) * 25;
  const incidentPressure = activeIncidents * 2.5;

  const overallRiskScore =
    totalVendors === 0 && totalServers === 0
      ? 0
      : Math.min(
          100,
          Math.round(avgVendorRisk * 0.55 + avgServerRisk * 0.3 + criticalRatioBonus + incidentPressure)
        );

  const riskBand =
    overallRiskScore >= 75
      ? 'High Risk'
      : overallRiskScore >= 50
      ? 'Elevated'
      : overallRiskScore >= 30
      ? 'Moderate'
      : 'Low Risk';

  const healthyServers = servers.filter((s) => s.healthStatus === 'Healthy').length;
  const warningServers = servers.filter((s) => s.healthStatus === 'Warning').length;
  const criticalServers = servers.filter((s) => s.healthStatus === 'Critical').length;

  const order = ['Critical', 'High', 'Medium', 'Low'];
  const colors = {
    Critical: '#F43F5E',
    High: '#F59E0B',
    Medium: '#3B82F6',
    Low: '#8B5CF6',
  };

  const severityBreakdown = order.map((severity) => {
    const count = vulnerabilities.filter((v) => v.severity === severity).length;
    return {
      name: severity,
      value: count,
      percentage: totalVulnerabilities
        ? Math.round((count / totalVulnerabilities) * 100)
        : 0,
      color: colors[severity],
    };
  });

  return {
    metrics: {
      totalVendors,
      totalServers,
      totalVulnerabilities,
      criticalVulnerabilities,
      activeIncidents,
      totalAlerts: alerts.length,
      connectedDependencies,
      overallRiskScore,
      riskBand,
      avgVendorRisk: Math.round(avgVendorRisk),
      avgServerRisk: Math.round(avgServerRisk),
      healthyServers,
      warningServers,
      criticalServers,
      enrichedVendors: vendors,
      enrichedServers: servers,
      severityBreakdown,
    },
    alerts,
    recentActivity,
  };
}
