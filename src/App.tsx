import { useState, useMemo } from 'react';
import { Search, SquarePen, Pin, Trash2, Lightbulb } from 'lucide-react';
import { useNotes } from './hooks/useNotes';
import { NoteEditorModal } from './components/NoteEditorModal';
import { NoteEditorPane } from './components/NoteEditorPane';
import type { Note } from './types/note';

function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();

  if (isToday) {
    return date.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
  });
}

export function App() {
  const { notes, addNote, updateNote, deleteNote, togglePin } = useNotes();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [isMobileEditorOpen, setIsMobileEditorOpen] = useState(false);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q)
    );
  }, [notes, searchQuery]);

  const activeNote = useMemo(
    () => notes.find((n) => n.id === selectedId) ?? null,
    [notes, selectedId]
  );

  const pinnedNotes = filteredNotes.filter((n) => n.pinned);
  const regularNotes = filteredNotes.filter((n) => !n.pinned);

  const openNewNote = () => {
    setSelectedId(null);
    setIsCreatingNew(true);
    setIsMobileEditorOpen(true);
  };

  const openEditNote = (note: Note) => {
    setSelectedId(note.id);
    setIsCreatingNew(false);
    setIsMobileEditorOpen(true);
  };

  const handleSave = (title: string, content: string, pinned: boolean) => {
    if (activeNote && !isCreatingNew) {
      updateNote(activeNote.id, { title, content, pinned });
    } else {
      const created = addNote(title, content, pinned);
      setSelectedId(created.id);
      setIsCreatingNew(false);
    }
  };

  const handleDelete = (id: string) => {
    deleteNote(id);
    if (selectedId === id) {
      setSelectedId(null);
      setIsCreatingNew(false);
    }
  };

  const renderNoteItem = (note: Note, isLast: boolean) => {
    const displayTitle =
      note.title || note.content.split('\n')[0] || 'Catatan Tanpa Judul';
    const preview = note.title
      ? note.content.replace(/\n+/g, ' ')
      : note.content.split('\n').slice(1).join(' ');
    const isSelected = selectedId === note.id && !isCreatingNew;

    return (
      <div
        key={note.id}
        onClick={() => openEditNote(note)}
        className={`group relative flex cursor-pointer items-center justify-between px-4 py-3 transition-colors active:bg-[var(--ios-fill)] ${
          isSelected ? 'md:bg-[var(--ios-fill)]' : ''
        } ${!isLast ? 'border-b border-[var(--ios-separator)]' : ''}`}
      >
        <div className="min-w-0 flex-1 pr-3">
          <div className="flex items-center gap-1.5">
            {note.pinned && (
              <Pin className="h-3.5 w-3.5 shrink-0 fill-[var(--ios-accent)] text-[var(--ios-accent)]" />
            )}
            <h3 className="truncate text-[16px] font-semibold text-[var(--ios-label)]">
              {displayTitle}
            </h3>
          </div>
          <div className="mt-0.5 flex items-center gap-2 text-[14px] text-[var(--ios-secondary)]">
            <span className="shrink-0">{formatDate(note.updatedAt)}</span>
            {preview && <span className="truncate">{preview}</span>}
          </div>
        </div>

        <div
          className="flex items-center gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => togglePin(note.id)}
            aria-label={note.pinned ? 'Lepas sematan' : 'Sematkan'}
            className={`rounded-full p-2 transition-colors active:bg-[var(--ios-fill)] ${
              note.pinned
                ? 'text-[var(--ios-accent)]'
                : 'text-[var(--ios-secondary)]'
            }`}
          >
            <Pin className={`h-4 w-4 ${note.pinned ? 'fill-current' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => handleDelete(note.id)}
            aria-label="Hapus catatan"
            className="rounded-full p-2 text-[var(--ios-secondary)] hover:text-[var(--ios-red)] active:bg-[var(--ios-fill)] active:text-[var(--ios-red)]"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-dvh w-full bg-[var(--ios-bg)]">
      {/* Left Sidebar (Full width on Mobile, Fixed Sidebar on Tablet/Desktop) */}
      <aside className="flex h-full w-full flex-col border-[var(--ios-separator)] md:w-80 md:shrink-0 md:border-r lg:w-96">
        {/* Sticky Frosted Header */}
        <header className="safe-top sticky top-0 z-10 bg-[var(--ios-bg)]/85 px-4 pb-3 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <h1 className="text-[34px] font-bold tracking-tight text-[var(--ios-label)] md:text-[28px]">
              Catatan Ide
            </h1>
            <button
              type="button"
              onClick={openNewNote}
              aria-label="Buat catatan ide baru"
              className="hidden text-[var(--ios-accent)] active:opacity-60 md:block"
            >
              <SquarePen className="h-6 w-6" />
            </button>
          </div>

          {/* iOS Search Bar */}
          <div className="mt-2 flex items-center gap-2 rounded-xl bg-[var(--ios-fill)] px-3 py-2">
            <Search className="h-4 w-4 shrink-0 text-[var(--ios-secondary)]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari ide..."
              className="w-full bg-transparent text-[16px] text-[var(--ios-label)] placeholder:text-[var(--ios-secondary)] focus:outline-none"
            />
          </div>
        </header>

        {/* Notes List */}
        <main className="flex-1 overflow-y-auto px-4 pb-24 pt-2 md:pb-6">
          {filteredNotes.length === 0 ? (
            <div className="mt-20 flex flex-col items-center text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--ios-fill)] text-[var(--ios-accent)]">
                <Lightbulb className="h-7 w-7" />
              </div>
              <p className="text-[17px] font-semibold text-[var(--ios-label)]">
                {searchQuery ? 'Ide tidak ditemukan' : 'Belum ada ide tersimpan'}
              </p>
              <p className="mt-1 max-w-[240px] text-[14px] text-[var(--ios-secondary)]">
                {searchQuery
                  ? 'Coba kata kunci lain.'
                  : 'Ketuk tombol buat catatan untuk mencatat ide yang baru terlintas.'}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {pinnedNotes.length > 0 && (
                <section>
                  <h2 className="mb-1.5 px-2 text-[13px] font-semibold uppercase tracking-wide text-[var(--ios-secondary)]">
                    Disematkan
                  </h2>
                  <div className="overflow-hidden rounded-2xl bg-[var(--ios-card)] shadow-xs">
                    {pinnedNotes.map((note, idx) =>
                      renderNoteItem(note, idx === pinnedNotes.length - 1)
                    )}
                  </div>
                </section>
              )}

              {regularNotes.length > 0 && (
                <section>
                  {pinnedNotes.length > 0 && (
                    <h2 className="mb-1.5 px-2 text-[13px] font-semibold uppercase tracking-wide text-[var(--ios-secondary)]">
                      Semua Ide
                    </h2>
                  )}
                  <div className="overflow-hidden rounded-2xl bg-[var(--ios-card)] shadow-xs">
                    {regularNotes.map((note, idx) =>
                      renderNoteItem(note, idx === regularNotes.length - 1)
                    )}
                  </div>
                </section>
              )}
            </div>
          )}
        </main>

        {/* Mobile-only iOS Bottom Bar */}
        <footer className="safe-bottom fixed bottom-0 left-0 right-0 z-10 flex items-center justify-between border-t border-[var(--ios-separator)] bg-[var(--ios-card-elevated)] px-5 pt-3 backdrop-blur-xl md:hidden">
          <div className="w-8" />
          <span className="text-[12px] font-medium text-[var(--ios-secondary)]">
            {notes.length} Catatan
          </span>
          <button
            type="button"
            onClick={openNewNote}
            aria-label="Buat catatan ide baru"
            className="text-[var(--ios-accent)] active:opacity-60"
          >
            <SquarePen className="h-6 w-6" />
          </button>
        </footer>
      </aside>

      {/* Right Detail/Editor Pane (Tablet & Desktop only) */}
      <section className="hidden flex-1 flex-col md:flex">
        {activeNote || isCreatingNew ? (
          <NoteEditorPane
            note={isCreatingNew ? null : activeNote}
            isNew={isCreatingNew}
            onSave={handleSave}
            onDelete={handleDelete}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center bg-[var(--ios-card)] text-center">
            <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--ios-fill)] text-[var(--ios-accent)]">
              <Lightbulb className="h-8 w-8" />
            </div>
            <p className="text-[18px] font-semibold text-[var(--ios-label)]">
              Pilih atau buat ide baru
            </p>
            <p className="mt-1 max-w-xs text-[14px] text-[var(--ios-secondary)]">
              Pilih catatan di sebelah kiri untuk membaca atau mengedit, atau buat ide baru.
            </p>
          </div>
        )}
      </section>

      {/* Mobile Full-screen Editor Modal */}
      <NoteEditorModal
        note={isCreatingNew ? null : activeNote}
        isOpen={isMobileEditorOpen}
        onClose={() => setIsMobileEditorOpen(false)}
        onSave={handleSave}
        onDelete={handleDelete}
      />
    </div>
  );
}

export default App;
