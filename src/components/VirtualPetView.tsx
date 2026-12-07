import { useState, useEffect } from 'react';
import { Cat, Utensils, Gamepad2, Moon, Heart, Sparkles } from 'lucide-react';

interface PetState {
  name: string;
  hunger: number; // 0-100
  energy: number; // 0-100
  mood: number; // 0-100
  xp: number;
  lastUpdated: number;
}

type PetAction = 'idle' | 'happy' | 'eating' | 'playing' | 'sleeping';

const PET_STORAGE_KEY = 'self-improve-pet-v1';

const CAT_QUOTES: Record<PetAction, string[]> = {
  idle: ['Meow~', 'Lagi santai nih~', 'Jangan lupa minum air ya!'],
  happy: ['Purrrr~ ❤️', 'Enak banget dielus!', 'Meow! Sayang kamu~'],
  eating: ['Nyam nyam~ 🐟', 'Enak banget!', 'Kenyanggg~'],
  playing: ['Asik! Tangkap bolanya! 🧶', 'Weee~ seru!', 'Lagi dong!'],
  sleeping: ['Zzz... 💤', 'Ngantuk berat...', 'Mimpi ikan asin...'],
};

function clamp(val: number): number {
  return Math.max(0, Math.min(100, Math.round(val)));
}

function loadPetState(): PetState {
  try {
    const raw = localStorage.getItem(PET_STORAGE_KEY);
    if (!raw) {
      return {
        name: 'Mochi',
        hunger: 80,
        energy: 85,
        mood: 85,
        xp: 0,
        lastUpdated: Date.now(),
      };
    }
    const parsed = JSON.parse(raw) as PetState;
    const hoursPassed = Math.max(
      0,
      (Date.now() - (parsed.lastUpdated || Date.now())) / (1000 * 60 * 60)
    );
    return {
      name: parsed.name || 'Mochi',
      hunger: clamp(parsed.hunger - hoursPassed * 4),
      energy: clamp(parsed.energy - hoursPassed * 2),
      mood: clamp(parsed.mood - hoursPassed * 3),
      xp: parsed.xp || 0,
      lastUpdated: Date.now(),
    };
  } catch {
    return {
      name: 'Mochi',
      hunger: 80,
      energy: 85,
      mood: 85,
      xp: 0,
      lastUpdated: Date.now(),
    };
  }
}

export function VirtualPetView() {
  const [pet, setPet] = useState<PetState>(loadPetState);
  const [action, setAction] = useState<PetAction>('idle');
  const [bubble, setBubble] = useState('Meow~ Ketuk aku buat main!');
  const [isEditingName, setIsEditingName] = useState(false);
  const [posX, setPosX] = useState(0);
  const [facingRight, setFacingRight] = useState(true);

  useEffect(() => {
    if (action !== 'idle') return;
    const interval = window.setInterval(() => {
      const nextX = Math.floor(Math.random() * 150) - 75; // -75px to +75px (can peek off-screen of circle)
      setPosX((prev) => {
        setFacingRight(nextX >= prev);
        return nextX;
      });
    }, 2200);
    return () => window.clearInterval(interval);
  }, [action]);

  useEffect(() => {
    try {
      localStorage.setItem(
        PET_STORAGE_KEY,
        JSON.stringify({ ...pet, lastUpdated: Date.now() })
      );
    } catch {
      // Ignore storage errors
    }
  }, [pet]);

  const triggerAction = (nextAction: PetAction) => {
    setAction(nextAction);
    const quotes = CAT_QUOTES[nextAction];
    setBubble(quotes[Math.floor(Math.random() * quotes.length)]);
    setTimeout(() => {
      setAction('idle');
    }, 1800);
  };

  const handlePetCat = () => {
    setPet((prev) => ({
      ...prev,
      mood: clamp(prev.mood + 8),
      xp: prev.xp + 5,
    }));
    triggerAction('happy');
  };

  const handleFeed = () => {
    setPet((prev) => ({
      ...prev,
      hunger: clamp(prev.hunger + 25),
      mood: clamp(prev.mood + 5),
      xp: prev.xp + 10,
    }));
    triggerAction('eating');
  };

  const handlePlay = () => {
    if (pet.energy < 15) {
      setBubble('Capek banget... tidur dulu yuk 💤');
      return;
    }
    setPet((prev) => ({
      ...prev,
      mood: clamp(prev.mood + 20),
      energy: clamp(prev.energy - 15),
      hunger: clamp(prev.hunger - 8),
      xp: prev.xp + 15,
    }));
    triggerAction('playing');
  };

  const handleSleep = () => {
    setPet((prev) => ({
      ...prev,
      energy: clamp(prev.energy + 35),
      hunger: clamp(prev.hunger - 5),
      xp: prev.xp + 10,
    }));
    triggerAction('sleeping');
  };

  const level = Math.floor(pet.xp / 100) + 1;
  const levelProgress = pet.xp % 100;

  return (
    <div className="flex h-full w-full flex-col overflow-y-auto pb-28 md:pb-10">
      {/* iOS Frosted Large Title Header */}
      <header className="safe-top sticky top-0 z-10 border-b border-[var(--ios-separator)]/50 bg-[var(--ios-bg)]/80 px-4 pb-3 pt-2 backdrop-blur-2xl md:px-8">
        <div className="mx-auto flex max-w-xl items-end justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ios-secondary)]">
              Virtual Pet
            </p>
            {isEditingName ? (
              <input
                type="text"
                autoFocus
                value={pet.name}
                onChange={(e) => setPet((p) => ({ ...p, name: e.target.value }))}
                onBlur={() => setIsEditingName(false)}
                onKeyDown={(e) => e.key === 'Enter' && setIsEditingName(false)}
                className="w-40 rounded-lg bg-[var(--ios-fill)] px-2 py-0.5 text-[26px] font-bold text-[var(--ios-label)] focus:outline-none"
              />
            ) : (
              <button
                type="button"
                onClick={() => setIsEditingName(true)}
                className="text-left text-[32px] font-bold leading-tight tracking-tight text-[var(--ios-label)]"
                title="Ketuk untuk ganti nama"
              >
                {pet.name || 'Mochi'}
              </button>
            )}
          </div>

          <span className="mb-1 flex items-center gap-1 rounded-full bg-[var(--ios-accent)]/15 px-3 py-1 text-[12px] font-bold text-[var(--ios-accent)]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Lv.{level}</span>
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-xl space-y-5 px-4 pt-4 md:px-8">
        {/* Interactive Cat Stage */}
        <section className="relative flex flex-col items-center justify-center rounded-2xl bg-[var(--ios-card)] px-5 py-8 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          {/* Speech Bubble */}
          <div className="mb-4 rounded-2xl bg-[var(--ios-fill)] px-4 py-1.5 text-[13px] font-semibold text-[var(--ios-label)]">
            {bubble}
          </div>

          {/* Interactive Animated 2.5D Full-Body Cat inside Circular Viewport */}
          <div className="relative flex h-44 w-44 items-end justify-center overflow-hidden rounded-full border-2 border-[var(--ios-separator)]/40 bg-gradient-to-b from-[var(--ios-bg)] to-[var(--ios-fill)] pb-3 shadow-inner [perspective:600px]">
            <button
              type="button"
              onClick={handlePetCat}
              aria-label="Elus kucing"
              style={{
                transform: `translateX(${action === 'sleeping' ? 0 : posX}px) scaleX(${
                  facingRight ? 1 : -1
                }) rotateY(${facingRight ? -12 : 12}deg)`,
              }}
              className={`relative transition-transform duration-1000 ease-in-out active:scale-95 ${
                action === 'playing'
                  ? 'animate-bounce'
                  : action === 'happy'
                    ? 'scale-110'
                    : ''
              }`}
            >
              {/* 2.5D Ground Shadow */}
              <div className="mx-auto -mb-2 h-3 w-20 rounded-full bg-black/15 blur-[3px]" />

              {/* 2.5D Full-Body Cute SVG Cat */}
              <svg viewBox="0 0 120 120" className="h-28 w-28 drop-shadow-[0_6px_8px_rgba(0,0,0,0.18)]">
                <defs>
                  <radialGradient id="catHeadGrad" cx="40%" cy="35%" r="65%">
                    <stop offset="0%" stopColor="#FFD180" />
                    <stop offset="65%" stopColor="#FFB340" />
                    <stop offset="100%" stopColor="#E68A00" />
                  </radialGradient>
                  <radialGradient id="catBodyGrad" cx="40%" cy="30%" r="70%">
                    <stop offset="0%" stopColor="#FFCA7A" />
                    <stop offset="70%" stopColor="#FFA726" />
                    <stop offset="100%" stopColor="#D97706" />
                  </radialGradient>
                </defs>
                {/* Tail */}
                <path
                  d="M28 88 Q10 75 18 58"
                  stroke="#E68A00"
                  strokeWidth="8"
                  fill="none"
                  strokeLinecap="round"
                />
                {/* Body */}
                <ellipse cx="60" cy="86" rx="26" ry="20" fill="url(#catBodyGrad)" />
                {/* Belly */}
                <ellipse cx="60" cy="89" rx="15" ry="13" fill="#FFF3E0" />
                {/* Paws */}
                <ellipse cx="45" cy="103" rx="7" ry="4.5" fill="#E68A00" />
                <ellipse cx="75" cy="103" rx="7" ry="4.5" fill="#E68A00" />
                {/* Ears */}
                <polygon points="33,44 38,18 54,34" fill="#E68A00" />
                <polygon points="87,44 82,18 66,34" fill="#E68A00" />
                <polygon points="37,40 40,24 50,35" fill="#FFD1DC" />
                <polygon points="83,40 80,24 70,35" fill="#FFD1DC" />
                {/* Head */}
                <ellipse cx="60" cy="52" rx="28" ry="24" fill="url(#catHeadGrad)" />
                {/* Cheeks */}
                <circle cx="40" cy="57" r="4" fill="#FF8DA1" opacity="0.5" />
                <circle cx="80" cy="57" r="4" fill="#FF8DA1" opacity="0.5" />
                {/* Eyes */}
                {action === 'sleeping' ? (
                  <>
                    <path d="M44 49 Q49 53 54 49" stroke="#1C1C1E" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                    <path d="M66 49 Q71 53 76 49" stroke="#1C1C1E" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                  </>
                ) : action === 'happy' ? (
                  <>
                    <path d="M44 51 Q49 45 54 51" stroke="#1C1C1E" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                    <path d="M66 51 Q71 45 76 51" stroke="#1C1C1E" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                  </>
                ) : (
                  <>
                    <circle cx="49" cy="49" r="3.8" fill="#1C1C1E" />
                    <circle cx="71" cy="49" r="3.8" fill="#1C1C1E" />
                    <circle cx="50.2" cy="47.5" r="1.3" fill="#FFFFFF" />
                    <circle cx="72.2" cy="47.5" r="1.3" fill="#FFFFFF" />
                  </>
                )}
                {/* Nose & Mouth */}
                <polygon points="58,55 62,55 60,58" fill="#FF6B8B" />
                <path
                  d={
                    action === 'eating'
                      ? 'M55 61 Q60 67 65 61'
                      : 'M55 60 Q57.5 63 60 60 Q62.5 63 65 60'
                  }
                  stroke="#1C1C1E"
                  strokeWidth="2"
                  fill="none"
                  strokeLinecap="round"
                />
              </svg>

              {action === 'happy' && (
                <Heart className="absolute right-2 top-1 h-5 w-5 animate-ping text-[var(--ios-red)] fill-current" />
              )}
            </button>
          </div>

          <p className="mt-3 text-[12px] text-[var(--ios-secondary)]">
            Ketuk {pet.name || 'Mochi'} untuk mengelus • {levelProgress}/100 XP ke Lv.{level + 1}
          </p>
        </section>

        {/* Action Buttons */}
        <section className="grid grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={handleFeed}
            className="flex flex-col items-center gap-1.5 rounded-xl bg-[var(--ios-card)] py-3.5 text-[13px] font-semibold text-[var(--ios-label)] shadow-[0_1px_3px_rgba(0,0,0,0.04)] active:scale-95"
          >
            <Utensils className="h-5 w-5 text-[var(--ios-accent)]" />
            <span>Makan</span>
          </button>

          <button
            type="button"
            onClick={handlePlay}
            className="flex flex-col items-center gap-1.5 rounded-xl bg-[var(--ios-card)] py-3.5 text-[13px] font-semibold text-[var(--ios-label)] shadow-[0_1px_3px_rgba(0,0,0,0.04)] active:scale-95"
          >
            <Gamepad2 className="h-5 w-5 text-[var(--ios-green)]" />
            <span>Main</span>
          </button>

          <button
            type="button"
            onClick={handleSleep}
            className="flex flex-col items-center gap-1.5 rounded-xl bg-[var(--ios-card)] py-3.5 text-[13px] font-semibold text-[var(--ios-label)] shadow-[0_1px_3px_rgba(0,0,0,0.04)] active:scale-95"
          >
            <Moon className="h-5 w-5 text-[var(--ios-blue)]" />
            <span>Tidur</span>
          </button>
        </section>

        {/* Pet Stats Bars */}
        <section className="space-y-3 rounded-2xl bg-[var(--ios-card)] p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          {[
            { label: 'Kenyang', value: pet.hunger, color: 'var(--ios-accent)' },
            { label: 'Energi', value: pet.energy, color: 'var(--ios-blue)' },
            { label: 'Mood', value: pet.mood, color: 'var(--ios-green)' },
          ].map((stat) => (
            <div key={stat.label} className="space-y-1">
              <div className="flex justify-between text-[13px] font-medium">
                <span className="text-[var(--ios-label)]">{stat.label}</span>
                <span className="text-[var(--ios-secondary)]">{stat.value}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--ios-fill)]">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${stat.value}%`, backgroundColor: stat.color }}
                />
              </div>
            </div>
          ))}
        </section>

        <div className="flex items-center justify-center gap-1.5 text-[12px] text-[var(--ios-secondary)]">
          <Cat className="h-4 w-4" />
          <span>Ketuk nama di atas untuk mengganti nama kucingmu.</span>
        </div>
      </main>
    </div>
  );
}
