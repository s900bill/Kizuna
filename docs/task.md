# 旅遊 App 重構計畫

## 規劃與規格定義階段
- [x] 分析現有專案功能
- [x] 確定技術選型 (React Native + Expo + Supabase)
- [x] 撰寫詳細技術規格書 `spec.md` (已優化 Family UX 與 Freemium 策略)
  - [x] 定義資料庫 Schema 與遷移策略 (JSON -> DB)
  - [x] 定義核心功能模組 (Auth, Location, Trip, Expenses)
  - [x] 定義既有功能移植規格 (Web View/Native 轉換)
- [x] 規劃開發階段與分工 (Agent Workflows)

## 實作階段 (待規格確認後啟動)
- [x] **Phase 0.5: 前置作業與環境準備**
  - [x] **Skills 安裝與研究**
    - [x] 研究並安裝 [React Best Practices](https://vercel.com/blog/introducing-react-best-practices)
    - [x] 研究並安裝 [UI UX Pro Max](https://ui-ux-pro-max-skill.nextlevelbuilder.io/)
    - [x] 移動 skills 到全域環境 (`~/.gemini/antigravity/skills/`)

- [x] **Phase 0: 資料庫與後端建置**
  - [x] **Supabase 環境設定**
    - [x] 建立 Supabase Project (需用戶手動執行)
    - [x] 建立 SQL migrations (001_initial_schema.sql, 002_enable_rls.sql)
    - [x] 建立環境變數範本 (.env.example)
  - [x] **資料遷移 (Migration)**
    - [x] 開發 `scripts/import-trip-json.ts`
    - [x] 開發 `scripts/verify-schema.ts`
    - [x] 建立 .env.local 並填入 Supabase 連線資訊
    - [x] 執行 SQL migrations 在 Supabase Dashboard
    - [x] 執行 `npm install` 安裝依賴
    - [x] 執行 `npm run verify-schema` 驗證 Schema
    - [x] 準備 trip.json 資料檔案
    - [x] 執行 `npm run import-trip` 匯入資料
    - [x] 驗證資料正確性

- [x] **Phase 1: App 基礎建設**
  - [x] **專案初始化**
    - [x] `npx create-expo-app` (Expo Router + TypeScript)
    - [x] 設定 NativeWind (移除，改用 StyleSheet)
    - [x] 設定 Absolute Import (Alias)
    - [x] 安裝 Supabase Client SDK
    - [x] **驗證成功** - Expo Go 手機正常運行 ✅
  - [x] **身份驗證 (Auth)** ✅
    - [x] 實作 Auth Context
    - [x] 實作 Login/SignUp 頁面
    - [x] 實作 Protected Route
    - [ ] 實作 User Profile (Avatar, Display Name)

- [ ] **Phase 2: 核心功能開發**
  - [ ] **即時定位 (Location Context)** & **地圖**
    - [ ] 整合 `react-native-maps`
    - [ ] 實作 `expo-location` 背景權限請求流程
    - [ ] 實作 `TaskManager` 背景定位更新
    - [ ] 實作 Supabase Realtime 頻位置廣播
  - [/] **行程瀏覽 (Itinerary View)** ← 進行中
    - [/] 實作 Trip List (首頁)
    - [ ] 實作 Day Tab View & Timeline UI (長輩模式/一般模式切換)
    - [ ] 實作「導航」按鈕 (Linking to Google Maps)
  - [ ] **行程編輯 (Trip Editor)**
    - [ ] 實作口袋名單 (Saved Places) 側邊欄
    - [ ] 實作 Drag & Drop 排程介面
    - [ ] 串接 Google Places Autocomplete

- [ ] **Phase 3: 費用與進階功能**
  - [ ] **費用分攤 (Expense Context)**
    - [ ] 實作記帳表單 (金額, 幣別, 付款人, 分攤者)
    - [ ] 實作匯率 API 串接與快取
    - [ ] 實作「債務簡化」結算邏輯
  - [ ] **工具與優化**
    - [ ] 實作日語會話 UI (TTS)
    - [ ] 實作離線快取 (MMKV)
    - [ ] 最終 UI Polish (動畫, Dark Mode)
