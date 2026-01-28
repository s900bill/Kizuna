---
description: Kizuna 開發規範 - 每次開始工作前必讀
---

# Kizuna 旅遊 App - 開發規範

> ⚠️ **重要**: 每次開啟新對話或開始新功能前，必須閱讀此文件。

---

## 1. 開發流程規範

### 1.1 先規劃，後編碼
```
需求釐清 → 流程設計 → 實作 → 測試 → 回報
```

**不要**:
- ❌ 看到需求就直接寫 code
- ❌ 說「已完成」但沒有真正測試
- ❌ 假設某個欄位存在（要先確認 schema）

**要**:
- ✅ 先確認資料庫 schema 和欄位名稱
- ✅ 先規劃使用者流程
- ✅ 執行 npx tsc 或啟動 app 測試
- ✅ 我無法測試的才請用戶測試

### 1.2 測試驗證順序 (嚴格執行)
1. **TypeScript 檢查**: `npx tsc --noEmit` (必須通過)
2. **啟動測試**: `npx expo start` (確保無 bundling error)
3. **功能測試**: 實際在 Expo Go 上操作，驗證資料顯示
4. **回報原則**: 
   - ❌ 絕對不要說「應該可以了」
   - ✅ 只有**親自看到** Script 執行成功或 App 運行正確後，才能說「已完成」
   - ⚠️ 如果無法測試（如 iOS 特定功能），必須明確告知用戶「請協助測試」

### 1.3 錯誤處理與回報 (重要)
- **根本解決**: 遇到錯誤時，必須找出根本原因 (Root Cause)。
- **禁止敷衍**: 嚴禁使用 `as any`、`@ts-ignore` 或 magic number 來暫時繞過錯誤，除非經過討論確認是技術限制。
- **可維護性**: 寫 code 時要考慮未來的可維護性，不要留 technical debt。
- **主動溝通**: 若遇到困難或需要妥協，必須主動與用戶討論，說明利弊。

### 1.4 Commit 規範
- **Phase Base**: 不需要每一步都 commit。完成一個完整的 Phase 或 Feature (如 M4 完成)，且經過完整測試後，再一次 Commit。
- **Message**: 清楚描述該 Phase 完成了什麼功能。

### 1.5 規範更新
- 如果用戶提出新的要求或修正，我應主動詢問：「是否要將此規則更新到開發規範中？」

### 2.1 環境變數

| 變數類型 | 可暴露? | 存放位置 |
|---------|--------|---------|
| `EXPO_PUBLIC_*` | ✅ 可以 | `.env.local` |
| `SUPABASE_ANON_KEY` | ✅ 可以 | Client-side 安全 |
| `SUPABASE_SERVICE_ROLE_KEY` | ❌ 絕對不行 | 只能在 Node.js scripts |

### 2.2 Supabase 安全
- **Anon Key 可以暴露** - RLS 會保護資料
- **Service Role Key 必須保密** - 只用於 scripts/
- **RLS 必須啟用** - 所有 public tables
- **永遠不要在 client-side 使用 service_role_key**

### 2.3 Git 忽略
確保 `.gitignore` 包含:
```
.env
.env.local
.env.*.local
*.pem
*.key
```

---

## 3. React Native / Expo 最佳實踐

### 3.1 專案結構
```
/app           - Expo Router 路由
/components    - 可重用 UI 元件
/contexts      - React Context
/hooks         - 自訂 hooks
/lib           - 工具函數 (supabase.ts)
/types         - TypeScript 類型定義
/scripts       - Node.js 腳本
```

### 3.2 命名規範
- **檔案**: `kebab-case.tsx` 或 `PascalCase.tsx`
- **元件**: `PascalCase`
- **hooks**: `useCamelCase`
- **Context**: `PascalCaseContext`

### 3.3 效能注意
- 避免在 render 中建立新 function
- 使用 FlatList 而非 ScrollView + map
- 大型列表使用 `keyExtractor`
- 避免匿名 style 物件（使用 StyleSheet.create）

### 3.4 Expo Go 限制
- ❌ MMKV (需要 NitroModules)
- ❌ Background Location (需要 dev build)
- ✅ AsyncStorage
- ✅ Supabase Auth

- **Safe Area**: 所有頁面頂部與底部必須考慮 Safe Area。
  - 使用 `react-native-safe-area-context` 的 `useSafeAreaInsets`。
  - 禁止 Hardcode padding-top (如 `paddingTop: 50`)，必須是 `insets.top + N`。
  - 若使用 `headerShown: false`，Container 必須加上 `paddingTop: insets.top`。
- **長輩模式**: 字體大小與對比度需符合規範。

### 3.6 表單交互規範 (嚴格執行)
- **Placeholder**: 必須明確設定 `placeholderTextColor` (建議 `#9CA3AF`)，避免在 Dark Mode 或特定裝置上看無法辨識。
- **鍵盤遮擋**: 所有表單必須包在 `KeyboardAvoidingView` + `ScrollView` (或 `KeyboardAwareScrollView`) 中。
- **輸入流暢度**: 
  - 設定 `returnKeyType` (如 `next`, `done`)。
  - 實作 `onSubmitEditing` 自動 Focus 下一個欄位。
  - 使用 `ScrollView` 的 `keyboardDismissMode="on-drag"` 與 `keyboardShouldPersistTaps="handled"` 來處理鍵盤收起，避免使用全螢幕 `TouchableWithoutFeedback` 導致導航手勢失效。

### 3.6.1 表單驗證規範 (新增)
- **必填檢查**: 必填欄位必須在 UI 上標示 (例如 `*`)，且在送出前檢查。
- **邏輯驗證**: 
  - 時間區間: 結束時間必須晚於開始時間 (End Time > Start Time)。
  - 數值範圍: 金額、人數等必須為正整數。
- **使用者回饋**: 
  - 驗證失敗時，必須跳出明確的 `Alert.alert` 或 inline error message 告知原因。
  - 不要讓使用者猜測為什麼按鈕沒反應。
- **資料長度**: 文字輸入框需考慮最大長度限制，避免 UI 破版或資料庫錯誤。

---

## 4. Supabase 查詢規範

### 4.1 確認 Schema
在寫查詢前，先確認欄位名稱：
```bash
# 查看 migration 檔案
cat supabase/migrations/001_initial_schema.sql
```

### 4.2 常見錯誤
- ❌ `user_id` → ✅ 查表確認 (可能是 `created_by` 或用 `trip_members`)
- ❌ `title` → ✅ 查表確認 (可能是 `name`)

### 4.3 關聯查詢
```typescript
// 透過 trip_members 查詢用戶的 trips
const { data } = await supabase
  .from('trip_members')
  .select('trips(*)')
  .eq('user_id', user.id)
```

---

## 5. 可用 AI Skills

### react-best-practices
React/Next.js 效能優化（Vercel 官方）
- 消除 waterfall
- Bundle size 優化
- Re-render 優化

### ui-ux-pro-max
UI/UX 設計指南，支援 React Native
- 50+ 設計風格
- 無障礙設計規範
- 字體配對建議

**使用方式**:
```bash
python3 ~/.gemini/antigravity/skills/ui-ux-pro-max/scripts/search.py "travel app mobile" --design-system
```

---

## 6. 開發檢查清單

### 新功能開發前
- [ ] 閱讀此開發規範
- [ ] 確認 PRD/spec.md 需求
- [ ] 檢查資料庫 schema
- [ ] 規劃使用者流程

### 編碼時
- [ ] 使用 TypeScript，不要 any
- [ ] 處理 loading/error 狀態
- [ ] 考慮長輩模式（大字、簡化）
- [ ] 遵循既有程式碼風格
- [ ] **隨時更新 README.md** (當完成大功能或變更架構時)

### 完成前
- [ ] 執行 TypeScript 檢查
- [ ] 在 Expo Go 測試
- [ ] 確認功能正常運作
- [ ] Git commit with 清楚訊息

---

## 7. 文檔維護規範 (嚴格執行)
- **自動同步**: 
  - 當重新規劃 spec 或 task 時，**必須自動更新** `docs/` 下的對應文件
  - 不要只留在 artifact 中，`docs/` 才是 Single Source of Truth
- **README.md**: 專案門面，隨時保持最新狀態
  - ✅ 包含當前專案狀態
  - ✅ 包含如何啟動專案
  - ✅ 包含 key features 列表
- **docs/task.md**: 任務追蹤，完成小項後即時打勾
- **docs/spec.md**: 規格變更要同步更新
