import { DEBATE_TOPICS } from '../data/topics';
import type {
  DebateSession,
  DebateTopic,
  FeedbackCard,
  StanceType,
} from '../types/debate';

const COMPLETED_STORAGE_KEY = 'ct_debate_completed_topics_v1';
const localSessions = new Map<string, DebateSession>();

function getApiBaseUrl(): string | null {
  const raw = import.meta.env.VITE_API_BASE_URL?.trim();
  return raw ? raw.replace(/\/+$/, '') : null;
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
    return `You raised an interesting point ("${snippet}"). Let's stress-test that view from the opposing side: ${challenge}`;
  }
  if (roundNumber === 2) {
    return `Good follow-up ("${snippet}"). Now let's move from critique to trade-offs: ${topic.tradeoffPrompt}`;
  }
  return `Building on your point ("${snippet}"), consider one deeper question: ${topic.deepeningPrompt}`;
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
  const trimmedReason = params.initialReason.trim();
  if (!trimmedReason) throw new Error('Please write your initial reasoning first.');

  const base = getApiBaseUrl();
  if (base) {
    const res = await fetch(`${base}/api/v1/debates/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        topic_id: params.topicId,
        learner_name: params.learnerName.trim() || 'Student',
        stance: params.stance,
        initial_reason: trimmedReason,
      }),
    });
    if (!res.ok) throw new Error('Failed to start debate session.');
    return (await res.json()) as DebateSession;
  }

  const topic = DEBATE_TOPICS.find((t) => t.id === params.topicId);
  if (!topic) throw new Error('Topic not found.');

  const followup1 = buildLocalFollowup(topic, params.stance, 1, trimmedReason);
  const session: DebateSession = {
    session_id: `local-debate-${Date.now()}`,
    topic_id: topic.id,
    proposition: topic.proposition,
    theme: topic.theme,
    learner_name: params.learnerName.trim() || 'Student',
    stance: params.stance,
    round_count: 1,
    min_rounds: 2,
    is_threshold_met: false,
    feedback_card: null,
    turns: [
      { turn_index: 1, speaker: 'system', content: `Proposition: ${topic.proposition}` },
      {
        turn_index: 2,
        speaker: 'student',
        content: `[${params.stance.toUpperCase()}] ${trimmedReason}`,
      },
      { turn_index: 3, speaker: 'system', content: followup1 },
    ],
  };

  localSessions.set(session.session_id, session);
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

  return structuredClone(session);
}
