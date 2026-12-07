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

import { Dot, DotNav } from '@workspace/ui/components/dot-nav';
import { cn } from '@workspace/ui/lib/utils';

type CarouselProps = {
  children?: ReactNode;
  className?: string;
  showArrows?: boolean;
  showDots?: boolean;
  loop?: boolean;
};

const glassControlClass =
  'pointer-events-auto rounded-full p-2 backdrop-blur-lg bg-card/20 text-card-foreground transition-all duration-200 hover:bg-card/60';

// overflow and border-radius do not clip these slides. clip-path matches
// rounded-lg / md:rounded-xl from the app media frame.
const frameClass =
  'overflow-hidden rounded-lg [clip-path:inset(0_round_var(--radius))] md:rounded-xl md:[clip-path:inset(0_round_calc(var(--radius)*1.4))]';

function Carousel({
  children,
  className,
  showArrows = true,
  showDots = true,
  loop = true,
}: CarouselProps) {
  const slides = Children.toArray(children);
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);

  const scrollPrev = useCallback(() => {
    emblaApi?.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    emblaApi?.scrollNext();
  }, [emblaApi]);

  const scrollTo = useCallback(
    (index: number) => {
      emblaApi?.scrollTo(index);
    },
    [emblaApi],
  );

  const onInit = useCallback((api: EmblaCarouselType) => {
    setScrollSnaps(api.scrollSnapList());
  }, []);

  const onSelect = useCallback((api: EmblaCarouselType) => {
    setSelectedIndex(api.selectedScrollSnap());
  }, []);

  useEffect(() => {
    if (!emblaApi) return;

    onInit(emblaApi);
    onSelect(emblaApi);
    emblaApi.on('reInit', onInit);
    emblaApi.on('select', onSelect);

    return () => {
      emblaApi.off('reInit', onInit);
      emblaApi.off('select', onSelect);
    };
  }, [emblaApi, onInit, onSelect]);

  if (slides.length === 0) {
    return null;
  }

  return (
    <div
      className={cn('relative w-full', className)}
      role="region"
      aria-roledescription="carousel"
    >
      <div className={frameClass} ref={emblaRef}>
        <div className="-ml-3 flex">
          {slides.map((slide, index) => (
            <div
              key={index}
              className="min-w-0 flex-[0_0_100%] pl-3"
              role="group"
              aria-roledescription="slide"
            >
              <div className={frameClass}>{slide}</div>
            </div>
          ))}
        </div>
      </div>

      {showArrows ? (
        <nav className="pointer-events-none absolute inset-2 flex items-end justify-end gap-2">
          <button
            type="button"
            onClick={scrollPrev}
            className={glassControlClass}
            aria-label="Previous slide"
          >
            <ArrowLeftIcon className="size-5" />
          </button>
          <button
            type="button"
            onClick={scrollNext}
            className={glassControlClass}
            aria-label="Next slide"
          >
            <ArrowRightIcon className="size-5" />
          </button>
        </nav>
      ) : null}

      {showDots && scrollSnaps.length > 0 ? (
        <div className="absolute right-0 -bottom-4 left-0 mt-4">
          <DotNav>
            {scrollSnaps.map((_, index) => (
              <Dot
                key={index}
                selected={index === selectedIndex}
                aria-label={`Go to slide ${index + 1}`}
                onClick={() => scrollTo(index)}
              />
            ))}
          </DotNav>
        </div>
      ) : null}
    </div>
  );
}

export { Carousel };
export type { CarouselProps };
