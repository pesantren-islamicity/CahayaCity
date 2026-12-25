import { useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { Bell, ShieldCheck, X } from 'lucide-react';
import {
  PUBLIC_SERVICES,
  REFERENCE_REPORTS,
} from './data/cityCatalog';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from './lib/firebase';
import {
  clampText,
  generateDocId,
  generateTicketCode,
  SCHEMA_LIMITS,
  sha256Hex,
} from './lib/validators';
import type {
  AppPage,
  CitizenNotification,
  CivicReport,
  ReportStatus,
  SecurityAuditLog,
  UserProfile,
} from './types';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { QuickReportForm, type NewReportDraft } from './components/QuickReportForm';
import { ReportDetailModal } from './components/ReportDetailModal';
import { CahayaAssistant } from './components/CahayaAssistant';
import { HomePage } from './pages/HomePage';
import { MapTrafficPage } from './pages/MapTrafficPage';
import {
  AboutPoliciesPage,
  FieldUnitsPage,
  ServicesCatalogPage,
} from './pages/ServicesUnitsPages';
import { AnalyticsSecurityPage } from './pages/AnalyticsSecurityPage';
import { AccountPage } from './pages/AccountPage';

const ADMIN_EMAIL = 'pesantren.islamicity@gmail.com';

function CahayaCityApp() {
  const [activePage, setActivePage] = useState<AppPage>('beranda');
  const [preselectCategory, setPreselectCategory] = useState<string | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState('');

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  const [cloudReports, setCloudReports] = useState<CivicReport[]>([]);
  const [notifications, setNotifications] = useState<CitizenNotification[]>([]);
  const [auditLogs, setAuditLogs] = useState<SecurityAuditLog[]>([]);

  const [selectedReport, setSelectedReport] = useState<CivicReport | null>(null);
  const [toast, setToast] = useState<{ title: string; message: string } | null>(null);
  const [pushPermission, setPushPermission] = useState<NotificationPermission | 'unsupported'>(() =>
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported'
  );

  const isAdmin = Boolean(
    user &&
      ((user.emailVerified && user.email === ADMIN_EMAIL) || profile?.role === 'admin')
  );

  const showToast = (title: string, message: string) => {
    setToast({ title, message });
    window.setTimeout(() => {
      setToast((prev) => (prev?.title === title && prev?.message === message ? null : prev));
    }, 4500);

    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(title, { body: message });
      } catch {
        // Ignore restricted browser notification environment
      }
    }
  };

  // Auth listener & profile hydration
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      setAuthReady(true);
      if (!fbUser) {
        setProfile(null);
        setNotifications([]);
        setAuditLogs([]);
        return;
      }

      const userPath = `users/${fbUser.uid}`;
      try {
        const snap = await getDoc(doc(db, 'users', fbUser.uid));
        if (snap.exists()) {
          const d = snap.data();
          setProfile({
            uid: String(d.uid ?? fbUser.uid),
            displayName: String(d.displayName ?? fbUser.displayName ?? 'Warga CahayaCity'),
            email: String(d.email ?? fbUser.email ?? ''),
            phone: String(d.phone ?? ''),
            district: String(d.district ?? 'Jakarta Pusat'),
            photoUrl: String(d.photoUrl ?? fbUser.photoURL ?? ''),
            role: (d.role as UserProfile['role']) ?? 'warga',
          });
        } else if (fbUser.emailVerified) {
          const newProfile = {
            uid: fbUser.uid,
            displayName: clampText(fbUser.displayName || 'Warga CahayaCity', SCHEMA_LIMITS.displayNameMax),
            email: clampText(fbUser.email || '', SCHEMA_LIMITS.emailMax),
            phone: '',
            district: 'Jakarta Pusat',
            photoUrl: clampText(fbUser.photoURL || '', SCHEMA_LIMITS.photoUrlMax),
            role: 'warga' as const,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(doc(db, 'users', fbUser.uid), newProfile);
          setProfile({
            uid: newProfile.uid,
            displayName: newProfile.displayName,
            email: newProfile.email,
            phone: newProfile.phone,
            district: newProfile.district,
            photoUrl: newProfile.photoUrl,
            role: newProfile.role,
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, userPath);
      }
    });
    return unsub;
  }, []);

  // Public transparent reports live listener (non-PII)
  useEffect(() => {
    const path = 'reports';
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(40));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: CivicReport[] = snap.docs.map((d) => {
          const data = d.data();
          const ts = data.createdAt as { toMillis?: () => number } | undefined;
          return {
            id: d.id,
            authorId: String(data.authorId ?? ''),
            authorName: String(data.authorName ?? 'Warga'),
            ticketCode: String(data.ticketCode ?? ''),
            category: String(data.category ?? 'Layanan Publik'),
            title: String(data.title ?? ''),
            description: String(data.description ?? ''),
            district: String(data.district ?? 'Jakarta Pusat'),
            address: String(data.address ?? ''),
            lat: Number(data.lat ?? -6.2),
            lng: Number(data.lng ?? 106.84),
            photoDataUrl: String(data.photoDataUrl ?? ''),
            urgency: (data.urgency as CivicReport['urgency']) ?? 'SEDANG',
            preferredGender: (data.preferredGender as CivicReport['preferredGender']) ?? 'Bebas',
            status: (data.status as CivicReport['status']) ?? 'Menunggu',
            assignedUnit: String(data.assignedUnit ?? 'Unit Respon Terpadu'),
            aiSummary: String(data.aiSummary ?? ''),
            aiResponseMin: Number(data.aiResponseMin ?? 60),
            scheduledDate: String(data.scheduledDate ?? ''),
            scheduledTime: String(data.scheduledTime ?? ''),
            checksumSha256: String(data.checksumSha256 ?? ''),
            createdAtMs: ts?.toMillis ? ts.toMillis() : undefined,
          };
        });
        setCloudReports(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, path);
      }
    );
    return unsub;
  }, []);

  // Private real-time notifications listener
  useEffect(() => {
    if (!authReady || !user) return;
    const path = 'notifications';
    const q = query(
      collection(db, path),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(25)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: CitizenNotification[] = snap.docs.map((d) => {
          const data = d.data();
          const ts = data.createdAt as { toMillis?: () => number } | undefined;
          return {
            id: d.id,
            userId: String(data.userId ?? ''),
            title: String(data.title ?? ''),
            message: String(data.message ?? ''),
            type: (data.type as CitizenNotification['type']) ?? 'info',
            reportId: String(data.reportId ?? ''),
            read: Boolean(data.read),
            createdAtMs: ts?.toMillis ? ts.toMillis() : undefined,
          };
        });
        setNotifications(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, path);
      }
    );
    return unsub;
  }, [authReady, user?.uid]);

  // Private security audit trail listener
  useEffect(() => {
    if (!authReady || !user) return;
    const path = 'auditLogs';
    const q = query(
      collection(db, path),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(20)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: SecurityAuditLog[] = snap.docs.map((d) => {
          const data = d.data();
          const ts = data.createdAt as { toMillis?: () => number } | undefined;
          return {
            id: d.id,
            userId: String(data.userId ?? ''),
            action: String(data.action ?? ''),
            resourceType: String(data.resourceType ?? ''),
            resourceId: String(data.resourceId ?? ''),
            checksum: String(data.checksum ?? ''),
            severity: (data.severity as SecurityAuditLog['severity']) ?? 'LOW',
            createdAtMs: ts?.toMillis ? ts.toMillis() : undefined,
          };
        });
        setAuditLogs(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, path);
      }
    );
    return unsub;
  }, [authReady, user?.uid]);

  // Merge cloud reports with reference city showcase cards so portal is always lively
  const allReports = useMemo(() => {
    return [...cloudReports, ...REFERENCE_REPORTS];
  }, [cloudReports]);

  const myReports = useMemo(() => {
    if (!user) return [];
    return cloudReports.filter((r) => r.authorId === user.uid);
  }, [cloudReports, user?.uid]);

  const handleNavigate = (page: AppPage, category?: string) => {
    setPreselectCategory(category);
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Berhasil Masuk', 'Selamat datang di platform cloud CahayaCity.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Login dibatalkan.';
      showToast('Login Gagal', msg);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    showToast('Keluar Akun', 'Sesi Anda telah ditutup dengan aman.');
  };

  const handleRequestPush = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    const perm = await Notification.requestPermission();
    setPushPermission(perm);
    if (perm === 'granted') {
      showToast('Notifikasi Aktif', 'Peringatan darurat & update laporan akan dikirim real-time.');
    }
  };

  const handleUpdateProfile = async (patch: { displayName: string; phone: string; district: string }) => {
    if (!user) return;
    const path = `users/${user.uid}`;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        displayName: clampText(patch.displayName, SCHEMA_LIMITS.displayNameMax),
        phone: clampText(patch.phone, SCHEMA_LIMITS.phoneMax),
        district: clampText(patch.district, SCHEMA_LIMITS.districtMax),
        updatedAt: serverTimestamp(),
      });
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              displayName: clampText(patch.displayName, SCHEMA_LIMITS.displayNameMax),
              phone: clampText(patch.phone, SCHEMA_LIMITS.phoneMax),
              district: clampText(patch.district, SCHEMA_LIMITS.districtMax),
            }
          : prev
      );
      showToast('Profil Disimpan', 'Data warga telah diperbarui di cloud.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handleSubmitReport = async (draft: NewReportDraft) => {
    if (!user) {
      await handleSignIn();
      return;
    }

    const reportId = generateDocId('rpt');
    const ticketCode = generateTicketCode();
    const svc = PUBLIC_SERVICES.find((s) => s.name === draft.category);
    const assignedUnit = clampText(
      draft.triageResult?.assignedUnit || svc?.unit || 'Unit Respon Terpadu',
      SCHEMA_LIMITS.assignedUnitMax
    );
    const status: ReportStatus =
      draft.urgency === 'KRITIS' || draft.triageResult?.autoEscalated ? 'Darurat' : 'Menunggu';
    const aiSummary = clampText(
      draft.triageResult?.triageSummary ||
        `Laporan terdaftar otomatis ke ${assignedUnit}. Target respons sesuai SLA layanan.`,
      SCHEMA_LIMITS.aiSummaryMax
    );
    const aiResponseMin = Math.max(
      1,
      Math.min(1440, draft.triageResult?.estimatedResponseMinutes || (status === 'Darurat' ? 10 : 60))
    );

    const checksumSha256 = await sha256Hex(
      `${ticketCode}|${user.uid}|${draft.title}|${draft.district}|${draft.lat.toFixed(5)}|${draft.lng.toFixed(5)}`
    );

    const reportPath = `reports/${reportId}`;
    const notifId = generateDocId('ntf');
    const auditId = generateDocId('aud');

    try {
      const batch = writeBatch(db);

      batch.set(doc(db, 'reports', reportId), {
        authorId: user.uid,
        authorName: clampText(profile?.displayName || user.displayName || 'Warga CahayaCity', SCHEMA_LIMITS.displayNameMax),
        ticketCode,
        category: clampText(draft.category, SCHEMA_LIMITS.categoryMax),
        title: clampText(draft.title, SCHEMA_LIMITS.titleMax),
        description: clampText(draft.description, SCHEMA_LIMITS.descriptionMax),
        district: clampText(draft.district, SCHEMA_LIMITS.districtMax),
        address: clampText(draft.address, SCHEMA_LIMITS.addressMax),
        lat: draft.lat,
        lng: draft.lng,
        photoDataUrl: draft.photoDataUrl,
        urgency: draft.urgency,
        preferredGender: draft.preferredGender,
        status,
        assignedUnit,
        aiSummary,
        aiResponseMin,
        scheduledDate: draft.scheduledDate.slice(0, 30),
        scheduledTime: draft.scheduledTime.slice(0, 10),
        checksumSha256,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      batch.set(doc(db, 'notifications', notifId), {
        userId: user.uid,
        title: status === 'Darurat' ? `ESKALASI DARURAT · ${ticketCode}` : `Laporan Diterima · ${ticketCode}`,
        message: clampText(
          `${draft.title} diteruskan ke ${assignedUnit} (estimasi ~${aiResponseMin} mnt).`,
          SCHEMA_LIMITS.notifMessageMax
        ),
        type: status === 'Darurat' ? 'emergency' : 'success',
        reportId,
        read: false,
        createdAt: serverTimestamp(),
      });

      batch.set(doc(db, 'auditLogs', auditId), {
        userId: user.uid,
        action: status === 'Darurat' ? 'EMERGENCY_DISPATCH_CREATED' : 'REPORT_CREATED',
        resourceType: 'reports',
        resourceId: reportId,
        checksum: checksumSha256,
        severity: status === 'Darurat' ? 'HIGH' : 'LOW',
        createdAt: serverTimestamp(),
      });

      await batch.commit();

      showToast(
        status === 'Darurat' ? `Darurat 24/7 Aktif (${ticketCode})` : `Tiket Terbit (${ticketCode})`,
        `Diteruskan ke ${assignedUnit}.`
      );
      setActivePage('beranda');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, reportPath);
    }
  };

  const handleMarkOneRead = async (id: string) => {
    const path = `notifications/${id}`;
    try {
      await updateDoc(doc(db, 'notifications', id), { read: true });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handleMarkAllRead = async () => {
    const unread = notifications.filter((n) => !n.read);
    if (!unread.length) return;
    try {
      const batch = writeBatch(db);
      unread.forEach((n) => batch.update(doc(db, 'notifications', n.id), { read: true }));
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'notifications');
    }
  };

  return (
    <div className="min-h-screen bg-[#3889C4] flex flex-col">
      <Header
        activePage={activePage}
        onNavigate={handleNavigate}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        user={user}
        notifications={notifications}
        onMarkAllRead={handleMarkAllRead}
        onMarkOneRead={handleMarkOneRead}
        onOpenReportById={(id) => {
          const found = allReports.find((r) => r.id === id);
          if (found) setSelectedReport(found);
        }}
        pushPermission={pushPermission}
        onRequestPushPermission={handleRequestPush}
      />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 pt-6 pb-20 md:pb-12">
        {activePage === 'beranda' && (
          <HomePage
            reports={allReports}
            searchQuery={searchQuery}
            user={user}
            onRequireLogin={handleSignIn}
            onNavigate={handleNavigate}
            onSelectReport={setSelectedReport}
            onSubmitReport={handleSubmitReport}
          />
        )}

        {activePage === 'peta' && (
          <MapTrafficPage
            reports={allReports}
            searchQuery={searchQuery}
            onSelectReport={setSelectedReport}
          />
        )}

        {activePage === 'unit' && (
          <FieldUnitsPage
            user={user}
            onRequireLogin={handleSignIn}
            onSubmitReport={handleSubmitReport}
          />
        )}

        {activePage === 'layanan' && (
          <ServicesCatalogPage
            searchQuery={searchQuery}
            onSelectService={(svcName) => handleNavigate('lapor', svcName)}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'analitik' && (
          <AnalyticsSecurityPage
            reports={allReports}
            auditLogs={auditLogs}
            isSignedIn={Boolean(user)}
            onRequireLogin={handleSignIn}
            onSelectReport={setSelectedReport}
          />
        )}

        {activePage === 'tentang' && <AboutPoliciesPage />}

        {activePage === 'lapor' && (
          <div className="space-y-4">
            <div className="max-w-[1000px] mx-auto">
              <p className="text-xs font-medium text-white/80">Beranda &gt; Lapor Cepat</p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-0.5">
                Formulir Pelaporan Cepat Berbasis Foto & GPS
              </h1>
            </div>
            <QuickReportForm
              variant="full"
              initialCategory={preselectCategory}
              user={user}
              onRequireLogin={handleSignIn}
              onSubmitReport={handleSubmitReport}
            />
          </div>
        )}

        {activePage === 'akun' && (
          <AccountPage
            user={user}
            profile={profile}
            myReports={myReports}
            auditLogs={auditLogs}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onUpdateProfile={handleUpdateProfile}
            onSelectReport={setSelectedReport}
          />
        )}
      </main>

      <footer className="bg-[#005B9E] text-white/90 py-6 border-t border-white/15 mb-14 md:mb-0">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 font-bold">
            <ShieldCheck className="w-4 h-4 text-[#FFD400]" />
            CahayaCity Smart City Infrastructure · © 2026
          </div>
          <div className="flex flex-wrap items-center gap-5 font-semibold">
            <button type="button" onClick={() => handleNavigate('tentang')} className="hover:text-[#FFD400] cursor-pointer">
              Kebijakan & SLA
            </button>
            <button type="button" onClick={() => handleNavigate('peta')} className="hover:text-[#FFD400] cursor-pointer">
              Peta Interaktif
            </button>
            <button type="button" onClick={() => handleNavigate('analitik')} className="hover:text-[#FFD400] cursor-pointer">
              Transparansi Data
            </button>
            <button type="button" onClick={() => handleNavigate('lapor')} className="hover:text-[#FFD400] cursor-pointer">
              Darurat 24/7
            </button>
          </div>
        </div>
      </footer>

      <ReportDetailModal
        report={selectedReport}
        user={user}
        isAdmin={isAdmin}
        onClose={() => setSelectedReport(null)}
        onRequireLogin={handleSignIn}
        onStatusUpdated={(id, status) => {
          setSelectedReport((prev) => (prev && prev.id === id ? { ...prev, status } : prev));
          showToast('Status Diperbarui', `Tiket diperbarui menjadi ${status}.`);
        }}
      />

      <CahayaAssistant
        reports={allReports}
        activePage={activePage}
        userName={profile?.displayName || user?.displayName || undefined}
        userDistrict={profile?.district}
        onNavigate={handleNavigate}
      />

      {toast && (
        <div className="fixed bottom-32 md:bottom-24 right-4 z-50 max-w-sm bg-[#004F8C] text-white rounded-2xl shadow-2xl border border-[#FFD400]/60 px-4 py-3 flex items-start gap-3">
          <Bell className="w-5 h-5 text-[#FFD400] shrink-0 mt-0.5" />
          <div className="text-xs flex-1">
            <div className="font-extrabold text-[#FFD400]">{toast.title}</div>
            <div className="text-white/90 mt-0.5">{toast.message}</div>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-white/70 hover:text-white cursor-pointer"
            aria-label="Tutup notifikasi"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <CahayaCityApp />
    </ErrorBoundary>
  );
}
