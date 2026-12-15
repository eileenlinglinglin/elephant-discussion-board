export type StanceType = 'agree' | 'disagree' | 'nuanced';

export interface DebateTopic {
  id: string;
  number: number;
  proposition: string;
  theme: string;
  agreeChallenge: string;
  disagreeChallenge: string;
  nuancedChallenge: string;
  tradeoffPrompt: string;
  deepeningPrompt: string;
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
  theme: string;
  learner_name: string;
  stance: StanceType;
  round_count: number;
  min_rounds: number;
  is_threshold_met: boolean;
  feedback_card: FeedbackCard | null;
  turns: DebateTurn[];
}
