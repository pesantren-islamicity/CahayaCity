import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const app = express();

app.use(express.json({ limit: '6mb' }));

// Simple per-IP in-memory rate limiter for AI endpoints
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(ip: string, maxPerMinute = 20): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= maxPerMinute) return false;
  entry.count += 1;
  return true;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY belum dikonfigurasi pada server (Settings > Secrets).');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function parseJsonSafe<T>(raw: string | undefined, fallbackMsg: string): T {
  if (!raw || !raw.trim()) {
    throw new Error(fallbackMsg);
  }
  const trimmed = raw.trim().replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
  return JSON.parse(trimmed) as T;
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    service: 'CahayaCity Infrastructure API',
    timestamp: new Date().toISOString(),
  });
});

interface TrafficRequestBody {
  district?: string;
  timeOfDay?: string;
  weather?: string;
  activeReports?: Array<{ category?: string; title?: string; district?: string; status?: string }>;
}

app.post('/api/ai/traffic-predict', async (req: Request, res: Response) => {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  if (!checkRateLimit(ip, 20)) {
    res.status(429).json({ error: 'Terlalu banyak permintaan prediksi lalu lintas. Coba lagi sebentar.' });
    return;
  }

  try {
    const body = (req.body ?? {}) as TrafficRequestBody;
    const district = String(body.district ?? 'Jakarta Pusat & Sekitarnya').slice(0, 120);
    const timeOfDay = String(body.timeOfDay ?? new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })).slice(0, 40);
    const weather = String(body.weather ?? 'Cerah Berawan').slice(0, 60);
    const reportsSummary = Array.isArray(body.activeReports)
      ? body.activeReports
          .slice(0, 12)
          .map((r) => `- [${String(r.category ?? 'Umum').slice(0, 40)}] ${String(r.title ?? '').slice(0, 80)} (${String(r.district ?? '').slice(0, 40)}, ${String(r.status ?? '').slice(0, 20)})`)
          .join('\n')
      : 'Tidak ada laporan aktif tambahan.';

    const ai = getGeminiClient();
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      store: false,
      system_instruction:
        'Anda adalah analis lalu lintas AI kota pintar CahayaCity di Indonesia. Berikan prediksi kemacetan lalu lintas yang realistis, presisi, ringkas, dan dapat ditindaklanjuti dalam Bahasa Indonesia. Kembalikan JSON sesuai skema.',
      input: [
        `Wilayah pantauan utama: ${district}`,
        `Waktu saat ini: ${timeOfDay} WIB`,
        `Kondisi cuaca: ${weather}`,
        `Laporan warga aktif terkait jalan/drainase/lalu lintas:\n${reportsSummary}`,
        'Buatkan prediksi kemacetan untuk 5 koridor arteri utama di wilayah tersebut beserta rekomendasi rekayasa lalu lintas dan rute alternatif.',
      ].join('\n\n'),
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            overallStatus: {
              type: 'string',
              description: 'Ringkasan status lalu lintas global: LANCAR, PADAT, atau MACET PARAH',
            },
            overallIndex: {
              type: 'integer',
              description: 'Indeks kepadatan 0 sampai 100',
            },
            summary: {
              type: 'string',
              description: 'Ringkasan analisis 2 kalimat dalam Bahasa Indonesia',
            },
            corridors: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  level: { type: 'string', enum: ['LANCAR', 'PADAT', 'MACET'] },
                  congestionIndex: { type: 'integer' },
                  avgSpeedKmh: { type: 'integer' },
                  estimatedDelayMin: { type: 'integer' },
                  peakWindow: { type: 'string' },
                  rerouteAdvice: { type: 'string' },
                  lat: { type: 'number' },
                  lng: { type: 'number' },
                },
                required: [
                  'name',
                  'level',
                  'congestionIndex',
                  'avgSpeedKmh',
                  'estimatedDelayMin',
                  'peakWindow',
                  'rerouteAdvice',
                  'lat',
                  'lng',
                ],
              },
            },
            dispatchRecommendations: {
              type: 'array',
              items: { type: 'string' },
            },
          },
          required: ['overallStatus', 'overallIndex', 'summary', 'corridors', 'dispatchRecommendations'],
        },
      },
    });

    const parsed = parseJsonSafe<Record<string, unknown>>(
      interaction.output_text,
      'Model AI tidak mengembalikan data prediksi lalu lintas yang valid.'
    );
    res.json({
      ...parsed,
      generatedAt: new Date().toISOString(),
      model: 'gemini-helium',
    });
  } catch (error) {
    console.error('Traffic AI error:', error);
    const message = error instanceof Error ? error.message : 'Gagal menjalankan prediksi kemacetan AI.';
    res.status(500).json({ error: message });
  }
});

interface EmergencyTriageBody {
  title?: string;
  category?: string;
  description?: string;
  district?: string;
  lat?: number;
  lng?: number;
  address?: string;
  photoDataUrl?: string;
}

app.post('/api/ai/emergency-triage', async (req: Request, res: Response) => {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  if (!checkRateLimit(ip, 25)) {
    res.status(429).json({ error: 'Terlalu banyak permintaan triage darurat. Tunggu sebentar.' });
    return;
  }

  try {
    const body = (req.body ?? {}) as EmergencyTriageBody;
    const title = String(body.title ?? '').trim().slice(0, 140);
    const category = String(body.category ?? 'Layanan Umum').trim().slice(0, 60);
    const description = String(body.description ?? '').trim().slice(0, 1200);
    const district = String(body.district ?? 'Jakarta Pusat').trim().slice(0, 60);
    const address = String(body.address ?? '').trim().slice(0, 200);
    const coords =
      typeof body.lat === 'number' && typeof body.lng === 'number'
        ? `${body.lat.toFixed(5)}, ${body.lng.toFixed(5)}`
        : 'Tidak dilampirkan';

    if (!description && !title) {
      res.status(400).json({ error: 'Judul atau deskripsi laporan wajib diisi untuk analisis AI.' });
      return;
    }

    const ai = getGeminiClient();
    const contentBlocks: Array<
      | { type: 'text'; text: string }
      | { type: 'image'; mime_type: string; data: string }
    > = [];

    if (typeof body.photoDataUrl === 'string' && body.photoDataUrl.startsWith('data:image/')) {
      const match = /^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(body.photoDataUrl);
      if (match && match[2].length < 4_500_000) {
        contentBlocks.push({
          type: 'image',
          mime_type: match[1] === 'image/jpg' ? 'image/jpeg' : match[1],
          data: match[2],
        });
      }
    }

    contentBlocks.push({
      type: 'text',
      text: [
        `Kategori: ${category}`,
        `Judul Laporan: ${title || '(Belum ada judul)'}`,
        `Wilayah: ${district}`,
        `Alamat: ${address || '-'}`,
        `Koordinat GPS: ${coords}`,
        `Deskripsi Warga: ${description}`,
        'Analisis tingkat urgensi, tentukan unit reaksi cepat CahayaCity paling tepat, estimasi waktu respons (menit), instruksi keselamatan warga sementara, dan apakah perlu eskalasi darurat otomatis 24/7.',
      ].join('\n'),
    });

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      store: false,
      system_instruction:
        'Anda adalah sistem otomatisasi penanganan pengaduan darurat 24/7 CahayaCity. Evaluasi laporan teks dan foto warga dengan cepat dan objektif dalam Bahasa Indonesia. Kembalikan JSON terstruktur sesuai skema.',
      input: contentBlocks,
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            priority: {
              type: 'string',
              enum: ['KRITIS', 'TINGGI', 'SEDANG', 'RENDAH'],
            },
            autoEscalated: { type: 'boolean' },
            assignedUnit: {
              type: 'string',
              description: 'Nama unit dinas / reaksi cepat, mis. Damkar & BPBD 24/7, Dishub, Bina Marga, DLH, Ambulans 119',
            },
            estimatedResponseMinutes: { type: 'integer' },
            triageSummary: {
              type: 'string',
              description: 'Ringkasan evaluasi AI 1-2 kalimat dalam Bahasa Indonesia',
            },
            safetyAdvice: {
              type: 'string',
              description: 'Panduan keselamatan singkat untuk warga di lokasi',
            },
            recommendedActions: {
              type: 'array',
              items: { type: 'string' },
            },
          },
          required: [
            'priority',
            'autoEscalated',
            'assignedUnit',
            'estimatedResponseMinutes',
            'triageSummary',
            'safetyAdvice',
            'recommendedActions',
          ],
        },
      },
    });

    const parsed = parseJsonSafe<Record<string, unknown>>(
      interaction.output_text,
      'Model AI tidak mengembalikan hasil triage darurat yang valid.'
    );

    res.json({
      ...parsed,
      analyzedAt: new Date().toISOString(),
      model: 'gemini-helium',
    });
  } catch (error) {
    console.error('Emergency Triage AI error:', error);
    const message = error instanceof Error ? error.message : 'Gagal menjalankan analisis triage darurat AI.';
    res.status(500).json({ error: message });
  }
});

interface AssistantHistoryMessage {
  role: 'user' | 'assistant';
  text: string;
}

interface AssistantRequestBody {
  message?: string;
  history?: AssistantHistoryMessage[];
  context?: {
    activePage?: string;
    userName?: string;
    userDistrict?: string;
    totalReports?: number;
    emergencyCount?: number;
    districtBreakdown?: Record<string, number>;
    recentReports?: Array<{
      ticketCode?: string;
      title?: string;
      category?: string;
      district?: string;
      status?: string;
      urgency?: string;
      assignedUnit?: string;
    }>;
  };
}

app.post('/api/ai/assistant', async (req: Request, res: Response) => {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  if (!checkRateLimit(ip, 30)) {
    res.status(429).json({ error: 'Terlalu banyak pesan ke asisten dalam 1 menit. Tunggu sebentar ya.' });
    return;
  }

  const body = (req.body ?? {}) as AssistantRequestBody;
  const userMessage = String(body.message ?? '').trim().slice(0, 1500);
  if (!userMessage) {
    res.status(400).json({ error: 'Pesan tidak boleh kosong.' });
    return;
  }

  const ctx = body.context ?? {};
  const recentSummary = Array.isArray(ctx.recentReports)
    ? ctx.recentReports
        .slice(0, 12)
        .map(
          (r) =>
            `- [${String(r.ticketCode ?? '')}] ${String(r.title ?? '')} | ${String(r.category ?? '')} | ${String(r.district ?? '')} | Status: ${String(r.status ?? '')} | Urgensi: ${String(r.urgency ?? '')} | Unit: ${String(r.assignedUnit ?? '')}`
        )
        .join('\n')
    : 'Belum ada laporan aktif.';

  const breakdownStr =
    ctx.districtBreakdown && typeof ctx.districtBreakdown === 'object'
      ? Object.entries(ctx.districtBreakdown)
          .slice(0, 15)
          .map(([d, n]) => `${d}: ${n}`)
          .join(', ')
      : '-';

  const historyLines = Array.isArray(body.history)
    ? body.history
        .slice(-10)
        .map((m) => `${m.role === 'assistant' ? 'Asisten' : 'Warga'}: ${String(m.text ?? '').slice(0, 800)}`)
        .join('\n')
    : '';

  const systemInstruction = [
    'Anda adalah "CahayaCity Cerdas", Virtual Assistant resmi superaplikasi kota pintar CahayaCity.',
    'Gaya bahasa: Bahasa Indonesia yang ramah, profesional, cerdas, solutif, ringkas namun tuntas, dan terstruktur dengan poin-poin rapi jika diperlukan.',
    'Cakupan wilayah aktif platform: Jakarta Pusat, Jakarta Selatan, Jakarta Timur, Jakarta Barat, Jakarta Utara, Depok, Bekasi, Bogor, Bandung, SematangBorangCity Palembang, dan Pagar Alam.',
    'Fitur utama CahayaCity yang dapat Anda bantu arahkan:',
    '- Beranda: papan laporan publik transparan & formulir Lapor Cepat.',
    '- Peta & AI: peta interaktif Leaflet, prediksi kemacetan koridor lalu lintas AI, dan evaluasi darurat 24/7.',
    '- Unit Reaksi: direktori petugas lapangan per wilayah.',
    '- Layanan: katalog 16 layanan publik beserta target SLA (Darurat 112 ≤ 10 mnt, Lalin/Keamanan ≤ 30–60 mnt, Sampah/Drainase ≤ 4–6 jam, Jalan/PJU ≤ 12–24 jam).',
    '- Analitik: grafik tren real-time, filter wilayah/status, ekspor rekapitulasi laporan ke file CSV (UTF-8), dan log audit keamanan SHA-256.',
    '- Lapor Cepat: formulir foto bukti, titik GPS interaktif, dan triage otomatis AI 24/7.',
    '- Akun: profil warga terisolasi PII, riwayat laporan, chat tindak lanjut, notifikasi push real-time.',
    'Aturan penting:',
    '1. Gunakan data konteks live di bawah saat menjawab pertanyaan tentang jumlah laporan, status tiket, atau wilayah.',
    '2. Untuk kondisi darurat yang mengancam jiwa (kebakaran, kecelakaan berat, medis kritis), selalu prioritaskan instruksi keselamatan segera, ingatkan nomor darurat 112, dan arahkan ke menu Lapor Cepat dengan prioritas KRITIS.',
    '3. Jangan pernah mengarang kode tiket yang tidak ada di data konteks.',
  ].join('\n');

  const promptParts = [
    `[KONTEKS LIVE CAHAYACITY]`,
    `Halaman aktif: ${String(ctx.activePage ?? 'beranda')}`,
    `Nama warga: ${String(ctx.userName ?? 'Warga CahayaCity')} | Wilayah utama: ${String(ctx.userDistrict ?? 'Belum dipilih')}`,
    `Total laporan tampil: ${Number(ctx.totalReports ?? 0)} | Darurat/Kritis: ${Number(ctx.emergencyCount ?? 0)}`,
    `Sebaran per wilayah: ${breakdownStr}`,
    `Laporan aktif terbaru:\n${recentSummary}`,
  ];
  if (historyLines) {
    promptParts.push(`\n[RIWAYAT PERCAKAPAN]\n${historyLines}`);
  }
  promptParts.push(`\n[PESAN TERBARU WARGA]\n${userMessage}`);

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  const sendEvent = (payload: Record<string, unknown>) => {
    res.write(`data: ${JSON.stringify(payload)}\n\n`);
  };

  try {
    const ai = getGeminiClient();
    const stream = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: systemInstruction,
      input: promptParts.join('\n'),
      generation_config: { thinking_level: 'high' },
      stream: true,
      store: false,
    });

    for await (const event of stream) {
      if (event.event_type === 'step.delta' && event.delta.type === 'text' && event.delta.text) {
        sendEvent({ delta: event.delta.text });
      }
    }

    sendEvent({ done: true });
    res.end();
  } catch (error) {
    console.error('Assistant AI error:', error);
    const message = error instanceof Error ? error.message : 'Gagal terhubung ke Virtual Assistant CahayaCity.';
    sendEvent({ error: message });
    res.end();
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CahayaCity server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
