const monthsEl = document.getElementById('months');
const countryFilter = document.getElementById('countryFilter');
const monthFilter = document.getElementById('monthFilter');
const searchEl = document.getElementById('search');
const langToggle = document.getElementById('langToggle');
const themeToggle = document.getElementById('themeToggle');
const detailPanel = document.getElementById('detailPanel');
const closePanel = document.getElementById('closePanel');

let festivals = [];
let lang = localStorage.getItem('lang') || 'en';
let theme = localStorage.getItem('theme') || 'light';

function setTheme(t){
  document.documentElement.setAttribute('data-theme', t==='dark'?'dark':'');
  themeToggle.textContent = t==='dark'?'☀️':'🌙';
  localStorage.setItem('theme', t);
}

function translate(text){
  if(!text) return '';
  // text could be {en:'',zh:'',...}
  if(typeof text === 'object') return text[lang] || text.en || '';
  return text;
}

function loadJSON(){
  fetch('festivals.json').then(r=>r.json()).then(data=>{
    festivals = data;
    renderControls();
    renderMonths();
  });
}

function renderControls(){
  const countries = [...new Set(festivals.map(f=>f.country))].sort();
  countryFilter.innerHTML = '<option value="">All Countries</option>' + countries.map(c=>`<option value="${c}">${c}</option>`).join('');
  monthFilter.innerHTML = '<option value="">All Months</option>' + [...Array(12).keys()].map(i=>`<option value="${i+1}">${i+1}</option>`).join('');
  // restore
  const savedMonth = localStorage.getItem('month');
  const savedCountry = localStorage.getItem('country');
  if(savedMonth) monthFilter.value = savedMonth;
  if(savedCountry) countryFilter.value = savedCountry;
}

function renderMonths(){
  monthsEl.innerHTML = '';
  const template = document.getElementById('monthTemplate');
  const cardT = document.getElementById('cardTemplate');

  const filterCountry = countryFilter.value;
  const filterMonth = monthFilter.value ? parseInt(monthFilter.value,10) : null;
  const q = searchEl.value.trim().toLowerCase();

  for(let m=1;m<=12;m++){
    const node = template.content.cloneNode(true);
    node.querySelector('.month-title').textContent = new Date(0,m-1).toLocaleString(lang,{month:'long'});
    const cards = node.querySelector('.cards');

    const list = festivals.filter(f=>{
      if(filterCountry && f.country !== filterCountry) return false;
      if(filterMonth && f.month !== filterMonth) return false;
      if(f.month !== m) return false;
      if(q){
        const hay = ((f.name && (f.name.en + ' ' + (f.name.zh || ''))) + ' ' + (f.keywords||'')).toLowerCase();
        return hay.includes(q);
      }
      return true;
    });

    list.forEach(f=>{
      const c = cardT.content.cloneNode(true);
      const card = c.querySelector('.card');
      const imgEl = c.querySelector('.card-img');
      imgEl.src = f.image || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><rect width="40" height="40" rx="8" fill="%23ccc"/></svg>';
      imgEl.alt = translate(f.name);
      c.querySelector('.card-name').textContent = translate(f.name);
      c.querySelector('.tooltip').textContent = f.country;
      card.addEventListener('click', ()=>openPanel(f));
      card.addEventListener('keypress', (e)=>{if(e.key==='Enter')openPanel(f)});
      cards.appendChild(c);
    });

    monthsEl.appendChild(node);
  }
}

function openPanel(f){
  document.getElementById('detailName').textContent = translate(f.name);
  document.getElementById('detailCountry').textContent = f.country;
  document.getElementById('detailDesc').textContent = translate(f.description);
  const detailImg = document.getElementById('detailImage');
  detailImg.src = f.image || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="180"><rect width="100%" height="100%" fill="%23ddd"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-size="24" fill="%23666">No image</text></svg>';
  detailImg.alt = translate(f.name);
  // ensure visible and accessible
  detailPanel.classList.remove('hidden');
  detailPanel.classList.add('open','fade');
  detailPanel.setAttribute('aria-hidden','false');
}

closePanel.addEventListener('click', ()=>{
  detailPanel.classList.remove('open');
  detailPanel.classList.add('hidden');
  detailPanel.setAttribute('aria-hidden','true');
});

// close on Esc
window.addEventListener('keydown', (e)=>{ if(e.key==='Escape' && detailPanel.classList.contains('open')){ detailPanel.classList.remove('open'); detailPanel.classList.add('hidden'); detailPanel.setAttribute('aria-hidden','true'); } });

countryFilter.addEventListener('change', ()=>{localStorage.setItem('country',countryFilter.value);renderMonths();});
monthFilter.addEventListener('change', ()=>{localStorage.setItem('month',monthFilter.value);renderMonths();});
searchEl.addEventListener('input', ()=>renderMonths());

langToggle.addEventListener('click', ()=>{
  lang = lang==='en'?'zh':'en';
  langToggle.textContent = lang==='en'?'中文':'English';
  localStorage.setItem('lang', lang);
  renderMonths();
});

themeToggle.addEventListener('click', ()=>{ theme = theme==='light'?'dark':'light'; setTheme(theme); });

window.addEventListener('load', ()=>{
  lang = localStorage.getItem('lang') || lang;
  langToggle.textContent = lang==='en'?'中文':'English';
  setTheme(localStorage.getItem('theme') || theme);
  loadJSON();
});
