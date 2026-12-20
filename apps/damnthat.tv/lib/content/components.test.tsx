import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createElement, type ComponentType } from 'react';
import { serialize } from 'next-mdx-remote/serialize';
import sharp from 'sharp';
import * as jsxRuntime from 'react/jsx-dev-runtime';
import { screen } from '@testing-library/react';
import { renderServer } from '../../test/render-server';
import { createContentMdxComponents } from './components';
import { Media } from './components/media';

vi.mock('@/components/code-block', () => ({
  CodeBlock: ({ children, lang }: { children: string; lang: string }) => (
    <pre data-lang={lang}>{children}</pre>
  ),
}));

const componentDirectory = path.join(__dirname, 'components');
const fixtureDirectory = path.join(__dirname, 'fixtures', 'components');
const fixturesRoot = path.join(__dirname, 'fixtures');

async function compiledMdx(source: string): Promise<string> {
  const result = await serialize(
    source,
    {
      parseFrontmatter: false,
      blockJS: false,
    },
    true,
  );

  return result.compiledSource;
}

function renderCompiledMdx(compiledSource: string) {
  const scope = {
    opts: jsxRuntime,
    frontmatter: {},
  };
  const hydrate = Reflect.construct(Function, [
    ...Object.keys(scope),
    compiledSource,
  ]) as (...args: unknown[]) => {
    default: ComponentType<{ components: unknown }>;
  };
  const Content = hydrate(...Object.values(scope)).default;

  return createElement(Content, {
    components: createContentMdxComponents({
      contentRoot: fixturesRoot,
      directory: fixtureDirectory,
    }),
  });
}

const removedClient = ['pris', 'micio'].join('');

function installCarouselStubs() {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
    }),
  });

  class ResizeObserverStub {
    observe() {}
    unobserve() {}
    disconnect() {}
  }

  class IntersectionObserverStub {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
    root = null;
    rootMargin = '';
    thresholds = [];
  }

  Object.defineProperty(window, 'ResizeObserver', {
    writable: true,
    value: ResizeObserverStub,
  });
  Object.defineProperty(window, 'IntersectionObserver', {
    writable: true,
    value: IntersectionObserverStub,
  });
}

describe('given a fixture MDX body', () => {
  beforeAll(() => {
    installCarouselStubs();
  });

  test('then it renders gallery, swimlane, code block, and embed', async () => {
    const sources = readdirSync(componentDirectory).filter((file) =>
      file.endsWith('.tsx'),
    );

    for (const file of sources) {
      const source = readFileSync(path.join(componentDirectory, file), 'utf8');
      expect(source).not.toContain(removedClient);
      expect(source).not.toContain(`${removedClient}-types`);
    }

    const body = readFileSync(path.join(fixtureDirectory, 'body.mdx'), 'utf8');
    await renderServer(renderCompiledMdx(await compiledMdx(body)));

    const grid = document.querySelector('[data-content-block="grid"]');

    expect(grid).toHaveClass(
      'grid',
      'grid-cols-1',
      'gap-x-3',
      'gap-y-4',
      'md:grid-cols-2',
    );
    expect(
      screen
        .getByText('Gallery caption')
        .closest('[data-slot="figure-caption"]'),
    ).toBeTruthy();
    expect(screen.getByText('Swimlane caption')).toBeInTheDocument();
    expect(
      screen
        .getByText('Swimlane caption')
        .closest('[data-content-block="swimlane"]'),
    ).toBeInTheDocument();
    expect(
      decodeURIComponent(
        screen.getByRole('img', { name: 'One' }).getAttribute('src') ?? '',
      ),
    ).toContain('/content-images/components/one.jpg');
    expect(screen.getByText('const answer = 42')).toBeInTheDocument();
    expect(screen.getByText('Embed markup')).toBeInTheDocument();
  });

  test('then consecutive post text shares one prose wrapper', async () => {
    const source = `<ContentBody>

## Intro

A campaign site for the LG G5.

<Embed html="<p>Embed markup</p>" />

## An odd bunch of minigames

Spin the reels.

</ContentBody>`;

    await renderServer(renderCompiledMdx(await compiledMdx(source)));

    const prose = document.querySelectorAll('[data-slot="prose"]');
    expect(prose).toHaveLength(2);
    expect(prose[0]?.querySelector('h2')).toHaveTextContent('Intro');
    expect(prose[0]?.querySelector('p')).toHaveTextContent(
      'A campaign site for the LG G5.',
    );
    expect(
      screen.getByText('Embed markup').closest('[data-slot="prose"]'),
    ).toBeNull();
    expect(prose[1]?.querySelector('h2')).toHaveTextContent(
      'An odd bunch of minigames',
    );
    expect(prose[1]?.querySelector('p')).toHaveTextContent('Spin the reels.');
  });

  test('then a media image shows a low-res blur placeholder', async () => {
    const root = mkdtempSync(path.join(tmpdir(), 'content-blur-'));

    try {
      await sharp({
        create: {
          width: 32,
          height: 16,
          channels: 3,
          background: { r: 12, g: 80, b: 180 },
        },
      })
        .jpeg()
        .toFile(path.join(root, 'cover.jpg'));

      await renderServer(
        await Media({
          src: '/content-images/cover.jpg',
          alt: 'Cover',
          width: 320,
          height: 160,
          contentRoot: root,
        }),
      );

      const image = screen.getByRole('img', { name: 'Cover' });
      expect(image.closest('[data-slot="figure-media"]')).not.toBeNull();
      expect(image.getAttribute('style') ?? '').toContain('data:image/svg+xml');
      expect(decodeURIComponent(image.getAttribute('src') ?? '')).toContain(
        '/content-images/cover.jpg',
      );

      await renderServer(
        await Media({
          src: '/content-images/cover.jpg',
          alt: 'Cover',
          title: 'Archaic Horizon v1',
          description: 'Web design for the netlabel',
          width: 320,
          height: 160,
          contentRoot: root,
        }),
      );

      const caption = screen.getByText('Web design for the netlabel');
      expect(caption.closest('[data-slot="figure-caption"]')).toHaveClass(
        'px-[var(--radius)]',
      );
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
