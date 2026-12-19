import { createElement } from 'react';
import path from 'node:path';
import { tmpdir } from 'node:os';
import { screen } from '@testing-library/react';
import { renderServer } from '../../../test/render-server';
import { createContentMdxComponents } from './index';

jest.mock('@/components/code-block', () => ({
  CodeBlock: ({ children, lang }: { children: string; lang: string }) => (
    <pre data-lang={lang}>{children}</pre>
  ),
}));

describe('given a gallery video', () => {
  const root = path.join(tmpdir(), 'content-video-root');
  const directory = path.join(root, 'posts', 'lifes-good-when-you-play-more');
  const { InlinePlayer } = createContentMdxComponents({
    contentRoot: root,
    directory,
  });

  test('then it plays a public file', async () => {
    await renderServer(
      createElement(InlinePlayer, {
        src: '/static/posts/lifes-good-when-you-play-more/intro-1080p.mp4',
        label: "Life's good when you play more",
      }),
    );

    const player = screen.getByRole('region', {
      name: "Life's good when you play more",
    });
    const video = player.querySelector('video');
    expect(video).toHaveAttribute(
      'src',
      '/static/posts/lifes-good-when-you-play-more/intro-1080p.mp4',
    );
    expect(video).not.toHaveAttribute('poster');
  });

  test('then it uses the poster when one is given', async () => {
    await renderServer(
      createElement(InlinePlayer, {
        src: '/static/posts/lifes-good-when-you-play-more/intro-1080p.mp4',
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
      '/content-images/posts/lifes-good-when-you-play-more/gallery/intro-1080p.jpg',
    );
  });

  test('then a content-relative path is rejected', async () => {
    await expect(
      renderServer(
        createElement(InlinePlayer, {
          src: './gallery/intro-1080p.mp4',
          label: "Life's good when you play more",
        }),
      ),
    ).rejects.toThrow(/public or remote URL/);
  });
});
