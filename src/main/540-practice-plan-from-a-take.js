/* ===================== Practice plan from a take (creative round 20) =====================
   After a marked take, one short routine (about 10 minutes) across the coaches: a warm-up, the take's biggest rhythm spot, the scale degree
   that leaned most, the phrase that most needs shape, then a play-through. Round 34 adds the shift that landed furthest out (shifting coach)
   and the bar whose string crossings were least even (string crossing coach), for bowed strings and guitar. Round 34b keeps it to about
   10 minutes: a 1-minute warm-up, then the findings furthest past their coach's line; the rest wait under For next time. Each step opens its coach at the right place and ticks itself
   off when that coach says it is done (or the student ticks it). Opening the plan after the next take of the same piece says what changed.
   localStorage sc-takeplan keeps only musical findings (bars, degrees, phrase numbers) of the last two takes and the ticks. window.SCTakePlan. */
(()=>{
const TP$=id=>document.getElementById(id),TPE=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const TPK='sc-takeplan';const ST=(()=>{try{return Object.assign({prev:null,last:null,ticks:{}},JSON.parse(localStorage.getItem(TPK)||'{}'))}catch(_){return{prev:null,last:null,ticks:{}}}})();
const tpSave=()=>{try{localStorage.setItem(TPK,JSON.stringify({prev:ST.prev,last:ST.last,ticks:ST.ticks}))}catch(_){}};
const T={t:null,c:null,steps:[],later:[],found:null,since:[],id:''};let MAXMIN=10;
/* round 38: a class set can ask for a 5- or 15-minute plan */
const planLen=()=>{try{const v=window.SCStrict&&SCStrict.planMin?+SCStrict.planMin():10;return v===5||v===15?v:10}catch(_){return 10}};
const shTol=()=>{try{return SCShift._t.tol()}catch(_){return 17}},strictK=()=>{try{return window.SCStrict?SCStrict.k():1}catch(_){return 1}};
const KINDW={rush:'rushed',drag:'dragged',long:'cut a long note short',uneven:'wandered off the beat'};
const fam=c=>c&&c.wind?'wind':c&&c.bowed?'bowed':'plucked';
const barsW=(a,b)=>a==null?'':a===b?`bar ${a}`:`bars ${a}–${b}`;
/* ask each coach what it found in this take (their load() only reads the take) */
function build(){const L=window.__scFBTake;T.t=L&&L.t||null;T.c=L&&L.c||null;T.steps=[];T.later=[];T.since=[];T.found=null;if(!T.t)return;
 const t=T.t,c=T.c||{},f=fam(c);T.id=String(t.date||t.title||'take');
 const RH=window.SCRhythm&&SCRhythm._t,TK=window.SCTuneKey&&SCTuneKey._t,PH=window.SCPhrase&&SCPhrase._t;
 let spots=[],work=[],tsteps=[],key=null,stats=[];
 try{if(RH){RH.load();spots=RH.R.spots.slice()}}catch(_){}
 try{if(TK){TK.load();work=TK.Q.work.slice();tsteps=TK.Q.steps.slice();key=TK.Q.key}}catch(_){}
 try{if(PH){PH.load();stats=PH.P.list.map((_,j)=>PH.stat(j))}}catch(_){}
 const st=[];
 /* warm-up: winds hold long notes, bowed strings tune the tonic and dominant to the drone, guitar goes straight in */
 if(f==='wind'&&window.SCLongTone)st.push({key:'warm',tool:'ltc',min:2,title:'Warm up with long notes',text:'Hold a comfortable note for a steady 8 seconds, twice: full air, an even sound, and the same pitch from start to end.'});
 else if(f==='bowed'&&tsteps.length)st.push({key:'warm',tool:'tune',i:0,min:2,title:'Warm up: tune to the drone',text:`Hold ${tsteps[0].notes[0].nm}${tsteps[1]?` and then ${tsteps[1].notes[0].nm}`:''} against the drone until each rings with no beating.`});
 /* the biggest rhythm spot */
 if(spots[0]){const s=spots[0];st.push({key:`r:${s.b0}-${s.b1}`,tool:'rhythm',k:0,min:3,sc:+s.score||1,b0:s.b0,b1:s.b1,title:`Rhythm: ${barsW(s.b0,s.b1)} ${KINDW[s.kind]}`,text:`${RH.spotHeard(s)} Tap it with the click, then play it, until it holds at full speed.`})}
 /* the degree that leaned most (bowed strings and winds; guitar frets fix the tuning) */
 if(f!=='plucked'&&work[0]){const g=work[0],i=Math.max(0,tsteps.findIndex(x=>x.kind==='one'&&x.notes[0].iv===g.iv));st.push({key:`t:${g.iv}`,tool:'tune',i,iv:g.iv,min:2,sc:Math.abs(g.c)/8,title:`Tuning: your ${g.nm}s`,text:`${TK.degLine(g)} Hold the ${g.nm} against the drone until it rings.`})}
 /* the phrase that most needs shape: a level one first, then a bumped ending */
 const pick=stats.find(x=>x.kind==='flat'||x.kind==='flatbump')||stats.find(x=>x.kind==='bump');
 if(pick){const b=barsW(pick.p.start!=null&&t.bars?t.bars[pick.p.start]:null,pick.p.end!=null&&t.bars?t.bars[pick.p.end]:null);st.push({key:`p:${pick.j}`,tool:'phrase',j:pick.j,min:2,sc:pick.kind==='flatbump'?1.5:pick.kind==='flat'?1.2:1,title:`Phrasing: phrase ${pick.j+1}${b?` (${b})`:''}`,text:`This phrase ${PH.KINDW[pick.kind]}. ${PH.planWords(pick.p,pick.idx)}`})}
 /* the shift that landed furthest out of tune and the bar whose string crossings were least even (round 34; strings and guitar) */
 let sh=[],cr=[];
 try{if(f!=='wind'&&window.SCShift&&SCShift.missed)sh=SCShift.missed(t)}catch(_){}
 try{if(f!=='wind'&&window.SCCross&&SCCross.fromTake)cr=SCCross.fromTake(t)}catch(_){}
 if(sh[0]){const m=sh[0],x=m.x,how=(SCShift.howWords?SCShift.howWords(x):[])[0]||'';st.push({key:`s:${x.i}`,tool:'shift',i:x.i,bar:x.bar,min:2,sc:m.kind==='missed'?1.5:m.kind==='late'?1.2:Math.abs(m.ct||0)/Math.max(1,shTol()),title:`Shift: into the ${x.n1}${x.bar!=null?` (bar ${x.bar})`:''}`,
  text:`${shiftHeard(m)} ${how} Practise it in the shifting coach until it lands three times in a row.`})}
 if(cr[0]){const b=cr[0];st.push({key:`c:${b.bar}`,tool:'cross',bar:b.bar,min:2,sc:b.worst/(6/strictK()),title:`String crossings: bar ${b.bar}`,text:`${SCCross.takeWords(b.bad[0])} Play the bar in the string crossing coach until every crossing is even.`})}
 /* the long note whose vibrato most needed work in the take (round 41) */
 let vb=[],vbAll=[];
 try{if(window.SCVibrato&&SCVibrato.fromTake){const R=SCVibrato.fromTake(t)||[];vbAll=R.map(o=>o.i);vb=R.filter(o=>!o.v.ok).map(o=>Object.assign({sc:VBSC[o.v.kind]||1},o)).sort((p,q)=>q.sc-p.sc)}}catch(_){}
 if(vb[0]){const o=vb[0];st.push({key:`v:${o.i}`,tool:'vib',i:o.i,bar:o.bar,min:2,sc:o.sc,title:`Vibrato: the ${o.nm}${o.bar!=null?` (bar ${o.bar})`:''}`,
  text:`In your take, the vibrato on the ${o.nm}: ${o.v.txt}. Practise free vibrato on that note in the vibrato coach until the waves are even, then play the bar with it.`})}
 /* the long note whose sound faded or swelled most (round 48; bowed strings): not where a written hairpin asks for it */
 let bw=[],bwAll=[],bwEven=[];
 try{if(f==='bowed'&&window.SCBowSpeed&&t.ana&&t.ana.notes&&t.piece===pieceKey()){const L=SCBowSpeed._t.longNotes(),hp=(t.dyn||[]).filter(d=>d.k==='cresc'||d.k==='dim');
  L.forEach(o=>{const n=t.ana.notes[o.i];if(!n||n.silent||!n.shape)return;bwAll.push(o.i);if(n.shape==='even'){bwEven.push(o.i);return}
   const w=hp.find(h=>o.i>=h.i&&o.i<=(h.i1!=null?h.i1:h.i));if(w&&((w.k==='dim'&&n.shape==='fade')||(w.k==='cresc'&&n.shape==='swell')))return;
   bw.push(Object.assign({shape:n.shape,db:Math.abs(n.shapeDb||0),sc:Math.min(1.5,.8+Math.abs(n.shapeDb||0)/10)},o))});
  bw.sort((p,q)=>q.sc-p.sc)}}catch(_){}
 if(bw[0]){const o=bw[0];st.push({key:`b:${o.i}`,tool:'bow',i:o.i,bar:o.bar,min:2,sc:o.sc,title:`Bow speed: the ${o.nm}${o.bar!=null?` (bar ${o.bar})`:''}`,
  text:`In your take, the ${o.nm} ${BWSH[o.shape]}. ${o.words?`The plan is ${o.words} in about ${o.sec} seconds. `:''}Practise it in the bow speed coach until it lasts its full ${o.d} beats with the same sound all the way.`})}
 /* keep it to about 10 minutes (round 34b): a shorter warm-up first, then the smallest findings wait for next time */
 MAXMIN=planLen();T.later=[];const tot=()=>st.reduce((a,x)=>a+x.min,0)+2,focus=()=>st.filter(x=>x.key!=='warm');
 if(tot()>MAXMIN){const w=st.find(x=>x.key==='warm');if(w)w.min=1}
 while(tot()>MAXMIN&&focus().length>1){const low=focus().reduce((a,x)=>(x.sc||0)<(a.sc||0)?x:a);st.splice(st.indexOf(low),1);T.later.push(low)}
 /* a 5-minute plan drops the warm-up when one main step and the play-through already fill it */
 if(tot()>MAXMIN){const w=st.find(x=>x.key==='warm');if(w&&focus().length)st.splice(st.indexOf(w),1)}
 {const w=st.find(x=>x.key==='warm');if(w&&w.min<2&&tot()+1<=MAXMIN)w.min=2}
 T.later.sort((a,b)=>(b.sc||0)-(a.sc||0));
 const issues=st.filter(s=>s.key!=='warm').length;
 st.push({key:'run',tool:'run',min:2,title:'Play it through',text:issues?'Play a Marked play-through of the whole piece, keeping what you just practised. Then open this plan again: it will say what changed.':'Play a Marked play-through a few clicks faster than this one, or try the next piece.'});
 T.steps=st;
 /* what this take found, to compare with the next take of the same piece */
 T.found={piece:t.piece||t.title||'',title:(t.title||'').slice(0,60),date:t.date||'',rhythm:spots.map(s=>({b0:s.b0,b1:s.b1,kind:s.kind})),tune:work.map(g=>({iv:g.iv,nm:g.nm,c:Math.round(g.c)})),
  phrase:stats.map(x=>({j:x.j,kind:x.kind})),degs:TK?TK.Q.deg.map(g=>g.iv):[],
  shift:sh.map(m=>({i:m.x.i,n:m.x.n1,bar:m.x.bar})),shiftsAll:shiftIdx(),cross:cr.map(b=>({bar:b.bar})),crossAll:crossBars(),
  vib:vb.map(o=>({i:o.i,n:o.nm,bar:o.bar})),vibAll:vbAll,bow:bw.map(o=>({i:o.i,n:o.nm,bar:o.bar,shape:o.shape})),bowAll:bwAll,bowEven:bwEven,vibGood:(()=>{try{return(SCVibrato.fromTake(t)||[]).filter(o=>o.v.kind==='good').map(o=>o.i)}catch(_){return[]}})()};
 if(!ST.last||ST.last.date!==T.found.date){if(ST.last&&ST.last.piece===T.found.piece)ST.prev=ST.last;else ST.prev=null;ST.last=T.found;
  const keep={};keep[T.id]=ST.ticks[T.id]||[];ST.ticks=keep;tpSave()}
 if(ST.prev&&ST.prev.piece===T.found.piece&&ST.prev.date!==T.found.date)T.since=compare(ST.prev,T.found)}
function compare(a,b){const out=[],ov=(x,y)=>!(x.b1<y.b0||x.b0>y.b1);
 a.rhythm.forEach(x=>{const still=b.rhythm.find(y=>ov(x,y)&&y.kind===x.kind);out.push(still?{ok:false,w:`${cap(barsW(x.b0,x.b1))} still ${KINDW[x.kind]}.`}:{ok:true,w:`${cap(barsW(x.b0,x.b1))} no longer ${KINDW[x.kind]}.`})});
 a.tune.forEach(x=>{if(!b.degs.includes(x.iv))return;const still=b.tune.find(y=>y.iv===x.iv&&Math.sign(y.c)===Math.sign(x.c));out.push(still?{ok:false,w:`Your ${x.nm}s still leaned ${x.c>0?'sharp':'flat'}.`}:{ok:true,w:`Your ${x.nm}s came back to the middle.`})});
 a.phrase.forEach(x=>{if(x.kind==='shaped'||x.kind==='unknown'||b.phrase.length!==a.phrase.length)return;const y=b.phrase[x.j];if(!y||y.kind==='unknown')return;out.push(y.kind==='shaped'?{ok:true,w:`Phrase ${x.j+1} now grows to its high point and relaxes.`}:{ok:false,w:`Phrase ${x.j+1} still needs shape.`})});
 (a.shift||[]).forEach(x=>{if(!(b.shiftsAll||[]).includes(x.i))return;const still=(b.shift||[]).some(y=>y.i===x.i);out.push(still?{ok:false,w:`The shift into the ${x.n}${x.bar!=null?` in bar ${x.bar}`:''} still landed out of tune or late.`}:{ok:true,w:`The shift into the ${x.n}${x.bar!=null?` in bar ${x.bar}`:''} landed in tune and on time.`})});
 (a.cross||[]).forEach(x=>{if(!(b.crossAll||[]).includes(x.bar))return;const still=(b.cross||[]).some(y=>y.bar===x.bar);out.push(still?{ok:false,w:`The string crossings in bar ${x.bar} still weren’t even.`}:{ok:true,w:`The string crossings in bar ${x.bar} were even this time.`})});
 (a.vib||[]).forEach(x=>{if(!(b.vibAll||[]).includes(x.i))return;const still=(b.vib||[]).some(y=>y.i===x.i),good=(b.vibGood||[]).includes(x.i);if(!still&&!good)return;
  out.push(still?{ok:false,w:`The vibrato on the ${x.n}${x.bar!=null?` in bar ${x.bar}`:''} still needs work.`}:{ok:true,w:`The vibrato on the ${x.n}${x.bar!=null?` in bar ${x.bar}`:''} was warm and even this time.`})});
 (a.bow||[]).forEach(x=>{if(!(b.bowAll||[]).includes(x.i))return;const still=(b.bow||[]).some(y=>y.i===x.i),even=(b.bowEven||[]).includes(x.i);if(!still&&!even)return;
  out.push(still?{ok:false,w:`The ${x.n}${x.bar!=null?` in bar ${x.bar}`:''} still didn’t stay even to the end of the bow.`}:{ok:true,w:`The ${x.n}${x.bar!=null?` in bar ${x.bar}`:''} stayed even all the way this time.`})});
 return out}
const BWSH={fade:'faded towards the end: too much bow at the start',swell:'got louder towards the end: the bow sped up',arch:'swelled in the middle: the bow sped up there'};
const VBSC={above:1.4,below:1.2,fast:1.2,slow:1.1,uneven:1,wide:1,narrow:.8};
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
function shiftHeard(m){const n=m.x.n1;return m.kind==='missed'?`In your take, the ${n} after the shift wasn’t heard.`:m.kind==='late'?`In your take, the ${n} after the shift came in late.`:`In your take, the ${n} after the shift landed ${Math.abs(Math.round(m.ct||0))} c ${(m.ct||0)>0?'sharp':'flat'}.`}
function shiftIdx(){try{return window.SCShift?SCShift._t.shifts().map(x=>x.i):[]}catch(_){return[]}}
function crossBars(){try{return window.SCCross?SCCross._t.passages().map(p=>p.bar):[]}catch(_){return[]}}
const ticks=()=>ST.ticks[T.id]||(ST.ticks[T.id]=[]);
function tick(key,on){const k=ticks(),i=k.indexOf(key);if(on&&i<0)k.push(key);if(!on&&i>=0)k.splice(i,1);tpSave();draw()}
/* a coach says a step is done */
document.addEventListener('sc-coach-done',e=>{const d=e.detail||{};if(!T.steps.length)return;
 const s=T.steps.find(x=>(d.tool==='rhythm'&&x.tool==='rhythm'&&x.b0===d.b0&&x.b1===d.b1)||(d.tool==='tune'&&x.tool==='tune'&&(x.key==='warm'?d.iv===0:x.iv===d.iv))||(d.tool==='phrase'&&x.tool==='phrase'&&x.j===d.j)||(d.tool==='shift'&&x.tool==='shift'&&x.i===d.i)||(d.tool==='cross'&&x.tool==='cross'&&x.bar===d.bar)||(d.tool==='vib'&&x.tool==='vib'&&d.stage==='free')||(d.tool==='bowspeed'&&x.tool==='bow'&&d.piece&&d.i===x.i));
 if(s&&!ticks().includes(s.key))tick(s.key,true)});
function go(s){if(s.tool==='rhythm')SCRhythm.openAt(s.k);else if(s.tool==='tune')SCTuneKey.openAt(s.i);else if(s.tool==='phrase')SCPhrase.openAt(s.j);else if(s.tool==='ltc'&&window.SCLongTone)SCLongTone.open();else if(s.tool==='shift'&&window.SCShift)SCShift.openAt(s.i);else if(s.tool==='cross'&&window.SCCross)SCCross.openBar(s.bar);else if(s.tool==='bow'&&window.SCBowSpeed)SCBowSpeed.openPiece(s.i);else if(s.tool==='vib'&&window.SCVibrato)(SCVibrato.openAt?SCVibrato.openAt(s.i):SCVibrato.open('free'))}
function draw(){const B=TP$('tpbody');if(!B||TP$('tppanel').hidden)return;
 if(!T.t){B.innerHTML=`<p class="jmlead">Play a Marked play-through of a piece first. Then open the practice plan from the take’s feedback, or from here.</p>`;return}
 const k=ticks(),min=T.steps.reduce((a,s)=>a+s.min,0),done=T.steps.filter(s=>k.includes(s.key)).length,all=done===T.steps.length;
 B.innerHTML=`<p class="small">${T.t.title?`From your take of ${TPE(T.t.title.slice(0,60))}. `:''}About ${min} minutes, ${T.steps.length} steps.${MAXMIN!==10?` Your teacher set a ${MAXMIN}-minute plan.`:''}</p>
 ${T.since.length?`<div class="tpsince"><p class="tph">Since your last take</p><ul>${T.since.map(x=>`<li class="${x.ok?'ok':''}">${x.ok?'✓ ':''}${TPE(x.w)}</li>`).join('')}</ul></div>`:''}
 <div class="tpbar" role="progressbar" aria-valuemin="0" aria-valuemax="${T.steps.length}" aria-valuenow="${done}" aria-label="Steps done"><span style="width:${Math.round(done/Math.max(1,T.steps.length)*100)}%"></span></div>
 <ol class="tplist">${T.steps.map((s,i)=>{const on=k.includes(s.key);return`<li class="tpstep${on?' done':''}"><div class="tptop"><b>${on?'✓ ':''}${TPE(s.title)}</b><span class="small">${s.min} min</span></div><p>${TPE(s.text)}</p>
  <div class="tpact">${s.tool!=='run'?`<button type="button" class="primary" data-tp="go:${i}">Start</button>`:''}<button type="button" data-tp="tick:${i}" aria-pressed="${on}">${on?'Done ✓':'Mark as done'}</button></div></li>`}).join('')}</ol>
 ${T.later.length?`<div class="tplater"><p class="tph">For next time</p><p class="small">The coaches found ${T.later.length===1?'one more thing':`${T.later.length} more things`}, smaller than the steps above. ${T.later.length===1?'It stays':'They stay'} here so the plan keeps to about ${MAXMIN} minutes.</p><ul>${T.later.map((s,i)=>`<li><span>${TPE(s.title)}</span>${s.tool!=='run'?`<button type="button" data-tp="later:${i}">Start</button>`:''}</li>`).join('')}</ul></div>`:''}
 ${all?'<p class="tpall">✓ Plan done. Well played: the next take will show what changed.</p>':''}
 ${window.SCProgress?'<div class="cxact"><button type="button" data-tp="prog:0">See progress over takes</button></div>':''}
 <details class="jmdet"><summary>How the plan is made</summary><p class="small">The plan asks the rhythm, tuning, phrasing, shifting and string crossing coaches what they found in this take and takes the biggest item from each. If that comes to more than about 10 minutes (or the length your teacher set: 5 or 15), the warm-up gets shorter and the smallest findings wait under For next time (each is ranked by how far past the coach’s own line it was). Steps tick themselves off when the coach says that spot is done. Only musical findings (bar numbers, scale degrees, phrase numbers, which shifts and crossings) of your last two takes are kept on this device, so the plan can say what changed.</p></details>`}
document.head.insertAdjacentHTML('beforeend',`<style id="tpstyle">#tppanel{z-index:58}#tppanel button{min-height:40px}#tppanel button.primary{background:var(--ink);color:var(--card)}
.tplist{list-style:none;padding:0;margin:8px 0;display:grid;gap:8px;counter-reset:tp}.tpstep{border:1px solid var(--line);border-left:5px solid var(--mute);border-radius:12px;padding:8px 12px;background:var(--card);counter-increment:tp}.tpstep.done{border-left-color:#2fbf5b;opacity:.85}
.tptop{display:flex;justify-content:space-between;gap:8px;align-items:baseline}.tptop b::before{content:counter(tp) ". "}.tpstep p{margin:4px 0}.tpact{display:flex;gap:8px;flex-wrap:wrap}.tpact [aria-pressed=true]{background:#2fbf5b;color:#fff}
.tpbar{height:8px;border-radius:4px;background:var(--line);overflow:hidden;margin:6px 0}.tpbar span{display:block;height:100%;background:#2fbf5b}
.tplater{border:1px dashed var(--line);border-radius:12px;padding:6px 12px;margin:6px 0}.tplater ul{list-style:none;padding:0;margin:4px 0;display:grid;gap:6px}.tplater li{display:flex;justify-content:space-between;align-items:center;gap:8px}
.tpsince{border:1px solid var(--line);border-radius:12px;padding:6px 12px;background:var(--card);margin:6px 0}.tpsince ul{margin:4px 0;padding-left:18px}.tpsince li.ok{color:#1f7a3d}.tph{font-weight:650;margin:2px 0}.tpall{font:600 16px/1.4 Inter,system-ui,sans-serif}</style>`);
document.body.insertAdjacentHTML('beforeend',`<aside class="cpanel" id="tppanel" hidden aria-label="Practice plan"><div class="cphead"><h2 style="margin:0">Practice plan</h2><button type="button" id="tpX" aria-label="Close the practice plan">✕</button></div><div class="cpin" id="tpbody"></div></aside>`);
const TB={back:null};
function open(){const Pn=TP$('tppanel');if(Pn.hidden)TB.back=document.activeElement;Pn.hidden=false;build();draw();TP$('tpX').focus()}
function close(){TP$('tppanel').hidden=true;const b=TB.back;TB.back=null;if(b&&b.isConnected&&b.focus)b.focus()}
TP$('tpX').addEventListener('click',close);
TP$('tppanel').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}});
TP$('tppanel').addEventListener('click',e=>{const b=e.target.closest('[data-tp]');if(!b)return;const[a,n]=b.dataset.tp.split(':');if(a==='prog'){if(window.SCProgress)SCProgress.open();return}if(a==='later'){const l=T.later[+n];if(l)go(l);return}const s=T.steps[+n];if(!s)return;
 if(a==='go')go(s);else if(a==='tick')tick(s.key,!ticks().includes(s.key))});
const menu=o=>(window.SCMenuQueue=window.SCMenuQueue||[]).push(['add',o]);
menu({menu:'Tools',id:'cx-plan',label:'Practice plan from your take: a 10-minute routine…',run:()=>open(),group:'Practice tools',order:61,keywords:'practice plan routine take feedback what to practise next rhythm tuning phrasing warm up shift shifting string crossing'});
window.SCTakePlan={open,close,_t:{T,ST,build,compare,tick,MAXMIN}};
})();
/* ---- end practice plan from a take ---- */
