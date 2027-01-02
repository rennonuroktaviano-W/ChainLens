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

### Project: ChainLens
**Modul/Halaman:** Halaman cek koin dan hasil analisis

**Ringkasan:** Membuat halaman cek koin dan hasil analisis dengan tiga koin contoh. Data asli belum tersambung.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Menambahkan halaman cek koin di `/terminal`.
- [x] Menambahkan halaman hasil analisis di `/terminal/[koin]`.
- [x] Menambahkan tiga koin contoh karangan dan daftar 12 pengecekan di `web/src/data/`.
- [x] Menambahkan scene koin 3D dengan Three.js di `web/src/components/scene/`.
- [x] Menambahkan tombol salin alamat koin.

#### UI Update
- [x] Mengganti warna dasar menjadi tema gelap dan font menjadi Archivo.
- [x] Menambahkan cincin skor risiko yang tiap bagiannya bisa diklik.
- [x] Menambahkan grafik harga, data pasar, pembagian holder, dan daftar pengecekan.
- [x] Menambahkan animasi saat koin diperiksa dan saat hasil muncul.
- [x] Menyesuaikan tampilan untuk desktop dan HP.
- [x] Mematikan animasi untuk pengguna yang memilih gerakan minimal di perangkatnya.

#### Logic Update
- [x] Menambahkan perhitungan skor risiko 0 sampai 100 dari poin 12 pengecekan.
- [x] Menambahkan pencarian koin contoh dari alamat, ticker, atau nama.
- [x] Menghapus `app-shell.tsx` yang sudah tidak dipakai.

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- Tidak ada perubahan pada bagian ini.

**Commit terkait:**
- Menambahkan halaman cek koin dan hasil analisis

### Project: ChainLens
**Modul/Halaman:** Landing page

**Ringkasan:** Membuat landing page 3D yang mengikuti scroll, dengan tombol masuk tanpa login.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Menambahkan landing page 3D di `/`.
- [x] Menambahkan tombol Get started yang langsung membuka `/terminal` tanpa login.

#### UI Update
- [x] Menambahkan cerita koin 3D dalam tujuh bagian tanpa navbar, header, dan garis pemisah.
- [x] Menyamakan latar gelap dari atas sampai footer.
- [x] Menambahkan gambar koin biasa sebagai pengganti kalau browser tidak mendukung 3D.

#### Logic Update
- [x] Menghubungkan tahap animasi 3D dengan posisi scroll.

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- Tidak ada perubahan pada bagian ini.

**Commit terkait:**
- Menambahkan landing page 3D
