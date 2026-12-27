'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useSessionContext } from '@livekit/components-react';
import { MentorPanel } from '@/components/ducky/mentor-panel';

type Position = { x: number; y: number };

export function DuckyWidget({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const session = useSessionContext();
  const [position, setPosition] = useState<Position | null>(null);
  const [viewport, setViewport] = useState({ width: 1440, height: 900 });
  const drag = useRef<{
    pointerX: number;
    pointerY: number;
    x: number;
    y: number;
    moved: boolean;
  } | null>(null);
  const suppressClick = useRef(false);

  useEffect(() => {
    const update = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
      setPosition(
        (current) =>
          current && {
            x: Math.min(current.x, window.innerWidth - 68),
            y: Math.min(current.y, window.innerHeight - 68),
          }
      );
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const launcherX = position?.x ?? 16;
  const launcherY = position?.y ?? viewport.height - 76;
  const panelWidth = Math.min(360, viewport.width - 24);
  const panelLeft = Math.min(0, viewport.width - launcherX - panelWidth - 12);
  const availableAbove = launcherY - 12;
  const availableBelow = viewport.height - launcherY - 76;
  const panelAbove = availableAbove >= 330 || availableAbove > availableBelow;
  const panelHeight = Math.min(520, Math.max(180, panelAbove ? availableAbove : availableBelow));

  return (
    <div
      className="ducky-widget"
      style={position ? { left: position.x, top: position.y } : undefined}
    >
      {open && (
        <section
          id="ducky-chat-panel"
          className="ducky-widget-panel"
          aria-label="Ducky mentor"
          style={{
            width: panelWidth,
            height: panelHeight,
            left: panelLeft,
            ...(panelAbove ? { bottom: 'calc(100% + 10px)' } : { top: 'calc(100% + 10px)' }),
          }}
        >
          <MentorPanel />
        </section>
      )}
      <button
        type="button"
        className="ducky-widget-launcher"
        aria-label={open ? 'Close Ducky chat. Drag to move.' : 'Open Ducky chat. Drag to move.'}
        aria-expanded={open}
        aria-controls="ducky-chat-panel"
        onPointerDown={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          drag.current = {
            pointerX: event.clientX,
            pointerY: event.clientY,
            x: rect.left,
            y: rect.top,
            moved: false,
          };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          const start = drag.current;
          if (!start) return;
          const dx = event.clientX - start.pointerX;
          const dy = event.clientY - start.pointerY;
          if (Math.hypot(dx, dy) > 5) start.moved = true;
          if (!start.moved) return;
          setPosition({
            x: Math.max(12, Math.min(start.x + dx, window.innerWidth - 68)),
            y: Math.max(12, Math.min(start.y + dy, window.innerHeight - 68)),
          });
        }}
        onPointerUp={() => {
          suppressClick.current = Boolean(drag.current?.moved);
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
        onClick={() => {
          if (suppressClick.current) {
            suppressClick.current = false;
            return;
          }
          onOpenChange(!open);
        }}
      >
        <Image src="/ducky-test-poster.webp" width={56} height={56} alt="" unoptimized />
        <span
          className={session.isConnected ? 'ducky-widget-status is-online' : 'ducky-widget-status'}
        />
      </button>
    </div>
  );
}
