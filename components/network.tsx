"use client";
import { useEffect, useSyncExternalStore } from "react";
import { WifiOff } from "lucide-react";
import { useLang } from "./language";
function subscribe(cb: () => void) {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
}
export function Network() {
  const { t } = useLang();
  const online = useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  );
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        /* Online features still work if storage is unavailable. */
      });
    }
  }, []);
  return online ? null : (
    <div className="network" role="status">
      <WifiOff size={16} />
      {t("offline")} <a className="underline" href="/offline.html">{t("openSafety")}</a>
    </div>
  );
}
