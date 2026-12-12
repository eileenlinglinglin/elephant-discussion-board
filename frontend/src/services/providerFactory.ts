import type { DiscussionProvider } from './discussionProvider';
import { MockDiscussionProvider } from './mockProvider';
import { SupabaseDiscussionProvider } from './supabaseProvider';

export function createDiscussionProvider(): DiscussionProvider {
  const url = import.meta.env.VITE_SUPABASE_URL?.trim();
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

  if (url && anonKey) {
    return new SupabaseDiscussionProvider(url, anonKey);
  }
  return new MockDiscussionProvider();
}
