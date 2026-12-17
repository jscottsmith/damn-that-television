import { Badge } from '@workspace/ui/components/badge';
import { cn } from '@workspace/ui/lib/utils';

export default function Tags({
  tags,
  size = 'default',
  className,
}: {
  tags: string[];
  size?: 'sm' | 'default' | 'lg';
  className?: string;
}) {
  return (
    <ul
      aria-label="Tags"
      className={cn(
        'flex max-w-full flex-wrap',
        size === 'sm' ? 'gap-1' : 'gap-2',
        className,
      )}
    >
      {tags.map((tag) => (
        <li key={tag}>
          <Badge size={size} variant="outline">
            {tag}
          </Badge>
        </li>
      ))}
    </ul>
  );
}
