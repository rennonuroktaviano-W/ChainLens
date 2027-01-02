# ChainLens

Terminal pribadi untuk menganalisis memecoin DEX tahap awal di Solana: keamanan kontrak, holder, likuiditas, dan skor risiko.

Tempel alamat koin Solana mana pun, lalu hasilnya dihitung dari data langsung: blockchain Solana, RugCheck, DexScreener, Jupiter, dan GeckoTerminal. Semuanya bisa dipakai tanpa API key.

## Struktur

```text
ChainLens/
├── web/        Aplikasi web (Next.js, TypeScript, Tailwind CSS)
├── docs/       Dokumentasi pengembangan
└── DEVELOPMENT_ACTIVITY_LOG.md
```

Belum ada backend atau database.

## Kebutuhan

- Web: Node.js 20.9 atau lebih baru

## Menjalankan web

```bash
cd web
npm install
npm run dev
```

Detail ada di [web/README.md](web/README.md) dan [docs/README.md](docs/README.md).
