import { Bell, Moon, Sunrise, Sunset } from 'lucide-react';
import { NumeralSystem, ReminderSettings } from '../types/adhkar';
import { formatTextDigits } from '../utils/date';

interface RemindersNoticeModalProps {
  reminders: ReminderSettings;
  numeralSystem: NumeralSystem;
  onAcknowledge: () => void;
  onCustomize: () => void;
}

export function RemindersNoticeModal({
  reminders,
  numeralSystem,
  onAcknowledge,
  onCustomize,
}: RemindersNoticeModalProps) {
  const rows = [
    {
      id: 'morning',
      label: 'أذكار الصباح',
      time: reminders.morning.time,
      icon: Sunrise,
    },
    {
      id: 'evening',
      label: 'أذكار المساء',
      time: reminders.evening.time,
      icon: Sunset,
    },
    {
      id: 'sleep',
      label: 'أذكار النوم',
      time: reminders.sleep.time,
      icon: Moon,
    },
  ];

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="reminders-notice-title"
      aria-describedby="reminders-notice-desc"
      className="fixed inset-0 z-[60] bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md rounded-3xl bg-[#F6F7F5] dark:bg-[#101815] border border-[#E5E8E3] dark:border-[#22302B] overflow-hidden shadow-2xl">
        <div className="p-6 text-center bg-white dark:bg-[#131C19] border-b border-[#E5E8E3] dark:border-[#22302B]">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[#0F5C4A]/12 dark:bg-[#2CA587]/18 text-[#0F5C4A] dark:text-[#4BC5A6] flex items-center justify-center">
            <Bell className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2
            id="reminders-notice-title"
            className="mt-4 text-xl font-bold text-[#141F1B] dark:text-[#EDF2EF]"
          >
            تم تفعيل التذكيرات اليومية
          </h2>
          <p
            id="reminders-notice-desc"
            className="mt-2 text-sm text-[#52625B] dark:text-[#94A8A0] leading-relaxed"
          >
            تم ضبط إشعارات الأذكار على الأوقات الافتراضية التالية. يمكنك الإبقاء عليها أو تعديل التوقيت وإيقاف أي تذكير في أي وقت من{' '}
            <strong className="font-semibold text-[#0F5C4A] dark:text-[#4BC5A6]">
              أيقونة الجرس
            </strong>{' '}
            في الشريط العلوي.
          </p>
        </div>

        <div className="p-5 space-y-2.5">
          {rows.map(({ id, label, time, icon: Icon }) => (
            <div
              key={id}
              className="flex items-center justify-between gap-3 rounded-2xl bg-white dark:bg-[#131C19] border border-[#E5E8E3] dark:border-[#22302B] px-4 py-3"
            >
              <div className="flex items-center gap-2.5">
                <Icon
                  className="w-4 h-4 text-[#0F5C4A] dark:text-[#4BC5A6] shrink-0"
                  aria-hidden="true"
                />
                <span className="text-sm font-medium text-[#141F1B] dark:text-[#EDF2EF]">
                  {label}
                </span>
              </div>
              <span
                dir="ltr"
                className="text-sm font-bold text-[#0F5C4A] dark:text-[#4BC5A6] tabular-nums"
              >
                {formatTextDigits(time, numeralSystem)}
              </span>
            </div>
          ))}
        </div>

        <div className="px-5 pb-5 pt-1 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onAcknowledge}
            className="w-full min-h-[48px] px-5 rounded-xl bg-[#0F5C4A] dark:bg-[#2CA587] text-white dark:text-[#081511] text-sm font-bold hover:bg-[#0C4C3D] dark:hover:bg-[#35B998] transition-colors cursor-pointer"
          >
            فهمت
          </button>
          <button
            type="button"
            onClick={onCustomize}
            className="w-full min-h-[44px] px-5 rounded-xl border border-[#DCE1DA] dark:border-[#273832] bg-white dark:bg-[#131C19] text-sm font-medium text-[#141F1B] dark:text-[#EDF2EF] hover:bg-[#F2F4F1] dark:hover:bg-[#1B2723] transition-colors cursor-pointer"
          >
            تعديل الأوقات الآن
          </button>
        </div>
      </div>
    </div>
  );
}
