import { beforeEach, describe, expect, it } from 'vitest';
import { DEBATE_TOPICS } from '../data/topics';
import {
  getCompletedTopicIds,
  replyDebateSession,
  startDebateSession,
} from './debateClient';

describe('debateClient Socratic fallback', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('contains all 10 propositions and enforces at least 2 back-and-forth exchanges', async () => {
    expect(DEBATE_TOPICS).toHaveLength(10);

    // Exchange 1: stance + initial reason -> Follow-up #1
    const s1 = await startDebateSession({
      topicId: 'topic_06',
      learnerName: 'Maya',
      stance: 'agree',
      initialReason: 'Elephants still have to be controlled behind the scenes.',
    });
    expect(s1.round_count).toBe(1);
    expect(s1.is_threshold_met).toBe(false);
    expect(s1.feedback_card).toBeNull();

    // Exchange 2: student replies to Follow-up #1 -> Follow-up #2
    const s2 = await replyDebateSession(
      s1.session_id,
      'Sanctuaries can charge higher fees for observation-only tours.',
    );
    expect(s2.round_count).toBe(2);
    expect(s2.is_threshold_met).toBe(false);

    // Exchange 3: student replies to Follow-up #2 -> threshold met + feedback card
    const s3 = await replyDebateSession(
      s2.session_id,
      'Strict certification and government grants can cover veterinary costs.',
    );
    expect(s3.round_count).toBe(3);
    expect(s3.is_threshold_met).toBe(true);
    expect(s3.feedback_card).not.toBeNull();
    expect(getCompletedTopicIds()).toContain('topic_06');
  });
});
