import Link from "next/link";
import { LensMark } from "@/components/ui/lens-mark";
import { site } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="relative z-10 flex flex-wrap items-center justify-between gap-x-6 px-6 py-3.5">
      <Link href="/terminal" className="flex min-h-11 items-center gap-2.5 text-xl font-bold">
        <LensMark />
        {site.name}
      </Link>
      <span className="text-[13px] text-muted">Solana · data contoh, koin karangan</span>
    </header>
  );
}
