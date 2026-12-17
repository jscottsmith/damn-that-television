import { Card } from '@/components/card';
import type { ReactNode } from 'react';

export function PostSheet({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card className={className}>
      <article className="max-w-none overflow-x-clip p-3 md:p-12 xl:p-24">
        {children}
      </article>
    </Card>
  );
}
