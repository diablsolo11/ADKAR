import { useEffect, useState } from 'react';
import { Bell, CheckCircle2, Moon, Sunrise, Sunset, X } from 'lucide-react';
import {
  NumeralSystem,
  ReminderSettings,
  ReminderSlot,
  ReminderSlotId,
} from '../types/adhkar';
import {
  REMINDER_META,
  ensureNotificationPermission,
  isNativeNotificationPlatform,
  sendTestReminderNotification,
} from '../utils/notifications';
import { formatTextDigits } from '../utils/date';

interface RemindersModalProps {
  reminders: ReminderSettings;
  numeralSystem: NumeralSystem;
  onClose: () => void;
  onUpdateSlot: (slot: ReminderSlotId, patch: Partial<ReminderSlot>) => void;
  onEnableSuggested: () => void;
}

const SLOTS: { id: ReminderSlotId; icon: typeof Sunrise }[] = [
  { id: 'morning', icon: Sunrise },
  { id: 'evening', icon: Sunset },
  { id: 'sleep', icon: Moon },
];

export function RemindersModal({
  reminders,
  numeralSystem,
  onClose,
  onUpdateSlot,
  onEnableSuggested,
}: RemindersModalProps) {
  const [feedback, setFeedback] = useState<{
    kind: 'success' | 'warn';
    message: string;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  const isNative = isNativeNotificationPlatform();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleToggleSlot = async (slot: ReminderSlotId) => {
    const nextEnabled = !reminders[slot].enabled;
    if (!nextEnabled) {
      onUpdateSlot(slot, { enabled: false });
      setFeedback({
        kind: 'success',
        message: `تم إيقاف تذكير ${REMINDER_META[slot].title}.`,
      });
      return;
    }

    setBusy(true);
    const perm = await ensureNotificationPermission();
    setBusy(false);

    if (perm === 'denied') {
      setFeedback({
        kind: 'warn',
        message:
          'إذن الإشعارات مرفوض. افتح إعدادات الهاتف ← التطبيقات ← مِحراب الأذكار ← الإشعارات وفعّله.',
      });
      return;
    }

    onUpdateSlot(slot, { enabled: true });
    setFeedback({
      kind: 'success',
      message: isNative
        ? `تم تفعيل تذكير ${REMINDER_META[slot].title} يومياً الساعة ${formatTextDigits(reminders[slot].time, numeralSystem)}.`
        : `تم حفظ تذكير ${REMINDER_META[slot].title} الساعة ${formatTextDigits(reminders[slot].time, numeralSystem)}. التنبيه والتطبيق مغلق يعمل في نسخة الـ APK.`,
    });
  };

  const handleEnableAllSuggested = async () => {
    setBusy(true);
    const perm = await ensureNotificationPermission();
    setBusy(false);

    if (perm === 'denied') {
      setFeedback({
        kind: 'warn',
        message:
          'يرجى تفعيل إذن الإشعارات من إعدادات الهاتف أولاً ليصلك التذكير اليومي.',
      });
      return;
    }

    onEnableSuggested();
    setFeedback({
      kind: 'success',
      message: isNative
        ? 'تم تفعيل جميع التذكيرات اليومية بالأوقات المقترحة.'
        : 'تم حفظ الأوقات المقترحة. ستصلك الإشعارات يومياً تلقائياً في نسخة الهاتف (APK).',
    });
  };

  const handleTest = async () => {
    setBusy(true);
    const result = await sendTestReminderNotification();
    setBusy(false);

    if (result === 'sent_native') {
      setFeedback({
        kind: 'success',
        message: 'سيصلك إشعار تجريبي خلال ثانيتين.',
      });
    } else if (result === 'sent_web') {
      setFeedback({
        kind: 'success',
        message: 'تم إرسال إشعار تجريبي بنجاح.',
      });
    } else if (result === 'denied') {
      setFeedback({
        kind: 'warn',
        message: 'إذن الإشعارات غير مفعّل — فعّله من إعدادات الهاتف أو المتصفح.',
      });
    } else {
      setFeedback({
        kind: 'warn',
        message: 'هذا المتصفح لا يدعم الإشعارات مباشرة — استخدم نسخة الهاتف (APK) للتذكيرات اليومية.',
      });
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="التذكيرات اليومية للأذكار"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-[#F6F7F5] dark:bg-[#101815] border border-[#E5E8E3] dark:border-[#22302B] overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 bg-white dark:bg-[#131C19] border-b border-[#E5E8E3] dark:border-[#22302B] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Bell className="w-5 h-5 text-[#0F5C4A] dark:text-[#4BC5A6]" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-bold text-[#141F1B] dark:text-[#EDF2EF]">
                التذكيرات اليومية
              </h2>
              <p className="text-xs text-[#5B6B64] dark:text-[#8EA199]">
                اضبط أوقات تنبيهات الأذكار كما يناسب يومك
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة التذكيرات"
            className="min-h-[42px] min-w-[42px] rounded-xl flex items-center justify-center text-[#52625B] dark:text-[#94A8A0] hover:bg-[#ECEFE9] dark:hover:bg-[#1B2723] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-3.5 overflow-y-auto">
          {SLOTS.map(({ id, icon: Icon }) => {
            const slot = reminders[id];
            const meta = REMINDER_META[id];
            return (
              <div
                key={id}
                className={`rounded-2xl border p-4 transition-colors ${
                  slot.enabled
                    ? 'bg-white dark:bg-[#15221D] border-[#B8D2C6] dark:border-[#294E40]'
                    : 'bg-white dark:bg-[#131C19] border-[#E5E8E3] dark:border-[#22302B]'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        slot.enabled
                          ? 'bg-[#0F5C4A]/12 dark:bg-[#2CA587]/18 text-[#0F5C4A] dark:text-[#4BC5A6]'
                          : 'bg-[#F2F4F1] dark:bg-[#1B2723] text-[#6B7B74] dark:text-[#849991]'
                      }`}
                    >
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#141F1B] dark:text-[#EDF2EF]">
                        {meta.title}
                      </p>
                      <p className="text-xs text-[#5B6B64] dark:text-[#8EA199] mt-0.5 leading-snug">
                        {formatTextDigits(meta.hint, numeralSystem)}
                      </p>
                    </div>
                  </div>

                  {/* Accessible Toggle Switch */}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={slot.enabled}
                    aria-label={`تفعيل تذكير ${meta.title}`}
                    disabled={busy}
                    onClick={() => handleToggleSlot(id)}
                    className={`relative w-12 h-7 rounded-full transition-colors shrink-0 cursor-pointer disabled:opacity-60 ${
                      slot.enabled
                        ? 'bg-[#0F5C4A] dark:bg-[#2CA587]'
                        : 'bg-[#D3DAD2] dark:bg-[#283832]'
                    }`}
                  >
                    <span
                      className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow-xs transition-all duration-200 ${
                        slot.enabled ? 'right-1' : 'right-6'
                      }`}
                    />
                  </button>
                </div>

                {/* Time Picker Row */}
                <div className="mt-3.5 pt-3 border-t border-[#ECEFE9] dark:border-[#1E2B26] flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor={`reminder-time-${id}`}
                    className="text-xs font-medium text-[#52625B] dark:text-[#94A8A0]"
                  >
                    وقت الإشعار اليومي:
                  </label>

                  <div className="flex items-center gap-2">
                    {id === 'sleep' && (
                      <div className="inline-flex items-center gap-1">
                        {['20:00', '21:00'].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => onUpdateSlot('sleep', { time: preset })}
                            className={`min-h-[34px] px-2.5 rounded-lg text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                              slot.time === preset
                                ? 'bg-[#0F5C4A]/12 dark:bg-[#2CA587]/20 text-[#0F5C4A] dark:text-[#4BC5A6]'
                                : 'bg-[#F2F4F1] dark:bg-[#1A2622] text-[#5B6B64] dark:text-[#8EA199]'
                            }`}
                          >
                            {formatTextDigits(preset, numeralSystem)}
                          </button>
                        ))}
                      </div>
                    )}

                    <input
                      id={`reminder-time-${id}`}
                      type="time"
                      value={slot.time}
                      onChange={(e) => {
                        if (e.target.value) {
                          onUpdateSlot(id, { time: e.target.value });
                        }
                      }}
                      dir="ltr"
                      className="min-h-[38px] px-3 rounded-xl bg-[#F6F7F5] dark:bg-[#182420] border border-[#DCE1DA] dark:border-[#273832] text-sm font-semibold text-[#141F1B] dark:text-[#EDF2EF] tabular-nums focus:outline-none focus:border-[#0F5C4A] dark:focus:border-[#2CA587]"
                    />
                  </div>
                </div>
              </div>
            );
          })}

          {feedback && (
            <div
              role="status"
              className={`rounded-xl px-4 py-3 text-xs leading-relaxed flex items-start gap-2 ${
                feedback.kind === 'success'
                  ? 'bg-[#EEF4F1] dark:bg-[#152821] text-[#0F5C4A] dark:text-[#4BC5A6]'
                  : 'bg-[#FBF3E4] dark:bg-[#2A2214] text-[#8A611C] dark:text-[#E5C178]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{feedback.message}</span>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 sm:px-6 py-4 pb-[calc(env(safe-area-inset-bottom,0px)+1rem)] bg-white dark:bg-[#131C19] border-t border-[#E5E8E3] dark:border-[#22302B] flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={handleEnableAllSuggested}
            className="flex-1 min-h-[46px] px-5 rounded-xl bg-[#0F5C4A] dark:bg-[#2CA587] text-white dark:text-[#081511] text-sm font-semibold hover:bg-[#0C4C3D] dark:hover:bg-[#35B998] transition-colors cursor-pointer disabled:opacity-60"
          >
            تفعيل الأوقات المقترحة
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={handleTest}
            className="min-h-[46px] px-4 rounded-xl border border-[#DCE1DA] dark:border-[#273832] text-sm font-medium text-[#141F1B] dark:text-[#EDF2EF] hover:bg-[#F2F4F1] dark:hover:bg-[#1B2723] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            تجربة إشعار
          </button>
        </div>
      </div>
    </div>
  );
}
