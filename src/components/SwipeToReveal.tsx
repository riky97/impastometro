import { useRef, useState, type ReactNode, type TouchEvent } from 'react';

/** Width of the revealed action, in px. */
const REVEAL = 96;
/** Finger travel before the gesture counts as horizontal or vertical. */
const INTENT = 8;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Rendered behind the content, on the right; its button must fill the area. */
  action: ReactNode;
  children: ReactNode;
}

/**
 * Touch-only swipe-left row: the content slides to show `action` behind it.
 * Built on touch events, so a mouse never triggers it; `touch-action: pan-y` keeps
 * vertical scrolling native.
 */
export function SwipeToReveal({ open, onOpenChange, action, children }: Props) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const [drag, setDrag] = useState<number | null>(null);

  const base = open ? -REVEAL : 0;
  const x = drag === null ? base : Math.max(-REVEAL, Math.min(0, base + drag));

  function reset() {
    start.current = null;
    setDrag(null);
  }

  function onMove(e: TouchEvent) {
    const touch = e.touches[0];
    if (!start.current || !touch) return;
    const dx = touch.clientX - start.current.x;
    const dy = touch.clientY - start.current.y;
    if (drag === null && Math.abs(dy) > INTENT && Math.abs(dy) > Math.abs(dx)) {
      start.current = null; // vertical scroll: leave it alone
    } else if (drag !== null || Math.abs(dx) > INTENT) {
      setDrag(dx);
    }
  }

  function onEnd() {
    if (drag !== null) onOpenChange(x < -REVEAL / 2);
    reset();
  }

  return (
    <div className="relative overflow-hidden rounded-2xl">
      <div
        className="absolute inset-y-0 right-0 flex bg-bad text-white"
        style={{ width: REVEAL }}
        aria-hidden={!open}
      >
        {action}
      </div>
      <div
        className={`relative touch-pan-y bg-surface ${drag === null ? 'transition-transform motion-reduce:transition-none' : ''}`}
        style={{ transform: `translateX(${x}px)` }}
        onTouchStart={(e) => {
          const touch = e.touches[0];
          if (touch) start.current = { x: touch.clientX, y: touch.clientY };
        }}
        onTouchMove={onMove}
        onTouchEnd={onEnd}
        onTouchCancel={reset}
      >
        {children}
      </div>
    </div>
  );
}
