'use strict';
// Finds questions written on slides. Input: one list of text lines per slide {t,x,y,r,h} (y grows downwards). Output: questions for the user to check.
// It needs choices that are marked A B C, a b c, 1 2 3 or أ ب ج. It never guesses an answer: it takes one only when the slide states it.
const readQuestions=(()=>{
const SETS=['ABCDEFGH','abcdefgh','12345678','أبجدهوزح'],norm=c=>c==='ا'||c==='إ'?'أ':c==='ھ'?'ه':c,AR=/[\u0600-\u06ff]/;
const mark=t=>{let m=/^[([]?([A-Ha-h1-8\u0661-\u0668]|[أاإبجدهوزح]ـ?)\s?[.):\]،\-–ـ]\s*(.*)$/.exec(t);if(!m){m=/^([A-Ha-h1-8]|[أبجدهوزح])$/.exec(t)||/^([A-H])\s{1,}(\S.*)$/.exec(t);if(m&&m[1]==='A'&&m[2]&&/^[a-z\d]/.test(m[2]))return null}if(!m)return null;let c=norm(m[1].replace('ـ',''));if(c>='\u0661'&&c<='\u0668')c=String(c.charCodeAt(0)-0x660);for(const s of SETS)if(s.includes(c))return{s,i:s.indexOf(c),t:(m[2]||'').trim()};return null};
const TICK=/^[*✓✔☑√]\s*|\s*[*✓✔☑√]$/,TAG=/^\(?\s*(correct( answer)?|right answer|الإجابة الصحيحة|صحيح|الصحيحة)\s*[)!.]?$/i,ANS=/^(?:the\s+)?(?:correct\s+)?(?:answer|ans|key|الإجابة الصحيحة|الاجابة الصحيحة|الإجابة|الاجابة|الجواب)\s*(?:is|هي|هو)?\s*[:=\-–]?\s*[([]?([A-Ha-h1-8]|[أاإبجدهوزح])(?=$|[\s.):\]،,\-–])[.):\]،]?\s*(.*)$/i,WHY=/^(explanation|rationale|why|الشرح|التعليل|التفسير)\s*[:\-–]?\s*/i;
const join=a=>a.map(l=>l.t).join(' ').replace(/\s+/g,' ').trim();
// a paragraph per column, from top to bottom
function flow(ls){const cols=[];for(const l of [...ls].sort((a,b)=>a.y-b.y)){const c=cols.find(c=>l.x<c.r&&l.r>c.x);if(c){c.l.push(l);c.x=Math.min(c.x,l.x);c.r=Math.max(c.r,l.r)}else cols.push({x:l.x,r:l.r,l:[l]})}return cols}
function one(raw,n,W,H){const lines=raw.filter(l=>l.t.trim()&&!/live quiz$/i.test(l.t.trim())).map(l=>({...l,t:l.t.trim()}));if(lines.length<3)return null;
  const marks=lines.map((l,k)=>{const star=TICK.test(l.t),m=mark(l.t.replace(TICK,''));return m&&{...m,k,l,star}}).filter(Boolean);
  let best=null;for(const a of marks.filter(m=>m.i===0)){const seq=[a];for(;;){const p=seq.at(-1),o=marks.filter(m=>m.s===a.s&&m.i===p.i+1&&!seq.includes(m)&&(Math.abs(m.l.x-a.l.x)<W*.04||Math.abs(m.l.r-a.l.r)<W*.04||Math.abs(m.l.y-p.l.y)<p.l.h||seq.some(s=>Math.abs(m.l.x-s.l.x)<W*.04))&&(m.l.y>p.l.y-H*.35)).sort((x,y)=>Math.abs(x.l.y-p.l.y)+Math.abs(x.l.x-p.l.x)*.2-Math.abs(y.l.y-p.l.y)-Math.abs(y.l.x-p.l.x)*.2)[0];if(!o)break;seq.push(o)}if(seq.length>1&&(!best||seq.length>best.length))best=seq}
  if(!best)return null;const used=new Set(best.map(m=>m.k));let sure=false;const opts=best.map(()=>[]);best.forEach((m,i)=>{if(m.t)opts[i].push(m.t)});let correct=best.findIndex(m=>m.star);sure=correct>=0;
  const col=best[0].l,rtl=AR.test(join(lines)),two=best.some(m=>Math.abs(m.l.x-col.x)>W*.12&&best.some(o=>o!==m&&Math.abs(o.l.y-m.l.y)<o.l.h));
  const row=(l,m)=>Math.abs((l.y+l.h/2)-(m.l.y+m.l.h/2))<Math.max(l.h,m.l.h)*.75;
  const ys=best.map(m=>m.l.y),first=Math.min(...ys),last=Math.max(...ys),gap=best.length>1&&!two?(last-first)/(best.length-1):col.h*2.2;
  // text beside a mark that stands alone, and the word "Correct" beside a choice
  lines.forEach((l,k)=>{if(used.has(k))return;const at=best.map((m,i)=>({m,i})).filter(({m})=>row(l,m)&&(rtl?l.x<m.l.r:l.r>m.l.x)).sort((a,b)=>Math.abs(a.m.l.x-l.x)-Math.abs(b.m.l.x-l.x))[0];if(!at)return;if(TAG.test(l.t)||/^[*✓✔☑√]$/.test(l.t)){correct=at.i;sure=true;used.add(k)}else if(!at.m.t&&(rtl||l.x>at.m.l.x)&&Math.abs(l.x-at.m.l.r)<W*.12){opts[at.i].push(l.t);used.add(k)}});
  // a choice that continues on the next line
  // two or three lines centred on a mark that stands alone
  best.forEach((m,i)=>{if(m.t)return;const c=m.l.y+m.l.h/2,near=lines.map((l,k)=>({l,k})).filter(({l,k})=>!used.has(k)&&!mark(l.t)&&!TAG.test(l.t)&&(rtl?m.l.x-l.r>-2&&m.l.x-l.r<W*.09:l.x-m.l.r>-2&&l.x-m.l.r<W*.09)&&Math.abs(l.y+l.h/2-c)<gap*.52&&l.h<m.l.h*1.5&&l.h>m.l.h*.6);const all=[...near.map(n=>n.l),...lines.filter((l,k)=>used.has(k)&&opts[i].includes(l.t)&&row(l,m))].sort((a,b)=>a.y-b.y);if(near.length){opts[i]=all.map(l=>l.t);near.forEach(n=>used.add(n.k))}});
  best.forEach((m,i)=>{let end=m.l.y+m.l.h,h=m.l.h;for(;;){const next=best.filter(o=>o!==m&&o.l.y>m.l.y+h*.5&&Math.abs(o.l.x-m.l.x)<W*.12).reduce((a,o)=>Math.min(a,o.l.y),Infinity),k=lines.findIndex((l,k)=>!used.has(k)&&l.y>m.l.y+h*.4&&l.y-end<h*.75&&l.y<Math.min(next-h*.2,m.l.y+gap*1.02)&&Math.abs(l.h-h)<h*.35&&(rtl?Math.abs(l.r-m.l.r)<W*.09:l.x>=m.l.x-2&&l.x-m.l.x<W*.09)&&!mark(l.t)&&!ANS.test(l.t)&&!WHY.test(l.t));if(k<0)break;opts[i].push(lines[k].t);used.add(k);end=lines[k].y+lines[k].h}});
  const O=opts.map(a=>a.join(' ').replace(TICK,'').trim());if(O.some(o=>!o||o.length>400))return null;
  let head='',why=[];const bottom=Math.max(last+col.h,...lines.filter((l,k)=>used.has(k)).map(l=>l.y+l.h));
  lines.forEach((l,k)=>{if(used.has(k))return;const a=ANS.exec(l.t);if(a){const m=mark(a[1]);if(m&&m.i<O.length){correct=m.i;sure=true;head=head||a[2].trim();used.add(k)}return}const m=mark(l.t);if(m&&l.y>last+col.h&&m.s===best[0].s&&m.i<O.length&&m.t&&!head){correct=correct<0?m.i:correct;if(correct===m.i){head=m.t;used.add(k)}}});
  const left=lines.filter((l,k)=>!used.has(k)),big=Math.max(...left.map(l=>l.h),0),foot=l=>l.y>H*.93||(l.h<col.h*.62&&l.y>H*.88)||/^(\d{1,3}|live quiz)$/i.test(l.t);
  const title=left.filter(l=>l.h>=big*.93&&l.h>col.h*1.15&&l.y<first&&l.y<H*.4),body=left.filter(l=>!title.includes(l)&&!foot(l));
  why=body.filter(l=>l.y>=bottom-col.h*.2&&(correct>=0||WHY.test(l.t)||head));const before=body.filter(l=>!why.includes(l)&&(l.y<bottom||correct<0));
  const text=flow(before).map(c=>join(c.l)).filter(Boolean).sort((a,b)=>b.length-a.length).filter((t,i)=>!i||t.length>12||/[?؟]$/.test(t)).join('\n').trim();
  let stem=text,ask='';const m=/(?:^|(?<=[.!?؟:\n]\s*))([^.!?؟\n]*[?؟])\s*$/.exec(text)||/(?:^|(?<=[.!?؟]\s+))([^.!?؟\n]*[?؟])/.exec(text);if(m){ask=m[1].trim();stem=(text.slice(0,m.index)+text.slice(m.index+m[0].length)).trim()}
  let T=join(title).replace(/^(case|question|q|سؤال|السؤال|حالة|الحالة)\s*\d*\s*[.:\-–]\s*/i,'');if(!ask&&/[?؟]$/.test(T)){ask=T;T=''}
  // a numbered list is a question only if something on the slide asks
  if(!ask&&(best[0].s===SETS[2]||!sure))return null;if(O.filter(o=>/[?؟]/.test(o)).length>1||(O.length>2&&O.some(o=>/[?؟]\s/.test(o))))return null;if(!T&&!stem&&!ask)return null;
  return{slide:n,title:T.slice(0,160),stem:stem.slice(0,3000),ask:ask.slice(0,400),opts:O.slice(0,8),correct:correct>=0?[correct]:[],head:head.slice(0,300),why:why.map(l=>l.t.replace(WHY,'')).join(' ').slice(0,3000)}}
const same=(a,b)=>a.opts.length===b.opts.length&&a.opts.every((o,i)=>o.replace(/\W/g,'')===b.opts[i].replace(/\W/g,'')&&o.length===b.opts[i].length);
return pages=>{const out=[];pages.forEach((p,i)=>{let q=null;try{q=one(p.lines,i+1,p.w,p.h)}catch(e){console.warn('slide',i+1,e)}const o=out.at(-1);
    if(q&&o&&i+1-o.last<=2&&same(o,q)){o.last=i+1;if(!o.correct.length)o.correct=q.correct;o.head||=q.head;o.why||=q.why;return} // the same question again, with its answer
    if(q){q.last=i+1;return out.push(q)}
    if(o&&!o.correct.length&&o.last===i)for(const l of p.lines){const a=ANS.exec(l.t.trim()),m=a&&mark(a[1]);if(m&&m.i<o.opts.length){o.correct=[m.i];o.head||=a[2].trim();const rest=p.lines.filter(x=>x!==l&&x.y>l.y&&x.y<p.h*.93);o.why||=join(rest);break}}});return out}})();
if(typeof module!=='undefined')module.exports=readQuestions;
