import { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { QrCode, Download, BookmarkPlus, Trash2, Sparkles } from 'lucide-react';

interface SavedQr {
  id: string;
  label: string;
  content: string;
  themeId: string;
  emoji: string;
  createdAt: number;
}

const QR_STORAGE_KEY = 'self-improve-qr-v1';

const CUTE_THEMES = [
  { id: 'strawberry', label: 'Strawberry', fg: '#E11D48', bg: '#FFF1F2', border: '#FECDD3' },
  { id: 'matcha', label: 'Matcha', fg: '#15803D', bg: '#F0FDF4', border: '#BBF7D0' },
  { id: 'sky', label: 'Sky', fg: '#0284C7', bg: '#F0F9FF', border: '#BAE6FD' },
  { id: 'lavender', label: 'Lavender', fg: '#7C3AED', bg: '#F5F3FF', border: '#DDD6FE' },
  { id: 'classic', label: 'Classic', fg: '#111827', bg: '#FFFFFF', border: '#E5E7EB' },
];

const CUTE_EMOJIS = ['✨', '🍓', '🍵', '☁️', '💜', '📶', '🎵'];

function loadSavedQrs(): SavedQr[] {
  try {
    const raw = localStorage.getItem(QR_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function QrGeneratorView() {
  const [content, setContent] = useState('https://personal-sulthan.vercel.app/');
  const [label, setLabel] = useState('');
  const [themeId, setThemeId] = useState('strawberry');
  const [emoji, setEmoji] = useState('✨');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [savedQrs, setSavedQrs] = useState<SavedQr[]>(loadSavedQrs);

  const activeTheme = CUTE_THEMES.find((t) => t.id === themeId) ?? CUTE_THEMES[0];

  useEffect(() => {
    try {
      localStorage.setItem(QR_STORAGE_KEY, JSON.stringify(savedQrs));
    } catch {
      // Ignore storage errors
    }
  }, [savedQrs]);

  useEffect(() => {
    const text = content.trim();
    if (!text) {
      setQrDataUrl('');
      return;
    }
    QRCode.toDataURL(text, {
      width: 512,
      margin: 2,
      color: {
        dark: activeTheme.fg,
        light: activeTheme.bg,
      },
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => setQrDataUrl(''));
  }, [content, activeTheme]);

  const handleSave = () => {
    const cleanContent = content.trim();
    if (!cleanContent) return;
    const item: SavedQr = {
      id: crypto.randomUUID(),
      label: label.trim() || cleanContent.slice(0, 24),
      content: cleanContent,
      themeId,
      emoji,
      createdAt: Date.now(),
    };
    setSavedQrs((prev) => [item, ...prev]);
    setLabel('');
  };

  const handleDownload = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `qr-${label.trim() || 'instan'}.png`;
    a.click();
  };

  const handleDelete = (id: string) => {
    setSavedQrs((prev) => prev.filter((q) => q.id !== id));
  };

  return (
    <div className="flex h-full w-full flex-col overflow-y-auto pb-28 md:pb-10">
      {/* iOS Frosted Large Title Header */}
      <header className="safe-top sticky top-0 z-10 border-b border-[var(--ios-separator)]/50 bg-[var(--ios-bg)]/80 px-4 pb-3 pt-2 backdrop-blur-2xl md:px-8">
        <div className="mx-auto flex max-w-xl items-end justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ios-secondary)]">
              Tools Harian
            </p>
            <h1 className="text-[32px] font-bold leading-tight tracking-tight text-[var(--ios-label)]">
              QR Instan
            </h1>
          </div>
          <span className="mb-1 flex items-center gap-1 rounded-full bg-[var(--ios-fill)] px-3 py-1 text-[12px] font-semibold text-[var(--ios-accent)]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Lucu Mode</span>
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-xl space-y-5 px-4 pt-4 md:px-8">
        {/* Cute QR Preview Card */}
        <section className="flex flex-col items-center rounded-2xl bg-[var(--ios-card)] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <div
            style={{
              backgroundColor: activeTheme.bg,
              borderColor: activeTheme.border,
            }}
            className="relative flex flex-col items-center rounded-3xl border-2 p-4 shadow-sm transition-colors"
          >
            <span
              style={{ color: activeTheme.fg }}
              className="mb-2 rounded-full bg-white/90 px-3 py-0.5 text-[12px] font-bold shadow-xs"
            >
              {emoji} {label.trim() || 'Scan Me!'}
            </span>

            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt="QR Code"
                className="h-48 w-48 rounded-2xl object-contain"
              />
            ) : (
              <div className="flex h-48 w-48 items-center justify-center rounded-2xl bg-white/60 text-[13px] text-[var(--ios-secondary)]">
                Ketik link atau teks...
              </div>
            )}
          </div>

          {/* Cute Theme & Emoji Pickers */}
          <div className="mt-4 flex w-full flex-col gap-2.5">
            <div className="flex items-center justify-center gap-2 overflow-x-auto py-0.5">
              {CUTE_THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setThemeId(t.id)}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-semibold transition-all ${
                    themeId === t.id
                      ? 'bg-[var(--ios-label)] text-[var(--ios-bg)]'
                      : 'bg-[var(--ios-fill)] text-[var(--ios-secondary)]'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: t.fg }}
                  />
                  <span>{t.label}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center justify-center gap-1.5">
              {CUTE_EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setEmoji(em)}
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-[16px] transition-transform active:scale-90 ${
                    emoji === em
                      ? 'bg-[var(--ios-accent)]/20 ring-2 ring-[var(--ios-accent)]'
                      : 'bg-[var(--ios-fill)]'
                  }`}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Input & Actions */}
        <section className="space-y-2.5 rounded-2xl bg-[var(--ios-card)] p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <input
            type="text"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Tempel link, WiFi, atau teks apa saja..."
            className="w-full rounded-xl bg-[var(--ios-fill)] px-3.5 py-2.5 text-[14px] text-[var(--ios-label)] placeholder:text-[var(--ios-secondary)] focus:outline-none"
          />
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Nama label (opsional, misal: WiFi Rumah)"
            className="w-full rounded-xl bg-[var(--ios-fill)] px-3.5 py-2.5 text-[14px] text-[var(--ios-label)] placeholder:text-[var(--ios-secondary)] focus:outline-none"
          />

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={handleDownload}
              disabled={!qrDataUrl}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--ios-accent)] py-2.5 text-[14px] font-semibold text-white disabled:opacity-40 active:opacity-80"
            >
              <Download className="h-4 w-4" />
              <span>Unduh PNG</span>
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={!content.trim()}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--ios-fill)] py-2.5 text-[14px] font-semibold text-[var(--ios-label)] disabled:opacity-40 active:opacity-70"
            >
              <BookmarkPlus className="h-4 w-4" />
              <span>Simpan Cepat</span>
            </button>
          </div>
        </section>

        {/* Saved Quick QR List */}
        {savedQrs.length > 0 && (
          <section className="space-y-2">
            <h2 className="px-1 text-[12px] font-semibold uppercase tracking-wider text-[var(--ios-secondary)]">
              QR Tersimpan ({savedQrs.length})
            </h2>
            <div className="overflow-hidden rounded-2xl bg-[var(--ios-card)] shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
              {savedQrs.map((item, idx) => (
                <div key={item.id}>
                  {idx > 0 && (
                    <div className="ml-4 h-px bg-[var(--ios-separator)]/50" />
                  )}
                  <div className="flex items-center justify-between px-4 py-3">
                    <button
                      type="button"
                      onClick={() => {
                        setContent(item.content);
                        setLabel(item.label);
                        setThemeId(item.themeId);
                        setEmoji(item.emoji);
                      }}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left active:opacity-60"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--ios-fill)] text-[18px]">
                        {item.emoji}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-semibold text-[var(--ios-label)]">
                          {item.label}
                        </p>
                        <p className="truncate text-[12px] text-[var(--ios-secondary)]">
                          {item.content}
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      aria-label="Hapus QR"
                      className="ml-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--ios-red)] active:opacity-60"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {savedQrs.length === 0 && (
          <div className="flex items-center justify-center gap-2 py-2 text-[12px] text-[var(--ios-secondary)]">
            <QrCode className="h-4 w-4" />
            <span>Simpan link penting agar 1-tap langsung jadi QR.</span>
          </div>
        )}
      </main>
    </div>
  );
}
