import type { TrackFilter } from '../types/discussion';

const VALID_TRACKS: TrackFilter[] = ['all', 'k3_empathy', 'hs_debate', 'material_qa'];

export interface ParsedJoinParams {
  isValidJoin: boolean;
  track?: TrackFilter;
  postId?: string;
}

export function buildJoinUrl(
  baseUrl: string,
  track: TrackFilter,
  postId?: string | null,
): string {
  const url = new URL(baseUrl);
  url.searchParams.set('join', '1');
  if (track !== 'all') {
    url.searchParams.set('track', track);
  } else {
    url.searchParams.delete('track');
  }
  if (postId) {
    url.searchParams.set('post', postId);
  } else {
    url.searchParams.delete('post');
  }
  return url.toString();
}

export function parseJoinUrl(raw: string): ParsedJoinParams {
  try {
    const trimmed = raw.trim();
    if (!trimmed) return { isValidJoin: false };

    const url = trimmed.startsWith('http://') || trimmed.startsWith('https://')
      ? new URL(trimmed)
      : new URL(trimmed, 'https://placeholder.local');

    const joinFlag = url.searchParams.get('join');
    const rawTrack = url.searchParams.get('track') as TrackFilter | null;
    const postId = url.searchParams.get('post') || undefined;

    if (joinFlag !== '1' && !rawTrack && !postId) {
      return { isValidJoin: false };
    }

    const track =
      rawTrack && VALID_TRACKS.includes(rawTrack) ? rawTrack : undefined;

    return {
      isValidJoin: true,
      track,
      postId,
    };
  } catch {
    return { isValidJoin: false };
  }
}
