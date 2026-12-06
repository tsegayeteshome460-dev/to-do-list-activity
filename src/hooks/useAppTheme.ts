import { useEffect, useSyncExternalStore } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { palette } from '@/constants/theme';

export type ThemeMode = 'light' | 'dark' | 'system';
export type AppColors = typeof palette.dark;

const KEY = 'app-theme-mode';

const light: AppColors = { ...palette.light, muted: '#94A3B8' };
const dark: AppColors = { ...palette.dark };

let mode: ThemeMode = 'system';
let loaded = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getMode() {
  return mode;
}

async function loadMode() {
  if (loaded) return;
  loaded = true;
  try {
    const saved = await AsyncStorage.getItem(KEY);
    if (saved === 'light' || saved === 'dark' || saved === 'system') {
      mode = saved;
      emit();
    }
  } catch {}
}

function setModeValue(next: ThemeMode) {
  mode = next;
  emit();
  AsyncStorage.setItem(KEY, next).catch(() => {});
}

export function useAppTheme() {
  const system = useColorScheme();
  const current = useSyncExternalStore(subscribe, getMode, getMode);

  useEffect(() => {
    loadMode();
  }, []);

  const isDark = current === 'system' ? system === 'dark' : current === 'dark';
  const colors: AppColors = isDark ? dark : light;

  return {
    colors,
    isDark,
    mode: current,
    scheme: isDark ? 'dark' : 'light',
    setMode: setModeValue,
  };
}