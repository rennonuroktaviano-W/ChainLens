"use client";

import { useEffect, useState } from "react";
import type { BoardState } from "@/types/board";

/** Isi papan yang dikirim langsung oleh server. `isLive` bernilai `false` selama sambungannya terputus. */
export function useBoard() {
  const [board, setBoard] = useState<BoardState | null>(null);
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    // EventSource menyambung lagi sendiri kalau terputus.
    const source = new EventSource("/api/papan");
    source.onmessage = ({ data }: MessageEvent<string>) => {
      setBoard(JSON.parse(data) as BoardState);
      setIsLive(true);
    };
    source.onerror = () => setIsLive(false);
    return () => source.close();
  }, []);

  return { board, isLive };
}
