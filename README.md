# Liburku Al Azhar

Aplikasi web *mobile-first* untuk **Catatan Harian Ibadah Liburan Siswa** selama 14 hari — **SMP Islam Al Azhar 30 Tasikmalaya** (Kota Tasikmalaya).

Target alamat web: `https://liburkualazhar.pages.dev`

## Fitur Utama
- **Desain Profesional & Responsif:** Palet biru tua/muda, putih bersih, serta aksen **batik hijau khas Al Azhar** dengan dukungan **Light Mode & Dark Mode**.
- **Login Siswa via Scan QR (NIS):** Menggunakan kamera HP untuk memindai QR kartu pelajar siswa, dilengkapi input NIS manual sebagai cadangan.
- **8 Kegiatan Harian & Kunci Jadwal Sholat Otomatis (WIB — Kota Tasikmalaya):**
  - Sholat Tahajjud (Sunnah)
  - Sholat Subuh (Wajib)
  - Sholat Dhuha (Sunnah)
  - Sholat Dzuhur (Wajib)
  - Sholat Ashar (Wajib)
  - Sholat Maghrib (Wajib)
  - Sholat Isya (Wajib)
  - Tahfiz Al-Qur'an (Surah, Ayat & catatan)
- **Kompresi Bukti Foto Otomatis (< 500 KB):** Foto yang diambil dari kamera HP langsung dikecilkan di browser sebelum disimpan/diunggah.
- **Dashboard Wali Kelas:** Filter kelas sementara (`7A`, `7B`, `8A`, `8B`, `9A`, `9B`), pencarian siswa, ringkasan KPI, dan ekspor laporan **CSV**.
- **Sertifikat Apresiasi Otomatis:** Generator sertifikat PNG berbingkai biru navy & batik hijau Al Azhar untuk siswa yang rajin dan konsisten.

## Deploy ke Cloudflare Pages (`liburkualazhar.pages.dev`)
1. Masuk ke dashboard **Cloudflare** → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Pilih repository **`feydian/liburkualazhar`**.
3. Isi **Project name:** `liburkualazhar` (agar mendapatkan alamat `liburkualazhar.pages.dev`).
4. **Build command:** *(kosongkan)*, **Build output directory:** `/` (root).
5. Klik **Save and Deploy**.

## Langkah Pengembangan Berikutnya (Backend Produksi)
- Hubungkan database **Neon PostgreSQL** (data 170 siswa, kelas final, dan log ibadah).
- Hubungkan **Cloudflare R2** untuk menyimpan bukti foto `< 500 KB`.
- Pindahkan validasi jam sholat ke **Cloudflare Pages Functions** agar 100% memakai waktu server (anti ubah jam HP).
