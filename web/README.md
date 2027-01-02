# ChainLens Web

Aplikasi web ChainLens, dibuat dengan Next.js (App Router), TypeScript, dan Tailwind CSS.

## Menjalankan

Butuh Node.js 20.9 atau lebih baru.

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
- `/terminal`: tempel alamat koin, alamat pool, atau link DexScreener dan Pump.fun
- `/terminal/[koin]`: hasil analisis, `[koin]` diisi alamat koin Solana

## Sumber data

| Sumber | Dipakai untuk |
| --- | --- |
| RPC Solana | Mint authority, freeze authority, pajak transfer, dan ekstensi Token-2022 |
| RugCheck | Kunci LP, holder, wallet dev, dan wallet yang saling terhubung |
| DexScreener | Likuiditas, volume, transaksi, dan tautan sosial |
| Jupiter | Harga, permintaan harga jual, jumlah holder, dan daftar koin ramai |
| GeckoTerminal | Grafik harga |

Hasil tiap koin disimpan 30 sampai 60 detik. Layanan gratis ini punya batas permintaan, jadi kalau terlalu sering mengecek, sebagian data bisa kosong sebentar. Pengecekan tanpa data ditulis "Tidak ada data" dan tidak dianggap aman.

Bobot tiap pengecekan ada di `src/data/checks.ts`, batas poinnya di `src/services/solana/checks.ts`, dan aturan skornya di `src/lib/risk.ts`.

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
