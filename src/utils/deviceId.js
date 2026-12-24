import { Capacitor } from '@capacitor/core';
import { Device } from '@capacitor/device';

const WEB_DEVICE_ID_KEY = 'paylink_device_id';

/**
 * Returns a persistent device identifier.
 * On native Android/iOS, uses @capacitor/device hardware ID (ANDROID_ID / IDFV).
 * On web, persists a generated UUID in localStorage.
 */
export async function getDeviceId() {
  try {
    if (Capacitor.isNativePlatform()) {
      const info = await Device.getId();
      if (info?.identifier) {
        return String(info.identifier).trim();
      }
    }
  } catch {
    // Fallback to web storage ID if native plugin fails
  }

  try {
    let existing = localStorage.getItem(WEB_DEVICE_ID_KEY);
    if (!existing) {
      existing =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? `web-${crypto.randomUUID()}`
          : `web-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(WEB_DEVICE_ID_KEY, existing);
    }
    return existing;
  } catch {
    return '';
  }
}
