import type { Metadata } from "next";
import { CoinSearch } from "@/components/terminal/coin-search";

export const metadata: Metadata = { title: "Cek koin" };

export default function TerminalPage() {
  return <CoinSearch />;
}
