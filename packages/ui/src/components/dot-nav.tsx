import type { ButtonHTMLAttributes, ComponentProps } from 'react';

import { cn } from '@workspace/ui/lib/utils';

type DotProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  selected?: boolean;
};

function Dot({
  selected = false,
  className,
  type = 'button',
  ...props
}: DotProps) {
  return (
    <button
      type={type}
      data-slot="dot"
      data-selected={selected ? true : undefined}
      aria-current={selected ? 'true' : undefined}
      className={cn(
        'bg-secondary data-[selected=true]:bg-foreground size-2 rounded-full',
        className,
      )}
      {...props}
    />
  );
}

type DotNavProps = ComponentProps<'div'>;

function DotNav({ className, ...props }: DotNavProps) {
  return (
    <div
      data-slot="dot-nav"
      role="group"
      className={cn('flex justify-center gap-2', className)}
      {...props}
    />
  );
}

export { Dot, DotNav };
export type { DotNavProps, DotProps };
