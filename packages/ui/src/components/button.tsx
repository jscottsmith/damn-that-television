import { cva, type VariantProps } from 'class-variance-authority';
import { type ButtonHTMLAttributes } from 'react';

import { cn } from '@workspace/ui/lib/utils';

type ButtonSize = 'sm' | 'base' | 'md';
type ButtonVariant = 'primary' | 'secondary' | 'destructive' | 'floating';
type ButtonPresentation = 'button' | 'icon';

const buttonVariants = cva(
  [
    'font-bold font-poppins whitespace-nowrap',
    'inline-flex items-center rounded-full',
    'transition-all duration-200',
    'focus:outline-none',
    'disabled:pointer-events-none disabled:opacity-50',
  ],
  {
    variants: {
      variant: {
        primary: 'bg-primary text-primary-foreground shadow-accent',
        secondary: 'bg-secondary text-secondary-foreground shadow-primary',
        destructive: 'bg-destructive text-white hocus:bg-destructive/90',
        floating:
          'pointer-events-auto bg-card/20 text-card-foreground shadow-none backdrop-blur-lg hover:bg-card/60',
      },
      size: {
        sm: "text-sm [&_svg:not([class*='size-'])]:size-4",
        base: "text-base [&_svg:not([class*='size-'])]:size-5",
        md: "text-lg [&_svg:not([class*='size-'])]:size-6",
      },
      presentation: {
        button: '',
        icon: '',
      },
    },
    compoundVariants: [
      {
        variant: ['primary', 'secondary', 'destructive'],
        className:
          'hover:shadow-hard-xs hover:-translate-x-0.5 hover:-translate-y-0.5 focus:shadow-hard-xs focus:-translate-x-0.5 focus:-translate-y-0.5 active:duration-100 hover:active:translate-x-0 hover:active:translate-y-0 hover:active:shadow-none',
      },
      {
        presentation: 'button',
        size: 'sm',
        className: 'py-1 px-2 gap-1',
      },
      {
        presentation: 'button',
        size: 'base',
        className: 'py-2 px-4 gap-2',
      },
      {
        presentation: 'button',
        size: 'md',
        className: 'py-3 px-6 gap-3',
      },
      {
        presentation: 'icon',
        size: 'sm',
        className: 'p-2',
      },
      {
        presentation: 'icon',
        size: 'base',
        className: 'p-3',
      },
      {
        presentation: 'icon',
        size: 'md',
        className: 'p-4',
      },
    ],
    defaultVariants: {
      variant: 'secondary',
      size: 'base',
      presentation: 'button',
    },
  },
);

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants>;

function Button({
  className,
  variant = 'secondary',
  size = 'base',
  presentation = 'button',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      data-slot="button"
      className={cn(buttonVariants({ variant, size, presentation }), className)}
      {...props}
    >
      {children}
    </button>
  );
}

export { Button, buttonVariants };
export type { ButtonPresentation, ButtonProps, ButtonSize, ButtonVariant };
