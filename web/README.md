# ChainLens Web

Aplikasi web ChainLens, dibuat dengan Next.js (App Router), TypeScript, dan Tailwind CSS.

## Menjalankan

Butuh Node.js 22.13 atau lebih baru.

```bash
npm install
npm run dev
```

Buka http://localhost:3000.

## Perintah

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Menjalankan mode pengembangan |
| `npm run build` | Membuat build produksi |
| `npm run start` | Menjalankan hasil build |
| `npm run lint` | Memeriksa kode dengan ESLint |
| `npm run typecheck` | Memeriksa tipe TypeScript |

## Halaman

- `/`: landing page 3D yang mengikuti scroll
- `/terminal`: koin baru yang layak beli, diperbarui langsung
- `/terminal/akurasi`: catatan sinyal dan seberapa sering sinyalnya benar
- `/terminal/[koin]`: sinyal, grafik, dan hasil analisis satu koin, `[koin]` diisi alamat koin Solana

Kolom di bagian atas menerima alamat koin, alamat pool, atau link DexScreener dan Pump.fun.

## Sumber data

| Sumber | Dipakai untuk |
| --- | --- |
| RPC Solana | Mint authority, freeze authority, pajak transfer, dan ekstensi Token-2022 |
| RugCheck | Kunci LP, holder, wallet dev, dan wallet yang saling terhubung |
| DexScreener | Likuiditas, volume, transaksi, dan tautan sosial |
| Jupiter | Harga, pergerakan harga dan volume, permintaan harga jual, jumlah holder, dan daftar koin ramai |
| PumpPortal | Siaran langsung koin pump.fun yang baru rilis |
| GeckoTerminal | Grafik harga, disimpan 3 menit karena batas permintaannya kecil |

Hasil tiap koin disimpan 30 sampai 60 detik. Layanan gratis ini punya batas permintaan, jadi kalau terlalu sering mengecek, sebagian data bisa kosong sebentar. Pengecekan tanpa data ditulis "Tidak ada data" dan tidak dianggap aman.

Bobot tiap pengecekan ada di `src/data/checks.ts`, batas poinnya di `src/services/solana/checks.ts`, dan aturan skornya di `src/lib/risk.ts`.

## Radar koin baru

`src/services/radar` memantau koin yang umurnya di bawah 6 jam selama server hidup:

1. Koin pump.fun masuk lewat WebSocket PumpPortal begitu rilis. Launchpad lain diambil dari daftar pool terbaru Jupiter tiap 20 detik, dan koin yang rilis sebelum server menyala dari daftar ramai Jupiter dan profil terbaru DexScreener.
2. Harganya diperbarui dari DexScreener tiap 5 sampai 45 detik. Koin yang sepi setelah 15 menit berhenti dipantau.
3. Yang lolos saringan cepat di `src/lib/radar-rules.ts` dicek lengkap, paling banyak 15 koin per menit karena batas permintaan layanan gratisnya.
4. Yang layak beli dikirim ke browser lewat `/api/papan` (Server-Sent Events).

Daftar koin yang dipantau ada di memori, jadi mulai dari kosong lagi kalau server dinyalakan ulang. Radar butuh server yang terus hidup, bukan hosting serverless.

## Sinyal

Dicek berurutan, yang pertama cocok yang dipakai. Semua batasnya ada di `RULES` di `src/lib/signal.ts`.

| Sinyal | Artinya |
| --- | --- |
| Bahaya | Ada tanda parah, misalnya tidak bisa dijual, mint masih aktif, atau dev memegang terlalu banyak |
| Telat | Harga sudah naik terlalu tinggi, atau sudah jatuh setengahnya dari puncak 24 jam |
| Layak beli | Semua syarat keamanan terpenuhi, harga lagi naik, dan paling banyak satu syarat pendukung yang meleset |
| Tunggu dulu | Selain itu, termasuk kalau datanya belum lengkap atau grafiknya kosong |

Kalau aturannya diubah, naikkan `RULES_VERSION` supaya akurasinya dihitung dari awal.

Koin di bawah 6 jam pakai `EARLY_RULES`, sisanya pakai `RULES`. Keduanya ada di `src/lib/signal.ts`.

Koin baru yang likuiditasnya bisa ditarik sendiri oleh pembuatnya selalu Bahaya, walaupun syarat lainnya bagus.

Tiap koin yang bisa dijual punya stop loss dan dua target untung dari `PLAN_RULES`. Stop loss diambil dari titik terendah terakhir, dibatasi 15 sampai 30 persen (minimal 20 persen kalau likuiditasnya di bawah $20 rb). TP 1 dan TP 2 adalah 2 kali dan 4 kali jarak stop loss.

Target multi-bagger dihitung di `src/lib/potential.ts`: seberapa jauh harga terdorong kalau laju pembelian bersihnya bertahan sejam lagi. Yang dipakai laju terkecil antara 5 menit dan sejam terakhir, dibatasi 10x dan likuiditas minimal 5% dari market cap. Ini skenario, bukan perkiraan peluang.

## Notifikasi

Tombol "Nyalakan notifikasi" di papan menyalakan bunyi dan notifikasi browser untuk sinyal baru, TP, stop loss, dan likuiditas yang ditarik. Jalannya di browser, jadi minimal satu tab ChainLens harus tetap terbuka, di halaman terminal mana pun. Kalau tabnya lebih dari satu, cuma satu yang berbunyi.

- Setelah halaman dimuat ulang, bunyinya baru keluar sesudah halamannya diklik sekali. Ini aturan browser.
- Notifikasi butuh `localhost` atau HTTPS. Di Chrome Android cuma bunyi.

## Catatan sinyal

Tiap sinyal yang dihitung dicatat di SQLite, `web/.data/signals.db`. Harganya diukur lagi 1, 6, dan 24 jam kemudian. Pengukurnya jalan tiap 5 menit selama server hidup, tanpa perlu membuka browser. Untuk sinyal beli, dicatat juga mana yang kena duluan antara TP 1 dan stop loss selama harganya masih diikuti.

Sinyal yang pernah tampil di papan disimpan di tabel `board_signals`. Setelah kartunya hilang, sinyalnya pindah ke bagian "Sinyal sebelumnya" (30 terakhir) dan harganya tetap diikuti tiap 5 detik sampai kena stop loss, kena TP terakhir, atau lewat 24 jam. Kalau likuiditasnya ditarik, hasilnya dihitung rugi total walaupun harganya masih tercatat. Yang terjadi selama server mati tidak tercatat.

- Memakai `node:sqlite` bawaan Node.js, tanpa server database.
- Kalau server mati saat waktunya mengukur, harganya diambil belakangan dari riwayat GeckoTerminal.
- Filenya cuma ada di komputer yang menjalankan server dan tidak masuk Git. Hosting tanpa penyimpanan tetap, misalnya Vercel, tidak bisa memakainya.

Scene 3D ada di `src/components/scene/` dan memakai Three.js. Three.js baru diunduh saat canvas tampil.

## Environment

Salin `.env.example` menjadi `.env.local`. `NEXT_PUBLIC_API_BASE_URL` boleh kosong selama backend belum ada. `SOLANA_RPC_URL` boleh kosong, dan kalau kosong memakai RPC publik Solana. Jangan menaruh API key di variabel berawalan `NEXT_PUBLIC_`, karena isinya terkirim ke browser.

## Struktur `src/`

- `app/`: halaman, layout, metadata, dan `robots.txt`
- `components/`: komponen UI
- `hooks/`: React hooks
- `data/`: daftar pengecekan dan bobotnya
- `services/`: komunikasi dengan API. Pengambilan data koin ada di `services/solana/`
- `lib/`: konfigurasi aplikasi
- `types/`: tipe TypeScript bersama
- `utils/`: fungsi bantu
