import { beforeEach, describe, expect, it } from 'vitest';
import { DEBATE_TOPICS } from '../data/topics';
import {
  buildCsvExport,
  fetchAllStudentAnswers,
  getCompletedTopicIds,
  replyDebateSession,
  startDebateSession,
} from './debateClient';

describe('debateClient Socratic fallback', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('requires student name before starting and aligns all 10 topics with Chinese', async () => {
    expect(DEBATE_TOPICS).toHaveLength(10);
    DEBATE_TOPICS.forEach((t) => {
      expect(t.propositionZh.trim().length).toBeGreaterThan(0);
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

  it('enforces at least 2 exchanges and stores all student answers for export', async () => {
    const s1 = await startDebateSession({
      topicId: 'topic_06',
      learnerName: 'Maya',
      stance: 'agree',
      initialReason: 'Elephants still have to be controlled behind the scenes.',
    });
    expect(s1.round_count).toBe(1);
    expect(s1.is_threshold_met).toBe(false);

    const s2 = await replyDebateSession(
      s1.session_id,
      'Sanctuaries can charge higher fees for observation-only tours.',
    );
    expect(s2.round_count).toBe(2);
    expect(s2.is_threshold_met).toBe(false);

    const s3 = await replyDebateSession(
      s2.session_id,
      'Strict certification and government grants can cover veterinary costs.',
    );
    expect(s3.round_count).toBe(3);
    expect(s3.is_threshold_met).toBe(true);
    expect(getCompletedTopicIds()).toContain('topic_06');

    const records = await fetchAllStudentAnswers();
    expect(records).toHaveLength(1);
    expect(records[0].learner_name).toBe('Maya');
    expect(records[0].proposition_zh).toContain('善意無法抹除傷害');

    const csv = buildCsvExport(records);
    expect(csv).toContain('Maya');
    expect(csv).toContain('Elephants still have to be controlled');
  });
});
