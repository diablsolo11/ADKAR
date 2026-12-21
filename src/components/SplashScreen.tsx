import { useEffect, useRef, useState } from 'react';

interface SplashScreenProps {
  onFinish: () => void;
}

const HOLD_DURATION_MS = 2150;
const EXIT_DURATION_MS = 560;

export function SplashScreen({ onFinish }: SplashScreenProps) {
  const [isExiting, setIsExiting] = useState(false);
  const exitStartedRef = useRef(false);
  const finishTimerRef = useRef<number | null>(null);

  const triggerExit = () => {
    if (exitStartedRef.current) return;
    exitStartedRef.current = true;
    setIsExiting(true);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    finishTimerRef.current = window.setTimeout(
      onFinish,
      prefersReduced ? 80 : EXIT_DURATION_MS
    );
  };

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const holdTimer = window.setTimeout(
      triggerExit,
      prefersReduced ? 700 : HOLD_DURATION_MS
    );

    return () => {
      window.clearTimeout(holdTimer);
      if (finishTimerRef.current !== null) {
        window.clearTimeout(finishTimerRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      role="status"
      aria-label="شاشة الترحيب بتطبيق مِحراب الأذكار"
      onClick={triggerExit}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-b from-[#0E5140] via-[#0B3C30] to-[#07261E] px-6 py-10 select-none cursor-pointer overflow-hidden ${
        isExiting ? 'splash-exit pointer-events-none' : ''
      }`}
    >
      {/* Subtle Ambient Light Glow Behind Center Emblem */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div className="splash-halo w-72 h-72 sm:w-80 sm:h-80 rounded-full bg-[#D8B468]/15 blur-3xl" />
      </div>

      {/* Centered Vertical Composition: Title Above, Icon Center, Credit Below */}
      <div
        className={`relative flex flex-col items-center text-center ${
          isExiting ? 'splash-content-out' : ''
        }`}
      >
        {/* App Name (Above Icon) */}
        <h1 className="splash-title-in font-dhikr text-3xl sm:text-4xl font-bold tracking-normal text-[#F7F3E8] drop-shadow-sm">
          مِحراب الأذكار
        </h1>

        <div
          aria-hidden="true"
          className="splash-line-in mt-3 mb-7 h-px w-20 bg-gradient-to-r from-transparent via-[#DFBA6F] to-transparent"
        />

        {/* App Icon (Center) */}
        <div className="splash-icon-in relative">
          <div
            aria-hidden="true"
            className="absolute -inset-2 rounded-[34px] border border-[#DFBA6F]/25"
          />
          <div className="w-32 h-32 sm:w-36 sm:h-36 rounded-[28px] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.45)] ring-1 ring-[#DFBA6F]/45 bg-[#0F5C4A]">
            <img
              src="/pwa-maskable-512x512.png"
              alt="أيقونة مِحراب الأذكار"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Creator Signature (Below Icon) */}
        <div className="splash-credit-in mt-9 flex flex-col items-center gap-1.5">
          <span className="text-xs sm:text-sm font-medium text-[#CFE0D8]/85 tracking-wide">
            من صنع
          </span>
          <span
            dir="ltr"
            className="text-lg sm:text-xl font-bold tracking-[0.22em] text-[#E4C27A] drop-shadow-sm"
          >
            RED FOX
          </span>
        </div>
      </div>
    </div>
  );
}
