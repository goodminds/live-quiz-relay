'use strict';
// On a phone or tablet the whole program runs inside one page (app.html), which answers the requests itself.
const APP=(()=>{try{return parent!==window&&parent.LQ||null}catch{return null}})();
if(APP){window.fetch=(u,o)=>APP.fetch(u,o);window.open=u=>{APP.go(u);return null};document.documentElement.classList.add('app');
  addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(!a)return;const u=a.getAttribute('href');if(a.target||/^(https?|mailto):/.test(u)){e.preventDefault();APP.go(u)}})}
const media=n=>APP?APP.media(n):'/media/'+n;
const saveFile=(b,name)=>{if(APP?.save)return APP.save(b,name);const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)};
const $=i=>document.getElementById(i),L='ABCDEFGH';
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// **bold**, *italic* and line breaks; everything else is shown exactly as typed
const md=t=>esc(t).replace(/\*\*([^*\n]+)\*\*/g,'<b>$1</b>').replace(/(^|[^\w*])\*(\S(?:[^*\n]*\S)?)\*(?![\w*])/g,'$1<i>$2</i>').replace(/\n/g,'<br>');
const cls=c=>{c=String(c).trim();return /^(I|1)$/.test(c)?'k1':/^(IIa|2a)$/i.test(c)?'k2a':/^(IIb|2b)$/i.test(c)?'k2b':/^(III|3)/i.test(c)?'k3':'k0'};
const recs=a=>(a||[]).map(r=>`<div class="rec">${r.cls?`<p class="b ${cls(r.cls)}">Class ${esc(r.cls)}${r.loe?' · LOE '+esc(r.loe):''}</p>`:''}<p dir="auto">${md(r.text)}</p></div>`).join('');
const why=s=>`${s.head?`<p class="hd" dir="auto">${s.correct.length?s.correct.map(i=>L[i]).join(', ')+'. ':''}${md(s.head)}</p>`:''}${s.why?`<p dir="auto">${md(s.why)}</p>`:''}${recs(s.recs)}${s.src?`<p class="src" dir="auto">${md(s.src)}</p>`:''}`;
const typed=q=>q?.type==='cloud'||q?.type==='text'; // students write instead of choosing
// word cloud: the most frequent word in the middle, the others around it, larger when more students wrote it
function cloud(box,words,big=1){box.innerHTML='<div class="wc">'+words.map((w,i)=>`<span class="w${i%4}" dir="auto" ${w.k?`data-k="${esc(w.k)}"`:''}>${esc(w.t)}${w.k?'<button aria-label="Hide this word" title="Hide">✕</button>':''}</span>`).join('')+'</div>';
  const W=box.clientWidth,H=box.clientHeight,c=box.firstChild,hi=words[0]?.n||1,lo=words.at(-1)?.n||1,done=[];if(!W||!words.length)return;let x0=0,x1=0,y0=0,y1=0;const ar=Math.max(.6,Math.min(3,W/H));
  [...c.children].forEach((e,i)=>{e.style.fontSize=(hi===lo?34:20+44*Math.pow((words[i].n-lo)/(hi-lo),.75))*big+'px';e.style.fontWeight=words[i].n===hi||hi===lo?600:400;const w=e.offsetWidth+14*big,h=e.offsetHeight+4*big;
    for(let a=0;a<4000;a++){const t=a*.21,r=2.1*t*big,x=Math.cos(t)*r*ar-w/2,y=Math.sin(t)*r-h/2;if(done.some(d=>x<d[0]+d[2]&&x+w>d[0]&&y<d[1]+d[3]&&y+h>d[1]))continue;done.push([x,y,w,h]);x0=Math.min(x0,x);x1=Math.max(x1,x+w);y0=Math.min(y0,y);y1=Math.max(y1,y+h);e.style.left=x+7*big+'px';e.style.top=y+'px';break}});
  const z=Math.min(W/(x1-x0),H/(y1-y0),2.4*big);c.style.transform=`translate(${W/2-z*(x0+x1)/2}px,${H/2-z*(y0+y1)/2}px) scale(${z})`}
const mmss=ms=>{const s=Math.ceil(ms/1000);return s>=60?Math.floor(s/60)+':'+String(s%60).padStart(2,'0'):String(s)};
function qrSvg(u){const q=qrcode(0,'M');q.addData(u);q.make();const n=q.getModuleCount();let d='';for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))d+=`M${c+4} ${r+4}h1v1h-1z`;
  return `<svg viewBox="0 0 ${n+8} ${n+8}" role="img" aria-label="QR code to join the quiz" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${n+8}v${n+8}H0z"/><path d="${d}"/></svg>`}
