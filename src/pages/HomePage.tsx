import { useMemo, useState } from 'react';
import {
  MapPin,
  Play,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import {
  CARD_CLEAN_CITY_IMG,
  CARD_DRAINAGE_IMG,
  CARD_EMERGENCY_IMG,
  CARD_PJU_ROAD_IMG,
  COMMAND_VIDEO_IMG,
  HERO_BANNER_IMG,
  PUBLIC_SERVICES,
} from '../data/cityCatalog';
import type { AppPage, CivicReport, ReportStatus } from '../types';
import { QuickReportForm, type NewReportDraft } from '../components/QuickReportForm';
import { ServiceIcon } from '../components/ServiceIcon';

interface HomePageProps {
  reports: CivicReport[];
  searchQuery: string;
  user: FirebaseUser | null;
  onRequireLogin: () => void;
  onNavigate: (page: AppPage, preselectCategory?: string) => void;
  onSelectReport: (report: CivicReport) => void;
  onSubmitReport: (draft: NewReportDraft) => Promise<void>;
}

const FALLBACK_IMAGES: Record<string, string> = {
  Infrastruktur: CARD_PJU_ROAD_IMG,
  Kebersihan: CARD_CLEAN_CITY_IMG,
  Darurat: CARD_EMERGENCY_IMG,
  Lingkungan: CARD_DRAINAGE_IMG,
};

export function HomePage({
  reports,
  searchQuery,
  user,
  onRequireLogin,
  onNavigate,
  onSelectReport,
  onSubmitReport,
}: HomePageProps) {
  const [statusFilter, setStatusFilter] = useState<'Semua' | ReportStatus>('Semua');
  const [videoModalOpen, setVideoModalOpen] = useState(false);

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reports
      .filter((r) => (statusFilter === 'Semua' ? true : r.status === statusFilter))
      .filter((r) => {
        if (!q) return true;
        return (
          r.title.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q) ||
          r.district.toLowerCase().includes(q) ||
          r.ticketCode.toLowerCase().includes(q)
        );
      })
      .slice(0, 12);
  }, [reports, searchQuery, statusFilter]);

  const popularServices = PUBLIC_SERVICES.filter((s) => s.popular).slice(0, 4);
  const gridServices = PUBLIC_SERVICES.slice(0, 8);

  return (
    <div className="space-y-8">
      {/* Top 2-Column Hero matching santosuruh.co.id */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-9 relative rounded-2xl overflow-hidden shadow-lg bg-[#004F8C] min-h-[240px] sm:min-h-[280px] flex items-center">
          <img
            src={HERO_BANNER_IMG}
            alt="Kota Pintar CahayaCity"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-left"
          />
          <div className="absolute inset-0 bg-gradient-to-l from-[#003E6B]/95 via-[#004F8C]/75 to-[#004F8C]/15" />

          <div className="relative z-10 ml-auto w-full sm:w-3/5 px-6 sm:px-10 py-8 text-right sm:text-left">
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-white leading-[1.1] tracking-tight text-balance">
              Layanan Kota Lebih{' '}
              <span className="text-[#FFD400] italic">CEPAT,</span>
              <br />
              Warga Lebih{' '}
              <span className="text-[#FFD400] italic">TERHUBUNG</span>
            </h1>
            <p className="text-sm text-white/90 mt-3 max-w-md ml-auto sm:ml-0">
              Platform superaplikasi kota pintar berbasis cloud untuk pelaporan foto & GPS transparan,
              prediksi kemacetan AI, dan respon darurat 24/7.
            </p>
            <div className="mt-5 flex flex-wrap justify-end sm:justify-start gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('peta')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FFD400] hover:bg-[#F2C600] text-[#004A80] font-extrabold text-xs cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4" />
                Peta & Prediksi AI
              </button>
              <button
                type="button"
                onClick={() => onNavigate('lapor')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/40 text-white font-bold text-xs cursor-pointer whitespace-nowrap"
              >
                <MapPin className="w-4 h-4" />
                Lapor Foto & GPS
              </button>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setVideoModalOpen(true)}
          className="lg:col-span-3 relative rounded-2xl overflow-hidden shadow-lg bg-[#004F8C] min-h-[200px] lg:min-h-full group cursor-pointer text-left"
          aria-label="Lihat profil Command Center CahayaCity"
        >
          <img
            src={COMMAND_VIDEO_IMG}
            alt="Command Center CahayaCity"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent flex flex-col justify-between p-4">
            <span className="self-start text-[11px] font-bold text-[#FFD400]">
              Command Center 24/7
            </span>
            <div className="w-12 h-12 rounded-full bg-white/95 text-[#0070C0] flex items-center justify-center self-center shadow-lg transition-transform duration-150 group-hover:scale-110">
              <Play className="w-6 h-6 fill-current ml-0.5" />
            </div>
            <span className="text-xs font-bold text-white leading-snug">
              Pusat Kendali Lalu Lintas & Respon Darurat
            </span>
          </div>
        </button>
      </section>

      {/* Middle 2-Column Split: Active Citizen Reports Grid + Sticky Blue Quick Report Panel */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 xl:col-span-9 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              Laporan Aktif Warga
            </h2>
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#005B9E]/70 overflow-x-auto no-scrollbar">
              {(['Semua', 'Darurat', 'Diproses', 'Menunggu', 'Selesai'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
                    statusFilter === st
                      ? 'bg-[#FFD400] text-[#004A80]'
                      : 'text-white/90 hover:text-white'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {filteredReports.length === 0 ? (
            <div className="bg-[#0070C0]/80 rounded-2xl p-10 text-center text-white">
              <p className="font-bold text-base mb-1">Tidak ada laporan yang cocok</p>
              <p className="text-xs text-white/80 mb-4">
                Coba ubah filter status atau kata kunci pencarian, atau buat laporan warga baru.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('lapor')}
                className="px-4 py-2 rounded-xl bg-[#FFD400] text-[#004A80] font-extrabold text-xs cursor-pointer"
              >
                Buat Laporan Baru
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5">
              {filteredReports.map((report) => {
                const svc = PUBLIC_SERVICES.find((s) => s.name === report.category);
                const imgSrc =
                  report.photoDataUrl ||
                  (svc ? FALLBACK_IMAGES[svc.categoryGroup] : undefined) ||
                  CARD_PJU_ROAD_IMG;
                return (
                  <button
                    key={report.id}
                    type="button"
                    onClick={() => onSelectReport(report)}
                    className="group bg-[#0070C0] hover:bg-[#0061A8] rounded-xl p-2.5 text-center shadow-md flex flex-col cursor-pointer transition-transform duration-150 hover:-translate-y-0.5"
                  >
                    <div className="w-full aspect-[4/3] rounded-lg overflow-hidden bg-[#004F8C] mb-2.5 relative">
                      <img
                        src={imgSrc}
                        alt={report.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="text-[11px] font-medium text-white/85 truncate w-full">
                      {report.status} · {report.district}
                    </div>
                    <div className="text-xs font-extrabold text-white mt-0.5 line-clamp-2 leading-tight min-h-[2rem]">
                      {report.title}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <aside className="lg:col-span-4 xl:col-span-3 lg:sticky lg:top-[124px]">
          <QuickReportForm
            variant="sidebar"
            user={user}
            onRequireLogin={onRequireLogin}
            onSubmitReport={onSubmitReport}
          />
        </aside>
      </section>

      {/* Bottom 2-Column Split matching Terpopuler + Buat Suruhan tile grids */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-2">
        <div className="lg:col-span-6 space-y-4">
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            Terpopuler di CahayaCity
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {popularServices.map((svc, idx) => {
              const isYellow = idx % 2 === 0;
              return (
                <button
                  key={svc.id}
                  type="button"
                  onClick={() => onNavigate('lapor', svc.name)}
                  className={`group rounded-2xl p-4 min-h-[136px] flex flex-col items-center justify-between text-center shadow-md cursor-pointer transition-transform duration-150 hover:-translate-y-1 ${
                    isYellow ? 'bg-[#FFD400] text-[#004A80]' : 'bg-[#0070C0] text-[#FFD400]'
                  }`}
                >
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      isYellow ? 'bg-[#0070C0]/10 text-[#004A80]' : 'bg-white/10 text-[#FFD400]'
                    }`}
                  >
                    <ServiceIcon name={svc.iconName} className="w-7 h-7" />
                  </div>
                  <div className="text-xs font-extrabold italic uppercase tracking-tight leading-tight">
                    {svc.shortLabel}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              Layanan Publik Terintegrasi
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {gridServices.map((svc, idx) => {
              const isYellow = Math.floor(idx / 4) === 0 ? idx % 2 === 1 : idx % 2 === 0;
              return (
                <button
                  key={svc.id}
                  type="button"
                  onClick={() => onNavigate('lapor', svc.name)}
                  className={`rounded-2xl p-3.5 min-h-[106px] flex flex-col items-center justify-center gap-2 text-center shadow-md cursor-pointer transition-transform duration-150 hover:-translate-y-0.5 ${
                    isYellow ? 'bg-[#FFD400] text-[#004A80]' : 'bg-[#0070C0] text-[#FFD400]'
                  }`}
                >
                  <ServiceIcon name={svc.iconName} className="w-7 h-7" />
                  <span
                    className={`text-[10px] font-extrabold italic leading-tight uppercase ${
                      isYellow ? 'text-[#004A80]' : 'text-white'
                    }`}
                  >
                    {svc.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => onNavigate('layanan')}
              className="px-5 py-2 rounded-lg bg-[#005B9E] hover:bg-[#004A80] text-white text-xs font-bold shadow cursor-pointer"
            >
              Tampilkan semua
            </button>
          </div>
        </div>
      </section>

      {/* Command Center Briefing Modal */}
      {videoModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-4"
          onClick={() => setVideoModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#0070C0] text-white px-5 py-3.5 flex items-center justify-between">
              <span className="font-extrabold text-sm">Command Center CahayaCity 24/7</span>
              <button
                type="button"
                onClick={() => setVideoModalOpen(false)}
                className="p-1 rounded-full hover:bg-white/20 cursor-pointer"
                aria-label="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img
              src={COMMAND_VIDEO_IMG}
              alt="Operasional Command Center"
              referrerPolicy="no-referrer"
              className="w-full aspect-[16/9] object-cover"
            />
            <div className="p-5 space-y-3">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#0070C0]" />
                Respon Cepat Terpadu & Transparansi Penuh
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Setiap pengaduan warga diproses oleh AI Triage 24/7 untuk menentukan tingkat
                urgensi dan unit dinas terdekat, dipetakan secara real-time di peta interaktif,
                serta dicatat dengan sidik jari keamanan SHA-256.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setVideoModalOpen(false);
                    onNavigate('peta');
                  }}
                  className="px-4 py-2 rounded-xl bg-[#0070C0] text-white font-bold text-xs cursor-pointer"
                >
                  Buka Peta & AI Lalu Lintas
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVideoModalOpen(false);
                    onNavigate('analitik');
                  }}
                  className="px-4 py-2 rounded-xl bg-[#FFD400] text-[#004A80] font-extrabold text-xs cursor-pointer"
                >
                  Lihat Dasbor Analitik
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
