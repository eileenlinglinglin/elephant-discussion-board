import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Download, FileJson, LogOut, Search, ShieldCheck, X } from 'lucide-react';
import {
  buildCsvExport,
  fetchAllStudentAnswers,
  getTeacherEmail,
  isCloudSyncEnabled,
  signInTeacher,
  signOutTeacher,
} from '../services/debateClient';
import type { StudentAnswerRecord } from '../types/debate';

interface StudentDataModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function StudentDataModal({ isOpen, onClose }: StudentDataModalProps) {
  const [teacherEmail, setTeacherEmail] = useState<string | null>(null);
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [records, setRecords] = useState<StudentAnswerRecord[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setAuthError(null);
    void getTeacherEmail().then((email) => {
      setTeacherEmail(email);
      if (email) {
        setLoading(true);
        void fetchAllStudentAnswers()
          .then(setRecords)
          .catch((err) =>
            setAuthError(err instanceof Error ? err.message : 'Failed to load records'),
          )
          .finally(() => setLoading(false));
      }
    });
  }, [isOpen]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return records;
    return records.filter(
      (r) =>
        r.learner_name.toLowerCase().includes(q) ||
        r.proposition.toLowerCase().includes(q) ||
        r.proposition_zh.toLowerCase().includes(q),
    );
  }, [records, search]);

  if (!isOpen) return null;

  const handleTeacherLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const signedEmail = await signInTeacher(emailInput, passwordInput);
      setTeacherEmail(signedEmail);
      setPasswordInput('');
      setLoading(true);
      const data = await fetchAllStudentAnswers();
      setRecords(data);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Teacher sign-in failed.');
    } finally {
      setAuthLoading(false);
      setLoading(false);
    }
  };

  const handleTeacherLogout = async () => {
    await signOutTeacher();
    setTeacherEmail(null);
    setRecords([]);
  };

  const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadCsv = () => {
    downloadFile(
      buildCsvExport(filtered),
      'student-debate-answers.csv',
      'text/csv;charset=utf-8;',
    );
  };

  const handleDownloadJson = () => {
    downloadFile(
      JSON.stringify(filtered, null, 2),
      'student-debate-answers.json',
      'application/json;charset=utf-8;',
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Teacher Portal - All Student Answers"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
    >
      <div className="flex max-h-[88vh] w-full max-w-5xl flex-col rounded-2xl bg-white shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-indigo-600" />
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Teacher Portal（教師專屬：學生作答總表）
              </h2>
              <p className="text-xs text-slate-500">
                {teacherEmail
                  ? `Signed in as ${teacherEmail} · Total records: ${filtered.length}`
                  : 'Restricted to authorized teachers only. Students cannot view others’ answers.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {teacherEmail && (
              <>
                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  disabled={filtered.length === 0}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download CSV (Excel)
                </button>
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  disabled={filtered.length === 0}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  <FileJson className="h-3.5 w-3.5" />
                  Download JSON
                </button>
                <button
                  type="button"
                  onClick={handleTeacherLogout}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {!teacherEmail ? (
          <form onSubmit={handleTeacherLogin} className="mx-auto my-8 w-full max-w-md space-y-4 px-6">
            {!isCloudSyncEnabled() && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                <p className="font-bold">本機／純靜態模式提示：</p>
                <p className="mt-1">
                  目前尚未連接 Supabase 雲端資料庫，僅可檢視本機瀏覽器紀錄（教師測試帳號：
                  <code>teacher@demo.edu</code> / 密碼：<code>password123</code>）。
                  若需彙整全班不同電腦的作答，請設定 Supabase 環境變數並執行 <code>002_critical_thinking_debates.sql</code>。
                </p>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Teacher Email（教師帳號）
              </label>
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="teacher@example.com"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Password（密碼）
              </label>
              <input
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Enter teacher password"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none"
              />
            </div>

            {authError && (
              <p className="text-xs font-medium text-red-600">{authError}</p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full cursor-pointer rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {authLoading ? 'Verifying...' : 'Sign In as Teacher'}
            </button>
          </form>
        ) : (
          <>
            <div className="border-b border-slate-100 px-6 py-3">
              <div className="relative max-w-sm">
                <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter by student name or topic..."
                  className="w-full rounded-xl border border-slate-300 py-2 pr-3 pl-9 text-xs focus:border-indigo-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {loading ? (
                <p className="text-center text-sm text-slate-500">Loading student answers...</p>
              ) : filtered.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
                  No student answers recorded yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {filtered.map((rec) => {
                    const studentTurns = rec.turns.filter((t) => t.speaker === 'student');
                    return (
                      <article
                        key={rec.session_id}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-lg bg-indigo-600 px-2.5 py-0.5 text-xs font-bold text-white">
                              {rec.learner_name}
                            </span>
                            <span className="text-xs font-semibold text-slate-700">
                              Topic #{rec.topic_number ?? '?'} · Stance: {rec.stance.toUpperCase()}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                rec.is_threshold_met
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {rec.round_count} exchanges ({rec.is_threshold_met ? 'Completed' : 'In Progress'})
                            </span>
                          </div>
                          <time className="text-[11px] text-slate-500">
                            {new Date(rec.created_at).toLocaleString()}
                          </time>
                        </div>

                        <p className="mt-2 text-xs font-semibold text-slate-800">
                          {rec.proposition}
                        </p>
                        {rec.proposition_zh && (
                          <p className="text-xs text-slate-600">{rec.proposition_zh}</p>
                        )}

                        <div className="mt-3 space-y-1.5 border-t border-slate-200 pt-2.5">
                          {studentTurns.map((t, idx) => (
                            <div key={t.turn_index} className="text-xs text-slate-800">
                              <span className="font-bold text-indigo-700">
                                Answer {idx + 1}:{' '}
                              </span>
                              {t.content}
                            </div>
                          ))}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
