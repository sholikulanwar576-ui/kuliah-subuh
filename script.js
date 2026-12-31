/* ==========================================================
   KULIAH SUBUH — INTERAKSI & ANIMASI (script.js)
   ========================================================== */

// Helper singkat untuk mengambil satu elemen berdasarkan atribut id di HTML.
const $ = (id) => document.getElementById(id);

const siteHeader = $('siteHeader');
const siteNav = $('siteNav');
const menuToggle = $('menuToggle');
const scrollProgress = $('scrollProgress');
const backToTop = $('backToTop');

/* ---------- 1. Menu Hamburger Mobile ---------- */
// Mengubah tampilan menu sekaligus memperbarui label dan status aksesibilitas tombol.
function setMenuOpen(isOpen) {
  siteNav.classList.toggle('is-open', isOpen);
  menuToggle.classList.toggle('is-open', isOpen);
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute(
    'aria-label',
    isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'
  );
}

if (menuToggle && siteNav) {
  menuToggle.addEventListener('click', () => {
    const isOpen = siteNav.classList.contains('is-open');
    setMenuOpen(!isOpen);
  });

  // Tutup menu otomatis saat link navigasi diklik
  siteNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  // Tutup menu saat tekan tombol Escape
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && siteNav.classList.contains('is-open')) {
      setMenuOpen(false);
    }
  });

  // Tutup menu saat klik di luar area header
  document.addEventListener('click', (event) => {
    if (
      siteNav.classList.contains('is-open') &&
      !siteHeader.contains(event.target)
    ) {
      setMenuOpen(false);
    }
  });
}

/* ---------- 2. Bilah Progres Scroll, Header & Back-to-Top ---------- */
// Menghitung posisi gulir untuk memperbarui progress bar, header, dan tombol kembali ke atas.
function handleScrollUI() {
  const scrollTop = window.scrollY;
  const docHeight =
    document.documentElement.scrollHeight - window.innerHeight;
  const progress = docHeight > 0 ? Math.min((scrollTop / docHeight) * 100, 100) : 0;

  if (scrollProgress) {
    scrollProgress.style.width = `${progress}%`;
  }

  if (siteHeader) {
    siteHeader.classList.toggle('is-scrolled', scrollTop > 20);
  }

  if (backToTop) {
    backToTop.classList.toggle('is-visible', scrollTop > 420);
  }
}

window.addEventListener('scroll', handleScrollUI, { passive: true });
handleScrollUI();

if (backToTop) {
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ---------- 3. Animasi Muncul Tiap Bagian (Scroll Reveal) ---------- */
// IntersectionObserver menjalankan animasi hanya saat elemen mendekati area layar.
const prefersReducedMotion = window.matchMedia(
  '(prefers-reduced-motion: reduce)'
).matches;

const revealItems = document.querySelectorAll('.reveal');

if (prefersReducedMotion || !('IntersectionObserver' in window)) {
  revealItems.forEach((el) => el.classList.add('is-visible'));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.14,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  revealItems.forEach((el) => revealObserver.observe(el));
}

/* ---------- 4. Animasi Hitung Angka Statistik ---------- */
// Menghitung angka dari nol ke nilai data-count; data-prefix/suffix menambahkan teks pelengkap.
function animateCounter(el) {
  const target = parseFloat(el.dataset.count);
  const decimals = parseInt(el.dataset.decimals || '0', 10);
  const prefix = el.dataset.prefix || '';
  const suffix = el.dataset.suffix || '';
  const duration = 1200;
  const startTime = performance.now();

  function formatNumber(value) {
    return value.toFixed(decimals).replace('.', ',');
  }

  function step(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // Ease-out cubic agar melambat halus saat mendekati angka akhir
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = target * eased;

    el.textContent = `${prefix}${formatNumber(current)}${suffix}`;

    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      el.textContent = `${prefix}${formatNumber(target)}${suffix}`;
    }
  }

  requestAnimationFrame(step);
}

const statNumbers = document.querySelectorAll('.stat-number[data-count]');

if (!prefersReducedMotion && 'IntersectionObserver' in window) {
  const counterObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  statNumbers.forEach((el) => counterObserver.observe(el));
}

/* ---------- 5. Penanda Link Navigasi Aktif (Scroll Spy) ---------- */
// Memantau section yang terlihat lalu menandai link navigasi dengan href yang cocok.
const navLinks = document.querySelectorAll('.site-nav .nav-link');
const observedSections = Array.from(navLinks)
  .map((link) => {
    const targetId = link.getAttribute('href');
    return targetId && targetId.startsWith('#')
      ? document.querySelector(targetId)
      : null;
  })
  .filter(Boolean);

if ('IntersectionObserver' in window && observedSections.length > 0) {
  const spyObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const activeHref = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle(
              'is-active',
              link.getAttribute('href') === activeHref
            );
          });
        }
      });
    },
    {
      rootMargin: '-35% 0px -55% 0px',
      threshold: 0,
    }
  );

  observedSections.forEach((sec) => spyObserver.observe(sec));
}

/* ---------- 6. Accordion FAQ (Satu Terbuka agar Rapi) ---------- */
// Saat satu pertanyaan dibuka, pertanyaan lain ditutup agar hanya ada satu jawaban terbuka.
const faqItems = document.querySelectorAll('.faq-item');
faqItems.forEach((item) => {
  item.addEventListener('toggle', () => {
    if (item.open) {
      faqItems.forEach((other) => {
        if (other !== item && other.open) {
          other.open = false;
        }
      });
    }
  });
});

/* ---------- 7. Konfigurasi 1 Google Form Pendaftaran ----------
   Cukup pasang SATU link Google Form Kuliah Subuh di bawah ini.
   Di dalam Google Form tersebut, buat pertanyaan pilihan peran:
   Peserta / Relawan / Mitra.
   Lihat panduan lengkap di: google-apps-script/PANDUAN-GOOGLE-FORM.md
---------------------------------------------------------------- */
const GOOGLE_FORM_CONFIG = {
  // Tautan formulir pendaftaran resmi untuk semua tombol pendaftaran.
  formUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSd0DW4k-SnmqtffXLA1bnEJU8hVS6WeBzbdpJJP3AJO1p-4Cw/viewform',
  // Alamat tujuan untuk tombol email manual jika formulir tidak bisa digunakan.
  emailFallback: 'kuliahsubuh11@gmail.com',
};

// Anggap URL belum siap hanya jika kosong atau masih berisi teks penanda.
function isPlaceholderUrl(url) {
  return !url || url.includes('GANTI_DENGAN_ID_FORM');
}

const cardDaftar = $('daftar');
const boxHasil = $('hasil');
const teksPesan = $('pesan');
const teksNote = $('resultNote');
const linkBukaForm = $('bukaForm');
const linkKirimEmail = $('kirimEmail');

function isMobileEmailDevice() {
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.maxTouchPoints > 1 && /Macintosh/i.test(navigator.userAgent));
}

function getEmailUrl() {
  if (isMobileEmailDevice()) {
    return 'mailto:kuliahsubuh11@gmail.com?subject=' +
      encodeURIComponent('Halo Kuliah Subuh');
  }

  return 'https://mail.google.com/mail/?view=cm&fs=1&to=' +
    encodeURIComponent(GOOGLE_FORM_CONFIG.emailFallback) +
    '&su=' +
    encodeURIComponent('Halo Kuliah Subuh');
}

// Dipanggil dari tombol data-open-form; validasi URL sebelum membuka formulir pendaftaran.
function openRegistrationForm() {
  if (linkKirimEmail) {
    if (isMobileEmailDevice()) {
      linkKirimEmail.href =
        'mailto:' +
        GOOGLE_FORM_CONFIG.emailFallback +
        '?subject=' +
        encodeURIComponent('Pendaftaran Kuliah Subuh') +
        '&body=' +
        encodeURIComponent('Halo Kuliah Subuh, saya ingin mendaftar (Peserta / Relawan / Mitra).');
    } else {
      linkKirimEmail.href =
        'https://mail.google.com/mail/?view=cm&fs=1&to=' +
        encodeURIComponent(GOOGLE_FORM_CONFIG.emailFallback) +
        '&su=' +
        encodeURIComponent('Pendaftaran Kuliah Subuh') +
        '&body=' +
        encodeURIComponent('Halo Kuliah Subuh, saya ingin mendaftar (Peserta / Relawan / Mitra).');
    }
  }

  if (cardDaftar) {
    cardDaftar.classList.remove('is-highlighted');
    void cardDaftar.offsetWidth;
    cardDaftar.classList.add('is-highlighted');
  }

  if (!isPlaceholderUrl(GOOGLE_FORM_CONFIG.formUrl)) {
    if (boxHasil) {
      boxHasil.hidden = true;
    }
    if (linkBukaForm) {
      linkBukaForm.href = GOOGLE_FORM_CONFIG.formUrl;
    }
    window.open(GOOGLE_FORM_CONFIG.formUrl, '_blank', 'noopener,noreferrer');
  } else {
    if (boxHasil) {
      boxHasil.hidden = false;
    }
    if (teksPesan) {
      teksPesan.textContent = 'Link Google Form belum dipasang!';
    }
    if (teksNote) {
      teksNote.textContent =
        'Tempel 1 link Google Form aslimu di script.js pada bagian GOOGLE_FORM_CONFIG.formUrl agar semua tombol pendaftaran langsung mengarah ke Google Form.';
    }
    if (linkBukaForm) {
      linkBukaForm.hidden = true;
    }
    if (cardDaftar) {
      cardDaftar.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }
}

document.querySelectorAll('[data-open-form]').forEach((button) => {
  button.addEventListener('click', openRegistrationForm);
});

/* ---------- Testimoni yang Dapat Diedit ----------
   Tambahkan, hapus, atau ubah objek di array TESTIMONIALS.
   Setiap objek berisi nama, jabatan, foto, kutipan, dan jumlah bintang.
---------------------------------------------------------------- */
const TESTIMONIALS = [
  {
    name: 'Milea Adnan Husein',
    role: 'Mahasiswa',
    photo: '',
    quote: 'Jujurly awalnya skeptis, tapi ternyata se-nyaman itu?? Vibes-nya no judge, aku auto spill semua 😭🤍.',
    rating: 5,
  },
  {
    name: 'Anhar Playboy',
    role: 'Mahasiswa',
    photo: '',
    quote: 'Datang bawa overthinking, pulang bawa lega. Worth it banget! 😎',
    rating: 5,
  },
  {
    name: 'Eka Jungs',
    role: 'Mahasiswa',
    photo: '',
    quote: 'Green flag banget sih ini. Didengerin tanpa di- ah gitu doang, definisi safe space yang real no fake fake 🫶✨.',
    rating: 5,
  },
];

// Membuat kartu testimoni dari data array agar tampilan tidak perlu ditulis ulang satu per satu di HTML.
function renderTestimonials() {
  const grid = $('testimonialGrid');
  if (!grid) return;

  grid.innerHTML = '';
  TESTIMONIALS.forEach((item, index) => {
    const card = document.createElement('article');
    card.className = 'testimonial-card reveal reveal-up';
    card.style.setProperty('--delay', `${0.08 + index * 0.1}s`);

    const profile = document.createElement('div');
    profile.className = 'testimonial-profile';

    // Gunakan foto nyata jika tersedia; jika kosong, tampilkan avatar inisial agar tidak memakai foto orang lain.
    const avatar = document.createElement(item.photo ? 'img' : 'div');
    avatar.className = 'testimonial-avatar';
    if (item.photo) {
      avatar.src = item.photo;
      avatar.alt = item.name;
      avatar.loading = 'lazy';
    } else {
      avatar.setAttribute('aria-hidden', 'true');
      avatar.textContent = item.name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0] ? part[0].toUpperCase() : '')
        .join('');
    }

    const identity = document.createElement('div');
    const name = document.createElement('h3');
    name.className = 'testimonial-name';
    name.textContent = item.name;
    const role = document.createElement('p');
    role.className = 'testimonial-role';
    role.textContent = item.role;
    identity.append(name, role);
    profile.append(avatar, identity);

    const stars = document.createElement('div');
    stars.className = 'testimonial-stars';
    stars.setAttribute('aria-label', `Rating ${item.rating} dari 5 bintang`);
    stars.textContent = '★'.repeat(Math.max(0, Math.min(5, item.rating)));

    const quote = document.createElement('blockquote');
    quote.className = 'testimonial-quote';
    quote.textContent = `“${item.quote}”`;

    card.append(profile, stars, quote);
    grid.appendChild(card);
  });

  // Elemen baru harus dimasukkan ke observer agar animasi muncul saat digulir.
  if (typeof revealObserver !== 'undefined' && !prefersReducedMotion) {
    grid.querySelectorAll('.reveal').forEach((item) => revealObserver.observe(item));
  } else {
    grid.querySelectorAll('.reveal').forEach((item) => item.classList.add('is-visible'));
  }
}

renderTestimonials();

/* ---------- 8. Konfigurasi Link Media Sosial (IG, TikTok, WA, Email) ----------
   Cukup ganti link di bawah ini saat akun Instagram, TikTok, dan WhatsApp sudah siap.
   Setiap klik pada ikon di footer otomatis diarahkan ke platform masing-masing.
------------------------------------------------------------------------------- */
// Kunci objek harus sama dengan nilai data-social pada tautan di footer.
const SOCIAL_LINKS = {
  instagram: 'https://www.instagram.com/kuliahsubuh.id?lqvp=MXRsZ3kycGd3MDNy',
  tiktok: 'https://www.tiktok.com/@ruangamanuntukbercerita?_r=1&_t=ZS-9CbOEHYgCAw',
  whatsapp: 'https://wa.me/6285732737061?text=' + encodeURIComponent('Halo Kuliah Subuh, saya ingin bertanya tentang program.'),
  email: getEmailUrl(),
};

const SOCIAL_LABELS = {
  instagram: 'Instagram',
  tiktok: 'TikTok',
  whatsapp: 'WhatsApp',
  email: 'Email',
};

let toastTimer = null;
// Membuat notifikasi kecil bila pengunjung menekan tautan yang masih berupa placeholder.
function showToast(message) {
  let toast = document.getElementById('toastNotice');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toastNotice';
    toast.className = 'toast-notice';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 3200);
}

function isSocialPlaceholder(url) {
  return !url || url.includes('GANTI_USERNAME') || url.includes('628XXXXXXXXXX');
}

document.querySelectorAll('[data-social]').forEach((anchor) => {
  const key = anchor.dataset.social;
  const targetUrl = SOCIAL_LINKS[key];
  if (targetUrl) {
    anchor.href = targetUrl;
  }

  anchor.addEventListener('click', (event) => {
    if (isSocialPlaceholder(targetUrl)) {
      event.preventDefault();
      const label = SOCIAL_LABELS[key] || key;
      showToast(`Link ${label} belum dipasang. Ganti di script.js (bagian SOCIAL_LINKS).`);
    }
  });
});

/* ---------- 9. Modal Detail Tim Kami ----------
   Kunci profil harus sama dengan nilai data-member pada kartu anggota tim.
   Bagian carousel lama dihapus karena HTML menggunakan grid statis dan kontrolnya tidak aktif.
---------------------------------------------------------------- */
const TEAM_PROFILES = {
  anisa: {
    name: 'Anisa Junia Lestari',
    nim: '260201...',
    badge: 'Ketua · Juru Bicara & Riset Data',
    badgeClass: 'pill-sky',
    role: 'Ketua, Juru Bicara & Riset Data',
    photo: 'assets/cutout-anisa.png',
    desc: 'Memimpin arah strategis Kuliah Subuh, menyusun dasar riset kebutuhan kesehatan mental mahasiswa, serta mewakili komunitas dalam komunikasi publik dan kolaborasi kampus.',
    tags: ['Kepemimpinan', 'Juru Bicara', 'Riset Data'],
  },
  sholikul: {
    name: 'Sholikul Anwar',
    nim: '260201036',
    badge: 'Konselor · Koordinator & Desainer',
    badgeClass: 'pill-mint',
    role: 'Konselor Sebaya, Koordinator & Desainer',
    photo: 'assets/cutout-sholikul.png',
    desc: 'Mendampingi sesi berbagi cerita secara empatik dan menjaga alur koordinasi kegiatan serta tampilan visual komunikasi Kuliah Subuh.',
    tags: ['Konselor Sebaya', 'Koordinator', 'Desain'],
  },
  rosikhul: {
    name: 'Rosikhul’ulum',
    nim: '260201...',
    badge: 'Kemitraan & Keuangan · Penyusun Isi',
    badgeClass: 'pill-indigo',
    role: 'Kemitraan, Keuangan & Penyusun Isi',
    photo: 'assets/cutout-rosikhul.png',
    desc: 'Mengelola hubungan kemitraan dan transparansi anggaran program, sekaligus menyusun materi kajian serta konten refleksi pagi.',
    tags: ['Kemitraan', 'Keuangan', 'Penyusun Isi'],
  },
  irfanio: {
    name: 'Irfanio Nizar P',
    nim: '2602010..',
    badge: 'Sekretaris · Koordinator & Desainer',
    badgeClass: 'pill-aqua',
    role: 'Sekretaris, Koordinator & Desainer',
    photo: 'assets/cutout-irfanio.png',
    desc: 'Merapikan administrasi, dokumentasi, dan penjadwalan sesi Kuliah Subuh, sembari berkontribusi pada desain aset visual komunitas.',
    tags: ['Administrasi', 'Koordinator', 'Desain'],
  },
  nopita: {
    name: 'Nopita',
    nim: '2602010.....',
    badge: 'Humas & Edukasi · Riset Data',
    badgeClass: 'pill-sky',
    role: 'Humas, Edukasi & Riset Data',
    photo: 'assets/cutout-nopita.png',
    desc: 'Menyebarkan informasi edukasi kesehatan mental yang ramah mahasiswa, mengelola komunikasi publik, dan membantu riset evaluasi program.',
    tags: ['Humas', 'Edukasi', 'Riset Data'],
  },
  psikolog: {
    name: 'Mitra Psikolog',
    badge: 'Rujukan Profesional',
    badgeClass: 'pill-navy',
    role: 'Rujukan Profesional',
    photo: 'assets/cutout-psikolog.png',
    desc: 'Menjadi jalur rujukan klinis terpercaya ketika peserta membutuhkan asesmen atau pendampingan psikologis lanjutan di luar layanan teman sebaya, sesuai SOP privasi.',
    tags: ['Rujukan Profesional', 'Pendampingan Klinis', 'SOP Privasi'],
  },
};

const teamModal = $('teamModal');
const teamModalBackdrop = $('teamModalBackdrop');
const teamModalClose = $('teamModalClose');
const modalPhoto = $('modalPhoto');
const modalBadge = $('modalBadge');
const modalName = $('modalName');
const modalRole = $('modalRole');
const modalDesc = $('modalDesc');
const modalTags = $('modalTags');

// Mengisi data modal tim dari objek TEAM_PROFILES dan menampilkannya.
function openTeamModal(memberKey) {
  // Isi dialog dari data profil, lalu tampilkan dan pindahkan fokus ke tombol tutup.
  const data = TEAM_PROFILES[memberKey];
  if (!data || !teamModal) return;

  modalPhoto.src = data.photo;
  modalPhoto.alt = data.name;
  modalBadge.textContent = data.badge;
  modalBadge.className = `slide-role ${data.badgeClass}`;
  modalName.textContent = data.name;
  // Mitra psikolog tidak memiliki NIM, jadi bagian NIM hanya ditampilkan untuk anggota mahasiswa.
  modalRole.textContent = data.nim
    ? `${data.role} · NIM: ${data.nim}`
    : data.role;
  modalDesc.textContent = data.desc;
  modalTags.innerHTML = data.tags.map((tag) => `<span>${tag}</span>`).join('');

  teamModal.hidden = false;
  document.body.style.overflow = 'hidden';
  if (teamModalClose) teamModalClose.focus();
}

function closeTeamModal() {
  // Tutup dialog dan pulihkan scroll halaman setelah profil ditutup.
  if (!teamModal || teamModal.hidden) return;
  teamModal.hidden = true;
  document.body.style.overflow = '';
}

document.querySelectorAll('.team-slide-card[data-member]').forEach((card) => {
  card.addEventListener('click', () => {
    openTeamModal(card.dataset.member);
  });

  card.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openTeamModal(card.dataset.member);
    }
  });
});

if (teamModalClose) teamModalClose.addEventListener('click', closeTeamModal);
if (teamModalBackdrop) teamModalBackdrop.addEventListener('click', closeTeamModal);

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && teamModal && !teamModal.hidden) {
    closeTeamModal();
  }
});

/* ---------- Formulir Kontak Singkat ----------
   Menyusun pesan dari input lalu membuka aplikasi email; tidak menyimpan data di website.
---------------------------------------------------------------- */
const contactForm = $('contactForm');
const contactStatus = $('contactStatus');

if (contactForm) {
  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const name = $('contactName').value.trim();
    const email = $('contactEmail').value.trim();
    const message = $('contactMessage').value.trim();
    const subject = `Pesan Kontak Kuliah Subuh dari ${name}`;
    const body = `Nama: ${name}\nEmail: ${email}\n\nPesan:\n${message}`;

    if (contactStatus) {
      contactStatus.textContent = 'Membuka email kamu...';
      setTimeout(() => { contactStatus.textContent = ""; }, 4000);
      window.addEventListener('focus', () => { contactStatus.textContent = ""; }, { once: true });
    }

    const emailUrl = isMobileEmailDevice()
      ? `mailto:${GOOGLE_FORM_CONFIG.emailFallback}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
      : `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(GOOGLE_FORM_CONFIG.emailFallback)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    const emailLink = document.createElement('a');
    emailLink.href = emailUrl;
    emailLink.target = '_blank';
    emailLink.rel = 'noopener noreferrer';
    document.body.appendChild(emailLink);
    emailLink.click();
    emailLink.remove();
  });
}

/* ---------- Pesan WhatsApp Paket Layanan ----------
   Mengisi pesan paket beserta daftar benefit agar pengunjung tinggal memilih mode sesi.
---------------------------------------------------------------- */
const packageCards = document.querySelectorAll('.package-card');

packageCards.forEach((card) => {
  card.addEventListener('click', () => {
    packageCards.forEach((otherCard) => {
      if (otherCard !== card) {
        otherCard.classList.remove('is-active');
      }
    });
    card.classList.toggle('is-active');
  });
});

const packageInquiryLinks = document.querySelectorAll('.package-inquiry');

packageInquiryLinks.forEach((link) => {
  const packageCard = link.closest('.package-card');
  const packageName = link.dataset.package || 'Paket Kuliah Subuh';
  const benefitItems = packageCard
    ? Array.from(packageCard.querySelectorAll('.package-features li'))
        .map((item) => item.textContent.trim())
    : [];

  const inquiryMessage = [
    'Halo Kuliah Subuh, saya tertarik dengan paket berikut:',
    '',
    `Paket: ${packageName}`,
    'Mode sesi: [ ] Online  [ ] Offline',
    '',
    'Benefit paket:',
    ...benefitItems.map((benefit) => `- ${benefit}`),
    '',
    'Mohon bantu info ketersediaan jadwal dan langkah berikutnya. Terima kasih.'
  ].join('\n');

  link.href =
    'https://wa.me/6285732737061?text=' +
    encodeURIComponent(inquiryMessage);
});
