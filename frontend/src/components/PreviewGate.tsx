import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";

const PREVIEW_DURATION_MS = 2 * 60 * 1000; // 2 minutes
const PREVIEW_KEY = "neotech_preview_started_at";

export function getPreviewRemainingSeconds(): number {
  try {
    let raw = sessionStorage.getItem(PREVIEW_KEY);
    if (!raw) {
      raw = String(Date.now());
      sessionStorage.setItem(PREVIEW_KEY, raw);
    }
    const elapsed = Date.now() - Number(raw);
    return Math.max(0, Math.ceil((PREVIEW_DURATION_MS - elapsed) / 1000));
  } catch {
    return 120;
  }
}

export function clearPreviewTimer() {
  try {
    sessionStorage.removeItem(PREVIEW_KEY);
  } catch {
    // ignore storage errors
  }
}

export function PreviewGate() {
  const { user, authReady } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      clearPreviewTimer();
      return;
    }
    if (!authReady) return;

    const check = () => {
      if (getPreviewRemainingSeconds() <= 0 && location.pathname !== "/login") {
        navigate("/login?preview=expired", { replace: true });
      }
    };

    check();
    const id = window.setInterval(check, 1000);
    return () => window.clearInterval(id);
  }, [user, authReady, location.pathname, navigate]);

  return null;
}

