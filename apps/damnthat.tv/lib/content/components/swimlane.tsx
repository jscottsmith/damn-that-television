import { Children, type ReactNode } from 'react';
import { SectionSpacing } from '@/components/section-spacing';
import { Swimlane as SwimlaneCarousel } from '@workspace/ui/components/swimlane';
import { Prose } from '@workspace/ui/components/typography/prose';

export function Swimlane({
  caption,
  children,
}: {
  caption?: string;
  children?: ReactNode;
}) {
  const items = Children.toArray(children);

  if (items.length === 0) {
    return null;
  }

  return (
    <SectionSpacing asChild>
      <section data-content-block="swimlane">
        <SwimlaneCarousel>{items}</SwimlaneCarousel>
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
