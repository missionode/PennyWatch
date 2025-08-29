import { Store } from './store.js';
import { drawBar, drawDonut } from './charts.js';

function ymd(date){ return date.toISOString().slice(0,10); }

async function loadBranding(){
  const res = await fetch('data/branding.json');
  const b = await res.json();
  document.title = b.brand + ' • Dashboard';
  document.querySelectorAll('[data-bind="brand"]').forEach(n=>n.textContent=b.brand);
  document.querySelectorAll('[data-bind="tagline"]').forEach(n=>n.textContent=b.tagline);
  document.querySelectorAll('[data-bind="support.email"]').forEach(n=>n.textContent=b.support.email);
  document.querySelectorAll('[data-bind="support.phone"]').forEach(n=>n.textContent=b.support.phone);
  document.querySelectorAll('[data-bind="support.address"]').forEach(n=>n.textContent=b.support.address);
  const r = document.documentElement;
  r.style.setProperty('--primary', b.theme.primary);
  r.style.setProperty('--accent', b.theme.accent);
  r.style.setProperty('--bg', b.theme.bg);
  r.style.setProperty('--fg', b.theme.fg);

  const sel = document.getElementById('category');
  if(sel){ sel.innerHTML = b.categories.map(c=>'<option value="'+c.id+'">'+c.name+'</option>').join(''); }
  if(b.currency){ Store.setCurrency(b.currency); }
  injectLogo();
  renderAll(b);
}

function injectLogo(){
  fetch('assets/logoipsum-396.svg').then(r=>r.text()).then(svg=>{
    const host = document.getElementById('logoMark');
    if(host){ host.innerHTML = svg; const s=host.querySelector('svg'); if(s){ s.classList.add('h-5','w-5'); s.style.color=getComputedStyle(document.documentElement).getPropertyValue('--primary'); } }
  });
}

function fmt(n){ return Store.getCurrency() + ' ' + Number(n||0).toFixed(2); }

function renderToday(){
  const list = document.getElementById('todayList');
  const total = document.getElementById('todayTotal');
  if(!list) return;
  const items = Store.today();
  list.innerHTML = items.map(x=>{
    const vendor = (x.vendor||'');
    const note = (x.note||'');
    return '<li class="py-2 flex items-center justify-between"><div><div class="font-medium">'+vendor+'</div><div class="text-xs text-slate-500">'+note+'</div></div><div class="font-semibold">'+fmt(x.amount)+'</div></li>';
  }).join('');
  const sum = items.reduce((a,x)=>a+Number(x.amount),0);
  if(total) total.textContent = fmt(sum);
}

function lastNDaysMap(n){
  const out = {};
  const d = new Date();
  for(let i=n-1;i>=0;i--){
    const t = new Date(d); t.setDate(d.getDate()-i);
    out[ymd(t)] = 0;
  }
  return out;
}

function renderWeek(){
  const totalEl = document.getElementById('weekTotal');
  const week = Store.thisWeek();
  const map = week.reduce((m,x)=>{ const k=x.date.slice(0,10); m[k]=(m[k]||0)+Number(x.amount); return m; },{});
  const weeklyTotal = Object.values(map).reduce((a,b)=>a+b,0);
  if(totalEl) totalEl.textContent = fmt(weeklyTotal);

  const base = lastNDaysMap(7);
  Object.keys(map).forEach(k=>{ if(base[k]!=null) base[k]=map[k]; });
  const c = document.getElementById('weekBar');
  if(c) drawBar(c, base);
}

function categoryNameById(id){
  const options = document.getElementById('category')?.querySelectorAll('option') || [];
  for(const o of options){ if(o.value===id) return o.textContent; }
  return id;
}

function renderCat(){
  const c = document.getElementById('catDonut');
  const legend = document.getElementById('catLegend');
  if(!c || !legend) return;
  const raw = Store.totalsByCategory(7);
  const named = {};
  Object.keys(raw).forEach(k=>{ named[categoryNameById(k)] = Number(raw[k]||0); });
  drawDonut(c, named, legend);
}

function budgetHints(b){
  const ul = document.getElementById('budgetTips');
  if(!ul || !b) return;
  const week = b.budgets?.weekly || {};
  const month = b.budgets?.monthly || {};
  const weekSpend = Store.totalsByCategory(7);
  const out = [];
  for(const k in week){
    const spent = Number(weekSpend[k]||0);
    const pct = week[k] ? Math.round((spent/week[k])*100) : 0;
    out.push('<li class="'+(pct>=80?'text-amber-600':'')+'">'+categoryNameById(k)+': '+fmt(spent)+' / '+fmt(week[k])+' ('+pct+'%)</li>');
  }
  for(const k in month){
    out.push('<li class="text-slate-500">'+categoryNameById(k)+' monthly cap: '+fmt(month[k])+'</li>');
  }
  ul.innerHTML = out.join('');
}

function renderAll(b){
  const cs = document.getElementById('currencySym');
  if(cs) cs.textContent = Store.getCurrency();
  renderToday();
  renderWeek();
  renderCat();
  budgetHints(b);
}

function bindForm(){
  const f = document.getElementById('quickAdd');
  if(!f) return;
  const date = document.getElementById('date');
  date.value = ymd(new Date());
  f.addEventListener('submit', e=>{
    e.preventDefault();
    const amount = document.getElementById('amount').value.trim();
    const category = document.getElementById('category').value;
    const vendor = document.getElementById('vendor').value.trim();
    const note = document.getElementById('note').value.trim();
    const d = document.getElementById('date').value || ymd(new Date());
    if(!amount){ alert('Amount required'); return; }
    Store.add({ amount:Number(amount), category, vendor, note, date:d });
    f.reset();
    document.getElementById('date').value = d;
    loadBranding();
  });
}

function handleResize(){
  // Redraw charts when layout changes
  loadBranding();
}

window.addEventListener('resize', ()=>{ clearTimeout(window.__mft_rs); window.__mft_rs=setTimeout(handleResize,150); });

loadBranding();
bindForm();
