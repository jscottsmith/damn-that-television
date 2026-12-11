import { createElement } from 'react';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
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

describe('given a file download in post content', () => {
  test('then it renders a hover card with the file details and a download link', async () => {
    const root = mkdtempSync(path.join(tmpdir(), 'content-download-'));
    const directory = path.join(root, 'posts', 'face');
    mkdirSync(directory, { recursive: true });
    writeFileSync(path.join(directory, 'face.otf'), Buffer.alloc(34));

    const components = createContentMdxComponents({
      contentRoot: root,
      directory,
    });

    await renderServer(
      createElement(components.FileDownload, {
        src: './face.otf',
        title: 'Sample Face',
        description: 'The black weight.',
      }),
    );

    const link = screen.getByRole('link', { name: /sample face/i });
    expect(link).toHaveAttribute('href', '/content-files/posts/face/face.otf');
    expect(link).toHaveAttribute('download', 'face.otf');
    expect(link).toHaveTextContent('Download');
    expect(link.className).toContain('hover:bg-muted');
    expect(link.closest('[data-content-block="file-download"]')).not.toBeNull();
    expect(screen.getByText('OTF')).toBeInTheDocument();
    expect(screen.getByText('The black weight.')).toBeInTheDocument();
    expect(screen.getByText('face.otf')).toBeInTheDocument();
    expect(screen.getByText('OpenType')).toBeInTheDocument();
    expect(screen.getByText('34 B')).toBeInTheDocument();
  });

  test('then a path that is not a downloadable file renders nothing', async () => {
    const root = mkdtempSync(path.join(tmpdir(), 'content-download-'));
    const components = createContentMdxComponents({
      contentRoot: root,
      directory: root,
    });

    await renderServer(
      createElement(components.FileDownload, { src: './notes.md' }),
    );

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
