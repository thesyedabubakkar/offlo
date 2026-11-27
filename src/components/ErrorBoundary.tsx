import React, { ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  public state: State;
  public props: Props;

  constructor(props: Props) {
    super(props);
    this.props = props;
    this.state = {
      hasError: false,
      error: null,
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: any) {
    console.error('[Offlo Crash Guard] Uncaught error caught by ErrorBoundary:', error, errorInfo);
  }

  private handleReset = () => {
    try {
      // Clear potentially corrupted workspace/board keys while preserving user auth session
      const auth = localStorage.getItem('offlo_auth_session');
      const user = localStorage.getItem('offlo_current_user');
      localStorage.clear();
      if (auth) localStorage.setItem('offlo_auth_session', auth);
      if (user) localStorage.setItem('offlo_current_user', user);
    } catch {}
    window.location.reload();
  };

  private handleReload = () => {
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#090d16] text-slate-100 flex items-center justify-center p-6 select-none font-sans">
          <div className="w-full max-w-md bg-stone-900/90 border border-stone-800 rounded-3xl p-7 shadow-2xl backdrop-blur-xl text-center space-y-5">
            <div className="w-16 h-16 bg-gradient-to-tr from-[#1a73e8] to-[#60a5fa] rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-blue-500/20">
              <span className="text-white font-black text-2xl tracking-tight">O</span>
            </div>

            <div className="space-y-1.5">
              <h2 className="text-xl font-bold text-white tracking-tight">
                Unable to display workspace
              </h2>
              <p className="text-xs text-stone-400 leading-relaxed">
                An unexpected display issue occurred. Tap below to reload your boards safely.
              </p>
            </div>

            {this.state.error && (
              <div className="p-3 bg-black/40 border border-stone-800 rounded-xl text-left overflow-x-auto max-h-32 text-[11px] font-mono text-red-400">
                {this.state.error.message || String(this.state.error)}
              </div>
            )}

            <div className="flex flex-col gap-2.5 pt-2">
              <button
                type="button"
                onClick={this.handleReload}
                className="w-full py-3 bg-[#1a73e8] hover:bg-[#1557b0] text-white font-semibold text-xs rounded-xl shadow-md transition active:scale-[0.98] cursor-pointer"
              >
                Reload App
              </button>
              <button
                type="button"
                onClick={this.handleReset}
                className="w-full py-2.5 bg-stone-800/80 hover:bg-stone-800 text-stone-300 font-medium text-xs rounded-xl border border-stone-700/60 transition active:scale-[0.98] cursor-pointer"
              >
                Reset Cache & Continue
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
