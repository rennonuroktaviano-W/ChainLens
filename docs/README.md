# Panduan Pengembangan ChainLens

## Dependency utama

| Aplikasi | Dependency |
| --- | --- |
| Web | Next.js, React, TypeScript, Tailwind CSS, ESLint |
| Mobile | Flutter, `material_ui`, `cupertino_icons`, `http`, `flutter_lints` |

## Environment

| Aplikasi | Variabel | Cara mengisi |
| --- | --- | --- |
| Web | `NEXT_PUBLIC_API_BASE_URL` | `web/.env.local` |
| Mobile | `API_BASE_URL` | `--dart-define=API_BASE_URL=...` |

Keduanya boleh kosong selama backend belum ada. Nilainya bisa dibaca pengguna aplikasi, jadi jangan dipakai untuk API key.

## Alur kerja

1. Kerjakan satu task dalam satu commit, dengan pesan berbahasa Indonesia.
2. Sebelum commit, jalankan pemeriksaan aplikasi yang berubah:
   - Web: `npm run lint`, `npm run typecheck`, `npm run build`
   - Mobile: `flutter analyze`, `flutter test`
3. Catat pekerjaan di `DEVELOPMENT_ACTIVITY_LOG.md`.
