// components/ui/Skeleton.tsx

interface SkeletonProps {
  className?: string;
  width?: string | number;
  height?: string | number;
}

export function Skeleton({ className = '', width, height }: SkeletonProps) {
  return (
    <div
      data-testid="skeleton"
      className={`animate-pulse bg-gray-200 rounded ${className}`}
      style={{ width, height }}
    />
  );
}

export function UserCardSkeleton() {
  return (
    <div className="p-4 border rounded space-y-3" data-testid="user-card-skeleton">
      <Skeleton height={20} width="60%" />
      <Skeleton height={16} width="40%" />
      <Skeleton height={16} width="80%" />
    </div>
  );
}