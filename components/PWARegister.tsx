"use client";

// Service Worker の登録（本番のみ）。開発時は HMR とキャッシュが干渉するため登録しない。

import { useEffect } from "react";

export function PWARegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    const bp = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
    navigator.serviceWorker.register(`${bp}/sw.js`).catch(() => {
      // 登録失敗は致命的ではない（オフライン対応が効かないだけ）
    });
  }, []);
  return null;
}
