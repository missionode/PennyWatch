function palette(i){const p=['#0ea5e9','#10b981','#f59e0b','#ef4444','#8b5cf6','#14b8a6','#84cc16','#f97316'];return p[i%p.length]}
function ensureSize(canvas, fallback=360){
  let w = canvas.clientWidth;
  if(!w || w<=0){ w = fallback; canvas.style.width = '100%'; }
  canvas.width = w;
  return {w, h: canvas.height};
}
export function drawBar(canvas,map){
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  const {w,h} = ensureSize(canvas);
  ctx.clearRect(0,0,w,h);
  const keys = Object.keys(map).sort();           // e.g. ["2025-08-23", ...]
  const vals = keys.map(k=>Number(map[k]||0));
  const max = Math.max(1, ...vals);
  const pad=16, gap=12;
  const bw = (w - pad*2 - gap*(keys.length-1)) / Math.max(1,keys.length);
  ctx.font='10px system-ui'; ctx.textAlign='center';
  keys.forEach((k,i)=>{
    const v = Number(map[k]||0);
    const barH = (h-40)*(v/max);
    const x = pad + i*(bw+gap);
    const y = h-24-barH;
    ctx.fillStyle='#e2e8f0'; ctx.fillRect(x, h-24, bw, 1);
    ctx.fillStyle='#0ea5e9'; ctx.fillRect(x, y, bw, barH);
    ctx.fillStyle='#64748b'; ctx.fillText(k.slice(5), x+bw/2, h-8);
  });
}
export function drawDonut(canvas,map,legend){
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  const {w,h} = ensureSize(canvas, 300);
  ctx.clearRect(0,0,w,h);
  const entries = Object.entries(map).filter(([,_v])=>Number(_v)>0);
  const total = entries.reduce((a,[,v])=>a+Number(v||0),0);
  let start = -Math.PI/2;
  if(legend){ legend.innerHTML=''; }
  entries.forEach(([k,v],i)=>{
    const ang = total? (Number(v)/total)*Math.PI*2 : 0;
    ctx.beginPath();
    ctx.moveTo(w/2,h/2);
    ctx.arc(w/2,h/2, Math.min(w,h)/2-8, start, start+ang);
    ctx.closePath();
    ctx.fillStyle = palette(i);
    ctx.fill();
    start += ang;
    if(legend){
      const li=document.createElement('li');
      li.innerHTML='<span class="inline-block h-2.5 w-2.5 rounded-sm align-middle mr-2" style="background:'+palette(i)+'"></span>'+k+' – '+Number(v||0).toFixed(2);
      legend.appendChild(li);
    }
  });
  ctx.globalCompositeOperation='destination-out';
  ctx.beginPath();
  ctx.arc(w/2,h/2, Math.min(w,h)/2-28, 0, Math.PI*2);
  ctx.fill();
  ctx.globalCompositeOperation='source-over';
  ctx.fillStyle='#0f172a';
  ctx.font='12px system-ui';
  ctx.textAlign='center';
  ctx.fillText(total? total.toFixed(2):'0', w/2, h/2+4);
}
