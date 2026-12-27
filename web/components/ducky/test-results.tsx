'use client';

import Image from 'next/image';
import { CheckIcon, XIcon } from '@phosphor-icons/react/dist/ssr';
import { Badge } from '@/components/intent-ui/badge';
import { Card, CardContent } from '@/components/intent-ui/card';
import type { RunSummary } from '@/lib/runner';
import { cn } from '@/lib/shadcn/utils';

export function TestResults({ run, running }: { run: RunSummary | null; running: boolean }) {
  if (running) {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return (
      <div className="test-run-stage" role="status" aria-live="polite">
        <div className="test-run-orbit">
          {reducedMotion ? (
            <Image
              className="test-run-media"
              src="/ducky-test-poster.webp"
              width={480}
              height={480}
              alt=""
              aria-hidden="true"
              unoptimized
            />
          ) : (
            <Image
              className="test-run-media"
              src="/ducky-test-run.webp"
              width={480}
              height={480}
              alt=""
              aria-hidden="true"
              unoptimized
            />
          )}
        </div>
        <span className="sr-only">Running tests</span>
      </div>
    );
  }
  if (!run) {
    return (
      <p className="text-muted-foreground p-4 text-sm">
        Press <kbd className="bg-muted rounded px-1.5 py-0.5 font-mono text-xs">⌘ ↵</kbd> or say
        &ldquo;run my tests&rdquo;.
      </p>
    );
  }
  if (run.fatalError) {
    return <p className="p-4 font-mono text-sm text-red-500">{run.fatalError}</p>;
  }

  const allPassed = run.passed === run.total;
  return (
    <div className="space-y-2 p-4">
      <p
        className={cn(
          'flex items-center gap-2 text-sm font-semibold',
          allPassed ? 'text-emerald-500' : 'text-red-500'
        )}
      >
        <Badge
          intent={allPassed ? 'success' : 'danger'}
          className={
            allPassed ? 'bg-emerald-500/10 text-emerald-600' : 'bg-red-500/10 text-red-500'
          }
        >
          {run.passed}/{run.total}
        </Badge>
        {allPassed ? 'Accepted 🎉' : 'Not yet'} · {run.passed}/{run.total} tests passed
      </p>
      <div className="grid gap-1.5 font-mono text-sm">
        {run.results.map((r) => (
          <Card
            key={r.index}
            className={cn(
              'rounded-md py-1.5 shadow-none',
              r.passed ? 'bg-emerald-500/10' : 'bg-red-500/10'
            )}
          >
            <CardContent className="flex items-start gap-2 px-2">
              {r.passed ? (
                <CheckIcon weight="bold" className="mt-0.5 size-3.5 shrink-0 text-emerald-500" />
              ) : (
                <XIcon weight="bold" className="mt-0.5 size-3.5 shrink-0 text-red-500" />
              )}
              <div className="min-w-0 break-all">
                <span className="text-muted-foreground">({r.input})</span>
                {!r.passed && (
                  <div>
                    expected <b>{r.expected}</b>, got{' '}
                    <b>{r.error ? `error: ${r.error}` : r.actual}</b>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
