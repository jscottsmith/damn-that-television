import { useEffect, useRef } from 'react';
import { Canvas } from '@gush/candybar';
import { useIntersectionObserver } from 'usehooks-ts';
import { mergeRef } from 'helpers/merge-ref';

export const CanvasHero = (props: { entities: any[] }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const canvas = useRef<Canvas | null>(null);
  const entitiesRef = useRef(props.entities);

  const { ref, isIntersecting } = useIntersectionObserver();

  // Pause the canvas while it is offscreen. On mount this runs before the
  // canvas exists, so a missing instance is a no-op.
  useEffect(() => {
    const instance = canvas.current;
    if (!instance) return;

    if (isIntersecting && instance.paused) instance.start();
    if (!isIntersecting && !instance.paused) instance.stop();
  }, [isIntersecting]);

  // Strict Mode runs this effect, cleans it up, then runs it again. Drop the
  // instance on cleanup so the second run still listens for resize.
  useEffect(() => {
    const canvasEl = canvasRef.current;
    const containerEl = containerRef.current;
    if (!canvasEl || !containerEl) return;

    const instance = new Canvas({
      dpr: Math.min(window.devicePixelRatio, 2),
      canvas: canvasEl,
      container: containerEl,
      hasPointer: true,
      pauseInBackground: true,
      entities: [...entitiesRef.current],
    });
    canvas.current = instance;

    return () => {
      instance.destroy();
      if (canvas.current === instance) {
        canvas.current = null;
      }
    };
  }, []);

  return (
    <div className="relative h-svh w-screen" ref={containerRef}>
      <canvas ref={mergeRef(canvasRef, ref)} />
    </div>
  );
};
