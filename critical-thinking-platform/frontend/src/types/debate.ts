export type StanceType = 'agree' | 'disagree' | 'nuanced';

export interface DebateTopic {
  id: string;
  number: number;
  proposition: string;
  propositionZh: string;
  theme: string;
  themeZh: string;
  agreeChallenge: string;
  agreeChallengeZh: string;
  disagreeChallenge: string;
  disagreeChallengeZh: string;
  nuancedChallenge: string;
  nuancedChallengeZh: string;
  tradeoffPrompt: string;
  tradeoffPromptZh: string;
  deepeningPrompt: string;
  deepeningPromptZh: string;
}

export interface DebateTurn {
  turn_index: number;
  speaker: 'system' | 'student';
  content: string;
}

export interface FeedbackCard {
  strengths: string;
  blind_spots: string;
  takeaway: string;
}

export interface DebateSession {
  session_id: string;
  topic_id: string;
  proposition: string;
  proposition_zh?: string;
  theme: string;
  learner_name: string;
  stance: StanceType;
  round_count: number;
  min_rounds: number;
  is_threshold_met: boolean;
  feedback_card: FeedbackCard | null;
  turns: DebateTurn[];
  created_at?: string;
}

export interface StudentAnswerRecord {
  session_id: string;
  learner_name: string;
  topic_id: string;
  topic_number: number | null;
  proposition: string;
  proposition_zh: string;
  stance: StanceType;
  round_count: number;
  is_threshold_met: boolean;
  created_at: string;
  feedback_card: FeedbackCard | null;
  turns: DebateTurn[];
}
