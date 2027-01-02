# ChainLens

Platform sinyal untuk memecoin Solana. Tiap koin diberi sinyal layak beli, tunggu dulu, telat, atau bahaya dari keamanan kontrak, holder, likuiditas, dan pergerakan harganya.

Tempel alamat koin Solana mana pun, lalu hasilnya dihitung dari data langsung: blockchain Solana, RugCheck, DexScreener, Jupiter, PumpPortal, dan GeckoTerminal. Semuanya bisa dipakai tanpa API key.

## Struktur

```text
ChainLens/
├── web/        Aplikasi web (Next.js, TypeScript, Tailwind CSS)
├── docs/       Dokumentasi pengembangan
└── DEVELOPMENT_ACTIVITY_LOG.md
```

Belum ada backend terpisah. Catatan sinyal disimpan di file SQLite lokal, `web/.data/signals.db`.

## Kebutuhan

- Web: Node.js 22.13 atau lebih baru

## Menjalankan web

```bash
cd web
npm install
npm run dev
```

Detail ada di [web/README.md](web/README.md) dan [docs/README.md](docs/README.md).
