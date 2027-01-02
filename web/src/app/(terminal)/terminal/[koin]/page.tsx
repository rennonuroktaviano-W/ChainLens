import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CoinReport } from "@/components/terminal/coin-report";
import { SAMPLE_COINS } from "@/data/sample-coins";

type Props = PageProps<"/terminal/[koin]">;

const coinBySlug = (slug: string) => SAMPLE_COINS.find((coin) => coin.slug === slug);

export function generateStaticParams() {
  return SAMPLE_COINS.map(({ slug }) => ({ koin: slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: coinBySlug((await params).koin)?.name };
}

export default async function CoinPage({ params }: Props) {
  const coin = coinBySlug((await params).koin);
  if (!coin) notFound();
  return <CoinReport key={coin.slug} coin={coin} />;
}
