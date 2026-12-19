import type { Metadata } from 'next';
import { Suspense } from 'react';
import { pageTitle } from '@/constants/app';
import { getPosts } from '../../../lib/content/read';
import type { ContentPost } from '../../../lib/content/types';
import { PostCard } from './component/post-card';
import {
  PostsListing,
  PostsListingFrame,
  type PostsListingItem,
} from './component/posts-listing';
import { PostSheet } from './component/post-sheet';
import { postKinds, postsForListing, type PostSort } from './posts-query';

export const metadata: Metadata = {
  title: pageTitle('Projects, Articles & More'),
};

export function PostsIndex({
  posts,
  sort = 'newest',
}: {
  posts: ContentPost[];
  sort?: PostSort;
}) {
  return (
    <nav>
      <ul className="space-y-2 md:space-y-4">
        {posts.map((post) => (
          <PostCard key={post.uid} post={post} sort={sort} />
        ))}
      </ul>
    </nav>
  );
}

async function listingItems(posts: ContentPost[]): Promise<PostsListingItem[]> {
  return Promise.all(
    posts.map(async (post) => ({
      uid: post.uid,
      kind: post.kind,
      title: post.title,
      publishedOn: post.publishedOn,
      card: await PostCard({ post }),
    })),
  );
}

export default async function Page() {
  const posts = getPosts();
  const items = await listingItems(posts);
  const listing = postsForListing(items, {});

  return (
    <PostSheet>
      <Suspense
        fallback={
          <PostsListingFrame
            kinds={listing.kinds}
            kind={listing.kind}
            sort={listing.sort}
            items={listing.posts}
          />
        }
      >
        <PostsListing items={items} kinds={postKinds(posts)} />
      </Suspense>
    </PostSheet>
  );
}
