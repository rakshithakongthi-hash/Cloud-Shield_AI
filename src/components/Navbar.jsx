import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Calendar,
  Menu,
  Search,
  ShieldCheck,
  User,
  Activity,
  X,
  ChevronDown,
  LogOut,
  Users as UsersIcon,
} from 'lucide-react';
import * as vendorService from '../services/vendorService';
import * as serverService from '../services/serverService';
import * as vulnerabilityService from '../services/vulnerabilityService';
import * as alertService from '../services/alertService';
import { DATA_UPDATED_EVENT, SIMULATION_LABEL } from '../services/storageHelper';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ onMenuClick }) {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const [vendors, setVendors] = useState([]);
  const [servers, setServers] = useState([]);
  const [vulnerabilities, setVulnerabilities] = useState([]);
  const [alerts, setAlerts] = useState([]);

  const profileMenuRef = useRef(null);
  const notificationsRef = useRef(null);

  const loadNavData = useCallback(async () => {
    const [vList, sList, vulnList, aList] = await Promise.all([
      vendorService.getVendors(),
      serverService.getServers(),
      vulnerabilityService.getVulnerabilities(),
      alertService.getAlerts(),
    ]);
    setVendors(vList);
    setServers(sList);
    setVulnerabilities(vulnList);
    setAlerts(aList);
  }, []);

  useEffect(() => {
    loadNavData();
    window.addEventListener(DATA_UPDATED_EVENT, loadNavData);
    return () => window.removeEventListener(DATA_UPDATED_EVENT, loadNavData);
  }, [loadNavData]);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const currentDate = useMemo(() => {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date());
  }, []);

  const activeAlerts = useMemo(
    () => alerts.filter((alert) => alert.status === 'Active'),
    [alerts]
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    const matchedVendors = vendors
      .filter((v) => v.name.toLowerCase().includes(q) || (v.serviceType || '').toLowerCase().includes(q))
      .map((v) => ({ id: v.id, title: v.name, subtitle: `Vendor • ${v.serviceType}`, tag: SIMULATION_LABEL, path: '/vendors' }));

    const matchedServers = servers
      .filter((s) => s.name.toLowerCase().includes(q) || (s.type || '').toLowerCase().includes(q))
      .map((s) => ({ id: s.id, title: s.name, subtitle: `Server • ${s.status}`, tag: SIMULATION_LABEL, path: '/servers' }));

    const matchedVulns = vulnerabilities
      .filter((v) => v.title.toLowerCase().includes(q) || v.id.toLowerCase().includes(q))
      .map((v) => ({ id: v.id, title: `${v.id}: ${v.title}`, subtitle: `Vulnerability • ${v.severity}`, tag: SIMULATION_LABEL, path: '/vulnerabilities' }));

    const matchedAlerts = alerts
      .filter((a) => a.title.toLowerCase().includes(q) || (a.vendorName || '').toLowerCase().includes(q))
      .map((a) => ({ id: a.id, title: a.title, subtitle: `Alert • ${a.status}`, tag: SIMULATION_LABEL, path: '/alerts' }));

    return [...matchedVendors, ...matchedServers, ...matchedVulns, ...matchedAlerts].slice(0, 6);
  }, [searchQuery, vendors, servers, vulnerabilities, alerts]);

  async function handleLogout() {
    setShowProfileMenu(false);
    await logout();
    navigate('/login', { replace: true });
  }

  const roleLabel = isAdmin ? 'Admin' : 'Analyst';

  return (
    <header className="sticky top-0 z-30 border-b border-indigo-500/15 bg-[#070B19]/85 backdrop-blur-xl">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            className="inline-flex items-center justify-center rounded-xl border border-slate-800 bg-slate-900/80 p-2 text-slate-300 hover:border-blue-500/40 hover:text-white lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2.5 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 shadow-glow-blue">
              <ShieldCheck className="h-4 w-4 text-white" />
            </div>
            <span className="text-sm font-bold tracking-tight text-white">
              CloudShield AI
            </span>
          </div>

          <div className="relative hidden w-64 md:block lg:w-80">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search vendors, servers, alerts..."
              className="w-full rounded-xl border border-slate-800 bg-slate-900/80 py-2 pl-9 pr-8 text-xs text-slate-100 placeholder-slate-500 outline-none transition focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}

            {searchQuery.trim() && (
              <div className="absolute left-0 right-0 top-11 z-40 rounded-xl border border-indigo-500/25 bg-[#0C1327] p-2 shadow-2xl">
                {searchResults.length > 0 ? (
                  <ul className="space-y-1">
                    {searchResults.map((result) => (
                      <li key={result.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery('');
                            navigate(result.path);
                          }}
                          className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs hover:bg-slate-800/70"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium text-slate-100">{result.title}</p>
                            <p className="truncate text-[11px] text-slate-400">{result.subtitle}</p>
                          </div>
                          <span className="shrink-0 rounded-md bg-purple-500/15 px-1.5 py-0.5 text-[10px] font-medium text-purple-300 ring-1 ring-purple-500/30">
                            {result.tag}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="px-3 py-2 text-xs text-slate-400">
                    No simulated records matched "{searchQuery}".
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-gradient-to-r from-blue-500/10 to-purple-500/15 px-3 py-1.5 text-xs font-medium text-purple-200">
            <Activity className="h-3.5 w-3.5 text-blue-400" />
            <span className="hidden sm:inline">Simulated monitoring</span>
            <span className="sm:hidden">Simulated</span>
          </div>

          <div className="hidden items-center gap-1.5 rounded-xl border border-slate-800/90 bg-slate-900/70 px-3 py-1.5 text-xs text-slate-300 xl:flex">
            <Calendar className="h-3.5 w-3.5 text-blue-400" />
            <span>{currentDate}</span>
          </div>

          <div className="relative" ref={notificationsRef}>
            <button
              type="button"
              onClick={() => {
                setShowNotifications((prev) => !prev);
                setShowProfileMenu(false);
              }}
              className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/80 text-slate-300 transition hover:border-blue-500/40 hover:text-white"
              aria-label="Toggle simulated notifications"
            >
              <Bell className="h-4 w-4" />
              {activeAlerts.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                  {activeAlerts.length}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 top-11 z-40 w-80 rounded-2xl border border-indigo-500/25 bg-[#0C1327] p-3 shadow-2xl">
                <div className="mb-2 flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="text-xs font-semibold text-white">
                    Active Incidents ({activeAlerts.length})
                  </span>
                  <span className="rounded-md bg-purple-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-purple-300">
                    {SIMULATION_LABEL}
                  </span>
                </div>
                <div className="max-h-64 space-y-2 overflow-y-auto">
                  {activeAlerts.map((alert) => (
                    <div
                      key={alert.id}
                      className="rounded-xl border border-slate-800/80 bg-slate-900/70 p-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-rose-300">
                          {alert.severity}
                        </span>
                        <span className="text-[10px] text-slate-500">{alert.timestamp}</span>
                      </div>
                      <p className="mt-1 text-xs font-medium text-slate-100">{alert.title}</p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {alert.vendorName} → {alert.serverName}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="relative" ref={profileMenuRef}>
            <button
              type="button"
              onClick={() => {
                setShowProfileMenu((prev) => !prev);
                setShowNotifications(false);
              }}
              className="flex items-center gap-2 rounded-xl border border-slate-800/90 bg-slate-900/80 py-1 pl-1.5 pr-2.5 transition hover:border-blue-500/40"
              aria-expanded={showProfileMenu}
              aria-label="Open profile menu"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500/30 to-purple-500/30 text-blue-200 ring-1 ring-inset ring-blue-400/30">
                <User className="h-4 w-4" />
              </div>
              <div className="hidden text-left sm:block">
                <div className="flex items-center gap-1.5">
                  <p className="text-xs font-semibold leading-none text-slate-100">
                    {user?.name || 'User'}
                  </p>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none ${
                      isAdmin
                        ? 'bg-blue-500/20 text-blue-300 ring-1 ring-blue-500/30'
                        : 'bg-purple-500/20 text-purple-300 ring-1 ring-purple-500/30'
                    }`}
                  >
                    {roleLabel}
                  </span>
                </div>
                <p className="mt-0.5 text-[10px] leading-none text-slate-400">
                  {user?.email}
                </p>
              </div>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 top-11 z-40 w-60 rounded-2xl border border-indigo-500/25 bg-[#0C1327] p-2 shadow-2xl">
                <div className="border-b border-slate-800 px-3 py-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-semibold text-white">
                      {user?.name}
                    </p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        isAdmin
                          ? 'bg-blue-500/20 text-blue-300 ring-1 ring-blue-500/30'
                          : 'bg-purple-500/20 text-purple-300 ring-1 ring-purple-500/30'
                      }`}
                    >
                      {roleLabel}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-slate-400">
                    {user?.email}
                  </p>
                </div>

                <div className="mt-1 space-y-1">
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowProfileMenu(false);
                        navigate('/users');
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-200 transition hover:bg-slate-800/70 hover:text-white"
                    >
                      <UsersIcon className="h-3.5 w-3.5 text-blue-400" />
                      Manage Users
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-rose-300 transition hover:bg-rose-500/15 hover:text-rose-200"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
