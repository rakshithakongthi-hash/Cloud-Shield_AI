import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Server,
  Plus,
  Search,
  Edit3,
  Trash2,
  X,
  AlertCircle,
  Loader2,
  ShieldAlert,
  Cpu,
  Network,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import * as serverService from '../services/serverService';
import * as vendorService from '../services/vendorService';
import * as vulnerabilityService from '../services/vulnerabilityService';
import { SIMULATION_LABEL } from '../services/storageHelper';
import ConfirmDialog from '../components/ConfirmDialog';
import Toast from '../components/Toast';

const SERVER_TYPES = ['Web', 'Application', 'Database', 'Cloud'];
const SERVER_STATUSES = ['Online', 'Warning', 'Critical', 'Offline'];

const STATUS_BADGE_STYLES = {
  Online: 'bg-emerald-500/15 text-emerald-300 ring-1 ring-inset ring-emerald-500/30',
  Warning: 'bg-amber-500/15 text-amber-300 ring-1 ring-inset ring-amber-500/30',
  Critical: 'bg-rose-500/15 text-rose-300 ring-1 ring-inset ring-rose-500/30',
  Offline: 'bg-slate-500/15 text-slate-300 ring-1 ring-inset ring-slate-500/30',
};

const SEVERITY_BADGE_STYLES = {
  Critical: 'bg-rose-500/15 text-rose-300 ring-1 ring-inset ring-rose-500/30',
  High: 'bg-amber-500/15 text-amber-300 ring-1 ring-inset ring-amber-500/30',
  Medium: 'bg-blue-500/15 text-blue-300 ring-1 ring-inset ring-blue-500/30',
  Low: 'bg-purple-500/15 text-purple-300 ring-1 ring-inset ring-purple-500/30',
};

function isValidPrivateIp(ip) {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) return false;
  const nums = parts.map((p) => (/^\d+$/.test(p) ? Number(p) : -1));
  if (nums.some((n) => n < 0 || n > 255)) return false;

  const [a, b] = nums;
  // RFC 1918 private ranges: 10.x.x.x, 172.16-31.x.x, 192.168.x.x
  return a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
}

export default function Servers() {
  const { isAdmin } = useAuth();

  const [servers, setServers] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // Search & filters
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Toast
  const [toast, setToast] = useState(null);

  // Add/Edit Modal
  const [modalMode, setModalMode] = useState(null); // 'add' | 'edit' | null
  const [editingServer, setEditingServer] = useState(null);
  const [formState, setFormState] = useState({
    name: '',
    type: 'Web',
    vendorId: '',
    operatingSystem: '',
    softwareVersion: '',
    privateIp: '',
    status: 'Online',
    riskScore: '40',
    lastChecked: '',
    connectedServicesText: '',
  });
  const [formErrors, setFormErrors] = useState({});
  const [formServerError, setFormServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Delete Confirm
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Details Drawer
  const [selectedServer, setSelectedServer] = useState(null);
  const [drawerVulns, setDrawerVulns] = useState([]);
  const [loadingDrawerVulns, setLoadingDrawerVulns] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [serverList, vendorList] = await Promise.all([
        serverService.getServers(),
        vendorService.getVendors(),
      ]);
      setServers(serverList);
      setVendors(vendorList);
    } catch (err) {
      setLoadError(err?.message || 'Failed to load simulated server inventory.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredServers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return servers.filter((srv) => {
      const matchesSearch =
        !q ||
        srv.name.toLowerCase().includes(q) ||
        (srv.vendorName || '').toLowerCase().includes(q) ||
        (srv.operatingSystem || '').toLowerCase().includes(q) ||
        (srv.softwareVersion || '').toLowerCase().includes(q) ||
        (srv.privateIp || '').toLowerCase().includes(q);
      const matchesType = typeFilter === 'All' || srv.type === typeFilter;
      const matchesStatus = statusFilter === 'All' || srv.status === statusFilter;
      return matchesSearch && matchesType && matchesStatus;
    });
  }, [servers, searchTerm, typeFilter, statusFilter]);

  async function openDrawer(server) {
    setSelectedServer(server);
    setLoadingDrawerVulns(true);
    try {
      const list = await vulnerabilityService.getVulnerabilitiesByServer(server.id);
      setDrawerVulns(list);
    } finally {
      setLoadingDrawerVulns(false);
    }
  }

  function openAddModal() {
    if (!isAdmin) return;
    setModalMode('add');
    setEditingServer(null);
    setFormState({
      name: '',
      type: 'Web',
      vendorId: vendors[0]?.id || '',
      operatingSystem: 'Ubuntu 24.04 LTS',
      softwareVersion: '',
      privateIp: '10.24.50.10',
      status: 'Online',
      riskScore: '35',
      lastChecked: new Date().toISOString().slice(0, 16).replace('T', ' '),
      connectedServicesText: '',
    });
    setFormErrors({});
    setFormServerError('');
  }

  function openEditModal(server, e) {
    e?.stopPropagation();
    if (!isAdmin) return;
    setModalMode('edit');
    setEditingServer(server);
    setFormState({
      name: server.name || '',
      type: server.type || 'Web',
      vendorId: server.vendorId || vendors[0]?.id || '',
      operatingSystem: server.operatingSystem || '',
      softwareVersion: server.softwareVersion || '',
      privateIp: server.privateIp || '',
      status: server.status || 'Online',
      riskScore: String(server.riskScore ?? 35),
      lastChecked: (server.lastChecked || '').replace(` (${SIMULATION_LABEL})`, ''),
      connectedServicesText: Array.isArray(server.connectedServices)
        ? server.connectedServices.join(', ')
        : '',
    });
    setFormErrors({});
    setFormServerError('');
  }

  function validateForm() {
    const errors = {};
    if (!formState.name.trim()) {
      errors.name = 'Server name is required.';
    }
    if (!SERVER_TYPES.includes(formState.type)) {
      errors.type = 'Select a valid server type.';
    }
    if (!formState.vendorId.trim()) {
      errors.vendorId = 'Vendor selection is required.';
    }
    if (!formState.operatingSystem.trim()) {
      errors.operatingSystem = 'Operating system is required.';
    }
    if (!formState.softwareVersion.trim()) {
      errors.softwareVersion = 'Software version is required.';
    }
    if (!formState.privateIp.trim()) {
      errors.privateIp = 'Fictional private IP is required.';
    } else if (!isValidPrivateIp(formState.privateIp)) {
      errors.privateIp = 'Use a valid RFC 1918 private IP (10.x.x.x, 172.16-31.x.x, or 192.168.x.x).';
    }
    if (!SERVER_STATUSES.includes(formState.status)) {
      errors.status = 'Select a valid status.';
    }

    const scoreNum = Number(formState.riskScore);
    if (formState.riskScore === '' || Number.isNaN(scoreNum)) {
      errors.riskScore = 'Risk score is required.';
    } else if (scoreNum < 0 || scoreNum > 100) {
      errors.riskScore = 'Risk score must be between 0 and 100.';
    }

    if (!formState.lastChecked.trim()) {
      errors.lastChecked = 'Last checked timestamp is required.';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    if (!isAdmin) return;
    setFormServerError('');

    if (!validateForm()) return;

    const connectedServices = formState.connectedServicesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      name: formState.name.trim(),
      type: formState.type,
      vendorId: formState.vendorId,
      operatingSystem: formState.operatingSystem.trim(),
      softwareVersion: formState.softwareVersion.trim(),
      privateIp: formState.privateIp.trim(),
      status: formState.status,
      riskScore: Number(formState.riskScore),
      lastChecked: formState.lastChecked.trim(),
      connectedServices,
    };

    setSubmitting(true);
    try {
      if (modalMode === 'add') {
        const { server, error } = await serverService.createServer(payload);
        if (error || !server) {
          setFormServerError(error || 'Failed to add server.');
          return;
        }
        await loadData();
        setModalMode(null);
        setToast({ type: 'success', message: `Added server "${server.name}".` });
      } else if (modalMode === 'edit' && editingServer) {
        const { server, error } = await serverService.updateServer(
          editingServer.id,
          payload
        );
        if (error || !server) {
          setFormServerError(error || 'Failed to update server.');
          return;
        }
        await loadData();
        if (selectedServer?.id === server.id) {
          setSelectedServer(server);
        }
        setModalMode(null);
        setToast({ type: 'success', message: `Updated server "${server.name}".` });
      }
    } finally {
      setSubmitting(false);
    }
  }

  function openDeleteConfirm(server, e) {
    e?.stopPropagation();
    if (!isAdmin) return;
    setDeleteTarget(server);
  }

  async function handleConfirmDelete() {
    if (!isAdmin || !deleteTarget) return;
    setDeleting(true);
    try {
      const { error } = await serverService.deleteServer(deleteTarget.id);
      if (error) {
        setToast({ type: 'error', message: error });
        return;
      }
      if (selectedServer?.id === deleteTarget.id) {
        setSelectedServer(null);
      }
      const deletedName = deleteTarget.name;
      setDeleteTarget(null);
      await loadData();
      setToast({ type: 'success', message: `Deleted server "${deletedName}".` });
    } finally {
      setDeleting(false);
    }
  }

  function clearFilters() {
    setSearchTerm('');
    setTypeFilter('All');
    setStatusFilter('All');
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
              Server Monitoring
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-500/30 bg-purple-500/15 px-2.5 py-0.5 text-xs font-semibold text-purple-200">
              <Sparkles className="h-3 w-3 text-purple-300" />
              {SIMULATION_LABEL} Telemetry
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">
            All server metrics, private IPs, and health checks below are {SIMULATION_LABEL}. No real infrastructure is scanned.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          disabled={!isAdmin}
          title={isAdmin ? 'Add a simulated server' : 'Admin only: Analysts cannot add servers'}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2.5 text-xs font-semibold text-white shadow-glow-blue transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Plus className="h-4 w-4" />
          Add Server
        </button>
      </div>

      {/* Filters */}
      <div className="glass-card rounded-2xl p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search servers by name, vendor, OS, version, or IP..."
              className="w-full rounded-xl border border-slate-800 bg-slate-900/80 py-2 pl-9 pr-8 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500/60"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                aria-label="Clear server search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="md:col-span-3">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Filter by server type"
              className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-slate-200 outline-none focus:border-blue-500/60"
            >
              <option value="All">All Server Types</option>
              {SERVER_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by server status"
              className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-slate-200 outline-none focus:border-blue-500/60"
            >
              <option value="All">All Statuses</option>
              {SERVER_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table Card */}
      <div className="glass-card overflow-hidden rounded-2xl">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <Loader2 className="h-7 w-7 animate-spin text-blue-400" />
            <p className="mt-3 text-xs font-medium">Loading simulated servers...</p>
          </div>
        ) : loadError ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <AlertCircle className="h-8 w-8 text-rose-400" />
            <p className="mt-3 text-sm font-semibold text-white">Unable to load servers</p>
            <p className="mt-1 text-xs text-slate-400">{loadError}</p>
            <button
              type="button"
              onClick={loadData}
              className="mt-4 inline-flex items-center gap-2 rounded-xl border border-blue-500/30 bg-blue-500/15 px-4 py-2 text-xs font-semibold text-blue-200 hover:bg-blue-500/25"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        ) : filteredServers.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <Server className="h-9 w-9 text-slate-500" />
            <p className="mt-3 text-sm font-semibold text-white">
              {servers.length === 0 ? 'No servers configured' : 'No matching servers'}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {servers.length === 0
                ? 'Add a simulated server node to monitor infrastructure risk.'
                : 'Adjust your search query or filters to view results.'}
            </p>
            {servers.length > 0 && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-200 hover:border-blue-500/40"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1080px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800/80 bg-slate-900/50 text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="px-5 py-3.5 font-semibold">Server Name</th>
                  <th className="px-4 py-3.5 font-semibold">Type</th>
                  <th className="px-4 py-3.5 font-semibold">Vendor</th>
                  <th className="px-4 py-3.5 font-semibold">Operating System</th>
                  <th className="px-4 py-3.5 font-semibold">Software Version</th>
                  <th className="px-4 py-3.5 font-semibold">Private IP ({SIMULATION_LABEL})</th>
                  <th className="px-4 py-3.5 font-semibold">Status</th>
                  <th className="px-4 py-3.5 font-semibold">Risk Score</th>
                  <th className="px-4 py-3.5 font-semibold">Last Checked</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filteredServers.map((server) => (
                  <tr
                    key={server.id}
                    onClick={() => openDrawer(server)}
                    className="cursor-pointer transition hover:bg-slate-900/60"
                  >
                    <td className="px-5 py-3.5">
                      <div>
                        <p className="font-semibold text-white">{server.name}</p>
                        <p className="text-[10px] text-purple-300/80">
                          {server.dataClassification || SIMULATION_LABEL}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-md border border-indigo-500/25 bg-indigo-500/10 px-2 py-0.5 text-[11px] font-medium text-indigo-200">
                        {server.type}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-blue-300 font-medium">{server.vendorName}</td>
                    <td className="px-4 py-3.5 text-slate-300">{server.operatingSystem}</td>
                    <td className="px-4 py-3.5 text-slate-300">{server.softwareVersion}</td>
                    <td className="px-4 py-3.5 font-mono text-[11px] text-slate-300">
                      {server.privateIp}{' '}
                      <span className="font-sans text-[10px] text-purple-300/75">
                        ({SIMULATION_LABEL})
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          STATUS_BADGE_STYLES[server.status] || STATUS_BADGE_STYLES.Online
                        }`}
                      >
                        {server.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="font-bold text-white tabular-nums">{server.riskScore}</span>
                      <span className="text-slate-500">/100</span>
                    </td>
                    <td className="px-4 py-3.5 text-[11px] text-slate-400">
                      {server.lastChecked}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={(e) => openEditModal(server, e)}
                          disabled={!isAdmin}
                          title={isAdmin ? 'Edit server' : 'Admin only'}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-700/80 bg-slate-900/80 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 transition hover:border-blue-500/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Edit3 className="h-3 w-3 text-blue-400" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={(e) => openDeleteConfirm(server, e)}
                          disabled={!isAdmin}
                          title={isAdmin ? 'Delete server' : 'Admin only'}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-500/25 bg-rose-500/10 px-2.5 py-1.5 text-[11px] font-medium text-rose-300 transition hover:border-rose-500/50 hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Trash2 className="h-3 w-3" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Server Modal */}
      {modalMode && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="glass-card max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl p-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="text-base font-bold text-white">
                {modalMode === 'add' ? 'Add Simulated Server' : `Edit ${editingServer?.name}`}
              </h2>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                aria-label="Close server modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {formServerError && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{formServerError}</span>
              </div>
            )}

            <form onSubmit={handleFormSubmit} noValidate className="mt-4 space-y-3.5">
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Server Name
                  </label>
                  <input
                    type="text"
                    value={formState.name}
                    onChange={(e) => {
                      setFormState((p) => ({ ...p, name: e.target.value }));
                      setFormErrors((p) => ({ ...p, name: '' }));
                    }}
                    placeholder="e.g., Auth-Gateway-01"
                    className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500/60"
                  />
                  {formErrors.name && (
                    <p className="mt-1 text-[11px] text-rose-400">{formErrors.name}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Type
                  </label>
                  <select
                    value={formState.type}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, type: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-white outline-none focus:border-blue-500/60"
                  >
                    {SERVER_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Vendor
                  </label>
                  <select
                    value={formState.vendorId}
                    onChange={(e) => {
                      setFormState((p) => ({ ...p, vendorId: e.target.value }));
                      setFormErrors((p) => ({ ...p, vendorId: '' }));
                    }}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-white outline-none focus:border-blue-500/60"
                  >
                    <option value="">Select vendor...</option>
                    {vendors.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name}
                      </option>
                    ))}
                  </select>
                  {formErrors.vendorId && (
                    <p className="mt-1 text-[11px] text-rose-400">{formErrors.vendorId}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Fictional Private IP ({SIMULATION_LABEL})
                  </label>
                  <input
                    type="text"
                    value={formState.privateIp}
                    onChange={(e) => {
                      setFormState((p) => ({ ...p, privateIp: e.target.value }));
                      setFormErrors((p) => ({ ...p, privateIp: '' }));
                    }}
                    placeholder="10.24.50.10"
                    className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 font-mono text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500/60"
                  />
                  {formErrors.privateIp && (
                    <p className="mt-1 text-[11px] text-rose-400">{formErrors.privateIp}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Operating System
                  </label>
                  <input
                    type="text"
                    value={formState.operatingSystem}
                    onChange={(e) => {
                      setFormState((p) => ({ ...p, operatingSystem: e.target.value }));
                      setFormErrors((p) => ({ ...p, operatingSystem: '' }));
                    }}
                    placeholder="Ubuntu 24.04 LTS"
                    className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500/60"
                  />
                  {formErrors.operatingSystem && (
                    <p className="mt-1 text-[11px] text-rose-400">
                      {formErrors.operatingSystem}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Software Version
                  </label>
                  <input
                    type="text"
                    value={formState.softwareVersion}
                    onChange={(e) => {
                      setFormState((p) => ({ ...p, softwareVersion: e.target.value }));
                      setFormErrors((p) => ({ ...p, softwareVersion: '' }));
                    }}
                    placeholder="Nginx 1.26.2"
                    className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500/60"
                  />
                  {formErrors.softwareVersion && (
                    <p className="mt-1 text-[11px] text-rose-400">
                      {formErrors.softwareVersion}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Status
                  </label>
                  <select
                    value={formState.status}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, status: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-white outline-none focus:border-blue-500/60"
                  >
                    {SERVER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Risk Score (0–100)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={formState.riskScore}
                    onChange={(e) => {
                      setFormState((p) => ({ ...p, riskScore: e.target.value }));
                      setFormErrors((p) => ({ ...p, riskScore: '' }));
                    }}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-white outline-none focus:border-blue-500/60"
                  />
                  {formErrors.riskScore && (
                    <p className="mt-1 text-[11px] text-rose-400">{formErrors.riskScore}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Last Checked
                  </label>
                  <input
                    type="text"
                    value={formState.lastChecked}
                    onChange={(e) => {
                      setFormState((p) => ({ ...p, lastChecked: e.target.value }));
                      setFormErrors((p) => ({ ...p, lastChecked: '' }));
                    }}
                    placeholder="2026-12-02 11:30"
                    className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500/60"
                  />
                  {formErrors.lastChecked && (
                    <p className="mt-1 text-[11px] text-rose-400">{formErrors.lastChecked}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Connected Services (comma-separated)
                </label>
                <input
                  type="text"
                  value={formState.connectedServicesText}
                  onChange={(e) =>
                    setFormState((p) => ({
                      ...p,
                      connectedServicesText: e.target.value,
                    }))
                  }
                  placeholder="CloudFront Edge, Internal Checkout RPC"
                  className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500/60"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  className="rounded-xl border border-slate-800 bg-slate-900/80 px-4 py-2 text-xs font-medium text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2 text-xs font-semibold text-white shadow-glow-blue hover:opacity-95 disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {modalMode === 'add' ? 'Add Server' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Details Drawer */}
      {selectedServer && (
        <div
          className="fixed inset-0 z-40 flex justify-end bg-slate-950/70 backdrop-blur-sm"
          onClick={() => setSelectedServer(null)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col border-l border-indigo-500/20 bg-[#080E20] p-6 shadow-2xl overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-white">{selectedServer.name}</h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      STATUS_BADGE_STYLES[selectedServer.status] || STATUS_BADGE_STYLES.Online
                    }`}
                  >
                    {selectedServer.status}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-400">
                  {selectedServer.type} • {selectedServer.vendorName} • {SIMULATION_LABEL}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedServer(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                aria-label="Close server details drawer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                  <span className="text-[11px] text-slate-400">Risk Score</span>
                  <p className="mt-1 text-xl font-bold text-white tabular-nums">
                    {selectedServer.riskScore}{' '}
                    <span className="text-xs font-normal text-slate-500">/100</span>
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                  <span className="text-[11px] text-slate-400">
                    Private IP ({SIMULATION_LABEL})
                  </span>
                  <p className="mt-1 font-mono text-sm font-semibold text-blue-300">
                    {selectedServer.privateIp}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-slate-400">
                    <Cpu className="h-3.5 w-3.5 text-blue-400" />
                    Operating System
                  </span>
                  <span className="font-medium text-slate-200">
                    {selectedServer.operatingSystem}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Software Version</span>
                  <span className="font-medium text-slate-200">
                    {selectedServer.softwareVersion}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Last Checked</span>
                  <span className="text-slate-300">{selectedServer.lastChecked}</span>
                </div>
              </div>

              <div>
                <h3 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <Network className="h-3.5 w-3.5 text-purple-400" />
                  Connected Services ({selectedServer.connectedServices?.length || 0})
                </h3>
                {selectedServer.connectedServices?.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {selectedServer.connectedServices.map((svc) => (
                      <span
                        key={svc}
                        className="rounded-lg border border-indigo-500/25 bg-indigo-500/10 px-2.5 py-1 text-[11px] font-medium text-indigo-200"
                      >
                        {svc}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1.5 text-slate-400">
                    No connected services recorded ({SIMULATION_LABEL}).
                  </p>
                )}
              </div>

              <div>
                <h3 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />
                  Associated Vulnerabilities ({drawerVulns.length})
                </h3>

                {loadingDrawerVulns ? (
                  <p className="mt-3 text-slate-400">Loading vulnerabilities...</p>
                ) : drawerVulns.length === 0 ? (
                  <div className="mt-3 rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-slate-400">
                    No simulated vulnerabilities linked to this server.
                  </div>
                ) : (
                  <div className="mt-3 space-y-2">
                    {drawerVulns.map((vuln) => (
                      <div
                        key={vuln.id}
                        className="rounded-xl border border-slate-800 bg-slate-900/70 p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-semibold text-blue-300">
                            {vuln.id}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              SEVERITY_BADGE_STYLES[vuln.severity] ||
                              SEVERITY_BADGE_STYLES.Medium
                            }`}
                          >
                            {vuln.severity}
                          </span>
                        </div>
                        <p className="mt-1.5 font-medium text-slate-100">{vuln.title}</p>
                        <p className="mt-1 text-[11px] text-slate-400">
                          Status: {vuln.status} •{' '}
                          {vuln.affectedVendorId
                            ? `Affects Vendor: ${vuln.vendorName}`
                            : 'Host / Product-level finding'}{' '}
                          ({SIMULATION_LABEL})
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Server"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This removes the simulated server record from monitoring.`}
        confirmLabel="Delete Server"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
