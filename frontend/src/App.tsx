import { useCallback, useEffect, useMemo, useState } from 'react';
import { Bot, MessagesSquare } from 'lucide-react';
import { AuthModal } from './components/AuthModal';
import { CurriculumGuideCard } from './components/CurriculumGuideCard';
import { GuidedDialoguePanel } from './components/GuidedDialoguePanel';
import { HeaderBar } from './components/HeaderBar';
import { JoinQrModal } from './components/JoinQrModal';
import { PostCard } from './components/PostCard';
import { PostComposer } from './components/PostComposer';
import { ThreadDetailPanel } from './components/ThreadDetailPanel';
import { createDiscussionProvider } from './services/providerFactory';
import { parseJoinUrl, type ParsedJoinParams } from './utils/qrJoin';
import type {
  AuthCredentials,
  CreatePostInput,
  Post,
  Profile,
  TrackFilter,
} from './types/discussion';

export function App() {
  const provider = useMemo(() => createDiscussionProvider(), []);

  const [user, setUser] = useState<Profile | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [activeTab, setActiveTab] = useState<'dialogue' | 'board'>('dialogue');
  const [activeFilter, setActiveFilter] = useState<TrackFilter>('all');
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [qrJoinNotice, setQrJoinNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const applyJoinParams = useCallback(
    (params: ParsedJoinParams, currentUser: Profile | null) => {
      if (!params.isValidJoin) return;
      if (params.track) {
        setActiveFilter(params.track);
      }
      if (params.postId) {
        setSelectedPostId(params.postId);
      }
      if (!currentUser) {
        setQrJoinNotice('已透過 QR Code 加入課堂討論！請登入或註冊帳號即可開始發言與回覆。');
        setAuthModalOpen(true);
      }
    },
    [],
  );

  const loadData = useCallback(async () => {
    try {
      const [currentUser, loadedPosts] = await Promise.all([
        provider.getCurrentUser(),
        provider.listPosts(),
      ]);
      setUser(currentUser);
      setPosts(loadedPosts);
      setSelectedPostId((prev) => {
        if (prev && loadedPosts.some((p) => p.id === prev)) return prev;
        return loadedPosts[0]?.id ?? null;
      });
      return currentUser;
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : '載入資料失敗');
      return null;
    } finally {
      setLoading(false);
    }
  }, [provider]);

  useEffect(() => {
    void loadData().then((currentUser) => {
      const parsed = parseJoinUrl(window.location.href);
      if (parsed.isValidJoin) {
        applyJoinParams(parsed, currentUser);
      }
    });
    const unsubscribe = provider.subscribeChanges(() => {
      void loadData();
    });
    return unsubscribe;
  }, [applyJoinParams, loadData, provider]);

  const filteredPosts = useMemo(() => {
    if (activeFilter === 'all') return posts;
    return posts.filter((p) => p.trackTag === activeFilter);
  }, [activeFilter, posts]);

  const selectedPost = useMemo(
    () => posts.find((p) => p.id === selectedPostId) ?? null,
    [posts, selectedPostId],
  );

  const handleSignIn = async (creds: AuthCredentials) => {
    const profile = await provider.signIn(creds);
    setUser(profile);
    await loadData();
  };

  const handleSignUp = async (creds: AuthCredentials) => {
    const profile = await provider.signUp(creds);
    setUser(profile);
    await loadData();
  };

  const handleSignOut = async () => {
    await provider.signOut();
    setUser(null);
    await loadData();
  };

  const handleCreatePost = async (input: CreatePostInput) => {
    const created = await provider.createPost(input);
    await loadData();
    setSelectedPostId(created.id);
  };

  const handleToggleLike = async (postId: string) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    await provider.toggleLike(postId);
    await loadData();
  };

  const handleTogglePin = async (postId: string) => {
    await provider.togglePin(postId);
    await loadData();
  };

  const handleDeletePost = async (postId: string) => {
    await provider.deletePost(postId);
    await loadData();
  };

  const handleAddReply = async (postId: string, content: string) => {
    await provider.addReply(postId, content);
    await loadData();
  };

  const handleDeleteReply = async (postId: string, replyId: string) => {
    await provider.deleteReply(postId, replyId);
    await loadData();
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-stone-800">
      <HeaderBar
        mode={provider.mode}
        user={user}
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        onOpenQr={() => setQrModalOpen(true)}
        onOpenAuth={() => {
          setQrJoinNotice(null);
          setAuthModalOpen(true);
        }}
        onSignOut={handleSignOut}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {errorBanner && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorBanner}
          </div>
        )}

        <div className="mb-5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('dialogue')}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === 'dialogue'
                ? 'bg-[#4A6B53] text-white shadow-xs'
                : 'bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-stone-100'
            }`}
          >
            <Bot className="h-4 w-4" />
            引導式對話學習（至少追問兩題）
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('board')}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === 'board'
                ? 'bg-[#4A6B53] text-white shadow-xs'
                : 'bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-stone-100'
            }`}
          >
            <MessagesSquare className="h-4 w-4" />
            課堂討論版
          </button>
        </div>

        {activeTab === 'dialogue' ? (
          <GuidedDialoguePanel currentUser={user} />
        ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7 xl:col-span-8">
            <CurriculumGuideCard />

            <PostComposer
              user={user}
              onRequireAuth={() => setAuthModalOpen(true)}
              onSubmitPost={handleCreatePost}
            />

            <section aria-label="討論串列表" className="space-y-3">
              {loading ? (
                <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">
                  正在載入討論資料...
                </div>
              ) : filteredPosts.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-sm text-stone-500">
                  此分類目前尚無討論，歡迎登入後發起第一則討論！
                </div>
              ) : (
                filteredPosts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    isSelected={post.id === selectedPostId}
                    currentUser={user}
                    onSelect={setSelectedPostId}
                    onToggleLike={handleToggleLike}
                    onTogglePin={handleTogglePin}
                    onDelete={handleDeletePost}
                  />
                ))
              )}
            </section>
          </div>

          <div className="lg:col-span-5 xl:col-span-4">
            <ThreadDetailPanel
              post={selectedPost}
              currentUser={user}
              onRequireAuth={() => setAuthModalOpen(true)}
              onToggleLike={handleToggleLike}
              onAddReply={handleAddReply}
              onDeleteReply={handleDeleteReply}
            />
          </div>
        </div>
        )}
      </main>

      <AuthModal
        isOpen={authModalOpen}
        mode={provider.mode}
        joinNotice={qrJoinNotice}
        onClose={() => setAuthModalOpen(false)}
        onSignIn={handleSignIn}
        onSignUp={handleSignUp}
      />

      <JoinQrModal
        isOpen={qrModalOpen}
        activeFilter={activeFilter}
        selectedPostId={selectedPostId}
        onClose={() => setQrModalOpen(false)}
        onJoinDetected={(params) => applyJoinParams(params, user)}
      />
    </div>
  );
}

export default App;
