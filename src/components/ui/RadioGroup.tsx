import React from 'react';
import { RadioGroup as BaseRadioGroup, Radio as BaseRadio } from '@base-ui/react';
import { cn } from '../../lib/utils';

export const RadioGroup = React.forwardRef<
  React.ElementRef<typeof BaseRadioGroup>,
  React.ComponentPropsWithoutRef<typeof BaseRadioGroup>
>(({ className, ...props }, ref) => {
  return (
    <BaseRadioGroup
      className={cn('grid gap-4', className)}
      {...props}
      ref={ref}
    />
  );
});
RadioGroup.displayName = 'RadioGroup';

export const RadioGroupItem = React.forwardRef<
  React.ElementRef<typeof BaseRadio.Root>,
  React.ComponentPropsWithoutRef<typeof BaseRadio.Root>
>(({ className, children, ...props }, ref) => {
  return (
    <BaseRadio.Root
      ref={ref}
      className={cn(
        'relative group flex cursor-pointer rounded-[20px] border border-[var(--border)] bg-[var(--card)] p-4 text-[var(--foreground)] transition-all hover:bg-[var(--secondary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        'data-[state=checked]:border-[var(--primary)] data-[state=checked]:bg-[var(--primary)]/10',
        className
      )}
      {...props}
    >
      <div className="flex w-full items-center gap-4 pointer-events-none">
        <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[var(--muted-foreground)] group-data-[state=checked]:border-[var(--primary)] text-[var(--primary)]">
          <BaseRadio.Indicator className="flex items-center justify-center">
            <div className="h-2.5 w-2.5 rounded-full bg-current" />
          </BaseRadio.Indicator>
        </div>
        <div className="flex-1">{children}</div>
      </div>
    </BaseRadio.Root>
  );
});
RadioGroupItem.displayName = 'RadioGroupItem';
