import { useState, useRef, useEffect } from 'react';
import { Sparkles } from 'lucide-react';

interface DraggableNingsihButtonProps {
  onClick: () => void;
  title?: string;
}

interface SavedPos {
  side: 'left' | 'right';
  y: number;
}

const POS_STORAGE_KEY = 'self-improve-ningsih-pos-v1';

function loadPosition(): SavedPos {
  try {
    const raw = localStorage.getItem(POS_STORAGE_KEY);
    if (!raw) return { side: 'right', y: window.innerHeight - 150 };
    const parsed = JSON.parse(raw);
    return {
      side: parsed.side === 'left' ? 'left' : 'right',
      y: typeof parsed.y === 'number' ? parsed.y : window.innerHeight - 150,
    };
  } catch {
    return { side: 'right', y: 400 };
  }
}

export function DraggableNingsihButton({
  onClick,
  title = 'Tanya Ningsih',
}: DraggableNingsihButtonProps) {
  const [pos, setPos] = useState<SavedPos>(loadPosition);
  const [dragCoords, setDragCoords] = useState<{ x: number; y: number } | null>(
    null
  );
  const startRef = useRef<{ x: number; y: number; moved: boolean }>({
    x: 0,
    y: 0,
    moved: false,
  });

  useEffect(() => {
    try {
      localStorage.setItem(POS_STORAGE_KEY, JSON.stringify(pos));
    } catch {
      // Ignore storage errors
    }
  }, [pos]);

  const clampY = (y: number) =>
    Math.min(Math.max(y, 80), window.innerHeight - 100);

  const onPointerDown = (e: React.PointerEvent) => {
    startRef.current = { x: e.clientX, y: e.clientY, moved: false };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!(e.currentTarget as HTMLElement).hasPointerCapture(e.pointerId)) return;
    const dx = Math.abs(e.clientX - startRef.current.x);
    const dy = Math.abs(e.clientY - startRef.current.y);
    if (dx > 6 || dy > 6) {
      startRef.current.moved = true;
      setDragCoords({
        x: Math.min(Math.max(e.clientX - 24, 8), window.innerWidth - 56),
        y: clampY(e.clientY - 24),
      });
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if ((e.currentTarget as HTMLElement).hasPointerCapture(e.pointerId)) {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    }

    if (startRef.current.moved && dragCoords) {
      const side =
        dragCoords.x + 24 < window.innerWidth / 2 ? 'left' : 'right';
      setPos({ side, y: clampY(dragCoords.y) });
      setDragCoords(null);
    } else {
      setDragCoords(null);
      onClick();
    }
  };

  const style: React.CSSProperties = dragCoords
    ? {
        left: dragCoords.x,
        top: dragCoords.y,
        transition: 'none',
      }
    : {
        top: clampY(pos.y),
        ...(pos.side === 'left' ? { left: -8 } : { right: -8 }),
        transition: 'all 0.28s cubic-bezier(0.32, 0.72, 0, 1)',
      };

  return (
    <button
      type="button"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      style={style}
      aria-label="Tanya Ningsih"
      title={`${title} (Geser untuk memindah posisi)`}
      className={`touch-none fixed z-20 flex h-12 w-12 cursor-grab items-center justify-center rounded-full border border-black/10 bg-white text-[#1C1C1E] shadow-lg active:cursor-grabbing active:scale-95 ${
        !dragCoords && pos.side === 'left' ? 'hover:translate-x-2' : ''
      } ${!dragCoords && pos.side === 'right' ? 'hover:-translate-x-2' : ''}`}
    >
      <Sparkles className="h-5 w-5 text-[var(--ios-accent)]" />
    </button>
  );
}
