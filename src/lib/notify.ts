import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

let ready = false;

export async function setupNotifications() {
  if (ready || Platform.OS === 'web') return;
  ready = true;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('reminders', {
      name: 'Reminders',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
}

export async function ensurePermission(): Promise<boolean> {
  if (Platform.OS === 'web') {
    if (typeof Notification === 'undefined') return false;
    if (Notification.permission === 'granted') return true;
    if (Notification.permission === 'denied') return false;
    return (await Notification.requestPermission()) === 'granted';
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

// Web only: play a short beep.
function beep() {
  try {
    const Ctx = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 880;
    gain.gain.value = 0.2;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
  } catch {}
}

// Web only: show a notification right now (the app checks the time itself).
export function showNow(title: string, missed = false) {
  if (Platform.OS !== 'web') return;
  beep();
  const heading = missed ? 'Task reminder (missed)' : 'Task reminder';
  if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
    try {
      new Notification(heading, { body: title, requireInteraction: true });
      return;
    } catch {}
  }
  if (typeof window !== 'undefined') {
    window.alert(`${heading}\n${title}`);
  }
}

export async function scheduleReminder(
  id: string,
  title: string,
  at: number
): Promise<string | null> {
  if (at <= Date.now()) return null;

  // On the web the app itself checks the time every few seconds.
  if (Platform.OS === 'web') return `web-${id}`;

  const ok = await ensurePermission();
  if (!ok) return null;
  try {
    return await Notifications.scheduleNotificationAsync({
      content: { title: 'Task reminder', body: title, sound: true },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: new Date(at),
        channelId: 'reminders',
      },
    });
  } catch {
    return null;
  }
}

export async function cancelReminder(id: string, notifId?: string) {
  if (Platform.OS === 'web') return;
  if (notifId) {
    try {
      await Notifications.cancelScheduledNotificationAsync(notifId);
    } catch {}
  }
}