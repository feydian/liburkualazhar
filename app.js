// Liburku Al Azhar — SMP Islam Al Azhar 30 Tasikmalaya
// Prototype Frontend (siap di-deploy ke Cloudflare Pages: liburkualazhar.pages.dev)

const SCHOOL_NAME = 'SMP Islam Al Azhar 30 Tasikmalaya';
const CITY_NAME = 'Kota Tasikmalaya';
const TOTAL_DAYS = 14;
const PROGRAM_START_DATE = '2026-12-23'; // Hari ke-1 (WIB)
const MAX_PHOTO_KB = 150; // batas aman untuk D1 5 GB

// Daftar 9 kegiatan harian & jadwal sholat patokan Kota Tasikmalaya (WIB)
const ACTIVITIES = [
  { id: 'tahajjud',   name: 'Sholat Tahajjud',    shortLabel: 'Tahajjud',  type: 'Sunnah',  icon: '🌙', start: '01:00', end: '04:08', windowText: '01:00 – sebelum Subuh (04:08 WIB)' },
  { id: 'subuh',      name: 'Sholat Subuh',       shortLabel: 'Subuh',     type: 'Wajib',   icon: '🌅', start: '04:08', end: '05:25', windowText: '04:08 – batas Syuruq (05:25 WIB)' },
  { id: 'dhuha',      name: 'Sholat Dhuha',       shortLabel: 'Dhuha',     type: 'Sunnah',  icon: '☀️', start: '05:45', end: '11:45', windowText: '05:45 – sebelum Dzuhur (11:45 WIB)' },
  { id: 'dzuhur',     name: 'Sholat Dzuhur',      shortLabel: 'Dzuhur',    type: 'Wajib',   icon: '🕛', start: '11:48', end: '15:10', windowText: '11:48 – sebelum Ashar (15:10 WIB)' },
  { id: 'ashar',      name: 'Sholat Ashar',       shortLabel: 'Ashar',     type: 'Wajib',   icon: '🌤️', start: '15:10', end: '17:58', windowText: '15:10 – sebelum Maghrib (17:58 WIB)' },
  { id: 'maghrib',    name: 'Sholat Maghrib',     shortLabel: 'Maghrib',   type: 'Wajib',   icon: '🌇', start: '17:58', end: '19:12', windowText: '17:58 – sebelum Isya (19:12 WIB)' },
  { id: 'isya',       name: 'Sholat Isya',        shortLabel: 'Isya',      type: 'Wajib',   icon: '🌃', start: '19:12', end: '23:59', windowText: '19:12 – 23:59 WIB' },
  { id: 'tahfiz',     name: 'Tahfiz Al-Qur’an',   shortLabel: 'Tahfiz',    type: 'Harian',  icon: '📖', start: '00:00', end: '23:59', windowText: 'Fleksibel sepanjang hari (00:00 – 23:59 WIB)' },
  { id: 'bantu_ortu', name: 'Membantu Orang Tua', shortLabel: 'Orang Tua', type: 'Positif', icon: '🤝', start: '00:00', end: '23:59', windowText: 'Fleksibel sepanjang hari (00:00 – 23:59 WIB)' },
];

const CLASSES = ['7-A', '7-B', '8-A', '8-B', '8-C', '9-A', '9-B'];

// Akun Wali Kelas, Pimpinan Sekolah & Admin (sesuai peran masing-masing)
const WALAS_ACCOUNTS = [
  { username: 'Admin',    password: 'smpia@30', name: 'Admin Sekolah (Semua Kelas)',        kelas: 'ALL', role: 'admin' },
  { username: 'Kepsek',   password: 'smpia@30', name: 'Kepala Sekolah (Semua Kelas)',       kelas: 'ALL', role: 'admin' },
  { username: 'Wakasek',  password: 'smpia@30', name: 'Wakil Kepala Sekolah (Semua Kelas)', kelas: 'ALL', role: 'admin' },
  { username: 'Anisa',    password: 'smpia@30', name: 'Wali Kelas 7-A (Anisa)',             kelas: '7-A', role: 'walas' },
  { username: 'Irma',     password: 'smpia@30', name: 'Wali Kelas 7-B (Irma)',       kelas: '7-B', role: 'walas' },
  { username: 'Sylvia',   password: 'smpia@30', name: 'Wali Kelas 8-A (Sylvia)',     kelas: '8-A', role: 'walas' },
  { username: 'Farha',    password: 'smpia@30', name: 'Wali Kelas 8-B (Farha)',      kelas: '8-B', role: 'walas' },
  { username: 'Yeni',     password: 'smpia@30', name: 'Wali Kelas 8-C (Yeni)',       kelas: '8-C', role: 'walas' },
  { username: 'Eka',      password: 'smpia@30', name: 'Wali Kelas 9-A (Eka)',        kelas: '9-A', role: 'walas' },
  { username: 'Berliani', password: 'smpia@30', name: 'Wali Kelas 9-B (Berliani)',   kelas: '9-B', role: 'walas' },
];

// Data 168 siswa SMP Islam Al Azhar 30 Tasikmalaya dimuat dari students.js

const STORAGE_KEY = 'liburku_alazhar_logs_v1';
const THEME_KEY = 'liburku_alazhar_theme';

let state = {
  role: null, // 'siswa' | 'guru'
  student: null,
  walas: null,
  selectedDay: 1,
  teacherDay: 1,
  demoUnlock: false,
  activeActivity: null,
  compressedPhotoData: null,
  compressedSizeKB: 0,
  logs: loadLogs(),
  qrInstance: null,
  certStudent: null,
  detailStudent: null,
  detailDay: 1,
};

// ===== Utility Functions =====
function loadLogs() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveLogs() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.logs));
  } catch {
    showToast('Penyimpanan lokal penuh (nanti di produksi pakai Cloudflare R2).');
  }
}

async function syncLogsFromServer(nis = null) {
  try {
    const url = nis ? `/api/logs?nis=${encodeURIComponent(nis)}` : '/api/logs';
    const res = await fetch(url);
    if (!res.ok) return false;
    const data = await res.json();
    if (!data.ok || !Array.isArray(data.logs)) return false;

    data.logs.forEach((row) => {
      const key = getStudentLogKey(row.nis, row.day);
      if (!state.logs[key]) state.logs[key] = {};
      state.logs[key][row.activity_id] = {
        note: row.note || '',
        photo: row.photo_data || (state.logs[key][row.activity_id]?.photo || null),
        time: row.updated_at || row.created_at,
      };
    });
    saveLogs();
    return true;
  } catch {
    return false;
  }
}

async function syncLogToServer(nis, day, activityId, note, photoData) {
  try {
    const res = await fetch('/api/logs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nis,
        day,
        activity_id: activityId,
        note,
        photoData: photoData && photoData.startsWith('data:image/') ? photoData : null,
      }),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

function getWibNow() {
  const str = new Date().toLocaleString('en-US', { timeZone: 'Asia/Jakarta' });
  return new Date(str);
}

function getCurrentProgramDay() {
  const now = getWibNow();
  const [y, m, d] = PROGRAM_START_DATE.split('-').map(Number);
  const start = new Date(y, m - 1, d);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.floor((today - start) / 86400000) + 1;
  return Math.min(TOTAL_DAYS, Math.max(1, diffDays));
}

function toMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function getActivityStatus(act, isDone) {
  if (isDone) return { key: 'done', label: 'Selesai', cls: 'status-done', canSubmit: true };
  if (state.demoUnlock) return { key: 'open', label: 'Buka (Simulasi)', cls: 'status-open', canSubmit: true };

  const now = getWibNow();
  const curMin = now.getHours() * 60 + now.getMinutes();
  const startMin = toMinutes(act.start);
  const endMin = toMinutes(act.end);

  if (curMin >= startMin && curMin <= endMin) {
    return { key: 'open', label: 'Buka Sekarang', cls: 'status-open', canSubmit: true };
  }
  if (curMin < startMin) {
    return { key: 'wait', label: 'Belum Waktunya', cls: 'status-wait', canSubmit: false };
  }
  return { key: 'missed', label: 'Waktu Habis', cls: 'status-missed', canSubmit: false };
}

function getStudentLogKey(nis, day) {
  return `${nis}__d${day}`;
}

function getDayLogs(nis, day) {
  return state.logs[getStudentLogKey(nis, day)] || {};
}

function getMissingActivities(nis, day) {
  const dayLogs = getDayLogs(nis, day);
  return ACTIVITIES.filter((act) => !dayLogs[act.id]);
}

const SHOLAT_IDS = ['tahajjud', 'subuh', 'dhuha', 'dzuhur', 'ashar', 'maghrib', 'isya'];
const UDZUR_NOTE = 'Berhalangan / Haid';

function isUdzurEntry(entry) {
  return Boolean(entry && (entry.udzur || entry.note === UDZUR_NOTE));
}

function isDayUdzur(nis, day) {
  const dayLogs = getDayLogs(nis, day);
  return SHOLAT_IDS.every((id) => isUdzurEntry(dayLogs[id]));
}

function toggleDayUdzur() {
  if (!state.student) return;
  const nis = state.student.nis;
  const day = state.selectedDay;
  const key = getStudentLogKey(nis, day);
  if (!state.logs[key]) state.logs[key] = {};

  if (isDayUdzur(nis, day)) {
    SHOLAT_IDS.forEach((id) => {
      if (isUdzurEntry(state.logs[key][id])) delete state.logs[key][id];
    });
    saveLogs();
    renderStudentHeader();
    renderDayStrip();
    renderActivities();
    showToast(`Mode Berhalangan (Udzur) dinonaktifkan untuk Hari ke-${day}.`);
  } else {
    const nowIso = new Date().toISOString();
    SHOLAT_IDS.forEach((id) => {
      if (!state.logs[key][id] || isUdzurEntry(state.logs[key][id])) {
        state.logs[key][id] = {
          udzur: true,
          note: UDZUR_NOTE,
          photo: null,
          sizeKB: 0,
          timestamp: nowIso,
        };
      }
    });
    saveLogs();
    renderStudentHeader();
    renderDayStrip();
    renderActivities();
    showToast(`Mode Berhalangan (Udzur) diaktifkan untuk Hari ke-${day}. 7 sholat ditandai Udzur.`);
  }
}

function computeStudentProgress(student, day = state.selectedDay) {
  let filled = 0;
  let photos = 0;
  for (let d = 1; d <= TOTAL_DAYS; d++) {
    const dl = getDayLogs(student.nis, d);
    const keys = Object.keys(dl);
    filled += keys.length;
    photos += keys.filter((k) => Boolean(dl[k]?.photo)).length;
  }
  const realPct = Math.round((filled / (TOTAL_DAYS * ACTIVITIES.length)) * 100);
  const displayPct = realPct;
  const dayLogs = getDayLogs(student.nis, day);
  const todayCount = Object.keys(dayLogs).length;
  const todayPhotos = Object.keys(dayLogs).filter((k) => Boolean(dayLogs[k]?.photo)).length;
  return { filled, photos, realPct, displayPct, todayCount, todayPhotos };
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.add('hidden'), 2800);
}

// ===== Theme Toggle =====
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(THEME_KEY, theme);
  document.getElementById('themeIcon').textContent = theme === 'dark' ? '☀️' : '🌙';
}

// ===== Navigation =====
function showView(viewId) {
  ['viewLogin', 'viewSiswa', 'viewGuru', 'viewSertifikat'].forEach((id) => {
    document.getElementById(id).classList.toggle('hidden', id !== viewId);
  });

  const loggedIn = Boolean(state.role);
  document.getElementById('btnLogout').classList.toggle('hidden', !loggedIn);
  document.getElementById('mobileNav').classList.toggle('hidden', state.role !== 'siswa');

  document.querySelectorAll('#mobileNav .nav-item[data-nav]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.nav === viewId);
  });

  if (viewId === 'viewSertifikat') {
    const target = state.certStudent || state.student || STUDENTS[0];
    renderCertificate(target);
  }
}

// ===== Live Clock =====
function updateClock() {
  const now = getWibNow();
  const timeStr = now.toTimeString().slice(0, 8);
  const dateStr = now.toLocaleDateString('id-ID', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });

  const heroClock = document.getElementById('heroClock');
  const heroDate = document.getElementById('heroDate');
  const liveLabel = document.getElementById('liveTimeLabel');
  const activeWin = document.getElementById('activeWindowLabel');

  if (heroClock) heroClock.textContent = timeStr;
  if (heroDate) heroDate.textContent = dateStr;
  if (liveLabel) liveLabel.textContent = `WIB ${timeStr} • ${CITY_NAME}`;

  if (activeWin) {
    const curMin = now.getHours() * 60 + now.getMinutes();
    const openPrayer = ACTIVITIES.find(
      (a) => a.id !== 'tahfiz' && curMin >= toMinutes(a.start) && curMin <= toMinutes(a.end)
    );
    activeWin.textContent = openPrayer
      ? `Waktu aktif: ${openPrayer.name} (${openPrayer.windowText})`
      : 'Sedang di luar jam sholat aktif (Tahfiz tetap dibuka)';
  }
}

// ===== Student Views =====
function loginAsStudent(nis) {
  const norm = (v) => String(v || '').replace(/[\s-]/g, '').toLowerCase();
  const target = norm(nis);
  const found = STUDENTS.find((s) => norm(s.nis) === target);
  if (!found) {
    showToast('NIS tidak ditemukan. Periksa kembali QR / NIS Anda.');
    return;
  }
  state.role = 'siswa';
  state.student = found;
  state.certStudent = found;
  renderStudentHeader();
  renderDayStrip();
  renderActivities();
  showView('viewSiswa');
  showToast(`Selamat datang, ${found.name}!`);
  syncLogsFromServer(found.nis).then((synced) => {
    if (synced) {
      renderStudentHeader();
      renderDayStrip();
      renderActivities();
    }
  });
}

function renderStudentHeader() {
  const s = state.student;
  const prog = computeStudentProgress(s);
  document.getElementById('studentClassBadge').textContent = `Kelas ${s.kelas}`;
  document.getElementById('studentName').textContent = s.name;
  document.getElementById('studentMeta').textContent = `NIS: ${s.nis} • ${SCHOOL_NAME}`;
  document.getElementById('overallPct').textContent = `${prog.displayPct}%`;
}

function renderDayStrip() {
  const strip = document.getElementById('dayStrip');
  strip.innerHTML = '';
  for (let d = 1; d <= TOTAL_DAYS; d++) {
    const done = Object.keys(getDayLogs(state.student.nis, d)).length;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `day-pill ${d === state.selectedDay ? 'active' : ''}`;
    btn.innerHTML = `<small>Hari</small><strong>${d}</strong><small>${done}/${ACTIVITIES.length}</small>`;
    btn.addEventListener('click', () => {
      state.selectedDay = d;
      renderDayStrip();
      renderActivities();
    });
    strip.appendChild(btn);
  }
}

function renderActivities() {
  const grid = document.getElementById('activityGrid');
  const dayLogs = getDayLogs(state.student.nis, state.selectedDay);
  const doneCount = Object.keys(dayLogs).length;
  const dayUdzur = isDayUdzur(state.student.nis, state.selectedDay);

  document.getElementById('selectedDayTitle').textContent = `Hari ke-${state.selectedDay}`;
  document.getElementById('dayScoreBadge').textContent = `${doneCount} / ${ACTIVITIES.length} Selesai`;

  const btnUdzur = document.getElementById('btnToggleUdzur');
  const udzurTitle = document.getElementById('udzurBarTitle');
  const udzurDesc = document.getElementById('udzurBarDesc');
  if (btnUdzur) {
    btnUdzur.textContent = dayUdzur ? '✓ Mode Udzur Aktif (Batalkan)' : 'Aktifkan Mode Udzur';
    btnUdzur.className = `btn ${dayUdzur ? 'btn-accent' : 'btn-outline'}`;
  }
  if (udzurTitle) {
    udzurTitle.textContent = dayUdzur
      ? `Hari ke-${state.selectedDay}: Sedang Berhalangan (Udzur / Haid)`
      : 'Sedang Berhalangan / Haid?';
  }
  if (udzurDesc) {
    udzurDesc.innerHTML = dayUdzur
      ? '7 kegiatan sholat hari ini ditandai <strong>Udzur</strong> (tidak perlu foto). Tahfiz &amp; Membantu Orang Tua tetap bisa diisi.'
      : 'Aktifkan untuk menandai 7 kegiatan sholat hari ini sebagai <em>Udzur</em> (tanpa perlu unggah foto).';
  }

  grid.innerHTML = '';
  ACTIVITIES.forEach((act) => {
    const entry = dayLogs[act.id];
    const udzur = isUdzurEntry(entry);
    const status = udzur
      ? { key: 'udzur', label: 'Udzur / Haid', cls: 'status-open', canSubmit: false }
      : getActivityStatus(act, Boolean(entry));
    const card = document.createElement('article');
    card.className = `act-card ${entry ? 'is-done' : status.canSubmit ? 'is-open' : 'is-locked'}`;

    const thumbHtml = !udzur && entry?.photo
      ? `<img class="act-thumb" src="${entry.photo}" alt="Bukti ${act.name}" />`
      : '';
    const extraHtml = udzur
      ? `<div class="act-window"><strong>Status:</strong> Dikecualikan (Sedang Berhalangan / Haid)</div>`
      : entry?.surah
        ? `<div class="act-window"><strong>Surah:</strong> ${entry.surah}</div>`
        : '';

    card.innerHTML = `
      <div class="act-top">
        <div class="act-icon">${act.icon}</div>
        <span class="status-tag ${status.cls}">${status.label}</span>
      </div>
      <div>
        <h4>${act.name}</h4>
        <div class="act-type">${act.type}</div>
        <div class="act-window">🕒 ${act.windowText}</div>
        ${extraHtml}
      </div>
      ${thumbHtml}
      <button type="button" class="btn ${udzur ? 'btn-outline' : entry ? 'btn-accent' : status.canSubmit ? 'btn-primary' : 'btn-outline'} btn-block" ${!status.canSubmit || udzur ? 'disabled' : ''}>
        ${udzur ? 'Dikecualikan (Udzur / Haid)' : entry ? '✓ Sudah Diisi (Lihat / Ubah)' : status.canSubmit ? 'Isi & Unggah Foto' : 'Terkunci'}
      </button>
    `;

    card.querySelector('button').addEventListener('click', () => {
      if (!udzur && status.canSubmit) openActivityModal(act, entry);
    });
    grid.appendChild(card);
  });
}

// ===== Client-Side Photo Compression (< 500 KB) =====
function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 960;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.78;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        let sizeKB = Math.round((dataUrl.length * 3) / 4 / 1024);

        while (sizeKB > MAX_PHOTO_KB && quality > 0.35) {
          quality -= 0.08;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
          sizeKB = Math.round((dataUrl.length * 3) / 4 / 1024);
        }

        resolve({
          dataUrl,
          sizeKB,
          originalKB: Math.round(file.size / 1024),
        });
      };
      img.onerror = reject;
      img.src = ev.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function openActivityModal(act, existing) {
  state.activeActivity = act;
  state.compressedPhotoData = existing?.photo || null;
  state.compressedSizeKB = existing?.sizeKB || 0;

  document.getElementById('actModalTitle').textContent = `${act.icon} ${act.name}`;
  document.getElementById('actModalMeta').textContent = `Hari ke-${state.selectedDay} • Jadwal: ${act.windowText}`;

  const tahfizWrap = document.getElementById('tahfizFields');
  tahfizWrap.classList.toggle('hidden', act.id !== 'tahfiz');
  document.getElementById('inputSurah').value = existing?.surah || '';
  document.getElementById('inputCatatan').value = existing?.catatan || '';

  const previewWrap = document.getElementById('photoPreviewWrap');
  const previewImg = document.getElementById('photoPreview');
  const compressInfo = document.getElementById('compressInfo');
  document.getElementById('inputPhoto').value = '';

  if (existing?.photo) {
    previewImg.src = existing.photo;
    compressInfo.textContent = `Tersimpan: ${existing.sizeKB || '< 500'} KB (aman < 500 KB)`;
    previewWrap.classList.remove('hidden');
  } else {
    previewWrap.classList.add('hidden');
  }

  document.getElementById('modalActivity').classList.remove('hidden');
}

// ===== QR Scanner =====
async function openScanner() {
  document.getElementById('modalScanner').classList.remove('hidden');
  const statusEl = document.getElementById('qrStatus');
  if (typeof Html5Qrcode === 'undefined') {
    statusEl.textContent = 'Library kamera belum siap. Gunakan input NIS manual.';
    return;
  }
  try {
    state.qrInstance = new Html5Qrcode('qrReader', {
      experimentalFeatures: { useBarCodeDetectorIfSupported: true },
      verbose: false,
    });
    await state.qrInstance.start(
      { facingMode: 'environment' },
      {
        fps: 15,
        videoConstraints: {
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 },
          focusMode: 'continuous',
        },
      },
      (decodedText) => {
        closeScanner();
        loginAsStudent(decodedText);
      },
      () => {}
    );
    statusEl.textContent = 'Kamera aktif — arahkan ke QR NIS siswa.';
  } catch {
    statusEl.textContent = 'Izin kamera tidak tersedia. Gunakan input NIS manual.';
  }
}

function closeScanner() {
  document.getElementById('modalScanner').classList.add('hidden');
  if (state.qrInstance) {
    state.qrInstance.stop().catch(() => {}).finally(() => {
      state.qrInstance = null;
    });
  }
}

// ===== Student Detail & Photo Lightbox (Walas / Admin) =====
function openPhotoLightbox(src, title, subtitle) {
  document.getElementById('lightboxImg').src = src;
  document.getElementById('lightboxTitle').textContent = title || 'Bukti Foto';
  document.getElementById('lightboxSubtitle').textContent = subtitle || '';
  document.getElementById('modalPhotoLightbox').classList.remove('hidden');
}

function renderStudentDetailModal() {
  const s = state.detailStudent;
  if (!s) return;
  const day = Number(state.detailDay) || 1;
  const dayLogs = getDayLogs(s.nis, day);
  const missing = getMissingActivities(s.nis, day);
  const doneActs = ACTIVITIES.filter((act) => Boolean(dayLogs[act.id]));

  document.getElementById('detailModalTitle').textContent = s.name;
  document.getElementById('detailModalSubtitle').textContent = `NIS: ${s.nis} • Kelas ${s.kelas}`;
  document.getElementById('detailDaySummary').textContent = `${doneActs.length} / ${ACTIVITIES.length} Selesai`;
  document.getElementById('detailDaySelect').value = String(day);

  const missingWrap = document.getElementById('detailMissingList');
  missingWrap.innerHTML = '';
  if (missing.length === 0) {
    missingWrap.innerHTML = '<span class="status-tag status-done">✓ Alhamdulillah lengkap semua kegiatan hari ini!</span>';
  } else {
    missing.forEach((act) => {
      const pill = document.createElement('span');
      pill.className = 'missing-pill';
      pill.textContent = `${act.icon} ${act.name}`;
      missingWrap.appendChild(pill);
    });
  }

  const doneWrap = document.getElementById('detailDoneList');
  doneWrap.innerHTML = '';
  if (doneActs.length === 0) {
    doneWrap.innerHTML = '<p class="helper-text">Belum ada laporan masuk untuk hari ini.</p>';
  } else {
    doneActs.forEach((act) => {
      const entry = dayLogs[act.id];
      const item = document.createElement('div');
      item.className = 'detail-done-item';

      const noteText = [entry.surah ? `Surah: ${entry.surah}` : '', entry.catatan || entry.note || '']
        .filter(Boolean)
        .join(' • ');
      const timeLabel = entry.time ? String(entry.time).slice(0, 16).replace('T', ' ') : '-';

      item.innerHTML = `
        <div class="detail-done-item-head">
          <strong>${act.icon} ${act.name}</strong>
          <small style="color:var(--text-muted)">${timeLabel}</small>
        </div>
        ${noteText ? `<div class="detail-done-item-note">${noteText}</div>` : ''}
        ${entry.photo ? `<img class="detail-photo-thumb" src="${entry.photo}" alt="Bukti ${act.name} - ${s.name}" />` : '<small style="color:var(--text-muted)">Tidak ada lampiran foto</small>'}
      `;

      const imgEl = item.querySelector('.detail-photo-thumb');
      if (imgEl) {
        imgEl.addEventListener('click', () => {
          openPhotoLightbox(entry.photo, `${act.icon} ${act.name}`, `${s.name} • Kelas ${s.kelas} • Hari ke-${day}`);
        });
      }
      doneWrap.appendChild(item);
    });
  }
}

function openStudentDetailModal(student, day = state.teacherDay) {
  state.detailStudent = student;
  state.detailDay = day;
  const select = document.getElementById('detailDaySelect');
  if (select.options.length === 0) {
    for (let d = 1; d <= TOTAL_DAYS; d++) {
      const opt = document.createElement('option');
      opt.value = String(d);
      opt.textContent = `Hari ke-${d}`;
      select.appendChild(opt);
    }
  }
  renderStudentDetailModal();
  document.getElementById('modalStudentDetail').classList.remove('hidden');
}

// ===== Admin Ranking Panel =====
function renderAdminRankings() {
  const section = document.getElementById('adminRankingSection');
  const isAdmin = state.walas?.role === 'admin';
  section.classList.toggle('hidden', !isAdmin);
  if (!isAdmin) return;

  const ranked = STUDENTS.map((s) => ({
    student: s,
    prog: computeStudentProgress(s, state.teacherDay),
  })).sort((a, b) => {
    if (b.prog.filled !== a.prog.filled) return b.prog.filled - a.prog.filled;
    if (b.prog.photos !== a.prog.photos) return b.prog.photos - a.prog.photos;
    return a.student.name.localeCompare(b.student.name);
  });

  const overallWrap = document.getElementById('overallTopList');
  overallWrap.innerHTML = '';
  ranked.slice(0, 5).forEach((row, idx) => {
    const div = document.createElement('div');
    div.className = `rank-item ${idx === 0 ? 'rank-1' : ''}`;
    const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
    div.innerHTML = `
      <div class="rank-item-top">
        <span>${medal} Peringkat ${idx + 1}</span>
        <span class="status-tag status-open">${row.student.kelas}</span>
      </div>
      <div class="rank-item-name">${row.student.name}</div>
      <div class="rank-item-meta">${row.prog.filled} laporan (${row.prog.realPct}%) • ${row.prog.photos} foto</div>
    `;
    overallWrap.appendChild(div);
  });

  const classWrap = document.getElementById('classTopList');
  classWrap.innerHTML = '';
  CLASSES.forEach((kelas) => {
    const top = ranked.find((r) => r.student.kelas === kelas);
    if (!top) return;
    const div = document.createElement('div');
    div.className = 'rank-item rank-1';
    div.innerHTML = `
      <div class="rank-item-top">
        <span>Kelas ${kelas}</span>
        <span>⭐ Top 1</span>
      </div>
      <div class="rank-item-name">${top.student.name}</div>
      <div class="rank-item-meta">${top.prog.filled} laporan (${top.prog.realPct}%) • ${top.prog.photos} foto</div>
    `;
    classWrap.appendChild(div);
  });
}

// ===== Teacher & Admin Dashboard =====
function renderTeacherDashboard() {
  const isAdmin = state.walas?.role === 'admin';
  const kelasFilter = document.getElementById('filterKelas').value;
  const search = document.getElementById('filterSearch').value.trim().toLowerCase();
  const day = Number(document.getElementById('filterDay').value) || 1;
  state.teacherDay = day;

  document.getElementById('teacherDashboardTitle').textContent = isAdmin
    ? 'Dashboard Admin Sekolah'
    : `Dashboard ${state.walas?.name || 'Wali Kelas'}`;
  document.getElementById('teacherDashboardSubtitle').textContent = isAdmin
    ? `Pantau seluruh kelas (171 siswa), peringkat paling rajin, dan cek bukti foto — Hari ke-${day}`
    : `Rekap catatan ibadah & detail laporan belum masuk — Hari ke-${day}`;

  renderAdminRankings();

  const filtered = STUDENTS.filter((s) => {
    const matchKelas = kelasFilter === 'ALL' || s.kelas === kelasFilter;
    const matchSearch = s.name.toLowerCase().includes(search) || s.nis.includes(search);
    return matchKelas && matchSearch;
  });

  let totalPct = 0;
  let totalPhotos = 0;
  let reportedToday = 0;

  const tbody = document.getElementById('teacherTableBody');
  tbody.innerHTML = '';

  filtered.forEach((s) => {
    const prog = computeStudentProgress(s, day);
    const missing = getMissingActivities(s.nis, day);
    totalPct += prog.realPct;
    totalPhotos += prog.photos;
    if (prog.todayCount > 0) reportedToday++;

    const missingHtml =
      missing.length === 0
        ? '<span class="status-tag status-done">✓ Lengkap</span>'
        : `<div class="missing-summary">${missing.map((m) => `<span class="missing-pill">${m.shortLabel}</span>`).join('')}</div>`;

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${s.name}</strong><br><small style="color:var(--text-muted)">NIS: ${s.nis}</small></td>
      <td><span class="status-tag status-open">${s.kelas}</span></td>
      <td>
        <span class="bar-track"><span class="bar-fill" style="width:${prog.realPct}%"></span></span>
        <strong>${prog.realPct}%</strong> <small style="color:var(--text-muted)">(${prog.filled}/${TOTAL_DAYS * ACTIVITIES.length})</small>
      </td>
      <td><strong>${prog.todayCount} / ${ACTIVITIES.length}</strong></td>
      <td>${missingHtml}</td>
      <td><strong>${prog.photos}</strong></td>
      <td>
        <button type="button" class="chip-btn">Detail &amp; Foto</button>
      </td>
    `;
    tr.querySelector('button').addEventListener('click', () => {
      openStudentDetailModal(s, day);
    });
    tbody.appendChild(tr);
  });

  document.getElementById('kpiTotalSiswa').textContent = filtered.length;
  document.getElementById('kpiTotalSiswaSub').textContent = kelasFilter === 'ALL' ? 'Semua kelas (7A–9B)' : `Kelas ${kelasFilter}`;
  document.getElementById('kpiAvgToday').textContent = filtered.length ? `${Math.round(totalPct / filtered.length)}%` : '0%';
  document.getElementById('kpiPhotos').textContent = totalPhotos;
  document.getElementById('kpiReportedToday').textContent = reportedToday;
  document.getElementById('kpiReportedSub').textContent = `Dari ${filtered.length} siswa (Hari ke-${day})`;
}

function exportCsv() {
  const day = Number(document.getElementById('filterDay').value) || 1;
  const kelas = document.getElementById('filterKelas').value;
  const list = STUDENTS.filter((s) => kelas === 'ALL' || s.kelas === kelas);
  const rows = [['NIS', 'Nama Siswa', 'Kelas', 'Total Laporan', 'Progress (%)', 'Foto', `Hari ke-${day}`, `Belum Dilaporkan (Hari ke-${day})`]];
  list.forEach((s) => {
    const p = computeStudentProgress(s, day);
    const missing = getMissingActivities(s.nis, day).map((m) => m.shortLabel).join('; ');
    rows.push([
      s.nis,
      `"${s.name}"`,
      s.kelas,
      p.filled,
      `${p.realPct}%`,
      p.photos,
      `${p.todayCount}/${ACTIVITIES.length}`,
      `"${missing || 'Lengkap'}"`,
    ]);
  });
  const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `rekap-liburku-alazhar-hari-${day}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Laporan CSV berhasil diunduh!');
}

// ===== Certificate Canvas Generator =====
function renderCertificate(student) {
  const canvas = document.getElementById('certCanvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  const prog = computeStudentProgress(student);

  // Background white
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  // Outer Navy Border
  ctx.strokeStyle = '#0b2545';
  ctx.lineWidth = 24;
  ctx.strokeRect(20, 20, W - 40, H - 40);

  // Inner Al Azhar Green Batik Accent Frame
  ctx.strokeStyle = '#059669';
  ctx.lineWidth = 6;
  ctx.strokeRect(52, 52, W - 104, H - 104);

  // Subtle green batik diamonds along top & bottom borders
  ctx.fillStyle = 'rgba(5, 150, 105, 0.22)';
  for (let x = 90; x < W - 80; x += 48) {
    drawDiamond(ctx, x, 72, 10);
    drawDiamond(ctx, x, H - 72, 10);
  }

  // Corner badges
  ctx.fillStyle = '#0b2545';
  drawDiamond(ctx, 52, 52, 18);
  drawDiamond(ctx, W - 52, 52, 18);
  drawDiamond(ctx, 52, H - 52, 18);
  drawDiamond(ctx, W - 52, H - 52, 18);

  // Header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#059669';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('YAYASAN PESANTREN ISLAM AL AZHAR', W / 2, 145);

  ctx.fillStyle = '#0b2545';
  ctx.font = '800 32px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('SMP ISLAM AL AZHAR 30 TASIKMALAYA', W / 2, 190);

  ctx.fillStyle = '#1d4ed8';
  ctx.font = '700 58px "Amiri", Georgia, serif';
  ctx.fillText('SERTIFIKAT APRESIASI', W / 2, 275);

  ctx.fillStyle = '#475569';
  ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Diberikan dengan bangga kepada:', W / 2, 330);

  // Student Name
  ctx.fillStyle = '#0b2545';
  ctx.font = '800 52px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(student.name, W / 2, 410);

  // Underline
  ctx.strokeStyle = '#059669';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 280, 432);
  ctx.lineTo(W / 2 + 280, 432);
  ctx.stroke();

  ctx.fillStyle = '#334155';
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`NIS: ${student.nis}   •   Kelas: ${student.kelas}`, W / 2, 472);

  // Body text
  const predikat = prog.displayPct >= 90 ? 'Mumtaz (Sangat Rajin & Amanah)' : prog.displayPct >= 85 ? 'Jayyid Jiddan (Rajin & Konsisten)' : 'Peserta Aktif';
  ctx.fillStyle = '#475569';
  ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Telah mengikuti Program Catatan Harian Ibadah Liburan 14 Hari (Liburku Al Azhar)', W / 2, 535);
  ctx.fillText('mencakup Sholat 5 Waktu, Tahajjud, Dhuha, dan Tahfiz dengan capaian:', W / 2, 568);

  // Score pill
  ctx.fillStyle = '#d1fae5';
  ctx.fillRect(W / 2 - 250, 595, 500, 52);
  ctx.strokeStyle = '#059669';
  ctx.lineWidth = 2;
  ctx.strokeRect(W / 2 - 250, 595, 500, 52);
  ctx.fillStyle = '#065f46';
  ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${prog.displayPct}% — ${predikat}`, W / 2, 629);

  // Footer Signatures
  const sigY = 720;
  ctx.fillStyle = '#334155';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Wali Kelas', W * 0.28, sigY);
  ctx.fillText('Kepala Sekolah', W * 0.72, sigY);

  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(W * 0.28 - 110, sigY + 62);
  ctx.lineTo(W * 0.28 + 110, sigY + 62);
  ctx.moveTo(W * 0.72 - 110, sigY + 62);
  ctx.lineTo(W * 0.72 + 110, sigY + 62);
  ctx.stroke();

  ctx.fillStyle = '#64748b';
  ctx.font = '500 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Kota Tasikmalaya, Desember 2026', W / 2, 795);
}

function drawDiamond(ctx, cx, cy, r) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx + r, cy);
  ctx.lineTo(cx, cy + r);
  ctx.lineTo(cx - r, cy);
  ctx.closePath();
  ctx.fill();
}

// ===== Event Wiring =====
document.addEventListener('DOMContentLoaded', () => {
  const curDay = getCurrentProgramDay();
  state.selectedDay = curDay;
  state.teacherDay = curDay;
  state.detailDay = curDay;
  const filterDayEl = document.getElementById('filterDay');
  if (filterDayEl) filterDayEl.value = String(curDay);

  applyTheme(localStorage.getItem(THEME_KEY) || 'light');
  updateClock();
  setInterval(updateClock, 1000);

  document.getElementById('themeToggle').addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  });

  document.getElementById('btnHome').addEventListener('click', () => {
    if (state.role === 'siswa') showView('viewSiswa');
    else if (state.role === 'guru') showView('viewGuru');
    else showView('viewLogin');
  });

  const showLoginStep = (step) => {
    document.getElementById('stepWelcome').classList.toggle('hidden', step !== 'welcome');
    document.getElementById('stepRole').classList.toggle('hidden', step !== 'role');
    document.getElementById('stepLoginCards').classList.toggle('hidden', step !== 'siswa' && step !== 'guru');
    document.getElementById('cardLoginSiswa').classList.toggle('hidden', step !== 'siswa');
    document.getElementById('cardLoginGuru').classList.toggle('hidden', step !== 'guru');
  };

  document.getElementById('btnStartSystem').addEventListener('click', (e) => {
    const btn = e.currentTarget;
    if (btn.classList.contains('is-launching')) return;
    btn.classList.add('is-launching');
    setTimeout(() => {
      btn.classList.remove('is-launching');
      showLoginStep('role');
    }, 420);
  });

  document.getElementById('btnChooseMurid').addEventListener('click', () => showLoginStep('siswa'));
  document.getElementById('btnChooseWalas').addEventListener('click', () => showLoginStep('guru'));
  document.getElementById('btnBackFromRole').addEventListener('click', () => showLoginStep('welcome'));
  document.getElementById('btnBackFromSiswa').addEventListener('click', () => showLoginStep('role'));
  document.getElementById('btnBackFromGuru').addEventListener('click', () => showLoginStep('role'));

  const logout = () => {
    state.role = null;
    state.student = null;
    state.walas = null;
    showLoginStep('welcome');
    showView('viewLogin');
  };
  document.getElementById('btnLogout').addEventListener('click', logout);
  document.getElementById('mobileNavLogout').addEventListener('click', logout);

  document.getElementById('formLoginSiswa').addEventListener('submit', (e) => {
    e.preventDefault();
    loginAsStudent(document.getElementById('inputNis').value);
  });

  document.querySelectorAll('[data-demo-nis]').forEach((btn) => {
    btn.addEventListener('click', () => loginAsStudent(btn.dataset.demoNis));
  });

  document.getElementById('formLoginGuru').addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('inputWalasUser').value.trim().toLowerCase();
    const password = document.getElementById('inputWalasPass').value;
    const account = WALAS_ACCOUNTS.find(
      (acc) => acc.username.toLowerCase() === username && acc.password === password
    );
    if (!account) {
      showToast('Username atau password Wali Kelas tidak sesuai.');
      return;
    }
    state.role = 'guru';
    state.walas = account;
    const filterKelasEl = document.getElementById('filterKelas');
    if (account.role === 'admin') {
      filterKelasEl.value = 'ALL';
      filterKelasEl.disabled = false;
    } else {
      filterKelasEl.value = account.kelas;
      filterKelasEl.disabled = true;
    }
    renderTeacherDashboard();
    showView('viewGuru');
    showToast(`Selamat datang, ${account.name}!`);
    syncLogsFromServer().then((synced) => {
      if (synced) renderTeacherDashboard();
    });
  });

  document.getElementById('btnOpenScanner').addEventListener('click', openScanner);
  document.getElementById('btnCloseScanner').addEventListener('click', closeScanner);

  const btnToggleUdzur = document.getElementById('btnToggleUdzur');
  if (btnToggleUdzur) {
    btnToggleUdzur.addEventListener('click', toggleDayUdzur);
  }

  const toggleDemoUnlock = document.getElementById('toggleDemoUnlock');
  if (toggleDemoUnlock) {
    toggleDemoUnlock.addEventListener('change', (e) => {
      state.demoUnlock = e.target.checked;
      renderActivities();
    });
  }

  const btnGoCert = document.getElementById('btnGoCert');
  if (btnGoCert) {
    btnGoCert.addEventListener('click', () => {
      state.certStudent = state.student;
      showView('viewSertifikat');
    });
  }

  document.getElementById('btnBackFromCert').addEventListener('click', () => {
    showView(state.role === 'guru' ? 'viewGuru' : 'viewSiswa');
  });

  document.getElementById('btnDownloadCert').addEventListener('click', () => {
    const canvas = document.getElementById('certCanvas');
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `Sertifikat-${(state.certStudent?.name || 'Siswa').replace(/\s+/g, '_')}.png`;
    a.click();
    showToast('Sertifikat PNG berhasil diunduh!');
  });

  document.getElementById('btnCloseActivity').addEventListener('click', () => {
    document.getElementById('modalActivity').classList.add('hidden');
  });

  document.getElementById('inputPhoto').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const result = await compressImage(file);
      state.compressedPhotoData = result.dataUrl;
      state.compressedSizeKB = result.sizeKB;
      document.getElementById('photoPreview').src = result.dataUrl;
      document.getElementById('compressInfo').textContent = `Dikompres otomatis: ${result.originalKB} KB → ${result.sizeKB} KB ✓`;
      document.getElementById('photoPreviewWrap').classList.remove('hidden');
    } catch {
      showToast('Gagal memproses foto. Coba foto lain.');
    }
  });

  document.getElementById('formActivity').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!state.activeActivity || !state.student) return;
    const key = getStudentLogKey(state.student.nis, state.selectedDay);
    if (!state.logs[key]) state.logs[key] = {};

    state.logs[key][state.activeActivity.id] = {
      time: getWibNow().toTimeString().slice(0, 5),
      photo: state.compressedPhotoData,
      sizeKB: state.compressedSizeKB,
      surah: document.getElementById('inputSurah').value.trim(),
      catatan: document.getElementById('inputCatatan').value.trim(),
    };
    saveLogs();
    syncLogToServer(
      state.student.nis,
      state.selectedDay,
      state.activeActivity.id,
      document.getElementById('inputCatatan').value.trim(),
      state.compressedPhotoData
    );

    document.getElementById('modalActivity').classList.add('hidden');
    renderStudentHeader();
    renderDayStrip();
    renderActivities();
    showToast(`${state.activeActivity.name} berhasil disimpan!`);
  });

  document.getElementById('filterKelas').addEventListener('change', renderTeacherDashboard);
  document.getElementById('filterDay').addEventListener('change', renderTeacherDashboard);
  document.getElementById('filterSearch').addEventListener('input', renderTeacherDashboard);
  document.getElementById('btnExportCsv').addEventListener('click', exportCsv);
  document.getElementById('btnExportPdf').addEventListener('click', () => {
    window.print();
  });
  document.getElementById('btnSyncTeacher').addEventListener('click', async () => {
    showToast('Menyinkronkan data & foto dari server...');
    const ok = await syncLogsFromServer();
    renderTeacherDashboard();
    if (state.detailStudent && !document.getElementById('modalStudentDetail').classList.contains('hidden')) {
      renderStudentDetailModal();
    }
    showToast(ok ? 'Data & foto berhasil disinkronkan!' : 'Gagal terhubung ke server (menampilkan data lokal).');
  });
  document.getElementById('btnCloseDetail').addEventListener('click', () => {
    document.getElementById('modalStudentDetail').classList.add('hidden');
  });
  document.getElementById('detailDaySelect').addEventListener('change', (e) => {
    state.detailDay = Number(e.target.value) || 1;
    renderStudentDetailModal();
  });
  document.getElementById('btnCloseLightbox').addEventListener('click', () => {
    document.getElementById('modalPhotoLightbox').classList.add('hidden');
  });
  document.getElementById('btnWaReport').addEventListener('click', () => {
    const kelas = document.getElementById('filterKelas').value;
    const day = Number(document.getElementById('filterDay').value) || 1;
    const list = STUDENTS.filter((s) => kelas === 'ALL' || s.kelas === kelas);
    const incomplete = list
      .map((s) => ({ student: s, missing: getMissingActivities(s.nis, day) }))
      .filter((item) => item.missing.length > 0);
    const todayStr = getWibNow().toLocaleDateString('id-ID', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    });
    const kelasLabel = kelas === 'ALL' ? 'Semua Kelas' : `Kelas ${kelas}`;

    let msg = `Assalamu'alaikum Wr. Wb.\n*Laporan Harian Liburku Al Azhar — ${kelasLabel}*\nHari ke-${day} • ${todayStr}\n\n`;
    if (incomplete.length === 0) {
      msg += `Alhamdulillah, seluruh ananda (${list.length} siswa) sudah melengkapi semua laporan hari ke-${day}. Terima kasih Ayah/Bunda.`;
    } else {
      msg += `Berikut daftar ananda yang *belum lengkap* laporan hari ke-${day} (${incomplete.length} siswa):\n`;
      const isAdmin = state.walas?.role === 'admin';
      incomplete.forEach((item, i) => {
        const missText = item.missing.length === ACTIVITIES.length
          ? 'Belum ada laporan sama sekali'
          : `Belum: ${item.missing.map((m) => m.shortLabel).join(', ')}`;
        const nisPart = isAdmin ? ` — NIS: ${item.student.nis}` : '';
        msg += `${i + 1}. ${item.student.name} (${item.student.kelas})${nisPart} — ${missText}\n`;
      });
      msg += `\nMohon kesediaan Ayah/Bunda untuk mendampingi ananda melengkapi laporan harian. Terima kasih.\nWassalamu'alaikum Wr. Wb.`;
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(msg).then(() => {
        showToast('Laporan grup WA disalin! Membuka WhatsApp...');
      }).catch(() => {});
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
  });

  // Splash intro: logo di tengah ~3 detik lalu terbang ke pojok kiri atas
  const splash = document.getElementById('splashOverlay');
  if (splash) {
    setTimeout(() => splash.classList.add('is-flying'), 2300);
    setTimeout(() => splash.classList.add('is-hidden'), 3000);
  }

  document.querySelectorAll('#mobileNav .nav-item[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => showView(btn.dataset.nav));
  });
});
