import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary';
import './index.css';

interface CapacitorWindow extends Window {
  Capacitor?: {
    isNativePlatform?: () => boolean;
  };
}

function isCapacitorNative(): boolean {
  try {
    const cap = (window as CapacitorWindow).Capacitor;
    return Boolean(cap?.isNativePlatform?.());
  } catch {
    return false;
  }
}

if (isCapacitorNative()) {
  // Native APK already bundles every asset offline.
  // Clear any legacy Service Worker caches left behind from older APK builds.
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker
      .getRegistrations()
      .then((registrations) => {
        registrations.forEach((reg) => {
          reg.unregister().catch(() => {});
        });
      })
      .catch(() => {});
  }
  if ('caches' in window) {
    window.caches
      .keys()
      .then((keys) => {
        keys.forEach((key) => {
          window.caches.delete(key).catch(() => {});
        });
      })
      .catch(() => {});
  }
} else {
  try {
    registerSW({ immediate: true });
  } catch {
    // Ignore SW registration errors on restricted WebViews
  }
}

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
}
