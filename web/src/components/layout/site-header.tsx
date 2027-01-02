import Link from "next/link";
import { AddressForm } from "@/components/terminal/address-form";
import { LensMark } from "@/components/ui/lens-mark";
import { site } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-panel">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-x-8 gap-y-1 px-6 max-sm:gap-x-4 py-2.5 max-sm:px-4">
        <Link href="/terminal" className="flex min-h-11 items-center gap-2.5 text-xl font-bold max-sm:-order-1">
          <LensMark />
          {site.name}
        </Link>
        <AddressForm />
        <nav aria-label="Halaman terminal" className="flex gap-6 font-semibold max-sm:-order-1 max-sm:ml-auto max-sm:gap-5">
          <Link href="/terminal" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">Papan</Link>
          <Link href="/terminal/akurasi" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">Akurasi</Link>
        </nav>
      </div>
    </header>
  );
}
