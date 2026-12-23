import { useEffect, useRef, useState } from 'react';
import { Bookmark, Check, RotateCcw, X } from 'lucide-react';
import { DhikrItem, FontScale, NumeralSystem } from '../types/adhkar';
import { formatArabicNumber, formatTextDigits } from '../utils/date';

interface FocusReaderModalProps {
  items: DhikrItem[];
  currentIndex: number;
  dailyCounts: Record<string, number>;
  favorites: string[];
  fontScale: FontScale;
  numeralSystem: NumeralSystem;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
  onIncrement: (dhikr: DhikrItem) => void;
  onReset: (id: string) => void;
  onToggleFavorite: (id: string) => void;
}

export function FocusReaderModal({
  items,
  currentIndex,
  dailyCounts,
  favorites,
  fontScale,
  numeralSystem,
  onClose,
  onChangeIndex,
  onIncrement,
  onReset,
  onToggleFavorite,
}: FocusReaderModalProps) {
  const [justPressed, setJustPressed] = useState(false);
  const advanceTimerRef = useRef<number | null>(null);
  const current = items[currentIndex];

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
        advanceTimerRef.current = null;
      }
    };
  }, [currentIndex]);

  const scheduleAdvance = () => {
    if (advanceTimerRef.current !== null) return;
    if (currentIndex >= items.length - 1) return;
    advanceTimerRef.current = window.setTimeout(() => {
      advanceTimerRef.current = null;
      onChangeIndex(currentIndex + 1);
    }, 380);
  };

  const handleTapCanvas = () => {
    if (!current) return;
    const count = dailyCounts[current.id] ?? 0;
    setJustPressed(true);
    window.setTimeout(() => setJustPressed(false), 140);

    if (count < current.targetCount) {
      onIncrement(current);
      if (count + 1 >= current.targetCount) {
        scheduleAdvance();
      }
    } else if (currentIndex < items.length - 1) {
      scheduleAdvance();
    } else {
      onClose();
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === ' ' && current) {
        e.preventDefault();
        handleTapCanvas();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, currentIndex, dailyCounts, items.length]);

  if (!current) return null;

  const count = dailyCounts[current.id] ?? 0;
  const isCompleted = count >= current.targetCount;
  const remaining = Math.max(0, current.targetCount - count);
  const progress = Math.min(1, count / current.targetCount);
  const isFavorite = favorites.includes(current.id);
  const isLastItem = currentIndex >= items.length - 1;

  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  const fontClass =
    fontScale === 'sm'
      ? 'text-2xl sm:text-3xl leading-[2.2]'
      : fontScale === 'lg'
        ? 'text-3xl sm:text-[40px] leading-[2.25]'
        : 'text-[26px] sm:text-4xl leading-[2.2]';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="وضع ملء الشاشة للأذكار"
      className="fixed inset-0 z-50 bg-[#F6F7F5] dark:bg-[#0C1210] flex flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
    >
      {/* Minimal Top Bar */}
      <div className="flex items-center justify-between gap-4 px-5 sm:px-8 h-14 shrink-0">
        <span className="text-xs font-medium text-[#5B6B64] dark:text-[#8EA199] tabular-nums">
          {formatArabicNumber(currentIndex + 1, numeralSystem)} / {formatArabicNumber(items.length, numeralSystem)}
        </span>

        <div className="flex items-center gap-1">
          {count > 0 && (
            <button
              type="button"
              onClick={() => onReset(current.id)}
              aria-label="إعادة عد هذا الذكر"
              className="min-h-[42px] min-w-[42px] rounded-xl flex items-center justify-center text-[#52625B] dark:text-[#94A8A0] hover:bg-[#ECEFE9] dark:hover:bg-[#192521] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={() => onToggleFavorite(current.id)}
            aria-label={isFavorite ? 'إزالة من المفضلة' : 'حفظ في المفضلة'}
            className={`min-h-[42px] min-w-[42px] rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
              isFavorite
                ? 'text-[#9A7432] dark:text-[#D4AF66]'
                : 'text-[#52625B] dark:text-[#94A8A0] hover:bg-[#ECEFE9] dark:hover:bg-[#192521]'
            }`}
          >
            <Bookmark
              className="w-5 h-5"
              fill={isFavorite ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق وضع ملء الشاشة"
            className="min-h-[42px] min-w-[42px] rounded-xl flex items-center justify-center text-[#52625B] dark:text-[#94A8A0] hover:bg-[#ECEFE9] dark:hover:bg-[#192521] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Slim Progress Rail */}
      <div className="h-[2px] bg-[#E5E8E3] dark:bg-[#1B2723] w-full shrink-0">
        <div
          className="h-full bg-[#0F5C4A] dark:bg-[#2CA587] transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / items.length) * 100}%` }}
        />
      </div>

      {/* Full-Screen Tap-to-Count Dhikr Canvas (No Bottom Navigation Bar) */}
      <button
        type="button"
        onClick={handleTapCanvas}
        aria-label={
          isCompleted
            ? isLastItem
              ? 'تم بحمد الله — اضغط للإغلاق'
              : 'اكتمل الذكر — اضغط للانتقال للذكر التالي'
            : `${current.title ?? 'ذكر'} — اضغط للعد، متبقي ${remaining}`
        }
        className={`flex-1 w-full overflow-y-auto px-6 sm:px-10 py-10 flex flex-col items-center justify-center text-center select-none cursor-pointer outline-none transition-transform duration-150 ${
          justPressed ? 'scale-[0.992]' : 'scale-100'
        }`}
      >
        <div className="max-w-3xl w-full flex flex-col items-center">
          {current.title && (
            <p className="text-sm font-semibold text-[#0F5C4A] dark:text-[#4BC5A6] mb-2">
              {current.title}
            </p>
          )}
          {current.source && (
            <p className="text-xs text-[#6B7B74] dark:text-[#849991] mb-8">
              {formatTextDigits(current.source, numeralSystem)}
            </p>
          )}

          <p className={`dhikr-text text-[#141F1B] dark:text-[#F1F5F3] ${fontClass}`}>
            {formatTextDigits(current.text, numeralSystem)}
          </p>

          {current.virtue && (
            <p className="mt-8 max-w-xl mx-auto text-sm leading-relaxed text-[#52625B] dark:text-[#94A8A0]">
              {current.virtue}
            </p>
          )}

          {/* Quiet Centered Progress Ring Below Text */}
          <div className="mt-10 flex flex-col items-center gap-2.5">
            <div className="relative w-16 h-16 flex items-center justify-center">
              <svg
                className="w-16 h-16 -rotate-90"
                viewBox="0 0 60 60"
                aria-hidden="true"
              >
                <circle
                  cx="30"
                  cy="30"
                  r={radius}
                  fill="none"
                  strokeWidth="3.5"
                  className="stroke-[#E3E8E1] dark:stroke-[#22302B]"
                />
                <circle
                  cx="30"
                  cy="30"
                  r={radius}
                  fill="none"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="stroke-[#0F5C4A] dark:stroke-[#2CA587] transition-[stroke-dashoffset] duration-200"
                />
              </svg>
              <span
                className={`absolute text-base font-bold tabular-nums ${
                  isCompleted
                    ? 'text-[#0F5C4A] dark:text-[#4BC5A6]'
                    : 'text-[#141F1B] dark:text-[#EDF2EF]'
                }`}
              >
                {isCompleted ? (
                  <Check className="w-6 h-6" aria-hidden="true" />
                ) : (
                  formatArabicNumber(remaining, numeralSystem)
                )}
              </span>
            </div>

            <span className="text-xs text-[#6B7B74] dark:text-[#849991] tabular-nums">
              {isCompleted
                ? isLastItem
                  ? 'تم بحمد الله — اضغط للإغلاق'
                  : 'اكتمل — جاري الانتقال للذكر التالي'
                : 'اضغط في أي مكان للعدّ'}
            </span>
          </div>
        </div>
      </button>
    </div>
  );
}
