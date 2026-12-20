import React, { HTMLAttributes, PropsWithChildren } from 'react';
import { SlotComponent, SlotComponentProps } from './slot';
import { clsx } from 'cn';

type CardProps = PropsWithChildren<HTMLAttributes<HTMLDivElement>>;

export function Card({ className, ...props }: CardProps) {
  return (
    <div
      className={clsx(
        className,
        // text-color controls shadow color
        'bg-card rounded-2xl shadow-hard shadow-foreground dark:shadow-background',
      )}
      {...props}
    >
      {props.children}
    </div>
  );
}

export function CardPadding({
  children,
  className,
  ...props
}: SlotComponentProps) {
  return (
    <SlotComponent className={clsx(className, 'p-3 md:p-6 lg:p-8')} {...props}>
      {children}
    </SlotComponent>
  );
}
