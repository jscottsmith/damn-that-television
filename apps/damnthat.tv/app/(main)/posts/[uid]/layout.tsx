import type { ReactNode } from 'react';
import { getPosts } from '../../../../lib/content/read';
import { AdjacentPostsReveal } from '../component/adjacent-posts-reveal';
import { PostSheet } from '../component/post-sheet';
import { adjacentPostsByPublishedDate } from '../posts-query';

export async function PostDetailFrame({
  uid,
  children,
}: {
  uid: string;
  children: ReactNode;
}) {
  const { previous, next } = adjacentPostsByPublishedDate(getPosts(), uid);

  return (
    <div className="relative overflow-clip">
      <PostSheet className="relative z-1">{children}</PostSheet>
      {previous || next ? await AdjacentPostsReveal({ previous, next }) : null}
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
