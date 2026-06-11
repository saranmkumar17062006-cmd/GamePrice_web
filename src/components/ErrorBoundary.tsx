import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error in ErrorBoundary:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-bg-dark text-slate-100 flex items-center justify-center p-6 relative font-sans">
          {/* Neon radial glow background */}
          <div className="absolute top-1/4 left-1/4 w-80 h-80 rounded-full bg-red-500/5 blur-[120px] pointer-events-none" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-brand-purple/5 blur-[120px] pointer-events-none" />

          <div className="w-full max-w-md flex flex-col gap-6 relative z-10">
            {/* Header Brand */}
            <div className="flex flex-col items-center gap-2 select-none">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-red-600 to-brand-purple flex items-center justify-center shadow-lg shadow-red-500/20">
                <svg className="w-6 h-6 text-white animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h1 className="font-display font-extrabold text-2xl tracking-wide bg-gradient-to-r from-red-500 to-brand-purple bg-clip-text text-transparent">
                GamePrice AI
              </h1>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-0.5">Core System Alert</p>
            </div>

            {/* Error Card */}
            <div className="glass p-8 border-red-500/20 flex flex-col gap-6 rounded-2xl shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-500 to-brand-purple" />
              
              <div className="text-center flex flex-col gap-2">
                <h2 className="font-display font-extrabold text-xl text-slate-100">Something went wrong.</h2>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Please check console. The neural connection encountered an unhandled exception.
                </p>
              </div>

              {this.state.error && (
                <div className="bg-red-500/5 border border-red-500/10 text-red-400 text-xs font-mono p-4 rounded-xl overflow-x-auto text-left max-h-36 scrollbar-thin">
                  {this.state.error.toString()}
                </div>
              )}

              <button
                onClick={() => window.location.reload()}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-red-600 to-brand-purple hover:from-red-500 hover:to-brand-purple-dark text-white font-semibold text-sm flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-red-600/20 transition-all duration-300 cursor-pointer"
              >
                Reinitialize Application
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
export default ErrorBoundary;
