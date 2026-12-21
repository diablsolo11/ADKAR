import { useEffect, useRef, useState } from 'react';

interface SplashScreenProps {
  onFinish: () => void;
}

const HOLD_DURATION_MS = 2350;
const EXIT_DURATION_MS = 640;

const GOLD_MOTES = [
  { left: '14%', bottom: '18%', size: 3, delay: '0s', duration: '4.6s' },
  { left: '26%', bottom: '28%', size: 2.5, delay: '0.7s', duration: '5.2s' },
  { left: '72%', bottom: '22%', size: 3, delay: '0.3s', duration: '4.9s' },
  { left: '84%', bottom: '34%', size: 2, delay: '1.1s', duration: '5.4s' },
  { left: '42%', bottom: '14%', size: 2, delay: '0.5s', duration: '4.4s' },
  { left: '61%', bottom: '16%', size: 2.5, delay: '1.4s', duration: '5.1s' },
  { left: '18%', bottom: '58%', size: 2, delay: '0.9s', duration: '5.6s' },
  { left: '80%', bottom: '62%', size: 2.5, delay: '0.2s', duration: '5.0s' },
];

export function SplashScreen({ onFinish }: SplashScreenProps) {
  const [isExiting, setIsExiting] = useState(false);
  const exitStartedRef = useRef(false);
  const finishTimerRef = useRef<number | null>(null);

  const prefersReducedMotion = () => {
    try {
      return (
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      );
    } catch {
      return false;
    }
  };

  const triggerExit = () => {
    if (exitStartedRef.current) return;
    exitStartedRef.current = true;
    setIsExiting(true);

    const prefersReduced = prefersReducedMotion();

    finishTimerRef.current = window.setTimeout(
      onFinish,
      prefersReduced ? 90 : EXIT_DURATION_MS
    );
  };

  useEffect(() => {
    const prefersReduced = prefersReducedMotion();

    const holdTimer = window.setTimeout(
      triggerExit,
      prefersReduced ? 800 : HOLD_DURATION_MS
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
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-between bg-[radial-gradient(circle_at_center,#13614D_0%,#0B3A2E_52%,#041B15_100%)] pt-[calc(env(safe-area-inset-top,0px)+2.5rem)] pb-[calc(env(safe-area-inset-bottom,0px)+2.75rem)] px-6 select-none cursor-pointer overflow-hidden will-change-[transform,opacity] ${
        isExiting ? 'splash-exit pointer-events-none' : ''
      }`}
    >
      {/* Fine Architectural Gold Hairline Frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 sm:inset-6 rounded-[28px] border border-[#E4C27A]/22"
      >
        <span className="absolute -top-[3px] left-1/2 -translate-x-1/2 w-1.5 h-1.5 rotate-45 bg-[#E4C27A]/60" />
        <span className="absolute -bottom-[3px] left-1/2 -translate-x-1/2 w-1.5 h-1.5 rotate-45 bg-[#E4C27A]/60" />
      </div>

      {/* Subtle Floating Golden Motes */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {GOLD_MOTES.map((mote, i) => (
          <span
            key={i}
            className="splash-mote absolute rounded-full bg-[#F2D590]"
            style={{
              left: mote.left,
              bottom: mote.bottom,
              width: `${mote.size}px`,
              height: `${mote.size}px`,
              animationDelay: mote.delay,
              animationDuration: mote.duration,
            }}
          />
        ))}
      </div>

      {/* Ambient Radiant Gold Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div className="splash-halo w-80 h-80 sm:w-96 sm:h-96 rounded-full bg-[#DFBA6F]/16 blur-3xl" />
      </div>

      {/* Top Balance Spacer */}
      <div aria-hidden="true" className="h-8 shrink-0" />

      {/* Center Sanctuary Emblem & App Name (Immediately Visible on Frame 1) */}
      <div
        className={`relative flex flex-col items-center text-center will-change-transform ${
          isExiting ? 'splash-content-out' : 'splash-grand-in'
        }`}
      >
        {/* App Name (Above Icon) */}
        <h1 className="font-dhikr text-[2.35rem] sm:text-5xl leading-[1.25] font-bold tracking-normal text-[#F9F4E8] drop-shadow-[0_4px_18px_rgba(0,0,0,0.45)]">
          مِحراب الأذكار
        </h1>

        <div aria-hidden="true" className="mt-3.5 mb-8 flex items-center gap-2.5">
          <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#DFBA6F]/85" />
          <span className="w-1.5 h-1.5 rotate-45 border border-[#DFBA6F]/90 bg-[#DFBA6F]/30" />
          <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#DFBA6F]/85" />
        </div>

        {/* App Icon (Center) Framed with Octagonal Filigree Star & Sweeping Sheen */}
        <div className="relative flex items-center justify-center">
          <svg
            aria-hidden="true"
            viewBox="0 0 240 240"
            className="splash-geometry-in pointer-events-none absolute w-56 h-56 sm:w-64 sm:h-64 text-[#E4C27A]/34"
            fill="none"
          >
            <rect
              x="48"
              y="48"
              width="144"
              height="144"
              rx="12"
              stroke="currentColor"
              strokeWidth="0.9"
            />
            <rect
              x="48"
              y="48"
              width="144"
              height="144"
              rx="12"
              transform="rotate(45 120 120)"
              stroke="currentColor"
              strokeWidth="0.9"
            />
            <circle
              cx="120"
              cy="120"
              r="108"
              stroke="currentColor"
              strokeWidth="0.65"
              strokeDasharray="3 6"
            />
            <circle
              cx="120"
              cy="120"
              r="95"
              stroke="currentColor"
              strokeWidth="0.45"
              strokeOpacity="0.55"
            />
          </svg>

          <div className="relative w-[8.25rem] h-[8.25rem] sm:w-36 sm:h-36 rounded-[30px] overflow-hidden shadow-[0_26px_64px_rgba(0,0,0,0.6),0_0_0_1px_rgba(228,194,122,0.55)] bg-[#0F5C4A]">
            <img
              src="/pwa-maskable-512x512.png"
              alt="أيقونة مِحراب الأذكار"
              loading="eager"
              decoding="sync"
              className="w-full h-full object-cover"
            />
            <div
              aria-hidden="true"
              className="splash-sheen pointer-events-none absolute inset-y-0 -inset-x-1/2 w-1/2 bg-gradient-to-r from-transparent via-[#FFF7D9]/38 to-transparent"
            />
          </div>
        </div>
      </div>

      {/* Bottom Engraved Creator Seal: RED FOX Logo + Wordmark */}
      <div
        className={`relative flex flex-col items-center gap-[0.45rem] will-change-transform ${
          isExiting ? 'splash-footer-out' : 'splash-grand-in'
        }`}
      >
        <div className="relative flex items-center gap-3">
          <span
            aria-hidden="true"
            className="hidden sm:block h-px w-10 bg-gradient-to-r from-transparent to-[#DFBA6F]/45"
          />
          <img
            src="/red-fox-emblem.png"
            alt="شعار RED FOX"
            loading="eager"
            decoding="sync"
            className="w-9 h-9 object-contain opacity-95 drop-shadow-[0_2px_6px_rgba(0,0,0,0.55)]"
          />
          <span
            aria-hidden="true"
            className="hidden sm:block h-px w-10 bg-gradient-to-l from-transparent to-[#DFBA6F]/45"
          />
        </div>

        <span className="text-[0.72rem] font-medium text-[#D8E5DE]/82 tracking-wide">
          من صنع
        </span>
        <span
          dir="ltr"
          className="splash-gold-text text-[1.15rem] sm:text-xl font-bold tracking-[0.26em] drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)]"
        >
          RED FOX
        </span>
      </div>
    </div>
  );
}
