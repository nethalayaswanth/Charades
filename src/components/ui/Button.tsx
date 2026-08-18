import React from 'react';
import { cn } from '../../lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'icon' | 'ghost';
  size?: 'default' | 'sm' | 'lg' | 'icon';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'default', ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center whitespace-nowrap rounded-full font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]',
          {
            'bg-[var(--primary)] text-[var(--primary-foreground)] hover:bg-[#ffc34d]': variant === 'primary',
            'bg-[var(--secondary)] text-[var(--secondary-foreground)] border border-[var(--border)] hover:bg-[#20242c]': variant === 'secondary',
            'bg-transparent text-[var(--foreground)] hover:bg-[var(--secondary)]': variant === 'ghost',
            'bg-transparent text-[var(--foreground)] hover:bg-[var(--secondary)] p-0': variant === 'icon',
            'h-14 px-8 text-[18px]': size === 'default',
            'h-10 px-4 text-[15px]': size === 'sm',
            'h-16 px-10 text-[20px]': size === 'lg',
            'h-12 w-12': size === 'icon',
          },
          className
        )}
        {...props}
      />
    );
  }
);

Button.displayName = 'Button';
