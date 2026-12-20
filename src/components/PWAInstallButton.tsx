import { useState } from 'react';
import { Download, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="min-h-[40px] px-4 py-2 rounded-xl border border-[#0F5C4A]/30 dark:border-[#2CA587]/40 bg-[#EEF4F1] dark:bg-[#172821] text-[#0F5C4A] dark:text-[#4BC5A6] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#E1ECE6] dark:hover:bg-[#1E352B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5" aria-hidden="true" />
        <span>تثبيت التطبيق على الهاتف</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="min-h-[40px] px-4 py-2 rounded-xl border border-[#DCE1DA] dark:border-[#273832] text-[#141F1B] dark:text-[#EDF2EF] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#F2F4F1] dark:hover:bg-[#1B2723] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 text-[#0F5C4A] dark:text-[#4BC5A6]" aria-hidden="true" />
          <span>تثبيت على آيفون</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="طريقة التثبيت على آيفون"
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full sm:max-w-sm bg-white dark:bg-[#131C19] border border-[#E5E8E3] dark:border-[#22302B] rounded-t-3xl sm:rounded-3xl p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-3 mb-4">
                <h3 className="text-lg font-bold text-[#141F1B] dark:text-[#EDF2EF]">
                  تثبيت مِحراب الأذكار
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="إغلاق"
                  className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-[#52625B] dark:text-[#94A8A0] hover:bg-[#F2F4F1] dark:hover:bg-[#1B2723] cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
              <ol className="space-y-3 text-sm text-[#4B5B54] dark:text-[#9BB0A7] leading-relaxed list-decimal list-inside">
                <li>اضغط على زر «مشاركة» في شريط متصفح Safari.</li>
                <li>مرّر للأسفل واختر «إضافة إلى الشاشة الرئيسية».</li>
                <li>اضغط «إضافة» ليظهر التطبيق بأيقونته ويعمل بدون إنترنت.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 w-full min-h-[44px] rounded-xl bg-[#0F5C4A] dark:bg-[#2CA587] text-white dark:text-[#081511] text-sm font-semibold cursor-pointer"
              >
                حسناً
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
