import { statSync } from 'node:fs';
import sharp from 'sharp';
import { contentImageAbsolutePath, defaultContentRoot } from './images';

// Same edge length and quality Next uses for `placeholder="blur"`.
const BLUR_SIZE = 8;
const BLUR_QUALITY = 70;

const NONE: Promise<null> = Promise.resolve(null);
const cache = new Map<string, Promise<string | null>>();

export function contentImageBlurDataURL(
  src: string,
  contentRoot = defaultContentRoot(),
): Promise<string | null> {
  const filePath = contentImageAbsolutePath(src, contentRoot);
  if (!filePath) {
    return NONE;
  }

  let cacheKey: string;
  try {
    const stat = statSync(filePath);
    cacheKey = `${filePath}:${stat.mtimeMs}:${stat.size}`;
  } catch {
    return NONE;
  }

  const cached = cache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const pending = createBlurDataURL(filePath).catch(() => null);
  cache.set(cacheKey, pending);
  return pending;
}

async function createBlurDataURL(filePath: string): Promise<string | null> {
  try {
    const metadata = await sharp(filePath, {
      animated: false,
      failOn: 'none',
    }).metadata();

    if (!metadata.width || !metadata.height) {
      return null;
    }

    const pipeline = sharp(filePath, { animated: false, failOn: 'none' })
      .rotate()
      .resize(BLUR_SIZE, BLUR_SIZE, { fit: 'inside' });

    if (metadata.hasAlpha) {
      const buffer = await pipeline.png().toBuffer();
      return `data:image/png;base64,${buffer.toString('base64')}`;
    }

    const buffer = await pipeline.jpeg({ quality: BLUR_QUALITY }).toBuffer();
    return `data:image/jpeg;base64,${buffer.toString('base64')}`;
  } catch {
    return null;
  }
}
