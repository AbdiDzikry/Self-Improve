import { useState, useEffect, useRef } from 'react';
import { Palette, ChevronsUpDown, Check } from 'lucide-react';

export type AppearanceMode =
  | 'system'
  | 'light'
  | 'dark'
  | 'midnight-gold'
  | 'ocean'
  | 'pine'
  | 'k-pink'
  | 'olive'
  | 'lavender'
  | 'liquid-glass'
  | 'neumorphism';

export interface UserProfile {
  name: string;
  goal: string;
  appearance: AppearanceMode;
}

const PROFILE_STORAGE_KEY = 'self-improve-profile-v1';

export function loadProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return { name: 'Sulthan', goal: '', appearance: 'system' };
    const parsed = JSON.parse(raw);
    return {
      name: parsed.name || 'Sulthan',
      goal: parsed.goal || '',
      appearance: parsed.appearance || 'system',
    };
  } catch {
    return { name: 'Sulthan', goal: '', appearance: 'system' };
  }
}

export function applyAppearance(mode: AppearanceMode) {
  if (mode === 'system') {
    delete document.documentElement.dataset.appearance;
  } else {
    document.documentElement.dataset.appearance = mode;
  }
}

export function ProfileView() {
  const [profile, setProfile] = useState<UserProfile>(loadProfile);
  const [savedToast, setSavedToast] = useState(false);
  const [isThemeOpen, setIsThemeOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsThemeOpen(false);
      }
    };
    if (isThemeOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isThemeOpen]);

  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
      applyAppearance(profile.appearance);
    } catch {
      // Ignore storage errors
    }
  }, [profile]);

  const handleAppearanceChange = (mode: AppearanceMode) => {
    setProfile((prev) => ({ ...prev, appearance: mode }));
  };

  const handleSaveProfile = () => {
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1800);
  };

  const themes: { id: AppearanceMode; label: string; swatch: string }[] = [
    { id: 'system', label: 'Otomatis (Sistem)', swatch: '#8E8E93' },
    { id: 'light', label: 'Terang (Light)', swatch: '#F2F2F7' },
    { id: 'dark', label: 'Gelap (Dark)', swatch: '#1C1C1E' },
    { id: 'midnight-gold', label: 'Midnight Gold', swatch: '#FFD60A' },
    { id: 'ocean', label: 'Ocean Blue', swatch: '#38BDF8' },
    { id: 'pine', label: 'Pinus (Pine)', swatch: '#34D399' },
    { id: 'k-pink', label: 'Pink Korea', swatch: '#EC4899' },
    { id: 'olive', label: 'Olive', swatch: '#A3B18A' },
    { id: 'lavender', label: 'Lavender', swatch: '#8B5CF6' },
    { id: 'liquid-glass', label: 'Liquid Glass', swatch: '#0EA5E9' },
    { id: 'neumorphism', label: 'Neumorphism', swatch: '#E6E9EF' },
  ];

  const activeTheme =
    themes.find((t) => t.id === profile.appearance) ?? themes[0];

  const initial = (profile.name || 'S').trim().charAt(0).toUpperCase();

  return (
    <div className="flex h-full w-full flex-col overflow-y-auto pb-28 md:pb-10">
      {/* iOS Frosted Large Title Header */}
      <header className="safe-top sticky top-0 z-10 border-b border-[var(--ios-separator)]/50 bg-[var(--ios-bg)]/80 px-4 pb-3 pt-2 backdrop-blur-2xl md:px-8">
        <div className="mx-auto flex max-w-xl items-end justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ios-secondary)]">
              Pengaturan
            </p>
            <h1 className="text-[32px] font-bold leading-tight tracking-tight text-[var(--ios-label)]">
              Profil
            </h1>
          </div>
          {savedToast && (
            <span className="mb-1 flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-[12px] font-semibold text-emerald-600 dark:text-emerald-400">
              <Check className="h-3.5 w-3.5" />
              Tersimpan
            </span>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-xl space-y-6 px-4 pt-5 md:px-8">
        {/* Apple ID Style Centered Profile Hero */}
        <section className="flex flex-col items-center rounded-2xl bg-[var(--ios-card)] px-5 py-6 text-center shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <div className="mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[var(--ios-accent)] to-[var(--ios-accent)]/70 text-[32px] font-bold text-white shadow-sm">
            {initial}
          </div>
          <h2 className="text-[22px] font-bold tracking-tight text-[var(--ios-label)]">
            {profile.name || 'Pengguna'}
          </h2>
          <p className="mt-0.5 max-w-xs truncate text-[14px] text-[var(--ios-secondary)]">
            {profile.goal || 'Atur target self-improvement kamu'}
          </p>
        </section>

        {/* iOS Inset Grouped Form */}
        <section>
          <h3 className="mb-1.5 px-3 text-[12px] font-semibold uppercase tracking-wider text-[var(--ios-secondary)]">
            Data Pengguna
          </h3>
          <div className="overflow-hidden rounded-2xl bg-[var(--ios-card)] shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <div className="flex items-center gap-3 px-4 py-3">
              <label className="w-28 shrink-0 text-[15px] font-medium text-[var(--ios-label)]">
                Nama
              </label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) =>
                  setProfile((prev) => ({ ...prev, name: e.target.value }))
                }
                onBlur={handleSaveProfile}
                placeholder="Nama kamu..."
                className="w-full bg-transparent text-right text-[15px] text-[var(--ios-secondary)] placeholder:text-[var(--ios-secondary)]/50 focus:text-[var(--ios-label)] focus:outline-none"
              />
            </div>

            <div className="ml-4 h-px bg-[var(--ios-separator)]/50" />

            <div className="flex items-center gap-3 px-4 py-3">
              <label className="w-28 shrink-0 text-[15px] font-medium text-[var(--ios-label)]">
                Fokus
              </label>
              <input
                type="text"
                value={profile.goal}
                onChange={(e) =>
                  setProfile((prev) => ({ ...prev, goal: e.target.value }))
                }
                onBlur={handleSaveProfile}
                placeholder="Target self-improve..."
                className="w-full bg-transparent text-right text-[15px] text-[var(--ios-secondary)] placeholder:text-[var(--ios-secondary)]/50 focus:text-[var(--ios-label)] focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* iOS Settings Appearance Row */}
        <section>
          <h3 className="mb-1.5 px-3 text-[12px] font-semibold uppercase tracking-wider text-[var(--ios-secondary)]">
            Tampilan
          </h3>
          <div className="flex items-center justify-between rounded-2xl bg-[var(--ios-card)] px-4 py-3 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--ios-accent)] text-white">
                <Palette className="h-4 w-4" />
              </span>
              <span className="text-[15px] font-medium text-[var(--ios-label)]">
                Tema Aplikasi
              </span>
            </div>

            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setIsThemeOpen((o) => !o)}
                aria-label="Pilih tema aplikasi"
                className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-[14px] font-medium text-[var(--ios-secondary)] transition-colors active:bg-[var(--ios-fill)]"
              >
                <span
                  className="h-3 w-3 rounded-full border border-black/15"
                  style={{ backgroundColor: activeTheme.swatch }}
                />
                <span>{activeTheme.label}</span>
                <ChevronsUpDown className="h-3.5 w-3.5 opacity-70" />
              </button>

              {isThemeOpen && (
                <div className="animate-ios-slide-up absolute right-0 top-full z-30 mt-2 max-h-64 w-52 overflow-y-auto rounded-2xl border border-[var(--ios-separator)]/60 bg-[var(--ios-card-elevated)] p-1.5 shadow-2xl backdrop-blur-2xl">
                  {themes.map((item) => {
                    const isActive = profile.appearance === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          handleAppearanceChange(item.id);
                          setIsThemeOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[14px] transition-colors active:bg-[var(--ios-fill)] ${
                          isActive
                            ? 'bg-[var(--ios-fill)] font-semibold text-[var(--ios-label)]'
                            : 'text-[var(--ios-label)] hover:bg-[var(--ios-fill)]/60'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                            style={{ backgroundColor: item.swatch }}
                          />
                          <span>{item.label}</span>
                        </div>
                        {isActive && (
                          <Check className="h-4 w-4 text-[var(--ios-accent)]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
