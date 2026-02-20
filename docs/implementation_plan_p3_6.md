# P3.6 交通時間規劃實作計畫

## 目標
讓使用者能在行程項目之間加入「交通移動」資訊。
- **免費版**: 手動輸入交通方式與時間。
- **付費版**: 透過 Google Directions API 自動計算 (P6 階段實作，此階段預留介面)。

## 1. 資料庫 Schema 變更 (Migration 011)
`itinerary_items` 表需新增欄位以儲存交通資訊：
- `transport_mode`: TEXT (walking, driving, transit, bicycle)
- `duration_minutes`: INTEGER (預估時間)
- `distance_meters`: INTEGER (預估距離)
- `from_place_id`: TEXT (起點，雖然通常是上一項，但保留彈性)
- `to_place_id`: TEXT (終點)

## 2. TDD 測試流程 (`.maestro/flow-traffic-time.yaml`)
### 測試情境: 免費版手動新增交通
1. 進入行程詳情頁
2. 點擊兩個行程之間的「+」按鈕 (或新增按鈕)
3. 選擇「交通」類型
4. 選擇「步行」
5. 輸入「15」分鐘
6. 儲存
7. 驗證時間軸上顯示「步行 15分鐘」的連接線或卡片

## 3. UI/UX 設計
- **Timeline**: `transport` 類型的項目顯示為「連接線」樣式，而非標準卡片。
- **Add/Edit Form**: 針對 `transport` 類型顯示專用欄位 (Mode Selector, Duration Input)。

## 4. 實作步驟
1. **[TDD]** 建立 Maestro 測試 (Red)
2. **[DB]** 建立 Migration 011
3. **[Type]** 更新 TypeScript 類型
4. **[UI]** 修改 `Timeline` 支援 `transport` 渲染 (連接線樣式)
5. **[UI]** 修改 `ItineraryForm` 支援交通欄位
6. **[Logic]** 整合 `Manual Traffic` 邏輯
7. **[TDD]** 驗證測試通過 (Green)

## 5. Freemium 預留
- 在 Form 中預留 "Auto Calculate" 按鈕
- 點擊時檢查 `user_usage` (P6.1 已實作)
- 若無額度 -> 顯示 Upgrade Prompt
- 若有額度 -> (未來) 呼叫 API

---

## User Review Required
- [ ] Schema 欄位名稱確認 (`transport_mode`, `duration_minutes`)
- [ ] UI 呈現方式 (連接線 vs 卡片) - 目前規劃為「視覺上的連接線」
