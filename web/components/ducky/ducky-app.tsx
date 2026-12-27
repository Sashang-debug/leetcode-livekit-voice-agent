'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTheme } from 'next-themes';
import Link from 'next/link';
import { useAgent, useSessionContext } from '@livekit/components-react';
import { PlayIcon } from '@phosphor-icons/react/dist/ssr';
import { ThemeToggle } from '@/components/app/theme-toggle';
import {
  CodeEditor,
  type Highlight,
  type Suggestion,
  applySuggestion,
} from '@/components/ducky/code-editor';
import { MentorPanel } from '@/components/ducky/mentor-panel';
import { ProblemPanel } from '@/components/ducky/problem-panel';
import { TestResults } from '@/components/ducky/test-results';
import { Button as IntentButton } from '@/components/intent-ui/button';
import { NativeSelectContent } from '@/components/intent-ui/native-select';
import { compactRun, sendDuckyEvent, useDuckyBridge } from '@/hooks/useDuckyBridge';
import { PROBLEMS, getProblem } from '@/lib/problems';
import { type RunSummary, runTests } from '@/lib/runner';

const STORAGE_KEY = 'ducky.code.v1';

function loadSaved(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
  } catch {
    return {};
  }
}

function save(codes: Record<string, string>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(codes));
  } catch {
    // Storage can be unavailable (private mode); the editor still works.
  }
}

export function DuckyApp() {
  const session = useSessionContext();
  const agent = useAgent();
  const { resolvedTheme } = useTheme();

  const [problemId, setProblemId] = useState(PROBLEMS[0].id);
  const [codes, setCodes] = useState<Record<string, string>>({});
  const [runs, setRuns] = useState<Record<string, RunSummary>>({});
  const [runningProblemId, setRunningProblemId] = useState<string | null>(null);
  const [cursorLine, setCursorLine] = useState(2);
  const [suggestion, setSuggestion] = useState<Suggestion | null>(null);
  const [highlight, setHighlight] = useState<Highlight | null>(null);
  const [problemsOpen, setProblemsOpen] = useState(true);
  const [mentorOpen, setMentorOpen] = useState(true);

  useEffect(() => setCodes(loadSaved()), []);

  const problem = getProblem(problemId);
  const code = codes[problemId] ?? problem.starterCode;
  const lastRun = runs[problemId] ?? null;
  const solved = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(runs).map(([id, r]) => [id, !r.fatalError && r.passed === r.total])
      ),
    [runs]
  );

  // Refs give RPC handlers the latest state without re-registering them.
  const latest = useRef({ problem, code });
  latest.current = { problem, code };
  const runInFlight = useRef<Promise<RunSummary> | null>(null);

  const setCode = useCallback(
    (value: string) => {
      setCodes((prev) => {
        const next = { ...prev, [problemId]: value };
        save(next);
        return next;
      });
    },
    [problemId]
  );

  const handleRun = useCallback(() => {
    if (runInFlight.current) return runInFlight.current;
    const { problem: p, code: c } = latest.current;
    const task = (async () => {
      setRunningProblemId(p.id);
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const startedAt = Date.now();
      await new Promise((resolve) => setTimeout(resolve, reducedMotion ? 0 : 700));
      const run = await runTests(p, c);
      await new Promise((resolve) =>
        setTimeout(resolve, reducedMotion ? 0 : Math.max(0, 4200 - (Date.now() - startedAt)))
      );
      setRuns((prev) => ({ ...prev, [p.id]: run }));
      sendDuckyEvent(session.room, { type: 'tests_run', problemId: p.id, run: compactRun(run) });
      return run;
    })();
    runInFlight.current = task;
    void task.then(
      () => {
        runInFlight.current = null;
        setRunningProblemId(null);
      },
      () => {
        runInFlight.current = null;
        setRunningProblemId(null);
      }
    );
    return task;
  }, [session.room]);

  const openProblem = useCallback(
    (id: string) => {
      const p = PROBLEMS.find((x) => x.id === id);
      if (!p) return null;
      setProblemId(p.id);
      setSuggestion(null);
      setHighlight(null);
      sendDuckyEvent(session.room, { type: 'problem_opened', problemId: p.id });
      return p.title;
    },
    [session.room]
  );

  const acceptSuggestion = useCallback(() => {
    if (!suggestion) return;
    const result = applySuggestion(latest.current.code, suggestion);
    setCode(result.code);
    setSuggestion(null);
    sendDuckyEvent(session.room, { type: 'suggestion_accepted', code: suggestion.code });
  }, [suggestion, setCode, session.room]);

  useDuckyBridge(
    session.room,
    session.isConnected,
    agent.isConnected,
    { problemId, title: problem.title, code, cursorLine, lastRun: compactRun(lastRun) },
    {
      suggestLine: (line, c) => setSuggestion({ line, code: c }),
      highlightLine: (line, note) => setHighlight({ line, note }),
      clearMarks: () => {
        setSuggestion(null);
        setHighlight(null);
      },
      runTests: handleRun,
      openProblem,
    }
  );

  // Dev-only hooks to rehearse editor marks without an agent:
  // duckyDebug.suggest(2, 'const seen = new Map();'), duckyDebug.highlight(3, 'why here?')
  useEffect(() => {
    if (process.env.NODE_ENV === 'production') return;
    const w = window as unknown as Record<string, unknown>;
    w.duckyDebug = {
      suggest: (line: number, c: string) => setSuggestion({ line, code: c }),
      highlight: (line: number, note: string) => setHighlight({ line, note }),
      clear: () => {
        setSuggestion(null);
        setHighlight(null);
      },
    };
    return () => {
      delete w.duckyDebug;
    };
  }, []);

  // ⌘/Ctrl + Enter runs tests from anywhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        // Capture phase + stopPropagation keeps Monaco from also inserting a line.
        e.preventDefault();
        e.stopPropagation();
        void handleRun();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [handleRun]);

  return (
    <div className="practice-shell bg-background text-foreground grid h-svh grid-rows-[auto_1fr]">
      <header className="practice-header border-border flex items-center gap-3 border-b px-4 py-2.5">
        <Link href="/" className="practice-logo" aria-label="Ducky home">
          <span aria-hidden>🦆</span>
          <strong>
            ducky<span>.</span>
          </strong>
        </Link>
        <span className="header-divider" aria-hidden />
        <span className="header-label hidden text-sm whitespace-nowrap sm:inline">
          Practice room
        </span>
        <span className="header-session ml-auto hidden text-xs md:inline">
          <span /> Focus on the next step
        </span>
        <div
          className="panel-toggles ml-auto flex items-center gap-1 md:ml-0"
          aria-label="Workspace panels"
        >
          <IntentButton
            type="button"
            intent="outline"
            size="sm"
            className="panel-toggle hidden lg:inline-flex"
            onPress={() => setProblemsOpen((open) => !open)}
            aria-expanded={problemsOpen}
            aria-controls="problems-panel"
          >
            {problemsOpen ? 'Hide problems' : 'Show problems'}
          </IntentButton>
          <IntentButton
            type="button"
            intent="outline"
            size="sm"
            className="panel-toggle"
            onPress={() => setMentorOpen((open) => !open)}
            aria-expanded={mentorOpen}
            aria-controls="mentor-panel"
          >
            {mentorOpen ? 'Hide Ducky' : 'Show Ducky'}
          </IntentButton>
        </div>
        <ThemeToggle className="w-auto shrink-0" />
      </header>

      <div
        className="practice-grid grid min-h-0"
        data-problems-open={problemsOpen}
        data-mentor-open={mentorOpen}
      >
        <aside
          id="problems-panel"
          className="problem-sidebar border-border hidden min-h-0 border-r lg:block"
        >
          <ProblemPanel
            problems={PROBLEMS}
            current={problem}
            solved={solved}
            onSelect={openProblem}
          />
        </aside>

        <section className="editor-column grid min-h-0 grid-rows-[auto_1fr_minmax(140px,28%)]">
          <div className="border-border flex items-center gap-2 border-b px-3 py-2">
            <NativeSelectContent
              aria-label="Choose a problem"
              value={problemId}
              onChange={(e) => openProblem(e.target.value)}
              className="problem-picker bg-background border-border rounded-md border px-2 py-1 text-sm"
            >
              {PROBLEMS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </NativeSelectContent>
            <span className="editor-file text-muted-foreground hidden font-mono text-xs lg:inline">
              solution.js <span>JavaScript</span>
            </span>
            <IntentButton
              intent="plain"
              size="sm"
              className="ml-auto"
              onPress={() => {
                setCode(problem.starterCode);
                setSuggestion(null);
                setHighlight(null);
              }}
            >
              Reset
            </IntentButton>
            <IntentButton
              size="sm"
              className="whitespace-nowrap"
              onPress={() => void handleRun()}
              isDisabled={runningProblemId !== null}
            >
              <PlayIcon weight="fill" /> Run tests
            </IntentButton>
          </div>

          <div className="min-h-0">
            <CodeEditor
              key={problemId}
              value={code}
              onChange={(v) => {
                setCode(v);
                if (highlight) setHighlight(null);
              }}
              onCursorLine={setCursorLine}
              suggestion={suggestion}
              highlight={highlight}
              onAcceptSuggestion={acceptSuggestion}
              onDismissSuggestion={() => setSuggestion(null)}
              dark={resolvedTheme === 'dark'}
            />
          </div>

          <div className="border-border min-h-0 overflow-y-auto border-t">
            <TestResults run={lastRun} running={runningProblemId === problemId} />
          </div>
        </section>

        <aside
          id="mentor-panel"
          className="mentor-sidebar border-border min-h-0 border-t lg:border-t-0 lg:border-l"
        >
          <MentorPanel />
        </aside>
      </div>
    </div>
  );
}
