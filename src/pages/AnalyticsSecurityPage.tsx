import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CheckCircle2,
  Database,
  Download,
  Lock,
  ShieldCheck,
  Siren,
  Timer,
} from 'lucide-react';
import { ANALYTICS_TREND_BASE, DISTRICTS } from '../data/cityCatalog';
import { downloadReportsCsv } from '../lib/exportCsv';
import type { CivicReport, ReportStatus, SecurityAuditLog } from '../types';

interface AnalyticsSecurityPageProps {
  reports: CivicReport[];
  auditLogs: SecurityAuditLog[];
  isSignedIn: boolean;
  onRequireLogin: () => void;
  onSelectReport: (report: CivicReport) => void;
}

const PIE_COLORS = ['#0070C0', '#FFD400', '#DC2626', '#16A34A', '#0EA5E9', '#64748B'];

export function AnalyticsSecurityPage({
  reports,
  auditLogs,
  isSignedIn,
  onRequireLogin,
  onSelectReport,
}: AnalyticsSecurityPageProps) {
  const [statusFilter, setStatusFilter] = useState<'Semua' | ReportStatus>('Semua');
  const [districtFilter, setDistrictFilter] = useState<string>('Semua');
  const [exportMessage, setExportMessage] = useState<string>('');

  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      const matchStatus = statusFilter === 'Semua' || r.status === statusFilter;
      const matchDistrict = districtFilter === 'Semua' || r.district === districtFilter;
      return matchStatus && matchDistrict;
    });
  }, [reports, statusFilter, districtFilter]);

  const totalCount = filteredReports.length;
  const resolvedCount = filteredReports.filter((r) => r.status === 'Selesai').length;
  const emergencyCount = filteredReports.filter((r) => r.status === 'Darurat' || r.urgency === 'KRITIS').length;
  const processingCount = filteredReports.filter((r) => r.status === 'Diproses').length;
  const avgResponse =
    filteredReports.length > 0
      ? Math.round(filteredReports.reduce((acc, r) => acc + (r.aiResponseMin || 45), 0) / filteredReports.length)
      : 0;

  const byDistrictMap = new Map<string, number>();
  const byCategoryMap = new Map<string, number>();
  filteredReports.forEach((r) => {
    byDistrictMap.set(r.district, (byDistrictMap.get(r.district) ?? 0) + 1);
    const shortCat = r.category.split('&')[0].trim();
    byCategoryMap.set(shortCat, (byCategoryMap.get(shortCat) ?? 0) + 1);
  });

  const districtData = Array.from(byDistrictMap.entries()).map(([name, jumlah]) => ({
    name,
    jumlah,
  }));

  const categoryData = Array.from(byCategoryMap.entries()).map(([name, value]) => ({
    name,
    value,
  }));

  const trendData = ANALYTICS_TREND_BASE.map((item, idx) =>
    idx === ANALYTICS_TREND_BASE.length - 1
      ? {
          ...item,
          laporan: item.laporan + Math.max(0, totalCount - 6),
          selesai: item.selesai + Math.max(0, resolvedCount - 1),
          darurat: item.darurat + Math.max(0, emergencyCount - 1),
        }
      : item
  );

  const handleExportCsv = () => {
    if (filteredReports.length === 0) {
      setExportMessage('Tidak ada laporan yang sesuai filter untuk diekspor.');
      return;
    }
    const scope =
      districtFilter !== 'Semua'
        ? districtFilter
        : statusFilter !== 'Semua'
        ? statusFilter
        : 'semua';
    const fileName = downloadReportsCsv(filteredReports, scope);
    setExportMessage(`Berhasil mengunduh ${filteredReports.length} laporan (${fileName}).`);
    window.setTimeout(() => setExportMessage(''), 5000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-white/80">Beranda &gt; Analitik & Keamanan</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-0.5">
            Dasbor Analitik Real-Time & Keamanan Cloud
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            aria-label="Filter wilayah untuk analitik dan ekspor CSV"
            className="h-10 px-3 rounded-xl bg-white text-slate-900 text-xs font-semibold shadow-sm focus:outline-none focus:ring-2 focus:ring-[#FFD400]"
          >
            <option value="Semua">Semua Wilayah</option>
            {DISTRICTS.map((d) => (
              <option key={d.name} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'Semua' | ReportStatus)}
            aria-label="Filter status untuk analitik dan ekspor CSV"
            className="h-10 px-3 rounded-xl bg-white text-slate-900 text-xs font-semibold shadow-sm focus:outline-none focus:ring-2 focus:ring-[#FFD400]"
          >
            <option value="Semua">Semua Status</option>
            <option value="Darurat">Darurat</option>
            <option value="Diproses">Diproses</option>
            <option value="Menunggu">Menunggu</option>
            <option value="Selesai">Selesai</option>
          </select>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredReports.length === 0}
            className="h-10 px-4 rounded-xl bg-[#FFD400] hover:bg-[#F2C600] text-[#004A80] font-extrabold text-xs inline-flex items-center gap-2 shadow-sm cursor-pointer whitespace-nowrap disabled:opacity-55 disabled:cursor-not-allowed"
          >
            <Download className="w-4 h-4 shrink-0" />
            Ekspor CSV ({filteredReports.length})
          </button>
        </div>
      </div>

      {exportMessage && (
        <div className="bg-[#004F8C] text-white border border-[#FFD400]/60 rounded-xl px-4 py-2.5 text-xs font-semibold flex items-center gap-2 shadow-sm">
          <CheckCircle2 className="w-4 h-4 text-[#FFD400] shrink-0" />
          <span>{exportMessage}</span>
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Laporan Aktif',
            value: String(totalCount),
            sub: `${processingCount} sedang ditangani`,
            Icon: Database,
            color: 'text-[#0070C0]',
          },
          {
            label: 'Selesai Terverifikasi',
            value: String(resolvedCount),
            sub: `${totalCount ? Math.round((resolvedCount / totalCount) * 100) : 0}% rasio tuntas`,
            Icon: CheckCircle2,
            color: 'text-emerald-700',
          },
          {
            label: 'Prioritas Darurat 24/7',
            value: String(emergencyCount),
            sub: 'Eskalasi otomatis 112',
            Icon: Siren,
            color: 'text-red-700',
          },
          {
            label: 'Rata-rata ETA Respons',
            value: `${avgResponse} mnt`,
            sub: 'Berdasarkan triage AI',
            Icon: Timer,
            color: 'text-amber-700',
          },
        ].map(({ label, value, sub, Icon, color }) => (
          <div key={label} className="bg-white rounded-2xl p-5 shadow-md space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-500">
              <span>{label}</span>
              <Icon className={`w-4 h-4 ${color}`} />
            </div>
            <div className={`text-3xl font-extrabold tabular-nums ${color}`}>{value}</div>
            <div className="text-xs text-slate-500">{sub}</div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white rounded-2xl p-5 shadow-md">
          <h2 className="text-sm font-extrabold text-slate-900 mb-4">
            Tren Laporan Mingguan vs Penyelesaian
          </h2>
          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="hari" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="laporan" name="Laporan Masuk" stroke="#0070C0" strokeWidth={2.5} />
                <Line type="monotone" dataKey="selesai" name="Terselesaikan" stroke="#16A34A" strokeWidth={2.5} />
                <Line type="monotone" dataKey="darurat" name="Darurat" stroke="#DC2626" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl p-5 shadow-md">
          <h2 className="text-sm font-extrabold text-slate-900 mb-4">
            Distribusi Kategori Layanan
          </h2>
          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={2}
                >
                  {categoryData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bar Chart per District */}
      <div className="bg-white rounded-2xl p-5 shadow-md">
        <h2 className="text-sm font-extrabold text-slate-900 mb-4">
          Sebaran Laporan Berdasarkan Wilayah
        </h2>
        <div className="h-[230px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={districtData} margin={{ top: 4, right: 16, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
              <Tooltip />
              <Bar dataKey="jumlah" name="Jumlah Laporan" fill="#0070C0" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Advanced Security & Audit Log Module */}
      <section className="bg-white rounded-2xl p-6 shadow-md space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#0070C0]" />
              Modul Keamanan Tingkat Lanjut & Jejak Audit
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Seluruh transaksi laporan warga dilindungi isolasi PII, verifikasi RBAC cloud, dan
              sidik jari kriptografi SHA-256 append-only.
            </p>
          </div>
          {!isSignedIn && (
            <button
              type="button"
              onClick={onRequireLogin}
              className="px-4 py-2 rounded-xl bg-[#0070C0] hover:bg-[#005B9E] text-white text-xs font-bold cursor-pointer"
            >
              Masuk untuk Lihat Log Audit Pribadi
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-y border-slate-100 py-4 text-xs">
          <div>
            <div className="font-bold text-slate-900">Isolasi Data Pribadi (PII)</div>
            <p className="text-slate-600 mt-0.5">
              Email & telepon disimpan pada koleksi privat terpisah dengan verifikasi UID pemilik.
            </p>
          </div>
          <div>
            <div className="font-bold text-slate-900">Integritas SHA-256</div>
            <p className="text-slate-600 mt-0.5">
              Setiap laporan & tiket membawa checksum unik untuk mencegah perubahan tidak sah.
            </p>
          </div>
          <div>
            <div className="font-bold text-slate-900">Terminal State Locking</div>
            <p className="text-slate-600 mt-0.5">
              Laporan berstatus Selesai otomatis dikunci dari suntingan non-admin di sisi server.
            </p>
          </div>
        </div>

        {/* Recent Audit Trail Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-bold text-slate-500">
                <th className="py-2 pr-4">Waktu</th>
                <th className="py-2 pr-4">Aksi</th>
                <th className="py-2 pr-4">Sumber Daya</th>
                <th className="py-2 pr-4">Tingkat</th>
                <th className="py-2">Checksum SHA-256</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {auditLogs.length === 0 ? (
                reports.slice(0, 4).map((r) => (
                  <tr
                    key={r.id}
                    onClick={() => onSelectReport(r)}
                    className="hover:bg-slate-50 cursor-pointer"
                  >
                    <td className="py-2.5 pr-4 font-mono text-slate-500 tabular-nums whitespace-nowrap">
                      {r.scheduledTime}
                    </td>
                    <td className="py-2.5 pr-4 font-semibold text-slate-900">REPORT_REGISTERED</td>
                    <td className="py-2.5 pr-4 text-slate-600 font-mono">{r.ticketCode}</td>
                    <td className="py-2.5 pr-4 font-bold text-[#0070C0]">
                      {r.urgency === 'KRITIS' ? 'HIGH' : 'LOW'}
                    </td>
                    <td className="py-2.5 font-mono text-slate-500 flex items-center gap-1 truncate max-w-[240px]">
                      <Lock className="w-3 h-3 shrink-0" />
                      {r.checksumSha256.slice(0, 24)}...
                    </td>
                  </tr>
                ))
              ) : (
                auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="py-2.5 pr-4 font-mono text-slate-500 tabular-nums whitespace-nowrap">
                      {log.createdAtMs
                        ? new Date(log.createdAtMs).toLocaleString('id-ID', {
                            dateStyle: 'short',
                            timeStyle: 'short',
                          })
                        : '-'}
                    </td>
                    <td className="py-2.5 pr-4 font-semibold text-slate-900">{log.action}</td>
                    <td className="py-2.5 pr-4 font-mono text-slate-600">
                      {log.resourceType}/{log.resourceId.slice(0, 12)}
                    </td>
                    <td
                      className={`py-2.5 pr-4 font-bold ${
                        log.severity === 'HIGH'
                          ? 'text-red-700'
                          : log.severity === 'MEDIUM'
                          ? 'text-amber-700'
                          : 'text-[#0070C0]'
                      }`}
                    >
                      {log.severity}
                    </td>
                    <td className="py-2.5 font-mono text-slate-500 truncate max-w-[240px]">
                      {log.checksum.slice(0, 24)}...
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
