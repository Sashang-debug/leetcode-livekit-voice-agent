'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';

type Props = {
  src: string;
  poster: string;
  number: string;
  title: string;
  description: string;
  variant?: string;
};

export function ScrollFilm({
  src,
  poster,
  number,
  title,
  description,
  variant = 'workspace',
}: Props) {
  const section = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const progress = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = section.current;
    const film = video.current;
    if (!root || !film) return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let target = 0;
    let displayed = 0;
    let desired = 0;
    const seek = () => {
      if (
        !preference.matches &&
        Number.isFinite(film.duration) &&
        !film.seeking &&
        Math.abs(film.currentTime - target) > 0.035
      )
        film.currentTime = target;
    };
    const render = () => {
      frame = 0;
      displayed += (desired - displayed) * 0.16;
      if (Math.abs(desired - displayed) < 0.0005) displayed = desired;
      if (progress.current) progress.current.style.transform = `scaleX(${displayed})`;
      target = displayed * Math.max(0, (film.duration || 0) - 0.05);
      if (!document.hidden) seek();
      if (displayed !== desired && !preference.matches) frame = requestAnimationFrame(render);
    };
    const schedule = () => {
      const rect = root.getBoundingClientRect();
      desired = Math.max(
        0,
        Math.min(1, -rect.top / Math.max(1, root.offsetHeight - window.innerHeight))
      );
      const entrance = Math.max(
        0,
        Math.min(1, (window.innerHeight - rect.top) / (window.innerHeight * 0.65))
      );
      const exit = Math.max(0, Math.min(1, rect.bottom / (window.innerHeight * 0.65)));
      root.style.setProperty('--film-presence', String(Math.min(entrance, exit)));
      if (!frame) frame = requestAnimationFrame(render);
    };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    preference.addEventListener('change', schedule);
    film.addEventListener('loadedmetadata', schedule);
    film.addEventListener('seeked', seek);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      preference.removeEventListener('change', schedule);
      film.removeEventListener('loadedmetadata', schedule);
      film.removeEventListener('seeked', seek);
    };
  }, []);

  return (
    <section ref={section} className={`scroll-film scroll-film-${variant}`} aria-label={title}>
      <div className="scroll-film-sticky">
        <div className="scroll-film-heading">
          <span className="film-index">{number} / A BETTER WAY TO PRACTISE</span>
          <h2>{title}</h2>
          <p>{description}</p>
          {variant === 'companion' && (
            <Link className="film-link" href="/practice">
              Meet Ducky in the practice room ↗
            </Link>
          )}
        </div>
        <div className="scroll-film-screen">
          <video
            ref={video}
            src={src}
            poster={poster}
            muted
            playsInline
            preload="auto"
            aria-hidden="true"
          />
          {/* A real poster remains available when motion is disabled. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="film-static"
            src={poster}
            alt="Ducky, a friendly mallard coding companion"
          />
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
