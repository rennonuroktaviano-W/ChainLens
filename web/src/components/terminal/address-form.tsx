"use client";

import { useState, type FormEvent } from "react";
import { findCoin } from "@/lib/find-coin";
import type { Coin } from "@/types/coin";

type Props = { size: "large" | "compact"; onFound: (coin: Coin) => void };

export function AddressForm({ size, onFound }: Props) {
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const large = size === "large";
  const errorId = `address-error-${size}`;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!query.trim()) {
      setError("Isi dulu alamat koinnya.");
      return;
    }
    const coin = findCoin(query);
    if (!coin) {
      setError("Sementara baru ada tiga koin contoh: NASGOR, OREN, dan PAYUNG.");
      return;
    }
    setQuery("");
    onFound(coin);
  };

  return (
    <form onSubmit={submit} className={large ? "" : "max-w-3xl min-w-0 flex-[1_1_300px]"}>
      <div className={`flex gap-2 ${large ? "flex-wrap" : ""}`}>
        <input
          aria-label="Alamat kontrak koin"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          placeholder="Tempel alamat koin Solana"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setError("");
          }}
          className={`min-w-0 rounded-lg border border-edge bg-panel placeholder:text-muted ${
            large ? "h-15 flex-[1_1_260px] px-5 text-lg" : "h-11 flex-1 px-3.5 text-base"
          }`}
        />
        <button
          type="submit"
          className={`rounded-lg bg-ink font-semibold text-ground transition hover:bg-white ${
            large ? "h-15 px-7 text-[17px]" : "h-11 px-4.5"
          }`}
        >
          Analisis
        </button>
      </div>
      {error && (
        <p id={errorId} role="alert" className="mt-3 text-warn">
          {error}
        </p>
      )}
    </form>
  );
}
