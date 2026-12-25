import { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Loader2,
  LocateFixed,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import { DISTRICTS, PUBLIC_SERVICES } from '../data/cityCatalog';
import { compressImageFile } from '../lib/validators';
import type {
  EmergencyTriageResult,
  PreferredGender,
  ReportUrgency,
} from '../types';
import { InteractiveMap } from './InteractiveMap';

export interface NewReportDraft {
  category: string;
  title: string;
  description: string;
  district: string;
  address: string;
  lat: number;
  lng: number;
  photoDataUrl: string;
  urgency: ReportUrgency;
  preferredGender: PreferredGender;
  scheduledDate: string;
  scheduledTime: string;
  triageResult: EmergencyTriageResult | null;
}

interface QuickReportFormProps {
  variant: 'sidebar' | 'full' | 'strip';
  initialCategory?: string;
  user: FirebaseUser | null;
  onRequireLogin: () => void;
  onSubmitReport: (draft: NewReportDraft) => Promise<void>;
}

export function QuickReportForm({
  variant,
  initialCategory,
  user,
  onRequireLogin,
  onSubmitReport,
}: QuickReportFormProps) {
  const now = new Date();
  const defaultDate = now.toISOString().slice(0, 10);
  const defaultHour = String(now.getHours()).padStart(2, '0');
  const defaultMin = String(now.getMinutes()).padStart(2, '0');

  const [scheduledDate, setScheduledDate] = useState(defaultDate);
  const [hour, setHour] = useState(defaultHour);
  const [minute, setMinute] = useState(defaultMin);
  const [category, setCategory] = useState(initialCategory || PUBLIC_SERVICES[0].name);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [district, setDistrict] = useState<string>(DISTRICTS[0].name);
  const [address, setAddress] = useState('');
  const [lat, setLat] = useState<number>(DISTRICTS[0].lat);
  const [lng, setLng] = useState<number>(DISTRICTS[0].lng);
  const [urgency, setUrgency] = useState<ReportUrgency>('SEDANG');
  const [preferredGender, setPreferredGender] = useState<PreferredGender>('Bebas');
  const [photoDataUrl, setPhotoDataUrl] = useState('');
  const [agreed, setAgreed] = useState(false);

  const [gpsStatus, setGpsStatus] = useState('');
  const [photoError, setPhotoError] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [triageResult, setTriageResult] = useState<EmergencyTriageResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  const handleDistrictChange = (newDist: string) => {
    setDistrict(newDist);
    const found = DISTRICTS.find((d) => d.name === newDist);
    if (found) {
      setLat(found.lat);
      setLng(found.lng);
    }
  };

  const handleCaptureGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus('Browser tidak mendukung GPS.');
      return;
    }
    setGpsStatus('Mencari koordinat GPS...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude);
        setLng(pos.coords.longitude);
        setGpsStatus(`GPS akurat (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})`);
      },
      () => {
        setGpsStatus('Izin lokasi ditolak. Pilih titik langsung di peta.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError('');
    try {
      const compressed = await compressImageFile(file);
      setPhotoDataUrl(compressed);
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Gagal memuat foto.');
    }
  };

  const handleRunAiTriage = async () => {
    if (!description.trim() && !title.trim()) {
      setAiError('Isi judul atau keterangan laporan terlebih dahulu.');
      return;
    }
    setAiLoading(true);
    setAiError('');
    try {
      const resp = await fetch('/api/ai/emergency-triage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim() || category,
          category,
          description: description.trim(),
          district,
          lat,
          lng,
          address: address.trim(),
          photoDataUrl: photoDataUrl || undefined,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data?.error || 'Analisis AI darurat gagal dijalankan.');
      }
      const res = data as EmergencyTriageResult;
      setTriageResult(res);
      setUrgency(res.priority);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Gagal menghubungi layanan AI.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!user) {
      onRequireLogin();
      return;
    }
    const cleanTitle = title.trim() || `${category} — ${district}`;
    if (cleanTitle.length < 3) {
      setFormError('Judul laporan minimal 3 karakter.');
      return;
    }
    if (description.trim().length < 5) {
      setFormError('Keterangan laporan minimal 5 karakter.');
      return;
    }
    if (!agreed) {
      setFormError('Harap setujui Syarat & Ketentuan terlebih dahulu.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitReport({
        category,
        title: cleanTitle,
        description: description.trim(),
        district,
        address: address.trim() || district,
        lat,
        lng,
        photoDataUrl,
        urgency,
        preferredGender,
        scheduledDate,
        scheduledTime: `${hour.padStart(2, '0')}:${minute.padStart(2, '0')}`,
        triageResult,
      });
      setTitle('');
      setDescription('');
      setAddress('');
      setPhotoDataUrl('');
      setTriageResult(null);
      setAgreed(false);
      setFormSuccess('Laporan berhasil dikirim ke cloud dan dipantau secara transparan.');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal mengirim laporan.');
    } finally {
      setSubmitting(false);
    }
  };

  // --- VARIANT: STRIP (Matches bottom bar of suruh-bocah-santo screenshot) ---
  if (variant === 'strip') {
    return (
      <form
        onSubmit={handleSubmit}
        className="bg-[#0070C0] text-white rounded-2xl p-6 shadow-lg"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h3 className="text-lg font-extrabold">Buat Laporan Cepat</h3>
          <span className="text-xs font-bold text-[#FFD400]">
            Jam operasional 07:00 - 24:00 · Darurat 24/7
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
          <div className="space-y-3">
            <div className="grid grid-cols-4 gap-2">
              <input
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="col-span-2 h-10 px-3 rounded-lg bg-white text-slate-900 text-xs font-medium"
              />
              <input
                type="number"
                min={0}
                max={23}
                value={hour}
                onChange={(e) => setHour(e.target.value)}
                aria-label="Jam"
                className="h-10 px-2 rounded-lg bg-white text-slate-900 text-xs font-semibold text-center tabular-nums"
              />
              <input
                type="number"
                min={0}
                max={59}
                value={minute}
                onChange={(e) => setMinute(e.target.value)}
                aria-label="Menit"
                className="h-10 px-2 rounded-lg bg-white text-slate-900 text-xs font-semibold text-center tabular-nums"
              />
            </div>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full h-10 px-3 rounded-lg bg-white text-slate-900 text-xs font-medium"
            >
              {PUBLIC_SERVICES.map((svc) => (
                <option key={svc.id} value={svc.name}>
                  {svc.name}
                </option>
              ))}
            </select>

            <div className="grid grid-cols-2 gap-2">
              <select
                value={district}
                onChange={(e) => handleDistrictChange(e.target.value)}
                className="h-10 px-2.5 rounded-lg bg-white text-slate-900 text-xs font-medium"
              >
                {DISTRICTS.map((d) => (
                  <option key={d.name} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleCaptureGps}
                className="h-10 px-2 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
              >
                <LocateFixed className="w-3.5 h-3.5" />
                Ambil GPS
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Judul singkat laporan"
              className="w-full h-10 px-3 rounded-lg bg-white text-slate-900 placeholder:text-slate-400 text-xs font-medium"
            />
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Deskripsikan masalah, lokasi patokan, atau kondisi darurat..."
              className="w-full p-3 rounded-lg bg-white text-slate-900 placeholder:text-slate-400 text-xs font-medium resize-none"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              {(['Bebas', 'Pria', 'Wanita'] as PreferredGender[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setPreferredGender(g)}
                  className={`flex-1 h-9 rounded-lg border text-xs font-bold cursor-pointer ${
                    preferredGender === g
                      ? 'bg-[#7CC4F5] border-[#7CC4F5] text-[#003E6B]'
                      : 'border-white/70 text-white hover:bg-white/10'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>

            <label className="flex items-center gap-2 text-xs text-white/95 cursor-pointer">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="rounded accent-[#FFD400]"
              />
              Saya menyetujui Syarat & Ketentuan
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-10 rounded-xl bg-[#FFD400] hover:bg-[#F2C600] text-[#004A80] font-extrabold text-sm cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Mengirim...' : 'Ajukan Laporan'}
            </button>

            {formError && <p className="text-xs text-amber-200 font-semibold">{formError}</p>}
            {formSuccess && <p className="text-xs text-[#FFD400] font-semibold">{formSuccess}</p>}
            {gpsStatus && <p className="text-[11px] text-white/80">{gpsStatus}</p>}
          </div>
        </div>
      </form>
    );
  }

  // --- VARIANT: SIDEBAR (Matches Buat Suruhan sticky blue card on Beranda) ---
  if (variant === 'sidebar') {
    return (
      <form
        onSubmit={handleSubmit}
        className="bg-[#0070C0] text-white rounded-2xl p-5 shadow-lg space-y-3"
      >
        <div>
          <h3 className="text-lg font-extrabold leading-tight">Lapor Cepat</h3>
          <p className="text-xs font-bold text-[#FFD400] mt-0.5">
            Jam operasional 07:00 - 24:00 · Darurat 24/7
          </p>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-white/90 mb-1">
            Pilih Tanggal & Waktu
          </label>
          <div className="grid grid-cols-4 gap-1.5">
            <input
              type="date"
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              className="col-span-2 h-9 px-2 rounded-lg bg-white text-slate-900 text-xs font-medium"
            />
            <input
              type="number"
              min={0}
              max={23}
              value={hour}
              onChange={(e) => setHour(e.target.value)}
              aria-label="Jam"
              className="h-9 px-1 rounded-lg bg-white text-slate-900 text-xs font-bold text-center tabular-nums"
            />
            <input
              type="number"
              min={0}
              max={59}
              value={minute}
              onChange={(e) => setMinute(e.target.value)}
              aria-label="Menit"
              className="h-9 px-1 rounded-lg bg-white text-slate-900 text-xs font-bold text-center tabular-nums"
            />
          </div>
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Layanan publik yang diperlukan"
          className="w-full h-9 px-3 rounded-lg bg-white text-slate-900 text-xs font-medium"
        >
          {PUBLIC_SERVICES.map((svc) => (
            <option key={svc.id} value={svc.name}>
              {svc.name}
            </option>
          ))}
        </select>

        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Judul laporan (mis. Jalan berlubang)"
          className="w-full h-9 px-3 rounded-lg bg-white text-slate-900 placeholder:text-slate-400 text-xs font-medium"
        />

        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          placeholder="Keterangan lengkap lokasi & kondisi..."
          className="w-full p-2.5 rounded-lg bg-white text-slate-900 placeholder:text-slate-400 text-xs font-medium resize-none"
        />

        <div className="grid grid-cols-2 gap-1.5">
          <select
            value={urgency}
            onChange={(e) => setUrgency(e.target.value as ReportUrgency)}
            aria-label="Tingkat Urgensi"
            className="h-9 px-2 rounded-lg bg-white text-slate-900 text-xs font-semibold"
          >
            <option value="RENDAH">Rendah</option>
            <option value="SEDANG">Sedang</option>
            <option value="TINGGI">Tinggi</option>
            <option value="KRITIS">Darurat 24/7</option>
          </select>
          <select
            value={district}
            onChange={(e) => handleDistrictChange(e.target.value)}
            aria-label="Wilayah"
            className="h-9 px-2 rounded-lg bg-white text-slate-900 text-xs font-medium"
          >
            {DISTRICTS.map((d) => (
              <option key={d.name} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        {/* Quick photo + GPS row */}
        <div className="grid grid-cols-2 gap-1.5">
          <label className="h-9 px-2 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer truncate">
            <Camera className="w-3.5 h-3.5 shrink-0" />
            <span>{photoDataUrl ? 'Foto Siap' : 'Foto Bukti'}</span>
            <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
          </label>
          <button
            type="button"
            onClick={handleCaptureGps}
            className="h-9 px-2 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer"
          >
            <LocateFixed className="w-3.5 h-3.5 shrink-0" />
            <span>GPS Lokasi</span>
          </button>
        </div>

        {photoDataUrl && (
          <div className="relative rounded-lg overflow-hidden h-20 bg-black/20">
            <img src={photoDataUrl} alt="Pratinjau foto" className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => setPhotoDataUrl('')}
              className="absolute top-1 right-1 p-1 rounded-full bg-black/60 text-white cursor-pointer"
              aria-label="Hapus foto"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}

        {gpsStatus && <p className="text-[11px] text-[#FFD400] font-medium">{gpsStatus}</p>}
        {photoError && <p className="text-[11px] text-amber-200">{photoError}</p>}

        <div>
          <span className="block text-[11px] font-semibold text-white/90 mb-1">
            Preferensi Petugas
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {(['Bebas', 'Pria', 'Wanita'] as PreferredGender[]).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setPreferredGender(g)}
                className={`h-8 rounded-lg border text-xs font-bold cursor-pointer ${
                  preferredGender === g
                    ? 'bg-[#7CC4F5] border-[#7CC4F5] text-[#003E6B]'
                    : 'border-white/70 text-white hover:bg-white/10'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs text-white/95 cursor-pointer">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="rounded accent-[#FFD400]"
          />
          Syarat & Ketentuan
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="w-full h-10 rounded-xl bg-[#FFD400] hover:bg-[#F2C600] text-[#004A80] font-extrabold text-sm cursor-pointer disabled:opacity-60"
        >
          {submitting ? 'Mengirim Laporan...' : 'Ajukan Laporan'}
        </button>

        {formError && <p className="text-xs text-amber-200 font-semibold">{formError}</p>}
        {formSuccess && (
          <p className="text-xs text-[#FFD400] font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            {formSuccess}
          </p>
        )}
      </form>
    );
  }

  // --- VARIANT: FULL (Matches dedicated /buat-suruhan white card screenshot) ---
  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-3xl p-6 sm:p-10 shadow-xl max-w-[1000px] mx-auto"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10">
        {/* Left Column */}
        <div className="space-y-6">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Jam Operasional 07:00 - 24:00
            </h2>
            <p className="text-xs font-semibold text-[#0070C0] mt-0.5">
              Otomatisasi pengaduan darurat & AI triage aktif 24/7
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0070C0] mb-1.5">Pilih Tanggal</label>
            <input
              type="date"
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              className="w-full h-12 px-4 rounded-xl border border-slate-300 text-[#004A80] text-lg font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0070C0]"
            />
          </div>

          <div className="flex items-end gap-3">
            <div className="w-24">
              <input
                type="number"
                min={0}
                max={23}
                value={hour}
                onChange={(e) => setHour(e.target.value)}
                aria-label="Jam"
                className="w-full text-4xl font-bold text-[#1E3A8A] border-b-2 border-slate-300 focus:border-[#0070C0] focus:outline-none pb-1 text-center tabular-nums"
              />
              <span className="block text-xs text-slate-500 mt-1">Jam</span>
            </div>
            <span className="text-4xl font-bold text-[#1E3A8A] pb-6">:</span>
            <div className="w-24">
              <input
                type="number"
                min={0}
                max={59}
                value={minute}
                onChange={(e) => setMinute(e.target.value)}
                aria-label="Menit"
                className="w-full text-4xl font-bold text-[#1E3A8A] border-b-2 border-slate-300 focus:border-[#0070C0] focus:outline-none pb-1 text-center tabular-nums"
              />
              <span className="block text-xs text-slate-500 mt-1">Menit</span>
            </div>
          </div>

          <div>
            <span className="block text-sm font-bold text-slate-900 mb-2">
              Pilih Gender Petugas Lapangan
            </span>
            <div className="flex flex-wrap gap-2">
              {(['Bebas', 'Pria', 'Wanita'] as PreferredGender[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setPreferredGender(g)}
                  className={`px-6 py-2 rounded-full text-sm font-bold cursor-pointer ${
                    preferredGender === g
                      ? 'bg-[#1E3A8A] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-bold text-slate-900 mb-1.5">Wilayah</label>
              <select
                value={district}
                onChange={(e) => handleDistrictChange(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0070C0]"
              >
                {DISTRICTS.map((d) => (
                  <option key={d.name} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-900 mb-1.5">Prioritas</label>
              <select
                value={urgency}
                onChange={(e) => setUrgency(e.target.value as ReportUrgency)}
                className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0070C0]"
              >
                <option value="RENDAH">Rendah</option>
                <option value="SEDANG">Sedang</option>
                <option value="TINGGI">Tinggi</option>
                <option value="KRITIS">KRITIS (Darurat)</option>
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-bold text-slate-900">Titik Lokasi GPS</label>
              <button
                type="button"
                onClick={handleCaptureGps}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#0070C0] hover:underline cursor-pointer"
              >
                <LocateFixed className="w-3.5 h-3.5" />
                Gunakan GPS Saya
              </button>
            </div>
            <InteractiveMap
              reports={[]}
              center={[lat, lng]}
              zoom={13}
              heightClass="h-[190px]"
              pickerMode
              pickedCoords={{ lat, lng }}
              onPickLocation={(newLat, newLng) => {
                setLat(newLat);
                setLng(newLng);
                setGpsStatus(`Titik dipilih: ${newLat.toFixed(5)}, ${newLng.toFixed(5)}`);
              }}
            />
            <p className="text-[11px] font-mono text-slate-500 mt-1 tabular-nums">
              {lat.toFixed(5)}, {lng.toFixed(5)} {gpsStatus ? `· ${gpsStatus}` : ''}
            </p>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-bold text-slate-900 mb-1.5">Pilih Layanan Publik</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0070C0]"
            >
              {PUBLIC_SERVICES.map((svc) => (
                <option key={svc.id} value={svc.name}>
                  {svc.name} ({svc.slaLabel})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-900 mb-1.5">Judul & Alamat Lokasi</label>
            <div className="space-y-2.5">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Pohon tumbang menutup jalur kiri"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0070C0]"
              />
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Alamat / patokan terdekat"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0070C0]"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-900 mb-1.5">Deskripsi Laporan</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder="Jelaskan kondisi kejadian secara lengkap agar unit lapangan cepat bertindak..."
              className="w-full p-3.5 rounded-xl border border-slate-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0070C0]"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-900 mb-1.5">Foto Bukti Lapangan</label>
            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-[#0070C0] bg-sky-50 text-[#0070C0] text-xs font-bold cursor-pointer hover:bg-sky-100">
                <Camera className="w-4 h-4" />
                {photoDataUrl ? 'Ganti Foto' : 'Unggah / Ambil Foto'}
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              </label>
              {photoDataUrl && (
                <div className="relative w-16 h-12 rounded-lg overflow-hidden border border-slate-200">
                  <img src={photoDataUrl} alt="Bukti" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setPhotoDataUrl('')}
                    className="absolute top-0.5 right-0.5 bg-black/70 text-white rounded-full p-0.5 cursor-pointer"
                    aria-label="Hapus foto"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
            {photoError && <p className="text-xs text-red-600 mt-1">{photoError}</p>}
          </div>

          {/* AI Emergency Triage Assistant */}
          <div className="rounded-xl bg-sky-50 border border-sky-200 p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#004F8C] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#0070C0]" />
                Triage Otomatis Darurat 24/7 (AI)
              </span>
              <button
                type="button"
                onClick={handleRunAiTriage}
                disabled={aiLoading}
                className="px-3 py-1.5 rounded-lg bg-[#0070C0] hover:bg-[#005B9E] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {aiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ShieldAlert className="w-3.5 h-3.5" />}
                {aiLoading ? 'Menganalisis...' : 'Analisis AI'}
              </button>
            </div>

            {aiError && <p className="text-xs text-red-600 font-medium">{aiError}</p>}

            {triageResult && (
              <div className="text-xs text-slate-700 space-y-1.5 pt-1 border-t border-sky-200">
                <div className="flex flex-wrap items-center gap-2 font-bold">
                  <span
                    className={
                      triageResult.priority === 'KRITIS'
                        ? 'text-red-700'
                        : triageResult.priority === 'TINGGI'
                        ? 'text-amber-700'
                        : 'text-[#0070C0]'
                    }
                  >
                    Prioritas {triageResult.priority}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Unit: {triageResult.assignedUnit}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">ETA ~{triageResult.estimatedResponseMinutes} mnt</span>
                </div>
                <p>{triageResult.triageSummary}</p>
                <p className="text-[#004F8C] font-semibold">
                  Saran Keselamatan: {triageResult.safetyAdvice}
                </p>
              </div>
            )}
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="rounded accent-[#0070C0]"
            />
            Saya menyetujui Syarat & Ketentuan pelaporan transparan CahayaCity.
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-12 rounded-xl bg-[#27AEFF] hover:bg-[#149CEB] text-white font-extrabold text-sm cursor-pointer shadow-sm disabled:opacity-60"
          >
            {submitting ? 'Mengirim ke Cloud CahayaCity...' : 'Submit Laporan'}
          </button>

          {formError && <p className="text-xs text-red-600 font-semibold">{formError}</p>}
          {formSuccess && (
            <p className="text-xs text-emerald-700 font-semibold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              {formSuccess}
            </p>
          )}
        </div>
      </div>
    </form>
  );
}
