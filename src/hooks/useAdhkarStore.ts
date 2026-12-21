import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  CategoryId,
  DhikrItem,
  FontScale,
  PersistedState,
  TasbihPhrase,
  ThemeMode,
} from '../types/adhkar';
import { DEFAULT_TASBIH_PHRASES, INITIAL_ADHKAR } from '../data/adhkarData';
import { getTodayDateKey, getYesterdayDateKey } from '../utils/date';
import { playBeadClick, playCompletionChime, triggerHaptic } from '../utils/sound';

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
    showVirtue: true,
    fontScale: 'md',
    theme: 'system',
  };
}

function loadInitialState(): PersistedState {
  const fallback = createDefaultState();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const today = getTodayDateKey();
    const isNewDay = parsed.dateKey !== today;

    // Preserve streak if active today or yesterday, reset only if older than yesterday
    let streakDays = parsed.streakDays ?? 0;
    const lastActive = parsed.lastActiveDateKey ?? null;
    if (lastActive && lastActive !== today && lastActive !== getYesterdayDateKey()) {
      streakDays = 0;
    }

    return {
      ...fallback,
      ...parsed,
      dateKey: today,
      dailyCounts: isNewDay ? {} : parsed.dailyCounts ?? {},
      streakDays,
      lastActiveDateKey: lastActive,
    };
  } catch {
    return fallback;
  }
}

export function useAdhkarStore() {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (event: MediaQueryListEvent) => {
      setSystemPrefersDark(event.matches);
    };
    setSystemPrefersDark(mq.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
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

  const allAdhkar = useMemo<DhikrItem[]>(
    () => [...state.customAdhkar, ...INITIAL_ADHKAR],
    [state.customAdhkar]
  );

  const allTasbihPhrases = useMemo<TasbihPhrase[]>(
    () => [...DEFAULT_TASBIH_PHRASES, ...state.customTasbihPhrases],
    [state.customTasbihPhrases]
  );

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
    setState((prev) => {
      const current = prev.dailyCounts[dhikr.id] ?? 0;
      if (current >= dhikr.targetCount) {
        return prev;
      }
      const next = current + 1;
      const reachedTarget = next === dhikr.targetCount;

      if (reachedTarget) {
        playCompletionChime(prev.soundEnabled);
        triggerHaptic([14, 40, 22]);
      } else {
        playBeadClick(prev.soundEnabled);
        triggerHaptic(8);
      }

      return {
        ...prev,
        ...markActivityToday(prev),
        dailyCounts: {
          ...prev.dailyCounts,
          [dhikr.id]: next,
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
    setState((prev) => {
      const nextSession = prev.tasbihSessionCount + 1;
      const reachedTarget =
        prev.tasbihTarget > 0 && nextSession % prev.tasbihTarget === 0;

      if (reachedTarget) {
        playCompletionChime(prev.soundEnabled);
        triggerHaptic([16, 40, 26]);
      } else {
        playBeadClick(prev.soundEnabled);
        triggerHaptic(10);
      }

      return {
        ...prev,
        ...markActivityToday(prev),
        tasbihSessionCount: nextSession,
        tasbihTotalLifetime: prev.tasbihTotalLifetime + 1,
      };
    });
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

  const toggleShowVirtue = useCallback(() => {
    setState((prev) => ({ ...prev, showVirtue: !prev.showVirtue }));
  }, []);

  const setThemeMode = useCallback((theme: ThemeMode) => {
    setState((prev) => ({ ...prev, theme }));
  }, []);

  const cycleThemeMode = useCallback(() => {
    setState((prev) => {
      const next: ThemeMode =
        prev.theme === 'system'
          ? 'light'
          : prev.theme === 'light'
            ? 'dark'
            : 'system';
      return { ...prev, theme: next };
    });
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
    toggleShowVirtue,
    setThemeMode,
    cycleThemeMode,
  };
}
