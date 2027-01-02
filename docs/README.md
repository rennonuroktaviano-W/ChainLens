# Panduan Pengembangan ChainLens

## Dependency utama

| Aplikasi | Dependency |
| --- | --- |
| Web | Next.js, React, TypeScript, Tailwind CSS, Three.js, ESLint |

## Environment

| Aplikasi | Variabel | Cara mengisi |
| --- | --- | --- |
| Web | `NEXT_PUBLIC_API_BASE_URL` | `web/.env.local` |

Variabel ini boleh kosong selama backend belum ada. Nilainya bisa dibaca pengguna aplikasi, jadi jangan dipakai untuk API key.

## Alur kerja

1. Kerjakan satu task dalam satu commit, dengan pesan berbahasa Indonesia.
2. Sebelum commit, jalankan pemeriksaan web di folder `web/`:
   - `npm run lint`, `npm run typecheck`, `npm run build`
3. Catat pekerjaan di `DEVELOPMENT_ACTIVITY_LOG.md`.
