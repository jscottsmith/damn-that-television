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
import { Dot, DotNav } from '@workspace/ui/components/dot-nav';
import { cn } from '@workspace/ui/lib/utils';

type CarouselProps = {
  children?: ReactNode;
  className?: string;
  showArrows?: boolean;
  showDots?: boolean;
  loop?: boolean;
};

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
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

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
    setCanScrollPrev(api.canScrollPrev());
    setCanScrollNext(api.canScrollNext());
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
      className={cn('w-full', className)}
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
              {slide}
            </div>
          ))}
        </div>
      </div>

      {showArrows || (showDots && scrollSnaps.length > 0) ? (
        <div className="mt-4 flex items-center">
          {showDots && scrollSnaps.length > 0 ? (
            <DotNav className="flex-1">
              {scrollSnaps.map((_, index) => (
                <Dot
                  key={index}
                  selected={index === selectedIndex}
                  aria-label={`Go to slide ${index + 1}`}
                  onClick={() => scrollTo(index)}
                />
              ))}
            </DotNav>
          ) : null}
          {showArrows ? (
            <nav className="ml-auto flex gap-2">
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
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export { Carousel };
export type { CarouselProps };
