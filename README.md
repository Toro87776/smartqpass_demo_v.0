# 智序遊 SmartQPass（2C 前端原型）

> 以 **2027 台北國際電玩展（南港展覽館 1 館）** 為場景設計的 Mobile-First（360px–440px）展場智慧排隊與導覽 Web App 前端專案，整合即時叫號、QR 掃碼取號、整理券管理、AI 展覽雷達選攤與互動式向量平面圖。

---

## 目錄結構

```text
1212_smart_v.1_animate/
├── index.html                # 首頁（即時叫號、廠商 Banner 輪播、熱門參展攤商）
├── ai_choose.html            # AI 展場雷達（依興趣推薦免久候攤位）
├── ai_map_svg.html           # 4F 玩家區向量平面圖（支援縮放、定位與攤位篩選）
├── scanner.html              # 掃碼取號頁
├── confirm_get.html          # 取號確認與領號成功頁
├── all_my_tickets.html       # 我的整理券（即將入場 / 已使用切換）
├── ticket_detail.html        # 票券細節與核銷碼
├── my_favorite.html          # 我的收藏與展場地圖
├── my_account.html           # 我的帳戶
├── logging.html              # 會員登入與立即註冊
├── code.html                 # 登入與註冊（備用／對應版本）
├── forget_email.html         # 忘記密碼：輸入 Email
├── forget_verify.html        # 忘記密碼：輸入驗證碼
├── forget_newpassword.html   # 忘記密碼：設定新密碼
├── paulse-1.html             # 即時叫號與參展攤商（示範頁）
├── css/
│   ├── common.css            # 全站共用 Mobile-First 樣式與安全區間距
│   ├── layout.css            # 地圖與 AI 選攤頁共用樣式（ai_choose / ai_map_svg）
│   ├── style.css             # 頁面主要樣式表
│   ├── variables.css         # CSS 設計變數
│   └── animate.css           # 動畫樣式
├── js/
│   ├── store.js              # 共用資料層、攤位資料庫與狀態管理（Demo Adapter / API）
│   ├── ui-shell.js           # 共用 UI Shell（底部 Tabbar、Banner 輪播、橫屏提示遮罩）
│   ├── tailwind-config.js    # Tailwind CSS CDN 設計系統 Token 設定
│   ├── firebase-config.js    # Firebase Auth / Firestore 設定（未填金鑰時自動切換示範模式）
│   └── main.js               # 基礎互動事件（收藏切換、Toast 提示）
├── images/                   # Banner 輪播圖（banner_1~4.png）、Logo、背景視覺圖
└── assets/                   # 靜態圖示等資源
```

---

## 核心功能與架構說明

### 1. Mobile-First UI Shell（`css/common.css`、`js/ui-shell.js`）
* 統一限制手機框最大寬度 `440px`（`.smartq-phone-frame`），支援 iOS / Android 安全區域（`safe-area-inset-top` / `safe-area-inset-bottom`）。
* **底部 4 入口導覽列**（`renderTabbar`）：首頁（`index.html`）、掃碼（`scanner.html`）、整理券（`all_my_tickets.html`）、帳戶（`my_account.html`）。
* **橫屏提示遮罩**（`applyResponsiveShellStyles`）：偵測橫向瀏覽時提示建議轉為直式操作，亦可手動關閉。
* **廠商廣告輪播**（`renderDemoBanner`）：自動輪播 `images/banner_1.png` ～ `banner_4.png`，支援無縫切換與圓點導覽。

### 2. 資料層與雙模式運作（`js/store.js`、`js/firebase-config.js`）
* **攤位資料庫（`BOOTHS_DATA`）**：包含攤位編號、樓層區域、類別（`game` / `hardware` / `entertainment` / `activity`）、向量地圖座標與目前叫號進度，與 `ai_map_svg.html` 座標對齊。
* **示範模式（Demo Adapter）**：當 `js/firebase-config.js` 中的 `apiKey` 維持預設佔位值 `'YOUR_API_KEY'` 時，登入、註冊與整理券狀態會自動透過本地 Demo Adapter 模擬運作。
* **Firebase 整合**：填入真實 Firebase 專案設定後，`getFirebaseServices()` 會動態載入 Firebase v11.0.2（App / Auth / Firestore）執行驗證與資料同步。

### 3. 互動式平面圖與 AI 尋攤（`ai_choose.html`、`ai_map_svg.html`、`css/layout.css`）
* 以向量方塊（`.vb`）呈現 4F 展場各區攤位，支援縮放、拖曳平移與 `?booth=<ID>` 網址參數定位高亮。
* AI 展覽雷達依使用者興趣關鍵字篩選並推薦適合攤位。

---

## 本地執行方式

本專案為純靜態前端（HTML + ES Modules + Tailwind CSS CDN），因使用 `type="module"` 載入 `js/store.js` 與 `js/ui-shell.js`，建議透過本地 HTTP 伺服器開啟（避免瀏覽器 `file://` CORS 限制）：

```bash
# 使用 Python 內建伺服器
python -m http.server 8080

# 或使用 Node.js
npx serve .
```

啟動後於瀏覽器開啟 `http://localhost:8080/index.html`（建議使用開發者工具切換至手機模擬視窗 `390×844` 檢視）。
