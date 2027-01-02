export type StoryStep = { title: string; text: string; side: "left" | "right" };

/** Urutannya sama dengan tahap 1 sampai 6 di scene 3D. */
export const STORY: readonly StoryStep[] = [
  {
    title: "Dari luar kelihatannya lucu.",
    text: "Lensanya nembus ke dalam koin. Yang disembunyiin dev ikut kelihatan.",
    side: "left",
  },
  {
    title: "Dibongkar jadi 12 bagian.",
    text: "Satu bagian, satu pengecekan. Makin besar potongannya, makin besar pengaruhnya ke skor.",
    side: "right",
  },
  {
    title: "Likuiditasnya dikunci, atau bisa kabur?",
    text: "Kalau LP nggak dikunci, dev bisa narik semuanya kapan aja.",
    side: "left",
  },
  {
    title: "Siapa yang pegang paling banyak?",
    text: "Wallet dev dan wallet bundle yang saling nyambung langsung ketahuan.",
    side: "right",
  },
  {
    title: "Ramai beneran, atau diputar sendiri?",
    text: "Candle yang isinya volume palsu kelihatan kosong.",
    side: "left",
  },
  { title: "Satu skor, lengkap sama alasannya.", text: "Makin tinggi, makin bahaya.", side: "left" },
];
