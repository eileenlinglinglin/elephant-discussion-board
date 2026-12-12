import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { AuthCredentials } from '../types/discussion';

interface AuthModalProps {
  isOpen: boolean;
  mode: 'supabase' | 'mock';
  joinNotice?: string | null;
  onClose: () => void;
  onSignIn: (creds: AuthCredentials) => Promise<void>;
  onSignUp: (creds: AuthCredentials) => Promise<void>;
}

export function AuthModal({
  isOpen,
  mode,
  joinNotice,
  onClose,
  onSignIn,
  onSignUp,
}: AuthModalProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (isRegister) {
        await onSignUp({ email, password, displayName });
      } else {
        await onSignIn({ email, password });
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : '驗證失敗，請重試');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail: string) => {
    setIsRegister(false);
    setEmail(demoEmail);
    setPassword('password123');
    setError(null);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="帳號登入與註冊"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-stone-900">
            {isRegister ? '註冊學生帳號' : '登入互動討論平台'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉視窗"
            className="cursor-pointer rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {joinNotice && (
          <div className="mt-3 rounded-xl border border-[#C6DACB] bg-[#EDF3EF] p-3 text-xs font-medium text-[#2F4A36]">
            {joinNotice}
          </div>
        )}

        {mode === 'mock' && (
          <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <p className="font-semibold">本機模擬模式測試帳號（密碼皆為 password123）：</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fillDemo('student@demo.edu')}
                className="cursor-pointer rounded-lg bg-white px-2.5 py-1 font-medium text-stone-800 shadow-xs ring-1 ring-amber-300 hover:bg-amber-100"
              >
                帶入學生帳號
              </button>
              <button
                type="button"
                onClick={() => fillDemo('teacher@demo.edu')}
                className="cursor-pointer rounded-lg bg-white px-2.5 py-1 font-medium text-amber-800 shadow-xs ring-1 ring-amber-300 hover:bg-amber-100"
              >
                帶入教師帳號（含管理權限）
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          {isRegister && (
            <div>
              <label className="mb-1 block text-xs font-medium text-stone-700">
                顯示暱稱
              </label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="例如：王小明"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-[#4A6B53] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-stone-700">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-[#4A6B53] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-stone-700">
              密碼
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="至少 6 位字元"
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-[#4A6B53] focus:outline-none"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-red-600">{error}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full cursor-pointer rounded-xl bg-[#4A6B53] py-2.5 text-sm font-semibold text-white transition hover:bg-[#3d5945] disabled:opacity-50"
          >
            {submitting ? '處理中...' : isRegister ? '註冊並登入' : '登入'}
          </button>
        </form>

        <div className="mt-4 text-center text-xs text-stone-500">
          {isRegister ? '已經有帳號？' : '還沒有帳號？'}
          <button
            type="button"
            onClick={() => {
              setIsRegister((prev) => !prev);
              setError(null);
            }}
            className="ml-1 cursor-pointer font-semibold text-[#4A6B53] hover:underline"
          >
            {isRegister ? '改用登入' : '立即註冊'}
          </button>
        </div>
      </div>
    </div>
  );
}
