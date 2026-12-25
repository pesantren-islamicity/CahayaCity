import { useState } from 'react';
import {
  AlertTriangle,
  CloudRain,
  Loader2,
  Navigation,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  TrafficCone,
} from 'lucide-react';
import { DISTRICTS } from '../data/cityCatalog';
import type {
  CivicReport,
  EmergencyTriageResult,
  TrafficPredictionResult,
} from '../types';
import { InteractiveMap } from '../components/InteractiveMap';

interface MapTrafficPageProps {
  reports: CivicReport[];
  searchQuery: string;
  onSelectReport: (report: CivicReport) => void;
}

const WEATHER_OPTIONS = ['Cerah Berawan', 'Hujan Sedang', 'Hujan Lebat', 'Jam Pulang Kerja'];

export function MapTrafficPage({
  reports,
  searchQuery,
  onSelectReport,
}: MapTrafficPageProps) {
  const [selectedDistrict, setSelectedDistrict] = useState<string>('Jakarta Pusat');
  const [weather, setWeather] = useState<string>(WEATHER_OPTIONS[0]);
  const [trafficLoading, setTrafficLoading] = useState(false);
  const [trafficError, setTrafficError] = useState('');
  const [prediction, setPrediction] = useState<TrafficPredictionResult | null>(null);

  const [emergencyText, setEmergencyText] = useState('');
  const [triageLoading, setTriageLoading] = useState(false);
  const [triageError, setTriageError] = useState('');
  const [triageOutput, setTriageOutput] = useState<EmergencyTriageResult | null>(null);

  const visibleReports = reports.filter((r) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      r.title.toLowerCase().includes(q) ||
      r.district.toLowerCase().includes(q) ||
      r.category.toLowerCase().includes(q)
    );
  });

  const handlePredictTraffic = async () => {
    setTrafficLoading(true);
    setTrafficError('');
    try {
      const resp = await fetch('/api/ai/traffic-predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          district: selectedDistrict,
          weather,
          timeOfDay: new Date().toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
          }),
          activeReports: visibleReports.slice(0, 10).map((r) => ({
            category: r.category,
            title: r.title,
            district: r.district,
            status: r.status,
          })),
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data?.error || 'Gagal menjalankan prediksi kemacetan AI.');
      }
      setPrediction(data as TrafficPredictionResult);
    } catch (err) {
      setTrafficError(err instanceof Error ? err.message : 'Gagal menghubungi server AI.');
    } finally {
      setTrafficLoading(false);
    }
  };

  const handleEmergencyTriage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emergencyText.trim()) return;
    setTriageLoading(true);
    setTriageError('');
    try {
      const resp = await fetch('/api/ai/emergency-triage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: 'Pengaduan Darurat Cepat 24/7',
          category: 'Darurat & Ambulans 24/7',
          description: emergencyText.trim(),
          district: selectedDistrict,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data?.error || 'Analisis darurat AI gagal.');
      }
      setTriageOutput(data as EmergencyTriageResult);
    } catch (err) {
      setTriageError(err instanceof Error ? err.message : 'Gagal menghubungi layanan AI.');
    } finally {
      setTriageLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb & title */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-white/80">Beranda &gt; Peta Interaktif & AI</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-0.5">
            Peta Kota Interaktif & Prediksi Kemacetan AI
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-white font-semibold">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 border border-white" /> Darurat / Macet
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0070C0] border border-white" /> Diproses
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 border border-white" /> Menunggu / Padat
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 border border-white" /> Selesai / Lancar
          </span>
        </div>
      </div>

      {/* Main Map + AI Traffic Control */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-8 bg-white rounded-2xl p-3 shadow-lg flex flex-col">
          <InteractiveMap
            reports={visibleReports}
            corridors={prediction?.corridors ?? []}
            center={(() => {
              const found = DISTRICTS.find((d) => d.name === selectedDistrict) ?? DISTRICTS[0];
              return [found.lat, found.lng] as [number, number];
            })()}
            zoom={12}
            heightClass="h-[460px] sm:h-[520px]"
            onSelectReport={onSelectReport}
          />
        </div>

        <aside className="lg:col-span-4 bg-[#0070C0] text-white rounded-2xl p-5 shadow-lg flex flex-col gap-4">
          <div>
            <h2 className="text-lg font-extrabold flex items-center gap-2">
              <TrafficCone className="w-5 h-5 text-[#FFD400]" />
              Prediksi Kemacetan AI
            </h2>
            <p className="text-xs text-white/85 mt-1">
              Analisis kondisi koridor lalu lintas dan rekomendasi rute alternatif secara real-time.
            </p>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-bold text-white/90 mb-1">
                Wilayah Pantauan
              </label>
              <select
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-white text-slate-900 text-xs font-semibold"
              >
                {DISTRICTS.map((d) => (
                  <option key={d.name} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-white/90 mb-1 flex items-center gap-1">
                <CloudRain className="w-3.5 h-3.5" />
                Skenario Cuaca / Waktu
              </label>
              <select
                value={weather}
                onChange={(e) => setWeather(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-white text-slate-900 text-xs font-semibold"
              >
                {WEATHER_OPTIONS.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handlePredictTraffic}
              disabled={trafficLoading}
              className="w-full h-11 rounded-xl bg-[#FFD400] hover:bg-[#F2C600] text-[#004A80] font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {trafficLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              {trafficLoading ? 'Memprediksi Koridor...' : 'Jalankan Prediksi AI'}
            </button>
          </div>

          {trafficError && (
            <div className="rounded-xl bg-red-950/50 border border-red-300/40 p-3 text-xs text-red-100">
              {trafficError}
            </div>
          )}

          {prediction ? (
            <div className="space-y-3 pt-2 border-t border-white/20 flex-1 overflow-y-auto">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#FFD400]">
                  Status: {prediction.overallStatus}
                </span>
                <span className="text-xs font-mono font-bold tabular-nums">
                  Indeks {prediction.overallIndex}/100
                </span>
              </div>
              <p className="text-xs text-white/90 leading-relaxed">{prediction.summary}</p>
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-[#FFD400]">Rekomendasi Petugas:</div>
                {prediction.dispatchRecommendations.map((rec, i) => (
                  <p key={i} className="text-xs text-white/90">
                    • {rec}
                  </p>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-white/10 p-4 text-xs text-white/85 flex-1 flex flex-col justify-center">
              Klik <strong>Jalankan Prediksi AI</strong> untuk menampilkan lapisan zona kemacetan di
              peta interaktif beserta estimasi kecepatan dan rute pengalihan.
            </div>
          )}
        </aside>
      </div>

      {/* Corridor Table (when AI prediction exists) */}
      {prediction && prediction.corridors.length > 0 && (
        <section className="bg-white rounded-2xl p-5 sm:p-6 shadow-lg overflow-x-auto">
          <h2 className="text-base font-extrabold text-slate-900 mb-3 flex items-center gap-2">
            <Navigation className="w-4 h-4 text-[#0070C0]" />
            Hasil Prediksi Koridor Utama ({selectedDistrict})
          </h2>
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-bold text-slate-500">
                <th className="py-2.5 pr-4">Koridor Jalan</th>
                <th className="py-2.5 pr-4">Kondisi</th>
                <th className="py-2.5 pr-4 text-right">Indeks</th>
                <th className="py-2.5 pr-4 text-right">Kecepatan</th>
                <th className="py-2.5 pr-4 text-right">Tunda</th>
                <th className="py-2.5">Saran Rute Alternatif</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {prediction.corridors.map((c, idx) => (
                <tr key={idx} className="hover:bg-slate-50">
                  <td className="py-3 pr-4 font-bold text-slate-900">{c.name}</td>
                  <td
                    className={`py-3 pr-4 font-extrabold ${
                      c.level === 'MACET'
                        ? 'text-red-700'
                        : c.level === 'PADAT'
                        ? 'text-amber-700'
                        : 'text-emerald-700'
                    }`}
                  >
                    {c.level} · {c.peakWindow}
                  </td>
                  <td className="py-3 pr-4 text-right font-mono tabular-nums">
                    {c.congestionIndex}/100
                  </td>
                  <td className="py-3 pr-4 text-right font-mono tabular-nums">
                    {c.avgSpeedKmh} km/j
                  </td>
                  <td className="py-3 pr-4 text-right font-mono tabular-nums">
                    +{c.estimatedDelayMin} mnt
                  </td>
                  <td className="py-3 text-slate-600">{c.rerouteAdvice}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* 24/7 Emergency Auto-Triage Module */}
      <section className="bg-white rounded-2xl p-6 shadow-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleEmergencyTriage} className="lg:col-span-6 space-y-3">
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-red-600" />
              Otomatisasi Pengaduan Darurat 24/7
            </h2>
            <p className="text-xs text-slate-600">
              Uji klasifikasi otomatis AI untuk laporan mendesak (kecelakaan, kebakaran, banjir,
              kabel putus). Sistem akan merekomendasikan unit reaksi cepat dan panduan keselamatan.
            </p>
            <textarea
              value={emergencyText}
              onChange={(e) => setEmergencyText(e.target.value)}
              rows={3}
              placeholder="Contoh: Ada pohon besar tumbang menimpa kabel listrik di dekat sekolah, jalan tertutup total dan warga butuh pengamanan segera."
              className="w-full p-3 rounded-xl border border-slate-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0070C0]"
            />
            <button
              type="submit"
              disabled={triageLoading || !emergencyText.trim()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0070C0] hover:bg-[#005B9E] text-white font-bold text-xs cursor-pointer disabled:opacity-50"
            >
              {triageLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              {triageLoading ? 'Menganalisis...' : 'Evaluasi Darurat AI'}
            </button>
            {triageError && <p className="text-xs text-red-600 font-medium">{triageError}</p>}
          </form>

          <div className="lg:col-span-6">
            {triageOutput ? (
              <div className="rounded-xl bg-sky-50 border border-sky-200 p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`text-xs font-extrabold ${
                      triageOutput.priority === 'KRITIS'
                        ? 'text-red-700'
                        : triageOutput.priority === 'TINGGI'
                        ? 'text-amber-700'
                        : 'text-[#0070C0]'
                    }`}
                  >
                    Prioritas {triageOutput.priority}
                    {triageOutput.autoEscalated ? ' · Eskalasi 112 Otomatis' : ''}
                  </span>
                  <span className="text-xs font-mono font-bold text-slate-700 tabular-nums">
                    ETA ~{triageOutput.estimatedResponseMinutes} menit
                  </span>
                </div>
                <div className="text-sm font-bold text-slate-900">
                  Unit Ditugaskan: {triageOutput.assignedUnit}
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {triageOutput.triageSummary}
                </p>
                <div className="text-xs font-semibold text-[#004F8C]">
                  Panduan Warga: {triageOutput.safetyAdvice}
                </div>
                <ul className="space-y-1 text-xs text-slate-700">
                  {triageOutput.recommendedActions.map((act, i) => (
                    <li key={i}>• {act}</li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500 flex flex-col items-center justify-center gap-2 min-h-[160px]">
                <AlertTriangle className="w-6 h-6 text-slate-400" />
                Hasil triage prioritas, estimasi kedatangan unit, dan langkah keselamatan warga
                akan muncul di sini.
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
