import { alerts as seedAlerts, recentActivity as seedActivity } from '../utils/demoData';
import {
  delay,
  loadCollection,
  requireAdminCaller,
  saveCollection,
} from './storageHelper';

export const ALERTS_STORAGE_KEY = 'cloudshield_alerts';

export async function getAlerts() {
  await delay(80);
  return loadCollection(ALERTS_STORAGE_KEY, seedAlerts);
}

export async function deleteAlert(alertId) {
  await delay(150);
  if (!(await requireAdminCaller())) {
    return { error: 'You do not have permission to delete alerts.' };
  }

  const alerts = loadCollection(ALERTS_STORAGE_KEY, seedAlerts);
  saveCollection(
    ALERTS_STORAGE_KEY,
    alerts.filter((a) => a.id !== alertId)
  );
  return { error: null };
}

export async function getRecentActivity() {
  await delay(60);
  return [...seedActivity];
}
