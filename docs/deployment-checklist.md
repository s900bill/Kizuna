# 上線前檢查清單 (Production Deployment Checklist)

**重要**: 在正式上線前，請完成以下所有項目

---

## 🔐 Supabase 安全性設定

### 1. ✅ Email 驗證設定（必須）

**目前狀態**: 開發階段已**關閉** Email 驗證，方便測試

**上線前必須執行**：

#### Step 1: 開啟 Email 驗證
1. 前往 [Supabase Dashboard](https://supabase.com/dashboard)
2. 選擇專案
3. 左側選單：**Authentication** → **Settings**
4. 找到 **Email Auth** 區塊
5. **開啟** `Confirm email` 選項
6. 點擊 **Save** 儲存

#### Step 2: 設定 Redirect URLs
1. 在同一頁面，找到 **URL Configuration**
2. **Site URL**: 設為你的 App 正式網址
   - 如果使用 Expo 發布：`exp://your-app-slug`
   - 如果是 custom domain：`https://yourdomain.com`
   
3. **Redirect URLs**: 添加以下 URLs（根據你的 app 調整）
   ```
   exp://your-app-slug
   https://yourdomain.com/*
   myapp://*  (如果有 custom URL scheme)
   ```

#### Step 3: 更新 Email Templates（可選）
1. **Authentication** → **Email Templates**
2. 自訂 Email 驗證信件內容
3. 確保 redirect URL 正確

#### Step 4: 測試 Email 驗證流程
1. 註冊新帳號
2. 檢查 Email 是否收到驗證信
3. 點擊驗證連結，確認能正確重定向到 App
4. 確認帳號狀態變為 `verified`

---

## 🔑 環境變數檢查

### 2. 檢查 .env 設定
- [ ] 確認使用 **production** Supabase URL
- [ ] 確認使用 **anon key**（不是 service_role_key）
- [ ] 移除所有 development/testing 相關的 keys

---

## 🚀 其他上線檢查

### 3. RLS (Row Level Security) 政策
- [ ] 確認所有資料表都啟用 RLS
- [ ] 檢查所有 RLS 政策正確設定
- [ ] 測試不同用戶權限

### 4. App 設定
- [ ] 更新 `app.json` 中的 version
- [ ] 確認 bundleIdentifier/package name
- [ ] 設定正確的 splash screen 和 icon

### 5. 效能優化
- [ ] 考慮使用 MMKV 替代 AsyncStorage（需 EAS Build）
- [ ] 檢查是否有 console.log 需要移除
- [ ] 壓縮圖片資源

### 6. 測試
- [ ] 完整測試 Auth 流程（註冊、登入、登出）
- [ ] 測試所有主要功能
- [ ] 測試離線情況
- [ ] 在真實設備上測試

---

## 📝 相關文件

- [Supabase Auth 文件](https://supabase.com/docs/guides/auth)
- [Expo URL Configuration](https://docs.expo.dev/guides/linking/)
- [Email 驗證流程說明](file:///d:/Code/Travel/Kizuna/docs/auth-email-verification.md) (待建立)

---

**上次更新**: 2026-01-27  
**負責人**: 開發團隊
