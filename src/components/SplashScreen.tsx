import { useEffect, useRef, useState } from 'react';

interface SplashScreenProps {
  onFinish: () => void;
}

const HOLD_DURATION_MS = 2050;
const EXIT_DURATION_MS = 580;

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
      prefersReduced ? 750 : HOLD_DURATION_MS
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
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[radial-gradient(circle_at_center,#125B48_0%,#0B3A2E_52%,#051E17_100%)] px-6 py-10 select-none cursor-pointer overflow-hidden ${
        isExiting ? 'splash-exit pointer-events-none' : ''
      }`}
    >
      {/* Fine Architectural Gold Hairline Frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 sm:inset-6 rounded-[28px] border border-[#E4C27A]/20"
      >
        <span className="absolute -top-[3px] left-1/2 -translate-x-1/2 w-1.5 h-1.5 rotate-45 bg-[#E4C27A]/55" />
        <span className="absolute -bottom-[3px] left-1/2 -translate-x-1/2 w-1.5 h-1.5 rotate-45 bg-[#E4C27A]/55" />
      </div>

      {/* Subtle Ambient Gold Aura Behind Center Emblem */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div className="splash-halo w-80 h-80 sm:w-96 sm:h-96 rounded-full bg-[#DFBA6F]/16 blur-3xl" />
      </div>

      {/* Centered Composition: Immediately Visible on Frame 1 with Grand Unified Settle */}
      <div
        className={`relative flex flex-col items-center text-center ${
          isExiting ? 'splash-content-out' : 'splash-grand-in'
        }`}
      >
        {/* App Name (Above Icon) */}
        <h1 className="font-dhikr text-4xl sm:text-5xl font-bold tracking-normal text-[#F9F4E8] drop-shadow-[0_4px_18px_rgba(0,0,0,0.45)]">
          مِحراب الأذكار
        </h1>

        <div
          aria-hidden="true"
          className="mt-3.5 mb-8 flex items-center gap-2.5"
        >
          <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#DFBA6F]/85" />
          <span className="w-1.5 h-1.5 rotate-45 border border-[#DFBA6F]/90 bg-[#DFBA6F]/30" />
          <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#DFBA6F]/85" />
        </div>

        {/* App Icon (Center) Framed with Sacred Geometric Star Halo & Metallic Sheen */}
        <div className="relative flex items-center justify-center">
          {/* Octagonal Geometric Filigree Star */}
          <svg
            aria-hidden="true"
            viewBox="0 0 220 220"
            className="splash-geometry-in pointer-events-none absolute w-52 h-52 sm:w-60 sm:h-60 text-[#E4C27A]/35"
            fill="none"
          >
            <rect
              x="44"
              y="44"
              width="132"
              height="132"
              rx="10"
              stroke="currentColor"
              strokeWidth="0.9"
            />
            <rect
              x="44"
              y="44"
              width="132"
              height="132"
              rx="10"
              transform="rotate(45 110 110)"
              stroke="currentColor"
              strokeWidth="0.9"
            />
            <circle
              cx="110"
              cy="110"
              r="98"
              stroke="currentColor"
              strokeWidth="0.6"
              strokeDasharray="3 5"
            />
          </svg>

          {/* Emblem Frame with Sweeping Gold Sheen */}
          <div className="relative w-32 h-32 sm:w-36 sm:h-36 rounded-[30px] overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.58),0_0_0_1px_rgba(228,194,122,0.5)] bg-[#0F5C4A]">
            <img
              src="/pwa-maskable-512x512.png"
              alt="أيقونة مِحراب الأذكار"
              loading="eager"
              decoding="sync"
              className="w-full h-full object-cover"
            />
            <div
              aria-hidden="true"
              className="splash-sheen pointer-events-none absolute inset-y-0 -inset-x-1/2 w-1/2 bg-gradient-to-r from-transparent via-[#FFF6D6]/35 to-transparent"
            />
          </div>
        </div>

        {/* Creator Signature (Below Icon) with Metallic Gold Shimmer */}
        <div className="mt-11 flex flex-col items-center gap-1.5">
          <span className="text-xs sm:text-sm font-medium text-[#D8E5DE]/85 tracking-wide">
            من صنع
          </span>
          <span
            dir="ltr"
            className="splash-gold-text text-xl sm:text-2xl font-bold tracking-[0.26em] drop-shadow-[0_2px_12px_rgba(0,0,0,0.4)]"
          >
            RED FOX
          </span>
        </div>
      </div>
    </div>
  );
}
