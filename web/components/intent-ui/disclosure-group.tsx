'use client';

import { use } from 'react';
import { Button, type ButtonProps } from 'react-aria-components/Button';
import {
  type DisclosureProps,
  Disclosure as PrimitiveDisclosure,
} from 'react-aria-components/Disclosure';
import type {
  DisclosureGroupProps,
  DisclosurePanelProps,
} from 'react-aria-components/DisclosureGroup';
import {
  DisclosureStateContext,
  DisclosureGroup as PrimitiveDisclosureGroup,
  DisclosurePanel as PrimitiveDisclosurePanel,
} from 'react-aria-components/DisclosureGroup';
import { Heading } from 'react-aria-components/Heading';
import { composeRenderProps } from 'react-aria-components/composeRenderProps';
import { cn, twJoin } from 'cn';
import { cx } from './primitive';

export function DisclosureGroup({ className, ...props }: DisclosureGroupProps) {
  return (
    <PrimitiveDisclosureGroup
      className={cx(
        [
          '[--disclosure-gutter-x:--spacing(4)]',
          '[--disclosure-radius:var(--radius-lg)]',
          '[--disclosure-collapsed-border:var(--color-border)]',
          '[--disclosure-expanded-border:var(--color-muted-foreground)]/30',
          '[--disclosure-collapsed-bg:var(--color-background)]',
          '[--disclosure-collapsed-foreground:var(--color-muted-foreground)]',
          '[--disclosure-expanded-bg:var(--color-secondary)]/20',
          '[--disclosure-expanded-foreground:var(--color-foreground)]',
          'flex flex-col gap-y-2',
        ],
        className
      )}
      {...props}
    />
  );
}

export function Disclosure({ className, ...props }: DisclosureProps) {
  return (
    <PrimitiveDisclosure
      className={composeRenderProps(className, (className, { isExpanded, isFocusVisibleWithin }) =>
        cn(
          'group/disclosure-item w-full rounded-(--disclosure-radius,--spacing(0)) bg-(--disclosure-collapsed-bg,transparent) inset-ring inset-ring-(--disclosure-collapsed-border,transparent) duration-200',
          (isExpanded || isFocusVisibleWithin) &&
            'bg-(--disclosure-expanded-bg) inset-ring-(--disclosure-expanded-border,transparent)',
          'has-data-hovered:bg-(--disclosure-expanded-bg) has-data-hovered:inset-ring-(--disclosure-expanded-border,transparent)',
          className
        )
      )}
      {...props}
    />
  );
}

export interface DisclosureTriggerProps extends ButtonProps {
  ref?: React.Ref<HTMLButtonElement>;
  triggerIndicator?: boolean;
}

export function DisclosureTrigger({
  ref,
  className,
  triggerIndicator = true,
  ...props
}: DisclosureTriggerProps) {
  const state = use(DisclosureStateContext)!;
  return (
    <Heading>
      <Button
        {...props}
        ref={ref}
        slot="trigger"
        className={cx(
          [
            'relative isolate flex w-full cursor-default items-center justify-between px-(--disclosure-gutter-x,--spacing(0)) py-[calc(var(--disclosure-gutter-x,--spacing(0))-(--spacing(1)))] text-start text-sm/6 font-medium outline-hidden',
            "[&_svg:not([class*='size-'])]:size-5 sm:[&_svg:not([class*='size-'])]:size-4 **:[svg]:shrink-0",
            'disabled:opacity-50',
            state.isExpanded
              ? 'rounded-t-(--disclosure-radius) rounded-b-none text-(--disclosure-expanded-foreground)'
              : 'rounded-(--disclosure-radius) text-(--disclosure-collapsed-foreground) hover:text-(--disclosure-expanded-foreground)',
          ],
          className
        )}
      >
        {(values) => (
          <>
            {typeof props.children === 'function' ? props.children(values) : props.children}
            {triggerIndicator && <DisclosureIndicator />}
          </>
        )}
      </Button>
    </Heading>
  );
}

export function DisclosureIndicator({ className, ...props }: React.ComponentProps<'span'>) {
  return (
    <span
      data-slot="disclosure-indicator"
      className={cn(
        'pointer-events-none relative ms-(--disclosure-gutter-x,--spacing(0)) -me-[calc(var(--disclosure-gutter-x,--spacing(0))-(--spacing(2)))] flex size-6 shrink-0 items-center justify-center [--width:--spacing(2.5)]',
        className
      )}
      {...props}
    >
      <span
        className={twJoin([
          'absolute h-[1.5px] w-(--width) origin-center bg-current transition-transform duration-300',
          'group-expanded/disclosure-item:rotate-0 group-expanded:rotate-0 rotate-90',
        ])}
      />
      <span className="absolute h-[1.5px] w-(--width) origin-center bg-current transition-transform duration-300" />
    </span>
  );
}

export function DisclosurePanel({ className, ...props }: DisclosurePanelProps) {
  return (
    <PrimitiveDisclosurePanel
      data-slot="disclosure-panel"
      className={cx(
        'h-(--disclosure-panel-height) overflow-clip text-sm/6 transition-[height] duration-200',
        className
      )}
    >
      <div
        data-slot="disclosure-panel-content"
        className="justify-start self-stretch px-(--disclosure-gutter-x,--spacing(0)) pt-2 pb-(--disclosure-gutter-x,--spacing(0)) text-pretty text-(--disclosure-collapsed-foreground)"
      >
        {props.children}
      </div>
    </PrimitiveDisclosurePanel>
  );
}
