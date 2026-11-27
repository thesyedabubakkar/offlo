/**
 * Offlo Deadline Alarm & Due Date Reminder Engine
 * - Real-time Native Android Notifications via @capacitor/local-notifications
 * - Exact background alarm scheduling with high-importance heads-up channel
 * - Web Audio API synthesized melodic chime (zero mp3 assets needed, 100% offline)
 * - Device vibration & tap-to-open card navigation
 * - Zero in-app modal interruptions
 */
import { Card, Board } from '../types';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';

let audioCtx: AudioContext | null = null;
let isChannelInitialized = false;

const getAudioContext = (): AudioContext | null => {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  return audioCtx;
};

/**
 * Converts a card ID into a deterministic 32-bit integer for Android NotificationManager
 */
export const getNotificationIdForCard = (cardId: string): number => {
  let hash = 0;
  for (let i = 0; i < cardId.length; i++) {
    hash = (hash << 5) - hash + cardId.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash) % 2147483647 || 1;
};

/**
 * Initializes High-Importance Android Notification Channel for real-time task alerts
 */
export const initNotificationChannel = async (): Promise<void> => {
  if (!Capacitor.isNativePlatform() || isChannelInitialized) return;
  try {
    await LocalNotifications.createChannel({
      id: 'offlo-task-reminders',
      name: 'Task & Due Date Reminders',
      description: 'Real-time alerts when Offlo tasks reach their scheduled due dates and times',
      importance: 5, // High: Heads-up banner + sound + vibration
      visibility: 1, // Public on lock screen
      vibration: true,
      lights: true,
      lightColor: '#0065ff',
    });
    isChannelInitialized = true;
  } catch (err) {
    console.warn('[DeadlineAlarm] Could not initialize notification channel:', err);
  }
};

/**
 * Plays a pleasant, crisp 3-tone chime for alarms and reminder previews
 */
export const playAlarmChime = async (): Promise<void> => {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    const now = ctx.currentTime;
    const notes = [
      { freq: 880, start: 0, duration: 0.28 },     // A5
      { freq: 1108.73, start: 0.16, duration: 0.32 }, // C#6
      { freq: 1318.51, start: 0.32, duration: 0.55 }, // E6
    ];

    notes.forEach(({ freq, start, duration }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + start);

      // Attack and exponential release
      gain.gain.setValueAtTime(0.0001, now + start);
      gain.gain.exponentialRampToValueAtTime(0.35, now + start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + start + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + start);
      osc.stop(now + start + duration);
    });
  } catch (err) {
    console.warn('[AlarmChime] Could not play sound:', err);
  }
};

/**
 * Triggers hardware vibration on supported mobile devices
 */
export const triggerDeviceVibrate = (): void => {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate([250, 100, 250, 100, 450]);
    } catch {}
  }
};

/**
 * Requests native Android system notification permissions (Android 13+ POST_NOTIFICATIONS)
 */
export const requestAlarmNotificationPermission = async (): Promise<boolean> => {
  if (Capacitor.isNativePlatform()) {
    try {
      await initNotificationChannel();
      const check = await LocalNotifications.checkPermissions();
      if (check.display === 'granted') return true;
      const req = await LocalNotifications.requestPermissions();
      return req.display === 'granted';
    } catch (e) {
      console.warn('[DeadlineAlarm] Error checking native permissions:', e);
    }
  }

  if (typeof window !== 'undefined' && 'Notification' in window) {
    if (Notification.permission === 'granted') return true;
    if (Notification.permission !== 'denied') {
      const res = await Notification.requestPermission();
      return res === 'granted';
    }
  }
  return false;
};

/**
 * Dispatches an instant real-time notification into the Android notification shade
 */
export const showSystemNotification = async (title: string, body: string, cardId?: string): Promise<void> => {
  if (Capacitor.isNativePlatform()) {
    try {
      await initNotificationChannel();
      const notifId = cardId ? getNotificationIdForCard(cardId) : Math.floor(Math.random() * 100000);
      await LocalNotifications.schedule({
        notifications: [
          {
            id: notifId,
            title,
            body,
            schedule: { at: new Date(Date.now() + 100) },
            channelId: 'offlo-task-reminders',
            extra: cardId ? { cardId } : undefined,
          },
        ],
      });
      return;
    } catch (err) {
      console.warn('[DeadlineAlarm] Native notification dispatch error:', err);
    }
  }

  if (typeof window !== 'undefined' && 'Notification' in window) {
    if (Notification.permission === 'granted') {
      try {
        new Notification(title, {
          body,
          icon: '/icon-192x192.png',
          badge: '/icon-192x192.png',
        });
      } catch {}
    }
  }
};

/**
 * Schedules a background Android notification at the exact reminder time
 */
export const scheduleCardNotification = async (card: Card, boardTitle?: string): Promise<void> => {
  if (!card || !card.dueDate || card.dueComplete || card.alarmReminder === 'none') {
    await cancelCardNotification(card.id);
    return;
  }

  const dueTimestamp = parseCardDueTimestamp(card.dueDate, card.dueTime);
  if (!dueTimestamp) return;

  const offsetMs = getReminderOffsetMs(card.alarmReminder);
  const triggerTimestamp = dueTimestamp - offsetMs;
  const now = Date.now();

  // If reminder is already in the past, do not schedule future alarm
  if (triggerTimestamp <= now) {
    return;
  }

  const notifId = getNotificationIdForCard(card.id);
  const timeStr = card.dueTime ? ` at ${card.dueTime}` : '';
  const dateStr = card.dueDate;
  const bodyText = `Due ${dateStr}${timeStr}${boardTitle ? ` • ${boardTitle}` : ''}`;

  if (Capacitor.isNativePlatform()) {
    try {
      await initNotificationChannel();
      await LocalNotifications.schedule({
        notifications: [
          {
            id: notifId,
            title: `⏰ Task Due: ${card.title}`,
            body: bodyText,
            schedule: {
              at: new Date(triggerTimestamp),
              allowWhileIdle: true,
            },
            channelId: 'offlo-task-reminders',
            actionTypeId: '',
            extra: {
              cardId: card.id,
            },
          },
        ],
      });
    } catch (err) {
      console.warn('[DeadlineAlarm] Could not schedule native notification:', err);
    }
  }
};

/**
 * Cancels any scheduled notification for a card (e.g. when completed or deleted)
 */
export const cancelCardNotification = async (cardId: string): Promise<void> => {
  if (Capacitor.isNativePlatform()) {
    try {
      const notifId = getNotificationIdForCard(cardId);
      await LocalNotifications.cancel({
        notifications: [{ id: notifId }],
      });
    } catch {}
  }
};

/**
 * Syncs all card due dates with Android's system alarm scheduler
 */
export const syncAllCardNativeNotifications = async (
  cardsInput: Card[] | Record<string, Card> | null | undefined,
  boardsInput: Board[] | null | undefined
): Promise<void> => {
  if (!Capacitor.isNativePlatform() || !cardsInput) return;

  const cardsList: Card[] = Array.isArray(cardsInput)
    ? cardsInput
    : typeof cardsInput === 'object'
      ? Object.values(cardsInput)
      : [];
  const boardsList: Board[] = Array.isArray(boardsInput) ? boardsInput : [];

  for (const card of cardsList) {
    if (card && card.dueDate && !card.dueComplete && card.alarmReminder !== 'none') {
      const board = boardsList.find((b) => b?.lists?.some((l) => l?.cardIds?.includes(card.id)));
      await scheduleCardNotification(card, board?.title);
    } else if (card) {
      await cancelCardNotification(card.id);
    }
  }
};

/**
 * Safely registers native tap listener inside React lifecycle
 */
let isTapListenerRegistered = false;
export const setupNotificationTapListener = async (): Promise<void> => {
  if (!Capacitor.isNativePlatform() || isTapListenerRegistered) return;
  try {
    await LocalNotifications.addListener('localNotificationActionPerformed', (action) => {
      const cardId = action?.notification?.extra?.cardId;
      if (cardId && typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('offlo:open-card-from-notification', { detail: { cardId } })
        );
      }
    });
    isTapListenerRegistered = true;
  } catch (err) {
    console.warn('[DeadlineAlarm] Could not attach notification action listener:', err);
  }
};

/**
 * Calculates milliseconds timestamp for a card's due date and time
 */
export const parseCardDueTimestamp = (dueDate?: string, dueTime?: string): number | null => {
  if (!dueDate) return null;

  try {
    const [year, month, day] = dueDate.split('-').map(Number);
    if (!year || !month || !day) return null;

    let hours = 9;
    let minutes = 0;
    if (dueTime) {
      const [h, m] = dueTime.split(':').map(Number);
      if (!isNaN(h)) hours = h;
      if (!isNaN(m)) minutes = m;
    }

    const d = new Date(year, month - 1, day, hours, minutes, 0, 0);
    return d.getTime();
  } catch {
    return null;
  }
};

/**
 * Evaluates alarm reminder offset in milliseconds
 */
export const getReminderOffsetMs = (reminder?: string): number => {
  switch (reminder) {
    case '15m_before':
      return 15 * 60 * 1000;
    case '1h_before':
      return 60 * 60 * 1000;
    case '1d_before':
      return 24 * 60 * 60 * 1000;
    case 'at_due_time':
    default:
      return 0;
  }
};

const STORAGE_PREFIX_ACK = 'offlo_alarm_ack_';
const STORAGE_PREFIX_SNOOZE = 'offlo_alarm_snooze_';

export const isAlarmAcknowledged = (cardId: string, dueTimestamp: number): boolean => {
  try {
    const saved = localStorage.getItem(`${STORAGE_PREFIX_ACK}${cardId}`);
    return saved === String(dueTimestamp);
  } catch {
    return false;
  }
};

export const isAlarmSnoozed = (cardId: string): boolean => {
  try {
    const snoozeUntil = localStorage.getItem(`${STORAGE_PREFIX_SNOOZE}${cardId}`);
    if (!snoozeUntil) return false;
    return Date.now() < Number(snoozeUntil);
  } catch {
    return false;
  }
};

export const acknowledgeAlarm = (cardId: string, dueTimestamp: number): void => {
  try {
    localStorage.setItem(`${STORAGE_PREFIX_ACK}${cardId}`, String(dueTimestamp));
    localStorage.removeItem(`${STORAGE_PREFIX_SNOOZE}${cardId}`);
  } catch {}
};

export const snoozeAlarm = (cardId: string, minutes: number = 10): void => {
  try {
    const snoozeUntil = Date.now() + minutes * 60 * 1000;
    localStorage.setItem(`${STORAGE_PREFIX_SNOOZE}${cardId}`, String(snoozeUntil));
  } catch {}
};

export interface ActiveAlarmItem {
  card: Card;
  board?: Board;
  dueTimestamp: number;
  triggerTimestamp: number;
  isOverdue: boolean;
}

/**
 * Checks all cards and returns any active, unacknowledged alarm
 * Safely accepts cards as an Array or a Record<string, Card> dictionary.
 */
export const findActiveAlarms = (
  cardsInput: Card[] | Record<string, Card> | null | undefined,
  boardsInput: Board[] | null | undefined
): ActiveAlarmItem[] => {
  if (!cardsInput) return [];
  const cardsList: Card[] = Array.isArray(cardsInput)
    ? cardsInput
    : typeof cardsInput === 'object'
      ? Object.values(cardsInput)
      : [];
  const boardsList: Board[] = Array.isArray(boardsInput) ? boardsInput : [];

  const now = Date.now();
  const activeAlarms: ActiveAlarmItem[] = [];

  try {
    for (const card of cardsList) {
      if (!card || !card.dueDate || card.dueComplete) continue;
      if (card.alarmReminder === 'none') continue;

      const dueTimestamp = parseCardDueTimestamp(card.dueDate, card.dueTime);
      if (!dueTimestamp) continue;

      const offsetMs = getReminderOffsetMs(card.alarmReminder);
      const triggerTimestamp = dueTimestamp - offsetMs;

      // Check if trigger time has arrived
      if (now >= triggerTimestamp) {
        if (isAlarmAcknowledged(card.id, dueTimestamp)) continue;
        if (isAlarmSnoozed(card.id)) continue;

        const board = boardsList.find((b) => b?.lists?.some((l) => l?.cardIds?.includes(card.id)));
        activeAlarms.push({
          card,
          board,
          dueTimestamp,
          triggerTimestamp,
          isOverdue: now > dueTimestamp,
        });
      }
    }
  } catch (err) {
    console.warn('[DeadlineAlarm] Error checking alarms:', err);
  }

  return activeAlarms;
};
