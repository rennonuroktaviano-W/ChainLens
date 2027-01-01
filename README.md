# ChainLens

Terminal pribadi untuk menganalisis memecoin DEX tahap awal: keamanan kontrak, holder, likuiditas, dan skor risiko.

Saat ini baru fondasi aplikasinya yang tersedia. Fitur analisis belum dibuat.

## Struktur

```text
ChainLens/
├── web/        Aplikasi web (Next.js, TypeScript, Tailwind CSS)
├── flutter/    Aplikasi mobile (Flutter, Dart) untuk Android dan iOS
├── docs/       Dokumentasi pengembangan
└── DEVELOPMENT_ACTIVITY_LOG.md
```

Dependency web dan mobile dikelola terpisah. Belum ada backend atau database.

## Kebutuhan

- Web: Node.js 20.9 atau lebih baru
- Mobile: Flutter 3.50 atau lebih baru, ditambah Android SDK atau Xcode

## Menjalankan web

```bash
cd web
npm install
npm run dev
```

## Menjalankan mobile

```bash
cd flutter
flutter pub get
flutter run
```

Detail ada di [web/README.md](web/README.md), [flutter/README.md](flutter/README.md), dan [docs/README.md](docs/README.md).
