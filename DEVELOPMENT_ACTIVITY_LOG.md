# DEVELOPMENT ACTIVITY LOG

## 1 Januari 2027

### Project: ChainLens
**Modul/Halaman:** Fondasi monorepo

**Ringkasan:** Menyiapkan struktur monorepo, aplikasi web, dan aplikasi mobile.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Menambahkan `.gitignore`, README utama, dan panduan di `docs/`.
- [x] Menambahkan aplikasi Next.js dengan TypeScript dan App Router di `web/`.
- [x] Menambahkan metadata dasar dan `robots.txt` yang menolak mesin pencari.
- [x] Menambahkan contoh konfigurasi environment web.
- [x] Menambahkan aplikasi Flutter untuk Android dan iOS di `flutter/`.
- [x] Menambahkan tes halaman awal, tema, dan klien API pada aplikasi Flutter.

#### UI Update
- [x] Menambahkan layout responsif dan halaman awal sederhana pada web.
- [x] Menambahkan halaman awal sederhana serta tema terang dan gelap pada mobile.

#### Logic Update
- [x] Menambahkan pengelolaan state tema dan navigasi pada mobile.

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- [x] Menyiapkan klien API pada web dan mobile. Belum tersambung ke layanan mana pun.

**Commit terkait:**
- Menyiapkan struktur awal monorepo ChainLens
- Menambahkan aplikasi web Next.js
- Menambahkan aplikasi mobile Flutter

### Project: ChainLens
**Modul/Halaman:** Konfigurasi aplikasi mobile

**Ringkasan:** Menurunkan syarat versi Dart dan Flutter agar cocok dengan Flutter yang terpasang.

#### Fixed
- [x] Menurunkan syarat Dart di `flutter/pubspec.yaml` dari `^3.14.4` ke `^3.13.0` karena `flutter pub get` gagal di Dart 3.13.7.
- [x] Memperbarui `flutter/pubspec.lock` sesuai syarat versi yang baru.
- [x] Menyesuaikan versi Flutter di `README.md` serta versi Flutter dan Dart di `flutter/README.md`.

#### Add
- Tidak ada perubahan pada bagian ini.

#### UI Update
- Tidak ada perubahan pada bagian ini.

#### Logic Update
- Tidak ada perubahan pada bagian ini.

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- Tidak ada perubahan pada bagian ini.

**Commit terkait:**
- Menurunkan syarat versi Dart dan Flutter pada aplikasi mobile

---

## 2 Januari 2027

### Project: ChainLens
**Modul/Halaman:** Struktur monorepo

**Ringkasan:** Menghapus aplikasi mobile Flutter agar pengembangan fokus ke website Next.js.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- Tidak ada perubahan pada bagian ini.

#### UI Update
- Tidak ada perubahan pada bagian ini.

#### Logic Update
- [x] Menghapus aplikasi mobile di folder `flutter/`.
- [x] Menghapus struktur, kebutuhan, dan cara menjalankan mobile dari `README.md`.
- [x] Menghapus dependency, environment, dan pemeriksaan mobile dari `docs/README.md`.

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- Tidak ada perubahan pada bagian ini.

**Commit terkait:**
- Menghapus aplikasi mobile Flutter dan fokus ke website
