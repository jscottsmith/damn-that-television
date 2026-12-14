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
import Credit from './credit';
import { PostedIn } from './posted-in';

function imageSize(src: string) {
  return contentImageDimensions(src) ?? { width: 1200, height: 1200 };
}

export async function PostCard({
  post,
  sort = 'newest',
  size = 'default',
  postedIn = true,
  as = 'li',
}: {
  post: ContentPost;
  sort?: PostSort;
  size?: 'default' | 'sm';
  postedIn?: boolean;
  as?: 'li' | 'div';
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
  const Root = as;

  return (
    <Root
      data-size={size}
      className="group/post text-xl font-light data-[size=sm]:text-base"
    >
      <SurfaceInteractiveSimple asChild>
        <div className="group relative -m-2 flex flex-row flex-wrap items-center gap-4 p-2 group-data-[size=sm]/post:flex-col group-data-[size=sm]/post:items-stretch group-data-[size=sm]/post:gap-3 lg:group-data-[size=default]/post:flex-nowrap">
          <Link
            href={`/posts/${post.uid}`}
            aria-labelledby={titleId}
            className="absolute inset-0 rounded-md"
          />
          <div className="bg-muted flex aspect-square w-48 shrink-0 items-center justify-center rounded-md group-data-[size=sm]/post:w-24 md:group-data-[size=sm]/post:w-28">
            {post.thumb ? (
              <ContentImage
                src={post.thumb}
                alt={post.heroAlt || post.title}
                width={thumb.width}
                height={thumb.height}
                className="aspect-square w-48 shrink-0 rounded-md object-cover group-data-[size=sm]/post:w-24 md:group-data-[size=sm]/post:w-28"
              />
            ) : null}
          </div>
          <div className="flex w-full min-w-0 grow items-center gap-2">
            <div className="min-w-0 grow">
              <h2
                id={titleId}
                className="mb-2 text-xl font-medium group-data-[size=sm]/post:text-lg md:text-2xl md:group-data-[size=sm]/post:text-xl"
              >
                {post.title}
              </h2>
              {description ? (
                <Prose
                  className={
                    size === 'sm'
                      ? 'prose-sm line-clamp-2 text-pretty break-words [&>*]:my-0 [&>*]:inline [&>*+*]:ml-1'
                      : 'prose-md text-pretty'
                  }
                >
                  {description}
                </Prose>
              ) : null}
              <Credit
                role={post.role}
                company={post.company}
                className="text-muted-foreground mt-3 text-sm"
              />
              {postedIn ? (
                <PostedIn
                  className="mt-3"
                  kind={post.kind}
                  publishedOn={post.publishedOn}
                  href={postsListingHref({ kind: post.kind, sort })}
                />
              ) : null}
            </div>
            <ArrowRightIcon className="text-muted-foreground mr-2 h-6 w-6 shrink-0 self-center transition-transform duration-300 group-hover:translate-x-2 group-data-[size=sm]/post:h-5 group-data-[size=sm]/post:w-5" />
          </div>
        </div>
      </SurfaceInteractiveSimple>
    </Root>
  );
}
