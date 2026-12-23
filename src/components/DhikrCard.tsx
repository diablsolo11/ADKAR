import { useState } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  Maximize2,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { DhikrItem, FontScale, NumeralSystem } from '../types/adhkar';
import { formatArabicNumber, formatTextDigits } from '../utils/date';

interface DhikrCardProps {
  dhikr: DhikrItem;
  count: number;
  isFavorite: boolean;
  fontScale: FontScale;
  showVirtue: boolean;
  numeralSystem: NumeralSystem;
  onIncrement: (dhikr: DhikrItem) => void;
  onReset: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onOpenFocus?: (dhikr: DhikrItem) => void;
  onDeleteCustom?: (id: string) => void;
}

const FONT_SIZE_CLASS: Record<FontScale, string> = {
  sm: 'text-xl md:text-[22px] leading-[2.15]',
  md: 'text-2xl md:text-[27px] leading-[2.2]',
  lg: 'text-[27px] md:text-[32px] leading-[2.25]',
};

export function DhikrCard({
  dhikr,
  count,
  isFavorite,
  fontScale,
  showVirtue,
  numeralSystem,
  onIncrement,
  onReset,
  onToggleFavorite,
  onOpenFocus,
  onDeleteCustom,
}: DhikrCardProps) {
  const [copied, setCopied] = useState(false);
  const [justPressed, setJustPressed] = useState(false);

  const isCompleted = count >= dhikr.targetCount;
  const remaining = Math.max(0, dhikr.targetCount - count);
  const progress = Math.min(1, count / dhikr.targetCount);

  const radius = 21;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  const handleTap = () => {
    if (isCompleted) return;
    setJustPressed(true);
    onIncrement(dhikr);
    window.setTimeout(() => setJustPressed(false), 160);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatTextDigits(dhikr.text, numeralSystem));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored safely
    }
  };

  return (
    <article
      data-dhikr-id={dhikr.id}
      className={`scroll-mt-24 rounded-2xl border transition-colors duration-200 ${
        isCompleted
          ? 'bg-[#EEF4F1] dark:bg-[#14231D] border-[#C9DDD4] dark:border-[#244337]'
          : 'bg-white dark:bg-[#131C19] border-[#E5E8E3] dark:border-[#22302B]'
      }`}
    >
      {/* Interactive Tap Surface */}
      <div
        role="button"
        tabIndex={0}
        aria-label={`${dhikr.title ?? 'ذكر'} - المتبقي ${remaining} من ${dhikr.targetCount}`}
        onClick={handleTap}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleTap();
          }
        }}
        className={`w-full text-right p-5 sm:p-7 cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-[#0F5C4A] dark:focus-visible:ring-[#2CA587] rounded-t-2xl transition-transform duration-150 ${
          justPressed ? 'scale-[0.994]' : 'scale-100'
        }`}
      >
        {/* Top Metadata Row — clean unboxed typography */}
        <div className="flex items-start justify-between gap-4 mb-5">
          <div className="min-w-0">
            {dhikr.title && (
              <h3 className="text-base font-semibold text-[#141F1B] dark:text-[#EDF2EF] leading-snug">
                {dhikr.title}
              </h3>
            )}
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5B6B64] dark:text-[#8EA199]">
              {dhikr.source && <span>{formatTextDigits(dhikr.source, numeralSystem)}</span>}
              {dhikr.source && <span aria-hidden="true">·</span>}
              <span className="tabular-nums">
                {dhikr.targetCount === 1
                  ? 'مرة واحدة'
                  : `${formatArabicNumber(dhikr.targetCount, numeralSystem)} مرات`}
              </span>
              {isCompleted && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-medium text-[#0F5C4A] dark:text-[#4BC5A6]">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    مكتمل
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Circular SVG Progress Counter */}
          <div className="relative shrink-0 w-12 h-12 flex items-center justify-center">
            <svg
              className="w-12 h-12 -rotate-90"
              viewBox="0 0 48 48"
              aria-hidden="true"
            >
              <circle
                cx="24"
                cy="24"
                r={radius}
                fill="none"
                strokeWidth="3"
                className="stroke-[#E6EAE4] dark:stroke-[#23322D]"
              />
              <circle
                cx="24"
                cy="24"
                r={radius}
                fill="none"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className={`transition-[stroke-dashoffset] duration-200 ${
                  isCompleted
                    ? 'stroke-[#0F5C4A] dark:stroke-[#2CA587]'
                    : 'stroke-[#0F5C4A] dark:stroke-[#2CA587]'
                }`}
              />
            </svg>
            <span
              className={`absolute text-xs font-semibold tabular-nums ${
                isCompleted
                  ? 'text-[#0F5C4A] dark:text-[#4BC5A6]'
                  : 'text-[#141F1B] dark:text-[#EDF2EF]'
              }`}
            >
              {isCompleted ? (
                <Check className="w-4 h-4" aria-hidden="true" />
              ) : (
                formatArabicNumber(remaining, numeralSystem)
              )}
            </span>
          </div>
        </div>

        {/* Dhikr Vocalized Script */}
        <p
          className={`dhikr-text text-[#141F1B] dark:text-[#F1F5F3] tracking-normal ${FONT_SIZE_CLASS[fontScale]}`}
        >
          {formatTextDigits(dhikr.text, numeralSystem)}
        </p>

        {/* Optional Virtue / Benefit */}
        {showVirtue && dhikr.virtue && (
          <p className="mt-5 pt-4 border-t border-[#ECEFE9] dark:border-[#1E2B26] text-sm leading-relaxed text-[#4F6058] dark:text-[#96AAA2]">
            {dhikr.virtue}
          </p>
        )}
      </div>

      {/* Action Footer Bar */}
      <div className="px-5 sm:px-7 py-3 border-t border-[#ECEFE9] dark:border-[#1E2B26] flex items-center justify-between gap-3">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onToggleFavorite(dhikr.id)}
            aria-label={isFavorite ? 'إزالة من المفضلة' : 'حفظ في المفضلة'}
            className={`min-h-[40px] min-w-[40px] px-2.5 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isFavorite
                ? 'text-[#9A7432] dark:text-[#D4AF66] bg-[#9A7432]/10 dark:bg-[#D4AF66]/12'
                : 'text-[#5B6B64] dark:text-[#8EA199] hover:text-[#141F1B] dark:hover:text-[#EDF2EF] hover:bg-[#F2F4F1] dark:hover:bg-[#1B2723]'
            }`}
          >
            <Bookmark
              className="w-4 h-4"
              fill={isFavorite ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
            <span className="hidden sm:inline">
              {isFavorite ? 'محفوظ' : 'حفظ'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            aria-label="نسخ نص الذكر"
            className="min-h-[40px] min-w-[40px] px-2.5 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#5B6B64] dark:text-[#8EA199] hover:text-[#141F1B] dark:hover:text-[#EDF2EF] hover:bg-[#F2F4F1] dark:hover:bg-[#1B2723] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <Check className="w-4 h-4 text-[#0F5C4A] dark:text-[#4BC5A6]" aria-hidden="true" />
            ) : (
              <Copy className="w-4 h-4" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">
              {copied ? 'تم النسخ' : 'نسخ'}
            </span>
          </button>

          {onOpenFocus && (
            <button
              type="button"
              onClick={() => onOpenFocus(dhikr)}
              aria-label="فتح في وضع القراءة الهادئة"
              className="min-h-[40px] min-w-[40px] px-2.5 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#5B6B64] dark:text-[#8EA199] hover:text-[#141F1B] dark:hover:text-[#EDF2EF] hover:bg-[#F2F4F1] dark:hover:bg-[#1B2723] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Maximize2 className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">تركيز</span>
            </button>
          )}

          {dhikr.isCustom && onDeleteCustom && (
            <button
              type="button"
              onClick={() => onDeleteCustom(dhikr.id)}
              aria-label="حذف الذكر المخصص"
              className="min-h-[40px] min-w-[40px] px-2.5 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#8C3B3B] dark:text-[#E07A7A] hover:bg-[#8C3B3B]/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">حذف</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {count > 0 && (
            <button
              type="button"
              onClick={() => onReset(dhikr.id)}
              aria-label="إعادة عداد هذا الذكر"
              className="min-h-[40px] min-w-[40px] px-2.5 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#5B6B64] dark:text-[#8EA199] hover:text-[#141F1B] dark:hover:text-[#EDF2EF] hover:bg-[#F2F4F1] dark:hover:bg-[#1B2723] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>إعادة</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleTap}
            disabled={isCompleted}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 tabular-nums cursor-pointer ${
              isCompleted
                ? 'bg-[#0F5C4A]/12 dark:bg-[#2CA587]/18 text-[#0F5C4A] dark:text-[#4BC5A6] cursor-default'
                : 'bg-[#0F5C4A] dark:bg-[#2CA587] text-white dark:text-[#081511] hover:bg-[#0C4C3D] dark:hover:bg-[#35B998] active:scale-[0.98]'
            }`}
          >
            {isCompleted
              ? 'أُتمّ الذكر'
              : `عدّ (${formatArabicNumber(count, numeralSystem)} / ${formatArabicNumber(dhikr.targetCount, numeralSystem)})`}
          </button>
        </div>
      </div>
    </article>
  );
}
