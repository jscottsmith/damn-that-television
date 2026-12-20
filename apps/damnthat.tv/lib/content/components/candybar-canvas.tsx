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
import { useIntersectionObserver } from 'usehooks-ts';
import { mergeRef } from 'helpers/merge-ref';
import { loadSketch } from '../sketch';

const slotClass = 'aspect-[10/16] w-full md:aspect-[16/10]';

const frameClass =
  'relative aspect-[10/16] w-full overflow-hidden rounded-lg bg-[#F4F3EE] md:aspect-[16/10]';

const portaledFrameClass =
  'fixed z-10 overflow-hidden rounded-lg bg-[#F4F3EE] data-[fullscreen=true]:inset-0 data-[fullscreen=true]:z-[60] data-[fullscreen=true]:h-dvh data-[fullscreen=true]:w-auto data-[fullscreen=true]:rounded-none';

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
        <div data-state="missing" className={frameClass} />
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
  const isIntersectingRef = useRef(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const hasMounted = useHasMounted();
  const { ref, isIntersecting } = useIntersectionObserver();
  isIntersectingRef.current = isIntersecting;

  useEffect(() => {
    const canvasEl = canvasRef.current;
    const containerEl = containerRef.current;
    if (!canvasEl || !containerEl) return;

    let cancelled = false;
    let instance: Canvas | null = null;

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

        // The visibility effect can run before this chunk arrives.
        if (!isIntersectingRef.current) instance.stop();
      })
      .catch(() => {
        // A failed sketch chunk leaves the stage background in place.
      });

    return () => {
      cancelled = true;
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

    const frame = frameRef.current;
    if (!frame) return;

    if (isFullscreen) {
      frame.style.top = '';
      frame.style.left = '';
      frame.style.width = '';
      frame.style.height = '';
      canvas.current?.handleResize();
      return;
    }

    const slot = slotRef.current;
    if (!slot) return;

    const syncSlot = () => {
      const rect = slot.getBoundingClientRect();
      const sizeChanged =
        frame.style.width !== `${rect.width}px` ||
        frame.style.height !== `${rect.height}px`;
      frame.style.top = `${rect.top}px`;
      frame.style.left = `${rect.left}px`;
      frame.style.width = `${rect.width}px`;
      frame.style.height = `${rect.height}px`;
      if (sizeChanged) canvas.current?.handleResize();
    };

    syncSlot();
    window.addEventListener('resize', syncSlot);
    window.addEventListener('scroll', syncSlot, true);
    const observer = new ResizeObserver(syncSlot);
    observer.observe(slot);

    return () => {
      window.removeEventListener('resize', syncSlot);
      window.removeEventListener('scroll', syncSlot, true);
      observer.disconnect();
    };
  }, [hasMounted, isFullscreen]);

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

  const frame = (
    <div
      ref={frameRef}
      data-fullscreen={isFullscreen ? true : undefined}
      className={hasMounted ? portaledFrameClass : frameClass}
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
      <div
        ref={slotRef}
        className={hasMounted ? slotClass : undefined}
        data-state={hasMounted ? undefined : 'inline'}
      >
        {hasMounted ? null : frame}
      </div>
      {hasMounted ? createPortal(frame, document.body) : null}
    </SketchBlock>
  );
}
