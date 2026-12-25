import { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Check,
  Copy,
  MapPin,
  MessageCircle,
  Mic,
  MicOff,
  PlusCircle,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { AppPage, CivicReport } from '../types';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  isError?: boolean;
}

interface CahayaAssistantProps {
  reports: CivicReport[];
  activePage: AppPage;
  userName?: string;
  userDistrict?: string;
  onNavigate: (page: AppPage) => void;
}

const QUICK_PROMPTS = [
  'Rekap laporan aktif & darurat saat ini',
  'Bagaimana status SematangBorangCity Palembang & Pagar Alam?',
  'Panduan lapor cepat pakai foto & GPS',
  'Langkah darurat bila ada pohon tumbang / kabel putus',
];

function AssistantAvatar({ size = 34 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
      aria-hidden="true"
    >
      <circle cx="22" cy="22" r="21" fill="#004F8C" stroke="#FFD400" strokeWidth="2" />
      <path d="M10 38C10 31.5 15.2 27 22 27C28.8 27 34 31.5 34 38" fill="#1E40AF" />
      <path
        d="M12.5 23C12.5 14.5 16.5 9.5 22 9.5C27.5 9.5 31.5 14.5 31.5 23C31.5 27 29.5 30.5 27 32H17C14.5 30.5 12.5 27 12.5 23Z"
        fill="#FFD400"
      />
      <ellipse cx="22" cy="20.5" rx="6.6" ry="7.4" fill="#FDE1C3" />
      <circle cx="19.6" cy="20" r="1" fill="#0F172A" />
      <circle cx="24.4" cy="20" r="1" fill="#0F172A" />
      <path d="M19.8 23.6C20.5 24.5 23.5 24.5 24.2 23.6" stroke="#9A3412" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M15 20C15 14 18 11.5 22 11.5C26 11.5 29 14 29 20" stroke="#005B9E" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="30" cy="22" r="2.2" fill="#0070C0" stroke="#FFFFFF" strokeWidth="1" />
    </svg>
  );
}

/**
 * Safely renders basic inline bold (**text**) and bullet lines without dangerouslySetInnerHTML.
 */
function renderFormattedText(text: string) {
  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    const isBullet = /^\s*[-*•]\s+/.test(line);
    const cleanLine = isBullet ? line.replace(/^\s*[-*•]\s+/, '') : line;
    const segments = cleanLine.split(/(\*\*[^*]+\*\*)/g);

    const content = segments.map((seg, i) => {
      if (seg.startsWith('**') && seg.endsWith('**')) {
        return (
          <strong key={i} className="font-bold">
            {seg.slice(2, -2)}
          </strong>
        );
      }
      return <span key={i}>{seg}</span>;
    });

    if (isBullet) {
      return (
        <div key={lineIdx} className="flex items-start gap-1.5 pl-1 mt-0.5">
          <span className="text-[#0070C0] font-bold">•</span>
          <span className="flex-1">{content}</span>
        </div>
      );
    }

    if (!cleanLine.trim()) {
      return <div key={lineIdx} className="h-1.5" />;
    }

    return (
      <p key={lineIdx} className="leading-relaxed">
        {content}
      </p>
    );
  });
}

function nowTime() {
  return new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

interface SpeechRecognitionEventLike {
  results: {
    [index: number]: {
      [index: number]: { transcript: string };
    };
  };
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

export function CahayaAssistant({
  reports,
  activePage,
  userName,
  userDistrict,
  onNavigate,
}: CahayaAssistantProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [listening, setListening] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Assalamu\'alaikum & Halo! Saya **CahayaCity Cerdas**, asisten pintar 24/7 siap membantu info laporan warga, prediksi kemacetan lalu lintas, panduan darurat 112, dan layanan di seluruh wilayah termasuk **SematangBorangCity Palembang** dan **Pagar Alam**. Ada yang bisa saya bantu?',
      timestamp: nowTime(),
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, streaming]);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [open]);

  const handleToggleVoice = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) return;

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const rec = new SpeechRec();
    rec.lang = 'id-ID';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  const handleSend = async (rawText?: string) => {
    const text = (rawText ?? input).trim();
    if (!text || streaming) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text,
      timestamp: nowTime(),
    };

    const assistantId = `a_${Date.now() + 1}`;
    const placeholderMsg: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      text: '',
      timestamp: nowTime(),
    };

    const historyPayload = messages
      .filter((m) => !m.isError && m.id !== 'welcome')
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg, placeholderMsg]);
    setInput('');
    setStreaming(true);

    const districtBreakdown: Record<string, number> = {};
    reports.forEach((r) => {
      districtBreakdown[r.district] = (districtBreakdown[r.district] ?? 0) + 1;
    });

    try {
      const resp = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: historyPayload,
          context: {
            activePage,
            userName: userName || 'Warga CahayaCity',
            userDistrict: userDistrict || 'Belum dipilih',
            totalReports: reports.length,
            emergencyCount: reports.filter((r) => r.status === 'Darurat' || r.urgency === 'KRITIS').length,
            districtBreakdown,
            recentReports: reports.slice(0, 12).map((r) => ({
              ticketCode: r.ticketCode,
              title: r.title,
              category: r.category,
              district: r.district,
              status: r.status,
              urgency: r.urgency,
              assignedUnit: r.assignedUnit,
            })),
          },
        }),
      });

      if (!resp.ok || !resp.body) {
        const errData = await resp.json().catch(() => ({}));
        throw new Error(errData?.error || 'Tidak dapat terhubung ke CahayaCity Cerdas.');
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() ?? '';

        for (const chunk of events) {
          const line = chunk.trim();
          if (!line.startsWith('data:')) continue;
          const jsonStr = line.slice(5).trim();
          if (!jsonStr) continue;
          const parsed = JSON.parse(jsonStr) as { delta?: string; error?: string; done?: boolean };
          if (parsed.error) {
            throw new Error(parsed.error);
          }
          if (parsed.delta) {
            setMessages((prev) =>
              prev.map((m) => (m.id === assistantId ? { ...m, text: m.text + parsed.delta } : m))
            );
          }
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Terjadi kendala saat memproses jawaban.';
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId ? { ...m, text: `Maaf, terjadi kendala: ${msg}`, isError: true } : m
        )
      );
    } finally {
      setStreaming(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => undefined);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
  };

  const handleClear = () => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        text: 'Percakapan baru dimulai. Silakan tanyakan apa saja mengenai laporan warga, lalu lintas, darurat 24/7, atau layanan **CahayaCity**.',
        timestamp: nowTime(),
      },
    ]);
  };

  const supportsVoice =
    typeof window !== 'undefined' &&
    Boolean(
      (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown })
        .SpeechRecognition ||
        (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown })
          .webkitSpeechRecognition
    );

  return (
    <>
      {/* Floating Launcher Button */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Buka Virtual Assistant CahayaCity Cerdas"
          className="fixed bottom-16 md:bottom-6 right-4 z-40 group flex items-center gap-2.5 pl-2 pr-4 py-2 rounded-full bg-[#0070C0] hover:bg-[#005B9E] text-white shadow-xl border-2 border-[#FFD400] cursor-pointer transition-transform duration-150 hover:scale-[1.03]"
        >
          <AssistantAvatar size={36} />
          <div className="text-left leading-tight">
            <div className="text-xs font-extrabold text-[#FFD400] flex items-center gap-1 whitespace-nowrap">
              <Sparkles className="w-3.5 h-3.5" />
              CahayaCity Cerdas
            </div>
            <div className="text-[10px] font-semibold text-white/90 whitespace-nowrap">
              Asisten Kota 24/7
            </div>
          </div>
        </button>
      )}

      {/* Assistant Chat Panel */}
      {open && (
        <div
          role="dialog"
          aria-label="Virtual Assistant CahayaCity Cerdas"
          className="fixed bottom-16 md:bottom-6 right-3 sm:right-5 z-50 w-[calc(100vw-1.5rem)] sm:w-[410px] h-[540px] max-h-[calc(100vh-7rem)] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="bg-[#0070C0] text-white px-4 py-3 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <AssistantAvatar size={38} />
              <div className="min-w-0">
                <div className="text-sm font-extrabold leading-tight truncate text-[#FFD400]">
                  CahayaCity Cerdas
                </div>
                <div className="text-[11px] text-white/90 truncate">
                  Virtual Assistant Kota Pintar 24/7
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleClear}
                title="Bersihkan percakapan"
                aria-label="Bersihkan percakapan"
                className="p-1.5 rounded-lg hover:bg-white/15 text-white/90 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                title="Tutup asisten"
                aria-label="Tutup asisten"
                className="p-1.5 rounded-lg hover:bg-white/15 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Quick Smart Navigation Bar */}
          <div className="bg-[#005B9E] px-3 py-1.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
            {[
              { id: 'peta' as AppPage, label: 'Peta & AI', Icon: MapPin },
              { id: 'lapor' as AppPage, label: 'Lapor Cepat', Icon: PlusCircle },
              { id: 'analitik' as AppPage, label: 'Analitik CSV', Icon: BarChart3 },
              { id: 'layanan' as AppPage, label: 'Layanan', Icon: MessageCircle },
            ].map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  onNavigate(id);
                  setOpen(false);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-[#FFD400] hover:text-[#004A80] text-white text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Icon className="w-3 h-3" />
                {label}
              </button>
            ))}
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-slate-50">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs shadow-sm space-y-1 ${
                      isUser
                        ? 'bg-[#0070C0] text-white rounded-br-sm'
                        : msg.isError
                        ? 'bg-red-50 text-red-800 border border-red-200 rounded-bl-sm'
                        : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm'
                    }`}
                  >
                    {msg.text ? (
                      renderFormattedText(msg.text)
                    ) : (
                      <span className="text-slate-400 italic">Menyusun jawaban terbaik...</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-1 px-1 text-[10px] text-slate-400 tabular-nums">
                    <span>{msg.timestamp}</span>
                    {!isUser && msg.text && !msg.isError && (
                      <button
                        type="button"
                        onClick={() => handleCopy(msg.id, msg.text)}
                        className="inline-flex items-center gap-0.5 hover:text-[#0070C0] cursor-pointer"
                        aria-label="Salin jawaban"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-600" /> Disalin
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" /> Salin
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            {messages.length <= 1 && (
              <div className="pt-1 space-y-1.5">
                <div className="text-[11px] font-bold text-slate-500 px-1">Pertanyaan Populer:</div>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void handleSend(q)}
                      className="text-left text-[11px] font-semibold px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-[#FFD400]/30 text-[#004F8C] border border-sky-200 cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSend();
            }}
            className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
          >
            {supportsVoice && (
              <button
                type="button"
                onClick={handleToggleVoice}
                aria-label={listening ? 'Hentikan rekaman suara' : 'Bicara ke asisten'}
                title={listening ? 'Mendengarkan...' : 'Input Suara Bahasa Indonesia'}
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 cursor-pointer ${
                  listening
                    ? 'bg-red-600 text-white'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
            )}
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={streaming}
              placeholder="Tanya CahayaCity Cerdas..."
              className="flex-1 h-9 px-3 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0070C0] disabled:bg-slate-50"
            />
            <button
              type="submit"
              disabled={streaming || !input.trim()}
              aria-label="Kirim pesan"
              className="h-9 px-3.5 rounded-xl bg-[#FFD400] hover:bg-[#F2C600] text-[#004A80] font-extrabold text-xs inline-flex items-center gap-1 shrink-0 cursor-pointer disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
