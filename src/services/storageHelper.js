import { getCurrentUser } from './authService';

export const DATA_UPDATED_EVENT = 'cloudshield:data-updated';
export const SIMULATION_LABEL = 'Simulated';

export function emitDataUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(DATA_UPDATED_EVENT));
  }
}

export function loadCollection(storageKey, seedData) {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) {
      localStorage.setItem(storageKey, JSON.stringify(seedData));
      return [...seedData];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...seedData];
  } catch {
    return [...seedData];
  }
}

export function saveCollection(storageKey, items) {
  localStorage.setItem(storageKey, JSON.stringify(items));
  emitDataUpdated();
}

export async function requireAdminCaller() {
  const user = await getCurrentUser();
  return Boolean(user && user.role === 'admin');
}

export function getRiskLevelFromScore(score) {
  const numeric = Number(score) || 0;
  if (numeric >= 80) return 'Critical';
  if (numeric >= 60) return 'High';
  if (numeric >= 35) return 'Medium';
  return 'Low';
}

export const delay = (ms = 200) => new Promise((resolve) => setTimeout(resolve, ms));
