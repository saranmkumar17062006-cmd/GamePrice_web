import React from 'react';

/**
 * Lightweight loading fallback shown while lazy-loaded route chunks are fetched.
 * Matches the app's dark theme and uses CSS-only animations (no JS library deps).
 */
export const RouteLoadingFallback: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 select-none">
      {/* Animated spinner */}
      <div className="relative w-12 h-12">
        <div
          className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-purple-500 animate-spin"
          style={{ animationDuration: '0.8s' }}
        />
        <div
          className="absolute inset-1 rounded-full border-[3px] border-transparent border-t-blue-500 animate-spin"
          style={{ animationDuration: '1.2s', animationDirection: 'reverse' }}
        />
      </div>

      {/* Status text */}
      <div className="flex flex-col items-center gap-1.5">
        <span className="text-xs font-bold uppercase tracking-[3px] text-slate-500 animate-pulse">
          Loading Module
        </span>
      </div>
    </div>
  );
};

export default RouteLoadingFallback;
