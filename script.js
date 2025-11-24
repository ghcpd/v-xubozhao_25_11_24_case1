'use strict';

const MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const MONTHS_ZH = [
  '一月', '二月', '三月', '四月', '五月', '六月',
  '七月', '八月', '九月', '十月', '十一月', '十二月'
];

const translations = {
  en: {
    appTitle: 'World Festivals Calendar',
    searchLabel: 'Search',
    searchPlaceholder: 'Search festivals',
    countryLabel: 'Country',
    countryAll: 'All countries',
    monthLabel: 'Month',
    monthAll: 'All months',
    themeLabel: 'Light/Dark',
    noResults: 'No festivals found.'
  },
  zh: {
    appTitle: '世界节日日历',
    searchLabel: '搜索',
    searchPlaceholder: '搜索节日',
    countryLabel: '国家',
    countryAll: '所有国家',
    monthLabel: '月份',
    monthAll: '所有月份',
    themeLabel: '明/暗模式',
    noResults: '未找到节日。'
  }
};

const state = {
  festivals: [],
  filtered: [],
  language: 'en',
  theme: 'light',
  filters: {
    search: '',
    country: '',
    month: ''
  },
  lastFocused: null
};

const PLACEHOLDER_IMG = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"%3E%3Cdefs%3E%3ClinearGradient id="g" x1="0" y1="0" x2="1" y2="1"%3E%3Cstop offset="0%25" stop-color="%234f46ef"/%3E%3Cstop offset="100%25" stop-color="%237c3aed"/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width="400" height="300" fill="url(%23g)"/%3E%3Ctext x="50%25" y="50%25" fill="white" font-size="32" font-family="Inter,Arial,sans-serif" text-anchor="middle" dominant-baseline="middle" opacity="0.8"%3EFestival%3C/text%3E%3C/svg%3E';

const qs = (sel) => document.querySelector(sel);
const qsa = (sel) => Array.from(document.querySelectorAll(sel));

async function init() {
  loadPreferences();
  applyTheme(state.theme);
  applyLanguage(state.language);
  await loadFestivals();
  populateFilters();
  renderCalendar();
  bindEvents();
}

function loadPreferences() {
  try {
    const prefs = JSON.parse(localStorage.getItem('festivalPrefs'));
    if (prefs) {
      state.language = prefs.language || state.language;
      state.theme = prefs.theme || state.theme;
      state.filters = { ...state.filters, ...prefs.filters };
    } else {
      // Fallback to system preference if available
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        state.theme = 'dark';
      }
    }
  } catch (err) {
    console.warn('Failed to parse preferences', err);
  }
}

function savePreferences() {
  const { language, theme, filters } = state;
  localStorage.setItem('festivalPrefs', JSON.stringify({ language, theme, filters }));
}

async function loadFestivals() {
  try {
    const res = await fetch('festivals.json');
    if (!res.ok) throw new Error('Failed to load festivals.json');
    const data = await res.json();
    state.festivals = data;
    state.filtered = data;
  } catch (err) {
    console.error(err);
    state.festivals = [];
    state.filtered = [];
  }
}

function populateFilters() {
  const countrySet = new Set();
  const monthSelect = qs('#monthFilter');
  const countrySelect = qs('#countryFilter');

  renderMonthOptions(state.language);

  // Countries
  state.festivals.forEach(f => countrySet.add(f.country));
  Array.from(countrySet).sort().forEach(country => {
    const opt = document.createElement('option');
    opt.value = country;
    opt.textContent = country;
    countrySelect.appendChild(opt);
  });

  // Apply saved filters
  qs('#searchInput').value = state.filters.search;
  qs('#countryFilter').value = state.filters.country;
  qs('#monthFilter').value = state.filters.month;
}

function renderMonthOptions(lang) {
  const monthSelect = qs('#monthFilter');
  if (!monthSelect) return;
  const current = monthSelect.value;
  // Clear existing dynamic options (keep first "all" option)
  while (monthSelect.options.length > 1) {
    monthSelect.remove(1);
  }
  const labels = lang === 'zh' ? MONTHS_ZH : MONTHS_EN;
  labels.forEach((name, idx) => {
    const opt = document.createElement('option');
    opt.value = String(idx + 1);
    opt.textContent = name;
    monthSelect.appendChild(opt);
  });
  if (current) monthSelect.value = current;
}

function bindEvents() {
  qs('#searchInput').addEventListener('input', (e) => {
    state.filters.search = e.target.value;
    filterFestivals();
  });
  qs('#countryFilter').addEventListener('change', (e) => {
    state.filters.country = e.target.value;
    filterFestivals();
  });
  qs('#monthFilter').addEventListener('change', (e) => {
    state.filters.month = e.target.value;
    filterFestivals();
    if (state.filters.month) scrollToMonth(state.filters.month);
  });

  qsa('.lang-btn').forEach(btn => btn.addEventListener('click', () => {
    setLanguage(btn.dataset.lang);
  }));

  qs('#themeToggle').addEventListener('change', (e) => {
    setTheme(e.target.checked ? 'dark' : 'light');
  });

  const backdrop = qs('#backdrop');
  const panel = qs('#detailPanel');
  const closeBtn = qs('#detailClose');

  backdrop.addEventListener('click', closeDetail);
  closeBtn.addEventListener('click', closeDetail);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDetail();
  });
}

function setLanguage(lang) {
  if (!translations[lang]) return;
  state.language = lang;
  applyLanguage(lang);
  renderMonthOptions(lang);
  renderCalendar();
  savePreferences();
}

function applyLanguage(lang) {
  document.documentElement.lang = lang === 'zh' ? 'zh-Hans' : 'en';
  qsa('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (translations[lang][key]) {
      el.textContent = translations[lang][key];
    }
  });
  qsa('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (translations[lang][key]) {
      el.setAttribute('placeholder', translations[lang][key]);
    }
  });
  qsa('.lang-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.lang === lang));
}

function setTheme(theme) {
  state.theme = theme;
  applyTheme(theme);
  savePreferences();
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme === 'dark' ? 'dark' : 'light');
  const toggle = qs('#themeToggle');
  if (toggle) toggle.checked = theme === 'dark';
}

function filterFestivals() {
  const { search, country, month } = state.filters;
  const lang = state.language;
  const term = search.trim().toLowerCase();

  state.filtered = state.festivals.filter(f => {
    const matchesCountry = !country || f.country === country;
    const matchesMonth = !month || String(f.month) === String(month);

    const name = f.name?.[lang] || f.name?.en || '';
    const desc = f.description?.[lang] || f.description?.en || '';
    const keywords = (f.keywords || []).join(' ');
    const haystack = `${name} ${desc} ${keywords}`.toLowerCase();
    const matchesSearch = !term || haystack.includes(term);

    return matchesCountry && matchesMonth && matchesSearch;
  });

  renderCalendar();
  savePreferences();
}

function renderCalendar() {
  const calendar = qs('#calendar');
  calendar.innerHTML = '';

  const byMonth = Array.from({ length: 12 }, () => []);
  state.filtered.forEach(f => {
    const idx = (Number(f.month) || 1) - 1;
    if (idx >= 0 && idx < 12) byMonth[idx].push(f);
  });

  const template = qs('#festival-card-template');
  const lang = state.language;

  byMonth.forEach((festivals, idx) => {
    const monthEl = document.createElement('section');
    monthEl.className = 'month';
    monthEl.dataset.month = idx + 1;
    monthEl.style.animationDelay = `${idx * 0.05}s`;
    const title = document.createElement('h2');
    title.textContent = lang === 'zh' ? `${idx + 1}月` : MONTHS_EN[idx];
    monthEl.appendChild(title);

    const list = document.createElement('div');
    list.className = 'festival-list';

    if (festivals.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = translations[lang].noResults;
      list.appendChild(empty);
    } else {
      festivals
        .sort((a, b) => (a.name?.[lang] || a.name?.en || '').localeCompare(b.name?.[lang] || b.name?.en || ''))
        .forEach(f => {
          const node = template.content.firstElementChild.cloneNode(true);
          const imgEl = node.querySelector('img');
          const nameEl = node.querySelector('.card-name');
          const tooltipEl = node.querySelector('.card-tooltip');

          imgEl.src = f.image || PLACEHOLDER_IMG;
          imgEl.onerror = () => { imgEl.onerror = null; imgEl.src = PLACEHOLDER_IMG; };
          imgEl.alt = `${(f.name?.[lang] || f.name?.en || '').trim()} image`;
          nameEl.textContent = f.name?.[lang] || f.name?.en || '';
          tooltipEl.textContent = f.country || '';

          node.addEventListener('click', () => openDetail(f));
          node.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openDetail(f);
            }
          });

          node.addEventListener('mousemove', (e) => positionTooltip(tooltipEl, e));
          node.addEventListener('mouseleave', () => hideTooltip(tooltipEl));
          node.addEventListener('focus', (e) => {
            const rect = node.getBoundingClientRect();
            positionTooltip(tooltipEl, { clientX: rect.left + rect.width / 2, clientY: rect.top });
          });
          node.addEventListener('blur', () => hideTooltip(tooltipEl));

          list.appendChild(node);
        });
    }

    monthEl.appendChild(list);
    calendar.appendChild(monthEl);
  });
}

function positionTooltip(el, event) {
  const offset = 12;
  const vw = window.innerWidth;
  const tooltipRect = el.getBoundingClientRect();
  const rectWidth = tooltipRect.width || 100;
  const rectHeight = tooltipRect.height || 28;
  let x = event.clientX + offset;
  let y = event.clientY - offset - rectHeight;

  if (x + rectWidth > vw - 8) x = vw - rectWidth - 8;
  if (y < 8) y = event.clientY + offset;

  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
}

function hideTooltip(el) {
  el.style.top = '-9999px';
  el.style.left = '-9999px';
}

function openDetail(festival) {
  const lang = state.language;
  qs('#detailName').textContent = festival.name?.[lang] || festival.name?.en || '';
  qs('#detailCountry').textContent = festival.country || '';
  qs('#detailDescription').textContent = festival.description?.[lang] || festival.description?.en || '';
  const img = qs('#detailImage');
  img.src = festival.image || PLACEHOLDER_IMG;
  img.onerror = () => { img.onerror = null; img.src = PLACEHOLDER_IMG; };
  img.alt = qs('#detailName').textContent;

  const panel = qs('#detailPanel');
  panel.classList.add('open');
  panel.setAttribute('aria-hidden', 'false');
  qs('#backdrop').classList.add('show');
  state.lastFocused = document.activeElement;
  qs('#detailClose').focus({ preventScroll: true });
  triggerConfetti();
}

function closeDetail() {
  qs('#detailPanel').classList.remove('open');
  qs('#detailPanel').setAttribute('aria-hidden', 'true');
  qs('#backdrop').classList.remove('show');
  if (state.lastFocused && typeof state.lastFocused.focus === 'function') {
    state.lastFocused.focus({ preventScroll: true });
  }
}

function triggerConfetti() {
  const canvas = qs('#confettiCanvas');
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  const ctx = canvas.getContext('2d');
  const w = canvas.width = rect.width;
  const h = canvas.height = rect.height;
  const colors = ['#ff6b6b', '#ffd93d', '#6bcB77', '#4f46ef', '#2ec4b6'];
  const particles = Array.from({ length: 80 }, () => ({
    x: Math.random() * w,
    y: Math.random() * -h,
    size: Math.random() * 6 + 4,
    speedY: Math.random() * 3 + 2,
    speedX: (Math.random() - 0.5) * 2,
    color: colors[Math.floor(Math.random() * colors.length)],
    rotation: Math.random() * Math.PI,
    rotationSpeed: (Math.random() - 0.5) * 0.2,
    shape: Math.random() > 0.5 ? 'rect' : 'circle'
  }));

  let frame = 0;
  const maxFrames = 180; // ~3s at 60fps

  function draw() {
    ctx.clearRect(0, 0, w, h);
    particles.forEach(p => {
      p.y += p.speedY;
      p.x += p.speedX;
      p.rotation += p.rotationSpeed;
      if (p.y > h) p.y = -10;
      if (p.x > w) p.x = 0;
      if (p.x < 0) p.x = w;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      if (p.shape === 'rect') {
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });
    frame++;
    if (frame < maxFrames) requestAnimationFrame(draw);
    else ctx.clearRect(0, 0, w, h);
  }

  requestAnimationFrame(draw);
}

function scrollToMonth(month) {
  const el = qs(`.month[data-month="${month}"]`);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

window.addEventListener('DOMContentLoaded', init);
