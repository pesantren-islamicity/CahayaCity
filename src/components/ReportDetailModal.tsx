import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Lock,
  MapPin,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import {
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  doc,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { clampText, generateDocId, SCHEMA_LIMITS } from '../lib/validators';
import type { CivicReport, ReportComment, ReportStatus } from '../types';

interface ReportDetailModalProps {
  report: CivicReport | null;
  user: FirebaseUser | null;
  isAdmin: boolean;
  onClose: () => void;
  onRequireLogin: () => void;
  onStatusUpdated?: (id: string, status: ReportStatus) => void;
}

const STATUS_STYLE: Record<ReportStatus, string> = {
  Menunggu: 'text-amber-700 bg-amber-50 border-amber-200',
  Diproses: 'text-[#0070C0] bg-sky-50 border-sky-200',
  Darurat: 'text-red-700 bg-red-50 border-red-200',
  Selesai: 'text-emerald-700 bg-emerald-50 border-emerald-200',
};

export function ReportDetailModal({
  report,
  user,
  isAdmin,
  onClose,
  onRequireLogin,
  onStatusUpdated,
}: ReportDetailModalProps) {
  const [comments, setComments] = useState<ReportComment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [sending, setSending] = useState(false);
  const [statusBusy, setStatusBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!report || report.isDemo) {
      setComments([]);
      return;
    }
    const path = `reports/${report.id}/comments`;
    const q = query(collection(db, path), orderBy('createdAt', 'asc'), limit(50));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: ReportComment[] = snap.docs.map((d) => {
          const data = d.data();
          const ts = data.createdAt as { toMillis?: () => number } | undefined;
          return {
            id: d.id,
            reportId: String(data.reportId ?? report.id),
            authorId: String(data.authorId ?? ''),
            authorName: String(data.authorName ?? 'Warga'),
            role: (data.role as ReportComment['role']) ?? 'warga',
            text: String(data.text ?? ''),
            createdAtMs: ts?.toMillis ? ts.toMillis() : undefined,
          };
        });
        setComments(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, path);
      }
    );
    return unsub;
  }, [report?.id, report?.isDemo]);

  if (!report) return null;

  const canChangeStatus =
    !report.isDemo &&
    user &&
    (isAdmin || (report.authorId === user.uid && report.status !== 'Selesai'));

  const handleSendComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onRequireLogin();
      return;
    }
    if (report.isDemo) {
      setErrorMsg('Contoh referensi kota bersifat baca-saja. Kirim laporan baru untuk berdiskusi real-time.');
      return;
    }
    const clean = clampText(commentText, SCHEMA_LIMITS.commentMax);
    if (!clean) return;
    setSending(true);
    setErrorMsg('');
    const commentId = generateDocId('cmt');
    const path = `reports/${report.id}/comments/${commentId}`;
    try {
      await setDoc(doc(db, 'reports', report.id, 'comments', commentId), {
        reportId: report.id,
        authorId: user.uid,
        authorName: clampText(user.displayName || 'Warga CahayaCity', SCHEMA_LIMITS.displayNameMax),
        role: isAdmin ? 'admin' : 'warga',
        text: clean,
        createdAt: serverTimestamp(),
      });
      setCommentText('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    } finally {
      setSending(false);
    }
  };

  const handleUpdateStatus = async (next: ReportStatus) => {
    if (!report || !user || report.isDemo) return;
    setStatusBusy(true);
    setErrorMsg('');
    const path = `reports/${report.id}`;
    try {
      await updateDoc(doc(db, 'reports', report.id), {
        status: next,
        updatedAt: serverTimestamp(),
      });
      onStatusUpdated?.(report.id, next);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    } finally {
      setStatusBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-[#0070C0] text-white px-5 py-3.5 flex items-center justify-between gap-3 z-10">
          <div>
            <div className="text-[11px] font-mono text-[#FFD400] font-semibold tabular-nums">
              {report.ticketCode} · {report.category}
            </div>
            <h2 className="text-base font-extrabold leading-snug">{report.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/20 cursor-pointer shrink-0"
            aria-label="Tutup detail"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {report.photoDataUrl && (
            <div className="rounded-xl overflow-hidden bg-slate-100 aspect-[16/9]">
              <img
                src={report.photoDataUrl}
                alt={report.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <span className={`font-bold px-2.5 py-1 rounded-md border ${STATUS_STYLE[report.status]}`}>
                {report.status}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-slate-800">Prioritas {report.urgency}</span>
              <span aria-hidden="true">·</span>
              <span>{report.assignedUnit}</span>
            </div>
            <span className="text-xs text-slate-500 flex items-center gap-1 tabular-nums">
              <Clock className="w-3.5 h-3.5" />
              {report.scheduledDate} {report.scheduledTime}
            </span>
          </div>

          <div className="space-y-2">
            <p className="text-sm text-slate-800 leading-relaxed">{report.description}</p>
            <p className="text-xs text-slate-500 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#0070C0]" />
              {report.address} ({report.district}) ·{' '}
              <span className="font-mono tabular-nums">
                {report.lat.toFixed(5)}, {report.lng.toFixed(5)}
              </span>
            </p>
          </div>

          <div className="rounded-xl bg-sky-50 border border-sky-200 p-4 space-y-1">
            <div className="text-xs font-bold text-[#004F8C] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#0070C0]" />
              Ringkasan Triage & Respons Otomatis
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">{report.aiSummary}</p>
            <p className="text-[11px] font-mono text-slate-500 flex items-center gap-1 pt-1 truncate">
              <Lock className="w-3 h-3 shrink-0" />
              SHA-256: {report.checksumSha256}
            </p>
          </div>

          {canChangeStatus && (
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
              <span className="text-xs font-bold text-slate-600 mr-1">Ubah Status:</span>
              {(['Menunggu', 'Diproses', 'Darurat', 'Selesai'] as ReportStatus[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  disabled={statusBusy || report.status === st}
                  onClick={() => handleUpdateStatus(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer disabled:opacity-50 ${
                    report.status === st
                      ? 'bg-[#0070C0] border-[#0070C0] text-white'
                      : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          )}

          {/* Transparent Follow-Up Chat Thread */}
          <div className="pt-4 border-t border-slate-200 space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900">
              Koordinasi & Tindak Lanjut Transparan
            </h3>

            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              {comments.length === 0 ? (
                <div className="text-xs text-slate-500 py-4 text-center bg-slate-50 rounded-xl">
                  {report.isDemo
                    ? 'Data contoh referensi kota. Buat laporan baru untuk koordinasi langsung dengan petugas.'
                    : 'Belum ada pesan tindak lanjut. Mulai diskusi di bawah.'}
                </div>
              ) : (
                comments.map((cmt) => (
                  <div
                    key={cmt.id}
                    className={`rounded-xl px-3.5 py-2.5 text-xs ${
                      cmt.role === 'admin'
                        ? 'bg-[#0070C0]/10 text-slate-900'
                        : 'bg-slate-100 text-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <span className="font-bold text-[#004F8C]">
                        {cmt.authorName} · {cmt.role === 'admin' ? 'Command Center' : 'Warga'}
                      </span>
                      <span className="text-[11px] text-slate-400 tabular-nums">
                        {cmt.createdAtMs
                          ? new Date(cmt.createdAtMs).toLocaleTimeString('id-ID', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : ''}
                      </span>
                    </div>
                    <p>{cmt.text}</p>
                  </div>
                ))
              )}
            </div>

            {!report.isDemo && (
              <form onSubmit={handleSendComment} className="flex items-center gap-2">
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Tulis catatan atau pembaruan tindak lanjut..."
                  className="flex-1 h-10 px-3.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-[#0070C0]"
                />
                <button
                  type="submit"
                  disabled={sending || !commentText.trim()}
                  className="h-10 px-4 rounded-xl bg-[#0070C0] hover:bg-[#005B9E] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  Kirim
                </button>
              </form>
            )}
            {errorMsg && <p className="text-xs text-red-600">{errorMsg}</p>}
            {report.status === 'Selesai' && (
              <p className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Laporan telah diselesaikan dan dikunci untuk integritas data.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
