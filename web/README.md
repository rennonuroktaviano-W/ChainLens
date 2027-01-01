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

## Environment

Salin `.env.example` menjadi `.env.local`. `NEXT_PUBLIC_API_BASE_URL` boleh kosong selama backend belum ada. Jangan menaruh API key di variabel berawalan `NEXT_PUBLIC_`, karena isinya terkirim ke browser.

## Struktur `src/`

- `app/`: halaman, layout, metadata, dan `robots.txt`
- `components/`: komponen UI
- `hooks/`: React hooks (masih kosong)
- `services/`: komunikasi dengan API
- `lib/`: konfigurasi aplikasi
- `types/`: tipe TypeScript bersama
- `utils/`: fungsi bantu
