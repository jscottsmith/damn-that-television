'use client';

import { useHasMounted } from '@workspace/ui/hooks/use-has-mounted';
import { cn } from '@workspace/ui/lib/utils';
import { SketchMissing, SketchStage, sketchFillClass } from './sketch-stage';

function isEmbeddableSrc(src: string) {
  try {
    const url = new URL(src);
    return url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function SketchIframe({
  src,
  title,
  background = '#1f1f1f',
}: {
  src?: string;
  title: string;
  background?: string;
}) {
  if (!src || !isEmbeddableSrc(src)) {
    return <SketchMissing background={background} />;
  }

  return <SketchIframeStage src={src} title={title} background={background} />;
}

function SketchIframeStage({
  src,
  title,
  background,
}: {
  src: string;
  title: string;
  background: string;
}) {
  const hasMounted = useHasMounted();

  return (
    <SketchStage background={background}>
      {hasMounted ? (
        <iframe
          src={src}
          title={title}
          scrolling="no"
          className={cn(
            sketchFillClass,
            'h-full w-full overflow-hidden border-0',
          )}
        />
      ) : null}
    </SketchStage>
  );
}
