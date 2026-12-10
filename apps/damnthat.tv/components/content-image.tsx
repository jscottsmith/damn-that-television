import Image, { type ImageProps } from 'next/image';
import { contentImageBlurDataURL } from '../lib/content/image-blur';

type ContentImageProps = Omit<
  ImageProps,
  'src' | 'placeholder' | 'blurDataURL'
> & {
  src: string;
  contentRoot?: string;
};

export async function ContentImage({
  src,
  contentRoot,
  alt = '',
  ...props
}: ContentImageProps) {
  const blurDataURL = await contentImageBlurDataURL(src, contentRoot);

  return (
    <Image
      src={src}
      alt={alt}
      quality={90}
      {...props}
      {...(blurDataURL ? { placeholder: 'blur' as const, blurDataURL } : {})}
    />
  );
}
