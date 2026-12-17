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
import { createSketch as createAsteroids } from '../../../content/posts/asteroids/sketch';
import { createSketch as createBitfire } from '../../../content/posts/bitfire/sketch';
import { createSketch as createConfetti } from '../../../content/posts/confetti-cannon/sketch';
import { createSketch as createCreep } from '../../../content/posts/creep/sketch';
import { createSketch as createGoodBurger } from '../../../content/posts/good-burger/sketch';
import { createSketch as createHands } from '../../../content/posts/catch-these-hands/sketch';
import { createSketch as createNeonOrbs } from '../../../content/posts/neon-orbs/sketch';
import { createSketch as createTubeDudes } from '../../../content/posts/tube-dudes/sketch';
import { createSketch as createWaves } from '../../../content/posts/waves/sketch';

type CreateSketch = () => object[];

const sketches: Record<string, CreateSketch> = {
  asteroids: createAsteroids,
  bitfire: createBitfire,
  'catch-these-hands': createHands,
  'confetti-cannon': createConfetti,
  creep: createCreep,
  'good-burger': createGoodBurger,
  'neon-orbs': createNeonOrbs,
  'tube-dudes': createTubeDudes,
  waves: createWaves,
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

const frameClass =
  'relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-[#F4F3EE] data-[fullscreen=true]:aspect-auto data-[fullscreen=true]:h-dvh data-[fullscreen=true]:rounded-none';

function SketchBlock({ children }: { children: ReactNode }) {
  return (
    <div data-content-block="sketch" className="my-8 xl:my-12">
      {children}
    </div>
  );
}

export function CandybarCanvas({ uid }: { uid: string }) {
  const createSketch = sketches[uid];

  if (!createSketch) {
    return (
      <SketchBlock>
        <div data-state="missing" className={frameClass} />
      </SketchBlock>
    );
  }

  return (
    <CandybarStage
      createSketch={createSketch}
      background={stageBackground[uid] ?? '#F4F3EE'}
      hideCursor={uid !== 'asteroids'}
    />
  );
}

function CandybarStage({
  createSketch,
  background,
  hideCursor,
}: {
  createSketch: CreateSketch;
  background: string;
  hideCursor: boolean;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const canvas = useRef<Canvas | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const { ref, isIntersecting } = useIntersectionObserver();

  useEffect(() => {
    const canvasEl = canvasRef.current;
    const containerEl = containerRef.current;
    if (!canvasEl || !containerEl) return;

    const instance = new Canvas({
      dpr: Math.min(window.devicePixelRatio || 1, 2),
      canvas: canvasEl,
      container: containerEl,
      hasPointer: true,
      pauseInBackground: true,
      entities: createSketch(),
    });
    canvas.current = instance;

    return () => {
      instance.destroy();
      canvas.current = null;
    };
  }, [createSketch]);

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
