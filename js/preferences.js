import { Store } from './store.js';
import { idb } from './idb.js';

let backupHandle = null;

async function loadBranding(){
  const res = await fetch('data/branding.json');
  const b = await res.json();
  document.querySelectorAll('[data-bind="brand"]').forEach(n=>n.textContent=b.brand);
  document.querySelectorAll('[data-bind="tagline"]').forEach(n=>n.textContent=b.tagline);
  const r = document.documentElement;
  r.style.setProperty('--primary', b.theme.primary);
  r.style.setProperty('--accent', b.theme.accent);
  r.style.setProperty('--bg', b.theme.bg);
  r.style.setProperty('--fg', b.theme.fg);
  injectLogo();
  initUI();
}
function injectLogo(){
  fetch('assets/logoipsum-396.svg').then(r=>r.text()).then(svg=>{
    const host = document.getElementById('logoMark');
    if(host){ host.innerHTML = svg; host.querySelector('svg').classList.add('h-5','w-5'); host.querySelector('svg').style.color = getComputedStyle(document.documentElement).getPropertyValue('--primary'); }
  });
}
function initUI(){
  document.getElementById('btnExportJSON').addEventListener('click', exportJSON);
  document.getElementById('importFile').addEventListener('change', onImport);
  document.getElementById('btnChooseBackup').addEventListener('click', chooseBackup);
  document.getElementById('btnForgetBackup').addEventListener('click', forgetBackup);
  const autosave = document.getElementById('toggleAutosave');
  autosave.checked = Store.settings().autosave || false;
  autosave.addEventListe

cat > js/preferences.js <<'EOF'
import { Store } from './store.js';
import { idb } from './idb.js';

let backupHandle = null;

async function loadBranding(){
  const res = await fetch('data/branding.json');
  const b = await res.json();
  document.querySelectorAll('[data-bind="brand"]').forEach(n=>n.textContent=b.brand);
  document.querySelectorAll('[data-bind="tagline"]').forEach(n=>n.textContent=b.tagline);
  const r = document.documentElement;
  r.style.setProperty('--primary', b.theme.primary);
  r.style.setProperty('--accent', b.theme.accent);
  r.style.setProperty('--bg', b.theme.bg);
  r.style.setProperty('--fg', b.theme.fg);
  injectLogo();
  initUI();
}
function injectLogo(){
  fetch('assets/logoipsum-396.svg').then(r=>r.text()).then(svg=>{
    const host = document.getElementById('logoMark');
    if(host){ host.innerHTML = svg; host.querySelector('svg').classList.add('h-5','w-5'); host.querySelector('svg').style.color = getComputedStyle(document.documentElement).getPropertyValue('--primary'); }
  });
}
function initUI(){
  document.getElementById('btnExportJSON').addEventListener('click', exportJSON);
  document.getElementById('importFile').addEventListener('change', onImport);
  document.getElementById('btnChooseBackup').addEventListener('click', chooseBackup);
  document.getElementById('btnForgetBackup').addEventListener('click', forgetBackup);
  const autosave = document.getElementById('toggleAutosave');
  autosave.checked = Store.settings().autosave || false;
  autosave.addEventListener('change', ()=>Store.setSetting('autosave', autosave.checked));
  restoreBackupHandle();
}
async function exportJSON(){
  const data = { currency: Store.getCurrency(), expenses: Store.all(), settings: { autosave: Store.settings().autosave || false } };
  const blob = new Blob([JSON.stringify(data,null,2)], {type:'application/json'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'pennywatch-backup.json'; a.click();
}
async function onImport(e){
  const file = e.target.files?.[0];
  if(!file) return;
  const text = await file.text();
  const data = JSON.parse(text);
  if(data.currency){ Store.setCurrency(data.currency); }
  if(Array.isArray(data.expenses)){
    Store.replaceAll({ expenses: data.expenses, lastId: Math.max(0, ...data.expenses.map(x=>x.id||0)) });
  }
  if(data.settings && typeof data.settings.autosave === 'boolean'){ Store.setSetting('autosave', data.settings.autosave); }
  alert('Import complete');
}
async function chooseBackup(){
  if(!window.showSaveFilePicker){ alert('Not supported in this browser'); return; }
  backupHandle = await showSaveFilePicker({ suggestedName: 'pennywatch-autosave.json', types:[{description:'JSON', accept:{'application/json':['.json']}}] });
  await persistHandle(backupHandle);
  document.getElementById('backupPath').textContent = 'Selected: ' + (backupHandle.name||'pennywatch-autosave.json');
}
async function forgetBackup(){
  backupHandle = null;
  await persistHandle(null);
  document.getElementById('backupPath').textContent = '';
}
async function persistHandle(handle){
  const db = await openDB();
  const tx = db.transaction('kv','readwrite'); tx.objectStore('kv').put(handle, 'backupHandle'); await tx.done;
}
async function restoreBackupHandle(){
  const db = await openDB();
  const tx = db.transaction('kv'); const v = await tx.objectStore('kv').get('backupHandle'); await tx.done;
  backupHandle = v || null;
  if(backupHandle){ document.getElementById('backupPath').textContent = 'Selected: ' + (backupHandle.name||'pennywatch-autosave.json'); }
}
async function openDB(){
  return await idb.openDB('mft-db', 1, { upgrade(db){ if(!db.objectStoreNames.contains('kv')) db.createObjectStore('kv'); }});
}
async function autosave(){
  if(!Store.settings().autosave) return;
  if(!backupHandle) return;
  try{
    const writable = await backupHandle.createWritable();
    const data = { currency: Store.getCurrency(), expenses: Store.all(), settings: { autosave: true } };
    await writable.write(JSON.stringify(data,null,2));
    await writable.close();
  }catch(e){}
}
window.addEventListener('store:changed', autosave);
loadBranding();
