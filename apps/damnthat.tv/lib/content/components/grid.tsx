import { Children, type ReactNode } from 'react';
import { SectionSpacing } from '@/components/section-spacing';
import { cn } from '@workspace/ui/lib/utils';

export function Grid({
  className,
  children,
}: {
  className?: string;
  children?: ReactNode;
}) {
  const items = Children.toArray(children);

  if (items.length === 0) {
    return null;
  }

  return (
    <SectionSpacing asChild marginY={false} marginT>
      <section
        data-content-block="grid"
        className={cn('mb-4 grid grid-cols-1 gap-x-3 gap-y-4', className)}
      >
        {items}
      </section>
    </SectionSpacing>
  );
}
