/**
 * ==========================================================
 * KULIAH SUBUH — NOTIFIKASI EMAIL OTOMATIS (Google Apps Script)
 * ==========================================================
 * Alur kerja:
 * 1. Pengunjung mengisi Google Form (Peserta / Relawan / Mitra).
 * 2. Data OTOMATIS tersimpan ke Google Sheets sebagai database.
 * 3. Trigger "Saat formulir dikirim" menjalankan fungsi onFormSubmit()
 *    untuk mengirim notifikasi email rapi ke email Kuliah Subuh.
 * 4. (Opsional) Mengirim email konfirmasi otomatis ke pendaftar.
 *
 * Cara pasang singkat: baca file PANDUAN-GOOGLE-FORM.md
 */

const CONFIG = { // Bikin tempat pengaturan, namanya CONFIG, isinya gak bisa diganti sembarangan
  EMAIL_TUJUAN: 'cahpboke@gmail.com', // Ganti jika alamat email tim berbeda
  NAMA_PENGIRIM: 'Formulir Kuliah Subuh',// Nama yang muncul sebagai pengirim email
  KIRIM_BALASAN_PENDAFTAR: true, // Ubah ke false jika tidak ingin mengirim email balasan otomatis
};// Tutup pengaturan CONFIG

/**
 * Fungsi utama yang dipanggil OTOMATIS oleh Trigger Google Sheets
 * setiap kali ada pengiriman Google Form baru.
 */
function onFormSubmit(e) {// Bikin fungsi namanya onFormSubmit, e = data dari form yang masuk
  const sheet = e && e.range ? e.range.getSheet() : SpreadsheetApp.getActiveSheet();// Ambil sheet tempat data masuk, kalo gak ada ambil sheet aktif
  const namedValues = (e && e.namedValues) ? e.namedValues : ambilBarisTerakhirSebagaiMap_(sheet);// Ambil semua jawaban form, kalo kosong ambil baris terakhir di Sheets


  // Cari kolom penting secara fleksibel (tidak sensitif huruf besar/kecil)
  const peran = cariNilai_(namedValues, ['peran', 'daftar sebagai', 'kategori']) || 'Pendaftar';// Cari peran pendaftar, kalo gak ketemu tulis 'Pendaftar'
  const nama = cariNilai_(namedValues, ['nama panggilan', 'nama lengkap', 'nama']) || 'Tanpa Nama';// Cari nama pendaftar, kalo gak ada tulis 'Tanpa Nama'
  const emailPendaftar = cariNilai_(namedValues, ['email', 'alamat email', 'e-mail']);// Cari email pendaftar buat kirim balasan
  const timestamp = cariNilai_(namedValues, ['timestamp', 'stempel waktu']) || new Date().toLocaleString('id-ID');// Cari waktu daftar, kalo gak ada pake waktu sekarang

  const sheetUrl = SpreadsheetApp.getActiveSpreadsheet().getUrl();// Ambil link Google Sheets buat ditaro di email

  // Susun isi tabel HTML dari semua jawaban Google Form
  const rowsHtml = Object.keys(namedValues)// Ambil semua nama kolom, contoh: Nama, Email, Peran
    .map((key) => {// Ulangi satu-satu tiap kolom
      const value = Array.isArray(namedValues[key])// Cek, jawabannya bentuknya daftar / array gak?
        ? namedValues[key].join(', ')// Kalo array, gabungin pake koma
        : String(namedValues[key] || '-');// Kalo bukan, jadiin teks, kalo kosong tulis '-'
      return `// Balikin hasil berupa baris tabel HTML
        <tr>// Mulai baris tabel
          <td style="padding:10px 14px;border:1px solid #d4e6ff;background:#f4f9ff;font-weight:600;width:36%;color:#0a1a2f;"> // Kotak kiri tabel, ini buat nama kolom, ada style warna dll
            ${escapeHtml_(key)}// Isi nama kolomnya, dibersihin dulu biar aman
          </td>// Tutup kotak kiri
          <td style="padding:10px 14px;border:1px solid #d4e6ff;color:#0a1a2f;">// Kotak kanan tabel, buat jawaban pendaftar
            ${escapeHtml_(value || '-')}// Isi jawabannya, kalo kosong tulis '-'
          </td> // Tutup kotak kanan
        </tr>`;// Tutup baris tabel
    }) // Selesai ngulang tiap kolom
    .join(''); // Gabungin semua baris tabel jadi satu teks panjang

  const htmlBody = ` // Bikin isi email versi cantik pake HTML
    <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:620px;margin:0 auto;color:#0a1a2f;"> // Kotak utama email, atur font dan lebar
      <div style="background:#0360D9;color:#ffffff;padding:20px 24px;border-radius:12px 12px 0 0;"> // Bagian atas email warna biru
        <h2 style="margin:0;font-size:20px;">Pendaftaran Baru Kuliah Subuh</h2> // Judul besar di email
        <p style="margin:6px 0 0;opacity:0.9;font-size:14px;">Peran: <strong>${escapeHtml_(peran)}</strong> · ${escapeHtml_(timestamp)}</p>
      </div>
      <div style="padding:20px 24px;border:1px solid #a5ccff;border-top:none;border-radius:0 0 12px 12px;background:#ffffff;">
        <p style="margin-top:0;">Halo Tim Kuliah Subuh, ada pendaftar baru masuk lewat Google Form dan sudah tersimpan otomatis di Google Sheets:</p>
        <table style="width:100%;border-collapse:collapse;margin:16px 0;font-size:14px;">
          ${rowsHtml}
        </table>
        <a href="${sheetUrl}" style="display:inline-block;background:#0360D9;color:#ffffff;text-decoration:none;padding:11px 20px;border-radius:999px;font-weight:600;font-size:14px;">
          Buka Database Google Sheets
        </a>
        <p style="margin:18px 0 0;font-size:12px;color:#556b86;">
          Email ini dikirim otomatis oleh Google Apps Script Kuliah Subuh.
        </p>
      </div>
    </div>
  `;

  const plainBody = Object.keys(namedValues)
    .map((key) => {
      const val = Array.isArray(namedValues[key]) ? namedValues[key].join(', ') : namedValues[key];
      return `${key}: ${val || '-'}`;
    })
    .join('\n') + `\n\nLihat database Sheets: ${sheetUrl}`;

  // 1. Kirim notifikasi ke email Kuliah Subuh
  MailApp.sendEmail({
    to: CONFIG.EMAIL_TUJUAN,
    subject: `[Kuliah Subuh] Pendaftaran Baru: ${nama} (${peran})`,
    body: plainBody,
    htmlBody: htmlBody,
    name: CONFIG.NAMA_PENGIRIM,
  });

  // 2. (Opsional) Kirim email balasan konfirmasi ke pendaftar
  if (CONFIG.KIRIM_BALASAN_PENDAFTAR && emailPendaftar && isValidEmail_(emailPendaftar)) {
    const replyHtml = `
      <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:560px;margin:0 auto;color:#0a1a2f;">
        <div style="background:#0360D9;color:#ffffff;padding:20px 24px;border-radius:12px 12px 0 0;">
          <h2 style="margin:0;font-size:20px;">Terima kasih sudah mendaftar, ${escapeHtml_(nama)}!</h2>
        </div>
        <div style="padding:20px 24px;border:1px solid #a5ccff;border-top:none;border-radius:0 0 12px 12px;background:#ffffff;line-height:1.6;">
          <p>Pendaftaranmu sebagai <strong>${escapeHtml_(peran)}</strong> di <strong>Kuliah Subuh</strong> sudah kami terima dan dicatat dengan aman.</p>
          <p>Data yang kamu kirim hanya diakses oleh tim berwenang sesuai SOP privasi kami. Tim Kuliah Subuh akan menghubungimu untuk informasi jadwal dan langkah selanjutnya.</p>
          <p style="font-size:13px;color:#556b86;border-top:1px solid #e1eeff;padding-top:14px;margin-top:18px;">
            <strong>Catatan:</strong> Kuliah Subuh adalah dukungan teman sebaya, bukan pengganti psikolog atau tenaga kesehatan. Dalam keadaan krisis, hubungi Healing119 di <strong>119 ekstensi 8</strong> atau healing119.id.
          </p>
        </div>
      </div>
    `;

    MailApp.sendEmail({
      to: emailPendaftar,
      subject: `Terima kasih telah mendaftar di Kuliah Subuh (${peran})`,
      body: `Halo ${nama}, pendaftaranmu sebagai ${peran} di Kuliah Subuh sudah kami terima. Tim kami akan segera menghubungimu.`,
      htmlBody: replyHtml,
      name: CONFIG.NAMA_PENGIRIM,
    });
  }
}

/**
 * Jalankan fungsi ini secara manual sekali dari editor Apps Script
 * untuk memberi izin kirim email & menguji notifikasi.
 */
function testKirimEmail() {
  MailApp.sendEmail({
    to: CONFIG.EMAIL_TUJUAN,
    subject: '[Kuliah Subuh] Tes Notifikasi Email Otomatis',
    body: 'Jika email ini masuk, berarti integrasi Google Form -> Sheets -> Email Kuliah Subuh sudah aktif!',
    name: CONFIG.NAMA_PENGIRIM,
  });
}

/* ---------- Helper Internal ---------- */

function cariNilai_(namedValues, kandidatKata) {
  const keys = Object.keys(namedValues);
  for (let i = 0; i < keys.length; i++) {
    const keyLower = keys[i].toLowerCase();
    for (let j = 0; j < kandidatKata.length; j++) {
      if (keyLower.includes(kandidatKata[j])) {
        const val = namedValues[keys[i]];
        return Array.isArray(val) ? val[0] : String(val || '');
      }
    }
  }
  return '';
}

function ambilBarisTerakhirSebagaiMap_(sheet) {
  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();
  if (lastRow < 2 || lastCol < 1) return {};
  const headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  const values = sheet.getRange(lastRow, 1, 1, lastCol).getValues()[0];
  const result = {};
  headers.forEach((h, idx) => {
    result[String(h)] = [String(values[idx] || '')];
  });
  return result;
}

function escapeHtml_(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isValidEmail_(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
}
