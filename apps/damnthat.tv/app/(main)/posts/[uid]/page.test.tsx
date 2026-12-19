import { readFileSync } from 'node:fs';
import path from 'node:path';
import { screen, within } from '@testing-library/react';
import { getPost, getPosts } from '../../../../lib/content/read';
import { renderServer } from '../../../../test/render-server';
import { adjacentPostsByPublishedDate } from '../posts-query';
import { PostDetailFrame } from './layout';
import {
  PostArticle,
  buildPostMetadata,
  generateMetadata,
  generateStaticParams,
  postOrNotFound,
} from './page';
import type { ContentPost } from '../../../../lib/content/types';

jest.mock('../../../../lib/content/render', () => ({
  renderContentMdx: async (source: string) => source,
}));

const fixturesRoot = path.join(__dirname, '../../../../lib/content/fixtures');
const originalNodeEnv = process.env.NODE_ENV;

function setNodeEnv(value: string) {
  (process.env as Record<string, string | undefined>).NODE_ENV = value;
}

afterEach(() => {
  setNodeEnv(originalNodeEnv ?? 'test');
});

function post(overrides: Partial<ContentPost> = {}): ContentPost {
  return {
    uid: 'sample',
    title: 'Post title',
    description: 'Post description',
    publishedOn: '2024-01-01T00:00:00Z',
    updatedOn: '',
    draft: false,
    kind: 'article',
    company: '',
    companyHref: '',
    role: '',
    tags: [],
    hero: '',
    heroAlt: '',
    thumb: '',
    metaTitle: '',
    metaDescription: '',
    metaImage: '',
    body: 'Post body',
    directory: fixturesRoot,
    ...overrides,
  };
}

describe('given /posts/[uid]', () => {
  test('then generateMetadata reads frontmatter and falls back to the title', async () => {
    const metadata = await generateMetadata({
      params: Promise.resolve({ uid: 'archaic-horizon-net-label' }),
    });

    expect(metadata.title).toBe(
      'Archaic Horizon, an Experimental Electronic Netlabel | Damn that television!',
    );
    expect(metadata.description).toContain('electronic music net label');
    expect(metadata.openGraph?.images).toEqual([
      expect.objectContaining({
        url: expect.stringMatching(
          /^\/content-images\/v\/\d+\/posts\/archaic-horizon-net-label\/meta\.jpg$/,
        ),
      }),
    ]);

    expect(
      buildPostMetadata(post({ metaTitle: '', title: 'Fallback title' })).title,
    ).toBe('Fallback title | Damn that television!');
  });

  test('then a missing uid or a production draft calls notFound', () => {
    expect(() =>
      postOrNotFound(getPost('missing-post', { root: fixturesRoot })),
    ).toThrow();

    setNodeEnv('production');
    expect(() =>
      postOrNotFound(getPost('draft-post', { root: fixturesRoot })),
    ).toThrow();

    setNodeEnv('test');
    expect(
      postOrNotFound(getPost('draft-post', { root: fixturesRoot })).title,
    ).toBe('Draft Post');
  });

  test('then generateMetadata calls notFound for a missing uid', async () => {
    await expect(
      generateMetadata({ params: Promise.resolve({ uid: 'missing-post' }) }),
    ).rejects.toThrow();
  });

  test('then published posts are prerendered', () => {
    const pageSource = readFileSync(path.join(__dirname, 'page.tsx'), 'utf8');
    expect(pageSource).not.toContain('force-dynamic');
    expect(generateStaticParams()).toEqual(
      getPosts().map((post) => ({ uid: post.uid })),
    );
  });

  test('then a published post renders its hero, title, tags, and body', async () => {
    const article = getPost('archaic-horizon-net-label');
    await renderServer(await PostArticle({ post: article! }));

    const title = screen.getByRole('heading', {
      level: 1,
      name: 'Archaic Horizon, an Experimental Electronic Netlabel',
    });
    const description = screen.getByText(
      'Archaic Horizon was an electronic music net label active from 2006 to 2016. All music is provided for free and hosted by the Internet Archive.',
    );
    expect(title).toBeInTheDocument();
    expect(title.compareDocumentPosition(description)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    const postedIn = document.querySelector('[data-kind="project"]');
    expect(postedIn).toHaveTextContent(
      'Posted in projects on September 21, 2025.',
    );
    expect(screen.getByRole('link', { name: 'projects' })).toHaveAttribute(
      'href',
      '/posts?kind=project',
    );
    expect(
      screen.queryByRole('list', { name: 'Tags' }),
    ).not.toBeInTheDocument();
    const hero = screen.getByRole('img', {
      name: 'Archaic Horizon logotype',
    });
    expect(hero.getAttribute('style') ?? '').toContain('data:image/svg+xml');
    expect(screen.getByText(/In late 2006/)).toBeInTheDocument();
  });

  test('then kind is a note and tags stay in their list', async () => {
    await renderServer(
      await PostArticle({
        post: post({
          kind: 'sketch',
          tags: ['canvas'],
          description: '',
          body: 'Post body',
        }),
      }),
    );

    expect(document.querySelector('[data-kind="sketch"]')).toHaveTextContent(
      'Posted in sketches on January 1, 2024.',
    );
    const tags = screen.getByRole('list', { name: 'Tags' });
    expect(within(tags).getByText('canvas')).toHaveAttribute(
      'data-variant',
      'outline',
    );
    expect(within(tags).queryByText('sketch')).not.toBeInTheDocument();
  });

  test('then company and role render as a credit line', async () => {
    await renderServer(
      await PostArticle({
        post: post({
          company: 'HAUS',
          role: 'Frontend Developer',
          description: 'A campaign site.',
        }),
      }),
    );

    const credit = screen.getByText('Frontend Developer at HAUS');
    const description = screen.getByText('A campaign site.');
    expect(credit).toHaveAttribute('data-company', 'HAUS');
    expect(credit).toHaveAttribute('data-role', 'Frontend Developer');
    expect(description.compareDocumentPosition(credit)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  test('then a company href links the company name', async () => {
    await renderServer(
      await PostArticle({
        post: post({
          company: 'HAUS',
          companyHref: '/resume#haus',
          role: 'Frontend Developer',
          description: '',
          body: 'Post body',
        }),
      }),
    );

    expect(screen.getByRole('link', { name: 'HAUS' })).toHaveAttribute(
      'href',
      '/resume#haus',
    );
  });

  test('then the header shows the published date', async () => {
    await renderServer(
      await PostArticle({
        post: post({
          publishedOn: '2016-04-01',
          description: '',
          body: 'Post body',
        }),
      }),
    );

    expect(screen.getByText('April 1, 2016')).toHaveAttribute(
      'datetime',
      '2016-04-01',
    );
  });

  test('then a post without company or role omits the credit', async () => {
    await renderServer(
      await PostArticle({
        post: post({ description: '', body: 'Post body' }),
      }),
    );

    expect(document.querySelector('[data-company], [data-role]')).toBeNull();
  });

  test('then an empty description is omitted', async () => {
    await renderServer(
      await PostArticle({ post: post({ description: '', body: 'Post body' }) }),
    );

    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(screen.queryByText('Post description')).not.toBeInTheDocument();
  });

  test('then the back link returns to the posts index', async () => {
    await renderServer(
      await PostArticle({ post: post({ description: '', body: 'Post body' }) }),
    );

    expect(document.body.querySelectorAll('header')).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'Back' })).toHaveAttribute(
      'href',
      '/posts',
    );
  });

  test('then adjacent posts are revealed under the article card', async () => {
    const { previous, next } = adjacentPostsByPublishedDate(
      getPosts(),
      'neon-orbs',
    );

    await renderServer(
      await PostDetailFrame({
        uid: 'neon-orbs',
        children: <p>Article body</p>,
      }),
    );

    expect(screen.getByText('Article body')).toBeInTheDocument();
    const reveal = screen.getByRole('navigation', { name: 'More posts' });
    expect(reveal).toHaveClass('sticky', 'bottom-0', 'z-0', 'items-center');
    expect(reveal.className).not.toMatch(/min-h-|p-12|md:p-20|xl:p-32/);
    expect(reveal.querySelectorAll('.bg-card')).toHaveLength(1);
    expect(reveal.querySelector('ul')).toHaveClass(
      'flex-col',
      'md:flex-row',
      'md:items-start',
    );
    expect(reveal.querySelectorAll('.line-clamp-2')).toHaveLength(2);
    expect(
      within(reveal).getByRole('heading', {
        name: 'Please sir, may I have some more?',
      }),
    ).toBeInTheDocument();
    expect(within(reveal).queryByText(/Posted in/)).not.toBeInTheDocument();
    expect(
      within(reveal).queryByRole('heading', { name: /prev|next/i }),
    ).not.toBeInTheDocument();

    const titles = within(reveal)
      .getAllByRole('heading', { level: 2 })
      .map((title) => title.textContent)
      .filter((title) => title !== 'Please sir, may I have some more?');
    expect(titles).toEqual([previous?.title, next?.title]);
    expect(
      within(reveal).getByRole('link', { name: previous?.title }),
    ).toHaveAttribute('href', `/posts/${previous?.uid}`);
    expect(
      within(reveal).getByRole('link', { name: next?.title }),
    ).toHaveAttribute('href', `/posts/${next?.uid}`);
  });

  test('then the oldest post wraps around to the newest', async () => {
    const { previous, next } = adjacentPostsByPublishedDate(
      getPosts(),
      'cadmium',
    );

    await renderServer(
      await PostDetailFrame({
        uid: 'cadmium',
        children: <p>Oldest article</p>,
      }),
    );

    expect(previous?.uid).toBe('cutlet-numbers');
    expect(next?.uid).toBe('archaic-horizon-net-label');
    expect(screen.getByText('Oldest article')).toBeInTheDocument();
    const reveal = screen.getByRole('navigation', { name: 'More posts' });
    const titles = within(reveal)
      .getAllByRole('heading', { level: 2 })
      .map((title) => title.textContent)
      .filter((title) => title !== 'Please sir, may I have some more?');
    expect(titles).toEqual([previous?.title, next?.title]);
    expect(reveal.querySelectorAll('.bg-card')).toHaveLength(1);
  });

  test('then the newest post wraps around to the oldest', async () => {
    const { previous, next } = adjacentPostsByPublishedDate(
      getPosts(),
      'archaic-horizon-net-label',
    );

    await renderServer(
      await PostDetailFrame({
        uid: 'archaic-horizon-net-label',
        children: <p>Newest article</p>,
      }),
    );

    expect(previous?.uid).toBe('cadmium');
    expect(next?.uid).toBe('neon-orbs');
    const reveal = screen.getByRole('navigation', { name: 'More posts' });
    const titles = within(reveal)
      .getAllByRole('heading', { level: 2 })
      .map((title) => title.textContent)
      .filter((title) => title !== 'Please sir, may I have some more?');
    expect(titles).toEqual([previous?.title, next?.title]);
  });
});
