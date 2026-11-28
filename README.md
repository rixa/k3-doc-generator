# K3 Document Generator

Aplikasi web statis berbahasa Indonesia untuk menyusun dokumen Keselamatan dan Kesehatan Kerja (K3) format standar: **HIRADC**, **JSA**, dan **Permit Kerja (Izin Kerja)**.

## Fitur

- **HIRADC** (Hazard Identification, Risk Assessment and Determining Control)
  - Tabel yang bisa diedit: tambah/hapus baris, kolom Aktivitas, Bahaya, Risiko/Dampak, Likelihood (1–5), Severity (1–5), Pengendalian, risiko sisa setelah pengendalian, dan PIC.
  - Tingkat risiko terhitung otomatis (L × S) dengan warna: 1–4 Rendah (hijau), 5–9 Sedang (kuning), 10–16 Tinggi (oranye), 17–25 Ekstrem (merah).
  - Matriks risiko 5×5 visual + keterangan skala Likelihood dan Severity.
- **JSA** (Job Safety Analysis)
  - Tabel langkah kerja, bahaya potensial, tindakan pengendalian, dan APD yang digunakan. Tambah/hapus baris.
- **Permit Kerja**
  - Form jenis pekerjaan (listrik, ketinggian, hot work, ruang terbatas, penggalian, lainnya), lokasi, waktu mulai–selesai, pelaksana, pengawas, dan deskripsi pekerjaan.
  - Checklist keselamatan 12 item (LOTO, APD, APAR, toolbox meeting, dll.).
  - Blok tanda tangan Pemohon, Pengawas, dan Pemberi Izin.
- **Cetak / PDF** — mencetak hanya dokumen yang sedang aktif dalam layout tabel formal (tombol dan navigasi disembunyikan saat cetak).
- **Export Excel** — mengunduh tabel aktif sebagai file `.xls`.
- **Simpan / Muat** — data tersimpan di `localStorage` browser; tombol **Data Contoh** memuat contoh pekerjaan kelistrikan, tombol **Kosongkan** mengosongkan formulir.
- Sudah terisi data contoh: *Pemasangan dan penarikan kabel panel distribusi* (tersengat listrik, jatuh dari ketinggian, tertimpa material, kebakaran/arc flash, luka potong) dengan pengendalian mengikuti hierarki pengendalian risiko.

## Cara Menggunakan

1. Buka `index.html` di browser (klik dua kali file-nya, atau buka lewat GitHub Pages bila di-deploy).
2. Pilih tab dokumen: HIRADC, JSA, atau Permit Kerja.
3. Isi data di kepala dokumen dan tabel. Tambah baris dengan tombol **+ Tambah Baris**, hapus baris dengan tombol ✕.
4. Klik **Simpan** untuk menyimpan isian di browser, **Muat** untuk memanggilnya kembali.
5. Klik **Cetak / PDF** untuk mencetak atau menyimpan sebagai PDF, atau **Export Excel** untuk file spreadsheet.

## Teknis

- 100% berjalan di browser (client-side): HTML + CSS + JavaScript vanilla, tanpa server, tanpa dependensi eksternal/CDN — bisa dipakai offline.
- Data hanya tersimpan di browser pengguna (`localStorage`), tidak dikirim ke mana pun.
- Responsif untuk penggunaan di ponsel.

## Catatan

Dokumen ini adalah alat bantu penyusunan — tetap sesuaikan dengan prosedur dan format resmi perusahaan Anda.
