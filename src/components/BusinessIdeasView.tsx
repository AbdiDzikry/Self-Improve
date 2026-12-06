import { useState, useEffect, useMemo } from 'react';
import {
  Search,
  SquarePen,
  Trash2,
  Briefcase,
  ChevronLeft,
  TrendingUp,
  Plus,
  X,
} from 'lucide-react';
import { useBusinessIdeas } from '../hooks/useBusinessIdeas';
import type { BusinessIdea, DeductionItem } from '../types/business';

function formatRupiah(value: number): string {
  const prefix = value < 0 ? '-Rp ' : 'Rp ';
  return prefix + Math.abs(value).toLocaleString('id-ID');
}

interface EditorProps {
  idea: BusinessIdea | null;
  showBackButton?: boolean;
  onBack?: () => void;
  onSave: (data: Omit<BusinessIdea, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onDelete?: (id: string) => void;
}

function BusinessEditorPane({
  idea,
  showBackButton = false,
  onBack,
  onSave,
  onDelete,
}: EditorProps) {
  const [name, setName] = useState('');
  const [capital, setCapital] = useState('');
  const [revenue, setRevenue] = useState('');
  const [deductionItems, setDeductionItems] = useState<DeductionItem[]>([]);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    setName(idea?.name ?? '');
    setCapital(idea?.capital ? String(idea.capital) : '');
    setRevenue(idea?.revenue ? String(idea.revenue) : '');
    if (idea?.deductionItems && idea.deductionItems.length > 0) {
      setDeductionItems(idea.deductionItems);
    } else if (idea?.deductions && idea.deductions > 0) {
      setDeductionItems([
        { id: crypto.randomUUID(), label: 'Potongan Lainnya', amount: idea.deductions },
      ]);
    } else {
      setDeductionItems([]);
    }
    setNotes(idea?.notes ?? '');
  }, [idea?.id]);

  const numCapital = Number(capital) || 0;
  const numRevenue = Number(revenue) || 0;
  const numDeductions = deductionItems.reduce(
    (sum, item) => sum + (Number(item.amount) || 0),
    0
  );
  const netProfit = numRevenue - numCapital - numDeductions;
  const roi =
    numCapital > 0 ? ((netProfit / numCapital) * 100).toFixed(1) : '0.0';

  const addDeductionModule = () => {
    setDeductionItems((prev) => [
      ...prev,
      { id: crypto.randomUUID(), label: '', amount: 0 },
    ]);
  };

  const updateDeductionModule = (
    id: string,
    field: 'label' | 'amount',
    value: string
  ) => {
    setDeductionItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              [field]: field === 'amount' ? Number(value) || 0 : value,
            }
          : item
      )
    );
  };

  const removeDeductionModule = (id: string) => {
    setDeductionItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSave = () => {
    if (!name.trim() && numCapital === 0 && numRevenue === 0) {
      onBack?.();
      return;
    }
    onSave({
      name: name.trim() || 'Ide Bisnis Tanpa Nama',
      capital: numCapital,
      revenue: numRevenue,
      deductions: numDeductions,
      deductionItems,
      notes: notes.trim(),
    });
    onBack?.();
  };

  return (
    <div className="flex h-full flex-col bg-[var(--ios-bg)] md:bg-[var(--ios-card)]">
      {/* Top Bar */}
      <header className="safe-top flex items-center justify-between border-b border-[var(--ios-separator)] bg-[var(--ios-card-elevated)] px-4 pb-3 backdrop-blur-xl md:pt-3">
        {showBackButton ? (
          <button
            type="button"
            onClick={handleSave}
            className="flex items-center gap-0.5 text-[17px] font-normal text-[var(--ios-accent)] active:opacity-60"
          >
            <ChevronLeft className="h-6 w-6 -ml-1" />
            <span>Bisnis</span>
          </button>
        ) : (
          <span className="text-[13px] font-medium text-[var(--ios-secondary)]">
            {idea ? 'Edit Ide Bisnis' : 'Ide Bisnis Baru'}
          </span>
        )}

        <div className="flex items-center gap-3">
          {idea && onDelete && (
            <button
              type="button"
              onClick={() => {
                onDelete(idea.id);
                onBack?.();
              }}
              aria-label="Hapus ide bisnis"
              className="rounded-full p-1.5 text-[var(--ios-red)] active:opacity-60"
            >
              <Trash2 className="h-5 w-5" />
            </button>
          )}
        </div>
      </header>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-4 pb-10 pt-5 md:px-8">
        {/* Live Profit Summary Card */}
        <div className="mb-6 rounded-2xl border border-[var(--ios-separator)] bg-[var(--ios-card)] p-4 shadow-xs md:bg-[var(--ios-bg)]">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[var(--ios-secondary)]">
              Estimasi Profit Bersih
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${
                netProfit >= 0
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                  : 'bg-[var(--ios-red)]/15 text-[var(--ios-red)]'
              }`}
            >
              ROI {roi}%
            </span>
          </div>
          <p
            className={`mt-1 text-[28px] font-bold tracking-tight ${
              netProfit >= 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-[var(--ios-red)]'
            }`}
          >
            {formatRupiah(netProfit)}
          </p>
          <p className="mt-1 text-[12px] text-[var(--ios-secondary)]">
            Pendapatan ({formatRupiah(numRevenue)}) − Modal (
            {formatRupiah(numCapital)}) − Potongan ({formatRupiah(numDeductions)})
          </p>
        </div>

        {/* Form Inputs (iOS Grouped List) */}
        <div className="overflow-hidden rounded-2xl border border-[var(--ios-separator)] bg-[var(--ios-card)] md:bg-[var(--ios-bg)]">
          <div className="border-b border-[var(--ios-separator)] px-4 py-3">
            <label className="block text-[12px] font-medium text-[var(--ios-secondary)]">
              Nama Ide Bisnis
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Jualan Kopi Susu Botolan"
              className="mt-1 w-full bg-transparent text-[16px] font-semibold text-[var(--ios-label)] placeholder:text-[var(--ios-secondary)]/60 focus:outline-none"
            />
          </div>

          <div className="border-b border-[var(--ios-separator)] px-4 py-3">
            <label className="block text-[12px] font-medium text-[var(--ios-secondary)]">
              Modal Awal (Rp)
            </label>
            <input
              type="number"
              inputMode="numeric"
              value={capital}
              onChange={(e) => setCapital(e.target.value)}
              placeholder="0"
              className="mt-1 w-full bg-transparent text-[16px] text-[var(--ios-label)] placeholder:text-[var(--ios-secondary)]/60 focus:outline-none"
            />
          </div>

          <div className="px-4 py-3">
            <label className="block text-[12px] font-medium text-[var(--ios-secondary)]">
              Perkiraan Pendapatan / Omzet (Rp)
            </label>
            <input
              type="number"
              inputMode="numeric"
              value={revenue}
              onChange={(e) => setRevenue(e.target.value)}
              placeholder="0"
              className="mt-1 w-full bg-transparent text-[16px] text-[var(--ios-label)] placeholder:text-[var(--ios-secondary)]/60 focus:outline-none"
            />
          </div>
        </div>

        {/* Modular Deductions Section */}
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between px-1">
            <span className="text-[12px] font-semibold uppercase tracking-wide text-[var(--ios-secondary)]">
              Modul Potongan ({formatRupiah(numDeductions)})
            </span>
            <button
              type="button"
              onClick={addDeductionModule}
              className="flex items-center gap-1 text-[13px] font-semibold text-[var(--ios-accent)] active:opacity-60"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Potongan</span>
            </button>
          </div>

          {deductionItems.length === 0 ? (
            <button
              type="button"
              onClick={addDeductionModule}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--ios-separator)] py-3.5 text-[14px] font-medium text-[var(--ios-secondary)] active:bg-[var(--ios-fill)]"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah potongan (Pajak, Fee, Ongkir, dll)</span>
            </button>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-[var(--ios-separator)] bg-[var(--ios-card)] md:bg-[var(--ios-bg)]">
              {deductionItems.map((item, idx) => (
                <div
                  key={item.id}
                  className={`flex items-center gap-2 px-4 py-2.5 ${
                    idx !== deductionItems.length - 1
                      ? 'border-b border-[var(--ios-separator)]'
                      : ''
                  }`}
                >
                  <input
                    type="text"
                    value={item.label}
                    onChange={(e) =>
                      updateDeductionModule(item.id, 'label', e.target.value)
                    }
                    placeholder="Nama potongan (cth: Pajak)"
                    className="min-w-0 flex-1 bg-transparent text-[15px] text-[var(--ios-label)] placeholder:text-[var(--ios-secondary)]/60 focus:outline-none"
                  />
                  <input
                    type="number"
                    inputMode="numeric"
                    value={item.amount || ''}
                    onChange={(e) =>
                      updateDeductionModule(item.id, 'amount', e.target.value)
                    }
                    placeholder="Rp 0"
                    className="w-28 bg-transparent text-right text-[15px] font-medium text-[var(--ios-label)] placeholder:text-[var(--ios-secondary)]/60 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => removeDeductionModule(item.id)}
                    aria-label="Hapus potongan"
                    className="rounded-full p-1 text-[var(--ios-secondary)] hover:text-[var(--ios-red)] active:opacity-60"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Notes */}
        <div className="mt-4 overflow-hidden rounded-2xl border border-[var(--ios-separator)] bg-[var(--ios-card)] px-4 py-3 md:bg-[var(--ios-bg)]">
          <label className="block text-[12px] font-medium text-[var(--ios-secondary)]">
            Catatan Tambahan
          </label>
          <textarea
            rows={4}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Rincian bahan, target pasar, atau strategi..."
            className="mt-1 w-full resize-none bg-transparent text-[15px] leading-relaxed text-[var(--ios-label)] placeholder:text-[var(--ios-secondary)]/60 focus:outline-none"
          />
        </div>

        {/* Bottom Save Button */}
        <button
          type="button"
          onClick={handleSave}
          className="mt-6 w-full rounded-2xl bg-[var(--ios-accent)] py-3.5 text-[16px] font-semibold text-white shadow-sm transition-transform active:scale-[0.98]"
        >
          Simpan Ide Bisnis
        </button>
      </div>
    </div>
  );
}

export function BusinessIdeasView() {
  const { ideas, addIdea, updateIdea, deleteIdea } = useBusinessIdeas();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [isMobileModalOpen, setIsMobileModalOpen] = useState(false);

  const filteredIdeas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return ideas;
    return ideas.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q)
    );
  }, [ideas, searchQuery]);

  const activeIdea = useMemo(
    () => ideas.find((i) => i.id === selectedId) ?? null,
    [ideas, selectedId]
  );

  const openNew = () => {
    setSelectedId(null);
    setIsCreatingNew(true);
    setIsMobileModalOpen(true);
  };

  const openEdit = (idea: BusinessIdea) => {
    setSelectedId(idea.id);
    setIsCreatingNew(false);
    setIsMobileModalOpen(true);
  };

  const handleSave = (
    data: Omit<BusinessIdea, 'id' | 'createdAt' | 'updatedAt'>
  ) => {
    if (activeIdea && !isCreatingNew) {
      updateIdea(activeIdea.id, data);
    } else {
      const created = addIdea(data);
      setSelectedId(created.id);
      setIsCreatingNew(false);
    }
  };

  const handleDelete = (id: string) => {
    deleteIdea(id);
    if (selectedId === id) {
      setSelectedId(null);
      setIsCreatingNew(false);
    }
  };

  return (
    <>
      {/* Left Sidebar */}
      <aside className="flex h-full w-full flex-col border-[var(--ios-separator)] md:w-80 md:shrink-0 md:border-r lg:w-96">
        <header className="safe-top sticky top-0 z-10 bg-[var(--ios-bg)]/85 px-4 pb-3 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <h1 className="text-[34px] font-bold tracking-tight text-[var(--ios-label)] md:text-[28px]">
              Ide Bisnis
            </h1>
            <button
              type="button"
              onClick={openNew}
              aria-label="Tambah ide bisnis baru"
              title="Tambah Ide Bisnis"
              className="text-[var(--ios-accent)] active:opacity-60"
            >
              <SquarePen className="h-6 w-6" />
            </button>
          </div>

          <div className="mt-2 flex items-center gap-2 rounded-xl bg-[var(--ios-fill)] px-3 py-2">
            <Search className="h-4 w-4 shrink-0 text-[var(--ios-secondary)]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari ide bisnis..."
              className="w-full bg-transparent text-[16px] text-[var(--ios-label)] placeholder:text-[var(--ios-secondary)] focus:outline-none"
            />
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-4 pb-24 pt-2 md:pb-6">
          {filteredIdeas.length === 0 ? (
            <div className="mt-20 flex flex-col items-center text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--ios-fill)] text-[var(--ios-accent)]">
                <Briefcase className="h-7 w-7" />
              </div>
              <p className="text-[17px] font-semibold text-[var(--ios-label)]">
                {searchQuery ? 'Tidak ditemukan' : 'Belum ada ide bisnis'}
              </p>
              <p className="mt-1 max-w-[240px] text-[14px] text-[var(--ios-secondary)]">
                {searchQuery
                  ? 'Coba kata kunci lain.'
                  : 'Catat ide bisnis, hitung modal, potongan, dan lihat estimasi profitnya.'}
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl bg-[var(--ios-card)] shadow-xs">
              {filteredIdeas.map((idea, idx) => {
                const profit = idea.revenue - idea.capital - idea.deductions;
                const isSelected = selectedId === idea.id && !isCreatingNew;

                return (
                  <div
                    key={idea.id}
                    onClick={() => openEdit(idea)}
                    className={`flex cursor-pointer items-center justify-between px-4 py-3 transition-colors active:bg-[var(--ios-fill)] ${
                      isSelected ? 'md:bg-[var(--ios-fill)]' : ''
                    } ${
                      idx !== filteredIdeas.length - 1
                        ? 'border-b border-[var(--ios-separator)]'
                        : ''
                    }`}
                  >
                    <div className="min-w-0 flex-1 pr-3">
                      <h3 className="truncate text-[16px] font-semibold text-[var(--ios-label)]">
                        {idea.name}
                      </h3>
                      <p className="mt-0.5 text-[13px] text-[var(--ios-secondary)]">
                        Modal: {formatRupiah(idea.capital)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[14px] font-semibold ${
                          profit >= 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-[var(--ios-red)]'
                        }`}
                      >
                        {formatRupiah(profit)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </aside>

      {/* Right Detail Pane (Tablet & Desktop) */}
      <section className="hidden flex-1 flex-col md:flex">
        {activeIdea || isCreatingNew ? (
          <BusinessEditorPane
            idea={isCreatingNew ? null : activeIdea}
            onSave={handleSave}
            onDelete={handleDelete}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center bg-[var(--ios-card)] text-center">
            <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--ios-fill)] text-[var(--ios-accent)]">
              <TrendingUp className="h-8 w-8" />
            </div>
            <p className="text-[18px] font-semibold text-[var(--ios-label)]">
              Kalkulator Ide Bisnis
            </p>
            <p className="mt-1 max-w-xs text-[14px] text-[var(--ios-secondary)]">
              Pilih ide bisnis di sebelah kiri atau buat baru untuk menghitung modal dan profit bersih.
            </p>
          </div>
        )}
      </section>

      {/* Mobile Full-screen Modal */}
      {isMobileModalOpen && (
        <div className="animate-ios-slide-up fixed inset-0 z-50 md:hidden">
          <BusinessEditorPane
            idea={isCreatingNew ? null : activeIdea}
            showBackButton
            onBack={() => setIsMobileModalOpen(false)}
            onSave={handleSave}
            onDelete={handleDelete}
          />
        </div>
      )}
    </>
  );
}
