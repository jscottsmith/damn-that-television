'use client';

import {
  Children,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import type { EmblaCarouselType } from 'embla-carousel';
import { ArrowLeftIcon, ArrowRightIcon } from '@heroicons/react/20/solid';

import { Button } from '@workspace/ui/components/button';
import { cn } from '@workspace/ui/lib/utils';

type SwimlaneAlign = 'start' | 'center';

type SwimlaneProps = {
  align?: SwimlaneAlign;
  children?: ReactNode;
  className?: string;
  slideClassName?: string;
};

function Swimlane({
  align = 'start',
  children,
  className,
  slideClassName,
}: SwimlaneProps) {
  const slides = Children.toArray(children);
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align,
    // trimSnaps pulls the first snap back to the start edge, which would
    // undo a centered first slide. Scroll one slide at a time so that
    // first slide, not a group, is what gets centered.
    containScroll: align === 'center' ? false : 'trimSnaps',
    slidesToScroll: align === 'center' ? 1 : 'auto',
    loop: false,
  });
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const scrollPrev = useCallback(() => {
    emblaApi?.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    emblaApi?.scrollNext();
  }, [emblaApi]);

  const onSelect = useCallback((api: EmblaCarouselType) => {
    setCanScrollPrev(api.canScrollPrev());
    setCanScrollNext(api.canScrollNext());
  }, []);

  useEffect(() => {
    if (!emblaApi) return;

    onSelect(emblaApi);
    emblaApi.on('reInit', onSelect);
    emblaApi.on('select', onSelect);

    return () => {
      emblaApi.off('reInit', onSelect);
      emblaApi.off('select', onSelect);
    };
  }, [emblaApi, onSelect]);

  if (slides.length === 0) {
    return null;
  }

  return (
    <div
      className={cn('relative w-full min-w-0', className)}
      role="region"
      aria-roledescription="carousel"
      aria-label="Swimlane"
      data-align={align}
    >
      {/* Slides paint past this box. An ancestor decides where to clip them. */}
      <div className="w-full min-w-0 overflow-x-visible" ref={emblaRef}>
        <div className="-ml-3 flex flex-nowrap">
          {slides.map((slide, index) => (
            // Percentage widths grow with the lane. Cap every slide so
            // square media stays card-sized.
            <div
              key={index}
              className={cn(
                'max-w-80 min-w-0 flex-[0_0_80%] pl-3 md:flex-[0_0_45%] lg:flex-[0_0_32%]',
                slideClassName,
              )}
              role="group"
              aria-roledescription="slide"
            >
              {slide}
            </div>
          ))}
        </div>
      </div>

      <nav className="mt-4 flex justify-end gap-2">
        <Button
          type="button"
          variant="secondary"
          presentation="icon"
          size="sm"
          onClick={scrollPrev}
          disabled={!canScrollPrev}
          aria-label="Previous slide"
        >
          <ArrowLeftIcon />
        </Button>
        <Button
          type="button"
          variant="secondary"
          presentation="icon"
          size="sm"
          onClick={scrollNext}
          disabled={!canScrollNext}
          aria-label="Next slide"
        >
          <ArrowRightIcon />
        </Button>
      </nav>
    </div>
  );
}

export { Swimlane };
export type { SwimlaneAlign, SwimlaneProps };
