import { Prose } from '@workspace/ui/components/typography/prose';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ContentImage } from '@/components/content-image';
import { pageTitle } from '@/constants/app';
import Credit from '../component/credit';
import { PostedIn } from '../component/posted-in';
import Tags from '../component/tags';
import { postsListingHref } from '../posts-query';
import {
  contentImageDimensions,
  defaultContentRoot,
} from '../../../../lib/content/images';
import { getPost, getPosts } from '../../../../lib/content/read';
import { renderContentMdx } from '../../../../lib/content/render';
import type { ContentPost } from '../../../../lib/content/types';
import { PostBackLink } from './back-link';

interface PageProps {
  params: Promise<{ uid: string }>;
}

export const dynamic = 'force-dynamic';
export const dynamicParams = false;

export function generateStaticParams() {
  return getPosts().map((post) => ({ uid: post.uid }));
}

function imageSize(src: string) {
  return contentImageDimensions(src) ?? { width: 1200, height: 800 };
}

export function postOrNotFound(post: ContentPost | null): ContentPost {
  if (!post) {
    notFound();
  }

  return post;
}

export function buildPostMetadata(post: ContentPost): Metadata {
  const title = post.metaTitle || post.title;
  const description = post.metaDescription || post.description || undefined;
  const size = post.metaImage ? imageSize(post.metaImage) : null;
  const images = post.metaImage
    ? [
        {
          url: post.metaImage,
          width: size?.width,
          height: size?.height,
          alt: post.heroAlt || title,
        },
      ]
    : undefined;

  return {
    title: pageTitle(title),
    description,
    openGraph: {
      title: pageTitle(title),
      description,
      images,
    },
  };
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { uid } = await params;
  return buildPostMetadata(postOrNotFound(getPost(uid)));
}

export async function PostArticle({ post }: { post: ContentPost }) {
  const contentRoot = defaultContentRoot();
  const body = await renderContentMdx(post.body, {
    contentRoot,
    directory: post.directory,
    prose: false,
    contentBody: true,
  });
  const description = post.description
    ? await renderContentMdx(post.description, {
        contentRoot,
        directory: post.directory,
        prose: false,
      })
    : null;
  const hero = imageSize(post.hero);

  return (
    <>
      <nav className="sticky top-2 z-40 mb-3 w-fit md:mb-6 xl:mb-8">
        <PostBackLink />
      </nav>
      <header className="mb-8 xl:mb-12">
        {post.hero && post.kind !== 'sketch' ? (
          <ContentImage
            src={post.hero}
            alt={post.heroAlt || post.title}
            width={hero.width}
            height={hero.height}
            className="h-auto w-full rounded-lg"
            priority
          />
        ) : null}
        <div className="my-8 xl:my-12">
          <h1 className="font-futura text-foreground text-center text-4xl font-medium text-balance md:text-6xl">
            {post.title}
          </h1>
          {description ? (
            <Prose className="prose-md mx-auto mt-3 mb-8 text-center text-balance">
              {description}
            </Prose>
          ) : null}
          <Credit
            role={post.role}
            company={post.company}
            companyHref={post.companyHref}
            className="text-muted-foreground mt-4 text-center text-balance"
          />
          <div className="mt-4 flex w-full flex-wrap items-center justify-center gap-3 *:mx-auto">
            <PostedIn
              kind={post.kind}
              publishedOn={post.publishedOn}
              href={postsListingHref({ kind: post.kind })}
              className="text-center"
            />
            {post.tags.length > 0 ? (
              <Tags tags={post.tags} size="sm" className="justify-center" />
            ) : null}
          </div>
        </div>
        <hr />
      </header>
      {body}
    </>
  );
}

export default async function Page({ params }: PageProps) {
  const { uid } = await params;
  return <PostArticle post={postOrNotFound(getPost(uid))} />;
}
