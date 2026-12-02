import { Layers, Lock, Sparkles, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SIMULATION_LABEL } from '../services/storageHelper';
import { useAuth } from '../context/AuthContext';

export default function PlaceholderPage({ title, description, adminOnly = false }) {
  const { isAdmin } = useAuth();

  if (adminOnly && !isAdmin) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center">
        <div className="glass-card max-w-md rounded-2xl p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/30">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-lg font-bold text-white">Permission Denied</h1>
          <p className="mt-2 text-xs text-slate-400">
            You do not have permission to access {title}.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-2.5 text-xs font-semibold text-white shadow-glow-blue transition hover:opacity-95"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[65vh] items-center justify-center">
      <div className="glass-card max-w-lg rounded-2xl p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/25 to-purple-500/25 text-blue-300 ring-1 ring-blue-500/30">
          <Layers className="h-6 w-6" />
        </div>
        <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-purple-500/30 bg-purple-500/15 px-3 py-1 text-xs font-medium text-purple-200">
          <Sparkles className="h-3.5 w-3.5" />
          {SIMULATION_LABEL} Workspace • Placeholder
        </div>
        <h1 className="mt-4 text-xl font-bold text-white">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          {description ||
            `The ${title} module is scheduled for a future build phase. For now, all core telemetry and analytics are available on the main Dashboard.`}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-2.5 text-xs font-semibold text-white shadow-glow-blue transition hover:opacity-95"
          >
            Back to Dashboard
          </Link>
          <button
            type="button"
            disabled={!isAdmin}
            onClick={() => {
              if (!isAdmin) return;
            }}
            title={isAdmin ? 'Admin cleanup action' : 'Disabled for Analyst role'}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear Simulated Cache
          </button>
        </div>
      </div>
    </div>
  );
}
