import { Lightbulb, Briefcase, Sparkles, Camera, User } from 'lucide-react';

export type NavTab = 'notes' | 'business' | 'ningsih' | 'camera' | 'profile';

interface FloatingNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

export function FloatingNav({ activeTab, onSelectTab }: FloatingNavProps) {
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
        className={`flex h-11 w-11 items-center justify-center rounded-full transition-all duration-200 hover:scale-105 active:scale-90 ${
          activeTab === 'notes'
            ? 'bg-[var(--ios-accent)]/15 text-[var(--ios-accent)]'
            : 'text-[var(--ios-secondary)] hover:text-[var(--ios-label)]'
        }`}
      >
        <Lightbulb className="h-5 w-5" />
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('business')}
        aria-label="Ide Bisnis"
        title="Ide Bisnis"
        className={`flex h-11 w-11 items-center justify-center rounded-full transition-all duration-200 hover:scale-105 active:scale-90 ${
          activeTab === 'business'
            ? 'bg-[var(--ios-accent)]/15 text-[var(--ios-accent)]'
            : 'text-[var(--ios-secondary)] hover:text-[var(--ios-label)]'
        }`}
      >
        <Briefcase className="h-5 w-5" />
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('ningsih')}
        aria-label="Ningsih AI"
        title="Ningsih AI"
        className={`flex h-11 w-11 items-center justify-center rounded-full transition-all duration-200 hover:scale-105 active:scale-90 ${
          activeTab === 'ningsih'
            ? 'bg-[var(--ios-accent)]/15 text-[var(--ios-accent)]'
            : 'text-[var(--ios-secondary)] hover:text-[var(--ios-label)]'
        }`}
      >
        <Sparkles className="h-5 w-5" />
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('camera')}
        aria-label="Kamera Polaroid"
        title="Kamera Polaroid"
        className={`flex h-11 w-11 items-center justify-center rounded-full transition-all duration-200 hover:scale-105 active:scale-90 ${
          activeTab === 'camera'
            ? 'bg-[var(--ios-accent)]/15 text-[var(--ios-accent)]'
            : 'text-[var(--ios-secondary)] hover:text-[var(--ios-label)]'
        }`}
      >
        <Camera className="h-5 w-5" />
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('profile')}
        aria-label="Profil & Tema"
        title="Profil & Tema"
        className={`flex h-11 w-11 items-center justify-center rounded-full transition-all duration-200 hover:scale-105 active:scale-90 ${
          activeTab === 'profile'
            ? 'bg-[var(--ios-accent)]/15 text-[var(--ios-accent)]'
            : 'text-[var(--ios-secondary)] hover:text-[var(--ios-label)]'
        }`}
      >
        <User className="h-5 w-5" />
      </button>
    </nav>
  );
}
