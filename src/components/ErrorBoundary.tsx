import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'Beklenmeyen bir uygulama hatası oluştu.',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary yakaladı:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div
          className="min-h-screen flex items-center justify-center p-[10px]"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            color: 'var(--text-primary)',
          }}
        >
          <div
            className="max-w-md w-full border rounded-[4px] p-[8px] space-y-3"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--danger-border)',
            }}
          >
            <h1 className="text-xs font-semibold" style={{ color: 'var(--danger)' }}>
              Bağlantı veya İşlem Hatası
            </h1>
            <p className="text-[11px] leading-relaxed break-words" style={{ color: 'var(--text-secondary)' }}>
              {this.state.errorMessage}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-[6px] py-[2px] text-[11px] font-medium rounded-[2px] cursor-pointer"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-fg)',
              }}
            >
              Sayfayı Yenile
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
