import { useCallback, useEffect, useState } from 'react';
import {
  Users as UsersIcon,
  UserPlus,
  Shield,
  UserCheck,
  Edit3,
  Trash2,
  X,
  AlertCircle,
  Loader2,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import * as authService from '../services/authService';
import { SIMULATION_LABEL } from '../services/storageHelper';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ROLE_BADGE_STYLES = {
  admin: 'bg-blue-500/15 text-blue-300 ring-1 ring-inset ring-blue-500/30',
  analyst: 'bg-purple-500/15 text-purple-300 ring-1 ring-inset ring-purple-500/30',
};

const STATUS_BADGE_STYLES = {
  Active: 'bg-emerald-500/15 text-emerald-300 ring-1 ring-inset ring-emerald-500/30',
  Inactive: 'bg-slate-500/15 text-slate-300 ring-1 ring-inset ring-slate-500/30',
};

export default function Users() {
  const { user: currentUser, isAdmin } = useAuth();

  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [feedback, setFeedback] = useState(null);

  // Add User Modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addForm, setAddForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'analyst',
    status: 'Active',
  });
  const [addErrors, setAddErrors] = useState({});
  const [addSubmitting, setAddSubmitting] = useState(false);
  const [addServerError, setAddServerError] = useState('');

  // Change Role Modal state
  const [roleTargetUser, setRoleTargetUser] = useState(null);
  const [selectedRole, setSelectedRole] = useState('analyst');
  const [roleError, setRoleError] = useState('');
  const [roleSubmitting, setRoleSubmitting] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoadingUsers(true);
    try {
      const list = await authService.getUsers();
      setUsers(list);
    } finally {
      setLoadingUsers(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) {
      fetchUsers();
    } else {
      setLoadingUsers(false);
    }
  }, [isAdmin, fetchUsers]);

  // Page-level role enforcement (defense-in-depth alongside AdminRoute)
  if (!isAdmin) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="glass-card max-w-md rounded-2xl p-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/30">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-lg font-bold text-white">Access Restricted</h1>
          <p className="mt-2 text-xs text-slate-400">
            You do not have permission to view or manage user accounts.
          </p>
        </div>
      </div>
    );
  }

  function openAddModal() {
    if (!isAdmin) return;
    setAddForm({
      name: '',
      email: '',
      password: '',
      role: 'analyst',
      status: 'Active',
    });
    setAddErrors({});
    setAddServerError('');
    setIsAddModalOpen(true);
  }

  function validateAddForm() {
    const errors = {};
    if (!addForm.name.trim() || addForm.name.trim().length < 2) {
      errors.name = 'Full name must be at least 2 characters.';
    }
    if (!addForm.email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(addForm.email.trim())) {
      errors.email = 'Enter a valid email address.';
    }
    if (!addForm.password || addForm.password.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
    }
    if (addForm.role !== 'admin' && addForm.role !== 'analyst') {
      errors.role = 'Select a valid role.';
    }
    setAddErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleAddUserSubmit(e) {
    e.preventDefault();
    if (!isAdmin) return;
    setAddServerError('');

    if (!validateAddForm()) return;

    setAddSubmitting(true);
    try {
      const { user: created, error } = await authService.createUser(addForm);
      if (error || !created) {
        setAddServerError(error || 'Failed to add user.');
        return;
      }
      await fetchUsers();
      setIsAddModalOpen(false);
      setFeedback({
        type: 'success',
        text: `Added ${created.name} (${created.role === 'admin' ? 'Admin' : 'Analyst'}).`,
      });
    } finally {
      setAddSubmitting(false);
    }
  }

  function openRoleModal(target) {
    if (!isAdmin) return;
    setRoleTargetUser(target);
    setSelectedRole(target.role);
    setRoleError('');
  }

  async function handleChangeRoleSubmit(e) {
    e.preventDefault();
    if (!isAdmin || !roleTargetUser) return;
    setRoleError('');

    if (selectedRole !== 'admin' && selectedRole !== 'analyst') {
      setRoleError('Please choose a valid role.');
      return;
    }

    if (selectedRole === roleTargetUser.role) {
      setRoleError('Select a different role to apply a change.');
      return;
    }

    setRoleSubmitting(true);
    try {
      const { user: updated, error } = await authService.updateUserRole(
        roleTargetUser.id,
        selectedRole
      );
      if (error || !updated) {
        setRoleError(error || 'Unable to update role.');
        return;
      }
      await fetchUsers();
      setRoleTargetUser(null);
      setFeedback({
        type: 'success',
        text: `Updated ${updated.name}'s role to ${updated.role === 'admin' ? 'Admin' : 'Analyst'}.`,
      });
    } finally {
      setRoleSubmitting(false);
    }
  }

  async function handleDeleteUser(target) {
    if (!isAdmin) return;
    if (target.id === currentUser?.id) return;

    const { error } = await authService.deleteUser(target.id);
    if (error) {
      setFeedback({ type: 'error', text: error });
      return;
    }
    await fetchUsers();
    setFeedback({
      type: 'success',
      text: `Removed user ${target.name}.`,
    });
  }

  const adminCount = users.filter((u) => u.role === 'admin').length;
  const analystCount = users.filter((u) => u.role === 'analyst').length;
  const activeCount = users.filter((u) => u.status === 'Active').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
              User Management
            </h1>
            <span className="rounded-full border border-blue-500/30 bg-blue-500/15 px-2.5 py-0.5 text-xs font-semibold text-blue-200">
              Admin Only
            </span>
            <span className="rounded-full border border-purple-500/30 bg-purple-500/15 px-2.5 py-0.5 text-xs font-medium text-purple-200">
              {SIMULATION_LABEL} Store
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">
            Manage workspace access, assign Admin or Analyst roles, and review account status.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          disabled={!isAdmin}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2.5 text-xs font-semibold text-white shadow-glow-blue transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <UserPlus className="h-4 w-4" />
          Add User
        </button>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs ${
            feedback.type === 'success'
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
              : 'border-rose-500/30 bg-rose-500/10 text-rose-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            ) : (
              <AlertCircle className="h-4 w-4 text-rose-400" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-slate-400 hover:text-white"
            aria-label="Dismiss notification"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Users</span>
            <UsersIcon className="h-4 w-4 text-blue-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white tabular-nums">{users.length}</p>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Administrators</span>
            <Shield className="h-4 w-4 text-indigo-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white tabular-nums">{adminCount}</p>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Security Analysts</span>
            <UserCheck className="h-4 w-4 text-purple-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white tabular-nums">{analystCount}</p>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Active Accounts</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white tabular-nums">{activeCount}</p>
        </div>
      </div>

      {/* Users Table */}
      <div className="glass-card overflow-hidden rounded-2xl">
        <div className="border-b border-slate-800/80 px-5 py-4">
          <h2 className="text-sm font-semibold text-white">Directory Accounts</h2>
          <p className="text-xs text-slate-400">
            Stored in local browser storage for the prototype. Role updates apply immediately.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800/80 bg-slate-900/50 text-[11px] uppercase tracking-wider text-slate-400">
                <th className="px-5 py-3.5 font-semibold">Name</th>
                <th className="px-5 py-3.5 font-semibold">Email</th>
                <th className="px-5 py-3.5 font-semibold">Role</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {loadingUsers ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-slate-400">
                    Loading user directory...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-slate-400">
                    No users found.
                  </td>
                </tr>
              ) : (
                users.map((entry) => {
                  const isSelf = entry.id === currentUser?.id;
                  return (
                    <tr
                      key={entry.id}
                      className="transition hover:bg-slate-900/50"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500/25 to-purple-500/25 text-xs font-bold text-blue-200 ring-1 ring-blue-500/25">
                            {entry.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-white">
                              {entry.name}{' '}
                              {isSelf && (
                                <span className="ml-1 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-medium text-slate-300">
                                  You
                                </span>
                              )}
                            </p>
                            <p className="text-[11px] text-slate-400">
                              {entry.department || 'Security'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-300">{entry.email}</td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                            ROLE_BADGE_STYLES[entry.role] || ROLE_BADGE_STYLES.analyst
                          }`}
                        >
                          {entry.role === 'admin' ? 'Admin' : 'Analyst'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            STATUS_BADGE_STYLES[entry.status] || STATUS_BADGE_STYLES.Active
                          }`}
                        >
                          {entry.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openRoleModal(entry)}
                            disabled={!isAdmin}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/80 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 transition hover:border-blue-500/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-45"
                          >
                            <Edit3 className="h-3.5 w-3.5 text-blue-400" />
                            Change Role
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteUser(entry)}
                            disabled={!isAdmin || isSelf}
                            title={
                              isSelf
                                ? 'Cannot delete your active account'
                                : 'Delete user'
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-500/25 bg-rose-500/10 px-2.5 py-1.5 text-[11px] font-medium text-rose-300 transition hover:border-rose-500/50 hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add User Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md rounded-2xl p-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="text-base font-bold text-white">Add New User</h2>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                aria-label="Close add user modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {addServerError && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{addServerError}</span>
              </div>
            )}

            <form onSubmit={handleAddUserSubmit} noValidate className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Full Name
                </label>
                <input
                  type="text"
                  value={addForm.name}
                  onChange={(e) => {
                    setAddForm((prev) => ({ ...prev, name: e.target.value }));
                    setAddErrors((prev) => ({ ...prev, name: '' }));
                  }}
                  placeholder="e.g., Jordan Lee"
                  className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500/60"
                />
                {addErrors.name && (
                  <p className="mt-1 text-[11px] text-rose-400">{addErrors.name}</p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Email Address
                </label>
                <input
                  type="email"
                  value={addForm.email}
                  onChange={(e) => {
                    setAddForm((prev) => ({ ...prev, email: e.target.value }));
                    setAddErrors((prev) => ({ ...prev, email: '' }));
                  }}
                  placeholder="jordan@technova.com"
                  className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500/60"
                />
                {addErrors.email && (
                  <p className="mt-1 text-[11px] text-rose-400">{addErrors.email}</p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Temporary Password
                </label>
                <input
                  type="password"
                  value={addForm.password}
                  onChange={(e) => {
                    setAddForm((prev) => ({ ...prev, password: e.target.value }));
                    setAddErrors((prev) => ({ ...prev, password: '' }));
                  }}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500/60"
                />
                {addErrors.password && (
                  <p className="mt-1 text-[11px] text-rose-400">{addErrors.password}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Role
                  </label>
                  <select
                    value={addForm.role}
                    onChange={(e) =>
                      setAddForm((prev) => ({ ...prev, role: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-white outline-none focus:border-blue-500/60"
                  >
                    <option value="analyst">Analyst</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Status
                  </label>
                  <select
                    value={addForm.status}
                    onChange={(e) =>
                      setAddForm((prev) => ({ ...prev, status: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-white outline-none focus:border-blue-500/60"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="rounded-xl border border-slate-800 bg-slate-900/80 px-4 py-2 text-xs font-medium text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addSubmitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2 text-xs font-semibold text-white shadow-glow-blue hover:opacity-95 disabled:opacity-60"
                >
                  {addSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Change Role Modal */}
      {roleTargetUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="glass-card w-full max-w-sm rounded-2xl p-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="text-base font-bold text-white">Change User Role</h2>
              <button
                type="button"
                onClick={() => setRoleTargetUser(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                aria-label="Close change role modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-xs text-slate-400">
              Update permissions for{' '}
              <strong className="text-white">{roleTargetUser.name}</strong> (
              {roleTargetUser.email}).
            </p>

            {roleError && (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{roleError}</span>
              </div>
            )}

            <form onSubmit={handleChangeRoleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Assigned Role
                </label>
                <select
                  value={selectedRole}
                  onChange={(e) => {
                    setSelectedRole(e.target.value);
                    setRoleError('');
                  }}
                  className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-white outline-none focus:border-blue-500/60"
                >
                  <option value="analyst">Analyst (View only, no delete/admin)</option>
                  <option value="admin">Admin (Full system access)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRoleTargetUser(null)}
                  className="rounded-xl border border-slate-800 bg-slate-900/80 px-4 py-2 text-xs font-medium text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={roleSubmitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2 text-xs font-semibold text-white shadow-glow-blue hover:opacity-95 disabled:opacity-60"
                >
                  {roleSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Save Role
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
