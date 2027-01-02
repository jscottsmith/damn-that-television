import { Children, type ReactNode } from 'react';
import { SectionSpacing } from '@/components/section-spacing';
import {
  Swimlane as SwimlaneCarousel,
  type SwimlaneAlign,
} from '@workspace/ui/components/swimlane';
import { Prose } from '@workspace/ui/components/typography/prose';

const slideClassNameBySize = {
  sm: 'max-w-56 flex-[0_0_56%] md:flex-[0_0_32%] lg:flex-[0_0_22%]',
  wide: 'max-w-none flex-[0_0_75%] md:flex-[0_0_75%] lg:flex-[0_0_75%]',
} as const;

export function Swimlane({
  align = 'start',
  caption,
  children,
  size = 'default',
}: {
  align?: SwimlaneAlign;
  caption?: string;
  children?: ReactNode;
  size?: 'sm' | 'default' | 'wide';
}) {
  const items = Children.toArray(children);

  if (items.length === 0) {
    return null;
  }

  return (
    <SectionSpacing asChild>
      <section data-content-block="swimlane">
        <SwimlaneCarousel
          align={align}
          slideClassName={
            size === 'default' ? undefined : slideClassNameBySize[size]
          }
        >
          {items}
        </SwimlaneCarousel>
        {caption ? (
          <footer className="flex justify-center py-6">
            <Prose className="prose-sm text-muted-foreground mx-auto text-balance">
              <div dangerouslySetInnerHTML={{ __html: caption }} />
            </Prose>
          </footer>
        ) : null}
      </section>
    </SectionSpacing>
  );
}
