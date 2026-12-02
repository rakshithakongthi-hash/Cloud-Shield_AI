import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Plus,
  Search,
  ExternalLink,
  Edit3,
  Trash2,
  X,
  AlertCircle,
  Loader2,
  ShieldAlert,
  Layers,
  Network,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import * as vendorService from '../services/vendorService';
import * as vulnerabilityService from '../services/vulnerabilityService';
import { SIMULATION_LABEL } from '../services/storageHelper';
import ConfirmDialog from '../components/ConfirmDialog';
import Toast from '../components/Toast';

const RISK_LEVELS = ['All', 'Critical', 'High', 'Medium', 'Low'];
const MONITORING_STATUSES = ['Active', 'Elevated', 'At Risk', 'Under Review'];
const DEFAULT_SERVICE_TYPES = [
  'Cloud Infrastructure',
  'Payment Processing',
  'Email Delivery',
  'Managed Database',
  'Source Control & CI/CD',
  'Identity & Cloud',
];

const RISK_BADGE_STYLES = {
  Critical: 'bg-rose-500/15 text-rose-300 ring-1 ring-inset ring-rose-500/30',
  High: 'bg-amber-500/15 text-amber-300 ring-1 ring-inset ring-amber-500/30',
  Medium: 'bg-blue-500/15 text-blue-300 ring-1 ring-inset ring-blue-500/30',
  Low: 'bg-emerald-500/15 text-emerald-300 ring-1 ring-inset ring-emerald-500/30',
};

const MONITORING_STATUS_STYLES = {
  Active: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Operational: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Elevated: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  'At Risk': 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  'Under Review': 'bg-blue-500/15 text-blue-300 border-blue-500/30',
};

function isValidWebsiteUrl(value) {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export default function Vendors() {
  const { isAdmin } = useAuth();

  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // Search & filters
  const [searchTerm, setSearchTerm] = useState('');
  const [serviceTypeFilter, setServiceTypeFilter] = useState('All');
  const [riskFilter, setRiskFilter] = useState('All');

  // Toast
  const [toast, setToast] = useState(null);

  // Add/Edit Modal
  const [modalMode, setModalMode] = useState(null); // 'add' | 'edit' | null
  const [editingVendor, setEditingVendor] = useState(null);
  const [formState, setFormState] = useState({
    name: '',
    serviceType: 'Cloud Infrastructure',
    website: '',
    riskScore: '50',
    monitoringStatus: 'Active',
    lastReviewedDate: '2026-12-02',
    description: '',
    connectedApplicationsText: '',
  });
  const [formErrors, setFormErrors] = useState({});
  const [formServerError, setFormServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Delete Confirm
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Details Drawer
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [drawerVulns, setDrawerVulns] = useState([]);
  const [loadingDrawerVulns, setLoadingDrawerVulns] = useState(false);

  const loadVendors = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const list = await vendorService.getVendors();
      setVendors(list);
    } catch (err) {
      setLoadError(err?.message || 'Failed to load simulated vendor records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVendors();
  }, [loadVendors]);

  const serviceTypeOptions = useMemo(() => {
    const unique = new Set(DEFAULT_SERVICE_TYPES);
    vendors.forEach((v) => {
      if (v.serviceType) unique.add(v.serviceType);
    });
    return ['All', ...Array.from(unique)];
  }, [vendors]);

  const filteredVendors = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return vendors.filter((v) => {
      const matchesName =
        !q ||
        v.name.toLowerCase().includes(q) ||
        (v.serviceType || '').toLowerCase().includes(q);
      const matchesType =
        serviceTypeFilter === 'All' || v.serviceType === serviceTypeFilter;
      const matchesRisk =
        riskFilter === 'All' || v.riskLevel === riskFilter;
      return matchesName && matchesType && matchesRisk;
    });
  }, [vendors, searchTerm, serviceTypeFilter, riskFilter]);

  async function openDrawer(vendor) {
    setSelectedVendor(vendor);
    setLoadingDrawerVulns(true);
    try {
      const list = await vulnerabilityService.getVulnerabilitiesByVendor(vendor.id);
      setDrawerVulns(list);
    } finally {
      setLoadingDrawerVulns(false);
    }
  }

  function openAddModal() {
    if (!isAdmin) return;
    setModalMode('add');
    setEditingVendor(null);
    setFormState({
      name: '',
      serviceType: 'Cloud Infrastructure',
      website: '',
      riskScore: '50',
      monitoringStatus: 'Active',
      lastReviewedDate: new Date().toISOString().slice(0, 10),
      description: '',
      connectedApplicationsText: '',
    });
    setFormErrors({});
    setFormServerError('');
  }

  function openEditModal(vendor, e) {
    e?.stopPropagation();
    if (!isAdmin) return;
    setModalMode('edit');
    setEditingVendor(vendor);
    setFormState({
      name: vendor.name || '',
      serviceType: vendor.serviceType || 'Cloud Infrastructure',
      website: vendor.website || '',
      riskScore: String(vendor.riskScore ?? 50),
      monitoringStatus: vendor.monitoringStatus || 'Active',
      lastReviewedDate: vendor.lastReviewedDate || '2026-12-02',
      description: vendor.description || '',
      connectedApplicationsText: Array.isArray(vendor.connectedApplications)
        ? vendor.connectedApplications.join(', ')
        : '',
    });
    setFormErrors({});
    setFormServerError('');
  }

  function validateForm() {
    const errors = {};
    if (!formState.name.trim()) {
      errors.name = 'Vendor name is required.';
    }
    if (!formState.serviceType.trim()) {
      errors.serviceType = 'Service type is required.';
    }
    if (!formState.website.trim()) {
      errors.website = 'Website URL is required.';
    } else if (!isValidWebsiteUrl(formState.website)) {
      errors.website = 'Enter a valid URL starting with http:// or https://.';
    }

    const scoreNum = Number(formState.riskScore);
    if (formState.riskScore === '' || Number.isNaN(scoreNum)) {
      errors.riskScore = 'Risk score is required.';
    } else if (scoreNum < 0 || scoreNum > 100) {
      errors.riskScore = 'Risk score must be between 0 and 100.';
    }

    if (!formState.monitoringStatus.trim()) {
      errors.monitoringStatus = 'Monitoring status is required.';
    }
    if (!formState.lastReviewedDate.trim()) {
      errors.lastReviewedDate = 'Last reviewed date is required.';
    }
    if (!formState.description.trim()) {
      errors.description = 'Description is required.';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    if (!isAdmin) return;
    setFormServerError('');

    if (!validateForm()) return;

    const connectedApplications = formState.connectedApplicationsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      name: formState.name.trim(),
      serviceType: formState.serviceType.trim(),
      website: formState.website.trim(),
      riskScore: Number(formState.riskScore),
      monitoringStatus: formState.monitoringStatus.trim(),
      lastReviewedDate: formState.lastReviewedDate.trim(),
      description: formState.description.trim(),
      connectedApplications,
    };

    setSubmitting(true);
    try {
      if (modalMode === 'add') {
        const { vendor, error } = await vendorService.createVendor(payload);
        if (error || !vendor) {
          setFormServerError(error || 'Failed to create vendor.');
          return;
        }
        await loadVendors();
        setModalMode(null);
        setToast({ type: 'success', message: `Added vendor "${vendor.name}".` });
      } else if (modalMode === 'edit' && editingVendor) {
        const { vendor, error } = await vendorService.updateVendor(
          editingVendor.id,
          payload
        );
        if (error || !vendor) {
          setFormServerError(error || 'Failed to update vendor.');
          return;
        }
        await loadVendors();
        if (selectedVendor?.id === vendor.id) {
          setSelectedVendor(vendor);
        }
        setModalMode(null);
        setToast({ type: 'success', message: `Updated vendor "${vendor.name}".` });
      }
    } finally {
      setSubmitting(false);
    }
  }

  function openDeleteConfirm(vendor, e) {
    e?.stopPropagation();
    if (!isAdmin) return;
    setDeleteTarget(vendor);
  }

  async function handleConfirmDelete() {
    if (!isAdmin || !deleteTarget) return;
    setDeleting(true);
    try {
      const { error } = await vendorService.deleteVendor(deleteTarget.id);
      if (error) {
        setToast({ type: 'error', message: error });
        return;
      }
      if (selectedVendor?.id === deleteTarget.id) {
        setSelectedVendor(null);
      }
      const deletedName = deleteTarget.name;
      setDeleteTarget(null);
      await loadVendors();
      setToast({ type: 'success', message: `Deleted vendor "${deletedName}".` });
    } finally {
      setDeleting(false);
    }
  }

  function clearFilters() {
    setSearchTerm('');
    setServiceTypeFilter('All');
    setRiskFilter('All');
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
              Vendor Monitoring
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-500/30 bg-purple-500/15 px-2.5 py-0.5 text-xs font-semibold text-purple-200">
              <Sparkles className="h-3 w-3 text-purple-300" />
              {SIMULATION_LABEL} Monitoring
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">
            Track third-party service risk scores, review schedules, and explicitly attributed vendor vulnerabilities.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          disabled={!isAdmin}
          title={isAdmin ? 'Add a simulated vendor' : 'Admin only: Analysts cannot add vendors'}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2.5 text-xs font-semibold text-white shadow-glow-blue transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Plus className="h-4 w-4" />
          Add Vendor
        </button>
      </div>

      {/* Filters Bar */}
      <div className="glass-card rounded-2xl p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search vendors by name..."
              className="w-full rounded-xl border border-slate-800 bg-slate-900/80 py-2 pl-9 pr-8 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500/60"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                aria-label="Clear vendor search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="md:col-span-4">
            <select
              value={serviceTypeFilter}
              onChange={(e) => setServiceTypeFilter(e.target.value)}
              aria-label="Filter by service type"
              className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-slate-200 outline-none focus:border-blue-500/60"
            >
              {serviceTypeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === 'All' ? 'All Service Types' : opt}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              aria-label="Filter by risk level"
              className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-slate-200 outline-none focus:border-blue-500/60"
            >
              {RISK_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {level === 'All' ? 'All Risk Levels' : `${level} Risk`}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table Card with Loading / Error / Empty states */}
      <div className="glass-card overflow-hidden rounded-2xl">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <Loader2 className="h-7 w-7 animate-spin text-blue-400" />
            <p className="mt-3 text-xs font-medium">Loading simulated vendors...</p>
          </div>
        ) : loadError ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <AlertCircle className="h-8 w-8 text-rose-400" />
            <p className="mt-3 text-sm font-semibold text-white">Unable to load vendors</p>
            <p className="mt-1 text-xs text-slate-400">{loadError}</p>
            <button
              type="button"
              onClick={loadVendors}
              className="mt-4 inline-flex items-center gap-2 rounded-xl border border-blue-500/30 bg-blue-500/15 px-4 py-2 text-xs font-semibold text-blue-200 hover:bg-blue-500/25"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        ) : filteredVendors.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <Building2 className="h-9 w-9 text-slate-500" />
            <p className="mt-3 text-sm font-semibold text-white">
              {vendors.length === 0 ? 'No vendors configured' : 'No matching vendors'}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {vendors.length === 0
                ? 'Add a simulated vendor to start tracking third-party risk.'
                : 'Try adjusting your search term or filter criteria.'}
            </p>
            {vendors.length > 0 && (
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
            <table className="w-full min-w-[920px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800/80 bg-slate-900/50 text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="px-5 py-3.5 font-semibold">Name</th>
                  <th className="px-4 py-3.5 font-semibold">Service Type</th>
                  <th className="px-4 py-3.5 font-semibold">Website</th>
                  <th className="px-4 py-3.5 font-semibold">Risk Score</th>
                  <th className="px-4 py-3.5 font-semibold">Risk Badge</th>
                  <th className="px-4 py-3.5 font-semibold">Monitoring Status</th>
                  <th className="px-4 py-3.5 font-semibold">Last Reviewed</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filteredVendors.map((vendor) => (
                  <tr
                    key={vendor.id}
                    onClick={() => openDrawer(vendor)}
                    className="cursor-pointer transition hover:bg-slate-900/60"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500/20 to-purple-500/20 text-xs font-bold text-blue-200 ring-1 ring-blue-500/25">
                          {vendor.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-white">{vendor.name}</p>
                          <p className="text-[10px] text-purple-300/80">
                            {vendor.dataClassification || SIMULATION_LABEL}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-300">{vendor.serviceType}</td>
                    <td className="px-4 py-3.5">
                      <a
                        href={vendor.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 text-blue-300 hover:text-blue-200 hover:underline"
                      >
                        <span className="max-w-[160px] truncate">{vendor.website}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white tabular-nums">
                          {vendor.riskScore}
                        </span>
                        <span className="text-slate-500">/100</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          RISK_BADGE_STYLES[vendor.riskLevel] || RISK_BADGE_STYLES.Medium
                        }`}
                      >
                        {vendor.riskLevel}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                          MONITORING_STATUS_STYLES[vendor.monitoringStatus] ||
                          MONITORING_STATUS_STYLES.Active
                        }`}
                      >
                        {vendor.monitoringStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-300 tabular-nums">
                      {vendor.lastReviewedDate}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={(e) => openEditModal(vendor, e)}
                          disabled={!isAdmin}
                          title={isAdmin ? 'Edit vendor' : 'Admin only'}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-700/80 bg-slate-900/80 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 transition hover:border-blue-500/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Edit3 className="h-3 w-3 text-blue-400" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={(e) => openDeleteConfirm(vendor, e)}
                          disabled={!isAdmin}
                          title={isAdmin ? 'Delete vendor' : 'Admin only'}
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

      {/* Add / Edit Vendor Modal */}
      {modalMode && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="glass-card max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl p-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="text-base font-bold text-white">
                {modalMode === 'add' ? 'Add Simulated Vendor' : `Edit ${editingVendor?.name}`}
              </h2>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                aria-label="Close vendor modal"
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
                    Vendor Name
                  </label>
                  <input
                    type="text"
                    value={formState.name}
                    onChange={(e) => {
                      setFormState((p) => ({ ...p, name: e.target.value }));
                      setFormErrors((p) => ({ ...p, name: '' }));
                    }}
                    placeholder="e.g., Cloudflare"
                    className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500/60"
                  />
                  {formErrors.name && (
                    <p className="mt-1 text-[11px] text-rose-400">{formErrors.name}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Service Type
                  </label>
                  <select
                    value={formState.serviceType}
                    onChange={(e) => {
                      setFormState((p) => ({ ...p, serviceType: e.target.value }));
                      setFormErrors((p) => ({ ...p, serviceType: '' }));
                    }}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-white outline-none focus:border-blue-500/60"
                  >
                    {DEFAULT_SERVICE_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                  {formErrors.serviceType && (
                    <p className="mt-1 text-[11px] text-rose-400">{formErrors.serviceType}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Website URL
                </label>
                <input
                  type="url"
                  value={formState.website}
                  onChange={(e) => {
                    setFormState((p) => ({ ...p, website: e.target.value }));
                    setFormErrors((p) => ({ ...p, website: '' }));
                  }}
                  placeholder="https://example.com"
                  className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500/60"
                />
                {formErrors.website && (
                  <p className="mt-1 text-[11px] text-rose-400">{formErrors.website}</p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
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
                    Monitoring Status
                  </label>
                  <select
                    value={formState.monitoringStatus}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, monitoringStatus: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-white outline-none focus:border-blue-500/60"
                  >
                    {MONITORING_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Last Reviewed Date
                  </label>
                  <input
                    type="date"
                    value={formState.lastReviewedDate}
                    onChange={(e) => {
                      setFormState((p) => ({ ...p, lastReviewedDate: e.target.value }));
                      setFormErrors((p) => ({ ...p, lastReviewedDate: '' }));
                    }}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-white outline-none focus:border-blue-500/60"
                  />
                  {formErrors.lastReviewedDate && (
                    <p className="mt-1 text-[11px] text-rose-400">
                      {formErrors.lastReviewedDate}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Connected Applications (comma-separated)
                </label>
                <input
                  type="text"
                  value={formState.connectedApplicationsText}
                  onChange={(e) =>
                    setFormState((p) => ({
                      ...p,
                      connectedApplicationsText: e.target.value,
                    }))
                  }
                  placeholder="Shopping Storefront, Checkout Engine"
                  className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500/60"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={formState.description}
                  onChange={(e) => {
                    setFormState((p) => ({ ...p, description: e.target.value }));
                    setFormErrors((p) => ({ ...p, description: '' }));
                  }}
                  placeholder="Describe this vendor's integration scope and security posture..."
                  className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500/60"
                />
                {formErrors.description && (
                  <p className="mt-1 text-[11px] text-rose-400">{formErrors.description}</p>
                )}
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
                  {modalMode === 'add' ? 'Add Vendor' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Details Drawer */}
      {selectedVendor && (
        <div
          className="fixed inset-0 z-40 flex justify-end bg-slate-950/70 backdrop-blur-sm"
          onClick={() => setSelectedVendor(null)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col border-l border-indigo-500/20 bg-[#080E20] p-6 shadow-2xl overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-white">{selectedVendor.name}</h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      RISK_BADGE_STYLES[selectedVendor.riskLevel] || RISK_BADGE_STYLES.Medium
                    }`}
                  >
                    {selectedVendor.riskLevel}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-400">
                  {selectedVendor.serviceType} • {SIMULATION_LABEL}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedVendor(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                aria-label="Close vendor details drawer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-5 text-xs">
              <div>
                <h3 className="font-semibold uppercase tracking-wider text-slate-400 text-[11px]">
                  Description
                </h3>
                <p className="mt-1.5 leading-relaxed text-slate-200">
                  {selectedVendor.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                  <span className="text-[11px] text-slate-400">Risk Score</span>
                  <p className="mt-1 text-xl font-bold text-white tabular-nums">
                    {selectedVendor.riskScore}{' '}
                    <span className="text-xs font-normal text-slate-500">/100</span>
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                  <span className="flex items-center gap-1 text-[11px] text-slate-400">
                    <Network className="h-3.5 w-3.5 text-blue-400" />
                    Dependency Count
                  </span>
                  <p className="mt-1 text-xl font-bold text-white tabular-nums">
                    {selectedVendor.dependencyCount}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <Layers className="h-3.5 w-3.5 text-purple-400" />
                  Connected Applications
                </h3>
                {selectedVendor.connectedApplications?.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {selectedVendor.connectedApplications.map((app) => (
                      <span
                        key={app}
                        className="rounded-lg border border-indigo-500/25 bg-indigo-500/10 px-2.5 py-1 text-[11px] font-medium text-indigo-200"
                      >
                        {app}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1.5 text-slate-400">No connected applications listed.</p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />
                    Associated Vendor Vulnerabilities ({drawerVulns.length})
                  </h3>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  Only vulnerabilities explicitly affecting this vendor are shown. Product-only issues are excluded.
                </p>

                {loadingDrawerVulns ? (
                  <p className="mt-3 text-slate-400">Loading vulnerabilities...</p>
                ) : drawerVulns.length === 0 ? (
                  <div className="mt-3 rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-slate-400">
                    No vendor-attributed vulnerabilities recorded ({SIMULATION_LABEL}).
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
                              RISK_BADGE_STYLES[vuln.severity] || RISK_BADGE_STYLES.Medium
                            }`}
                          >
                            {vuln.severity}
                          </span>
                        </div>
                        <p className="mt-1.5 font-medium text-slate-100">{vuln.title}</p>
                        <p className="mt-1 text-[11px] text-slate-400">
                          Status: {vuln.status} • {vuln.dataClassification || SIMULATION_LABEL}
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
        title="Delete Vendor"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This removes the simulated vendor record from your workspace.`}
        confirmLabel="Delete Vendor"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
