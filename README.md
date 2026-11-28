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
  - Checklist keselamatan **bisa diedit penuh**: ubah teks tiap item langsung di tempatnya, tambah item baru dengan tombol **＋ Tambah Item**, hapus item dengan tombol ✕. Item standar bawaan ada 12 (LOTO, APD, APAR, toolbox meeting, dll.).
  - Blok tanda tangan dengan **label peran yang bisa diedit** (bawaan: Pemohon, Pengawas, Pemberi Izin) — sesuaikan dengan jabatan di perusahaan Anda.
- **Cetak / PDF** — mencetak hanya dokumen yang sedang aktif dalam layout tabel formal (tombol dan navigasi disembunyikan saat cetak).
- **Export Excel** — mengunduh tabel aktif sebagai file `.xls` (dengan lebar kolom, header berwarna, warna tingkat risiko, dan blok tanda tangan).
- **Export Word** — mengunduh dokumen aktif sebagai file `.doc` yang sudah terformat rapi dan siap pakai tanpa perlu diedit ulang: halaman A4 (HIRADC landscape, JSA & Permit portrait), margin 1,5 cm, judul besar di tengah, tabel berbingkai dengan header berwarna, ukuran huruf standar (HIRADC 9pt, lainnya 10pt), warna tingkat risiko, dan blok tanda tangan di bagian bawah.
- **Simpan / Muat** — data tersimpan di `localStorage` browser; tombol **Data Contoh** memuat contoh pekerjaan kelistrikan, tombol **Kosongkan** mengosongkan formulir.
- Sudah terisi data contoh: *Pemasangan dan penarikan kabel panel distribusi* (tersengat listrik, jatuh dari ketinggian, tertimpa material, kebakaran/arc flash, luka potong) dengan pengendalian mengikuti hierarki pengendalian risiko.

## Cara Menggunakan

1. Buka `index.html` di browser (klik dua kali file-nya, atau buka lewat GitHub Pages bila di-deploy).
2. Pilih tab dokumen: HIRADC, JSA, atau Permit Kerja.
3. Isi data di kepala dokumen dan tabel. Tambah baris dengan tombol **+ Tambah Baris**, hapus baris dengan tombol ✕. Di tab Permit Kerja, teks checklist bisa diklik dan diubah langsung; tombol **＋ Tambah Item** menambah item baru dan ✕ menghapus item.
4. Klik **Simpan** untuk menyimpan isian di browser, **Muat** untuk memanggilnya kembali.
5. Klik **Cetak / PDF** untuk mencetak atau menyimpan sebagai PDF, **Export Excel** untuk file spreadsheet, atau **Export Word** untuk file `.doc` yang sudah terformat rapi.

## Teknis

- 100% berjalan di browser (client-side): HTML + CSS + JavaScript vanilla, tanpa server, tanpa dependensi eksternal/CDN — bisa dipakai offline.
- Data hanya tersimpan di browser pengguna (`localStorage`), tidak dikirim ke mana pun.
- Responsif untuk penggunaan di ponsel.

## Update

- **Checklist Permit Kerja kini bisa diedit penuh** — teks tiap item bisa diubah, item bisa ditambah (**＋ Tambah Item**) dan dihapus (✕); item custom beserta status centangnya ikut tersimpan di `localStorage`. Tombol **Data Contoh** mengembalikan 12 item standar; **Kosongkan** menghilangkan centang tetapi mempertahankan item yang ada. Saat dicetak, checklist tampil sebagai tanda ☑/☐ + teks item (kontrol edit disembunyikan).
- **Label peran tanda tangan bisa diedit** — Pemohon / Pengawas / Pemberi Izin dapat diganti sesuai jabatan di perusahaan, dan ikut tersimpan serta tampil di hasil cetak dan Export Excel.
- **Blok tanda tangan kini ada di ketiga dokumen** — HIRADC (Disusun Oleh & Disetujui Oleh) dan JSA (Pengawas Lapangan & Perwakilan Tim Pelaksana) mendapat blok Persetujuan di bagian bawah seperti Permit Kerja, lengkap dengan label peran yang bisa diedit, ruang tanda tangan, dan kolom nama. Isian nama yang sebelumnya ada di kepala dokumen kini menyatu di blok tanda tangan ini, dan ikut tampil di hasil cetak, Export Excel, dan Export Word.
- **Export Word (.doc)** — tombol baru di ketiga tab. File hasil unduhan sudah terformat final (A4, HIRADC landscape / JSA & Permit portrait, margin 1,5 cm, judul 16pt, tabel berbingkai dengan header biru, huruf 9–10pt, warna tingkat risiko, blok tanda tangan) sehingga tinggal dibuka, dicetak, atau ditandatangani tanpa perlu mengubah ukuran huruf dan tata letak lagi.

## Catatan

Dokumen ini adalah alat bantu penyusunan — tetap sesuaikan dengan prosedur dan format resmi perusahaan Anda.
