import { useMemo, useRef, useState } from 'react';
import {
  BookOpenCheck,
  Eye,
  EyeOff,
  Maximize2,
  Moon,
  RotateCcw,
  Search,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AppTab, CategoryId, DhikrItem, FontScale } from './types/adhkar';
import { CATEGORIES } from './data/adhkarData';
import { useAdhkarStore } from './hooks/useAdhkarStore';
import { formatArabicNumber } from './utils/date';
import { NavigationChrome } from './components/NavigationChrome';
import { HeroSanctuary } from './components/HeroSanctuary';
import { DhikrCard } from './components/DhikrCard';
import { FocusReaderModal } from './components/FocusReaderModal';
import { TasbihView } from './components/TasbihView';
import { AddDhikrModal } from './components/AddDhikrModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';

const FONT_OPTIONS: { id: FontScale; label: string }[] = [
  { id: 'sm', label: 'صغير' },
  { id: 'md', label: 'متوسط' },
  { id: 'lg', label: 'كبير' },
];

export default function App() {
  const {
    state,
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
    toggleTheme,
  } = useAdhkarStore();

  const [activeTab, setActiveTab] = useState<AppTab>('adhkar');
  const [activeCategory, setActiveCategory] = useState<CategoryId>('morning');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [focusState, setFocusState] = useState<{
    items: DhikrItem[];
    index: number;
  } | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const adhkarSectionRef = useRef<HTMLDivElement | null>(null);

  const handleStartRecommended = (category: CategoryId) => {
    setActiveTab('adhkar');
    setActiveCategory(category);
    setSearchQuery('');
    window.setTimeout(() => {
      adhkarSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  // Compute progress per category
  const categoryProgress = useMemo(() => {
    const map: Record<string, { done: number; total: number }> = {};
    for (const cat of CATEGORIES) {
      const list = allAdhkar.filter((item) => item.category === cat.id);
      const done = list.filter(
        (item) => (state.dailyCounts[item.id] ?? 0) >= item.targetCount
      ).length;
      map[cat.id] = { done, total: list.length };
    }
    return map;
  }, [allAdhkar, state.dailyCounts]);

  // Filtered list for current view
  const displayedAdhkar = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    if (activeTab === 'duas') {
      const duas = allAdhkar.filter((item) => item.category === 'duas');
      if (!q) return duas;
      return duas.filter(
        (item) =>
          item.text.toLowerCase().includes(q) ||
          (item.title ?? '').toLowerCase().includes(q) ||
          (item.virtue ?? '').toLowerCase().includes(q)
      );
    }

    if (activeTab === 'favorites') {
      const favSet = new Set(state.favorites);
      const favItems = allAdhkar.filter((item) => favSet.has(item.id));
      if (!q) return favItems;
      return favItems.filter(
        (item) =>
          item.text.toLowerCase().includes(q) ||
          (item.title ?? '').toLowerCase().includes(q)
      );
    }

    // Main Adhkar tab
    if (q) {
      return allAdhkar.filter(
        (item) =>
          item.category !== 'duas' &&
          (item.text.toLowerCase().includes(q) ||
            (item.title ?? '').toLowerCase().includes(q) ||
            (item.virtue ?? '').toLowerCase().includes(q))
      );
    }

    return allAdhkar.filter((item) => item.category === activeCategory);
  }, [activeTab, activeCategory, allAdhkar, searchQuery, state.favorites]);

  const activeCategoryMeta =
    CATEGORIES.find((c) => c.id === activeCategory) ?? CATEGORIES[0];

  const featuredCollections = CATEGORIES.filter((c) => c.image);

  const openFocusForItem = (dhikr: DhikrItem) => {
    const idx = displayedAdhkar.findIndex((i) => i.id === dhikr.id);
    setFocusState({
      items: displayedAdhkar,
      index: idx >= 0 ? idx : 0,
    });
  };

  const openFocusForCollection = () => {
    if (displayedAdhkar.length === 0) return;
    const firstIncomplete = displayedAdhkar.findIndex(
      (item) => (state.dailyCounts[item.id] ?? 0) < item.targetCount
    );
    setFocusState({
      items: displayedAdhkar,
      index: firstIncomplete >= 0 ? firstIncomplete : 0,
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F5] dark:bg-[#0C1210] text-[#141F1B] dark:text-[#EDF2EF] pb-16 md:pb-0">
      <NavigationChrome
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setSearchQuery('');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenAddDhikr={() => setIsAddModalOpen(true)}
      />

      <main className="flex-1">
        {/* ================= TAB: TASBIH ================= */}
        {activeTab === 'tasbih' ? (
          <TasbihView
            phrases={allTasbihPhrases}
            activePhraseId={state.activeTasbihId}
            sessionCount={state.tasbihSessionCount}
            lifetimeCount={state.tasbihTotalLifetime}
            target={state.tasbihTarget}
            soundEnabled={state.soundEnabled}
            onIncrement={incrementTasbih}
            onResetSession={resetTasbihSession}
            onSelectPhrase={selectTasbihPhrase}
            onSetTarget={setTasbihTarget}
            onAddPhrase={addCustomTasbihPhrase}
            onDeletePhrase={deleteCustomTasbihPhrase}
            onToggleSound={toggleSound}
          />
        ) : (
          <>
            {/* Show Hero Sanctuary on main Adhkar tab */}
            {activeTab === 'adhkar' && (
              <>
                <HeroSanctuary
                  completedToday={completedTodayCount}
                  totalAdhkarCount={allAdhkar.length}
                  tasbihLifetime={state.tasbihTotalLifetime}
                  streakDays={state.streakDays}
                  favoritesCount={state.favorites.length}
                  onStartRecommended={handleStartRecommended}
                  onOpenTasbih={() => setActiveTab('tasbih')}
                />

                {/* Visual Time-of-Day Collection Cards (3 Editorial Photo Cards) */}
                <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
                  <div className="flex items-end justify-between gap-4 mb-5">
                    <div>
                      <h2 className="text-2xl sm:text-3xl font-bold text-[#141F1B] dark:text-[#EDF2EF]">
                        أوراد اليوم والليلة
                      </h2>
                      <p className="mt-1 text-sm text-[#52625B] dark:text-[#94A8A0]">
                        انتقل مباشرة إلى أذكار الصباح أو المساء أو النوم بلمسة واحدة.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {featuredCollections.map((cat) => {
                      const stats = categoryProgress[cat.id] ?? { done: 0, total: 0 };
                      const isSelected = activeCategory === cat.id && !searchQuery;
                      const isDone = stats.total > 0 && stats.done === stats.total;

                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => handleStartRecommended(cat.id)}
                          className={`group text-right rounded-2xl overflow-hidden bg-white dark:bg-[#131C19] border transition-colors cursor-pointer ${
                            isSelected
                              ? 'border-[#0F5C4A] dark:border-[#2CA587]'
                              : 'border-[#E5E8E3] dark:border-[#22302B] hover:border-[#B9C5BC] dark:hover:border-[#344A42]'
                          }`}
                        >
                          <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#1A2923]">
                            {cat.image && !failedImages[cat.id] ? (
                              <img
                                src={cat.image}
                                alt={cat.imageAlt ?? cat.name}
                                referrerPolicy="no-referrer"
                                onError={() =>
                                  setFailedImages((prev) => ({
                                    ...prev,
                                    [cat.id]: true,
                                  }))
                                }
                                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                              />
                            ) : (
                              <div className="w-full h-full bg-gradient-to-br from-[#0F5C4A] to-[#152822] flex items-center justify-center">
                                <span className="dhikr-text text-xl text-white/80">
                                  {cat.name}
                                </span>
                              </div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent flex flex-col justify-end p-5">
                              <p className="text-xs text-white/80">{cat.timeHint}</p>
                              <h3 className="mt-1 font-dhikr text-2xl font-bold text-white">
                                {cat.name}
                              </h3>
                            </div>
                          </div>

                          <div className="p-4 sm:p-5">
                            <p className="text-sm text-[#4F6058] dark:text-[#96AAA2] line-clamp-2 leading-relaxed">
                              {cat.description}
                            </p>
                            <div className="mt-4 flex items-center justify-between text-xs text-[#5B6B64] dark:text-[#8EA199] tabular-nums">
                              <span>
                                {isDone
                                  ? 'أُتمّ الورد كاملاً'
                                  : `${formatArabicNumber(stats.done)} من ${formatArabicNumber(stats.total)} مكتمل`}
                              </span>
                              <span className="font-medium text-[#0F5C4A] dark:text-[#4BC5A6]">
                                اقرأ الآن
                              </span>
                            </div>
                            <div className="mt-2 h-1 rounded-full bg-[#ECEFE9] dark:bg-[#1E2B26] overflow-hidden">
                              <div
                                className="h-full bg-[#0F5C4A] dark:bg-[#2CA587] transition-all duration-300"
                                style={{
                                  width: `${
                                    stats.total > 0
                                      ? Math.round((stats.done / stats.total) * 100)
                                      : 0
                                  }%`,
                                }}
                              />
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              </>
            )}

            {/* ================= MAIN ADHKAR / DUAS / FAVORITES WORKSPACE ================= */}
            <section
              ref={adhkarSectionRef}
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8"
            >
              {/* Section Heading */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#141F1B] dark:text-[#EDF2EF]">
                    {activeTab === 'duas'
                      ? 'أدعية قرآنية ونبوية مختارة'
                      : activeTab === 'favorites'
                        ? 'الأذكار والأدعية المحفوظة'
                        : searchQuery
                          ? 'نتائج البحث في الأذكار'
                          : activeCategoryMeta.name}
                  </h2>
                  <p className="mt-1 text-sm text-[#52625B] dark:text-[#94A8A0]">
                    {activeTab === 'duas'
                      ? 'مجموعة من جوامع الدعاء الصحيح من القرآن الكريم والسنة النبوية.'
                      : activeTab === 'favorites'
                        ? 'أذكارك المفضلة التي حفظتها للعودة السريعة إليها في أي وقت.'
                        : searchQuery
                          ? `عرض الأذكار المطابقة لعبارة "${searchQuery}"`
                          : activeCategoryMeta.description}
                  </p>
                </div>

                {displayedAdhkar.length > 0 && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={openFocusForCollection}
                      className="min-h-[42px] px-4 rounded-xl bg-white dark:bg-[#131C19] border border-[#DCE1DA] dark:border-[#273832] text-xs font-semibold text-[#141F1B] dark:text-[#EDF2EF] inline-flex items-center gap-2 hover:bg-[#F2F4F1] dark:hover:bg-[#1B2723] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Maximize2 className="w-4 h-4 text-[#0F5C4A] dark:text-[#4BC5A6]" aria-hidden="true" />
                      <span>وضع القراءة الهادئة</span>
                    </button>

                    {activeTab === 'adhkar' && !searchQuery && (
                      <button
                        type="button"
                        onClick={() => resetCategoryCounts(activeCategory)}
                        className="min-h-[42px] px-3.5 rounded-xl bg-white dark:bg-[#131C19] border border-[#DCE1DA] dark:border-[#273832] text-xs font-medium text-[#52625B] dark:text-[#94A8A0] inline-flex items-center gap-1.5 hover:text-[#141F1B] dark:hover:text-[#EDF2EF] hover:bg-[#F2F4F1] dark:hover:bg-[#1B2723] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>إعادة القسم</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Workspace Toolbar: Search + Reading Preferences (Theme, Font Size, Sound, Virtue) */}
              <div className="bg-white dark:bg-[#131C19] border border-[#E5E8E3] dark:border-[#22302B] rounded-2xl p-3.5 sm:p-4 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
                {/* Search Input */}
                <div className="relative flex-1 max-w-md">
                  <Search
                    className="w-4 h-4 text-[#73837C] dark:text-[#7E948C] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="ابحث في نص الذكر أو عنوانه..."
                    aria-label="البحث في الأذكار"
                    className="w-full min-h-[42px] pr-10 pl-9 rounded-xl bg-[#F6F7F5] dark:bg-[#182420] border border-[#E5E8E3] dark:border-[#24342E] text-sm text-[#141F1B] dark:text-[#EDF2EF] placeholder:text-[#7A8A83] focus:outline-none focus:border-[#0F5C4A] dark:focus:border-[#2CA587]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="مسح البحث"
                      className="absolute left-2 top-1/2 -translate-y-1/2 min-h-[32px] min-w-[32px] flex items-center justify-center text-[#73837C] hover:text-[#141F1B] dark:hover:text-[#EDF2EF] cursor-pointer"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {/* Reading Preference Controls */}
                <div className="flex flex-wrap items-center gap-2">
                  {/* Font Scale Segmented Buttons */}
                  <div
                    role="group"
                    aria-label="حجم خط الأذكار"
                    className="inline-flex items-center gap-0.5 p-1 rounded-xl bg-[#F2F4F1] dark:bg-[#182420]"
                  >
                    {FONT_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setFontScale(opt.id)}
                        className={`min-h-[34px] px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          state.fontScale === opt.id
                            ? 'bg-white dark:bg-[#23342E] text-[#0F5C4A] dark:text-[#4BC5A6] shadow-xs'
                            : 'text-[#52625B] dark:text-[#8EA199] hover:text-[#141F1B] dark:hover:text-[#EDF2EF]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  {/* Virtue Visibility Toggle */}
                  <button
                    type="button"
                    onClick={toggleShowVirtue}
                    className="min-h-[40px] px-3 rounded-xl border border-[#E5E8E3] dark:border-[#24342E] text-xs font-medium text-[#52625B] dark:text-[#94A8A0] hover:text-[#141F1B] dark:hover:text-[#EDF2EF] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {state.showVirtue ? (
                      <Eye className="w-3.5 h-3.5 text-[#0F5C4A] dark:text-[#4BC5A6]" aria-hidden="true" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>الفضل</span>
                  </button>

                  {/* Sound Toggle */}
                  <button
                    type="button"
                    onClick={toggleSound}
                    aria-label={state.soundEnabled ? 'كتم الصوت' : 'تفعيل الصوت'}
                    className="min-h-[40px] px-3 rounded-xl border border-[#E5E8E3] dark:border-[#24342E] text-xs font-medium text-[#52625B] dark:text-[#94A8A0] hover:text-[#141F1B] dark:hover:text-[#EDF2EF] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {state.soundEnabled ? (
                      <Volume2 className="w-3.5 h-3.5 text-[#0F5C4A] dark:text-[#4BC5A6]" aria-hidden="true" />
                    ) : (
                      <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>الصوت</span>
                  </button>

                  {/* Light / Dark Theme Toggle */}
                  <button
                    type="button"
                    onClick={toggleTheme}
                    aria-label={
                      state.theme === 'dark'
                        ? 'التبديل إلى الوضع النهاري'
                        : 'التبديل إلى الوضع الليلي'
                    }
                    className="min-h-[40px] px-3 rounded-xl border border-[#E5E8E3] dark:border-[#24342E] text-xs font-medium text-[#52625B] dark:text-[#94A8A0] hover:text-[#141F1B] dark:hover:text-[#EDF2EF] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {state.theme === 'dark' ? (
                      <Sun className="w-3.5 h-3.5 text-[#D4AF66]" aria-hidden="true" />
                    ) : (
                      <Moon className="w-3.5 h-3.5 text-[#0F5C4A]" aria-hidden="true" />
                    )}
                    <span>{state.theme === 'dark' ? 'نهاري' : 'ليلي'}</span>
                  </button>
                </div>
              </div>

              {/* 2-Column Responsive Layout on Adhkar Tab (Sidebar Categories + Reading Stream) */}
              <div
                className={
                  activeTab === 'adhkar'
                    ? 'grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start'
                    : 'max-w-4xl mx-auto'
                }
              >
                {/* Category Navigation Column (Adhkar Tab Only) */}
                {activeTab === 'adhkar' && (
                  <aside className="lg:col-span-4 lg:sticky lg:top-24">
                    {/* Mobile Horizontal Category Selector */}
                    <div className="flex lg:hidden items-center gap-2 overflow-x-auto pb-2">
                      {CATEGORIES.map((cat) => {
                        const active = activeCategory === cat.id && !searchQuery;
                        const stats = categoryProgress[cat.id] ?? { done: 0, total: 0 };
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => {
                              setActiveCategory(cat.id);
                              setSearchQuery('');
                            }}
                            className={`min-h-[42px] px-4 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums cursor-pointer ${
                              active
                                ? 'bg-[#0F5C4A] dark:bg-[#2CA587] text-white dark:text-[#081511]'
                                : 'bg-white dark:bg-[#131C19] border border-[#E5E8E3] dark:border-[#22302B] text-[#4B5B54] dark:text-[#94A8A0]'
                            }`}
                          >
                            {cat.shortName} · {formatArabicNumber(stats.done)}/{formatArabicNumber(stats.total)}
                          </button>
                        );
                      })}
                    </div>

                    {/* Desktop Vertical Category Panel */}
                    <div className="hidden lg:block bg-white dark:bg-[#131C19] border border-[#E5E8E3] dark:border-[#22302B] rounded-2xl p-3">
                      <p className="px-3 pt-2 pb-3 text-xs font-semibold text-[#5B6B64] dark:text-[#8EA199]">
                        أقسام الأذكار اليومية
                      </p>
                      <div className="space-y-1">
                        {CATEGORIES.map((cat) => {
                          const active = activeCategory === cat.id && !searchQuery;
                          const stats = categoryProgress[cat.id] ?? { done: 0, total: 0 };
                          const isComplete = stats.total > 0 && stats.done === stats.total;
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => {
                                setActiveCategory(cat.id);
                                setSearchQuery('');
                              }}
                              className={`w-full text-right px-3.5 py-3 rounded-xl transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                                active
                                  ? 'bg-[#EEF4F1] dark:bg-[#182922] text-[#0F5C4A] dark:text-[#4BC5A6]'
                                  : 'text-[#141F1B] dark:text-[#EDF2EF] hover:bg-[#F6F7F5] dark:hover:bg-[#182420]'
                              }`}
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-semibold truncate">
                                  {cat.name}
                                </p>
                                <p className="text-xs text-[#5B6B64] dark:text-[#8EA199] mt-0.5">
                                  {cat.timeHint}
                                </p>
                              </div>
                              <span
                                className={`text-xs font-medium tabular-nums whitespace-nowrap shrink-0 ${
                                  isComplete
                                    ? 'text-[#0F5C4A] dark:text-[#4BC5A6]'
                                    : 'text-[#6A7A73] dark:text-[#849991]'
                                }`}
                              >
                                {formatArabicNumber(stats.done)} / {formatArabicNumber(stats.total)}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </aside>
                )}

                {/* Main Dhikr Stream */}
                <div className={activeTab === 'adhkar' ? 'lg:col-span-8 space-y-4' : 'space-y-4'}>
                  {displayedAdhkar.length === 0 ? (
                    <div className="bg-white dark:bg-[#131C19] border border-[#E5E8E3] dark:border-[#22302B] rounded-2xl p-10 text-center">
                      <BookOpenCheck
                        className="w-9 h-9 mx-auto text-[#7B8B84] dark:text-[#6E857C]"
                        aria-hidden="true"
                      />
                      <h3 className="mt-4 text-lg font-semibold text-[#141F1B] dark:text-[#EDF2EF]">
                        {activeTab === 'favorites'
                          ? 'لم تحفظ أي ذكر في المفضلة بعد'
                          : 'لم يتم العثور على أذكار مطابقة'}
                      </h3>
                      <p className="mt-2 text-sm text-[#52625B] dark:text-[#94A8A0] max-w-md mx-auto">
                        {activeTab === 'favorites'
                          ? 'اضغط على أيقونة الحفظ أسفل أي ذكر أو دعاء لتجده هنا بسهولة كل يوم.'
                          : 'جرّب البحث بكلمة أخرى أو تصفّح أقسام الأذكار اليومية.'}
                      </p>
                      {activeTab === 'favorites' && (
                        <button
                          type="button"
                          onClick={() => setActiveTab('adhkar')}
                          className="mt-6 min-h-[44px] px-5 rounded-xl bg-[#0F5C4A] dark:bg-[#2CA587] text-white dark:text-[#081511] text-sm font-semibold cursor-pointer"
                        >
                          تصفّح الأذكار
                        </button>
                      )}
                    </div>
                  ) : (
                    displayedAdhkar.map((dhikr) => (
                      <DhikrCard
                        key={dhikr.id}
                        dhikr={dhikr}
                        count={state.dailyCounts[dhikr.id] ?? 0}
                        isFavorite={state.favorites.includes(dhikr.id)}
                        fontScale={state.fontScale}
                        showVirtue={state.showVirtue}
                        onIncrement={incrementDhikr}
                        onReset={resetDhikr}
                        onToggleFavorite={toggleFavorite}
                        onOpenFocus={openFocusForItem}
                        onDeleteCustom={deleteCustomDhikr}
                      />
                    ))
                  )}
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="mt-12 border-t border-[#E5E8E3] dark:border-[#22302B] bg-white/60 dark:bg-[#101815]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#5B6B64] dark:text-[#8EA199]">
          <p className="font-dhikr text-base font-bold text-[#141F1B] dark:text-[#EDF2EF]">
            مِحراب الأذكار
          </p>
          <p className="text-center">
            الأذكار مقتبسة من القرآن الكريم والصحيح من السنة النبوية · تُحفظ متابعتك اليومية تلقائياً على جهازك.
          </p>
          <PWAInstallButton />
        </div>
      </footer>

      <OfflineIndicator />

      {/* Distraction-Free Focus Reader */}
      {focusState && (
        <FocusReaderModal
          items={focusState.items}
          currentIndex={focusState.index}
          dailyCounts={state.dailyCounts}
          favorites={state.favorites}
          fontScale={state.fontScale}
          onClose={() => setFocusState(null)}
          onChangeIndex={(index) =>
            setFocusState((prev) => (prev ? { ...prev, index } : null))
          }
          onIncrement={incrementDhikr}
          onReset={resetDhikr}
          onToggleFavorite={toggleFavorite}
        />
      )}

      {/* Add Custom Dhikr Sheet / Modal */}
      <AddDhikrModal
        isOpen={isAddModalOpen}
        defaultCategory={activeTab === 'duas' ? 'duas' : activeCategory}
        onClose={() => setIsAddModalOpen(false)}
        onSave={(payload) => {
          addCustomDhikr(payload);
          if (payload.category === 'duas') {
            setActiveTab('duas');
          } else {
            setActiveTab('adhkar');
            setActiveCategory(payload.category);
          }
        }}
      />
    </div>
  );
}
