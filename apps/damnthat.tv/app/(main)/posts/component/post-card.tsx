import { Prose } from '@workspace/ui/components/typography/prose';
import { ArrowRightIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';
import { ContentImage } from '@/components/content-image';
import { SurfaceInteractiveSimple } from '@/components/surface-interactive';
import {
  contentImageDimensions,
  defaultContentRoot,
} from '../../../../lib/content/images';
import { renderContentMdx } from '../../../../lib/content/render';
import type { ContentPost } from '../../../../lib/content/types';
import { postsListingHref, type PostSort } from '../posts-query';
import { PostedIn } from './posted-in';

function imageSize(src: string) {
  return contentImageDimensions(src) ?? { width: 1200, height: 1200 };
}

export async function PostCard({
  post,
  sort = 'newest',
}: {
  post: ContentPost;
  sort?: PostSort;
}) {
  const description = post.description
    ? await renderContentMdx(post.description, {
        contentRoot: defaultContentRoot(),
        directory: post.directory,
        prose: false,
      })
    : null;
  const thumb = imageSize(post.thumb);

  const titleId = `post-${post.uid}-title`;

  return (
    <li className="text-xl font-light">
      <SurfaceInteractiveSimple asChild>
        <div className="group relative -m-2 flex flex-row flex-wrap items-center gap-4 p-2 lg:flex-nowrap">
          <Link
            href={`/posts/${post.uid}`}
            aria-labelledby={titleId}
            className="absolute inset-0 rounded-md"
          />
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
          <div className="flex w-full min-w-0 grow items-center gap-2">
            <div className="min-w-0 grow">
              <h2 id={titleId} className="mb-2 text-xl font-medium md:text-2xl">
                {post.title}
              </h2>
              {description ? (
                <Prose className="prose-md text-pretty">{description}</Prose>
              ) : null}
              <PostedIn
                className="mt-3"
                kind={post.kind}
                publishedOn={post.publishedOn}
                href={postsListingHref({ kind: post.kind, sort })}
              />
            </div>
            <ArrowRightIcon className="text-muted-foreground mr-2 h-6 w-6 shrink-0 transition-transform duration-300 group-hover:translate-x-2" />
          </div>
        </div>
      </SurfaceInteractiveSimple>
    </li>
  );
}
