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
import { Canvas } from '@gush/candybar';
import { Button } from '@workspace/ui/components/button';
import { useHasMounted } from '@workspace/ui/hooks/use-has-mounted';
import { cn } from '@workspace/ui/lib/utils';
import { useIntersectionObserver } from 'usehooks-ts';
import { mergeRef } from 'helpers/merge-ref';
import { loadSketch } from '../sketch';

const surfaceClass = 'overflow-hidden rounded-lg bg-[#F4F3EE]';

const inlineClass = 'relative aspect-square w-full md:aspect-[16/10]';

const fullscreenClass = 'fixed inset-0 z-[60] h-dvh w-auto rounded-none';

// Candybar's handleResize rebuilds the pointer from the previous container
// rect, then refreshes the canvas rect. Fullscreen moves the frame, so the
// pointer would keep subtracting the inline offset from window coordinates.
function syncCandybarPointerRect(instance: Canvas) {
  const { container, pointer } = instance;
  if (!container || !pointer) return;

  const rect = container.getBoundingClientRect();
  instance.containerRect = rect;
  pointer.containerRect = rect;
}

function resizeCandybarCanvas(instance: Canvas) {
  instance.handleResize();
  syncCandybarPointerRect(instance);
}

function SketchBlock({ children }: { children: ReactNode }) {
  return (
    <div data-content-block="sketch" className="my-8 xl:my-12">
      {children}
    </div>
  );
}

export function CandybarCanvas({
  uid,
  background,
  hideCursor = true,
}: {
  uid: string;
  background?: string;
  hideCursor?: boolean;
}) {
  if (!background) {
    return (
      <SketchBlock>
        <div data-state="missing" className={cn(surfaceClass, inlineClass)} />
      </SketchBlock>
    );
  }

  return (
    <CandybarStage uid={uid} background={background} hideCursor={hideCursor} />
  );
}

function CandybarStage({
  uid,
  background,
  hideCursor,
}: {
  uid: string;
  background: string;
  hideCursor: boolean;
}) {
  const slotRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const canvas = useRef<Canvas | null>(null);
  const holderRef = useRef<HTMLDivElement | null>(null);
  const fullscreenRef = useRef(false);
  const isIntersectingRef = useRef(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const hasMounted = useHasMounted();
  const { ref, isIntersecting } = useIntersectionObserver();
  isIntersectingRef.current = isIntersecting;

  if (hasMounted && holderRef.current === null) {
    holderRef.current = document.createElement('div');
  }

  useEffect(() => {
    return () => holderRef.current?.remove();
  }, []);

  useEffect(() => {
    if (!hasMounted) return;

    const canvasEl = canvasRef.current;
    const containerEl = containerRef.current;
    if (!canvasEl || !containerEl) return;

    let cancelled = false;
    let instance: Canvas | null = null;
    let syncPointerRect: (() => void) | null = null;

    void loadSketch(uid)
      .then((sketch) => {
        if (cancelled) return;

        instance = new Canvas({
          dpr: Math.min(window.devicePixelRatio || 1, 2),
          canvas: canvasEl,
          container: containerEl,
          hasPointer: true,
          pauseInBackground: true,
          entities: sketch.createSketch(),
        });
        canvas.current = instance;

        // Candybar listens for resize first, then rebuilds the pointer from
        // the previous container rect. Sync after that handler runs.
        syncPointerRect = () => {
          if (instance) syncCandybarPointerRect(instance);
        };
        window.addEventListener('resize', syncPointerRect);

        // The visibility effect can run before this chunk arrives.
        if (!isIntersectingRef.current) instance.stop();
      })
      .catch(() => {
        // A failed sketch chunk leaves the stage background in place.
      });

    return () => {
      cancelled = true;
      if (syncPointerRect) {
        window.removeEventListener('resize', syncPointerRect);
      }
      instance?.destroy();
      canvas.current = null;
    };
  }, [uid, hasMounted]);

  useEffect(() => {
    const instance = canvas.current;
    if (!instance) return;

    if (isIntersecting && instance.paused) instance.start();
    if (!isIntersecting && !instance.paused) instance.stop();
  }, [isIntersecting]);

  useLayoutEffect(() => {
    if (!hasMounted) return;

    const holder = holderRef.current;
    const slot = slotRef.current;
    if (!holder || !slot) return;

    // The article clips overflow, so a fixed frame inside it cannot cover the
    // window. Keep one holder for the life of the canvas and park it on the
    // body only while fullscreen. Reattach after every commit because the slot
    // React renders does not own this node.
    holder.className = isFullscreen ? 'contents' : 'w-full';
    const parent = isFullscreen ? document.body : slot;
    if (holder.parentElement !== parent) parent.appendChild(holder);

    if (fullscreenRef.current === isFullscreen) return;
    fullscreenRef.current = isFullscreen;
    if (canvas.current) resizeCandybarCanvas(canvas.current);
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
      ref={frameRef}
      data-fullscreen={isFullscreen ? true : undefined}
      className={cn(surfaceClass, isFullscreen ? fullscreenClass : inlineClass)}
      style={frameStyle}
    >
      <div
        ref={containerRef}
        className={
          hideCursor ? 'absolute inset-0 cursor-none' : 'absolute inset-0'
        }
      >
        <canvas ref={mergeRef(canvasRef, ref)} />
      </div>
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
            className={isFullscreen ? cn(surfaceClass, inlineClass) : 'w-full'}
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
