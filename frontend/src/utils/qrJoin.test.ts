import { describe, expect, it } from 'vitest';
import { buildJoinUrl, parseJoinUrl } from './qrJoin';

describe('qrJoin utilities', () => {
  it('builds and parses join URL with track and post parameters', () => {
    const url = buildJoinUrl('https://example.github.io/board/', 'hs_debate', 'post-3');
    expect(url).toContain('join=1');
    expect(url).toContain('track=hs_debate');
    expect(url).toContain('post=post-3');

    const parsed = parseJoinUrl(url);
    expect(parsed).toEqual({
      isValidJoin: true,
      track: 'hs_debate',
      postId: 'post-3',
    });
  });

  it('ignores invalid track values and rejects unrelated URLs', () => {
    expect(parseJoinUrl('https://example.com/about')).toEqual({
      isValidJoin: false,
    });

    const parsed = parseJoinUrl('https://example.com/?join=1&track=unknown');
    expect(parsed).toEqual({
      isValidJoin: true,
      track: undefined,
      postId: undefined,
    });
  });
});
