# Kizuna 旅遊 App - 開發任務清單

**版本**: 2.2 (M5 完成，準備 P2)  
**日期**: 2026-01-28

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
- [ ] 拖拉調整順序 (延後) <!-- id: 7 -->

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

- [ ] P3.1: 口袋名單
  - [x] 基本 CRUD
  - [x] 貼連結自動辨識 (Google Places API) <!-- id: 20 -->
  - [ ] 移除刪除線，改顯示「已在 Day X」 <!-- id: 21 -->
  - [ ] 允許重複添加到行程 <!-- id: 22 -->
  - [ ] Google 地圖清單同步 (需 OAuth)
  - [ ] 分享功能 (Deep Link)
  - [x] 新增行程時可從口袋名單選擇 <!-- id: 12 -->
- [ ] P3.2: 行程編輯優化
  - [ ] 新增行程預設時間接續上一筆結束時間 <!-- id: 23 -->
  - [ ] 新增「連結」輸入欄位 (自動帶入 Google 連結) <!-- id: 24 -->
  - [ ] 拖拉調整順序 <!-- id: 7 -->
- [ ] P3.3: 離線快取 (MMKV)
- [x] P3.4: 日語會話 + TTS
- [ ] P3.5: 資料擴充準備
  - [ ] `wishlist_items` ↔ `itinerary_items` 關聯設計 <!-- id: 25 -->
  - [ ] 預留 `place_id`, `phone`, `opening_hours` 欄位 <!-- id: 26 -->
- [ ] P3.6: 交通時間規劃
  - [ ] 行程間移動時間預估 (Google Directions API) <!-- id: 50 -->
  - [ ] 自動/手動插入交通行程 <!-- id: 51 -->
  - [ ] 移動種類選擇 (步行/電車/計程車/自駕) <!-- id: 52 -->
  - [ ] 時間軸顯示交通連接線 <!-- id: 53 -->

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

- [ ] P5.1: 日誌系統
  - [ ] 建立 `lib/logger.ts` 統一日誌介面 <!-- id: 40 -->
  - [ ] 區分 Development / Production 層級 <!-- id: 41 -->
  - [ ] 整合錯誤追蹤服務 (Sentry / LogRocket) <!-- id: 42 -->
- [ ] P5.2: API Service 層
  - [ ] 建立 `lib/services/` 目錄結構 <!-- id: 43 -->
  - [ ] 遷移 Google Places API 到 Service <!-- id: 44 -->
  - [ ] 統一錯誤處理與回傳格式 <!-- id: 45 -->
- [ ] P5.3: 安全性強化
  - [ ] SecureStore 取代 AsyncStorage 存 Token <!-- id: 46 -->
  - [ ] 檢查現有 RLS 政策完整性 <!-- id: 47 -->

---

## Phase 6 (AI 與 Freemium)

- [ ] P6.1: Freemium 計次系統
  - [ ] 設計 `user_usage` 資料表 <!-- id: 27 -->
  - [ ] API 呼叫計次邏輯 <!-- id: 28 -->
  - [ ] 免費/付費額度限制 <!-- id: 29 -->
- [ ] P6.2: AI 對話助手 (Google Gemini)
  - [ ] 聊天 UI/UX (FAB + Bottom Sheet) <!-- id: 30 -->
  - [ ] Edge Function 整合 Gemini API <!-- id: 31 -->
  - [ ] AI 可存取行程與願望清單 <!-- id: 32 -->
  - [ ] 行程規劃建議功能 <!-- id: 33 -->

---

## 當前進度

**已完成**: 
- M1-M6 Complete
- P2.1-P2.4 Complete
- P3.1 口袋名單基本 CRUD + Google 連結解析
- P3.4 日語會話 + TTS
- P4.1 Complete

**進行中**:
- **P3.1**: 口袋名單 UI 優化 (移除刪除線、顯示 Day X)
- **P3.2**: 行程編輯優化 (預設時間、連結欄位)

**下一步**:
- **P3.5**: 資料庫欄位擴充準備
- **P5.1**: Freemium 計次系統設計
- **P5.2**: AI 對話助手 (Google Gemini)

---

## 注意事項

1. **不要直接操作 trips 表** - 要透過 trip_members 關聯
2. **邀請碼自動生成** - 使用資料庫 Trigger
3. **RLS 政策** - 確保只能看到自己參與的行程
4. **長輩模式優先** - 每個 UI 都要考慮簡化版本
