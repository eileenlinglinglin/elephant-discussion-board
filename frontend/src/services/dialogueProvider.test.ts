import { describe, expect, it } from 'vitest';
import {
  fetchLearningUnits,
  startGuidedDialogue,
  submitDialogueAnswer,
} from './dialogueProvider';

describe('dialogueProvider fallback engine', () => {
  it('enforces at least two follow-up questions after the initial answer', async () => {
    const units = await fetchLearningUnits();
    expect(units.length).toBe(3);

    const s0 = await startGuidedDialogue(units[0].id, '測試同學');
    expect(s0.followup_count).toBe(0);
    expect(s0.is_completed).toBe(false);

    // 回答第 1 題 -> 必須追問第 1 題
    const s1 = await submitDialogueAnswer(s0.session_id, '牠想自由奔跑');
    expect(s1.followup_count).toBe(1);
    expect(s1.is_completed).toBe(false);

    // 回答第 1 個追問 -> 必須追問第 2 題
    const s2 = await submitDialogueAnswer(s1.session_id, '大象需要同伴');
    expect(s2.followup_count).toBe(2);
    expect(s2.is_completed).toBe(false);

    // 回答第 2 個追問 -> 完成學習並產生總結
    const s3 = await submitDialogueAnswer(s2.session_id, '拒絕看動物表演');
    expect(s3.is_completed).toBe(true);
    expect(s3.summary_feedback).toContain('恭喜你完成了');
  });
});
