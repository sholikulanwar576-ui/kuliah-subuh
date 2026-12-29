# Panduan Hubungkan Website → Google Form → Google Sheets → Email Kuliah Subuh

Alurnya sudah dirancang sesederhana mungkin tanpa perlu server/backend berbayar:

```text
Pengunjung klik "Jadi Peserta / Relawan / Mitra"
        ↓
Dialihkan ke Google Form (bisa auto-terisi nama & peran!)
        ↓
Data otomatis masuk ke Google Sheets (database)
        ↓
Google Apps Script otomatis kirim notifikasi ke info@kuliahsubuh.org
```

## Langkah 1: Buat Google Form
1. Buka https://forms.google.com menggunakan akun Google **Kuliah Subuh**.
2. Buat pertanyaan yang dibutuhkan, misalnya:
   - **Nama lengkap** (Jawaban singkat, Wajib)
   - **Nama panggilan** (Jawaban singkat, Wajib)
   - **Email aktif** (Jawaban singkat + validasi Email, Wajib)
   - **Nomor WhatsApp** (Jawaban singkat, Wajib)
   - **Daftar sebagai** (Dropdown/Pilihan ganda: `Peserta`, `Relawan`, `Mitra`, Wajib)
   - **Fakultas / Program Studi / Instansi** (Jawaban singkat)
   - **Ceritakan singkat alasan atau kebutuhanmu** (Paragraf, Opsional)
   - **Persetujuan Privasi & SOP** (Kotak centang, Wajib)
3. Pastikan di **Setelan (Settings)** aktifkan opsi penyimpanan respons.

## Langkah 2: Hubungkan ke Google Sheets (Database)
1. Di Google Form, buka tab **Jawaban (Responses)**.
2. Klik ikon **Link to Sheets / Tautkan ke Spreadsheet** → **Buat spreadsheet baru**.
3. Sekarang setiap ada pendaftar, datanya otomatis tercatat rapi sebagai baris baru di Google Sheets.

## Langkah 3: Pasang Notifikasi Email Otomatis (Apps Script)
1. Dari Google Sheets tersebut, klik menu **Ekstensi (Extensions)** → **Apps Script**.
2. Hapus kode bawaan, lalu copy-paste seluruh isi file `google-apps-script/Code.gs`.
3. Ubah baris `EMAIL_TUJUAN` bila email penerima berbeda dari `'info@kuliahsubuh.org'`.
4. Klik ikon **Simpan (Save)**.
5. (Opsional) Pilih fungsi `testKirimEmail` di toolbar atas lalu klik **Run** untuk menguji izin dan memastikan email masuk.
6. Buka ikon **Pemicu / Triggers** (gambar jam di panel kiri) → klik **Tambahkan Pemicu (Add Trigger)**:
   - Pilih fungsi: `onFormSubmit`
   - Sumber acara: `Dari spreadsheet`
   - Jenis acara: `Saat formulir dikirim (On form submit)`
   - Klik **Simpan** dan izinkan akses akun Google.

> **Selesai!** Setiap kali ada peserta, relawan, atau mitra mengirim Google Form, data langsung tersimpan di Google Sheets dan email notifikasi otomatis terkirim ke email Kuliah Subuh (dan email konfirmasi juga terkirim ke pendaftar jika `KIRIM_BALASAN_PENDAFTAR: true`).

## Langkah 4: Pasang 1 Link Google Form di Website (`script.js`)
1. Buka Google Form → klik **Kirim / Kirim Link** → salin tautan formulir.
2. Buka file `script.js`, cari bagian `GOOGLE_FORM_CONFIG`, lalu ganti nilai `formUrl` dengan **1 link Google Form** aslimu:
   ```js
   const GOOGLE_FORM_CONFIG = {
     // Ganti dengan link Google Form resmi milikmu.
     formUrl: 'https://forms.gle/LINK_ASLI_KAMU',
     // Email tujuan untuk tautan email manual.
     emailFallback: 'kuliahsubuh11@gmail.com',
   };
   ```
3. Semua tombol pendaftaran (`Jadi Peserta`, `Jadi Relawan`, `Jadi Mitra`, dan `Buka Google Form Pendaftaran ↗`) otomatis mengarah ke Google Form tersebut, dan pengunjung tinggal memilih peran langsung di dalam Google Form.
