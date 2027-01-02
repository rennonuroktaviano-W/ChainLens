"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { parseAddress } from "@/lib/address";

/** Kolom cek koin di bagian atas semua halaman terminal. */
export function AddressForm() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const result = parseAddress(query);
    if ("error" in result) {
      setError(result.error);
      return;
    }
    setQuery("");
    router.push(`/terminal/${result.address}`);
  };

  return (
    <form onSubmit={submit} role="search" className="relative min-w-0 flex-[1_1_320px] sm:max-w-2xl">
      <div className="flex gap-2">
        <input
          aria-label="Alamat kontrak koin"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "address-error" : undefined}
          placeholder="Tempel alamat koin atau link DexScreener"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setError("");
          }}
          className="h-11 min-w-0 flex-1 rounded-lg border border-edge bg-ground px-3.5 text-base placeholder:text-muted"
        />
        <button type="submit" className="h-11 rounded-lg bg-ink px-4.5 font-semibold text-ground transition hover:bg-white">
          Cek koin
        </button>
      </div>
      {error && (
        <p
          id="address-error"
          role="alert"
          className="absolute inset-x-0 top-full z-20 mt-2 rounded-lg border border-edge bg-raised px-3.5 py-2.5 text-sm text-warn"
        >
          {error}
        </p>
      )}
    </form>
  );
}
