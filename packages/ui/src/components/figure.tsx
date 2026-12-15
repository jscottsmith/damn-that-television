import type { ComponentProps } from 'react';

import { cn } from '@workspace/ui/lib/utils';

// Same radii as the inline player frame: rounded-lg, then rounded-xl from md.
const frameRadiusClass =
  'overflow-hidden rounded-lg [clip-path:inset(0_round_var(--radius))] md:rounded-xl md:[clip-path:inset(0_round_calc(var(--radius)*1.4))]';

type FigureProps = ComponentProps<'figure'>;

function Figure({ className, ...props }: FigureProps) {
  return (
    <figure
      data-slot="figure"
      className={cn('flex flex-col gap-2', className)}
      {...props}
    />
  );
}

type FigureMediaProps = ComponentProps<'div'>;

function FigureMedia({ className, ...props }: FigureMediaProps) {
  return (
    <div
      data-slot="figure-media"
      className={cn(frameRadiusClass, className)}
      {...props}
    />
  );
}

type FigureCaptionProps = ComponentProps<'figcaption'>;

function FigureCaption({ className, ...props }: FigureCaptionProps) {
  return (
    <figcaption
      data-slot="figure-caption"
      className={cn(
        'text-muted-foreground px-[var(--radius)] text-xs text-pretty md:px-[calc(var(--radius)*1.4)]',
        className,
      )}
      {...props}
    />
  );
}

export { Figure, FigureCaption, FigureMedia };
export type { FigureCaptionProps, FigureMediaProps, FigureProps };
