import type {
  AuthCredentials,
  CreatePostInput,
  Post,
  Profile,
} from '../types/discussion';

export type UnsubscribeFn = () => void;

export interface DiscussionProvider {
  readonly mode: 'supabase' | 'mock';
  getCurrentUser(): Promise<Profile | null>;
  signIn(credentials: AuthCredentials): Promise<Profile>;
  signUp(credentials: AuthCredentials): Promise<Profile>;
  signOut(): Promise<void>;
  listPosts(): Promise<Post[]>;
  createPost(input: CreatePostInput): Promise<Post>;
  addReply(postId: string, content: string): Promise<void>;
  toggleLike(postId: string): Promise<void>;
  togglePin(postId: string): Promise<void>;
  deletePost(postId: string): Promise<void>;
  deleteReply(postId: string, replyId: string): Promise<void>;
  subscribeChanges(onUpdate: () => void): UnsubscribeFn;
}
