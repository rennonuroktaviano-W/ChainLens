"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { createEventReader } from "@/lib/board-events";
import { announce, unlockSound } from "@/lib/notifications";
import type { BoardState } from "@/types/board";

type BoardConnection = {
  board: BoardState | null;
  /** `false` selama sambungan ke server terputus. */
  isLive: boolean;
};

const BoardContext = createContext<BoardConnection>({ board: null, isLive: false });

export const useBoard = () => useContext(BoardContext);

/** `true` cuma di satu tab, supaya beberapa tab yang terbuka tidak berbunyi bersamaan. */
function useIsAnnouncer() {
  const isAnnouncer = useRef(false);
  useEffect(() => {
    if (!("locks" in navigator)) {
      isAnnouncer.current = true;
      return;
    }
    const waiting = new AbortController();
    let release = () => {};
    navigator.locks
      .request("chainlens-notifikasi", { signal: waiting.signal }, () => {
        isAnnouncer.current = true;
        return new Promise<void>((resolve) => (release = resolve));
      })
      .catch(() => undefined);
    return () => {
      isAnnouncer.current = false;
      waiting.abort();
      release();
    };
  }, []);
  return isAnnouncer;
}

/** Satu sambungan papan untuk semua halaman terminal, sekalian mengabari sinyal baru, TP, dan stop loss. */
export function BoardProvider({ children }: { children: ReactNode }) {
  const [board, setBoard] = useState<BoardState | null>(null);
  const [isLive, setIsLive] = useState(false);
  const isAnnouncer = useIsAnnouncer();
  const router = useRouter();

  useEffect(() => {
    const readEvents = createEventReader();
    // EventSource menyambung lagi sendiri kalau terputus.
    const source = new EventSource("/api/papan");
    source.onmessage = ({ data }: MessageEvent<string>) => {
      const next = JSON.parse(data) as BoardState;
      setBoard(next);
      setIsLive(true);
      const events = readEvents(next);
      if (isAnnouncer.current) for (const event of events) announce(event, (address) => router.push(`/terminal/${address}`));
    };
    source.onerror = () => setIsLive(false);
    return () => source.close();
  }, [router, isAnnouncer]);

  useEffect(() => {
    const unlock = () => void unlockSound();
    const options = { once: true, capture: true };
    window.addEventListener("pointerdown", unlock, options);
    window.addEventListener("keydown", unlock, options);
    return () => {
      window.removeEventListener("pointerdown", unlock, options);
      window.removeEventListener("keydown", unlock, options);
    };
  }, []);

  return <BoardContext value={{ board, isLive }}>{children}</BoardContext>;
}
