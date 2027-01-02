"use client";

import { useRouter } from "next/navigation";
import { AddressForm } from "./address-form";

/** Bagian atas yang sama untuk semua koin, jadi bisa tampil sebelum hasilnya selesai. */
export function CoinToolbar() {
  const router = useRouter();
  return (
    <div className="flex">
      <AddressForm size="compact" onSubmit={(address) => router.push(`/terminal/${address}`)} />
    </div>
  );
}
