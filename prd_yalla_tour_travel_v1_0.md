# PRD — Yalla Tour & Travel v1.0

> Platform pemesanan paket umroh dan wisata halal lengkap dengan portal jemaah, pelacakan berkas/visa, dan sistem kemitraan agen.
> **Untuk:** Calon jemaah, jemaah terdaftar, agen/reseller, CS operasional, dan admin travel
> **Platform:** Web responsif (mobile-first)
> **Stack:** Next.js (atau Laravel) + PostgreSQL/MySQL + Tailwind CSS

---

## 1. Ringkasan Produk

- **Masalah:** Pendaftaran jemaah, bukti transfer cicilan, dan dokumen (KTP/KK/Paspor) sering tercecer di chat WhatsApp; jemaah sering bertanya ulang soal status visa/cicilan; pencatatan komisi agen rawan salah hitung.
- **Tujuan:** Memusatkan katalog paket, booking seat, cicilan bertahap, verifikasi dokumen/visa, serta pelacakan referral agen dalam satu web yang kredibel dan SEO-friendly.
- **Ukuran sukses:** Pendaftaran hingga kunci seat selesai kurang dari 5 menit; verifikasi cicilan dan dokumen per jemaah selesai kurang dari 2 menit; rekap komisi agen per keberangkatan otomatis tanpa hitung manual.

---

## 2. Scope yang Dipilih

| Keputusan         | Pilihan                                    | Artinya untuk produk                                                                         |
| ----------------- | ------------------------------------------ | -------------------------------------------------------------------------------------------- |
| Fokus utama       | 1D — Lengkap + Portal Jemaah & Agen        | Ada web publik, booking seat, portal cek progres jemaah, dan dashboard referral agen         |
| Layanan           | 2B — Umroh + Wisata Halal                  | Katalog mendukung kategori Umroh dan Tour/Wisata Halal (domestik & internasional)            |
| Pembayaran        | 3B — Transfer manual + DP & Cicilan        | Jemaah unggah bukti transfer DP/cicilan; admin/CS verifikasi dan saldo otomatis terpotong    |
| Dokumen & Progres | 4C — Upload + Tracking Visa & Perlengkapan | Portal menampilkan status berkas, proses visa, jadwal manasik, dan serah-terima perlengkapan |
| Role pengguna     | 5C — Admin, CS/Ops, Agen, Jemaah           | Pemisahan hak akses antara pengelola sistem, staf harian, mitra penjual, dan jemaah          |
| Skala bulanan     | 6B — 50–300 jemaah/bulan                   | Mendukung manajemen banyak grup/kloter keberangkatan sekaligus dengan kuota seat real-time   |
| Stack teknologi   | 7C — Next.js / Laravel + Database          | Custom web dengan performa tinggi, SEO kuat untuk halaman paket, dan tampilan fleksibel      |

**Asumsi:** Notifikasi penting (konfirmasi DP, berkas ditolak, jadwal manasik) dikirim lewat tombol/link WhatsApp terformat dari dashboard CS pada tahap MVP; integrasi WhatsApp API otomatis masuk Tahap 2.

---

## 3. Peran Pengguna

| Role                | Siapa                          | Bisa melakukan                                                                              |
| ------------------- | ------------------------------ | ------------------------------------------------------------------------------------------- |
| Pengunjung (Publik) | Calon jemaah mencari paket     | Melihat katalog, membandingkan paket, baca itinerary, klik daftar                           |
| Jemaah              | Pembeli paket (mis. Pak Ahmad) | Booking seat, unggah bukti DP/cicilan, unggah dokumen, pantau visa & perlengkapan           |
| Agen / Reseller     | Mitra penjual (mis. Bu Rina)   | Bagikan link referral, daftarkan jemaah, pantau status jemaah, lihat & tarik komisi         |
| CS / Staf Ops       | Staf harian kantor travel      | Verifikasi bukti transfer, cek kelengkapan dokumen, update status visa & perlengkapan       |
| Admin               | Pemilik / Manajer Travel       | Kelola paket & jadwal kloter, atur skema komisi agen, approve pencairan komisi, kelola user |

---

## 4. Peta Fitur

| Modul                | Fitur                                                                    | Role         | Prioritas |
| -------------------- | ------------------------------------------------------------------------ | ------------ | --------- |
| Katalog & Profil     | Halaman beranda, legalitas/izin PPIU, testimoni, galeri                  | Publik       | MVP       |
| Katalog & Profil     | Daftar & filter paket (Umroh / Wisata Halal, bulan, harga)               | Publik       | MVP       |
| Katalog & Profil     | Detail paket (itinerary, hotel, maskapai, sisa seat, harga kamar)        | Publik       | MVP       |
| Booking & Seat       | Form pendaftaran jemaah + pilih tipe kamar (Quad/Triple/Double)          | Jemaah, Agen | MVP       |
| Booking & Seat       | Penguncian kuota seat otomatis + kode booking unik                       | Sistem       | MVP       |
| Pembayaran & Cicilan | Upload bukti transfer DP & cicilan bertahap                              | Jemaah       | MVP       |
| Pembayaran & Cicilan | Verifikasi pembayaran (Terima/Tolak) + riwayat & sisa tagihan            | CS, Admin    | MVP       |
| Pembayaran & Cicilan | Cetak/unduh kuitansi pembayaran (PDF)                                    | Jemaah, CS   | MVP       |
| Dokumen & Progres    | Upload berkas (KTP, KK, Paspor, Foto, Vaksin)                            | Jemaah       | MVP       |
| Dokumen & Progres    | Checklist verifikasi berkas + catatan revisi                             | CS           | MVP       |
| Dokumen & Progres    | Pelacakan status Visa, Perlengkapan (koper/ihram), & Jadwal Manasik      | Jemaah, CS   | MVP       |
| Sistem Agen          | Link referral unik per agen (otomatis menempel saat jemaah daftar)       | Agen         | MVP       |
| Sistem Agen          | Dashboard agen: daftar jemaah, status lunas, estimasi & saldo komisi     | Agen         | MVP       |
| Sistem Agen          | Pengajuan & persetujuan pencairan komisi agen                            | Agen, Admin  | MVP       |
| Manajemen Paket      | CRUD paket, jadwal kloter keberangkatan, kuota seat, dan status aktif    | Admin        | MVP       |
| Manajemen Paket      | Pengaturan nominal/persentase komisi per paket                           | Admin        | MVP       |
| Dashboard Ops        | Ringkasan omzet, sisa seat per kloter, antrean verifikasi bayar & berkas | CS, Admin    | MVP       |
| Notifikasi Otomatis  | Integrasi WhatsApp API (pengingat jatuh tempo cicilan & info manasik)    | Sistem       | Nanti     |
| Pembayaran Online    | Payment gateway otomatis (VA, QRIS, e-wallet)                            | Jemaah       | Nanti     |
| Manifest & ID Card   | Export manifest Excel/PDF & generate ID Card jemaah otomatis             | CS, Admin    | Nanti     |
| Laporan Keuangan     | Rekap laba-rugi per kloter & pencatatan vendor (hotel/maskapai)          | Admin        | Nanti     |

---

## 5. Rancangan Fitur (Modul MVP)

### 5.1 Katalog & Profil Publik

**Tujuan:** Membangun kepercayaan calon jemaah dan memudahkan pencarian paket Umroh maupun Wisata Halal.

- **Beranda & Profil** — Menampilkan keunggulan Yalla Tour & Travel, nomor izin resmi, testimoni, dan paket unggulan.
- **Filter Paket** — Pengunjung menyaring paket berdasarkan kategori (Umroh / Wisata Halal), bulan keberangkatan, dan rentang harga.
- **Detail Paket** — Menampilkan rincian hari per hari (itinerary), nama hotel & jarak ke masjid, maskapai, fasilitas termasuk/tidak termasuk, sisa seat real-time, dan opsi harga kamar.
- **Tombol Konsultasi WA** — Mengarahkan pengunjung ke WhatsApp CS dengan pesan otomatis berisi nama paket yang sedang dilihat.

**Aturan penting:**

- Paket yang kuota seat-nya 0 otomatis tampil dengan label "Penuh / Sold Out" dan tombol booking dinonaktifkan.
- Jika pengunjung masuk lewat link referral agen (`?ref=KODEAGEN`), sistem menyimpan kode agen tersebut di sesi browser selama 30 hari.

### 5.2 Booking & Penguncian Seat

**Tujuan:** Mengubah calon jemaah menjadi pendaftar resmi dengan data terstruktur dan kuota terjaga.

- **Form Booking** — Jemaah memilih paket, jadwal keberangkatan, tipe kamar (Quad/Triple/Double), jumlah peserta, dan mengisi data diri dasar.
- **Kode Booking & Akun Portal** — Setelah submit, sistem membuat kode booking (mis. `YLL-2612-001`) dan akses login ke Portal Jemaah (via nomor WA/email + password).
- **Status Booking** — Menampilkan progres: `Menunggu DP` → `Seat Terkunci (DP Lunas)` → `Lunas` → `Selesai` / `Batal`.

**Aturan penting:**

- Kuota seat berkurang sementara saat booking dibuat; jika DP tidak diunggah dalam 48 jam, status otomatis menjadi `Kedaluwarsa` dan seat kembali ke kuota.
- Satu transaksi booking bisa memuat lebih dari satu jemaah (misal satu keluarga) agar pembayaran DP bisa digabung.

### 5.3 Pembayaran & Cicilan Bertahap

**Tujuan:** Mengelola pembayaran DP dan cicilan transfer manual secara transparan bagi jemaah dan CS.

- **Upload Bukti Transfer** — Jemaah memilih jenis bayar (DP / Cicilan / Pelunasan), memasukkan nominal, memilih rekening tujuan Yalla Tour, dan mengunggah foto struk.
- **Verifikasi Pembayaran** — CS/Admin melihat antrean bukti transfer, mencocokkan mutasi, lalu klik `Terima` atau `Tolak` (wajib isi alasan jika ditolak).
- **Kartu Tagihan & Kuitansi** — Portal menampilkan total harga paket, total terbayar, sisa tagihan, tenggat pelunasan (H-30), dan tombol unduh kuitansi PDF untuk setiap transaksi yang diterima.

**Aturan penting:**

- Pembayaran yang sudah berstatus `Diterima` tidak bisa diubah nominalnya oleh CS; koreksi hanya bisa dilakukan oleh Admin dengan catatan audit.
- Sisa tagihan otomatis terhitung ulang segera setelah status pembayaran berubah menjadi `Diterima`.

### 5.4 Portal Jemaah: Dokumen, Visa & Perlengkapan

**Tujuan:** Memudahkan jemaah melengkapi syarat keberangkatan dan memantau persiapan tanpa terus bertanya ke CS.

- **Upload Dokumen** — Jemaah mengunggah scan/foto KTP, KK, Paspor, Pas Foto, dan Sertifikat Vaksin (jika disyaratkan) langsung dari HP.
- **Verifikasi Berkas** — CS menandai tiap dokumen sebagai `Valid` atau `Perlu Revisi` (disertai catatan, mis. "Paspor buram / masa berlaku kurang dari 6 bulan").
- **Tracker Progres Keberangkatan** — Jemaah melihat 4 indikator status: Kelengkapan Berkas, Proses Visa (`Belum` / `Diajukan` / `Terbit`), Perlengkapan (`Belum Diambil` / `Dikirim` / `Diterima`), dan Jadwal Manasik (tanggal, lokasi/link Zoom).

**Aturan penting:**

- Status Visa hanya bisa diubah menjadi `Diajukan` oleh CS jika seluruh dokumen wajib jemaah sudah berstatus `Valid`.

### 5.5 Sistem Agen / Reseller

**Tujuan:** Mendorong penjualan lewat mitra dengan pelacakan referral dan komisi yang transparan.

- **Link Referral Unik** — Setiap agen aktif mendapat kode dan link referral yang bisa langsung disalin atau dibagikan ke WhatsApp.
- **Input Jemaah oleh Agen** — Agen juga bisa mendaftarkan jemaah secara manual dari dashboard-nya jika jemaah kesulitan mengisi form sendiri.
- **Tracking Komisi** — Menampilkan daftar jemaah binaan, status pembayaran mereka, komisi `Tertunda` (baru DP), dan komisi `Tersedia` (jemaah sudah lunas).
- **Pencairan Komisi** — Agen mengajukan penarikan saldo komisi ke rekening terdaftar; Admin memverifikasi dan mengunggah bukti transfer pencairan.

**Aturan penting:**

- Komisi agen baru berstatus `Tersedia` (bisa ditarik) setelah jemaah terkait berstatus `Lunas` (atau sesuai aturan DP lunas yang ditetapkan Admin).
- Jika jemaah batal berangkat dan refund, komisi terkait otomatis dibatalkan.

### 5.6 Manajemen Paket & Kloter (Admin)

**Tujuan:** Memungkinkan Admin memperbarui penawaran umroh dan tour secara mandiri tanpa bantuan developer.

- **CRUD Paket & Kloter** — Admin menambah/mengedit detail paket, foto, itinerary, harga per tipe kamar, kuota seat, dan tanggal keberangkatan.
- **Atur Skema Komisi** — Admin menetapkan nominal komisi agen per paket (mis. Rp 1.000.000 per jemaah).
- **Kelola User & Role** — Admin membuat akun CS dan menyetujui/menonaktifkan akun Agen.

**Aturan penting:**

- Paket yang sudah memiliki jemaah terdaftar tidak boleh dihapus permanen; hanya boleh diubah statusnya menjadi `Arsip / Nonaktif`.

### 5.7 Dashboard Operasional (CS & Admin)

**Tujuan:** Memberi pandangan cepat atas pekerjaan harian yang butuh tindakan segera.

- **Kartu Ringkasan** — Menampilkan jumlah booking baru, bukti transfer menunggu verifikasi, berkas menunggu cek, dan sisa seat kloter terdekat.
- **Daftar Jemaah per Kloter** — Filter cepat berdasarkan grup keberangkatan untuk melihat siapa yang belum lunas, berkas kurang, atau belum ambil perlengkapan.

**Aturan penting:**

- CS hanya melihat data operasional jemaah dan verifikasi; ringkasan omzet total dan persetujuan pencairan komisi agen hanya tampil untuk Admin.

---

## 6. Flow Utama

### Flow 1 — Booking Paket & Bayar DP (Calon Jemaah)

```text
1. Pengunjung buka katalog (opsional lewat link ?ref=AGEN01) → pilih paket & jadwal
   ↓
2. Isi form booking (data jemaah, tipe kamar) → klik "Kunci Seat"
   ↓
3. Sistem buat Kode Booking + kunci seat 48 jam + tampilkan nomor rekening & nominal DP
   ↓
4. Jemaah transfer DP (mis. Rp 5.000.000) → unggah bukti transfer di Portal Jemaah
   ↓
5. CS cek mutasi → klik "Terima"  →  ❌ Bukti tidak valid → Tolak + isi alasan → Jemaah unggah ulang
   ↓
6. Status jadi "Seat Terkunci", sisa tagihan terupdate, kuitansi DP tersedia
```

### Flow 2 — Lengkapi Berkas & Update Visa (Jemaah & CS)

```text
1. Jemaah login Portal → buka menu Dokumen → unggah KTP, KK, Paspor, Foto
   ↓
2. CS buka antrean Verifikasi Berkas → periksa kejelasan & masa berlaku paspor
   ↓
3. CS tandai tiap berkas "Valid"  →  ❌ Buram/kurang → tandai "Perlu Revisi" + catatan → Jemaah unggah ulang
   ↓
4. Semua berkas Valid → CS ubah status Visa ke "Diajukan", lalu "Terbit" saat selesai
   ↓
5. CS update status Perlengkapan ("Diterima") & isi Jadwal Manasik → Jemaah melihat progres 100% di Portal
```

### Flow 3 — Referral & Pencairan Komisi (Agen & Admin)

```text
1. Agen salin link referral dari Dashboard Agen → bagikan ke calon jemaah
   ↓
2. Calon jemaah daftar & DP terverifikasi → nama jemaah muncul di Dashboard Agen (komisi: Tertunda)
   ↓
3. Jemaah melunasi paket → sistem otomatis ubah status komisi menjadi "Tersedia"
   ↓
4. Agen klik "Tarik Komisi" → masukkan nominal & rekening tujuan
   ↓
5. Admin cek pengajuan → transfer ke rekening agen → klik "Selesai" + unggah bukti  →  ❌ Data rekening salah → Tolak + catatan
   ↓
6. Saldo komisi agen berkurang dan riwayat pencairan tercatat
```

### Flow 4 — Kelola Kloter & Monitor Pelunasan (CS / Admin)

```text
1. Admin buat Paket + jadwal keberangkatan + kuota (mis. 45 seat) + komisi agen
   ↓
2. CS pantau daftar jemaah per kloter di Dashboard Operasional
   ↓
3. Filter jemaah "Belum Lunas" atau "Berkas Kurang" menjelang H-30
   ↓
4. CS klik tombol WA di baris jemaah untuk kirim pengingat terformat
```

---

## 7. Struktur Menu

```text
PUBLIK (PENGUNJUNG)
├── Beranda
├── Paket Umroh
├── Wisata Halal & Tour
├── Tentang Kami & Legalitas
├── Galeri & Testimoni
└── Masuk / Daftar

JEMAAH (PORTAL)
├── Ringkasan Progres (Status Seat, Tagihan, Visa, Manasik)
├── Pembayaran & Cicilan (Upload Bukti, Riwayat, Kuitansi PDF)
├── Dokumen Saya (Upload KTP/KK/Paspor & Status Validasi)
├── Jadwal Manasik & Perlengkapan
└── Profil Akun

AGEN / RESELLER
├── Dashboard Agen (Link Referral & Ringkasan Komisi)
├── Jemaah Saya (Daftar Jemaah & Tombol Daftarkan Jemaah)
├── Komisi & Pencairan (Riwayat & Ajukan Tarik Saldo)
└── Profil & Rekening Bank

CS / STAF OPERASIONAL
├── Dashboard Harian (Antrean Verifikasi)
├── Daftar Booking & Jemaah (Filter per Kloter)
├── Verifikasi Pembayaran
├── Verifikasi Dokumen
└── Update Visa, Perlengkapan & Manasik

ADMIN
└── (Sama seperti CS / Staf Operasional) +
    ├── Manajemen Paket & Kloter
    ├── Manajemen Agen & Pencairan Komisi
    ├── Laporan Ringkas per Kloter
    └── Pengaturan Website & Pengguna
```

---

## 8. Data Inti

| Data          | Field kunci                                                                                                             | Dipakai di                |
| ------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| `users`       | id, nama, email, no_wa, password_hash, role, status_aktif                                                               | Semua modul               |
| `packages`    | id, judul, kategori, deskripsi, itinerary, hotel, maskapai, harga_quad, harga_triple, harga_double, komisi_agen, status | Katalog, Manajemen Paket  |
| `departures`  | id, package_id, tanggal_berangkat, kuota_total, kuota_terisi, jadwal_manasik, status                                    | Katalog, Booking, Ops     |
| `bookings`    | id, kode_booking, user_id, departure_id, agent_id, tipe_kamar, jumlah_jemaah, total_harga, status_booking, batas_dp     | Booking, Pembayaran, Agen |
| `pilgrims`    | id, booking_id, nama_lengkap, nik, no_paspor, status_visa, status_perlengkapan                                          | Booking, Dokumen, Ops     |
| `payments`    | id, booking_id, jenis_bayar, nominal, bukti_url, status_verifikasi, catatan, verified_by, verified_at                   | Pembayaran, Ops           |
| `documents`   | id, pilgrim_id, jenis_dokumen, file_url, status_validasi, catatan_revisi                                                | Dokumen, Ops              |
| `commissions` | id, agent_id, booking_id, nominal, status_komisi, payout_id                                                             | Sistem Agen, Admin        |
| `payouts`     | id, agent_id, nominal, info_rekening, status, bukti_transfer_url, processed_at                                          | Sistem Agen, Admin        |

---

## 9. Rencana Rilis

- **Tahap 1 — MVP (± 4–6 minggu):** Katalog publik, booking seat, pembayaran DP/cicilan manual, portal jemaah (dokumen, visa, perlengkapan), sistem referral/komisi agen, dan dashboard CS/Admin.
- **Tahap 2 (± 2–3 minggu):** Integrasi WhatsApp API untuk notifikasi otomatis, export manifest keberangkatan & ID Card otomatis.
- **Tahap 3:** Payment gateway otomatis (VA/QRIS) dan modul laporan laba-rugi per kloter.

---

## 10. Prompt Lanjutan

```text
Bangun website "Yalla Tour & Travel" sesuai PRD v1.0 di atas.

Stack: Next.js (App Router) + TypeScript + Tailwind CSS + PostgreSQL (Prisma/Drizzle) — atau Laravel + MySQL + Tailwind CSS jika preferensi backend monolitik.
Urutan pengerjaan (Tahap 1 MVP):
1. Autentikasi multi-role (Jemaah, Agen, CS, Admin) + tangkap parameter ?ref= untuk referral agen.
2. Manajemen Paket & Kloter (Admin) + Katalog Publik (SEO-friendly, filter Umroh/Wisata Halal, detail paket & sisa seat real-time).
3. Booking Seat & Penguncian Kuota (kedaluwarsa 48 jam jika belum DP) + Pembayaran DP/Cicilan manual + Verifikasi CS + Kuitansi PDF.
4. Portal Jemaah: Upload & Verifikasi Dokumen + Tracker Visa, Perlengkapan, dan Jadwal Manasik.
5. Dashboard Agen (link referral, daftar jemaah, saldo komisi tertunda/tersedia, pengajuan pencairan) + Approval Pencairan di Admin.
6. Dashboard Operasional CS/Admin (antrean verifikasi & filter per kloter).

Aturan ketat:
- Ikuti PRD persis; jangan menambah fitur di luar MVP (seperti payment gateway atau WA API otomatis).
- Tanya dulu jika ada aturan bisnis yang ambigu sebelum menulis kode.
- Definisi selesai per modul: seluruh flow di Bagian 6 berjalan end-to-end sesuai hak akses role di Bagian 3 dan struktur menu di Bagian 7.
```
