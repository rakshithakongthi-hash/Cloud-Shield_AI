import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Building2,
  Server,
  ShieldAlert,
  AlertTriangle,
  Network,
  Gauge,
  Activity,
  Cpu,
  HardDrive,
  Clock,
  ArrowUpRight,
  CheckCircle2,
  Sparkles,
  Trash2,
  ShieldOff,
  X,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip as RechartsTooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import * as dashboardService from '../services/dashboardService';
import * as alertService from '../services/alertService';
import { DATA_UPDATED_EVENT, SIMULATION_LABEL } from '../services/storageHelper';
import { useAuth } from '../context/AuthContext';

const SEVERITY_BADGE_STYLES = {
  Critical: 'bg-rose-500/15 text-rose-300 ring-1 ring-inset ring-rose-500/30',
  High: 'bg-amber-500/15 text-amber-300 ring-1 ring-inset ring-amber-500/30',
  Medium: 'bg-blue-500/15 text-blue-300 ring-1 ring-inset ring-blue-500/30',
  Low: 'bg-purple-500/15 text-purple-300 ring-1 ring-inset ring-purple-500/30',
};

const ALERT_STATUS_STYLES = {
  Active: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  Monitoring: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  Resolved: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
};

const SERVER_HEALTH_STYLES = {
  Healthy: {
    badge: 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30',
    dot: 'bg-emerald-400',
  },
  Warning: {
    badge: 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30',
    dot: 'bg-amber-400',
  },
  Critical: {
    badge: 'bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/30',
    dot: 'bg-rose-400',
  },
};

function SeverityTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl border border-indigo-500/30 bg-[#0B1124]/95 px-3 py-2 text-xs shadow-xl backdrop-blur-md">
      <p className="font-semibold text-white">{item.name} Severity</p>
      <p className="mt-0.5 text-slate-300">
        {item.value} vulnerabilities ({item.percentage}%)
      </p>
      <p className="mt-0.5 text-[10px] text-purple-300">{SIMULATION_LABEL} Data</p>
    </div>
  );
}

function VendorRiskTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const vendor = payload[0].payload;
  return (
    <div className="rounded-xl border border-indigo-500/30 bg-[#0B1124]/95 px-3.5 py-2.5 text-xs shadow-xl backdrop-blur-md">
      <div className="flex items-center justify-between gap-4">
        <span className="font-semibold text-white">{vendor.name}</span>
        <span className="rounded bg-purple-500/20 px-1.5 py-0.5 text-[10px] font-medium text-purple-300">
          {SIMULATION_LABEL}
        </span>
      </div>
      <p className="mt-1 text-blue-300 font-semibold">Risk Score: {vendor.riskScore} / 100</p>
      <p className="mt-0.5 text-slate-400">
        {vendor.vulnerabilityCount} vendor vulns • {vendor.dependencyCount} links
      </p>
    </div>
  );
}

export default function Dashboard() {
  const { isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [permissionNotice, setPermissionNotice] = useState('');
  const [dashboardState, setDashboardState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    if (location.state?.permissionError) {
      setPermissionNotice(location.state.permissionError);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.pathname, location.state, navigate]);

  const loadDashboard = useCallback(async () => {
    setLoadError('');
    try {
      const data = await dashboardService.getDashboardData();
      setDashboardState(data);
    } catch (err) {
      setLoadError(err?.message || 'Unable to load simulated dashboard telemetry.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
    window.addEventListener(DATA_UPDATED_EVENT, loadDashboard);
    return () => window.removeEventListener(DATA_UPDATED_EVENT, loadDashboard);
  }, [loadDashboard]);

  async function handleDeleteAlert(alertId) {
    if (!isAdmin) return;
    await alertService.deleteAlert(alertId);
    await loadDashboard();
  }

  const metrics = dashboardState?.metrics;
  const alerts = dashboardState?.alerts || [];
  const recentActivity = dashboardState?.recentActivity || [];

  const topRiskyVendors = useMemo(
    () =>
      metrics
        ? [...metrics.enrichedVendors].sort((a, b) => b.riskScore - a.riskScore)
        : [],
    [metrics]
  );

  const vendorChartData = useMemo(
    () =>
      topRiskyVendors.map((v) => ({
        ...v,
        shortName:
          v.name === 'Microsoft Azure'
            ? 'Azure'
            : v.name === 'MongoDB Atlas'
            ? 'MongoDB'
            : v.name,
      })),
    [topRiskyVendors]
  );

  const recentAlerts = useMemo(() => alerts.slice(0, 6), [alerts]);

  if (loading && !metrics) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-slate-400">
        <Loader2 className="h-7 w-7 animate-spin text-blue-400" />
        <p className="mt-3 text-xs font-medium">Calculating simulated risk posture...</p>
      </div>
    );
  }

  if (loadError && !metrics) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <AlertTriangle className="h-8 w-8 text-rose-400" />
        <p className="mt-3 text-sm font-semibold text-white">Failed to load dashboard</p>
        <p className="mt-1 text-xs text-slate-400">{loadError}</p>
        <button
          type="button"
          onClick={loadDashboard}
          className="mt-4 inline-flex items-center gap-2 rounded-xl border border-blue-500/30 bg-blue-500/15 px-4 py-2 text-xs font-semibold text-blue-200"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </button>
      </div>
    );
  }

  const kpiCards = [
    {
      label: 'Total Vendors',
      value: metrics.totalVendors,
      detail: `${metrics.enrichedVendors.filter((v) => v.monitoringStatus === 'At Risk').length} at risk • ${SIMULATION_LABEL}`,
      icon: Building2,
      accent: 'from-blue-500/20 to-indigo-500/10 text-blue-400 border-blue-500/25',
    },
    {
      label: 'Total Servers',
      value: metrics.totalServers,
      detail: `${metrics.healthyServers} healthy, ${metrics.warningServers + metrics.criticalServers} flagged`,
      icon: Server,
      accent: 'from-indigo-500/20 to-purple-500/10 text-indigo-400 border-indigo-500/25',
    },
    {
      label: 'Critical Vulnerabilities',
      value: metrics.criticalVulnerabilities,
      detail: `Out of ${metrics.totalVulnerabilities} simulated findings`,
      icon: ShieldAlert,
      accent: 'from-rose-500/20 to-purple-500/10 text-rose-400 border-rose-500/25',
    },
    {
      label: 'Active Incidents',
      value: metrics.activeIncidents,
      detail: `Of ${metrics.totalAlerts} total simulated alerts`,
      icon: AlertTriangle,
      accent: 'from-amber-500/20 to-rose-500/10 text-amber-400 border-amber-500/25',
    },
    {
      label: 'Connected Dependencies',
      value: metrics.connectedDependencies,
      detail: 'Mapped vendor & server links',
      icon: Network,
      accent: 'from-cyan-500/20 to-blue-500/10 text-cyan-400 border-cyan-500/25',
    },
    {
      label: 'Overall Risk Score',
      value: metrics.overallRiskScore,
      suffix: '/100',
      detail: `${metrics.riskBand} • Calculated`,
      icon: Gauge,
      accent: 'from-purple-500/20 to-blue-500/10 text-purple-300 border-purple-500/25',
    },
  ];

  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (metrics.overallRiskScore / 100) * circumference;

  return (
    <div className="space-y-6">
      {permissionNotice && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs text-rose-200"
        >
          <div className="flex items-center gap-2.5">
            <ShieldOff className="h-4 w-4 shrink-0 text-rose-400" />
            <span className="font-medium">{permissionNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setPermissionNotice('')}
            className="rounded-lg p-1 text-rose-300 hover:bg-rose-500/20 hover:text-white"
            aria-label="Dismiss permission alert"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
              Security Posture Dashboard
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-500/30 bg-purple-500/15 px-2.5 py-0.5 text-xs font-semibold text-purple-200">
              <Sparkles className="h-3 w-3 text-purple-300" />
              {SIMULATION_LABEL} Data
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">
            Unified third-party vendor exposure, server health, and attack surface metrics derived from simulated telemetry.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-xl border border-slate-800 bg-slate-900/75 px-3 py-1.5 text-slate-300">
            Scope: <strong className="text-white">{metrics.totalVendors} Vendors</strong> /{' '}
            <strong className="text-white">{metrics.totalServers} Servers</strong>
          </span>
          <span className="rounded-xl border border-blue-500/25 bg-blue-500/10 px-3 py-1.5 font-medium text-blue-300">
            Status: {SIMULATION_LABEL} Monitoring
          </span>
        </div>
      </div>

      {/* 6 KPI Cards */}
      <section aria-label="Key Performance Indicators" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="glass-card glass-card-hover rounded-2xl p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-medium text-slate-400">{card.label}</span>
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border bg-gradient-to-br ${card.accent}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="text-2xl font-bold tracking-tight text-white tabular-nums sm:text-3xl">
                  {card.value}
                </span>
                {card.suffix && (
                  <span className="text-xs font-medium text-slate-400">{card.suffix}</span>
                )}
              </div>
              <p className="mt-1.5 truncate text-[11px] text-slate-400">{card.detail}</p>
            </div>
          );
        })}
      </section>

      {/* Main Analytics Row */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Large Overall Risk Score Card */}
        <div className="glass-card relative overflow-hidden rounded-2xl p-5 lg:col-span-4">
          <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-purple-600/15 blur-3xl" />
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-white">Overall Risk Score</h2>
              <p className="text-xs text-slate-400">Composite posture ({SIMULATION_LABEL})</p>
            </div>
            <span className="rounded-full border border-amber-500/30 bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-300">
              {metrics.riskBand}
            </span>
          </div>

          <div className="my-5 flex flex-col items-center justify-center">
            <div className="relative flex h-44 w-44 items-center justify-center">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 160 160">
                <defs>
                  <linearGradient id="riskRingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#3B82F6" />
                    <stop offset="50%" stopColor="#8B5CF6" />
                    <stop offset="100%" stopColor="#F43F5E" />
                  </linearGradient>
                </defs>
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke="rgba(148, 163, 184, 0.12)"
                  strokeWidth="12"
                />
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke="url(#riskRingGradient)"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-4xl font-extrabold tracking-tight text-white tabular-nums">
                  {metrics.overallRiskScore}
                </span>
                <span className="text-xs font-medium text-slate-400">out of 100</span>
              </div>
            </div>
          </div>

          <div className="space-y-3 border-t border-slate-800/80 pt-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Avg Vendor Risk</span>
              <span className="font-semibold text-blue-300 tabular-nums">{metrics.avgVendorRisk} / 100</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500"
                style={{ width: `${metrics.avgVendorRisk}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Avg Server Risk</span>
              <span className="font-semibold text-purple-300 tabular-nums">{metrics.avgServerRisk} / 100</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-rose-500"
                style={{ width: `${metrics.avgServerRisk}%` }}
              />
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
              <div className="rounded-xl border border-slate-800/80 bg-slate-900/60 px-3 py-2">
                <span className="block text-[11px] text-slate-400">Critical Vulns</span>
                <span className="font-semibold text-rose-300 tabular-nums">
                  {metrics.criticalVulnerabilities} / {metrics.totalVulnerabilities}
                </span>
              </div>
              <div className="rounded-xl border border-slate-800/80 bg-slate-900/60 px-3 py-2">
                <span className="block text-[11px] text-slate-400">Active Incidents</span>
                <span className="font-semibold text-amber-300 tabular-nums">
                  {metrics.activeIncidents} open
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Vulnerability Severity Donut Chart */}
        <div className="glass-card flex flex-col rounded-2xl p-5 lg:col-span-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-white">Vulnerability Severity</h2>
              <p className="text-xs text-slate-400">
                {metrics.totalVulnerabilities} findings • {SIMULATION_LABEL}
              </p>
            </div>
            <span className="rounded-lg bg-blue-500/15 px-2 py-1 text-[11px] font-medium text-blue-300">
              Donut Breakdown
            </span>
          </div>

          <div className="relative mt-2 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={metrics.severityBreakdown}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={84}
                  paddingAngle={4}
                  stroke="rgba(10, 15, 31, 0.9)"
                  strokeWidth={2}
                >
                  {metrics.severityBreakdown.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip content={<SeverityTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-white tabular-nums">
                {metrics.totalVulnerabilities}
              </span>
              <span className="text-[11px] text-slate-400">Simulated</span>
            </div>
          </div>

          <div className="mt-auto grid grid-cols-2 gap-2.5 pt-3">
            {metrics.severityBreakdown.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-900/60 px-3 py-2 text-xs"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-slate-300">{item.name}</span>
                </div>
                <span className="font-semibold text-white tabular-nums">
                  {item.value}{' '}
                  <span className="text-[10px] font-normal text-slate-400">
                    ({item.percentage}%)
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Vendor Risk Bar Chart */}
        <div className="glass-card flex flex-col rounded-2xl p-5 lg:col-span-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-white">Vendor Risk Comparison</h2>
              <p className="text-xs text-slate-400">
                All {metrics.totalVendors} monitored vendors ({SIMULATION_LABEL})
              </p>
            </div>
            <span className="rounded-lg bg-purple-500/15 px-2 py-1 text-[11px] font-medium text-purple-300">
              Score 0–100
            </span>
          </div>

          <div className="mt-4 h-72 w-full flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={vendorChartData}
                margin={{ top: 10, right: 8, left: -20, bottom: 8 }}
              >
                <defs>
                  <linearGradient id="vendorBarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8B5CF6" />
                    <stop offset="100%" stopColor="#3B82F6" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.1)" vertical={false} />
                <XAxis
                  dataKey="shortName"
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  axisLine={{ stroke: 'rgba(148, 163, 184, 0.15)' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <RechartsTooltip
                  cursor={{ fill: 'rgba(59, 130, 246, 0.08)' }}
                  content={<VendorRiskTooltip />}
                />
                <Bar
                  dataKey="riskScore"
                  fill="url(#vendorBarGrad)"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={38}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Operational Lists */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Top Risky Vendors */}
        <div className="glass-card rounded-2xl p-5 xl:col-span-4">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-white">Top Risky Vendors</h2>
              <p className="text-xs text-slate-400">Ranked by risk score ({SIMULATION_LABEL})</p>
            </div>
            <span className="text-xs font-medium text-blue-400">
              {topRiskyVendors.length} total
            </span>
          </div>

          <div className="space-y-3">
            {topRiskyVendors.map((vendor, idx) => {
              const barColor =
                vendor.riskScore >= 80
                  ? 'from-rose-500 to-amber-500'
                  : vendor.riskScore >= 65
                  ? 'from-amber-500 to-purple-500'
                  : 'from-blue-500 to-purple-500';
              return (
                <div
                  key={vendor.id}
                  className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-3 transition hover:border-blue-500/30"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-[11px] font-bold text-slate-300">
                        #{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">{vendor.name}</p>
                        <p className="truncate text-[11px] text-slate-400">{vendor.serviceType}</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-sm font-bold text-white tabular-nums">
                        {vendor.riskScore}
                      </span>
                      <span className="text-[11px] text-slate-500">/100</span>
                    </div>
                  </div>

                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${barColor}`}
                      style={{ width: `${vendor.riskScore}%` }}
                    />
                  </div>

                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                    <span>
                      {vendor.vulnerabilityCount} vendor vulns • {vendor.dependencyCount} links
                    </span>
                    <span className="text-purple-300">{vendor.monitoringStatus}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Server Health */}
        <div className="glass-card rounded-2xl p-5 xl:col-span-4">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-white">Server Health</h2>
              <p className="text-xs text-slate-400">
                {metrics.totalServers} infrastructure nodes ({SIMULATION_LABEL})
              </p>
            </div>
            <span className="rounded-lg bg-emerald-500/10 px-2 py-1 text-[11px] font-medium text-emerald-300">
              {metrics.healthyServers} Healthy
            </span>
          </div>

          <div className="space-y-3">
            {metrics.enrichedServers.map((server) => {
              const healthStyle =
                SERVER_HEALTH_STYLES[server.healthStatus] || SERVER_HEALTH_STYLES.Healthy;
              return (
                <div
                  key={server.id}
                  className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-3 transition hover:border-indigo-500/30"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`h-2 w-2 rounded-full ${healthStyle.dot}`} />
                        <p className="truncate text-sm font-semibold text-white">{server.name}</p>
                      </div>
                      <p className="mt-0.5 truncate text-[11px] text-slate-400">
                        {server.type} • {server.vendorName}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${healthStyle.badge}`}
                    >
                      {server.status}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2.5 text-[11px]">
                    <div>
                      <div className="mb-1 flex items-center justify-between text-slate-400">
                        <span className="flex items-center gap-1">
                          <Cpu className="h-3 w-3 text-blue-400" /> CPU
                        </span>
                        <span className="font-medium text-slate-200 tabular-nums">
                          {server.cpuUsage}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-blue-500"
                          style={{ width: `${server.cpuUsage}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="mb-1 flex items-center justify-between text-slate-400">
                        <span className="flex items-center gap-1">
                          <HardDrive className="h-3 w-3 text-purple-400" /> Memory
                        </span>
                        <span className="font-medium text-slate-200 tabular-nums">
                          {server.memoryUsage}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-purple-500"
                          style={{ width: `${server.memoryUsage}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-400">
                    <span>Uptime: {server.uptime}</span>
                    <span>
                      Risk: <strong className="text-slate-200">{server.riskScore}</strong> •{' '}
                      {server.vulnerabilityCount} vulns
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Alerts */}
        <div className="glass-card rounded-2xl p-5 xl:col-span-4">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-white">Recent Security Alerts</h2>
              <p className="text-xs text-slate-400">
                Showing {recentAlerts.length} of {metrics.totalAlerts} simulated alerts
              </p>
            </div>
            <span className="rounded-lg bg-rose-500/15 px-2 py-1 text-[11px] font-semibold text-rose-300">
              {metrics.activeIncidents} Active
            </span>
          </div>

          <div className="space-y-2.5">
            {recentAlerts.map((alert) => (
              <div
                key={alert.id}
                className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-3 transition hover:border-purple-500/30"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                        SEVERITY_BADGE_STYLES[alert.severity] || SEVERITY_BADGE_STYLES.Medium
                      }`}
                    >
                      {alert.severity}
                    </span>
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[10px] font-medium ${
                        ALERT_STATUS_STYLES[alert.status] || ALERT_STATUS_STYLES.Monitoring
                      }`}
                    >
                      {alert.status}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-500">{alert.timestamp}</span>
                </div>

                <p className="mt-2 text-xs font-semibold text-slate-100">{alert.title}</p>
                <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-400">
                  {alert.description}
                </p>

                <div className="mt-2 flex items-center justify-between gap-2 text-[10px] text-slate-400">
                  <span className="truncate font-medium text-blue-300">
                    {alert.vendorName} → {alert.serverName}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-purple-300/80">{alert.dataClassification}</span>
                    <button
                      type="button"
                      onClick={() => handleDeleteAlert(alert.id)}
                      disabled={!isAdmin}
                      title={
                        isAdmin
                          ? 'Delete simulated alert'
                          : 'Read-only: Admins only can delete alerts'
                      }
                      className="inline-flex items-center gap-1 rounded-md border border-rose-500/25 bg-rose-500/10 px-1.5 py-0.5 text-[10px] font-medium text-rose-300 transition hover:border-rose-500/50 hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Trash2 className="h-2.5 w-2.5" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Simulated Activity Feed */}
      <section className="glass-card rounded-2xl p-5">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400 ring-1 ring-blue-500/25">
              <Activity className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">Recent Activity Log</h2>
              <p className="text-xs text-slate-400">
                Latest automated telemetry & posture events ({SIMULATION_LABEL})
              </p>
            </div>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900/75 px-3 py-1 text-[11px] text-slate-300">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            {recentActivity.length} simulated events recorded
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {recentActivity.map((event) => (
            <div
              key={event.id}
              className="flex flex-col justify-between rounded-xl border border-slate-800/80 bg-slate-900/55 p-3.5 transition hover:border-blue-500/30"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-indigo-500/15 px-2 py-0.5 text-[10px] font-semibold text-indigo-300 ring-1 ring-indigo-500/25">
                    {event.category}
                  </span>
                  <span className="flex items-center gap-1 text-[11px] text-slate-500">
                    <Clock className="h-3 w-3" />
                    {event.timestamp}
                  </span>
                </div>
                <p className="mt-2 text-xs font-medium leading-relaxed text-slate-100">
                  {event.action}
                </p>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-slate-800/70 pt-2 text-[11px] text-slate-400">
                <span className="truncate">{event.actor}</span>
                <span className="inline-flex items-center gap-0.5 text-blue-300 shrink-0">
                  {event.target}
                  <ArrowUpRight className="h-3 w-3" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
