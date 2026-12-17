import { Prose } from '@workspace/ui/components/typography/prose';
import { cn } from '@workspace/ui/lib/utils';
import Link from 'next/link';
import { formatPublishedOn, kindName } from '../posts-query';

export function PostedIn({
  kind,
  href,
  publishedOn,
  className,
}: {
  kind: string;
  href?: string;
  publishedOn?: string;
  className?: string;
}) {
  const name = kindName(kind);
  const date = publishedOn ? formatPublishedOn(publishedOn) : null;

  return (
    <Prose
      className={cn('prose-sm text-muted-foreground [&_p]:my-0', className)}
    >
      <p data-kind={kind}>
        Posted in{' '}
        {href ? (
          <Link href={href} className="relative z-10">
            {name}
          </Link>
        ) : (
          name
        )}
        {date ? (
          <>
            {' '}
            on <time dateTime={publishedOn}>{date}</time>
          </>
        ) : null}
        .
      </p>
    </Prose>
  );
}
