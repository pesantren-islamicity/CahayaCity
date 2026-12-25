import { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Minus,
  Play,
  Plus,
  Star,
} from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import {
  ABOUT_ACCORDIONS,
  CARD_CLEAN_CITY_IMG,
  CARD_EMERGENCY_IMG,
  CARD_PJU_ROAD_IMG,
  COMMAND_VIDEO_IMG,
  FIELD_UNITS,
  PUBLIC_SERVICES,
} from '../data/cityCatalog';
import type { AppPage } from '../types';
import { ServiceIcon } from '../components/ServiceIcon';
import { QuickReportForm, type NewReportDraft } from '../components/QuickReportForm';

/* ==================== 1. UNIT REAKSI (suruh-bocah-santo layout) ==================== */
interface FieldUnitsPageProps {
  user: FirebaseUser | null;
  onRequireLogin: () => void;
  onSubmitReport: (draft: NewReportDraft) => Promise<void>;
}

export function FieldUnitsPage({ user, onRequireLogin, onSubmitReport }: FieldUnitsPageProps) {
  const [selectedOfficer, setSelectedOfficer] = useState<string | null>(null);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-medium text-white/80">Beranda &gt; Unit Reaksi CahayaCity</p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-0.5">
          Direktori Unit Reaksi Cepat Per Wilayah
        </h1>
      </div>

      {/* 2-Column District Groups matching suruh-bocah-santo */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {FIELD_UNITS.map((group) => (
          <section key={group.district} className="space-y-3">
            <h2 className="text-lg font-extrabold text-white">{group.district}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {group.members.map((member) => {
                const isSelected = selectedOfficer === member.id;
                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => setSelectedOfficer(isSelected ? null : member.id)}
                    className={`text-center group cursor-pointer rounded-2xl p-1.5 transition-transform duration-150 hover:-translate-y-0.5 ${
                      isSelected ? 'ring-2 ring-[#FFD400] bg-white/10' : ''
                    }`}
                  >
                    <div
                      className="w-full aspect-square rounded-2xl flex flex-col items-center justify-center text-white shadow-md relative overflow-hidden"
                      style={{ backgroundColor: member.color }}
                    >
                      <span className="text-2xl font-extrabold tracking-tight">
                        {member.initials}
                      </span>
                      <span className="text-[10px] font-semibold text-white/85 mt-1">
                        {member.unit}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-white mt-2 truncate">
                      {member.name}
                    </div>
                    <div className="text-[10px] text-white/80 truncate">{member.role}</div>
                    {isSelected && (
                      <div className="mt-1 text-[10px] font-bold text-[#FFD400] tabular-nums">
                        {member.handledCount} kasus · {member.rating} ★
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {/* INOVASI BARU Promo Section matching screenshot */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-4">
        <div className="lg:col-span-7 space-y-4 text-white">
          <div className="text-3xl sm:text-4xl font-extrabold italic tracking-tight">
            INOVASI BARU
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#FFD400] leading-tight">
            Superaplikasi terpadu untuk layanan publik dan keamanan warga
          </h2>
          <p className="text-sm text-white/90 leading-relaxed max-w-2xl">
            Laporkan kendala kota cukup dengan foto dan titik lokasi GPS. Sistem secara otomatis
            mengarahkan pengaduan ke unit reaksi terdekat dengan pemantauan status terbuka dan
            riwayat tindak lanjut terverifikasi.
          </p>
          <ul className="space-y-2 text-sm text-white/95">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#FFD400] shrink-0 mt-0.5" />
              Lebih dari 300 personel lapangan terverifikasi siap melayani 24/7 di berbagai sektor kota.
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#FFD400] shrink-0 mt-0.5" />
              Integrasi AI untuk prediksi kemacetan lalu lintas dan percepatan eskalasi darurat.
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#FFD400] shrink-0 mt-0.5" />
              Jejak audit keamanan SHA-256 menjamin setiap laporan tercatat jujur dan transparan.
            </li>
          </ul>
        </div>
        <div className="lg:col-span-5">
          <div className="rounded-2xl overflow-hidden shadow-xl bg-[#004F8C]">
            <img
              src={CARD_EMERGENCY_IMG}
              alt="Armada Unit Reaksi CahayaCity"
              referrerPolicy="no-referrer"
              className="w-full aspect-[4/3] object-cover"
            />
          </div>
        </div>
      </section>

      {/* Bottom full-width Quick Report strip matching suruh-bocah-santo */}
      <QuickReportForm
        variant="strip"
        user={user}
        onRequireLogin={onRequireLogin}
        onSubmitReport={onSubmitReport}
      />
    </div>
  );
}

/* ==================== 2. LAYANAN CATALOG (temukan-pekerjaan layout) ==================== */
interface ServicesCatalogPageProps {
  searchQuery: string;
  onSelectService: (serviceName: string) => void;
  onNavigate: (page: AppPage) => void;
}

export function ServicesCatalogPage({
  searchQuery,
  onSelectService,
  onNavigate,
}: ServicesCatalogPageProps) {
  const [groupFilter, setGroupFilter] = useState<string>('Semua');
  const groups = ['Semua', 'Infrastruktur', 'Kebersihan', 'Darurat', 'Mobilitas', 'Lingkungan', 'Administrasi'];

  const filtered = PUBLIC_SERVICES.filter((s) =>
    groupFilter === 'Semua' ? true : s.categoryGroup === groupFilter
  ).filter((s) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      s.name.toLowerCase().includes(q) ||
      s.unit.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-white/80">Beranda &gt; Katalog Layanan Publik</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-0.5">
            Semua Layanan Publik CahayaCity
          </h1>
        </div>
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#005B9E]/75 overflow-x-auto no-scrollbar max-w-full">
          {groups.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGroupFilter(g)}
              className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
                groupFilter === g ? 'bg-[#FFD400] text-[#004A80]' : 'text-white/90 hover:text-white'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Alternating Blue & Yellow Tile Grid matching temukan-pekerjaan */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
        {filtered.map((svc, idx) => {
          const isYellow = idx % 2 === 1;
          return (
            <button
              key={svc.id}
              type="button"
              onClick={() => onSelectService(svc.name)}
              title={`${svc.name} · ${svc.slaLabel}`}
              className={`rounded-2xl p-3 aspect-square flex flex-col items-center justify-center gap-2 text-center shadow-md cursor-pointer transition-transform duration-150 hover:-translate-y-1 ${
                isYellow ? 'bg-[#FFD400] text-[#004A80]' : 'bg-[#0070C0] text-[#FFD400]'
              }`}
            >
              <ServiceIcon name={svc.iconName} className="w-8 h-8" />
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

      {/* Detailed Directory Table */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-lg overflow-x-auto">
        <h2 className="text-base font-extrabold text-slate-900 mb-3">
          Rincian Standar Layanan & Target SLA
        </h2>
        <table className="w-full text-left border-collapse min-w-[600px]">
          <thead>
            <tr className="border-b border-slate-200 text-xs font-bold text-slate-500">
              <th className="py-2 pr-4">Layanan</th>
              <th className="py-2 pr-4">Unit Penanggung Jawab</th>
              <th className="py-2 pr-4">Kategori</th>
              <th className="py-2 pr-4">Target SLA</th>
              <th className="py-2 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {filtered.map((svc) => (
              <tr key={svc.id} className="hover:bg-slate-50">
                <td className="py-3 pr-4">
                  <div className="font-bold text-slate-900">{svc.name}</div>
                  <div className="text-slate-500">{svc.description}</div>
                </td>
                <td className="py-3 pr-4 font-medium text-slate-700 whitespace-nowrap">{svc.unit}</td>
                <td className="py-3 pr-4 text-slate-600 whitespace-nowrap">{svc.categoryGroup}</td>
                <td className="py-3 pr-4 font-mono font-bold text-[#0070C0] whitespace-nowrap tabular-nums">
                  {svc.slaLabel}
                </td>
                <td className="py-3 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => onSelectService(svc.name)}
                    className="px-3 py-1.5 rounded-lg bg-[#0070C0] hover:bg-[#005B9E] text-white font-bold cursor-pointer"
                  >
                    Lapor
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Award & Testimonial Spotlight matching temukan-pekerjaan bottom section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-5 rounded-2xl overflow-hidden shadow-xl">
          <img
            src={CARD_CLEAN_CITY_IMG}
            alt="Apresiasi Unit Terbaik"
            referrerPolicy="no-referrer"
            className="w-full aspect-[4/3] object-cover"
          />
        </div>
        <div className="lg:col-span-7 bg-[#0070C0] text-white rounded-2xl p-7 shadow-xl space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold text-[#FFD400]">
            <Award className="w-5 h-5" />
            Penghargaan Unit Pelayanan Terbaik 2026
          </div>
          <h3 className="text-2xl font-extrabold text-[#FFD400] leading-tight">
            Dinas Lingkungan Hidup & UPP Penerangan Kota
          </h3>
          <p className="text-sm text-white/90 leading-relaxed">
            Berhasil menyelesaikan 96% pengaduan warga di bawah batas SLA dengan verifikasi foto
            sebelum dan sesudah pengerjaan serta skor kepuasan warga rata-rata 4,9 dari 5 bintang.
          </p>
          <div className="flex items-center gap-4 pt-2">
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#FFD400] tabular-nums">
              <Star className="w-4 h-4 fill-current" /> 4.9 / 5.0 Indeks Kepuasan
            </span>
            <button
              type="button"
              onClick={() => onNavigate('analitik')}
              className="text-xs font-bold text-white underline hover:text-[#FFD400] cursor-pointer"
            >
              Lihat Statistik Real-Time
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ==================== 3. TENTANG & KEBIJAKAN (tentang-kami layout) ==================== */
export function AboutPoliciesPage() {
  const [openId, setOpenId] = useState<string>(ABOUT_ACCORDIONS[0].id);

  const mediaCards = [
    { img: COMMAND_VIDEO_IMG, title: 'Pusat Kendali Lalu Lintas AI 24/7' },
    { img: CARD_EMERGENCY_IMG, title: 'Otomatisasi Triage Darurat 112' },
    { img: CARD_PJU_ROAD_IMG, title: 'Transparansi Layanan Infrastruktur' },
  ];

  return (
    <div className="space-y-7 max-w-[1000px] mx-auto">
      <div>
        <p className="text-xs font-medium text-white/80">Beranda &gt; Tentang Kami</p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-0.5">
          Tentang CahayaCity
        </h1>
        <p className="text-sm text-white/95 leading-relaxed mt-3 max-w-3xl">
          CahayaCity adalah software infrastruktur platform superaplikasi kota pintar yang
          menghubungkan warga, unit reaksi cepat, dan pusat kendali kota dalam satu ekosistem
          cloud yang transparan, aman, dan responsif 24/7.
        </p>
      </div>

      {/* 3 Media Cards matching tentang-kami */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {mediaCards.map((item, idx) => (
          <div key={idx} className="relative rounded-2xl overflow-hidden shadow-lg aspect-[16/10] bg-[#004F8C]">
            <img
              src={item.img}
              alt={item.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-between p-3.5">
              <div className="w-9 h-9 rounded-full bg-white/90 text-[#0070C0] flex items-center justify-center self-center my-auto shadow">
                <Play className="w-4 h-4 fill-current ml-0.5" />
              </div>
              <span className="text-xs font-bold text-white leading-snug">{item.title}</span>
            </div>
          </div>
        ))}
      </div>

      {/* White Expandable Accordion Panels matching tentang-kami */}
      <div className="space-y-3">
        {ABOUT_ACCORDIONS.map((panel) => {
          const isOpen = openId === panel.id;
          return (
            <div key={panel.id} className="bg-white rounded-xl shadow-md overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? '' : panel.id)}
                className="w-full px-6 py-4 flex items-center justify-between text-left cursor-pointer hover:bg-slate-50"
              >
                <span className="text-sm font-extrabold text-[#0070C0]">{panel.title}</span>
                {isOpen ? (
                  <Minus className="w-4 h-4 text-[#0070C0] shrink-0" />
                ) : (
                  <Plus className="w-4 h-4 text-[#0070C0] shrink-0" />
                )}
              </button>
              {isOpen && (
                <div className="px-6 pb-6 pt-1 space-y-4 border-t border-slate-100">
                  {panel.sections.map((sec, idx) => (
                    <div key={idx} className="space-y-1.5">
                      <h3 className="text-xs sm:text-sm font-bold text-slate-900">{sec.heading}</h3>
                      {sec.body && (
                        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                          {sec.body}
                        </p>
                      )}
                      {sec.bullets && (
                        <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-slate-700">
                          {sec.bullets.map((b, bi) => (
                            <li key={bi}>{b}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
