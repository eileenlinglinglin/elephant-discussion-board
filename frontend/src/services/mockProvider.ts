import type {
  AuthCredentials,
  CreatePostInput,
  Post,
  Profile,
  Reply,
} from '../types/discussion';
import type { DiscussionProvider, UnsubscribeFn } from './discussionProvider';

const STORAGE_KEYS = {
  posts: 'ewdb_mock_posts_v1',
  session: 'ewdb_mock_session_v1',
  users: 'ewdb_mock_users_v1',
};

interface MockUserRecord {
  profile: Profile;
  email: string;
  password: string;
}

const DEFAULT_USERS: MockUserRecord[] = [
  {
    email: 'teacher@demo.edu',
    password: 'password123',
    profile: { id: 'teacher-1', displayName: '林老師（人道教育）', role: 'teacher' },
  },
  {
    email: 'student@demo.edu',
    password: 'password123',
    profile: { id: 'student-1', displayName: '小象同學', role: 'student' },
  },
];

const INITIAL_POSTS: Array<Omit<Post, 'likedByMe'> & { likedUserIds: string[] }> = [
  {
    id: 'post-1',
    authorId: 'teacher-1',
    authorName: '林老師（人道教育）',
    authorRole: 'teacher',
    trackTag: 'k3_empathy',
    title: '【置頂公告】歡迎來到大象保護與人道教育互動討論版！',
    content:
      '請同學先閱讀上方的教材導讀卡片（The Elephant Sanctuary、TeachKind 與 World Animal Protection），選擇一個主題發起討論，或點擊右側回覆同學的想法。',
    sourceRef: '04_TheElephantSanctuary',
    isPinned: true,
    likesCount: 5,
    likedUserIds: ['student-1'],
    createdAt: '2026-12-12T08:00:00.000Z',
    replies: [
      {
        id: 'reply-1',
        postId: 'post-1',
        authorId: 'student-1',
        authorName: '小象同學',
        authorRole: 'student',
        content: '老師好！我已經看完 K-3 大象庇護所的介紹，很驚訝原來退休大象需要這麼大的自然棲地來復健。',
        createdAt: '2026-12-12T08:15:00.000Z',
      },
    ],
  },
  {
    id: 'post-2',
    authorId: 'student-1',
    authorName: '小象同學',
    authorRole: 'student',
    trackTag: 'k3_empathy',
    title: '大象在庇護所和馬戲團的生活有什麼不同？',
    content:
      '讀完 K-3 教案和 Share the World 學習單後，我發現馬戲團的大象常常被鍊住、被迫學習違反天性的特技；但在庇護所裡，牠們可以自由社交、在泥巴裡洗澡。如果換作是我們，一定也希望生活在自由友善的環境！',
    sourceRef: '05_TeachKind_ShareTheWorld',
    isPinned: false,
    likesCount: 3,
    likedUserIds: [],
    createdAt: '2026-12-12T09:10:00.000Z',
    replies: [],
  },
  {
    id: 'post-3',
    authorId: 'teacher-1',
    authorName: '林老師（人道教育）',
    authorRole: 'teacher',
    trackTag: 'hs_debate',
    title: '【議題思辨】觀光業「騎乘大象」的人道替代方案有哪些？',
    content:
      'World Animal Protection 的專題報告指出，觀光騎乘背後往往伴隨殘酷的「馴象（Phajaan）」過程。若要推動「不騎乘、純觀察」的大象友善旅遊，當地象夫、旅遊業者與觀光客各自可以扮演什麼角色？',
    sourceRef: '06_WorldAnimalProtection',
    isPinned: false,
    likesCount: 4,
    likedUserIds: ['teacher-1'],
    createdAt: '2026-12-12T10:00:00.000Z',
    replies: [
      {
        id: 'reply-2',
        postId: 'post-3',
        authorId: 'student-1',
        authorName: '小象同學',
        authorRole: 'student',
        content: '我覺得觀光客拒買騎乘行程、改選擇有動物福利認證的庇護所觀察行程，能直接改變市場需求！',
        createdAt: '2026-12-12T10:25:00.000Z',
      },
    ],
  },
];

type StoredPost = Omit<Post, 'likedByMe'> & { likedUserIds: string[] };

const CHANNEL_NAME = 'ewdb_mock_realtime';

export class MockDiscussionProvider implements DiscussionProvider {
  readonly mode = 'mock' as const;
  private listeners = new Set<() => void>();
  private channel: BroadcastChannel | null = null;

  constructor() {
    if (typeof BroadcastChannel !== 'undefined') {
      this.channel = new BroadcastChannel(CHANNEL_NAME);
      this.channel.onmessage = () => this.notifyLocal();
    }
    this.ensureSeeded();
  }

  private ensureSeeded(): void {
    if (!localStorage.getItem(STORAGE_KEYS.users)) {
      localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(DEFAULT_USERS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.posts)) {
      localStorage.setItem(STORAGE_KEYS.posts, JSON.stringify(INITIAL_POSTS));
    }
  }

  private getUsers(): MockUserRecord[] {
    this.ensureSeeded();
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.users) || '[]') as MockUserRecord[];
  }

  private getStoredPosts(): StoredPost[] {
    this.ensureSeeded();
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.posts) || '[]') as StoredPost[];
  }

  private saveStoredPosts(posts: StoredPost[]): void {
    localStorage.setItem(STORAGE_KEYS.posts, JSON.stringify(posts));
    this.notifyAll();
  }

  private notifyLocal(): void {
    this.listeners.forEach((cb) => cb());
  }

  private notifyAll(): void {
    this.notifyLocal();
    this.channel?.postMessage({ type: 'sync', ts: Date.now() });
  }

  async getCurrentUser(): Promise<Profile | null> {
    const raw = localStorage.getItem(STORAGE_KEYS.session);
    return raw ? (JSON.parse(raw) as Profile) : null;
  }

  async signIn(credentials: AuthCredentials): Promise<Profile> {
    const email = credentials.email.trim().toLowerCase();
    const user = this.getUsers().find(
      (u) => u.email.toLowerCase() === email && u.password === credentials.password,
    );
    if (!user) {
      throw new Error('帳號或密碼錯誤，請重新確認（可直接使用測試帳號）。');
    }
    localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(user.profile));
    this.notifyLocal();
    return user.profile;
  }

  async signUp(credentials: AuthCredentials): Promise<Profile> {
    const email = credentials.email.trim().toLowerCase();
    const users = this.getUsers();
    if (users.some((u) => u.email.toLowerCase() === email)) {
      throw new Error('此 Email 已經註冊，請直接登入。');
    }
    const profile: Profile = {
      id: `student-${Date.now()}`,
      displayName: credentials.displayName?.trim() || email.split('@')[0],
      role: 'student',
    };
    users.push({ email, password: credentials.password, profile });
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
    localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(profile));
    this.notifyLocal();
    return profile;
  }

  async signOut(): Promise<void> {
    localStorage.removeItem(STORAGE_KEYS.session);
    this.notifyLocal();
  }

  async listPosts(): Promise<Post[]> {
    const currentUser = await this.getCurrentUser();
    const posts = this.getStoredPosts();
    return posts
      .map((p) => ({
        id: p.id,
        authorId: p.authorId,
        authorName: p.authorName,
        authorRole: p.authorRole,
        trackTag: p.trackTag,
        title: p.title,
        content: p.content,
        sourceRef: p.sourceRef,
        isPinned: p.isPinned,
        likesCount: p.likedUserIds.length,
        likedByMe: currentUser ? p.likedUserIds.includes(currentUser.id) : false,
        replies: p.replies,
        createdAt: p.createdAt,
      }))
      .sort((a, b) => {
        if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }

  private async requireUser(): Promise<Profile> {
    const user = await this.getCurrentUser();
    if (!user) {
      throw new Error('請先登入帳號後再進行操作。');
    }
    return user;
  }

  async createPost(input: CreatePostInput): Promise<Post> {
    const user = await this.requireUser();
    const title = input.title.trim();
    const content = input.content.trim();
    if (!title || !content) {
      throw new Error('標題與討論內容不可為空白。');
    }

    const newPost: StoredPost = {
      id: `post-${Date.now()}`,
      authorId: user.id,
      authorName: user.displayName,
      authorRole: user.role,
      trackTag: input.trackTag,
      title,
      content,
      sourceRef: input.sourceRef,
      isPinned: false,
      likesCount: 0,
      likedUserIds: [],
      replies: [],
      createdAt: new Date().toISOString(),
    };

    const posts = this.getStoredPosts();
    posts.unshift(newPost);
    this.saveStoredPosts(posts);

    return { ...newPost, likedByMe: false };
  }

  async addReply(postId: string, content: string): Promise<void> {
    const user = await this.requireUser();
    const trimmed = content.trim();
    if (!trimmed) {
      throw new Error('回覆內容不可為空白。');
    }

    const posts = this.getStoredPosts();
    const target = posts.find((p) => p.id === postId);
    if (!target) {
      throw new Error('找不到該討論貼文。');
    }

    const reply: Reply = {
      id: `reply-${Date.now()}`,
      postId,
      authorId: user.id,
      authorName: user.displayName,
      authorRole: user.role,
      content: trimmed,
      createdAt: new Date().toISOString(),
    };
    target.replies.push(reply);
    this.saveStoredPosts(posts);
  }

  async toggleLike(postId: string): Promise<void> {
    const user = await this.requireUser();
    const posts = this.getStoredPosts();
    const target = posts.find((p) => p.id === postId);
    if (!target) return;

    const idx = target.likedUserIds.indexOf(user.id);
    if (idx >= 0) {
      target.likedUserIds.splice(idx, 1);
    } else {
      target.likedUserIds.push(user.id);
    }
    target.likesCount = target.likedUserIds.length;
    this.saveStoredPosts(posts);
  }

  async togglePin(postId: string): Promise<void> {
    const user = await this.requireUser();
    if (user.role !== 'teacher') {
      throw new Error('只有教師帳號可以置頂或取消置頂貼文。');
    }
    const posts = this.getStoredPosts();
    const target = posts.find((p) => p.id === postId);
    if (!target) return;
    target.isPinned = !target.isPinned;
    this.saveStoredPosts(posts);
  }

  async deletePost(postId: string): Promise<void> {
    const user = await this.requireUser();
    const posts = this.getStoredPosts();
    const target = posts.find((p) => p.id === postId);
    if (!target) return;

    if (user.role !== 'teacher' && target.authorId !== user.id) {
      throw new Error('您沒有權限刪除此貼文。');
    }
    this.saveStoredPosts(posts.filter((p) => p.id !== postId));
  }

  async deleteReply(postId: string, replyId: string): Promise<void> {
    const user = await this.requireUser();
    const posts = this.getStoredPosts();
    const target = posts.find((p) => p.id === postId);
    if (!target) return;

    const reply = target.replies.find((r) => r.id === replyId);
    if (!reply) return;

    if (user.role !== 'teacher' && reply.authorId !== user.id) {
      throw new Error('您沒有權限刪除此回覆。');
    }
    target.replies = target.replies.filter((r) => r.id !== replyId);
    this.saveStoredPosts(posts);
  }

  subscribeChanges(onUpdate: () => void): UnsubscribeFn {
    this.listeners.add(onUpdate);
    return () => {
      this.listeners.delete(onUpdate);
    };
  }
}
