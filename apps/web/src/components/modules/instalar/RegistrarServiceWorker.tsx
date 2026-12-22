"use client";

import { useEffect } from "react";

/** Registra o service worker (só em produção, para não atrapalhar o `next dev`). */
export function RegistrarServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch((erro: unknown) => {
      console.error("[pwa] Falha ao registrar o service worker:", erro);
    });
  }, []);
  return null;
}
