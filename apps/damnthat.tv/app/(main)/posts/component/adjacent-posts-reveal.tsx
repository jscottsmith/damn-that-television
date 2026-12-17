import { Card } from '@/components/card';
import { Title } from '@workspace/ui/components/typography/title';
import type { ContentPost } from '../../../../lib/content/types';
import { PostCard } from './post-card';

export async function AdjacentPostsReveal({
  previous,
  next,
}: {
  previous: ContentPost | null;
  next: ContentPost | null;
}) {
  const previousCard = previous
    ? await PostCard({ post: previous, size: 'sm', postedIn: false, as: 'div' })
    : null;
  const nextCard = next
    ? await PostCard({ post: next, size: 'sm', postedIn: false, as: 'div' })
    : null;

  return (
    <nav
      aria-label="More posts"
      className="sticky bottom-0 z-0 flex min-h-[50vh] items-center justify-center p-12 md:p-20 xl:p-32"
    >
      <Card className="w-full max-w-5xl">
        <div className="px-4 py-5 md:px-8 md:py-8">
          <Title as="h2" size="md" className="mb-6 text-balance md:mb-8">
            Please sir, may I have some more?
          </Title>
          <ul className="flex flex-col gap-6 md:flex-row md:items-start md:gap-10">
            {previousCard ? (
              <li className="min-w-0 flex-1">{previousCard}</li>
            ) : null}
            {nextCard ? <li className="min-w-0 flex-1">{nextCard}</li> : null}
          </ul>
        </div>
      </Card>
    </nav>
  );
}
