import { useState, useEffect, useRef } from 'react';
import { User, Palette, ChevronsUpDown, Check } from 'lucide-react';

export type AppearanceMode =
  | 'system'
  | 'light'
  | 'dark'
  | 'midnight-gold'
  | 'ocean'
  | 'pine'
  | 'k-pink'
  | 'olive'
  | 'lavender';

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
  ];

  const activeTheme =
    themes.find((t) => t.id === profile.appearance) ?? themes[0];

  return (
    <div className="flex h-full w-full flex-col overflow-y-auto bg-[var(--ios-bg)] pb-28 md:pb-10">
      <header className="safe-top sticky top-0 z-10 bg-[var(--ios-bg)]/85 px-4 pb-3 backdrop-blur-xl md:px-8">
        <div className="mx-auto flex max-w-xl items-center justify-between">
          <h1 className="text-[34px] font-bold tracking-tight text-[var(--ios-label)] md:text-[28px]">
            Profil
          </h1>
          {savedToast && (
            <span className="flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-[13px] font-semibold text-emerald-600 dark:text-emerald-400">
              <Check className="h-3.5 w-3.5" />
              Tersimpan
            </span>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-xl space-y-6 px-4 pt-3 md:px-8">
        {/* Avatar & Name Preview */}
        <div className="flex items-center gap-4 rounded-2xl bg-[var(--ios-card)] p-4 shadow-xs">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[var(--ios-accent)]/15 text-[var(--ios-accent)]">
            <User className="h-8 w-8" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-[20px] font-bold text-[var(--ios-label)]">
              {profile.name || 'Pengguna'}
            </h2>
            <p className="truncate text-[14px] text-[var(--ios-secondary)]">
              {profile.goal || 'Atur target self-improvement kamu'}
            </p>
          </div>
        </div>

        {/* Profile Form */}
        <section>
          <h3 className="mb-1.5 px-2 text-[13px] font-semibold uppercase tracking-wide text-[var(--ios-secondary)]">
            Data Pengguna
          </h3>
          <div className="overflow-hidden rounded-2xl bg-[var(--ios-card)] shadow-xs">
            <div className="border-b border-[var(--ios-separator)] px-4 py-3">
              <label className="block text-[12px] font-medium text-[var(--ios-secondary)]">
                Nama Panggilan
              </label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) =>
                  setProfile((prev) => ({ ...prev, name: e.target.value }))
                }
                onBlur={handleSaveProfile}
                placeholder="Nama kamu..."
                className="mt-1 w-full bg-transparent text-[16px] font-medium text-[var(--ios-label)] placeholder:text-[var(--ios-secondary)]/60 focus:outline-none"
              />
            </div>

            <div className="px-4 py-3">
              <label className="block text-[12px] font-medium text-[var(--ios-secondary)]">
                Fokus / Target Self-Improve
              </label>
              <input
                type="text"
                value={profile.goal}
                onChange={(e) =>
                  setProfile((prev) => ({ ...prev, goal: e.target.value }))
                }
                onBlur={handleSaveProfile}
                placeholder="Contoh: Bangun bisnis & catat ide setiap hari"
                className="mt-1 w-full bg-transparent text-[16px] text-[var(--ios-label)] placeholder:text-[var(--ios-secondary)]/60 focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* Appearance / Theme Settings (Compact iOS Picker Row) */}
        <section>
          <h3 className="mb-1.5 px-2 text-[13px] font-semibold uppercase tracking-wide text-[var(--ios-secondary)]">
            Tampilan
          </h3>
          <div className="flex items-center justify-between rounded-2xl bg-[var(--ios-card)] px-4 py-3 shadow-xs">
            <div className="flex items-center gap-3">
              <Palette className="h-5 w-5 text-[var(--ios-accent)]" />
              <span className="text-[16px] font-medium text-[var(--ios-label)]">
                Tema Aplikasi
              </span>
            </div>

            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setIsThemeOpen((o) => !o)}
                aria-label="Pilih tema aplikasi"
                className="flex items-center gap-2 rounded-xl bg-[var(--ios-fill)] px-3 py-1.5 text-[14px] font-medium text-[var(--ios-label)] transition-transform active:scale-95"
              >
                <span
                  className="h-3 w-3 rounded-full border border-black/15"
                  style={{ backgroundColor: activeTheme.swatch }}
                />
                <span>{activeTheme.label}</span>
                <ChevronsUpDown className="h-3.5 w-3.5 text-[var(--ios-secondary)]" />
              </button>

              {isThemeOpen && (
                <div className="animate-ios-slide-up absolute right-0 top-full z-30 mt-2 max-h-64 w-52 overflow-y-auto rounded-2xl border border-[var(--ios-separator)] bg-[var(--ios-card-elevated)] p-1.5 shadow-2xl backdrop-blur-2xl">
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
