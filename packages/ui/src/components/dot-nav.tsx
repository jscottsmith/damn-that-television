import type { ButtonHTMLAttributes } from 'react';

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

type DotNavProps = {
  count: number;
  selectedIndex: number;
  onSelect: (index: number) => void;
  className?: string;
  getLabel?: (index: number) => string;
};

function DotNav({
  count,
  selectedIndex,
  onSelect,
  className,
  getLabel = (index) => `Go to slide ${index + 1}`,
}: DotNavProps) {
  if (count <= 0) {
    return null;
  }

  return (
    <div
      data-slot="dot-nav"
      role="group"
      className={cn('flex justify-center gap-2', className)}
    >
      {Array.from({ length: count }, (_, index) => (
        <Dot
          key={index}
          selected={index === selectedIndex}
          aria-label={getLabel(index)}
          onClick={() => onSelect(index)}
        />
      ))}
    </div>
  );
}

export { Dot, DotNav };
export type { DotNavProps, DotProps };
