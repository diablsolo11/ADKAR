let audioCtx: AudioContext | null = null;

interface CapacitorHapticsPlugin {
  impact?: (options: { style: 'LIGHT' | 'MEDIUM' | 'HEAVY' }) => Promise<void>;
  vibrate?: (options: { duration: number }) => Promise<void>;
  notification?: (options: { type: 'SUCCESS' | 'WARNING' | 'ERROR' }) => Promise<void>;
}

interface WindowWithCapacitor extends Window {
  Capacitor?: {
    isNativePlatform?: () => boolean;
    Plugins?: {
      Haptics?: CapacitorHapticsPlugin;
    };
  };
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextCtor) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextCtor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playBeadClick(enabled: boolean): void {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(210, now + 0.045);

    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  } catch {
    // Ignore audio context errors on restricted browsers
  }
}

export function playCompletionChime(enabled: boolean): void {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const start = now + idx * 0.07;
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.06, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.42);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.45);
    });
  } catch {
    // Ignore audio context errors
  }
}

export function triggerHaptic(
  kind: 'tap' | 'complete' = 'tap',
  enabled = true
): void {
  if (!enabled || typeof window === 'undefined') return;

  // Prefer native Capacitor Haptics plugin inside Android APK when available
  try {
    const cap = (window as WindowWithCapacitor).Capacitor;
    const nativeHaptics = cap?.Plugins?.Haptics;
    if (cap?.isNativePlatform?.() && nativeHaptics) {
      if (kind === 'complete') {
        if (nativeHaptics.notification) {
          nativeHaptics.notification({ type: 'SUCCESS' }).catch(() => {});
          return;
        }
        if (nativeHaptics.vibrate) {
          nativeHaptics.vibrate({ duration: 85 }).catch(() => {});
          return;
        }
      } else if (nativeHaptics.vibrate) {
        nativeHaptics.vibrate({ duration: 30 }).catch(() => {});
        return;
      } else if (nativeHaptics.impact) {
        nativeHaptics.impact({ style: 'MEDIUM' }).catch(() => {});
        return;
      }
    }
  } catch {
    // Fall through to Web Vibration API
  }

  // Standard Web Vibration API (PWA / Chrome / WebView with VIBRATE permission)
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(kind === 'complete' ? [45, 60, 75] : 30);
    } catch {
      // Ignore vibration errors
    }
  }
}
