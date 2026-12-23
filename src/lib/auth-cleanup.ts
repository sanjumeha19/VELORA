'use client';

const VELORA_STORAGE_KEYS = [
  'veloraProfile',
  'veloraSkillGapCacheV3',
  'veloraAuthToken',
  'veloraUser'
] as const;

export function clearVeloraSessionStorage() {
  if (typeof window === 'undefined') return;

  for (const key of VELORA_STORAGE_KEYS) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore storage errors in restricted browser modes
    }
  }

  try {
    window.sessionStorage.clear();
  } catch {
    // Ignore sessionStorage errors
  }
}
