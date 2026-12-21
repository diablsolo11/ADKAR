export type CategoryId =
  | 'morning'
  | 'evening'
  | 'after_prayer'
  | 'sleep'
  | 'waking'
  | 'duas';

export type AppTab = 'adhkar' | 'tasbih' | 'duas' | 'favorites';

export type FontScale = 'sm' | 'md' | 'lg';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface DhikrItem {
  id: string;
  category: CategoryId;
  title?: string;
  text: string;
  targetCount: number;
  virtue?: string;
  source?: string;
  isCustom?: boolean;
}

export interface CategoryMeta {
  id: CategoryId;
  name: string;
  shortName: string;
  description: string;
  timeHint: string;
  image?: string;
  imageAlt?: string;
}

export interface TasbihPhrase {
  id: string;
  arabic: string;
  subtitle: string;
  defaultTarget: number;
  isCustom?: boolean;
}

export interface PersistedState {
  dateKey: string;
  dailyCounts: Record<string, number>;
  favorites: string[];
  customAdhkar: DhikrItem[];
  customTasbihPhrases: TasbihPhrase[];
  tasbihTotalLifetime: number;
  tasbihSessionCount: number;
  activeTasbihId: string;
  tasbihTarget: number; // 0 means open/infinite
  streakDays: number;
  lastActiveDateKey: string | null;
  soundEnabled: boolean;
  showVirtue: boolean;
  fontScale: FontScale;
  theme: ThemeMode;
}
