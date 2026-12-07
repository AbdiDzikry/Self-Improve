import { useState, useEffect, useRef } from 'react';
import { ChevronLeft, Pin, Trash2, Sparkles, Plus } from 'lucide-react';
import type { Note } from '../types/note';
import { useBoards } from '../hooks/useBoards';

interface NoteEditorPaneProps {
  note: Note | null;
  isNew?: boolean;
  showBackButton?: boolean;
  onBack?: () => void;
  onSave: (title: string, content: string, pinned: boolean, board?: string) => void;
  onDelete?: (id: string) => void;
  onDevelopWithAI?: (title: string, content: string) => void;
}

export function NoteEditorPane({
  note,
  isNew = false,
  showBackButton = false,
  onBack,
  onSave,
  onDelete,
  onDevelopWithAI,
}: NoteEditorPaneProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [pinned, setPinned] = useState(false);
  const [board, setBoard] = useState<string>('');
  const [isAddingBoard, setIsAddingBoard] = useState(false);
  const [newBoardName, setNewBoardName] = useState('');
  const { boards, addBoard } = useBoards();
  const contentRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setTitle(note?.title ?? '');
    setContent(note?.content ?? '');
    setPinned(note?.pinned ?? false);
    setBoard(note?.board ?? '');
    if (isNew || note) {
      setTimeout(() => {
        contentRef.current?.focus();
      }, 60);
    }
  }, [note?.id, isNew]);

  const handleDone = () => {
    if (title.trim() || content.trim()) {
      onSave(title, content, pinned, board || undefined);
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
          {onDevelopWithAI && (title.trim() || content.trim()) && (
            <button
              type="button"
              onClick={() => onDevelopWithAI(title, content)}
              aria-label="Kembangkan dengan AI"
              className="flex items-center gap-1 rounded-full bg-[var(--ios-accent)]/15 px-2.5 py-1 text-[12px] font-semibold text-[var(--ios-accent)] active:opacity-60"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>AI</span>
            </button>
          )}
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

      {/* Board Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto border-b border-[var(--ios-separator)]/40 px-4 py-2">
        {boards.map((b) => {
          const active = board === b;
          return (
            <button
              key={b}
              type="button"
              onClick={() => setBoard(active ? '' : b)}
              className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                active
                  ? 'bg-[var(--ios-accent)] text-white'
                  : 'bg-[var(--ios-fill)] text-[var(--ios-secondary)]'
              }`}
            >
              {b}
            </button>
          );
        })}
        {isAddingBoard ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const clean = newBoardName.trim();
              if (clean) {
                addBoard(clean);
                setBoard(clean);
              }
              setNewBoardName('');
              setIsAddingBoard(false);
            }}
            className="flex shrink-0 items-center"
          >
            <input
              type="text"
              autoFocus
              value={newBoardName}
              onChange={(e) => setNewBoardName(e.target.value)}
              onBlur={() => {
                setNewBoardName('');
                setIsAddingBoard(false);
              }}
              placeholder="Nama pill..."
              className="w-24 rounded-full bg-[var(--ios-fill)] px-2.5 py-1 text-[11px] text-[var(--ios-label)] focus:outline-none"
            />
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setIsAddingBoard(true)}
            aria-label="Tambah pill"
            className="flex shrink-0 items-center gap-0.5 rounded-full bg-[var(--ios-fill)] px-2 py-1 text-[11px] font-semibold text-[var(--ios-accent)]"
          >
            <Plus className="h-3 w-3" />
          </button>
        )}
      </div>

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
