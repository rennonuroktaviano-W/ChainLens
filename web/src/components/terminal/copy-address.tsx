"use client";

import { useEffect, useState } from "react";

const LABEL = { idle: "Salin alamat", copied: "Tersalin", failed: "Gagal menyalin" } as const;

export function CopyAddress({ address }: { address: string }) {
  const [state, setState] = useState<keyof typeof LABEL>("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = window.setTimeout(() => setState("idle"), 1500);
    return () => window.clearTimeout(timer);
  }, [state]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(address);
      setState("copied");
    } catch {
      setState("failed");
    }
  };

  return (
    <button type="button" onClick={copy} aria-live="polite" className="min-h-11 px-1.5 text-ink underline underline-offset-3">
      {LABEL[state]}
    </button>
  );
}
