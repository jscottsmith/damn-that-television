import { Prose } from '@workspace/ui/components/typography/prose';
import { cn } from '@workspace/ui/lib/utils';
import Link from 'next/link';
import { kindName } from '../posts-query';

export function PostedIn({
  kind,
  href,
  className,
}: {
  kind: string;
  href?: string;
  className?: string;
}) {
  const name = kindName(kind);

  return (
    <Prose
      className={cn('prose-sm text-muted-foreground [&_p]:my-0', className)}
    >
      <p data-kind={kind}>
        Posted in {href ? <Link href={href}>{name}</Link> : name}.
      </p>
    </Prose>
  );
}
