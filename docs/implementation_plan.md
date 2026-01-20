# 旅遊 App 重構實作計畫

## Goal Description
將現有的單頁式 HTML 旅遊手冊重構為具備「即時多人協作」與「背景位置追蹤」功能的現代化 App。
目標是建立一個可上架雙平台 (iOS/Android) 且具備 Web 版的應用程式，解決多人旅遊時的「走失問題」與「費用分攤」痛點。

## User Review Required
> [!IMPORTANT]
> **技術決策確認**：
> 1. **Framework**: React Native with **Expo** (使用 **Expo Router** 以獲得類 Next.js 開發體驗)。
> 2. **Backend**: **Supabase** (提供 Auth, Database, 和關鍵的 Realtime 功能)。
> 3. **Maps**: Google Maps Platform (需注意 API Key 管理與用量，建議設定配額上限)。

> [!WARNING]
> **背景定位限制**：
> iOS 對背景定位有嚴格限制。我們將使用 `expo-location` 配合 `expo-task-manager` 實作，但在實機測試前（特別是 iOS），開發者需要在 Expo Go 或 Development Build 中進行驗證。長期運作可能需要針對電池消耗做優化。

## Proposed Changes

### Tech Stack / Architecture
- **Frontend**: React Native, Expo, Expo Router v3+, NativeWind (Tailwind CSS for RN)
- **Backend**: Supabase (PostgreSQL)
- **State Management**: React Query (Server state), Zustand (Client state)
- **Maps**: react-native-maps

### Database Schema (Supabase)
#### [NEW] Database Tables
1.  **users**
    *   `id` (uuid, PK)
    *   `email`, `display_name`, `avatar_url`
2.  **trips** (旅程)
    *   `id` (uuid, PK)
    *   `title`, `start_date`, `end_date`, `invite_code`
3.  **trip_members** (旅程成員)
    *   `trip_id`, `user_id`, `role` (admin/member)
4.  **locations** (即時位置 - Ephemeral)
    *   *Note: 使用 Supabase Realtime Channel 廣播位置，可選擇是否寫入 DB 做歷史軌跡*
5.  **itinerary_items** (行程項目)
    *   `trip_id`, `day_index`, `start_time`, `title`, `location_lat`, `location_lng`, `type`
6.  **expenses** (記帳)
    *   `trip_id`, `payer_id`, `amount`, `currency`, `split_method`

### Functional Components

#### 1. Project Setup
- [ ] Initialize Expo project with TypeScript & Expo Router.
- [ ] Setup NativeWind for styling.
- [ ] Configure Supabase client.

#### 2. Authentication Flow
- [ ] Login / Sign up screens.
- [ ] User Profile management.

#### 3. Realtime Location (Core)
- [ ] **Background Task**: Implement `Location.startLocationUpdatesAsync`.
- [ ] **Map View**: Show user markers on Google Maps.
- [ ] **Realtime Sync**: Broadcast coordinates via Supabase Realtime.
- [ ] **Compass/Direction**: Calculate bearing and distance to selected friend.

#### 4. Itinerary Management (Migration)
- [ ] Migrate `trip.json` structure to Supabase tables.
- [ ] List View (Timeline).
- [ ] Detail View with Map integration.

#### 5. Expense Splitting
- [ ] Expense creation form.
- [ ] Balance calculation summary.

## Verification Plan

### Automated Tests
- 暫不導入複雜單元測試，優先功能驗證。

### Manual Verification
1.  **定位測試**:
    *   使用兩台手機（或模擬器+手機）。
    *   測試 A 手機進入背景（鎖屏）移動，B 手機是否能在地圖上看到 A 的移動軌跡。
2.  **即時性測試**:
    *   測試斷網重連後的狀態同步。
3.  **行程資料**:
    *   比對新 App 顯示的行程內容是否與 `trip.json` 一致。
