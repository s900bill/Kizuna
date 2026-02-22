# Kizuna 旅遊 App - 產品需求文件 (PRD)

**版本**: 2.1  
**日期**: 2026-02-22  
**狀態**: 開發中 (M1-M6 ✅ P2 ✅ P3 ✅ P6.4 ✅)

---

## 1. 產品願景

### 1.1 問題定義

多人家庭旅遊時面臨的核心痛點：

1. **走丟問題** - 在景點、商場容易失散，尤其是長輩
2. **費用分攤混亂** - 誰付了什麼錢？最後誰欠誰？
3. **行程查看困難** - 長輩不習慣複雜 App，需要簡單介面
4. **協作困難** - 多人編輯行程容易衝突、版本混亂

### 1.2 解決方案

**Kizuna** - 專為家庭旅遊設計的 App：

- 📍 即時位置共享 - 永遠知道家人在哪
- 💰 簡單費用分攤 - 自動計算誰欠誰
- 📋 清楚的行程表 - 長輩也能輕鬆看懂
- 👥 邀請制協作 - 家人用邀請碼加入行程

### 1.3 設計哲學

> **"Youngsters Edit, Elders Enjoy"**  
> 年輕人負責編輯，長輩享受簡單介面

---

## 2. 使用者角色

### 2.1 主要角色

| 角色                     | 描述                                   | 需求                             |
| ------------------------ | -------------------------------------- | -------------------------------- |
| **規劃者 (Planner)**     | 建立行程、安排景點的人（通常是年輕人） | 完整編輯功能、拖拉排程、新增行程 |
| **參與者 (Participant)** | 加入別人行程的人（可能是長輩）         | 查看行程、知道現在去哪、看得清楚 |
| **付款人 (Payer)**       | 負責記帳的人（通常是父母）             | 快速記帳、分攤計算、費用總覽     |

### 2.2 使用情境

**情境 A - 規劃者首次使用**:
小明要帶爸媽去日本玩，他在 App 上建立行程，把景點加進去，然後分享邀請碼給家人。

**情境 B - 長輩首次使用**:
爸爸收到小明的邀請碼，下載 App、輸入邀請碼，就能看到行程了。字很大、很清楚。

**情境 C - 旅途中使用**:
在商場走散了，媽媽打開 App 就能看到大家在地圖上的位置，知道往哪走。

**情境 D - 費用記錄**:
爸爸買了午餐，打開 App 記錄金額，選擇平分，所有人自動知道自己該付多少。

---

## 3. 使用者完整旅程 (User Journey)

```mermaid
flowchart TD
    subgraph "第一次使用"
        A[下載 App] --> B{有帳號?}
        B -->|沒有| C[註冊 Email/密碼]
        B -->|有| D[登入]
        C --> E[成功進入首頁]
        D --> E
    end

    subgraph "建立或加入行程"
        E --> F{首頁顯示}
        F -->|沒有行程| G[顯示空狀態]
        G --> H{選擇}
        H -->|建立新行程| I[填寫行程名稱/日期]
        H -->|加入現有行程| J[輸入邀請碼]
        I --> K[成為 Owner]
        J --> L[成為 Member]
        K --> M[進入行程詳情]
        L --> M
    end

    subgraph "使用行程"
        M --> N[查看每日時間軸]
        N --> O{我要做什麼?}
        O -->|查看下一站| P[看時間軸]
        O -->|找人| Q[打開地圖看位置]
        O -->|記帳| R[新增費用]
        O -->|編輯行程| S[拖拉調整順序]
    end

    subgraph "旅程結束"
        T[結算費用] --> U[查看誰欠誰]
        U --> V[完成行程]
    end
```

---

## 4. 功能清單與優先級

### 4.1 MVP (最小可行產品) - 必須有

| #   | 功能            | 描述                           | 為什麼重要         |
| --- | --------------- | ------------------------------ | ------------------ |
| 1   | **Auth**        | Email 註冊/登入/登出           | 識別用戶，保護資料 |
| 2   | **建立 Trip**   | 輸入名稱、日期，自動生成邀請碼 | 規劃者的起點       |
| 3   | **加入 Trip**   | 輸入邀請碼加入                 | 家人加入的唯一方式 |
| 4   | **Trip List**   | 顯示我的行程列表               | 首頁必要           |
| 5   | **Trip Detail** | 顯示每日時間軸                 | 核心瀏覽體驗       |
| 6   | **長輩模式**    | 大字簡化版介面                 | 家庭友善的核心     |

### 4.2 Phase 2 - 重要功能

| #   | 功能         | 描述                        |
| --- | ------------ | --------------------------- |
| 7   | **編輯行程** | 新增/修改/刪除行程項目      |
| 8   | **即時位置** | 背景定位 + 地圖顯示家人位置 |
| 9   | **費用記帳** | 記錄花費、選擇分攤方式      |
| 10  | **費用結算** | 計算誰欠誰、債務簡化        |

### 4.3 Phase 3 - 進階功能

| #   | 功能             | 描述                                      |
| --- | ---------------- | ----------------------------------------- |
| 11  | **口袋名單**     | 儲存想去的地方，自動解析 Google Maps 連結 |
| 12  | **離線快取**     | 無網路也能看行程 (MMKV)                   |
| 13  | **日語會話**     | 實用會話 + TTS                            |
| 14  | **行程連結欄位** | 每個行程項目可儲存參考連結                |
| 15  | **交通時間規劃** | 行程間自動/手動插入移動時間與交通方式     |

### 4.4 Phase 6 - AI 與 Freemium

| #   | 功能                      | 描述                                                              | 狀態      |
| --- | ------------------------- | ----------------------------------------------------------------- | --------- |
| 15  | **Freemium 計次**         | `user_usage` 表追蹤 API 使用量，RPC 檢查/累計額度                 | ✅ 完成   |
| 16  | **AI 對話助手**           | Google Gemini 2.5 Flash，FAB + Bottom Sheet UI                    | ✅ 完成   |
| 17  | **AI Function Calling**   | `add_itinerary_item` / `get_current_itinerary` 工具，自動新增行程 | ✅ 完成   |
| 18  | **Prompt Injection 防護** | 三層防護：正則過濾 + System Prompt 安全指令 + XML 標籤隔離        | ✅ 完成   |
| 19  | **AI 行程建議優化**       | 自動填入 locationName、notes、交通資訊                            | 🔧 進行中 |

---

## 5. 詳細使用者流程

### 5.1 註冊/登入流程

```mermaid
sequenceDiagram
    participant U as 用戶
    participant A as App
    participant S as Supabase

    U->>A: 開啟 App
    A->>S: 檢查 session
    alt 有 session
        S-->>A: 返回 user
        A->>U: 顯示首頁
    else 無 session
        A->>U: 顯示登入頁
    end

    U->>A: 點擊「註冊」
    U->>A: 輸入 Email/密碼/名稱
    A->>S: signUp()
    S-->>A: 成功
    A->>S: 自動建立 users 記錄 (Trigger)
    A->>U: 顯示首頁 (空狀態)
```

### 5.2 建立行程流程

```mermaid
sequenceDiagram
    participant U as 規劃者
    participant A as App
    participant S as Supabase

    U->>A: 點擊「建立新行程」
    A->>U: 顯示表單
    U->>A: 輸入: 行程名稱、開始日期、結束日期
    A->>S: INSERT trips (自動生成 invite_code)
    S-->>A: 返回 trip (含 invite_code)
    A->>S: INSERT trip_members (user_id, role='owner')
    A->>S: 自動建立 trip_days (根據日期範圍)
    A->>U: 顯示成功 + 邀請碼
    U->>U: 複製邀請碼分享給家人
```

### 5.3 加入行程流程

```mermaid
sequenceDiagram
    participant U as 參與者
    participant A as App
    participant S as Supabase

    U->>A: 點擊「加入行程」
    A->>U: 顯示輸入邀請碼
    U->>A: 輸入 8 碼邀請碼
    A->>S: SELECT trips WHERE invite_code = ?
    alt 邀請碼有效
        S-->>A: 返回 trip
        A->>S: INSERT trip_members (user_id, role='editor')
        A->>U: 顯示「加入成功！」
        A->>U: 跳轉到行程詳情
    else 邀請碼無效
        A->>U: 顯示「邀請碼無效」
    end
```

### 5.4 查看行程流程

```mermaid
sequenceDiagram
    participant U as 用戶
    participant A as App
    participant S as Supabase

    U->>A: 點擊行程卡片
    A->>S: SELECT trip_days WHERE trip_id = ?
    A->>S: SELECT itinerary_items WHERE trip_id = ?
    S-->>A: 返回資料
    A->>U: 顯示 Tab (Day 1, Day 2...)
    A->>U: 顯示時間軸

    U->>A: 切換到 Day 2
    A->>U: 顯示 Day 2 時間軸

    U->>A: 開啟長輩模式
    A->>U: 字體放大、隱藏編輯按鈕
```

### 5.5 即時位置流程

```mermaid
sequenceDiagram
    participant U as 用戶
    participant A as App
    participant L as expo-location
    participant S as Supabase Realtime

    U->>A: 進入行程 > 地圖
    A->>L: 請求位置權限
    L-->>A: 權限已授予
    A->>L: 開始背景定位

    loop 每 10 秒
        L-->>A: 新位置 (lat, lng)
        A->>S: broadcast('location', {user_id, lat, lng})
    end

    Note over A,S: 其他家人的 App
    S-->>A: 收到位置廣播
    A->>U: 更新地圖上的頭像位置
```

### 5.6 費用記帳流程

```mermaid
sequenceDiagram
    participant U as 付款人
    participant A as App
    participant S as Supabase

    U->>A: 點擊「記帳」
    A->>U: 顯示記帳表單
    U->>A: 輸入: 金額(500 JPY)、項目(午餐)
    U->>A: 選擇分攤方式: 平分
    U->>A: 選擇參與者: 全部 4 人
    A->>S: INSERT expenses
    A->>A: 計算: 每人 125 JPY
    A->>U: 顯示成功

    U->>A: 查看費用總覽
    A->>S: SELECT expenses + 計算債務
    A->>U: 顯示: 媽媽欠爸爸 3000 JPY
```

---

## 6. 技術架構概要

### 6.1 前端

- **Framework**: React Native + Expo SDK 54+
- **Router**: Expo Router (file-based routing)
- **Styling**: StyleSheet (原生，非 NativeWind)
- **State**: React Context + useState/useEffect
- **Storage**: AsyncStorage (Session) / MMKV (未來快取)

### 6.2 後端

- **Database**: Supabase (PostgreSQL)
- **Auth**: Supabase Auth
- **Realtime**: Supabase Realtime (位置廣播)
- **RLS**: Row Level Security (資料權限)

### 6.3 資料表關係

```mermaid
erDiagram
    users ||--o{ trip_members : "has many"
    trips ||--o{ trip_members : "has many"
    trips ||--o{ trip_days : "has many"
    trips ||--o{ itinerary_items : "has many"
    trip_days ||--o{ itinerary_items : "has many"
    trips ||--o{ expenses : "has many"
    trips ||--o{ wishlist_items : "has many"
    users ||--o{ expenses : "pays"
    users ||--|| user_usage : "tracks quota"
    wishlist_items ||--o{ itinerary_items : "linked via wishlist_item_id"
```
