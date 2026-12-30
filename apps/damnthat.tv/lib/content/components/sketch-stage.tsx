'use client';

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowsPointingInIcon,
  ArrowsPointingOutIcon,
} from '@heroicons/react/20/solid';
import { Button } from '@workspace/ui/components/button';
import { useHasMounted } from '@workspace/ui/hooks/use-has-mounted';
import { cn } from '@workspace/ui/lib/utils';

const sketchSurfaceClass = 'overflow-hidden rounded-lg bg-[#F4F3EE]';

const sketchInlineClass = 'relative aspect-square w-full md:aspect-[16/10]';

export const sketchFillClass = 'absolute inset-0';

const fullscreenClass = 'fixed inset-0 z-[60] h-dvh w-auto rounded-none';

function SketchBlock({ children }: { children: ReactNode }) {
  return (
    <div data-content-block="sketch" className="my-8 xl:my-12">
      {children}
    </div>
  );
}

export function SketchMissing({ background }: { background?: string }) {
  return (
    <SketchBlock>
      <div
        data-state="missing"
        className={cn(sketchSurfaceClass, sketchInlineClass)}
        style={background ? { background } : undefined}
      />
    </SketchBlock>
  );
}

export function SketchStage({
  background,
  children,
  onFullscreenChange,
}: {
  background: string;
  children: ReactNode;
  onFullscreenChange?: (isFullscreen: boolean) => void;
}) {
  const slotRef = useRef<HTMLDivElement>(null);
  const holderRef = useRef<HTMLDivElement | null>(null);
  const fullscreenRef = useRef(false);
  const onFullscreenChangeRef = useRef(onFullscreenChange);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const hasMounted = useHasMounted();
  onFullscreenChangeRef.current = onFullscreenChange;

  if (hasMounted && holderRef.current === null) {
    holderRef.current = document.createElement('div');
  }

  useEffect(() => {
    return () => holderRef.current?.remove();
  }, []);

  useLayoutEffect(() => {
    if (!hasMounted) return;

    const holder = holderRef.current;
    const slot = slotRef.current;
    if (!holder || !slot) return;

    // The article clips overflow, so a fixed frame inside it cannot cover the
    // window. Keep one holder for the life of the stage and park it on the
    // body only while fullscreen. Reattach after every commit because the slot
    // React renders does not own this node.
    holder.className = isFullscreen ? 'contents' : 'w-full';
    const parent = isFullscreen ? document.body : slot;
    if (holder.parentElement !== parent) parent.appendChild(holder);

    if (fullscreenRef.current === isFullscreen) return;
    fullscreenRef.current = isFullscreen;
    onFullscreenChangeRef.current?.(isFullscreen);
  });

  useEffect(() => {
    if (!isFullscreen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsFullscreen(false);
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isFullscreen]);

  const frameStyle: CSSProperties = { background };
  const holder = holderRef.current;

  const frame = (
    <div
      data-fullscreen={isFullscreen ? true : undefined}
      className={cn(
        sketchSurfaceClass,
        isFullscreen ? fullscreenClass : sketchInlineClass,
      )}
      style={frameStyle}
    >
      {children}
      <Button
        type="button"
        variant="floating"
        presentation="icon"
        size="sm"
        className="absolute top-3 right-3 z-10"
        aria-pressed={isFullscreen}
        aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
        onClick={() => setIsFullscreen((current) => !current)}
      >
        {isFullscreen ? <ArrowsPointingInIcon /> : <ArrowsPointingOutIcon />}
      </Button>
    </div>
  );

  return (
    <SketchBlock>
      {hasMounted && holder ? (
        <>
          <div
            ref={slotRef}
            className={
              isFullscreen
                ? cn(sketchSurfaceClass, sketchInlineClass)
                : 'w-full'
            }
            style={isFullscreen ? frameStyle : undefined}
          />
          {createPortal(frame, holder)}
        </>
      ) : (
        frame
      )}
    </SketchBlock>
  );
}
