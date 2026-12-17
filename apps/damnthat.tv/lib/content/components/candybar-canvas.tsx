'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  ArrowsPointingInIcon,
  ArrowsPointingOutIcon,
} from '@heroicons/react/20/solid';
import { Canvas } from '@gush/candybar';
import { Button } from '@workspace/ui/components/button';
import { useIntersectionObserver } from 'usehooks-ts';
import { mergeRef } from 'helpers/merge-ref';

const frameClass =
  'relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-[#F4F3EE] data-[fullscreen=true]:aspect-auto data-[fullscreen=true]:h-dvh data-[fullscreen=true]:rounded-none';

function SketchBlock({ children }: { children: ReactNode }) {
  return (
    <div data-content-block="sketch" className="my-8 xl:my-12">
      {children}
    </div>
  );
}

type SketchModule = {
  createSketch: () => object[];
};

const sketchLoaders: Record<string, () => Promise<SketchModule>> = {
  asteroids: () => import('../../../content/posts/asteroids/sketch'),
  bitfire: () => import('../../../content/posts/bitfire/sketch'),
  'catch-these-hands': () =>
    import('../../../content/posts/catch-these-hands/sketch'),
  'confetti-cannon': () =>
    import('../../../content/posts/confetti-cannon/sketch'),
  creep: () => import('../../../content/posts/creep/sketch'),
  'good-burger': () => import('../../../content/posts/good-burger/sketch'),
  'neon-orbs': () => import('../../../content/posts/neon-orbs/sketch'),
  'tube-dudes': () => import('../../../content/posts/tube-dudes/sketch'),
  waves: () => import('../../../content/posts/waves/sketch'),
};

const stageBackground: Record<string, string> = {
  asteroids: '#183070',
  bitfire: '#222',
  'catch-these-hands': '#EDF8FF',
  'confetti-cannon': 'linear-gradient(#9FF781, #F3F781)',
  creep: '#f5b8b5',
  'good-burger': '#d4eef7',
  'neon-orbs': '#19141b',
  waves: '#252f3d',
};

export function CandybarCanvas({ uid }: { uid: string }) {
  const loadSketch = sketchLoaders[uid];

  if (!loadSketch) {
    return (
      <SketchBlock>
        <div data-state="missing" className={frameClass} />
      </SketchBlock>
    );
  }

  return (
    <CandybarStage
      loadSketch={loadSketch}
      background={stageBackground[uid] ?? '#F4F3EE'}
      hideCursor={uid !== 'asteroids'}
    />
  );
}

function CandybarStage({
  loadSketch,
  background,
  hideCursor,
}: {
  loadSketch: () => Promise<SketchModule>;
  background: string;
  hideCursor: boolean;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const canvas = useRef<Canvas | null>(null);
  const isIntersectingRef = useRef(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const { ref, isIntersecting } = useIntersectionObserver();
  isIntersectingRef.current = isIntersecting;

  useEffect(() => {
    const canvasEl = canvasRef.current;
    const containerEl = containerRef.current;
    if (!canvasEl || !containerEl) return;

    let cancelled = false;
    let instance: Canvas | null = null;

    void loadSketch()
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
  }, [loadSketch]);

  useEffect(() => {
    const instance = canvas.current;
    if (!instance) return;

    if (isIntersecting && instance.paused) instance.start();
    if (!isIntersecting && !instance.paused) instance.stop();
  }, [isIntersecting]);

  useEffect(() => {
    const onChange = () => {
      setIsFullscreen(document.fullscreenElement === frameRef.current);
      requestAnimationFrame(() => {
        canvas.current?.handleResize();
      });
    };

    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  function toggleFullscreen() {
    const frame = frameRef.current;
    if (!frame) return;

    if (document.fullscreenElement === frame) {
      void document.exitFullscreen();
      return;
    }

    void frame.requestFullscreen().catch(() => {
      // Fullscreen can be denied without a user gesture or in an embedded browser.
    });
  }

  return (
    <SketchBlock>
      <div
        ref={frameRef}
        data-fullscreen={isFullscreen ? true : undefined}
        className={frameClass}
        style={{ background }}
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
          onClick={toggleFullscreen}
        >
          {isFullscreen ? <ArrowsPointingInIcon /> : <ArrowsPointingOutIcon />}
        </Button>
      </div>
    </SketchBlock>
  );
}
