import { readFileSync } from 'node:fs';
import path from 'node:path';
import { screen } from '@testing-library/react';
import { getPosts } from '../../../lib/content/read';
import { renderServer } from '../../../test/render-server';
import { metadata, PostsIndex } from './page';
import {
  kindName,
  adjacentPostsByPublishedDate,
  postsForListing,
  postsListingHref,
} from './posts-query';

jest.mock('../../../lib/content/render', () => ({
  renderContentMdx: async (source: string) => source,
}));

const fixturesRoot = path.join(__dirname, '../../../lib/content/fixtures');
const originalNodeEnv = process.env.NODE_ENV;

function setNodeEnv(value: string) {
  (process.env as Record<string, string | undefined>).NODE_ENV = value;
}

afterEach(() => {
  setNodeEnv(originalNodeEnv ?? 'test');
});

const removedClient = ['pris', 'micio'].join('');

describe('given /posts', () => {
  test('then the title names the index', () => {
    expect(metadata.title).toBe(
      'Projects, Articles & More | Damn that television!',
    );
  });

  test('then the page uses the reader and production omits drafts', async () => {
    const pageSource = readFileSync(path.join(__dirname, 'page.tsx'), 'utf8');
    expect(pageSource).toContain('getPosts()');
    expect(pageSource).not.toContain('force-dynamic');
    expect(pageSource).not.toContain('searchParams');
    expect(pageSource).not.toContain(removedClient);

    setNodeEnv('production');
    await renderServer(
      await PostsIndex({ posts: getPosts({ root: fixturesRoot }) }),
    );

    expect(
      screen.queryByRole('heading', { name: 'Posts belong here' }),
    ).not.toBeInTheDocument();
    expect(document.querySelector('[data-kind="project"]')).toHaveTextContent(
      'Posted in projects on March 1, 2024.',
    );
    const articles = document.querySelectorAll('[data-kind="article"]');
    expect(articles).toHaveLength(2);
    expect(articles[0]).toHaveTextContent(
      'Posted in articles on June 1, 2022.',
    );
    expect(articles[1]).toHaveTextContent(
      'Posted in articles on January 1, 2020.',
    );
    expect(
      screen.queryByRole('list', { name: 'Tags' }),
    ).not.toBeInTheDocument();
    expect(screen.getByText('Designer at Fixture Studio')).toHaveAttribute(
      'data-company',
      'Fixture Studio',
    );

    const hrefs = screen
      .getAllByRole('link')
      .map((link) => link.getAttribute('href'));
    expect(hrefs).toEqual([
      '/posts/newer-post',
      '/posts?kind=project',
      '/posts/sample-post',
      '/posts?kind=article',
      '/posts/older-post',
      '/posts?kind=article',
    ]);
    expect(
      screen.queryByRole('link', { name: /Draft Post/ }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText('Published after the fixture.'),
    ).toBeInTheDocument();
  });

  test('then kind and sort narrow the listing', () => {
    setNodeEnv('production');
    const posts = getPosts({ root: fixturesRoot });

    expect(kindName('sketch')).toBe('sketches');
    expect(postsForListing(posts, {}).posts.map((post) => post.uid)).toEqual([
      'newer-post',
      'sample-post',
      'older-post',
    ]);
    expect(
      postsForListing(posts, { kind: 'article' }).posts.map((post) => post.uid),
    ).toEqual(['sample-post', 'older-post']);
    expect(
      postsForListing(posts, { sort: 'title' }).posts.map((post) => post.title),
    ).toEqual(['Fixture Title', 'Newer Post', 'Older Post']);
    expect(
      postsForListing(posts, { sort: 'oldest' }).posts.map((post) => post.uid),
    ).toEqual(['older-post', 'sample-post', 'newer-post']);
    expect(postsForListing(posts, { kind: 'missing' }).kind).toBeNull();
    expect(postsListingHref({ kind: 'article', sort: 'title' })).toBe(
      '/posts?kind=article&sort=title',
    );
    expect(postsListingHref({ sort: 'newest' })).toBe('/posts');
    expect(postsListingHref()).toBe('/posts');
  });

  test('then adjacent posts follow published date, newest first', () => {
    setNodeEnv('production');
    const posts = getPosts({ root: fixturesRoot });
    const reversed = [...posts].reverse();

    expect(adjacentPostsByPublishedDate(posts, 'newer-post')).toMatchObject({
      previous: expect.objectContaining({ uid: 'older-post' }),
      next: expect.objectContaining({ uid: 'sample-post' }),
    });
    expect(adjacentPostsByPublishedDate(reversed, 'sample-post')).toMatchObject(
      {
        previous: expect.objectContaining({ uid: 'newer-post' }),
        next: expect.objectContaining({ uid: 'older-post' }),
      },
    );
    expect(adjacentPostsByPublishedDate(posts, 'older-post')).toMatchObject({
      previous: expect.objectContaining({ uid: 'sample-post' }),
      next: expect.objectContaining({ uid: 'newer-post' }),
    });
    expect(adjacentPostsByPublishedDate(posts, 'missing-post')).toEqual({
      previous: null,
      next: null,
    });
  });
});
