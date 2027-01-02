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

### Project: ChainLens
**Modul/Halaman:** Papan sinyal dan halaman hasil analisis

**Ringkasan:** Mengubah terminal jadi platform sinyal yang memberi tanda layak beli, tunggu dulu, telat, atau bahaya untuk tiap koin.

#### Fixed
- [x] Menyimpan grafik harga 3 menit supaya tidak kosong karena batas permintaan GeckoTerminal.
- [x] Menyamakan angka likuiditas dan volume 24 jam di semua bagian.

#### Add
- [x] Menambahkan papan sinyal untuk 12 koin muda yang paling ramai di `/terminal`, lengkap dengan alasan dan saringan sinyal.
- [x] Menambahkan panel sinyal dengan 12 syarat layak beli dan harga batalnya.
- [x] Menambahkan tabel pergerakan 5 menit, 1 jam, 6 jam, dan 24 jam.

#### UI Update
- [x] Memindahkan kolom cek koin ke bagian atas semua halaman terminal.
- [x] Menyusun ulang halaman hasil analisis: identitas koin, grafik, dan sinyal di bagian atas.
- [x] Menghapus koin 3D dari halaman terminal. Landing page tetap memakainya.

#### Logic Update
- [x] Menambahkan aturan sinyal di `web/src/lib/signal.ts`.
- [x] Mencegah sinyal layak beli keluar kalau grafik harga atau data keamanannya kosong.

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- [x] Mengambil pergerakan harga dan volume dari Jupiter, dengan DexScreener sebagai cadangan.

**Commit terkait:**
- Menambahkan papan sinyal realtime dan catatan akurasi

### Project: ChainLens
**Modul/Halaman:** Halaman akurasi sinyal

**Ringkasan:** Mencatat tiap sinyal dan mengukur harganya sesudah 1, 6, dan 24 jam supaya akurasinya kelihatan.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Menambahkan halaman `/terminal/akurasi` dengan persentase benar tiap sinyal dan daftar 50 sinyal terakhir.
- [x] Menambahkan pencatat sinyal yang jalan tiap 5 menit selama server hidup.

#### UI Update
- [x] Menambahkan menu Papan dan Akurasi di bagian atas halaman terminal.

#### Logic Update
- [x] Mencatat sinyal yang sama untuk koin yang sama sekali saja per 24 jam.
- [x] Menambahkan persen naik semua koin sebagai pembanding sinyal layak beli.
- [x] Menampilkan jumlah koin yang harganya hilang, tidak dibuang diam-diam.

#### Backend Update
- [x] Menjalankan pengukur hasil sinyal dari `src/instrumentation.ts`.

#### Database Update
- [x] Menambahkan SQLite lokal di `web/.data/signals.db` dengan tabel `signals` dan `outcomes`.

#### Integration Update
- [x] Mengambil harga banyak koin sekaligus dari Jupiter dan harga masa lalu dari GeckoTerminal.

**Commit terkait:**
- Menambahkan papan sinyal realtime dan catatan akurasi

### Project: ChainLens
**Modul/Halaman:** Papan sinyal realtime

**Ringkasan:** Memantau koin baru Solana secara langsung dan menampilkan yang layak beli saja, lengkap dengan stop loss, target untung, dan medsosnya.

#### Fixed
- [x] Memperbaiki koin susulan yang dibuang sebelum harganya sempat diambil.

#### Add
- [x] Menambahkan radar koin baru dari pump.fun dan launchpad lain.
- [x] Menambahkan daftar koin yang baru masuk.
- [x] Menambahkan stop loss, TP 1, dan TP 2 dalam persen, market cap, dan harga.
- [x] Menambahkan tautan website, X, Telegram, dan DexScreener.

#### UI Update
- [x] Mengganti tabel papan dengan kartu sinyal yang berisi atribut koin.
- [x] Menambahkan hasil TP 1 atau stop loss duluan di halaman akurasi.

#### Logic Update
- [x] Menambahkan aturan khusus untuk koin di bawah 6 jam.
- [x] Menolak tautan yang bukan https atau domainnya tidak sesuai.
- [x] Menaikkan versi aturan sinyal ke 2, jadi akurasinya dihitung dari awal.

#### Backend Update
- [x] Menambahkan `/api/papan` yang mengirim isi papan ke browser secara langsung.

#### Database Update
- [x] Menambahkan tabel `plans` untuk stop loss dan target sinyal beli.

#### Integration Update
- [x] Menambahkan WebSocket PumpPortal dan harga banyak koin sekaligus dari DexScreener.

**Commit terkait:**
- Menambahkan papan sinyal realtime dan catatan akurasi

### Project: ChainLens
**Modul/Halaman:** Sinyal sebelumnya di papan

**Ringkasan:** Menyimpan sinyal yang sudah hilang dari papan supaya stop loss, TP, dan hasilnya tetap bisa dilihat.

#### Fixed
- [x] Memperbaiki market cap stop loss dan TP yang tidak cocok dengan persennya.

#### Add
- [x] Menambahkan bagian "Sinyal sebelumnya" berisi 30 sinyal terakhir.

#### UI Update
- [x] Menampilkan harga masuk, stop loss, TP 1, TP 2, harga terakhir, dan status tiap sinyal lama.

#### Logic Update
- [x] Mengikuti harga sinyal tiap 5 detik sampai kena stop loss, kena TP terakhir, atau lewat 24 jam.
- [x] Mempertahankan harga masuk sinyal yang masih berjalan setelah server dinyalakan ulang.

#### Backend Update
- [x] Menambahkan sinyal sebelumnya ke data yang dikirim `/api/papan`.

#### Database Update
- [x] Menambahkan tabel `board_signals`.

#### Integration Update
- Tidak ada perubahan pada bagian ini.

**Commit terkait:**
- Menambahkan papan sinyal realtime dan catatan akurasi

### Project: ChainLens
**Modul/Halaman:** Notifikasi sinyal

**Ringkasan:** Mengabari lewat bunyi dan notifikasi browser saat ada sinyal baru, TP, atau stop loss.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Menambahkan bunyi dan notifikasi browser untuk sinyal baru, TP, dan stop loss.

#### UI Update
- [x] Menambahkan tombol untuk menyalakan dan mematikan notifikasi di papan.

#### Logic Update
- [x] Mengabari tiap kejadian sekali saja, dan cuma dari satu tab.
- [x] Memakai satu sambungan papan untuk semua halaman terminal.

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- Tidak ada perubahan pada bagian ini.

**Commit terkait:**
- Menambahkan notifikasi, target harga, dan memperketat keamanan sinyal

### Project: ChainLens
**Modul/Halaman:** Keamanan sinyal dan target harga di analisa koin

**Ringkasan:** Menolak koin baru yang likuiditasnya bisa ditarik dan menampilkan stop loss, TP, serta target multi-bagger di analisa tiap koin.

#### Fixed
- [x] Memperbaiki sinyal layak beli yang keluar untuk koin dengan LP tidak dikunci.
- [x] Memperbaiki sinyal yang tetap terlihat untung padahal likuiditasnya sudah ditarik.

#### Add
- [x] Menambahkan stop loss dan TP di analisa semua koin yang bisa dijual.
- [x] Menambahkan target multi-bagger dalam kelipatan, persen, dan market cap.

#### UI Update
- [x] Menampilkan status "Likuiditas ditarik" di sinyal sebelumnya.

#### Logic Update
- [x] Menghitung likuiditas yang ditarik sebagai rugi total di akurasi.
- [x] Menaikkan versi aturan sinyal ke 3, jadi akurasinya dihitung dari awal.

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- [x] Menambahkan kolom `drained` di tabel `board_signals`.

#### Integration Update
- Tidak ada perubahan pada bagian ini.

**Commit terkait:**
- Menambahkan notifikasi, target harga, dan memperketat keamanan sinyal
