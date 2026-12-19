'use client';

import { useSearchParams } from 'next/navigation';
import { Fragment, type ReactNode } from 'react';
import { postsForListing, type PostSort } from '../posts-query';
import { PostsHeader } from './posts-header';

export type PostsListingItem = {
  uid: string;
  kind: string;
  title: string;
  publishedOn: string;
  card: ReactNode;
};

export function PostsListingFrame({
  kinds,
  kind,
  sort,
  items,
}: {
  kinds: string[];
  kind: string | null;
  sort: PostSort;
  items: PostsListingItem[];
}) {
  return (
    <>
      <PostsHeader kinds={kinds} kind={kind} sort={sort} />
      {items.length === 0 ? (
        <p className="text-muted-foreground text-sm">No posts in this kind.</p>
      ) : (
        <nav>
          <ul className="space-y-2 md:space-y-4">
            {items.map((item) => (
              <Fragment key={item.uid}>{item.card}</Fragment>
            ))}
          </ul>
        </nav>
      )}
    </>
  );
}

export function PostsListing({
  items,
  kinds,
}: {
  items: PostsListingItem[];
  kinds: string[];
}) {
  const searchParams = useSearchParams();
  const listing = postsForListing(items, {
    kind: searchParams.get('kind'),
    sort: searchParams.get('sort'),
  });

  return (
    <PostsListingFrame
      kinds={kinds}
      kind={listing.kind}
      sort={listing.sort}
      items={listing.posts}
    />
  );
}
