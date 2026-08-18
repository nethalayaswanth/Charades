import React from 'react';
import { Drawer as BaseDrawer } from '@base-ui/react';
import { cn } from '../../lib/utils';

export const Drawer = BaseDrawer.Root;
export const DrawerTrigger = BaseDrawer.Trigger;
export const DrawerClose = BaseDrawer.Close;
export const DrawerPortal = BaseDrawer.Portal;

export const DrawerOverlay = React.forwardRef<
  React.ElementRef<typeof BaseDrawer.Backdrop>,
  React.ComponentPropsWithoutRef<typeof BaseDrawer.Backdrop>
>(({ className, ...props }, ref) => (
  <BaseDrawer.Backdrop
    ref={ref}
    className={cn(
      'fixed inset-0 z-50 bg-black/80 transition-opacity duration-300 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0',
      className
    )}
    {...props}
  />
));
DrawerOverlay.displayName = 'DrawerOverlay';

export const DrawerContent = React.forwardRef<
  React.ElementRef<typeof BaseDrawer.Popup>,
  React.ComponentPropsWithoutRef<typeof BaseDrawer.Popup>
>(({ className, children, ...props }, ref) => (
  <DrawerPortal>
    <DrawerOverlay />
    <BaseDrawer.Viewport>
      <BaseDrawer.Popup
        ref={ref}
        className={cn(
          'fixed inset-x-0 bottom-0 z-50 mt-24 flex h-auto flex-col rounded-t-[20px] bg-[var(--popover)] border border-[var(--border)] max-h-[90vh] outline-none',
          'transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] data-[starting-style]:translate-y-full data-[ending-style]:translate-y-full',
          className
        )}
        {...props}
      >
        <div className="mx-auto mt-4 h-1.5 w-12 rounded-full bg-[var(--muted)]" />
        {children}
      </BaseDrawer.Popup>
    </BaseDrawer.Viewport>
  </DrawerPortal>
));
DrawerContent.displayName = 'DrawerContent';

export const DrawerHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('grid gap-1.5 p-4 text-center sm:text-left', className)} {...props} />
);
DrawerHeader.displayName = 'DrawerHeader';

export const DrawerFooter = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('mt-auto flex flex-col gap-2 p-4', className)} {...props} />
);
DrawerFooter.displayName = 'DrawerFooter';

export const DrawerTitle = React.forwardRef<
  React.ElementRef<typeof BaseDrawer.Title>,
  React.ComponentPropsWithoutRef<typeof BaseDrawer.Title>
>(({ className, ...props }, ref) => (
  <BaseDrawer.Title
    ref={ref}
    className={cn('text-[20px] font-bold leading-none tracking-tight text-[var(--foreground)]', className)}
    {...props}
  />
));
DrawerTitle.displayName = 'DrawerTitle';

export const DrawerDescription = React.forwardRef<
  React.ElementRef<typeof BaseDrawer.Description>,
  React.ComponentPropsWithoutRef<typeof BaseDrawer.Description>
>(({ className, ...props }, ref) => (
  <BaseDrawer.Description
    ref={ref}
    className={cn('text-[15px] text-[var(--muted-foreground)]', className)}
    {...props}
  />
));
DrawerDescription.displayName = 'DrawerDescription';
