/* ===== js\utils.js ===== */
(function () {
  'use strict';

  /* ===================================================================
     UTILITAS AMAN (localStorage & pemformatan Indonesia)
     =================================================================== */
  function storageGet(key, fallback) {
    try {
      var val = localStorage.getItem(key);
      return val !== null ? val : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function storageSet(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      /* Abaikan jika browser membatasi localStorage */
    }
  }

  function formatNumber(num, maxDecimals) {
    try {
      return new Intl.NumberFormat('id-ID', {
        minimumFractionDigits: 0,
        maximumFractionDigits: maxDecimals
      }).format(num);
    } catch (e) {
      return Number(num).toFixed(maxDecimals);
    }
  }

  function formatRupiah(amount) {
    try {
      return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(amount);
    } catch (e) {
      return 'Rp' + Math.round(amount).toLocaleString('id-ID');
    }
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  window.Energiku = {
    storageGet: storageGet,
    storageSet: storageSet,
    formatNumber: formatNumber,
    formatRupiah: formatRupiah,
    escapeHtml: escapeHtml
  };
})();

/* ===== js\effects.js ===== */
/* =====================================================================
   ENERGIKU — EFEK VISUAL, DEKORASI IKON PINGGIR (EDGE ONLY) & INTERAKSI
   Area tengah konten 100% bersih dari ikon dekoratif.
   100% CSS + JS murni, ringan, pointer-events: none, dan menghormati
   preferensi prefers-reduced-motion.
   ===================================================================== */
(function () {
  'use strict';

  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* -------------------------------------------------------------------
     1. IKON SVG KECIL (14–25px) KHUSUS PINGGIR KIRI & KANAN
     ------------------------------------------------------------------- */
  var ICONS = {
    leaf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L4 14h6l-1 8 10-12h-6l1-8z"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>',
    lamp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.7.5 1 1.3 1 2.1V17h6v-.2c0-.8.3-1.6 1-2.1A7 7 0 0 0 12 2z"/></svg>',
    solar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 18l2.5-9h11L20 18H4z"/><path d="M5.2 13.5h13.6M10 9l-.8 9M14 9l.8 9M9 21h6M12 18v3"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18"/></svg>'
  };

  /* Sebaran tidak berulang di rel kiri (x: 24%–74% di dalam lebar rel luar) */
  var LEFT_ICONS = [
    { icon: 'leaf',  x: '32%', y: '11%', size: 22, op: 0.16, tone: 'emerald', anim: 'anim-edge-sway',  dur: '13s', delay: '-1s' },
    { icon: 'bolt',  x: '68%', y: '23%', size: 16, op: 0.13, tone: 'mint',    anim: 'anim-edge-float', dur: '10s', delay: '-4s', wideOnly: true },
    { icon: 'sun',   x: '36%', y: '37%', size: 24, op: 0.12, tone: 'soft',    anim: 'anim-edge-spin',  dur: '26s', delay: '-2s' },
    { icon: 'lamp',  x: '62%', y: '52%', size: 18, op: 0.15, tone: 'emerald', anim: 'anim-edge-float', dur: '11.5s', delay: '-5s', wideOnly: true },
    { icon: 'globe', x: '28%', y: '66%', size: 23, op: 0.11, tone: 'mint',    anim: 'anim-edge-spin',  dur: '30s', delay: '-8s' },
    { icon: 'solar', x: '66%', y: '80%', size: 20, op: 0.14, tone: 'soft',    anim: 'anim-edge-float', dur: '14s', delay: '-3s', wideOnly: true },
    { icon: 'leaf',  x: '38%', y: '91%', size: 15, op: 0.15, tone: 'emerald', anim: 'anim-edge-sway',  dur: '12s', delay: '-6s' }
  ];

  /* Sebaran berbeda & asimetris di rel kanan */
  var RIGHT_ICONS = [
    { icon: 'sun',   x: '66%', y: '13%', size: 24, op: 0.13, tone: 'emerald', anim: 'anim-edge-spin',  dur: '28s', delay: '-4s' },
    { icon: 'lamp',  x: '32%', y: '27%', size: 17, op: 0.14, tone: 'soft',    anim: 'anim-edge-float', dur: '11s', delay: '-2s', wideOnly: true },
    { icon: 'leaf',  x: '70%', y: '42%', size: 21, op: 0.16, tone: 'mint',    anim: 'anim-edge-sway',  dur: '13.5s', delay: '-6s' },
    { icon: 'solar', x: '34%', y: '56%', size: 22, op: 0.12, tone: 'emerald', anim: 'anim-edge-float', dur: '15s', delay: '-1s', wideOnly: true },
    { icon: 'bolt',  x: '64%', y: '69%', size: 15, op: 0.15, tone: 'soft',    anim: 'anim-edge-float', dur: '9.5s',  delay: '-3.5s' },
    { icon: 'globe', x: '38%', y: '83%', size: 25, op: 0.10, tone: 'mint',    anim: 'anim-edge-spin',  dur: '32s', delay: '-9s', wideOnly: true },
    { icon: 'leaf',  x: '68%', y: '93%', size: 16, op: 0.14, tone: 'emerald', anim: 'anim-edge-sway',  dur: '12.5s', delay: '-5s' }
  ];

  function createEdgeRail(sideClass, items) {
    var rail = document.createElement('div');
    rail.className = 'eco-edge-rail ' + sideClass;

    items.forEach(function (d) {
      var el = document.createElement('div');
      var cls = ['eco-edge-icon', 'eco-edge-icon--' + d.tone, d.anim];
      if (d.wideOnly) cls.push('eco-edge-wide-only');
      el.className = cls.join(' ');
      el.innerHTML = ICONS[d.icon] || '';
      el.style.setProperty('--x', d.x);
      el.style.setProperty('--y', d.y);
      el.style.setProperty('--size', d.size + 'px');
      el.style.setProperty('--op', String(d.op));
      el.style.setProperty('--dur', d.dur);
      el.style.setProperty('--delay', d.delay);
      rail.appendChild(el);
    });

    return rail;
  }

  function buildBackgroundLayer() {
    var layer = document.getElementById('ecoBgLayer');
    if (!layer) return;

    layer.innerHTML = '';
    var frag = document.createDocumentFragment();

    // Aura sudut luar lembut (bukan di tengah konten)
    var aura1 = document.createElement('div');
    aura1.className = 'eco-aura eco-aura--1';
    var aura2 = document.createElement('div');
    aura2.className = 'eco-aura eco-aura--2';
    frag.appendChild(aura1);
    frag.appendChild(aura2);

    // Rel kiri & kanan — 100% di luar kolom konten tengah
    frag.appendChild(createEdgeRail('eco-edge-rail--left', LEFT_ICONS));
    frag.appendChild(createEdgeRail('eco-edge-rail--right', RIGHT_ICONS));

    layer.appendChild(frag);
  }

  /* -------------------------------------------------------------------
     2. SCROLL REVEAL (Fade-in halus saat section/kartu masuk layar)
     ------------------------------------------------------------------- */
  function initScrollReveal() {
    var targets = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
    if (!targets.length) return;

    if (prefersReduced || !('IntersectionObserver' in window)) {
      targets.forEach(function (el) {
        el.classList.add('is-revealed');
      });
      return;
    }

    var revealObs = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    targets.forEach(function (el) {
      revealObs.observe(el);
    });
  }

  /* -------------------------------------------------------------------
     3. ANIMASI ANGKA STATISTIK (Count-up halus saat terlihat)
     ------------------------------------------------------------------- */
  function animateCounter(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    if (isNaN(target)) return;
    var suffix = el.getAttribute('data-suffix') || '';

    if (prefersReduced) {
      el.textContent = target + suffix;
      return;
    }

    var duration = 900;
    var start = performance.now();

    function frame(now) {
      var t = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - t, 3);
      var value = Math.round(target * eased);
      el.textContent = value + suffix;
      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        el.textContent = target + suffix;
      }
    }

    requestAnimationFrame(frame);
  }

  function initCounters() {
    var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
    if (!counters.length) return;

    if (prefersReduced || !('IntersectionObserver' in window)) {
      counters.forEach(animateCounter);
      return;
    }

    var countObs = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );

    counters.forEach(function (el) {
      countObs.observe(el);
    });
  }

  /* -------------------------------------------------------------------
     4. EFEK SPOTLIGHT HOVER HALUS PADA KARTU FITUR (Desktop)
     ------------------------------------------------------------------- */
  function initCardSpotlight() {
    if (prefersReduced) return;
    if (window.matchMedia && !window.matchMedia('(pointer: fine)').matches) return;

    var cards = Array.prototype.slice.call(document.querySelectorAll('.feature-card'));
    cards.forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var rect = card.getBoundingClientRect();
        var x = e.clientX - rect.left;
        var y = e.clientY - rect.top;
        card.style.setProperty('--mx', x + 'px');
        card.style.setProperty('--my', y + 'px');
      });
    });
  }

  buildBackgroundLayer();
  initScrollReveal();
  initCounters();
  initCardSpotlight();
})();

/* ===== js\navigation.js ===== */
(function () {
  'use strict';

  var storageSet = window.Energiku.storageSet;

  /* ===================================================================
     1. TEMA TERANG / GELAP
     =================================================================== */
  var themeToggle = document.getElementById('themeToggle');

  function applyTheme(theme, save) {
    document.documentElement.setAttribute('data-theme', theme);
    var isDark = theme === 'dark';
    themeToggle.textContent = isDark ? '☀️' : '🌙';
    themeToggle.setAttribute(
      'aria-label',
      isDark ? 'Ubah ke mode terang' : 'Ubah ke mode gelap'
    );
    if (save) storageSet('energiku_theme', theme);
  }

  applyTheme(document.documentElement.getAttribute('data-theme') || 'light', false);

  themeToggle.addEventListener('click', function () {
    var current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    applyTheme(current === 'dark' ? 'light' : 'dark', true);
  });

  /* ===================================================================
     2. NAVIGASI, MENU HAMBURGER, SCROLL SPY & TOMBOL KE ATAS
     =================================================================== */
  var siteHeader = document.getElementById('siteHeader');
  var menuToggle = document.getElementById('menuToggle');
  var navPanel = document.getElementById('navPanel');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));
  var backTopBtn = document.getElementById('backTopBtn');

  function setMenuOpen(open) {
    navPanel.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuToggle.setAttribute('aria-label', open ? 'Tutup menu navigasi' : 'Buka menu navigasi');
  }

  menuToggle.addEventListener('click', function () {
    setMenuOpen(!navPanel.classList.contains('is-open'));
  });

  navLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      setMenuOpen(false);
    });
  });

  document.addEventListener('click', function (e) {
    if (
      navPanel.classList.contains('is-open') &&
      !navPanel.contains(e.target) &&
      !menuToggle.contains(e.target)
    ) {
      setMenuOpen(false);
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && navPanel.classList.contains('is-open')) {
      setMenuOpen(false);
      menuToggle.focus();
    }
  });

  // Tombol "↑ Ke atas" muncul setelah digulir 400px + efek glass navbar saat scroll
  function handleScroll() {
    var y = window.scrollY || window.pageYOffset || 0;
    siteHeader.classList.toggle('is-scrolled', y > 14);
    backTopBtn.classList.toggle('is-visible', y >= 400);
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  backTopBtn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Pemetaan section ke menu navbar aktif (agar tetap selaras saat melewati sub-section)
  var sectionToNav = {
    'beranda': 'beranda',
    'fitur': 'beranda',
    'edukasi': 'edukasi',
    'smart-school': 'smart-school',
    'smart-home': 'smart-school',
    'iot': 'smart-school',
    'kalkulator': 'kalkulator',
    'tantangan': 'tantangan'
  };

  function setActiveNav(navId) {
    navLinks.forEach(function (link) {
      var active = link.getAttribute('data-section') === navId;
      link.classList.toggle('active', active);
      if (active) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  if ('IntersectionObserver' in window) {
    var trackedIds = Object.keys(sectionToNav);
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var targetNav = sectionToNav[entry.target.id];
            if (targetNav) setActiveNav(targetNav);
          }
        });
      },
      { rootMargin: '-32% 0px -56% 0px', threshold: 0.01 }
    );

    trackedIds.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) observer.observe(el);
    });
  }
})();

/* ===== js\school.js ===== */
(function () {
  'use strict';

  var storageGet = window.Energiku.storageGet;
  var storageSet = window.Energiku.storageSet;
  var escapeHtml = window.Energiku.escapeHtml;

  /* ===================================================================
     3. SMART SCHOOL: CHECKLIST KELAS & LABORATORIUM
     =================================================================== */
  var schoolItems = {
    kelas: [
      { id: 'k1', title: 'Buka tirai dan jendela saat siang hari', note: 'Manfaatkan pencahayaan dan sirkulasi udara alami.' },
      { id: 'k2', title: 'Matikan lampu saat kelas kosong atau istirahat', note: 'Biasakan petugas piket memeriksa saklar terakhir.' },
      { id: 'k3', title: 'Tutup pintu dan jendela saat AC menyala', note: 'Mencegah udara dingin keluar dan kerja AC jadi berat.' },
      { id: 'k4', title: 'Matikan kipas angin ketika jam pelajaran selesai', note: 'Pastikan tidak ada kipas berputar di ruang kosong.' },
      { id: 'k5', title: 'Matikan proyektor setelah presentasi berakhir', note: 'Lepas kabel jika tidak akan dipakai sesi berikutnya.' },
      { id: 'k6', title: 'Cabut charger gawai yang sudah penuh', note: 'Kurangi kebiasaan mengisi daya sembarangan di kelas.' }
    ],
    lab: [
      { id: 'l1', title: 'Matikan komputer lewat prosedur shutdown', note: 'Jangan hanya membiarkan layar masuk mode sleep.' },
      { id: 'l2', title: 'Matikan layar monitor dan speaker setelah praktik', note: 'Perangkat pendukung tetap menarik daya saat siaga.' },
      { id: 'l3', title: 'Putus saklar terminal stopkontak utama', note: 'Hentikan arus siaga ke beberapa alat sekaligus.' },
      { id: 'l4', title: 'Matikan alat uji atau praktikum sesuai SOP', note: 'Pastikan pemanas, mikroskop lampu, atau catu daya padam.' },
      { id: 'l5', title: 'Gunakan AC hanya saat ruangan terisi siswa', note: 'Atur suhu sejuk yang wajar agar lebih hemat.' },
      { id: 'l6', title: 'Cek ulang seluruh lampu sebelum lab dikunci', note: 'Jadikan daftar periksa penutup di meja laboran.' }
    ]
  };

  var schoolState = {};
  try {
    schoolState = JSON.parse(storageGet('energiku_school_checklist', '{}')) || {};
  } catch (e) {
    schoolState = {};
  }

  function renderChecklistGroup(containerId, items) {
    var ul = document.getElementById(containerId);
    ul.innerHTML = '';
    items.forEach(function (item) {
      var checked = !!schoolState[item.id];
      var li = document.createElement('li');
      var label = document.createElement('label');
      label.className = 'check-item' + (checked ? ' is-done' : '');

      var cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = checked;
      cb.addEventListener('change', function () {
        schoolState[item.id] = cb.checked;
        label.classList.toggle('is-done', cb.checked);
        storageSet('energiku_school_checklist', JSON.stringify(schoolState));
        updateSchoolCounts();
      });

      var textWrap = document.createElement('span');
      textWrap.className = 'check-item__text';
      textWrap.innerHTML =
        '<strong>' + escapeHtml(item.title) + '</strong>' +
        '<small>' + escapeHtml(item.note) + '</small>';

      label.appendChild(cb);
      label.appendChild(textWrap);
      li.appendChild(label);
      ul.appendChild(li);
    });
  }

  function updateSchoolCounts() {
    var kDone = schoolItems.kelas.filter(function (i) { return schoolState[i.id]; }).length;
    var lDone = schoolItems.lab.filter(function (i) { return schoolState[i.id]; }).length;
    var total = schoolItems.kelas.length + schoolItems.lab.length;
    var done = kDone + lDone;

    document.getElementById('kelasCount').textContent = kDone + ' / ' + schoolItems.kelas.length;
    document.getElementById('labCount').textContent = lDone + ' / ' + schoolItems.lab.length;
    document.getElementById('schoolTotalLabel').textContent = done + ' / ' + total + ' selesai';
    document.getElementById('schoolTotalFill').style.width = ((done / total) * 100).toFixed(1) + '%';
  }

  renderChecklistGroup('checklistKelas', schoolItems.kelas);
  renderChecklistGroup('checklistLab', schoolItems.lab);
  updateSchoolCounts();

  document.getElementById('resetSchoolBtn').addEventListener('click', function () {
    schoolState = {};
    storageSet('energiku_school_checklist', '{}');
    renderChecklistGroup('checklistKelas', schoolItems.kelas);
    renderChecklistGroup('checklistLab', schoolItems.lab);
    updateSchoolCounts();
  });
})();

/* ===== js\iot.js ===== */
(function () {
  'use strict';

  var formatNumber = window.Energiku.formatNumber;

  /* ===================================================================
     SIMULASI SMART ROOM — LAMPU SENSOR GERAK PIR (DURASI DAPAT DIATUR)
     =================================================================== */
  var DEFAULT_SECONDS = 5;
  var MIN_SECONDS = 1;
  var MAX_SECONDS = 300;

  var simStage = document.getElementById('simStage');
  var simStagePillText = document.getElementById('simStagePillText');
  var simStatus = document.getElementById('simStatus');
  var simStatusText = document.getElementById('simStatusText');
  var simSensorStatus = document.getElementById('simSensorStatus');
  var simLampStatus = document.getElementById('simLampStatus');
  var simSelectedDuration = document.getElementById('simSelectedDuration');
  var simCountdown = document.getElementById('simCountdown');
  var simTimerFill = document.getElementById('simTimerFill');

  var durationInput = document.getElementById('simDurationInput');
  var minusBtn = document.getElementById('simMinusBtn');
  var plusBtn = document.getElementById('simPlusBtn');
  var presetButtons = Array.prototype.slice.call(document.querySelectorAll('.sim-preset'));
  var durationError = document.getElementById('simDurationError');

  var simMotionBtn = document.getElementById('simMotionBtn');
  var simResetBtn = document.getElementById('simResetBtn');

  var selectedSeconds = DEFAULT_SECONDS;
  var activeDurationMs = DEFAULT_SECONDS * 1000;
  var simEndTime = 0;
  var simRafId = null;
  var isOn = false;

  function showError(msg) {
    if (!msg) {
      durationError.textContent = '';
      durationError.classList.remove('is-show');
      return;
    }
    durationError.textContent = msg;
    durationError.classList.add('is-show');
  }

  function syncPresetHighlight(sec) {
    presetButtons.forEach(function (btn) {
      var val = parseInt(btn.getAttribute('data-seconds'), 10);
      btn.classList.toggle('is-active', val === sec);
    });
  }

  function setDurationSeconds(rawValue, options) {
    var opts = options || {};
    var parsed = parseInt(rawValue, 10);

    if (rawValue === '' || isNaN(parsed)) {
      if (opts.strict) {
        showError('Masukkan angka durasi minimal 1 detik (tidak boleh kosong atau huruf).');
      }
      return false;
    }

    if (parsed <= 0) {
      showError('Durasi harus lebih dari 0 detik (tidak boleh nol atau negatif).');
      if (opts.clamp) {
        selectedSeconds = MIN_SECONDS;
        durationInput.value = String(MIN_SECONDS);
        simSelectedDuration.textContent = selectedSeconds + ' detik';
        syncPresetHighlight(selectedSeconds);
      }
      return false;
    }

    if (parsed > MAX_SECONDS) {
      showError('Durasi maksimal ' + MAX_SECONDS + ' detik agar simulasi tetap nyaman.');
      parsed = MAX_SECONDS;
      durationInput.value = String(parsed);
    } else {
      showError('');
      if (opts.syncInput !== false) {
        durationInput.value = String(parsed);
      }
    }

    selectedSeconds = parsed;
    simSelectedDuration.textContent = selectedSeconds + ' detik';
    syncPresetHighlight(selectedSeconds);
    return true;
  }

  function setOffState() {
    if (simRafId) {
      cancelAnimationFrame(simRafId);
      simRafId = null;
    }
    isOn = false;
    simEndTime = 0;

    simStage.classList.remove('is-on');
    simStatus.classList.remove('is-on');
    simStagePillText.textContent = 'Lampu Mati • Siaga';
    simStatusText.textContent = 'Lampu Mati – Menunggu Gerakan';
    simSensorStatus.textContent = 'Siaga';
    simLampStatus.textContent = 'Mati';
    simSensorStatus.parentElement.classList.remove('is-on');
    simLampStatus.parentElement.classList.remove('is-on');
    simCountdown.textContent = '0,0 dtk';
    simTimerFill.style.width = '0%';
  }

  function tickSimLamp() {
    if (!isOn) return;
    var remaining = Math.max(0, simEndTime - performance.now());

    if (remaining <= 0) {
      setOffState();
      return;
    }

    var secs = remaining / 1000;
    var pct = activeDurationMs > 0 ? (remaining / activeDurationMs) * 100 : 0;

    simCountdown.textContent = formatNumber(secs, 1) + ' dtk';
    simTimerFill.style.width = Math.min(100, Math.max(0, pct)).toFixed(2) + '%';
    simRafId = requestAnimationFrame(tickSimLamp);
  }

  function triggerMotion() {
    // Validasi nilai input saat ini sebelum menyalakan timer
    var valid = setDurationSeconds(durationInput.value, { strict: true });
    if (!valid) {
      durationInput.focus();
      return;
    }

    activeDurationMs = selectedSeconds * 1000;
    simEndTime = performance.now() + activeDurationMs;
    isOn = true;

    simStage.classList.add('is-on');
    simStatus.classList.add('is-on');
    simStagePillText.textContent = 'Aktif • Lampu Menyala';
    simStatusText.textContent = 'Gerakan Terdeteksi – Lampu Menyala (' + selectedSeconds + ' dtk)';
    simSensorStatus.textContent = 'Gerakan Terdeteksi';
    simLampStatus.textContent = 'Menyala';
    simSensorStatus.parentElement.classList.add('is-on');
    simLampStatus.parentElement.classList.add('is-on');

    if (simRafId) cancelAnimationFrame(simRafId);
    tickSimLamp();
  }

  /* Tombol - dan + */
  minusBtn.addEventListener('click', function () {
    var next = Math.max(MIN_SECONDS, (parseInt(durationInput.value, 10) || selectedSeconds) - 1);
    setDurationSeconds(String(next), { strict: true });
  });

  plusBtn.addEventListener('click', function () {
    var next = Math.min(MAX_SECONDS, (parseInt(durationInput.value, 10) || selectedSeconds) + 1);
    setDurationSeconds(String(next), { strict: true });
  });

  /* Input angka kustom (mis. 8, 12, 20, 45 detik) */
  durationInput.addEventListener('input', function () {
    var raw = durationInput.value.trim();
    if (raw === '') {
      showError('Masukkan angka durasi minimal 1 detik.');
      syncPresetHighlight(-1);
      return;
    }
    setDurationSeconds(raw, { strict: true, syncInput: false });
  });

  durationInput.addEventListener('blur', function () {
    if (!setDurationSeconds(durationInput.value.trim(), { strict: true })) {
      durationInput.value = String(selectedSeconds);
      showError('');
      syncPresetHighlight(selectedSeconds);
    }
  });

  /* Pilihan durasi cepat */
  presetButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var secs = btn.getAttribute('data-seconds');
      setDurationSeconds(secs, { strict: true });
      // Jika lampu sedang menyala, perbarui tampilan info durasi terpilih tanpa mematikan lampu
      if (isOn) {
        simStatusText.textContent = 'Gerakan Terdeteksi – Lampu Menyala (Timer aktif)';
      }
    });
  });

  /* Tombol utama */
  simMotionBtn.addEventListener('click', triggerMotion);

  simResetBtn.addEventListener('click', function () {
    setOffState();
    setDurationSeconds(String(DEFAULT_SECONDS), { strict: true });
    showError('');
  });

  /* Inisialisasi awal */
  setDurationSeconds(String(DEFAULT_SECONDS), { strict: true });
  setOffState();
})();

/* ===== js\iot-modals.js ===== */
/* =====================================================================
   ENERGIKU — MODAL FITUR INTERAKTIF TEKNOLOGI IoT
   1. Smart Lighting (4 lampu × 10 W = 40 W maks., jadwal lintas tengah malam)
   2. Sensor Gerak (Orang Masuk / Orang Keluar, padam 5–30 detik, 5 riwayat)
   3. Smart Plug (TV, Charger, Komputer, Dispenser; Putus Semua Beban Siaga)
   4. Panel Surya (kWh/hari, kWh/bulan, nilai energi/bulan, grafik)
   ===================================================================== */
(function () {
  'use strict';

  var formatNumber = window.Energiku.formatNumber;
  var formatRupiah = window.Energiku.formatRupiah;
  var escapeHtml = window.Energiku.escapeHtml;

  var modal = document.getElementById('iotModal');
  var modalBadge = document.getElementById('iotModalBadge');
  var modalTitle = document.getElementById('iotModalTitle');
  var modalBody = document.getElementById('iotModalBody');
  var modalCloseBtn = document.getElementById('iotModalClose');
  var openButtons = Array.prototype.slice.call(document.querySelectorAll('[data-open-iot]'));
  var backTopBtn = document.getElementById('backTopBtn');

  if (!modal || !modalBody) return;

  var lastTriggerEl = null;
  var activeFeature = null;

  /* Timer terpusat agar timer lama selalu dibersihkan (tidak berjalan ganda) */
  var motionIntervalId = null;
  function clearMotionTimer() {
    if (motionIntervalId !== null) {
      clearInterval(motionIntervalId);
      motionIntervalId = null;
    }
  }

  /* Helper waktu & jadwal yang aman melewati tengah malam */
  function parseTimeToMinutes(timeStr) {
    if (typeof timeStr !== 'string' || !/^\d{2}:\d{2}$/.test(timeStr)) return null;
    var parts = timeStr.split(':');
    var h = parseInt(parts[0], 10);
    var m = parseInt(parts[1], 10);
    if (h < 0 || h > 23 || m < 0 || m > 59) return null;
    return h * 60 + m;
  }

  function isTimeInSchedule(checkMin, startMin, endMin) {
    if (checkMin === null || startMin === null || endMin === null) return false;
    if (startMin === endMin) return false;
    if (startMin < endMin) {
      return checkMin >= startMin && checkMin < endMin;
    }
    /* Jadwal melewati tengah malam, misal 18:00 s.d. 06:00 */
    return checkMin >= startMin || checkMin < endMin;
  }

  function nowClockLabel() {
    var d = new Date();
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    return pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
  }

  function currentTimeHHMM() {
    var d = new Date();
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    return pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  /* -------------------------------------------------------------------
     STATE PERSISTEN ANTARBUKA MODAL (di memori sesi)
     ------------------------------------------------------------------- */
  var lightingState = {
    isOn: true,
    brightness: 50, /* 50% × 40 W = 20 W */
    startTime: '18:00',
    endTime: '06:00',
    testTime: '22:00'
  };

  var motionState = {
    occupied: false,
    lampOn: false,
    countdown: 0,
    activeCountdownTotal: 10,
    delaySeconds: 10,
    statusText: 'Ruangan Kosong – Lampu Mati (Siaga)',
    history: [] /* maks 5 entri terbaru */
  };

  var plugState = {
    items: [
      { id: 'tv', name: 'TV', activeW: 80, standbyW: 5, mode: 'siaga', schedEnabled: false, startTime: '18:00', endTime: '22:00' },
      { id: 'charger', name: 'Charger', activeW: 10, standbyW: 1, mode: 'siaga', schedEnabled: false, startTime: '21:00', endTime: '05:00' },
      { id: 'komputer', name: 'Komputer', activeW: 150, standbyW: 8, mode: 'siaga', schedEnabled: false, startTime: '08:00', endTime: '16:00' },
      { id: 'dispenser', name: 'Dispenser', activeW: 350, standbyW: 30, mode: 'siaga', schedEnabled: false, startTime: '07:00', endTime: '17:00' }
    ],
    message: ''
  };

  var solarDefaults = {
    panels: 4,
    wp: 450,
    sunHours: 4.5,
    efficiency: 80,
    tariff: 1500
  };
  var solarState = Object.assign({}, solarDefaults);

  /* -------------------------------------------------------------------
     1. FITUR SMART LIGHTING (4 lampu × 10 W = 40 W maks.)
     ------------------------------------------------------------------- */
  function renderLightingModal() {
    modalBadge.textContent = 'Jadwal & Peredupan';
    modalTitle.textContent = 'Smart Lighting (4 × 10 W)';

    modalBody.innerHTML =
      '<div class="light-room" id="slRoom">' +
        '<div class="light-room__glow" id="slGlow"></div>' +
        '<div class="light-room__bulbs">' +
          '<div class="light-bulb"><span class="light-bulb__orb"></span>Lampu 1</div>' +
          '<div class="light-bulb"><span class="light-bulb__orb"></span>Lampu 2</div>' +
          '<div class="light-bulb"><span class="light-bulb__orb"></span>Lampu 3</div>' +
          '<div class="light-bulb"><span class="light-bulb__orb"></span>Lampu 4</div>' +
        '</div>' +
        '<p class="light-room__caption" id="slCaption">Memuat status ruangan…</p>' +
      '</div>' +

      '<div class="m-kpi-row">' +
        '<div class="m-kpi">' +
          '<span class="m-kpi__label">Status Saklar</span>' +
          '<span class="m-kpi__val" id="slStatusVal">Menyala</span>' +
        '</div>' +
        '<div class="m-kpi">' +
          '<span class="m-kpi__label">Tingkat Terang</span>' +
          '<span class="m-kpi__val" id="slPctVal">50%</span>' +
        '</div>' +
        '<div class="m-kpi m-kpi--accent">' +
          '<span class="m-kpi__label">Daya Aktif</span>' +
          '<span class="m-kpi__val" id="slWattVal">20 W</span>' +
        '</div>' +
      '</div>' +

      '<div class="m-panel">' +
        '<div class="m-switch-row">' +
          '<label class="m-switch" for="slToggle">' +
            '<input type="checkbox" id="slToggle" />' +
            '<span>Saklar Utama (4 Lampu LED)</span>' +
          '</label>' +
          '<span class="pill-count">Maks. 40 W</span>' +
        '</div>' +

        '<div class="m-field">' +
          '<label for="slSlider">Tingkat Terang (0–100%)</label>' +
          '<input type="range" id="slSlider" min="0" max="100" step="1" />' +
        '</div>' +
      '</div>' +

      '<div class="m-panel">' +
        '<div class="m-field-row">' +
          '<div class="m-field">' +
            '<label for="slStart">Jam Nyala</label>' +
            '<input type="time" id="slStart" />' +
          '</div>' +
          '<div class="m-field">' +
            '<label for="slEnd">Jam Mati</label>' +
            '<input type="time" id="slEnd" />' +
          '</div>' +
        '</div>' +
        '<div class="m-field-row">' +
          '<div class="m-field">' +
            '<label for="slTestTime">Uji pada Jam</label>' +
            '<input type="time" id="slTestTime" />' +
          '</div>' +
          '<div class="m-field" style="justify-content:flex-end;">' +
            '<button type="button" class="btn btn--secondary btn--sm" id="slUseNowBtn">Gunakan Jam Sekarang</button>' +
          '</div>' +
        '</div>' +
        '<p class="m-error" id="slError" role="alert"></p>' +
        '<div class="m-sched-status" id="slSchedInfo"></div>' +
      '</div>';

    var slToggle = document.getElementById('slToggle');
    var slSlider = document.getElementById('slSlider');
    var slStart = document.getElementById('slStart');
    var slEnd = document.getElementById('slEnd');
    var slTestTime = document.getElementById('slTestTime');
    var slUseNowBtn = document.getElementById('slUseNowBtn');
    var slError = document.getElementById('slError');
    var slSchedInfo = document.getElementById('slSchedInfo');
    var slGlow = document.getElementById('slGlow');
    var slCaption = document.getElementById('slCaption');
    var slStatusVal = document.getElementById('slStatusVal');
    var slPctVal = document.getElementById('slPctVal');
    var slWattVal = document.getElementById('slWattVal');
    var bulbOrbs = modalBody.querySelectorAll('.light-bulb__orb');

    slToggle.checked = lightingState.isOn;
    slSlider.value = String(lightingState.brightness);
    slStart.value = lightingState.startTime;
    slEnd.value = lightingState.endTime;
    slTestTime.value = lightingState.testTime;

    function updateLightingUI() {
      var watt = lightingState.isOn ? 40 * (lightingState.brightness / 100) : 0;
      var glowLevel = lightingState.isOn ? lightingState.brightness / 100 : 0;

      slStatusVal.textContent = lightingState.isOn ? 'Menyala' : 'Mati';
      slPctVal.textContent = lightingState.brightness + '%';
      slWattVal.textContent = formatNumber(watt, 1) + ' W';
      slGlow.style.opacity = String(glowLevel);

      bulbOrbs.forEach(function (orb) {
        if (glowLevel > 0) {
          orb.style.backgroundColor = 'rgba(255, 226, 112, ' + (0.35 + glowLevel * 0.65).toFixed(2) + ')';
          orb.style.borderColor = '#ffd23f';
          orb.style.boxShadow = '0 0 ' + Math.round(6 + glowLevel * 22) + 'px rgba(255, 210, 63, ' + (0.25 + glowLevel * 0.7).toFixed(2) + ')';
        } else {
          orb.style.backgroundColor = '#3d564a';
          orb.style.borderColor = '#6b887a';
          orb.style.boxShadow = 'none';
        }
      });

      slCaption.textContent = lightingState.isOn
        ? 'Ruangan ' + lightingState.brightness + '% terang — ' + formatNumber(watt, 1) + ' W'
        : 'Saklar mati — ruangan redup (0 W)';

      /* Validasi & evaluasi jadwal (mendukung lintas tengah malam) */
      var startMin = parseTimeToMinutes(slStart.value);
      var endMin = parseTimeToMinutes(slEnd.value);
      var testMin = parseTimeToMinutes(slTestTime.value);

      if (startMin === null || endMin === null || testMin === null) {
        slError.textContent = 'Jam nyala, jam mati, dan jam uji tidak boleh kosong.';
        slError.classList.add('is-show');
        slSchedInfo.textContent = 'Lengkapi format jam jadwal terlebih dahulu.';
        slSchedInfo.classList.add('is-off');
        return;
      }

      if (startMin === endMin) {
        slError.textContent = 'Jam nyala dan jam mati tidak boleh sama.';
        slError.classList.add('is-show');
        slSchedInfo.textContent = 'Atur jam nyala dan jam mati yang berbeda.';
        slSchedInfo.classList.add('is-off');
        return;
      }

      slError.textContent = '';
      slError.classList.remove('is-show');

      var crossesMidnight = startMin > endMin;
      var inRange = isTimeInSchedule(testMin, startMin, endMin);
      var labelMid = crossesMidnight ? ' (melewati tengah malam)' : '';

      slSchedInfo.textContent = inRange
        ? 'Jadwal ' + slStart.value + '–' + slEnd.value + labelMid + ': AKTIF pada pukul ' + slTestTime.value + '.'
        : 'Jadwal ' + slStart.value + '–' + slEnd.value + labelMid + ': MATI pada pukul ' + slTestTime.value + '.';
      slSchedInfo.classList.toggle('is-off', !inRange);
    }

    slToggle.addEventListener('change', function () {
      lightingState.isOn = slToggle.checked;
      updateLightingUI();
    });

    slSlider.addEventListener('input', function () {
      var val = parseInt(slSlider.value, 10);
      if (isNaN(val) || val < 0) val = 0;
      if (val > 100) val = 100;
      lightingState.brightness = val;
      updateLightingUI();
    });

    [slStart, slEnd, slTestTime].forEach(function (inp) {
      inp.addEventListener('input', function () {
        lightingState.startTime = slStart.value;
        lightingState.endTime = slEnd.value;
        lightingState.testTime = slTestTime.value;
        updateLightingUI();
      });
    });

    slUseNowBtn.addEventListener('click', function () {
      var nowStr = currentTimeHHMM();
      slTestTime.value = nowStr;
      lightingState.testTime = nowStr;
      updateLightingUI();
    });

    updateLightingUI();
  }

  /* -------------------------------------------------------------------
     2. FITUR SENSOR GERAK (Orang Masuk / Keluar, 5–30 dtk, 5 riwayat)
     ------------------------------------------------------------------- */
  function addMotionHistory(eventText) {
    motionState.history.unshift({ time: nowClockLabel(), event: eventText });
    if (motionState.history.length > 5) {
      motionState.history.length = 5;
    }
  }

  function renderMotionModal() {
    modalBadge.textContent = 'Otomatisasi Ruang';
    modalTitle.textContent = 'Sensor Gerak (PIR)';

    modalBody.innerHTML =
      '<div class="m-kpi-row">' +
        '<div class="m-kpi">' +
          '<span class="m-kpi__label">Keberadaan</span>' +
          '<span class="m-kpi__val" id="msOccVal">Kosong</span>' +
        '</div>' +
        '<div class="m-kpi">' +
          '<span class="m-kpi__label">Status Lampu</span>' +
          '<span class="m-kpi__val" id="msLampVal">Mati</span>' +
        '</div>' +
        '<div class="m-kpi m-kpi--accent">' +
          '<span class="m-kpi__label">Hitung Mundur</span>' +
          '<span class="m-kpi__val" id="msCountVal">0 dtk</span>' +
        '</div>' +
      '</div>' +

      '<div class="m-panel">' +
        '<div class="m-field">' +
          '<label for="msDelayInput">Durasi Padam Setelah Orang Keluar (5–30 detik)</label>' +
          '<input type="number" id="msDelayInput" min="5" max="30" step="1" inputmode="numeric" />' +
        '</div>' +
        '<p class="m-error" id="msError" role="alert"></p>' +
        '<div class="m-sched-status" id="msStatusBanner" role="status" aria-live="polite"></div>' +
        '<div class="sim-timer__bar" aria-hidden="true">' +
          '<div class="sim-timer__fill" id="msBarFill"></div>' +
        '</div>' +
        '<div class="m-btn-row">' +
          '<button type="button" class="btn btn--primary" id="msEnterBtn">Orang Masuk</button>' +
          '<button type="button" class="btn btn--secondary" id="msExitBtn">Orang Keluar</button>' +
        '</div>' +
      '</div>' +

      '<div class="m-panel">' +
        '<strong style="font-size:0.9rem;">5 Riwayat Terakhir</strong>' +
        '<ul class="m-history" id="msHistoryList"></ul>' +
      '</div>';

    var msOccVal = document.getElementById('msOccVal');
    var msLampVal = document.getElementById('msLampVal');
    var msCountVal = document.getElementById('msCountVal');
    var msDelayInput = document.getElementById('msDelayInput');
    var msError = document.getElementById('msError');
    var msStatusBanner = document.getElementById('msStatusBanner');
    var msBarFill = document.getElementById('msBarFill');
    var msEnterBtn = document.getElementById('msEnterBtn');
    var msExitBtn = document.getElementById('msExitBtn');
    var msHistoryList = document.getElementById('msHistoryList');

    msDelayInput.value = String(motionState.delaySeconds);

    function validateDelay() {
      var raw = msDelayInput.value.trim();
      if (raw === '') {
        msError.textContent = 'Durasi padam tidak boleh kosong.';
        msError.classList.add('is-show');
        return null;
      }
      if (!/^-?\d+$/.test(raw)) {
        msError.textContent = 'Masukkan bilangan bulat antara 5 hingga 30 detik.';
        msError.classList.add('is-show');
        return null;
      }
      var val = parseInt(raw, 10);
      if (val < 5 || val > 30) {
        msError.textContent = 'Masukkan durasi antara 5 hingga 30 detik (tidak boleh negatif atau nol).';
        msError.classList.add('is-show');
        return null;
      }
      msError.textContent = '';
      msError.classList.remove('is-show');
      motionState.delaySeconds = val;
      return val;
    }

    function updateMotionUI() {
      if (activeFeature !== 'motion') return;
      msOccVal.textContent = motionState.occupied ? 'Ada Orang' : 'Kosong';
      msLampVal.textContent = motionState.lampOn ? 'Menyala' : 'Mati';
      msCountVal.textContent = motionState.countdown > 0 ? motionState.countdown + ' dtk' : '0 dtk';
      msStatusBanner.textContent = motionState.statusText;
      msStatusBanner.classList.toggle('is-off', !motionState.lampOn);

      var pct = motionState.countdown > 0 && motionState.activeCountdownTotal > 0
        ? Math.min(100, (motionState.countdown / motionState.activeCountdownTotal) * 100)
        : 0;
      msBarFill.style.width = pct.toFixed(1) + '%';

      if (motionState.history.length === 0) {
        msHistoryList.innerHTML = '<li><span>Belum ada aktivitas sensor.</span><time>—</time></li>';
      } else {
        msHistoryList.innerHTML = motionState.history.map(function (entry) {
          return '<li><span>' + escapeHtml(entry.event) + '</span><time>' + escapeHtml(entry.time) + '</time></li>';
        }).join('');
      }
    }

    msDelayInput.addEventListener('input', validateDelay);

    msEnterBtn.addEventListener('click', function () {
      var hadCountdown = motionIntervalId !== null;
      clearMotionTimer();
      motionState.occupied = true;
      motionState.lampOn = true;
      motionState.countdown = 0;
      motionState.statusText = hadCountdown
        ? 'Ada Orang Kembali – Hitung mundur dibatalkan, lampu tetap menyala.'
        : 'Ada Orang di Ruangan – Lampu menyala otomatis.';
      addMotionHistory(hadCountdown ? 'Orang masuk (timer dibatalkan)' : 'Orang masuk — lampu menyala');
      updateMotionUI();
    });

    msExitBtn.addEventListener('click', function () {
      var delay = validateDelay();
      if (delay === null) {
        msDelayInput.focus();
        return;
      }
      if (!motionState.lampOn) {
        motionState.occupied = false;
        motionState.statusText = 'Ruangan sudah kosong — lampu tetap mati.';
        addMotionHistory('Orang keluar (lampu sudah mati)');
        updateMotionUI();
        return;
      }

      clearMotionTimer();
      motionState.occupied = false;
      motionState.activeCountdownTotal = delay;
      motionState.countdown = delay;
      motionState.statusText = 'Orang keluar — lampu padam dalam ' + delay + ' detik.';
      addMotionHistory('Orang keluar — mulai timer ' + delay + ' dtk');
      updateMotionUI();

      motionIntervalId = setInterval(function () {
        motionState.countdown -= 1;
        if (motionState.countdown <= 0) {
          clearMotionTimer();
          motionState.countdown = 0;
          motionState.lampOn = false;
          motionState.statusText = 'Ruangan Kosong – Lampu mati otomatis.';
          addMotionHistory('Timer selesai — lampu mati');
        } else {
          motionState.statusText = 'Ruangan kosong — lampu padam dalam ' + motionState.countdown + ' detik.';
        }
        updateMotionUI();
      }, 1000);
    });

    updateMotionUI();
  }

  /* -------------------------------------------------------------------
     3. FITUR SMART PLUG (TV 80/5, Charger 10/1, Komputer 150/8, Dispenser 350/30)
     ------------------------------------------------------------------- */
  function getPlugWatt(item) {
    if (item.mode === 'aktif') return item.activeW;
    if (item.mode === 'siaga') return item.standbyW;
    return 0;
  }

  function renderPlugModal() {
    modalBadge.textContent = 'Kontrol Beban Siaga';
    modalTitle.textContent = 'Smart Plug';

    modalBody.innerHTML =
      '<div class="m-kpi-row">' +
        '<div class="m-kpi m-kpi--accent">' +
          '<span class="m-kpi__label">Total Daya</span>' +
          '<span class="m-kpi__val" id="spTotalW">44 W</span>' +
        '</div>' +
        '<div class="m-kpi">' +
          '<span class="m-kpi__label">Beban Siaga</span>' +
          '<span class="m-kpi__val" id="spStandbyW">44 W</span>' +
        '</div>' +
        '<div class="m-kpi">' +
          '<span class="m-kpi__label">Aktif / Terputus</span>' +
          '<span class="m-kpi__val" id="spCounts">0 / 0</span>' +
        '</div>' +
      '</div>' +

      '<div class="m-btn-row">' +
        '<button type="button" class="btn btn--accent" id="spCutStandbyBtn">Putus Semua Beban Siaga</button>' +
        '<button type="button" class="btn btn--secondary" id="spResetBtn">Reset ke Siaga</button>' +
      '</div>' +
      '<div class="m-sched-status" id="spMsg" role="status" aria-live="polite" style="display:none;"></div>' +
      '<div class="plug-list" id="spList"></div>';

    var spTotalW = document.getElementById('spTotalW');
    var spStandbyW = document.getElementById('spStandbyW');
    var spCounts = document.getElementById('spCounts');
    var spCutStandbyBtn = document.getElementById('spCutStandbyBtn');
    var spResetBtn = document.getElementById('spResetBtn');
    var spMsg = document.getElementById('spMsg');
    var spList = document.getElementById('spList');

    function updatePlugUI() {
      var total = 0;
      var standbyTotal = 0;
      var activeCount = 0;
      var offCount = 0;

      spList.innerHTML = plugState.items.map(function (item) {
        var w = getPlugWatt(item);
        total += w;
        if (item.mode === 'siaga') standbyTotal += w;
        if (item.mode === 'aktif') activeCount++;
        if (item.mode === 'terputus') offCount++;

        var wattCls = item.mode === 'siaga' ? ' is-standby' : (item.mode === 'terputus' ? ' is-off' : '');
        var schedInfo = '';
        if (item.schedEnabled) {
          var s = parseTimeToMinutes(item.startTime);
          var e = parseTimeToMinutes(item.endTime);
          if (s === null || e === null) {
            schedInfo = '<p class="plug-sched__error" role="alert">Jam nyala dan jam mati jadwal tidak boleh kosong.</p>';
          } else if (s === e) {
            schedInfo = '<p class="plug-sched__error" role="alert">Jam nyala dan jam mati jadwal tidak boleh sama.</p>';
          } else {
            var nowMin = parseTimeToMinutes(currentTimeHHMM());
            var inSched = isTimeInSchedule(nowMin, s, e);
            var cross = s > e ? ' (lintas tengah malam)' : '';
            schedInfo = '<span class="plug-sched__status' + (inSched ? '' : ' is-off') + '">' +
              (inSched ? 'Jadwal AKTIF sekarang' : 'Jadwal di luar jam aktif') + cross + '</span>';
          }
        }

        return (
          '<div class="plug-item" data-plug-id="' + item.id + '">' +
            '<div class="plug-item__top">' +
              '<div>' +
                '<span class="plug-item__name">' + escapeHtml(item.name) + '</span> ' +
                '<small style="color:var(--text-subtle);">(' + item.activeW + ' W aktif / ' + item.standbyW + ' W siaga)</small>' +
              '</div>' +
              '<span class="plug-item__watt' + wattCls + '">' + w + ' W</span>' +
            '</div>' +
            '<div class="plug-modes" role="group" aria-label="Status ' + escapeHtml(item.name) + '">' +
              '<button type="button" class="plug-mode-btn' + (item.mode === 'aktif' ? ' is-active' : '') + '" aria-pressed="' + (item.mode === 'aktif' ? 'true' : 'false') + '" data-mode="aktif">Aktif</button>' +
              '<button type="button" class="plug-mode-btn' + (item.mode === 'siaga' ? ' is-active' : '') + '" aria-pressed="' + (item.mode === 'siaga' ? 'true' : 'false') + '" data-mode="siaga">Siaga</button>' +
              '<button type="button" class="plug-mode-btn' + (item.mode === 'terputus' ? ' is-active' : '') + '" aria-pressed="' + (item.mode === 'terputus' ? 'true' : 'false') + '" data-mode="terputus">Terputus</button>' +
            '</div>' +
            '<div class="plug-sched">' +
              '<label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;font-weight:700;">' +
                '<input type="checkbox" data-sched-toggle' + (item.schedEnabled ? ' checked' : '') + ' /> Jadwal' +
              '</label>' +
              '<input type="time" data-sched-start value="' + escapeHtml(item.startTime) + '" aria-label="Jam nyala ' + escapeHtml(item.name) + '" />' +
              '<span>–</span>' +
              '<input type="time" data-sched-end value="' + escapeHtml(item.endTime) + '" aria-label="Jam mati ' + escapeHtml(item.name) + '" />' +
              schedInfo +
            '</div>' +
          '</div>'
        );
      }).join('');

      spTotalW.textContent = total + ' W';
      spStandbyW.textContent = standbyTotal + ' W';
      spCounts.textContent = activeCount + ' / ' + offCount;

      if (plugState.message) {
        spMsg.style.display = 'block';
        spMsg.textContent = plugState.message;
      } else {
        spMsg.style.display = 'none';
      }
    }

    spList.addEventListener('click', function (e) {
      var modeBtn = e.target.closest('.plug-mode-btn');
      if (!modeBtn) return;
      var card = modeBtn.closest('.plug-item');
      var id = card.getAttribute('data-plug-id');
      var mode = modeBtn.getAttribute('data-mode');
      var item = plugState.items.find(function (p) { return p.id === id; });
      if (!item) return;
      item.mode = mode;
      plugState.message = '';
      updatePlugUI();
      var refocused = spList.querySelector('.plug-item[data-plug-id="' + id + '"] .plug-mode-btn[data-mode="' + mode + '"]');
      if (refocused) refocused.focus();
    });

    spList.addEventListener('change', function (e) {
      var card = e.target.closest('.plug-item');
      if (!card) return;
      var id = card.getAttribute('data-plug-id');
      var item = plugState.items.find(function (p) { return p.id === id; });
      if (!item) return;

      var targetAttr = null;
      if (e.target.hasAttribute('data-sched-toggle')) {
        item.schedEnabled = e.target.checked;
        targetAttr = 'data-sched-toggle';
      } else if (e.target.hasAttribute('data-sched-start')) {
        item.startTime = e.target.value;
        targetAttr = 'data-sched-start';
      } else if (e.target.hasAttribute('data-sched-end')) {
        item.endTime = e.target.value;
        targetAttr = 'data-sched-end';
      }
      updatePlugUI();
      if (targetAttr) {
        var refocusedInput = spList.querySelector('.plug-item[data-plug-id="' + id + '"] [' + targetAttr + ']');
        if (refocusedInput) refocusedInput.focus();
      }
    });

    spCutStandbyBtn.addEventListener('click', function () {
      var cutCount = 0;
      var savedW = 0;
      plugState.items.forEach(function (item) {
        if (item.mode === 'siaga') {
          item.mode = 'terputus';
          cutCount++;
          savedW += item.standbyW;
        }
      });
      plugState.message = cutCount > 0
        ? cutCount + ' perangkat siaga diputus (' + savedW + ' W dihemat). Perangkat berstatus Aktif tetap menyala.'
        : 'Tidak ada perangkat berstatus Siaga untuk diputus.';
      updatePlugUI();
    });

    spResetBtn.addEventListener('click', function () {
      plugState.items.forEach(function (item) {
        item.mode = 'siaga';
      });
      plugState.message = 'Semua perangkat dikembalikan ke status Siaga (44 W).';
      updatePlugUI();
    });

    updatePlugUI();
  }

  /* -------------------------------------------------------------------
     4. FITUR PANEL SURYA (4 panel, 450 Wp, 4,5 jam, 80%, Rp1.500/kWh)
     ------------------------------------------------------------------- */
  function renderSolarModal() {
    modalBadge.textContent = 'Energi Terbarukan';
    modalTitle.textContent = 'Kalkulator Panel Surya';

    modalBody.innerHTML =
      '<div class="m-panel">' +
        '<div class="m-field-row">' +
          '<div class="m-field">' +
            '<label for="solPanels">Jumlah Panel</label>' +
            '<input type="number" id="solPanels" min="1" step="1" inputmode="numeric" />' +
          '</div>' +
          '<div class="m-field">' +
            '<label for="solWp">Daya per Panel (Wp)</label>' +
            '<input type="number" id="solWp" min="1" step="1" inputmode="numeric" />' +
          '</div>' +
          '<div class="m-field">' +
            '<label for="solHours">Jam Matahari Efektif / Hari</label>' +
            '<input type="number" id="solHours" min="0.1" max="24" step="0.1" inputmode="decimal" />' +
          '</div>' +
          '<div class="m-field">' +
            '<label for="solEff">Efisiensi Sistem (%)</label>' +
            '<input type="number" id="solEff" min="1" max="100" step="1" inputmode="decimal" />' +
          '</div>' +
        '</div>' +
        '<div class="m-field-row">' +
          '<div class="m-field">' +
            '<label for="solTariff">Tarif Listrik (Rp / kWh)</label>' +
            '<input type="number" id="solTariff" min="1" step="1" inputmode="numeric" />' +
          '</div>' +
          '<div class="m-field" style="justify-content:flex-end;">' +
            '<button type="button" class="btn btn--secondary btn--sm" id="solResetBtn">Reset Nilai Awal</button>' +
          '</div>' +
        '</div>' +
        '<p class="m-error" id="solError" role="alert"></p>' +
      '</div>' +

      '<div class="m-kpi-row">' +
        '<div class="m-kpi">' +
          '<span class="m-kpi__label">Energi / Hari</span>' +
          '<span class="m-kpi__val" id="solDaily">6,48 kWh</span>' +
        '</div>' +
        '<div class="m-kpi">' +
          '<span class="m-kpi__label">Energi / Bulan</span>' +
          '<span class="m-kpi__val" id="solMonthly">194,4 kWh</span>' +
        '</div>' +
        '<div class="m-kpi m-kpi--accent">' +
          '<span class="m-kpi__label">Nilai / Bulan</span>' +
          '<span class="m-kpi__val" id="solValue">Rp291.600</span>' +
        '</div>' +
      '</div>' +

      '<div class="m-panel">' +
        '<strong style="font-size:0.9rem;">Grafik Akumulasi Energi (kWh)</strong>' +
        '<div class="solar-chart" id="solChart"></div>' +
      '</div>';

    var solPanels = document.getElementById('solPanels');
    var solWp = document.getElementById('solWp');
    var solHours = document.getElementById('solHours');
    var solEff = document.getElementById('solEff');
    var solTariff = document.getElementById('solTariff');
    var solResetBtn = document.getElementById('solResetBtn');
    var solError = document.getElementById('solError');
    var solDaily = document.getElementById('solDaily');
    var solMonthly = document.getElementById('solMonthly');
    var solValue = document.getElementById('solValue');
    var solChart = document.getElementById('solChart');

    function fillInputs() {
      solPanels.value = String(solarState.panels);
      solWp.value = String(solarState.wp);
      solHours.value = String(solarState.sunHours);
      solEff.value = String(solarState.efficiency);
      solTariff.value = String(solarState.tariff);
    }

    function updateSolar() {
      var pRaw = solPanels.value.trim();
      var wRaw = solWp.value.trim();
      var hRaw = solHours.value.trim();
      var eRaw = solEff.value.trim();
      var tRaw = solTariff.value.trim();

      var p = parseFloat(pRaw);
      var w = parseFloat(wRaw);
      var h = parseFloat(hRaw);
      var e = parseFloat(eRaw);
      var t = parseFloat(tRaw);

      function setSolarInvalid(msg) {
        solError.textContent = msg;
        solError.classList.add('is-show');
        solDaily.textContent = '—';
        solMonthly.textContent = '—';
        solValue.textContent = '—';
        solChart.innerHTML = '<p class="solar-chart__empty">Masukkan nilai yang valid untuk menampilkan grafik.</p>';
      }

      if (!pRaw || !wRaw || !hRaw || !eRaw || !tRaw) {
        setSolarInvalid('Semua kolom input wajib diisi (tidak boleh kosong).');
        return;
      }
      if (isNaN(p) || p <= 0 || isNaN(w) || w <= 0 || isNaN(h) || h <= 0 || isNaN(e) || e <= 0 || isNaN(t) || t <= 0) {
        setSolarInvalid('Semua angka harus bernilai lebih dari 0 (tidak boleh nol atau negatif).');
        return;
      }
      if (!Number.isInteger(p)) {
        setSolarInvalid('Jumlah panel harus berupa bilangan bulat positif.');
        return;
      }
      if (h > 24) {
        setSolarInvalid('Jam matahari efektif tidak boleh melebihi 24 jam.');
        return;
      }
      if (e > 100) {
        setSolarInvalid('Efisiensi sistem maksimal 100%.');
        return;
      }

      solError.textContent = '';
      solError.classList.remove('is-show');

      solarState.panels = p;
      solarState.wp = w;
      solarState.sunHours = h;
      solarState.efficiency = e;
      solarState.tariff = t;

      var daily = (p * w * h * (e / 100)) / 1000;
      var monthly = daily * 30;
      var value = monthly * t;

      solDaily.textContent = formatNumber(daily, 2) + ' kWh';
      solMonthly.textContent = formatNumber(monthly, 2) + ' kWh';
      solValue.textContent = formatRupiah(value);

      var milestones = [
        { label: '1 Hari', kwh: daily },
        { label: '7 Hari (1 Minggu)', kwh: daily * 7 },
        { label: '14 Hari (2 Minggu)', kwh: daily * 14 },
        { label: '30 Hari (1 Bulan)', kwh: monthly }
      ];
      var maxVal = monthly || 1;

      solChart.innerHTML = milestones.map(function (m) {
        var pct = Math.max(2, (m.kwh / maxVal) * 100);
        return (
          '<div class="solar-bar-row">' +
            '<div class="solar-bar-row__meta">' +
              '<span>' + escapeHtml(m.label) + '</span>' +
              '<span>' + formatNumber(m.kwh, 2) + ' kWh · ' + formatRupiah(m.kwh * t) + '</span>' +
            '</div>' +
            '<div class="solar-bar-track">' +
              '<div class="solar-bar-fill" style="width:' + pct.toFixed(1) + '%"></div>' +
            '</div>' +
          '</div>'
        );
      }).join('');
    }

    [solPanels, solWp, solHours, solEff, solTariff].forEach(function (inp) {
      inp.addEventListener('input', updateSolar);
    });

    solResetBtn.addEventListener('click', function () {
      solarState = Object.assign({}, solarDefaults);
      fillInputs();
      updateSolar();
    });

    fillInputs();
    updateSolar();
  }

  /* -------------------------------------------------------------------
     KONTROL BUKA / TUTUP MODAL + FOCUS MANAGEMENT
     ------------------------------------------------------------------- */
  function openModal(feature, triggerEl) {
    activeFeature = feature;
    lastTriggerEl = triggerEl || null;

    if (feature === 'lighting') renderLightingModal();
    else if (feature === 'motion') renderMotionModal();
    else if (feature === 'plug') renderPlugModal();
    else if (feature === 'solar') renderSolarModal();
    else return;

    modal.hidden = false;
    document.body.classList.add('is-modal-open');
    modalCloseBtn.focus();
  }

  function closeModal() {
    if (modal.hidden) return;
    modal.hidden = true;
    activeFeature = null;
    document.body.classList.remove('is-modal-open');
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
  }

  openButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      openModal(btn.getAttribute('data-open-iot'), btn);
    });
  });

  modalCloseBtn.addEventListener('click', closeModal);

  modal.addEventListener('click', function (e) {
    if (e.target && e.target.getAttribute('data-close-modal') === 'true') {
      closeModal();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (modal.hidden) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal();
      return;
    }

    /* Jaga fokus keyboard tetap di dalam modal (Tab trap sederhana) */
    if (e.key === 'Tab') {
      var focusables = modal.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])');
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  /* Hindari tombol "Kembali ke atas" menutupi kartu atau CTA IoT */
  function checkBackTopOverlap() {
    if (!backTopBtn) return;
    var btnRect = backTopBtn.getBoundingClientRect();
    if (!btnRect.width || !btnRect.height) return;
    var targets = document.querySelectorAll('.iot-card, .iot-card__cta');
    var overlaps = false;
    targets.forEach(function (el) {
      var r = el.getBoundingClientRect();
      var hit = !(btnRect.right < r.left - 8 || btnRect.left > r.right + 8 || btnRect.bottom < r.top - 8 || btnRect.top > r.bottom + 8);
      if (hit) overlaps = true;
    });
    backTopBtn.classList.toggle('is-avoided', overlaps);
  }

  window.addEventListener('scroll', checkBackTopOverlap, { passive: true });
  window.addEventListener('resize', checkBackTopOverlap, { passive: true });
  checkBackTopOverlap();
})();

/* ===== js\calculator.js ===== */
(function () {
  'use strict';

  var formatNumber = window.Energiku.formatNumber;
  var formatRupiah = window.Energiku.formatRupiah;
  var escapeHtml = window.Energiku.escapeHtml;

  /* ===================================================================
     5. KALKULATOR ENERGI
     Formula: kWh = (watt * jumlah * jam * hari) / 1000
     Emisi: 0,8 kg CO2 per kWh (estimasi)
     Default tarif: 1444.70 (bisa diubah)
     =================================================================== */
  var DEFAULT_TARIF = 1444.70;
  var EMISSION_FACTOR = 0.8;

  var devicePresets = [
    { id: 'lampu', name: 'Lampu LED', watt: 12, advice: 'Gunakan cahaya alami saat siang, matikan lampu di ruang kosong, atau pasang sensor gerak di lorong.' },
    { id: 'kipas', name: 'Kipas Angin', watt: 50, advice: 'Matikan kipas saat meninggalkan ruangan dan buka jendela ketika angin luar terasa sejuk.' },
    { id: 'tv', name: 'Televisi LED', watt: 80, advice: 'Matikan TV lewat tombol daya atau stopkontak agar tidak memakan listrik dalam mode standby.' },
    { id: 'laptop', name: 'Laptop', watt: 65, advice: 'Aktifkan mode hemat daya, atur kecerahan layar secukupnya, dan cabut charger ketika baterai penuh.' },
    { id: 'pc', name: 'Komputer Desktop', watt: 200, advice: 'Lakukan shutdown setelah selesai memakai, dan matikan monitor maupun speaker secara bersamaan.' },
    { id: 'kulkas', name: 'Kulkas', watt: 120, advice: 'Jaga pintu kulkas tertutup rapat, beri jarak dari dinding, dan jangan memasukkan makanan yang masih panas.' },
    { id: 'ac', name: 'AC 1 PK', watt: 840, advice: 'Tutup pintu dan jendela saat AC menyala, atur suhu yang nyaman dan hemat, serta bersihkan filter secara rutin.' },
    { id: 'dispenser', name: 'Dispenser Air', watt: 350, advice: 'Matikan fitur pemanas air ketika tidak digunakan atau gunakan termos untuk menyimpan air panas.' },
    { id: 'rice', name: 'Penanak Nasi', watt: 380, advice: 'Cabut penanak nasi setelah selesai menanak bila fungsi penghangat tidak lagi dibutuhkan lama.' },
    { id: 'setrika', name: 'Setrika Listrik', watt: 400, advice: 'Kumpulkan pakaian sekaligus agar setrika tidak perlu dipanaskan berulang kali.' },
    { id: 'pompa', name: 'Pompa Air', watt: 250, advice: 'Gunakan penampungan air dan pelampung otomatis agar pompa tidak sering menyala-mati.' },
    { id: 'custom', name: 'Perangkat kustom…', watt: 100, advice: 'Tinjau ulang lama pemakaian harian perangkat ini dan matikan segera setelah kebutuhan selesai.' }
  ];

  function getDefaultCalcEntries() {
    return [
      { id: 1, presetId: 'lampu', name: 'Lampu LED', watt: 12, qty: 4, hours: 6, days: 30 },
      { id: 2, presetId: 'kipas', name: 'Kipas Angin', watt: 50, qty: 2, hours: 6, days: 30 },
      { id: 3, presetId: 'laptop', name: 'Laptop', watt: 65, qty: 1, hours: 4, days: 22 }
    ];
  }

  var calcEntries = getDefaultCalcEntries();
  var nextCalcId = 4;

  var devicePresetSel = document.getElementById('devicePreset');
  var customNameWrap = document.getElementById('customNameWrap');
  var customDeviceName = document.getElementById('customDeviceName');
  var wattInput = document.getElementById('wattInput');
  var qtyInput = document.getElementById('qtyInput');
  var hoursInput = document.getElementById('hoursInput');
  var daysInput = document.getElementById('daysInput');
  var tarifInput = document.getElementById('tarifInput');
  var calcError = document.getElementById('calcError');
  var calcForm = document.getElementById('calcForm');

  // Isi pilihan dropdown perangkat
  devicePresets.forEach(function (preset) {
    var opt = document.createElement('option');
    opt.value = preset.id;
    opt.textContent = preset.id === 'custom'
      ? preset.name
      : preset.name + ' (contoh ' + preset.watt + ' W)';
    devicePresetSel.appendChild(opt);
  });

  devicePresetSel.addEventListener('change', function () {
    var preset = devicePresets.find(function (p) { return p.id === devicePresetSel.value; });
    var isCustom = devicePresetSel.value === 'custom';
    customNameWrap.style.display = isCustom ? 'flex' : 'none';
    if (preset && !isCustom) {
      wattInput.value = preset.watt;
    }
  });

  function getCurrentTarif() {
    var val = parseFloat(tarifInput.value);
    return !isNaN(val) && val > 0 ? val : DEFAULT_TARIF;
  }

  function getAdviceFor(entry) {
    var match = devicePresets.find(function (p) { return p.id === entry.presetId; });
    var lower = entry.name.toLowerCase();
    if (match && match.id !== 'custom') return match.advice;
    if (lower.indexOf('ac') !== -1) return devicePresets.find(function (p) { return p.id === 'ac'; }).advice;
    if (lower.indexOf('lampu') !== -1) return devicePresets.find(function (p) { return p.id === 'lampu'; }).advice;
    if (lower.indexOf('tv') !== -1 || lower.indexOf('televisi') !== -1) return devicePresets.find(function (p) { return p.id === 'tv'; }).advice;
    if (lower.indexOf('kulkas') !== -1) return devicePresets.find(function (p) { return p.id === 'kulkas'; }).advice;
    if (lower.indexOf('kipas') !== -1) return devicePresets.find(function (p) { return p.id === 'kipas'; }).advice;
    return devicePresets[devicePresets.length - 1].advice;
  }

  function showCalcError(msg) {
    if (!msg) {
      calcError.textContent = '';
      calcError.classList.remove('is-show');
      return;
    }
    calcError.textContent = msg;
    calcError.classList.add('is-show');
  }

  function renderCalculator() {
    var tarif = getCurrentTarif();
    var computed = calcEntries.map(function (item) {
      var kwh = (item.watt * item.qty * item.hours * item.days) / 1000;
      return Object.assign({}, item, {
        kwh: kwh,
        cost: kwh * tarif
      });
    });

    // Urutkan salinan untuk grafik agar yang paling boros terlihat paling atas
    var sorted = computed.slice().sort(function (a, b) { return b.kwh - a.kwh; });
    var totalKwh = computed.reduce(function (sum, item) { return sum + item.kwh; }, 0);
    var totalCost = totalKwh * tarif;
    var totalEmission = totalKwh * EMISSION_FACTOR;

    document.getElementById('totalKwh').textContent = formatNumber(totalKwh, 2) + ' kWh';
    document.getElementById('totalCost').textContent = formatRupiah(totalCost);
    document.getElementById('totalEmission').textContent = formatNumber(totalEmission, 2) + ' kg CO₂';
    document.getElementById('deviceCountLabel').textContent = computed.length + ' item';

    var barChart = document.getElementById('barChart');
    var adviceBox = document.getElementById('adviceBox');
    var adviceText = document.getElementById('adviceText');
    var tableWrap = document.getElementById('deviceTableWrap');

    if (computed.length === 0) {
      barChart.innerHTML = '<div class="empty-state">Belum ada perangkat. Tambahkan perangkat melalui formulir untuk melihat grafik dan estimasi biaya.</div>';
      tableWrap.innerHTML = '';
      adviceBox.hidden = true;
      return;
    }

    // Grafik batang per perangkat
    var maxKwh = Math.max.apply(null, sorted.map(function (i) { return i.kwh; })) || 1;
    barChart.innerHTML = sorted.map(function (item, idx) {
      var widthPct = (item.kwh / maxKwh) * 100;
      var sharePct = totalKwh > 0 ? (item.kwh / totalKwh) * 100 : 0;
      var isTop = idx === 0;
      return (
        '<div class="bar-row">' +
          '<div class="bar-row__meta">' +
            '<span class="bar-row__name">' +
              escapeHtml(item.name) + ' (' + item.qty + '×)' +
              (isTop ? ' <span class="badge-top">Paling Boros</span>' : '') +
            '</span>' +
            '<span class="bar-row__val">' +
              formatNumber(item.kwh, 2) + ' kWh · ' + formatNumber(sharePct, 0) + '%' +
            '</span>' +
          '</div>' +
          '<div class="bar-track">' +
            '<div class="bar-fill' + (isTop ? ' bar-fill--top' : '') + '" style="width:' + widthPct.toFixed(1) + '%"></div>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    // Saran untuk perangkat paling boros
    var topItem = sorted[0];
    adviceBox.hidden = false;
    adviceText.innerHTML =
      '<strong>' + escapeHtml(topItem.name) + '</strong> menyumbang <strong>' +
      formatNumber(topItem.kwh, 2) + ' kWh/bulan</strong> (' + formatRupiah(topItem.cost) +
      '). ' + escapeHtml(getAdviceFor(topItem));

    // Tabel rincian perangkat dengan tombol hapus
    var rowsHtml = computed.map(function (item) {
      return (
        '<tr>' +
          '<td><strong>' + escapeHtml(item.name) + '</strong><br><small style="color:var(--text-muted)">' +
            item.watt + ' W × ' + item.qty + ' × ' + formatNumber(item.hours, 1) + ' jam × ' + item.days + ' hr</small></td>' +
          '<td class="num">' + formatNumber(item.kwh, 2) + ' kWh</td>' +
          '<td class="num">' + formatRupiah(item.cost) + '</td>' +
          '<td class="num"><button type="button" class="btn-del" data-del-id="' + item.id + '" aria-label="Hapus ' + escapeHtml(item.name) + '">×</button></td>' +
        '</tr>'
      );
    }).join('');

    tableWrap.innerHTML =
      '<table class="device-table">' +
        '<thead><tr><th>Perangkat</th><th class="num">Energi</th><th class="num">Biaya</th><th class="num">Hapus</th></tr></thead>' +
        '<tbody>' + rowsHtml + '</tbody>' +
      '</table>';
  }

  document.getElementById('deviceTableWrap').addEventListener('click', function (e) {
    var btn = e.target.closest('[data-del-id]');
    if (!btn) return;
    var id = Number(btn.getAttribute('data-del-id'));
    calcEntries = calcEntries.filter(function (item) { return item.id !== id; });
    renderCalculator();
  });

  calcForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var preset = devicePresets.find(function (p) { return p.id === devicePresetSel.value; });
    var name = devicePresetSel.value === 'custom'
      ? customDeviceName.value.trim()
      : (preset ? preset.name : 'Perangkat');

    var watt = parseFloat(wattInput.value);
    var qty = parseInt(qtyInput.value, 10);
    var hours = parseFloat(hoursInput.value);
    var days = parseInt(daysInput.value, 10);

    if (!name) {
      showCalcError('Masukkan nama perangkat kustom terlebih dahulu.');
      customDeviceName.focus();
      return;
    }
    if (isNaN(watt) || watt <= 0 || watt > 10000) {
      showCalcError('Daya harus berupa angka antara 1 hingga 10.000 Watt.');
      wattInput.focus();
      return;
    }
    if (isNaN(qty) || qty < 1 || qty > 500) {
      showCalcError('Jumlah perangkat harus minimal 1 unit (maks. 500).');
      qtyInput.focus();
      return;
    }
    if (isNaN(hours) || hours <= 0 || hours > 24) {
      showCalcError('Lama pemakaian per hari harus antara 0,1 hingga 24 jam.');
      hoursInput.focus();
      return;
    }
    if (isNaN(days) || days < 1 || days > 31) {
      showCalcError('Jumlah hari per bulan harus antara 1 hingga 31 hari.');
      daysInput.focus();
      return;
    }

    showCalcError('');
    calcEntries.push({
      id: nextCalcId++,
      presetId: devicePresetSel.value,
      name: name,
      watt: watt,
      qty: qty,
      hours: hours,
      days: days
    });

    if (devicePresetSel.value === 'custom') {
      customDeviceName.value = '';
    }
    renderCalculator();
  });

  tarifInput.addEventListener('input', function () {
    renderCalculator();
  });

  document.getElementById('calcResetBtn').addEventListener('click', function () {
    calcEntries = getDefaultCalcEntries();
    nextCalcId = 4;
    tarifInput.value = DEFAULT_TARIF.toFixed(2);
    devicePresetSel.value = 'lampu';
    customNameWrap.style.display = 'none';
    customDeviceName.value = '';
    wattInput.value = 12;
    qtyInput.value = 1;
    hoursInput.value = 5;
    daysInput.value = 30;
    showCalcError('');
    renderCalculator();
  });

  renderCalculator();
})();

/* ===== js\missions.js ===== */
(function () {
  'use strict';

  var storageGet = window.Energiku.storageGet;
  var storageSet = window.Energiku.storageSet;
  var escapeHtml = window.Energiku.escapeHtml;

  /* ===================================================================
     6. TANTANGAN: MISI 7 HARI (localStorage)
     =================================================================== */
  var missions = [
    { day: 'Hari 1', title: 'Audit lampu ruangan', desc: 'Matikan satu atau lebih lampu yang menyala tanpa perlu di siang hari.' },
    { day: 'Hari 2', title: 'Bebas mode standby', desc: 'Cabut charger atau matikan stopkontak TV/komputer setelah selesai dipakai.' },
    { day: 'Hari 3', title: 'Jendela sebelum AC/kipas', desc: 'Buka ventilasi di pagi hari untuk menikmati udara segar alami.' },
    { day: 'Hari 4', title: 'Aksi hemat di dapur', desc: 'Pastikan pintu kulkas tertutup rapat dan cabut penanak nasi tak terpakai.' },
    { day: 'Hari 5', title: 'Piket energi sekolah/rumah', desc: 'Periksa seluruh saklar ruangan terakhir sebelum pergi atau tidur.' },
    { day: 'Hari 6', title: 'Coba kalkulator energi', desc: 'Hitung pemakaian perangkat utama di bagian Kalkulator ENERGIKU.' },
    { day: 'Hari 7', title: 'Ajak satu teman atau keluarga', desc: 'Bagikan satu tips hemat energi yang paling mudah diterapkan bersama.' }
  ];

  var missionState = [];
  try {
    var parsedMissions = JSON.parse(storageGet('energiku_missions_v1', '[]'));
    missionState = Array.isArray(parsedMissions) ? parsedMissions : [];
  } catch (e) {
    missionState = [];
  }

  function renderMissions() {
    var list = document.getElementById('missionList');
    list.innerHTML = '';
    var doneCount = 0;

    missions.forEach(function (mission, index) {
      var isDone = missionState.indexOf(index) !== -1;
      if (isDone) doneCount++;

      var li = document.createElement('li');
      var label = document.createElement('label');
      label.className = 'mission-item' + (isDone ? ' is-done' : '');

      var cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = isDone;
      cb.addEventListener('change', function () {
        if (cb.checked) {
          if (missionState.indexOf(index) === -1) missionState.push(index);
        } else {
          missionState = missionState.filter(function (i) { return i !== index; });
        }
        storageSet('energiku_missions_v1', JSON.stringify(missionState));
        renderMissions();
      });

      var body = document.createElement('span');
      body.innerHTML =
        '<span class="mission-day">' + escapeHtml(mission.day) + '</span>' +
        '<span class="mission-title">' + escapeHtml(mission.title) + '</span>' +
        '<span class="mission-desc">' + escapeHtml(mission.desc) + '</span>';

      label.appendChild(cb);
      label.appendChild(body);
      li.appendChild(label);
      list.appendChild(li);
    });

    var pct = Math.round((doneCount / missions.length) * 100);
    document.getElementById('missionText').textContent = doneCount + ' dari ' + missions.length + ' hari selesai';
    document.getElementById('missionPercent').textContent = pct + '%';
    document.getElementById('missionFill').style.width = pct + '%';
    document.getElementById('missionBanner').classList.toggle('is-show', doneCount === missions.length);
  }

  document.getElementById('resetMissionBtn').addEventListener('click', function () {
    missionState = [];
    storageSet('energiku_missions_v1', '[]');
    renderMissions();
  });

  renderMissions();
})();

/* ===== js\quiz.js ===== */
(function () {
  'use strict';

  var escapeHtml = window.Energiku.escapeHtml;

  /* ===================================================================
     7. KUIS 10 SOAL PILIHAN GANDA + PENJELASAN + SKOR + ULANGI
     =================================================================== */
  var quizData = [
    {
      q: 'Satuan yang umum digunakan untuk mengukur pemakaian energi listrik di tagihan bulanan adalah…',
      opts: ['Volt (V)', 'Ampere (A)', 'kilowatt-hour (kWh)', 'Hertz (Hz)'],
      answer: 2,
      explain: 'kWh (kilowatt-hour) menyatakan jumlah energi listrik yang dipakai selama rentang waktu tertentu.'
    },
    {
      q: 'Rumus yang benar untuk menghitung pemakaian energi listrik dalam kWh adalah…',
      opts: [
        '(watt × jumlah × jam × hari) / 1000',
        '(watt + jam + hari) × 1000',
        '(watt / jam) × hari',
        '(jumlah × hari) / watt'
      ],
      answer: 0,
      explain: 'Daya dalam Watt dibagi 1000 menjadi kilowatt (kW), lalu dikalikan jumlah unit, jam per hari, dan jumlah hari.'
    },
    {
      q: 'Jika 1 lampu 100 W menyala 10 jam dalam sehari, berapa kWh energi yang terpakai pada hari itu?',
      opts: ['0,1 kWh', '1 kWh', '10 kWh', '100 kWh'],
      answer: 1,
      explain: '(100 × 1 × 10 × 1) / 1000 = 1 kWh.'
    },
    {
      q: 'Kebiasaan mana yang termasuk pemborosan listrik di ruang kelas?',
      opts: [
        'Membuka tirai saat siang cerah',
        'Mematikan proyektor setelah pelajaran selesai',
        'Membiarkan lampu dan kipas menyala saat kelas kosong',
        'Menutup pintu ketika AC dinyalakan'
      ],
      answer: 2,
      explain: 'Lampu dan kipas yang menyala tanpa ada pengguna membuang listrik tanpa manfaat.'
    },
    {
      q: 'Di laboratorium komputer, langkah paling tepat setelah sesi praktik berakhir adalah…',
      opts: [
        'Membiarkan layar menyala terus',
        'Shutdown komputer, matikan monitor, lalu putus saklar terminal',
        'Hanya mengecilkan volume speaker',
        'Menutup jendela tanpa mematikan lampu'
      ],
      answer: 1,
      explain: 'Shutdown dan memutus saklar terminal menghentikan pemakaian daya aktif maupun daya siaga (standby).'
    },
    {
      q: 'Mengapa makanan panas sebaiknya didinginkan dahulu sebelum dimasukkan ke dalam kulkas?',
      opts: [
        'Agar warna makanan lebih cerah',
        'Supaya kulkas tidak bekerja lebih keras untuk menurunkan suhu',
        'Agar pintu kulkas menjadi lebih ringan',
        'Karena kulkas tidak membutuhkan listrik'
      ],
      answer: 1,
      explain: 'Makanan panas meningkatkan suhu di dalam kulkas sehingga kompresor bekerja lebih lama dan memakai lebih banyak listrik.'
    },
    {
      q: 'Fungsi utama sensor gerak (misalnya PIR) pada sistem Smart Lighting adalah…',
      opts: [
        'Mendinginkan bola lampu agar tidak panas',
        'Menyalakan lampu saat ada gerakan dan mematikannya saat ruangan kosong',
        'Menambah daya listrik dari PLN',
        'Mengubah suara menjadi sinyal WiFi'
      ],
      answer: 1,
      explain: 'Sensor gerak mendeteksi keberadaan orang sehingga lampu tidak terus menyala saat ruangan tidak digunakan.'
    },
    {
      q: 'Perangkat IoT yang membantu memutus beban siaga (standby) sekaligus menjadwalkan aliran listrik ke alat adalah…',
      opts: ['Smart Plug', 'Kabel ekstensi biasa', 'Baterai jam', 'Cermin ruang'],
      answer: 0,
      explain: 'Smart plug memungkinkan kontrol dan penjadwalan aliran listrik agar alat tidak menarik daya saat tidak dipakai.'
    },
    {
      q: 'Sumber energi yang dimanfaatkan oleh panel surya untuk menghasilkan listrik adalah…',
      opts: ['Minyak tanah', 'Batu bara', 'Cahaya matahari', 'Suara kendaraan'],
      answer: 2,
      explain: 'Panel surya mengubah energi cahaya matahari menjadi energi listrik yang lebih ramah lingkungan.'
    },
    {
      q: 'Dengan asumsi edukasi 0,8 kg CO₂ per kWh, berapa estimasi emisi dari pemakaian 10 kWh listrik?',
      opts: ['0,8 kg CO₂', '4 kg CO₂', '8 kg CO₂', '80 kg CO₂'],
      answer: 2,
      explain: '10 kWh × 0,8 kg CO₂/kWh = 8 kg CO₂ (nilai ini merupakan perkiraan edukatif).'
    }
  ];

  var quizIndex = 0;
  var quizAnswers = [];
  var quizBody = document.getElementById('quizBody');
  var quizScoreBadge = document.getElementById('quizScoreBadge');
  var quizStepText = document.getElementById('quizStepText');
  var quizAnsweredText = document.getElementById('quizAnsweredText');
  var quizProgressFill = document.getElementById('quizProgressFill');
  var OPTION_KEYS = ['A', 'B', 'C', 'D'];

  function calcQuizScore() {
    return quizAnswers.reduce(function (score, ans, idx) {
      return score + (ans === quizData[idx].answer ? 1 : 0);
    }, 0);
  }

  function updateQuizMeta() {
    var answered = quizAnswers.filter(function (v) { return typeof v === 'number'; }).length;
    var score = calcQuizScore();
    quizScoreBadge.textContent = 'Skor: ' + score + ' / ' + quizData.length;
    quizAnsweredText.textContent = answered + ' terjawab';
    quizProgressFill.style.width = ((answered / quizData.length) * 100).toFixed(1) + '%';

    if (quizIndex >= quizData.length) {
      quizStepText.textContent = 'Hasil Akhir';
    } else {
      quizStepText.textContent = 'Soal ' + (quizIndex + 1) + ' dari ' + quizData.length;
    }
  }

  function renderQuizResult() {
    var score = calcQuizScore();
    var pct = Math.round((score / quizData.length) * 100);
    var feedback = score >= 9
      ? 'Hebat! Pemahamanmu tentang hemat energi dan teknologi cerdas sangat baik.'
      : score >= 7
      ? 'Bagus sekali! Sedikit lagi sempurna — terus praktikkan kebiasaan hemat listrik.'
      : score >= 5
      ? 'Cukup baik! Baca ulang bagian pembahasan di bawah untuk memperkuat pemahaman.'
      : 'Tetap semangat! Pelajari kembali materi ENERGIKU lalu coba ulangi kuisnya.';

    var reviewHtml = quizData.map(function (item, i) {
      var ok = quizAnswers[i] === item.answer;
      return (
        '<div class="quiz-review-item ' + (ok ? 'is-ok' : 'is-bad') + '">' +
          '<strong>' + (ok ? '✓ ' : '✗ ') + 'Soal ' + (i + 1) + ':</strong> ' +
          escapeHtml(item.q) +
          '<p><strong>Jawaban benar:</strong> ' + escapeHtml(item.opts[item.answer]) +
          ' — ' + escapeHtml(item.explain) + '</p>' +
        '</div>'
      );
    }).join('');

    quizBody.innerHTML =
      '<div class="quiz-result">' +
        '<div class="quiz-score-circle">' + score + '/' + quizData.length + '</div>' +
        '<h4 style="margin:0 0 6px;font-size:1.25rem;">Nilai Akhir: ' + pct + '%</h4>' +
        '<p style="margin:0;color:var(--text-muted);">' + escapeHtml(feedback) + '</p>' +
        '<div class="quiz-review">' + reviewHtml + '</div>' +
        '<button type="button" class="btn btn--primary" id="retryQuizBtn">↻ Ulangi Kuis</button>' +
      '</div>';

    document.getElementById('retryQuizBtn').addEventListener('click', function () {
      quizIndex = 0;
      quizAnswers = [];
      renderQuiz();
    });
  }

  function renderQuiz() {
    updateQuizMeta();

    if (quizIndex >= quizData.length) {
      renderQuizResult();
      return;
    }

    var item = quizData[quizIndex];
    var chosen = quizAnswers[quizIndex];
    var isAnswered = typeof chosen === 'number';
    var isCorrect = chosen === item.answer;

    var optsHtml = item.opts.map(function (optText, optIdx) {
      var cls = 'quiz-opt';
      if (isAnswered) {
        if (optIdx === item.answer) cls += ' is-correct';
        else if (optIdx === chosen) cls += ' is-wrong';
      }
      return (
        '<button type="button" class="' + cls + '" data-opt-idx="' + optIdx + '"' + (isAnswered ? ' disabled' : '') + '>' +
          '<span class="quiz-opt__key">' + OPTION_KEYS[optIdx] + '</span>' +
          '<span>' + escapeHtml(optText) + '</span>' +
        '</button>'
      );
    }).join('');

    quizBody.innerHTML =
      '<p class="quiz-question">' + (quizIndex + 1) + '. ' + escapeHtml(item.q) + '</p>' +
      '<div class="quiz-options">' + optsHtml + '</div>' +
      '<div class="quiz-explain' + (isAnswered ? ' is-show' : '') + (isAnswered && !isCorrect ? ' is-wrong' : '') + '" role="status">' +
        (isAnswered
          ? '<strong>' + (isCorrect ? 'Benar! ' : 'Kurang tepat. ') + '</strong>' + escapeHtml(item.explain)
          : '') +
      '</div>' +
      '<div class="quiz-footer">' +
        (isAnswered
          ? '<button type="button" class="btn btn--primary btn--sm" id="nextQuizBtn">' +
            (quizIndex === quizData.length - 1 ? 'Lihat Skor →' : 'Soal Berikutnya →') +
            '</button>'
          : '') +
      '</div>';

    if (!isAnswered) {
      var buttons = quizBody.querySelectorAll('.quiz-opt');
      buttons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          quizAnswers[quizIndex] = Number(btn.getAttribute('data-opt-idx'));
          renderQuiz();
        });
      });
    } else {
      document.getElementById('nextQuizBtn').addEventListener('click', function () {
        quizIndex++;
        renderQuiz();
      });
    }
  }

  renderQuiz();
})();
