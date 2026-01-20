# Phase 0: Supabase 資料庫建置

本階段已建立完整的資料庫基礎設施，包括 Schema 定義、安全政策與資料遷移工具。

## 📁 已建立的檔案

### SQL Migrations
- `supabase/migrations/001_initial_schema.sql` - 8 個資料表 + 索引 + 觸發器
- `supabase/migrations/002_enable_rls.sql` - Row Level Security 政策

### Scripts
- `scripts/verify-schema.ts` - Schema 驗證工具
- `scripts/import-trip-json.ts` - JSON → Supabase 資料遷移

### 配置檔
- `package.json` - npm 腳本與依賴
- `tsconfig.json` - TypeScript 編譯設定
- `.env.example` - 環境變數範本

## 📋 下一步操作（需用戶執行）

### 1. 建立 Supabase Project

前往 https://supabase.com/dashboard 並建立新 Project:
- Name: `kizuna-travel`
- Region: Southeast Asia (Singapore)
- 記錄 Project URL 和 API keys

### 2. 設定環境變數

```bash
# 複製範本
cp .env.example .env.local

# 編輯 .env.local 填入您的 Supabase 資訊
# SUPABASE_URL=https://[your-project-ref].supabase.co
# SUPABASE_ANON_KEY=...
# SUPABASE_SERVICE_ROLE_KEY=...
```

### 3. 執行 SQL Migrations

在 Supabase Dashboard > SQL Editor 中依序執行:
1. `supabase/migrations/001_initial_schema.sql`
2. `supabase/migrations/002_enable_rls.sql`

### 4. 安裝依賴與驗證

```bash
# 安裝 npm 依賴
npm install

# 驗證資料表已建立
npm run verify-schema
```

### 5. 匯入資料（可選）

如果您有 `trip.json` 資料:

```bash
# 確保 trip.json 在專案根目錄
npm run import-trip
```

## 🎯 完成標準

- [x] SQL migration 檔案建立完成
- [x] RLS 政策定義完成
- [x] 資料遷移腳本開發完成
- [ ] Supabase Project 建立（需用戶）
- [ ] SQL migrations 執行完成（需用戶）
- [ ] Schema 驗證通過（需用戶）

---

**準備好後，可以開始 Phase 1: App 基礎建設** 🚀
