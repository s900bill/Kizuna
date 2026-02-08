# AI Action System 規格書

> **版本**: 1.0  
> **狀態**: 規劃中  
> **最後更新**: 2026-02-08

---

## 1. 概述

### 1.1 目標
讓 AI 助手不只是「回答問題」，而是能夠**執行實際動作**：
- 新增行程項目到指定日期
- 搜尋餐廳/景點並加入願望清單
- 調整既有行程順序
- 產生完整的多日行程規劃

### 1.2 核心功能
| 功能 | 使用者指令範例 | AI 動作 |
|------|---------------|---------|
| 新增行程 | 「幫我加一間燒肉餐廳到第一天晚餐」 | `add_itinerary_item` |
| 搜尋店家 | 「福岡有什麼好吃的拉麵店？」 | `search_places` → 回覆推薦 |
| 完整規劃 | 「幫我規劃東京五日遊」 | `generate_trip_plan` |
| 調整行程 | 「把午餐改到下午三點」 | `update_itinerary_item` |
| 刪除行程 | 「取消明天的早餐」 | `delete_itinerary_item` |

---

## 2. 技術架構

### 2.1 系統流程
```
使用者輸入
    ↓
[Frontend] App
    ↓ (HTTP)
[Edge Function] chat-ai
    ↓ (Gemini API w/ Function Calling)
[Gemini] 決定要呼叫哪個 Tool
    ↓ (回傳 function_call)
[Edge Function] 執行對應動作
    ↓ (Supabase Query)
[Database] 更新資料
    ↓
[Edge Function] 回傳結果給 Gemini
    ↓
[Gemini] 產生自然語言回覆
    ↓
[Frontend] 顯示回覆 + UI 更新
```

### 2.2 Gemini Function Calling
使用 Gemini 1.5 Pro 的 Function Calling 功能：

```typescript
const tools = [
  {
    name: "add_itinerary_item",
    description: "新增一個行程項目到指定日期",
    parameters: {
      type: "object",
      properties: {
        tripId: { type: "string" },
        dayNumber: { type: "integer", description: "第幾天 (1-based)" },
        title: { type: "string" },
        type: { type: "string", enum: ["meal", "attraction", "transport", "accommodation", "activity"] },
        startTime: { type: "string", format: "HH:mm" },
        endTime: { type: "string", format: "HH:mm" },
        location: { type: "string", description: "地點名稱" },
        notes: { type: "string" }
      },
      required: ["tripId", "dayNumber", "title", "type", "startTime"]
    }
  },
  {
    name: "search_places",
    description: "搜尋餐廳或景點",
    parameters: {
      type: "object",
      properties: {
        query: { type: "string" },
        location: { type: "string", description: "城市或區域" },
        type: { type: "string", enum: ["restaurant", "attraction", "hotel"] }
      },
      required: ["query"]
    }
  },
  {
    name: "get_current_itinerary",
    description: "取得目前的行程內容",
    parameters: {
      type: "object",
      properties: {
        tripId: { type: "string" }
      },
      required: ["tripId"]
    }
  },
  {
    name: "generate_trip_plan",
    description: "產生完整的多日行程規劃",
    parameters: {
      type: "object",
      properties: {
        destination: { type: "string" },
        days: { type: "integer" },
        preferences: { type: "array", items: { type: "string" } },
        tripId: { type: "string" }
      },
      required: ["destination", "days", "tripId"]
    }
  }
]
```

---

## 3. 資料流程詳解

### 3.1 新增行程項目流程
```
User: "幫我加一間博多拉麵到第二天中午"

1. Frontend 送出 { message: "...", context: { tripId, tripName, days } }
2. Edge Function 組合 System Prompt + Tools + User Message
3. Gemini 回傳:
   {
     function_call: {
       name: "add_itinerary_item",
       args: {
         tripId: "xxx",
         dayNumber: 2,
         title: "一蘭拉麵 博多本店",
         type: "meal",
         startTime: "12:00",
         endTime: "13:00"
       }
     }
   }
4. Edge Function 執行 Supabase INSERT
5. 回傳結果給 Gemini
6. Gemini 產生回覆: "已幫您在第二天中午加入「一蘭拉麵 博多本店」！"
7. Frontend 收到回覆 + 觸發 UI 更新 (refetch itinerary)
```

### 3.2 Context 傳遞
為了讓 AI 知道行程內容，需傳遞豐富的 Context：

```typescript
interface AIContext {
  tripId: string
  tripName: string
  startDate: string
  endDate: string
  days: {
    dayNumber: number
    date: string
    items: {
      id: string
      title: string
      type: string
      startTime: string
      endTime: string
      location?: string
    }[]
  }[]
  wishlist: {
    id: string
    title: string
    category: string
    addedToDays: number[]
  }[]
}
```

---

## 4. 安全性考量

### 4.1 權限檢查
- 所有動作必須驗證 `user_id` 是該 Trip 的成員
- 使用 Supabase RLS 確保資料隔離
- Edge Function 必須驗證 JWT Token

### 4.2 資料驗證
```typescript
// 驗證 dayNumber 在行程範圍內
if (dayNumber < 1 || dayNumber > trip.days.length) {
  throw new Error("日期超出行程範圍")
}

// 驗證時間格式
if (!/^\d{2}:\d{2}$/.test(startTime)) {
  throw new Error("時間格式錯誤")
}
```

### 4.3 使用量限制
- 每個 AI 動作消耗 1 次額度 (Freemium)
- `generate_trip_plan` 消耗 5 次額度 (因為較複雜)

---

## 5. 錯誤處理

| 錯誤類型 | 處理方式 |
|---------|---------|
| Tool 執行失敗 | 回傳錯誤訊息讓 Gemini 用自然語言解釋 |
| 權限不足 | "您沒有權限編輯此行程" |
| 資料驗證失敗 | "第 8 天不存在，此行程只有 5 天" |
| API 額度用盡 | "已達到今日使用上限" |

---

## 6. 前端整合

### 6.1 UI 更新機制
```typescript
// hooks/useAIChat.ts
const sendMessage = async (text: string) => {
  const response = await aiService.sendMessage(text, context)
  
  // 如果 AI 執行了動作，觸發資料重新載入
  if (response.actionExecuted) {
    refetchItinerary()  // 重新載入行程
    refetchWishlist()   // 重新載入願望清單
  }
}
```

### 6.2 動作確認 (可選)
對於重要動作，可加入確認機制：
```
AI: 我找到了「一蘭拉麵 博多本店」，要加到第二天中午嗎？
User: 好
AI: 已新增！
```

---

## 7. 實作優先順序

### Phase 1: 基礎動作 (MVP)
- [ ] `add_itinerary_item` - 新增行程
- [ ] `get_current_itinerary` - 查詢行程
- [ ] 豐富 Context 傳遞

### Phase 2: 搜尋整合
- [ ] `search_places` - 整合 Google Places API
- [ ] 搜尋結果一鍵加入

### Phase 3: 進階功能
- [ ] `generate_trip_plan` - 完整行程規劃
- [ ] `update_itinerary_item` - 修改行程
- [ ] `delete_itinerary_item` - 刪除行程

---

## 8. 開發檢查清單

新增 AI 相關功能時，必須確認：
- [ ] Tool 定義是否清楚 (description, parameters)
- [ ] 權限檢查是否完整 (RLS + JWT)
- [ ] 資料驗證是否足夠
- [ ] 錯誤訊息是否友善
- [ ] 使用量計算是否正確
- [ ] 前端 UI 是否同步更新
