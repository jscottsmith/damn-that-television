import { cn } from '@workspace/ui/lib/utils';

type GradientProps = {
  id: string;
  from: string;
  to: string;
  label?: string;
  className?: string;
};

function Gradient({ id, from, to, label, className }: GradientProps) {
  return (
    <svg
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      viewBox="0 0 16 9"
      preserveAspectRatio="none"
      className={cn('block aspect-video h-auto w-full', className)}
    >
      {label ? <title>{label}</title> : null}
      <defs>
        <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={from} />
          <stop offset="100%" stopColor={to} />
        </linearGradient>
      </defs>
      <rect width="16" height="9" fill={`url(#${id})`} />
    </svg>
  );
}

export { Gradient };
export type { GradientProps };
