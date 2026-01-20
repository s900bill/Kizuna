# 旅遊 App (FukuokaTrip) 技術規格書

## 1. 專案概述 (Project Overview)
本專案目標是將原本單頁式的 HTML 旅遊手冊，重構為基於 React Native (Expo) 的原生應用程式，並整合 Supabase 作為後端資料庫。
核心價值在於解決多人旅遊時的「**即時位置共享**」與「**費用分攤**」，同時保留舊版好用的行程瀏覽與輔助工具。

### 1.1 技術架構 (Stack)
*   **App Framework**: React Native + Expo (SDK 52+)
*   **Router**: Expo Router v3 (File-based routing, 類似 Next.js)
*   **Language**: TypeScript
*   **Backend / DB**: Supabase (PostgreSQL)
*   **Realtime**: Supabase Realtime (用於位置同步)
*   **Maps**: react-native-maps (Google Maps Provider)
*   **Styling**: NativeWind v4 (Tailwind CSS)
*   **Local Storage**: MMKV (快速本地存儲，用於離線快取)

### 1.2 資料管理策略 (Data Strategy)
*   **棄用本地 JSON**：不再讓 App 直接讀取 `trip.json`。
*   **Single Source of Truth**：所有行程資料存放於 Supabase DB。
*   **CMS (後台)**：初期**不開發**專屬後台 App，直接使用 **Supabase Dashboard** 的 Table Editor 進行資料維護。
*   **Migration**: 開發一支 Node.js Script (`scripts/import-trip-json.ts`)，負責將舊版 `trip.json` 解析並寫入 Supabase DB。未來若有新行程規劃，先寫好 JSON 再跑 Script 匯入，或是直接在 Supabase 網頁上新增。

---

## 2. 資料庫設計 (Database Schema)

### 2.1 Users (`public.users`)
與 Supabase Auth 連動，存放使用者公開資料。
*   `id` (uuid, PK): FK -> `auth.users.id`
*   `email` (text): 顯示用
*   `display_name` (text): 暱稱 (e.g. "爸爸", "姐姐")
*   `avatar_url` (text): 頭像
*   `created_at` (timestamptz)

### 2.2 Trips (`public.trips`)
定義一次旅遊活動。
*   `id` (uuid, PK)
*   `name` (text): e.g. "福岡 5天4夜"
*   `start_date` (date)
*   `end_date` (date)
*   `invite_code` (text, unique): 邀請碼
*   `cover_image` (text): 封面圖 URL
*   `settings` (jsonb): 存放詳細設定
    *   `dietary_preferences` (string[]): e.g. ["不吃生食", "不吃牛", "明太子派"] (可自訂標籤)
    *   `currency_base` (string): 預設結算幣別 (e.g. "TWD")
    *   `accessibility_mode` (boolean): 是否預設開啟長輩模式

### 2.3 Trip Days (`public.trip_days`)
存放每一天的 metadata，支援編輯器對「單日主題」的修改。
*   `id` (uuid, PK)
*   `trip_id` (uuid, FK)
*   `day_index` (int): 第幾天
*   `date` (date): 真實日期
*   `title` (text): 該日主題 (e.g. "Day 1: 抵達與消夜")
*   `meta` (jsonb): 交通票券資訊、天氣備案等

### 2.4 Trip Members (`public.trip_members`)
連結 User 與 Trip。
*   `trip_id` (uuid, FK)
*   `user_id` (uuid, FK)
*   `role` (text): 'owner' | 'editor' | 'viewer' (目前預設大家都是 editor)

### 2.5 Itinerary (`public.itinerary_items`)
行程表的核心。
*   `id` (uuid, PK)
*   `trip_id` (uuid, FK)
*   `day_id` (uuid, FK): 連結至 `trip_days`，方便單日操作。
*   `start_time` (time): e.g. "09:30"
*   `end_time` (time): e.g. "10:30"
*   `title` (text): e.g. "櫛田神社"
*   `subtitle` (text): 原 `slot` 欄位，如 "午餐" 或 "集合"。
*   `type` (text): 'transport' | 'food' | 'spot' | 'shopping' | 'flight' | 'stay'
*   `location_name` (text): 顯示地點
*   `google_place_id` (text): Google Map Place ID (精準定位用)
*   `lat` (float)
*   `lng` (float)
*   `plan_group` (text): 'A' | 'B'
*   `tags` (text[]): 標籤
*   `cost_estimate` (int): 原 `costJPY`
*   `link` (text): 相關連結
*   `booking_status` (text): 'none' | 'booked' | 'pending' (原 `booking` 字串改為結構化狀態+備註)
*   `notes` (text)

### 2.6 Saved Places (`public.saved_places`)
口袋名單 (對應原 `lists`，支援編輯器「從口袋名單拉入行程」的功能)。
*   `id` (uuid, PK)
*   `trip_id` (uuid, FK)
*   `name` (text)
*   `type` (text)
*   `link` (text)
*   `tags` (text[])
*   `notes` (text)
*   `is_visited` (boolean)

### 2.7 Expenses (`public.expenses`)
記帳功能。
*   `id` (uuid, PK)
*   `trip_id` (uuid, FK)
*   `payer_id` (uuid, FK): 誰先付錢
*   `amount` (numeric): 金額
*   `currency` (text): 'JPY' | 'TWD'
*   `title` (text): 消費項目
*   `split_method` (text): 'equal' (平均) | 'shares' (權重) | 'exact' (指定)
*   `split_details` (jsonb): 紀錄每個人分攤多少 (若非平均)
*   `created_at` (timestamptz)

### 2.8 Phrases (`public.phrases`)
實用會話包 (支援多國語言擴充)。
*   `id` (uuid, PK)
*   `category` (text): e.g. "dining", "transport"
*   `language` (text): 'jp', 'en', 'es', 'kr'
*   `text_origin` (text): 原文 (e.g. "請給我菜單")
*   `text_target` (text): 目標語言 (e.g. "メニューをください")
*   `pronunciation` (text): 拼音/羅馬拼音
*   `tags` (text[])

---

## 3. 功能模組規格 (Modules)

> [!NOTE]
> **Freemium 策略**: 核心功能全免費，確保好用。AI 自動化與增強功能列為 Premium。

### 3.1 核心：即時定位 (Live Location) [Free]
*   **目標**：解決「家人走丟」問題，背景持續更新位置。
*   **實作**：
    *   使用 `expo-location` 的 `startLocationUpdatesAsync` 註冊背景任務。
    *   使用 `Supabase Realtime` (Broadcast Channel) 廣播位置，**不寫入資料庫** (減輕 DB 負擔，因為位置是瞬時資料)。
    *   **隱私權限**：必須處理 iOS `Always` 與 Android `Background` Location 權限請求流程。
    *   **UI**: Google Maps 全螢幕顯示，頭像 Marker，點擊可導航至該人位置。

### 3.2 行程瀏覽 (Itinerary View) [Free]
*   **目標**：移植舊版 HTML 的時間軸體驗。
*   **UI**: Tab View (Day 1, Day 2...) + 垂直時間軸。
*   **家庭友善 (Family UX)**:
    *   **長輩模式 (Elder Mode)**: 透過 Global State 切換。開啟後字體放大 (1.5x)，隱藏編輯按鈕，只顯示「現在去哪」、「下一站」與「集合時間」。
    *   **角色視圖**: `Viewer` 角色預設看到簡化版介面，`Editor` 看到完整操作介面。
*   **特色功能**：
    *   **飲食偏好過濾**: 根據 `trip.settings.dietary_preferences` 篩選餐廳。
    *   **方案切換**: 前端 filter `plan_group`。

### 3.3 費用分攤 (Expense Splitting)
參考 Splitwise 與 Tricount 的最佳實踐。
*   **核心功能 [Free]**:
    *   **多幣別紀錄**: 輸入 JPY 自動換算 TWD (依當下匯率)。
    *   **分攤模式**: 支援「平分」、「按人頭 (Shares)」、「指定金額」。
    *   **債務簡化 (Debt Simplification)**: 即使 A 欠 B、B 欠 C，系統自動計算出 A -> C 的最短路徑，減少轉帳次數。
    *   **離線記帳**: 支援無網路時記帳，連線後 Sync。
*   **AI 增強 [Premium/AI]**:
    *   **收據掃描**: 拍照自動辨識金額、店家與品項 (OCR + LLM)。
    *   **語音記帳**: "我剛剛買飲料墊了 500 日幣，不含爸爸"，自動生成記帳紀錄。

### 3.4 實用工具移植 [Free]
*   **多國語會話**:
    *   資料庫驅動，不限日語。支援 TTS 發音。
    *   未來可擴充：透過 AI 生成特定情境的會話卡片 (Premium)。
*   **匯率轉換**: 支援離線快取。
*   **檢查清單**: 本地存儲。

### 3.5 無障礙與設計規範 (Accessibility)
*   **字體**: 必須支援動態字級 (Dynamic Type)。
*   **對比度**: 符合 WCAG AA 標準，確保長輩在戶外強光下能看清。
*   **操作區**: 按鈕熱區至少 44x44pt。
*   **UI 哲學**: "Youngsters Edit, Elders Enjoy" (年輕人編輯，長輩享受)。

---

## 4. 行程編輯器與 AI 整合 (Trip Editor & AI)

### 4.1 UI/UX 設計概念
編輯器旨在解決「排行程很瑣碎」的痛點。核心介面應包含三個區塊（Desktop/Tablet）或分頁切換（Mobile）：
1.  **口袋名單 (Drawer/Sidebar)**：顯示 `saved_places`，使用卡片呈現。
2.  **時間軸 (Main View)**：
    *   **Smart Gaps**: 顯示交通時間。
    *   **UI**: 針對編輯者優化，密集資訊顯示。
3.  **地圖預覽 (Map Panel)**

### 4.2 核心功能與欄位
*   **必填**: `Target Day`, `Title`
*   **自動補全**: `lat`, `lng`, `start_time`

### 4.3 AI 增強功能 (AI-Powered Features) [Premium]
針對使用者無法輕易取得的資訊，利用 AI 進行增強：

#### A. 智慧填表 (Auto-Complete Metadata)
*   **痛點**: 不知道營業時間。
*   **AI Action**: 自動填入 `notes`, `cost_estimate`, `tags`。

#### B. 自然語言排程 (Magic Input)
*   **痛點**: 手動輸入慢。
*   **AI Action**: "Day 2 中午吃和牛" -> 自動生成行程 Block。

#### C. 交通與順路建議 (Smart Routing)
*   **AI Action**: 分析路線，建議最佳順序。

## 5. 遷移腳本規格 (Migration Script)
一支單獨運行的 TypeScript 腳本。
*   **Input**: `trip.json`
*   **Logic**:
    1.  讀取 JSON。
    2.  清除 Supabase 中該 Trip 的舊資料 (Optional)。
    3.  Insert `trips` table。
    4.  Loop `days` -> Loop `plans`:
        *   將 JSON 的 nested 結構攤平為 `itinerary_items` rows。
        *   將 `link` 欄位解析，若包含 `google.com/maps` 經緯度參數則提取 `lat/lng`，否則亦保留 link 字串。
*   **Output**: Console log 匯入筆數。

---

## 5. 未來擴充性 (Future Proofing)
*   **多國語言**: 架構層使用 `i18next` 包裝所有 UI 字串。
*   **AI 整合**: 預留 `AI_Assistant` 按鈕，未來可將 `trip_members` 的位置與 `itinerary_items` 傳給 LLM 進行智慧問答 (e.g. "我們現在離下一個景點還有多遠？")。

## 6. 開發注意事項
*   **Native Module 依賴**: 由於使用了 `expo-location` (background) 和 `react-native-maps`，開發時推薦使用 **Development Build** (Prebuild) 而非標準 Expo Go，以確保 Native 權限行為正確。
