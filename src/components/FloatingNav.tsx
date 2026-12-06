import { Lightbulb, SquarePen } from 'lucide-react';

export type NavTab = 'notes';

interface FloatingNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onNewNote: () => void;
}

export function FloatingNav({
  activeTab,
  onSelectTab,
  onNewNote,
}: FloatingNavProps) {
  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[var(--ios-separator)] bg-[var(--ios-card-elevated)] p-1.5 shadow-lg backdrop-blur-2xl md:bottom-auto md:left-4 md:top-1/2 md:-translate-x-0 md:-translate-y-1/2 md:flex-col"
    >
      <button
        type="button"
        onClick={() => onSelectTab('notes')}
        aria-label="Catatan Ide"
        title="Catatan Ide"
        className={`flex h-11 w-11 items-center justify-center rounded-full transition-all active:scale-95 ${
          activeTab === 'notes'
            ? 'bg-[var(--ios-accent)]/15 text-[var(--ios-accent)]'
            : 'text-[var(--ios-secondary)] hover:text-[var(--ios-label)]'
        }`}
      >
        <Lightbulb className="h-5 w-5" />
      </button>

      <div className="h-5 w-px bg-[var(--ios-separator)] md:h-px md:w-5" />

      <button
        type="button"
        onClick={onNewNote}
        aria-label="Buat ide baru"
        title="Buat ide baru"
        className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--ios-accent)] text-white shadow-sm transition-transform active:scale-95"
      >
        <SquarePen className="h-5 w-5" />
      </button>
    </nav>
  );
}
