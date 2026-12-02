import { useCallback, useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { ShieldCheck, X, Radio } from 'lucide-react';
import { navItems } from '../data/navigation';
import * as alertService from '../services/alertService';
import { DATA_UPDATED_EVENT } from '../services/storageHelper';
import { useAuth } from '../context/AuthContext';

export default function Sidebar({ isOpen, onClose }) {
  const { isAdmin } = useAuth();
  const [activeAlertCount, setActiveAlertCount] = useState(0);

  const loadAlertBadge = useCallback(async () => {
    const list = await alertService.getAlerts();
    setActiveAlertCount(list.filter((a) => a.status === 'Active').length);
  }, []);

  useEffect(() => {
    loadAlertBadge();
    window.addEventListener(DATA_UPDATED_EVENT, loadAlertBadge);
    return () => window.removeEventListener(DATA_UPDATED_EVENT, loadAlertBadge);
  }, [loadAlertBadge]);

  const visibleItems = navItems.filter((item) => !item.adminOnly || isAdmin);
  const platformItems = visibleItems.filter((item) => item.section === 'platform');
  const systemItems = visibleItems.filter((item) => item.section === 'system');

  function renderNavItem(item) {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.path}
        to={item.path}
        end={item.path === '/'}
        onClick={onClose}
        className={({ isActive }) =>
          `group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
            isActive
              ? 'border border-blue-500/30 bg-gradient-to-r from-blue-600/20 via-indigo-600/15 to-purple-600/20 text-white shadow-glow-blue'
              : 'border border-transparent text-slate-400 hover:border-slate-800 hover:bg-slate-900/70 hover:text-slate-100'
          }`
        }
      >
        {({ isActive }) => (
          <>
            <div className="flex items-center gap-3 min-w-0">
              <Icon
                className={`h-4 w-4 shrink-0 transition-colors ${
                  isActive
                    ? 'text-blue-400'
                    : 'text-slate-500 group-hover:text-indigo-300'
                }`}
              />
              <span className="truncate">{item.label}</span>
            </div>
            {item.showAlertBadge && activeAlertCount > 0 && (
              <span className="ml-2 inline-flex items-center justify-center rounded-full bg-rose-500/20 px-2 py-0.5 text-[11px] font-semibold text-rose-300 ring-1 ring-inset ring-rose-500/30">
                {activeAlertCount}
              </span>
            )}
          </>
        )}
      </NavLink>
    );
  }

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/75 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-indigo-500/15 bg-[#070B19]/95 backdrop-blur-xl transition-transform duration-300 ease-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-indigo-500/15 px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-glow-blue">
              <ShieldCheck className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="block text-sm font-bold tracking-tight text-white">
                CloudShield AI
              </span>
              <span className="block text-[11px] font-medium text-indigo-300/70">
                Risk Command Center
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800/70 hover:text-white lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Sidebar Navigation">
          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Platform Modules
          </p>
          {platformItems.map(renderNavItem)}

          {systemItems.length > 0 && (
            <div className="pt-4">
              <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                System
              </p>
              <div className="space-y-1">{systemItems.map(renderNavItem)}</div>
            </div>
          )}
        </nav>

        <div className="border-t border-indigo-500/15 p-3">
          <div className="rounded-xl border border-indigo-500/20 bg-gradient-to-br from-slate-900/90 to-indigo-950/40 p-3">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-blue-500" />
              </span>
              <span className="text-xs font-semibold text-blue-200">
                Simulated Telemetry
              </span>
            </div>
            <p className="mt-1.5 flex items-center gap-1.5 text-[11px] leading-relaxed text-slate-400">
              <Radio className="h-3.5 w-3.5 shrink-0 text-purple-400" />
              Local demo dataset active. No live cloud sync.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
