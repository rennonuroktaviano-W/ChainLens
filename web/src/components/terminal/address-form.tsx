"use client";

import { useState, type FormEvent } from "react";
import { parseAddress } from "@/lib/address";

type Props = {
  size: "large" | "compact";
  onSubmit: (address: string) => void;
  /** Isi dan pesan awal, misalnya saat alamat sebelumnya gagal dicek. */
  initial?: { query: string; error: string };
};

export function AddressForm({ size, onSubmit, initial }: Props) {
  const [query, setQuery] = useState(initial?.query ?? "");
  const [error, setError] = useState(initial?.error ?? "");
  const large = size === "large";
  const errorId = `address-error-${size}`;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const result = parseAddress(query);
    if ("error" in result) {
      setError(result.error);
      return;
    }
    setQuery("");
    onSubmit(result.address);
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
