import { CategoryId, NumeralSystem } from '../types/adhkar';
import { HERO_IMAGES } from '../data/adhkarData';

const EASTERN_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function toEasternDigits(value: string): string {
  return value
    .replace(/\d/g, (digit) => EASTERN_DIGITS[Number(digit)] ?? digit)
    .replace(/%/g, '٪');
}

export function formatTextDigits(
  text: string,
  numeralSystem: NumeralSystem = 'western'
): string {
  if (numeralSystem === 'eastern') {
    return toEasternDigits(text);
  }
  return text;
}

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

export function formatHijriDate(
  date: Date = new Date(),
  numeralSystem: NumeralSystem = 'western'
): string {
  const numExt = numeralSystem === 'eastern' ? 'arab' : 'latn';
  try {
    return new Intl.DateTimeFormat(`ar-SA-u-ca-islamic-umalqura-nu-${numExt}`, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    try {
      return new Intl.DateTimeFormat(`ar-SA-u-ca-islamic-nu-${numExt}`, {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(date);
    } catch {
      return '';
    }
  }
}

export function formatGregorianArabicDate(
  date: Date = new Date(),
  numeralSystem: NumeralSystem = 'western'
): string {
  const numExt = numeralSystem === 'eastern' ? 'arab' : 'latn';
  try {
    return new Intl.DateTimeFormat(`ar-DZ-u-nu-${numExt}`, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return date.toLocaleDateString('ar-DZ');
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
      verse: '﴿فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ (152)﴾',
      verseRef: 'سورة البقرة · 152',
    };
  }

  if (hour >= 12 && hour < 20) {
    return {
      greeting: 'مساءُ السكينة والذكر',
      recommendationLabel: 'ابدأ أذكار المساء',
      recommendedCategory: 'evening',
      heroImage: HERO_IMAGES.evening,
      heroImageAlt: 'فانوس نحاسي منقوش يلقي ظلالاً هندسية دافئة عند الغسق',
      verse: '﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ (28)﴾',
      verseRef: 'سورة الرعد · 28',
    };
  }

  return {
    greeting: 'ليلةٌ هانئة في حفظ الله',
    recommendationLabel: 'ابدأ أذكار النوم',
    recommendedCategory: 'sleep',
    heroImage: HERO_IMAGES.night,
    heroImageAlt: 'فناء رخامي هادئ تحت ضوء القمر الساكن',
    verse: '﴿وَاذْكُرْ رَبَّكَ فِي نَفْسِكَ تَضَرُّعًا وَخِيفَةً (205)﴾',
    verseRef: 'سورة الأعراف · 205',
  };
}

export function formatArabicNumber(
  num: number,
  numeralSystem: NumeralSystem = 'western'
): string {
  if (numeralSystem === 'eastern') {
    return new Intl.NumberFormat('ar-EG').format(num);
  }
  return new Intl.NumberFormat('en-US').format(num);
}
