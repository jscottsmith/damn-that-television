import { Suspense, type ReactNode } from 'react';
import { getPosts } from '../../../../lib/content/read';
import { AdjacentPostsReveal } from '../component/adjacent-posts-reveal';
import { PostSheet } from '../component/post-sheet';
import { adjacentPostsByPublishedDate } from '../posts-query';

async function AdjacentPosts({ uid }: { uid: string }) {
  const { previous, next } = adjacentPostsByPublishedDate(getPosts(), uid);

  if (!previous && !next) {
    return null;
  }

  return <AdjacentPostsReveal previous={previous} next={next} />;
}

export function PostDetailFrame({
  uid,
  children,
}: {
  uid: string;
  children: ReactNode;
}) {
  return (
    <div className="relative">
      <PostSheet className="relative z-1">{children}</PostSheet>
      <Suspense fallback={null}>
        <AdjacentPosts uid={uid} />
      </Suspense>
    </div>
  );
}

export default async function Layout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ uid: string }>;
}) {
  const { uid } = await params;
  return PostDetailFrame({ uid, children });
}
