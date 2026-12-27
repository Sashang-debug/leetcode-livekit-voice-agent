'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

type Props = {
  src: string;
  poster: string;
  number: string;
  title: string;
  description: string;
  variant?: string;
};

export function ScrollFilm({ number, title, description, variant = 'workspace' }: Props) {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const [chapter, setChapter] = useState(0);
  const companion = variant === 'companion';
  const count = companion ? 48 : 96;
  const chapters = companion
    ? [
        {
          title: 'Say the messy idea out loud.',
          description:
            'You don’t need a perfect plan to begin. Talk through what you know, and where you’re stuck.',
        },
        {
          title: 'A nudge. Then your next move.',
          description:
            'Ducky follows the code in your editor and helps you reason through the next useful step.',
        },
        {
          title: 'Your code. Your breakthrough.',
          description:
            'Try the idea, run your tests, and build the confidence to solve the next problem yourself.',
        },
      ]
    : [
        {
          title: 'Start with one small idea.',
          description:
            'Choose a problem. Read it, explore it, and give your first approach a place to take shape.',
        },
        {
          title: 'Make room for your thinking.',
          description:
            'Your problem, your editor, and your tests come together in one focused practice space.',
        },
        {
          title: 'Build understanding, line by line.',
          description:
            'Write, test, and refine your approach. Every attempt gives you something useful to work with.',
        },
      ];

  useEffect(() => {
    const root = section.current;
    const surface = canvas.current;
    if (!root || !surface) return;
    const ctx = surface.getContext('2d');
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const cache = new Map<number, HTMLImageElement>();
    let alive = true;
    let frame = 0;
    let displayed = 0;
    let desired = 0;
    let selected = 0;
    let lastPainted = -1;
    let nearby = false;
    const paint = (index: number) => {
      const image = cache.get(index);
      if (!image?.complete || !image.naturalWidth || !ctx || lastPainted === index) return;
      ctx.clearRect(0, 0, surface.width, surface.height);
      ctx.drawImage(image, 0, 0, surface.width, surface.height);
      lastPainted = index;
      surface.dataset.ready = 'true';
    };
    const load = (index: number) => {
      if (index < 0 || index >= count || cache.has(index)) return;
      const image = new Image();
      cache.set(index, image);
      image.onload = () => {
        if (alive && index === selected) paint(index);
      };
      image.src = `/scroll-frames/${variant}/${String(index).padStart(3, '0')}.webp`;
    };
    const render = () => {
      frame = 0;
      displayed += (desired - displayed) * 0.18;
      if (Math.abs(desired - displayed) < 0.0005) displayed = desired;
      selected = Math.round(displayed * (count - 1));
      setChapter(Math.min(2, Math.floor(displayed * 3)));
      if (progress.current) progress.current.style.transform = `scaleX(${displayed})`;
      if (nearby && !document.hidden && !preference.matches) {
        load(selected);
        paint(selected);
        for (let offset = 1; offset <= 5; offset++) {
          load(selected + offset);
          load(selected - offset);
        }
      }
      if (displayed !== desired && nearby && !preference.matches)
        frame = requestAnimationFrame(render);
    };
    const schedule = () => {
      const rect = root.getBoundingClientRect();
      nearby = rect.bottom > -200 && rect.top < window.innerHeight + 300;
      desired = Math.max(
        0,
        Math.min(1, -rect.top / Math.max(1, root.offsetHeight - window.innerHeight))
      );
      if (nearby && !frame) frame = requestAnimationFrame(render);
    };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    document.addEventListener('visibilitychange', schedule);
    preference.addEventListener('change', schedule);
    schedule();
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      document.removeEventListener('visibilitychange', schedule);
      preference.removeEventListener('change', schedule);
      cache.forEach((image) => {
        image.onload = null;
      });
      cache.clear();
    };
  }, [count, variant]);

  return (
    <section ref={section} className={`scroll-film scroll-film-${variant}`} aria-label={title}>
      <div className="scroll-film-sticky">
        <div className="scroll-film-heading">
          <span className="film-index">
            {number} / {companion ? 'YOUR THINKING PARTNER' : 'YOUR PRACTICE SPACE'}
          </span>
          <div key={chapter} className="film-copy-step">
            <span className="film-step-number">0{chapter + 1} / 03</span>
            <h2>{chapters[chapter].title}</h2>
            <p>{chapters[chapter].description}</p>
          </div>
          <Link className="film-link" href="/practice">
            {companion ? 'Meet Ducky' : 'Enter the practice room'} ↗
          </Link>
          <noscript>
            <p>{description}</p>
          </noscript>
        </div>
        <div className="scroll-film-screen">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="film-poster"
            src={`/scroll-frames/${variant}/poster.webp`}
            alt="Ducky with a coding workspace"
          />
          <canvas ref={canvas} width={companion ? 960 : 1920} height={1080} aria-hidden="true" />
        </div>
        <div className="film-timeline">
          <span>SCROLL TO EXPLORE</span>
          <div>
            <div ref={progress} />
          </div>
          <span>{number} / 02</span>
        </div>
      </div>
    </section>
  );
}
