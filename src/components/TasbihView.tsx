import { FormEvent, useEffect, useState } from 'react';
import {
  Plus,
  RotateCcw,
  Trash2,
  Vibrate,
  VibrateOff,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { NumeralSystem, TasbihPhrase } from '../types/adhkar';
import { formatArabicNumber } from '../utils/date';

interface TasbihViewProps {
  phrases: TasbihPhrase[];
  activePhraseId: string;
  sessionCount: number;
  lifetimeCount: number;
  target: number;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  numeralSystem: NumeralSystem;
  onIncrement: () => void;
  onResetSession: () => void;
  onSelectPhrase: (id: string) => void;
  onSetTarget: (target: number) => void;
  onAddPhrase: (arabic: string, defaultTarget: number) => void;
  onDeletePhrase: (id: string) => void;
  onToggleSound: () => void;
  onToggleVibration: () => void;
}

const TARGET_OPTIONS = [
  { value: 33, label: '33' },
  { value: 99, label: '99' },
  { value: 100, label: '100' },
  { value: 0, label: 'مفتوح' },
];

export function TasbihView({
  phrases,
  activePhraseId,
  sessionCount,
  lifetimeCount,
  target,
  soundEnabled,
  vibrationEnabled,
  numeralSystem,
  onIncrement,
  onResetSession,
  onSelectPhrase,
  onSetTarget,
  onAddPhrase,
  onDeletePhrase,
  onToggleSound,
  onToggleVibration,
}: TasbihViewProps) {
  const [pulseKey, setPulseKey] = useState(0);
  const [newPhraseText, setNewPhraseText] = useState('');
  const [newPhraseTarget, setNewPhraseTarget] = useState(33);
  const [showAddForm, setShowAddForm] = useState(false);

  const activePhrase =
    phrases.find((p) => p.id === activePhraseId) ?? phrases[0];

  const currentCycleCount =
    target > 0
      ? sessionCount === 0
        ? 0
        : sessionCount % target === 0
          ? target
          : sessionCount % target
      : sessionCount;

  const completedCycles = target > 0 ? Math.floor(sessionCount / target) : 0;
  const progress =
    target > 0 ? Math.min(1, currentCycleCount / target) : (sessionCount % 33) / 33;

  const triggerCount = () => {
    setPulseKey((k) => k + 1);
    onIncrement();
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        setPulseKey((k) => k + 1);
        onIncrement();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onIncrement]);

  const handleCreatePhrase = (e: FormEvent) => {
    e.preventDefault();
    if (!newPhraseText.trim()) return;
    onAddPhrase(newPhraseText, newPhraseTarget);
    setNewPhraseText('');
    setNewPhraseTarget(33);
    setShowAddForm(false);
  };

  const radius = 112;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  // 33 radial prayer bead ticks around the dial
  const beadTicks = Array.from({ length: 33 }, (_, idx) => {
    const angle = (idx / 33) * Math.PI * 2 - Math.PI / 2;
    const x = 136 + Math.cos(angle) * 124;
    const y = 136 + Math.sin(angle) * 124;
    const filled =
      target > 0
        ? idx < Math.round((currentCycleCount / target) * 33)
        : idx < sessionCount % 33;
    return { idx, x, y, filled };
  });

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold text-[#141F1B] dark:text-[#EDF2EF]">
          المسبحة الإلكترونية
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#52625B] dark:text-[#94A8A0]">
          اختر الذكر والعدد المستهدف، ثم المس الدائرة المركزية أو اضغط مفتاح المسافة للتسبيح بسكينة.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Main Interactive Counter Sanctuary */}
        <div className="lg:col-span-7 bg-white dark:bg-[#131C19] border border-[#E5E8E3] dark:border-[#22302B] rounded-3xl p-6 sm:p-10 flex flex-col items-center">
          {/* Active Phrase Heading */}
          <div className="text-center max-w-lg">
            <h2 className="dhikr-text text-3xl sm:text-4xl font-bold text-[#141F1B] dark:text-[#F2F6F4] leading-relaxed">
              {activePhrase.arabic}
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-[#5B6B64] dark:text-[#8EA199]">
              {activePhrase.subtitle}
            </p>
          </div>

          {/* Target Segmented Selector */}
          <div className="mt-6 flex items-center gap-1 p-1 rounded-xl bg-[#F2F4F1] dark:bg-[#192521]">
            {TARGET_OPTIONS.map((opt) => {
              const active = target === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onSetTarget(opt.value)}
                  className={`min-h-[38px] px-4 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-[#23342E] text-[#0F5C4A] dark:text-[#4BC5A6] shadow-xs'
                      : 'text-[#52625B] dark:text-[#8EA199] hover:text-[#141F1B] dark:hover:text-[#EDF2EF]'
                  }`}
                >
                  {opt.value > 0
                    ? formatArabicNumber(opt.value, numeralSystem)
                    : opt.label}
                </button>
              );
            })}
          </div>

          {/* Central Tactile Bead Ring Button */}
          <div className="relative my-9 flex items-center justify-center">
            {pulseKey > 0 && (
              <span
                key={pulseKey}
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 rounded-full border-2 border-[#0F5C4A]/35 dark:border-[#2CA587]/40 animate-bead-ring"
              />
            )}

            <button
              type="button"
              onClick={triggerCount}
              aria-label={`تسبيح ${activePhrase.arabic} - العدد الحالي ${sessionCount}`}
              className="relative w-[264px] h-[264px] sm:w-[276px] sm:h-[276px] rounded-full flex items-center justify-center select-none cursor-pointer outline-none focus-visible:ring-4 focus-visible:ring-[#0F5C4A]/30 active:scale-[0.97] transition-transform duration-150"
            >
              <svg
                className="w-full h-full"
                viewBox="0 0 272 272"
                aria-hidden="true"
              >
                {/* 33 Bead Dots */}
                {beadTicks.map((b) => (
                  <circle
                    key={b.idx}
                    cx={b.x}
                    cy={b.y}
                    r={b.filled ? 2.4 : 1.5}
                    className={
                      b.filled
                        ? 'fill-[#9A7432] dark:fill-[#D4AF66] transition-colors duration-150'
                        : 'fill-[#D6DDD4] dark:fill-[#273832]'
                    }
                  />
                ))}

                {/* Base Circle */}
                <circle
                  cx="136"
                  cy="136"
                  r={radius}
                  fill="none"
                  strokeWidth="6"
                  className="stroke-[#E9EDE7] dark:stroke-[#1E2C27]"
                />

                {/* Active Progress Arc */}
                <circle
                  cx="136"
                  cy="136"
                  r={radius}
                  fill="none"
                  strokeWidth="6"
                  strokeLinecap="round"
                  transform="rotate(-90 136 136)"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="stroke-[#0F5C4A] dark:stroke-[#2CA587] transition-[stroke-dashoffset] duration-150"
                />

                {/* Tactile Inner Disc */}
                <circle
                  cx="136"
                  cy="136"
                  r="98"
                  className="fill-[#F7F9F6] dark:fill-[#17231F]"
                />
              </svg>

              {/* Center Numeric Readout */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-5xl sm:text-6xl font-bold text-[#141F1B] dark:text-[#F2F6F4] tabular-nums">
                  {formatArabicNumber(currentCycleCount, numeralSystem)}
                </span>
                <span className="mt-2 text-xs text-[#5B6B64] dark:text-[#8EA199] tabular-nums">
                  {target > 0
                    ? `من ${formatArabicNumber(target, numeralSystem)}`
                    : 'عدّ مفتوح'}
                </span>
                <span className="mt-3 text-xs font-medium text-[#0F5C4A] dark:text-[#4BC5A6]">
                  المس للتسبيح
                </span>
              </div>
            </button>
          </div>

          {/* Session Stats & Controls */}
          <div className="w-full pt-6 border-t border-[#ECEFE9] dark:border-[#1E2B26] flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4 text-xs sm:text-sm text-[#52625B] dark:text-[#94A8A0] tabular-nums">
              <span>
                الجلسة:{' '}
                <strong className="font-semibold text-[#141F1B] dark:text-[#EDF2EF]">
                  {formatArabicNumber(sessionCount, numeralSystem)}
                </strong>
              </span>
              {target > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    الدورات:{' '}
                    <strong className="font-semibold text-[#0F5C4A] dark:text-[#4BC5A6]">
                      {formatArabicNumber(completedCycles, numeralSystem)}
                    </strong>
                  </span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>
                الإجمالي:{' '}
                <strong className="font-semibold text-[#141F1B] dark:text-[#EDF2EF]">
                  {formatArabicNumber(lifetimeCount, numeralSystem)}
                </strong>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onToggleSound}
                aria-label={soundEnabled ? 'كتم صوت التسبيح' : 'تفعيل صوت التسبيح'}
                className="min-h-[42px] px-3.5 rounded-xl border border-[#DCE1DA] dark:border-[#273832] text-xs font-medium text-[#141F1B] dark:text-[#EDF2EF] inline-flex items-center gap-1.5 hover:bg-[#F2F4F1] dark:hover:bg-[#1B2723] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-[#0F5C4A] dark:text-[#4BC5A6]" aria-hidden="true" />
                ) : (
                  <VolumeX className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{soundEnabled ? 'الصوت' : 'صامت'}</span>
              </button>

              <button
                type="button"
                onClick={onToggleVibration}
                aria-label={vibrationEnabled ? 'إيقاف الاهتزاز' : 'تفعيل الاهتزاز'}
                className="min-h-[42px] px-3.5 rounded-xl border border-[#DCE1DA] dark:border-[#273832] text-xs font-medium text-[#141F1B] dark:text-[#EDF2EF] inline-flex items-center gap-1.5 hover:bg-[#F2F4F1] dark:hover:bg-[#1B2723] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {vibrationEnabled ? (
                  <Vibrate className="w-4 h-4 text-[#0F5C4A] dark:text-[#4BC5A6]" aria-hidden="true" />
                ) : (
                  <VibrateOff className="w-4 h-4" aria-hidden="true" />
                )}
                <span>الاهتزاز</span>
              </button>

              <button
                type="button"
                onClick={onResetSession}
                className="min-h-[42px] px-3.5 rounded-xl border border-[#DCE1DA] dark:border-[#273832] text-xs font-medium text-[#141F1B] dark:text-[#EDF2EF] inline-flex items-center gap-1.5 hover:bg-[#F2F4F1] dark:hover:bg-[#1B2723] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>تصفير</span>
              </button>
            </div>
          </div>
        </div>

        {/* Phrase Selection Sidebar */}
        <div className="lg:col-span-5 bg-white dark:bg-[#131C19] border border-[#E5E8E3] dark:border-[#22302B] rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h3 className="text-base font-semibold text-[#141F1B] dark:text-[#EDF2EF]">
              صيغ التسبيح
            </h3>
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="min-h-[40px] px-3 rounded-lg text-xs font-semibold text-[#0F5C4A] dark:text-[#4BC5A6] hover:bg-[#0F5C4A]/8 dark:hover:bg-[#2CA587]/12 inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>صيغة جديدة</span>
            </button>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleCreatePhrase}
              className="mb-4 p-4 rounded-2xl bg-[#F6F7F5] dark:bg-[#182420] border border-[#E5E8E3] dark:border-[#24342E] space-y-3"
            >
              <div>
                <label
                  htmlFor="custom-tasbih-input"
                  className="block text-xs font-medium text-[#52625B] dark:text-[#94A8A0] mb-1.5"
                >
                  نص التسبيح
                </label>
                <input
                  id="custom-tasbih-input"
                  type="text"
                  required
                  value={newPhraseText}
                  onChange={(e) => setNewPhraseText(e.target.value)}
                  placeholder="مثال: سُبْحَانَ اللَّهِ الْعَظِيمِ"
                  className="w-full min-h-[42px] px-3.5 rounded-xl bg-white dark:bg-[#111A17] border border-[#DCE1DA] dark:border-[#273832] text-sm text-[#141F1B] dark:text-[#EDF2EF] placeholder:text-[#8A9992] focus:outline-none focus:border-[#0F5C4A] dark:focus:border-[#2CA587]"
                />
              </div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="custom-tasbih-target"
                    className="text-xs text-[#52625B] dark:text-[#94A8A0] whitespace-nowrap"
                  >
                    الهدف:
                  </label>
                  <input
                    id="custom-tasbih-target"
                    type="number"
                    min={0}
                    max={1000}
                    value={newPhraseTarget}
                    onChange={(e) => setNewPhraseTarget(Number(e.target.value))}
                    className="w-20 min-h-[38px] px-2.5 rounded-lg bg-white dark:bg-[#111A17] border border-[#DCE1DA] dark:border-[#273832] text-sm text-[#141F1B] dark:text-[#EDF2EF] tabular-nums"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="min-h-[38px] px-3 rounded-lg text-xs text-[#52625B] dark:text-[#94A8A0] hover:text-[#141F1B] dark:hover:text-[#EDF2EF] cursor-pointer"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="min-h-[38px] px-4 rounded-lg bg-[#0F5C4A] dark:bg-[#2CA587] text-white dark:text-[#081511] text-xs font-semibold cursor-pointer"
                  >
                    حفظ
                  </button>
                </div>
              </div>
            </form>
          )}

          <div className="divide-y divide-[#ECEFE9] dark:divide-[#1E2B26]">
            {phrases.map((phrase) => {
              const selected = phrase.id === activePhrase.id;
              return (
                <div
                  key={phrase.id}
                  className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-2"
                >
                  <button
                    type="button"
                    onClick={() => onSelectPhrase(phrase.id)}
                    className={`flex-1 text-right px-3.5 py-3 rounded-xl transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#EEF4F1] dark:bg-[#182922]'
                        : 'hover:bg-[#F6F7F5] dark:hover:bg-[#182420]'
                    }`}
                  >
                    <p
                      className={`dhikr-text text-xl leading-snug ${
                        selected
                          ? 'font-bold text-[#0F5C4A] dark:text-[#4BC5A6]'
                          : 'text-[#141F1B] dark:text-[#EDF2EF]'
                      }`}
                    >
                      {phrase.arabic}
                    </p>
                    <p className="mt-1 text-xs text-[#5B6B64] dark:text-[#8EA199] tabular-nums">
                      {phrase.subtitle} ·{' '}
                      {phrase.defaultTarget > 0
                        ? `${formatArabicNumber(phrase.defaultTarget, numeralSystem)} مرة`
                        : 'مفتوح'}
                    </p>
                  </button>

                  {phrase.isCustom && (
                    <button
                      type="button"
                      onClick={() => onDeletePhrase(phrase.id)}
                      aria-label={`حذف ${phrase.arabic}`}
                      className="min-h-[40px] min-w-[40px] rounded-lg flex items-center justify-center text-[#8C3B3B] dark:text-[#E07A7A] hover:bg-[#8C3B3B]/10 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
