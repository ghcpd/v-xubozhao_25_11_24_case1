/* OSWE VS Code Secondary (Preview) — interactive festival calendar */
(() => {
  const STATE_KEY = 'festivals.app.state.v1';

  const months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const months_zh = ["一月","二月","三月","四月","五月","六月","七月","八月","九月","十月","十一月","十二月"];
  const monthSelect = document.getElementById('monthSelect');
  const countrySelect = document.getElementById('countrySelect');
  const searchInput = document.getElementById('searchInput');
  const calendar = document.getElementById('calendar');
  const detailPanel = document.getElementById('detailPanel');
  const overlay = document.getElementById('overlay');
  const closeDetail = document.getElementById('closeDetail');

  // detail elements
  const detailName = document.getElementById('detailName');
  const detailLocation = document.getElementById('detailLocation');
  const detailDescription = document.getElementById('detailDescription');
  const detailImage = document.getElementById('detailImage');
  const detailTags = document.getElementById('detailTags');

  const langToggle = document.getElementById('langToggle');
  const themeToggle = document.getElementById('themeToggle');

  // App state
  let festivals = [];
  let state = {
    month: '',
    country: '',
    q: '',
    lang: 'en',
    theme: 'light'
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STATE_KEY);
      if (raw) state = {...state, ...JSON.parse(raw)};
    } catch (e){console.warn('load state failed', e)}
  }

  function saveState(){
    try{localStorage.setItem(STATE_KEY, JSON.stringify(state));}catch(e){}
  }

  function setTheme(theme){
    state.theme = theme;
    if (theme === 'dark') document.documentElement.setAttribute('data-theme','dark');
    else document.documentElement.removeAttribute('data-theme');
    themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
    saveState();
  }

  function setLang(lang){
    state.lang = lang;
    langToggle.textContent = lang === 'en' ? '中文' : 'EN';
    // update static text labels and month select localization
    const title = document.getElementById('title');
    const subtitle = document.getElementById('subtitle');
    const currentMonths = lang === 'zh' ? months_zh : months;
    // re-build month select options (don't rebind events)
    const prevVal = monthSelect.value;
    monthSelect.innerHTML = `<option value="">${lang==='en' ? 'All months' : '全部月份'}</option>` + currentMonths.map((m,i)=>`<option value="${i+1}">${m}</option>`).join('');
    monthSelect.value = prevVal;
    document.querySelectorAll('[data-i18n="label_month"]').forEach(n=>n.textContent = (lang==='en'? 'Month' : '月份'));
    document.querySelectorAll('[data-i18n="label_country"]').forEach(n=>n.textContent = (lang==='en'? 'Country' : '国家'));
    title.textContent = lang === 'en' ? 'Festivals by Month' : '按月查看节日';
    subtitle.textContent = lang === 'en' ? 'Explore world festivals visually — switch languages, filter by country & month.' : '可视化查看世界节日 — 切换语言，按国家或月份筛选。';
    render();
    saveState();
  }

  function buildUI(){
    // months select (localized)
    const currentMonths = state.lang === 'zh' ? months_zh : months;
    monthSelect.innerHTML = `<option value="">${state.lang==='en' ? 'All months' : '全部月份'}</option>` + currentMonths.map((m,i)=>`<option value="${i+1}">${m}</option>`).join('');
    // wire inputs
    monthSelect.value = state.month || '';
    countrySelect.value = state.country || '';
    searchInput.value = state.q || '';

    monthSelect.addEventListener('change', (e)=>{ state.month = e.target.value; saveState(); render(); });
    countrySelect.addEventListener('change', (e)=>{ state.country = e.target.value; saveState(); render(); });
    searchInput.addEventListener('input', (e)=>{ state.q = e.target.value; render(); saveState(); });

    langToggle.addEventListener('click', ()=>setLang(state.lang==='en' ? 'zh' : 'en'));
    themeToggle.addEventListener('click', ()=>setTheme(state.theme==='light' ? 'dark' : 'light'));

    closeDetail.addEventListener('click', closePanel);
    overlay.addEventListener('click', closePanel);
  }

  function openPanel(f){
    // preload image for the panel and use a graceful SVG fallback if it fails
    preloadImage(f.image).then(() => {
      detailImage.style.backgroundImage = `url(${f.image})`;
    }).catch(()=>{
      detailImage.style.backgroundImage = `url(${svgPlaceholder(f.name_en||f.name_zh||'Festival', 900, 300)})`;
    });
    detailName.textContent = state.lang === 'en' ? f.name_en : (f.name_zh || f.name_en);
    // show country with emoji fallback (avoid external flag hotlink issues)
    detailLocation.innerHTML = `${isoToEmoji(f.country.iso)} ${f.country.name}`;
    detailDescription.textContent = f.description;
    detailTags.innerHTML = (f.tags || []).map(t=>`<span class="tag">${t}</span>`).join(' ');

    detailPanel.classList.add('open');
    overlay.classList.remove('hidden');
    overlay.classList.add('show');
    detailPanel.setAttribute('aria-hidden', 'false');
    // tiny confetti effect
    animateConfetti(detailPanel);
  }

  function preloadImage(src){
    return new Promise((resolve, reject)=>{
      const img = new Image();
      img.onload = () => resolve(src);
      img.onerror = () => reject(new Error('image failed'));
      img.src = src;
    });
  }

  function svgPlaceholder(text = 'No image', w = 600, h = 300, bg = '#ddd', fg = '#666'){
    // Simple SVG placeholder using data URI
    const label = (text||'').split('\n').slice(0,2).join(' ');
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'><rect fill='${bg}' width='100%' height='100%'/><text x='50%' y='50%' font-family='Segoe UI, Roboto, sans-serif' font-size='24' fill='${fg}' dominant-baseline='middle' text-anchor='middle'>${escapeXml(label)}</text></svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }

  function escapeXml(unsafe){
    if(!unsafe) return '';
    return String(unsafe).replace(/[&<>\"]/g, function(c){
      switch(c){
        case '&': return '&amp;';
        case '<': return '&lt;';
        case '>': return '&gt;';
        case '"': return '&quot;';
      }
    });
  }

  function closePanel(){
    detailPanel.classList.remove('open');
    overlay.classList.remove('show');
    overlay.classList.add('hidden');
    detailPanel.setAttribute('aria-hidden', 'true');
  }

  function animateConfetti(target){
    // small fade-in of decorative shapes — simple CSS-ish approach using DOM nodes
    const el = document.createElement('div');
    el.style.position = 'absolute';
    el.style.inset = 0; el.style.zIndex = 1; el.style.pointerEvents = 'none';
    for(let i=0;i<8;i++){
      const c = document.createElement('div');
      c.textContent = '✨';
      c.style.position = 'absolute';
      c.style.left = Math.random()*90 + '%';
      c.style.top = Math.random()*80 + '%';
      c.style.opacity = 0; c.style.fontSize = `${10+Math.random()*18}px`;
      c.style.transition = 'transform .9s ease, opacity .9s';
      el.appendChild(c);
      setTimeout(()=>{ c.style.transform = `translateY(${20+Math.random()*40}px)`; c.style.opacity=1; }, 40*i);
      setTimeout(()=>{ c.style.opacity = 0; }, 900);
    }
    target.appendChild(el);
    setTimeout(()=>target.removeChild(el), 1200);
  }

  function render(){
    // compute filtered festivals
    const q = (state.q || '').trim().toLowerCase();
    const filtered = festivals.filter(f => {
      if (state.month && String(f.month) !== String(state.month)) return false;
      if (state.country && f.country.iso !== state.country) return false;
      if (!q) return true;
      const hay = `${f.name_en} ${f.name_zh || ''} ${f.description} ${(f.tags||[]).join(' ')}`.toLowerCase();
      return hay.includes(q);
    });

    // group by month
    const byMonth = {};
    for(let i=1;i<=12;i++) byMonth[i]=[];
    filtered.forEach(f=>byMonth[f.month].push(f));

    // render months
    calendar.innerHTML = '';
    for(let i=1;i<=12;i++){
      const m = document.createElement('section'); m.className = 'month';
      m.innerHTML = `<h3>${months[i-1]}</h3><div class="count">${byMonth[i].length} festival(s)</div><div class="cards" data-month="${i}"></div>`;
      const cards = m.querySelector('.cards');
      if (byMonth[i].length===0){
        const empty = document.createElement('div'); empty.className='muted'; empty.style.marginTop='12px'; empty.textContent = state.lang==='en' ? 'No festivals' : '暂无节日';
        cards.appendChild(empty);
      } else {
        const list = byMonth[i];
        list.slice(0,8).forEach(f=>{
          const c = createCardElement(f);
          cards.appendChild(c);
        });
        if(list.length > 8){
          const more = document.createElement('div'); more.className = 'card'; more.style.display='flex'; more.style.alignItems='center'; more.style.justifyContent='center';
          more.innerHTML = `<div class="name">+${list.length-8} more</div>`;
          more.addEventListener('click', ()=>{
            // expand month to show all: replace cards with full list
            cards.innerHTML = '';
            list.forEach(f => {
              const c = createCardElement(f);
              cards.appendChild(c);
            });
          });
          cards.appendChild(more);
        }
      }
      calendar.appendChild(m);
    }

    // update selects and country list
    populateCountries();
  }

  function populateCountries(){
    // compute unique list
    const unique = [...new Map(festivals.map(f=>[f.country.iso,f])).values()].map(f=>({iso:f.country.iso,name:f.country.name}));
    unique.sort((a,b)=>a.name.localeCompare(b.name));
    // ensure countrySelect shows all
    const current = countrySelect.value;
    countrySelect.innerHTML = `<option value="">${state.lang==='en' ? 'All countries' : '全部国家'}</option>` + unique.map(c=>`<option value="${c.iso}">${isoToEmoji(c.iso)} ${c.name}</option>`).join('');
    countrySelect.value = current || state.country || '';
  }

  function isoToEmoji(iso){
    // convert ISO 2-letter to regional indicator symbols -> emoji
    if(!iso || iso.length !== 2) return '';
    const A = 0x1F1E6; // regional indicator A
    const code = iso.toUpperCase();
    return String.fromCodePoint(A + code.charCodeAt(0) - 65) + String.fromCodePoint(A + code.charCodeAt(1) - 65);
  }

  async function bootstrap(){
    loadState();
    setTheme(state.theme || 'light');
    setLang(state.lang || 'en');
    buildUI();

    try{
      const res = await fetch('festivals.json');
      festivals = await res.json();
    }catch(e){
      console.error('failed to load festivals.json', e);
      festivals = [];
    }

    render();
  }

  function createCardElement(f){
    const c = document.createElement('div'); c.className = 'card';
    c.setAttribute('role','button'); c.setAttribute('tabindex','0');
    const img = document.createElement('img');
    img.alt = f.name_en || f.name_zh || 'Festival';
    img.loading = 'lazy';
    img.src = f.image;
    // attach graceful fallback
    img.addEventListener('error', ()=>{ img.src = svgPlaceholder(img.alt, 160, 120); });

    const name = document.createElement('div'); name.className = 'name'; name.textContent = state.lang==='en'?f.name_en:f.name_zh||f.name_en;
    const tip = document.createElement('div'); tip.className = 'tooltip'; tip.textContent = f.country.name;

    c.appendChild(img); c.appendChild(name); c.appendChild(tip);
    c.addEventListener('click', ()=>openPanel(f));
    c.addEventListener('keydown', (ev)=>{ if(ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); openPanel(f); } });
    return c;
  }

  // start
  document.addEventListener('DOMContentLoaded', bootstrap);

})();
