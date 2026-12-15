import { beforeEach, describe, expect, it } from 'vitest';
import { DEBATE_TOPICS } from '../data/topics';
import {
  buildCsvExport,
  fetchAllStudentAnswers,
  getCompletedTopicIds,
  replyDebateSession,
  signInTeacher,
  startDebateSession,
} from './debateClient';

describe('debateClient Socratic fallback & teacher-only access', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('requires student name and includes Chinese translations for all follow-ups', async () => {
    expect(DEBATE_TOPICS).toHaveLength(10);
    DEBATE_TOPICS.forEach((t) => {
      expect(t.propositionZh.trim().length).toBeGreaterThan(0);
      expect(t.agreeChallengeZh.trim().length).toBeGreaterThan(0);
      expect(t.tradeoffPromptZh.trim().length).toBeGreaterThan(0);
    });

    await expect(
      startDebateSession({
        topicId: 'topic_01',
        learnerName: '   ',
        stance: 'agree',
        initialReason: 'Valid reasoning',
      }),
    ).rejects.toThrow('Please enter your name');
  });

  it('blocks unauthenticated access to all student answers and allows teacher export', async () => {
    const s1 = await startDebateSession({
      topicId: 'topic_06',
      learnerName: 'Maya',
      stance: 'agree',
      initialReason: 'Elephants still have to be controlled behind the scenes.',
    });
    expect(s1.turns[2].content).toContain('中文翻譯：');

    const s2 = await replyDebateSession(
      s1.session_id,
      'Sanctuaries can charge higher fees for observation-only tours.',
    );
    expect(s2.turns[4].content).toContain('中文翻譯：');

    const s3 = await replyDebateSession(
      s2.session_id,
      'Strict certification and government grants can cover veterinary costs.',
    );
    expect(s3.is_threshold_met).toBe(true);
    expect(getCompletedTopicIds()).toContain('topic_06');

    // Students cannot read all student answers without teacher login
    await expect(fetchAllStudentAnswers()).rejects.toThrow('Teacher authentication required');

    // Teacher signs in -> can read and export CSV
    await signInTeacher('teacher@demo.edu', 'password123');
    const records = await fetchAllStudentAnswers();
    expect(records).toHaveLength(1);
    expect(records[0].learner_name).toBe('Maya');

    const csv = buildCsvExport(records);
    expect(csv).toContain('Maya');
    expect(csv).toContain('善意無法抹除傷害');
  });
});
