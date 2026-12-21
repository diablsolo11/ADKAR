import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Mihrab runtime error:', error, info.componentStack);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleResetAndReload = () => {
    try {
      window.localStorage.removeItem('mihrab_adhkar_state_v1');
    } catch {
      // Ignore storage errors
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen flex flex-col items-center justify-center px-6 text-center bg-[#0B3A2E] text-[#F9F4E8]"
        >
          <h1 className="font-dhikr text-3xl font-bold mb-3">مِحراب الأذكار</h1>
          <p className="text-sm text-[#D8E5DE] max-w-xs leading-relaxed mb-6">
            حدث خلل غير متوقع أثناء فتح التطبيق. اضغط لإعادة التشغيل.
          </p>
          <div className="flex flex-col gap-3 w-full max-w-xs">
            <button
              type="button"
              onClick={this.handleReload}
              className="min-h-[46px] px-5 rounded-xl bg-[#2CA587] text-[#081511] text-sm font-semibold cursor-pointer"
            >
              إعادة تشغيل التطبيق
            </button>
            <button
              type="button"
              onClick={this.handleResetAndReload}
              className="min-h-[44px] px-5 rounded-xl border border-[#E4C27A]/40 text-[#F9F4E8] text-xs font-medium cursor-pointer"
            >
              إعادة ضبط الإعدادات المحلية
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
