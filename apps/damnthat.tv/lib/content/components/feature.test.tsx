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

describe('given a feature layout', () => {
  const root = path.join(tmpdir(), 'content-feature-root');
  const directory = path.join(root, 'posts', 'lifes-good-when-you-play-more');
  const {
    Feature,
    FeatureDescription,
    Figure,
    FigureCaption,
    FigureMedia,
    Video,
    h2,
    img,
    p,
  } = createContentMdxComponents({
    contentRoot: root,
    directory,
  });

  if (!h2 || !p) {
    throw new Error('prose blocks are required');
  }

  test('then a clip stays beside captioned images', async () => {
    await renderServer(
      createElement(
        Feature,
        null,
        createElement(Video, {
          src: '/static/posts/lifes-good-when-you-play-more/ear-buds-car-1080p.mp4',
          label: 'H3 earbuds and the remote-control car',
        }),
        createElement(
          FeatureDescription,
          null,
          createElement(h2, null, 'H3 earbuds'),
          createElement(
            p,
            null,
            'They plug into the car and carry it from the beach to a volcano and a star field.',
          ),
        ),
        createElement(
          Figure,
          null,
          createElement(
            FigureMedia,
            { className: 'aspect-square' },
            createElement(img, {
              src: './gallery/ear-buds-car-beach.jpg',
              alt: 'A purple car under a beach umbrella',
              width: 1000,
              height: 1000,
              className: 'size-full object-cover',
            }),
          ),
          createElement(
            FigureCaption,
            null,
            'The car rests on the sand beside a beach umbrella while a shark, goldfish, and a crab share the water.',
          ),
        ),
      ),
    );

    const feature = document.querySelector('[data-content-block="feature"]');
    const video = feature?.querySelector('video');
    expect(video).toHaveAttribute(
      'src',
      '/static/posts/lifes-good-when-you-play-more/ear-buds-car-1080p.mp4',
    );
    expect(feature?.querySelector('.lg\\:sticky')).toBeTruthy();
    expect(feature?.className).toContain(
      'lg:grid-cols-[minmax(0,3fr)_minmax(0,1fr)]',
    );
    const lane = feature?.querySelector('[aria-label="Swimlane"]');
    expect(lane?.className).toContain('lg:hidden');
    expect(lane?.className).toContain(
      '[&_[aria-roledescription=slide]]:[flex:0_0_50%]',
    );
    expect(feature?.querySelector('ul')?.className).toContain('lg:grid');
    const description = feature?.querySelector(
      '[data-slot="feature-description"]',
    );
    expect(description?.closest('.lg\\:sticky')).toBeTruthy();
    expect(description?.closest('[aria-label="Swimlane"]')).toBeNull();
    expect(
      description?.querySelector('[data-slot="prose"]')?.className,
    ).toContain('prose-sm');
    expect(description?.querySelector('[data-content-prose]')).toBeNull();
    expect(description?.querySelector('h2')).toHaveTextContent('H3 earbuds');
    expect(
      screen.getByText(
        'They plug into the car and carry it from the beach to a volcano and a star field.',
      ),
    ).toBeInTheDocument();
    expect(
      feature?.querySelector('[data-slot="figure-media"]')?.className,
    ).toContain('rounded-lg');
    const captions = screen.getAllByText(
      'The car rests on the sand beside a beach umbrella while a shark, goldfish, and a crab share the water.',
    );
    expect(captions[0]?.className).toContain('px-[var(--radius)]');
    expect(captions[0]?.className).toContain('md:px-[calc(var(--radius)*1.4)]');
    expect(captions[0]?.className).toContain('text-xs');
  });

  test('then caption copy stays at the figure caption size', async () => {
    await renderServer(
      createElement(
        FigureCaption,
        null,
        createElement(
          p,
          null,
          'The car rests on the sand beside a beach umbrella.',
        ),
      ),
    );

    const caption = document.querySelector('[data-slot="figure-caption"]');
    expect(caption?.querySelector('[data-slot="prose"]')).toBeNull();
    expect(caption?.className).toContain('text-xs');
    expect(caption?.querySelector('p')?.className).toBe('m-0');
    expect(
      screen.getByText('The car rests on the sand beside a beach umbrella.'),
    ).toBeInTheDocument();
  });

  test('then images can fill the same layout', async () => {
    await renderServer(
      createElement(
        Feature,
        null,
        createElement(
          Figure,
          null,
          createElement(
            FigureMedia,
            null,
            createElement(img, {
              src: './gallery/ear-buds-car-beach.jpg',
              alt: 'The car on the beach',
              width: 1000,
              height: 1000,
            }),
          ),
        ),
        createElement(
          Figure,
          null,
          createElement(
            FigureMedia,
            null,
            createElement(img, {
              src: './gallery/ear-buds-car-volcano.jpg',
              alt: 'Guitars in the lava',
              width: 1000,
              height: 1000,
            }),
          ),
          createElement(
            FigureCaption,
            null,
            'Electric guitars stand in the lava.',
          ),
        ),
        createElement(FeatureDescription, null, 'Stills from the same film.'),
      ),
    );

    const feature = document.querySelector('[data-content-block="feature"]');
    expect(feature?.querySelector('video')).toBeNull();
    expect(feature?.querySelectorAll('img')).toHaveLength(3);
    expect(
      feature?.querySelector('.lg\\:sticky [data-slot="feature-description"]')
        ?.textContent,
    ).toContain('Stills from the same film.');
    expect(
      screen.getAllByText('Electric guitars stand in the lava.'),
    ).toHaveLength(2);
    expect(
      screen.getByRole('img', { name: 'The car on the beach' }),
    ).toHaveAttribute(
      'src',
      expect.stringContaining(
        encodeURIComponent(
          '/content-images/posts/lifes-good-when-you-play-more/gallery/ear-buds-car-beach.jpg',
        ),
      ),
    );
  });
});
