import { Store } from './store.js';

async function loadBranding(){
  const res = await fetch('data/branding.json');
  const b = await res.json();
  document.querySelectorAll('[data-bind="brand"]').forEach(n=>n.textContent=b.brand);
  document.querySelectorAll('[data-bind="tagline"]').forEach(n=>n.textContent=b.tagline);
  const r=document.documentElement;
  r.style.setProperty('--primary',b.theme.primary);
  r.style.setProperty('--accent',b.theme.accent);
  r.style.setProperty('--bg',b.theme.bg);
  r.style.setProperty('--fg',b.theme.fg);
  injectLogo();
  const fcat=document.getElementById('fCategory');
  fcat.innerHTML='<option value="all">All</option>'+b.categories.map(c=>'<option value="'+c.id+'">'+c.name+'</option>').join('');
  bindUI();
  render();
}

function injectLogo(){
  fetch('assets/logoipsum-396.svg').then(r=>r.text()).then(svg=>{
    const host=document.getElementById('logoMark');
    if(host){ host.innerHTML=svg; const s=host.querySelector('svg'); if(s){ s.classList.add('h-5','w-5'); s.style.color=getComputedStyle(document.documentElement).getPropertyValue('--primary'); } }
  });
}

function fmt(n){ return Store.getCurrency()+' '+Number(n||0).toFixed(2); }

function currentFilters(){
  return {
    from: document.getElementById('fromDate').value,
    to: document.getElementById('toDate').value,
    cat: document.getElementById('fCategory').value,
    min: document.getElementById('minAmt').value,
    max: document.getElementById('maxAmt').value,
    q: document.getElementById('q').value
  };
}

function render(){
  const rows = Store.byFilter(currentFilters());
  const tbody = document.getElementById('results');
  const empty = document.getElementById('emptyState');
  if(rows.length===0){
    tbody.innerHTML='';
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');
  tbody.innerHTML = rows.map(x=>(
    '<tr>'+
      '<td class="py-2 pr-4">'+x.date.slice(0,10)+'</td>'+
      '<td class="py-2 pr-4">'+x.category+'</td>'+
      '<td class="py-2 pr-4">'+(x.vendor||'')+'</td>'+
      '<td class="py-2 pr-4">'+(x.note||'')+'</td>'+
      '<td class="py-2 pr-4 font-semibold">'+fmt(x.amount)+'</td>'+
    '</tr>'
  )).join('');
}

function bindUI(){
  const form = document.getElementById('filters');
  form.addEventListener('input', render);
  document.getElementById('btnExportCSV').addEventListener('click', ()=>{
    const rows = Store.byFilter(currentFilters());
    const header = ['date','category','vendor','note','amount'];
    const esc = s=>String(s||'').replace(/"/g,'""');
    const csv = [header.join(',')].concat(rows.map(x=>[x.date,x.category,'"'+esc(x.vendor)+'"','"'+esc(x.note)+'"',x.amount].join(','))).join('\n');
    const blob = new Blob([csv], {type:'text/csv'});
    const a = document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='expenses.csv'; a.click();
  });
  document.getElementById('btnExportJSON').addEventListener('click', ()=>{
    const data = { currency: Store.getCurrency(), expenses: Store.byFilter(currentFilters()) };
    const blob = new Blob([JSON.stringify(data,null,2)], {type:'application/json'});
    const a = document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='expenses.json'; a.click();
  });
}

loadBranding();
