import { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  Wallet,
  Plus,
  Trash2,
  X,
  Tag,
  Calendar,
  Pencil,
  ChevronsUpDown,
  Check,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export interface CashflowEntry {
  id: string;
  title: string;
  amount: number;
  category: string; // '' means uncategorized
  date: string; // YYYY-MM-DD
  createdAt: number;
}

const CASHFLOW_STORAGE_KEY = 'self-improve-cashflow-v1';

const CATEGORIES = [
  'Makan & Minum',
  'Transport',
  'Belanja',
  'Tagihan',
  'Hiburan',
  'Kesehatan',
  'Lainnya',
];

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function formatRupiah(value: number): string {
  return 'Rp ' + Math.abs(value).toLocaleString('id-ID');
}

function formatDateLabel(dateKey: string): string {
  const today = getTodayKey();
  if (dateKey === today) return 'Hari Ini';
  const d = new Date(dateKey + 'T00:00:00');
  return d.toLocaleDateString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function loadEntries(): CashflowEntry[] {
  try {
    const raw = localStorage.getItem(CASHFLOW_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

interface CategoryDropdownProps {
  value: string;
  onChange: (val: string) => void;
  emptyLabel: string;
  fullWidth?: boolean;
}

function CategoryDropdown({
  value,
  onChange,
  emptyLabel,
  fullWidth = false,
}: CategoryDropdownProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className={`relative ${fullWidth ? 'w-full' : 'flex-1'}`}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-2 rounded-xl bg-[var(--ios-fill)] px-3 py-2.5 text-left text-[13px] text-[var(--ios-label)] active:opacity-75"
      >
        <span className="flex items-center gap-1.5 truncate">
          <Tag className="h-3.5 w-3.5 shrink-0 text-[var(--ios-secondary)]" />
          <span className={value ? 'font-medium' : 'text-[var(--ios-secondary)]'}>
            {value || emptyLabel}
          </span>
        </span>
        <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-[var(--ios-secondary)]" />
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-20"
            onClick={() => setOpen(false)}
          />
          <div className="animate-ios-slide-up absolute left-0 top-full z-30 mt-1.5 max-h-56 w-full min-w-[200px] overflow-y-auto rounded-2xl border border-[var(--ios-separator)]/60 bg-[var(--ios-card-elevated)] p-1.5 shadow-2xl backdrop-blur-2xl">
            <button
              type="button"
              onClick={() => {
                onChange('');
                setOpen(false);
              }}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[13px] transition-colors active:bg-[var(--ios-fill)] ${
                value === ''
                  ? 'bg-[var(--ios-fill)] font-semibold text-[var(--ios-label)]'
                  : 'text-[var(--ios-secondary)] hover:bg-[var(--ios-fill)]/60'
              }`}
            >
              <span>{emptyLabel}</span>
              {value === '' && <Check className="h-4 w-4 text-[var(--ios-accent)]" />}
            </button>
            {CATEGORIES.map((c) => {
              const isActive = value === c;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    onChange(c);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[13px] transition-colors active:bg-[var(--ios-fill)] ${
                    isActive
                      ? 'bg-[var(--ios-fill)] font-semibold text-[var(--ios-label)]'
                      : 'text-[var(--ios-label)] hover:bg-[var(--ios-fill)]/60'
                  }`}
                >
                  <span>{c}</span>
                  {isActive && <Check className="h-4 w-4 text-[var(--ios-accent)]" />}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
const DAY_HEADERS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

interface DateDropdownProps {
  value: string;
  onChange: (val: string) => void;
  fullWidth?: boolean;
}

function DateDropdown({ value, onChange, fullWidth = false }: DateDropdownProps) {
  const [open, setOpen] = useState(false);
  const initialDate = value ? new Date(value + 'T00:00:00') : new Date();
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const selectDay = (day: number) => {
    const mm = String(viewMonth + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    onChange(`${viewYear}-${mm}-${dd}`);
    setOpen(false);
  };

  const displayLabel = value ? formatDateLabel(value) : 'Pilih Tanggal';

  return (
    <div className={`relative ${fullWidth ? 'w-full' : ''}`}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-2 rounded-xl bg-[var(--ios-fill)] px-3 py-2.5 text-[13px] font-medium text-[var(--ios-label)] active:opacity-75"
      >
        <span className="flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5 text-[var(--ios-accent)]" />
          <span>{displayLabel}</span>
        </span>
        <ChevronsUpDown className="h-3.5 w-3.5 text-[var(--ios-secondary)]" />
      </button>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/35 p-4 backdrop-blur-xs"
            onClick={() => setOpen(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="animate-ios-slide-up w-full max-w-[300px] rounded-2xl border border-[var(--ios-separator)]/60 bg-[var(--ios-card-elevated)] p-3.5 shadow-2xl backdrop-blur-2xl"
            >
              <div className="mb-2.5 flex items-center justify-between">
                <button
                  type="button"
                  onClick={prevMonth}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--ios-fill)] text-[var(--ios-label)]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="text-[14px] font-bold text-[var(--ios-label)]">
                  {MONTH_NAMES[viewMonth]} {viewYear}
                </span>
                <button
                  type="button"
                  onClick={nextMonth}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--ios-fill)] text-[var(--ios-label)]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="mb-1.5 grid grid-cols-7 text-center text-[11px] font-semibold text-[var(--ios-secondary)]">
                {DAY_HEADERS.map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1 text-center">
                {Array.from({ length: firstDayOfMonth }).map((_, i) => (
                  <span key={`empty-${i}`} />
                ))}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const day = i + 1;
                  const mm = String(viewMonth + 1).padStart(2, '0');
                  const dd = String(day).padStart(2, '0');
                  const dateStr = `${viewYear}-${mm}-${dd}`;
                  const isSelected = value === dateStr;
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => selectDay(day)}
                      className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full text-[13px] font-medium transition-colors ${
                        isSelected
                          ? 'bg-[var(--ios-accent)] font-bold text-white'
                          : 'text-[var(--ios-label)] hover:bg-[var(--ios-fill)]'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  const today = getTodayKey();
                  onChange(today);
                  setOpen(false);
                }}
                className="mt-3 w-full rounded-xl bg-[var(--ios-fill)] py-2 text-[13px] font-semibold text-[var(--ios-accent)]"
              >
                Hari Ini
              </button>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

export function CashflowView() {
  const [entries, setEntries] = useState<CashflowEntry[]>(loadEntries);

  // Add form state
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(getTodayKey);

  // Edit modal state
  const [editingEntry, setEditingEntry] = useState<CashflowEntry | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CASHFLOW_STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // Ignore storage errors
    }
  }, [entries]);

  const todayKey = getTodayKey();
  const monthPrefix = todayKey.slice(0, 7);

  const summary = useMemo(() => {
    let todayTotal = 0;
    let monthTotal = 0;
    let uncategorizedCount = 0;
    const byCategory: Record<string, number> = {};

    for (const item of entries) {
      if (item.date === todayKey) todayTotal += item.amount;
      if (item.date.startsWith(monthPrefix)) {
        monthTotal += item.amount;
        const cat = item.category || 'Belum dikategorikan';
        byCategory[cat] = (byCategory[cat] || 0) + item.amount;
      }
      if (!item.category) uncategorizedCount += 1;
    }

    const categoryBreakdown = Object.entries(byCategory).sort(
      (a, b) => b[1] - a[1]
    );

    return { todayTotal, monthTotal, uncategorizedCount, categoryBreakdown };
  }, [entries, todayKey, monthPrefix]);

  // Group entries by date (newest first)
  const groupedByDate = useMemo(() => {
    const map = new Map<string, CashflowEntry[]>();
    const sorted = [...entries].sort(
      (a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt
    );
    for (const item of sorted) {
      const list = map.get(item.date) ?? [];
      list.push(item);
      map.set(item.date, list);
    }
    return Array.from(map.entries());
  }, [entries]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const numAmount = Number(amount);
    if (!cleanTitle || !numAmount || numAmount <= 0) return;

    const newItem: CashflowEntry = {
      id: crypto.randomUUID(),
      title: cleanTitle,
      amount: numAmount,
      category,
      date: date || getTodayKey(),
      createdAt: Date.now(),
    };

    setEntries((prev) => [newItem, ...prev]);
    setTitle('');
    setAmount('');
    setCategory('');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEntry) return;
    const cleanTitle = editingEntry.title.trim();
    const numAmount = Number(editingEntry.amount);
    if (!cleanTitle || !numAmount || numAmount <= 0) return;

    setEntries((prev) =>
      prev.map((item) =>
        item.id === editingEntry.id
          ? { ...editingEntry, title: cleanTitle, amount: numAmount }
          : item
      )
    );
    setEditingEntry(null);
  };

  const handleDelete = (id: string) => {
    setEntries((prev) => prev.filter((item) => item.id !== id));
    if (editingEntry?.id === id) setEditingEntry(null);
  };

  return (
    <div className="flex h-full w-full flex-col overflow-y-auto pb-28 md:pb-10">
      {/* iOS Frosted Large Title Header */}
      <header className="safe-top sticky top-0 z-10 border-b border-[var(--ios-separator)]/50 bg-[var(--ios-bg)]/80 px-4 pb-3 pt-2 backdrop-blur-2xl md:px-8">
        <div className="mx-auto flex max-w-xl items-end justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ios-secondary)]">
              Keuangan Harian
            </p>
            <h1 className="text-[32px] font-bold leading-tight tracking-tight text-[var(--ios-label)]">
              Cashflow
            </h1>
          </div>
          {summary.uncategorizedCount > 0 && (
            <span className="mb-1 rounded-full bg-[var(--ios-accent)]/15 px-3 py-1 text-[12px] font-semibold text-[var(--ios-accent)]">
              {summary.uncategorizedCount} belum berkategori
            </span>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-xl space-y-5 px-4 pt-4 md:px-8">
        {/* Instant Summary Card */}
        <section className="rounded-2xl bg-[var(--ios-card)] p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-[var(--ios-bg)] p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--ios-secondary)]">
                Keluar Hari Ini
              </p>
              <p className="mt-1 text-[18px] font-bold text-[var(--ios-label)]">
                {formatRupiah(summary.todayTotal)}
              </p>
            </div>
            <div className="rounded-xl bg-[var(--ios-bg)] p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--ios-secondary)]">
                Total Bulan Ini
              </p>
              <p className="mt-1 text-[18px] font-bold text-[var(--ios-accent)]">
                {formatRupiah(summary.monthTotal)}
              </p>
            </div>
          </div>

          {summary.categoryBreakdown.length > 0 && (
            <div className="mt-3.5 space-y-1.5 border-t border-[var(--ios-separator)]/40 pt-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ios-secondary)]">
                Rangkuman Kategori Bulan Ini
              </p>
              <div className="flex flex-wrap gap-1.5">
                {summary.categoryBreakdown.map(([cat, total]) => (
                  <span
                    key={cat}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ios-fill)] px-2.5 py-1 text-[12px] font-medium text-[var(--ios-label)]"
                  >
                    <span>{cat}:</span>
                    <span className="font-semibold text-[var(--ios-accent)]">
                      {formatRupiah(total)}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Quick Add Expense Form */}
        <section>
          <h2 className="mb-1.5 px-1 text-[12px] font-semibold uppercase tracking-wider text-[var(--ios-secondary)]">
            Catat Pengeluaran
          </h2>
          <form
            onSubmit={handleAdd}
            className="space-y-2.5 rounded-xl bg-[var(--ios-card)] p-3.5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] sm:p-4"
          >
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Pengeluaran apa? (misal: Kopi)"
                className="w-full flex-1 rounded-lg bg-[var(--ios-fill)] px-3.5 py-2.5 text-[16px] text-[var(--ios-label)] placeholder:text-[var(--ios-secondary)] focus:outline-none"
              />
              <input
                type="number"
                min={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Nominal (Rp)"
                className="w-full rounded-lg bg-[var(--ios-fill)] px-3.5 py-2.5 text-[16px] text-[var(--ios-label)] placeholder:text-[var(--ios-secondary)] focus:outline-none sm:w-36"
              />
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <CategoryDropdown
                value={category}
                onChange={setCategory}
                emptyLabel="Pilih kategori nanti (Opsional)"
                fullWidth
              />

              <DateDropdown value={date} onChange={setDate} fullWidth />
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-1.5 rounded-[14px] bg-[var(--ios-accent)] min-h-[44px] py-3 text-[17px] font-semibold text-white active:opacity-80"
            >
              <Plus className="h-4 w-4" />
              <span>Simpan Pengeluaran</span>
            </button>
          </form>
        </section>

        {/* Daily Grouped List */}
        <section className="space-y-4">
          {groupedByDate.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-2xl bg-[var(--ios-card)] px-6 py-12 text-center shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
              <Wallet className="h-8 w-8 text-[var(--ios-secondary)]/60" />
              <p className="text-[14px] text-[var(--ios-secondary)]">
                Belum ada catatan pengeluaran. Mulai catat pengeluaranmu hari ini.
              </p>
            </div>
          ) : (
            groupedByDate.map(([dateKey, items]) => {
              const dayTotal = items.reduce((s, i) => s + i.amount, 0);
              return (
                <div key={dateKey} className="space-y-1.5">
                  <div className="flex items-center justify-between px-2">
                    <h3 className="text-[12px] font-semibold uppercase tracking-wider text-[var(--ios-secondary)]">
                      {formatDateLabel(dateKey)}
                    </h3>
                    <span className="text-[12px] font-bold text-[var(--ios-label)]">
                      {formatRupiah(dayTotal)}
                    </span>
                  </div>

                  <div className="overflow-hidden rounded-2xl bg-[var(--ios-card)] shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
                    {items.map((item, idx) => (
                      <div key={item.id}>
                        {idx > 0 && (
                          <div className="ml-4 h-px bg-[var(--ios-separator)]/50" />
                        )}
                        <button
                          type="button"
                          onClick={() => setEditingEntry(item)}
                          className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors active:bg-[var(--ios-fill)]"
                        >
                          <div className="min-w-0 flex-1 pr-3">
                            <p className="truncate text-[15px] font-medium text-[var(--ios-label)]">
                              {item.title}
                            </p>
                            <p
                              className={`text-[12px] ${
                                item.category
                                  ? 'text-[var(--ios-secondary)]'
                                  : 'font-medium text-[var(--ios-accent)]'
                              }`}
                            >
                              {item.category || 'Belum dikategorikan • Ketuk untuk edit'}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-[15px] font-semibold text-[var(--ios-label)]">
                              {formatRupiah(item.amount)}
                            </span>
                            <Pencil className="h-3.5 w-3.5 text-[var(--ios-secondary)]/70" />
                          </div>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </section>
      </main>

      {/* iOS Sheet Modal: Edit Entry & Category */}
      {editingEntry &&
        createPortal(
          <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/45 backdrop-blur-xs sm:items-center">
            <form
              onSubmit={handleSaveEdit}
              className="flex w-full max-w-md flex-col gap-3 rounded-t-[28px] bg-[var(--ios-card)] p-5 shadow-2xl sm:rounded-[28px]"
            >
              <div className="mx-auto mb-1 h-1 w-9 rounded-full bg-[var(--ios-separator)] sm:hidden" />

              <div className="flex items-center justify-between">
                <h3 className="text-[18px] font-bold text-[var(--ios-label)]">
                  Edit Pengeluaran
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingEntry(null)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--ios-fill)] text-[var(--ios-label)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <input
                type="text"
                value={editingEntry.title}
                onChange={(e) =>
                  setEditingEntry({ ...editingEntry, title: e.target.value })
                }
                placeholder="Nama pengeluaran"
                className="rounded-xl bg-[var(--ios-fill)] px-3.5 py-2.5 text-[15px] text-[var(--ios-label)] focus:outline-none"
              />

              <input
                type="number"
                min={1}
                value={editingEntry.amount}
                onChange={(e) =>
                  setEditingEntry({
                    ...editingEntry,
                    amount: Number(e.target.value) || 0,
                  })
                }
                placeholder="Nominal"
                className="rounded-xl bg-[var(--ios-fill)] px-3.5 py-2.5 text-[15px] text-[var(--ios-label)] focus:outline-none"
              />

              <CategoryDropdown
                value={editingEntry.category}
                onChange={(val) =>
                  setEditingEntry({ ...editingEntry, category: val })
                }
                emptyLabel="Belum dikategorikan"
                fullWidth
              />

              <DateDropdown
                value={editingEntry.date}
                onChange={(val) =>
                  setEditingEntry({ ...editingEntry, date: val })
                }
                fullWidth
              />

              <div className="mt-1 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDelete(editingEntry.id)}
                  className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--ios-red)]/15 text-[var(--ios-red)]"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
                <button
                  type="submit"
                  className="flex-1 min-h-[44px] rounded-[14px] bg-[var(--ios-accent)] py-3 text-[17px] font-semibold text-white active:opacity-80"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}
    </div>
  );
}
