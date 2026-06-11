import React from 'react';

interface BaseSkeletonProps {
  className?: string;
}

export const SkeletonPulse: React.FC<BaseSkeletonProps> = ({ className = '' }) => (
  <div className={`animate-pulse bg-slate-800 rounded-lg ${className}`} />
);

export const GameCardSkeleton: React.FC = () => {
  return (
    <div className="glass rounded-2xl overflow-hidden p-3 border border-white/5 flex flex-col gap-3 h-full">
      <SkeletonPulse className="w-full aspect-video rounded-xl" />
      <div className="flex flex-col gap-2 p-1">
        <SkeletonPulse className="h-5 w-3/4" />
        <div className="flex justify-between items-center mt-2">
          <SkeletonPulse className="h-4 w-1/3" />
          <SkeletonPulse className="h-6 w-1/4 rounded-full" />
        </div>
      </div>
    </div>
  );
};

export const GameDetailsSkeleton: React.FC = () => {
  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Hero Skeleton */}
      <div className="glass rounded-3xl p-6 border border-white/5 flex flex-col md:flex-row gap-6">
        <SkeletonPulse className="w-full md:w-80 h-48 md:h-64 rounded-2xl shrink-0" />
        <div className="flex flex-col gap-3 w-full justify-center">
          <SkeletonPulse className="h-8 w-2/3" />
          <SkeletonPulse className="h-4 w-1/4" />
          <div className="flex gap-2 mt-2">
            <SkeletonPulse className="h-6 w-16 rounded-full" />
            <SkeletonPulse className="h-6 w-16 rounded-full" />
            <SkeletonPulse className="h-6 w-16 rounded-full" />
          </div>
          <SkeletonPulse className="h-4 w-full mt-4" />
          <SkeletonPulse className="h-4 w-5/6" />
        </div>
      </div>

      {/* Grid Content Skeletons */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 flex flex-col gap-4">
          <SkeletonPulse className="h-6 w-48" />
          <div className="flex flex-col gap-3">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="glass p-4 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <SkeletonPulse className="w-8 h-8 rounded-lg" />
                  <SkeletonPulse className="h-4 w-24" />
                </div>
                <div className="flex items-center gap-4">
                  <SkeletonPulse className="h-4 w-16" />
                  <SkeletonPulse className="h-8 w-20" />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <SkeletonPulse className="h-6 w-40" />
          <div className="glass p-5 rounded-2xl flex flex-col gap-4">
            <SkeletonPulse className="h-10 w-full" />
            <SkeletonPulse className="h-10 w-full" />
          </div>
        </div>
      </div>
    </div>
  );
};

export const PriceRowSkeleton: React.FC = () => (
  <div className="flex justify-between items-center py-3 border-b border-white/5">
    <div className="flex items-center gap-3">
      <SkeletonPulse className="w-8 h-8 rounded-lg" />
      <SkeletonPulse className="h-4 w-24" />
    </div>
    <div className="flex items-center gap-3">
      <SkeletonPulse className="h-4 w-12" />
      <SkeletonPulse className="h-8 w-16 rounded-lg" />
    </div>
  </div>
);

export const ChartSkeleton: React.FC = () => {
  return (
    <div className="glass rounded-2xl p-6 border border-white/5 flex flex-col gap-4 w-full">
      <div className="flex justify-between items-center">
        <SkeletonPulse className="h-6 w-48" />
        <div className="flex gap-2">
          <SkeletonPulse className="h-8 w-12" />
          <SkeletonPulse className="h-8 w-12" />
          <SkeletonPulse className="h-8 w-12" />
        </div>
      </div>
      <SkeletonPulse className="h-64 w-full rounded-xl" />
      <div className="grid grid-cols-3 gap-4 mt-2">
        <div className="flex flex-col gap-1 items-center">
          <SkeletonPulse className="h-4 w-16" />
          <SkeletonPulse className="h-6 w-20" />
        </div>
        <div className="flex flex-col gap-1 items-center">
          <SkeletonPulse className="h-4 w-16" />
          <SkeletonPulse className="h-6 w-20" />
        </div>
        <div className="flex flex-col gap-1 items-center">
          <SkeletonPulse className="h-4 w-16" />
          <SkeletonPulse className="h-6 w-20" />
        </div>
      </div>
    </div>
  );
};
