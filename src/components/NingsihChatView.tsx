import { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Trash2, X } from 'lucide-react';

export type NingsihContext = 'all' | 'notes' | 'business';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface NingsihChatViewProps {
  focusContext?: NingsihContext;
  initialPrompt?: string;
  onClose?: () => void;
}

function getLocalAppContext(focusContext: NingsihContext): string {
  try {
    const notesRaw = localStorage.getItem('self-improve-notes-v1');
    const businessRaw = localStorage.getItem('self-improve-business-v1');
    const notes = notesRaw ? JSON.parse(notesRaw) : [];
    const business = businessRaw ? JSON.parse(businessRaw) : [];

    const activeNotes = Array.isArray(notes)
      ? notes.filter((n: { deletedAt?: number | null }) => !n.deletedAt)
      : [];

    if (focusContext === 'notes') {
      return JSON.stringify({ catatanIdeAktif: activeNotes });
    }
    if (focusContext === 'business') {
      return JSON.stringify({
        ideBisnis: Array.isArray(business) ? business : [],
      });
    }

    const trashedNotes = Array.isArray(notes)
      ? notes.filter((n: { deletedAt?: number | null }) => Boolean(n.deletedAt))
      : [];

    return JSON.stringify({
      catatanIdeAktif: activeNotes,
      catatanDiTongSampah: trashedNotes.length,
      ideBisnis: Array.isArray(business) ? business : [],
    });
  } catch {
    return '{}';
  }
}

function getWelcomeText(focusContext: NingsihContext): string {
  if (focusContext === 'notes') {
    return 'Haloo! Aku Ningsih. Mau bahas atau cari apa nih di Catatan Ide kamu?';
  }
  if (focusContext === 'business') {
    return 'Haloo! Aku Ningsih. Mau bahas modal, potongan, atau profit ide bisnismu nih?';
  }
  return 'Haloo! Aku Ningsih. Tanya apa aja soal catatan ide atau hitungan bisnismu, gasii?!';
}

function getContextLabel(focusContext: NingsihContext): string {
  if (focusContext === 'notes') return 'Fokus: Catatan Ide';
  if (focusContext === 'business') return 'Fokus: Ide Bisnis';
  return 'Akses Semua Data';
}

export function NingsihChatView({
  focusContext = 'all',
  initialPrompt = '',
  onClose,
}: NingsihChatViewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: getWelcomeText(focusContext),
    },
  ]);
  const [input, setInput] = useState(initialPrompt);
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const sendMessage = async (textToSend?: string) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setIsLoading(true);

    try {
      const contextJson = getLocalAppContext(focusContext);
      const payload = {
        systemInstruction: {
          parts: [
            {
              text: `Kamu adalah Ningsih, asisten AI pribadi di aplikasi Self Improve yang punya kepribadian dan gaya ngomong persis seperti Tina:
- Jujur, blak-blakan, ceplas-ceplos, agak jahil/becanda (misal: "Sante aja ege", "JANGAN", "jelek bgt asli", "fr"), tapi sebenarnya peduli dan kasih saran yang beneran ngebantu (misal: "Better sii langsung...").
- Pakai kata ganti "aku" dan "kamu" (jangan kaku pakai "saya/Anda").
- Gaya ketik khas chat Indonesia: pakai singkatan natural (klo, tpi, bgt, keknyaa, dgn, jga, gaada), sesekali "wkwkwk", "anjayyy", memanjangkan huruf akhir ("begitulaa", "sii", "yakkk", "gasii?!"), atau tanda kutip untuk kata ulang ("pagi'", "bentol'").
- Jawab SINGKAT, PADAT, dan TO THE POINT (1-3 kalimat aja kecuali user minta detail).
- Kamu punya akses penuh ke data lokal user (Catatan Ide & Ide Bisnis) berikut ini dalam format JSON:
${contextJson}
Gunakan data tersebut kalau user tanya tentang ide, modal, profit, atau catatannya.`,
            },
          ],
        },
        contents: [
          ...messages
            .filter((m) => m.id !== 'welcome')
            .map((m) => ({
              role: m.role === 'user' ? 'user' : 'model',
              parts: [{ text: m.text }],
            })),
          { role: 'user', parts: [{ text: trimmed }] },
        ],
      };

      let response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      // Fallback for local `vite dev` where `/api/chat` is not mounted
      const localKey = import.meta.env.VITE_GEMINI_API_KEY;
      if (response.status === 404 && localKey) {
        response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${localKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          }
        );
      }

      const data = await response.json();
      const reply =
        data?.candidates?.[0]?.content?.parts?.[0]?.text ??
        data?.error?.message ??
        'Maaf, gagal memproses jawaban.';

      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          text: reply,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          text: 'Koneksi bermasalah. Coba lagi sebentar.',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-full w-full flex-col">
      {/* Header */}
      <header className="safe-top sticky top-0 z-10 flex items-center justify-between border-b border-[var(--ios-separator)] bg-[var(--ios-card-elevated)] px-4 pb-3 backdrop-blur-xl md:px-6 md:pt-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--ios-accent)]/15 text-[var(--ios-accent)]">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-[17px] font-semibold text-[var(--ios-label)]">
              Ningsih
            </h1>
            <p className="text-[11px] text-[var(--ios-secondary)]">
              Asisten Pribadi • {getContextLabel(focusContext)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {messages.length > 1 && (
            <button
              type="button"
              onClick={() => setMessages([messages[0]])}
              aria-label="Bersihkan chat"
              title="Bersihkan chat"
              className="rounded-full p-2 text-[var(--ios-secondary)] hover:text-[var(--ios-red)] active:opacity-60"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Ningsih"
              className="rounded-full p-2 text-[var(--ios-secondary)] hover:text-[var(--ios-label)] active:opacity-60"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 md:px-8">
        <div className="mx-auto flex max-w-2xl flex-col gap-3">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                className={`max-w-[82%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed shadow-xs ${
                  msg.role === 'user'
                    ? 'rounded-br-sm bg-[var(--ios-blue)] text-white'
                    : 'rounded-bl-sm border border-[var(--ios-separator)] bg-[var(--ios-card)] text-[var(--ios-label)]'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="rounded-2xl rounded-bl-sm border border-[var(--ios-separator)] bg-[var(--ios-card)] px-4 py-2.5 text-[14px] text-[var(--ios-secondary)]">
                Ningsih sedang mengetik...
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input Bar + Quick Prompt Chips */}
      <div className="border-t border-[var(--ios-separator)] bg-[var(--ios-card-elevated)] px-4 pb-24 pt-2.5 backdrop-blur-xl md:px-8 md:pb-4">
        <div className="mx-auto mb-2 flex max-w-2xl gap-1.5 overflow-x-auto pb-0.5">
          {[
            'Beri 3 ide baru',
            'Evaluasi ide bisnisku',
            'Rangkum catatanku',
          ].map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => setInput(prompt)}
              className="shrink-0 rounded-full bg-[var(--ios-fill)] px-3 py-1 text-[12px] font-medium text-[var(--ios-label)] active:opacity-60"
            >
              {prompt}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="mx-auto flex max-w-2xl items-center gap-2 rounded-full border border-[var(--ios-separator)] bg-[var(--ios-card)] px-4 py-1.5 shadow-xs"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tanya Ningsih..."
            className="flex-1 bg-transparent py-1.5 text-[16px] text-[var(--ios-label)] placeholder:text-[var(--ios-secondary)] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            aria-label="Kirim pesan"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--ios-blue)] text-white transition-opacity disabled:opacity-40 active:opacity-75"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
