import {
  Bell,
  Bookmark,
  BookOpen,
  CircleDot,
  HeartHandshake,
  Moon,
  Smartphone,
  Sun,
} from 'lucide-react';
import { AppTab, ThemeMode } from '../types/adhkar';

interface NavigationChromeProps {
  activeTab: AppTab;
  themeMode: ThemeMode;
  hasActiveReminders: boolean;
  onSelectTab: (tab: AppTab) => void;
  onCycleTheme: () => void;
  onOpenReminders: () => void;
}

const NAV_ITEMS: { id: AppTab; label: string; icon: typeof BookOpen }[] = [
  { id: 'adhkar', label: 'الأذكار', icon: BookOpen },
  { id: 'tasbih', label: 'المسبحة', icon: CircleDot },
  { id: 'duas', label: 'الأدعية', icon: HeartHandshake },
  { id: 'favorites', label: 'المفضلة', icon: Bookmark },
];

const THEME_META: Record<ThemeMode, { label: string; aria: string }> = {
  system: {
    label: 'تلقائي',
    aria: 'الوضع التلقائي حسب الهاتف — اضغط للتبديل إلى الفاتح',
  },
  light: {
    label: 'فاتح',
    aria: 'الوضع الفاتح — اضغط للتبديل إلى الداكن',
  },
  dark: {
    label: 'داكن',
    aria: 'الوضع الداكن — اضغط للتبديل إلى التلقائي حسب الهاتف',
  },
};

export function NavigationChrome({
  activeTab,
  themeMode,
  hasActiveReminders,
  onSelectTab,
  onCycleTheme,
  onOpenReminders,
}: NavigationChromeProps) {
  const themeInfo = THEME_META[themeMode] ?? THEME_META.system;

  return (
    <>
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 pt-[env(safe-area-inset-top)] bg-[#F6F7F5]/92 dark:bg-[#0C1210]/92 backdrop-blur-md border-b border-[#E5E8E3] dark:border-[#22302B]">
        <div className="max-w-7xl mx-auto h-[54px] md:h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Single Text Element Wordmark */}
          <button
            type="button"
            onClick={() => onSelectTab('adhkar')}
            className="font-dhikr text-xl sm:text-2xl font-bold tracking-tight text-[#141F1B] dark:text-[#EDF2EF] whitespace-nowrap shrink-0 cursor-pointer"
          >
            مِحراب الأذكار
          </button>

          {/* Zone 2: 4 Single-Line Clean Text Nav Links (Desktop) */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden md:flex items-center gap-7"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'text-[#0F5C4A] dark:text-[#4BC5A6]'
                      : 'text-[#52625B] dark:text-[#94A8A0] hover:text-[#141F1B] dark:hover:text-[#EDF2EF]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 inset-x-0 h-[2px] bg-[#0F5C4A] dark:bg-[#2CA587] rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Reminders Bell + Theme Mode Cycle Button */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenReminders}
              aria-label="إعدادات تذكيرات الأذكار اليومية"
              className="relative min-h-[38px] min-w-[38px] md:min-h-[40px] md:min-w-[40px] rounded-xl border border-[#DCE1DA] dark:border-[#273832] bg-white/80 dark:bg-[#131C19] text-[#141F1B] dark:text-[#EDF2EF] inline-flex items-center justify-center hover:bg-[#ECEFE9] dark:hover:bg-[#1B2723] transition-colors shrink-0 cursor-pointer"
            >
              <Bell
                className={`w-4 h-4 ${
                  hasActiveReminders
                    ? 'text-[#0F5C4A] dark:text-[#4BC5A6]'
                    : 'text-[#52625B] dark:text-[#94A8A0]'
                }`}
                aria-hidden="true"
              />
              {hasActiveReminders && (
                <span
                  aria-hidden="true"
                  className="absolute top-2 left-2 w-2 h-2 rounded-full bg-[#0F5C4A] dark:bg-[#2CA587]"
                />
              )}
            </button>

            <button
              type="button"
              onClick={onCycleTheme}
              aria-label={themeInfo.aria}
              className="min-h-[38px] px-3 md:min-h-[40px] md:px-3.5 rounded-xl border border-[#DCE1DA] dark:border-[#273832] bg-white/80 dark:bg-[#131C19] text-[#141F1B] dark:text-[#EDF2EF] text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[#ECEFE9] dark:hover:bg-[#1B2723] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {themeMode === 'dark' ? (
                <Moon className="w-4 h-4 text-[#D4AF66]" aria-hidden="true" />
              ) : themeMode === 'light' ? (
                <Sun className="w-4 h-4 text-[#0F5C4A]" aria-hidden="true" />
              ) : (
                <Smartphone
                  className="w-4 h-4 text-[#0F5C4A] dark:text-[#4BC5A6]"
                  aria-hidden="true"
                />
              )}
              <span>{themeInfo.label}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav
        aria-label="التنقل السفلي"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 pb-[env(safe-area-inset-bottom)] bg-white/95 dark:bg-[#131C19]/95 backdrop-blur-md border-t border-[#E5E8E3] dark:border-[#22302B]"
      >
        <div className="h-14 grid grid-cols-4 items-center">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`h-full flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#0F5C4A] dark:text-[#4BC5A6]'
                    : 'text-[#62726B] dark:text-[#849991]'
                }`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
                <span className="text-[11px] font-medium whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
