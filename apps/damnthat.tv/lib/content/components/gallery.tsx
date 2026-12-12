import { Children, type ReactNode } from 'react';
import clsx from 'clsx';
import { twMerge } from '@/helpers/tailwind-merge';
import { Carousel } from '@workspace/ui/components/carousel';
import { SectionSpacing } from '@/components/section-spacing';
import { Prose } from '@workspace/ui/components/typography/prose';

type GalleryVariant = 'grid' | 'carousel';

export function Gallery({
  variant = 'carousel',
  caption,
  className,
  children,
}: {
  variant?: GalleryVariant;
  caption?: string;
  className?: string;
  children?: ReactNode;
}) {
  const items = Children.toArray(children);

  if (items.length === 0) {
    return null;
  }

  const isGrid = variant === 'grid';

  return (
    <SectionSpacing asChild>
      <section
        data-content-block="gallery"
        data-variant={variant}
        className={
          isGrid
            ? twMerge('grid grid-cols-1 gap-x-3 gap-y-4', className)
            : className
        }
      >
        {isGrid ? (
          items
        ) : (
          <Carousel showArrows={true} showDots={true} loop={true}>
            {items}
          </Carousel>
        )}
        {caption ? (
          <footer
            data-variant={variant}
            className={clsx(
              'flex justify-center',
              isGrid ? 'col-span-full' : 'py-6',
            )}
          >
            <Prose className="prose-sm text-muted-foreground mx-auto text-balance">
              <div dangerouslySetInnerHTML={{ __html: caption }} />
            </Prose>
          </footer>
        ) : null}
      </section>
    </SectionSpacing>
  );
}
