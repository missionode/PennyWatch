import {Store} from './store.js'
import {drawBar,drawDonut} from './charts.js'

async function loadBranding(){
  const res=await fetch('data/branding.json'); const b=await res.json()
  document.querySelectorAll('[data-bind="brand"]').forEach(n=>n.textContent=b.brand)
  document.querySelectorAll('[data-bind="tagline"]').forEach(n=>n.textContent=b.tagline)
  const r=document.documentElement
  r.style.setProperty('--primary',b.theme.primary);r.style.setProperty('--accent',b.theme.accent);r.style.setProperty('--bg',b.theme.bg);r.style.setProperty('--fg',b.theme.fg)
  injectLogo(); render()
}
function injectLogo(){fetch('assets/logoipsum-396.svg').then(r=>r.text()).then(svg=>{const host=document.getElementById('logoMark');if(host){host.innerHTML=svg;const s=host.querySelector('svg');if(s){s.classList.add('h-5','w-5');s.style.color=getComputedStyle(document.documentElement).getPropertyValue('--primary')}}})}
function render(){const all=Store.all();const monthMap={};all.forEach(x=>{const k=x.date.slice(0,7);monthMap[k]=(monthMap[k]||0)+Number(x.amount)});const nowKey=new Date().toISOString().slice(0,7);const monthCat={};all.filter(x=>x.date.slice(0,7)===nowKey).forEach(x=>{monthCat[x.category]=(monthCat[x.category]||0)+Number(x.amount)});const c1=document.getElementById('monthBar');if(c1)drawBar(c1,monthMap);const c2=document.getElementById('monthDonut');const legend=document.getElementById('monthLegend');if(c2&&legend)drawDonut(c2,monthCat,legend)}
loadBranding();
