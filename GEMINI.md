# GEMINI.md — 互動學習平台開發與執行規範準則

本文件為本專案（`d:\AntiGravity`）的最高開發與執行規範，所有後續的系統設計、前後端開發、資料處理與 AI 協作代理（Agent）皆須遵守以下準則。

---

## 1. 專案背景與教材來源（Project Context & Assets）

本專案旨在根據現有專案資料夾內的公開教育資源，設計並實作一個**簡單、具前後端架構的互動學習平台**。

### 1.1 現有核心教材（唯讀參考資源）
目前工作區實際包含以下三大動物福利與人道教育（Elephant Abuse & Animal Welfare）主題資料夾：
1. `04_TheElephantSanctuary_大象庇護所K3課程教案/elepcurk_3.pdf`
   - **對象**：K–3 年級（低年級／兒童）
   - **內容**：圈養大象於馬戲團與動物園面臨的處境、自然棲地庇護所的照護與復健歷程。
2. `05_TeachKind_人道教育ShareTheWorld學習單/STW-Worksheets-Grades-K-2-2024-Online-Print_300.pdf`
   - **對象**：K–2 年級
   - **內容**：培養同理心、反對圈養野生動物表演的課堂學習單與引導活動。
3. `06_WorldAnimalProtection_觀光大象虐待專題報告/elephants-not-commodities-taken-for-a-ride-2.pdf`
   - **對象**：高中／大學（進階閱讀與議題探討）
   - **內容**：全球觀光產業騎乘大象與動物表演之虐待現象剖析、人道替代方案。

> **資產保護原則**：`04_*`、`05_*`、`06_*` 目錄內的原始 PDF 檔案與根目錄 `README.md` 為原始參考教材，**嚴禁修改、覆寫或刪除**。若需擷取文字、圖片或題目，應將產出物存放於程式碼專案的資料夾（如 `backend/data/` 或 `content/`）中。
> *(註：`README.md` 另有記載 `01`–`03`《出師表》資料夾，目前尚未置入工作區；系統架構設計應具備模組化擴充性，以便未來新增其他主題課程。)*

---

## 2. 平台定位與核心功能需求（Platform Scope）

平台應以「**分齡互動學習**」與「**教材數位化互動體驗**」為核心，保持介面簡潔、易於操作：

1. **分級學習路徑（Tiered Learning Tracks）**
   - **基礎同理心探索（K–3）**：結合 `04` 與 `05` 教材，提供圖文故事導讀、互動式選擇題／配對小測驗、線上反思學習單。
   - **議題深度思辨（高中／大學）**：結合 `06` 專題報告，提供重點摘要導讀、雙語關鍵字詞彙卡、情境思辨問答與測驗。
2. **互動學習與即時回饋（Interactive Learning & Feedback）**
   - 單元測驗（Quiz）支援即時批改、解析說明與鼓勵式回饋。
   - 學習單／開放式反思作答支援儲存至後端資料庫。
3. **學習進度追蹤（Progress Tracking）**
   - 記錄學習者（或匿名／簡易登入使用者）的單元完成狀態、測驗成績與作答紀錄。
4. **資料來源標註（Attribution）**
   - 所有課程內容頁面皆須明確標註原始教材來源機構（The Elephant Sanctuary、TeachKind / PETA、World Animal Protection）與原文參考連結。

---

## 3. 前後端技術架構規範（Tech Stack & Architecture）

為確保專案「簡單、穩定、易於本機啟動與維護」，採用前後端分離架構：

### 3.1 建議目錄結構
```text
d:\AntiGravity\
├── GEMINI.md                  # 本規範文件
├── README.md                  # 原始教材說明（勿任意覆寫）
├── 04_... / 05_... / 06_...   # 原始 PDF 教材（唯讀）
├── frontend/                  # 前端專案（Vite + React + TypeScript）
└── backend/                   # 後端專案（FastAPI + SQLite 或 Node.js/Express + SQLite）
```

### 3.2 前端規範（Frontend）
- **技術棧**：React + TypeScript + Vite（建議搭配 Tailwind CSS 進行響應式切版）。
- **語言與雙語支援**：介面主體採用**繁體中文**，針對英文原始教材關鍵概念可輔以中英對照。
- **UI/UX 原則**：
  - 針對 K–3 模組提供清晰大按鈕、友善視覺與明確引導；針對進階模組維持良好閱讀排版。
  - 確保手機與桌面端皆可正常操作（Responsive Design），並符合基本無障礙規範（語意化標籤、對比度、鍵盤可操作）。
- **API 串接**：統一透過環境變數（如 `VITE_API_BASE_URL`）設定後端位址，禁止在元件內寫死本機埠號或重複撰寫 fetch 邏輯，應封裝至 `src/api/`。

### 3.3 後端規範（Backend）
- **技術棧**：Python（FastAPI + Pydantic + SQLAlchemy/SQLite）或 Node.js（Express/Fastify + TypeScript + Prisma/SQLite）。**預設優先採用 FastAPI + SQLite**（輕量、內建 OpenAPI 文件、易於整合 PDF 文字擷取腳本）。
- **資料庫**：使用 **SQLite**（檔案置於 `backend/data/app.db`，不納入 Git 版控），搭配明確的 Schema 與種子資料初始化腳本（`seed.py` / `seed.ts`），確保任何環境皆可一鍵建立初始課程與題庫。
- **API 設計規範**：
  - 採 RESTful JSON 格式，路徑前綴統一為 `/api/v1/`。
  - 必備健康檢查端點：`GET /api/health`。
  - 建議核心資源端點：
    - `GET /api/v1/tracks`（取得學習分級路徑）
    - `GET /api/v1/units` / `GET /api/v1/units/{id}`（取得單元內容與教材導讀）
    - `POST /api/v1/units/{id}/quiz/submit`（提交測驗並回傳成績與解析）
    - `POST /api/v1/worksheets/submit` & `GET /api/v1/progress`（學習單提交與進度查詢）
  - 啟用適當的 CORS 設定以允許前端開發伺服器存取，並對所有輸入進行嚴格型別與邊界驗證。

---

## 4. 程式碼品質與開發準則（Engineering Standards）

1. **單一職責與模組化**：函式與元件保持精簡，避免重複邏輯；共用邏輯應抽離為獨立 helper 或 service。
2. **型別安全**：後端 API 輸入／輸出必須有明確 Schema（Pydantic / TypeScript interface）；前端禁止濫用 `any`。
3. **環境設定與機密管理**：
   - 提供 `.env.example` 說明必要環境變數，嚴禁將金鑰、密碼或個人資料寫死在程式碼中。
   - 資料庫檔（`*.db`）、`node_modules/`、`__pycache__/`、`.venv/` 與 `.env` 應加入 `.gitignore`。
4. **註解與文件**：維持現有註解完整性；新增函式與類別須附簡潔說明，註解應解釋「為何這樣做（Why）」而非重複程式碼字面意義。
5. **漸進式變更**：每次實作應聚焦於當前需求，不隨意重構無關的檔案或破壞既有功能。

---

## 5. 測試與驗證準則（Testing & Verification）

在宣告任何功能開發完成前，**必須**執行以下驗證並確認通過：

1. **後端驗證**：
   - 撰寫核心 API 與業務邏輯單元／整合測試（如 `pytest`），涵蓋正常流程與錯誤輸入（4xx）。
   - 執行測試套件並確認全部通過，無跳過或放寬斷言。
2. **前端驗證**：
   - 執行型別檢查與正式建置（`npm run build` / `tsc --noEmit`），確認無編譯或型別錯誤。
   - 若設有單元或元件測試（如 Vitest），須一併執行通過。
3. **前後端整合驗證**：
   - 確認資料庫初始化／Seed 腳本可成功執行。
   - 驗證前端能正確向後端取得教材資料、提交測驗並寫入學習進度。

---

## 6. AI 代理（Agent）執行工作流（Execution Protocol）

當 AI 代理在本專案執行開發任務時，須依循以下步驟：

1. **先理解再動手**：修改前先檢視相關目錄與現有檔案，確認不影響原始教材 PDF 與既有設定。
2. **規劃優先**：對於跨前後端的新功能，先列出資料模型、API 契約與前端頁面架構，再開始撰寫程式碼。
3. **先後端、後前端**：優先建立並驗證資料庫 Schema、Seed 資料與 API 端點，再進行前端畫面與 API 串接。
4. **如實回報**：僅回報實際執行過且親眼確認通過的指令、測試結果與檔案路徑；未執行或失敗的檢查必須誠實說明。
5. **同步更新文件**：當 API 路徑、環境變數或啟動指令有所變更時，同步更新對應的說明文件（如 `frontend/README.md`、`backend/README.md` 或本規範）。
