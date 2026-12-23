import Link from 'next/link';
import { EyeMan } from '@workspace/ui/components/eye-button';
import { SurfaceInteractive } from '@/components/surface-interactive';
import { ROUTE_HOME } from '@/constants/routes.constants';
import { clsx } from 'cn';

export function HomeLink(props: { className?: string }) {
  return (
    <SurfaceInteractive asChild>
      <Link
        href={ROUTE_HOME}
        className={clsx(
          'group/eye-man flex h-16 w-16 items-center justify-center rounded-full p-3.5',
          'text-deep hover:text-club dark:text-miami transition-colors duration-150',
          props.className,
        )}
      >
        <span className="sr-only">Go Home</span>
        <div className="w-full">
          <EyeMan />
        </div>
      </Link>
    </SurfaceInteractive>
  );
}
