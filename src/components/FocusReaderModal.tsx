import { useEffect } from 'react';
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  X,
} from 'lucide-react';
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
  const current = items[currentIndex];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === ' ' && current) {
        e.preventDefault();
        const c = dailyCounts[current.id] ?? 0;
        if (c < current.targetCount) {
          onIncrement(current);
        } else if (currentIndex < items.length - 1) {
          onChangeIndex(currentIndex + 1);
        }
      } else if (e.key === 'ArrowLeft' && currentIndex < items.length - 1) {
        onChangeIndex(currentIndex + 1);
      } else if (e.key === 'ArrowRight' && currentIndex > 0) {
        onChangeIndex(currentIndex - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [current, currentIndex, dailyCounts, items.length, onChangeIndex, onClose, onIncrement]);

  if (!current) return null;

  const count = dailyCounts[current.id] ?? 0;
  const isCompleted = count >= current.targetCount;
  const remaining = Math.max(0, current.targetCount - count);
  const progress = Math.min(1, count / current.targetCount);
  const isFavorite = favorites.includes(current.id);

  const fontClass =
    fontScale === 'sm'
      ? 'text-2xl sm:text-3xl leading-[2.2]'
      : fontScale === 'lg'
        ? 'text-3xl sm:text-[40px] leading-[2.25]'
        : 'text-[26px] sm:text-4xl leading-[2.2]';

  const handlePrimaryPress = () => {
    if (!isCompleted) {
      onIncrement(current);
      if (count + 1 >= current.targetCount && currentIndex < items.length - 1) {
        window.setTimeout(() => {
          onChangeIndex(currentIndex + 1);
        }, 420);
      }
    } else if (currentIndex < items.length - 1) {
      onChangeIndex(currentIndex + 1);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="وضع القراءة الهادئة"
      className="fixed inset-0 z-50 bg-[#F6F7F5] dark:bg-[#0C1210] flex flex-col"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4 px-5 sm:px-8 h-16 border-b border-[#E5E8E3] dark:border-[#22302B]">
        <div className="flex items-center gap-3 text-sm text-[#52625B] dark:text-[#94A8A0] tabular-nums">
          <span className="font-semibold text-[#141F1B] dark:text-[#EDF2EF]">
            وضع القراءة الهادئة
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {formatArabicNumber(currentIndex + 1, numeralSystem)} من {formatArabicNumber(items.length, numeralSystem)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleFavorite(current.id)}
            aria-label={isFavorite ? 'إزالة من المفضلة' : 'حفظ في المفضلة'}
            className={`min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
              isFavorite
                ? 'text-[#9A7432] dark:text-[#D4AF66] bg-[#9A7432]/10'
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
            aria-label="إغلاق وضع القراءة"
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-[#52625B] dark:text-[#94A8A0] hover:bg-[#ECEFE9] dark:hover:bg-[#192521] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Slim Progress Rail */}
      <div className="h-1 bg-[#E5E8E3] dark:bg-[#1B2723] w-full">
        <div
          className="h-full bg-[#0F5C4A] dark:bg-[#2CA587] transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / items.length) * 100}%` }}
        />
      </div>

      {/* Main Centered Reading Canvas */}
      <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-10 flex flex-col items-center justify-center">
        <div className="max-w-3xl w-full text-center">
          {current.title && (
            <p className="text-sm font-semibold text-[#0F5C4A] dark:text-[#4BC5A6] mb-3">
              {current.title}
            </p>
          )}
          <div className="flex items-center justify-center gap-2 text-xs text-[#5B6B64] dark:text-[#8EA199] mb-8">
            {current.source && <span>{formatTextDigits(current.source, numeralSystem)}</span>}
            {current.source && <span aria-hidden="true">·</span>}
            <span className="tabular-nums">
              التكرار: {formatArabicNumber(current.targetCount, numeralSystem)}
            </span>
          </div>

          <p className={`dhikr-text text-[#141F1B] dark:text-[#F1F5F3] ${fontClass}`}>
            {formatTextDigits(current.text, numeralSystem)}
          </p>

          {current.virtue && (
            <p className="mt-8 max-w-xl mx-auto text-sm leading-relaxed text-[#52625B] dark:text-[#94A8A0]">
              {current.virtue}
            </p>
          )}
        </div>
      </div>

      {/* Bottom Ergonomic Thumb Action Zone */}
      <div className="border-t border-[#E5E8E3] dark:border-[#22302B] bg-white dark:bg-[#131C19] px-5 sm:px-8 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-4">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => onChangeIndex(currentIndex - 1)}
            className="min-h-[48px] px-4 rounded-xl border border-[#DCE1DA] dark:border-[#273832] text-sm font-medium text-[#141F1B] dark:text-[#EDF2EF] disabled:opacity-35 inline-flex items-center gap-1.5 hover:bg-[#F2F4F1] dark:hover:bg-[#1C2A25] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
            <span>السابق</span>
          </button>

          <div className="flex items-center gap-3">
            {count > 0 && (
              <button
                type="button"
                onClick={() => onReset(current.id)}
                aria-label="إعادة عد هذا الذكر"
                className="min-h-[48px] min-w-[48px] rounded-xl border border-[#DCE1DA] dark:border-[#273832] flex items-center justify-center text-[#52625B] dark:text-[#94A8A0] hover:bg-[#F2F4F1] dark:hover:bg-[#1C2A25] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
              </button>
            )}

            <button
              type="button"
              onClick={handlePrimaryPress}
              className="min-h-[52px] min-w-[170px] sm:min-w-[220px] px-6 rounded-2xl bg-[#0F5C4A] dark:bg-[#2CA587] text-white dark:text-[#081511] font-semibold text-base inline-flex items-center justify-center gap-2.5 hover:bg-[#0C4C3D] dark:hover:bg-[#35B998] active:scale-[0.98] transition-transform tabular-nums cursor-pointer"
            >
              {isCompleted ? (
                <>
                  <Check className="w-5 h-5" aria-hidden="true" />
                  <span>
                    {currentIndex < items.length - 1 ? 'الذكر التالي' : 'تم بحمد الله'}
                  </span>
                </>
              ) : (
                <span>
                  سبّح · متبقي {formatArabicNumber(remaining, numeralSystem)}
                </span>
              )}
            </button>
          </div>

          <button
            type="button"
            disabled={currentIndex >= items.length - 1}
            onClick={() => onChangeIndex(currentIndex + 1)}
            className="min-h-[48px] px-4 rounded-xl border border-[#DCE1DA] dark:border-[#273832] text-sm font-medium text-[#141F1B] dark:text-[#EDF2EF] disabled:opacity-35 inline-flex items-center gap-1.5 hover:bg-[#F2F4F1] dark:hover:bg-[#1C2A25] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
          >
            <span>التالي</span>
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Micro progress readout */}
        <div className="max-w-3xl mx-auto mt-2 text-center text-[11px] text-[#6A7A73] dark:text-[#7E948C] hidden sm:block tabular-nums">
          اضغط مفتاح المسافة للعدّ السريع · نسبة إنجاز هذا الذكر {formatArabicNumber(Math.round(progress * 100), numeralSystem)}{numeralSystem === 'eastern' ? '٪' : '%'}
        </div>
      </div>
    </div>
  );
}
