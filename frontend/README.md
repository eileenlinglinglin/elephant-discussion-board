# 大象保護與人道教育｜互動討論平台前端

本前端專案依據 [GEMINI.md](file:///d:/AntiGravity/GEMINI.md) 規範建置，採用 **Vite + React + TypeScript + Tailwind CSS**，可部署至 **GitHub Pages**，並支援以 **Supabase** 作為儲存與即時同步後端。

## 本機啟動（含模擬模式）

若尚未填入 Supabase 設定，系統會自動啟用 **本機模擬模式（`localStorage`）**，並提供教師與學生測試帳號供體驗：

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

## 連接正式 Supabase 後端

1. 於 Supabase SQL Editor 依序執行：
   - `supabase/migrations/001_discussion_board.sql`
   - `supabase/seed.sql`（選用，需替換測試帳號 UUID）
2. 複製 `.env.example` 為 `.env`，填入 `VITE_SUPABASE_URL` 與 `VITE_SUPABASE_ANON_KEY`。
3. 重新啟動 `npm.cmd run dev` 或建置部署。

## GitHub Pages 自動部署

已提供 `.github/workflows/deploy-pages.yml`：
1. 在 GitHub Repository 的 **Settings → Pages** 將 Source 設為 **GitHub Actions**。
2. 在 **Settings → Secrets and variables → Actions → Variables** 新增 `VITE_SUPABASE_URL` 與 `VITE_SUPABASE_ANON_KEY`。
3. 推送程式碼至 `main` 分支即會自動測試、建置並發布。
