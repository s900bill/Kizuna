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

### 🔲 M6: 長輩模式
- [ ] Global State 切換開關
- [ ] 字體放大 (1.5x)
- [ ] 隱藏編輯按鈕
- [ ] 簡化資訊顯示

### 🎨 Phase 3.1: Glassmorphism Visual Polish (明日待辦)
- [ ] **Fix Text Contrast**: 背景變淡後，將文字改回深色 (Dark Navy/Gray) 以提升易讀性。
- [ ] **Enhance Glass Effect**: 調整 Border/Shadow 或加入 Blur，讓卡片在淺色背景上更明顯。
- [ ] **Global Rollout**: 將 Glass Style 應用到 Add/Edit Form 畫面。
- [ ] **Trip List**: 將首頁列表也改為 Glass Style。

---

## Phase 2 (重要功能)

### 🔲 P2.1: 編輯行程
- [ ] 新增行程項目 表單
- [ ] 修改行程項目
- [ ] 刪除行程項目
- [ ] 拖拉調整順序

### 🔲 P2.2: 即時位置
- [ ] expo-location 背景權限
- [ ] Supabase Realtime 廣播
- [ ] 地圖顯示成員位置
- [ ] 頭像 Marker

### 🔲 P2.3: 費用記帳
- [ ] 記帳表單 (金額、項目、幣別)
- [ ] 分攤方式選擇
- [ ] 選擇參與者

### 🔲 P2.4: 費用結算
- [ ] 計算誰欠誰
- [ ] 債務簡化
- [ ] 費用總覽

---

## Phase 3 (進階功能)

- [ ] P3.1: 口袋名單
- [ ] P3.2: 離線快取 (MMKV)
- [ ] P3.3: 日語會話 + TTS
- [ ] P3.4: AI 增強 (收據掃描、語音記帳)

---

## 當前進度

**已完成**: 
- M1-M4 Complete
- M5 Trip Detail Core Logic Complete (Visuals pending polish)

**下一步**:
- **P2.1: 編輯行程**
  - [x] 實作「新增行程」按鈕與表單
  - [x] 實作 itinerary_items 的 CRUD
  - [x] 實作行程編輯與刪除功能

---

## 注意事項

1. **不要直接操作 trips 表** - 要透過 trip_members 關聯
2. **邀請碼自動生成** - 使用資料庫 Trigger
3. **RLS 政策** - 確保只能看到自己參與的行程
4. **長輩模式優先** - 每個 UI 都要考慮簡化版本
