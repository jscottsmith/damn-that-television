import Link from 'next/link';
import { EyeMan } from '@workspace/ui/components/eye-button';
import { cn } from '@workspace/ui/lib/utils';
import { ROUTE_HOME } from '@/constants/routes.constants';

export function HomeEyeButton(props: { className?: string }) {
  return (
    <Link
      href={ROUTE_HOME}
      className={cn(
        'group/eye-man inline-flex h-16 w-16 items-center justify-center px-2.5',
        'bg-secondary text-secondary-foreground shadow-primary',
        'transition-all duration-200',
        'hover:bg-cream dark:hover:bg-club',
        'hover:shadow-hard-sm hover:-translate-x-1 hover:-translate-y-1',
        'focus:shadow-hard-sm focus:-translate-x-1 focus:-translate-y-1',
        'active:duration-100 hover:active:translate-x-0 hover:active:translate-y-0 hover:active:shadow-none',
        props.className,
      )}
    >
      <span className="sr-only">Go Home</span>
      <EyeMan className="h-full w-full" />
    </Link>
  );
}
