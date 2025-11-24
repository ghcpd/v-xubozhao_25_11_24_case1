// script.js — Festival Calendar

const state = {
  festivals: [],
  filtered: [],
  month: null, // number 1-12; null means all
  country: '',
  search: '',
  lang: localStorage.getItem('fest_lang') || 'en',
  theme: localStorage.getItem('fest_theme') || 'light'
};

const monthNamesEn = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const monthNamesZh = ["一月","二月","三月","四月","五月","六月","七月","八月","九月","十月","十一月","十二月"];

const elements = {
  monthsContainer: document.getElementById('monthsContainer'),
  monthSelect: document.getElementById('monthSelect'),
  countrySelect: document.getElementById('countrySelect'),
  searchInput: document.getElementById('searchInput'),
  langToggle: document.getElementById('langToggle'),
  themeToggle: document.getElementById('themeToggle'),
  detailPanel: document.getElementById('detailPanel'),
  detailContent: document.getElementById('detailContent'),
  detailClose: document.getElementById('detailClose'),
  confettiHolder: document.getElementById('confetti')
};

// LocalStorage helpers
function saveSettings(){
  localStorage.setItem('fest_lang', state.lang);
  localStorage.setItem('fest_theme', state.theme);
  localStorage.setItem('fest_month', state.month || '');
  localStorage.setItem('fest_country', state.country || '');
}

function loadSettings(){
  const m = localStorage.getItem('fest_month');
  if(m) state.month = +m;
  const c = localStorage.getItem('fest_country');
  if(c) state.country = c;
}

// Initialization
async function init(){
  // apply theme
  document.documentElement.setAttribute('data-theme', state.theme === 'dark' ? 'dark' : 'light');
  elements.themeToggle.textContent = state.theme === 'dark' ? '☀️' : '🌙';
  elements.langToggle.textContent = state.lang === 'zh' ? 'EN' : '中文';

  loadSettings();

  // restore search if any
  const savedSearch = localStorage.getItem('fest_search');
  if(savedSearch){ state.search = savedSearch; elements.searchInput.value = savedSearch; }

  // populate month select
  populateMonthSelect();

  // fetch dataset
  const res = await fetch('festivals.json');
  state.festivals = await res.json();

  // build countries
  populateCountryFilter();

  // wire events
  wireEvents();

  // initial filter
  updateUIText();
  applyFilters();
}

function populateMonthSelect(){
  elements.monthSelect.innerHTML = '';
  const allOpt = document.createElement('option'); allOpt.value = ''; allOpt.textContent = state.lang === 'zh' ? '全部月份' : 'All months';
  elements.monthSelect.appendChild(allOpt);

  monthNamesEn.forEach((mName, idx) => {
    const opt = document.createElement('option'); opt.value = (idx+1);
    opt.textContent = state.lang === 'zh' ? monthNamesZh[idx] : mName;
    elements.monthSelect.appendChild(opt);
  });
  if(state.month) elements.monthSelect.value = state.month;
}

function populateCountryFilter(){
  const countries = new Set(state.festivals.map(f => f.country).filter(Boolean));
  const sorted = [...countries].sort();
  elements.countrySelect.innerHTML = '<option value="">'+(state.lang==='zh' ? '所有国家' : 'All countries')+'</option>';
  sorted.forEach(c => { const opt = document.createElement('option'); opt.value=c; opt.textContent=c; elements.countrySelect.appendChild(opt);});
  if(state.country) elements.countrySelect.value = state.country;
}

function wireEvents(){
  elements.searchInput.value = state.search;
  elements.searchInput.addEventListener('input', debounce((e)=>{state.search = e.target.value.trim(); localStorage.setItem('fest_search', state.search || ''); applyFilters();}, 200));
  elements.countrySelect.addEventListener('change', (e)=>{state.country = e.target.value; saveSettings(); applyFilters();});
  elements.monthSelect.addEventListener('change', (e)=>{state.month = e.target.value ? +e.target.value : null; saveSettings(); applyFilters();});

  elements.langToggle.addEventListener('click', ()=>{state.lang = state.lang === 'en' ? 'zh' : 'en'; saveSettings(); elements.langToggle.textContent = state.lang === 'zh' ? 'EN' : '中文'; populateMonthSelect(); populateCountryFilter(); render(); updateUIText(); refreshDetailLanguage(); });

  elements.themeToggle.addEventListener('click', ()=>{state.theme = state.theme === 'light' ? 'dark' : 'light'; document.documentElement.setAttribute('data-theme', state.theme === 'dark' ? 'dark' : 'light'); saveSettings(); elements.themeToggle.textContent = state.theme === 'dark' ? '☀️' : '🌙';});

  elements.detailClose.addEventListener('click', ()=>{closePanel();});
  document.addEventListener('keydown', (e)=>{ if(e.key === 'Escape') closePanel(); });
}

function updateUIText(){
  elements.searchInput.placeholder = state.lang === 'zh' ? '搜索节日、关键词...' : 'Search festivals...';
  if(elements.countrySelect && elements.countrySelect.options && elements.countrySelect.options[0]){
    elements.countrySelect.options[0].textContent = state.lang === 'zh' ? '所有国家' : 'All countries';
  }
  // update month select first option
  if(elements.monthSelect && elements.monthSelect.options && elements.monthSelect.options[0]){
    elements.monthSelect.options[0].textContent = state.lang === 'zh' ? '全部月份' : 'All months';
  }
}

function applyFilters(){
  const s = state.search.toLowerCase();
  state.filtered = state.festivals.filter(f => {
    // month
    if(state.month && +f.month !== +state.month) return false;
    // country
    if(state.country && f.country !== state.country) return false;
    // search: names + descriptions
    if(s){
      const inName = ((f.name_en||'')+" "+(f.name_zh||'')).toLowerCase().includes(s);
      const inDesc = ((f.description_en||'')+" "+(f.description_zh||'')).toLowerCase().includes(s);
      if(!inName && !inDesc) return false;
    }
    return true;
  });
  render();
}

function render(){
  // months container: for each month create month card and cards inside
  // apply small fade animation
  elements.monthsContainer.classList.remove('fade-enter','fade-enter-active');
  elements.monthsContainer.innerHTML = '';

  const months = Array.from({length:12}, (_,i)=>i+1);
  months.forEach(m => {
    const mcard = document.createElement('div'); mcard.className='month-card';
    const head = document.createElement('div'); head.className='month-head';
    const title = document.createElement('div'); title.textContent = state.lang === 'zh' ? monthNamesZh[m-1] : monthNamesEn[m-1];
    const count = document.createElement('div'); count.className='small-muted';
    const countForMonth = state.filtered.filter(f => +f.month === m).length;
    count.textContent = `${countForMonth} ${(state.lang==='zh'?'节日':'festivals')}`;
    head.appendChild(title); head.appendChild(count);
    mcard.appendChild(head);

    const grid = document.createElement('div'); grid.className='festival-grid';
    const festivalsThisMonth = state.filtered.filter(f => +f.month === m);
    if(festivalsThisMonth.length === 0){
      const empty = document.createElement('div'); empty.className='small-muted'; empty.textContent = state.lang === 'zh' ? '无节日' : 'No festivals';
      empty.style.gridColumn = '1/-1'; grid.appendChild(empty);
    } else {
      festivalsThisMonth.forEach(f => grid.appendChild(makeFestivalCard(f)));
    }
    mcard.appendChild(grid);
    elements.monthsContainer.appendChild(mcard);
  });

    // trigger a simple fade transition
    requestAnimationFrame(()=>{
      elements.monthsContainer.classList.add('fade-enter');
      requestAnimationFrame(()=> elements.monthsContainer.classList.add('fade-enter-active'));
    });
}

function makeFestivalCard(f){
  const card = document.createElement('div'); card.className='festival-card tooltip';
  card.tabIndex = 0;
  card.addEventListener('click', ()=>openPanel(f));
  card.addEventListener('keydown', (e)=>{ if(e.key === 'Enter' || e.key === ' ') openPanel(f); });

  const img = document.createElement('img'); img.src = f.image || '';
  img.alt = f.name_en || '';
  img.onerror = ()=>{ img.src = placeholderSvg };
  const name = document.createElement('div'); name.className='festival-name'; name.textContent = state.lang === 'zh' ? (f.name_zh || f.name_en) : f.name_en;
  if(f.country_code){ const flag = document.createElement('span'); flag.style.marginRight = '6px'; flag.textContent = emojiFlag(f.country_code); name.prepend(flag); }
  card.appendChild(img); card.appendChild(name);

  // tooltip with country
  const tip = document.createElement('div'); tip.className='tip'; tip.textContent = f.country || '';
  card.appendChild(tip);

  return card;
}

function openPanel(f){
  elements.detailPanel.classList.add('open');
  elements.detailPanel.setAttribute('aria-hidden','false');
  // build content
  elements.detailContent.innerHTML = '';
  const img = document.createElement('img'); img.src = f.image || '';
  img.onerror = ()=>{ img.src = placeholderSvg };
  const title = document.createElement('h2'); title.textContent = state.lang === 'zh' ? (f.name_zh || f.name_en) : f.name_en;
  const country = document.createElement('div'); country.className='small-muted'; country.textContent = `${f.country}${f.country_code? ' ('+emojiFlag(f.country_code)+')':''}`;
  const desc = document.createElement('p'); desc.textContent = state.lang === 'zh' ? (f.description_zh || f.description_en) : f.description_en;
  elements.detailContent.appendChild(img); elements.detailContent.appendChild(title); elements.detailContent.appendChild(country); elements.detailContent.appendChild(desc);

  // optional confetti
  triggerConfetti();
}

function refreshDetailLanguage(){
  // If panel is open, find which festival is displayed and re-render text
  if(elements.detailPanel.classList.contains('open')){
    const titleEl = elements.detailContent.querySelector('h2');
    const descEl = elements.detailContent.querySelector('p');
    if(titleEl && descEl){
      // try to match festival name -> find festival by title in either language
      const currentTitle = titleEl.textContent;
      const festival = state.festivals.find(f => (f.name_en === currentTitle || f.name_zh === currentTitle));
      if(festival){
        titleEl.textContent = state.lang === 'zh' ? (festival.name_zh || festival.name_en) : festival.name_en;
        descEl.textContent = state.lang === 'zh' ? (festival.description_zh || festival.description_en) : festival.description_en;
      }
    }
  }
}

function closePanel(){
  elements.detailPanel.classList.remove('open');
  elements.detailPanel.setAttribute('aria-hidden','true');
}

// small emoji flag helper
function emojiFlag(countryCode){
  if(!countryCode) return '';
  const codePoints = countryCode.toUpperCase().split('').map(c => 127397 + c.charCodeAt());
  return String.fromCodePoint(...codePoints);
}

function debounce(fn, wait){
  let t;
  return function(...args){ clearTimeout(t); t = setTimeout(()=>fn.apply(this,args), wait) }
}

function triggerConfetti(){
  // clear
  elements.confettiHolder.innerHTML = '';
  const colors = ['#FF6B6B','#FFD166','#6BCB77','#4D96FF','#B794F4'];
  for(let i=0;i<24;i++){
    const s = document.createElement('span');
    s.style.left = Math.random()*100 + '%';
    s.style.top = (Math.random()*20 - 10) + '%';
    s.style.background = colors[Math.floor(Math.random()*colors.length)];
    s.style.transform = 'rotate('+ (Math.random()*360)+'deg)';
    s.style.animationDelay = (Math.random()*400)+'ms';
    elements.confettiHolder.appendChild(s);
  }
  // remove after animation
  setTimeout(()=>{elements.confettiHolder.innerHTML=''}, 1800);
}

// a simple SVG placeholder encoded as a data URL
const placeholderSvg = 'data:image/svg+xml;utf8,' + encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="400" height="240">
    <rect width="100%" height="100%" fill="#ddd" rx="6" />
    <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-size="20" fill="#666">Image</text>
  </svg>
`);

// run
init().catch(err => { console.error('Failed to initialize',err); elements.monthsContainer.innerHTML = '<div class="small-muted">Failed to load festivals.json</div>' });
