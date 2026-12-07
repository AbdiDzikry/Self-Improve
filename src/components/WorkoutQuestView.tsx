import { useState, useEffect } from 'react';
import {
  Dumbbell,
  Flame,
  Trophy,
  CheckCircle2,
  Circle,
  Plus,
  RotateCcw,
  Trash2,
  X,
  Gift,
  Lock,
  ChevronRight,
} from 'lucide-react';
import { createPortal } from 'react-dom';

interface QuestItem {
  id: string;
  title: string;
  targetLabel: string;
  totalSets: number;
  completedSets: number;
  xpPerSet: number;
}

interface QuestState {
  date: string;
  xp: number;
  streak: number;
  lastCompletedDate: string | null;
  quests: QuestItem[];
}

const QUEST_STORAGE_KEY = 'self-improve-quests-v1';

interface LevelReward {
  level: number;
  title: string;
  reward: string;
}

const RANK_TIERS = [
  'Pemula Konsisten',
  'Pejuang Pagi',
  'Anti Mager',
  'Mesin Disiplin',
  'Atlet Harian',
  'Fokus Baja',
  'Tak Terhentikan',
  'Master Kebiasaan',
  'Elit Konsisten',
  'Legenda Self-Improve',
];

const DAILY_REWARDS = [
  'Minum 1 gelas air dingin & dengarkan 1 lagu favoritmu.',
  'Seduh atau beli kopi/teh/minuman favoritmu hari ini.',
  'Istirahat 20 menit penuh tanpa menyentuh HP sama sekali.',
  'Makan camilan atau makanan favoritmu sebagai self-reward.',
  'Jalan santai 15–20 menit di luar ruangan sambil menikmati udara.',
  'Tonton 1 episode serial, anime, atau video favoritmu malam ini.',
  'Tidur siang 20 menit atau tidur 30 menit lebih awal malam ini.',
  'Luangkan 45 menit penuh untuk hobi atau main game tanpa rasa bersalah.',
  'Beli 1 barang kecil atau jajanan yang sudah lama kamu inginkan.',
  'Nongkrong santai atau ngobrol seru bareng teman/keluarga hari ini.',
];

const MILESTONE_REWARDS: Record<number, string> = {
  10: 'Milestone Lv.10: Traktir dirimu makan malam favorit di luar!',
  20: 'Milestone Lv.20: Beli 1 buku, gear, atau item wishlist-mu.',
  25: 'Milestone Lv.25: Ambil 1 hari istirahat penuh (full rest day).',
  30: 'Milestone Lv.30: Nonton bioskop atau marathon film favorit.',
  40: 'Milestone Lv.40: Upgrade perlengkapan olahraga atau meja kerjamu.',
  50: 'Milestone Lv.50: Setengah jalan! Rayakan dengan staycation/jalan-jalan singkat.',
  60: 'Milestone Lv.60: Beli outfit atau sepatu baru sebagai apresiasi.',
  70: 'Milestone Lv.70: Spa, pijat relaksasi, atau me-time seharian penuh.',
  75: 'Milestone Lv.75: Makan spesial bareng orang terdekatmu.',
  80: 'Milestone Lv.80: Ambil weekend trip ke tempat yang belum pernah kamu kunjungi.',
  90: 'Milestone Lv.90: Beli hadiah impian yang sudah kamu incar berbulan-bulan.',
  100: 'MAX LEVEL 100: Kamu resmi Legenda! Rayakan dengan liburan atau perayaan besar!',
};

const LEVEL_REWARDS: LevelReward[] = Array.from({ length: 100 }, (_, i) => {
  const level = i + 1;
  const tierIndex = Math.min(9, Math.floor(i / 10));
  const reward =
    MILESTONE_REWARDS[level] ?? DAILY_REWARDS[i % DAILY_REWARDS.length];
  return {
    level,
    title: RANK_TIERS[tierIndex],
    reward,
  };
});

function getLevelInfo(level: number): LevelReward {
  const clamped = Math.max(1, Math.min(100, level));
  return LEVEL_REWARDS[clamped - 1];
}

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

const DEFAULT_QUESTS: Omit<QuestItem, 'completedSets'>[] = [
  { id: 'pushup', title: 'Push Up', targetLabel: '20 × 5 repetisi', totalSets: 5, xpPerSet: 20 },
  { id: 'situp', title: 'Sit Up', targetLabel: '20 × 5 repetisi', totalSets: 5, xpPerSet: 20 },
  { id: 'plank', title: 'Plank', targetLabel: '60 detik × 3 set', totalSets: 3, xpPerSet: 25 },
  { id: 'squat', title: 'Squat', targetLabel: '20 × 4 set', totalSets: 4, xpPerSet: 20 },
  { id: 'jumping-jacks', title: 'Jumping Jacks', targetLabel: '30 × 3 set', totalSets: 3, xpPerSet: 15 },
];

function createFreshQuests(): QuestItem[] {
  return DEFAULT_QUESTS.map((q) => ({ ...q, completedSets: 0 }));
}

function loadQuestState(): QuestState {
  const today = getTodayKey();
  try {
    const raw = localStorage.getItem(QUEST_STORAGE_KEY);
    if (!raw) {
      return {
        date: today,
        xp: 0,
        streak: 0,
        lastCompletedDate: null,
        quests: createFreshQuests(),
      };
    }
    const parsed = JSON.parse(raw) as QuestState;
    if (parsed.date !== today) {
      // New day: reset completedSets, keep XP, streak, and custom quests
      return {
        ...parsed,
        date: today,
        quests: (parsed.quests || createFreshQuests()).map((q) => ({
          ...q,
          completedSets: 0,
        })),
      };
    }
    return parsed;
  } catch {
    return {
      date: today,
      xp: 0,
      streak: 0,
      lastCompletedDate: null,
      quests: createFreshQuests(),
    };
  }
}

export function WorkoutQuestView() {
  const [state, setState] = useState<QuestState>(loadQuestState);
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTarget, setNewTarget] = useState('');
  const [newSets, setNewSets] = useState('3');
  const [isRewardsOpen, setIsRewardsOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(QUEST_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [state]);

  const completedCount = state.quests.filter(
    (q) => q.completedSets >= q.totalSets
  ).length;
  const allDone = state.quests.length > 0 && completedCount === state.quests.length;

  const level = Math.floor(state.xp / 100) + 1;
  const levelProgress = state.xp % 100;
  const currentLevelInfo = getLevelInfo(level);

  const incrementSet = (id: string) => {
    setState((prev) => {
      const today = getTodayKey();
      let gainedXp = 0;
      const updatedQuests = prev.quests.map((q) => {
        if (q.id !== id || q.completedSets >= q.totalSets) return q;
        const nextSets = q.completedSets + 1;
        gainedXp = q.xpPerSet + (nextSets === q.totalSets ? 50 : 0);
        return { ...q, completedSets: nextSets };
      });

      const nowAllDone =
        updatedQuests.length > 0 &&
        updatedQuests.every((q) => q.completedSets >= q.totalSets);

      let nextStreak = prev.streak;
      let nextLastCompleted = prev.lastCompletedDate;
      if (nowAllDone && prev.lastCompletedDate !== today) {
        nextStreak += 1;
        nextLastCompleted = today;
      }

      return {
        ...prev,
        xp: prev.xp + gainedXp,
        streak: nextStreak,
        lastCompletedDate: nextLastCompleted,
        quests: updatedQuests,
      };
    });
  };

  const resetQuest = (id: string) => {
    setState((prev) => ({
      ...prev,
      quests: prev.quests.map((q) =>
        q.id === id ? { ...q, completedSets: 0 } : q
      ),
    }));
  };

  const deleteQuest = (id: string) => {
    setState((prev) => ({
      ...prev,
      quests: prev.quests.filter((q) => q.id !== id),
    }));
  };

  const handleAddQuest = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newTitle.trim();
    if (!title) return;
    const sets = Math.max(1, Math.min(20, Number(newSets) || 3));
    const item: QuestItem = {
      id: crypto.randomUUID(),
      title,
      targetLabel: newTarget.trim() || `${sets} set`,
      totalSets: sets,
      completedSets: 0,
      xpPerSet: 20,
    };
    setState((prev) => ({ ...prev, quests: [...prev.quests, item] }));
    setNewTitle('');
    setNewTarget('');
    setNewSets('3');
    setIsAdding(false);
  };

  return (
    <div className="flex h-full w-full flex-col overflow-y-auto pb-28 md:pb-10">
      {/* iOS Frosted Large Title Header */}
      <header className="safe-top sticky top-0 z-10 border-b border-[var(--ios-separator)]/50 bg-[var(--ios-bg)]/80 px-4 pb-3 pt-2 backdrop-blur-2xl md:px-8">
        <div className="mx-auto flex max-w-xl items-end justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ios-secondary)]">
              Gamifikasi Harian
            </p>
            <h1 className="text-[32px] font-bold leading-tight tracking-tight text-[var(--ios-label)]">
              Tantangan
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setIsAdding((v) => !v)}
            className="mb-1 flex items-center gap-1 rounded-full bg-[var(--ios-fill)] px-3 py-1.5 text-[13px] font-semibold text-[var(--ios-accent)] active:opacity-60"
          >
            {isAdding ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            <span>{isAdding ? 'Batal' : 'Tambah'}</span>
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl space-y-4 px-4 pt-4 md:px-6">
        {/* Gamification Stats Card */}
        <section className="rounded-xl bg-[var(--ios-card)] p-3.5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--ios-accent)]/15 text-[var(--ios-accent)]">
                <Trophy className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[15px] font-bold text-[var(--ios-label)] sm:text-[16px]">
                  Level {level} • {currentLevelInfo.title}
                </p>
                <p className="text-[12px] text-[var(--ios-secondary)]">
                  {state.xp} Total XP • {completedCount}/{state.quests.length} Selesai
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 rounded-lg bg-[var(--ios-accent)]/15 px-2.5 py-1 text-[12px] font-bold text-[var(--ios-accent)]">
              <Flame className="h-3.5 w-3.5" />
              <span>{state.streak} Hari</span>
            </div>
          </div>

          {/* XP Progress Bar */}
          <div className="mt-3">
            <div className="h-2 w-full overflow-hidden rounded-md bg-[var(--ios-fill)]">
              <div
                className="h-full rounded-md bg-[var(--ios-accent)] transition-all duration-300"
                style={{ width: `${levelProgress}%` }}
              />
            </div>
            <p className="mt-1 text-right text-[11px] font-medium text-[var(--ios-secondary)]">
              {levelProgress}/100 XP ke Level {level + 1}
            </p>
          </div>

          {/* Current Real-Life Reward */}
          <button
            type="button"
            onClick={() => setIsRewardsOpen(true)}
            className="mt-2.5 flex w-full items-center justify-between gap-3 rounded-lg bg-[var(--ios-fill)]/70 p-2.5 text-left transition-colors active:bg-[var(--ios-fill)]"
          >
            <div className="flex items-start gap-2.5">
              <Gift className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ios-accent)]" />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--ios-accent)]">
                  Reward Real-Life Level {level}
                </p>
                <p className="text-[13px] font-medium text-[var(--ios-label)]">
                  {currentLevelInfo.reward}
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[var(--ios-secondary)]" />
          </button>
        </section>

        {/* Add Custom Challenge Form */}
        {isAdding && (
          <form
            onSubmit={handleAddQuest}
            className="space-y-3 rounded-2xl bg-[var(--ios-card)] p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
          >
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Nama tantangan (misal: Pull Up)"
              className="w-full rounded-xl bg-[var(--ios-fill)] px-3.5 py-2.5 text-[16px] text-[var(--ios-label)] placeholder:text-[var(--ios-secondary)] focus:outline-none"
            />
            <div className="flex gap-2">
              <input
                type="text"
                value={newTarget}
                onChange={(e) => setNewTarget(e.target.value)}
                placeholder="Target (misal: 10 × 4 set)"
                className="flex-1 rounded-xl bg-[var(--ios-fill)] px-3.5 py-2.5 text-[16px] text-[var(--ios-label)] placeholder:text-[var(--ios-secondary)] focus:outline-none"
              />
              <input
                type="number"
                min={1}
                max={20}
                value={newSets}
                onChange={(e) => setNewSets(e.target.value)}
                className="w-20 rounded-xl bg-[var(--ios-fill)] px-3 py-2.5 text-center text-[16px] text-[var(--ios-label)] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full min-h-[44px] rounded-[14px] bg-[var(--ios-accent)] py-3 text-[17px] font-semibold text-white active:opacity-80"
            >
              Simpan Tantangan
            </button>
          </form>
        )}

        {/* All Done Banner */}
        {allDone && (
          <div className="flex items-center gap-3 rounded-2xl bg-[var(--ios-green)]/15 px-4 py-3 text-[var(--ios-green)]">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <p className="text-[13px] font-semibold">
              Semua tantangan hari ini selesai! Streak kamu aman.
            </p>
          </div>
        )}

        {/* Quests List */}
        <section className="space-y-2.5">
          <h2 className="px-1 text-[12px] font-semibold uppercase tracking-wider text-[var(--ios-secondary)]">
            Daftar Tantangan Hari Ini
          </h2>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {state.quests.map((q) => {
              const isDone = q.completedSets >= q.totalSets;
              return (
                <div
                  key={q.id}
                  className="flex flex-col justify-between rounded-xl bg-[var(--ios-card)] p-3.5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                          isDone
                            ? 'bg-[var(--ios-green)]/15 text-[var(--ios-green)]'
                            : 'bg-[var(--ios-fill)] text-[var(--ios-accent)]'
                        }`}
                      >
                        <Dumbbell className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="truncate text-[15px] font-semibold text-[var(--ios-label)]">
                          {q.title}
                        </h3>
                        <p className="text-[12px] text-[var(--ios-secondary)]">
                          {q.targetLabel} • +{q.xpPerSet} XP
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                        isDone
                          ? 'bg-[var(--ios-green)]/15 text-[var(--ios-green)]'
                          : 'bg-[var(--ios-fill)] text-[var(--ios-secondary)]'
                      }`}
                    >
                      {isDone ? 'Selesai' : 'Belum'}
                    </span>
                  </div>

                  {/* Set Progress Dots + Action */}
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1">
                      {Array.from({ length: q.totalSets }).map((_, idx) => {
                        const filled = idx < q.completedSets;
                        return filled ? (
                          <CheckCircle2
                            key={idx}
                            className="h-4 w-4 text-[var(--ios-green)]"
                          />
                        ) : (
                          <Circle
                            key={idx}
                            className="h-4 w-4 text-[var(--ios-separator)]"
                          />
                        );
                      })}
                      <span className="ml-1 text-[11px] font-medium text-[var(--ios-secondary)]">
                        {q.completedSets}/{q.totalSets}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {q.completedSets > 0 && (
                        <button
                          type="button"
                          onClick={() => resetQuest(q.id)}
                          aria-label="Reset set"
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--ios-fill)] text-[var(--ios-secondary)] active:opacity-60"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {!isDone && (
                        <button
                          type="button"
                          onClick={() => incrementSet(q.id)}
                          className="rounded-lg bg-[var(--ios-accent)] px-3 py-1.5 text-[12px] font-semibold text-white active:opacity-80"
                        >
                          +1 Set
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => deleteQuest(q.id)}
                        aria-label="Hapus tantangan"
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--ios-fill)] text-[var(--ios-red)] active:opacity-60"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* iOS Sheet Modal: All Levels & Real-Life Rewards */}
      {isRewardsOpen &&
        createPortal(
          <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/45 backdrop-blur-xs sm:items-center">
            <div className="flex max-h-[82vh] w-full max-w-lg flex-col rounded-t-[28px] bg-[var(--ios-card)] p-5 shadow-2xl sm:rounded-[28px]">
              <div className="mx-auto mb-3 h-1 w-9 rounded-full bg-[var(--ios-separator)] sm:hidden" />

              <div className="flex items-center justify-between pb-3">
                <div>
                  <h3 className="text-[18px] font-bold text-[var(--ios-label)]">
                    Level & Reward Real-Life
                  </h3>
                  <p className="text-[12px] text-[var(--ios-secondary)]">
                    Naik level setiap 100 XP untuk membuka reward baru.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsRewardsOpen(false)}
                  className="text-[15px] font-semibold text-[var(--ios-accent)]"
                >
                  Tutup
                </button>
              </div>

              <div className="space-y-2.5 overflow-y-auto py-1">
                {LEVEL_REWARDS.map((item) => {
                  const unlocked = level >= item.level;
                  const isCurrent = level === item.level;
                  return (
                    <div
                      key={item.level}
                      className={`flex items-start gap-3 rounded-2xl p-3.5 ${
                        isCurrent
                          ? 'border border-[var(--ios-accent)]/40 bg-[var(--ios-accent)]/10'
                          : 'bg-[var(--ios-bg)]'
                      } ${!unlocked ? 'opacity-60' : ''}`}
                    >
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[13px] font-bold ${
                          unlocked
                            ? 'bg-[var(--ios-accent)] text-white'
                            : 'bg-[var(--ios-fill)] text-[var(--ios-secondary)]'
                        }`}
                      >
                        {unlocked ? `L${item.level}` : <Lock className="h-4 w-4" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[14px] font-bold text-[var(--ios-label)]">
                            Level {item.level} • {item.title}
                          </p>
                          <span className="text-[11px] font-semibold text-[var(--ios-secondary)]">
                            {(item.level - 1) * 100} XP
                          </span>
                        </div>
                        <p className="mt-0.5 text-[13px] text-[var(--ios-secondary)]">
                          {item.reward}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
