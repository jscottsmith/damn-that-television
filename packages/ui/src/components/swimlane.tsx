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

type SwimlaneProps = {
  children?: ReactNode;
  className?: string;
};

function Swimlane({ children, className }: SwimlaneProps) {
  const slides = Children.toArray(children);
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    containScroll: 'trimSnaps',
    slidesToScroll: 'auto',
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
    >
      {/* Slides paint past this box. An ancestor decides where to clip them. */}
      <div className="w-full min-w-0 overflow-x-visible" ref={emblaRef}>
        <div className="-ml-3 flex flex-nowrap">
          {slides.map((slide, index) => (
            // Percentage widths grow with the lane. Cap every slide so
            // square media stays card-sized.
            <div
              key={index}
              className="max-w-80 min-w-0 flex-[0_0_80%] pl-3 md:flex-[0_0_45%] lg:flex-[0_0_32%]"
              role="group"
              aria-roledescription="slide"
            >
              {slide}
            </div>
          ))}
        </div>
      </div>

      <nav className="pointer-events-none absolute inset-2 flex items-end justify-end gap-2">
        <Button
          type="button"
          variant="floating"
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
          variant="floating"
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
export type { SwimlaneProps };
