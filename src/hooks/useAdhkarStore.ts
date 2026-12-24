import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  CategoryId,
  DhikrItem,
  FontScale,
  NumeralSystem,
  PersistedState,
  ReminderSlot,
  ReminderSlotId,
  TasbihPhrase,
  ThemeMode,
} from '../types/adhkar';
import { DEFAULT_TASBIH_PHRASES, INITIAL_ADHKAR } from '../data/adhkarData';
import { getTodayDateKey, getYesterdayDateKey } from '../utils/date';
import { playBeadClick, playCompletionChime, triggerHaptic } from '../utils/sound';
import {
  DEFAULT_REMINDERS,
  ReminderCompletionMap,
  syncScheduledReminders,
} from '../utils/notifications';

const STORAGE_KEY = 'mihrab_adhkar_state_v1';

function createDefaultState(): PersistedState {
  const today = getTodayDateKey();
  return {
    dateKey: today,
    dailyCounts: {},
    favorites: ['m-4', 'd-2'],
    customAdhkar: [],
    customTasbihPhrases: [],
    tasbihTotalLifetime: 0,
    tasbihSessionCount: 0,
    activeTasbihId: DEFAULT_TASBIH_PHRASES[0].id,
    tasbihTarget: 33,
    streakDays: 0,
    lastActiveDateKey: null,
    soundEnabled: true,
    vibrationEnabled: true,
    showVirtue: true,
    fontScale: 'md',
    theme: 'system',
    numeralSystem: 'western',
    reminders: {
      morning: { ...DEFAULT_REMINDERS.morning },
      evening: { ...DEFAULT_REMINDERS.evening },
      sleep: { ...DEFAULT_REMINDERS.sleep },
    },
  };
}

function sanitizeReminderSlot(
  raw: unknown,
  fallback: ReminderSlot
): ReminderSlot {
  if (!raw || typeof raw !== 'object') return { ...fallback };
  const candidate = raw as Partial<ReminderSlot>;
  const time =
    typeof candidate.time === 'string' && /^\d{2}:\d{2}$/.test(candidate.time)
      ? candidate.time
      : fallback.time;
  return {
    enabled: Boolean(candidate.enabled),
    time,
  };
}

function loadInitialState(): PersistedState {
  const fallback = createDefaultState();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedState> | null;
    if (!parsed || typeof parsed !== 'object') return fallback;
    const today = getTodayDateKey();
    const isNewDay = parsed.dateKey !== today;

    // Preserve streak if active today or yesterday, reset only if older than yesterday
    let streakDays =
      typeof parsed.streakDays === 'number' && Number.isFinite(parsed.streakDays)
        ? Math.max(0, parsed.streakDays)
        : 0;
    const lastActive =
      typeof parsed.lastActiveDateKey === 'string'
        ? parsed.lastActiveDateKey
        : null;
    if (lastActive && lastActive !== today && lastActive !== getYesterdayDateKey()) {
      streakDays = 0;
    }

    const theme: ThemeMode =
      parsed.theme === 'light' || parsed.theme === 'dark' || parsed.theme === 'system'
        ? parsed.theme
        : fallback.theme;
    const fontScale: FontScale =
      parsed.fontScale === 'sm' || parsed.fontScale === 'md' || parsed.fontScale === 'lg'
        ? parsed.fontScale
        : fallback.fontScale;
    const numeralSystem: NumeralSystem =
      parsed.numeralSystem === 'western' || parsed.numeralSystem === 'eastern'
        ? parsed.numeralSystem
        : fallback.numeralSystem;

    return {
      ...fallback,
      ...parsed,
      dateKey: today,
      dailyCounts:
        !isNewDay &&
        parsed.dailyCounts &&
        typeof parsed.dailyCounts === 'object' &&
        !Array.isArray(parsed.dailyCounts)
          ? parsed.dailyCounts
          : {},
      favorites: Array.isArray(parsed.favorites)
        ? parsed.favorites.filter((id): id is string => typeof id === 'string')
        : fallback.favorites,
      customAdhkar: Array.isArray(parsed.customAdhkar)
        ? parsed.customAdhkar
        : [],
      customTasbihPhrases: Array.isArray(parsed.customTasbihPhrases)
        ? parsed.customTasbihPhrases
        : [],
      tasbihTotalLifetime:
        typeof parsed.tasbihTotalLifetime === 'number' &&
        Number.isFinite(parsed.tasbihTotalLifetime)
          ? Math.max(0, parsed.tasbihTotalLifetime)
          : 0,
      tasbihSessionCount:
        typeof parsed.tasbihSessionCount === 'number' &&
        Number.isFinite(parsed.tasbihSessionCount)
          ? Math.max(0, parsed.tasbihSessionCount)
          : 0,
      activeTasbihId:
        typeof parsed.activeTasbihId === 'string' && parsed.activeTasbihId
          ? parsed.activeTasbihId
          : fallback.activeTasbihId,
      tasbihTarget:
        typeof parsed.tasbihTarget === 'number' &&
        Number.isFinite(parsed.tasbihTarget)
          ? Math.max(0, parsed.tasbihTarget)
          : fallback.tasbihTarget,
      streakDays,
      lastActiveDateKey: lastActive,
      soundEnabled:
        typeof parsed.soundEnabled === 'boolean'
          ? parsed.soundEnabled
          : fallback.soundEnabled,
      vibrationEnabled:
        typeof parsed.vibrationEnabled === 'boolean'
          ? parsed.vibrationEnabled
          : fallback.vibrationEnabled,
      showVirtue:
        typeof parsed.showVirtue === 'boolean'
          ? parsed.showVirtue
          : fallback.showVirtue,
      fontScale,
      theme,
      numeralSystem,
      reminders: {
        morning: sanitizeReminderSlot(
          parsed.reminders?.morning,
          DEFAULT_REMINDERS.morning
        ),
        evening: sanitizeReminderSlot(
          parsed.reminders?.evening,
          DEFAULT_REMINDERS.evening
        ),
        sleep: sanitizeReminderSlot(
          parsed.reminders?.sleep,
          DEFAULT_REMINDERS.sleep
        ),
      },
    };
  } catch {
    return fallback;
  }
}

export function useAdhkarStore() {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const stateRef = useRef<PersistedState>(state);
  stateRef.current = state;
  const remindersTouchedRef = useRef(false);
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    try {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    try {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      const handleChange = (event: MediaQueryListEvent) => {
        setSystemPrefersDark(event.matches);
      };
      setSystemPrefersDark(mq.matches);
      if (typeof mq.addEventListener === 'function') {
        mq.addEventListener('change', handleChange);
        return () => mq.removeEventListener('change', handleChange);
      }
      if (typeof mq.addListener === 'function') {
        mq.addListener(handleChange);
        return () => mq.removeListener(handleChange);
      }
    } catch {
      // Ignore matchMedia errors on older WebViews
    }
  }, []);

  const resolvedTheme: 'light' | 'dark' =
    state.theme === 'system'
      ? systemPrefersDark
        ? 'dark'
        : 'light'
      : state.theme;

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (resolvedTheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [resolvedTheme]);

  // Reset daily counts cleanly if the app stays in memory across midnight
  useEffect(() => {
    const checkDayRollover = () => {
      const today = getTodayDateKey();
      setState((prev) => {
        if (prev.dateKey === today) return prev;
        const yesterday = getYesterdayDateKey();
        const keepStreak =
          prev.lastActiveDateKey === today || prev.lastActiveDateKey === yesterday;
        return {
          ...prev,
          dateKey: today,
          dailyCounts: {},
          streakDays: keepStreak ? prev.streakDays : 0,
        };
      });
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        checkDayRollover();
      }
    };

    window.addEventListener('focus', checkDayRollover);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('focus', checkDayRollover);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const allAdhkar = useMemo<DhikrItem[]>(
    () => [...state.customAdhkar, ...INITIAL_ADHKAR],
    [state.customAdhkar]
  );

  const allTasbihPhrases = useMemo<TasbihPhrase[]>(
    () => [...DEFAULT_TASBIH_PHRASES, ...state.customTasbihPhrases],
    [state.customTasbihPhrases]
  );

  const completedReminderSlots = useMemo<ReminderCompletionMap>(() => {
    const slots: ReminderSlotId[] = ['morning', 'evening', 'sleep'];
    const completed: ReminderCompletionMap = {
      morning: false,
      evening: false,
      sleep: false,
    };
    for (const slot of slots) {
      const items = allAdhkar.filter((item) => item.category === slot);
      completed[slot] =
        items.length > 0 &&
        items.every((item) => (state.dailyCounts[item.id] ?? 0) >= item.targetCount);
    }
    return completed;
  }, [allAdhkar, state.dailyCounts]);

  useEffect(() => {
    const anyEnabled =
      state.reminders.morning.enabled ||
      state.reminders.evening.enabled ||
      state.reminders.sleep.enabled;
    if (!anyEnabled && !remindersTouchedRef.current) {
      return;
    }
    remindersTouchedRef.current = true;
    syncScheduledReminders(state.reminders, {
      morning: completedReminderSlots.morning,
      evening: completedReminderSlots.evening,
      sleep: completedReminderSlots.sleep,
    }).catch(() => {});
  }, [
    state.dateKey,
    state.reminders,
    completedReminderSlots.morning,
    completedReminderSlots.evening,
    completedReminderSlots.sleep,
  ]);

  const markActivityToday = (prev: PersistedState): Partial<PersistedState> => {
    const today = getTodayDateKey();
    if (prev.lastActiveDateKey === today) {
      return {};
    }
    const yesterday = getYesterdayDateKey();
    const nextStreak =
      prev.lastActiveDateKey === yesterday ? prev.streakDays + 1 : 1;
    return {
      lastActiveDateKey: today,
      streakDays: nextStreak,
    };
  };

  const incrementDhikr = useCallback((dhikr: DhikrItem) => {
    const snap = stateRef.current;
    const current = snap.dailyCounts[dhikr.id] ?? 0;
    if (current >= dhikr.targetCount) {
      return;
    }
    const next = current + 1;
    const reachedTarget = next === dhikr.targetCount;

    if (reachedTarget) {
      playCompletionChime(snap.soundEnabled);
      triggerHaptic('complete', snap.vibrationEnabled);
    } else {
      playBeadClick(snap.soundEnabled);
      triggerHaptic('tap', snap.vibrationEnabled);
    }

    setState((prev) => {
      const prevCount = prev.dailyCounts[dhikr.id] ?? 0;
      if (prevCount >= dhikr.targetCount) {
        return prev;
      }
      return {
        ...prev,
        ...markActivityToday(prev),
        dailyCounts: {
          ...prev.dailyCounts,
          [dhikr.id]: prevCount + 1,
        },
        tasbihTotalLifetime: prev.tasbihTotalLifetime + 1,
      };
    });
  }, []);

  const resetDhikr = useCallback((id: string) => {
    setState((prev) => {
      const nextCounts = { ...prev.dailyCounts };
      delete nextCounts[id];
      return {
        ...prev,
        dailyCounts: nextCounts,
      };
    });
  }, []);

  const resetCategoryCounts = useCallback(
    (category: CategoryId) => {
      const categoryIds = new Set(
        allAdhkar.filter((item) => item.category === category).map((i) => i.id)
      );
      setState((prev) => {
        const nextCounts: Record<string, number> = {};
        for (const [key, value] of Object.entries(prev.dailyCounts)) {
          if (!categoryIds.has(key)) {
            nextCounts[key] = value;
          }
        }
        return {
          ...prev,
          dailyCounts: nextCounts,
        };
      });
    },
    [allAdhkar]
  );

  const toggleFavorite = useCallback((id: string) => {
    setState((prev) => {
      const exists = prev.favorites.includes(id);
      return {
        ...prev,
        favorites: exists
          ? prev.favorites.filter((favId) => favId !== id)
          : [id, ...prev.favorites],
      };
    });
  }, []);

  const addCustomDhikr = useCallback(
    (payload: {
      title: string;
      text: string;
      targetCount: number;
      category: CategoryId;
      virtue?: string;
    }) => {
      const newItem: DhikrItem = {
        id: `custom-${Date.now()}`,
        category: payload.category,
        title: payload.title.trim() || 'ذكر خاص',
        text: payload.text.trim(),
        targetCount: Math.max(1, Math.min(1000, payload.targetCount)),
        virtue: payload.virtue?.trim() || undefined,
        source: 'أذكاري الخاصة',
        isCustom: true,
      };
      setState((prev) => ({
        ...prev,
        customAdhkar: [newItem, ...prev.customAdhkar],
      }));
      return newItem;
    },
    []
  );

  const deleteCustomDhikr = useCallback((id: string) => {
    setState((prev) => {
      const nextCounts = { ...prev.dailyCounts };
      delete nextCounts[id];
      return {
        ...prev,
        customAdhkar: prev.customAdhkar.filter((item) => item.id !== id),
        favorites: prev.favorites.filter((favId) => favId !== id),
        dailyCounts: nextCounts,
      };
    });
  }, []);

  const incrementTasbih = useCallback(() => {
    const snap = stateRef.current;
    const nextSession = snap.tasbihSessionCount + 1;
    const reachedTarget =
      snap.tasbihTarget > 0 && nextSession % snap.tasbihTarget === 0;

    if (reachedTarget) {
      playCompletionChime(snap.soundEnabled);
      triggerHaptic('complete', snap.vibrationEnabled);
    } else {
      playBeadClick(snap.soundEnabled);
      triggerHaptic('tap', snap.vibrationEnabled);
    }

    setState((prev) => ({
      ...prev,
      ...markActivityToday(prev),
      tasbihSessionCount: prev.tasbihSessionCount + 1,
      tasbihTotalLifetime: prev.tasbihTotalLifetime + 1,
    }));
  }, []);

  const resetTasbihSession = useCallback(() => {
    setState((prev) => ({
      ...prev,
      tasbihSessionCount: 0,
    }));
  }, []);

  const selectTasbihPhrase = useCallback(
    (id: string) => {
      const found = allTasbihPhrases.find((p) => p.id === id);
      setState((prev) => ({
        ...prev,
        activeTasbihId: id,
        tasbihSessionCount: 0,
        tasbihTarget: found ? found.defaultTarget : prev.tasbihTarget,
      }));
    },
    [allTasbihPhrases]
  );

  const setTasbihTarget = useCallback((target: number) => {
    setState((prev) => ({
      ...prev,
      tasbihTarget: target,
    }));
  }, []);

  const addCustomTasbihPhrase = useCallback(
    (arabic: string, defaultTarget: number) => {
      const trimmed = arabic.trim();
      if (!trimmed) return;
      const newPhrase: TasbihPhrase = {
        id: `t-custom-${Date.now()}`,
        arabic: trimmed,
        subtitle: 'تسبيح مضاف شخصياً',
        defaultTarget: Math.max(0, Math.min(1000, defaultTarget)),
        isCustom: true,
      };
      setState((prev) => ({
        ...prev,
        customTasbihPhrases: [...prev.customTasbihPhrases, newPhrase],
        activeTasbihId: newPhrase.id,
        tasbihTarget: newPhrase.defaultTarget,
        tasbihSessionCount: 0,
      }));
    },
    []
  );

  const deleteCustomTasbihPhrase = useCallback((id: string) => {
    setState((prev) => {
      const remaining = prev.customTasbihPhrases.filter((p) => p.id !== id);
      const nextActive =
        prev.activeTasbihId === id
          ? DEFAULT_TASBIH_PHRASES[0].id
          : prev.activeTasbihId;
      return {
        ...prev,
        customTasbihPhrases: remaining,
        activeTasbihId: nextActive,
        tasbihSessionCount: prev.activeTasbihId === id ? 0 : prev.tasbihSessionCount,
      };
    });
  }, []);

  const setFontScale = useCallback((fontScale: FontScale) => {
    setState((prev) => ({ ...prev, fontScale }));
  }, []);

  const toggleSound = useCallback(() => {
    setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  const toggleVibration = useCallback(() => {
    const nextEnabled = !stateRef.current.vibrationEnabled;
    if (nextEnabled) {
      triggerHaptic('tap', true);
    }
    setState((prev) => ({ ...prev, vibrationEnabled: nextEnabled }));
  }, []);

  const toggleShowVirtue = useCallback(() => {
    setState((prev) => ({ ...prev, showVirtue: !prev.showVirtue }));
  }, []);

  const setThemeMode = useCallback((theme: ThemeMode) => {
    setState((prev) => ({ ...prev, theme }));
  }, []);

  const cycleThemeMode = useCallback(() => {
    setState((prev) => {
      const currentResolved: 'light' | 'dark' =
        prev.theme === 'system'
          ? systemPrefersDark
            ? 'dark'
            : 'light'
          : prev.theme;
      return {
        ...prev,
        theme: currentResolved === 'dark' ? 'light' : 'dark',
      };
    });
  }, [systemPrefersDark]);

  const setNumeralSystem = useCallback((numeralSystem: NumeralSystem) => {
    setState((prev) => ({ ...prev, numeralSystem }));
  }, []);

  const updateReminderSlot = useCallback(
    (slot: ReminderSlotId, patch: Partial<ReminderSlot>) => {
      setState((prev) => ({
        ...prev,
        reminders: {
          ...prev.reminders,
          [slot]: {
            ...prev.reminders[slot],
            ...patch,
          },
        },
      }));
    },
    []
  );

  const enableSuggestedReminders = useCallback(() => {
    setState((prev) => ({
      ...prev,
      reminders: {
        morning: { enabled: true, time: DEFAULT_REMINDERS.morning.time },
        evening: { enabled: true, time: DEFAULT_REMINDERS.evening.time },
        sleep: { enabled: true, time: DEFAULT_REMINDERS.sleep.time },
      },
    }));
  }, []);

  const completedTodayCount = useMemo(() => {
    return allAdhkar.reduce((acc, item) => {
      const count = state.dailyCounts[item.id] ?? 0;
      return acc + (count >= item.targetCount ? 1 : 0);
    }, 0);
  }, [allAdhkar, state.dailyCounts]);

  return {
    state,
    resolvedTheme,
    allAdhkar,
    allTasbihPhrases,
    completedTodayCount,
    completedReminderSlots,
    incrementDhikr,
    resetDhikr,
    resetCategoryCounts,
    toggleFavorite,
    addCustomDhikr,
    deleteCustomDhikr,
    incrementTasbih,
    resetTasbihSession,
    selectTasbihPhrase,
    setTasbihTarget,
    addCustomTasbihPhrase,
    deleteCustomTasbihPhrase,
    setFontScale,
    toggleSound,
    toggleVibration,
    toggleShowVirtue,
    setThemeMode,
    cycleThemeMode,
    setNumeralSystem,
    updateReminderSlot,
    enableSuggestedReminders,
  };
}
