'use strict';
// The presenter's slides inside the app: a PDF drawn page by page, sharp at any size. Used by the presenter screen and the editor.
const Deck=(()=>{
let lib,doc=null,key='',size=null;const kept=new Map();
const load=async()=>{if(!lib){lib=await import('/app/pdf.min.mjs');lib.GlobalWorkerOptions.workerSrc='/app/pdf.worker.min.mjs'}return lib};
async function openData(data,k){await load();await close();doc=await lib.getDocument({data,isEvalSupported:false,enableXfa:false}).promise;key=k;return doc}
async function close(){kept.clear();size=null;const d=doc;doc=null;key='';await d?.destroy().catch(()=>{})}
async function open(id,v,headers){const k=id+'/'+v;if(key===k&&doc)return doc;const r=await fetch('/api/deck/'+id,{headers});if(!r.ok)throw Error('no slides');return openData(new Uint8Array(await r.arrayBuffer()),k)}
// draws one page into a canvas that fits the box; the pages on both sides are prepared so that the next one appears at once
async function page(n,w,h,ratio,one){const d=doc,z=w+'x'+h;if(size!==z){size=z;kept.clear()}
  const make=async m=>{const p=await d.getPage(m),v=p.getViewport({scale:1}),k=Math.min(w/v.width,h/v.height),q=Math.min(ratio,3200/(v.width*k)),t=p.getViewport({scale:k*q}),c=document.createElement('canvas');c.width=Math.round(t.width);c.height=Math.round(t.height);c.style.width=Math.round(v.width*k)+'px';c.style.height=Math.round(v.height*k)+'px';await p.render({canvasContext:c.getContext('2d',{alpha:false}),viewport:t}).promise;return c};
  const get=m=>{let c=kept.get(m);if(!c){c=make(m);kept.set(m,c);c.catch(()=>kept.delete(m));for(const x of kept.keys())if(Math.abs(x-n)>2)kept.delete(x)}return c};
  const c=await get(n);if(!one)for(const m of [n+1,n-1])if(m>=1&&m<=d.numPages)get(m).catch(()=>{});return c}
// quiz links that the slides already carry: slide number -> question
async function links(d=doc){const o={};for(let n=1;n<=d.numPages;n++)for(const a of await (await d.getPage(n)).getAnnotations()){const m=/\/host#q=([a-z0-9-]+)\/([a-z0-9-]+)$/.exec(a.url||a.unsafeUrl||'');if(m&&!o[n])o[n]={set:m[1],q:m[2]}}return o}
// the text of every slide as lines with their place, for finding questions
async function text(d=doc){const out=[];for(let n=1;n<=d.numPages;n++){const p=await d.getPage(n),v=p.getViewport({scale:1}),c=await p.getTextContent(),a=[];
  for(const i of c.items){if(!i.str.trim())continue;const h=Math.hypot(i.transform[2],i.transform[3])||i.height,[x,y]=v.convertToViewportPoint(i.transform[4],i.transform[5]);if(Math.abs(i.transform[1])>.2*h)continue;a.push({t:i.str,x,y:y-h,r:x+i.width,h,rtl:i.dir==='rtl'})}
  a.sort((p,q)=>(q.h>p.h*1.2)-(p.h>q.h*1.2)||p.y-q.y||p.x-q.x);const lines=[];for(const i of a){const l=lines.find(l=>i.h<l.h*.8&&i.y+i.h/2>l.y-l.h*.2&&i.y+i.h/2<l.y+l.h*1.3&&i.x-l.r<l.h*.25&&l.x-i.r<l.h*.25)||lines.find(l=>Math.abs(l.y+l.h-i.y-i.h)<Math.min(l.h,i.h)*.45&&Math.abs(l.h-i.h)<l.h*.3&&i.x-l.r<l.h*.9&&l.x-i.r<l.h*.9);if(l){l.p.push(i);l.x=Math.min(l.x,i.x);l.r=Math.max(l.r,i.r);l.y=Math.min(l.y,i.y)}else lines.push({p:[i],x:i.x,r:i.r,y:i.y,h:i.h})}
  for(let k=0;k<lines.length;k++)for(let m=0;m<lines.length;m++){const l=lines[k],o=lines[m];if(m!==k&&o.x>=l.r-1&&o.x-l.r<l.h*.7&&Math.abs(l.h-o.h)<l.h*.3&&Math.abs(l.p[0].y+l.p[0].h-o.p[0].y-o.p[0].h)<l.h*.3){l.p.push(...o.p);l.r=o.r;lines.splice(m,1);k=-1;break}} // parts on both sides of a small letter
  out.push({w:v.width,h:v.height,lines:lines.map(l=>{const rtl=l.p.filter(i=>/[\u0600-\u06ff]/.test(i.t)).length*2>=l.p.length;l.p.sort((a,b)=>rtl?b.x-a.x:a.x-b.x);let t='',e=null;for(const i of l.p){const g=e==null?0:rtl?e.x-i.r:i.x-e.r;t+=(e&&g>l.h*.12&&!/\s$/.test(t)&&!/^\s/.test(i.t)?' ':'')+i.t;e=i}// PDF files store the Arabic letter pair lam-alef in the wrong order after the article
    t=t.replace(/(^|[^\u0621-\u064a])([وفبكل]?)ا([أإآا])ل(?=[\u0621-\u064a])/g,'$1$2ال$3');return{t:t.replace(/\s+/g,' ').trim(),x:l.x,r:l.r,y:l.y,h:l.h}})})}return out}
// When a presentation is replaced: finds where each slide went. Contents decide first (words, then the picture); the number decides between equal slides and for a slide whose contents changed.
// a, b: words of the old and new slides. need: old slides that carry a question. pic(i,j): how much two slides look alike, 0 to 1. Returns old index -> {to, sure}
async function match(a,b,need,pic){const N=a.length+b.length,df=new Map();for(const p of [...a,...b])for(const w of new Set(p))df.set(w,(df.get(w)||0)+1);const wt=w=>Math.log(1+N/df.get(w));
  const bag=p=>{const m=new Map();let t=0;for(const w of p){m.set(w,(m.get(w)||0)+1);t+=wt(w)}return{m,t,n:p.length}},A=a.map(bag),B=b.map(bag);
  const same=(x,y)=>{if(!x.n&&!y.n)return 1;let c=0;for(const [w,k] of x.m)c+=Math.min(k,y.m.get(w)||0)*wt(w);return 2*c/(x.t+y.t)};
  const pairs=[];for(let i=0;i<A.length;i++){let c=B.map((y,j)=>({i,j,s:same(A[i],y)})).filter(x=>x.s>=.6);const top=Math.max(0,...c.map(x=>x.s));
    if(c.length&&(A[i].n<4||c.filter(x=>x.s>top-.05).length>1)){for(const x of c)if(A[i].n<4||x.s>top-.05)x.s*=await pic(i,x.j);c=c.filter(x=>x.s>=.6)}
    const best=Math.max(0,...c.map(x=>x.s));for(const x of c)x.only=c.filter(y=>y.s>best-.02).length===1&&x.s===best;pairs.push(...c)}
  const to=new Map(),used=new Set(),put=x=>{to.set(x.i,x.j);used.add(x.j)};
  const near=i=>{for(let d=1;d<A.length;d++)for(const k of [i-d,i+d])if(to.has(k))return to.get(k)+i-k;return i}; // the number, corrected by the slides around it
  const free=x=>!to.has(x.i)&&!used.has(x.j);
  for(const x of pairs.filter(x=>x.only).sort((x,y)=>y.s-x.s))if(free(x))put(x);
  const rest=pairs.filter(free).map(x=>({...x,d:Math.abs(near(x.i)-x.j),q:need.has(x.i)?0:1})).sort((x,y)=>Math.round((y.s-x.s)*50)||x.d-y.d||x.q-y.q||x.i-y.i);for(const x of rest)if(free(x))put(x);
  const out=new Map();for(const i of [...need].sort((x,y)=>x-y)){if(to.has(i)){out.set(i,{to:to.get(i),sure:true});continue}const j=near(i);if(j>=0&&j<B.length&&!used.has(j)){used.add(j);out.set(i,{to:j,sure:false})}}
  return out}
// old and new PDF, and the links of the old one -> the links of the new one, and what the user should look at
async function follow(oldPdf,newPdf,old){await load();const get=data=>lib.getDocument({data,isEvalSupported:false,enableXfa:false}).promise,x=await get(oldPdf);let y;try{y=await get(newPdf);
  const words=async d=>(await text(d)).map((p,n)=>p.lines.filter(l=>!/^live quiz$/i.test(l.t)).flatMap(l=>l.t.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu)||[]).filter(w=>w!==String(n+1)));
  const small=new Map(),look=(d,n)=>{const k=(d===x?'a':'b')+n;if(!small.has(k))small.set(k,(async()=>{const p=await d.getPage(n+1),v=p.getViewport({scale:1}),c=document.createElement('canvas');c.width=96;c.height=54;const t=p.getViewport({scale:Math.min(96/v.width,54/v.height)}),g=c.getContext('2d',{alpha:false,willReadFrequently:true});await p.render({canvasContext:g,viewport:t}).promise;const r=g.getImageData(0,0,96,54).data,o=new Float32Array(96*54);for(let i=0;i<o.length;i++)o[i]=r[i*4]*.3+r[i*4+1]*.59+r[i*4+2]*.11;return o})());return small.get(k)};
  const pic=async(i,j)=>{const p=await look(x,i),q=await look(y,j);let d=0;for(let k=0;k<p.length;k++)if(Math.abs(p[k]-q[k])>20)d++;return 1-Math.min(1,d/p.length*5)};
  const ks=Object.keys(old).map(k=>k-1).filter(k=>k>=0&&k<x.numPages),m=await match(await words(x),await words(y),new Set(ks),pic),o={links:{},check:[],lost:[]};
  for(const i of ks){const r=m.get(i),q=old[i+1];if(!r)o.lost.push(q);else{o.links[r.to+1]=q;if(!r.sure)o.check.push(r.to+1)}}return o}finally{await x.destroy().catch(()=>{});await y?.destroy().catch(()=>{})}}
// speaker notes of a .pptx file, in the order of its slides: [{hidden, text}]. A .pptx is a ZIP file with XML inside.
async function pptxNotes(blob){const b=new Uint8Array(await blob.arrayBuffer()),v=new DataView(b.buffer),dec=new TextDecoder(),F=new Map();let e=b.length-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw Error('not a zip');
  for(let n=v.getUint16(e+10,true),p=v.getUint32(e+16,true);n--;){const l=v.getUint16(p+28,true);F.set(dec.decode(b.subarray(p+46,p+46+l)),{m:v.getUint16(p+10,true),z:v.getUint32(p+20,true),at:v.getUint32(p+42,true)});p+=46+l+v.getUint16(p+30,true)+v.getUint16(p+32,true)}
  const xml=async n=>{const f=F.get(n);if(!f)return null;const s=f.at+30+v.getUint16(f.at+26,true)+v.getUint16(f.at+28,true);let d=b.subarray(s,s+f.z);if(f.m)d=new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());return new DOMParser().parseFromString(dec.decode(d),'application/xml')};
  const rels=async n=>{const i=n.lastIndexOf('/'),x=await xml(n.slice(0,i)+'/_rels'+n.slice(i)+'.rels');return x?[...x.getElementsByTagName('Relationship')].map(r=>({id:r.getAttribute('Id'),type:r.getAttribute('Type'),to:new URL(r.getAttribute('Target'),'http://x/'+n).pathname.slice(1)})):[]};
  const M='ppt/presentation.xml',P=await xml(M);if(!P)throw Error('not a presentation');const R=await rels(M),out=[];
  for(const s of P.getElementsByTagName('p:sldId')){const f=R.find(r=>r.id===s.getAttribute('r:id'))?.to,x=f&&await xml(f);if(!x)continue;const nf=(await rels(f)).find(r=>r.type.endsWith('/notesSlide'))?.to,n=nf&&await xml(nf);let text='';
    if(n)for(const h of n.getElementsByTagName('p:sp'))if(h.getElementsByTagName('p:ph')[0]?.getAttribute('type')==='body')text=[...h.getElementsByTagName('a:p')].map(p=>[...p.getElementsByTagName('*')].map(t=>t.nodeName==='a:t'?t.textContent:t.nodeName==='a:br'?'\n':'').join('')).join('\n').trim();
    out.push({hidden:x.documentElement.getAttribute('show')==='0',text})}return out}
// a PDF can hold the hidden slides or leave them out: notes are used only if the numbers fit. Returns slide number -> note, or null
const notesFor=(a,n)=>{const l=a.length===n?a:a.filter(x=>!x.hidden);return l.length===n?Object.fromEntries(l.map((x,i)=>[i+1,String(x.text||'').trim()]).filter(x=>x[1])):null};
return{pptxNotes,notesFor,open,openData,close,page,links,text,match,follow,get n(){return doc?.numPages||0},get key(){return key}}})();
