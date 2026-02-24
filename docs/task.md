# Kizuna 旅遊 App - 開發任務清單

**版本**: 2.4 (P6.4 AI Function Calling Phase 2 完成)  
**日期**: 2026-02-23

---

## 開發原則

> 先釐清需求 → 規劃流程 → 再寫 code  
> 每個功能都要從「新用戶角度」思考

---

## MVP Phase (最小可行產品)

### ✅ M1: Auth 身份驗證

- [x] Email 註冊
- [x] Email 登入
- [x] Session 持久化 (AsyncStorage)
- [x] Protected Routes
- [x] 登出功能
- [ ] 處理 display_name 顯示

### ✅ M2: 建立 Trip

- [x] 建立 Trip 表單 UI
  - [x] 行程名稱輸入
  - [x] 開始日期選擇
  - [x] 結束日期選擇
- [x] 後端邏輯
  - [x] INSERT trips (自動生成 invite_code)
  - [x] INSERT trip_members (role='owner')
  - [x] 自動建立 trip_days (根據日期範圍)
- [x] 成功後顯示邀請碼 (目前直接返回列表，邀請碼在列表/詳情可見)

### ✅ M3: 加入 Trip

- [x] 邀請碼輸入 UI
- [x] 驗證邀請碼 (RPC: join_trip)
- [x] 處理邀請碼無效 (RPC Exception)
- [x] 加入成功 (RPC Insert)
- [x] 處理重複加入 (RPC Check)

### ✅ M4: Trip List 首頁

- [x] 從 trip_members JOIN trips 取得用戶行程
- [x] TripCard 元件
- [x] Empty State (顯示建立/加入按鈕)
- [x] Header: 建立按鈕、加入按鈕

### ✅ M5: Trip Detail 時間軸

- [x] Trip Header (名稱、日期、邀請碼、複製功能) [/] Glass Style Polish
- [x] Day Tabs (Day 1, Day 2...) [/] Glass Style Polish
- [x] 時間軸 UI
  - [x] 時間段顯示
  - [x] 行程項目卡片
  - [x] 類型 icon (餐廳、景點、交通...)
- [x] Loading / Error / Empty 狀態
- [x] 複製邀請碼功能 (expo-clipboard)

### ✅ M6: 長輩模式

- [x] Global State 切換開關 (AsyncStorage 持久化)
- [x] 字體放大 (1.5x) - 部分元件
- [x] 隱藏編輯按鈕 (首頁新增/加入)
- [ ] 更多元件套用 (延後)

---

## Phase 2 (重要功能)

### ✅ P2.1: 編輯行程

- [x] 新增行程項目 表單
- [x] 修改行程項目
- [x] 刪除行程項目

### ✅ P2.2: 即時位置

- [x] expo-location 前景定位
- [x] Supabase Realtime 廣播
- [x] 地圖顯示成員位置
- [x] 頭像 Marker
- [ ] **背景定位 (需 Dev Build，延後)**

### ✅ P2.3: 費用記帳

- [x] 記帳表單 (金額、項目、幣別)
- [x] 分攤方式選擇 (MVP: 預設平分)
- [x] 選擇參與者 (付款人)

### ✅ P2.4: 費用結算

- [x] 計算誰欠誰
- [x] 債務簡化演算法
- [x] 結算摘要 UI

---

## Phase 3 (進階功能)

- [x] P3.1: 口袋名單
  - [x] 基本 CRUD (含編輯功能)
  - [x] 貼連結自動辨識 (Google Places API) <!-- id: 20 -->
  - [x] 顯示「已在 Day X」標記 <!-- id: 21 -->
  - [x] 新增行程時可從口袋名單選擇 <!-- id: 12 -->
  - [x] 允許重複添加到行程 <!-- id: 22 -->
  - [ ] Google 地圖清單同步 (需 OAuth)
  - [ ] 分享功能 (Deep Link)
- [x] P3.2: 行程編輯優化
  - [x] 新增行程預設時間接續上一筆結束時間 <!-- id: 23 -->
  - [x] 新增「連結」輸入欄位 <!-- id: 24 -->
- [ ] P3.3: 離線快取 (MMKV)
- [x] P3.4: 日語會話 + TTS
- [x] P3.5: 資料擴充準備
  - [x] `wishlist_items` ↔ `itinerary_items` 關聯設計 (migration 008) <!-- id: 25 -->
  - [x] 預留 `place_id`, `opening_hours` 欄位 (migration 009) <!-- id: 26 -->
- [/] P3.6: 交通時間規劃
  - [ ] 行程間移動時間預估 (Google Directions API) <!-- id: 50 -->
  - [x] 自動/手動插入交通行程 <!-- id: 51 -->
  - [x] 移動種類選擇 (步行/電車/計程車/自駕) <!-- id: 52 -->
  - [x] 時間軸顯示交通連接線 <!-- id: 53 -->

---

## Phase 4 (用戶管理)

### ✅ P4.1: 用戶設定頁

- [x] 新增 User Profile 頁面
- [x] 顯示名稱編輯
- [x] 變更密碼
- [ ] 刪除帳號 (延後)
- [x] 登出移到這裡

### 🔲 P4.2: 認證增強

- [x] 註冊密碼確認 (輸入兩次) <!-- id: 8 -->
- [x] Email 檢查重複 <!-- id: 9 -->
- [ ] Google 登入
- [ ] Apple 登入

### 🔲 P4.3: 行程管理

- [x] 刪除行程功能 <!-- id: 10 -->
- [x] 邀請碼移到較不顯眼的位置 <!-- id: 11 -->

---

## Phase 5 (架構優化)

- [x] P5.1: 日誌系統
  - [x] 建立 `lib/logger.ts` 統一日誌介面 <!-- id: 40 -->
  - [x] 區分 Development / Production 層級 <!-- id: 41 -->
  - [ ] 整合錯誤追蹤服務 (Sentry / LogRocket) <!-- id: 42 -->
- [x] P5.2: API Service 層
  - [x] 建立 `services/` 目錄結構 <!-- id: 43 -->
  - [x] Google Places API Service <!-- id: 44 -->
  - [x] 統一錯誤處理與回傳格式 <!-- id: 45 -->
- [ ] P5.3: 安全性強化
  - [ ] SecureStore 取代 AsyncStorage 存 Token <!-- id: 46 -->
  - [ ] 檢查現有 RLS 政策完整性 <!-- id: 47 -->

---

## Phase 6 (AI 與 Freemium)

- [x] P6.1: Freemium 計次系統
  - [x] 設計 `user_usage` 資料表 <!-- id: 27 -->
  - [x] API 呼叫計次邏輯 (RPC: check_quota, increment_usage) <!-- id: 28 -->
  - [x] 免費/付費額度限制 <!-- id: 29 -->
- [/] P6.2: AI 對話助手 (Google Gemini)
  - [x] 聊天 UI/UX (FAB + Bottom Sheet) <!-- id: 30 -->
  - [x] Edge Function 整合 Gemini API <!-- id: 31 -->
  - [x] AI 可存取行程與願望清單 (Context傳遞) <!-- id: 32 -->
  - [ ] 行程規劃建議功能 (需 P6.4 Function Calling) <!-- id: 33 -->
- [ ] P6.3: 自動化測試 (Maestro)
  - [x] TDD 流程建置 <!-- id: 60 -->
  - [ ] AI Chat 測試流程 <!-- id: 61 -->
  - [x] Android UI 修復 (GlassCard) <!-- id: 62 -->
  - [ ] 單元測試 (Jest) [⚠️ Blocked: Expo 54 相容性] <!-- id: 63 -->
- [x] P6.4: AI 動作執行系統 (Function Calling)
  - [x] 定義 AI Tools (add_item, get_itinerary) <!-- id: 70 -->
  - [x] 升級 Edge Function 支援 Function Calling <!-- id: 71 -->
  - [x] Prompt Injection 三層防護（正則過濾、System Prompt、XML 隔離）<!-- id: 72 -->
  - [x] 前端 UI 同步更新機制（tripEvents.emitItemUpdated）<!-- id: 73 -->
  - [x] AI 行程添加備註/地點/交通資訊（新增時自動填入）<!-- id: 74 -->
  - [x] 新增 `update_itinerary_item` 工具（讓 AI 可編輯現有行程的備註/連結）<!-- id: 75 -->
  - [x] 新增 `delete_itinerary_item` 工具（讓 AI 可刪除不要的行程）<!-- id: 76 -->
  - [x] AI 操作撤銷機制（前端 actionLog 批次追蹤 + undo_last_batch）<!-- id: 77 -->
  - [ ] AI 願望清單管理 (呼叫 function 新增/編輯願望、加入行程) <!-- id: 78 -->

---

## 當前進度

**已完成**:

- M1-M6 Complete
- P2.1-P2.4 Complete
- P3.1 口袋名單基本 CRUD + Google 連結解析
- P3.2 行程編輯優化（時間自動接續、連結欄位、口袋名單帶入）
- P3.4 日語會話 + TTS
- P4.1 Complete (Profile, 密碼變更)
- P4.2 部分完成 (密碼確認, Email檢查)
- P4.3 Complete (刪除行程, 邀請碼優化)
- **P5.1** Logger 系統建置
- **P5.2** API Service 層架構
- **P6.1** Freemium 計次系統
- **P6.2** AI Chat 基礎功能 (對話 UI + Gemini 整合)
- **P6.3** TDD 測試流程建置
- **P6.4** AI Function Calling Phase 1 & 2 (CRUD + Undo 機制 + Prompt Injection 防護)
- **Bug 全清**: B1 刪除按鈕、B2 AI 行程資訊、B3 編輯畫面補齊、B4 網頁版 back() 卡住
- **P3.6** 交通導航支援 (AI 估算 + Google Maps 深度連結)

**進行中**:

- P3.1：允許重複添加口袋名單項目到行程

**下一步**:

- P3.3: 離線快取 (MMKV)
- P3.6 交通時間規劃 (Google Directions Deep Link)
- P4.2: 認證增強 (Google/Apple 登入)

---

## ✅ Bug 修復記錄

| #   | Bug                            | 平台   | 根因                                            | 狀態                                   |
| --- | ------------------------------ | ------ | ----------------------------------------------- | -------------------------------------- |
| B1  | 刪除行程按鈕按了沒反應         | 網頁版 | `Alert.alert()` 在 web 不支援                   | ✅ 已修（`window.confirm` 相容）       |
| B2  | AI 規劃行程資訊不完整          | 全平台 | System Prompt 未要求填入 `locationName`/`notes` | ✅ 已修（System Prompt 更新）          |
| B3  | 編輯畫面缺少連結欄位和口袋名單 | 全平台 | `[itemId].tsx` 未加入對應元件                   | ✅ 已修（補齊欄位與 WishlistSelector） |

---

## 注意事項

1. **不要直接操作 trips 表** - 要透過 trip_members 關聯
2. **邀請碼自動生成** - 使用資料庫 Trigger
3. **RLS 政策** - 確保只能看到自己參與的行程
4. **長輩模式優先** - 每個 UI 都要考慮簡化版本
5. **網頁版相容性** - React Native Alert、SecureStore 等 API 在 web 需特別處理
