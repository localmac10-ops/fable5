// Device storage for AppState (AsyncStorage key `shuka:v1`). Never throws: a missing or
// corrupt value starts fresh, and storage errors keep the app working from memory.
// Parsing, validation and migrations live in progress/persist.ts (pure, unit-tested).

import AsyncStorage from '@react-native-async-storage/async-storage';

import type { AppState } from './progress/model.ts';
import { createPersistence, STORAGE_KEY, type KeyValueBackend } from './progress/persist.ts';

export { STORAGE_KEY };

function backend(): KeyValueBackend | null {
  try {
    // Undefined when the native module is missing (e.g. some test or SSR environments).
    return AsyncStorage && typeof AsyncStorage.getItem === 'function' ? AsyncStorage : null;
  } catch {
    return null;
  }
}

const persistence = createPersistence(backend());

export function loadState(): Promise<AppState> {
  return persistence.load();
}

/** Resolves true when written to device storage, false when kept in memory only. */
export function saveState(state: AppState): Promise<boolean> {
  return persistence.save(state);
}

export function clearState(): Promise<void> {
  return persistence.clear();
}
