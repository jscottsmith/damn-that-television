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

import { cn } from '@workspace/ui/lib/utils';

type SwimlaneProps = {
  children?: ReactNode;
  className?: string;
};

const glassControlClass =
  'pointer-events-auto rounded-full p-2 backdrop-blur-lg bg-card/20 text-card-foreground transition-all duration-200 hover:bg-card/60 data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-40';

// overflow and border-radius do not clip these slides. clip-path matches
// rounded-lg / md:rounded-xl from the app media frame.
const frameClass =
  'overflow-hidden rounded-lg [clip-path:inset(0_round_var(--radius))] md:rounded-xl md:[clip-path:inset(0_round_calc(var(--radius)*1.4))]';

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
      className={cn('relative w-full', className)}
      role="region"
      aria-roledescription="carousel"
      aria-label="Swimlane"
    >
      <div className={frameClass} ref={emblaRef}>
        <div className="-ml-3 flex">
          {slides.map((slide, index) => (
            <div
              key={index}
              className="min-w-0 flex-[0_0_80%] pl-3 md:flex-[0_0_45%] lg:flex-[0_0_32%]"
              role="group"
              aria-roledescription="slide"
            >
              <div className={frameClass}>{slide}</div>
            </div>
          ))}
        </div>
      </div>

      <nav className="pointer-events-none absolute inset-2 flex items-end justify-end gap-2">
        <button
          type="button"
          onClick={scrollPrev}
          disabled={!canScrollPrev}
          data-disabled={!canScrollPrev || undefined}
          className={glassControlClass}
          aria-label="Previous slide"
        >
          <ArrowLeftIcon className="size-5" />
        </button>
        <button
          type="button"
          onClick={scrollNext}
          disabled={!canScrollNext}
          data-disabled={!canScrollNext || undefined}
          className={glassControlClass}
          aria-label="Next slide"
        >
          <ArrowRightIcon className="size-5" />
        </button>
      </nav>
    </div>
  );
}

export { Swimlane };
export type { SwimlaneProps };
