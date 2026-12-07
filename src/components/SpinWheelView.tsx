import { useState, useEffect } from 'react';
import { Dices, Plus, Trash2, RotateCw, Sparkles } from 'lucide-react';

const WHEEL_STORAGE_KEY = 'self-improve-wheel-v1';

const DEFAULT_OPTIONS = [
  'Bakso',
  'Nasi Goreng',
  'Mie Ayam',
  'Sate',
  'Sushi',
  'Ayam Geprek',
];

const SLICE_COLORS = [
  '#007AFF',
  '#34C759',
  '#FF9500',
  '#AF52DE',
  '#FF2D55',
  '#30B0C7',
  '#5856D6',
  '#FF3B30',
];

function loadOptions(): string[] {
  try {
    const raw = localStorage.getItem(WHEEL_STORAGE_KEY);
    if (!raw) return DEFAULT_OPTIONS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length >= 2 ? parsed : DEFAULT_OPTIONS;
  } catch {
    return DEFAULT_OPTIONS;
  }
}

function getCryptoRandomFloat(): number {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return arr[0] / (0xffffffff + 1);
}

export function SpinWheelView() {
  const [options, setOptions] = useState<string[]>(loadOptions);
  const [newOption, setNewOption] = useState('');
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(WHEEL_STORAGE_KEY, JSON.stringify(options));
    } catch {
      // Ignore storage errors
    }
  }, [options]);

  const spinWheel = () => {
    if (isSpinning || options.length < 2) return;
    setIsSpinning(true);
    setWinner(null);

    const extraSpins = 5 + Math.floor(getCryptoRandomFloat() * 4); // 5-8 full rotations
    const randomAngle = getCryptoRandomFloat() * 360;
    const nextRotation = rotation + extraSpins * 360 + randomAngle;
    setRotation(nextRotation);

    setTimeout(() => {
      const sliceAngle = 360 / options.length;
      // Pointer is at top (0 deg). Wheel rotates clockwise, so effective angle at top is (360 - (nextRotation % 360)) % 360
      const normalized = (360 - (nextRotation % 360)) % 360;
      const index = Math.floor(normalized / sliceAngle) % options.length;
      setWinner(options[index]);
      setIsSpinning(false);
    }, 4000);
  };

  const handleAddOption = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newOption.trim();
    if (!clean) return;
    setOptions((prev) => [...prev, clean]);
    setNewOption('');
  };

  const handleRemoveOption = (idx: number) => {
    if (options.length <= 2) return;
    setOptions((prev) => prev.filter((_, i) => i !== idx));
  };

  const applyPreset = (preset: string[]) => {
    if (isSpinning) return;
    setOptions(preset);
    setWinner(null);
  };

  const sliceAngle = 360 / options.length;

  return (
    <div className="flex h-full w-full flex-col overflow-y-auto pb-28 md:pb-10">
      {/* iOS Frosted Large Title Header */}
      <header className="safe-top sticky top-0 z-10 border-b border-[var(--ios-separator)]/50 bg-[var(--ios-bg)]/80 px-4 pb-3 pt-2 backdrop-blur-2xl md:px-8">
        <div className="mx-auto flex max-w-xl items-end justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ios-secondary)]">
              Acak Pilihan
            </p>
          <h1 className="text-[34px] font-semibold leading-tight tracking-tight text-[var(--ios-label)]">
            Roda Keputusan
          </h1>
          </div>
          <Dices className="mb-1.5 h-6 w-6 text-[var(--ios-accent)]" />
        </div>
      </header>

      <main className="mx-auto w-full max-w-xl space-y-5 px-4 pt-4 md:px-8">
        {/* Wheel Stage */}
        <section className="flex flex-col items-center rounded-2xl bg-[var(--ios-card)] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          {/* Top Pointer */}
          <div className="z-10 -mb-2 h-0 w-0 border-x-[10px] border-t-[16px] border-x-transparent border-t-[var(--ios-red)] drop-shadow-sm" />

          {/* Spinning SVG Wheel */}
          <div className="relative h-64 w-64 sm:h-72 sm:w-72">
            <svg
              viewBox="0 0 200 200"
              style={{
                transform: `rotate(${rotation}deg)`,
                transition: isSpinning
                  ? 'transform 4s cubic-bezier(0.17, 0.67, 0.12, 0.99)'
                  : 'none',
              }}
              className="h-full w-full rounded-full shadow-lg"
            >
              {options.map((opt, idx) => {
                const startAngle = idx * sliceAngle - 90;
                const endAngle = startAngle + sliceAngle;
                const startRad = (startAngle * Math.PI) / 180;
                const endRad = (endAngle * Math.PI) / 180;
                const x1 = 100 + 100 * Math.cos(startRad);
                const y1 = 100 + 100 * Math.sin(startRad);
                const x2 = 100 + 100 * Math.cos(endRad);
                const y2 = 100 + 100 * Math.sin(endRad);
                const largeArc = sliceAngle > 180 ? 1 : 0;
                const midAngle = startAngle + sliceAngle / 2;

                return (
                  <g key={`${opt}-${idx}`}>
                    <path
                      d={`M 100 100 L ${x1} ${y1} A 100 100 0 ${largeArc} 1 ${x2} ${y2} Z`}
                      fill={SLICE_COLORS[idx % SLICE_COLORS.length]}
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                    <text
                      x="100"
                      y="100"
                      fill="#FFFFFF"
                      fontSize="9"
                      fontWeight="700"
                      textAnchor="end"
                      dominantBaseline="middle"
                      transform={`rotate(${midAngle}, 100, 100) translate(86, 0)`}
                    >
                      {opt.length > 12 ? opt.slice(0, 11) + '…' : opt}
                    </text>
                  </g>
                );
              })}
              <circle cx="100" cy="100" r="14" fill="#FFFFFF" />
            </svg>
          </div>

          {winner && (
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-[var(--ios-green)]/12 px-4 py-2 text-[15px] font-medium text-[var(--ios-green)]">
              <Sparkles className="h-4 w-4" strokeWidth={1.75} />
              <span>Terpilih: {winner}</span>
            </div>
          )}

          <button
            type="button"
            onClick={spinWheel}
            disabled={isSpinning || options.length < 2}
            className="mt-4 flex w-full max-w-xs items-center justify-center gap-2 rounded-xl bg-[var(--ios-accent)] py-3 text-[17px] font-medium text-white disabled:opacity-50 active:opacity-75"
          >
            <RotateCw className={`h-4 w-4 ${isSpinning ? 'animate-spin' : ''}`} strokeWidth={1.75} />
            <span>{isSpinning ? 'Memutar...' : 'Putar Roda'}</span>
          </button>
        </section>

        {/* Quick Presets (No Emoji, iOS Tinted Pills) */}
        <section className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => applyPreset(DEFAULT_OPTIONS)}
            className="shrink-0 rounded-full bg-[var(--ios-fill)] px-3.5 py-1.5 text-[13px] font-medium text-[var(--ios-label)] active:opacity-60"
          >
            Makan Apa
          </button>
          <button
            type="button"
            onClick={() => applyPreset(['Gas', 'Jangan Dulu', 'Coba Lagi', 'Pikir Ulang'])}
            className="shrink-0 rounded-full bg-[var(--ios-fill)] px-3.5 py-1.5 text-[13px] font-medium text-[var(--ios-label)] active:opacity-60"
          >
            Ya / Tidak
          </button>
          <button
            type="button"
            onClick={() => applyPreset(['Olahraga', 'Baca Buku', 'Ngoding', 'Istirahat', 'Jalan Sore'])}
            className="shrink-0 rounded-full bg-[var(--ios-fill)] px-3.5 py-1.5 text-[13px] font-medium text-[var(--ios-label)] active:opacity-60"
          >
            Aktivitas
          </button>
        </section>

        {/* iOS Inset Grouped Options List */}
        <section className="space-y-2">
          <form onSubmit={handleAddOption} className="flex gap-2">
            <input
              type="text"
              value={newOption}
              onChange={(e) => setNewOption(e.target.value)}
              placeholder="Tambah pilihan baru..."
              className="flex-1 rounded-xl bg-[var(--ios-card)] px-4 py-3 text-[15px] font-normal text-[var(--ios-label)] placeholder:text-[var(--ios-secondary)] shadow-[0_1px_2px_rgba(0,0,0,0.03)] focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Tambah pilihan"
              className="flex items-center justify-center rounded-xl bg-[var(--ios-accent)] px-4 text-white active:opacity-75"
            >
              <Plus className="h-5 w-5" strokeWidth={1.75} />
            </button>
          </form>

          <div className="overflow-hidden rounded-2xl bg-[var(--ios-card)] shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            {options.map((opt, idx) => (
              <div key={`${opt}-${idx}`}>
                {idx > 0 && (
                  <div className="ml-4 h-px bg-[var(--ios-separator)]/50" />
                )}
                <div className="flex items-center justify-between px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: SLICE_COLORS[idx % SLICE_COLORS.length] }}
                    />
                    <span className="text-[15px] font-normal text-[var(--ios-label)]">
                      {opt}
                    </span>
                  </div>
                  {options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveOption(idx)}
                      aria-label={`Hapus ${opt}`}
                      className="text-[var(--ios-red)] active:opacity-60"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
