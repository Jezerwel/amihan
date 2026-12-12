import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

/** shadcn's progress bar, without Radix */
export function Progress({ className, value = 0, indicatorClassName, ...props }: ComponentProps<'div'> & { value?: number; indicatorClassName?: string }) {
  return (
    <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} data-slot="progress" className={cn('bg-primary/20 relative h-2 w-full overflow-hidden rounded-full', className)} {...props}>
      <div data-slot="progress-indicator" className={cn('bg-primary h-full transition-all', indicatorClassName)} style={{ width: `${value}%` }} />
    </div>
  );
}
