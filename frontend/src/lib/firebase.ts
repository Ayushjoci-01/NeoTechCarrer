import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { initializeFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyBztx4l52lFqpszByKeOemQTYMsjmop_5E",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "fundify-88637.firebaseapp.com",
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL || "https://fundify-88637-default-rtdb.firebaseio.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "fundify-88637",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "fundify-88637.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "6318950573",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:6318950573:web:85789939031ea2f0b79e24",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-KCYXDHNXP5",
};

export const firebaseApp = initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);
export const db = initializeFirestore(firebaseApp, {
  ignoreUndefinedProperties: true,
});
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

export const RECRUITER_EMAIL = (
  import.meta.env.VITE_RECRUITER_EMAIL || "joshiayushjoshi12@gmail.com"
)
  .trim()
  .toLowerCase();

export function isRecruiterEmail(email?: string | null): boolean {
  return Boolean(email && email.trim().toLowerCase() === RECRUITER_EMAIL);
}

// Defer Analytics loading until after first paint / idle so gtag.js never blocks mobile FCP/LCP
if (typeof window !== "undefined") {
  const loadAnalytics = () => {
    import("firebase/analytics")
      .then(async ({ getAnalytics, isSupported }) => {
        if (await isSupported()) {
          getAnalytics(firebaseApp);
        }
      })
      .catch(() => {
        // Analytics blocked or unsupported — safely ignore
      });
  };
  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(loadAnalytics, { timeout: 4000 });
  } else {
    globalThis.setTimeout(loadAnalytics, 3500);
  }
}
