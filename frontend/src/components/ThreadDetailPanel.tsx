import { useState, type FormEvent } from 'react';
import { Heart, Lock, MessageSquare, Send, Trash2 } from 'lucide-react';
import { TRACK_LABELS } from '../data/curriculum';
import type { Post, Profile } from '../types/discussion';

interface ThreadDetailPanelProps {
  post: Post | null;
  currentUser: Profile | null;
  onRequireAuth: () => void;
  onToggleLike: (postId: string) => void;
  onAddReply: (postId: string, content: string) => Promise<void>;
  onDeleteReply: (postId: string, replyId: string) => Promise<void>;
}

export function ThreadDetailPanel({
  post,
  currentUser,
  onRequireAuth,
  onToggleLike,
  onAddReply,
  onDeleteReply,
}: ThreadDetailPanelProps) {
  const [replyText, setReplyText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!post) {
    return (
      <aside className="flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white/60 p-6 text-center text-stone-500">
        <MessageSquare className="mb-2 h-8 w-8 text-stone-400" />
        <p className="text-sm font-medium">請從左側選擇一則討論串</p>
        <p className="mt-1 text-xs">可查看完整內容與同學／老師的回覆</p>
      </aside>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    const trimmed = replyText.trim();
    if (!trimmed) {
      setError('回覆內容不可為空白。');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await onAddReply(post.id, trimmed);
      setReplyText('');
    } catch (err) {
      setError(err instanceof Error ? err.message : '送出回覆失敗');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <aside className="flex flex-col rounded-2xl border border-stone-200 bg-white p-5 shadow-xs lg:sticky lg:top-20">
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-full bg-[#EDF3EF] px-2.5 py-0.5 text-xs font-medium text-[#3C5A44]">
          {TRACK_LABELS[post.trackTag]}
        </span>
        <button
          type="button"
          onClick={() => onToggleLike(post.id)}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
            post.likedByMe
              ? 'bg-rose-50 text-rose-600'
              : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
          }`}
        >
          <Heart className={`h-3.5 w-3.5 ${post.likedByMe ? 'fill-rose-600' : ''}`} />
          支持 ({post.likesCount})
        </button>
      </div>

      <h2 className="mt-3 text-lg font-bold text-stone-900">{post.title}</h2>
      <div className="mt-1 text-xs text-stone-500">
        {post.authorName}（{post.authorRole === 'teacher' ? '教師' : '學生'}）
      </div>

      <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-stone-700">
        {post.content}
      </p>

      <div className="mt-5 border-t border-stone-100 pt-4">
        <h3 className="text-xs font-bold tracking-wide text-stone-500 uppercase">
          討論回覆（{post.replies.length}）
        </h3>

        <div className="mt-3 max-h-72 space-y-2.5 overflow-y-auto pr-1">
          {post.replies.length === 0 ? (
            <p className="rounded-xl bg-stone-50 p-3 text-xs text-stone-500">
              目前還沒有回覆，歡迎登入後搶先分享您的想法！
            </p>
          ) : (
            post.replies.map((reply) => {
              const canDelete =
                currentUser?.role === 'teacher' ||
                currentUser?.id === reply.authorId;

              return (
                <div
                  key={reply.id}
                  className="rounded-xl border border-stone-100 bg-[#FAF8F4] p-3"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-stone-800">
                        {reply.authorName}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] ${
                          reply.authorRole === 'teacher'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-stone-200/70 text-stone-600'
                        }`}
                      >
                        {reply.authorRole === 'teacher' ? '教師' : '學生'}
                      </span>
                    </div>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => onDeleteReply(post.id, reply.id)}
                        title="刪除回覆"
                        className="cursor-pointer rounded p-1 text-stone-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <p className="mt-1.5 whitespace-pre-wrap text-sm text-stone-700">
                    {reply.content}
                  </p>
                </div>
              );
            })
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-2">
          {currentUser ? (
            <>
              <textarea
                rows={2}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="輸入您的回覆..."
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-[#4A6B53] focus:outline-none"
              />
              {error && <p className="text-xs text-red-600">{error}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#4A6B53] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#3d5945] disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                {submitting ? '送出中...' : '送出回覆'}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onRequireAuth}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-800 transition hover:bg-amber-100"
            >
              <Lock className="h-4 w-4" />
              請先登入帳號後再回覆
            </button>
          )}
        </form>
      </div>
    </aside>
  );
}
