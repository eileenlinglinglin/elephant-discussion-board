import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  AuthCredentials,
  CreatePostInput,
  Post,
  Profile,
  TrackTag,
  UserRole,
} from '../types/discussion';
import type { DiscussionProvider, UnsubscribeFn } from './discussionProvider';

interface DbProfileRow {
  id: string;
  display_name: string;
  role: UserRole;
}

interface DbReplyRow {
  id: string;
  post_id: string;
  author_id: string;
  content: string;
  created_at: string;
  profiles: DbProfileRow | null;
}

interface DbPostRow {
  id: string;
  author_id: string;
  track_tag: TrackTag;
  title: string;
  content: string;
  source_ref: string | null;
  is_pinned: boolean;
  created_at: string;
  profiles: DbProfileRow | null;
  replies: DbReplyRow[];
  post_likes: Array<{ user_id: string }>;
}

export class SupabaseDiscussionProvider implements DiscussionProvider {
  readonly mode = 'supabase' as const;
  private client: SupabaseClient;

  constructor(supabaseUrl: string, supabaseAnonKey: string) {
    this.client = createClient(supabaseUrl, supabaseAnonKey);
  }

  private async fetchProfile(userId: string): Promise<Profile | null> {
    const { data, error } = await this.client
      .from('profiles')
      .select('id, display_name, role')
      .eq('id', userId)
      .single();

    if (error || !data) return null;
    return {
      id: data.id,
      displayName: data.display_name,
      role: data.role as UserRole,
    };
  }

  async getCurrentUser(): Promise<Profile | null> {
    const { data } = await this.client.auth.getUser();
    if (!data.user) return null;
    return this.fetchProfile(data.user.id);
  }

  async signIn(credentials: AuthCredentials): Promise<Profile> {
    const { data, error } = await this.client.auth.signInWithPassword({
      email: credentials.email.trim(),
      password: credentials.password,
    });
    if (error || !data.user) {
      throw new Error(error?.message || '登入失敗，請確認帳號密碼。');
    }
    const profile = await this.fetchProfile(data.user.id);
    if (!profile) {
      throw new Error('找不到對應的使用者資料表紀錄。');
    }
    return profile;
  }

  async signUp(credentials: AuthCredentials): Promise<Profile> {
    const { data, error } = await this.client.auth.signUp({
      email: credentials.email.trim(),
      password: credentials.password,
      options: {
        data: {
          display_name:
            credentials.displayName?.trim() || credentials.email.split('@')[0],
        },
      },
    });
    if (error || !data.user) {
      throw new Error(error?.message || '註冊失敗。');
    }
    const profile = await this.fetchProfile(data.user.id);
    return (
      profile || {
        id: data.user.id,
        displayName:
          credentials.displayName?.trim() || credentials.email.split('@')[0],
        role: 'student',
      }
    );
  }

  async signOut(): Promise<void> {
    await this.client.auth.signOut();
  }

  async listPosts(): Promise<Post[]> {
    const currentUser = await this.getCurrentUser();
    const { data, error } = await this.client
      .from('posts')
      .select(
        `
        id, author_id, track_tag, title, content, source_ref, is_pinned, created_at,
        profiles (id, display_name, role),
        replies (
          id, post_id, author_id, content, created_at,
          profiles (id, display_name, role)
        ),
        post_likes (user_id)
      `,
      )
      .order('is_pinned', { ascending: false })
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`無法載入討論貼文：${error.message}`);
    }

    const rows = (data || []) as unknown as DbPostRow[];
    return rows.map((row) => {
      const likes = row.post_likes || [];
      const replies = (row.replies || [])
        .slice()
        .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
        .map((r) => ({
          id: r.id,
          postId: r.post_id,
          authorId: r.author_id,
          authorName: r.profiles?.display_name || '學習者',
          authorRole: (r.profiles?.role || 'student') as UserRole,
          content: r.content,
          createdAt: r.created_at,
        }));

      return {
        id: row.id,
        authorId: row.author_id,
        authorName: row.profiles?.display_name || '學習者',
        authorRole: (row.profiles?.role || 'student') as UserRole,
        trackTag: row.track_tag,
        title: row.title,
        content: row.content,
        sourceRef: row.source_ref,
        isPinned: row.is_pinned,
        likesCount: likes.length,
        likedByMe: currentUser
          ? likes.some((l) => l.user_id === currentUser.id)
          : false,
        replies,
        createdAt: row.created_at,
      };
    });
  }

  async createPost(input: CreatePostInput): Promise<Post> {
    const user = await this.getCurrentUser();
    if (!user) throw new Error('請先登入帳號後再發起討論。');

    const { data, error } = await this.client
      .from('posts')
      .insert({
        author_id: user.id,
        track_tag: input.trackTag,
        title: input.title.trim(),
        content: input.content.trim(),
        source_ref: input.sourceRef,
      })
      .select('id, created_at')
      .single();

    if (error || !data) {
      throw new Error(`發起討論失敗：${error?.message}`);
    }

    return {
      id: data.id,
      authorId: user.id,
      authorName: user.displayName,
      authorRole: user.role,
      trackTag: input.trackTag,
      title: input.title.trim(),
      content: input.content.trim(),
      sourceRef: input.sourceRef,
      isPinned: false,
      likesCount: 0,
      likedByMe: false,
      replies: [],
      createdAt: data.created_at,
    };
  }

  async addReply(postId: string, content: string): Promise<void> {
    const user = await this.getCurrentUser();
    if (!user) throw new Error('請先登入帳號後再送出回覆。');

    const { error } = await this.client.from('replies').insert({
      post_id: postId,
      author_id: user.id,
      content: content.trim(),
    });
    if (error) {
      throw new Error(`回覆失敗：${error.message}`);
    }
  }

  async toggleLike(postId: string): Promise<void> {
    const user = await this.getCurrentUser();
    if (!user) throw new Error('請先登入帳號後再按讚。');

    const { data: existing } = await this.client
      .from('post_likes')
      .select('post_id')
      .eq('post_id', postId)
      .eq('user_id', user.id)
      .maybeSingle();

    if (existing) {
      const { error } = await this.client
        .from('post_likes')
        .delete()
        .eq('post_id', postId)
        .eq('user_id', user.id);
      if (error) throw new Error(`取消按讚失敗：${error.message}`);
    } else {
      const { error } = await this.client
        .from('post_likes')
        .insert({ post_id: postId, user_id: user.id });
      if (error) throw new Error(`按讚失敗：${error.message}`);
    }
  }

  async togglePin(postId: string): Promise<void> {
    const user = await this.getCurrentUser();
    if (!user || user.role !== 'teacher') {
      throw new Error('只有教師帳號可以置頂或取消置頂貼文。');
    }
    const { data: current } = await this.client
      .from('posts')
      .select('is_pinned')
      .eq('id', postId)
      .single();
    if (!current) return;

    const { error } = await this.client
      .from('posts')
      .update({ is_pinned: !current.is_pinned })
      .eq('id', postId);
    if (error) throw new Error(`更新置頂狀態失敗：${error.message}`);
  }

  async deletePost(postId: string): Promise<void> {
    const { error } = await this.client.from('posts').delete().eq('id', postId);
    if (error) throw new Error(`刪除貼文失敗：${error.message}`);
  }

  async deleteReply(_postId: string, replyId: string): Promise<void> {
    const { error } = await this.client.from('replies').delete().eq('id', replyId);
    if (error) throw new Error(`刪除回覆失敗：${error.message}`);
  }

  subscribeChanges(onUpdate: () => void): UnsubscribeFn {
    const channel = this.client
      .channel('public:discussion_board')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, onUpdate)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'replies' }, onUpdate)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'post_likes' }, onUpdate)
      .subscribe();

    return () => {
      void this.client.removeChannel(channel);
    };
  }
}
