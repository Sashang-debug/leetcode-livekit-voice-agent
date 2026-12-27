'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowCounterClockwiseIcon, PlayIcon } from '@phosphor-icons/react/dist/ssr';

const DURATION = 4200;
const clamp = (value: number) => Math.min(1, Math.max(0, value));
const stage = (progress: number, start: number, end: number) => {
  const t = clamp((progress - start) / (end - start));
  return t * t * (3 - 2 * t);
};

export function ConstructionPreview() {
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  const progressRef = useRef(0);
  const frameRef = useRef(0);
  const sceneRef = useRef<HTMLDivElement>(null);
  const orbitFrameRef = useRef(0);
  const orbitTarget = useRef({ x: 0, y: 0 });
  const orbitCurrent = useRef({ x: 0, y: 0 });

  const publish = useCallback((value: number) => {
    progressRef.current = value;
    setProgress(value);
  }, []);

  const play = useCallback(
    (from = 0) => {
      cancelAnimationFrame(frameRef.current);
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        publish(1);
        setPlaying(false);
        return;
      }
      publish(from);
      setPlaying(true);
      const origin = performance.now() - from * DURATION;
      const tick = (now: number) => {
        const value = clamp((now - origin) / DURATION);
        publish(value);
        if (value < 1) frameRef.current = requestAnimationFrame(tick);
        else setPlaying(false);
      };
      frameRef.current = requestAnimationFrame(tick);
    },
    [publish]
  );

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) {
      publish(1);
      return;
    }
    const timer = window.setTimeout(() => play(), 450);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(frameRef.current);
    };
  }, [play, publish]);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarse = window.matchMedia('(pointer: coarse)');
    const tick = () => {
      const current = orbitCurrent.current;
      const target = orbitTarget.current;
      current.x += (target.x - current.x) * 0.09;
      current.y += (target.y - current.y) * 0.09;
      scene.style.setProperty('--orbit-x', current.x.toFixed(3));
      scene.style.setProperty('--orbit-y', current.y.toFixed(3));
      if (Math.abs(current.x - target.x) + Math.abs(current.y - target.y) > 0.002) {
        orbitFrameRef.current = requestAnimationFrame(tick);
      } else orbitFrameRef.current = 0;
    };
    const wake = () => {
      if (!orbitFrameRef.current) orbitFrameRef.current = requestAnimationFrame(tick);
    };
    const move = (event: PointerEvent) => {
      if (motion.matches || coarse.matches) return;
      const rect = scene.getBoundingClientRect();
      orbitTarget.current = {
        x: clamp((event.clientX - rect.left) / rect.width) * 2 - 1,
        y: clamp((event.clientY - rect.top) / rect.height) * 2 - 1,
      };
      wake();
    };
    const reset = () => {
      orbitTarget.current = { x: 0, y: 0 };
      wake();
    };
    scene.addEventListener('pointermove', move);
    scene.addEventListener('pointerleave', reset);
    return () => {
      cancelAnimationFrame(orbitFrameRef.current);
      scene.removeEventListener('pointermove', move);
      scene.removeEventListener('pointerleave', reset);
    };
  }, []);

  const base = stage(progress, 0, 0.18);
  const rail = stage(progress, 0.13, 0.36);
  const editor = stage(progress, 0.29, 0.59);
  const mentor = stage(progress, 0.52, 0.79);
  const results = stage(progress, 0.75, 1);
  const part = (seat: number, x: number, y: number, z: number) => ({
    opacity: seat,
    transform: `translate3d(${(1 - seat) * x}px, ${(1 - seat) * y}px, ${(1 - seat) * z}px)`,
  });

  return (
    <div className="build-preview">
      <div className="build-preview-topline">
        <span>THE PRACTICE ROOM / ASSEMBLY 01</span>
        <span className="build-preview-live">
          <i /> INTERACTIVE PREVIEW
        </span>
      </div>
      <div className="build-scene" ref={sceneRef} aria-hidden="true">
        <div className="build-scene-grid" />
        <span className="build-axis build-axis-top">Y 02.08</span>
        <span className="build-axis build-axis-bottom">X 08.14 / Z 03.21</span>
        <div className="build-model">
          <div className="build-base" style={part(base, 0, 90, -100)}>
            <div className="build-windowbar">
              <span className="build-windowdots">
                <i />
                <i />
                <i />
              </span>
              <span>ducky / practice room</span>
              <span className="build-window-status">● LIVE</span>
            </div>
            <div className="build-workspace">
              <div className="build-problems" style={part(rail, -70, 18, 90)}>
                <div className="build-pane-title">
                  PROBLEMS <span>08</span>
                </div>
                <div className="build-problem active">
                  <b>01</b> Two Sum <em>EASY</em>
                </div>
                <div className="build-problem">
                  <b>02</b> Valid Parentheses
                </div>
                <div className="build-problem">
                  <b>03</b> Buy and Sell Stock
                </div>
                <div className="build-problem">
                  <b>04</b> Climbing Stairs
                </div>
                <div className="build-problem muted">
                  <b>05</b> More challenges…
                </div>
              </div>
              <div className="build-editor" style={part(editor, 0, -85, 130)}>
                <div className="build-editor-head">
                  <span>solution.js</span>
                  <span>JAVASCRIPT</span>
                </div>
                <div className="build-editor-code">
                  <div>
                    <span>01</span>
                    <code>
                      <b>function</b> twoSum(nums, target) {'{'}
                    </code>
                  </div>
                  <div>
                    <span>02</span>
                    <code className="code-comment">&nbsp;&nbsp;// Start with what you know</code>
                  </div>
                  <div>
                    <span>03</span>
                    <code>
                      &nbsp;&nbsp;<i>const</i> seen = new Map();
                    </code>
                  </div>
                  <div>
                    <span>04</span>
                    <code>{'}'}</code>
                  </div>
                </div>
                <div className="build-cursor">
                  <span /> Ducky is following your code
                </div>
              </div>
              <div className="build-mentor" style={part(mentor, 75, 12, 90)}>
                <div className="build-pane-title">
                  YOUR MENTOR <span>●</span>
                </div>
                <div className="build-mentor-face">🦆</div>
                <strong>Ducky</strong>
                <small>Listening to your approach</small>
                <p>What would you look for as you move through the array?</p>
                <div className="build-soundbars">
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                </div>
              </div>
            </div>
            <div className="build-tests" style={part(results, 0, 65, 90)}>
              <span className="build-test-check">✓</span>
              <div>
                <strong>Your next step is clearer.</strong>
                <small>Run tests · get feedback · keep going</small>
              </div>
              <span className="build-test-count">03 / 03</span>
            </div>
          </div>
        </div>
        <div className="build-scene-caption">
          A WORKSPACE THAT COMES TOGETHER AROUND YOUR THINKING.
        </div>
      </div>
      <div className="build-controls">
        <button
          type="button"
          className="build-replay"
          onClick={() => play()}
          aria-label="Replay workspace construction"
        >
          {playing ? (
            <PlayIcon size={17} weight="fill" />
          ) : (
            <ArrowCounterClockwiseIcon size={17} weight="bold" />
          )}
          <span>{playing ? 'Building' : 'Replay build'}</span>
        </button>
        <label className="build-scrub">
          <span className="sr-only">Build progress</span>
          <input
            aria-label="Build progress"
            type="range"
            min="0"
            max="100"
            value={Math.round(progress * 100)}
            onChange={(event) => {
              cancelAnimationFrame(frameRef.current);
              setPlaying(false);
              publish(Number(event.target.value) / 100);
            }}
          />
        </label>
        <span className="build-control-percent">
          {Math.round(progress * 100)
            .toString()
            .padStart(2, '0')}
          %
        </span>
      </div>
      <div className="build-stages" aria-hidden="true">
        <span>01 / FRAME</span>
        <span>02 / CODE</span>
        <span>03 / MENTOR</span>
        <span>04 / FEEDBACK</span>
      </div>
    </div>
  );
}
