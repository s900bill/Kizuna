# Kizuna Travel App (絆・旅行)

專為家庭旅遊設計的協作 App，解決「走丟」與「費用分攤」痛點。

🚧 **目前狀態**: MVP Phase (開發中)
- ✅ **Auth**: 完成
- ✅ **Trip List**: 完成 (M4)
- ✅ **Create Trip**: 完成 (M2)
- ✅ **Join Trip**: 完成 (M3)
- 🔲 **Trip Detail**: 下一步 (M5)

---

## 🚀 快速開始

### 1. 安裝依賴
```bash
npm install
```

### 2. 環境變數
複製 `.env.example` 到 `.env.local` 並填入 Supabase 資訊：
```bash
EXPO_PUBLIC_SUPABASE_URL=...
EXPO_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=... (僅用於 scripts)
```

### 3. 啟動 App
```bash
npm start
# 按 'i' 開啟 iOS 模擬器
# 按 'a' 開啟 Android 模擬器
```

### 4. 實用指令
- `npm run verify-schema`: 驗證資料庫設定
- `npm run import-trip`: 匯入 `trip.json` 資料
- `npm run assign-user-to-trip`: 將當前用戶加入福岡行程

---

## 🌟 主要功能

### MVP (開發中)
- **身份驗證**: Email 註冊/登入
- **行程列表**: 查看已參加的行程
- **建立行程**: 產生邀請碼 (M2)
- **加入行程**: 輸入邀請碼 (M3)
- **行程瀏覽**: 時間軸介面 (M5)
- **長輩模式**: 簡易介面 (M6)

### Phase 2 (規劃中)
- 即時位置共享
- 費用記帳與分攤
- 行程編輯與拖拉排序

---

## 📁 專案結構
- `app/`: Expo Router 頁面
- `components/`: UI 元件
- `contexts/`: React Context (Auth, etc.)
- `hooks/`: Custom Hooks
- `lib/`: 工具函數
- `scripts/`: 資料庫維護腳本
- `supabase/`: SQL migrations
- `docs/`: 規格書與任務清單

---

## 📚 文檔
- [產品規格書 (PRD)](docs/spec.md)
- [開發任務清單](docs/task.md)
- [開發規範](.agent/workflows/dev-rules.md)
