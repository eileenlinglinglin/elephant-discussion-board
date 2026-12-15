import { useMemo, useState, type FormEvent } from 'react';
import {
  Award,
  Check,
  CheckCircle2,
  Copy,
  Database,
  Lock,
  MessageSquare,
  RotateCcw,
  Scale,
  Send,
  Sparkles,
} from 'lucide-react';
import { StudentDataModal } from './components/StudentDataModal';
import { DEBATE_TOPICS } from './data/topics';
import {
  getCompletedTopicIds,
  getLocalStudentRecords,
  replyDebateSession,
  startDebateSession,
} from './services/debateClient';
import type { DebateSession, StanceType } from './types/debate';

const STANCE_OPTIONS: Array<{ value: StanceType; label: string; desc: string }> = [
  { value: 'agree', label: 'Agree', desc: 'Support the proposition' },
  { value: 'disagree', label: 'Disagree', desc: 'Challenge the proposition' },
  { value: 'nuanced', label: 'It Depends', desc: 'Propose a middle ground' },
];

export function App() {
  const [selectedTopicId, setSelectedTopicId] = useState<string>(DEBATE_TOPICS[0].id);
  const [completedIds, setCompletedIds] = useState<string[]>(() => getCompletedTopicIds());
  const [savedCount, setSavedCount] = useState<number>(() => getLocalStudentRecords().length);
  const [learnerName, setLearnerName] = useState('');
  const [stance, setStance] = useState<StanceType>('agree');
  const [initialReason, setInitialReason] = useState('');
  const [replyText, setReplyText] = useState('');
  const [session, setSession] = useState<DebateSession | null>(null);
  const [dataModalOpen, setDataModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const hasName = learnerName.trim().length > 0;

  const activeTopic = useMemo(
    () => DEBATE_TOPICS.find((t) => t.id === selectedTopicId) ?? DEBATE_TOPICS[0],
    [selectedTopicId],
  );

  const handleSelectTopic = (topicId: string) => {
    setSelectedTopicId(topicId);
    setSession(null);
    setInitialReason('');
    setReplyText('');
    setError(null);
  };

  const handleStart = async (e: FormEvent) => {
    e.preventDefault();
    if (!hasName) {
      setError('Please enter your name before typing your answer.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const started = await startDebateSession({
        topicId: activeTopic.id,
        learnerName,
        stance,
        initialReason,
      });
      setSession(started);
      setInitialReason('');
      setSavedCount(getLocalStudentRecords().length);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start debate.');
    } finally {
      setLoading(false);
    }
  };

  const handleReply = async (e: FormEvent) => {
    e.preventDefault();
    if (!session) return;
    setError(null);
    setLoading(true);
    try {
      const updated = await replyDebateSession(session.session_id, replyText);
      setSession(updated);
      setReplyText('');
      setCompletedIds(getCompletedTopicIds());
      setSavedCount(getLocalStudentRecords().length);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit reply.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyTranscript = async () => {
    if (!session) return;
    const lines = [
      `Topic #${activeTopic.number}: ${session.proposition}`,
      `中文議題：${activeTopic.propositionZh}`,
      `Student: ${session.learner_name} (${session.stance.toUpperCase()})`,
      '',
      ...session.turns.map((t) => `${t.speaker.toUpperCase()}: ${t.content}`),
    ];
    if (session.feedback_card) {
      lines.push(
        '',
        '--- CRITICAL THINKING FEEDBACK ---',
        `Strengths: ${session.feedback_card.strengths}`,
        `Blind Spots: ${session.feedback_card.blind_spots}`,
        `Takeaway: ${session.feedback_card.takeaway}`,
      );
    }
    await navigator.clipboard.writeText(lines.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
              <Scale className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900 sm:text-lg">
                Wildlife Ethics · Socratic Debate Studio
              </h1>
              <p className="text-xs text-slate-500">
                10 Critical-Thinking Propositions · Minimum 2 Back-and-Forth Challenges
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="rounded-full bg-indigo-50 px-3.5 py-1.5 text-xs font-semibold text-indigo-700">
              Progress: {completedIds.length} / {DEBATE_TOPICS.length} Completed
            </div>
            <button
              type="button"
              onClick={() => setDataModalOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-100"
            >
              <Database className="h-3.5 w-3.5 text-indigo-600" />
              All Student Answers ({savedCount})
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        {/* Left Sidebar: 10 Propositions */}
        <aside className="lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <h2 className="text-sm font-bold text-slate-900">
              Debate Topics ({DEBATE_TOPICS.length})
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Pick a proposition and defend your reasoning across at least 2 Socratic challenges.
            </p>

            <div className="mt-3 space-y-2">
              {DEBATE_TOPICS.map((topic) => {
                const isSelected = topic.id === activeTopic.id;
                const isDone = completedIds.includes(topic.id);
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => handleSelectTopic(topic.id)}
                    className={`w-full cursor-pointer rounded-xl border p-3 text-left transition ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold tracking-wide text-indigo-700 uppercase">
                        Topic #{topic.number} · {topic.theme}
                      </span>
                      {isDone && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      )}
                    </div>
                    <p className="mt-1 text-xs font-semibold leading-relaxed text-slate-900">
                      {topic.proposition}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                      {topic.propositionZh}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Main Debate Workspace */}
        <section className="lg:col-span-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                  Topic #{activeTopic.number} · {activeTopic.theme}（{activeTopic.themeZh}）
                </span>
                <h2 className="mt-2 text-lg font-bold leading-snug text-slate-900 sm:text-xl">
                  “{activeTopic.proposition}”
                </h2>
                <p className="mt-1.5 text-sm font-medium text-slate-600">
                  {activeTopic.propositionZh}
                </p>
              </div>

              {session && (
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      session.is_threshold_met
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {session.is_threshold_met
                      ? `Completed (${session.round_count} exchanges)`
                      : `Exchange ${session.round_count} / ${session.min_rounds} required`}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyTranscript}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Copied' : 'Export'}
                  </button>
                </div>
              )}
            </div>

            {!session ? (
              <form onSubmit={handleStart} className="mt-5 space-y-4">
                <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-4">
                  <label className="mb-1.5 block text-xs font-bold text-indigo-950">
                    Step 1: Student Name (Required before answering / 請先輸入姓名再作答) *
                  </label>
                  <input
                    type="text"
                    required
                    value={learnerName}
                    onChange={(e) => setLearnerName(e.target.value)}
                    placeholder="Enter your full name or class number..."
                    className="w-full max-w-sm rounded-xl border border-indigo-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
                  />
                  {!hasName && (
                    <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-amber-700">
                      <Lock className="h-3.5 w-3.5" />
                      Please enter your name first to unlock the answer box below.
                    </p>
                  )}
                </div>

                <div className={!hasName ? 'pointer-events-none opacity-50' : ''}>
                  <span className="mb-2 block text-xs font-semibold text-slate-700">
                    Step 2: Choose Your Initial Stance
                  </span>
                  <div className="grid gap-2.5 sm:grid-cols-3">
                    {STANCE_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        disabled={!hasName}
                        onClick={() => setStance(opt.value)}
                        className={`cursor-pointer rounded-xl border p-3 text-left transition ${
                          stance === opt.value
                            ? 'border-indigo-600 bg-indigo-50 ring-1 ring-indigo-600'
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div className="text-sm font-bold text-slate-900">{opt.label}</div>
                        <div className="text-xs text-slate-500">{opt.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className={!hasName ? 'pointer-events-none opacity-50' : ''}>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Step 3: Explain Your Initial Reasoning (in English)
                  </label>
                  <textarea
                    rows={3}
                    required
                    disabled={!hasName}
                    value={initialReason}
                    onChange={(e) => setInitialReason(e.target.value)}
                    placeholder={
                      hasName
                        ? 'Why do you hold this view? Give your strongest reason or example...'
                        : 'Enter your name in Step 1 first...'
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-600 focus:outline-none"
                  />
                </div>

                {error && <p className="text-xs font-medium text-red-600">{error}</p>}

                <button
                  type="submit"
                  disabled={loading || !hasName || !initialReason.trim()}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
                >
                  <Sparkles className="h-4 w-4" />
                  {loading ? 'Starting Debate...' : 'Start Socratic Debate'}
                </button>
              </form>
            ) : (
              <div className="mt-5 space-y-4">
                <div className="max-h-[420px] space-y-3 overflow-y-auto pr-1">
                  {session.turns.map((turn) => {
                    const isSystem = turn.speaker === 'system';
                    return (
                      <div
                        key={turn.turn_index}
                        className={`flex gap-3 ${isSystem ? 'justify-start' : 'justify-end'}`}
                      >
                        {isSystem && (
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white">
                            <MessageSquare className="h-4 w-4" />
                          </div>
                        )}
                        <div
                          className={`max-w-[82%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                            isSystem
                              ? 'border border-slate-200 bg-slate-50 text-slate-800'
                              : 'bg-indigo-600 text-white'
                          }`}
                        >
                          {turn.content}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {session.feedback_card && (
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
                    <div className="flex items-center gap-2 text-sm font-bold text-emerald-900">
                      <Award className="h-4 w-4 text-emerald-700" />
                      Critical Thinking Feedback Card
                    </div>
                    <dl className="mt-2.5 space-y-1.5 text-xs text-emerald-950">
                      <div>
                        <dt className="inline font-bold">Strengths: </dt>
                        <dd className="inline">{session.feedback_card.strengths}</dd>
                      </div>
                      <div>
                        <dt className="inline font-bold">Blind Spots to Explore: </dt>
                        <dd className="inline">{session.feedback_card.blind_spots}</dd>
                      </div>
                      <div>
                        <dt className="inline font-bold">Key Takeaway: </dt>
                        <dd className="inline">{session.feedback_card.takeaway}</dd>
                      </div>
                    </dl>
                  </div>
                )}

                {error && <p className="text-xs font-medium text-red-600">{error}</p>}

                <form onSubmit={handleReply} className="space-y-2 border-t border-slate-100 pt-4">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder={
                        session.is_threshold_met
                          ? 'Continue debating (optional Round 3+)...'
                          : 'Respond to the Socratic challenge...'
                      }
                      className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-600 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={loading || !replyText.trim()}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                    >
                      <Send className="h-4 w-4" />
                      Reply
                    </button>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleSelectTopic(activeTopic.id)}
                      className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Reset this topic
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </section>
      </main>

      <StudentDataModal
        isOpen={dataModalOpen}
        onClose={() => setDataModalOpen(false)}
      />
    </div>
  );
}

export default App;
