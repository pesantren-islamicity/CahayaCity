import type { CivicReport } from '../types';

/**
 * Escapes a single CSV cell per RFC 4180 and neutralizes spreadsheet formula injection.
 */
function escapeCsvCell(value: unknown): string {
  let str = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  const escaped = str.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function buildReportsCsv(reports: CivicReport[]): string {
  const headers = [
    'Kode Tiket',
    'Tanggal Jadwal',
    'Waktu',
    'Kategori Layanan',
    'Judul Laporan',
    'Deskripsi',
    'Wilayah',
    'Alamat',
    'Latitude',
    'Longitude',
    'Urgensi',
    'Status',
    'Unit Penanggung Jawab',
    'Estimasi Respons (Menit)',
    'Ringkasan Triage AI',
    'Preferensi Petugas',
    'Pelapor',
    'Checksum SHA-256',
  ];

  const rows = reports.map((r) => [
    r.ticketCode,
    r.scheduledDate,
    r.scheduledTime,
    r.category,
    r.title,
    r.description,
    r.district,
    r.address,
    r.lat.toFixed(6),
    r.lng.toFixed(6),
    r.urgency,
    r.status,
    r.assignedUnit,
    r.aiResponseMin,
    r.aiSummary,
    r.preferredGender,
    r.authorName,
    r.checksumSha256,
  ]);

  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];

  // UTF-8 BOM so Indonesian characters display properly in Excel & Google Sheets
  return `\uFEFF${lines.join('\r\n')}`;
}

export function downloadReportsCsv(reports: CivicReport[], scopeLabel = 'semua'): string {
  const csvContent = buildReportsCsv(reports);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const dateStamp = new Date().toISOString().slice(0, 10);
  const safeScope = scopeLabel
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'semua';
  const fileName = `rekap-laporan-cahayacity-${safeScope}-${dateStamp}.csv`;

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return fileName;
}
