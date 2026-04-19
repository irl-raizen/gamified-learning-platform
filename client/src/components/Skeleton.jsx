// src/components/Skeleton.jsx
// Loading skeleton component

export const Skeleton = ({ className = '' }) => (
  <div
    className={`
      bg-slate-700 rounded
      animate-pulse
      ${className}
    `}
  />
);

export const StatCardSkeleton = () => (
  <div className="glass-card p-4 flex items-center gap-4 animate-pulse">
    <Skeleton className="w-12 h-12 rounded-lg" />
    <div className="flex-1">
      <Skeleton className="w-16 h-6 mb-2" />
      <Skeleton className="w-24 h-4" />
    </div>
  </div>
);

export const ActionCardSkeleton = () => (
  <div className="glass-card p-6 space-y-4 animate-pulse">
    <Skeleton className="w-8 h-8" />
    <Skeleton className="w-32 h-5" />
    <Skeleton className="w-full h-4" />
    <Skeleton className="w-48 h-4" />
  </div>
);

export default Skeleton;
