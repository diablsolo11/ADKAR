import { ReminderSettings, ReminderSlotId } from '../types/adhkar';

export const DEFAULT_REMINDERS: ReminderSettings = {
  morning: { enabled: true, time: '06:30' },
  evening: { enabled: true, time: '16:30' },
  sleep: { enabled: true, time: '21:00' },
};

export const REMINDER_META: Record<
  ReminderSlotId,
  {
    id: number;
    title: string;
    body: string;
    hint: string;
    suggestedTime: string;
  }
> = {
  morning: {
    id: 101,
    title: 'أذكار الصباح',
    body: 'ابدأ يومك بحفظ الله وطمأنينة الذكر — أذكار الصباح بانتظارك.',
    hint: 'الوقت المقترح: 06:30 صباحاً (بعد الفجر والإشراق)',
    suggestedTime: '06:30',
  },
  evening: {
    id: 102,
    title: 'أذكار المساء',
    body: 'حصّن مساءك بالسكينة والذكر — حان وقت أذكار المساء.',
    hint: 'الوقت المقترح: 16:30 مساءً (بعد صلاة العصر)',
    suggestedTime: '16:30',
  },
  sleep: {
    id: 103,
    title: 'أذكار النوم',
    body: 'اختم يومك في حفظ الله — لا تنسَ أذكار النوم قبل المنام.',
    hint: 'الوقت المقترح: 21:00 ليلاً (أو 20:00 حسب وقت نومك)',
    suggestedTime: '21:00',
  },
};

const CHANNEL_ID = 'mihrab_adhkar_reminders';
const LEGACY_IDS = [101, 102, 103];
const ROLLING_DAYS = 14;
const SLOT_BASE_ID: Record<ReminderSlotId, number> = {
  morning: 1000,
  evening: 2000,
  sleep: 3000,
};
const ALL_SLOTS: ReminderSlotId[] = ['morning', 'evening', 'sleep'];
const ALL_MANAGED_IDS: number[] = [
  ...LEGACY_IDS,
  ...ALL_SLOTS.flatMap((slot) =>
    Array.from({ length: ROLLING_DAYS + 1 }, (_, i) => SLOT_BASE_ID[slot] + i)
  ),
];
const TEST_ID = 199;

export type ReminderCompletionMap = Record<ReminderSlotId, boolean>;

const DEFAULT_COMPLETION: ReminderCompletionMap = {
  morning: false,
  evening: false,
  sleep: false,
};

// Serialize cancel + schedule calls so rapid taps never leave stale or empty schedules
let syncChain: Promise<boolean> = Promise.resolve(false);

interface CapacitorLocalNotifications {
  checkPermissions?: () => Promise<{ display?: string }>;
  requestPermissions?: () => Promise<{ display?: string }>;
  createChannel?: (channel: {
    id: string;
    name: string;
    description?: string;
    importance: number;
    visibility?: number;
    vibration?: boolean;
  }) => Promise<void>;
  cancel?: (options: { notifications: { id: number }[] }) => Promise<void>;
  schedule?: (options: {
    notifications: Array<{
      id: number;
      title: string;
      body: string;
      channelId?: string;
      smallIcon?: string;
      iconColor?: string;
      schedule?: {
        on?: { hour: number; minute: number };
        at?: Date;
        repeats?: boolean;
        allowWhileIdle?: boolean;
      };
      extra?: Record<string, string>;
    }>;
  }) => Promise<void>;
  addListener?: (
    eventName: string,
    listener: (event: {
      notification?: { extra?: Record<string, string> };
    }) => void
  ) => Promise<{ remove: () => void }>;
}

interface WindowWithCapNotifications extends Window {
  Capacitor?: {
    isNativePlatform?: () => boolean;
    Plugins?: {
      LocalNotifications?: CapacitorLocalNotifications;
    };
  };
}

function getNativePlugin(): CapacitorLocalNotifications | null {
  if (typeof window === 'undefined') return null;
  try {
    const cap = (window as WindowWithCapNotifications).Capacitor;
    if (cap?.isNativePlatform?.() && cap.Plugins?.LocalNotifications) {
      return cap.Plugins.LocalNotifications;
    }
  } catch {
    return null;
  }
  return null;
}

export function isNativeNotificationPlatform(): boolean {
  return getNativePlugin() !== null;
}

function parseTime(hhmm: string): { hour: number; minute: number } {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  return {
    hour: Number.isFinite(h) && h >= 0 && h <= 23 ? h : 6,
    minute: Number.isFinite(m) && m >= 0 && m <= 59 ? m : 30,
  };
}

export async function ensureNotificationPermission(): Promise<
  'granted' | 'denied' | 'unsupported'
> {
  const native = getNativePlugin();
  if (native) {
    try {
      const checked = await native.checkPermissions?.();
      if (checked?.display === 'granted') {
        await ensureAndroidChannel(native);
        return 'granted';
      }
      const requested = await native.requestPermissions?.();
      if (requested?.display === 'granted') {
        await ensureAndroidChannel(native);
        return 'granted';
      }
      return 'denied';
    } catch {
      return 'denied';
    }
  }

  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  if (Notification.permission === 'granted') return 'granted';
  if (Notification.permission === 'denied') return 'denied';
  try {
    const res = await Notification.requestPermission();
    return res === 'granted' ? 'granted' : 'denied';
  } catch {
    return 'denied';
  }
}

async function ensureAndroidChannel(native: CapacitorLocalNotifications): Promise<void> {
  if (!native.createChannel) return;
  try {
    await native.createChannel({
      id: CHANNEL_ID,
      name: 'تذكيرات مِحراب الأذكار',
      description: 'تنبيهات يومية لأذكار الصباح والمساء والنوم',
      importance: 4,
      visibility: 1,
      vibration: true,
    });
  } catch {
    // Channel may already exist or not be supported on older OS
  }
}

function buildUpcomingDatesForSlot(
  hhmm: string,
  completedToday: boolean
): Array<{ offset: number; at: Date }> {
  const { hour, minute } = parseTime(hhmm);
  const now = new Date();
  const minFutureMs = now.getTime() + 5000;
  const results: Array<{ offset: number; at: Date }> = [];

  for (let offset = completedToday ? 1 : 0; offset <= ROLLING_DAYS; offset++) {
    if (results.length >= ROLLING_DAYS) break;
    const target = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + offset,
      hour,
      minute,
      0,
      0
    );
    if (target.getTime() > minFutureMs) {
      results.push({ offset, at: target });
    }
  }

  return results;
}

async function performSyncScheduledReminders(
  reminders: ReminderSettings,
  completedToday: ReminderCompletionMap
): Promise<boolean> {
  const native = getNativePlugin();
  if (!native) return false;

  try {
    const checked = await native.checkPermissions?.();
    if (checked?.display && checked.display !== 'granted') {
      return false;
    }

    await ensureAndroidChannel(native);
    await native.cancel?.({
      notifications: ALL_MANAGED_IDS.map((id) => ({ id })),
    });

    const toSchedule = ALL_SLOTS.filter((slot) => reminders[slot].enabled).flatMap(
      (slot) => {
        const meta = REMINDER_META[slot];
        const baseId = SLOT_BASE_ID[slot];
        const dates = buildUpcomingDatesForSlot(
          reminders[slot].time,
          Boolean(completedToday[slot])
        );
        return dates.map(({ offset, at }) => ({
          id: baseId + offset,
          title: meta.title,
          body: meta.body,
          channelId: CHANNEL_ID,
          smallIcon: 'ic_stat_mihrab',
          iconColor: '#0F5C4A',
          schedule: {
            at,
            allowWhileIdle: true,
          },
          extra: { category: slot },
        }));
      }
    );

    if (toSchedule.length > 0) {
      await native.schedule?.({ notifications: toSchedule });
    }
    return true;
  } catch {
    return false;
  }
}

export function syncScheduledReminders(
  reminders: ReminderSettings,
  completedToday: ReminderCompletionMap = DEFAULT_COMPLETION
): Promise<boolean> {
  const next = syncChain
    .catch(() => false)
    .then(() => performSyncScheduledReminders(reminders, completedToday));
  syncChain = next;
  return next;
}

export async function sendTestReminderNotification(): Promise<
  'sent_native' | 'sent_web' | 'denied' | 'unsupported'
> {
  const perm = await ensureNotificationPermission();
  if (perm !== 'granted') return perm;

  const native = getNativePlugin();
  if (native) {
    try {
      await native.schedule?.({
        notifications: [
          {
            id: TEST_ID,
            title: 'مِحراب الأذكار · تجربة التذكير',
            body: 'الإشعارات تعمل بنجاح! سيصلك تذكيرك اليومي في الوقت المحدد.',
            channelId: CHANNEL_ID,
            smallIcon: 'ic_stat_mihrab',
            iconColor: '#0F5C4A',
            schedule: {
              at: new Date(Date.now() + 2000),
              allowWhileIdle: true,
            },
            extra: { category: 'morning' },
          },
        ],
      });
      return 'sent_native';
    } catch {
      return 'unsupported';
    }
  }

  try {
    new Notification('مِحراب الأذكار · تجربة التذكير', {
      body: 'الإشعارات تعمل بنجاح! في نسخة الهاتف (APK) ستصلك يومياً حتى والتطبيق مغلق.',
      icon: '/pwa-192x192.png',
    });
    return 'sent_web';
  } catch {
    return 'unsupported';
  }
}

export function listenToNotificationOpens(
  onOpenCategory: (category: ReminderSlotId) => void
): () => void {
  const native = getNativePlugin();
  if (!native?.addListener) return () => {};

  let cleanup: (() => void) | null = null;
  let cancelled = false;

  try {
    const maybePromise = native.addListener(
      'localNotificationActionPerformed',
      (event) => {
        try {
          const cat = event?.notification?.extra?.category;
          if (cat === 'morning' || cat === 'evening' || cat === 'sleep') {
            onOpenCategory(cat);
          }
        } catch {
          // Ignore malformed notification payload
        }
      }
    );

    Promise.resolve(maybePromise)
      .then((handle) => {
        if (!handle || typeof handle.remove !== 'function') return;
        if (cancelled) {
          handle.remove();
        } else {
          cleanup = () => {
            try {
              handle.remove();
            } catch {
              // Ignore cleanup errors
            }
          };
        }
      })
      .catch(() => {});
  } catch {
    return () => {};
  }

  return () => {
    cancelled = true;
    cleanup?.();
  };
}
