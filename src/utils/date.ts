import { CategoryId } from '../types/adhkar';
import { HERO_IMAGES } from '../data/adhkarData';

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayDateKey(): string {
  const prev = new Date();
  prev.setDate(prev.getDate() - 1);
  const y = prev.getFullYear();
  const m = String(prev.getMonth() + 1).padStart(2, '0');
  const d = String(prev.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatHijriDate(date: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    try {
      return new Intl.DateTimeFormat('ar-SA-u-ca-islamic', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(date);
    } catch {
      return '';
    }
  }
}

export function formatGregorianArabicDate(date: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('ar-DZ', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return date.toLocaleDateString('ar');
  }
}

export interface TimeOfDayContext {
  greeting: string;
  recommendationLabel: string;
  recommendedCategory: CategoryId;
  heroImage: string;
  heroImageAlt: string;
  verse: string;
  verseRef: string;
}

export function getTimeOfDayContext(date: Date = new Date()): TimeOfDayContext {
  const hour = date.getHours();

  if (hour >= 4 && hour < 12) {
    return {
      greeting: 'صباحُ الطمأنينة والبركة',
      recommendationLabel: 'ابدأ أذكار الصباح',
      recommendedCategory: 'morning',
      heroImage: HERO_IMAGES.morning,
      heroImageAlt: 'فناء أندلسي هادئ تغمره إشراقة الفجر الصافية',
      verse: '﴿فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ﴾',
      verseRef: 'سورة البقرة · ١٥٢',
    };
  }

  if (hour >= 12 && hour < 20) {
    return {
      greeting: 'مساءُ السكينة والذكر',
      recommendationLabel: 'ابدأ أذكار المساء',
      recommendedCategory: 'evening',
      heroImage: HERO_IMAGES.evening,
      heroImageAlt: 'فانوس نحاسي منقوش يلقي ظلالاً هندسية دافئة عند الغسق',
      verse: '﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾',
      verseRef: 'سورة الرعد · ٢٨',
    };
  }

  return {
    greeting: 'ليلةٌ هانئة في حفظ الله',
    recommendationLabel: 'ابدأ أذكار النوم',
    recommendedCategory: 'sleep',
    heroImage: HERO_IMAGES.night,
    heroImageAlt: 'فناء رخامي هادئ تحت ضوء القمر الساكن',
    verse: '﴿وَاذْكُرْ رَبَّكَ فِي نَفْسِكَ تَضَرُّعًا وَخِيفَةً﴾',
    verseRef: 'سورة الأعراف · ٢٠٥',
  };
}

export function formatArabicNumber(num: number): string {
  return new Intl.NumberFormat('ar-EG').format(num);
}
