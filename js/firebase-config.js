/**
 * SmartQPass Firebase 設定檔
 * ------------------------------------------------------------
 * 請將下方 firebaseConfig 替換為 Firebase Console 專案設定中的真實金鑰。
 * 注意：切勿將 Firebase Admin SDK 服務帳號私密金鑰放在前端程式碼中。
 * 當 apiKey 仍為 'YOUR_API_KEY' 時，系統會自動切換為明確標示的「示範模式 (Demo Adapter)」。
 */
export const firebaseConfig = {
  apiKey: 'YOUR_API_KEY',
  authDomain: 'YOUR_PROJECT_ID.firebaseapp.com',
  projectId: 'YOUR_PROJECT_ID',
  storageBucket: 'YOUR_PROJECT_ID.firebasestorage.app',
  messagingSenderId: 'YOUR_MESSAGING_SENDER_ID',
  appId: 'YOUR_APP_ID'
};

export function isFirebaseConfigured() {
  return Boolean(
    firebaseConfig.apiKey &&
    firebaseConfig.apiKey !== 'YOUR_API_KEY' &&
    firebaseConfig.projectId &&
    firebaseConfig.projectId !== 'YOUR_PROJECT_ID'
  );
}

let cachedSdk = null;

/**
 * 僅在已設定真實 Firebase 金鑰時載入 Firebase SDK (v11.0.2)
 */
export async function getFirebaseServices() {
  if (!isFirebaseConfigured()) {
    return null;
  }
  if (cachedSdk) {
    return cachedSdk;
  }

  const [appMod, authMod, fsMod] = await Promise.all([
    import('https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js'),
    import('https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js'),
    import('https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js')
  ]);

  const app = appMod.initializeApp(firebaseConfig);
  const auth = authMod.getAuth(app);
  const db = fsMod.getFirestore(app);

  cachedSdk = {
    app,
    auth,
    db,
    authMod,
    fsMod
  };
  return cachedSdk;
}
