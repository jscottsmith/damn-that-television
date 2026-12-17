import type { Metadata } from 'next';
import { pageTitle } from '@/constants/app';
import { getPosts } from '../../../lib/content/read';
import type { ContentPost } from '../../../lib/content/types';
import { PostCard } from './component/post-card';
import { PostSheet } from './component/post-sheet';
import { PostsHeader } from './component/posts-header';
import { postsForListing, type PostSort } from './posts-query';

export const dynamic = 'force-dynamic';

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

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ kind?: string; sort?: string }>;
}) {
  const query = await searchParams;
  const listing = postsForListing(getPosts(), query);

  return (
    <PostSheet>
      <PostsHeader
        kinds={listing.kinds}
        kind={listing.kind}
        sort={listing.sort}
      />
      {listing.posts.length === 0 ? (
        <p className="text-muted-foreground text-sm">No posts in this kind.</p>
      ) : (
        <PostsIndex posts={listing.posts} sort={listing.sort} />
      )}
    </PostSheet>
  );
}
