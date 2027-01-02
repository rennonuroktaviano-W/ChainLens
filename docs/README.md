# Panduan Pengembangan ChainLens

## Dependency utama

| Aplikasi | Dependency |
| --- | --- |
| Web | Next.js, React, TypeScript, Tailwind CSS, Three.js, ESLint |

## Environment

| Aplikasi | Variabel | Cara mengisi |
| --- | --- | --- |
| Web | `NEXT_PUBLIC_API_BASE_URL` | `web/.env.local` |
| Web | `SOLANA_RPC_URL` | `web/.env.local` |

Keduanya boleh kosong. Nilai `NEXT_PUBLIC_API_BASE_URL` bisa dibaca pengguna aplikasi, jadi jangan dipakai untuk API key. `SOLANA_RPC_URL` cuma dibaca server.

## Alur kerja

1. Kerjakan satu task dalam satu commit, dengan pesan berbahasa Indonesia.
2. Sebelum commit, jalankan pemeriksaan web di folder `web/`:
   - `npm run lint`, `npm run typecheck`, `npm run build`
3. Catat pekerjaan di `DEVELOPMENT_ACTIVITY_LOG.md`.
