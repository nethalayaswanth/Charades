import React from 'react';
import { Toggle } from '@base-ui/react';
import { cn } from '../../lib/utils';

export interface ChipProps extends React.ComponentPropsWithoutRef<typeof Toggle> {}

export const Chip = React.forwardRef<HTMLButtonElement, ChipProps>(
  ({ className, ...props }, ref) => (
    <Toggle
      ref={ref}
      className={cn(
        'px-[16px] py-[11px] text-[12px] leading-[16px] rounded-full whitespace-nowrap font-medium transition-colors cursor-pointer',
        'bg-[var(--secondary)] text-[var(--foreground)]',
        'data-pressed:bg-[var(--foreground)] data-pressed:text-[var(--background)]',
        className
      )}
      {...props}
    />
  )
);

Chip.displayName = 'Chip';
