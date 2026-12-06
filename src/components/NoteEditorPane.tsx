import { useState, useEffect, useRef } from 'react';
import { ChevronLeft, Pin, Trash2 } from 'lucide-react';
import type { Note } from '../types/note';

interface NoteEditorPaneProps {
  note: Note | null;
  isNew?: boolean;
  showBackButton?: boolean;
  onBack?: () => void;
  onSave: (title: string, content: string, pinned: boolean) => void;
  onDelete?: (id: string) => void;
}

export function NoteEditorPane({
  note,
  isNew = false,
  showBackButton = false,
  onBack,
  onSave,
  onDelete,
}: NoteEditorPaneProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [pinned, setPinned] = useState(false);
  const contentRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setTitle(note?.title ?? '');
    setContent(note?.content ?? '');
    setPinned(note?.pinned ?? false);
    if (isNew || note) {
      setTimeout(() => {
        contentRef.current?.focus();
      }, 60);
    }
  }, [note?.id, isNew]);

  const handleDone = () => {
    if (title.trim() || content.trim()) {
      onSave(title, content, pinned);
    }
    onBack?.();
  };

  return (
    <div className="flex h-full flex-col bg-[var(--ios-bg)] md:bg-[var(--ios-card)]">
      {/* Top Navigation Bar */}
      <header className="safe-top flex items-center justify-between border-b border-[var(--ios-separator)] bg-[var(--ios-card-elevated)] px-4 pb-3 backdrop-blur-xl md:pt-3">
        {showBackButton ? (
          <button
            type="button"
            onClick={handleDone}
            className="flex items-center gap-0.5 text-[17px] font-normal text-[var(--ios-accent)] active:opacity-60"
          >
            <ChevronLeft className="h-6 w-6 -ml-1" />
            <span>Catatan</span>
          </button>
        ) : (
          <span className="text-[13px] font-medium text-[var(--ios-secondary)]">
            {note ? 'Edit Ide' : 'Ide Baru'}
          </span>
        )}

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setPinned((p) => !p)}
            aria-label={pinned ? 'Lepas sematan' : 'Sematkan ide'}
            className={`rounded-full p-1.5 transition-colors active:opacity-60 ${
              pinned
                ? 'text-[var(--ios-accent)]'
                : 'text-[var(--ios-secondary)]'
            }`}
          >
            <Pin className={`h-5 w-5 ${pinned ? 'fill-current' : ''}`} />
          </button>

          {note && onDelete && (
            <button
              type="button"
              onClick={() => {
                onDelete(note.id);
                onBack?.();
              }}
              aria-label="Hapus catatan"
              className="rounded-full p-1.5 text-[var(--ios-red)] active:opacity-60"
            >
              <Trash2 className="h-5 w-5" />
            </button>
          )}

          <button
            type="button"
            onClick={handleDone}
            className="text-[17px] font-semibold text-[var(--ios-accent)] active:opacity-60"
          >
            Simpan
          </button>
        </div>
      </header>

      {/* Editor Body */}
      <div className="flex flex-1 flex-col overflow-y-auto px-5 pt-5 pb-8 md:px-8">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Judul ide..."
          className="mb-3 w-full bg-transparent text-[24px] font-bold tracking-tight text-[var(--ios-label)] placeholder:text-[var(--ios-secondary)] focus:outline-none md:text-[28px]"
        />
        <textarea
          ref={contentRef}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Tulis ide yang terlintas di sini..."
          className="flex-1 w-full resize-none bg-transparent text-[17px] leading-relaxed text-[var(--ios-label)] placeholder:text-[var(--ios-secondary)] focus:outline-none"
        />
      </div>
    </div>
  );
}
