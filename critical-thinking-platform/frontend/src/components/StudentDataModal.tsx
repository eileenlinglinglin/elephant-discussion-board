import { useEffect, useMemo, useState } from 'react';
import { Download, FileJson, Search, X } from 'lucide-react';
import { buildCsvExport, fetchAllStudentAnswers } from '../services/debateClient';
import type { StudentAnswerRecord } from '../types/debate';

interface StudentDataModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function StudentDataModal({ isOpen, onClose }: StudentDataModalProps) {
  const [records, setRecords] = useState<StudentAnswerRecord[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setLoading(true);
    void fetchAllStudentAnswers()
      .then(setRecords)
      .finally(() => setLoading(false));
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
      aria-label="All Student Answers Data"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
    >
      <div className="flex max-h-[88vh] w-full max-w-5xl flex-col rounded-2xl bg-white shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              All Student Answers（學生作答完整資料）
            </h2>
            <p className="text-xs text-slate-500">
              Total records: {filtered.length} · Download CSV for Excel or JSON for full transcript
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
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
              onClick={onClose}
              aria-label="Close"
              className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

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
      </div>
    </div>
  );
}
