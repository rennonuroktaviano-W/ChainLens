"use client";

import { useSyncExternalStore } from "react";
import { disableNotifications, enableNotifications, notificationMode, onNotificationModeChange } from "@/lib/notifications";

/** Menyalakan bunyi dan notifikasi browser untuk sinyal baru, TP, dan stop loss. */
export function NotificationToggle() {
  const mode = useSyncExternalStore(onNotificationModeChange, notificationMode, () => "off");
  const isOn = mode !== "off";
  return (
    <div className="ml-auto flex flex-wrap items-center justify-end gap-x-3 gap-y-1 max-sm:ml-0 max-sm:justify-start">
      {mode === "sound" && <p className="text-[13px] text-warn">Notifikasi belum diizinkan browser, jadi cuma bunyi.</p>}
      <button
        type="button"
        aria-pressed={isOn}
        onClick={() => (isOn ? disableNotifications() : void enableNotifications())}
        className={`min-h-10 rounded-md border px-3.5 font-semibold hover:bg-raised ${isOn ? "border-ok text-ok" : "border-edge"}`}
      >
        {isOn ? "Notifikasi nyala" : "Nyalakan notifikasi"}
      </button>
    </div>
  );
}
