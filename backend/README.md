# 大象保護與人道教育｜互動式引導對話後端（FastAPI + SQLite）

依據 [GEMINI.md](file:///d:/AntiGravity/GEMINI.md) 規範建置，負責提供教材分級資料、**互動式對話追問引擎（回答第 1 題後至少追問 2 題）** 與學習進度追蹤。

## 本機啟動

```powershell
cd d:\AntiGravity\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m app.seed
uvicorn app.main:app --reload --port 8000
```

## 執行測試

```powershell
cd d:\AntiGravity\backend
pytest
```
