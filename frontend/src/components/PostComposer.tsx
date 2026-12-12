import { useState, type FormEvent } from 'react';
import { Lock, PlusCircle } from 'lucide-react';
import { CURRICULUM_RESOURCES, TRACK_LABELS } from '../data/curriculum';
import type { CreatePostInput, Profile, TrackTag } from '../types/discussion';

interface PostComposerProps {
  user: Profile | null;
  onRequireAuth: () => void;
  onSubmitPost: (input: CreatePostInput) => Promise<void>;
}

export function PostComposer({
  user,
  onRequireAuth,
  onSubmitPost,
}: PostComposerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [trackTag, setTrackTag] = useState<TrackTag>('k3_empathy');
  const [sourceRef, setSourceRef] = useState<string>('04_TheElephantSanctuary');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleOpenClick = () => {
    if (!user) {
      onRequireAuth();
      return;
    }
    setIsOpen((prev) => !prev);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!title.trim() || !content.trim()) {
      setError('請填寫討論標題與內容。');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitPost({
        trackTag,
        title: title.trim(),
        content: content.trim(),
        sourceRef: sourceRef || null,
      });
      setTitle('');
      setContent('');
      setIsOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : '發起討論失敗');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-stone-900">參與課堂討論</h2>
          <p className="text-xs text-stone-500">
            {user
              ? '分享您對大象保護教材的觀察、提問或反思。'
              : '須先使用帳號密碼登入，才能發起新討論與回覆。'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenClick}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#4A6B53] px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-[#3d5945]"
        >
          {user ? (
            <>
              <PlusCircle className="h-4 w-4" />
              {isOpen ? '收合表單' : '發起新討論'}
            </>
          ) : (
            <>
              <Lock className="h-4 w-4" />
              登入後發文
            </>
          )}
        </button>
      </div>

      {isOpen && user && (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3 border-t border-stone-100 pt-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-stone-700">
                討論分類
              </label>
              <select
                value={trackTag}
                onChange={(e) => setTrackTag(e.target.value as TrackTag)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 focus:border-[#4A6B53] focus:outline-none"
              >
                {(Object.keys(TRACK_LABELS) as TrackTag[]).map((key) => (
                  <option key={key} value={key}>
                    {TRACK_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-stone-700">
                關聯參考教材
              </label>
              <select
                value={sourceRef}
                onChange={(e) => setSourceRef(e.target.value)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 focus:border-[#4A6B53] focus:outline-none"
              >
                {CURRICULUM_RESOURCES.map((res) => (
                  <option key={res.id} value={res.folderCode}>
                    {res.title}
                  </option>
                ))}
                <option value="">一般自由討論（無指定教材）</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-stone-700">
              討論標題
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="例如：為什麼大象不適合在馬戲團表演？"
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-[#4A6B53] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-stone-700">
              討論內容
            </label>
            <textarea
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="寫下您的觀察、同理心反思或想和同學思辨的問題..."
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-[#4A6B53] focus:outline-none"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-red-600">{error}</p>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="cursor-pointer rounded-xl px-4 py-2 text-sm font-medium text-stone-600 hover:bg-stone-100"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="cursor-pointer rounded-xl bg-[#4A6B53] px-5 py-2 text-sm font-semibold text-white hover:bg-[#3d5945] disabled:opacity-50"
            >
              {submitting ? '發布中...' : '發布討論'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
