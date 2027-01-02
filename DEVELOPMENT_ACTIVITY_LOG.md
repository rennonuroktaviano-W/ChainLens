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

### Project: ChainLens
**Modul/Halaman:** Halaman hasil analisis

**Ringkasan:** Memperbaiki peringatan Next.js di `/terminal/[koin]` supaya bagian atas halaman langsung tampil saat pindah koin.

#### Fixed
- [x] Memindahkan pembacaan `params` ke dalam `<Suspense>` di halaman `/terminal/[koin]`.

#### Add
- [x] Menambahkan `coin-toolbar.tsx` untuk kolom alamat dan daftar koin contoh.
- [x] Menambahkan `coin-report-skeleton.tsx` sebagai tampilan sementara saat hasil dimuat.

#### UI Update
- Tidak ada perubahan pada bagian ini.

#### Logic Update
- [x] Memisahkan kolom alamat dan daftar koin contoh dari `coin-report.tsx`.

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- Tidak ada perubahan pada bagian ini.

**Commit terkait:**
- Mengganti koin contoh dengan data asli Solana

### Project: ChainLens
**Modul/Halaman:** Halaman cek koin dan hasil analisis

**Ringkasan:** Mengganti koin contoh dengan data asli, jadi alamat koin Solana mana pun bisa dicek.

#### Fixed
- [x] Membaca pajak transfer langsung dari blockchain karena RugCheck mencatat 0% untuk koin yang punya pajak.
- [x] Mencegah koin yang belum sehari atau punya satu bagian parah disebut "Risiko rendah".

#### Add
- [x] Menambahkan pengambil data RPC Solana, RugCheck, DexScreener, Jupiter, dan GeckoTerminal di `web/src/services/solana/`.
- [x] Menambahkan daftar koin yang lagi ramai di `/terminal`.
- [x] Menambahkan dukungan alamat pool serta link DexScreener dan Pump.fun di kolom alamat.
- [x] Menambahkan pesan untuk alamat wallet, alamat Ethereum, dan layanan data yang sedang sibuk.
- [x] Menambahkan `SOLANA_RPC_URL` di `web/.env.example`.

#### UI Update
- [x] Menambahkan status "Tidak ada data" pada pengecekan dan cincin skor.
- [x] Mengganti kolom "Beli pertama" di tabel holder dengan tautan wallet ke Solscan.
- [x] Menghapus tombol koin contoh dari halaman hasil analisis.
- [x] Mengganti nama pengecekan "Bundle dan sniper" menjadi "Wallet orang dalam".
- [x] Mengganti nama pengecekan "Volume palsu" menjadi "Perputaran volume".

#### Logic Update
- [x] Menghitung 12 pengecekan dan kesimpulannya dari data asli.
- [x] Menambahkan skor minimal 60 untuk koin dengan tanda fatal, misalnya tidak bisa dijual.
- [x] Menghapus `sample-coins.ts` dan `find-coin.ts`.

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- [x] Menyambungkan website ke lima sumber data publik tanpa API key.

**Commit terkait:**
- Mengganti koin contoh dengan data asli Solana
