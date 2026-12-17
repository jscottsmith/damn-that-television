import { cva, type VariantProps } from 'class-variance-authority';
import { type ComponentProps } from 'react';

import { cn } from '@workspace/ui/lib/utils';

const badgeVariants = cva('inline-block rounded-md font-medium', {
  variants: {
    variant: {
      default: 'bg-muted text-foreground',
      outline: 'border border-border bg-transparent text-foreground',
      primary: 'border-none bg-soft-pink-400 text-foreground dark:bg-club-800',
    },
    size: {
      sm: 'px-1.5 py-px text-xs leading-4',
      default: 'px-2 py-0.5 text-xs md:text-sm',
      lg: 'px-3 py-1 text-xs md:text-sm',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'default',
  },
});

type BadgeProps = ComponentProps<'span'> & VariantProps<typeof badgeVariants>;

function Badge({ className, variant, size, ...props }: BadgeProps) {
  return (
    <span
      data-slot="badge"
      data-size={size ?? 'default'}
      data-variant={variant ?? 'default'}
      className={cn(badgeVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
