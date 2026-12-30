'use client';

import { useEffect, useRef } from 'react';
import { Canvas } from '@gush/candybar';
import { useHasMounted } from '@workspace/ui/hooks/use-has-mounted';
import { cn } from '@workspace/ui/lib/utils';
import { useIntersectionObserver } from 'usehooks-ts';
import { mergeRef } from 'helpers/merge-ref';
import { loadSketch } from '../sketch';
import { SketchMissing, SketchStage, sketchFillClass } from './sketch-stage';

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
    return <SketchMissing />;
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
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const canvas = useRef<Canvas | null>(null);
  const isIntersectingRef = useRef(false);
  const hasMounted = useHasMounted();
  const { ref, isIntersecting } = useIntersectionObserver();
  isIntersectingRef.current = isIntersecting;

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

  return (
    <SketchStage
      background={background}
      onFullscreenChange={() => {
        if (canvas.current) resizeCandybarCanvas(canvas.current);
      }}
    >
      <div
        ref={containerRef}
        className={cn(sketchFillClass, hideCursor && 'cursor-none')}
      >
        <canvas ref={mergeRef(canvasRef, ref)} />
      </div>
    </SketchStage>
  );
}
