/* ===================== Class tasks for the coaches (creative round 22; class summary, round 25) =====================
   A teacher makes a short set of coach tasks for a piece (rhythm in given bars, a scale degree against the drone, the phrase at a bar,
   long notes, a practice plan), with a word for each, and saves it as a file or a SCT1. code. A student opens the set (code, file or
   File › Open), plays a Marked play-through of the piece, and works through the tasks: each opens its coach at the right place and ticks
   itself off when the coach says it is done. The student saves an answers file (ticks, own notes, the piece's progress numbers), with
   no name in it, and sends it as they send other files. The teacher opens answers files and sees them as Student 1, 2… (file names are
   never shown or kept, answers aren't stored), with a class summary: each task done by how many, what to work on together, their notes
   and progress, saved as a page to print or copied as text. localStorage sc-coachset {draft, set, done, notes, pj}. window.SCCoachSets. */
(()=>{
const CT$=id=>document.getElementById(id),CTE=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const CTK='sc-coachset';
const CS=(()=>{try{return Object.assign({draft:null,set:null,done:{},notes:{},pj:{},qz:{}},JSON.parse(localStorage.getItem(CTK)||'{}'))}catch(_){return{draft:null,set:null,done:{},notes:{},pj:{},qz:{}}}})();if(!CS.qz||typeof CS.qz!=='object')CS.qz={};
const ctSave=()=>{try{localStorage.setItem(CTK,JSON.stringify({draft:CS.draft,set:CS.set,done:CS.done,notes:CS.notes,pj:CS.pj,qz:CS.qz,cnote:CS.cnote||null,addTerm:!!CS.addTerm}))}catch(_){}};
/* positions quiz (round 37): how many of 8 right first time ticks it, by the set's strictness (the same share on a shorter quiz) */
const QTH={gentle:5,normal:6,strict:7},qNeed=s=>QTH[(s&&s.strict)||'normal']||6,qW=q=>q?`${q.f} of ${q.n}`:'';
const ST={tab:null,code:'',msg:'',err:false,answers:null,ansErr:'',cn:null};
const isTeacher=()=>{try{return document.documentElement.dataset.role==='teacher'||(document.getElementById('scrole')||{}).value==='teacher'}catch(_){return false}};
const TOOLS={rhythm:'Rhythm in bars',tune:'Tuning: a scale degree',phrase:'Phrasing: the phrase at a bar',hairpin:'Dynamics: a hairpin at a bar',levels:'Dynamics: soft and loud contrast',shift:'Shifting: the shift at a bar',cross:'String crossings in a bar',posquiz:'Positions quiz (strings)',vib:'Vibrato: free vibrato',bowspeed:'Bow speed: an even 4-click bow',bownote:'Bow speed: the long note in a bar',artic:'Articulation: short and joined notes in a bar',long:'Long notes (winds)',plan:'Practice plan from the take'};
/* how strict the coaches' ticks are while a class set is open: gentle widens the windows (and lowers the dB steps), strict narrows them */
const STRICT={gentle:{k:1.4,w:'Gentle'},normal:{k:1,w:'Normal'},strict:{k:.7,w:'Strict'}};
function strictK(){const s=CS.set;return s&&STRICT[s.strict]?STRICT[s.strict].k:1}
/* practice plan length (round 38): a set can ask for a 5- or 15-minute plan instead of 10 */
const PLANS=[5,10,15],planOf=v=>{v=+v;return PLANS.includes(v)&&v!==10?v:null},planMin=()=>{const s=CS.set;return s&&s.plan?s.plan:10};
const DEGN=['1st (tonic)','2nd (supertonic)','3rd (mediant)','4th (subdominant)','5th (dominant)','6th (submediant)','7th (leading note)'];
const clampI=(v,a,b)=>{v=Math.round(+v);return Number.isFinite(v)&&v>=a&&v<=b?v:null};
const str=(v,n)=>String(v==null?'':v).replace(/[\u0000-\u001f]/g,' ').slice(0,n);
/* ---- checking what comes in ---- */
function cleanTask(x){if(!x||typeof x!=='object'||!TOOLS[x.tool])return null;const o={tool:x.tool,word:str(x.word,160)};
 if(x.tool==='rhythm'){o.b0=clampI(x.b0,1,999);o.b1=clampI(x.b1==null?x.b0:x.b1,1,999);if(o.b0==null||o.b1==null||o.b1<o.b0||o.b1-o.b0>3)return null}
 if(x.tool==='tune'){o.deg=x.deg==='scale'?'scale':clampI(x.deg,1,7);if(o.deg==null)return null}
 if(x.tool==='phrase'||x.tool==='hairpin'||x.tool==='shift'||x.tool==='cross'||x.tool==='bownote'||x.tool==='artic'){o.bar=clampI(x.bar,1,999);if(o.bar==null)return null}
 return o}
function cleanSet(o){if(!o||o.kind!=='sc-coachset'||!Array.isArray(o.tasks))return null;const tasks=o.tasks.slice(0,8).map(cleanTask);if(!tasks.length||tasks.some(x=>!x))return null;
 const s={kind:'sc-coachset',v:1,title:str(o.title,60).trim()||'Class tasks',note:str(o.note,300),piece:str(o.piece,80),tasks};if(STRICT[o.strict]&&o.strict!=='normal')s.strict=o.strict;if(planOf(o.plan))s.plan=planOf(o.plan);if(afterOf(o.after))s.after=afterOf(o.after);if(o.view==='simple'||o.view==='full')s.view=o.view;{const h=[s.title,s.piece,s.tasks];if(s.strict)h.push(s.strict);if(s.plan)h.push('plan'+s.plan);if(s.after)h.push('after'+s.after);if(s.view)h.push('view'+s.view);s.id=hashOf(JSON.stringify(h))}return s}
function cleanAns(o){if(!o||o.kind!=='sc-coachans'||!o.set||!Array.isArray(o.tasks))return null;
 const pr=o.progress&&typeof o.progress==='object'?{takes:clampI(o.progress.takes,0,99),beat:num01(o.progress.beat),tune:num01(o.progress.tune),ph:str(o.progress.ph,12)}:null;
 return{set:Object.assign({id:str(o.set.id,16),title:str(o.set.title,60),piece:str(o.set.piece,80)},STRICT[o.set.strict]&&o.set.strict!=='normal'?{strict:o.set.strict}:{},planOf(o.set.plan)?{plan:planOf(o.set.plan)}:{},afterOf(o.set.after)?{after:afterOf(o.set.after)}:{}),date:str(o.date,10),tasks:o.tasks.slice(0,8).map(x=>({i:clampI(x&&x.i,0,7),done:!!(x&&x.done),note:str(x&&x.note,300),label:str(x&&x.label,80),spec:x&&x.spec?cleanTask(Object.assign({},x.spec,{word:''})):null,score:x&&x.score&&clampI(x.score.n,1,99)&&clampI(x.score.f,0,99)!=null&&+x.score.f<=+x.score.n?{f:clampI(x.score.f,0,99),n:clampI(x.score.n,1,99)}:null})).filter(x=>x.i!=null),progress:pr,take:cleanTake(o.take),term:cleanTerm(o.term)}}
/* round 51: a student's own term summary, if they chose to add it: up to 12 sets, numbers only */
function cleanTerm(a){if(!Array.isArray(a))return null;const L=a.slice(0,12).map(e=>{if(!e||typeof e!=='object')return null;const c={};MTA.forEach(([k])=>{const v=clampI(e.c&&e.c[k],0,99);if(v!=null)c[k]=v});
 const of=clampI(e.of,1,8),done=Math.max(0,Math.floor(+e.done||0));return of==null?null:{title:str(e.title,60),date:DRE.test(e.date)?e.date:'',done:Math.min(done,of),of,beat:num01(e.beat),tune:num01(e.tune),c}}).filter(Boolean);return L.length?L:null}
const num01=v=>{v=+v;return Number.isFinite(v)&&v>=0&&v<=1?Math.round(v*100)/100:null};
/* round 45: a set made from a class summary remembers the id of the set it follows, so the next summary can say what changed */
const afterOf=x=>{const v=String(x||'');return /^[0-9a-f]{1,16}$/.test(v)?v:''};
function hashOf(s){let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return h.toString(16)}
const b64u=s=>btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unb64u=s=>decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'==='.slice((s.length+3)%4))));
const toCode=s=>'SCT1.'+b64u(JSON.stringify(Object.assign({kind:s.kind,v:1,title:s.title,note:s.note,piece:s.piece,tasks:s.tasks},s.strict?{strict:s.strict}:{},s.plan?{plan:s.plan}:{},s.after?{after:s.after}:{},s.view?{view:s.view}:{})));
function fromText(t){t=String(t||'').trim();if(!t)return{err:'Paste the class code first.'};const m=t.match(/SCT1\.([A-Za-z0-9_-]+)/);let o;
 try{o=m?JSON.parse(unb64u(m[1])):JSON.parse(t)}catch(_){return{err:'That code couldn’t be read. Check it was copied whole.'}}
 const s=cleanSet(o);return s?{set:s}:{err:'That isn’t a class tasks code.'}}
const readText=f=>f&&typeof f.text==='function'?f.text():new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result||''));r.onerror=()=>rej(r.error);r.readAsText(f)});
async function download(name,text){let dl=null;try{if(window.claude&&window.claude.use)dl=await window.claude.use('downloads')}catch(_){}
 if(dl){try{await dl.save({filename:name,data:text});return true}catch(e){msg(e&&e.code==='declined'?'Not saved.':'This file couldn’t be saved here.',e&&e.code!=='declined');return false}}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);return true}
const msg=(t,err)=>{ST.msg=t;ST.err=!!err;draw()};
const today=()=>new Date().toISOString().slice(0,10);
/* ---- the student's side ---- */
function useSet(s,how){CS.set=s;CS.done={};CS.notes={};CS.pj={};CS.qz={};ctSave();ST.tab='set';if(s.view&&window.SCSimple&&SCSimple.fromSet)try{SCSimple.set(s.view,true)}catch(_){}msg(`Opened “${s.title}” ${how}.${s.view==='simple'?' Your teacher chose the simple view: only the main tools.':s.view==='full'?' Your teacher chose the full view: every tool.':''}`)}
function takeFor(s){const L=window.__scFBTake;if(!L||!L.t)return null;if(!s.piece)return L.t;const a=String(L.t.title||''),b=s.piece;return a===b||a.split(' · ')[0]===b.split(' · ')[0]?L.t:null}
function taskLabel(x){if(x.tool==='rhythm')return`Rhythm: ${x.b0===x.b1?`bar ${x.b0}`:`bars ${x.b0}–${x.b1}`}`;if(x.tool==='tune')return x.deg==='scale'?'Tuning: a slow scale against the drone':`Tuning: the ${DEGN[x.deg-1]}`;
 if(x.tool==='phrase')return`Phrasing: the phrase at bar ${x.bar}`;if(x.tool==='hairpin')return`Dynamics: the hairpin at bar ${x.bar}`;if(x.tool==='levels')return'Dynamics: soft and loud contrast';if(x.tool==='shift')return`Shifting: the shift at bar ${x.bar}`;if(x.tool==='cross')return`String crossings: bar ${x.bar}`;if(x.tool==='posquiz')return'Positions quiz';if(x.tool==='vib')return'Vibrato: free vibrato';if(x.tool==='bowspeed')return'Bow speed: an even 4-click bow';if(x.tool==='bownote')return`Bow speed: the long note in bar ${x.bar}`;if(x.tool==='artic')return`Articulation: bar ${x.bar}`;if(x.tool==='long')return'Long notes';return'Practice plan from your take'}
function start(i){const x=CS.set&&CS.set.tasks[i];if(!x)return;startSpec(x,i)}
function startSpec(x,i){
 if(x.tool==='rhythm'&&window.SCRhythm)SCRhythm.openBars(x.b0,x.b1);
 else if(x.tool==='tune'&&window.SCTuneKey)SCTuneKey.openDegree(x.deg);
 else if(x.tool==='phrase'&&window.SCPhrase){const j=SCPhrase.openBar(x.bar);if(j!=null&&i!=null){CS.pj[i]=j;ctSave()}}
 else if(x.tool==='hairpin'&&window.SCPhrase)SCPhrase.openHairpin(x.bar);
 else if(x.tool==='levels'&&window.SCPhrase)SCPhrase.openLevels();
 else if(x.tool==='shift'&&window.SCShift)SCShift.openBar(x.bar);
 else if(x.tool==='cross'&&window.SCCross)SCCross.openBar(x.bar);
 else if(x.tool==='posquiz'&&window.SCShift)SCShift.openQuiz();
 else if(x.tool==='vib'&&window.SCVibrato)SCVibrato.open('tune');
 else if(x.tool==='bowspeed'&&window.SCBowSpeed)SCBowSpeed.open('drill');
 else if(x.tool==='artic'&&window.SCArtic)SCArtic.openBar(x.bar);
 else if(x.tool==='artic'){try{const j=events.findIndex((e,k)=>e&&barOf(k)===x.bar);if(j>=0)setCur(j)}catch(_){}if(window.SCWorkshop)SCWorkshop.open('bow')}
 else if(x.tool==='bownote'&&window.SCBowSpeed){let o=null;try{o=SCBowSpeed._t.longNotes().find(y=>y.bar===x.bar)}catch(_){}SCBowSpeed.openPiece(o?o.i:null)}
 else if(x.tool==='long'&&window.SCLongTone)SCLongTone.open();else if(x.tool==='plan'&&window.SCTakePlan)SCTakePlan.open()}
function tick(i,on){CS.done[i]=!!on;if(!on)delete CS.done[i];ctSave();draw()}
document.addEventListener('sc-coach-done',e=>{const d=e.detail||{},s=CS.set;if(!s)return;s.tasks.forEach((x,i)=>{if(CS.done[i])return;let hit=false;
  if(d.tool==='rhythm'&&x.tool==='rhythm')hit=d.b0===x.b0&&d.b1===x.b1;
  else if(d.tool==='tune'&&x.tool==='tune'){if(x.deg==='scale')hit=!!d.scale;else{try{hit=d.iv===SCTuneKey.degIv(x.deg)}catch(_){}}}
  else if(d.tool==='phrase'&&x.tool==='phrase')hit=CS.pj[i]===d.j;
  else if(d.tool==='hairpin'&&x.tool==='hairpin')hit=d.bar<=x.bar&&x.bar<=(d.b1||d.bar);
  else if(d.tool==='levels'&&x.tool==='levels')hit=true;
  else if(d.tool==='shift'&&x.tool==='shift')hit=d.bar===x.bar;
  else if(d.tool==='cross'&&x.tool==='cross')hit=d.bar===x.bar;
  else if(d.tool==='posquiz'&&x.tool==='posquiz'&&d.n>0&&(!s.piece||!d.title||String(d.title).split(' · ')[0]===String(s.piece).split(' · ')[0])){const q={f:clampI(d.first,0,99)||0,n:clampI(d.n,1,99)||8},b=CS.qz[i];if(!b||q.f/q.n>b.f/b.n)CS.qz[i]=q;hit=q.f/q.n>=qNeed(s)/8-1e-9}
  else if(d.tool==='vib'&&x.tool==='vib')hit=d.stage==='free';
  else if(d.tool==='bowspeed'&&x.tool==='bowspeed')hit=+d.beats>=4;
  else if(d.tool==='artic'&&x.tool==='artic')hit=d.bar===x.bar;
  else if(d.tool==='bowspeed'&&x.tool==='bownote'&&d.piece){try{hit=barOf(d.i)===x.bar}catch(_){}}
  if(hit)CS.done[i]=true});ctSave();draw()});
function progressFor(s){try{const P=window.SCProgress&&SCProgress._t.DB.pieces;if(!P)return null;const k=Object.keys(P).find(k=>P[k].title===s.piece||String(P[k].title).split(' · ')[0]===String(s.piece).split(' · ')[0]);if(!k)return null;
 const T=P[k].takes,l=T[T.length-1];return{takes:T.length,beat:l.beat,tune:l.tune,ph:l.ph?`${l.ph.shaped}/${l.ph.n}`:''}}catch(_){return null}}
/* round 39: the string-crossing bars that weren't even in the student's latest take of the set's piece (bar numbers only) */
const windNow=()=>{try{return!!inst.wind}catch(_){return false}};
const NOTE_RE=/^[A-G](♯|♭|#|b)?-?\d$/;
function cleanTake(x){if(!x||typeof x!=='object')return null;const o={};
 if(Array.isArray(x.cross))o.cross=[...new Set(x.cross.slice(0,8).map(b=>clampI(b,1,999)).filter(b=>b!=null))];
 if(Array.isArray(x.shift)){const seen=new Set();o.shift=x.shift.slice(0,8).map(y=>{const b=clampI(y&&y.bar,1,999),n=String(y&&y.n||'');return b==null||seen.has(b)?null:(seen.add(b),{bar:b,n:NOTE_RE.test(n)?n:''})}).filter(Boolean)}
 if(Array.isArray(x.tune)){const seen=new Set();o.tune=x.tune.slice(0,7).map(y=>{const d=clampI(y&&y.deg,1,7),c=clampI(y&&y.c,-60,60);return d==null||c==null||seen.has(d)?null:(seen.add(d),{deg:d,c})}).filter(Boolean)}
 if(Array.isArray(x.rhythm))o.rhythm=x.rhythm.slice(0,8).map(y=>{const a=clampI(y&&y.b0,1,999),b=clampI(y&&y.b1,1,999);return a==null||b==null||b<a||b-a>3||!RKIND.includes(y&&y.kind)?null:{b0:a,b1:b,kind:y.kind}}).filter(Boolean).slice(0,3);
 if(x.dyn&&typeof x.dyn==='object'){const D=x.dyn,seen=new Set(),hp=(Array.isArray(D.hp)?D.hp:[]).slice(0,8).map(y=>{const b=clampI(y&&y.bar,1,999);return b==null||seen.has(b)||!['cresc','dim'].includes(y&&y.kind)?null:(seen.add(b),{bar:b,kind:y.kind})}).filter(Boolean).slice(0,6);
  const n=clampI(D.lv&&D.lv.n,0,99),m=clampI(D.lv&&D.lv.miss,0,99),hpn=clampI(D.hpn,0,99);o.dyn={hp,hpn:hpn==null?hp.length:Math.max(hpn,hp.length),lv:{n:n==null?0:n,miss:m==null||n==null?0:Math.min(m,n)}}}
 if(x.vib&&typeof x.vib==='object'){const V=x.vib,n=clampI(V.n,1,20),g=clampI(V.good,0,20);if(n!=null){const bad=(Array.isArray(V.bad)?V.bad:[]).slice(0,6).map(y=>{const b=clampI(y&&y.bar,1,999),nm=String(y&&y.nm||'');return b==null||!VKIND.includes(y&&y.kind)?null:{bar:b,nm:NOTE_RE.test(nm)?nm:'',kind:y.kind}}).filter(Boolean).slice(0,4);
  o.vib={n,good:Math.min(g==null?0:g,n),bad}}}
 if(x.bow&&typeof x.bow==='object'){const n=clampI(x.bow.n,1,20);if(n!=null){const bad=(Array.isArray(x.bow.bad)?x.bow.bad:[]).slice(0,6).map(y=>{const b=clampI(y&&y.bar,1,999),nm=String(y&&y.nm||'');return b==null||!BSH.includes(y&&y.shape)?null:{bar:b,nm:NOTE_RE.test(nm)?nm:'',shape:y.shape}}).filter(Boolean);
  const seen=new Set();o.bow={n,bad:bad.filter(y=>!seen.has(y.bar)&&seen.add(y.bar)).slice(0,4)}}}
 if(x.phrase&&typeof x.phrase==='object'){const n=clampI(x.phrase.n,1,40);if(n!=null){const seen=new Set();o.phrase={n,bad:(Array.isArray(x.phrase.bad)?x.phrase.bad:[]).slice(0,6).map(y=>{const b=clampI(y&&y.bar,1,999);let b1=clampI(y&&y.b1,1,999);if(b1==null||b1<b||b1-b>16)b1=b;return b==null||!PKIND.includes(y&&y.kind)?null:{bar:b,b1,kind:y.kind}}).filter(y=>y&&!seen.has(y.bar)&&seen.add(y.bar)).slice(0,4)}}}
 if(x.art&&typeof x.art==='object'){const n=clampI(x.art.n,1,999);if(n!=null){const seen=new Set();o.art={n,bad:(Array.isArray(x.art.bad)?x.art.bad:[]).slice(0,6).map(y=>{const b=clampI(y&&y.bar,1,999);return b==null||!AKIND.includes(y&&y.kind)?null:{bar:b,kind:y.kind}}).filter(y=>y&&!seen.has(y.bar)&&seen.add(y.bar)).slice(0,4)}}}
 return o.cross||o.shift||o.tune||o.rhythm||o.dyn||o.vib||o.bow||o.phrase||o.art?o:null}
function takeCross(s){try{const t=takeFor(s);if(!t||windNow()||!window.SCCross||!SCCross.fromTake)return null;return SCCross.fromTake(t).map(b=>b.bar).slice(0,8)}catch(_){return null}}
/* round 51: articulation from the take. Written short notes (staccato, staccatissimo, spiccato) should sound short; notes inside a slur,
   except its last, should join on. A bar counts when half or more of its marked notes didn't come through. Guitar is left out. */
const AKIND=['short','joined'],AKW={short:'the staccato notes weren’t short',joined:'the slurred notes weren’t joined'},AKW2={short:'staccato notes weren’t short',joined:'slurred notes weren’t joined'};
function artMarks(){const out=[];let inS=false;try{events.forEach((e,i)=>{if(!e||!e.ns||!e.ns.length)return;const st=e.ns.some(n=>n.sl),sp=e.ns.some(n=>n.sle);
  const sh=e.ns.some(n=>n.stac||(Array.isArray(n.ar)&&n.ar.some(a=>a==='stac'||a==='stacc2'||a==='spic')));
  if(sh)out.push({i,want:'short'});else if((inS||st)&&!sp)out.push({i,want:'joined'});if(st)inS=true;if(sp)inS=false})}catch(_){}return out}
function takeArt(s){try{const t=takeFor(s);if(!t||!t.ana||!t.ana.notes||(!inst.bowed&&!inst.wind))return null;if(t.piece&&t.piece!==pieceKey())return null;
 const M=artMarks();if(!M.length)return null;const B={};M.forEach(m=>{const a=t.ana.notes[m.i];if(!a||a.silent||!a.art)return;const b=barOf(m.i);if(b==null)return;const o=B[b]=B[b]||{bar:b,n:0,f:{short:0,joined:0}};o.n++;
  if(m.want==='short'&&a.art==='legato')o.f.short++;else if(m.want==='joined'&&a.art==='short')o.f.joined++});
 const L=Object.values(B);if(!L.length)return null;const bad=L.filter(o=>o.f.short+o.f.joined>=Math.max(1,Math.ceil(o.n/2))).map(o=>({bar:o.bar,kind:o.f.short>=o.f.joined?'short':'joined'})).sort((p,q)=>p.bar-q.bar).slice(0,4);
 return{n:L.length,bad}}catch(_){return null}}
/* round 50: the student's own term summary, kept on this device only: one entry per set, written when they save their answers */
const MTK='sc-myterm',MT=(()=>{try{const a=JSON.parse(localStorage.getItem(MTK)||'[]');return Array.isArray(a)?a.filter(x=>x&&typeof x==='object').slice(-20):[]}catch(_){return[]}})();
function mtSave(){try{localStorage.setItem(MTK,JSON.stringify(MT.slice(-20)))}catch(_){}draw()}
const MTA=[['R','Rhythm'],['U','Tuning'],['S','Shifts'],['X','Crossings'],['D','Dynamics'],['P','Phrasing'],['A','Articulation'],['V','Vibrato'],['B','Bow speed']];
function myTermAdd(s,o){try{const t=o.take||{},c={};if(t.rhythm)c.R=t.rhythm.length;if(t.tune)c.U=t.tune.length;if(t.shift)c.S=t.shift.length;if(t.cross)c.X=t.cross.length;
 if(t.dyn)c.D=t.dyn.hp.length+(t.dyn.lv&&t.dyn.lv.miss?1:0);if(t.phrase)c.P=t.phrase.bad.length;if(t.art)c.A=t.art.bad.length;if(t.vib)c.V=t.vib.bad.length;if(t.bow)c.B=t.bow.bad.length;
 const e={id:s.id,title:str(s.title,60),date:o.date,at:Date.now(),done:o.tasks.filter(x=>x.done).length,of:o.tasks.length,beat:o.progress?o.progress.beat:null,tune:o.progress?o.progress.tune:null,c};
 const k=MT.findIndex(x=>x.id===s.id);if(k>=0)MT.splice(k,1);MT.push(e);mtSave()}catch(_){}}
const mtSum=e=>Object.values(e.c||{}).reduce((a,b)=>a+(+b||0),0);
function myTerm(now){const t0=(now||Date.now())-TERMWK*7*864e5;return MT.filter(e=>(e.at||0)>=t0).sort((a,b)=>(a.at||0)-(b.at||0))}
function myTermLines(L){const a=L[0],b=L[L.length-1],out=[];const fa=mtSum(a),fb=mtSum(b);
 out.push(fb<fa?`You had ${fb} ${fb===1?'thing':'things'} to work on in your latest take, down from ${fa} in your first set.`:fb>fa?`You had ${fb} things to work on in your latest take, up from ${fa} in your first set. Newer pieces are often harder, so this can still be progress.`:`You had ${fb} ${fb===1?'thing':'things'} to work on in your first set and in your latest one.`);
 const clear=MTA.filter(([k])=>a.c&&a.c[k]>0&&b.c&&b.c[k]===0).map(([,w])=>w.toLowerCase());if(clear.length)out.push(`Nothing to work on in ${andList(clear)} in your latest take, after some in your first set.`);
 if(a.beat!=null&&b.beat!=null&&L.length>1)out.push(`With the beat: ${pct(a.beat)} in your first set, ${pct(b.beat)} in your latest.`);return out}
function myTermHtml(){const L=myTerm();if(L.length<2)return'';return`<details class="jmdet ctmyterm" open><summary>Your term so far (${L.length} sets)</summary>
 <table class="small"><thead><tr><th>Set</th><th>Tasks done</th><th>With the beat</th><th>To work on</th></tr></thead><tbody>${L.map(e=>`<tr><td>${CTE(e.title)}</td><td>${e.done} of ${e.of}</td><td>${e.beat!=null?pct(e.beat):'–'}</td><td>${mtSum(e)}</td></tr>`).join('')}</tbody></table>
 <ul class="small">${myTermLines(L).map(x=>`<li>${CTE(x)}</li>`).join('')}</ul>
 <div class="cxact"><button type="button" data-ct="my-term-save">Save my term summary</button><button type="button" data-ct="my-term-clear">Clear it from this device</button></div>
 <p class="small">Kept only on this device, from the answers you saved in the last ${TERMWK} weeks. On a shared device, clear it when you finish.</p></details>`}
function myTermPage(){const L=myTerm();if(!L.length)return'';const E=CTE;return`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>My term summary</title><style>@page{size:A4;margin:14mm}body{font:13px/1.45 system-ui,sans-serif;color:#222;max-width:190mm;margin:1em auto;padding:0 1em}h1{font-size:19px}table{border-collapse:collapse;width:100%}th,td{border-bottom:1px solid #ccc;padding:4px 6px;text-align:left}th{font-size:11.5px;color:#555}td.c{text-align:center}.foot{color:#666;font-size:10.5px;margin-top:10px}</style></head><body>
<h1>My term summary</h1><p>${L.length} ${L.length===1?'set':'sets'} from the last ${TERMWK} weeks · made ${E(today())}</p>
<table><thead><tr><th>Set</th><th>Date</th><th>Tasks done</th><th>With the beat</th><th>In tune</th>${MTA.map(([,w])=>`<th class="c">${E(w)}</th>`).join('')}</tr></thead><tbody>${L.map(e=>`<tr><td>${E(e.title)}</td><td>${E(e.date||'')}</td><td>${e.done} of ${e.of}</td><td>${e.beat!=null?pct(e.beat):'–'}</td><td>${e.tune!=null?pct(e.tune):'–'}</td>${MTA.map(([k])=>`<td class="c">${e.c&&e.c[k]!=null?e.c[k]:'–'}</td>`).join('')}</tr>`).join('')}</tbody></table>
${L.length>1?`<ul>${myTermLines(L).map(x=>`<li>${E(x)}</li>`).join('')}</ul>`:''}
<p class="foot">Made in Strings Coach from the answers saved on this device. Each number counts the things to work on that the coach heard in your latest take for that set; – means it didn’t check that. The coach listens automatically and can be wrong, so check with your teacher.</p></body></html>`}
/* round 50: phrasing from the take: phrases judged, and those that didn't lean on their high point or whose ending bumped (start bar, end bar, kind) */
const PKIND=['flat','bump','flatbump'],PKW={flat:'didn’t lean on its high point',bump:'grew to its high point, but the ending bumped',flatbump:'didn’t lean on its high point, and the ending bumped'};
function takePhrase(s){try{const t=takeFor(s);if(!t||!window.SCPhrase)return null;const PH=SCPhrase._t;if(PH.P.t!==t)PH.load();if(PH.P.t!==t||!PH.P.list.length)return null;
 const st=PH.P.list.map((_,j)=>PH.stat(j)).filter(x=>x.kind!=='unknown');if(!st.length)return null;const bars=t.bars||[];
 return{n:st.length,bad:st.filter(x=>PKIND.includes(x.kind)).map(x=>({bar:bars[x.p.start],b1:bars[x.p.end],kind:x.kind})).filter(x=>x.bar!=null).slice(0,4)}}catch(_){return null}}
/* round 49: bow speed on the take's long notes (bowed strings): long notes measured and those whose sound faded or swelled,
   leaving out a fade under a written diminuendo or a swell under a written crescendo */
const BSH=['fade','swell','arch'],BSW={fade:'faded towards the end',swell:'got louder towards the end',arch:'swelled in the middle'};
function takeBow(s){try{const t=takeFor(s);if(!t||!window.SCBowSpeed||!inst.bowed||!t.ana||!t.ana.notes)return null;if(t.piece&&t.piece!==pieceKey())return null;
 const L=SCBowSpeed._t.longNotes(),hp=(t.dyn||[]).filter(d=>d.k==='cresc'||d.k==='dim');let n=0;const bad=[];
 L.forEach(o=>{const a=t.ana.notes[o.i];if(!a||a.silent||!a.shape)return;n++;if(!BSH.includes(a.shape))return;const w=hp.find(h=>o.i>=h.i&&o.i<=(h.i1!=null?h.i1:h.i));
  if(w&&((w.k==='dim'&&a.shape==='fade')||(w.k==='cresc'&&a.shape==='swell')))return;bad.push({bar:o.bar,nm:String(o.nm||'').slice(0,6),shape:a.shape,db:Math.abs(a.shapeDb||0)})});
 if(!n)return null;bad.sort((p,q)=>q.db-p.db);return{n,bad:bad.slice(0,4).map(b=>({bar:b.bar,nm:b.nm,shape:b.shape}))}}catch(_){return null}}
/* round 48: vibrato on the take's long notes (needs the take's recording): how many were measured, how many sang, and the notes that
   need work (bar, note name, kind). Straight notes count as neither. */
const VKIND=['above','below','fast','slow','uneven','wide','narrow'],VKW={above:'the waves went above the note',below:'the waves sat under the note',fast:'fast and tight',slow:'slow, like a wobble',uneven:'uneven',wide:'very wide',narrow:'very narrow'};
function takeVib(s){try{const t=takeFor(s);if(!t||!window.SCVibrato||!SCVibrato.fromTake)return null;const R=SCVibrato.fromTake(t);if(!R||!R.length)return null;
 return{n:R.length,good:R.filter(o=>o.v.kind==='good').length,bad:R.filter(o=>!o.v.ok&&VKIND.includes(o.v.kind)).slice(0,4).map(o=>({bar:o.bar,nm:String(o.nm||'').slice(0,6),kind:o.v.kind}))}}catch(_){return null}}
/* round 47: dynamics from the latest take: the written hairpins that didn't grow or fade (bar and kind), and how many of the written
   changes between levels (p to f and so on) came out the wrong way or too small. Only for pieces with dynamics marked. */
function takeDyn(s){try{const t=takeFor(s);if(!t||!Array.isArray(t.dyn)||!t.dyn.length)return null;const bar=i=>t.bars?t.bars[i]:(()=>{try{return barOf(i)}catch(_){return null}})();
 const hp=[],seen=new Set();t.dyn.filter(d=>(d.k==='cresc'||d.k==='dim')&&!d.ok).forEach(d=>{const b=bar(d.i);if(b!=null&&!seen.has(b)){seen.add(b);hp.push({bar:b,kind:d.k})}});
 const L=t.dyn.filter(d=>d.k==='level');return{hp:hp.slice(0,6),hpn:t.dyn.filter(d=>d.k==='cresc'||d.k==='dim').length,lv:{n:L.length,miss:L.filter(d=>!d.ok).length}}}catch(_){return null}}
/* round 44: the bars the student rushed, dragged, cut short or wandered in their latest take (bars and kind only) */
const RKIND=['rush','drag','long','uneven'],RKW={rush:'rushed',drag:'dragged',long:'cut a long note short',uneven:'wandered off the beat'};
function takeRhythm(s){try{const t=takeFor(s);if(!t||!window.SCRhythm)return null;const RH=SCRhythm._t;if(RH.R.t!==t)RH.load();if(RH.R.t!==t)return null;
 return RH.R.spots.filter(x=>x.score>0&&RKIND.includes(x.kind)).slice(0,3).map(x=>({b0:x.b0,b1:x.b1,kind:x.kind}))}catch(_){return null}}
/* bars counted per student, then neighbouring bars with the same habit joined (two bars at most) */
function rhythmRanges(TR){const by={};TR.forEach(t=>{const seen={};t.rhythm.forEach(y=>{for(let b=y.b0;b<=y.b1;b++)if(!seen[b]){seen[b]=1;const o=by[b]=by[b]||{bar:b,n:0,k:{}};o.n++;o.k[y.kind]=(o.k[y.kind]||0)+1}})});
 const bars=Object.values(by).map(o=>Object.assign(o,{kind:Object.entries(o.k).sort((p,q)=>q[1]-p[1])[0][0]})).sort((p,q)=>p.bar-q.bar),out=[];
 for(const o of bars){const L=out[out.length-1];if(L&&L.b1===o.bar-1&&L.b1===L.b0&&L.kind===o.kind&&L.n===o.n){L.b1=o.bar;continue}out.push({b0:o.bar,b1:o.bar,kind:o.kind,n:o.n})}
 return out.sort((p,q)=>q.n-p.n||p.b0-q.b0)}
const barsTxt=(a,b)=>a===b?`bar ${a}`:`bars ${a}–${b}`;
/* round 43: the scale degrees that leaned sharp or flat in the latest take (degree number and cents only; guitar frets fix tuning, so guitar sends none) */
function takeTune(s){try{const t=takeFor(s);if(!t||!window.SCTuneKey)return null;if(!inst.wind&&!inst.bowed)return null;const TK=SCTuneKey._t;if(TK.Q.t!==t)TK.load();if(TK.Q.t!==t||!TK.Q.key)return null;
 const out=[];TK.Q.deg.filter(g=>g.n>=3&&Math.abs(g.c)>=8).forEach(g=>{let d=null;for(let n=1;n<=7;n++)if(SCTuneKey.degIv(n)===g.iv){d=n;break}if(d)out.push({deg:d,c:Math.round(g.c)})});return out.slice(0,7)}catch(_){return null}}
/* round 42: the shifts that landed out of tune, late or unheard in the student's latest take of the set's piece (bar and note name only) */
function takeShift(s){try{const t=takeFor(s);if(!t||windNow()||!window.SCShift||!SCShift.missed)return null;const seen=new Set(),out=[];
 SCShift.missed(t).forEach(m=>{const b=m.x.bar;if(b==null||seen.has(b))return;seen.add(b);out.push({bar:b,n:String(m.x.n1||'').slice(0,6)})});return out.slice(0,8)}catch(_){return null}}
async function saveAnswers(){const s=CS.set;if(!s)return;const o={kind:'sc-coachans',v:1,set:Object.assign({id:s.id,title:s.title,piece:s.piece},s.strict?{strict:s.strict}:{},s.plan?{plan:s.plan}:{},s.after?{after:s.after}:{}),date:today(),tasks:s.tasks.map((x,i)=>Object.assign({i,done:!!CS.done[i],note:str(CS.notes[i],300),label:str(taskLabel(x),80),spec:{tool:x.tool,b0:x.b0,b1:x.b1,deg:x.deg,bar:x.bar}},x.tool==='posquiz'&&CS.qz[i]?{score:{f:CS.qz[i].f,n:CS.qz[i].n}}:{})),progress:progressFor(s)};{const tc=takeCross(s),tsh=takeShift(s),ttu=takeTune(s),trh=takeRhythm(s),tdy=takeDyn(s),tvb=takeVib(s),tbw=takeBow(s),tph=takePhrase(s),tar=takeArt(s);if(tc||tsh||ttu||trh||tdy||tvb||tbw||tph||tar)o.take=Object.assign({},tc?{cross:tc}:{},tsh?{shift:tsh}:{},ttu?{tune:ttu}:{},trh?{rhythm:trh}:{},tdy?{dyn:tdy}:{},tvb?{vib:tvb}:{},tbw?{bow:tbw}:{},tph?{phrase:tph}:{},tar?{art:tar}:{})}
 myTermAdd(s,o);if(CS.addTerm){const L=myTerm();if(L.length)o.term=L.slice(-12).map(e=>({title:e.title,date:e.date,done:e.done,of:e.of,beat:e.beat,tune:e.tune,c:e.c}))}
 if(await download(`class-tasks-answers-${today()}.json`,JSON.stringify(o,null,1)))msg('Answers saved, with no name in them. Send the file to your teacher the usual way.')}
/* ---- the teacher's side ---- */
function draft(){if(!CS.draft){let p='';try{p=pieceName()}catch(_){}CS.draft={title:'',note:'',piece:p,tasks:[{tool:'rhythm',b0:1,b1:2,word:''}]}}return CS.draft}
function readDraft(){const B=CT$('ctbody'),D=draft();if(!B)return D;const v=sel=>{const e=B.querySelector(sel);return e?e.value:''};D.title=v('[data-ctd="title"]');D.note=v('[data-ctd="note"]');D.piece=v('[data-ctd="piece"]');{const st=v('[data-ctd="strict"]');if(st)D.strict=st}{const pl=v('[data-ctd="plan"]');if(pl)D.plan=+pl}{const vw=B.querySelector('[data-ctd="view"]');if(vw)D.view=vw.value||''}
 D.tasks=[...B.querySelectorAll('.cttask')].map(r=>{const g=k=>{const e=r.querySelector(`[data-ctt="${k}"]`);return e?e.value:''};const tool=g('tool');return{tool,b0:g('b0'),b1:g('b1'),deg:g('deg'),bar:g('bar'),word:g('word')}});ctSave();return D}
function builtSet(){const D=readDraft();return cleanSet({kind:'sc-coachset',title:D.title,note:D.note,piece:D.piece,strict:D.strict,plan:D.plan,after:D.after,view:D.view,tasks:D.tasks})}
async function readAnswers(files){const out=[];ST.ansErr='';for(const f of[...files].slice(0,40)){try{const a=cleanAns(JSON.parse(await readText(f)));if(a)out.push(a)}catch(_){}}
 const bad=files.length-out.length;ST.answers=(ST.answers||[]).concat(out);ST.ansErr=bad?`${bad} ${bad===1?'file wasn’t':'files weren’t'} class task answers and ${bad===1?'was':'were'} left out.`:'';draw()}
/* ---- drawing ---- */
const pct=v=>v==null?'–':Math.round(v*100)+'%';
function setHtml(){const s=CS.set;if(!s)return cnShow()+openHtml();const t=takeFor(s),n=s.tasks.filter((_,i)=>CS.done[i]).length;
 return`${cnShow()}<h3 class="cth">${CTE(s.title)}</h3>${s.note?`<p class="ctnote">${CTE(s.note)}</p>`:''}
 <p class="small">${s.piece?`Piece: <b>${CTE(s.piece)}</b>. `:''}${s.strict?`Your teacher set the ticks to <b>${STRICT[s.strict].w}</b>. `:''}${s.plan?`Practice plans are <b>${s.plan} minutes</b> for this set. `:''}${t?'Your latest take of it is ready.':'Open the piece and play a Marked play-through first: each task works on your take.'} ${n} of ${s.tasks.length} done.</p>
 <ol class="ctlist">${s.tasks.map((x,i)=>{const on=!!CS.done[i];return`<li class="ctstep${on?' done':''}"><b>${on?'✓ ':''}${CTE(taskLabel(x))}</b>${x.word?`<p>${CTE(x.word)}</p>`:''}${x.tool==='posquiz'?`<p class="small">Name the position of each bar the quiz picks. It ticks when you get ${qNeed(s)} of 8 right first time (the same share if the piece has fewer bars).${CS.qz[i]?` Your best: ${qW(CS.qz[i])}.`:''}</p>`:''}
  <div class="ctact"><button type="button" class="primary" data-ct="start:${i}">Start</button><button type="button" data-ct="tick:${i}" aria-pressed="${on}">${on?'Done ✓':'Mark as done'}</button></div>
  <label class="small">My note <textarea rows="2" maxlength="300" data-ctn="${i}">${CTE(CS.notes[i]||'')}</textarea></label></li>`}).join('')}</ol>
 <div class="cxact"><button type="button" class="primary" data-ct="save-ans">Save my answers</button><button type="button" data-ct="close-set">Close this set</button></div>
 ${myTerm().length?`<label class="small ctaddterm"><input type="checkbox" id="ctaddterm"${CS.addTerm?' checked':''}> Add my term summary to my answers (the numbers in “Your term so far”, no name)</label>`:''}
 ${myTermHtml()}
 <p class="small">The answers file has your ticks, your notes, this piece’s progress numbers and, from your latest take, which phrases grew to their high point, which bars’ short and joined notes came through, how the vibrato and the bow went on the long notes, which hairpins and changes of level came through, which bars rushed or dragged, which scale degrees leaned sharp or flat, which shifts landed out of tune or late and which bars’ string crossings weren’t even. No name goes in it.</p>`}
function openHtml(){return`<p class="small">Paste the code from your teacher, or open the file they sent.</p><textarea id="ctcode" rows="3" placeholder="SCT1.…">${CTE(ST.code)}</textarea>
 <div class="cxact"><button type="button" class="primary" data-ct="open-code">Open the set</button><button type="button" data-ct="open-file">Open a file…</button></div><input type="file" id="ctfile" accept=".json,application/json" hidden>`}
/* the hairpins written in the piece open now, so the teacher can pick a bar */
function hpOpen(){try{const pt=song&&song.parts&&song.parts[+(document.getElementById('part')||{}).value||0];if(!pt||!pt.dyn||!events)return[];
 return pt.dyn.filter(m=>m.k==='wedge'&&(m.v==='cresc'||m.v==='dim')).sort((a,b)=>a.q-b.q).map(m=>{const i=events.findIndex(e=>e&&e.q>=m.q-1e-6);return i<0?null:{bar:barOf(i),kind:m.v}}).filter(x=>x&&x.bar!=null).slice(0,12)}catch(_){return[]}}
function makeHtml(){const D=draft(),HP=hpOpen();
 const row=(x,i)=>`<li class="cttask"><select data-ctt="tool" aria-label="Task ${i+1}">${Object.keys(TOOLS).map(k=>`<option value="${k}"${x.tool===k?' selected':''}>${TOOLS[k]}</option>`).join('')}</select>
  <span class="ctin" data-show="rhythm"${x.tool==='rhythm'?'':' hidden'}>bars <input type="number" min="1" max="999" data-ctt="b0" value="${CTE(x.b0||1)}" aria-label="From bar"> to <input type="number" min="1" max="999" data-ctt="b1" value="${CTE(x.b1||x.b0||1)}" aria-label="To bar"></span>
  <span class="ctin" data-show="tune"${x.tool==='tune'?'':' hidden'}><select data-ctt="deg" aria-label="Scale degree">${DEGN.map((n,k)=>`<option value="${k+1}"${+x.deg===k+1?' selected':''}>${n}</option>`).join('')}<option value="scale"${x.deg==='scale'?' selected':''}>slow scale</option></select></span>
  <span class="ctin" data-show="phrase hairpin shift cross bownote artic"${x.tool==='phrase'||x.tool==='hairpin'||x.tool==='shift'||x.tool==='cross'||x.tool==='bownote'||x.tool==='artic'?'':' hidden'}>bar <input type="number" min="1" max="999" data-ctt="bar" value="${CTE(x.bar||1)}" aria-label="Bar"></span>
  ${x.tool==='hairpin'?`<span class="small ctin">${HP.length?`In the piece open now: ${HP.map(h=>`bar ${h.bar} (${h.kind==='cresc'?'crescendo':'diminuendo'})`).join(', ')}.`:'Open the piece to see its hairpins.'}</span>`:''}<input type="text" maxlength="160" data-ctt="word" placeholder="A word to the class (optional)" value="${CTE(x.word||'')}"><button type="button" data-ct="del:${i}" aria-label="Remove task ${i+1}">✕</button></li>`;
 return`<label class="small">Title <input type="text" maxlength="60" data-ctd="title" value="${CTE(D.title)}" placeholder="e.g. River Song, week 3"></label>
 <label class="small">Piece <input type="text" maxlength="80" data-ctd="piece" value="${CTE(D.piece)}"></label>
 <label class="small">Note to the class <textarea rows="2" maxlength="300" data-ctd="note">${CTE(D.note)}</textarea></label>
 <label class="small">How strict the ticks are <select data-ctd="strict">${Object.keys(STRICT).map(k=>`<option value="${k}"${(D.strict||'normal')===k?' selected':''}>${STRICT[k].w}${k==='gentle'?': wider windows, smaller dynamic steps':k==='strict'?': narrower windows, bigger dynamic steps':': the coach’s usual rules'}</option>`).join('')}</select></label>
 <label class="small">Practice plan length <select data-ctd="plan">${PLANS.map(m=>`<option value="${m}"${(D.plan||10)===m?' selected':''}>${m} minutes${m===5?': one main step':m===15?': room for more steps':''}</option>`).join('')}</select></label>
 <label class="small">Student view <select data-ctd="view">${[['','Leave it to each student'],['simple','Simple: only the main tools'],['full','Full: every tool']].map(([k,n])=>`<option value="${k}"${(D.view||'')===k?' selected':''}>${n}</option>`).join('')}</select></label>
 <ol class="cttasks">${D.tasks.map(row).join('')}</ol>${D.tasks.length<8?'<button type="button" data-ct="add">+ Add a task</button>':''}
 <div class="cxact"><button type="button" class="primary" data-ct="save-set">Save as a file</button><button type="button" data-ct="show-code">Show a code</button></div>
 ${ST.code&&ST.tab==='make'?`<label class="small">Class code (copy it into a message or your class page)<textarea readonly rows="3" id="ctshow">${CTE(ST.code)}</textarea></label>`:''}
 <h3 class="cth">Read answers</h3><p class="small">Open the answers files your students sent. They show as Student 1, 2… in the order opened; names and file names aren’t shown or kept, and nothing is stored.</p>
 <button type="button" data-ct="open-ans">Open answers files…</button><input type="file" id="ctans" accept=".json,application/json" multiple hidden>
 ${ST.answers&&ST.answers.length?'<button type="button" data-ct="forget-ans">Close all answers</button>':''}
 ${ST.ansErr?`<p class="jmwarn">${CTE(ST.ansErr)}</p>`:''}${ST.answers?sumHtml()+ansHtml():''}`}
/* ---- the class summary ---- */
/* a task back from its label, for answers files made before tasks were saved in them */
function fromLabel(l){l=String(l||'');let m;
 if(m=/^Rhythm: bars? (\d+)(?:–(\d+))?/.exec(l))return cleanTask({tool:'rhythm',b0:+m[1],b1:+(m[2]||m[1]),word:''});
 if(/^Tuning: a slow scale/.test(l))return cleanTask({tool:'tune',deg:'scale',word:''});
 if(m=/^Tuning: the (\d)(?:st|nd|rd|th)/.exec(l))return cleanTask({tool:'tune',deg:+m[1],word:''});
 if(m=/^Phrasing: the phrase at bar (\d+)/.exec(l))return cleanTask({tool:'phrase',bar:+m[1],word:''});
 if(m=/^Dynamics: the hairpin at bar (\d+)/.exec(l))return cleanTask({tool:'hairpin',bar:+m[1],word:''});
 if(/^Dynamics: soft and loud contrast/.test(l))return cleanTask({tool:'levels',word:''});
 if(m=/^Shifting: the shift at bar (\d+)/.exec(l))return cleanTask({tool:'shift',bar:+m[1],word:''});
 if(m=/^String crossings: bar (\d+)/.exec(l))return cleanTask({tool:'cross',bar:+m[1],word:''});
 if(/^Positions quiz/.test(l))return cleanTask({tool:'posquiz',word:''});
 if(/^Vibrato/.test(l))return cleanTask({tool:'vib',word:''});if(m=/^Articulation: bar (\d+)/.exec(l))return cleanTask({tool:'artic',bar:+m[1],word:''});if(m=/^Bow speed: the long note in bar (\d+)/.exec(l))return cleanTask({tool:'bownote',bar:+m[1],word:''});if(/^Bow speed/.test(l))return cleanTask({tool:'bowspeed',word:''});
 if(/^Long notes/.test(l))return cleanTask({tool:'long',word:''});if(/^Practice plan/.test(l))return cleanTask({tool:'plan',word:''});return null}
/* crossing bars that half the class or more bumped in their takes, not already a task (up to 2) */
function crossNext(M){if(!M||!M.takeX||M.takeX.n<1)return[];const have=new Set(M.tasks.filter(t=>t.spec&&t.spec.tool==='cross').map(t=>t.spec.bar));
 return M.takeX.cross.filter(c=>c.n>=Math.max(1,Math.ceil(M.takeX.n/2))&&!have.has(c.bar)).slice(0,2).map(c=>c.bar)}
/* shift bars that half or more of those who sent takes missed, not already a task (up to 2) */
function shiftNext(M){if(!M||!M.takeS||M.takeS.n<1)return[];const have=new Set(M.tasks.filter(t=>t.spec&&t.spec.tool==='shift').map(t=>t.spec.bar));
 return M.takeS.shift.filter(c=>c.n>=Math.max(1,Math.ceil(M.takeS.n/2))&&!have.has(c.bar)).slice(0,2).map(c=>c.bar)}
/* degrees that half or more of those who sent takes played leaning the same way, not already a tuning task (up to 2) */
function tuneNext(M){if(!M||!M.takeU||M.takeU.n<1)return[];const have=new Set(M.tasks.filter(t=>t.spec&&t.spec.tool==='tune').map(t=>t.spec.deg)),used=new Set();
 return M.takeU.tune.filter(g=>g.n>=Math.max(1,Math.ceil(M.takeU.n/2))&&!have.has(g.deg)&&!used.has(g.deg)&&used.add(g.deg)).slice(0,2)}
const degShort=d=>DEGN[d-1].split(' (')[0],degLong=d=>`${degShort(d)} (${DEGN[d-1].split(' (')[1].replace(')','')})`;
/* bars that half or more of those who sent takes rushed or dragged, not overlapping a rhythm task already in the set (up to 2) */
function rhythmNext(M){if(!M||!M.takeR||M.takeR.n<1)return[];const have=M.tasks.filter(t=>t.spec&&t.spec.tool==='rhythm').map(t=>t.spec),out=[];
 for(const r of M.takeR.rhythm){if(out.length>=2)break;if(r.n<Math.max(1,Math.ceil(M.takeR.n/2)))continue;if(have.concat(out).some(h=>!(r.b1<h.b0||r.b0>h.b1)))continue;out.push(r)}return out}
/* hairpins that half or more of those who sent takes missed (up to 2, not already a hairpin task at that bar), and the soft and loud
   contrast task when half or more of those whose piece has level changes missed one and the set has no such task */
function dynLine(M){const D=M.takeD,P=[];D.hp.slice(0,3).forEach(h=>P.push(`the ${HPW(h.kind)} in bar ${h.bar} ${HPV(h.kind)} for ${h.n} of ${D.n}`));
 if(D.lvN)P.push(`${D.lvMiss} of ${D.lvN} missed a change between soft and loud`);return P.length?P.join('; ')+'.':'every hairpin and change of level came through.'}
function dynNext(M){const out={hp:[],lv:false};if(!M||!M.takeD||M.takeD.n<1)return out;const D=M.takeD,have=new Set(M.tasks.filter(t=>t.spec&&t.spec.tool==='hairpin').map(t=>t.spec.bar));
 out.hp=D.hp.filter(h=>h.n>=Math.max(1,Math.ceil(D.n/2))&&!have.has(h.bar)).slice(0,2);
 out.lv=D.lvN>0&&D.lvMiss>=Math.max(1,Math.ceil(D.lvN/2))&&!M.tasks.some(t=>t.spec&&t.spec.tool==='levels');return out}
function artLine(M){const A=M.takeA;return A.bars.length?A.bars.slice(0,3).map(o=>`in bar ${o.bar}, ${AKW2[o.kind]} for ${o.n} of ${A.n}`).join('; ')+'.':'every marked short and joined note came through.'}
/* up to two bars whose short or joined notes half or more of the senders missed, not already articulation tasks */
function artNext(M){if(!M||!M.takeA||!M.takeA.n)return[];const have=new Set(M.tasks.filter(t=>t.spec&&t.spec.tool==='artic').map(t=>t.spec.bar));
 return M.takeA.bars.filter(o=>o.n>=Math.max(1,Math.ceil(M.takeA.n/2))&&!have.has(o.bar)).slice(0,2)}
const termsLine=M=>`${M.terms.n} ${M.terms.n===1?'student':'students'} added their term summary: things to work on went down for ${M.terms.down}${M.terms.up?` and up for ${M.terms.up}`:''} since their first set.`;
const phW=o=>`the phrase in ${barsTxt(o.bar,o.b1)}`;
function phraseLine(M){const P=M.takeP;return P.phrases.length?P.phrases.slice(0,3).map(o=>`${phW(o)} ${PKW[o.kind]} for ${o.n} of ${P.n}`).join('; ')+'.':'every phrase grew to its high point and relaxed.'}
/* up to two phrases that half or more of the senders didn't shape, not already phrase tasks (a phrase task covers its bar) */
function phraseNext(M){if(!M||!M.takeP||!M.takeP.n)return[];const have=M.tasks.filter(t=>t.spec&&t.spec.tool==='phrase').map(t=>t.spec.bar);
 return M.takeP.phrases.filter(o=>o.n>=Math.max(1,Math.ceil(M.takeP.n/2))&&!have.some(b=>b>=o.bar&&b<=o.b1)).slice(0,2)}
function bowLine(M){const B=M.takeB;return B.notes.length?B.notes.slice(0,3).map(o=>`the long note in bar ${o.bar}${o.nm?` (${o.nm})`:''} ${BSW[o.shape]} for ${o.n} of ${B.n}`).join('; ')+'.':'every long note kept the same sound to the end of the bow.'}
/* up to two bars whose long note faded or swelled for half or more of those who sent long notes, not already a bow speed task */
function bowNext(M){if(!M||!M.takeB||!M.takeB.n)return[];const have=new Set(M.tasks.filter(t=>t.spec&&t.spec.tool==='bownote').map(t=>t.spec.bar));
 return M.takeB.notes.filter(o=>o.n>=Math.max(1,Math.ceil(M.takeB.n/2))&&!have.has(o.bar)).slice(0,2)}
function vibLine(M){const V=M.takeV,P=[];V.notes.slice(0,3).forEach(o=>P.push(`bar ${o.bar}${o.nm?` (${o.nm})`:''}: ${VKW[o.kind]} for ${o.n} of ${V.n}`));
 P.push(`${V.anyGood} of ${V.n} had at least one warm, even vibrato`);return P.join('; ')+'.'}
/* the free vibrato task when half or more of those who sent measured long notes had a vibrato to work on, and the set has none */
function vibNext(M){return!!(M&&M.takeV&&M.takeV.n&&M.takeV.anyBad>=Math.max(1,Math.ceil(M.takeV.n/2))&&!M.tasks.some(t=>t.spec&&t.spec.tool==='vib'))}
const HPW=k=>k==='cresc'?'crescendo':'diminuendo',HPV=k=>k==='cresc'?'didn’t grow':'didn’t fade';
const fromTakes=M=>crossNext(M).length+shiftNext(M).length+tuneNext(M).length+rhythmNext(M).length+dynNext(M).hp.length+(dynNext(M).lv?1:0)+(vibNext(M)?1:0)+bowNext(M).length+phraseNext(M).length+artNext(M).length;
/* what the next set would add from the takes, as phrases (shared by the next-set message and the class report) */
const andList=L=>L.length<2?(L[0]||''):L.slice(0,-1).join(', ')+(L.some(x=>/ and /.test(x))?', and ':' and ')+L[L.length-1];
function nextFx(M){const XB=crossNext(M),SB=shiftNext(M),UB=tuneNext(M),RB=rhythmNext(M),DN=dynNext(M),VB=vibNext(M),BW=bowNext(M),PN=phraseNext(M),AN=artNext(M);
 return[AN.length?`articulation in ${AN.map(o=>`bar ${o.bar}`).join(' and ')}`:'',PN.length?`shaping the ${PN.length===1?'phrase':'phrases'} in ${PN.map(o=>barsTxt(o.bar,o.b1)).join(' and ')}`:'',BW.length?`bow speed on the long ${BW.length===1?'note':'notes'} in ${BW.map(o=>`bar ${o.bar}`).join(' and ')}`:'',DN.hp.length?`the ${DN.hp.length===1?'hairpin':'hairpins'} in ${DN.hp.map(h=>`bar ${h.bar}`).join(' and ')}`:'',DN.lv?'soft and loud contrast':'',VB?'free vibrato':'',RB.length?`rhythm in ${RB.map(r=>barsTxt(r.b0,r.b1)).join(' and ')}`:'',UB.length?`tuning the ${UB.map(g=>degShort(g.deg)).join(' and ')}`:'',SB.length?`the ${SB.length===1?'shift':'shifts'} in ${SB.map(b=>`bar ${b}`).join(' and ')}`:'',XB.length?`string crossings in ${XB.map(b=>`bar ${b}`).join(' and ')}`:''].filter(Boolean)}
function nextSet(){const M=summary();if(!M)return;const XB=crossNext(M),SB=shiftNext(M),UB=tuneNext(M),RB=rhythmNext(M),DN=dynNext(M),VB=vibNext(M),BW=bowNext(M),PN=phraseNext(M),AN=artNext(M);const T=M.together.filter(t=>t.spec);if(!T.length&&!XB.length&&!SB.length&&!UB.length&&!RB.length&&!DN.hp.length&&!DN.lv&&!VB&&!BW.length&&!PN.length&&!AN.length){msg('These tasks can’t be rebuilt from the answers files. Make the set again in Make a set.',true);return}
 CS.draft={title:(M.title.replace(/\s*\(next\)$/,'')+' (next)').slice(0,60),note:'',piece:M.piece,strict:M.strict||undefined,plan:M.plan||undefined,after:afterOf(M.id)||undefined,tasks:T.map(t=>Object.assign({},t.spec,{word:'Most of the class still had this one.'})).concat(RB.map(r=>({tool:'rhythm',b0:r.b0,b1:r.b1,word:`In most of your takes, ${r.b0===r.b1?'this bar':'these bars'} ${RKW[r.kind]}.`}))).concat(DN.hp.map(h=>({tool:'hairpin',bar:h.bar,word:`In most of your takes, the ${HPW(h.kind)} in this bar ${HPV(h.kind)}.`}))).concat(AN.map(o=>({tool:'artic',bar:o.bar,word:o.kind==='short'?'In most of your takes, the staccato notes in this bar weren’t short. Stop the bow after each one, slowly at first.':'In most of your takes, the slurred notes in this bar weren’t joined. Keep the bow moving through the slur.'}))).concat(PN.map(o=>({tool:'phrase',bar:o.bar,word:`In most of your takes, this phrase ${PKW[o.kind]}. Find its high point and grow towards it.`}))).concat(BW.map(o=>({tool:'bownote',bar:o.bar,word:`In most of your takes, the long note in this bar ${BSW[o.shape]}. Keep the bow speed the same all the way.`}))).concat(VB?[{tool:'vib',word:`In most of your takes, the vibrato on the long notes needs work${M.takeV.kind?`: most often ${VKW[M.takeV.kind]}`:''}.`}]:[]).concat(DN.lv?[{tool:'levels',word:'In most of your takes, the soft and loud passages sounded too alike.'}]:[]).concat(UB.map(g=>({tool:'tune',deg:g.deg,word:`In most of your takes, the ${degShort(g.deg)} of the scale leaned ${g.dir>0?'sharp':'flat'}.`}))).concat(SB.map(b=>({tool:'shift',bar:b,word:'In most of your takes, the shift in this bar landed out of tune or late.'}))).concat(XB.map(b=>({tool:'cross',bar:b,word:'In most of your takes, a string crossing in this bar wasn’t even.'}))).slice(0,8)};ctSave();ST.code='';ST.tab='make';
 const fx=andList(nextFx(M));
 msg(`The next set has ${T.length?`the ${T.length} ${T.length===1?'task':'tasks'} most of the class still had`:''}${T.length&&fx?', plus ':''}${fx?`${fx} from their takes`:''}. Change the words if you like, then save it or show a code.`);const B=CT$('ctbody');if(B&&B.scrollTo)try{B.scrollTo(0,0)}catch(_){}}
const phR=s=>{const m=/^(\d+)\/(\d+)$/.exec(String(s||''));return m&&+m[2]?+m[1]/+m[2]:null};
const median=a=>{const v=a.filter(x=>x!=null).sort((x,y)=>x-y);return v.length?v[v.length>>1]:null};
/* what each set's takes found, as counts only (no students), kept on the teacher's device for the next summary; up to 20 sets */
const PGK='sc-classprog';const PG=(()=>{try{const o=JSON.parse(localStorage.getItem(PGK)||'{}');return o&&typeof o==='object'?o:{}}catch(_){return{}}})();
function snapTake(M){if(!M||!afterOf(M.id)||!(M.takeR||M.takeU||M.takeS||M.takeX||M.takeD||M.takeV||M.takeB||M.takeP||M.takeA))return;
 PG[M.id]={title:M.title,date:M.to||'',N:M.N,R:M.takeR?{n:M.takeR.n,l:M.takeR.rhythm.slice(0,8)}:null,U:M.takeU?{n:M.takeU.n,l:M.takeU.tune.slice(0,8)}:null,S:M.takeS?{n:M.takeS.n,l:M.takeS.shift.slice(0,8).map(x=>({bar:x.bar,n:x.n,nm:x.nm}))}:null,X:M.takeX?{n:M.takeX.n,l:M.takeX.cross.slice(0,8)}:null,D:M.takeD?{n:M.takeD.n,l:M.takeD.hp.slice(0,8),lvN:M.takeD.lvN,lvMiss:M.takeD.lvMiss}:null,V:M.takeV?{n:M.takeV.n,bad:M.takeV.anyBad}:null,A:M.takeA?{n:M.takeA.n,l:M.takeA.bars.slice(0,8)}:null,P:M.takeP?{n:M.takeP.n,l:M.takeP.phrases.slice(0,8).map(o=>({bar:o.bar,b1:o.b1,n:o.n,kind:o.kind}))}:null,B:M.takeB?{n:M.takeB.n,l:M.takeB.notes.slice(0,8).map(o=>({bar:o.bar,nm:o.nm,n:o.n}))}:null,at:Date.now()};
 const ks=Object.keys(PG).sort((a,b)=>(PG[b].at||0)-(PG[a].at||0));ks.slice(20).forEach(k=>delete PG[k]);try{localStorage.setItem(PGK,JSON.stringify(PG))}catch(_){}}
/* the last set's problems that half or more of its senders shared, compared with this set's takes */
function sinceLast(M){const P=M&&M.after&&PG[M.after];if(!P)return null;const out=[],half=(g)=>Math.max(1,Math.ceil(g.n/2));
 const one=(was,wn,now,nn,txt)=>{if(!nn)return;const p=was/wn,q=now/nn;out.push({ok:now===0,less:now>0&&q<p,w:txt,was:`${was} of ${wn}`,now:`${now} of ${nn}`})};
 if(P.R&&M.takeR)P.R.l.filter(r=>r.n>=half(P.R)).forEach(r=>{const hit=M.takeR.rhythm.filter(x=>x.kind===r.kind&&!(x.b1<r.b0||x.b0>r.b1)).reduce((a,x)=>Math.max(a,x.n),0);one(r.n,P.R.n,hit,M.takeR.n,`${cap1(barsTxt(r.b0,r.b1))} ${RKW[r.kind]}`)});
 if(P.U&&M.takeU)P.U.l.filter(g=>g.n>=half(P.U)).forEach(g=>{const x=M.takeU.tune.find(y=>y.deg===g.deg&&y.dir===g.dir);one(g.n,P.U.n,x?x.n:0,M.takeU.n,`The ${degShort(g.deg)} leaned ${g.dir>0?'sharp':'flat'}`)});
 if(P.S&&M.takeS)P.S.l.filter(c=>c.n>=half(P.S)).forEach(c=>{const x=M.takeS.shift.find(y=>y.bar===c.bar);one(c.n,P.S.n,x?x.n:0,M.takeS.n,`The shift ${c.nm?`into the ${c.nm} `:''}in bar ${c.bar} was out of tune or late`)});
 if(P.X&&M.takeX)P.X.l.filter(c=>c.n>=half(P.X)).forEach(c=>{const x=M.takeX.cross.find(y=>y.bar===c.bar);one(c.n,P.X.n,x?x.n:0,M.takeX.n,`String crossings in bar ${c.bar} weren’t even`)});
 if(P.D&&M.takeD){P.D.l.filter(h=>h.n>=half(P.D)).forEach(h=>{const x=M.takeD.hp.find(y=>y.bar===h.bar);one(h.n,P.D.n,x?x.n:0,M.takeD.n,`The ${HPW(h.kind)} in bar ${h.bar} ${HPV(h.kind)}`)});
  if(P.D.lvN&&P.D.lvMiss>=Math.max(1,Math.ceil(P.D.lvN/2))&&M.takeD.lvN)one(P.D.lvMiss,P.D.lvN,M.takeD.lvMiss,M.takeD.lvN,'Missed a change between soft and loud')}
 if(P.A&&M.takeA)P.A.l.filter(o=>o.n>=half(P.A)).forEach(o=>{const x=M.takeA.bars.find(y=>y.bar===o.bar);one(o.n,P.A.n,x?x.n:0,M.takeA.n,`In bar ${o.bar}, ${AKW2[o.kind]}`)});
 if(P.P&&M.takeP)P.P.l.filter(o=>o.n>=half(P.P)).forEach(o=>{const x=M.takeP.phrases.find(y=>y.bar===o.bar);one(o.n,P.P.n,x?x.n:0,M.takeP.n,`${cap1(phW(o))} wasn’t shaped`)});
 if(P.B&&M.takeB)P.B.l.filter(o=>o.n>=half(P.B)).forEach(o=>{const x=M.takeB.notes.find(y=>y.bar===o.bar);one(o.n,P.B.n,x?x.n:0,M.takeB.n,`The long note in bar ${o.bar}${o.nm?` (${o.nm})`:''} didn’t stay even`)});
 if(P.V&&M.takeV&&P.V.bad>=Math.max(1,Math.ceil(P.V.n/2)))one(P.V.bad,P.V.n,M.takeV.anyBad,M.takeV.n,'Vibrato on the long notes needed work');
 return out.length?{title:P.title,date:P.date,list:out}:{title:P.title,date:P.date,list:[]}}
const cap1=s=>s?s[0].toUpperCase()+s.slice(1):s;
const sinceW=o=>o.ok?`✓ ${o.w}: ${o.was} last set, none of ${o.now.split(' of ')[1]} now.`:o.less?`${o.w}: fewer this time, ${o.now} (was ${o.was}).`:`${o.w}: still ${o.now} (was ${o.was}).`;
function sets(){const A=ST.answers||[],G={};A.forEach((a,k)=>{const id=a.set.id||a.set.title;(G[id]=G[id]||{id,title:a.set.title,who:[]}).who.push(k)});return Object.values(G).sort((x,y)=>y.who.length-x.who.length)}
function summary(){const A=ST.answers||[],S=sets();if(!S.length)return null;const g=S.find(x=>x.id===ST.sumSet)||S[0],who=g.who,N=who.length,after=(who.map(k=>A[k].set.after).find(Boolean))||'';
 let mine=null;try{const b=CS.draft?cleanSet({kind:'sc-coachset',title:CS.draft.title,note:CS.draft.note,piece:CS.draft.piece,strict:CS.draft.strict,plan:CS.draft.plan,tasks:CS.draft.tasks}):null;if(b&&b.id===g.id)mine=b}catch(_){}
 const idx=new Set();who.forEach(k=>A[k].tasks.forEach(x=>idx.add(x.i)));
 const tasks=[...idx].sort((x,y)=>x-y).map(i=>{const lab=(who.map(k=>(A[k].tasks.find(x=>x.i===i)||{}).label).find(Boolean))||(mine&&mine.tasks[i]?taskLabel(mine.tasks[i]):`Task ${i+1}`);
  const done=who.filter(k=>{const x=A[k].tasks.find(y=>y.i===i);return x&&x.done}),notes=who.map(k=>{const x=A[k].tasks.find(y=>y.i===i);return x&&x.note?{k,note:x.note}:null}).filter(Boolean);
  const spec=(who.map(k=>(A[k].tasks.find(x=>x.i===i)||{}).spec).find(Boolean))||(mine&&mine.tasks[i]?cleanTask(Object.assign({},mine.tasks[i],{word:''})):null)||fromLabel(lab);
  const scores=who.map(k=>{const x=A[k].tasks.find(y=>y.i===i);return x&&x.score?{k,f:x.score.f,n:x.score.n}:null}).filter(Boolean);
  return{i,label:lab,spec,done:done.length,todo:who.filter(k=>!done.includes(k)),notes,scores}});
 const P=who.map(k=>A[k].progress).filter(Boolean),dates=who.map(k=>A[k].date).filter(Boolean).sort();
 const piece=(who.map(k=>A[k].set.piece).find(Boolean))||(mine&&mine.piece)||'',strict=(who.map(k=>A[k].set.strict).find(Boolean))||(mine&&mine.strict)||'',plan=(who.map(k=>A[k].set.plan).find(Boolean))||(mine&&mine.plan)||null;
 const TK=who.map(k=>A[k].take).filter(t=>t&&t.cross),cx={};TK.forEach(t=>t.cross.forEach(b=>{cx[b]=(cx[b]||0)+1}));
 const TS=who.map(k=>A[k].take).filter(t=>t&&t.shift),sx={},sn={};TS.forEach(t=>t.shift.forEach(y=>{sx[y.bar]=(sx[y.bar]||0)+1;if(y.n&&!sn[y.bar])sn[y.bar]=y.n}));
 const TA=who.map(k=>A[k].take).filter(t=>t&&t.art),ax={};TA.forEach(t=>t.art.bad.forEach(y=>{(ax[y.bar]=ax[y.bar]||{bar:y.bar,k:{},n:0}).n++;ax[y.bar].k[y.kind]=(ax[y.bar].k[y.kind]||0)+1}));
 const takeA=TA.length?{n:TA.length,bars:Object.values(ax).map(o=>({bar:o.bar,n:o.n,kind:Object.entries(o.k).sort((p,q)=>q[1]-p[1])[0][0]})).sort((p,q)=>q.n-p.n||p.bar-q.bar)}:null;
 const TT=who.map(k=>({k,t:A[k].term})).filter(x=>x.t&&x.t.length>1),terms=TT.length?{n:TT.length,down:TT.filter(x=>mtSum(x.t[x.t.length-1])<mtSum(x.t[0])).length,up:TT.filter(x=>mtSum(x.t[x.t.length-1])>mtSum(x.t[0])).length}:null;
 const TP=who.map(k=>A[k].take).filter(t=>t&&t.phrase),px={};TP.forEach(t=>t.phrase.bad.forEach(y=>{(px[y.bar]=px[y.bar]||{bar:y.bar,b1:y.b1,k:{},n:0}).n++;px[y.bar].k[y.kind]=(px[y.bar].k[y.kind]||0)+1}));
 const takeP=TP.length?{n:TP.length,phrases:Object.values(px).map(o=>({bar:o.bar,b1:o.b1,n:o.n,kind:Object.entries(o.k).sort((p,q)=>q[1]-p[1])[0][0]})).sort((p,q)=>q.n-p.n||p.bar-q.bar)}:null;
 const TB=who.map(k=>A[k].take).filter(t=>t&&t.bow),bx={};TB.forEach(t=>t.bow.bad.forEach(y=>{(bx[y.bar]=bx[y.bar]||{bar:y.bar,nm:y.nm,sh:{},n:0}).n++;bx[y.bar].sh[y.shape]=(bx[y.bar].sh[y.shape]||0)+1}));
 const takeB=TB.length?{n:TB.length,notes:Object.values(bx).map(o=>({bar:o.bar,nm:o.nm,n:o.n,shape:Object.entries(o.sh).sort((p,q)=>q[1]-p[1])[0][0]})).sort((p,q)=>q.n-p.n||p.bar-q.bar)}:null;
 const TV=who.map(k=>A[k].take).filter(t=>t&&t.vib),vx={},vk={};TV.forEach(t=>t.vib.bad.forEach(y=>{const k=y.bar+'|'+y.kind;(vx[k]=vx[k]||{bar:y.bar,nm:y.nm,kind:y.kind,n:0}).n++;vk[y.kind]=(vk[y.kind]||0)+1}));
 const takeV=TV.length?{n:TV.length,anyBad:TV.filter(t=>t.vib.bad.length).length,anyGood:TV.filter(t=>t.vib.good>0).length,notes:Object.values(vx).sort((p,q)=>q.n-p.n||p.bar-q.bar),kind:(Object.entries(vk).sort((p,q)=>q[1]-p[1])[0]||[null])[0]}:null;
 const TD=who.map(k=>A[k].take).filter(t=>t&&t.dyn),hx={};TD.forEach(t=>t.dyn.hp.forEach(y=>{const k=y.bar;(hx[k]=hx[k]||{bar:y.bar,kind:y.kind,n:0}).n++}));
 const LV=TD.filter(t=>t.dyn.lv.n>0),takeD=TD.length?{n:TD.length,hp:Object.values(hx).sort((p,q)=>q.n-p.n||p.bar-q.bar),lvN:LV.length,lvMiss:LV.filter(t=>t.dyn.lv.miss>0).length}:null;
 const TR=who.map(k=>A[k].take).filter(t=>t&&t.rhythm),takeR=TR.length?{n:TR.length,rhythm:rhythmRanges(TR)}:null;
 const TU=who.map(k=>A[k].take).filter(t=>t&&t.tune),ux={};TU.forEach(t=>t.tune.forEach(y=>{const k=y.deg+(y.c>0?'+':'-');(ux[k]=ux[k]||{deg:y.deg,dir:y.c>0?1:-1,n:0,cs:[]}).n++;ux[k].cs.push(y.c)}));
 const takeU=TU.length?{n:TU.length,tune:Object.values(ux).map(g=>({deg:g.deg,dir:g.dir,n:g.n,c:Math.round(g.cs.reduce((a,b)=>a+b,0)/g.cs.length)})).sort((p,q)=>q.n-p.n||Math.abs(q.c)-Math.abs(p.c))}:null;
 const takeS=TS.length?{n:TS.length,shift:Object.entries(sx).map(([b,n])=>({bar:+b,n,nm:sn[b]||''})).sort((p,q)=>q.n-p.n||p.bar-q.bar)}:null;
 const takeX=TK.length?{n:TK.length,cross:Object.entries(cx).map(([b,n])=>({bar:+b,n})).sort((p,q)=>q.n-p.n||p.bar-q.bar)}:null;
 return{id:g.id,title:g.title,piece,strict,plan,after,takeX,takeS,takeU,takeR,takeD,takeV,takeB,takeP,takeA,terms,N,who,tasks,together:tasks.filter(t=>t.done<N/2),allDone:who.filter(k=>A[k].tasks.length&&A[k].tasks.every(x=>x.done)),
  prog:P.length?{n:P.length,beat:median(P.map(p=>p.beat)),tune:median(P.map(p=>p.tune)),ph:median(P.map(p=>phR(p.ph))),lowBeat:P.map(p=>p.beat).filter(x=>x!=null).sort((x,y)=>x-y)[0]}:null,
  from:dates[0]||'',to:dates[dates.length-1]||'',sets:sets().length}}
try{CS.cnote=CS.cnote?cleanClassNote(CS.cnote):null}catch(_){CS.cnote=null}
/* ---- one note to the whole class (round 31): written from the summary, one file for everyone, no names ---- */
function cleanClassNote(o){if(!o||o.kind!=='sc-classnote')return null;const note=str(o.note,600).trim();if(!note)return null;
 const focus=(Array.isArray(o.focus)?o.focus:[]).slice(0,3).map(x=>cleanTask(Object.assign({},x,{word:''}))).filter(Boolean);
 return{kind:'sc-classnote',v:1,date:/^\d{4}-\d\d-\d\d$/.test(String(o.date||''))?o.date:'',set:{id:str(o.set&&o.set.id,16),title:str(o.set&&o.set.title,60),piece:str(o.set&&o.set.piece,80)},note,focus}}
function cnSuggest(M){const L=[],N=M.N;
 if(M.together.length)L.push(`Most of the class still had ${M.together.length===1?'this':'these'}: ${M.together.map(t=>t.label).join('; ')}. Let’s work on ${M.together.length===1?'it':'them'} this week.`);
 const best=M.tasks.filter(t=>t.done>=N/2).sort((a,b)=>b.done-a.done)[0];if(best)L.push(`${best.done} of you finished “${best.label}”. Well done.`);
 if(M.allDone.length)L.push(`${M.allDone.length} of you finished every task.`);
 if(M.prog&&M.prog.beat!=null)L.push(`In your latest takes, about ${Math.round(M.prog.beat*100)}% of notes were with the beat across the class.`);
 L.push('Play a Marked play-through first, then try the tasks below.');return L}
function cnHtml(M){const C=ST.cn;if(!C||C.set!==M.id)return'';const sug=cnSuggest(M),T=M.together.filter(t=>t.spec);
 return`<div class="ctcn"><h4 class="cth">Note to the whole class</h4><p class="small">One note every student opens beside their class tasks. It saves as one file with no names in it; send it the way you sent the set.</p>
 <textarea rows="4" maxlength="600" data-ctcn="text" aria-label="Note to the whole class">${CTE(C.text)}</textarea>
 <p class="small">Add a line from the summary:</p><div class="ctsug">${sug.map((x,j)=>`<button type="button" data-ct="cnsug:${j}">${CTE(x)}</button>`).join('')}</div>
 ${T.length?`<p class="small">Tasks to point the class to (up to 3):</p>${T.slice(0,6).map((t,j)=>`<label class="small ctfoc"><input type="checkbox" data-ctcf="${j}"${C.focus.includes(j)?' checked':''}> ${CTE(t.label)}</label>`).join('')}`:''}
 <div class="cxact"><button type="button" class="primary" data-ct="cn-save">Save the note for the class</button><button type="button" data-ct="cn-copy">Copy it as text</button><button type="button" data-ct="cn-close">Close</button></div></div>`}
function cnBuilt(M){const C=ST.cn,T=M.together.filter(t=>t.spec);return cleanClassNote({kind:'sc-classnote',date:today(),set:{id:M.id,title:M.title,piece:M.piece},note:C.text,focus:C.focus.filter(j=>T[j]).slice(0,3).map(j=>T[j].spec)})}
function cnText(n){return[n.note,...(n.focus.length?['',`Work on: ${n.focus.map(taskLabel).join('; ')}.`]:[])].join('\n')}
function useClassNote(n){CS.cnote=n;ctSave();ST.tab='set';msg('Note from your teacher opened. It’s kept on this device only.')}
function cnShow(){const n=CS.cnote;if(!n)return'';
 return`<div class="ctcnote"><p class="small"><b>From your teacher, to the whole class</b>${n.date?` · ${CTE(n.date)}`:''}${n.set.title?` · ${CTE(n.set.title)}`:''}</p><p class="ctcnt">${CTE(n.note).replace(/\n/g,'<br>')}</p>
 ${n.focus.length?`<ul class="ctfl">${n.focus.map((x,j)=>`<li><span>${CTE(taskLabel(x))}</span> <button type="button" data-ct="cnstart:${j}">Start</button></li>`).join('')}</ul>`:''}
 <div class="cxact"><button type="button" data-ct="cn-del">Remove this note</button></div></div>`}
const stu=k=>`Student ${k+1}`,stuList=a=>a.map(stu).join(', ');
function sinceHtml(M){if(!M.after)return'';const P=sinceLast(M);
 if(!P)return'<p class="small ctsince">This set follows an earlier set, but that set’s summary hasn’t been opened on this device, so there’s nothing to compare yet.</p>';
 const lead=`<b>Since the last set</b> (${CTE(P.title)}${P.date?`, answers to ${CTE(P.date)}`:''})`;
 return P.list.length?`<div class="ctsince"><p class="small">${lead}:</p><ul class="small ctsincel">${P.list.map(o=>`<li class="${o.ok?'ok':''}">${CTE(sinceW(o))}</li>`).join('')}</ul></div>`:`<p class="small ctsince">${lead}: no problem was shared by half the class last time, or this set’s takes don’t cover it, so there’s nothing to compare.</p>`}
function sumHtml(){const M=summary();if(!M)return'';const S=sets();snapTake(M);
 return`<section class="ctsum"><h3 class="cth">Class summary</h3>${S.length>1?`<label class="small">Set <select id="ctsumset">${S.map(x=>`<option value="${CTE(x.id)}"${x.id===M.id?' selected':''}>${CTE(x.title)} (${x.who.length})</option>`).join('')}</select></label>`:''}
 <p class="small"><b>${CTE(M.title)}</b> · ${M.N} ${M.N===1?'student':'students'}${M.from?` · answers from ${CTE(M.from)}${M.to!==M.from?` to ${CTE(M.to)}`:''}`:''}${M.allDone.length?` · ${M.allDone.length} finished every task`:''}.</p>
 ${M.together.length?`<p class="ctwork"><b>Work on together:</b> ${M.together.map(t=>CTE(t.label)).join('; ')}. Fewer than half the class ticked ${M.together.length===1?'it':'these'} off.</p>`:'<p class="ctmsg">At least half the class finished every task.</p>'}
 <table class="cttab"><thead><tr><th scope="col">Task</th><th scope="col">Done</th><th scope="col">Still to do</th></tr></thead><tbody>${M.tasks.map(t=>`<tr><td>${CTE(t.label)}</td><td><span class="ctbar" aria-hidden="true"><i style="width:${Math.round(t.done/M.N*100)}%"></i></span> ${t.done} of ${M.N}</td><td>${t.todo.length?CTE(stuList(t.todo)):'–'}</td></tr>`).join('')}</tbody></table>
 ${M.tasks.filter(t=>t.scores&&t.scores.length).map(t=>{const r=t.scores.map(q=>q.f/q.n).sort((a,b)=>a-b),md=r[r.length>>1];return`<p class="small ctqz"><b>${CTE(t.label)}, best first-time scores:</b> ${t.scores.map(q=>`${CTE(stu(q.k))}: ${q.f} of ${q.n}`).join('; ')}. Middle of the class: about ${Math.round(md*8)} of 8.${t.todo.length?` ${CTE(stuList(t.todo))} ${t.todo.length===1?'hasn’t':'haven’t'} reached it yet.`:''}</p>`}).join('')}
 ${sinceHtml(M)}
 ${M.takeA?`<p class="small ctar"><b>Articulation in their takes</b> (${M.takeA.n?M.takeA.n:0} of ${M.N} sent it): ${CTE(artLine(M))}${artNext(M).length?` The next set adds articulation in ${artNext(M).map(o=>`bar ${o.bar}`).join(' and ')}.`:''}</p>`:''}
 ${M.terms?`<p class="small ctterms"><b>Term summaries:</b> ${CTE(termsLine(M))}</p>`:''}
 ${M.takeP?`<p class="small ctph"><b>Phrasing in their takes</b> (${M.takeP.n} of ${M.N} sent phrases): ${CTE(phraseLine(M))}${phraseNext(M).length?` The next set adds ${CTE(andList(phraseNext(M).map(phW)))}.`:''}</p>`:''}
 ${M.takeB?`<p class="small ctbw"><b>Bow speed in their takes</b> (${M.takeB.n} of ${M.N} sent long notes): ${CTE(bowLine(M))}${bowNext(M).length?` The next set adds the long ${bowNext(M).length===1?'note':'notes'} in ${bowNext(M).map(o=>`bar ${o.bar}`).join(' and ')}.`:''}</p>`:''}
 ${M.takeV?`<p class="small ctvb"><b>Vibrato in their takes</b> (${M.takeV.n} of ${M.N} sent long notes): ${CTE(vibLine(M))}${vibNext(M)?' The next set adds free vibrato.':''}</p>`:''}
 ${M.takeD?`<p class="small ctdy"><b>Dynamics in their takes</b> (${M.takeD.n} of ${M.N} sent them): ${dynLine(M)}${(()=>{const D=dynNext(M),p=[];if(D.hp.length)p.push(`the ${D.hp.length===1?'hairpin':'hairpins'} in ${D.hp.map(h=>`bar ${h.bar}`).join(' and ')}`);if(D.lv)p.push('soft and loud contrast');return p.length?` The next set adds ${p.join(' and ')}.`:''})()}</p>`:''}
 ${M.takeR?`<p class="small ctrh"><b>Rhythm in their takes</b> (${M.takeR.n} of ${M.N} sent them): ${M.takeR.rhythm.length?M.takeR.rhythm.slice(0,4).map(r=>`${barsTxt(r.b0,r.b1)} ${RKW[r.kind]} for ${r.n} of ${M.takeR.n}`).join('; ')+'.':'every bar held the beat.'}${rhythmNext(M).length?` The next set adds rhythm in ${rhythmNext(M).map(r=>barsTxt(r.b0,r.b1)).join(' and ')}.`:''}</p>`:''}
 ${M.takeU?`<p class="small cttu"><b>Tuning in their takes</b> (${M.takeU.n} of ${M.N} sent them): ${M.takeU.tune.length?M.takeU.tune.slice(0,4).map(g=>`the ${degLong(g.deg)} leaned ${g.dir>0?'sharp':'flat'} for ${g.n} of ${M.takeU.n} (about ${Math.abs(g.c)} cents)`).join('; ')+'.':'every scale degree sat close to the middle.'}${tuneNext(M).length?` The next set adds tuning the ${tuneNext(M).map(g=>degShort(g.deg)).join(' and ')}.`:''}</p>`:''}
 ${M.takeS?`<p class="small ctsh"><b>Shifts in their takes</b> (${M.takeS.n} of ${M.N} sent them): ${M.takeS.shift.length?M.takeS.shift.slice(0,4).map(c=>`the shift ${c.nm?`into the ${CTE(c.nm)} `:''}in bar ${c.bar} was out of tune or late for ${c.n} of ${M.takeS.n}`).join('; ')+'.':'every shift landed in tune and on time.'}${shiftNext(M).length?` The next set adds the ${shiftNext(M).length===1?'shift':'shifts'} in ${shiftNext(M).map(b=>`bar ${b}`).join(' and ')}.`:''}</p>`:''}
 ${M.takeX?`<p class="small ctcx"><b>String crossings in their takes</b> (${M.takeX.n} of ${M.N} sent them): ${M.takeX.cross.length?M.takeX.cross.slice(0,4).map(c=>`bar ${c.bar} wasn’t even for ${c.n} of ${M.takeX.n}`).join('; ')+'.':'every crossing was even.'}${crossNext(M).length?` The next set adds ${crossNext(M).map(b=>`bar ${b}`).join(' and ')}.`:''}</p>`:''}
 ${M.prog?`<p class="small">Latest take of the piece (${M.prog.n} of ${M.N} sent their numbers): typical ${pct(M.prog.beat)} with the beat${M.prog.tune!=null?`, ${pct(M.prog.tune)} in tune`:''}${M.prog.ph!=null?`, ${pct(M.prog.ph)} of phrases shaped`:''}${M.prog.lowBeat!=null&&M.prog.n>1?`; lowest with the beat ${pct(M.prog.lowBeat)}`:''}.</p>`:''}
 ${M.tasks.some(t=>t.notes.length)?`<details class="jmdet"><summary>Their notes, by task</summary>${M.tasks.filter(t=>t.notes.length).map(t=>`<p class="small"><b>${CTE(t.label)}</b></p><ul class="ctnotes">${t.notes.map(n=>`<li>${stu(n.k)}: “${CTE(n.note)}”</li>`).join('')}</ul>`).join('')}</details>`:''}
 <div class="cxact">${M.together.some(t=>t.spec)||fromTakes(M)?'<button type="button" class="primary" data-ct="next-set">Make the next set from these</button>':''}<button type="button"${M.together.some(t=>t.spec)||fromTakes(M)?'':' class="primary"'} data-ct="sum-save">Save the summary to print</button><button type="button" data-ct="rep-save">Save a one-page report</button>${Object.keys(PG).length>=2?'<button type="button" data-ct="term-save">Save a term report</button>':''}<button type="button" data-ct="sum-copy">Copy it as text</button><button type="button" data-ct="cn-open">Write a note to the whole class</button></div>
 ${cnHtml(M)}
 ${Object.keys(PG).length>=2?`<p class="small ctterm">Term for the term report: <input type="date" id="cttermfrom" value="${CTE(TERM.from)}" aria-label="Term starts"> to <input type="date" id="cttermto" value="${CTE(TERM.to)}" aria-label="Term ends"> ${termOn()?`(${termSets().length} ${termSets().length===1?'set':'sets'} kept on this device fall in it)`:`(blank uses the last ${TERMWK} weeks)`}</p>`:''}
 <p class="small">The summary uses Student 1, 2… as above. It holds no names.</p></section>
 <h3 class="cth">Each student</h3>`}
function sumText(M){const L=[`Class summary: ${M.title}`,`${M.N} ${M.N===1?'student':'students'}${M.from?`, answers from ${M.from}${M.to!==M.from?` to ${M.to}`:''}`:''}.`,''];
 if(M.together.length)L.push(`Work on together: ${M.together.map(t=>t.label).join('; ')}.`,'');
 M.tasks.forEach(t=>L.push(`${t.label}: ${t.done} of ${M.N} done${t.todo.length?` (still to do: ${stuList(t.todo)})`:''}.`));
 if(M.prog)L.push('',`Latest take: typical ${pct(M.prog.beat)} with the beat${M.prog.tune!=null?`, ${pct(M.prog.tune)} in tune`:''}${M.prog.ph!=null?`, ${pct(M.prog.ph)} of phrases shaped`:''} (${M.prog.n} of ${M.N} sent numbers).`);
 {const P=M.after&&sinceLast(M);if(P&&P.list.length)L.push('',`Since the last set (${P.title}):`,...P.list.map(o=>'  '+sinceW(o)))}
 if(M.takeA)L.push('',`Articulation in their takes (${M.takeA.n} sent it): ${artLine(M)}`);
 if(M.terms)L.push('',`Term summaries: ${termsLine(M)}`);
 if(M.takeP)L.push('',`Phrasing in their takes (${M.takeP.n} sent phrases): ${phraseLine(M)}`);
 if(M.takeB)L.push('',`Bow speed in their takes (${M.takeB.n} sent long notes): ${bowLine(M)}`);
 if(M.takeV)L.push('',`Vibrato in their takes (${M.takeV.n} sent long notes): ${vibLine(M)}`);
 if(M.takeD)L.push('',`Dynamics in their takes (${M.takeD.n} sent them): ${dynLine(M)}`);
 if(M.takeR)L.push('',`Rhythm in their takes (${M.takeR.n} sent them): ${M.takeR.rhythm.length?M.takeR.rhythm.slice(0,4).map(r=>`${barsTxt(r.b0,r.b1)} ${RKW[r.kind]} for ${r.n}`).join('; '):'every bar held the beat'}.`);
 if(M.takeU)L.push('',`Tuning in their takes (${M.takeU.n} sent them): ${M.takeU.tune.length?M.takeU.tune.slice(0,4).map(g=>`the ${degShort(g.deg)} leaned ${g.dir>0?'sharp':'flat'} for ${g.n}`).join('; '):'every scale degree sat close to the middle'}.`);
 if(M.takeS)L.push('',`Shifts in their takes (${M.takeS.n} sent them): ${M.takeS.shift.length?M.takeS.shift.slice(0,4).map(c=>`bar ${c.bar}${c.nm?` (into the ${c.nm})`:''} out of tune or late for ${c.n}`).join('; '):'every shift landed in tune and on time'}.`);
 if(M.takeX)L.push('',`String crossings in their takes (${M.takeX.n} sent them): ${M.takeX.cross.length?M.takeX.cross.slice(0,4).map(c=>`bar ${c.bar} not even for ${c.n}`).join('; '):'every crossing was even'}.`);
 const nn=M.tasks.filter(t=>t.notes.length);if(nn.length){L.push('','Their notes:');nn.forEach(t=>{L.push(`${t.label}:`);t.notes.forEach(n=>L.push(`  ${stu(n.k)}: "${n.note}"`))})}
 return L.join('\n')}
function sumPage(M){const E=CTE;return`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Class summary: ${E(M.title)}</title><style>body{font:15px/1.45 system-ui,sans-serif;max-width:46em;margin:2em auto;padding:0 1em;color:#222}h1{font-size:22px}table{border-collapse:collapse;width:100%}th,td{border-bottom:1px solid #bbb;padding:6px;text-align:left;vertical-align:top}.bar{display:inline-block;width:80px;height:8px;background:#ddd;border-radius:4px;vertical-align:middle}.bar i{display:block;height:100%;background:#2e8b57;border-radius:4px}.work{border-left:4px solid #b2362a;padding:4px 10px;background:#fbefec}@media print{body{margin:0}}</style></head><body>
<h1>Class summary: ${E(M.title)}</h1><p>${M.N} ${M.N===1?'student':'students'}${M.from?` · answers from ${E(M.from)}${M.to!==M.from?` to ${E(M.to)}`:''}`:''}${M.allDone.length?` · ${M.allDone.length} finished every task`:''}</p>
${M.together.length?`<p class="work"><b>Work on together:</b> ${M.together.map(t=>E(t.label)).join('; ')}.</p>`:''}
<table><thead><tr><th>Task</th><th>Done</th><th>Still to do</th></tr></thead><tbody>${M.tasks.map(t=>`<tr><td>${E(t.label)}</td><td><span class="bar"><i style="width:${Math.round(t.done/M.N*100)}%"></i></span> ${t.done} of ${M.N}</td><td>${t.todo.length?E(stuList(t.todo)):'–'}</td></tr>`).join('')}</tbody></table>
${M.prog?`<p>Latest take of the piece: typical ${pct(M.prog.beat)} with the beat${M.prog.tune!=null?`, ${pct(M.prog.tune)} in tune`:''}${M.prog.ph!=null?`, ${pct(M.prog.ph)} of phrases shaped`:''} (${M.prog.n} of ${M.N} sent numbers).</p>`:''}
${(()=>{const P=M.after&&sinceLast(M);return P&&P.list.length?`<h2>Since the last set (${E(P.title)})</h2><ul>${P.list.map(o=>`<li>${E(sinceW(o))}</li>`).join('')}</ul>`:''})()}
${M.takeA?`<p>Articulation in their takes (${M.takeA.n} sent it): ${E(artLine(M))}</p>`:''}
${M.terms?`<p>Term summaries: ${E(termsLine(M))}</p>`:''}
${M.takeP?`<p>Phrasing in their takes (${M.takeP.n} sent phrases): ${E(phraseLine(M))}</p>`:''}
${M.takeB?`<p>Bow speed in their takes (${M.takeB.n} sent long notes): ${E(bowLine(M))}</p>`:''}
${M.takeV?`<p>Vibrato in their takes (${M.takeV.n} sent long notes): ${E(vibLine(M))}</p>`:''}
${M.takeD?`<p>Dynamics in their takes (${M.takeD.n} sent them): ${E(dynLine(M))}</p>`:''}
${M.takeR?`<p>Rhythm in their takes (${M.takeR.n} sent them): ${M.takeR.rhythm.length?E(M.takeR.rhythm.slice(0,4).map(r=>`${barsTxt(r.b0,r.b1)} ${RKW[r.kind]} for ${r.n}`).join('; ')):'every bar held the beat'}.</p>`:''}
${M.takeU?`<p>Tuning in their takes (${M.takeU.n} sent them): ${M.takeU.tune.length?E(M.takeU.tune.slice(0,4).map(g=>`the ${degShort(g.deg)} leaned ${g.dir>0?'sharp':'flat'} for ${g.n}`).join('; ')):'every scale degree sat close to the middle'}.</p>`:''}
${M.takeS?`<p>Shifts in their takes (${M.takeS.n} sent them): ${M.takeS.shift.length?E(M.takeS.shift.slice(0,4).map(c=>`bar ${c.bar}${c.nm?` (into the ${c.nm})`:''} out of tune or late for ${c.n}`).join('; ')):'every shift landed in tune and on time'}.</p>`:''}
${M.takeX?`<p>String crossings in their takes (${M.takeX.n} sent them): ${M.takeX.cross.length?E(M.takeX.cross.slice(0,4).map(c=>`bar ${c.bar} not even for ${c.n}`).join('; ')):'every crossing was even'}.</p>`:''}
${M.tasks.some(t=>t.notes.length)?`<h2>Their notes</h2>${M.tasks.filter(t=>t.notes.length).map(t=>`<h3>${E(t.label)}</h3><ul>${t.notes.map(n=>`<li>${stu(n.k)}: “${E(n.note)}”</li>`).join('')}</ul>`).join('')}`:''}
<p><small>Made in Strings Coach from students’ answers files. Students are numbered in the order their files were opened; no names are kept.</small></p></body></html>`}
/* round 48: one-page class report for a staff meeting. Whole-class numbers only: no student numbers, no notes, no audio. */
function repRows(M){const R=[],add=(area,what,n,of)=>R.push({area,what,n,of});
 M.tasks.filter(t=>t.todo.length).sort((p,q)=>q.todo.length-p.todo.length).slice(0,3).forEach(t=>add('Tasks',`${t.label}: still to do`,t.todo.length,M.N));
 if(M.takeR)M.takeR.rhythm.slice(0,3).forEach(r=>add('Rhythm',`${barsTxt(r.b0,r.b1)} ${RKW[r.kind]}`,r.n,M.takeR.n));
 if(M.takeU)M.takeU.tune.slice(0,3).forEach(g=>add('Tuning',`the ${degShort(g.deg)} of the scale leaned ${g.dir>0?'sharp':'flat'}`,g.n,M.takeU.n));
 if(M.takeS)M.takeS.shift.slice(0,3).forEach(c=>add('Shifts',`bar ${c.bar}${c.nm?` (into the ${c.nm})`:''} out of tune or late`,c.n,M.takeS.n));
 if(M.takeX)M.takeX.cross.slice(0,3).forEach(c=>add('Crossings',`bar ${c.bar} not even`,c.n,M.takeX.n));
 if(M.takeD){M.takeD.hp.slice(0,3).forEach(h=>add('Dynamics',`the ${HPW(h.kind)} in bar ${h.bar} ${HPV(h.kind)}`,h.n,M.takeD.n));if(M.takeD.lvN&&M.takeD.lvMiss)add('Dynamics','soft and loud passages sounded too alike',M.takeD.lvMiss,M.takeD.lvN)}
 if(M.takeA)M.takeA.bars.slice(0,3).forEach(o=>add('Articulation',`bar ${o.bar}: ${AKW2[o.kind]}`,o.n,M.takeA.n));
 if(M.takeP)M.takeP.phrases.slice(0,3).forEach(o=>add('Phrasing',`${phW(o)} ${PKW[o.kind]}`,o.n,M.takeP.n));
 if(M.takeB)M.takeB.notes.slice(0,3).forEach(o=>add('Bow speed',`long note in bar ${o.bar}${o.nm?` (${o.nm})`:''} ${BSW[o.shape]}`,o.n,M.takeB.n));
 if(M.takeV){M.takeV.notes.slice(0,3).forEach(o=>add('Vibrato',`bar ${o.bar}${o.nm?` (${o.nm})`:''}: ${VKW[o.kind]}`,o.n,M.takeV.n))}
 return R}
function repPage(M){const E=CTE,R=repRows(M),P=M.after&&sinceLast(M),fx=nextFx(M),T=M.together.filter(t=>t.spec),k=[];
 k.push([`${M.N}`,M.N===1?'student sent answers':'students sent answers']);k.push([`${M.allDone.length} of ${M.N}`,'finished every task']);
 if(M.prog){k.push([pct(M.prog.beat),'typical with the beat']);if(M.prog.tune!=null)k.push([pct(M.prog.tune),'typical in tune']);if(M.prog.ph!=null)k.push([pct(M.prog.ph),'phrases shaped'])}
 const areas=[['Rhythm',M.takeR],['Tuning',M.takeU],['Shifts',M.takeS],['Crossings',M.takeX],['Dynamics',M.takeD],['Phrasing',M.takeP],['Articulation',M.takeA],['Vibrato',M.takeV],['Bow speed',M.takeB]],clean=areas.filter(a=>a[1]&&!R.some(r=>r.area===a[0])).map(a=>a[0].toLowerCase());
 return`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Class report: ${E(M.title)}</title><style>@page{size:A4;margin:14mm}*{box-sizing:border-box}body{font:12.5px/1.4 system-ui,sans-serif;color:#222;max-width:190mm;margin:1em auto;padding:0 1em}h1{font-size:19px;margin:0 0 2px}h2{font-size:14px;margin:12px 0 4px;border-bottom:2px solid #333;padding-bottom:2px}
.meta{color:#555;margin:0 0 8px}.keys{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.keys div{border:1px solid #bbb;border-radius:6px;padding:4px 8px;min-width:92px}.keys b{display:block;font-size:17px}table{border-collapse:collapse;width:100%}th,td{border-bottom:1px solid #ccc;padding:3px 6px;text-align:left;vertical-align:top}th{font-size:11.5px;color:#555}td.n{white-space:nowrap;width:9em}
.bar{display:inline-block;width:46px;height:7px;background:#e3e3e3;border-radius:4px;vertical-align:middle;margin-right:4px}.bar i{display:block;height:100%;background:#b2362a;border-radius:4px}ul{margin:2px 0 2px 1.2em;padding:0}li.ok{color:#2a7a3a}.foot{color:#666;font-size:10.5px;margin-top:10px}@media print{body{margin:0;padding:0}}</style></head><body>
<h1>Class report: ${E(M.title)}</h1><p class="meta">${M.piece?`${E(M.piece)} · `:''}${M.from?`answers from ${E(M.from)}${M.to!==M.from?` to ${E(M.to)}`:''} · `:''}${M.plan?`${M.plan}-minute practice plan · `:''}ticks ${E(((STRICT[M.strict||'normal']||STRICT.normal).w).toLowerCase())} · made ${E(today())}</p>
<div class="keys">${k.map(x=>`<div><b>${E(x[0])}</b>${E(x[1])}</div>`).join('')}</div>
<h2>What the class found</h2>${R.length?`<table><thead><tr><th>Area</th><th>Finding</th><th>How many</th></tr></thead><tbody>${R.map(r=>`<tr><td>${E(r.area)}</td><td>${E(r.what)}</td><td class="n"><span class="bar"><i style="width:${Math.round(r.n/Math.max(1,r.of)*100)}%"></i></span>${r.n} of ${r.of}</td></tr>`).join('')}</tbody></table>`:'<p>No shared problems in the answers files.</p>'}
${clean.length?`<p>No shared problems in ${E(clean.join(', '))}.</p>`:''}
${P&&P.list.length?`<h2>Since the last set (${E(P.title)})</h2><ul>${P.list.map(o=>`<li${o.ok?' class="ok"':''}>${E(sinceW(o))}</li>`).join('')}</ul>`:M.after?'<h2>Since the last set</h2><p>The earlier set’s summary isn’t on this device, so there is nothing to compare with.</p>':''}
<h2>Next set</h2><p>${T.length||fx.length?`${T.length?`Keeps the ${T.length} ${T.length===1?'task':'tasks'} most of the class still had`:''}${T.length&&fx.length?', and adds ':fx.length?'Adds ':''}${fx.length?`${E(andList(fx))} from their takes`:''}.`:'Nothing to carry over: every task and take finding was shared by fewer than half the class.'}</p>
<p class="foot">Made in Strings Coach from students’ answers files. It holds whole-class numbers only: no names, student numbers, notes or recordings. Take findings come from the coach’s automated listening and haven’t been checked by a teacher. “How many” counts the students who sent that kind of finding.</p></body></html>`}
/* round 49: a term report from the class summaries kept on this device (sc-classprog): sets from the last 12 weeks, oldest first,
   and for each area the problems half or more of that set's senders shared. Whole-class numbers only. */
const TERMWK=12,TMK='sc-classterm',DRE=/^\d{4}-\d{2}-\d{2}$/;
/* round 50: the teacher's term dates (kept on this device); blank means the last 12 weeks */
const TERM=(()=>{try{const o=JSON.parse(localStorage.getItem(TMK)||'{}');return{from:DRE.test(o.from)?o.from:'',to:DRE.test(o.to)?o.to:''}}catch(_){return{from:'',to:''}}})();
function setTerm(from,to){TERM.from=DRE.test(from)?from:'';TERM.to=DRE.test(to)?to:'';if(TERM.from&&TERM.to&&TERM.from>TERM.to){const x=TERM.from;TERM.from=TERM.to;TERM.to=x}try{localStorage.setItem(TMK,JSON.stringify(TERM))}catch(_){}}
const isoDay=ms=>{try{return new Date(ms).toISOString().slice(0,10)}catch(_){return''}};
const termOn=()=>!!(TERM.from||TERM.to),termW=()=>TERM.from&&TERM.to?`the term from ${TERM.from} to ${TERM.to}`:TERM.from?`the term from ${TERM.from}`:TERM.to?`the term up to ${TERM.to}`:`the ${TERMWK} weeks to ${today()}`;
function termSets(now){const t0=(now||Date.now())-TERMWK*7*864e5;return Object.keys(PG).map(id=>Object.assign({id},PG[id])).filter(p=>{if(!termOn())return(p.at||0)>=t0;const d=DRE.test(p.date)?p.date:isoDay(p.at||0);return(!TERM.from||d>=TERM.from)&&(!TERM.to||d<=TERM.to)}).sort((a,b)=>String(a.date||'').localeCompare(String(b.date||''))||(a.at||0)-(b.at||0))}
function termShared(p){const half=g=>Math.max(1,Math.ceil(g.n/2)),A={};
 if(p.R)A.Rhythm=p.R.l.filter(r=>r.n>=half(p.R)).map(r=>({k:`R${r.b0}-${r.b1}${r.kind}`,w:`${barsTxt(r.b0,r.b1)} ${RKW[r.kind]}`}));
 if(p.U)A.Tuning=p.U.l.filter(g=>g.n>=half(p.U)).map(g=>({k:`U${g.deg}${g.dir}`,w:`the ${degShort(g.deg)} leaned ${g.dir>0?'sharp':'flat'}`}));
 if(p.S)A.Shifts=p.S.l.filter(c=>c.n>=half(p.S)).map(c=>({k:`S${c.bar}`,w:`the shift in bar ${c.bar}`}));
 if(p.X)A.Crossings=p.X.l.filter(c=>c.n>=half(p.X)).map(c=>({k:`X${c.bar}`,w:`string crossings in bar ${c.bar}`}));
 if(p.D){A.Dynamics=p.D.l.filter(h=>h.n>=half(p.D)).map(h=>({k:`D${h.bar}${h.kind}`,w:`the ${HPW(h.kind)} in bar ${h.bar}`}));if(p.D.lvN&&p.D.lvMiss>=Math.max(1,Math.ceil(p.D.lvN/2)))A.Dynamics.push({k:'Dlv',w:'soft and loud contrast'})}
 if(p.V)A.Vibrato=p.V.bad>=half(p.V)?[{k:'V',w:'vibrato on the long notes'}]:[];
 if(p.A)A.Articulation=p.A.l.filter(o=>o.n>=half(p.A)).map(o=>({k:`A${o.bar}${o.kind}`,w:`bar ${o.bar}: ${AKW2[o.kind]}`}));
 if(p.P)A.Phrasing=p.P.l.filter(o=>o.n>=half(p.P)).map(o=>({k:`P${o.bar}`,w:phW(o)}));
 if(p.B)A['Bow speed']=p.B.l.filter(o=>o.n>=half(p.B)).map(o=>({k:`B${o.bar}`,w:`the long note in bar ${o.bar}`}));
 return A}
const TAREAS=['Rhythm','Tuning','Shifts','Crossings','Dynamics','Phrasing','Articulation','Vibrato','Bow speed'];
function termData(now){const L=termSets(now).map(p=>Object.assign({},p,{A:termShared(p)}));if(!L.length)return null;
 const rows=TAREAS.filter(a=>L.some(p=>p.A[a])).map(a=>{const cells=L.map(p=>p.A[a]?p.A[a].length:null),seen=L.filter(p=>p.A[a]);
  const first=seen[0],last=seen[seen.length-1],cnt={};seen.forEach(p=>p.A[a].forEach(x=>{(cnt[x.k]=cnt[x.k]||{w:x.w,c:0}).c++}));
  const fixed=seen.length>1?first.A[a].filter(x=>!last.A[a].some(y=>y.k===x.k)).map(x=>x.w):[],stuck=Object.values(cnt).filter(x=>x.c>=2&&last.A[a].some(y=>y.w===x.w)).map(x=>x.w);
  const a0=cells.find(c=>c!=null),a1=[...cells].reverse().find(c=>c!=null);return{area:a,cells,fixed,stuck,trend:seen.length<2?'once':a1<a0?'down':a1>a0?'up':'same'}});
 return{sets:L,rows}}
function termPage(now){const E=CTE,T=termData(now);if(!T)return'';const L=T.sets,TW={down:'fewer shared problems',up:'more shared problems',same:'about the same',once:'only one set measured it'};
 const cell=c=>c==null?'<td class="c na">–</td>':`<td class="c${c?' w':''}">${c}</td>`;
 const fixed=T.rows.filter(r=>r.fixed.length),stuck=T.rows.filter(r=>r.stuck.length);
 return`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Term report: class sets</title><style>@page{size:A4;margin:14mm}*{box-sizing:border-box}body{font:12.5px/1.4 system-ui,sans-serif;color:#222;max-width:190mm;margin:1em auto;padding:0 1em}h1{font-size:19px;margin:0 0 2px}h2{font-size:14px;margin:12px 0 4px;border-bottom:2px solid #333;padding-bottom:2px}
.meta{color:#555;margin:0 0 8px}table{border-collapse:collapse;width:100%}th,td{border-bottom:1px solid #ccc;padding:3px 6px;text-align:left;vertical-align:top}th{font-size:11px;color:#555;font-weight:600}td.c{text-align:center;width:3.2em}td.w{background:#f6dcd8;font-weight:600}td.na{color:#aaa}ul{margin:2px 0 2px 1.2em;padding:0}li{margin:1px 0}.ok{color:#2a7a3a}.foot{color:#666;font-size:10.5px;margin-top:10px}ol.sets{margin:2px 0 2px 1.4em;padding:0;columns:2}@media print{body{margin:0;padding:0}}</style></head><body>
<h1>Term report: class sets</h1><p class="meta">${L.length} ${L.length===1?'set':'sets'} summarised on this device in ${E(termW())}</p>
<h2>The sets</h2><ol class="sets">${L.map(p=>`<li>${E(p.title)}${p.date?` · ${E(p.date)}`:''}${p.N?` · ${p.N} ${p.N===1?'student':'students'}`:''}</li>`).join('')}</ol>
<h2>Shared problems in each set</h2><table><thead><tr><th>Area</th>${L.map((p,k)=>`<th class="c">${k+1}</th>`).join('')}<th>Across the term</th></tr></thead><tbody>${T.rows.map(r=>`<tr><td>${E(r.area)}</td>${r.cells.map(cell).join('')}<td>${E(TW[r.trend])}</td></tr>`).join('')}</tbody></table>
<p class="meta">Each number counts the problems that half or more of that set's senders shared; – means no one in that set sent that kind of finding.</p>
${fixed.length?`<h2>Fixed since the first set that measured them</h2><ul>${fixed.map(r=>`<li class="ok">${E(r.area)}: ${E(andList(r.fixed.slice(0,4)))}</li>`).join('')}</ul>`:''}
${stuck.length?`<h2>Still shared in the latest set, after coming up before</h2><ul>${stuck.map(r=>`<li>${E(r.area)}: ${E(andList(r.stuck.slice(0,4)))}</li>`).join('')}</ul>`:''}
${!fixed.length&&!stuck.length?'<p>No problem was shared in more than one set yet.</p>':''}
<p class="foot">Made in Strings Coach from the class summaries opened on this device (up to the 20 most recent). Sets summarised on another device aren't included. Whole-class numbers only: no names, student numbers, notes or recordings. Take findings come from the coach's automated listening and haven't been checked by a teacher.</p></body></html>`}
async function copyText(t){try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(t);return true}}catch(_){}
 try{const ta=document.createElement('textarea');ta.value=t;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();const ok=document.execCommand&&document.execCommand('copy');ta.remove();return!!ok}catch(_){return false}}
function ansHtml(){const A=ST.answers;if(!A.length)return'<p>No answers files were read.</p>';
 return`<ol class="ctans">${A.map((a,k)=>`<li><b>Student ${k+1}</b> · ${CTE(a.set.title)} · ${a.tasks.filter(x=>x.done).length} of ${a.tasks.length} done${a.progress?` · latest take: ${pct(a.progress.beat)} with the beat${a.progress.tune!=null?`, ${pct(a.progress.tune)} in tune`:''}${a.progress.ph?`, ${CTE(a.progress.ph)} phrases shaped`:''} (${a.progress.takes} ${a.progress.takes===1?'take':'takes'})`:''}
  ${a.term&&a.term.length>1?`<p class="small">Their term so far: ${a.term.length} sets, things to work on ${a.term.map(mtSum).join(' → ')}${a.term[0].beat!=null&&a.term[a.term.length-1].beat!=null?`; with the beat ${pct(a.term[0].beat)} → ${pct(a.term[a.term.length-1].beat)}`:''}.</p>`:''}
  ${a.tasks.filter(x=>x.note).map(x=>`<p class="small">Task ${x.i+1}: “${CTE(x.note)}”</p>`).join('')}</li>`).join('')}</ol>`}
function draw(){const B=CT$('ctbody');if(!B||CT$('ctpanel').hidden)return;const T=isTeacher();if(!ST.tab)ST.tab=CS.set?'set':T?'make':'set';if(ST.tab==='make'&&!T)ST.tab='set';
 B.innerHTML=`${T?`<div class="ctnav" role="tablist"><button type="button" role="tab" data-ct="tab:set" aria-selected="${ST.tab==='set'}">${CS.set?'My set':'Open a set'}</button><button type="button" role="tab" data-ct="tab:make" aria-selected="${ST.tab==='make'}">Make a set</button></div>`:''}
 ${ST.msg?`<p class="${ST.err?'jmwarn':'ctmsg'}">${CTE(ST.msg)}</p>`:''}${ST.tab==='make'?makeHtml():setHtml()}
 ${!T?'<p class="small">Teachers: switch to Teacher to make a set or read answers.</p>':''}`}
document.head.insertAdjacentHTML('beforeend',`<style id="ctstyle">.ctmyterm table{border-collapse:collapse;width:100%;margin:6px 0}.ctmyterm th,.ctmyterm td{padding:4px 6px;text-align:left;border-bottom:1px solid var(--line)}.ctterm input[type=date]{width:auto;max-width:12em}.ctsince{margin:6px 0}.ctsincel{margin:4px 0 4px 1.1em;padding:0}.ctsincel li.ok{color:var(--ok,#2a7a3a)}#ctpanel{z-index:58}#ctpanel button{min-height:40px}#ctpanel button.primary{background:var(--ink);color:var(--card)}#ctpanel textarea,#ctpanel input[type=text]{width:100%;box-sizing:border-box}
.ctnav{display:flex;gap:6px;margin-bottom:8px}.ctnav [aria-selected=true]{background:var(--ink);color:var(--card)}.cth{margin:10px 0 4px}.ctnote{font:600 15px/1.4 Inter,system-ui,sans-serif}.ctmsg{color:#1f7a3d;font-weight:600}
.ctlist,.cttasks,.ctans{list-style:none;padding:0;margin:8px 0;display:grid;gap:8px}.ctstep{border:1px solid var(--line);border-left:5px solid var(--mute);border-radius:12px;padding:8px 12px;background:var(--card)}.ctstep.done{border-left-color:#2fbf5b}.ctstep p{margin:4px 0}
.ctact{display:flex;gap:8px;flex-wrap:wrap;margin:4px 0}.ctact [aria-pressed=true]{background:#2fbf5b;color:#fff}.cttask{display:flex;flex-wrap:wrap;gap:6px;align-items:center;border:1px solid var(--line);border-radius:10px;padding:6px 8px;background:var(--card)}.cttask input[type=number]{width:4.5em}.cttask input[type=text]{flex:1 1 200px}
.ctsum{border:1px solid var(--line);border-radius:12px;padding:6px 12px;margin:8px 0;background:var(--card)}.cttab{border-collapse:collapse;width:100%;font:14px/1.35 Inter,system-ui,sans-serif;margin:6px 0}.cttab th,.cttab td{border-bottom:1px solid var(--line);padding:5px 6px;text-align:left;vertical-align:top}.cttab td:nth-child(2){white-space:nowrap}.ctbar{display:inline-block;width:60px;height:8px;border-radius:4px;background:var(--line);vertical-align:middle;margin-right:4px}.ctbar i{display:block;height:100%;border-radius:4px;background:#2fbf5b}.ctwork{border-left:4px solid #b2362a;padding:4px 10px;font-weight:600}.ctnotes{margin:2px 0 6px;padding-left:18px}
.ctcn{border-top:1px solid var(--line);margin-top:8px;padding-top:4px}.ctsug{display:flex;flex-direction:column;gap:6px;align-items:flex-start}.ctsug button{text-align:left;min-height:36px}.ctfoc{display:block;margin:4px 0}.ctcnote{border:1px solid var(--line);border-left:5px solid #2f6fd6;border-radius:12px;padding:6px 12px;margin:6px 0 10px;background:var(--card)}.ctcnt{font:600 15px/1.45 Inter,system-ui,sans-serif;margin:4px 0}.ctfl{list-style:none;padding:0;margin:6px 0;display:grid;gap:6px}.ctfl li{display:flex;gap:8px;align-items:center;justify-content:space-between}
.ctans li{border:1px solid var(--line);border-radius:10px;padding:6px 10px;background:var(--card)}</style>`);
document.body.insertAdjacentHTML('beforeend',`<aside class="cpanel" id="ctpanel" hidden aria-label="Class tasks"><div class="cphead"><h2 style="margin:0">Class tasks</h2><button type="button" id="ctX" aria-label="Close class tasks">✕</button></div><div class="cpin" id="ctbody"></div></aside>`);
const CB={back:null};
function open(tab){const Pn=CT$('ctpanel');if(Pn.hidden)CB.back=document.activeElement;Pn.hidden=false;if(tab)ST.tab=tab;ST.msg='';draw();CT$('ctX').focus()}
function close(){CT$('ctpanel').hidden=true;const b=CB.back;CB.back=null;if(b&&b.isConnected&&b.focus)b.focus()}
CT$('ctX').addEventListener('click',close);
CT$('ctpanel').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}});
CT$('ctpanel').addEventListener('click',async e=>{const b=e.target.closest('[data-ct]');if(!b)return;const[a,n]=b.dataset.ct.split(':');ST.msg='';
 if(a==='tab'){if(ST.tab==='make')readDraft();ST.tab=n;ST.code='';draw()}
 else if(a==='start')start(+n);else if(a==='tick')tick(+n,!CS.done[+n]);
 else if(a==='save-ans')saveAnswers();else if(a==='close-set'){CS.set=null;CS.done={};CS.notes={};CS.pj={};CS.qz={};ctSave();draw()}
 else if(a==='open-code'){const r=fromText((CT$('ctcode')||{}).value);if(r.err)msg(r.err,true);else useSet(r.set,'from the code')}
 else if(a==='open-file')CT$('ctfile').click();else if(a==='open-ans')CT$('ctans').click();
 else if(a==='next-set')nextSet();
 else if(a==='cn-open'){const M=summary();if(M){ST.cn={set:M.id,text:'',focus:M.together.filter(t=>t.spec).slice(0,3).map((_,j)=>j)};draw();const t=CT$('ctbody').querySelector('[data-ctcn]');t&&t.focus()}}
 else if(a==='cn-close'){ST.cn=null;draw()}
 else if(a==='cnsug'){const M=summary();if(M&&ST.cn){const l=cnSuggest(M)[+n];if(l){ST.cn.text=(ST.cn.text?ST.cn.text.replace(/\s+$/,'')+'\n':'')+l;ST.cn.text=ST.cn.text.slice(0,600);draw()}}}
 else if(a==='cn-save'){const M=summary();const nt=M&&ST.cn&&cnBuilt(M);if(!nt){msg('Write the note first.',true);return}
  if(await download(`class-note-${(M.title||'class').replace(/[^\w-]+/g,'-').slice(0,40)}-${today()}.json`,JSON.stringify(nt,null,1))){ST.cn=null;msg('Note saved, with no names in it. Send the file to your class the way you sent the set.')}}
 else if(a==='cn-copy'){const M=summary();const nt=M&&ST.cn&&cnBuilt(M);if(!nt){msg('Write the note first.',true);return}msg(await copyText(cnText(nt))?'Note copied. Paste it into a message to the class.':'This device didn’t allow copying here. Save the note instead.',false)}
 else if(a==='cnstart'){const x=CS.cnote&&CS.cnote.focus[+n];if(x){const k=CS.set?CS.set.tasks.findIndex(y=>JSON.stringify(cleanTask(Object.assign({},y,{word:''})))===JSON.stringify(x)):-1;startSpec(x,k>=0?k:null)}}
 else if(a==='cn-del'){CS.cnote=null;ctSave();msg('Note removed.');}
 else if(a==='forget-ans'){ST.answers=null;ST.ansErr='';ST.sumSet=null;draw()}
 else if(a==='term-save'){const h=termPage();if(!h){msg(`None of the class summaries kept on this device fall in ${termW()}.`,true);return}if(await download(`class-term-report-${today()}.html`,h))msg(`Term report saved: ${termSets().length} ${termSets().length===1?'set':'sets'} from ${termW()}. Open it and print it from your browser.`)}
 else if(a==='my-term-save'){const h=myTermPage();if(h&&await download(`my-term-summary-${today()}.html`,h))msg('Your term summary is saved as a page. It has no name in it.')}
 else if(a==='my-term-clear'){MT.length=0;mtSave();msg('Your term summary is cleared from this device.')}
 else if(a==='rep-save'){const M=summary();if(M&&await download(`class-report-${M.title.replace(/[^\w-]+/g,'-').slice(0,40)||'set'}-${today()}.html`,repPage(M)))msg('One-page report saved. Open it and print it from your browser; it fits one A4 page.')}
 else if(a==='sum-save'){const M=summary();if(M&&await download(`class-summary-${M.title.replace(/[^\w-]+/g,'-').slice(0,40)||'set'}-${today()}.html`,sumPage(M)))msg('Summary saved as a page. Open it and print it from your browser.')}
 else if(a==='sum-copy'){const M=summary();if(M)msg(await copyText(sumText(M))?'Summary copied. Paste it into a message or document.':'This device didn’t allow copying here. Save the summary instead.',false)}
 else if(a==='add'){const D=readDraft();if(D.tasks.length<8)D.tasks.push({tool:'rhythm',b0:1,b1:1,word:''});ctSave();draw()}
 else if(a==='del'){const D=readDraft();D.tasks.splice(+n,1);ctSave();draw()}
 else if(a==='save-set'){const s=builtSet();if(!s){msg('Check the tasks: every task needs its bars, degree or bar filled in (rhythm spots up to 4 bars).',true);return}
  if(await download(`class-tasks-${s.title.replace(/[^\w-]+/g,'-').slice(0,40)||'set'}.json`,JSON.stringify(s,null,1)))msg('Set saved. Send the file to your class the usual way.')}
 else if(a==='show-code'){const s=builtSet();if(!s){msg('Check the tasks: every task needs its bars, degree or bar filled in (rhythm spots up to 4 bars).',true);return}ST.code=toCode(s);draw()}});
CT$('ctpanel').addEventListener('change',async e=>{const el=e.target;
 if(el.id==='ctfile'&&el.files[0]){try{const j=JSON.parse(await readText(el.files[0])),s=cleanSet(j),nt=!s&&cleanClassNote(j);if(s)useSet(s,'from the file');else if(nt)useClassNote(nt);else msg('That file isn’t a class tasks set.',true)}catch(_){msg('That file couldn’t be read.',true)}el.value=''}
 else if(el.id==='ctans'&&el.files.length){await readAnswers(el.files);el.value=''}
 else if(el.dataset&&el.dataset.ctt==='tool'){readDraft();draw()}
 else if(el.id==='ctaddterm'){CS.addTerm=!!el.checked;ctSave()}
 else if(el.id==='cttermfrom'||el.id==='cttermto'){const f=CT$('cttermfrom'),t=CT$('cttermto');setTerm(f?f.value:'',t?t.value:'');draw()}
 else if(el.id==='ctsumset'){ST.sumSet=el.value;ST.cn=null;draw()}
 else if(el.dataset&&el.dataset.ctcf!=null&&ST.cn){const j=+el.dataset.ctcf;ST.cn.focus=ST.cn.focus.filter(x=>x!==j);if(el.checked){if(ST.cn.focus.length>=3){el.checked=false;msg('Up to 3 tasks.',true);return}ST.cn.focus.push(j)}}});
CT$('ctpanel').addEventListener('input',e=>{const el=e.target;if(el.dataset.ctcn!=null&&ST.cn){ST.cn.text=el.value.slice(0,600)}else if(el.dataset.ctn!=null){CS.notes[el.dataset.ctn]=el.value.slice(0,300);ctSave()}else if(el.id==='ctcode')ST.code=el.value});
/* sets and answers opened from File › Open come here */
try{if(typeof importPractice==='function'&&!importPractice.__ct){const ip0=importPractice;const ip1=function(j){
  if(j&&j.kind==='sc-coachset'){const s=cleanSet(j);if(s){open('set');useSet(s,'from the file')}else{open('set');msg('That file isn’t a class tasks set.',true)}return true}
  if(j&&j.kind==='sc-classnote'){const nt=cleanClassNote(j);open('set');if(nt)useClassNote(nt);else msg('That class note is empty or couldn’t be read.',true);draw();return true}
  if(j&&j.kind==='sc-coachans'){if(!isTeacher()){open('set');msg('Switch to Teacher to read class answers.',true);return true}const a=cleanAns(j);ST.answers=(ST.answers||[]).concat(a?[a]:[]);open('make');return true}
  return ip0.apply(this,arguments)};ip1.__ct=1;importPractice=ip1}}catch(_){}
const menu=o=>(window.SCMenuQueue=window.SCMenuQueue||[]).push(['add',o]);
menu({menu:'Tools',id:'cx-classtasks',label:'Class tasks: coach tasks from your teacher, or make a set…',run:()=>open(),group:'Practice tools',order:59,keywords:'class teacher assignment homework tasks set code answers rhythm tuning phrasing coach'});
window.SCStrict={k:strictK,planMin,name:()=>{const s=CS.set;return s&&s.strict?STRICT[s.strict].w:'Normal'}};
window.SCCoachSets={open,close,_t:{artMarks,takeArt,artNext,artLine,cleanTerm,TERM,setTerm,MT,myTerm,myTermLines,myTermPage,takePhrase,phraseNext,phraseLine,termSets,termShared,termData,termPage,takeBow,bowNext,bowLine,repPage,repRows,nextFx,takeVib,vibNext,vibLine,takeDyn,dynNext,dynLine,snapTake,sinceLast,sinceW,PG,afterOf,takeCross,crossNext,takeShift,shiftNext,cleanTake,takeTune,tuneNext,takeRhythm,rhythmNext,rhythmRanges,strictK,STRICT,cleanClassNote,cnSuggest,cnBuilt,useClassNote,startSpec,nextSet,fromLabel,summary,sumText,sumPage,CS,ST,cleanSet,cleanAns,toCode,fromText,useSet,builtSet,readAnswers,start,saveAnswers,progressFor,draw}};
})();
/* ---- end class tasks for the coaches ---- */
