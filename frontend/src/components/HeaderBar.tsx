import { LogIn, LogOut, MessageSquareHeart, QrCode, ShieldCheck, User } from 'lucide-react';
import type { Profile, TrackFilter } from '../types/discussion';

interface HeaderBarProps {
  mode: 'supabase' | 'mock';
  user: Profile | null;
  activeFilter: TrackFilter;
  onFilterChange: (filter: TrackFilter) => void;
  onOpenQr: () => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
}

const FILTERS: Array<{ value: TrackFilter; label: string }> = [
  { value: 'all', label: '全部討論' },
  { value: 'k3_empathy', label: 'K-3 同理心' },
  { value: 'hs_debate', label: '議題思辨' },
  { value: 'material_qa', label: '教材提問' },
];

export function HeaderBar({
  mode,
  user,
  activeFilter,
  onFilterChange,
  onOpenQr,
  onOpenAuth,
  onSignOut,
}: HeaderBarProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-stone-200/80 bg-[#FAF8F4]/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#4A6B53] text-white shadow-sm">
            <MessageSquareHeart className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-stone-900 sm:text-lg">
              大象保護與人道教育｜互動討論平台
            </h1>
            <div className="flex items-center gap-2 text-xs text-stone-500">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium ${
                  mode === 'supabase'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {mode === 'supabase' ? 'Supabase 雲端即時連線' : '本機模擬模式（可即時體驗）'}
              </span>
            </div>
          </div>
        </div>

        <nav aria-label="討論分類篩選" className="order-3 flex w-full flex-wrap gap-1.5 lg:order-2 lg:w-auto">
          {FILTERS.map((item) => {
            const isActive = activeFilter === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => onFilterChange(item.value)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-[#4A6B53] text-white shadow-sm'
                    : 'bg-white text-stone-600 ring-1 ring-stone-200 hover:bg-stone-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="order-2 flex items-center gap-2 lg:order-3">
          <button
            type="button"
            onClick={onOpenQr}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-sm font-medium text-stone-700 shadow-xs ring-1 ring-stone-200 transition hover:bg-stone-100"
          >
            <QrCode className="h-4 w-4 text-[#4A6B53]" />
            <span className="hidden sm:inline">QR Code 加入</span>
          </button>
          {user ? (
            <div className="flex items-center gap-2 rounded-full bg-white px-3 py-1.5 shadow-xs ring-1 ring-stone-200">
              {user.role === 'teacher' ? (
                <ShieldCheck className="h-4 w-4 text-amber-600" />
              ) : (
                <User className="h-4 w-4 text-[#4A6B53]" />
              )}
              <span className="text-sm font-medium text-stone-800">
                {user.displayName}
              </span>
              <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs text-stone-600">
                {user.role === 'teacher' ? '教師' : '學生'}
              </span>
              <button
                type="button"
                onClick={onSignOut}
                title="登出"
                className="ml-1 cursor-pointer rounded-full p-1 text-stone-500 transition hover:bg-stone-100 hover:text-stone-800"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-amber-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-amber-700"
            >
              <LogIn className="h-4 w-4" />
              登入 / 註冊參與討論
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
