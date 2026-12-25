export type AppPage =
  | 'beranda'
  | 'peta'
  | 'unit'
  | 'layanan'
  | 'analitik'
  | 'tentang'
  | 'lapor'
  | 'akun';

export type ReportUrgency = 'RENDAH' | 'SEDANG' | 'TINGGI' | 'KRITIS';
export type ReportStatus = 'Menunggu' | 'Diproses' | 'Selesai' | 'Darurat';
export type PreferredGender = 'Bebas' | 'Pria' | 'Wanita';
export type UserRole = 'warga' | 'petugas' | 'admin';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone: string;
  district: string;
  photoUrl: string;
  role: UserRole;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CivicReport {
  id: string;
  authorId: string;
  authorName: string;
  ticketCode: string;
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
  status: ReportStatus;
  assignedUnit: string;
  aiSummary: string;
  aiResponseMin: number;
  scheduledDate: string;
  scheduledTime: string;
  checksumSha256: string;
  createdAtMs?: number;
  isDemo?: boolean;
}

export interface ReportComment {
  id: string;
  reportId: string;
  authorId: string;
  authorName: string;
  role: UserRole;
  text: string;
  createdAtMs?: number;
}

export interface CitizenNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'emergency' | 'success';
  reportId: string;
  read: boolean;
  createdAtMs?: number;
}

export interface SecurityAuditLog {
  id: string;
  userId: string;
  action: string;
  resourceType: string;
  resourceId: string;
  checksum: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  createdAtMs?: number;
}

export interface TrafficCorridorPrediction {
  name: string;
  level: 'LANCAR' | 'PADAT' | 'MACET';
  congestionIndex: number;
  avgSpeedKmh: number;
  estimatedDelayMin: number;
  peakWindow: string;
  rerouteAdvice: string;
  lat: number;
  lng: number;
}

export interface TrafficPredictionResult {
  overallStatus: string;
  overallIndex: number;
  summary: string;
  corridors: TrafficCorridorPrediction[];
  dispatchRecommendations: string[];
  generatedAt: string;
  model: string;
}

export interface EmergencyTriageResult {
  priority: ReportUrgency;
  autoEscalated: boolean;
  assignedUnit: string;
  estimatedResponseMinutes: number;
  triageSummary: string;
  safetyAdvice: string;
  recommendedActions: string[];
  analyzedAt: string;
  model: string;
}
