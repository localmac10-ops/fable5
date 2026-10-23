// This device's sync settings (AsyncStorage key `shuka:sync`, kept apart from the learner
// state because they belong to the device, not to the synced data) and its random source.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { getRandomBytes } from 'expo-crypto';

import type { SyncServer } from './client.ts';
import { newSyncCode, parseSyncCode } from './code.ts';
import { SYNC_KEY, SYNC_URL } from './config.ts';

const KEY = 'shuka:sync';

export type DeviceSync = { code: string | null; lastAt: number | null };

export async function loadDeviceSync(): Promise<DeviceSync> {
  try {
    const v = JSON.parse((await AsyncStorage.getItem(KEY)) ?? 'null');
    const code = typeof v?.code === 'string' ? parseSyncCode(v.code) : null;
    return { code, lastAt: code && typeof v.lastAt === 'number' ? v.lastAt : null };
  } catch {
    return { code: null, lastAt: null };
  }
}

export async function saveDeviceSync(s: DeviceSync): Promise<void> {
  try {
    if (s.code) await AsyncStorage.setItem(KEY, JSON.stringify(s));
    else await AsyncStorage.removeItem(KEY);
  } catch {
    // kept in memory; sync turns itself on again next time a code is entered
  }
}

export function makeSyncCode(): string {
  return newSyncCode(getRandomBytes(20));
}

export const server: SyncServer = {
  url: SYNC_URL,
  key: SYNC_KEY,
  fetch: (url, init) => fetch(url, init),
};
