import path from 'node:path';
import dynamic from 'next/dynamic';
import { ContentImage } from '@/components/content-image';
import { SectionSpacing } from '@/components/section-spacing';
import {
  Figure,
  FigureCaption,
  type FigureCaptionProps,
  FigureMedia,
} from '@workspace/ui/components/figure';
import {
  InlinePlayer,
  type InlinePlayerProps,
} from '@workspace/ui/components/inline-player';
import { cn } from '@workspace/ui/lib/utils';
import { resolveContentFileSrc } from '../files';
import { readImageSize, resolveContentImageSrc } from '../images';
import { loadSketch } from '../sketch';
import { CodeBlock } from './code-block';
import { Embed } from './embed';
import { Carousel } from './carousel';
import { FileDownload } from './file-download';
import { Grid } from './grid';
import { MarkdownPre } from './markdown-code';
import { Media } from './media';
import { ContentBody, plainCaptionChildren } from './prose-blocks';
import { Swimlane } from './swimlane';
import { Feature, FeatureDescription } from './feature';

const CandybarCanvas = dynamic(() =>
  import('./candybar-canvas').then((mod) => mod.CandybarCanvas),
);

const SketchIframe = dynamic(() =>
  import('./sketch-iframe').then((mod) => mod.SketchIframe),
);

type ImageProps = {
  src?: string;
  alt?: string;
  width?: number | string;
  height?: number | string;
};

function ContentFigureCaption({ children, ...props }: FigureCaptionProps) {
  return (
    <FigureCaption {...props}>{plainCaptionChildren(children)}</FigureCaption>
  );
}

function publicOrRemoteSrc(src: string): string {
  if (
    src.startsWith('/') ||
    /^(https?:)?\/\//.test(src) ||
    src.startsWith('data:')
  ) {
    return src;
  }

  throw new Error(`InlinePlayer src must be a public or remote URL: ${src}`);
}

export function createContentMdxComponents(input: {
  contentRoot: string;
  directory: string;
}) {
  function resolve(src: string) {
    return resolveContentImageSrc(input.contentRoot, input.directory, src);
  }

  return {
    ContentBody,
    Grid,
    Carousel,
    Swimlane,
    CandybarCanvas: async function ContentSketch() {
      const uid = path.basename(input.directory);

      try {
        const sketch = await loadSketch(uid);
        return (
          <CandybarCanvas
            uid={uid}
            background={sketch.stage.background}
            hideCursor={sketch.stage.hideCursor ?? true}
          />
        );
      } catch {
        return <CandybarCanvas uid={uid} />;
      }
    },
    SketchIframe,
    FileDownload: (props: {
      src: string;
      title?: string;
      description?: string;
    }) => (
      <FileDownload
        {...props}
        src={resolveContentFileSrc(
          input.contentRoot,
          input.directory,
          props.src,
        )}
        contentRoot={input.contentRoot}
      />
    ),
    Media: (props: Parameters<typeof Media>[0]) => (
      <Media
        {...props}
        src={resolve(props.src)}
        contentRoot={input.contentRoot}
      />
    ),
    // Clips are static files. React's experimental media `src` also allows
    // Blob, MediaSource, and MediaStream, which a public URL cannot take.
    InlinePlayer: ({
      src,
      poster,
      spacing = true,
      ...props
    }: Omit<InlinePlayerProps, 'src'> & {
      src?: string;
      spacing?: boolean;
    }) => {
      if (!src) {
        return null;
      }

      const player = (
        <InlinePlayer
          {...props}
          src={publicOrRemoteSrc(src)}
          poster={poster ? resolve(poster) : undefined}
        />
      );

      if (!spacing) {
        return player;
      }

      return (
        <SectionSpacing asChild marginY>
          {player}
        </SectionSpacing>
      );
    },
    Feature,
    FeatureDescription,
    Figure,
    figure: Figure,
    FigureMedia,
    FigureCaption: ContentFigureCaption,
    figcaption: ContentFigureCaption,
    CodeBlock,
    Embed,
    pre: MarkdownPre,
    img: ContentImageElement,
    Image: ContentImageElement,
  };

  function ContentImageElement({
    src,
    alt,
    width,
    height,
    className,
  }: ImageProps & { className?: string }) {
    if (!src) {
      return null;
    }

    const resolvedSrc = resolve(src);
    const size = resolvedSrc.startsWith('/content-images/')
      ? readImageSize(path.resolve(input.directory, src))
      : null;
    const resolvedWidth = Number(width) || size?.width;
    const resolvedHeight = Number(height) || size?.height;

    if (!resolvedWidth || !resolvedHeight) {
      return null;
    }

    return (
      <ContentImage
        src={resolvedSrc}
        alt={alt ?? ''}
        width={resolvedWidth}
        height={resolvedHeight}
        contentRoot={input.contentRoot}
        className={cn('h-auto w-full', className)}
      />
    );
  }
}
