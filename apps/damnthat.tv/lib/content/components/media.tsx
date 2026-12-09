import MediaAsset from '@/components/media-asset';
import { contentImageBlurDataURL } from '../image-blur';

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
  const blurDataURL = await contentImageBlurDataURL(src, contentRoot);

  return (
    <MediaAsset
      image={{ src, alt, width, height, blurDataURL }}
      title={title}
      description={
        description ? (
          <span dangerouslySetInnerHTML={{ __html: description }} />
        ) : null
      }
      showOverlay={false}
    />
  );
}
