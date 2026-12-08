import type { ReactNode } from 'react';
import { AppContent, AppHeader, AppPage } from '@/components/app-chrome';
import { CardPadding } from '@/components/card';
import { Surface } from '@workspace/ui/components/surface';
import { cn } from '@workspace/ui/lib/utils';
import { Carousel } from '@workspace/ui/components/carousel';
import { Swimlane } from '@workspace/ui/components/swimlane';
import { Title } from '@workspace/ui/components/typography/title';
import { Gradient } from '@/components/gradient';

const slides = [
  {
    id: 'pepto',
    label: 'Pepto',
    from: 'var(--color-pepto)',
    to: 'var(--color-lit)',
  },
  {
    id: 'miami',
    label: 'Miami',
    from: 'var(--color-miami)',
    to: 'var(--color-club)',
  },
  {
    id: 'cream',
    label: 'Cream',
    from: 'var(--color-cream)',
    to: 'var(--color-soft-pink)',
  },
  {
    id: 'lunar',
    label: 'Lunar',
    from: 'var(--color-lunar)',
    to: 'var(--color-plum)',
  },
  {
    id: 'fab',
    label: 'Fab',
    from: 'var(--color-fab)',
    to: 'var(--color-peach)',
  },
];

function DemoSection({
  title,
  children,
  className,
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className="py-8">
      <Title as="h2" className="mb-8">
        {title}
      </Title>
      <Surface variant="card" className={cn('max-w-5xl', className)}>
        <CardPadding>{children}</CardPadding>
      </Surface>
    </section>
  );
}

export default function CarouselPage() {
  return (
    <AppPage>
      <AppHeader>
        <h1>Carousel</h1>
      </AppHeader>
      <AppContent>
        <DemoSection title="Carousel">
          <div className="pb-6">
            <Carousel>
              {slides.slice(0, 4).map((slide) => (
                <Gradient key={slide.id} {...slide} />
              ))}
            </Carousel>
          </div>
        </DemoSection>
        <DemoSection title="Swimlane" className="overflow-x-clip">
          <Swimlane>
            {slides.map((slide) => (
              <Gradient key={slide.id} {...slide} id={`${slide.id}-lane`} />
            ))}
          </Swimlane>
        </DemoSection>
      </AppContent>
    </AppPage>
  );
}
