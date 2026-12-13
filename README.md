[README.md](https://github.com/user-attachments/files/36283961/README.md)
# 智序遊 SmartQPass — MVP 啟動與設定說明

## 1. 本機啟動方式

由於本專案使用 **ES Modules (`type="module"`)**、**Firebase Authentication** 及 **手機相機掃碼 (`getUserMedia`)**，請勿直接雙擊以 `file://` 開啟 HTML，必須透過本機 HTTP 伺服器（`http://localhost`）或 `https://` 執行：

### 方式一：使用 Node.js
```bash
npx serve .
```
開啟 `http://localhost:3000/0_loggind.html` 或 `http://localhost:3000/index.html`

### 方式二：使用 Python
```bash
python -m http.server 8080
```
開啟 `http://localhost:8080/0_loggind.html`

### 方式三：VS Code Live Server
於編輯器右鍵點擊 `index.html` → **Open with Live Server**。

---

## 2. 相機與驗證環境限制

* **相機掃碼 (`scanner.html`)**：瀏覽器規定 `navigator.mediaDevices.getUserMedia` 僅能於 **`https://`** 或 **`http://localhost`** 環境取得相機權限。若裝置不支援 `BarcodeDetector` API 或無相機權限，可使用頁面上明確標示的「**示範模式（本機預覽專用）**」按鈕測試取號流程。
* **Firebase Auth (`0_loggind.html`)**：在未填入真實 `firebaseConfig` 前，系統自動使用「**本機示範模式 (Demo Adapter)**」將收藏與整理券暫存於 `localStorage`；正式取號與核銷需透過可信任的後端交易（如 Cloud Functions / Firestore Transaction）避免重號。

---

## 3. 接上正式 Firebase / Firestore 需補上的設定

1. 前往 [Firebase Console](https://console.firebase.google.com/) 建立專案，於 **專案設定 → 您的應用程式 (Web)** 取得 `firebaseConfig`，並貼入 `js/firebase-config.js`（**切勿**將 Admin SDK 服務帳號私密金鑰放在前端）。
2. 於 **Authentication → Sign-in method** 啟用 **電子郵件/密碼** 與 **Google** 登入，並在「已授權網域」加入 `localhost` 與正式部署網域。
3. 若啟用 **Firestore Database** 儲存使用者收藏與整理券，請設定依 `request.auth.uid` 隔離的安全規則，並由後端交易（Transaction）核發整理券號碼與執行攤商核銷狀態更新。
