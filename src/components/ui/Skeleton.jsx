import { useMemo } from 'react';

/**
 * Base Skeleton component
 * @param {Object} props
 * @param {string} props.variant - 'rectangle' | 'circle' | 'text'
 * @param {string} props.width - CSS width (default: '100%')
 * @param {string} props.height - CSS height (default: '1rem')
 * @param {string} props.className - Additional CSS classes
 */
export function Skeleton({
  variant = 'rectangle',
  width = '100%',
  height = '1rem',
  className = '',
}) {
  const baseClass = 'bg-gray-200 animate-pulse';

  const variantClass = useMemo(() => {
    switch (variant) {
      case 'circle':
        return 'rounded-full';
      case 'text':
        return 'rounded';
      case 'rectangle':
      default:
        return 'rounded-lg';
    }
  }, [variant]);

  const style = useMemo(() => {
    if (variant === 'circle') {
      return { width, height: width }; // Circle uses width for both dimensions
    }
    return { width, height };
  }, [variant, width, height]);

  return (
    <div
      className={`${baseClass} ${variantClass} ${className}`}
      style={style}
    />
  );
}

/**
 * Text line skeleton
 */
export function TextSkeleton({ width = '100%', lines = 1, className = '' }) {
  return (
    <div className={`space-y-2 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          variant="text"
          width={i === lines - 1 && lines > 1 ? '70%' : width}
          height="0.875rem"
        />
      ))}
    </div>
  );
}

/**
 * Avatar skeleton
 */
export function AvatarSkeleton({ size = '3rem' }) {
  return <Skeleton variant="circle" width={size} />;
}

/**
 * Card skeleton with common card layout
 */
export function CardSkeleton({ className = '' }) {
  return (
    <div className={`bg-white rounded-lg shadow p-4 ${className}`}>
      <div className="flex items-start gap-4">
        <Skeleton variant="circle" width="3rem" />
        <div className="flex-1 space-y-3">
          <Skeleton variant="text" width="60%" height="1rem" />
          <Skeleton variant="text" width="40%" height="0.75rem" />
        </div>
      </div>
      <div className="mt-4 space-y-2">
        <Skeleton variant="text" width="100%" height="0.75rem" />
        <Skeleton variant="text" width="80%" height="0.75rem" />
      </div>
    </div>
  );
}

/**
 * List item skeleton
 */
export function ListItemSkeleton() {
  return (
    <div className="flex items-center gap-4 p-4 bg-white rounded-lg shadow">
      <Skeleton variant="circle" width="2.5rem" />
      <div className="flex-1 space-y-2">
        <Skeleton variant="text" width="50%" height="1rem" />
        <Skeleton variant="text" width="30%" height="0.75rem" />
      </div>
      <Skeleton variant="rectangle" width="4rem" height="2rem" />
    </div>
  );
}

/**
 * List skeleton with multiple items
 */
export function ListSkeleton({ count = 3, className = '' }) {
  return (
    <div className={`space-y-3 ${className}`}>
      {Array.from({ length: count }).map((_, i) => (
        <ListItemSkeleton key={i} />
      ))}
    </div>
  );
}

/**
 * Grid skeleton for card grids
 */
export function GridSkeleton({ count = 4, columns = 2, className = '' }) {
  return (
    <div className={`grid grid-cols-${columns} gap-4 ${className}`}>
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton
          key={i}
          variant="rectangle"
          width="100%"
          height="8rem"
          className="rounded-lg"
        />
      ))}
    </div>
  );
}

/**
 * Image skeleton
 */
export function ImageSkeleton({ aspectRatio = '1/1', className = '' }) {
  return (
    <div
      className={`bg-gray-200 animate-pulse rounded-lg ${className}`}
      style={{ aspectRatio }}
    />
  );
}

/**
 * Form field skeleton
 */
export function FormFieldSkeleton() {
  return (
    <div className="space-y-2">
      <Skeleton variant="text" width="6rem" height="0.75rem" />
      <Skeleton variant="rectangle" width="100%" height="2.5rem" />
    </div>
  );
}

/**
 * Form skeleton with multiple fields
 */
export function FormSkeleton({ fields = 3 }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: fields }).map((_, i) => (
        <FormFieldSkeleton key={i} />
      ))}
    </div>
  );
}

/**
 * Stats card skeleton
 */
export function StatsSkeleton({ count = 3 }) {
  return (
    <div className="grid grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white rounded-lg shadow p-4 text-center">
          <Skeleton variant="text" width="3rem" height="2rem" className="mx-auto mb-2" />
          <Skeleton variant="text" width="80%" height="0.75rem" className="mx-auto" />
        </div>
      ))}
    </div>
  );
}

/**
 * Header skeleton
 */
export function HeaderSkeleton() {
  return (
    <div className="flex items-center gap-3 mb-6">
      <Skeleton variant="circle" width="2.5rem" />
      <div className="space-y-2">
        <Skeleton variant="text" width="10rem" height="1.5rem" />
        <Skeleton variant="text" width="6rem" height="0.75rem" />
      </div>
    </div>
  );
}

/**
 * Full page loading skeleton
 */
export function PageSkeleton() {
  return (
    <div className="space-y-6">
      <HeaderSkeleton />
      <CardSkeleton />
      <ListSkeleton count={3} />
    </div>
  );
}
