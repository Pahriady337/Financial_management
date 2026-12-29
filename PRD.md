# Product Requirements Document (PRD)
## Financial management — Personal Financial Management Web App

**Versi:** 1.0  
**Tanggal:** 29 Desember 2026  
**Stack:** Frontend di **GitHub Pages** (HTML/CSS/JS) • Backend di **Google Apps Script (GAS)** • Database di **Google Sheets** • Storage di **Google Drive**

---

## 1. Ringkasan Produk

**Financial management** adalah aplikasi manajemen keuangan pribadi berbasis web yang memungkinkan pengguna mencatat pemasukan dan pengeluaran harian, memantau saldo, menganalisis tren pengeluaran per kategori, mengelola anggaran bulanan, serta mengatur profil pengguna.

### Tujuan Utama
1. Menyediakan antarmuka web responsif yang di-host secara gratis dan cepat melalui **GitHub Pages**.
2. Menggunakan **Google Apps Script** sebagai backend API tanpa server (*serverless*).
3. Memanfaatkan **Google Sheets (`management_sheet`)** sebagai database terstruktur, termasuk tab **`users`** untuk autentikasi dan manajemen akses login.
4. Memanfaatkan **Google Drive (`Foto_profile`)** sebagai penyimpanan foto profil pengguna.

---

## 2. Arsitektur Sistem & Susunan Folder

### 2.1 Susunan Folder Google Drive (Sesuai Struktur Saat Ini)
```text
Drive Saya/
└── Financial_management/
    ├── Data_sheet/
    │   └── management_sheet        # Google Spreadsheet utama (Database)
    └── Foto_profile/               # Folder penyimpanan file foto profil user
```

### 2.2 Susunan Repository GitHub (Frontend + Referensi Backend)
```text
Financial_management/
├── index.html                      # Redirect ke masuk.html atau beranda.html (cek sesi)
├── masuk.html                      # Halaman Login
├── beranda.html                    # Dashboard utama
├── analitik.html                   # Analitik pengeluaran & tren bulanan
├── riwayat.html                    # Daftar & pencarian riwayat transaksi
├── tambah-transaksi.html           # Form catat pemasukan / pengeluaran
├── anggaran-bulanan.html           # Pengaturan & monitoring anggaran bulanan
├── profil.html                     # Profil user, foto profil, keamanan, & logout
├── assets/
│   ├── js/
│   │   ├── config.js               # URL Web App Google Apps Script
│   │   ├── api.js                  # Wrapper fetch ke GAS (auth & CRUD)
│   │   ├── auth.js                 # Cek session_token, guard halaman, logout
│   │   └── pages/                  # Script khusus per halaman
│   └── css/                        # Stylesheet tambahan (jika dipisah)
├── apps-script/                    # Backup/source code Google Apps Script
│   ├── Code.gs                     # Entry point doGet / doPost & routing
│   ├── Auth.gs                     # Login, verifikasi token, hash password
│   ├── Setup.gs                    # Generator otomatis tab & header di management_sheet
│   ├── Transactions.gs             # CRUD transaksi & ringkasan beranda/analitik
│   ├── Budget.gs                   # Get & update anggaran bulanan
│   └── Profile.gs                  # Update profil & upload foto ke Foto_profile
└── PRD.md                          # Dokumen ini
```

> **Catatan Navigasi UI:** Pada file HTML hasil export Stitch saat ini, link navigasi masih mengarah ke path seperti `../beranda/Beranda.html`, `../analitik/Analitik.html`, `../riwayat/Riwayat.html`, `../anggaran/Anggaran.html`, `../tambah-transaksi/TambahTransaksi.html`, `../profil/Profil.html`, dan `../masuk/Masuk.html`. Sebelum deploy ke GitHub Pages, seluruh `href` perlu disesuaikan menjadi path flat (`beranda.html`, `analitik.html`, `riwayat.html`, `anggaran-bulanan.html`, `tambah-transaksi.html`, `profil.html`, `masuk.html`).

---

## 3. Desain Database Google Sheets (`management_sheet`)

Spreadsheet `management_sheet` di dalam folder `Financial_management/Data_sheet/` memiliki **4 tab (sheet)** utama:

### 3.1 Sheet `users` (Manajemen Login & Akun)
Digunakan untuk mengatur siapa saja yang dapat login, kredensial, status akun, sesi aktif, dan referensi foto profil.

| Kolom | Tipe Data | Wajib | Keterangan |
| :--- | :--- | :---: | :--- |
| `user_id` | String (UUID / `USR-001`) | Ya | Primary key unik user |
| `username` | String | Ya | Username unik untuk login (mis. `Pahriady`) |
| `nama` | String | Ya | Nama lengkap tampil di Beranda & Profil |
| `email` | String (lowercase) | Tidak | Email user |
| `password_hash` | String (Hex SHA-256) | Ya | Hash password (`SHA-256(salt + password)`), **tidak boleh plaintext** |
| `salt` | String | Ya | Salt acak per user untuk hashing password |
| `role` | Enum (`admin` \| `user`) | Ya | Hak akses pengguna |
| `status` | Enum (`active` \| `inactive` \| `suspended`) | Ya | Hanya `active` yang diizinkan login |
| `foto_profile_file_id` | String | Tidak | ID file gambar di folder `Foto_profile` Google Drive |
| `foto_profile_url` | String (URL) | Tidak | URL thumbnail/view foto profil |
| `session_token` | String | Tidak | Token sesi aktif hasil login |
| `token_expired_at` | ISO Timestamp | Tidak | Waktu kedaluwarsa token (mis. +7 hari dari login) |
| `last_login` | ISO Timestamp | Tidak | Waktu login terakhir |
| `created_at` | ISO Timestamp | Ya | Waktu akun dibuat |
| `updated_at` | ISO Timestamp | Ya | Waktu terakhir data akun diperbarui |

**Contoh Baris Awal (`users`):**
```csv
user_id,username,nama,email,password_hash,salt,role,status,foto_profile_file_id,foto_profile_url,session_token,token_expired_at,last_login,created_at,updated_at
USR-001,Pahriady,Pahriady,pahriady337@gmail.com,<sha256_hash>,<random_salt>,admin,active,,,,,,,2026-12-29T00:00:00Z,2026-12-29T00:00:00Z
```

---

### 3.2 Sheet `transactions` (Transaksi Keuangan)
Menyimpan seluruh catatan pemasukan dan pengeluaran per `user_id`.

| Kolom | Tipe Data | Wajib | Keterangan |
| :--- | :--- | :---: | :--- |
| `trx_id` | String (`TRX-...`) | Ya | Primary key transaksi |
| `user_id` | String | Ya | Foreign key ke `users.user_id` |
| `type` | Enum (`income` \| `expense`) | Ya | Jenis transaksi: Pemasukan / Pengeluaran |
| `amount` | Number (Integer) | Ya | Nominal dalam Rupiah (tanpa titik/koma) |
| `category` | String | Ya | Contoh: `Makanan`, `Transportasi`, `Belanja`, `Tagihan`, `Hiburan`, `Kesehatan`, `Pemasukan` |
| `note` | String | Ya | Catatan / nama barang / deskripsi transaksi |
| `trx_date` | String (`YYYY-MM-DD`) | Ya | Tanggal transaksi |
| `trx_time` | String (`HH:mm`) | Tidak | Jam transaksi (WIB) |
| `created_at` | ISO Timestamp | Ya | Waktu pencatatan |
| `updated_at` | ISO Timestamp | Ya | Waktu pembaruan terakhir |

---

### 3.3 Sheet `budgets` (Anggaran Bulanan)
Menyimpan batas anggaran bulanan per user dan per bulan.

| Kolom | Tipe Data | Wajib | Keterangan |
| :--- | :--- | :---: | :--- |
| `budget_id` | String (`BDG-...`) | Ya | Primary key anggaran |
| `user_id` | String | Ya | Foreign key ke `users.user_id` |
| `month_year` | String (`YYYY-MM`) | Ya | Periode anggaran, mis. `2026-12` |
| `limit_amount` | Number (Integer) | Ya | Batas anggaran bulanan (mis. `6000000`) |
| `updated_at` | ISO Timestamp | Ya | Waktu terakhir diubah |

---

### 3.4 Sheet `categories` (Referensi Kategori & Ikon)
Menyimpan daftar kategori standar agar konsisten antara UI dan grafik analitik.

| Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `category_id` | String | ID kategori (`CAT-01`, dst.) |
| `name` | String | Nama kategori (`Makanan & Minuman`, `Transportasi`, `Belanja`, `Tagihan & Utilitas`, `Hiburan`, `Kesehatan`, `Gaji / Pemasukan`) |
| `type` | Enum (`income` \| `expense`) | Jenis transaksi |
| `icon` | String | Nama ikon Material Symbols (`restaurant`, `directions_car`, `shopping_bag`, `bolt`, `movie`, `medication`, `payments`) |

---

## 4. Spesifikasi Fitur per Halaman (Mapping UI)

### 4.1 Masuk (`masuk.html`)
- **Input:** Username (`type="text"`), Kata Sandi (`type="password"`, tombol toggle `visibility`).
- **Alur:**
  1. User menekan tombol **Masuk**.
  2. Frontend mengirim `POST` `action=login` dengan `{ username, password }`.
  3. Backend memeriksa sheet `users`: username (atau email) cocok, `status === "active"`, dan `password_hash` valid.
  4. Jika valid: backend membuat `session_token` baru, mengisi `token_expired_at` & `last_login`, lalu mengembalikan data user (`user_id`, `nama`, `email`, `role`, `foto_profile_url`, `session_token`).
  5. Frontend menyimpan `session_token` di `localStorage` dan mengarahkan ke `beranda.html`.
- **Error Handling:** Tampilkan pesan jelas jika email/password salah atau akun berstatus `inactive`/`suspended`.

### 4.2 Beranda (`beranda.html`)
- **Komponen UI:**
  - Sapaan personal (`Selamat Pagi/Siang/Sore/Malam, {nama}`) & avatar user.
  - Kartu **Total Saldo** dengan tombol toggle sembunyikan/tampilkan nominal (`visibility`).
  - Ringkasan bulan berjalan: **Pemasukan** (`+ Rp ...`) dan **Pengeluaran** (`- Rp ...`).
  - Tombol aksi cepat: **Masuk** (`tambah-transaksi.html?type=income`) dan **Keluar** (`tambah-transaksi.html?type=expense`).
  - Daftar **Riwayat Terbaru** (4–5 transaksi terakhir) dengan link ke `riwayat.html`.
- **Data:** Diambil dari `getDashboard` berdasarkan `user_id` pada bulan aktif.

### 4.3 Tambah Transaksi (`tambah-transaksi.html`)
- **Komponen UI:**
  - Toggle jenis transaksi: **Pengeluaran** / **Pemasukan**.
  - Input **Nominal (Rp)** + tombol cepat (`Rp 25rb`, `Rp 50rb`, `Rp 100rb`).
  - Input **Tanggal** (`date-input`).
  - Pilihan **Kategori** (`Makanan`, `Transport`, `Belanja`, `Tagihan`, dll.).
  - Input **Catatan / Barang** (`note-input`).
- **Alur:** Submit mengirim `createTransaction` ke Apps Script, lalu redirect ke `beranda.html` atau `riwayat.html` dengan notifikasi sukses.

### 4.4 Riwayat Transaksi (`riwayat.html`)
- **Komponen UI:**
  - Input pencarian real-time (`search-input`) berdasarkan catatan atau kategori.
  - Filter tab: **Semua**, **Pemasukan**, **Pengeluaran** (mendukung query param `?filter=income|expense`).
  - Pengelompokan transaksi per tanggal (`Hari Ini`, `Kemarin`, `26 Des 2026`, dst.).
  - Aksi tambahan yang direkomendasikan: Edit & Hapus transaksi.

### 4.5 Analitik (`analitik.html`)
- **Komponen UI:**
  - Filter periode: **Bulan** / **Tahun** dan selector 6 bulan terakhir (`Jul 2026` – `Des 2026`).
  - Total Pengeluaran bulan terpilih + persentase perbandingan terhadap bulan sebelumnya (`lebih hemat` / `lebih boros`).
  - Grafik tren pengeluaran bulanan.
  - Daftar **Kategori Teratas** lengkap dengan persentase kontribusi dan total nominal.

### 4.6 Anggaran Bulanan (`anggaran-bulanan.html`)
- **Komponen UI:**
  - Batas Anggaran bulan terpilih (`Rp ...`) dengan tombol **Ubah**, **Simpan**, dan **Batal**.
  - Indikator **terpakai** vs **tersisa** dan persentase pemakaian (`57,5% terpakai`).
  - Rincian pengeluaran per kategori.
  - Banner **Tips Keuangan** dinamis (mis. jika pemakaian < 60% tampilkan pesan positif; jika > 80% tampilkan peringatan).

### 4.7 Profil (`profil.html`)
- **Komponen UI:**
  - Foto profil (dari folder `Foto_profile` di Google Drive), **Nama**, dan **Email**.
  - Kartu **Kesehatan Keuangan Anda** (skor & status dinamis berdasarkan rasio tabungan/anggaran).
  - Menu **Informasi Pribadi** (ubah nama & upload foto profil baru ke `Foto_profile`).
  - Menu **Keamanan & Privasi** (ubah password).
  - Tautan cepat ke **Anggaran Bulanan** & **Laporan Keuangan (Analitik)**.
  - Tombol **Keluar** (`logout`): menghapus `session_token` di server & `localStorage`, lalu redirect ke `masuk.html`.

---

## 5. Kontrak API Google Apps Script

Semua endpoint diakses melalui **Web App URL** GAS (`https://script.google.com/macros/s/{DEPLOYMENT_ID}/exec`) menggunakan method `POST` dengan `Content-Type: text/plain;charset=utf-8` (untuk menghindari CORS preflight di browser terhadap Google Apps Script).

### Format Request Umum
```json
{
  "action": "nama_action",
  "token": "session_token_user",
  "payload": {}
}
```

### Format Response Umum
```json
{
  "success": true,
  "message": "OK",
  "data": {}
}
```

### Daftar Action API

| Action | Auth | Payload Utama | Deskripsi |
| :--- | :---: | :--- | :--- |
| `login` | Tidak | `{ email, password }` | Validasi user di sheet `users`, kembalikan `session_token` & profil |
| `logout` | Ya | `{}` | Kosongkan `session_token` di sheet `users` |
| `verifySession` | Ya | `{}` | Cek validitas & masa berlaku token |
| `getDashboard` | Ya | `{ monthYear }` | Hitung total saldo, pemasukan/pengeluaran bulan ini, & 5 transaksi terbaru |
| `getTransactions` | Ya | `{ filter, search, monthYear }` | Ambil daftar transaksi milik user |
| `createTransaction` | Ya | `{ type, amount, category, note, trx_date, trx_time }` | Tambah baris baru di sheet `transactions` |
| `updateTransaction` | Ya | `{ trx_id, ...fields }` | Edit transaksi milik user |
| `deleteTransaction` | Ya | `{ trx_id }` | Hapus transaksi milik user |
| `getAnalytics` | Ya | `{ mode, monthYear }` | Agregasi pengeluaran 6 bulan terakhir & breakdown per kategori |
| `getBudget` | Ya | `{ monthYear }` | Ambil limit anggaran & total terpakai bulan tersebut |
| `updateBudget` | Ya | `{ monthYear, limit_amount }` | Simpan/update batas anggaran di sheet `budgets` |
| `getProfile` | Ya | `{}` | Ambil data profil & skor kesehatan keuangan |
| `updateProfile` | Ya | `{ nama }` | Update nama user di sheet `users` |
| `uploadProfilePhoto` | Ya | `{ base64Data, mimeType, fileName }` | Simpan gambar ke folder `Foto_profile`, hapus/replace foto lama, update `users` |
| `changePassword` | Ya | `{ oldPassword, newPassword }` | Verifikasi password lama lalu update `password_hash` & `salt` |

---

## 6. Keamanan & Non-Functional Requirements

1. **Perlindungan Password:** Password tidak pernah disimpan dalam bentuk teks biasa di sheet `users`. Gunakan `Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + password)` di Google Apps Script.
2. **Isolasi Data User:** Setiap query `transactions`, `budgets`, dan `users` wajib memfilter berdasarkan `user_id` dari `session_token` yang terverifikasi—bukan dari input client.
3. **Validasi Status Akun:** Jika admin mengubah kolom `status` user menjadi `inactive` atau `suspended` di sheet `users`, token lama harus langsung ditolak oleh `verifySession`.
4. **Validasi Upload Foto:** Folder `Foto_profile` hanya menerima file gambar (`image/jpeg`, `image/png`, `image/webp`) dengan batas ukuran maksimal (mis. 2 MB).
5. **Konfigurasi Deployment GAS:**
   - *Execute as:* **Me** (pemilik `management_sheet` & folder `Foto_profile`).
   - *Who has access:* **Anyone** (agar frontend di GitHub Pages dapat memanggil API, sementara otorisasi tetap dikontrol oleh `session_token` di aplikasi).

---

## 7. Roadmap Implementasi

1. **Fase 1 — Setup Google Drive & Sheets:**
   - Catat **Spreadsheet ID** dari `management_sheet` dan **Folder ID** dari `Foto_profile`.
   - Buat script `Setup.gs` di Apps Script untuk otomatis membuat tab `users`, `transactions`, `budgets`, `categories` beserta header dan 1 user awal.
2. **Fase 2 — Backend Google Apps Script:**
   - Implementasi `Code.gs`, `Auth.gs`, `Transactions.gs`, `Budget.gs`, dan `Profile.gs`.
   - Deploy sebagai Web App dan uji endpoint `login` serta CRUD menggunakan Postman/curl.
3. **Fase 3 — Integrasi Frontend (GitHub):**
   - Rapikan link navigasi antar 7 file HTML.
   - Tambahkan `assets/js/config.js`, `api.js`, dan `auth.js`.
   - Hubungkan setiap halaman dengan data dinamis dari Apps Script.
4. **Fase 4 — Hosting & Uji Coba:**
   - Push ke repository GitHub dan aktifkan **GitHub Pages**.
   - Uji alur end-to-end: Login -> Beranda -> Tambah Transaksi -> Riwayat -> Analitik -> Anggaran -> Upload Foto Profil -> Logout.
