'use client';

import { Slider as SliderPrimitive } from '@base-ui/react/slider';

import { cn } from '@workspace/ui/lib/utils';

type TimelineProps = SliderPrimitive.Root.Props<number> & {
  getAriaValueText?: (
    formattedValue: string,
    value: number,
    index: number,
  ) => string;
};

function Timeline({
  className,
  min = 0,
  max = 100,
  getAriaValueText,
  'aria-label': ariaLabel = 'Playback position',
  ...props
}: TimelineProps) {
  return (
    <SliderPrimitive.Root
      data-slot="timeline"
      thumbAlignment="edge"
      min={min}
      max={max}
      className={cn(
        'relative flex w-full min-w-0 touch-none items-center select-none data-disabled:opacity-50',
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Control className="flex w-full items-center py-2">
        <SliderPrimitive.Track
          data-slot="timeline-track"
          className="bg-foreground/30 relative h-1 w-full rounded-full"
        >
          <SliderPrimitive.Indicator
            data-slot="timeline-range"
            className="bg-foreground absolute top-1/2 h-2 -translate-y-1/2 rounded-s-full"
            style={{
              // Base UI sets height: inherit and position: relative inline.
              position: 'absolute',
              top: '50%',
              height: '0.5rem',
              translate: '0 -50%',
            }}
          />
          <SliderPrimitive.Thumb
            index={0}
            data-slot="timeline-thumb"
            aria-label={ariaLabel}
            getAriaValueText={getAriaValueText}
            className="bg-foreground relative block size-2 shrink-0 rounded-full outline-hidden select-none after:absolute after:-inset-2 has-[:focus-visible]:ring-3"
          />
        </SliderPrimitive.Track>
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  );
}

export { Timeline };
export type { TimelineProps };
