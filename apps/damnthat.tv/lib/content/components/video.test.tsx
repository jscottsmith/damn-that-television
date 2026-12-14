import { createElement } from 'react';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { screen } from '@testing-library/react';
import { renderServer } from '../../../test/render-server';
import { createContentMdxComponents } from './index';

jest.mock('@/components/code-block', () => ({
  CodeBlock: ({ children, lang }: { children: string; lang: string }) => (
    <pre data-lang={lang}>{children}</pre>
  ),
}));

describe('given a gallery video', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'content-video-'));
  const directory = path.join(root, 'posts', 'lg-g5');
  const { Video } = createContentMdxComponents({
    contentRoot: root,
    directory,
  });

  beforeAll(() => {
    mkdirSync(path.join(directory, 'gallery'), { recursive: true });
    writeFileSync(
      path.join(directory, 'gallery', 'intro-1080p.mp4'),
      Buffer.alloc(10),
    );
    writeFileSync(
      path.join(directory, 'gallery', 'intro-1080p.jpg'),
      Buffer.alloc(10),
    );
  });

  test('then it plays the resolved file', async () => {
    await renderServer(
      createElement(Video, {
        src: './gallery/intro-1080p.mp4',
        label: "Life's good when you play more",
      }),
    );

    const player = screen.getByRole('region', {
      name: "Life's good when you play more",
    });
    const video = player.querySelector('video');
    expect(video).toHaveAttribute(
      'src',
      '/content-files/posts/lg-g5/gallery/intro-1080p.mp4',
    );
    expect(video).not.toHaveAttribute('poster');
  });

  test('then it uses the poster when one is given', async () => {
    await renderServer(
      createElement(Video, {
        src: './gallery/intro-1080p.mp4',
        poster: './gallery/intro-1080p.jpg',
        label: "Life's good when you play more",
      }),
    );

    const player = screen.getByRole('region', {
      name: "Life's good when you play more",
    });
    const video = player.querySelector('video');
    expect(video).toHaveAttribute(
      'poster',
      '/content-images/posts/lg-g5/gallery/intro-1080p.jpg',
    );
  });
});
