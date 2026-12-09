import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { contentImageBlurDataURL } from './image-blur';

const pixelGif = Buffer.from(
  'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
  'base64',
);

describe('given a content image', () => {
  let root = '';

  beforeEach(() => {
    root = mkdtempSync(path.join(tmpdir(), 'content-blur-'));
  });

  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  test('then an opaque photo becomes a tiny jpeg blur placeholder', async () => {
    await sharp({
      create: {
        width: 32,
        height: 16,
        channels: 3,
        background: { r: 12, g: 80, b: 180 },
      },
    })
      .jpeg()
      .toFile(path.join(root, 'photo.jpg'));

    const first = contentImageBlurDataURL('/content-images/photo.jpg', root);
    const second = contentImageBlurDataURL('/content-images/photo.jpg', root);

    expect(second).toBe(first);
    const blur = await first;
    expect(blur).toMatch(/^data:image\/jpeg;base64,/);
    expect(blur!.length).toBeLessThan(2000);
  });

  test('then a transparent image keeps an alpha blur placeholder', async () => {
    await sharp({
      create: {
        width: 16,
        height: 16,
        channels: 4,
        background: { r: 200, g: 20, b: 40, alpha: 0.4 },
      },
    })
      .png()
      .toFile(path.join(root, 'mark.png'));

    await expect(
      contentImageBlurDataURL('/content-images/mark.png', root),
    ).resolves.toMatch(/^data:image\/png;base64,/);
  });

  test('then a gif uses its first frame and missing files have no placeholder', async () => {
    writeFileSync(path.join(root, 'pixel.gif'), pixelGif);
    writeFileSync(path.join(root, 'bad.jpg'), Buffer.from('not an image'));

    await expect(
      contentImageBlurDataURL('/content-images/pixel.gif', root),
    ).resolves.toMatch(/^data:image\/(?:jpeg|png);base64,/);
    await expect(
      contentImageBlurDataURL('/content-images/bad.jpg', root),
    ).resolves.toBeNull();
    await expect(
      contentImageBlurDataURL('/content-images/missing.jpg', root),
    ).resolves.toBeNull();
    await expect(
      contentImageBlurDataURL('https://example.com/photo.jpg', root),
    ).resolves.toBeNull();
  });
});
