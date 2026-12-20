import { useState } from 'react';
import Image, { ImageProps } from 'next/image';
import { clsx } from 'cn';

type GalleryImageProps = ImageProps & {
  smallImageSrc: string;
};

export function GalleryImage(props: GalleryImageProps) {
  const { smallImageSrc, className, alt, src, ...rest } = props;
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  const onLoad = () => setIsLoaded(true);

  if (!src) return null;

  const placeholderSrc = smallImageSrc || undefined;

  return (
    <div className="bg-muted relative overflow-hidden">
      <Image
        onDragStart={(e) => {
          e.preventDefault();
        }}
        className={clsx(isLoaded ? 'opacity-100' : 'opacity-0', className)}
        onLoad={onLoad}
        alt={alt}
        {...rest}
        src={src}
      />

      {placeholderSrc ? (
        <Image
          onDragStart={(e) => e.preventDefault()}
          className={clsx(
            'absolute inset-0 z-10 w-full max-w-none scale-125 blur-xl transition-all duration-1000',
            isLoaded ? 'hidden opacity-0' : 'opacity-100',
          )}
          alt={alt}
          {...rest}
          src={placeholderSrc}
        />
      ) : null}
    </div>
  );
}
