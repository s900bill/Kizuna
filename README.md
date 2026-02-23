# Kizuna Travel App (絆・旅行)

> **「年輕人規劃，全家人享受」**

專為家庭旅遊設計的協作 App，解決「走丟找不到人」、「費用分攤算不清」、「行程太複雜長輩看不懂」等家庭出遊三大痛點。

🚧 **目前狀態**: 開發中 (Phase 6 - AI Agent 導入完成)

---

## 🌟 核心功能

### 1. 🗺️ 行程與口袋名單

- **時間軸行程表**：支援景點、餐廳、交通、購物、航班、住宿等多種類型。
- **口袋名單 (Wishlist)**：貼上 Google Maps 連結自動解析店名與地址。
- **交通時間標示**：自動計算景點間的移動時間與方式。

### 2. 🤖 AI 旅遊助手 (Gemini)

- **自然語言規劃**：「幫我加一間博多拉麵到第一天午餐」。
- **修改與刪除**：「把拉麵改成 12:30」、「把清水寺刪掉」。
- **防錯復原機制**：支援一鍵撤銷 (Undo) AI 的操作。
- **Prompt Injection 防護**：三層安全機制過濾惡意指令。

### 3. 💸 記帳與分攤

- **共同記帳**：記錄每筆花費與付款人。
- **自動結算**：內建「債務最小化」演算法，一鍵計算「誰該給誰多少錢」。

### 4. 📍 即時位置共享

- **防走失地圖**：以頭像標示所有成員的即時位置。

### 5. 👵 長輩友善模式

- **大字體 & 簡化介面**：開啟後隱藏編輯按鈕，文字放大 1.5 倍，不易誤觸。
- **日語會話字卡**：內建旅遊實用語句與 TTS 語音發音。

---

## 🚀 快速開始

### 1. 安裝依賴

```bash
npm install
```

### 2. 環境變數

複製 `.env.example` 到 `.env.local` 並填入 Supabase 與 AI 資訊：

```bash
EXPO_PUBLIC_SUPABASE_URL=...
EXPO_PUBLIC_SUPABASE_ANON_KEY=...
GEMINI_API_KEY=...
SUPABASE_SERVICE_ROLE_KEY=... (僅用於 scripts)
```

### 3. 啟動 App

```bash
npx expo start
# 按 'i' 開啟 iOS 模擬器
# 按 'a' 開啟 Android 模擬器
# 按 'w' 開啟網頁版
```

---

## 📁 專案結構

- `app/`: Expo Router 頁面 (File-based routing)
- `components/`: UI 元件 (包含 AI 聊天片、日誌、地圖等)
- `contexts/`: React Context (Auth, SeniorMode 等)
- `hooks/`: Custom Hooks (useAIChat, useTrip 等)
- `services/`: 外部 API 封裝 (AI Service, Places API)
- `supabase/`: SQL migrations 與 Edge Functions (chat-ai)
- `docs/`: 規格書與任務清單
- `.agent/`: AI Agent 開發工作流與規範

---

## 📚 開發文檔

- [📝 App 功能總覽 (Features)](docs/features.md)
- [📋 開發任務清單 (Task List)](docs/task.md)
- [📖 產品規格書 (PRD)](docs/spec.md)
- [🛡️ AI 安全設計規範](docs/ai-security-spec.md)
- [🛠️ 開發規範 (Rules)](.agent/workflows/dev-rules.md)
