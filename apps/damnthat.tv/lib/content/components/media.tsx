import { ContentImage } from '@/components/content-image';
import {
  Figure,
  FigureCaption,
  FigureMedia,
} from '@workspace/ui/components/figure';

export async function Media({
  src,
  alt,
  title,
  description,
  width,
  height,
  contentRoot,
}: {
  src: string;
  alt?: string;
  title?: string;
  description?: string;
  width?: number;
  height?: number;
  contentRoot?: string;
}) {
  const hasTitle = Boolean(title);
  const hasDescription = Boolean(description);

  return (
    <Figure>
      <FigureMedia>
        {width && height ? (
          <ContentImage
            src={src}
            alt={alt ?? ''}
            width={width}
            height={height}
            contentRoot={contentRoot}
            className="h-auto w-full object-cover"
          />
        ) : null}
      </FigureMedia>
      {hasTitle || hasDescription ? (
        <FigureCaption className="[&_a]:underline">
          {hasTitle ? (
            <span className="text-foreground block">{title}</span>
          ) : null}
          {hasDescription ? (
            <span dangerouslySetInnerHTML={{ __html: description ?? '' }} />
          ) : null}
        </FigureCaption>
      ) : null}
    </Figure>
  );
}
