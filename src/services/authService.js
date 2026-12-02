import { demoUsers } from '../utils/demoData';

/**
 * NOTE: Prototype Authentication Service
 * -------------------------------------------------------------------------
 * These are demo credentials for the frontend prototype only.
 * Real authentication, session verification, and role enforcement will come
 * from Supabase Auth and PostgreSQL Row Level Security (RLS) in production.
 *
 * Keep this module's public interface stable so it can be swapped with
 * Supabase Auth calls without modifying any page or UI component.
 */

const SESSION_STORAGE_KEY = 'cloudshield_auth_session';
const USERS_STORAGE_KEY = 'cloudshield_demo_users';

const delay = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms));

function loadStoredUsers() {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(demoUsers));
      return [...demoUsers];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(demoUsers));
      return [...demoUsers];
    }
    return parsed;
  } catch {
    return [...demoUsers];
  }
}

function saveStoredUsers(users) {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

function sanitizeUser(user) {
  if (!user) return null;
  const { password: _removed, ...safeUser } = user;
  return safeUser;
}

function readSessionSync() {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    if (!session?.user?.id) return null;

    // Sync latest role & status from user store in case an admin updated them
    const users = loadStoredUsers();
    const freshRecord = users.find((u) => u.id === session.user.id);
    if (!freshRecord || freshRecord.status === 'Inactive') {
      localStorage.removeItem(SESSION_STORAGE_KEY);
      return null;
    }
    return sanitizeUser(freshRecord);
  } catch {
    return null;
  }
}

/**
 * Authenticates a user against demoUsers (persisted in localStorage).
 * Returns { user, error }.
 */
export async function login(email, password) {
  await delay(400);

  const normalizedEmail = (email || '').trim().toLowerCase();
  const rawPassword = password || '';

  if (!normalizedEmail || !rawPassword) {
    return {
      user: null,
      error: 'Email and password are both required.',
    };
  }

  const users = loadStoredUsers();
  const matchedUser = users.find(
    (u) => u.email.toLowerCase() === normalizedEmail
  );

  if (!matchedUser) {
    return {
      user: null,
      error: `No account found for "${email.trim()}". Check the email address or use one of the demo accounts below.`,
    };
  }

  if (matchedUser.password !== rawPassword) {
    return {
      user: null,
      error: 'Incorrect password. Please verify your password and try again.',
    };
  }

  if (matchedUser.status === 'Inactive') {
    return {
      user: null,
      error: 'This account has been deactivated. Contact an administrator.',
    };
  }

  const safeUser = sanitizeUser({
    ...matchedUser,
    lastActive: 'Active now',
  });

  const updatedUsers = users.map((u) =>
    u.id === matchedUser.id ? { ...u, lastActive: 'Active now' } : u
  );
  saveStoredUsers(updatedUsers);

  localStorage.setItem(
    SESSION_STORAGE_KEY,
    JSON.stringify({
      user: safeUser,
      createdAt: new Date().toISOString(),
    })
  );

  return { user: safeUser, error: null };
}

/**
 * Clears the current session from localStorage.
 */
export async function logout() {
  await delay(120);
  localStorage.removeItem(SESSION_STORAGE_KEY);
  return { error: null };
}

/**
 * Returns the currently signed-in user from localStorage, or null if signed out.
 */
export async function getCurrentUser() {
  return readSessionSync();
}

/**
 * Returns all users (sanitized without passwords).
 */
export async function getUsers() {
  const users = loadStoredUsers();
  return users.map(sanitizeUser);
}

/**
 * Admin-only: adds a new demo user to localStorage.
 */
export async function createUser({ name, email, password, role, status = 'Active' }) {
  await delay(250);

  const caller = readSessionSync();
  if (!caller || caller.role !== 'admin') {
    return {
      user: null,
      error: 'You do not have permission to create users.',
    };
  }

  const trimmedName = (name || '').trim();
  const normalizedEmail = (email || '').trim().toLowerCase();

  if (!trimmedName || !normalizedEmail || !password) {
    return {
      user: null,
      error: 'Name, email, and password are required.',
    };
  }

  const users = loadStoredUsers();
  if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return {
      user: null,
      error: 'A user with this email address already exists.',
    };
  }

  const newUser = {
    id: `usr-${Date.now()}`,
    name: trimmedName,
    email: normalizedEmail,
    password,
    role: role === 'admin' ? 'admin' : 'analyst',
    status: status === 'Inactive' ? 'Inactive' : 'Active',
    department: role === 'admin' ? 'Security Operations' : 'SOC Monitoring',
    lastActive: 'Never signed in',
    dataClassification: 'Simulated',
  };

  saveStoredUsers([...users, newUser]);
  return { user: sanitizeUser(newUser), error: null };
}

/**
 * Admin-only: updates a user's role in localStorage.
 */
export async function updateUserRole(userId, nextRole) {
  await delay(200);

  const caller = readSessionSync();
  if (!caller || caller.role !== 'admin') {
    return {
      user: null,
      error: 'You do not have permission to modify user roles.',
    };
  }

  if (nextRole !== 'admin' && nextRole !== 'analyst') {
    return {
      user: null,
      error: 'Invalid role selected.',
    };
  }

  const users = loadStoredUsers();
  const target = users.find((u) => u.id === userId);
  if (!target) {
    return { user: null, error: 'User not found.' };
  }

  if (target.id === caller.id && nextRole !== 'admin') {
    return {
      user: null,
      error: 'You cannot demote your own active admin account.',
    };
  }

  const updatedUsers = users.map((u) =>
    u.id === userId ? { ...u, role: nextRole } : u
  );
  saveStoredUsers(updatedUsers);

  const updated = updatedUsers.find((u) => u.id === userId);
  return { user: sanitizeUser(updated), error: null };
}

/**
 * Admin-only: deletes a user from localStorage.
 */
export async function deleteUser(userId) {
  await delay(200);

  const caller = readSessionSync();
  if (!caller || caller.role !== 'admin') {
    return { error: 'You do not have permission to delete users.' };
  }

  if (caller.id === userId) {
    return { error: 'You cannot delete your own active account.' };
  }

  const users = loadStoredUsers();
  if (!users.some((u) => u.id === userId)) {
    return { error: 'User not found.' };
  }

  saveStoredUsers(users.filter((u) => u.id !== userId));
  return { error: null };
}

/**
 * Exposes prototype demo account credentials for Login quick-fill buttons.
 */
export function getDemoAccounts() {
  return demoUsers.map(({ email, password, role, name }) => ({
    email,
    password,
    role,
    name,
  }));
}
