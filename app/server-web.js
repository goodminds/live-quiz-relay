// made from server.js by build/make-app.js
function LQServer(require,process,__dirname,Buffer,setInterval,console){
// Live quiz server. Needs only Node.js 18 or newer; there is nothing else to install.
'use strict';
const http=require('http'),net=require('net'),fs=require('fs'),os=require('os'),path=require('path'),crypto=require('crypto'),{spawn,execFileSync}=require('child_process');
const ROOT=process.env.QUIZ_DATA||__dirname,PUB=path.join(__dirname,'public'),QUIZ=path.join(ROOT,'quizzes'),MEDIA=path.join(QUIZ,'images'),RESULTS=path.join(ROOT,'results'),DECKS=path.join(QUIZ,'slides');
for(const d of [QUIZ,MEDIA,RESULTS,DECKS])fs.mkdirSync(d,{recursive:true});
/* ---- the user's files live outside the program folder, so a new version never touches them ---- */
if(process.env.QUIZ_FROM&&fs.cpSync&&path.resolve(process.env.QUIZ_FROM)!==path.resolve(ROOT)&&!fs.existsSync(path.join(ROOT,'copied.txt')))try{ // files that an earlier version kept beside the program: copied once, never moved, nothing is replaced
  for(const n of ['quizzes','results','settings.json','internet-link.json','presenter-key.txt']){const a=path.join(process.env.QUIZ_FROM,n);if(fs.existsSync(a))fs.cpSync(a,path.join(ROOT,n),{recursive:true,force:false,errorOnExist:false})}
  fs.writeFileSync(path.join(ROOT,'copied.txt'),'Questions, slides, results and settings were copied here from '+process.env.QUIZ_FROM+'\r\nThe program uses the files in this folder.\r\n')}catch(e){console.error('Could not copy the earlier files:',e.message)}
if(fs.cpSync&&path.resolve(ROOT)!==path.resolve(__dirname))try{ // first start of another version: keep a copy of everything as it was
  const f=path.join(ROOT,'version.txt'),now=require('./package.json').version,B=path.join(ROOT,'backups');let was='';try{was=fs.readFileSync(f,'utf8').trim()}catch{}
  if(was!==now){if(fs.readdirSync(QUIZ).some(x=>x.endsWith('.json'))){const d=path.join(B,`${new Date().toISOString().slice(0,19).replace(/:/g,'-')} before ${now}`);
      for(const n of ['quizzes','settings.json','internet-link.json'])if(fs.existsSync(path.join(ROOT,n)))fs.cpSync(path.join(ROOT,n),path.join(d,n),{recursive:true});
      for(const x of fs.readdirSync(B).filter(x=>/^\d{4}-\d\d-\d\dT[\d-]+ before [\d.]+$/.test(x)).sort().slice(0,-3))fs.rmSync(path.join(B,x),{recursive:true,force:true})}
    fs.writeFileSync(f,now)}}catch(e){console.error('Could not make the safety copy:',e.message)}
if(process.env.APP&&!fs.readdirSync(QUIZ).some(f=>f.endsWith('.json')))try{fs.copyFileSync(path.join(__dirname,'sample','sample.json'),path.join(QUIZ,'sample.json'))}catch{} // first start of an installed copy
const HOSTED=!!process.env.PUBLIC_URL,PORT=+process.env.PORT||4321,MAX_PEOPLE=1000,LETTERS='ABCDEFGH';
const write=(f,t)=>{fs.writeFileSync(f+'.tmp',t);fs.renameSync(f+'.tmp',f)};
const read=(f,d)=>{try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch{return d}};

/* ---- presenter key: made once, kept on this computer, so links in slides keep working ---- */
let KEY=process.env.PRESENTER_KEY;
if(HOSTED&&(!KEY||KEY.length<12)){console.error('Set PRESENTER_KEY (12 characters or more) as well as PUBLIC_URL.');process.exit(1)}
if(!KEY){const f=path.join(ROOT,'presenter-key.txt');try{KEY=fs.readFileSync(f,'utf8').trim()}catch{}
  if(!KEY||KEY.length<20){KEY=crypto.randomBytes(16).toString('hex');write(f,KEY)}}

/* ---- question sets ---- */
const slug=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40);
const okId=s=>typeof s==='string'&&/^[a-z0-9][a-z0-9-]{0,50}$/.test(s);
const qfile=id=>path.join(QUIZ,id+'.json');
const str=(v,n)=>String(v??'').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g,'').trim().slice(0,n);
const secs=v=>Math.max(0,Math.min(900,Math.round(+v||0)));
const typed=q=>q.type==='cloud'||q.type==='text',marked=q=>q.type==='single'||q.type==='multi'; // typed: students write. marked: there is a correct choice
function clean(q){ // every saved set passes through here
  const seen=new Set();
  const deck=x=>{if(!x||!(x.n>0&&x.n<=1000)||!/^[a-f0-9]{8,64}$/.test(x.v||''))return {};const links={};for(const [k,v] of Object.entries(x.links||{}))if(+k>=1&&+k<=x.n&&okId(v))links[+k]=v;const notes={};for(const [k,v] of Object.entries(x.notes||{}))if(+k>=1&&+k<=x.n&&str(v,4000))notes[+k]=str(v,4000); // notes: only the presenter reads them
    return {slides:{n:Math.floor(x.n),v:x.v,links,...(Object.keys(notes).length?{notes}:{})}}};
  return {title:str(q.title,120)||'Untitled',...deck(q.slides),theme:['teal','blue','plum','crimson','amber','slate'].includes(q.theme)?q.theme:'teal',time:secs(q.time),auto:!!q.auto,
    questions:(Array.isArray(q.questions)?q.questions:[]).slice(0,300).map(x=>{
      let id=okId(x.id)&&!seen.has(x.id)?x.id:'q-'+crypto.randomBytes(5).toString('hex');seen.add(id);
      const raw=(Array.isArray(x.opts)?x.opts:[]).slice(0,8).map(o=>str(o,400)),keep=raw.map((o,i)=>o?i:-1).filter(i=>i>=0);
      const type=['single','multi','poll','cloud','text'].includes(x.type)?x.type:'single',words=typed({type});
      let correct=type==='poll'||words?[]:[...new Set((Array.isArray(x.correct)?x.correct:[]).map(i=>keep.indexOf(i)).filter(i=>i>=0))].sort((a,b)=>a-b);
      if(type==='single')correct=correct.slice(0,1);
      const o={id,type,title:str(x.title,160),stem:str(x.stem,3000),ask:str(x.ask,400),opts:words?[]:keep.map(i=>raw[i]),correct,head:str(x.head,300),why:str(x.why,3000),src:str(x.src,600),
        recs:(Array.isArray(x.recs)?x.recs:[]).slice(0,6).map(r=>({cls:str(r.cls,16),loe:str(r.loe,10),text:str(r.text,500)})).filter(r=>r.text)};
      if(/^[a-z0-9-]+\.(png|jpg|gif|webp)$/.test(x.image||''))o.image=x.image;
      if(words&&x.pick)o.pick=true;if(type==='cloud'){o.max=[1,2,3].includes(+x.max)?+x.max:2;if(x.live)o.live=true} // pick: only the answers that the presenter chooses appear. live: the words appear while students answer
      if(x.time!=null&&x.time!=='')o.time=secs(x.time);
      return o})}}
const ready=q=>typed(q)?!!(q.title||q.stem||q.ask):q.opts.length>1&&(q.type==='poll'||q.correct.length>0);
const loadQuiz=id=>{const q=okId(id)&&read(qfile(id),null);return q?{id,...clean(q)}:null};
const listQuizzes=()=>fs.readdirSync(QUIZ).filter(f=>f.endsWith('.json')).map(f=>loadQuiz(f.slice(0,-5))).filter(Boolean).map(q=>({id:q.id,title:q.title,theme:q.theme,n:q.questions.length,slides:q.slides?.n||0})).sort((a,b)=>a.title.localeCompare(b.title));

/* ---- session ---- */
const SAVE=path.join(RESULTS,'current-session.json');
const fresh=()=>({started:new Date().toISOString(),quiz:null,phase:'home',at:null,done:{},first:{},people:{},asks:[],notes:[],mod:{},picked:[],pick:null,end:0,slide:0});
let S,Q=null,ver=1,pver=1,saveT;
function restore(){S=read(SAVE,null);Q=null;
if(!S||!S.people||!S.done)S=fresh();S.asks||=[];S.notes||=[];S.mod||={};S.picked||=[];S.pick=null;
if(S.quiz){Q=loadQuiz(S.quiz);if(!Q){S=fresh()}}
if(Q&&S.at&&!Q.questions.some(q=>q.id===S.at)){S.phase='lobby';S.at=null}
if(S.phase==='slides'&&!Q?.slides)S.phase='lobby';
if(S.phase==='open'&&S.end&&S.end<Date.now())S.phase='closed';
resumed=!!(S.closed&&Q&&voted());delete S.closed} // closed on purpose with answers in it: the presenter is asked whether the same students continue
let resumed=false;restore();
const flush=()=>{clearTimeout(saveT);saveT=0;S.touched=new Date().toISOString();try{write(SAVE,JSON.stringify(S))}catch(e){console.error('Could not save:',e.message)}};
const save=()=>{saveT||=setTimeout(flush,400)};
const changed=()=>{ver++;pver++;save()},hostChanged=()=>{ver++;save()};
function voted(){return Object.values(S.people).some(p=>!p.out&&Object.keys(p.a||{}).length)}
const people=()=>Object.values(S.people).filter(p=>!p.out),cur=()=>Q&&Q.questions.find(q=>q.id===S.at);
const count=q=>{const c=q.opts.map(()=>0);if(typed(q))return c;for(const p of people())for(const o of p.a[q.id]||[])if(c[o]!=null)c[o]++;return c};
const answered=q=>people().reduce((n,p)=>n+(p.a[q.id]?1:0),0);
const right=(q,a)=>!!a&&marked(q)&&a.length===q.correct.length&&a.every((x,i)=>x===q.correct[i]);
const graded=()=>Q?Q.questions.filter(q=>S.done[q.id]&&marked(q)):[];
const score=p=>graded().filter(q=>right(q,p.a[q.id])).length;
const speed=p=>graded().reduce((t,q)=>t+(right(q,p.a[q.id])?p.t[q.id]||0:0),0);
const board=()=>people().filter(p=>p.name&&score(p)).map(p=>({name:nick(p)||'Name hidden',score:score(p),t:speed(p)})).sort((a,b)=>b.score-a.score||a.t-b.t).slice(0,5).map(({name,score})=>({name,score}));

/* ---- typed answers: word cloud and short answer ---- */
const line=(v,n)=>str(String(v??'').replace(/[\p{Cc}\u202a-\u202e\u2066-\u2069]+/gu,' ').replace(/(\p{M}{3})\p{M}+/gu,'$1').replace(/\s+/g,' '),n);
const same_=new Map(),wkey=t=>{let k=same_.get(t);if(k===undefined){const b=t.normalize('NFKC').toLowerCase();k='w:'+(b.replace(/[\u064b-\u065f\u0670\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[-_\s]+/g,' ').replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu,'')||b);if(same_.size>6000)same_.clear();same_.set(t,k)}return k}; // the same word in capitals, with a full stop, or with another form of alef counts once
let tal={};
function tally(q){const v=S.started+ver+q.id;if(tal.v===v)return tal.l;const m=new Map(),mod=S.mod[q.id]||{};for(const p of people()){const seen=new Set();for(const t of p.a[q.id]||[]){const k=wkey(t);if(seen.has(k))continue;seen.add(k);let w=m.get(k);if(!w)m.set(k,w={k,n:0,f:new Map(),who:[]});w.n++;w.f.set(t,(w.f.get(t)||0)+1);if(p.name&&w.who.length<3)w.who.push(p.name)}}
  const l=[...m.values()].sort((a,b)=>b.n-a.n).map(w=>{const t=[...w.f].sort((a,b)=>b[1]-a[1])[0][0],x=[...w.f.keys()].some(bad);return {k:w.k,t,n:w.n,on:mod[w.k]??((mod['*']??!q.pick)&&!x),bad:x,who:w.who}});tal={v,l};return l}
/* ---- bad words, Arabic and English. No list is complete, so the presenter still decides ----
   Whole words only, so that medical words and names that contain one are left alone. */
const plain=t=>String(t).normalize('NFKD').toLowerCase().replace(/[\p{M}\p{Cf}\u0640]/gu,'').replace(/[ىی]/g,'ي').replace(/ة/g,'ه').replace(/ک/g,'ك');
const BAD=`fuk|fck|fcuk|fvck|stfu|shit|shits|shitty|shite|bitch|bitches|biatch|cunt|cunts|asshole|assholes|arsehole|dick|dicks|dickhead|bastard|bastards|whore|whores|slut|sluts|nigger|niggers|nigga|niggas|faggot|faggots|wanker|wankers|twat|pussy|cocksucker|jackass|dumbass|porn|porno|kys|idiot|idiots|moron|kiss my ass|your ass|suck my|shut up|go to hell|kill yourself|you are stupid|youre stupid|you re stupid|son of a bitch|kosomak|kosomk|kossomak|kosomko|kos omak|kos omk|sharmoot|sharmoota|sharmota|metnak|metnaka|khawal|5awal|3ars|a7a|teezak|
كس|كسك|كسها|كسم|كس ام|كس امك|كس اختك|كسختك|طيز|طيزك|زب|زبي|زبك|زبر|زبري|نيك|انيك|انيكك|ينيك|تنيك|منيك|منيوك|قحبه|قحاب|قحبات|شرموط|شرموطه|شرمطه|عرص|معرص|عرصات|ديوث|خول|خولات|عاهره|داعره|احا|خرا|زق|كلب ابن كلب|ابن كلب|ابن الكلب|بنت الكلب|ولاد الكلب|اولاد الكلب|يا كلب|ياكلب|يا حمار|ياحمار|ابن الحمار|يا غبي|ياغبي|انت غبي|انت حمار|يا حيوان|ياحيوان|يا حقير|ياحقير|يا وسخ|ياوسخ|ابن الوسخه|يلعن ابوك|يلعن امك|يلعن دينك|ملعون ابوك|تفو عليك|ابن القحبه|ابن الشرموطه|اخرس`.split('|').map(x=>x.trim());
const STEM=/f+u+c+k|motherf|cocksuck|bul+shit|شرموط|شراميط|متناك|منيوك|كسمك|كسامك|كسختك/u,LEET={0:'o',1:'i',3:'e',4:'a',5:'s',7:'t','@':'a',$:'s','!':'i'},few=t=>t.replace(/(.)\1+/gu,'$1');
let badL=null,badC=new Map();
function badList(){const one=new Set(),many=[];for(const w of [...BAD,...SET.words.map(plain)]){const k=w.replace(/[^\p{L}\p{N}@$*!]+/gu,' ').trim();if(!k)continue;k.includes(' ')?many.push(' '+k+' '):one.add(k)}return badL={one,many,few:new Set([...one].map(few)),latin:[...one].filter(w=>/^[a-z]{4,}$/.test(w))}}
function bad(text){if(!SET.filter||!text)return false;let r=badC.get(text);if(r!==undefined)return r;const L=badL||badList(),k=plain(text).split(/[^\p{L}\p{N}@$*!]+/u).map(w=>w.replace(/^[*!]+|[*!]+$/g,'')).filter(Boolean);
  const hit=w=>L.one.has(w)||STEM.test(w)||/(.)\1\1/u.test(w)&&L.few.has(few(w)),all=[...k];let run='',n=0;for(const w of [...k,'  ']){if([...w].length===1){run+=w;n++}else{if(n>2)all.push(run);run='';n=0}} // f u c k
  r=all.some(w=>hit(w)||/^(ال|وال|يا|و)/.test(w)&&w.replace(/^(وال|ال|يا|و)/,'').length>3&&hit(w.replace(/^(وال|ال|يا|و)/,''))||/[a-z]/.test(w)&&/[013457@$!]/.test(w)&&hit(w.replace(/[013457@$!]/g,c=>LEET[c]))||/^[a-z][a-z*]*\*[a-z*]*$/.test(w)&&w.replace(/\*/g,'').length>1&&L.latin.some(b=>b.length===w.length&&[...w].every((c,i)=>c==='*'||c===b[i])));
  if(!r){const s=' '+k.join(' ')+' ';r=L.many.some(p=>s.includes(p))}if(badC.size>8000)badC.clear();badC.set(text,r);return r}
const nick=p=>p.name&&(p.okn??!bad(p.name))?p.name:''; // the name as the hall may see it
const TOP=300; // more different answers than this are kept in the results only

let timer;
function setTimer(sec){clearTimeout(timer);S.end=0;if(sec>0){S.end=Date.now()+sec*1000;arm()}}
function arm(){clearTimeout(timer);if(S.end&&S.phase==='open')timer=setTimeout(()=>{if(S.phase==='open'){S.phase='closed';S.end=0;changed()}},Math.max(0,S.end-Date.now())+900)} // 0.9 s for answers still travelling
arm();
const limit=q=>q.time!=null?q.time:Q.time;

const again_=p=>({name:p.name,a:{},t:{},...(p.out&&{out:true}),...(p.okn!=null&&{okn:p.okn})}); // the same student with the next set
const wrote=k=>{const q=cur();return q&&typed(q)?Object.keys(S.people).filter(id=>!S.people[id].out&&(S.people[id].a[q.id]||[]).some(t=>wkey(t)===k)):[]};
const cmds={
  start({quiz,clean}){const q=loadQuiz(quiz);if(!q)return false;if(S.quiz)archive();const keep=clean?{}:S.people,{asks,notes,picked}=clean?fresh():S;S=fresh();Object.assign(S,{asks,notes,picked});Q=q;S.quiz=q.id;S.phase='lobby';for(const [id,p] of Object.entries(keep))S.people[id]=again_(p);setTimer(0)},
  open({q,quiz,slide}){if(quiz&&quiz!==S.quiz&&cmds.start({quiz})===false)return false;const x=Q&&Q.questions.find(y=>y.id===q);if(!x||!ready(x))return false;if(Q.slides&&slide>=1&&slide<=Q.slides.n)S.slide=Math.floor(slide);
    if(S.at===q&&['open','closed','votes','reveal'].includes(S.phase))return;S.at=q;S.phase=S.done[q]?'reveal':'open';S.opened=Date.now();setTimer(S.phase==='open'&&Q.auto?limit(x):0)},
  timer({sec}){if(S.phase!=='open'&&!(S.phase==='closed'&&sec>0))return false;S.phase='open';setTimer(secs(sec))},
  more({sec}){if(S.phase!=='open'||!S.end)return false;setTimer(secs((S.end-Date.now())/1000+secs(sec)))},
  votes(){if(!['open','closed'].includes(S.phase))return false;setTimer(0);S.phase='votes'},
  reveal(){if(!['open','closed','votes'].includes(S.phase))return false;setTimer(0);S.done[S.at]=1;S.phase='reveal'},
  revote(){const q=cur();if(!['closed','votes'].includes(S.phase)||typed(q))return false;S.first[q.id]=count(q);for(const p of people())delete p.a[q.id];S.phase='open';S.opened=Date.now();setTimer(Q.auto?limit(q):0)},
  again(){if(!cur())return false;delete S.done[S.at];delete S.first[S.at];delete S.mod[S.at];for(const p of people())delete p.a[S.at];S.phase='open';S.opened=Date.now();setTimer(Q.auto?limit(cur()):0)},
  slide({n}){if(!Q?.slides)return false;setTimer(0);S.slide=Math.max(1,Math.min(Q.slides.n,Math.floor(+n)||S.slide||1));S.at=null;S.phase='slides'}, // the presenter's own slides, inside the app
  memo({n,text}){const k=Q?.slides,i=Math.floor(+n);if(!k||!(i>=1&&i<=k.n))return false;const t=str(text,4000),notes={...k.notes};if(t)notes[i]=t;else delete notes[i];k.notes=notes;write(qfile(Q.id),JSON.stringify(clean(Q),null,1))}, // the presenter's private note for a slide
  resume(){}, // the same students continue
  lobby(){if(!Q)return false;setTimer(0);S.phase='lobby'},
  end(){if(!Q)return false;setTimer(0);S.phase='end'},
  home(){setTimer(0);archive();const n=S;S=fresh();S.people=Object.fromEntries(Object.entries(n.people).map(([k,p])=>[k,again_(p)]));Q=null},
  reset(){archive();const id=S.quiz;S=fresh();if(id&&(Q=loadQuiz(id))){S.quiz=id;S.phase='lobby'}setTimer(0)},
  word({k,on}){const q=cur();if(!q||!typed(q)||!tally(q).some(w=>w.k===k))return false;(S.mod[q.id]||={})[k]=!!on}, // show or hide one typed answer
  words({on}){const q=cur();if(!q||!typed(q))return false;const off=Object.entries(S.mod[q.id]||{}).filter(([k,v])=>k!=='*'&&!v);S.mod[q.id]={...Object.fromEntries(off),'*':!!on}}, // all of them, and the ones still to come. What was hidden by hand or by the filter stays hidden
  block({id,k,ask,off}){if(ask)id=S.asks.find(a=>a.id===ask)?.by;if(k){const w=wrote(k);if(w.length!==1)return false;id=w[0]}const p=person(id);if(!p)return false;if(off)delete p.out;else p.out=true;if(S.pick?.id===id)S.pick=null},
  name({id,on}){const p=person(id);if(!p)return false;p.okn=!!on;if(!on&&S.pick?.id===id)S.pick=null},
  pick(){const l=Object.entries(S.people).filter(([,p])=>!p.out&&nick(p)),wait=()=>l.filter(([id])=>!S.picked.includes(id));if(!l.length)return false;let w=wait(),again=false;if(!w.length){again=true;const last=S.picked.at(-1);S.picked=[];w=l.length>1?l.filter(([id])=>id!==last):l}
    const [id,p]=w[crypto.randomBytes(4).reduce((n,b)=>n*256+b,0)%w.length];S.picked.push(id);S.pick={id,name:p.name,n:S.picked.length,of:l.length,again,told:false,no:(S.pick?.no||0)+1}}, // a student by chance; nobody twice before everyone had a turn
  picktell(){if(!S.pick)return false;S.pick.told=true}, // the name is on the screen now: that phone says so
  unpick(){S.pick=null},
  ask({id}){const a=S.asks.find(x=>x.id===id);if(!a)return false;S.asks=S.asks.filter(x=>x!==a)},
  askpub({id,on}){const a=S.asks.find(x=>x.id===id);if(!a)return false;a.pub=!!on}, // students see this question, without the name, and can vote for it
  note({text}){const t=str(text,600);if(!t)return false;S.notes.push({id:crypto.randomBytes(5).toString('hex'),text:t});S.notes=S.notes.slice(-20)},
  unnote({id}){const n=S.notes.length;S.notes=S.notes.filter(x=>x.id!==id);if(S.notes.length===n)return false}
};

/* ---- what each screen receives ---- */
const pub=q=>({id:q.id,type:q.type,title:q.title,stem:q.stem,ask:q.ask,image:q.image,opts:q.opts,max:q.max,n:Q.questions.indexOf(q)+1});
function base(){const o={phase:S.phase,left:S.phase==='open'&&S.end?Math.max(0,S.end-Date.now()):null,theme:Q?.theme,quiz:Q?.title,total:Q?Q.questions.length:0,graded:graded().length};
  const q=cur();if(q&&['open','closed','votes','reveal'].includes(S.phase)){o.q=pub(q);if(S.phase==='votes'||S.phase==='reveal'){o.counts=count(q);o.voters=answered(q);if(q.type==='cloud')o.words=tally(q).filter(w=>w.on).slice(0,40).map(({t,n})=>({t,n}))}
    if(S.phase==='reveal')Object.assign(o,{correct:q.correct,head:q.head,why:q.why,recs:q.recs,src:q.src})}
  return o}
/* students may download the slides only when the presenter allows it in Settings. The address cannot be guessed. */
let deckSize={};const maxShare=()=>process.platform==='app'||NET.via==='render'?25e6:100e6, // through Render or from a tablet the whole file passes through memory
  deckBytes=()=>{if(!Q?.slides)return 0;const k=Q.id+Q.slides.v;if(deckSize.k!==k){let n=0;try{n=fs.readFileSync(path.join(DECKS,Q.id+'.pdf')).length}catch{}deckSize={k,n}}return deckSize.n};
const shared=()=>{if(!Q?.slides||SET.share==='off'||(SET.share==='end'&&S.phase!=='end'))return null;const n=deckBytes();return n&&n<=maxShare()?{u:'/slides/'+crypto.createHash('sha256').update(KEY+S.started+Q.id+Q.slides.v).digest('hex').slice(0,24)+'.pdf',mb:Math.max(.1,Math.round(n/1e5)/10)}:null};
const votes=a=>Object.keys(a.votes||{}).length,asksOf=()=>S.asks.filter(a=>!S.people[a.by]?.out),seen_=()=>SET.asks==='off'?[]:asksOf().filter(a=>a.pub||SET.asks==='all'&&!bad(a.text)),byVotes=l=>[...l].sort((a,b)=>votes(b)-votes(a));
const pv=()=>S.started+pver;
function phoneView(p){if(p.out)return {phase:'out',v:pv(),quiz:Q?.title,notes:[],asks:{mode:'off',n:0},every:4000};const o=base();o.v=pv();o.name=p.name;o.score=score(p);const f=shared();if(f)o.pdf=f;o.notes=S.notes;o.asks={mode:SET.asks,n:seen_().length};if(S.pick?.told&&S.people[S.pick.id]===p)o.you=S.pick.no;if(o.q){o.mine=p.a[S.at]||null;o.round=S.first[S.at]?2:1}
  const n=Object.keys(S.people).length;o.every=n<120?1200:n<400?2000:3500;return o}
const pct=q=>{const t=answered(q);return t?Math.round(100*people().filter(p=>right(q,p.a[q.id])).length/t):null};
function hostView(){const o=base();Object.assign(o,{v:S.started+ver,people:people().length,out:Object.keys(S.people).length-people().length,named:people().filter(nick).length,quizId:S.quiz,auto:Q?.auto,time:Q?(cur()?limit(cur()):Q.time):0,asks:byVotes(asksOf()).map(a=>({id:a.id,text:a.text,bad:bad(a.text),name:S.people[a.by]?nick(S.people[a.by]):bad(a.name)?'':a.name,by:!!S.people[a.by],pub:!!a.pub,n:votes(a)})),notes:S.notes,old:Q&&voted()&&(resumed||Date.now()-Date.parse(S.touched||S.started)>3600e3)?{n:people().length,at:S.touched||S.started}:null,net:NET,set:SET,quit:!!process.env.APP,data:ROOT,pdf:Q?.slides?{mb:Math.round(deckBytes()/1e5)/10,big:deckBytes()>maxShare(),max:maxShare()/1e6}:null,slides:{on:SL.on,show:SL.st.show,n:SL.st.n,link:SL.st.link,from:SL.from,keys:SL.keys,no:SL.no,go:SL.go}});
  if(o.q){const q=cur();o.answered=answered(q);o.first=S.first[S.at]||null;o.live=count(q);if(typed(q)){const l=tally(q);o.ans=l.slice(0,TOP);o.kinds=l.length;o.grow=!!q.live;o.choose=!(S.mod[S.at]?.['*']??!q.pick)}o.priv={correct:q.correct,head:q.head,why:q.why,recs:q.recs,src:q.src}} // priv, live and note: for the presenter's private window
  if(S.pick){const {id,...x}=S.pick;o.pick={...x,some:people().map(nick).filter(Boolean).slice(0,24)}}
  if(Q?.slides){const {notes,...d}=Q.slides;o.deck={...d,id:Q.id,at:S.slide||0,note:notes?.[S.slide||1]||''}}
  if(Q)o.list=Q.questions.map(q=>({id:q.id,title:q.title||(q.stem||q.ask).slice(0,60),done:!!S.done[q.id],ok:ready(q)}));
  if(S.phase==='end'){o.board=board();o.stats=graded().map(q=>({n:Q.questions.indexOf(q)+1,title:q.title,pct:pct(q)})).filter(x=>x.pct!=null)}
  if(S.phase==='home')o.quizzes=listQuizzes();
  return o}

/* ---- results for Excel ---- */
const cell=v=>{v=String(v??'');if(/^[=+\-@\t\r]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
const let_=a=>a?a.map(i=>LETTERS[i]??i).join(typeof a[0]==='string'?' | ':''):'',KIND={poll:'poll',cloud:'word cloud',text:'short answer'};
function csv(){const qs=Q.questions,rows=[['Participant',...qs.map((q,i)=>`Q${i+1}. ${q.title}`),'Correct','Out of']];
  rows.push(['CORRECT ANSWER',...qs.map(q=>KIND[q.type]||let_(q.correct)),'','']);
  people().forEach((p,n)=>rows.push([p.name||`Guest ${n+1}`,...qs.map(q=>let_(p.a[q.id])),score(p),graded().length]));
  rows.push(['ANSWERED',...qs.map(answered),'','']);rows.push(['% CORRECT',...qs.map(q=>!marked(q)||pct(q)==null?'':pct(q)+'%'),'','']);
  LETTERS.split('').forEach((l,i)=>{if(qs.some(q=>q.opts[i]))rows.push(['Votes for '+l,...qs.map(q=>q.opts[i]?count(q)[i]:''),'',''])});
  return '\ufeff'+rows.map(r=>r.map(cell).join(',')).join('\r\n')}
// every group has a file of its own; names.json holds the names that the presenter gave them
const groups=()=>fs.readdirSync(RESULTS).filter(f=>/\.csv$/.test(f)),GN=path.join(RESULTS,'names.json');
function pastResults(){const names=read(GN,{}),title=id=>loadQuiz(id)?.title||id,o=[];for(const f of groups().sort().reverse())try{const l=fs.readFileSync(path.join(RESULTS,f),'utf8').split('\r\n'),a=l.findIndex(x=>x.startsWith('"CORRECT ANSWER"')),b=l.findIndex((x,i)=>i>a&&x.startsWith('"ANSWERED"')),m=f.match(/^(\d{4}-\d\d-\d\d)T(\d\d)-(\d\d)-(\d\d) (.+)\.csv$/);if(a<0||b<0||m&&Q&&S.quiz===m[5]&&f.startsWith(S.started.slice(0,19).replace(/:/g,'-')))continue;
    o.push({f,at:m?`${m[1]}T${m[2]}:${m[3]}:${m[4]}Z`:'',title:m?title(m[5]):f.slice(0,-4),name:names[f]||'',people:b-a-1,n:(l.slice(0,a).join('').match(/"Q\d+\. /g)||[]).length})}catch{}
  if(Q&&voted())o.unshift({f:'',at:S.started,title:Q.title,name:'',people:people().length,n:Q.questions.length});return o}
function archive(){if(!Q||!people().some(p=>Object.keys(p.a).length))return;
  try{write(path.join(RESULTS,`${S.started.slice(0,19).replace(/:/g,'-')} ${S.quiz}.csv`),csv())}catch(e){console.error('Could not file the results:',e.message)}}

/* ---- the address students use: internet link first, same Wi-Fi as a fallback ---- */
const NET={state:'off',url:null,via:null,lan:[]};
function lan(){const l=[];for(const [n,as] of Object.entries(os.networkInterfaces()))for(const a of as)if(a.family==='IPv4'&&!a.internal&&!a.address.startsWith('169.254.')&&!/vethernet|virtual|vmware|wsl|docker|vpn|tailscale|bluetooth/i.test(n))l.push(`http://${a.address}:${PORT}`);return l}
const SAY={starting:'starting...',waking:'waking up your online relay. This can take a minute...',waiting:'waiting for Cloudflare to publish the address. This can take several minutes...',ready:'ready (tested, any network)',slow:'open, but not confirmed from this computer',blocked:'this network does not let the Cloudflare link through. Use the Wi-Fi address or your own site.',failed:'not available. Trying again shortly. The Wi-Fi address still works.',badkey:'the relay refused the key. Check Settings.',missing:'bin/cloudflared.exe is missing. Only the Wi-Fi address works.'};
const netSet=(state,url)=>{if(state!==NET.state||url!==NET.url){NET.state=state;NET.url=url;ver++;console.log('  Internet link:  '+(url?url+'  ':'')+(SAY[state]||state))}};
let tun,stopping=false,fails=0,stuck=false; // stuck: no connection to Cloudflare in time, most often because the network blocks it
const PID=path.join(RESULTS,'link.pid');
function sweep(){ // if the program was ended abruptly, close the link it left open (checks the name, so only that program is touched)
  const id=+read(PID,0);if(!id||process.platform==='app')return;if(process.platform!=='win32'){try{if(/cloudflared$/.test(execFileSync('ps',['-p',String(id),'-o','comm='],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim()))process.kill(id)}catch{}return}
  try{if(execFileSync('tasklist',['/FI',`PID eq ${id}`,'/FI','IMAGENAME eq cloudflared.exe','/NH'],{encoding:'utf8',windowsHide:true}).includes('cloudflared.exe'))process.kill(id)}catch{}}
function tunnel(){if(conf.mode!=='cloudflare'||tun||stopping)return;
  const exe=process.env.CLOUDFLARED||path.join(__dirname,'bin',process.platform==='win32'?'cloudflared.exe':'cloudflared');
  if(!fs.existsSync(exe))return netSet('missing',null);
  if(!stuck)netSet('starting',null);let url,reg=false,buf='';
  const me=tun=spawn(exe,['tunnel','--no-autoupdate','--url',`http://127.0.0.1:${PORT}`],{stdio:['ignore','ignore','pipe'],windowsHide:true});
  if(tun.pid)try{write(PID,String(tun.pid))}catch{}
  const say=(x,u)=>{if(tun===me)netSet(x,u)},late=setTimeout(()=>{if(!reg&&tun===me){stuck=true;say('blocked',null)}},+process.env.LINK_WAIT||45000);
  // Ask a public DNS service first. Looking the name up too early would make this network remember that it does not exist.
  const known=async()=>{const h=new URL(url).hostname;for(const d of ['https://cloudflare-dns.com/dns-query','https://dns.google/resolve'])try{const j=await (await fetch(d+'?type=A&name='+h,{headers:{accept:'application/dns-json'},signal:AbortSignal.timeout(5000)})).json();if(j.Status===0&&j.Answer?.length)return true}catch{}return false};
  const check=async()=>{const t0=Date.now();while(tun===me&&!await known()){if(Date.now()-t0>25*60e3)return me.kill();if(Date.now()-t0>20000)say('waiting',null);await new Promise(r=>setTimeout(r,5000))}
    for(let k=0;tun===me;k++){try{const r=await fetch(url+'/api/ping',{signal:AbortSignal.timeout(8000)});if(r.ok&&(await r.text())===PING){fails=0;return say('ready',url)}}catch{}if(k>12)say('slow',url);await new Promise(r=>setTimeout(r,k>12?15000:2500))}};
  tun.stderr.on('data',d=>{buf=(buf+d).slice(-6000);url||=(buf.match(/https:\/\/(?!api\.)[a-z0-9-]+\.trycloudflare\.com/)||[])[0];if(url&&!reg&&/Registered tunnel connection/.test(buf)){reg=true;clearTimeout(late);if(stuck){stuck=false;say('starting',null)}check()}});
  tun.on('error',()=>{if(tun===me&&!me.pid){tun=null;netSet('missing',null)}});
  tun.on('close',()=>{clearTimeout(late);const mine=tun===me;if(mine)tun=null;if(!mine||stopping||conf.mode!=='cloudflare')return;if(!stuck)netSet('failed',null);setTimeout(tunnel,Math.min(60000,4000*2**fails++))})}
/* ---- own relay on a web host: a fixed address that also works where tunnels are blocked ---- */
const CONF=path.join(ROOT,'internet-link.json');let conf=read(CONF,{})||{};if(!['cloudflare','render','wifi'].includes(conf.mode))conf.mode=conf.url?'render':'cloudflare';if(!conf.key){conf={url:'',...conf,key:crypto.randomBytes(18).toString('hex')};write(CONF,JSON.stringify(conf))}
let relayRun=0,outbox=[],outT=0,sentV='';
const rpost=(p,b,ms)=>fetch(conf.url+p,{method:'POST',headers:{'content-type':'application/json','x-relay-key':conf.key},body:JSON.stringify(b),signal:AbortSignal.timeout(ms)});
// Windows refuses more than about 200 new connections at the same instant: requests share a limited number of open ones and wait their turn
const LANE=http.Agent?new http.Agent({keepAlive:true,maxSockets:64}):undefined;
const local=(x,again)=>new Promise(ok=>{const q=http.request({agent:LANE,host:'127.0.0.1',port:PORT,method:x.m,path:x.u,headers:{host:'relay.invalid','content-type':'application/json'},timeout:12000},r=>{const a=[];r.on('data',d=>a.push(d));r.on('end',()=>{const h={};for(const k of ['content-type','cache-control','x-content-type-options','referrer-policy','x-frame-options','content-security-policy','content-disposition'])if(r.headers[k])h[k]=r.headers[k];ok({i:x.i,c:r.statusCode,h,b:Buffer.concat(a).toString('base64')})})});q.on('error',e=>again||!/^ECONN(REFUSED|RESET)$/.test(e.code)?ok({i:x.i,c:502,h:{},b:''}):setTimeout(()=>local(x,true).then(ok),200));q.on('timeout',()=>q.destroy());q.end(x.b)});
function push(x){if(x&&x.b.length>2e6)return void rpost('/_push',{v:pv(),res:[x]},12000+Math.ceil(x.b.length/100)).catch(()=>{}); // a presentation travels alone, so that answers do not wait for it
  if(x)outbox.push(x);outT||=setTimeout(async()=>{outT=0;const res=outbox.splice(0),v=pv();for(let k=0;k<6;k++){if(k)await new Promise(r=>setTimeout(r,150*2**k));try{const r=await rpost('/_push',{v,res},12000);if(r.ok){sentV=v;return}if(r.status===403)return}catch{}}},10)}
setInterval(()=>{if(NET.via==='render'&&NET.state==='ready'&&sentV!==pv())push()},100).unref();
async function hello(run){const v=pv(),r=await rpost('/_push',{v,res:[]},20000);if(run!==relayRun)return true;if(r.status===403){netSet('badkey',null);return false}if(!r.ok)throw 0;sentV=v;netSet('ready',conf.url);return true}
async function relay(run){netSet('waking',null);
  const pull=async()=>{let bad=0;while(run===relayRun&&!stopping){try{if((bad||NET.state!=='ready')&&!await hello(run)){await new Promise(r=>setTimeout(r,15000));continue}bad=0;const r=await rpost('/_pull',{v:pv()},70000);if(!r.ok)throw 0;const a=await r.json();for(const x of a)local(x).then(push)}catch{if(++bad>2&&run===relayRun)netSet(NET.state==='ready'||NET.state==='failed'?'failed':'waking',null);await new Promise(r=>setTimeout(r,Math.min(8000,700*bad)))}}};
  try{for(let k=0;k<40&&run===relayRun&&!stopping;k++){try{const r=await fetch(conf.url+'/_ok',{signal:AbortSignal.timeout(70000)});if(r.ok&&(await r.text())==='ok')break}catch{}await new Promise(r=>setTimeout(r,2000))}}catch{}
  for(let k=0;k<(process.platform==='app'?2:3);k++)pull()}
function connect(){ // called at the start and whenever the choice in Settings changes
  relayRun++;NET.via=conf.mode;pver++;if(conf.mode!=='cloudflare'&&tun){const t=tun;tun=null;t.kill()}
  if(conf.mode==='render'&&conf.url)relay(relayRun);else if(conf.mode==='cloudflare'&&process.env.TUNNEL!=='off'){if(!tun){sweep();fails=0;tunnel()}}else netSet('off',null)}
const PING=crypto.randomBytes(6).toString('hex');

/* ---- PowerPoint on this computer: switch windows, follow the slide, copy its picture (bin/slides.ps1) ---- */
const SETF=path.join(ROOT,'settings.json'),SET={keys:true,menu:true,ppt:true,hot:'ctrl',black:true,auto:false,share:'off',asks:'pick',close:true,filter:true,words:[],...read(SETF,{})};const wordList=l=>[...new Set((Array.isArray(l)?l:[]).map(w=>str(w,40)).filter(Boolean))].slice(0,300);SET.words=wordList(SET.words);if(!['off','pick','all'].includes(SET.asks))SET.asks='pick';if(!['off','end','any'].includes(SET.share))SET.share='off';
const SL={on:false,st:{show:false},from:null,keys:true,go:null},SNAP=path.join(os.tmpdir(),`live-quiz-slide-${PORT}.png`);let sp,seen=new Set(),snaps=[],spFails=0,goN=0;
const tell=x=>{if(!sp||!SL.on||!SL.sock)return false;try{SL.sock.write(x+'\n');return true}catch{return false}};
const snap=()=>new Promise(ok=>{if(!tell('snap '+SNAP))return ok(false);const f=x=>{clearTimeout(t);ok(x)},t=setTimeout(()=>{snaps=snaps.filter(y=>y!==f);ok(false)},6000);snaps.push(f)});
function toQuiz(link){ // from the slides to the quiz, straight to the question that belongs to the slide
  if(link){const [quiz,q]=link.split('/');if(!(S.quiz===quiz&&S.at===q&&['open','closed','votes','reveal'].includes(S.phase))){if(cmds.open({quiz,q})!==false){SL.from=q;SL.go={n:++goN,do:'question'};changed()}}else SL.from=q,ver++}tell('app')}
async function toBoard(){const ok=await snap();SL.go={n:++goN,do:ok?'slide':'board'};ver++;tell('app')}
const waits={},ppt=(line,t,ms)=>new Promise(ok=>{if(!tell(line))return ok(null);const f=x=>{clearTimeout(c);if(waits[t]===f)delete waits[t];ok(x)},c=setTimeout(()=>f(null),ms);waits[t]?.(null);waits[t]=f}); // ask PowerPoint for something and wait for its answer
function heard(m){
  if(m.t==='hello'){SL.on=true;spFails=0;ver++;tell('keys '+SET.hot)}
  else if(m.t==='reg'){SL.keys=m.ok;ver++}
  else if(m.t==='key'){if(m.k===2)toBoard();else m.app?tell('slides'):toQuiz(SL.st.link)}
  else if(m.t==='pdf'||m.t==='button')waits[m.t]?.(m);
  else if(m.t==='perm'){SL.no=!m.ok;ver++} // a Mac asks the user first
  else if(m.t==='snap')snaps.shift()?.(m.ok);
  else if(m.t==='nowindow')openBrowser(true);
  else if(m.t==='noslides'){SL.go={n:++goN,do:'noslides'};ver++}
  else if(m.t==='state'){const o=SL.st;SL.st=m;ver++;if(!m.show){seen.clear();return}
    if(m.black&&!o.black&&SET.black){tell('unblack');return toQuiz(m.link)}
    if(m.link&&m.link!==o.link&&!seen.has(m.link)){seen.add(m.link);const [z,q]=m.link.split('/');if(SET.auto&&!(S.quiz===z&&S.done[q]))toQuiz(m.link)}}}
const MAC=process.platform==='darwin'&&process.env.SLIDES_APP; // the Mac program has its own link (build/mac/slides.m)
function slides(){if(!SET.ppt||HOSTED||(process.platform!=='win32'&&!MAC)||process.env.SLIDES==='off'||sp||stopping)return;
  const srv=net.createServer(c=>{srv.close();c.on('error',()=>{});SL.sock=c;c.unref()});srv.on('error',()=>{});srv.listen(0,'127.0.0.1',()=>{srv.unref();run(srv.address().port)});sp={}; // commands go over a connection inside this computer
  const run=port=>{
  const me=sp=spawn(MAC||'powershell.exe',MAC?[String(port),String(PORT)]:['-NoProfile','-NonInteractive','-ExecutionPolicy','Bypass','-File',path.join(__dirname,'bin','slides.ps1'),'-Port',String(port)],{windowsHide:true,stdio:['ignore','pipe','ignore']});let buf='';
  me.stdout.setEncoding('utf8');me.stdout.on('data',d=>{if(sp!==me)return;buf+=d;let i;while((i=buf.indexOf('\n'))>=0){const l=buf.slice(0,i).trim();buf=buf.slice(i+1);if(l)try{heard(JSON.parse(l))}catch{}}});
  const gone=()=>{if(sp!==me)return;sp=null;SL.on=false;SL.st={show:false};ver++;snaps.splice(0).forEach(f=>f(false));if(!stopping&&SET.ppt&&++spFails<4)setTimeout(slides,3000*spFails)};me.on('error',gone);me.on('close',gone)}}
function setTo(b){const o={...SET};if(Array.isArray(b.words))SET.words=wordList(b.words);for(const k of ['keys','menu','ppt','black','auto','close','filter'])if(typeof b[k]==='boolean')SET[k]=b[k];if(['ctrl','f8','off'].includes(b.hot))SET.hot=b.hot;if(['off','end','any'].includes(b.share))SET.share=b.share;if(['off','pick','all'].includes(b.asks))SET.asks=b.asks;if(SET.filter!==o.filter||SET.words!==o.words){badL=null;badC.clear();pver++}if(SET.share!==o.share||SET.asks!==o.asks)pver++;write(SETF,JSON.stringify(SET));ver++;
  if(SET.hot!==o.hot)tell('keys '+SET.hot);if(SET.ppt!==o.ppt){spFails=0;if(SET.ppt)slides();else if(sp){const x=sp;sp=null;SL.on=false;SL.st={show:false};SL.sock?.destroy();x.kill?.()}}}

/* ---- web server ---- */
const TYPES={'.html':'text/html; charset=utf-8','.pdf':'application/pdf','.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.ico':'image/x-icon','.png':'image/png','.mp4':'video/mp4','.jpg':'image/jpeg','.gif':'image/gif','.webp':'image/webp','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8'};
const FILES=new Map(fs.readdirSync(PUB).map(f=>['/'+f,path.join(PUB,f)]));FILES.set('/',path.join(PUB,'phone.html'));
const PRESENTER=new Set(['/host','/editor','/results','/presenter','/presenter.html','/host.html','/editor.html','/results.html']);FILES.set('/results',path.join(PUB,'results.html'));FILES.set('/presenter',path.join(PUB,'presenter.html'));FILES.set('/host',path.join(PUB,'host.html'));FILES.set('/editor',path.join(PUB,'editor.html'));FILES.set('/training',path.join(PUB,'training.html'));for(const p of ['/help','/about','/license'])FILES.set(p,path.join(PUB,'info.html')); // open to phones too: students can read the privacy terms
const VERSION=require('./package.json').version;
const json=(res,c,o)=>{const t=JSON.stringify(o);res.writeHead(c,{'content-type':'application/json; charset=utf-8','cache-control':'no-store'});res.end(t)};
const none=res=>{res.writeHead(204,{'cache-control':'no-store'});res.end()};
const raw=(req,max)=>new Promise((ok,no)=>{const a=[];let n=0;req.on('data',d=>{n+=d.length;if(n>max){no(Object.assign(new Error('too large'),{code:413}));req.pause()}else a.push(d)});req.on('end',()=>ok(Buffer.concat(a)));req.on('error',no)});
const body=async(req,max=4000)=>{const o=JSON.parse((await raw(req,max)).toString('utf8')||'{}');if(!o||typeof o!=='object'||Array.isArray(o))throw 0;return o};
const isKey=k=>{const h=x=>crypto.createHash('sha256').update(String(x||'')).digest();return crypto.timingSafeEqual(h(k),h(KEY))};
const person=id=>typeof id==='string'&&Object.hasOwn(S.people,id)?S.people[id]:null;
const kind=b=>b.subarray(0,8).toString('hex')==='89504e470d0a1a0a'?'png':b.subarray(0,3).toString('hex')==='ffd8ff'?'jpg':/^GIF8[79]a/.test(b.subarray(0,6).toString('latin1'))?'gif':b.subarray(0,4).toString('latin1')==='RIFF'&&b.subarray(8,12).toString('latin1')==='WEBP'?'webp':null;
const sendFile=(res,f,cache)=>fs.stat(f,(e,st)=>{if(e||!st.isFile())return json(res,404,{error:'not found'});res.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream','content-length':st.size,'cache-control':cache});fs.createReadStream(f).on('error',()=>res.destroy()).pipe(res)});

const site=v=>{const x=new URL(/^https?:/i.test(String(v).trim())?String(v).trim():'https://'+String(v).trim());if(x.protocol!=='https:'&&!/^(localhost|127\.0\.0\.1)$/.test(x.hostname))throw 0;return x.origin};
async function presenter(req,res,P){ // every route here needs the key
  const M=req.method;
  if(P==='/api/host')return new URL(req.url,'http://x').searchParams.get('v')===S.started+ver?none(res):json(res,200,hostView());
  if(P==='/api/people'){const k=new URL(req.url,'http://x').searchParams.get('k'),w=k&&new Set(wrote(k));return json(res,200,Object.entries(S.people).map(([id,p],i)=>({id,name:p.name,n:i+1,bad:bad(p.name),shown:!!nick(p),out:!!p.out})).filter(p=>!w||w.has(p.id)).sort((a,b)=>b.out-a.out||(b.bad&&!b.shown)-(a.bad&&!a.shown)||a.n-b.n))}
  if(P==='/api/cmd'&&M==='POST'){const b=await body(req),was=S.phase;if(!Object.hasOwn(cmds,b.cmd)||cmds[b.cmd](b)===false)return json(res,400,{error:'not possible now'});resumed=false;if(b.cmd==='open')SL.from=b.via==='slides'?b.q:null;['memo','pick'].includes(b.cmd)||was==='slides'&&S.phase==='slides'?hostChanged():changed();return json(res,200,hostView())}
  if(P==='/api/results.csv'){if(!Q)return json(res,404,{error:'no session'});res.writeHead(200,{'content-type':'text/csv; charset=utf-8','cache-control':'no-store'});return res.end(csv())}
  if(P==='/api/results'){if(M==='POST'){const b=await body(req),f=String(b.f);if(!groups().includes(f))return json(res,404,{error:'not found'});const n=read(GN,{});if(b.del){fs.rmSync(path.join(RESULTS,f),{force:true});delete n[f]}else if(str(b.name,80))n[f]=str(b.name,80);else delete n[f];write(GN,JSON.stringify(n));return json(res,200,{})}
    const f=new URL(req.url,'http://x').searchParams.get('f');if(f==null)return json(res,200,pastResults());if(!groups().includes(f))return json(res,404,{error:'not found'});res.writeHead(200,{'content-type':'text/csv; charset=utf-8','cache-control':'no-store'});return res.end(fs.readFileSync(path.join(RESULTS,f)))}
  if(P==='/api/bye'&&M==='POST'){byeAt=Date.now();if(!HERE.size&&!HOSTED){bye=true;alone()}return none(res)}
  if(P==='/api/settings'&&M==='POST'){setTo(await body(req));return json(res,200,hostView())}
  if(P==='/api/slides'&&M==='POST'){const b=await body(req),d=b.do;if(d==='snap')return await snap()?sendFile(res,SNAP,'no-store'):json(res,404,{error:'no slide'});return json(res,200,{ok:d==='slides'||d==='app'?tell(d):false})}
  if(P==='/api/slide.png')return sendFile(res,SNAP,'no-store');
  if(P==='/api/net'){if(M==='POST'){const b=await body(req);let u=conf.url;if(b.url!=null)try{u=b.url===''?'':site(b.url)}catch{return json(res,400,{error:'The address must start with https://'})}
      if(!['cloudflare','render','wifi'].includes(b.mode))return json(res,400,{error:'Choose one of the three options.'});if(b.mode==='render'&&!u)return json(res,400,{error:'Enter the address of your site first.'});
      const same=b.mode===conf.mode&&u===conf.url;conf.url=u;conf.mode=b.mode;const nk=typeof b.key==='string'&&b.key.trim().length>=16&&b.key.trim()!==conf.key;if(nk)conf.key=b.key.trim();write(CONF,JSON.stringify(conf));if(!same||nk||NET.state==='badkey'||NET.state==='failed')connect();ver++}
    return json(res,200,{mode:conf.mode,url:conf.url,key:conf.key,folder:path.join(__dirname,'online relay')})}
  if(P==='/api/net/folder'&&M==='POST'){if(process.platform==='app')return json(res,200,{ok:false});return new Promise(done=>{const p=spawn(process.platform==='win32'?'explorer.exe':process.platform==='darwin'?'open':'xdg-open',[path.join(__dirname,'online relay')],{detached:true,stdio:'ignore'}),end=ok=>{json(res,200,{ok});done()};p.once('error',()=>end(false));p.once('spawn',()=>{p.unref();end(true)})})}
  if(P==='/api/net/test'&&M==='POST'){let u;try{u=site((await body(req)).url)}catch{return json(res,200,{ok:false,text:'The address must start with https://'})}
    try{let r;for(let k=0;;k++){r=await fetch(u+'/_ok',{signal:AbortSignal.timeout(80000),redirect:'error'});if(k>4||![502,503,504].includes(r.status))break;await new Promise(z=>setTimeout(z,3000))} // a sleeping site can refuse the first requests while it starts
      if(!r.ok||(await r.text())!=='ok')return json(res,200,{ok:false,text:'The site answers, but it is not running the relay files. Check the page of the host for errors.'});
      const k=await fetch(u+'/_push',{method:'POST',headers:{'content-type':'application/json','x-relay-key':conf.key},body:'{"res":[]}',signal:AbortSignal.timeout(15000),redirect:'error'});
      return json(res,200,k.ok?{ok:true,text:'Connected. The address and the key are correct.'}:{ok:false,text:'The site works, but its RELAY_KEY is different. Copy the key again and paste it there.'})}
    catch{return json(res,200,{ok:false,text:'The site did not answer. Check the address, and that the host shows it as running.'})}}
  if(P==='/api/quizzes')return json(res,200,listQuizzes());
  if(P==='/api/image'&&M==='POST'){const b=await raw(req,12e6),k=kind(b);if(!k)return json(res,415,{error:'Use a PNG, JPG, GIF or WebP picture.'});const n=crypto.createHash('sha256').update(b).digest('hex').slice(0,20)+'.'+k;fs.writeFileSync(path.join(MEDIA,n),b);return json(res,200,{image:n})}
  if(P==='/api/quiz'&&M==='POST'){const b=await body(req,3e6),q=clean(b);let id=slug(q.title)||'quiz',n=2;const b0=id;while(fs.existsSync(qfile(id)))id=b0+'-'+n++;write(qfile(id),JSON.stringify(q,null,1));ver++;return json(res,200,{id,...q})}
  const k=P.match(/^\/api\/deck\/([a-z0-9-]+)$/);
  if(k&&okId(k[1])&&fs.existsSync(qfile(k[1]))){const f=path.join(DECKS,k[1]+'.pdf');if(M==='GET')return sendFile(res,f,'no-store');
    if(M==='POST'){const b=await raw(req,120e6);if(b.subarray(0,5).toString('latin1')!=='%PDF-')return json(res,415,{error:'Choose a PDF file.'});fs.writeFileSync(f+'.tmp',b);fs.renameSync(f+'.tmp',f);return json(res,200,{v:crypto.createHash('sha256').update(b).digest('hex').slice(0,16)})}
    if(M==='DELETE'){fs.rmSync(f,{force:true});return json(res,200,{})}}
  if(P==='/api/deck-from-powerpoint'&&M==='POST'){const f=path.join(os.tmpdir(),`live-quiz-deck-${PORT}.pdf`),r=await ppt('pdf '+f,'pdf',150e3);if(!r?.ok)return json(res,409,{error:r?.m||'PowerPoint is not ready. Open your presentation in PowerPoint and try again.'});const pdf=fs.readFileSync(f);fs.rmSync(f,{force:true});pptNotes=read(f+'.json',[]);fs.rmSync(f+'.json',{force:true});res.writeHead(200,{'content-type':'application/pdf','content-length':pdf.length,'cache-control':'no-store'});return res.end(pdf)}
  if(P==='/api/notes-from-powerpoint')return json(res,200,Array.isArray(pptNotes)?pptNotes:[]); // of the presentation that was taken last
  if(P==='/api/slide-button'&&M==='POST'){const b=await body(req),[z,q]=String(b.link).split('/');if(!okId(z)||!okId(q))return json(res,400,{error:'link'});const r=await ppt(`button http://localhost:${PORT}/host#q=${z}/${q}`,'button',15e3);return r?.ok?json(res,200,{n:r.n}):json(res,409,{error:r?.m||'PowerPoint is not ready. Open your presentation, choose the slide, and try again.'})}
  if(P==='/api/quit'&&M==='POST'&&!HOSTED){json(res,200,{});setTimeout(stop,300);return}
  const m=P.match(/^\/api\/quiz\/([a-z0-9-]+)$/);
  if(m&&okId(m[1])){const id=m[1],old=loadQuiz(id);if(!old)return json(res,404,{error:'not found'});
    if(M==='GET')return json(res,200,old);
    const bk=path.join(QUIZ,'backup');fs.mkdirSync(bk,{recursive:true});
    if(M==='DELETE'){if(S.quiz===id)return json(res,409,{error:'This set is in use. Finish the session first.'});fs.renameSync(qfile(id),path.join(bk,`${id} deleted ${Date.now()}.json`));ver++;return json(res,200,{})}
    if(M==='PUT'){const q=clean(await body(req,3e6));fs.copyFileSync(qfile(id),path.join(bk,id+' previous.json'));write(qfile(id),JSON.stringify(q,null,1));if(S.quiz===id)refresh({id,...q});else ver++;return json(res,200,{id,...q})}}
  return json(res,404,{error:'not found'})}
function refresh(n){ // the set was edited during a session: keep votes unless the choices changed
  const sig=q=>JSON.stringify([q.type,q.opts]);for(const o of Q.questions){const m=n.questions.find(q=>q.id===o.id);if(!m||sig(m)!==sig(o)){delete S.done[o.id];delete S.first[o.id];delete S.mod[o.id];for(const p of people())delete p.a[o.id];if(S.at===o.id){setTimer(0);S.phase='lobby';S.at=null}}}
  Q=n;if(S.phase==='slides'){if(!Q.slides)S.phase='lobby';else S.slide=Math.min(S.slide,Q.slides.n)}changed()}

const server=http.createServer(async(req,res)=>{try{
  const u=new URL(req.url,'http://x'),P=u.pathname,M=req.method,local=/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(req.headers.host||'');
  res.setHeader('x-content-type-options','nosniff');res.setHeader('referrer-policy','no-referrer');res.setHeader('x-frame-options','DENY');
  res.setHeader('content-security-policy',"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'none'");
  if(P==='/api/ping'){res.writeHead(200,{'content-type':'text/plain','cache-control':'no-store','access-control-allow-origin':'*'});return res.end(PING)}
  if(P==='/api/version')return json(res,200,{version:VERSION});
  // phones
  if(P==='/api/state'){const p=person(u.searchParams.get('id'));if(!p)return json(res,404,{error:'join'});return u.searchParams.get('v')===pv()?none(res):json(res,200,phoneView(p))}
  if(P==='/api/join'&&M==='POST'){const b=await body(req);let id=b.id,p=person(id);const name=str(String(b.name||'').replace(/[\p{C}]/gu,''),24);
    if(!p){if(Object.keys(S.people).length>=MAX_PEOPLE)return json(res,429,{error:'full'});id=crypto.randomUUID();p=S.people[id]={name,a:{},t:{}}}else if(name&&!p.out&&name!==p.name){p.name=name;delete p.okn}hostChanged();return json(res,200,{id})}
  if(P==='/api/answer'&&M==='POST'){const b=await body(req),p=person(b.id),q=cur();if(!p)return json(res,404,{error:'join'});if(p.out)return json(res,403,{error:'blocked'});if(S.phase!=='open'||!q||b.q!==q.id)return json(res,409,{error:'closed'});
    if(typed(q)){const a=(Array.isArray(b.a)?b.a:[]).slice(0,q.type==='cloud'?q.max:1).filter(x=>typeof x==='string').map(x=>line(x,q.type==='cloud'?30:200)).filter((x,i,l)=>x&&l.findIndex(y=>wkey(y)===wkey(x))===i);if(a.length){p.a[q.id]=a;p.t[q.id]=Date.now()-(S.opened||Date.now())}else delete p.a[q.id];hostChanged();return json(res,200,{mine:a.length?a:null})}
    const a=[...new Set(Array.isArray(b.a)?b.a:[])].sort((x,y)=>x-y);if(a.some(i=>!Number.isInteger(i)||i<0||i>=q.opts.length)||(q.type!=='multi'&&a.length>1))return json(res,400,{error:'choice'});
    if(a.length){p.a[q.id]=a;p.t[q.id]=Date.now()-(S.opened||Date.now())}else delete p.a[q.id];hostChanged();return json(res,200,{mine:a.length?a:null})}
  if(P==='/api/ask'&&M==='POST'){const b=await body(req),p=person(b.id),t=str(b.text,240);if(!p)return json(res,404,{error:'join'});if(p.out)return json(res,403,{error:'blocked'});if(!t)return json(res,400,{error:'empty'});if(S.asks.length>=300||Date.now()-(p.asked||0)<8000)return json(res,429,{error:'wait'});p.asked=Date.now();S.asks.push({id:crypto.randomBytes(5).toString('hex'),text:t,name:p.name,by:b.id});SET.asks==='all'?changed():hostChanged();return json(res,200,{})}
  if(P.startsWith('/slides/')&&M==='GET'){const f=shared();if(!f||P!==f.u)return json(res,404,{error:'not shared'});res.setHeader('content-disposition',`attachment; filename="slides.pdf"; filename*=UTF-8''${encodeURIComponent(Q.title.replace(/[\\/:*?"<>|]/g,' ').trim()||'slides')}.pdf`);return sendFile(res,path.join(DECKS,Q.id+'.pdf'),'no-store')}
  if(P==='/api/asks'){const id=u.searchParams.get('id');if(!person(id))return json(res,404,{error:'join'});if(person(id).out)return json(res,403,{error:'blocked'});return json(res,200,byVotes(seen_()).slice(0,60).map(a=>({id:a.id,text:a.text,n:votes(a),me:!!a.votes?.[id]})))}
  if(P==='/api/vote'&&M==='POST'){const b=await body(req);if(!person(b.id))return json(res,404,{error:'join'});if(person(b.id).out)return json(res,403,{error:'blocked'});const a=seen_().find(x=>x.id===b.q);if(!a)return json(res,404,{error:'gone'});a.votes||={};if(b.on)a.votes[b.id]=1;else delete a.votes[b.id];hostChanged();return json(res,200,{n:votes(a),me:!!b.on})}
  // presenter: only from this computer, unless the app runs on a web host
  if(PRESENTER.has(P)||P.startsWith('/api/')){if(!local&&!HOSTED)return json(res,403,{error:'The presenter screens open only on the presenter computer.'});
    if(P.startsWith('/api/')){if(!isKey(req.headers['x-key']))return json(res,403,{error:'key'});if(P!=='/api/bye')usedAt=Date.now();return await presenter(req,res,P)}}
  if(M!=='GET'&&M!=='HEAD')return json(res,405,{error:'method'});
  const m=P.match(/^\/media\/([a-z0-9-]+\.(png|jpg|gif|webp))$/);if(m)return sendFile(res,path.join(MEDIA,m[1]),'public, max-age=604800');
  const f=FILES.get(P);if(!f)return json(res,404,{error:'not found'});
  if(local&&!HOSTED&&P!=='/'&&f.endsWith('.html')&&!f.endsWith('phone.html')&&!HERE.size){bye=false;byeAt=0;alone(true)}
  sendFile(res,f,/\.woff2$/.test(f)?'public, max-age=604800':'no-cache')
}catch(e){if(!res.headersSent)json(res,e&&e.code===413?413:400,{error:'bad request'});else res.end()}});
/* ---- closing the last window closes the program, so that its port is free again ---- */
// A page can also be closed before its line is open, on a slow start: its goodbye then starts the wait. If it was closed before it could even say goodbye (sent, but never heard of again), the long wait starts when it was sent.
// Each page of the program on this computer holds one open line. A page that is closed says so twice (code 4001 and /api/bye); a crash, a page put to sleep, or a page that a busy browser removes at once does not, and then we wait longer: a minute, or two hours if students have joined.
const HERE=new Set(),[W1,W2,W3,W4,W5]=(process.env.CLOSE_WAITS||'8,120,60,7200,600').split(',').map(x=>x*1000);let hereT,bye=false,byeAt=0,usedAt=0;
server.on('upgrade',(req,k)=>{const h=req.headers,id=h['sec-websocket-key'];k.on('error',()=>k.destroy());if(HOSTED||req.url!=='/api/here'||!id||!/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(h.host||'')||h.origin!=='http://'+h.host)return k.destroy();
  k.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+crypto.createHash('sha1').update(id+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')+'\r\n\r\n');
  if(k.destroyed)return;HERE.add(k);clearTimeout(hereT);const left=said=>{if(HERE.delete(k)&&!HERE.size){bye=said;alone()}}; // Chrome can keep the line itself open for many seconds after its goodbye: the goodbye counts
  k.on('data',d=>{if((d[0]&15)!==8)return;left(d.length>7&&(((d[6]^d[2])<<8)|(d[7]^d[3]))===4001);k.end(Buffer.from([0x88,0]));setTimeout(()=>k.destroy(),2000)});for(const e of ['end','close'])k.on(e,()=>{left(false);k.destroy()})}); // end: the browser hung up without a word, and the socket would stay half open for ever
function alone(sent){clearTimeout(hereT);const t=Date.now(),look=()=>{if(HERE.size||stopping||!SET.close||(sent&&usedAt>=t))return;if(byeAt>t-5000)bye=true;const live=S.quiz&&!['home','end'].includes(S.phase)&&people().length>0;
    if(!SL.st.show&&Date.now()-t>=(bye?live?W2:W1:live?W4:sent?W5:W3)-50){console.log('  The last window was closed. The program stops.');return stop()}hereT=setTimeout(look,Math.min(W1,5000))};hereT=setTimeout(look,W1)}
server.keepAliveTimeout=120000;server.headersTimeout=125000;
// Chrome, Edge and Brave can show the presenter screen in a window of its own, which is quick to switch to.
function appWindow(url){try{const q=(k,v)=>execFileSync('reg',['query',k,...v],{encoding:'utf8',windowsHide:true,stdio:['ignore','pipe','ignore']});
    const id=q('HKCU\\Software\\Microsoft\\Windows\\Shell\\Associations\\UrlAssociations\\http\\UserChoice',['/v','ProgId']).match(/REG_SZ\s+(\S+)/)[1],exe=q('HKCR\\'+id+'\\shell\\open\\command',['/ve']).match(/"([^"]+\.exe)"/i)[1];
    if(!/\\(chrome|msedge|brave)\.exe$/i.test(exe))return false;const c=spawn(exe,['--app='+url],{stdio:'ignore',detached:true});c.on('error',()=>{});c.unref();return true}catch{return false}}
const openBrowser=again=>{if(!(process.env.OPEN||again))return;const u=`http://localhost:${PORT}/host#k=${KEY}`;if(process.platform==='darwin'){const o=()=>void spawn('open',[u],{stdio:'ignore'}).on('error',()=>{});return MAC?void spawn(MAC,['--open',u],{stdio:'ignore'}).on('error',o).on('close',c=>c&&o()):o()}if(process.platform!=='win32')return;if(!appWindow(u))spawn('rundll32',['url.dll,FileProtocolHandler',u],{stdio:'ignore'});if(!again)setTimeout(()=>tell('app max'),3500)};
// Another copy with the same data still holds the port, for example one that lost its icon: it saves and stops, and this one continues where it was. The key goes only to a program that answers like ours.
let pptNotes=[];let asked=false;async function takeOver(){if(asked||HOSTED)return false;asked=true;const at='http://127.0.0.1:'+PORT,o=()=>({signal:AbortSignal.timeout(3000),redirect:'error'});try{const v=(await (await fetch(at+'/api/version',o())).json()).version;if(!/^\d+\.\d+\.\d+$/.test(v)||(process.env.APP!=='pipe'&&v===VERSION))return false;
    if(!(await fetch(at+'/api/quit',{...o(),method:'POST',headers:{'x-key':KEY}})).ok)return false;for(let k=0;k<40;k++){await new Promise(r=>setTimeout(r,250));try{await fetch(at+'/api/ping',o())}catch{restore();server.listen(PORT,'0.0.0.0',4096);return true}}}catch{}return false}
server.on('error',async e=>{if(e.code==='EADDRINUSE'&&await takeOver())return;if(e.code==='EADDRINUSE'&&process.env.APP==='pipe'){console.log('BUSY');setTimeout(()=>process.exit(1),200)}else if(e.code==='EADDRINUSE'){console.error(`\n  The live quiz is already running, or another program uses port ${PORT}.\n  Opening the presenter screen that is already there.\n`);openBrowser();setTimeout(()=>process.exit(1),500)}else{console.error('Could not start:',e.message);process.exit(1)}});
function stop(){if(stopping)return;stopping=true;S.closed=true;flush();archive();try{tun?.kill();SL.sock?.destroy();sp?.kill?.()}catch{}try{fs.rmSync(SNAP,{force:true})}catch{}process.exit()}
if(process.env.APP==='pipe')process.stdin.on('data',d=>{if(String(d).includes('open'))openBrowser(true)}).on('end',stop).on('error',stop); // started by the Windows program: ends together with it
for(const s of ['SIGINT','SIGTERM','SIGHUP','SIGBREAK'])process.on(s,stop);
// An unfinished session continues after a restart; one left for 6 hours is filed in results.
if(S.quiz&&Date.now()-Date.parse(S.touched||S.started)>6*3600e3){archive();S=fresh();Q=null}
server.listen(PORT,'0.0.0.0',()=>{NET.lan=HOSTED?[]:lan();
  console.log('\n  LIVE QUIZ PRO IS RUNNING.  Keep this window open; close it to stop.\n');
  console.log(`  Presenter:      ${HOSTED?process.env.PUBLIC_URL.replace(/\/$/,''):'http://localhost:'+PORT}/host${HOSTED?'#k=YOUR_PRESENTER_KEY':''}`);
  if(NET.lan.length)console.log('  Same Wi-Fi:     '+NET.lan.join('   '));
  if(HOSTED)netSet('ready',process.env.PUBLIC_URL.replace(/\/$/,''));else connect();
  slides();openBrowser();if(process.env.APP==='pipe')console.log('READY '+PORT)});

return{pv,flush(){flush()}}}
