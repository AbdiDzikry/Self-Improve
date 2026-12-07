import { useState, useMemo, useEffect } from 'react';
import { Search, SquarePen, Pin, Trash2, Lightbulb, Layers } from 'lucide-react';
import { useNotes } from './hooks/useNotes';
import { useBoards } from './hooks/useBoards';
import { NoteEditorModal } from './components/NoteEditorModal';
import { NoteEditorPane } from './components/NoteEditorPane';
import { FloatingNav, type NavTab } from './components/FloatingNav';
import { IdeaReviewDeck } from './components/IdeaReviewDeck';
import { TrashModal } from './components/TrashModal';
import { BusinessIdeasView } from './components/BusinessIdeasView';
import { NingsihChatView, type NingsihContext } from './components/NingsihChatView';
import { ProfileView, loadProfile, applyAppearance } from './components/ProfileView';
import { PolaroidCameraView } from './components/PolaroidCameraView';
import { WorkoutQuestView } from './components/WorkoutQuestView';
import { CashflowView } from './components/CashflowView';
import { QrGeneratorView } from './components/QrGeneratorView';
import { VirtualPetView } from './components/VirtualPetView';
import { SpinWheelView } from './components/SpinWheelView';
import { DraggableNingsihButton } from './components/DraggableNingsihButton';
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
  const {
    notes,
    trashedNotes,
    addNote,
    updateNote,
    moveToTrash,
    restoreNote,
    permanentDelete,
    emptyTrash,
    togglePin,
  } = useNotes();
  const [activeTab, setActiveTab] = useState<NavTab>('notes');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [isMobileEditorOpen, setIsMobileEditorOpen] = useState(false);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [isTrashOpen, setIsTrashOpen] = useState(false);
  const [quickNingsihContext, setQuickNingsihContext] =
    useState<NingsihContext | null>(null);
  const [quickNingsihPrompt, setQuickNingsihPrompt] = useState('');
  const [selectedBoard, setSelectedBoard] = useState<string>('Semua');
  const [isAddingBoard, setIsAddingBoard] = useState(false);
  const [newBoardName, setNewBoardName] = useState('');
  const { boards, addBoard } = useBoards();

  useEffect(() => {
    applyAppearance(loadProfile().appearance);
  }, []);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notes.filter((n) => {
      if (selectedBoard !== 'Semua' && n.board !== selectedBoard) return false;
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q)
      );
    });
  }, [notes, searchQuery, selectedBoard]);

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

  const handleSave = (
    title: string,
    content: string,
    pinned: boolean,
    board?: string
  ) => {
    if (activeNote && !isCreatingNew) {
      updateNote(activeNote.id, { title, content, pinned, board });
    } else {
      const created = addNote(title, content, pinned, board);
      setSelectedId(created.id);
      setIsCreatingNew(false);
    }
  };

  const handleDevelopWithAI = (title: string, content: string) => {
    const prompt = `Kembangkan ide ini menjadi konsep & langkah eksekusi:\n\nJudul: ${
      title || 'Tanpa Judul'
    }\n${content}`;
    setQuickNingsihPrompt(prompt);
    setQuickNingsihContext('notes');
    setIsMobileEditorOpen(false);
  };

  const handleDelete = (id: string) => {
    moveToTrash(id);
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
    <div className="flex h-dvh w-full md:pl-20">
      <FloatingNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
      />

      <div
        key={activeTab}
        className="animate-ios-tab flex h-full w-full"
      >
      {activeTab === 'profile' ? (
        <ProfileView />
      ) : activeTab === 'camera' ? (
        <PolaroidCameraView />
      ) : activeTab === 'workout' ? (
        <WorkoutQuestView />
      ) : activeTab === 'cashflow' ? (
        <CashflowView />
      ) : activeTab === 'qr' ? (
        <QrGeneratorView />
      ) : activeTab === 'pet' ? (
        <VirtualPetView />
      ) : activeTab === 'wheel' ? (
        <SpinWheelView />
      ) : activeTab === 'ningsih' ? (
        <NingsihChatView />
      ) : activeTab === 'business' ? (
        <BusinessIdeasView />
      ) : (
        <>
          {/* Left Sidebar (Full width on Mobile, Fixed Sidebar on Tablet/Desktop) */}
      <aside className="flex h-full w-full flex-col border-[var(--ios-separator)] md:w-80 md:shrink-0 md:border-r lg:w-96">
        {/* Sticky Frosted Header */}
        <header className="safe-top sticky top-0 z-10 bg-[var(--ios-bg)]/85 px-4 pb-3 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <h1 className="text-[34px] font-bold tracking-tight text-[var(--ios-label)] md:text-[28px]">
              Catatan Ide
            </h1>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsReviewOpen(true)}
                aria-label="Review ide ala Tinder"
                title="Review Ide"
                className="text-[var(--ios-secondary)] hover:text-[var(--ios-accent)] active:opacity-60"
              >
                <Layers className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setIsTrashOpen(true)}
                aria-label="Buka tong sampah"
                title="Tong Sampah"
                className="relative text-[var(--ios-secondary)] hover:text-[var(--ios-red)] active:opacity-60"
              >
                <Trash2 className="h-5 w-5" />
                {trashedNotes.length > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--ios-red)] px-1 text-[10px] font-bold text-white">
                    {trashedNotes.length}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={openNewNote}
                aria-label="Buat catatan ide baru"
                title="Buat Ide Baru"
                className="text-[var(--ios-accent)] active:opacity-60"
              >
                <SquarePen className="h-6 w-6" />
              </button>
            </div>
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

          <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {['Semua', ...boards].map((b) => {
              const active = selectedBoard === b;
              return (
                <button
                  key={b}
                  type="button"
                  onClick={() => setSelectedBoard(b)}
                  className={`shrink-0 rounded-full px-3 py-1 text-[12px] font-semibold transition-colors ${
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
                    setSelectedBoard(clean);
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
                  className="w-24 rounded-full bg-[var(--ios-fill)] px-3 py-1 text-[12px] text-[var(--ios-label)] focus:outline-none"
                />
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setIsAddingBoard(true)}
                className="shrink-0 rounded-full bg-[var(--ios-fill)] px-2.5 py-1 text-[12px] font-semibold text-[var(--ios-accent)]"
              >
                + Tambah
              </button>
            )}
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
      </aside>

      {/* Right Detail/Editor Pane (Tablet & Desktop only) */}
      <section className="hidden flex-1 flex-col md:flex">
        {activeNote || isCreatingNew ? (
          <NoteEditorPane
            note={isCreatingNew ? null : activeNote}
            isNew={isCreatingNew}
            onSave={handleSave}
            onDelete={handleDelete}
            onDevelopWithAI={handleDevelopWithAI}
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

      {/* Tinder-style Idea Review Deck */}
      <IdeaReviewDeck
        notes={notes}
        isOpen={isReviewOpen}
        onClose={() => setIsReviewOpen(false)}
        onDiscard={handleDelete}
      />

      {/* Trash Modal (30-day auto delete) */}
      <TrashModal
        trashedNotes={trashedNotes}
        isOpen={isTrashOpen}
        onClose={() => setIsTrashOpen(false)}
        onRestore={restoreNote}
        onPermanentDelete={permanentDelete}
        onEmptyTrash={emptyTrash}
      />
        </>
      )}
      </div>

      {/* Draggable Peek Ningsih Button on each feature menu */}
      {activeTab !== 'ningsih' && activeTab !== 'profile' && activeTab !== 'camera' && (
        <DraggableNingsihButton
          onClick={() =>
            setQuickNingsihContext(activeTab === 'business' ? 'business' : 'notes')
          }
          title={`Tanya Ningsih (${activeTab === 'business' ? 'Ide Bisnis' : 'Catatan Ide'})`}
        />
      )}

      {/* Context-aware Ningsih Quick Modal */}
      {quickNingsihContext && (
        <div className="animate-ios-slide-up fixed inset-0 z-50 md:inset-auto md:bottom-6 md:right-6 md:h-[560px] md:w-[400px] md:overflow-hidden md:rounded-3xl md:border md:border-[var(--ios-separator)] md:shadow-2xl">
          <NingsihChatView
            focusContext={quickNingsihContext}
            initialPrompt={quickNingsihPrompt}
            onClose={() => {
              setQuickNingsihContext(null);
              setQuickNingsihPrompt('');
            }}
          />
        </div>
      )}
    </div>
  );
}

export default App;
