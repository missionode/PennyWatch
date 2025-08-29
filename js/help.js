function bindBranding(b){
  document.querySelectorAll('[data-bind="brand"]').forEach(n=>n.textContent=b.brand)
  document.querySelectorAll('[data-bind="tagline"]').forEach(n=>n.textContent=b.tagline)
  document.querySelectorAll('[data-bind="support.email"]').forEach(n=>n.textContent=b.support.email)
  document.querySelectorAll('[data-bind="support.phone"]').forEach(n=>n.textContent=b.support.phone)
  document.querySelectorAll('[data-bind="support.address"]').forEach(n=>n.textContent=b.support.address)
  const r=document.documentElement
  r.style.setProperty('--primary',b.theme.primary)
  r.style.setProperty('--accent',b.theme.accent)
  r.style.setProperty('--bg',b.theme.bg)
  r.style.setProperty('--fg',b.theme.fg)
}
function injectLogo(){
  fetch('assets/logoipsum-396.svg').then(r=>r.text()).then(svg=>{
    const host=document.getElementById('logoMark')
    if(host){ host.innerHTML=svg; const s=host.querySelector('svg'); if(s){ s.classList.add('h-5','w-5'); s.style.color=getComputedStyle(document.documentElement).getPropertyValue('--primary') } }
  })
}
async function init(){
  const res=await fetch('data/branding.json')
  const b=await res.json()
  bindBranding(b)
  injectLogo()
  document.addEventListener('keydown',e=>{
    if(e.target && (e.target.tagName==='INPUT' || e.target.tagName==='TEXTAREA')) return
    if(e.key==='d' || e.key==='D') location.href='index.html'
    if(e.key==='h' || e.key==='H') location.href='history.html'
    if(e.key==='r' || e.key==='R') location.href='reports.html'
    if(e.key==='p' || e.key==='P') location.href='preferences.html'
  })
}
init()
