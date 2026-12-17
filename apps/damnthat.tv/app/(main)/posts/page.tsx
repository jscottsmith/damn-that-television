import { Prose } from '@workspace/ui/components/typography/prose';
import { ArrowRightIcon } from '@heroicons/react/24/outline';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ContentImage } from '@/components/content-image';
import { pageTitle } from '@/constants/app';
import { PostedIn } from './component/posted-in';
import { PostsHeader } from './component/posts-header';
import Tags from './component/tags';
import { SurfaceInteractiveSimple } from '@/components/surface-interactive';
import {
  contentImageDimensions,
  defaultContentRoot,
} from '../../../lib/content/images';
import { getPosts } from '../../../lib/content/read';
import { renderContentMdx } from '../../../lib/content/render';
import type { ContentPost } from '../../../lib/content/types';
import { postsForListing } from './posts-query';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: pageTitle('Projects, Articles & More'),
};

function imageSize(src: string) {
  return contentImageDimensions(src) ?? { width: 1200, height: 1200 };
}

export async function PostsIndex({ posts }: { posts: ContentPost[] }) {
  const items = await Promise.all(
    posts.map(async (post) => ({
      post,
      description: post.description
        ? await renderContentMdx(post.description, {
            contentRoot: defaultContentRoot(),
            directory: post.directory,
            prose: false,
          })
        : null,
    })),
  );

  return (
    <nav>
      <ul className="space-y-2 md:space-y-4">
        {items.map(({ post, description }) => {
          const thumb = imageSize(post.thumb);

          return (
            <li key={post.uid} className="text-xl font-light">
              <SurfaceInteractiveSimple asChild>
                <Link
                  href={`/posts/${post.uid}`}
                  className="-m-2 flex flex-row flex-wrap items-center gap-2 p-2 md:gap-4 lg:flex-nowrap"
                >
                  <div className="bg-muted flex aspect-square w-48 shrink-0 items-center justify-center rounded-md">
                    {post.thumb ? (
                      <ContentImage
                        src={post.thumb}
                        alt={post.heroAlt || post.title}
                        width={thumb.width}
                        height={thumb.height}
                        className="aspect-square w-48 shrink-0 rounded-md object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="flex w-full grow items-center">
                    <div className="grow">
                      <h2 className="text-xl font-medium md:text-2xl">
                        {post.title}
                      </h2>
                      {description ? (
                        <Prose className="prose-md md:prose-lg text-pretty">
                          {description}
                        </Prose>
                      ) : null}
                      <div className="mt-3 flex flex-col items-start gap-2">
                        <PostedIn kind={post.kind} />
                        {post.tags.length > 0 ? (
                          <Tags tags={post.tags} />
                        ) : null}
                      </div>
                    </div>
                    <ArrowRightIcon className="text-muted-foreground mr-2 h-6 w-6 shrink-0 transition-transform duration-300 group-hover:translate-x-2" />
                  </div>
                </Link>
              </SurfaceInteractiveSimple>
            </li>
          );
        })}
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
    <>
      <PostsHeader
        kinds={listing.kinds}
        kind={listing.kind}
        sort={listing.sort}
      />
      {listing.posts.length === 0 ? (
        <p className="text-muted-foreground text-sm">No posts in this kind.</p>
      ) : (
        <PostsIndex posts={listing.posts} />
      )}
    </>
  );
}
