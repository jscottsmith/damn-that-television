import type { ComponentProps } from 'react';
import { SectionSpacing } from '@/components/section-spacing';
import { Carousel as CarouselView } from '@workspace/ui/components/carousel';

export function Carousel(props: ComponentProps<typeof CarouselView>) {
  return (
    <SectionSpacing asChild marginY={false} marginT>
      <section data-content-block="carousel" className="mb-4">
        <CarouselView {...props} />
      </section>
    </SectionSpacing>
  );
}
