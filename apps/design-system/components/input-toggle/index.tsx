import { type InputHTMLAttributes, forwardRef } from 'react';
import { clsx } from 'cn';

type InputToggleProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
};

function InputToggleUI({ label, ...props }: InputToggleProps, ref) {
  return (
    <label className="relative inline-flex cursor-pointer items-center overflow-hidden">
      <input type="checkbox" className="peer sr-only" ref={ref} {...props} />
      <div
        className={clsx(
          // sizing
          'h-11 w-20 rounded-full after:rounded-full',
          'after:left-[4px] after:top-[4px] after:h-9 after:w-9 after:border-0 after:shadow-foreground dark:after:shadow-background',
          // default
          'bg-border transition-colors duration-500 hover:bg-muted-foreground/40',
          'dark:bg-secondary dark:hover:bg-muted',
          // checked
          'peer-checked:bg-club-600 peer-checked:hover:bg-club peer peer-checked:after:translate-x-full',
          // focus
          // 'peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-club-300 dark:peer-focus:ring-club-800',
          // circle
          'after:absolute after:bg-white after:transition-all',
          'hover:after:shadow-hard-xs hover:after:-translate-x-0.5 hover:after:-translate-y-0.5',
        )}
      ></div>
      <span className="font-poppins text-foreground ml-3 text-base font-bold">
        {label}
      </span>
    </label>
  );
}

export const InputToggle = forwardRef(InputToggleUI);
