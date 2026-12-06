import { useState, useRef } from 'react';
import { X, Check, Sparkles, RotateCcw } from 'lucide-react';
import type { Note } from '../types/note';

interface IdeaReviewDeckProps {
  notes: Note[];
  isOpen: boolean;
  onClose: () => void;
  onDiscard: (id: string) => void;
}

export function IdeaReviewDeck({
  notes,
  isOpen,
  onClose,
  onDiscard,
}: IdeaReviewDeckProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [offsetX, setOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [exitDirection, setExitDirection] = useState<'left' | 'right' | null>(null);
  const startXRef = useRef(0);

  if (!isOpen) return null;

  const currentNote = notes[currentIndex];
  const nextNote = notes[currentIndex + 1];

  const handleSwipeComplete = (direction: 'left' | 'right') => {
    if (!currentNote || exitDirection) return;
    setIsDragging(false);
    setExitDirection(direction);
    setOffsetX(direction === 'right' ? 420 : -420);

    setTimeout(() => {
      if (direction === 'left') {
        onDiscard(currentNote.id);
      } else {
        setCurrentIndex((prev) => prev + 1);
      }
      setExitDirection(null);
      setOffsetX(0);
    }, 280);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    setIsDragging(true);
    startXRef.current = e.clientX;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    setOffsetX(e.clientX - startXRef.current);
  };

  const onPointerUp = () => {
    if (!isDragging) return;
    if (offsetX > 100) {
      handleSwipeComplete('right');
    } else if (offsetX < -100) {
      handleSwipeComplete('left');
    } else {
      setOffsetX(0);
      setIsDragging(false);
    }
  };

  const rotation = offsetX * 0.05;
  const keepOpacity = Math.min(Math.max(offsetX / 100, 0), 1);
  const discardOpacity = Math.min(Math.max(-offsetX / 100, 0), 1);

  return (
    <div className="animate-ios-fade-in fixed inset-0 z-50 flex flex-col bg-[var(--ios-bg)]/95 backdrop-blur-2xl">
      {/* Header */}
      <header className="safe-top flex items-center justify-between px-5 pb-3 pt-4">
        <div className="w-16" />
        <div className="text-center">
          <h2 className="text-[17px] font-semibold text-[var(--ios-label)]">
            Review Ide
          </h2>
          {notes.length > 0 && currentIndex < notes.length && (
            <p className="text-[12px] text-[var(--ios-secondary)]">
              {currentIndex + 1} dari {notes.length}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            setCurrentIndex(0);
            setOffsetX(0);
            onClose();
          }}
          className="w-16 text-right text-[17px] font-semibold text-[var(--ios-accent)] active:opacity-60"
        >
          Tutup
        </button>
      </header>

      {/* Card Stack Area */}
      <div className="relative flex flex-1 flex-col items-center justify-center px-6 pb-8">
        {!currentNote ? (
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--ios-fill)] text-[var(--ios-accent)]">
              <Sparkles className="h-8 w-8" />
            </div>
            <h3 className="text-[20px] font-bold text-[var(--ios-label)]">
              Semua Ide Sudah Direview!
            </h3>
            <p className="mt-1.5 max-w-xs text-[14px] text-[var(--ios-secondary)]">
              Ide yang di-swipe kiri sudah dipindahkan ke Tong Sampah (otomatis terhapus dalam 30 hari).
            </p>
            {notes.length > 0 && (
              <button
                type="button"
                onClick={() => setCurrentIndex(0)}
                className="mt-6 flex items-center gap-2 rounded-full bg-[var(--ios-fill)] px-5 py-2.5 text-[15px] font-semibold text-[var(--ios-label)] active:opacity-70"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Review Ulang</span>
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="relative h-[400px] w-full max-w-sm">
              {/* Next Card Behind */}
              {nextNote && (
                <div className="absolute inset-0 scale-95 rounded-3xl border border-[var(--ios-separator)] bg-[var(--ios-card)] p-6 opacity-60 shadow-md">
                  <h3 className="truncate text-[22px] font-bold text-[var(--ios-label)]">
                    {nextNote.title ||
                      nextNote.content.split('\n')[0] ||
                      'Catatan Tanpa Judul'}
                  </h3>
                </div>
              )}

              {/* Active Swipeable Card */}
              <div
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                style={{
                  transform: `translateX(${offsetX}px) rotate(${rotation}deg)`,
                  opacity: exitDirection ? 0 : 1,
                  transition: isDragging
                    ? 'none'
                    : 'transform 0.32s cubic-bezier(0.32, 0.72, 0, 1), opacity 0.26s ease-out',
                }}
                className="touch-none absolute inset-0 flex cursor-grab flex-col justify-between rounded-3xl border border-[var(--ios-separator)] bg-[var(--ios-card)] p-6 shadow-xl active:cursor-grabbing"
              >
                {/* Swipe Indicators */}
                {keepOpacity > 0.05 && (
                  <div
                    style={{ opacity: keepOpacity }}
                    className="pointer-events-none absolute left-5 top-5 rounded-xl border-2 border-emerald-500 px-3 py-1 text-[14px] font-bold tracking-wider text-emerald-500"
                  >
                    BAGUS
                  </div>
                )}
                {discardOpacity > 0.05 && (
                  <div
                    style={{ opacity: discardOpacity }}
                    className="pointer-events-none absolute right-5 top-5 rounded-xl border-2 border-[var(--ios-red)] px-3 py-1 text-[14px] font-bold tracking-wider text-[var(--ios-red)]"
                  >
                    BUANG
                  </div>
                )}

                <div className="mt-6 flex-1 overflow-y-auto">
                  <h3 className="text-[24px] font-bold leading-snug text-[var(--ios-label)]">
                    {currentNote.title ||
                      currentNote.content.split('\n')[0] ||
                      'Catatan Tanpa Judul'}
                  </h3>
                  <p className="mt-3 whitespace-pre-wrap text-[16px] leading-relaxed text-[var(--ios-secondary)]">
                    {currentNote.title
                      ? currentNote.content
                      : currentNote.content.split('\n').slice(1).join('\n')}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--ios-separator)] pt-3 text-[12px] text-[var(--ios-secondary)]">
                  <span>← Swipe kiri: Buang</span>
                  <span>Swipe kanan: Simpan →</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-8 flex items-center gap-8">
              <button
                type="button"
                onClick={() => handleSwipeComplete('left')}
                aria-label="Buang ide ke tong sampah"
                className="flex h-16 w-16 items-center justify-center rounded-full border border-[var(--ios-separator)] bg-[var(--ios-card)] text-[var(--ios-red)] shadow-md transition-transform active:scale-90"
              >
                <X className="h-7 w-7" />
              </button>
              <button
                type="button"
                onClick={() => handleSwipeComplete('right')}
                aria-label="Ide masih bagus"
                className="flex h-16 w-16 items-center justify-center rounded-full border border-[var(--ios-separator)] bg-[var(--ios-card)] text-emerald-500 shadow-md transition-transform active:scale-90"
              >
                <Check className="h-7 w-7" />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
