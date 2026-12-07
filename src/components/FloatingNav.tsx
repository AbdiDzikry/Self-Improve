import { Lightbulb, Briefcase, Sparkles, Camera, User, Dumbbell, Wallet, QrCode, Cat, Dices } from 'lucide-react';

export type NavTab = 'notes' | 'business' | 'ningsih' | 'camera' | 'workout' | 'cashflow' | 'qr' | 'pet' | 'wheel' | 'profile';

interface FloatingNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

export function FloatingNav({ activeTab, onSelectTab }: FloatingNavProps) {
  return (
    <nav
      aria-label="Navigasi utama"
      className="liquid-bottom-bar bottom-5 left-1/2 z-30 flex w-[220px] -translate-x-1/2 items-center gap-4 overflow-x-auto rounded-full p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:bottom-auto md:left-4 md:top-1/2 md:w-auto md:-translate-x-0 md:-translate-y-1/2 md:flex-col md:gap-2.5 md:overflow-visible"
    >
      <button
        type="button"
        onClick={() => onSelectTab('notes')}
        aria-label="Catatan Ide"
        title="Catatan Ide"
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-transform duration-150 active:scale-90 md:h-11 md:w-11 ${
          activeTab === 'notes'
            ? 'bg-[var(--ios-accent)]/15 text-[var(--ios-accent)]'
            : 'text-[var(--ios-secondary)]'
        }`}
      >
        <Lightbulb className="h-5 w-5" strokeWidth={activeTab === 'notes' ? 2.2 : 1.75} />
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('business')}
        aria-label="Ide Bisnis"
        title="Ide Bisnis"
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-transform duration-150 active:scale-90 md:h-11 md:w-11 ${
          activeTab === 'business'
            ? 'bg-[var(--ios-accent)]/15 text-[var(--ios-accent)]'
            : 'text-[var(--ios-secondary)]'
        }`}
      >
        <Briefcase className="h-5 w-5" strokeWidth={activeTab === 'business' ? 2.2 : 1.75} />
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('ningsih')}
        aria-label="Ningsih AI"
        title="Ningsih AI"
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-transform duration-150 active:scale-90 md:h-11 md:w-11 ${
          activeTab === 'ningsih'
            ? 'bg-[var(--ios-accent)]/15 text-[var(--ios-accent)]'
            : 'text-[var(--ios-secondary)]'
        }`}
      >
        <Sparkles className="h-5 w-5" strokeWidth={activeTab === 'ningsih' ? 2.2 : 1.75} />
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('camera')}
        aria-label="Kamera Polaroid"
        title="Kamera Polaroid"
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-transform duration-150 active:scale-90 md:h-11 md:w-11 ${
          activeTab === 'camera'
            ? 'bg-[var(--ios-accent)]/15 text-[var(--ios-accent)]'
            : 'text-[var(--ios-secondary)]'
        }`}
      >
        <Camera className="h-5 w-5" strokeWidth={activeTab === 'camera' ? 2.2 : 1.75} />
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('workout')}
        aria-label="Tantangan Harian"
        title="Tantangan Harian"
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-transform duration-150 active:scale-90 md:h-11 md:w-11 ${
          activeTab === 'workout'
            ? 'bg-[var(--ios-accent)]/15 text-[var(--ios-accent)]'
            : 'text-[var(--ios-secondary)]'
        }`}
      >
        <Dumbbell className="h-5 w-5" strokeWidth={activeTab === 'workout' ? 2.2 : 1.75} />
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('cashflow')}
        aria-label="Cashflow Pribadi"
        title="Cashflow Pribadi"
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-transform duration-150 active:scale-90 md:h-11 md:w-11 ${
          activeTab === 'cashflow'
            ? 'bg-[var(--ios-accent)]/15 text-[var(--ios-accent)]'
            : 'text-[var(--ios-secondary)]'
        }`}
      >
        <Wallet className="h-5 w-5" strokeWidth={activeTab === 'cashflow' ? 2.2 : 1.75} />
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('qr')}
        aria-label="QR Instan"
        title="QR Instan"
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-transform duration-150 active:scale-90 md:h-11 md:w-11 ${
          activeTab === 'qr'
            ? 'bg-[var(--ios-accent)]/15 text-[var(--ios-accent)]'
            : 'text-[var(--ios-secondary)]'
        }`}
      >
        <QrCode className="h-5 w-5" strokeWidth={activeTab === 'qr' ? 2.2 : 1.75} />
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('pet')}
        aria-label="Virtual Pet"
        title="Virtual Pet"
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-all duration-200 hover:scale-105 active:scale-90 md:h-11 md:w-11 ${
          activeTab === 'pet'
            ? 'bg-[var(--ios-accent)]/15 text-[var(--ios-accent)]'
            : 'text-[var(--ios-secondary)] hover:text-[var(--ios-label)]'
        }`}
      >
        <Cat className="h-5 w-5" strokeWidth={activeTab === 'pet' ? 2.2 : 1.75} />
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('wheel')}
        aria-label="Roda Keputusan"
        title="Roda Keputusan"
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-all duration-200 hover:scale-105 active:scale-90 md:h-11 md:w-11 ${
          activeTab === 'wheel'
            ? 'bg-[var(--ios-accent)]/15 text-[var(--ios-accent)]'
            : 'text-[var(--ios-secondary)] hover:text-[var(--ios-label)]'
        }`}
      >
        <Dices className="h-5 w-5" strokeWidth={activeTab === 'wheel' ? 2.2 : 1.75} />
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('profile')}
        aria-label="Profil & Tema"
        title="Profil & Tema"
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-transform duration-150 active:scale-90 md:h-11 md:w-11 ${
          activeTab === 'profile'
            ? 'bg-[var(--ios-accent)]/15 text-[var(--ios-accent)]'
            : 'text-[var(--ios-secondary)]'
        }`}
      >
        <User className="h-5 w-5" strokeWidth={activeTab === 'profile' ? 2.2 : 1.75} />
      </button>
    </nav>
  );
}
