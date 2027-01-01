# ChainLens Mobile

Aplikasi mobile ChainLens untuk Android dan iOS, dibuat dengan Flutter dan Dart.

## Menjalankan

Butuh Flutter 3.50 atau lebih baru (Dart 3.14.4 ke atas). Build Android butuh Android SDK. Build iOS butuh macOS dan Xcode.

```bash
flutter pub get
flutter run
```

Kalau API sudah ada, isi alamatnya saat menjalankan aplikasi:

```bash
flutter run --dart-define=API_BASE_URL=https://alamat-api
```

Jangan menaruh API key di `--dart-define`, karena isinya ikut tersimpan di aplikasi.

## Pemeriksaan

```bash
flutter analyze
flutter test
```

## Struktur `lib/`

- `app/`: aplikasi utama, navigasi, dan state tema
- `core/`: konfigurasi dan tema
- `features/`: fitur, satu folder per fitur
- `shared/`: widget yang dipakai bersama
- `services/`: komunikasi dengan API
