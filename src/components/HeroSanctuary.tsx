import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { CategoryId, NumeralSystem } from '../types/adhkar';
import {
  formatArabicNumber,
  formatGregorianArabicDate,
  formatHijriDate,
  formatTextDigits,
  getTimeOfDayContext,
} from '../utils/date';

interface HeroSanctuaryProps {
  completedToday: number;
  totalAdhkarCount: number;
  tasbihLifetime: number;
  streakDays: number;
  favoritesCount: number;
  numeralSystem: NumeralSystem;
  onStartRecommended: (category: CategoryId) => void;
  onOpenTasbih: () => void;
}

export function HeroSanctuary({
  completedToday,
  totalAdhkarCount,
  tasbihLifetime,
  streakDays,
  favoritesCount,
  numeralSystem,
  onStartRecommended,
  onOpenTasbih,
}: HeroSanctuaryProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const ctx = getTimeOfDayContext();
  const hijri = formatHijriDate(new Date(), numeralSystem);
  const gregorian = formatGregorianArabicDate(new Date(), numeralSystem);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-8">
      {/* 2-Column Balanced Hero Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* Text & Primary Action Column */}
        <div className="lg:col-span-6 bg-white dark:bg-[#131C19] border border-[#E5E8E3] dark:border-[#22302B] rounded-3xl p-6 sm:p-10 flex flex-col justify-between">
          <div>
            {/* Clean Unboxed Date Metadata */}
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-[#52625B] dark:text-[#94A8A0]">
              {hijri && <span className="font-medium text-[#0F5C4A] dark:text-[#4BC5A6]">{hijri}</span>}
              {hijri && <span aria-hidden="true">·</span>}
              <span>{gregorian}</span>
            </div>

            <h1 className="mt-5 text-3xl sm:text-4xl lg:text-[46px] font-bold text-[#141F1B] dark:text-[#F2F6F4] leading-[1.3] headline-balance">
              {ctx.greeting}
            </h1>

            <p className="mt-4 text-base text-[#4B5B54] dark:text-[#9BB0A7] leading-relaxed max-w-xl">
              مساحة يومية هادئة لمواظبة أذكار الصباح والمساء والنوم وما بعد الصلاة، بتصميم مريح للعين وعدّاد تفاعلي يعينك على الخشوع والطمأنينة.
            </p>
          </div>

          {/* Primary + Quiet Secondary Action */}
          <div className="mt-8 pt-6 border-t border-[#ECEFE9] dark:border-[#1E2B26] flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={() => onStartRecommended(ctx.recommendedCategory)}
              className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl bg-[#0F5C4A] dark:bg-[#2CA587] text-white dark:text-[#081511] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#0C4C3D] dark:hover:bg-[#35B998] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{ctx.recommendationLabel}</span>
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenTasbih}
              className="w-full sm:w-auto min-h-[48px] px-5 py-3 rounded-xl border border-[#DCE1DA] dark:border-[#273832] text-[#141F1B] dark:text-[#EDF2EF] text-sm font-medium inline-flex items-center justify-center hover:bg-[#F2F4F1] dark:hover:bg-[#1B2723] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              فتح المسبحة الإلكترونية
            </button>
          </div>
        </div>

        {/* Architectural Artwork Column */}
        <div className="lg:col-span-6 relative rounded-3xl overflow-hidden min-h-[240px] sm:min-h-[300px] lg:min-h-0 bg-[#1B2B25] border border-[#E5E8E3] dark:border-[#22302B]">
          {!imgFailed ? (
            <img
              src={ctx.heroImage}
              alt={ctx.heroImageAlt}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover lg:absolute lg:inset-0"
            />
          ) : (
            <div className="w-full h-full min-h-[260px] bg-gradient-to-br from-[#0F5C4A] via-[#173A31] to-[#0E1E19] flex items-center justify-center p-8">
              <span className="dhikr-text text-2xl text-white/80">مِحراب الأذكار</span>
            </div>
          )}

          {/* Measured Contrast Scrim for Quranic Verse */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-end p-6 sm:p-8">
            <p className="dhikr-text text-xl sm:text-2xl text-white leading-relaxed">
              {formatTextDigits(ctx.verse, numeralSystem)}
            </p>
            <p className="mt-2 text-xs text-white/80">
              {formatTextDigits(ctx.verseRef, numeralSystem)}
            </p>
          </div>
        </div>
      </div>

      {/* Full-Width 4-Column Daily Progress Strip Below Hero Split */}
      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 bg-white dark:bg-[#131C19] border border-[#E5E8E3] dark:border-[#22302B] rounded-2xl divide-y lg:divide-y-0 divide-x-reverse lg:divide-x divide-[#ECEFE9] dark:divide-[#1E2B26]">
        <div className="p-5 sm:px-6">
          <p className="text-xs text-[#5B6B64] dark:text-[#8EA199]">
            أذكار اليوم المكتملة
          </p>
          <p className="mt-1.5 text-2xl font-bold text-[#141F1B] dark:text-[#EDF2EF] tabular-nums">
            {formatArabicNumber(completedToday, numeralSystem)}
            <span className="text-sm font-normal text-[#6B7B74] dark:text-[#859A92] mr-1.5">
              / {formatArabicNumber(totalAdhkarCount, numeralSystem)}
            </span>
          </p>
        </div>

        <div className="p-5 sm:px-6">
          <p className="text-xs text-[#5B6B64] dark:text-[#8EA199]">
            إجمالي التسبيحات
          </p>
          <p className="mt-1.5 text-2xl font-bold text-[#141F1B] dark:text-[#EDF2EF] tabular-nums">
            {formatArabicNumber(tasbihLifetime, numeralSystem)}
          </p>
        </div>

        <div className="p-5 sm:px-6">
          <p className="text-xs text-[#5B6B64] dark:text-[#8EA199]">
            أيام المواظبة
          </p>
          <p className="mt-1.5 text-2xl font-bold text-[#0F5C4A] dark:text-[#4BC5A6] tabular-nums">
            {formatArabicNumber(streakDays, numeralSystem)}
            <span className="text-sm font-normal text-[#6B7B74] dark:text-[#859A92] mr-1.5">
              {streakDays === 1 ? 'يوم' : 'أيام'}
            </span>
          </p>
        </div>

        <div className="p-5 sm:px-6">
          <p className="text-xs text-[#5B6B64] dark:text-[#8EA199]">
            الأذكار المحفوظة
          </p>
          <p className="mt-1.5 text-2xl font-bold text-[#141F1B] dark:text-[#EDF2EF] tabular-nums">
            {formatArabicNumber(favoritesCount, numeralSystem)}
          </p>
        </div>
      </div>
    </section>
  );
}
