export interface LearningUnit {
  id: string;
  track_id: string;
  title: string;
  summary: string;
  initial_question: string;
  source_org: string;
  source_url: string;
}

export interface DialogueTurn {
  turn_index: number;
  speaker: 'system' | 'student';
  content: string;
}

export interface DialogueSession {
  session_id: string;
  unit_id: string;
  unit_title: string;
  learner_name: string;
  followup_count: number;
  min_followups: number;
  current_question_number: number;
  total_required_questions: number;
  is_completed: boolean;
  summary_feedback: string | null;
  turns: DialogueTurn[];
}
