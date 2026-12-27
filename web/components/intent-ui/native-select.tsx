'use client';

// Adapted from Intent UI Native Select (MIT): https://intentui.com/docs/components/pickers/native-select
import { ChevronsUpDownIcon } from 'lucide-react';
import { cn } from '@/lib/shadcn/utils';

export function NativeSelect({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="control" className={cn('relative w-full', className)} {...props} />;
}

export interface NativeSelectContentProps extends React.ComponentProps<'select'> {
  isInvalid?: boolean;
}

export function NativeSelectContent({ className, isInvalid, ...props }: NativeSelectContentProps) {
  return (
    <div data-slot="control" className="relative flex items-center justify-between">
      <select
        data-slot="select"
        aria-invalid={isInvalid ? 'true' : undefined}
        className={cn(
          'border-input bg-background text-foreground block w-full appearance-none rounded-lg border py-2 pr-9 pl-3 text-sm',
          'hover:border-muted-foreground/50 focus:border-ring focus:ring-ring/20 focus:ring-2 focus:outline-none',
          'disabled:bg-muted disabled:opacity-50 dark:scheme-dark',
          className
        )}
        {...props}
      />
      <ChevronsUpDownIcon
        aria-hidden="true"
        className="text-muted-foreground pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2"
      />
    </div>
  );
}
