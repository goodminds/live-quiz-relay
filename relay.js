// Live quiz relay. Runs on a web host such as Render and gives the quiz one fixed internet address.
// It stores nothing: it passes requests between the students' phones and the presenter's computer, phone or tablet.
// The folder "app" is the phone and tablet version. Open it at /app/ and add it to the home screen.
'use strict';
const http=require('http'),crypto=require('crypto'),fs=require('fs'),path=require('path');
const APPDIR=path.join(__dirname,'app'),APP=new Map(),TYPE={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',mjs:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',json:'application/json; charset=utf-8',webmanifest:'application/manifest+json',png:'image/png',webp:'image/webp',mp4:'video/mp4',woff2:'font/woff2',txt:'text/plain; charset=utf-8'};
try{for(const f of fs.readdirSync(APPDIR))APP.set('/app/'+f,{t:TYPE[f.split('.').pop()]||'application/octet-stream',b:fs.readFileSync(path.join(APPDIR,f))});APP.set('/app/',APP.get('/app/app.html'))}catch{}
const CSP="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self' blob: https:; worker-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'";
const KEY=process.env.RELAY_KEY||'';if(KEY.length<16){console.error('Set RELAY_KEY (copy it from the quiz: Settings).');process.exit(1)}
const hash=x=>crypto.createHash('sha256').update(String(x||'')).digest(),isKey=k=>crypto.timingSafeEqual(hash(k),hash(KEY));
let V='',seen=0,n=0;const queue=[],pending=new Map(),pulls=new Set(),cache=new Map();let bytes=0;
const online=()=>Date.now()-seen<35000;
const body=(q,max)=>new Promise((ok,no)=>{const a=[];let l=0;q.on('data',d=>{l+=d.length;if(l>max){no(new Error('large'));q.pause()}else a.push(d)});q.on('end',()=>ok(Buffer.concat(a)));q.on('error',no)});
const send=(r,c,t,b)=>{if(r.headersSent||r.destroyed)return;r.writeHead(c,{'content-type':t,'cache-control':'no-store','x-content-type-options':'nosniff'});r.end(b)};
const WAIT='<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="5"><title>Live Quiz PRO</title><body style="font:20px/1.5 system-ui;margin:0;min-height:90vh;display:grid;place-content:center;padding:24px;text-align:center;color:#1C232B"><h1 style="font-size:28px">The quiz has not started yet</h1><p>Keep this page open. It will connect when the presenter starts.</p>';
// Phones wait here for news instead of asking every second. With 500 phones that saves most of the work of a small web host.
const waiting=new Set();let wakeT;function wake(){if(wakeT||!waiting.size)return;wakeT=setTimeout(()=>{wakeT=null;let k=0;for(const w of waiting){if(w.v===V)continue;w.go();if(++k>=100)break}if(k)wake()},k0())}
let lastWake=0;const k0=()=>{const d=Date.now()-lastWake<100?80:0;lastWake=Date.now()+d;return d};
const news=(v,r)=>new Promise(ok=>{const w={v,go:()=>{clearTimeout(t);waiting.delete(w);ok()}},t=setTimeout(w.go,10000+Math.random()*3000);waiting.add(w);r.on('close',w.go)});
let flushT;function deliver(){if(flushT||!queue.length||!pulls.size)return;flushT=setTimeout(()=>{flushT=null;const p=pulls.values().next().value;if(!p||!queue.length)return;pulls.delete(p);p(queue.splice(0,200));deliver()},8)}
const AGAIN=/^\/api\/(answer|vote)$/; // the same answer or vote twice changes nothing, so a lost one may be sent again
function ask(m,u,b,ms=15000){return new Promise((ok,no)=>{if(pending.size>4000)return no(new Error('busy'));const i=++n,t=setTimeout(()=>{pending.delete(i);clearTimeout(re);no(new Error('timeout'))},ms),re=(m==='GET'||AGAIN.test(u))&&ms<20000?setTimeout(()=>{if(pending.has(i)&&!queue.some(x=>x.i===i)){queue.push({i,m,u,b});deliver()}},m==='GET'?5000:3000):0;pending.set(i,x=>{clearTimeout(t);clearTimeout(re);pending.delete(i);ok(x)});queue.push({i,m,u,b});deliver()})}
const reply=(res,x)=>{if(res.headersSent||res.destroyed)return;res.writeHead(x.c,{...x.h,'content-length':x.b.length});res.end(x.b)};
const server=http.createServer(async(q,r)=>{try{
  const u=new URL(q.url,'http://x'),P=u.pathname;
  if(P==='/app'){r.writeHead(302,{location:'/app/'});return r.end()}
  if(P.startsWith('/app/')){const f=APP.get(P);if(!f||(q.method!=='GET'&&q.method!=='HEAD'))return send(r,404,'text/plain','not found');r.writeHead(200,{'content-type':f.t,'content-length':f.b.length,'cache-control':'no-cache','x-content-type-options':'nosniff','referrer-policy':'no-referrer','content-security-policy':CSP});return r.end(q.method==='HEAD'?undefined:f.b)}
  if(P.startsWith('/_')){r.setHeader('access-control-allow-origin','*');r.setHeader('access-control-allow-headers','content-type,x-relay-key');r.setHeader('access-control-max-age','86400');if(q.method==='OPTIONS'){r.writeHead(204);return r.end()}} // the Android app calls these; the key protects them
  if(P==='/_ok')return send(r,200,'text/plain','ok');
  if(P==='/_pull'||P==='/_push'){if(q.method!=='POST'||!isKey(q.headers['x-relay-key']))return send(r,403,'text/plain','key');seen=Date.now();const b=JSON.parse((await body(q,40e6)).toString()||'{}');if(typeof b.v==='string'&&b.v!==V){if(b.v.slice(0,24)!==V.slice(0,24)){cache.clear();bytes=0}V=b.v;wake()}
    if(P==='/_push'){for(const x of b.res||[])pending.get(x.i)?.({c:x.c,h:x.h,b:Buffer.from(x.b||'','base64')});return send(r,200,'text/plain','ok')}
    const done=a=>{clearTimeout(t);pulls.delete(done);if(r.destroyed){queue.unshift(...a);return deliver()}send(r,200,'application/json',JSON.stringify(a))},t=setTimeout(()=>done([]),20000);pulls.add(done);r.on('close',()=>{if(pulls.delete(done))clearTimeout(t)});return deliver()}
  if(P.startsWith('/_'))return send(r,404,'text/plain','not found');
  if(!online())return P.startsWith('/api/')?send(r,503,'application/json','{"error":"offline"}'):send(r,P==='/'?200:503,'text/html; charset=utf-8',WAIT);
  if(P==='/api/state'&&V&&u.searchParams.get('v')===V){if(u.searchParams.get('w'))r.setHeader('x-news','1');if(u.searchParams.get('w')&&waiting.size<3000)await news(V,r);if(r.destroyed)return;if(u.searchParams.get('v')===V){r.writeHead(204,{'cache-control':'no-store'});return r.end()}} // nothing new: no need to disturb the presenter's computer
  if(P==='/api/state'&&u.searchParams.get('w'))r.setHeader('x-news','1'); // tells the page that it may ask again at once: the relay holds the question until there is news
  if(q.method!=='GET'&&q.method!=='POST')return send(r,405,'text/plain','method');
  const path=P+u.search;if(path.length>600)return send(r,414,'text/plain','long');
  if(q.method==='GET'&&!P.startsWith('/api/')){let c=cache.get(P);if(!c||c.until<Date.now()){if(c){bytes-=c.n;cache.delete(P)}const pdf=P.startsWith('/slides/'),k={until:Date.now()+(pdf?150000:30000),n:0,p:ask('GET',P,undefined,pdf?90000:15000)},drop=()=>{if(cache.get(P)===k){cache.delete(P);bytes-=k.n}};c=k;if(cache.size<400&&bytes<60e6)cache.set(P,k);k.p.then(x=>{if(cache.get(P)!==k)return;k.n=x.b.length;bytes+=k.n;if(x.c!==200)drop()},drop)}return reply(r,await c.p)}
  const b=q.method==='POST'?(await body(q,4000)).toString():undefined;reply(r,await ask(q.method,path,b))
}catch(e){if(q.method==='GET'&&q.url.split('?')[0]==='/')return send(r,200,'text/html; charset=utf-8',WAIT.replace('The quiz has not started yet','Connecting to the quiz'));send(r,e.message==='large'?413:504,'application/json','{"error":"try again"}')}});
server.keepAliveTimeout=120000;server.headersTimeout=125000; // the host reuses its connections: closing them after 5 seconds, as is standard, loses a request now and then
server.listen(+process.env.PORT||10000,'0.0.0.0',4096,()=>console.log('Relay is running'));
