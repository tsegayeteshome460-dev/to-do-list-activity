import { useEffect, useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'profile-photo-v1';

let photo: string | null = null;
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

function getPhoto() {
  return photo;
}

async function load() {
  if (loaded) return;
  loaded = true;
  try {
    const saved = await AsyncStorage.getItem(KEY);
    if (saved) {
      photo = saved;
      emit();
    }
  } catch {}
}

function setPhotoValue(uri: string | null) {
  photo = uri;
  emit();
  if (uri) {
    AsyncStorage.setItem(KEY, uri).catch(() => {});
  } else {
    AsyncStorage.removeItem(KEY).catch(() => {});
  }
}

export function useProfilePhoto() {
  const current = useSyncExternalStore(subscribe, getPhoto, getPhoto);

  useEffect(() => {
    load();
  }, []);

  return { photo: current, setPhoto: setPhotoValue };
}