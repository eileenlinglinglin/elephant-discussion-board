import { Heart, MessageCircle, Pin, Trash2 } from 'lucide-react';
import { TRACK_LABELS } from '../data/curriculum';
import type { Post, Profile } from '../types/discussion';

interface PostCardProps {
  post: Post;
  isSelected: boolean;
  currentUser: Profile | null;
  onSelect: (postId: string) => void;
  onToggleLike: (postId: string) => void;
  onTogglePin: (postId: string) => void;
  onDelete: (postId: string) => void;
}

export function PostCard({
  post,
  isSelected,
  currentUser,
  onSelect,
  onToggleLike,
  onTogglePin,
  onDelete,
}: PostCardProps) {
  const canPin = currentUser?.role === 'teacher';
  const canDelete =
    currentUser?.role === 'teacher' || currentUser?.id === post.authorId;

  return (
    <article
      onClick={() => onSelect(post.id)}
      className={`cursor-pointer rounded-2xl border bg-white p-4 transition ${
        isSelected
          ? 'border-[#4A6B53] ring-2 ring-[#4A6B53]/20'
          : 'border-stone-200 hover:border-stone-300 hover:shadow-xs'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {post.isPinned && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
              <Pin className="h-3 w-3" /> 置頂
            </span>
          )}
          <span className="rounded-full bg-[#EDF3EF] px-2.5 py-0.5 text-xs font-medium text-[#3C5A44]">
            {TRACK_LABELS[post.trackTag]}
          </span>
          {post.sourceRef && (
            <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] text-stone-600">
              {post.sourceRef}
            </span>
          )}
        </div>

        <div
          className="flex items-center gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          {canPin && (
            <button
              type="button"
              onClick={() => onTogglePin(post.id)}
              title={post.isPinned ? '取消置頂' : '教師置頂'}
              className={`cursor-pointer rounded-lg p-1.5 text-xs transition ${
                post.isPinned
                  ? 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                  : 'text-stone-400 hover:bg-stone-100 hover:text-stone-700'
              }`}
            >
              <Pin className="h-4 w-4" />
            </button>
          )}
          {canDelete && (
            <button
              type="button"
              onClick={() => onDelete(post.id)}
              title="刪除貼文"
              className="cursor-pointer rounded-lg p-1.5 text-stone-400 transition hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <h3 className="mt-2.5 text-base font-bold text-stone-900">{post.title}</h3>
      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-stone-600">
        {post.content}
      </p>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-2.5 text-xs text-stone-500">
        <div className="flex items-center gap-2">
          <span className="font-medium text-stone-700">{post.authorName}</span>
          <span
            className={`rounded-md px-1.5 py-0.5 text-[11px] ${
              post.authorRole === 'teacher'
                ? 'bg-amber-50 text-amber-700'
                : 'bg-stone-100 text-stone-600'
            }`}
          >
            {post.authorRole === 'teacher' ? '教師' : '學生'}
          </span>
          <span>·</span>
          <time dateTime={post.createdAt}>
            {new Date(post.createdAt).toLocaleString('zh-TW', {
              month: 'numeric',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </time>
        </div>

        <div
          className="flex items-center gap-3"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => onToggleLike(post.id)}
            aria-label={`按讚 (${post.likesCount})`}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 font-medium transition ${
              post.likedByMe
                ? 'bg-rose-50 text-rose-600'
                : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            <Heart
              className={`h-3.5 w-3.5 ${post.likedByMe ? 'fill-rose-600' : ''}`}
            />
            {post.likesCount}
          </button>
          <span className="inline-flex items-center gap-1 text-stone-600">
            <MessageCircle className="h-3.5 w-3.5" />
            {post.replies.length}
          </span>
        </div>
      </div>
    </article>
  );
}
