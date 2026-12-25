import type { CivicReport } from '../types';

export const HERO_BANNER_IMG = '/src/assets/images/hero_cahayacity_hijab_1798213054018.jpg';
export const COMMAND_VIDEO_IMG = '/src/assets/images/video_command_hijab_1798213054128.jpg';
export const CARD_PJU_ROAD_IMG = '/src/assets/images/card_pju_road_1798212531348.jpg';
export const CARD_CLEAN_CITY_IMG = '/src/assets/images/card_clean_city_1798212530810.jpg';
export const CARD_EMERGENCY_IMG = '/src/assets/images/card_emergency_unit_1798212529970.jpg';
export const CARD_DRAINAGE_IMG = '/src/assets/images/card_flood_drainage_1798212532767.jpg';

export interface PublicServiceItem {
  id: string;
  name: string;
  shortLabel: string;
  categoryGroup: 'Infrastruktur' | 'Kebersihan' | 'Darurat' | 'Mobilitas' | 'Administrasi' | 'Lingkungan';
  unit: string;
  slaLabel: string;
  description: string;
  iconName: string;
  popular?: boolean;
  imageUrl?: string;
}

export const DISTRICTS = [
  { name: 'Jakarta Pusat', lat: -6.1865, lng: 106.8341 },
  { name: 'Jakarta Selatan', lat: -6.2615, lng: 106.8106 },
  { name: 'Jakarta Timur', lat: -6.225, lng: 106.9004 },
  { name: 'Jakarta Barat', lat: -6.1683, lng: 106.7588 },
  { name: 'Jakarta Utara', lat: -6.1384, lng: 106.8639 },
  { name: 'Depok', lat: -6.4025, lng: 106.7942 },
  { name: 'Bekasi', lat: -6.2383, lng: 106.9756 },
  { name: 'Bogor', lat: -6.5971, lng: 106.806 },
  { name: 'Bandung', lat: -6.9175, lng: 107.6191 },
  { name: 'SematangBorangCity Palembang', lat: -2.9317, lng: 104.7945 },
  { name: 'Pagar Alam', lat: -4.0211, lng: 103.2517 },
] as const;

export const PUBLIC_SERVICES: PublicServiceItem[] = [
  {
    id: 'jalan-rusak',
    name: 'Perbaikan Jalan & Trotoar',
    shortLabel: 'JALAN RUSAK',
    categoryGroup: 'Infrastruktur',
    unit: 'Dinas Bina Marga',
    slaLabel: 'SLA 24 jam',
    description: 'Pelaporan jalan berlubang, aspal retak, dan kerusakan trotoar ramah disabilitas.',
    iconName: 'Construction',
    popular: true,
    imageUrl: CARD_PJU_ROAD_IMG,
  },
  {
    id: 'lampu-pju',
    name: 'Lampu PJU & Penerangan',
    shortLabel: 'LAMPU PJU',
    categoryGroup: 'Infrastruktur',
    unit: 'UPP Penerangan Kota',
    slaLabel: 'SLA 12 jam',
    description: 'Perbaikan lampu jalan mati, kabel menjuntai, dan pemeliharaan tiang LED pintar.',
    iconName: 'Lightbulb',
    popular: true,
    imageUrl: CARD_PJU_ROAD_IMG,
  },
  {
    id: 'kebersihan-sampah',
    name: 'Angkut Sampah & Taman',
    shortLabel: 'ANGKUT SAMPAH',
    categoryGroup: 'Kebersihan',
    unit: 'Dinas Lingkungan Hidup',
    slaLabel: 'SLA 6 jam',
    description: 'Penjemputan tumpukan sampah liar, pembersihan TPS, dan perawatan taman warga.',
    iconName: 'Trash2',
    popular: true,
    imageUrl: CARD_CLEAN_CITY_IMG,
  },
  {
    id: 'darurat-247',
    name: 'Darurat & Ambulans 24/7',
    shortLabel: 'DARURAT 24/7',
    categoryGroup: 'Darurat',
    unit: 'Command Center 112',
    slaLabel: 'SLA 10 mnt',
    description: 'Panggilan darurat kecelakaan, medis, kebakaran, dan penyelamatan otomatis 24/7.',
    iconName: 'Siren',
    popular: true,
    imageUrl: CARD_EMERGENCY_IMG,
  },
  {
    id: 'banjir-drainase',
    name: 'Saluran Air & Banjir',
    shortLabel: 'DRAINASE & BANJIR',
    categoryGroup: 'Lingkungan',
    unit: 'Dinas Sumber Daya Air',
    slaLabel: 'SLA 4 jam',
    description: 'Normalisasi selokan tersumbat, pemantauan sensor banjir, dan laporan genangan.',
    iconName: 'Waves',
    imageUrl: CARD_DRAINAGE_IMG,
  },
  {
    id: 'kemacetan-lalin',
    name: 'Lalu Lintas & Rambu',
    shortLabel: 'LALU LINTAS',
    categoryGroup: 'Mobilitas',
    unit: 'Dinas Perhubungan',
    slaLabel: 'SLA 1 jam',
    description: 'Pengaturan simpang macet, lampu merah bermasalah, dan prediksi rekayasa AI.',
    iconName: 'TrafficCone',
  },
  {
    id: 'pohon-tumbang',
    name: 'Pohon Rawan / Tumbang',
    shortLabel: 'POHON TUMBANG',
    categoryGroup: 'Lingkungan',
    unit: 'Tim Hijau & BPBD',
    slaLabel: 'SLA 2 jam',
    description: 'Pemangkasan dahan rawan patah dan evakuasi cepat pohon tumbang saat hujan.',
    iconName: 'Trees',
  },
  {
    id: 'keamanan-warga',
    name: 'Keamanan & Ketertiban',
    shortLabel: 'KEAMANAN KOTA',
    categoryGroup: 'Darurat',
    unit: 'Satpol PP & Kamtibmas',
    slaLabel: 'SLA 30 mnt',
    description: 'Patroli ketertiban umum, gangguan fasilitas publik, dan laporan keamanan lingkungan.',
    iconName: 'ShieldAlert',
  },
  {
    id: 'air-bersih',
    name: 'Gangguan Air Bersih',
    shortLabel: 'AIR BERSIH',
    categoryGroup: 'Infrastruktur',
    unit: 'PDAM Kota Pintar',
    slaLabel: 'SLA 8 jam',
    description: 'Laporan pipa bocor, debit air melemah, atau kualitas air keruh di pemukiman.',
    iconName: 'Droplets',
  },
  {
    id: 'parkir-liar',
    name: 'Penertiban Parkir Liar',
    shortLabel: 'PARKIR LIAR',
    categoryGroup: 'Mobilitas',
    unit: 'Dishub Parkir',
    slaLabel: 'SLA 2 jam',
    description: 'Penanganan parkir mengganggu bahu jalan, jalur bus, atau akses pemadam.',
    iconName: 'Car',
  },
  {
    id: 'administrasi-warga',
    name: 'Surat & Kependudukan',
    shortLabel: 'ADMNISTRASI',
    categoryGroup: 'Administrasi',
    unit: 'Dukcapil Digital',
    slaLabel: 'SLA 24 jam',
    description: 'Bantuan pengurusan dokumen kependudukan, domisili, dan antrean layanan publik.',
    iconName: 'FileText',
  },
  {
    id: 'transportasi-umum',
    name: 'Halte & Bus Listrik',
    shortLabel: 'TRANS KOTA',
    categoryGroup: 'Mobilitas',
    unit: 'Operator Transit',
    slaLabel: 'SLA 6 jam',
    description: 'Laporan fasilitas halte rusak, jadwal armada, dan kenyamanan transportasi massal.',
    iconName: 'Bus',
  },
  {
    id: 'polusi-udara',
    name: 'Kualitas Udara & Bising',
    shortLabel: 'UDARA & BISING',
    categoryGroup: 'Lingkungan',
    unit: 'Sensor Lingkungan',
    slaLabel: 'SLA 12 jam',
    description: 'Pengaduan pembakaran sampah ilegal, emisi pabrik, atau kebisingan malam hari.',
    iconName: 'Wind',
  },
  {
    id: 'kesehatan-puskesmas',
    name: 'Puskesmas & Layanan Medis',
    shortLabel: 'KESEHATAN',
    categoryGroup: 'Darurat',
    unit: 'Dinas Kesehatan',
    slaLabel: 'SLA 15 mnt',
    description: 'Akses informasi puskesmas siaga, fogging DBD, dan dukungan kesehatan warga.',
    iconName: 'HeartPulse',
  },
  {
    id: 'wifi-publik',
    name: 'WiFi & CCTV Kota',
    shortLabel: 'WIFI & CCTV',
    categoryGroup: 'Infrastruktur',
    unit: 'Diskominfo Kota',
    slaLabel: 'SLA 8 jam',
    description: 'Perbaikan titik WiFi publik gratis, kamera CCTV taman, dan sensor IoT kota.',
    iconName: 'Wifi',
  },
  {
    id: 'layanan-lainnya',
    name: 'Pengaduan Umum Lainnya',
    shortLabel: 'JASA LAINNYA',
    categoryGroup: 'Administrasi',
    unit: 'Unit Respon Terpadu',
    slaLabel: 'SLA 24 jam',
    description: 'Aspirasi dan kebutuhan layanan publik lainnya yang memerlukan tindak lanjut.',
    iconName: 'HelpCircle',
  },
];

export interface OfficerMember {
  id: string;
  name: string;
  role: string;
  unit: string;
  initials: string;
  color: string;
  online: boolean;
  rating: string;
  handledCount: number;
}

export interface DistrictUnitGroup {
  district: string;
  members: OfficerMember[];
}

export const FIELD_UNITS: DistrictUnitGroup[] = [
  {
    district: 'Unit Reaksi Depok',
    members: [
      { id: 'u1', name: 'Adam Julian', role: 'Koordinator Bina Marga', unit: 'Tim Jalan', initials: 'AJ', color: '#1E40AF', online: true, rating: '4.9', handledCount: 142 },
      { id: 'u2', name: 'Muhammad Faiz', role: 'Teknisi PJU', unit: 'Tim Lampu', initials: 'MF', color: '#0369A1', online: true, rating: '4.8', handledCount: 118 },
      { id: 'u3', name: 'Tirta Rahayu', role: 'Analis Banjir', unit: 'Tim Drainase', initials: 'TR', color: '#0F766E', online: true, rating: '5.0', handledCount: 96 },
      { id: 'u4', name: 'Achmad Akbar', role: 'Respon Darurat 112', unit: 'Tim Medis', initials: 'AA', color: '#B45309', online: false, rating: '4.9', handledCount: 204 },
    ],
  },
  {
    district: 'Unit Reaksi Bekasi',
    members: [
      { id: 'u5', name: 'Abdul Rojak', role: 'Pengawas DLH', unit: 'Tim Bersih', initials: 'AR', color: '#1D4ED8', online: true, rating: '4.8', handledCount: 164 },
      { id: 'u6', name: 'Deyasi Dwi', role: 'Petugas Dishub', unit: 'Tim Lalin', initials: 'DD', color: '#047857', online: true, rating: '4.9', handledCount: 133 },
      { id: 'u7', name: 'Fajar Ramadhani', role: 'Operator Sensor', unit: 'Tim IoT', initials: 'FR', color: '#7C2D12', online: true, rating: '4.7', handledCount: 89 },
      { id: 'u8', name: 'Raffi Sandika', role: 'Unit Reaksi Cepat', unit: 'Tim BPBD', initials: 'RS', color: '#1E3A8A', online: true, rating: '4.9', handledCount: 151 },
    ],
  },
  {
    district: 'Unit Reaksi Jakarta Pusat',
    members: [
      { id: 'u9', name: 'Imam Setiyo', role: 'Komandan Posko 24/7', unit: 'Command Ctr', initials: 'IS', color: '#005B9E', online: true, rating: '5.0', handledCount: 287 },
      { id: 'u10', name: 'Andry Pratama', role: 'Spesialis Lalu Lintas', unit: 'Tim Dishub', initials: 'AP', color: '#0E7490', online: true, rating: '4.9', handledCount: 192 },
    ],
  },
  {
    district: 'Unit Reaksi Bogor',
    members: [
      { id: 'u11', name: 'Rudi Syafruddin', role: 'Pemeliharaan Pohon', unit: 'Tim Hijau', initials: 'RS', color: '#166534', online: true, rating: '4.8', handledCount: 112 },
      { id: 'u12', name: 'Ahmad Ridwan', role: 'Penanganan Banjir', unit: 'Tim SDA', initials: 'AR', color: '#1D4ED8', online: false, rating: '4.9', handledCount: 134 },
    ],
  },
  {
    district: 'Unit Reaksi Jakarta Timur',
    members: [
      { id: 'u13', name: 'Riza Ahad', role: 'Koordinator Sanitasi', unit: 'Tim DLH', initials: 'RA', color: '#0369A1', online: true, rating: '4.8', handledCount: 175 },
      { id: 'u14', name: 'Yoga Permana', role: 'Teknisi CCTV & WiFi', unit: 'Diskominfo', initials: 'YP', color: '#3730A3', online: true, rating: '4.9', handledCount: 121 },
      { id: 'u15', name: 'Dhinia Riandika', role: 'Verifikator Laporan', unit: 'Admin Kota', initials: 'DR', color: '#9A3412', online: true, rating: '4.9', handledCount: 210 },
      { id: 'u16', name: 'Rama Retyanto', role: 'Medis Siaga 119', unit: 'Tim Dinkes', initials: 'RR', color: '#0F766E', online: true, rating: '5.0', handledCount: 168 },
    ],
  },
  {
    district: 'Unit Reaksi Jakarta Selatan',
    members: [
      { id: 'u17', name: 'Ivan Okhrizal', role: 'Teknisi Jalan Raya', unit: 'Bina Marga', initials: 'IO', color: '#1E40AF', online: true, rating: '4.9', handledCount: 149 },
      { id: 'u18', name: 'Leni Astuti', role: 'Layanan Dukcapil', unit: 'Administrasi', initials: 'LA', color: '#0369A1', online: true, rating: '4.9', handledCount: 223 },
      { id: 'u19', name: 'Faizal Akbar', role: 'Unit Patroli Malam', unit: 'Kamtibmas', initials: 'FA', color: '#1E293B', online: true, rating: '4.8', handledCount: 158 },
      { id: 'u20', name: 'Muhlisin Noor', role: 'Koordinator Drainase', unit: 'Tim SDA', initials: 'MN', color: '#047857', online: true, rating: '4.9', handledCount: 137 },
    ],
  },
  {
    district: 'Unit Reaksi SematangBorangCity Palembang',
    members: [
      { id: 'u21', name: 'Rizky Pratama', role: 'Koordinator Jalan & PJU', unit: 'Bina Marga', initials: 'RP', color: '#005B9E', online: true, rating: '4.9', handledCount: 128 },
      { id: 'u22', name: 'Siti Aisyah', role: 'Analis Lalu Lintas', unit: 'Tim Dishub', initials: 'SA', color: '#0F766E', online: true, rating: '5.0', handledCount: 154 },
      { id: 'u23', name: 'Hendra Wijaya', role: 'Tim Drainase & Banjir', unit: 'Tim SDA', initials: 'HW', color: '#0369A1', online: true, rating: '4.8', handledCount: 112 },
      { id: 'u24', name: 'Nadia Putri', role: 'Respon Darurat 112', unit: 'Command Ctr', initials: 'NP', color: '#1E40AF', online: true, rating: '4.9', handledCount: 176 },
    ],
  },
  {
    district: 'Unit Reaksi Pagar Alam',
    members: [
      { id: 'u25', name: 'Darmawan Putra', role: 'Koordinator Infrastruktur', unit: 'Tim PU', initials: 'DP', color: '#166534', online: true, rating: '4.9', handledCount: 94 },
      { id: 'u26', name: 'Fitri Handayani', role: 'Layanan Warga & Medis', unit: 'Tim Dinkes', initials: 'FH', color: '#0E7490', online: true, rating: '4.9', handledCount: 119 },
      { id: 'u27', name: 'Bagas Saputra', role: 'Tim Evakuasi & BPBD', unit: 'Tim BPBD', initials: 'BS', color: '#1E3A8A', online: true, rating: '4.8', handledCount: 103 },
      { id: 'u28', name: 'Rahma Dewi', role: 'Sanitasi & Wisata', unit: 'Tim DLH', initials: 'RD', color: '#047857', online: true, rating: '5.0', handledCount: 88 },
    ],
  },
];

export const REFERENCE_REPORTS: CivicReport[] = [
  {
    id: 'ref-pju-01',
    authorId: 'city-public',
    authorName: 'Posko Warga Menteng',
    ticketCode: 'CC-MNT8421K',
    category: 'Lampu PJU & Penerangan',
    title: 'Lampu PJU LED Padam di Jalur Penyeberangan',
    description: 'Tiga titik tiang lampu PJU pintar di sekitar zebra cross tidak menyala sejak pukul 18.30 WIB, berisiko bagi pejalan kaki.',
    district: 'Jakarta Pusat',
    address: 'Jl. M.H. Thamrin No. 18, Menteng',
    lat: -6.1912,
    lng: 106.8229,
    photoDataUrl: CARD_PJU_ROAD_IMG,
    urgency: 'TINGGI',
    preferredGender: 'Bebas',
    status: 'Diproses',
    assignedUnit: 'UPP Penerangan Kota',
    aiSummary: 'Prioritas tinggi karena menyangkut keselamatan penyeberangan malam hari. Tim teknisi dikirim dalam 45 menit.',
    aiResponseMin: 45,
    scheduledDate: '25 Des 2026',
    scheduledTime: '19:30',
    checksumSha256: 'a9f2d8c41b7e5032f1e0a8d7c6b54e32f10987ab1234cd56ef7890ab1234cd56',
    createdAtMs: Date.now() - 1000 * 60 * 52,
    isDemo: true,
  },
  {
    id: 'ref-clean-02',
    authorId: 'city-public',
    authorName: 'Komunitas Taman Tebet',
    ticketCode: 'CC-TBT3190R',
    category: 'Angkut Sampah & Taman',
    title: 'Pengangkutan Sampah Terpilah Taman Kota',
    description: 'Wadah sampah organik dan anorganik di area bermain taman sudah penuh setelah acara warga pagi ini.',
    district: 'Jakarta Selatan',
    address: 'Taman Kota Tebet Barat Blok C',
    lat: -6.2382,
    lng: 106.8511,
    photoDataUrl: CARD_CLEAN_CITY_IMG,
    urgency: 'SEDANG',
    preferredGender: 'Bebas',
    status: 'Diproses',
    assignedUnit: 'Dinas Lingkungan Hidup',
    aiSummary: 'Armada DLH terdekat berada 1,8 km dari lokasi. Penjadwalan angkut otomatis masuk giliran siang.',
    aiResponseMin: 60,
    scheduledDate: '25 Des 2026',
    scheduledTime: '11:15',
    checksumSha256: 'b4e7c9a21d0f3384c2b1a0e9d8c7b6a5f4e3d2c1b0a9f8e7d6c5b4a3f2e1d0c9',
    createdAtMs: Date.now() - 1000 * 60 * 115,
    isDemo: true,
  },
  {
    id: 'ref-emerg-03',
    authorId: 'city-public',
    authorName: 'Sistem Otomatis 112',
    ticketCode: 'CC-KNG9910D',
    category: 'Darurat & Ambulans 24/7',
    title: 'Siaga Ambulans & Pengamanan Simpang Sudirman',
    description: 'Eskalasi otomatis 24/7 laporan insiden ringan lalu lintas. Tim medis & petugas Dishub sudah disiagakan di lokasi.',
    district: 'Jakarta Selatan',
    address: 'Simpang Semanggi, Jl. Jend. Sudirman',
    lat: -6.2216,
    lng: 106.8135,
    photoDataUrl: CARD_EMERGENCY_IMG,
    urgency: 'KRITIS',
    preferredGender: 'Bebas',
    status: 'Darurat',
    assignedUnit: 'Command Center 112',
    aiSummary: 'Eskalasi darurat otomatis aktif. Ambulans 119 dan patroli Dishub tiba dalam estimasi 8 menit.',
    aiResponseMin: 8,
    scheduledDate: '25 Des 2026',
    scheduledTime: '08:40',
    checksumSha256: 'c7d8e9f0123456789abcdef0123456789abcdef0123456789abcdef01234567',
    createdAtMs: Date.now() - 1000 * 60 * 18,
    isDemo: true,
  },
  {
    id: 'ref-drain-04',
    authorId: 'city-public',
    authorName: 'Sensor IoT Kali Barat',
    ticketCode: 'CC-BKS4420S',
    category: 'Saluran Air & Banjir',
    title: 'Pemantauan Tinggi Muka Air & Pembersihan Kanal',
    description: 'Pembersihan berkala sampah mengapung di sekitar sensor muka air surya untuk menjaga aliran lancar menjelang sore.',
    district: 'Bekasi',
    address: 'Jl. Ahmad Yani, Kanal Kalimalang KM 4',
    lat: -6.2455,
    lng: 106.9912,
    photoDataUrl: CARD_DRAINAGE_IMG,
    urgency: 'SEDANG',
    preferredGender: 'Bebas',
    status: 'Menunggu',
    assignedUnit: 'Dinas Sumber Daya Air',
    aiSummary: 'Ketinggian air masih aman (Siaga 4), namun perlu pembersihan preventif sebelum potensi hujan sore.',
    aiResponseMin: 120,
    scheduledDate: '25 Des 2026',
    scheduledTime: '14:00',
    checksumSha256: 'd1e2f3a4567890bcdef1234567890abcdef1234567890abcdef1234567890ab',
    createdAtMs: Date.now() - 1000 * 60 * 210,
    isDemo: true,
  },
  {
    id: 'ref-road-05',
    authorId: 'city-public',
    authorName: 'Warga Margonda',
    ticketCode: 'CC-DPK7782J',
    category: 'Perbaikan Jalan & Trotoar',
    title: 'Penambalan Aspal & Pengecatan Marka Zebra Cross',
    description: 'Permintaan pengecekan ulang ketebalan marka jalan dan tambal aspal ringan dekat halte utama.',
    district: 'Depok',
    address: 'Jl. Margonda Raya No. 240, Beji',
    lat: -6.3724,
    lng: 106.8322,
    photoDataUrl: CARD_PJU_ROAD_IMG,
    urgency: 'RENDAH',
    preferredGender: 'Bebas',
    status: 'Selesai',
    assignedUnit: 'Dinas Bina Marga',
    aiSummary: 'Pekerjaan selesai terverifikasi dengan bukti foto lapangan dan integritas hash SHA-256.',
    aiResponseMin: 180,
    scheduledDate: '24 Des 2026',
    scheduledTime: '10:00',
    checksumSha256: 'e5f6a7b8901234cdef5678901234cdef5678901234cdef5678901234cdef5678',
    createdAtMs: Date.now() - 1000 * 60 * 60 * 22,
    isDemo: true,
  },
  {
    id: 'ref-drain-06',
    authorId: 'city-public',
    authorName: 'Ketua RW 05 Cakung',
    ticketCode: 'CC-JKT5129B',
    category: 'Saluran Air & Banjir',
    title: 'Kalibrasi Sensor Drainase Permukiman Timur',
    description: 'Tim diminta memastikan pembacaan panel surya dan sensor kedalaman saluran bekerja normal.',
    district: 'Jakarta Timur',
    address: 'Jl. Bekasi Raya KM 19, Cakung',
    lat: -6.1852,
    lng: 106.9421,
    photoDataUrl: CARD_DRAINAGE_IMG,
    urgency: 'SEDANG',
    preferredGender: 'Bebas',
    status: 'Menunggu',
    assignedUnit: 'Dinas Sumber Daya Air',
    aiSummary: 'Dijadwalkan kunjungan teknisi IoT drainase bersamaan dengan patroli rutin sektor timur.',
    aiResponseMin: 90,
    scheduledDate: '25 Des 2026',
    scheduledTime: '15:30',
    checksumSha256: 'f8a9b0c1234567def8901234567890abcdef1234567890abcdef123456789012',
    createdAtMs: Date.now() - 1000 * 60 * 320,
    isDemo: true,
  },
  {
    id: 'ref-plg-07',
    authorId: 'city-public',
    authorName: 'Posko Warga Sematang Borang',
    ticketCode: 'CC-PLG6210M',
    category: 'Perbaikan Jalan & Trotoar',
    title: 'Pemeriksaan Lampu Jalan & Saluran Simpang Borang',
    description: 'Koordinasi penerangan jalur utama dan pembersihan drainase di kawasan SematangBorangCity Palembang menjelang jam padat sore.',
    district: 'SematangBorangCity Palembang',
    address: 'Jl. Sako Raya - Sematang Borang, Palembang',
    lat: -2.9317,
    lng: 104.7945,
    photoDataUrl: CARD_PJU_ROAD_IMG,
    urgency: 'SEDANG',
    preferredGender: 'Bebas',
    status: 'Diproses',
    assignedUnit: 'UPP Penerangan Kota',
    aiSummary: 'Tim SematangBorangCity Palembang dijadwalkan memeriksa jalur penerangan utama dalam 60 menit.',
    aiResponseMin: 60,
    scheduledDate: '25 Des 2026',
    scheduledTime: '16:15',
    checksumSha256: 'ab12cd34ef5678901234567890abcdef1234567890abcdef1234567890abcdef',
    createdAtMs: Date.now() - 1000 * 60 * 85,
    isDemo: true,
  },
  {
    id: 'ref-pga-08',
    authorId: 'city-public',
    authorName: 'Warga Dempo Selatan',
    ticketCode: 'CC-PGA3081W',
    category: 'Lalu Lintas & Rambu',
    title: 'Pemantauan Arus Jalur Wisata Gunung Dempo',
    description: 'Kepadatan ringan kendaraan wisata menuju kawasan pegunungan Pagar Alam; permohonan pengaturan rambu dan kesiagaan posko.',
    district: 'Pagar Alam',
    address: 'Jl. Lintas Gunung Dempo, Pagar Alam',
    lat: -4.0211,
    lng: 103.2517,
    photoDataUrl: CARD_EMERGENCY_IMG,
    urgency: 'TINGGI',
    preferredGender: 'Bebas',
    status: 'Menunggu',
    assignedUnit: 'Dinas Perhubungan',
    aiSummary: 'Dishub dan posko siaga Pagar Alam memantau arus wisata serta cuaca berkabut di jalur tanjakan.',
    aiResponseMin: 35,
    scheduledDate: '25 Des 2026',
    scheduledTime: '13:45',
    checksumSha256: 'cd34ef56ab1278901234567890abcdef1234567890abcdef1234567890abcdef',
    createdAtMs: Date.now() - 1000 * 60 * 140,
    isDemo: true,
  },
];

export const ABOUT_ACCORDIONS = [
  {
    id: 'kebijakan-layanan',
    title: 'Kebijakan Layanan CahayaCity',
    sections: [
      {
        heading: '1. Pendahuluan',
        body: 'Selamat datang di platform kota pintar CahayaCity. Dengan mengakses layanan publik, pelaporan warga, peta interaktif, dan sistem bantuan darurat 24/7, Anda setuju untuk menggunakan platform secara jujur, bertanggung jawab, dan sesuai norma hukum yang berlaku.',
      },
      {
        heading: '2. Definisi Layanan',
        bullets: [
          'Platform: Superaplikasi berbasis cloud CahayaCity yang menghubungkan warga dengan dinas dan unit reaksi cepat.',
          'Warga: Pengguna terdaftar yang mengirimkan laporan foto, titik GPS, maupun permintaan layanan publik.',
          'Unit Reaksi: Tim lapangan terverifikasi (Bina Marga, DLH, Dishub, SDA, 112/BPBD) yang menangani tindak lanjut.',
          'AI Triage & Traffic: Mesin analitik cerdas untuk memprediksi kemacetan lalu lintas dan mempercepat penanganan darurat 24/7.',
        ],
      },
      {
        heading: '3. Mekanisme Pelaporan Transparan',
        bullets: [
          'Setiap laporan warga diberikan kode tiket unik (CC-XXXXXXXX) dan sidik jari integritas SHA-256.',
          'Status penanganan (Menunggu, Diproses, Darurat, Selesai) dapat dipantau secara langsung oleh warga melalui riwayat tiket dan peta interaktif.',
          'Percakapan tindak lanjut antara warga dan unit petugas tercatat kronologis untuk menjaga transparansi publik.',
        ],
      },
      {
        heading: '4. Penanganan Darurat 24/7',
        body: 'Laporan berkategori KRITIS secara otomatis memicu eskalasi prioritas menuju Command Center 112 dengan notifikasi push real-time kepada pelapor dan rekomendasi keselamatan sementara di lokasi kejadian.',
      },
    ],
  },
  {
    id: 'kebijakan-privasi',
    title: 'Kebijakan Privasi & Isolasi PII',
    sections: [
      {
        heading: 'Perlindungan Data Pribadi',
        body: 'CahayaCity menerapkan arsitektur isolasi data pribadi (PII Isolation). Informasi email dan nomor telepon warga hanya tersimpan pada dokumen profil privat yang terlindungi aturan keamanan cloud dan tidak pernah ditampilkan pada papan laporan publik.',
      },
      {
        heading: 'Lokasi GPS & Foto Laporan',
        body: 'Koordinat GPS dan foto bukti hanya digunakan untuk mempercepat identifikasi lokasi petugas di lapangan dan dikompresi otomatis sebelum penyimpanan.',
      },
    ],
  },
  {
    id: 'standar-sla',
    title: 'Standar SLA & Biaya Layanan',
    sections: [
      {
        heading: 'Gratis untuk Seluruh Warga',
        body: 'Seluruh layanan pengaduan warga, panggilan darurat 24/7, akses peta interaktif, dan prediksi kemacetan AI bersifat 100% gratis tanpa biaya administrasi.',
      },
      {
        heading: 'Target Waktu Respons (SLA)',
        bullets: [
          'Darurat / Kritis (112, Ambulans, Kebakaran): ≤ 10 menit',
          'Lalu Lintas / Pohon Tumbang / Keamanan: ≤ 60 menit',
          'Sampah & Drainase: ≤ 4–6 jam',
          'Perbaikan Jalan & PJU: ≤ 12–24 jam',
        ],
      },
    ],
  },
  {
    id: 'transparansi-keamanan',
    title: 'Modul Keamanan & Jejak Audit',
    sections: [
      {
        heading: 'Validasi & Integritas Data',
        body: 'Setiap pengiriman laporan dicatat dalam jejak audit keamanan append-only beserta hash SHA-256 sehingga riwayat pengaduan tidak dapat dimanipulasi atau dihapus tanpa otorisasi administrator resmi.',
      },
    ],
  },
  {
    id: 'faq',
    title: 'FAQ (Pertanyaan Umum)',
    sections: [
      {
        heading: 'Apakah saya harus login untuk melihat laporan kota?',
        body: 'Tidak. Peta interaktif, katalog layanan, dan daftar laporan publik dapat diakses siapa saja secara transparan. Anda cukup masuk menggunakan akun Google untuk mengirim laporan baru, mengunggah foto, dan menerima notifikasi push real-time.',
      },
      {
        heading: 'Bagaimana cara mengaktifkan notifikasi push real-time?',
        body: 'Buka ikon lonceng di sudut kanan atas header lalu klik Aktifkan Notifikasi Browser agar setiap pembaruan status tiket dan peringatan darurat langsung tampil secara real-time.',
      },
    ],
  },
];

export const ANALYTICS_TREND_BASE = [
  { hari: 'Sen', laporan: 48, selesai: 44, darurat: 6 },
  { hari: 'Sel', laporan: 62, selesai: 58, darurat: 8 },
  { hari: 'Rab', laporan: 55, selesai: 51, darurat: 4 },
  { hari: 'Kam', laporan: 71, selesai: 65, darurat: 9 },
  { hari: 'Jum', laporan: 84, selesai: 76, darurat: 12 },
  { hari: 'Sab', laporan: 66, selesai: 63, darurat: 7 },
  { hari: 'Min', laporan: 52, selesai: 49, darurat: 5 },
];
