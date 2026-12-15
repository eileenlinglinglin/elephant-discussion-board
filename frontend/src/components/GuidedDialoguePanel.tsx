import { useEffect, useState, type FormEvent } from 'react';
import { Bot, CheckCircle2, ExternalLink, RotateCcw, Send, Sparkles, User } from 'lucide-react';
import {
  fetchLearningUnits,
  startGuidedDialogue,
  submitDialogueAnswer,
} from '../services/dialogueProvider';
import type { DialogueSession, LearningUnit } from '../types/dialogue';
import type { Profile } from '../types/discussion';

interface GuidedDialoguePanelProps {
  currentUser: Profile | null;
}

export function GuidedDialoguePanel({ currentUser }: GuidedDialoguePanelProps) {
  const [units, setUnits] = useState<LearningUnit[]>([]);
  const [selectedUnitId, setSelectedUnitId] = useState<string>('unit_04_sanctuary');
  const [session, setSession] = useState<DialogueSession | null>(null);
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void fetchLearningUnits().then((loaded) => {
      setUnits(loaded);
      if (loaded.length > 0 && !loaded.some((u) => u.id === selectedUnitId)) {
        setSelectedUnitId(loaded[0].id);
      }
    });
  }, [selectedUnitId]);

  const activeUnit = units.find((u) => u.id === selectedUnitId) ?? null;

  const handleStart = async () => {
    setError(null);
    setLoading(true);
    try {
      const started = await startGuidedDialogue(
        selectedUnitId,
        currentUser?.displayName || '訪客學習者',
      );
      setSession(started);
      setAnswer('');
    } catch (err) {
      setError(err instanceof Error ? err.message : '無法啟動對話');
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    if (!session || !answer.trim()) return;
    setError(null);
    setLoading(true);
    try {
      const updated = await submitDialogueAnswer(session.session_id, answer);
      setSession(updated);
      setAnswer('');
    } catch (err) {
      setError(err instanceof Error ? err.message : '送出回答失敗');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section aria-label="引導式互動對話學習" className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-3 lg:col-span-4">
        <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 text-sm font-bold text-stone-900">
            <Sparkles className="h-4 w-4 text-[#4A6B53]" />
            選擇教材單元開始對話
          </div>
          <p className="mt-1 text-xs text-stone-500">
            依規範，回答第 1 題後系統會繼續追問至少 2 題延伸問題，引導深化思考。
          </p>

          <div className="mt-3 space-y-2">
            {units.map((unit) => {
              const isSelected = unit.id === selectedUnitId;
              return (
                <button
                  key={unit.id}
                  type="button"
                  onClick={() => setSelectedUnitId(unit.id)}
                  className={`w-full cursor-pointer rounded-xl border p-3 text-left transition ${
                    isSelected
                      ? 'border-[#4A6B53] bg-[#F2F6F3] ring-1 ring-[#4A6B53]'
                      : 'border-stone-200 bg-white hover:bg-stone-50'
                  }`}
                >
                  <div className="text-sm font-bold text-stone-900">{unit.title}</div>
                  <p className="mt-1 line-clamp-2 text-xs text-stone-600">{unit.summary}</p>
                </button>
              );
            })}
          </div>

          {activeUnit && (
            <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-3 text-xs text-stone-500">
              <span className="truncate pr-2">來源：{activeUnit.source_org}</span>
              <a
                href={activeUnit.source_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex shrink-0 items-center gap-1 font-medium text-[#4A6B53] hover:underline"
              >
                原始 PDF <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          )}

          <button
            type="button"
            onClick={handleStart}
            disabled={loading || !activeUnit}
            className="mt-4 w-full cursor-pointer rounded-xl bg-[#4A6B53] py-2.5 text-sm font-semibold text-white transition hover:bg-[#3d5945] disabled:opacity-50"
          >
            {session ? '重新開始此單元對話' : '開始引導式對話'}
          </button>
        </div>
      </div>

      <div className="lg:col-span-8">
        <div className="flex min-h-[480px] flex-col rounded-2xl border border-stone-200 bg-white shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 px-5 py-3.5">
            <div>
              <h2 className="text-base font-bold text-stone-900">
                {session ? session.unit_title : '引導式互動對話區'}
              </h2>
              <p className="text-xs text-stone-500">
                {session
                  ? session.is_completed
                    ? '已完成全部引導問答（1 題主問＋2 題追問）'
                    : `引導對話進度：第 ${session.current_question_number} / ${session.total_required_questions} 題（回答後將繼續追問）`
                  : '請先從左側選擇一個教材單元並點擊「開始引導式對話」'}
              </p>
            </div>

            {session && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                  session.is_completed
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {session.is_completed ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" /> 已完成學習
                  </>
                ) : (
                  `已追問 ${session.followup_count} / ${session.min_followups} 題`
                )}
              </span>
            )}
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-5">
            {!session ? (
              <div className="flex h-full min-h-[300px] flex-col items-center justify-center text-center text-stone-400">
                <Bot className="mb-2 h-10 w-10 text-[#4A6B53]/70" />
                <p className="text-sm font-medium text-stone-600">
                  準備好進行三輪深度思辨了嗎？
                </p>
                <p className="mt-1 text-xs">
                  系統會先提出第 1 題情境問題，並依據你的回答繼續追問至少 2 題。
                </p>
              </div>
            ) : (
              session.turns.map((turn) => {
                const isSystem = turn.speaker === 'system';
                return (
                  <div
                    key={turn.turn_index}
                    className={`flex gap-3 ${isSystem ? 'justify-start' : 'justify-end'}`}
                  >
                    {isSystem && (
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#4A6B53] text-white">
                        <Bot className="h-4 w-4" />
                      </div>
                    )}
                    <div
                      className={`max-w-[82%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        isSystem
                          ? 'border border-stone-200 bg-[#FAF8F4] text-stone-800'
                          : 'bg-[#4A6B53] text-white'
                      }`}
                    >
                      {turn.content}
                    </div>
                    {!isSystem && (
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-600 text-white">
                        <User className="h-4 w-4" />
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {error && (
            <div className="mx-5 mb-2 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-600">
              {error}
            </div>
          )}

          {session && (
            <div className="border-t border-stone-100 p-4">
              {session.is_completed ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
                  <span className="font-medium">
                    太棒了！你已完成本單元的引導式對話與至少兩題追問。
                  </span>
                  <button
                    type="button"
                    onClick={handleStart}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 font-semibold text-white hover:bg-emerald-800"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> 再練習一次
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSend} className="flex gap-2">
                  <input
                    type="text"
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    placeholder="輸入你的回答，送出後系統會繼續追問..."
                    className="flex-1 rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-[#4A6B53] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={loading || !answer.trim()}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#4A6B53] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3d5945] disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                    送出回答
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
