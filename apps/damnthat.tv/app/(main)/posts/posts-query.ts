import type { ContentPost } from '../../../lib/content/types';

export const POST_SORTS = [
  { value: 'newest', label: 'Date, newest' },
  { value: 'oldest', label: 'Date, oldest' },
  { value: 'title', label: 'Title, A–Z' },
  { value: 'title-desc', label: 'Title, Z–A' },
] as const;

export type PostSort = (typeof POST_SORTS)[number]['value'];

const KIND_ORDER = ['article', 'project', 'sketch'];

export function kindName(kind: string): string {
  const normalized = kind.trim().toLowerCase();

  if (/(s|x|z|ch|sh)$/i.test(normalized)) {
    return `${normalized}es`;
  }

  if (/[^aeiou]y$/i.test(normalized)) {
    return `${normalized.slice(0, -1)}ies`;
  }

  return `${normalized}s`;
}

export function kindTitle(kind: string): string {
  const name = kindName(kind);
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export function parsePostSort(value?: string | null): PostSort {
  return POST_SORTS.some((item) => item.value === value)
    ? (value as PostSort)
    : 'newest';
}

export function postsListingHref(
  query: {
    kind?: string | null;
    sort?: string | null;
  } = {},
): string {
  const params = new URLSearchParams();
  const kind = query.kind?.trim();

  if (kind) {
    params.set('kind', kind);
  }

  const sort = parsePostSort(query.sort);
  if (query.sort && sort !== 'newest') {
    params.set('sort', sort);
  }

  const search = params.toString();
  return search ? `/posts?${search}` : '/posts';
}

const publishedDateFormat = new Intl.DateTimeFormat('en-US', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

export function formatPublishedOn(value: string): string | null {
  const normalized = value.trim().replace(/([+-]\d{2})(\d{2})$/, '$1:$2');
  if (!normalized) {
    return null;
  }

  const time = Date.parse(normalized);
  if (Number.isNaN(time)) {
    return null;
  }

  return publishedDateFormat.format(new Date(time));
}

export function postKinds(posts: { kind: string }[]): string[] {
  return Array.from(new Set(posts.map((post) => post.kind))).sort((a, b) => {
    const aIndex = KIND_ORDER.indexOf(a);
    const bIndex = KIND_ORDER.indexOf(b);

    if (aIndex === -1 && bIndex === -1) {
      return a.localeCompare(b);
    }

    if (aIndex === -1) {
      return 1;
    }

    if (bIndex === -1) {
      return -1;
    }

    return aIndex - bIndex;
  });
}

function publishedTime(value: string): number {
  const normalized = value.replace(/([+-]\d{2})(\d{2})$/, '$1:$2');
  const time = Date.parse(normalized);
  return Number.isNaN(time) ? 0 : time;
}

function sortPosts<T extends Pick<ContentPost, 'title' | 'publishedOn'>>(
  posts: T[],
  sort: PostSort,
): T[] {
  const sorted = [...posts];

  if (sort === 'title' || sort === 'title-desc') {
    sorted.sort((a, b) => {
      const byTitle = a.title.localeCompare(b.title, 'en', {
        sensitivity: 'base',
      });
      if (byTitle !== 0) {
        return sort === 'title-desc' ? -byTitle : byTitle;
      }

      return publishedTime(b.publishedOn) - publishedTime(a.publishedOn);
    });
    return sorted;
  }

  sorted.sort(
    (a, b) => publishedTime(b.publishedOn) - publishedTime(a.publishedOn),
  );

  if (sort === 'oldest') {
    sorted.reverse();
  }

  return sorted;
}

export function adjacentPostsByPublishedDate(
  posts: ContentPost[],
  uid: string,
): { previous: ContentPost | null; next: ContentPost | null } {
  const ordered = [...posts].sort(
    (a, b) => publishedTime(b.publishedOn) - publishedTime(a.publishedOn),
  );
  const index = ordered.findIndex((post) => post.uid === uid);

  if (index === -1 || ordered.length < 2) {
    return { previous: null, next: null };
  }

  const previous =
    ordered[(index - 1 + ordered.length) % ordered.length] ?? null;
  const next = ordered[(index + 1) % ordered.length] ?? null;

  if (previous?.uid === next?.uid) {
    return index === 0 ? { previous: null, next } : { previous, next: null };
  }

  return { previous, next };
}

export function postsForListing<
  T extends Pick<ContentPost, 'kind' | 'title' | 'publishedOn'>,
>(
  posts: T[],
  query: { kind?: string | null; sort?: string | null },
): {
  posts: T[];
  kinds: string[];
  kind: string | null;
  sort: PostSort;
} {
  const kinds = postKinds(posts);
  const kind = query.kind && kinds.includes(query.kind) ? query.kind : null;
  const sort = parsePostSort(query.sort);
  const filtered = kind ? posts.filter((post) => post.kind === kind) : posts;

  return {
    posts: sortPosts(filtered, sort),
    kinds,
    kind,
    sort,
  };
}
