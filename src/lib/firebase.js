import { getApp, getApps, initializeApp } from 'firebase/app'
import { getCrashlytics } from 'firebase/crashlytics'

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
}

// Không có cấu hình (khi chạy test, khi chạy trên GitHub Actions) thì không bật Firebase
export const app = config.apiKey
  ? getApps().length === 0
    ? initializeApp(config)
    : getApp()
  : null

// Bật ngay khi nạp module, trước khi React render. Component <FirebaseCrashlytics>
// chỉ khởi động trong useEffect, nên sẽ bỏ lỡ lỗi làm sập App ngay lần render đầu.
export const crashlytics = app
  ? getCrashlytics(app, { appVersion: import.meta.env.VITE_APP_VERSION })
  : null
