import { useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Lock,
  LogIn,
  LogOut,
  Mail,
  MessageSquare,
  Phone,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import { DISTRICTS } from '../data/cityCatalog';
import type {
  CivicReport,
  SecurityAuditLog,
  UserProfile,
} from '../types';

interface AccountPageProps {
  user: FirebaseUser | null;
  profile: UserProfile | null;
  myReports: CivicReport[];
  auditLogs: SecurityAuditLog[];
  onSignIn: () => void;
  onSignOut: () => void;
  onUpdateProfile: (patch: { displayName: string; phone: string; district: string }) => Promise<void>;
  onSelectReport: (report: CivicReport) => void;
}

type AccountTab = 'laporan' | 'chat' | 'history' | 'keamanan' | 'profil';

export function AccountPage({
  user,
  profile,
  myReports,
  auditLogs,
  onSignIn,
  onSignOut,
  onUpdateProfile,
  onSelectReport,
}: AccountPageProps) {
  const [activeTab, setActiveTab] = useState<AccountTab>('laporan');
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editDistrict, setEditDistrict] = useState('Jakarta Pusat');
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');

  const displayName = profile?.displayName || user?.displayName || 'CahayaCity';
  const email = profile?.email || user?.email || 'pesantren.islamicity@gmail.com';
  const phone = profile?.phone || '+62 812-1974-8296';
  const district = profile?.district || 'Jakarta Pusat';

  const startEdit = () => {
    setEditName(displayName);
    setEditPhone(phone);
    setEditDistrict(district);
    setSaveMsg('');
    setEditing(true);
    setActiveTab('profil');
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveMsg('');
    try {
      await onUpdateProfile({
        displayName: editName.trim() || displayName,
        phone: editPhone.trim(),
        district: editDistrict,
      });
      setSaveMsg('Profil cloud berhasil diperbarui.');
      setEditing(false);
    } catch (err) {
      setSaveMsg(err instanceof Error ? err.message : 'Gagal menyimpan profil.');
    } finally {
      setSaving(false);
    }
  };

  const activeReports = myReports.filter((r) => r.status !== 'Selesai');
  const historyReports = myReports.filter((r) => r.status === 'Selesai');

  return (
    <div className="max-w-[1000px] mx-auto space-y-5">
      {/* Main white profile card matching santosuruh.co.id/account */}
      <section className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <div className="w-24 h-24 rounded-xl bg-slate-200 flex items-center justify-center overflow-hidden shrink-0">
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={displayName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <UserIcon className="w-12 h-12 text-slate-400" />
            )}
          </div>

          <div className="flex-1 min-w-0 space-y-1.5">
            <h1 className="text-2xl font-extrabold text-slate-900 truncate">{displayName}</h1>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <Mail className="w-4 h-4 shrink-0" />
                {email}
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Phone className="w-4 h-4 shrink-0" />
                {phone}
              </span>
            </div>

            <div className="pt-1 flex flex-wrap items-center gap-4">
              {user ? (
                <button
                  type="button"
                  onClick={startEdit}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0070C0] hover:underline cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                  Edit Profile
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0070C0] hover:bg-[#005B9E] text-white text-xs font-bold cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  Masuk dengan Google
                </button>
              )}
              {profile?.role && (
                <span className="text-xs font-semibold text-slate-500">
                  Peran: {profile.role.toUpperCase()} · Sektor {district}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Tab Bar matching Pesanan / Chat / History / Profile / Log Out */}
        <div className="px-6 sm:px-8 border-t border-slate-100 flex items-center gap-6 sm:gap-8 overflow-x-auto no-scrollbar">
          {[
            { id: 'laporan' as AccountTab, label: 'Laporan' },
            { id: 'chat' as AccountTab, label: 'Chat' },
            { id: 'history' as AccountTab, label: 'History' },
            { id: 'keamanan' as AccountTab, label: 'Keamanan' },
            { id: 'profil' as AccountTab, label: 'Profile' },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative py-3.5 text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'text-[#0070C0]' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {tab.label}
                {active && (
                  <span className="block h-[3px] w-full bg-[#0070C0] absolute bottom-0 left-0 rounded-t-sm" />
                )}
              </button>
            );
          })}

          {user && (
            <button
              type="button"
              onClick={onSignOut}
              className="py-3.5 text-sm font-bold text-slate-500 hover:text-red-600 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ml-auto"
            >
              <LogOut className="w-4 h-4" />
              Log Out
            </button>
          )}
        </div>
      </section>

      {/* Bottom White Content Panel matching santosuruh.co.id/account */}
      <section className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="px-6 sm:px-8 py-4 border-b border-slate-100">
          <h2 className="text-base font-extrabold text-slate-900">
            {activeTab === 'laporan' && 'Laporan Aktif Saya'}
            {activeTab === 'chat' && 'Koordinasi & Chat Petugas'}
            {activeTab === 'history' && 'Riwayat Laporan Selesai'}
            {activeTab === 'keamanan' && 'Keamanan Akun & Jejak Audit'}
            {activeTab === 'profil' && 'Pengaturan Profil Warga'}
          </h2>
        </div>

        <div className="p-6 sm:p-8">
          {!user ? (
            <div className="text-sm text-slate-600 space-y-3">
              <p>
                Masuk dengan akun Google untuk melihat laporan cloud pribadi, berdiskusi langsung
                dengan petugas unit reaksi, dan mengelola profil warga CahayaCity.
              </p>
              <button
                type="button"
                onClick={onSignIn}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FFD400] hover:bg-[#F2C600] text-[#004A80] font-extrabold text-xs cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                Masuk Sekarang
              </button>
            </div>
          ) : activeTab === 'laporan' ? (
            activeReports.length === 0 ? (
              <p className="text-sm text-slate-600">Belum ada laporan aktif.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {activeReports.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => onSelectReport(r)}
                    className="w-full py-3.5 text-left flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50 px-2 rounded-lg cursor-pointer"
                  >
                    <div>
                      <div className="text-xs font-mono text-[#0070C0] font-semibold">
                        {r.ticketCode} · {r.status}
                      </div>
                      <div className="text-sm font-bold text-slate-900">{r.title}</div>
                      <div className="text-xs text-slate-500">
                        {r.category} · {r.district} · {r.assignedUnit}
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#0070C0]">Buka Detail</span>
                  </button>
                ))}
              </div>
            )
          ) : activeTab === 'chat' ? (
            myReports.length === 0 ? (
              <p className="text-sm text-slate-600">Belum ada percakapan laporan.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {myReports.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => onSelectReport(r)}
                    className="w-full py-3.5 text-left flex items-center justify-between gap-3 hover:bg-slate-50 px-2 rounded-lg cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <MessageSquare className="w-5 h-5 text-[#0070C0] shrink-0" />
                      <div>
                        <div className="text-sm font-bold text-slate-900">{r.title}</div>
                        <div className="text-xs text-slate-500">
                          Terhubung dengan {r.assignedUnit}
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#0070C0]">Buka Chat</span>
                  </button>
                ))}
              </div>
            )
          ) : activeTab === 'history' ? (
            historyReports.length === 0 ? (
              <p className="text-sm text-slate-600">Belum ada transaksi selesai.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {historyReports.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => onSelectReport(r)}
                    className="w-full py-3.5 text-left flex items-center justify-between gap-3 hover:bg-slate-50 px-2 rounded-lg cursor-pointer"
                  >
                    <div>
                      <div className="text-xs font-mono text-emerald-700 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {r.ticketCode} · Selesai
                      </div>
                      <div className="text-sm font-bold text-slate-900">{r.title}</div>
                    </div>
                    <span className="text-xs font-mono text-slate-400">{r.scheduledDate}</span>
                  </button>
                ))}
              </div>
            )
          ) : activeTab === 'keamanan' ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-700">
                <ShieldCheck className="w-5 h-5" />
                Email Terverifikasi & Isolasi PII Aktif
              </div>
              {auditLogs.length === 0 ? (
                <p className="text-xs text-slate-500">Belum ada catatan aktivitas audit keamanan.</p>
              ) : (
                <div className="divide-y divide-slate-100 text-xs">
                  {auditLogs.map((log) => (
                    <div key={log.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-bold text-slate-900">{log.action}</span>
                        <span className="text-slate-500 ml-2 font-mono">{log.resourceType}</span>
                      </div>
                      <span className="font-mono text-slate-400 flex items-center gap-1">
                        <Lock className="w-3 h-3" />
                        {log.checksum.slice(0, 16)}...
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleSaveProfile} className="space-y-4 max-w-md">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nama Tampilan</label>
                <input
                  type="text"
                  value={editing ? editName : displayName}
                  disabled={!editing}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm disabled:bg-slate-50"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nomor Telepon / WhatsApp</label>
                <input
                  type="text"
                  value={editing ? editPhone : phone}
                  disabled={!editing}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm tabular-nums disabled:bg-slate-50"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Wilayah Domisili</label>
                <select
                  value={editing ? editDistrict : district}
                  disabled={!editing}
                  onChange={(e) => setEditDistrict(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm disabled:bg-slate-50"
                >
                  {DISTRICTS.map((d) => (
                    <option key={d.name} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              {editing ? (
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-4 py-2 rounded-xl bg-[#0070C0] text-white text-xs font-bold cursor-pointer"
                  >
                    {saving ? 'Menyimpan...' : 'Simpan Profil'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={startEdit}
                  className="px-4 py-2 rounded-xl bg-[#FFD400] text-[#004A80] text-xs font-extrabold cursor-pointer"
                >
                  Ubah Data Profil
                </button>
              )}
              {saveMsg && <p className="text-xs font-semibold text-[#0070C0]">{saveMsg}</p>}
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
