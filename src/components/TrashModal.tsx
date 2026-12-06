import { RotateCcw, Trash2 } from 'lucide-react';
import type { Note } from '../types/note';

interface TrashModalProps {
  trashedNotes: Note[];
  isOpen: boolean;
  onClose: () => void;
  onRestore: (id: string) => void;
  onPermanentDelete: (id: string) => void;
  onEmptyTrash: () => void;
}

function getDaysRemaining(deletedAt?: number | null): number {
  if (!deletedAt) return 30;
  const elapsedDays = Math.floor(
    (Date.now() - deletedAt) / (1000 * 60 * 60 * 24)
  );
  return Math.max(0, 30 - elapsedDays);
}

export function TrashModal({
  trashedNotes,
  isOpen,
  onClose,
  onRestore,
  onPermanentDelete,
  onEmptyTrash,
}: TrashModalProps) {
  if (!isOpen) return null;

  return (
    <div className="animate-ios-slide-up fixed inset-0 z-50 flex flex-col bg-[var(--ios-bg)]">
      {/* Header */}
      <header className="safe-top flex items-center justify-between border-b border-[var(--ios-separator)] bg-[var(--ios-card-elevated)] px-4 pb-3 pt-4 backdrop-blur-xl">
        <button
          type="button"
          onClick={onClose}
          className="text-[17px] font-semibold text-[var(--ios-accent)] active:opacity-60"
        >
          Tutup
        </button>
        <h2 className="text-[17px] font-semibold text-[var(--ios-label)]">
          Tong Sampah
        </h2>
        {trashedNotes.length > 0 ? (
          <button
            type="button"
            onClick={onEmptyTrash}
            className="text-[15px] font-medium text-[var(--ios-red)] active:opacity-60"
          >
            Kosongkan
          </button>
        ) : (
          <div className="w-14" />
        )}
      </header>

      {/* Info Banner */}
      <div className="px-4 pt-3">
        <p className="text-center text-[13px] text-[var(--ios-secondary)]">
          Ide di tong sampah akan otomatis terhapus permanen setelah 30 hari.
        </p>
      </div>

      {/* Trashed List */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {trashedNotes.length === 0 ? (
          <div className="mt-20 flex flex-col items-center text-center">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--ios-fill)] text-[var(--ios-secondary)]">
              <Trash2 className="h-7 w-7" />
            </div>
            <p className="text-[17px] font-semibold text-[var(--ios-label)]">
              Tong Sampah Kosong
            </p>
            <p className="mt-1 max-w-xs text-[14px] text-[var(--ios-secondary)]">
              Ide yang kamu buang saat review atau hapus akan muncul di sini selama 30 hari.
            </p>
          </div>
        ) : (
          <div className="mx-auto max-w-xl overflow-hidden rounded-2xl bg-[var(--ios-card)] shadow-xs">
            {trashedNotes.map((note, idx) => {
              const title =
                note.title ||
                note.content.split('\n')[0] ||
                'Catatan Tanpa Judul';
              const daysLeft = getDaysRemaining(note.deletedAt);

              return (
                <div
                  key={note.id}
                  className={`flex items-center justify-between px-4 py-3 ${
                    idx !== trashedNotes.length - 1
                      ? 'border-b border-[var(--ios-separator)]'
                      : ''
                  }`}
                >
                  <div className="min-w-0 flex-1 pr-3">
                    <h3 className="truncate text-[16px] font-semibold text-[var(--ios-label)]">
                      {title}
                    </h3>
                    <p className="mt-0.5 text-[13px] text-[var(--ios-secondary)]">
                      Terhapus otomatis dalam {daysLeft} hari
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onRestore(note.id)}
                      aria-label="Pulihkan ide"
                      title="Pulihkan"
                      className="rounded-full p-2 text-[var(--ios-blue)] active:bg-[var(--ios-fill)]"
                    >
                      <RotateCcw className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onPermanentDelete(note.id)}
                      aria-label="Hapus permanen"
                      title="Hapus permanen"
                      className="rounded-full p-2 text-[var(--ios-red)] active:bg-[var(--ios-fill)]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
