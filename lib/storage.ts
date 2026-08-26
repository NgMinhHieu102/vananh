import { defaultSettings } from "./defaults";
import type { CustomReminder, Settings } from "./types";

const SETTINGS_KEY = "loveReminderSettings";
const CUSTOM_KEY = "loveReminderCustomReminders";
const SYNC_SECRET_KEY = "loveReminderSyncSecret";

export function getSettings(): Settings {
  if (typeof window === "undefined") return defaultSettings;
  try {
    const value = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "null");
    return value ? { ...defaultSettings, ...value } : defaultSettings;
  } catch { return defaultSettings; }
}

export function saveSettings(settings: Settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function getCustomReminders(): CustomReminder[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(CUSTOM_KEY) || "[]"); }
  catch { return []; }
}

export function saveCustomReminders(items: CustomReminder[]) {
  localStorage.setItem(CUSTOM_KEY, JSON.stringify(items));
}

export function getSyncSecret() {
  return typeof window === "undefined" ? "" : localStorage.getItem(SYNC_SECRET_KEY) || "";
}

export function saveSyncSecret(secret: string) {
  localStorage.setItem(SYNC_SECRET_KEY, secret);
}
