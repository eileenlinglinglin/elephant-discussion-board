import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { DEBATE_TOPICS } from '../data/topics';
import type {
  DebateSession,
  DebateTopic,
  FeedbackCard,
  StanceType,
  StudentAnswerRecord,
} from '../types/debate';

const COMPLETED_STORAGE_KEY = 'ct_debate_completed_topics_v1';
const ALL_SESSIONS_STORAGE_KEY = 'ct_debate_all_sessions_v1';
const TEACHER_SESSION_KEY = 'ct_debate_teacher_session_v1';
const localSessions = new Map<string, DebateSession>();

let cachedSupabase: SupabaseClient | null | undefined;

function getSupabaseClient(): SupabaseClient | null {
  if (cachedSupabase !== undefined) return cachedSupabase;
  const url = import.meta.env.VITE_SUPABASE_URL?.trim();
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();
  cachedSupabase = url && anonKey ? createClient(url, anonKey) : null;
  return cachedSupabase;
}

function getApiBaseUrl(): string | null {
  const raw = import.meta.env.VITE_API_BASE_URL?.trim();
  return raw ? raw.replace(/\/+$/, '') : null;
}

export function isCloudSyncEnabled(): boolean {
  return Boolean(getSupabaseClient() || getApiBaseUrl());
}

function extractSnippet(text: string, maxLen = 48): string {
  const cleaned = text.trim().replace(/\s+/g, ' ');
  return cleaned.length <= maxLen ? cleaned : `${cleaned.slice(0, maxLen).trim()}...`;
}

function buildLocalFollowup(
  topic: DebateTopic,
  stance: StanceType,
  roundNumber: number,
  studentMessage: string,
): string {
  const snippet = extractSnippet(studentMessage);
  if (roundNumber === 1) {
    const challenge =
      stance === 'agree'
        ? topic.agreeChallenge
        : stance === 'disagree'
          ? topic.disagreeChallenge
          : topic.nuancedChallenge;
    const challengeZh =
      stance === 'agree'
        ? topic.agreeChallengeZh
        : stance === 'disagree'
          ? topic.disagreeChallengeZh
          : topic.nuancedChallengeZh;
    return `You raised an interesting point ("${snippet}"). Let's stress-test that view from the opposing side: ${challenge}\n（中文翻譯：${challengeZh}）`;
  }
  if (roundNumber === 2) {
    return `Good follow-up ("${snippet}"). Now let's move from critique to trade-offs: ${topic.tradeoffPrompt}\n（中文翻譯：${topic.tradeoffPromptZh}）`;
  }
  return `Building on your point ("${snippet}"), consider one deeper question: ${topic.deepeningPrompt}\n（中文翻譯：${topic.deepeningPromptZh}）`;
}

function buildLocalFeedback(
  topic: DebateTopic,
  stance: StanceType,
  studentTurns: string[],
): FeedbackCard {
  const combined = studentTurns.join(' ').toLowerCase();
  const lenses: string[] = [];
  if (/(money|fund|cost|poor|job|economy|tax|pay)/.test(combined)) {
    lenses.push('economic incentives');
  }
  if (/(law|ban|fine|police|policy|rule|government)/.test(combined)) {
    lenses.push('policy & enforcement');
  }
  if (/(pain|cruel|abuse|ethic|moral|right|freedom)/.test(combined)) {
    lenses.push('animal welfare ethics');
  }
  if (/(tourist|educat|aware|social|media|culture)/.test(combined)) {
    lenses.push('social & cultural behavior');
  }

  const lensText = lenses.length > 0 ? lenses.join(', ') : 'clear personal reasoning';
  return {
    strengths: `You defended a '${stance}' position on ${topic.theme} across ${studentTurns.length} exchanges, incorporating ${lensText}.`,
    blind_spots: `To sharpen this argument further, test how your solution handles unintended consequences—especially: ${topic.deepeningPrompt}`,
    takeaway:
      'Strong critical thinking weighs ethical ideals alongside real-world enforcement and local livelihoods.',
  };
}

function saveLocalSessionRecord(session: DebateSession): void {
  const topic = DEBATE_TOPICS.find((t) => t.id === session.topic_id);
  const record: StudentAnswerRecord = {
    session_id: session.session_id,
    learner_name: session.learner_name,
    topic_id: session.topic_id,
    topic_number: topic?.number ?? null,
    proposition: session.proposition,
    proposition_zh: topic?.propositionZh ?? session.proposition_zh ?? '',
    stance: session.stance,
    round_count: session.round_count,
    is_threshold_met: session.is_threshold_met,
    created_at: session.created_at || new Date().toISOString(),
    feedback_card: session.feedback_card,
    turns: session.turns,
  };

  const existing = getLocalStudentRecords();
  const idx = existing.findIndex((r) => r.session_id === record.session_id);
  if (idx >= 0) {
    existing[idx] = record;
  } else {
    existing.unshift(record);
  }
  localStorage.setItem(ALL_SESSIONS_STORAGE_KEY, JSON.stringify(existing));
}

async function syncSessionToSupabase(session: DebateSession): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;

  const topic = DEBATE_TOPICS.find((t) => t.id === session.topic_id);
  const { error } = await supabase.rpc('save_debate_submission', {
    p_session_id: session.session_id,
    p_learner_name: session.learner_name,
    p_topic_id: session.topic_id,
    p_topic_number: topic?.number ?? 0,
    p_proposition: session.proposition,
    p_proposition_zh: topic?.propositionZh ?? session.proposition_zh ?? '',
    p_stance: session.stance,
    p_round_count: session.round_count,
    p_is_threshold_met: session.is_threshold_met,
    p_feedback_card: session.feedback_card,
    p_turns: session.turns,
  });
  if (error) {
    console.warn('Supabase sync failed:', error.message);
  }
}

export function getLocalStudentRecords(): StudentAnswerRecord[] {
  try {
    const raw = localStorage.getItem(ALL_SESSIONS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StudentAnswerRecord[]) : [];
  } catch {
    return [];
  }
}

export function getCompletedTopicIds(): string[] {
  try {
    const raw = localStorage.getItem(COMPLETED_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function markTopicCompleted(topicId: string): string[] {
  const current = new Set(getCompletedTopicIds());
  current.add(topicId);
  const arr = Array.from(current);
  localStorage.setItem(COMPLETED_STORAGE_KEY, JSON.stringify(arr));
  return arr;
}

export async function startDebateSession(params: {
  topicId: string;
  learnerName: string;
  stance: StanceType;
  initialReason: string;
}): Promise<DebateSession> {
  const trimmedName = params.learnerName.trim();
  if (!trimmedName) {
    throw new Error('Please enter your name before typing your answer.');
  }
  const trimmedReason = params.initialReason.trim();
  if (!trimmedReason) throw new Error('Please write your initial reasoning first.');

  const base = getApiBaseUrl();
  if (base) {
    const res = await fetch(`${base}/api/v1/debates/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        topic_id: params.topicId,
        learner_name: trimmedName,
        stance: params.stance,
        initial_reason: trimmedReason,
      }),
    });
    if (!res.ok) throw new Error('Failed to start debate session.');
    const session = (await res.json()) as DebateSession;
    saveLocalSessionRecord(session);
    await syncSessionToSupabase(session);
    return session;
  }

  const topic = DEBATE_TOPICS.find((t) => t.id === params.topicId);
  if (!topic) throw new Error('Topic not found.');

  const followup1 = buildLocalFollowup(topic, params.stance, 1, trimmedReason);
  const session: DebateSession = {
    session_id: `debate-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    topic_id: topic.id,
    proposition: topic.proposition,
    proposition_zh: topic.propositionZh,
    theme: topic.theme,
    learner_name: trimmedName,
    stance: params.stance,
    round_count: 1,
    min_rounds: 2,
    is_threshold_met: false,
    feedback_card: null,
    created_at: new Date().toISOString(),
    turns: [
      { turn_index: 1, speaker: 'system', content: `Proposition: ${topic.proposition}\n（中文議題：${topic.propositionZh}）` },
      {
        turn_index: 2,
        speaker: 'student',
        content: `[${params.stance.toUpperCase()}] ${trimmedReason}`,
      },
      { turn_index: 3, speaker: 'system', content: followup1 },
    ],
  };

  localSessions.set(session.session_id, session);
  saveLocalSessionRecord(session);
  await syncSessionToSupabase(session);
  return structuredClone(session);
}

export async function replyDebateSession(
  sessionId: string,
  message: string,
): Promise<DebateSession> {
  const trimmed = message.trim();
  if (!trimmed) throw new Error('Reply cannot be empty.');

  const base = getApiBaseUrl();
  if (base) {
    const res = await fetch(`${base}/api/v1/debates/${sessionId}/reply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: trimmed }),
    });
    if (!res.ok) throw new Error('Failed to submit reply.');
    const updated = (await res.json()) as DebateSession;
    if (updated.is_threshold_met) markTopicCompleted(updated.topic_id);
    saveLocalSessionRecord(updated);
    await syncSessionToSupabase(updated);
    return updated;
  }

  const session = localSessions.get(sessionId);
  if (!session) throw new Error('Debate session not found.');
  const topic = DEBATE_TOPICS.find((t) => t.id === session.topic_id)!;

  const nextRound = session.round_count + 1;
  const nextTurnIdx = session.turns.length + 1;
  session.turns.push({ turn_index: nextTurnIdx, speaker: 'student', content: trimmed });

  const studentTurns = session.turns
    .filter((t) => t.speaker === 'student')
    .map((t) => t.content);

  const botReply = buildLocalFollowup(topic, session.stance, nextRound, trimmed);
  session.turns.push({ turn_index: nextTurnIdx + 1, speaker: 'system', content: botReply });
  session.round_count = nextRound;

  if (nextRound > session.min_rounds) {
    session.is_threshold_met = true;
    session.feedback_card = buildLocalFeedback(topic, session.stance, studentTurns);
    markTopicCompleted(session.topic_id);
  }

  saveLocalSessionRecord(session);
  await syncSessionToSupabase(session);
  return structuredClone(session);
}

export async function getTeacherEmail(): Promise<string | null> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return null;
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', data.user.id)
      .single();
    return profile?.role === 'teacher' ? (data.user.email ?? 'Teacher') : null;
  }
  return localStorage.getItem(TEACHER_SESSION_KEY);
}

export async function signInTeacher(email: string, password: string): Promise<string> {
  const cleanEmail = email.trim().toLowerCase();
  const supabase = getSupabaseClient();

  if (supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });
    if (error || !data.user) {
      throw new Error(error?.message || 'Teacher sign-in failed.');
    }
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', data.user.id)
      .single();
    if (profile?.role !== 'teacher') {
      await supabase.auth.signOut();
      throw new Error('Access denied: only teacher accounts can view all student answers.');
    }
    return data.user.email ?? cleanEmail;
  }

  if (cleanEmail === 'teacher@demo.edu' && password === 'password123') {
    localStorage.setItem(TEACHER_SESSION_KEY, cleanEmail);
    return cleanEmail;
  }
  throw new Error('Invalid teacher credentials.');
}

export async function signOutTeacher(): Promise<void> {
  const supabase = getSupabaseClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  localStorage.removeItem(TEACHER_SESSION_KEY);
}

export async function fetchAllStudentAnswers(): Promise<StudentAnswerRecord[]> {
  const teacher = await getTeacherEmail();
  if (!teacher) {
    throw new Error('Teacher authentication required to view student answers.');
  }

  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('debate_submissions')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) {
      throw new Error(`Failed to load student submissions: ${error.message}`);
    }
    return (data || []) as StudentAnswerRecord[];
  }

  const base = getApiBaseUrl();
  if (base) {
    const res = await fetch(`${base}/api/v1/export`);
    if (res.ok) {
      return (await res.json()) as StudentAnswerRecord[];
    }
  }
  return getLocalStudentRecords();
}

export function buildCsvExport(records: StudentAnswerRecord[]): string {
  const escape = (val: string | number | null | undefined) => {
    const str = String(val ?? '').replace(/"/g, '""');
    return `"${str}"`;
  };

  const header = [
    'Student Name',
    'Topic #',
    'Proposition (EN)',
    'Proposition (ZH)',
    'Stance',
    'Exchanges',
    'Threshold Met',
    'Student Answers',
    'Feedback Strengths',
    'Created At',
  ].join(',');

  const rows = records.map((r) => {
    const answers = r.turns
      .filter((t) => t.speaker === 'student')
      .map((t) => t.content)
      .join(' | ');
    return [
      escape(r.learner_name),
      escape(r.topic_number),
      escape(r.proposition),
      escape(r.proposition_zh),
      escape(r.stance),
      escape(r.round_count),
      escape(r.is_threshold_met ? 'Yes' : 'No'),
      escape(answers),
      escape(r.feedback_card?.strengths ?? ''),
      escape(r.created_at),
    ].join(',');
  });

  return '\uFEFF' + [header, ...rows].join('\n');
}
