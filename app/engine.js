'use strict';
// Runs the quiz program (server.js, unchanged) inside a page on a phone or tablet. It supplies the few Node.js parts the program uses.
// Files are kept in the browser's own database on this device.
const Engine=(()=>{
const enc=new TextEncoder(),dec=new TextDecoder(),l1=b=>{let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode.apply(null,Uint8Array.prototype.slice.call(b,i,i+8192));return s};
class Buffer extends Uint8Array{
  static from(x,e){if(typeof x!=='string')return new Buffer(ArrayBuffer.isView(x)?x:x.byteLength!=null?new Uint8Array(x):x);if(e==='base64'){const s=atob(x),b=new Buffer(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b}if(e==='hex')return new Buffer((x.match(/../g)||[]).map(h=>parseInt(h,16)));return new Buffer(enc.encode(x))}
  static concat(a){const b=new Buffer(a.reduce((n,x)=>n+x.length,0));let i=0;for(const x of a){b.set(x,i);i+=x.length}return b}
  toString(e){return e==='hex'?Array.prototype.map.call(this,x=>x.toString(16).padStart(2,'0')).join(''):e==='base64'?btoa(l1(this)):e==='latin1'?l1(this):dec.decode(this)}}
const K=new Uint32Array(64),H0=new Uint32Array(8);{let n=2,i=0;const p=x=>{for(let k=2;k*k<=x;k++)if(x%k===0)return false;return true},f=x=>(x-Math.floor(x))*4294967296;while(i<64){if(p(n)){if(i<8)H0[i]=f(Math.sqrt(n));K[i++]=f(Math.cbrt(n))}n++}}
function sha256(m){const l=m.length,n=((l+9+63)>>6)<<6,tail=new Uint8Array(n-(l>>6<<6)),full=l>>6,h=H0.slice(),w=new Uint32Array(64);tail.set(m.subarray(full<<6));tail[l&63]=128;const dv=new DataView(tail.buffer);dv.setUint32(tail.length-8,Math.floor(l/536870912));dv.setUint32(tail.length-4,l<<3);
  const run=(b,o)=>{for(let i=0;i<16;i++)w[i]=b[o+i*4]<<24|b[o+i*4+1]<<16|b[o+i*4+2]<<8|b[o+i*4+3];for(let i=16;i<64;i++){const x=w[i-15],y=w[i-2];w[i]=w[i-16]+((x>>>7|x<<25)^(x>>>18|x<<14)^x>>>3)+w[i-7]+((y>>>17|y<<15)^(y>>>19|y<<13)^y>>>10)}
    let [a,c,d,e,f,g,j,k]=h;for(let i=0;i<64;i++){const t=k+((f>>>6|f<<26)^(f>>>11|f<<21)^(f>>>25|f<<7))+(f&g^~f&j)+K[i]+w[i]|0,u=((a>>>2|a<<30)^(a>>>13|a<<19)^(a>>>22|a<<10))+(a&c^a&d^c&d)|0;k=j;j=g;g=f;f=e+t|0;e=d;d=c;c=a;a=t+u|0}h[0]+=a;h[1]+=c;h[2]+=d;h[3]+=e;h[4]+=f;h[5]+=g;h[6]+=j;h[7]+=k};
  for(let i=0;i<full;i++)run(m,i<<6);for(let i=0;i<tail.length;i+=64)run(tail,i);const o=new Buffer(32),v=new DataView(o.buffer);h.forEach((x,i)=>v.setUint32(i*4,x));return o}
const bytes=x=>typeof x==='string'?Buffer.from(x):x;

/* files in memory, copied to IndexedDB */
const F=new Map();let db,todo=new Map(),busy=null;
const openDb=()=>new Promise((ok,no)=>{const r=indexedDB.open('live-quiz-pro',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function sync(){if(busy)return busy;busy=(async()=>{while(todo.size&&db){const a=[...todo];todo.clear();await new Promise(ok=>{const t=db.transaction('f','readwrite'),s=t.objectStore('f');for(const [k,v] of a)v?s.put(new Uint8Array(v),k):s.delete(k);t.oncomplete=ok;t.onerror=t.onabort=()=>{for(const [k,v] of a)if(!todo.has(k))todo.set(k,v);Engine.full=true;setTimeout(ok,3000)}})}})();try{await busy}finally{busy=null}}
let q;const put=(k,v)=>{if(v)F.set(k,v);else F.delete(k);if(!k.endsWith('.tmp')){todo.set(k,v||null);clearTimeout(q);q=setTimeout(sync,150)}};
const missing=p=>Object.assign(Error('ENOENT '+p),{code:'ENOENT'}),need=p=>{const b=F.get(p);if(!b)throw missing(p);return b};
let spawn=null; // Android: starts Cloudflare's program, which is part of the app
let PUB='/prog/public/',base='/app/',names=[];const fixed=new Map();
const fs={mkdirSync(){},existsSync:p=>F.has(p)||p==='/prog/bin/cloudflared'&&!!spawn,writeFileSync(p,d){put(p,bytes(d))},renameSync(a,b){const x=need(a);put(b,x);put(a)},copyFileSync(a,b){put(b,need(a))},readFileSync(p,e){const b=need(p);return e?b.toString('utf8'):b},rmSync(p){if(F.has(p))put(p)},
  readdirSync(d){d=d.replace(/\/$/,'')+'/';if(d===PUB)return names;return [...new Set([...F.keys()].filter(k=>k.startsWith(d)).map(k=>k.slice(d.length)).filter(k=>!k.includes('/')))]},
  stat(p,cb){const done=b=>cb(null,{isFile:()=>true,size:b.length});if(p.startsWith(PUB)){if(fixed.has(p))return done(fixed.get(p));real(base+p.slice(PUB.length)).then(async r=>{if(!r.ok)throw 0;const b=Buffer.from(await r.arrayBuffer());fixed.set(p,b);done(b)}).catch(()=>cb(missing(p)))}else F.has(p)?done(F.get(p)):cb(missing(p))},
  createReadStream(p){const s={on:()=>s,pipe(r){r.end(fixed.get(p)||F.get(p))}};return s}};
const path={join:(...a)=>a.join('/').replace(/\/+/g,'/'),extname:p=>(p.match(/\.[a-z0-9]+$/i)||[''])[0]};
const crypto={randomBytes:n=>globalThis.crypto.getRandomValues(new Buffer(n)),randomUUID:()=>globalThis.crypto.randomUUID?.()||crypto.randomBytes(16).toString('hex'),createHash(){const a=[];const h={update(x){a.push(bytes(x));return h},digest(e){const r=sha256(Buffer.concat(a));return e?r.toString(e):r}};return h},timingSafeEqual:(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i])};

/* requests are answered by the program itself, without a network */
let handler=null;const real=fetch.bind(globalThis);
function dispatch(method,url,headers,body){return new Promise(ok=>{const ev={},H={},req={method,url,headers,on(e,f){ev[e]=f;if(e==='end')queueMicrotask(()=>{if(body?.length)ev.data?.(body);if(!req.off)f()});return req},pause(){req.off=true}},
  res={headersSent:false,setHeader(k,v){H[k]=v},writeHead(c,h){res.headersSent=true;res.c=c;for(const k in h)H[k]=String(h[k])},end(b){ok({status:res.c||200,headers:H,body:b==null?new Buffer(0):bytes(b)})},destroy(){ok({status:500,headers:H,body:new Buffer(0)})}};handler(req,res)})}
const http={createServer(h){handler=h;const s={on:()=>s,listen(p,a,cb){setTimeout(cb,0)}};return s},request(o,cb){const r={on:()=>r,destroy(){},end(b){dispatch(o.method,o.path,o.headers,b?bytes(b):null).then(x=>{const e={};cb({statusCode:x.status,headers:x.headers,on(k,f){e[k]=f;if(k==='end')queueMicrotask(()=>{e.data?.(x.body);f()})}})})}};return r}};

async function start(o){spawn=o.spawn||null;base=o.base;names=o.files;db=await openDb().catch(()=>null);if(db)await new Promise(ok=>{const c=db.transaction('f').objectStore('f').openCursor();c.onsuccess=()=>{const x=c.result;if(!x)return ok();F.set(x.key,new Buffer(x.value));x.continue()};c.onerror=ok});navigator.storage?.persist?.().catch(()=>{});
  if(![...F.keys()].some(k=>k.startsWith('/data/quizzes/')&&k.endsWith('.json')))for(const [n,t] of Object.entries(o.sets||{}))fs.writeFileSync('/data/quizzes/'+n,t);
  const link='/data/internet-link.json';if(!F.has(link)||o.link)fs.writeFileSync(link,JSON.stringify({mode:'wifi',url:'',key:crypto.randomBytes(18).toString('hex'),...(F.has(link)?JSON.parse(F.get(link).toString()):{}),...o.link}));
  const mods={http,fs,path,crypto,net:{},os:{networkInterfaces:()=>({net:(o.addresses?.()||[]).map(a=>({family:'IPv4',internal:false,address:a}))}),tmpdir:()=>'/tmp'},child_process:{spawn(x,a){if(!spawn||!/cloudflared$/.test(x))throw Error('no');return spawn(a)},execFileSync(){throw Error('no')}},'./package.json':{version:o.version}};
  const timer=(f,t)=>{const id=setInterval(f,t);return{unref(){},id}};
  const quiet={log(){},error:(...a)=>console.warn(...a)};
  const api=LQServer(n=>mods[n],{env:{QUIZ_DATA:'/data',PORT:String(o.port||4321)},platform:'app',on(){},exit(){}},'/prog',Buffer,timer,quiet);
  const flush=()=>{api.flush();clearTimeout(q);sync()};addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
  return{dispatch,version:api.pv,flush,Buffer,file:p=>F.get(p),key:()=>F.get('/data/presenter-key.txt').toString()}}
return{start,sha256,full:false}})();
