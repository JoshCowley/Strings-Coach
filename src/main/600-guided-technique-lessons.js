/* ===================== Guided technique lessons (creative round 14) =====================
   Short step-by-step lessons that tick themselves off. Camera lessons run inside the bow mirror (bowed strings) or the picking mirror
   (guitar), with a lesson strip above the picture; the steps read the mirror's own readings (bow angle, contact lane, picking zone).
   Microphone lessons (even tone, crescendo, diminuendo; every instrument) run in the lessons panel with their own analyser.
   Self steps ("I did it") cover what no check can see. Nothing is recorded. localStorage sc-lessons {done:{id:date}}. window.SCLessons. */
(()=>{ /* its own function scope: in a plain block, function declarations also land on window (sloppy mode), and overwrote page functions such as spell and micOn */
const GL$=id=>document.getElementById(id),GLE=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const GLK='sc-lessons';const GS=(()=>{try{const o=JSON.parse(localStorage.getItem(GLK)||'{}');return{done:Object.assign({},o&&o.done)}}catch(_){return{done:{}}}})();
const glSave=()=>{try{localStorage.setItem(GLK,JSON.stringify({done:GS.done}))}catch(_){}};
const famNow=()=>{try{return inst.wind?'wind':inst.bowed?'bowed':'plucked'}catch(_){return'bowed'}};
const BMT=()=>window.SCBowMirror&&SCBowMirror._t;
/* check kinds: self (button), straight (bow ≤6° while moving), lane (bow in a contact lane), zone (picking zone), steady, cresc, dim (microphone) */
const LESSONS=[
 {id:'straight',fam:['bowed'],cam:true,t:'A straight bow',sum:'Keep the bow parallel to the bridge, so the sound stays even.',guide:'bow-hold',steps:[
  {k:'self',t:'Prop your device where the camera can see your instrument and bow arm. Drag the two orange dots onto the ends of the bridge.',why:'The coach measures the bow against the bridge line you set.',btn:'The dots are on the bridge'},
  {k:'straight',s:4,t:'Play long, slow bows on an open string, four slow beats each. Keep the bow line green.',why:'A straight bow keeps the contact point still, so the tone stays even from frog to tip.'},
  {k:'straight',s:6,t:'Now two bows on each string, from the lowest to the highest, staying straight.',why:'Your arm changes height for each string; the bow stays parallel to the bridge on all of them.'},
  {k:'self',t:'Check in a real mirror: does the bow look parallel to the bridge from where you stand too?',why:'The camera sees one angle. Your own eye in a mirror sees another.',btn:'I checked in a mirror'}]},
 {id:'sounding',fam:['bowed'],cam:true,t:'Three sounding points',sum:'Find the bright, warm and soft sounds between the bridge and the fingerboard.',guide:'tone',steps:[
  {k:'self',t:'Set the dots on the bridge ends, then open Adjust the guides and set Lane width so the teal band ends at the fingerboard.',why:'The band shows where the bow can sound, split into three lanes.',btn:'The band fits'},
  {k:'lane',lane:'middle',s:3,t:'Mezzo-forte: bow in the middle lane, a warm, easy sound.',why:'Halfway between the bridge and the fingerboard is the everyday sounding point.'},
  {k:'lane',lane:'bridge',s:3,t:'Forte: move nearer the bridge, add weight and slow the bow.',why:'Near the bridge the string needs more weight and a slower bow, and it rings brighter and stronger.'},
  {k:'lane',lane:'board',s:3,t:'Piano: float the bow near the fingerboard (sul tasto), lighter and a little faster.',why:'Near the fingerboard the sound is soft and veiled.'},
  {k:'self',t:'Play one long note that starts near the fingerboard and moves to the bridge as it grows louder.',why:'That is how string players shape a crescendo: the bow travels towards the bridge as the sound grows.',btn:'I tried it'}]},
 {id:'colours',fam:['plucked'],cam:true,t:'Tone colours on the guitar',sum:'Change the colour of a note by where you pick: ponticello, normal, tasto.',guide:'tone',steps:[
  {k:'self',t:'Prop your device where the camera can see the guitar’s body and your picking hand. Drag the orange dots onto the ends of the bridge saddle.',why:'The coach measures where you pick from the bridge.',btn:'The dots are on the saddle'},
  {k:'zone',zone:'normal',s:3,t:'Normal position: play an open string between the bridge and the soundhole. A full, clear tone.',why:'This is your everyday sound.'},
  {k:'zone',zone:'bright',s:3,t:'Sul ponticello: move close to the bridge. Bright and twangy.',why:'Near the bridge the string gives more high harmonics, so the tone gets brighter.'},
  {k:'zone',zone:'warm',s:3,t:'Sul tasto: pluck over the end of the fingerboard. Warm, round and soft (dolce).',why:'Plucking nearer the middle of the string gives fewer high harmonics, so the tone gets rounder.'},
  {k:'self',t:'Play a short phrase twice: once dolce over the fingerboard, once metallico by the bridge.',why:'Classical guitarists mark tone colours in the music. Choose one for each phrase.',btn:'I played both'}]},
 {id:'even',fam:['bowed','plucked','wind'],cam:false,t:'Even tone and dynamics',sum:'Hold a steady note, then grow and fade it, with the microphone listening.',guide:'tone',steps:[
  {k:'steady',s:4,t:'Play one comfortable note for four slow beats, keeping it the same loudness all the way.',why:'An even tone is the base for every dynamic: the listener should hear no bumps or dips.',plk:'Pluck a note and let it ring: the microphone checks that the start is clean and the note rings for four beats.'},
  {k:'cresc',s:3,t:'Crescendo: start soft (piano) and grow to loud (forte) over four slow beats.',why:'A crescendo is a gradual growth: spread it over the whole note, not just the end.',plk:'Crescendo: play four notes, each a little louder than the one before.'},
  {k:'dim',s:3,t:'Diminuendo: start loud (forte) and fade to soft (piano) over four slow beats.',why:'Keep the note alive while it fades: the end should be soft, not stopped.',plk:'Diminuendo: play four notes, each a little softer than the one before.'}]}];
const LM=Object.fromEntries(LESSONS.map(l=>[l.id,l]));
/* ---- the running lesson ---- */
const L={id:null,i:0,acc:0,tm:0,last:0,done:false,msg:''};
const MIC={on:false,stream:null,ctx:null,an:null,tb:null,msg:'',hist:[],seg:null};
function cur(){const l=LM[L.id];return l?l.steps[L.i]:null}
function start(id){const l=LM[id];if(!l)return;Object.assign(L,{id,i:0,acc:0,done:false,msg:'',last:performance.now()});MIC.hist=[];MIC.seg=null;
 if(l.cam){const B=window.SCBowMirror,t=BMT();if(B&&t){B.open();try{if(famNow()==='bowed')t.setTab(id==='sounding'?'contact':'bow')}catch(_){}if(!t.BM.on)t.camOn()}}
 else micOn();tick0();drawAll()}
function stop(){L.id=null;L.done=false;clearInterval(L.tm);L.tm=0;micOff();drawAll()}
function tick0(){clearInterval(L.tm);L.tm=setInterval(tick,200);L.last=performance.now()}
function adv(){const l=LM[L.id];L.i++;L.acc=0;MIC.seg=null;MIC.hist=[];if(L.i>=l.steps.length){L.done=true;GS.done[l.id]=new Date().toISOString().slice(0,10);glSave();clearInterval(L.tm);L.tm=0;micOff()}drawAll()}
/* one reading of the check for the current step; dt in ms */
function check(st,dt){const t=BMT();
 if(st.k==='straight'){if(t&&t.BM.on&&t.BM.moving&&t.BM.ang!=null&&t.BM.ang<=6)L.acc+=dt}
 else if(st.k==='lane'){if(t&&t.BM.on&&t.BM.moving&&t.BM.ang!=null&&t.BM.ang<=12&&t.inLane(t.BM.off,st.lane))L.acc+=dt}
 else if(st.k==='zone'){if(t&&t.BM.on&&t.GP.moving&&t.zoneOf(t.GP.pos)===st.zone)L.acc+=dt}
 else if(st.k==='steady'||st.k==='cresc'||st.k==='dim')micStep(st);
 if(st.s&&L.acc>=st.s*1000&&st.k!=='steady'&&st.k!=='cresc'&&st.k!=='dim')adv()}
function tick(){if(!L.id||L.done)return;const now=performance.now(),dt=Math.min(400,now-L.last);L.last=now;const st=cur();if(!st)return;check(st,dt);drawProg()}
/* ---- microphone steps ----
   A segment is a stretch of sound (≥ −50 dB, gaps under 300 ms allowed). steady: 4 s with the loudness, after the first 0.3 s, inside 6 dB
   (plucked: a ringing note may fade, so only a clean start and 4 s of ring). cresc/dim: 3 s or more, last 0.8 s at least 6 dB louder/softer
   than the first 0.8 s, mostly rising/falling. */
async function micOn(){if(MIC.on)return true;try{MIC.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false},video:false});
  const AC=window.AudioContext||window.webkitAudioContext;MIC.ctx=new AC();try{await MIC.ctx.resume()}catch(_){}const src=MIC.ctx.createMediaStreamSource(MIC.stream);MIC.an=MIC.ctx.createAnalyser();MIC.an.fftSize=2048;src.connect(MIC.an);MIC.tb=new Float32Array(MIC.an.fftSize);MIC.on=true;MIC.msg='';drawAll();return true}
 catch(e){MIC.msg=e&&e.name==='NotAllowedError'?'The microphone wasn’t allowed. Allow it in the browser’s address bar or settings, then press Start again.':'The microphone couldn’t start.';drawAll();return false}}
function micOff(){if(MIC.stream)MIC.stream.getTracks().forEach(t=>t.stop());try{MIC.ctx&&MIC.ctx.close()}catch(_){}Object.assign(MIC,{on:false,stream:null,ctx:null,an:null})}
function micDb(){if(MIC.inject)return MIC.inject();if(!MIC.on||!MIC.an)return null;try{MIC.an.getFloatTimeDomainData(MIC.tb);let e=0;for(let i=0;i<MIC.tb.length;i++)e+=MIC.tb[i]*MIC.tb[i];return 10*Math.log10(e/MIC.tb.length+1e-12)}catch(_){return null}}
function micStep(st){const now=MIC.now?MIC.now():performance.now(),db=micDb();if(db==null)return;const on=db>=-50;
 if(on){if(!MIC.seg||now-MIC.seg.lastOn>300)MIC.seg={t0:now,lastOn:now,v:[]};MIC.seg.lastOn=now;MIC.seg.v.push([now,db])}
 const g=MIC.seg;if(!g)return;const len=(g.lastOn-g.t0)/1000;L.acc=Math.min(len,st.s)*1000;
 const fam=famNow(),mean=a=>a.reduce((x,y)=>x+y[1],0)/Math.max(1,a.length);
 if(st.k==='steady'){if(len<st.s)return;const body=g.v.filter(p=>p[0]-g.t0>=300);const sm=body.map((p,i)=>{const w=body.slice(Math.max(0,i-1),i+2);return mean(w)});
  const span=Math.max(...sm)-Math.min(...sm);
  if(fam==='plucked'||span<=6){L.msg=fam==='plucked'?'It rang for four beats.':`Even: the loudness stayed within ${Math.max(1,Math.round(span))} dB.`;adv()}else{L.msg=`Not quite even yet: the loudness moved by about ${Math.round(span)} dB. Keep the ${fam==='wind'?'air speed':fam==='bowed'?'bow speed and weight':'touch'} the same all the way.`;MIC.seg=null}}
 else{if(len<st.s||now-g.lastOn<250&&fam!=='plucked'&&len<st.s+1)return;
  const a=g.v.filter(p=>p[0]-g.t0<=800),b=g.v.filter(p=>g.lastOn-p[0]<=800),d=mean(b)-mean(a),want=st.k==='cresc'?1:-1;
  let mono=0,n=0;const sm=[];for(let i=0;i<g.v.length;i+=3)sm.push(mean(g.v.slice(i,i+3)));for(let i=1;i<sm.length;i++){n++;if(Math.sign(sm[i]-sm[i-1])===want||Math.abs(sm[i]-sm[i-1])<.5)mono++}
  if(want*d>=6&&(!n||mono/n>=.6)){L.msg=`${st.k==='cresc'?'Crescendo':'Diminuendo'}: about ${Math.round(Math.abs(d))} dB from start to end.`;adv()}
  else if(now-g.lastOn>=300){L.msg=want*d<6?`The ${st.k==='cresc'?'growth':'fade'} was about ${Math.max(0,Math.round(want*d))} dB. Aim for a bigger difference between the start and the end.`:'Spread it evenly over the whole note.';MIC.seg=null}}}
/* ---- drawing: the lessons panel, and the strip inside the mirror ---- */
function stepHtml(l,where){const st=l.steps[L.i],fam=famNow(),tx=st.plk&&fam==='plucked'?st.plk:st.t,p=st.s?Math.min(1,L.acc/(st.s*1000)):0;
 return`<p class="small">${GLE(l.t)} · step ${L.i+1} of ${l.steps.length}</p><p class="glstep">${GLE(tx)}</p><p class="small glwhy">${GLE(st.why)}</p>
 ${st.s?`<div class="bmhold glprog" role="progressbar" aria-label="Progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(p*100)}"><i style="width:${Math.round(p*100)}%"></i></div>`:''}
 ${L.msg?`<p class="glmsg" aria-live="polite">${GLE(L.msg)}</p>`:''}${MIC.msg&&!l.cam?`<p class="jmwarn">${GLE(MIC.msg)}</p>`:''}
 <div class="cxact">${st.k==='self'?`<button type="button" class="primary" data-gl="next">${GLE(st.btn||'I did it')}</button>`:''}<button type="button" data-gl="skip">Skip this step</button><button type="button" data-gl="stop">Stop the lesson</button>${where==='strip'?'':''}</div>`}
function doneHtml(l){const t=BMT();let extra='';if(l.id==='straight'&&t&&t.BM.tot>=10)extra=` The bow was straight for ${Math.round(t.BM.ok/t.BM.tot*100)}% of the time it moved.`;
 return`<p class="glstep">✓ Lesson done: ${GLE(l.t)}.${GLE(extra)}</p><p class="small">${GLE(l.sum)}</p><div class="cxact"><button type="button" data-gl="again">Do it again</button><button type="button" data-gl="list">Back to the lessons</button>${l.guide&&window.SCGuides?`<button type="button" data-gl="guide">Read the ${GLE((SCGuides.names||{})[l.guide]||'guide')} guide</button>`:''}</div>`}
function listHtml(){const fam=famNow(),mine=LESSONS.filter(l=>l.fam.includes(fam));
 return`<p class="jmlead">Short lessons that check themselves: the camera or the microphone ticks each step off when you get it, so you can keep your eyes on your instrument.</p>
 <ul class="gllist">${mine.map(l=>`<li><button type="button" data-gl="start" data-id="${l.id}"><b>${GS.done[l.id]?'✓ ':''}${GLE(l.t)}</b><span class="small">${GLE(l.sum)} ${l.steps.length} steps · ${l.cam?'camera':'microphone'}${GS.done[l.id]?' · done':''}</span></button></li>`).join('')}</ul>
 ${fam==='wind'&&window.SCLongTone?'<div class="cxact"><button type="button" data-gl="ltc">Open the long-tone coach: steady notes and breath length</button></div>':''}<p class="small">The camera picture and the sound stay on this device. Nothing is recorded.</p>`}
function drawPanel(){const B=GL$('glbody');if(!B||GL$('glpanel').hidden)return;const l=LM[L.id];
 if(!l){B.innerHTML=listHtml();return}
 if(L.done){B.innerHTML=doneHtml(l);return}
 if(l.cam){B.innerHTML=`<p class="glstep">${GLE(l.t)}: the steps show above the camera picture in the ${famNow()==='bowed'?'bow':'picking'} mirror.</p><div class="cxact"><button type="button" class="primary" data-gl="mirror">Open the mirror</button><button type="button" data-gl="stop">Stop the lesson</button></div>`;return}
 B.innerHTML=`<div class="glbox">${stepHtml(l,'panel')}</div><p class="small">${MIC.on?'Listening.':'Waiting for the microphone.'}</p>`}
/* the strip goes into the mirror the first time it's needed (the mirror's block loads after this one) */
function ensureStrip(){let S=GL$('glstrip');if(S)return S;const H=GL$('bmhow');if(!H)return null;H.insertAdjacentHTML('beforebegin','<div class="glstrip" id="glstrip" hidden aria-live="polite"></div>');S=GL$('glstrip');S.addEventListener('click',act);
 const X=GL$('bmX');if(X)X.addEventListener('click',()=>{const l=LM[L.id];if(l&&l.cam&&!L.done){L.msg='Paused: the camera stopped when the mirror closed. Open the mirror to carry on.';drawAll()}});return S}
function drawStrip(){const S=ensureStrip();if(!S)return;const l=LM[L.id];if(!l||!l.cam){S.hidden=true;S.innerHTML='';return}S.hidden=false;S.innerHTML=L.done?doneHtml(l):stepHtml(l,'strip')}
function drawProg(){const st=cur();if(!st||!st.s){if(L.msg)drawAll();return}const p=Math.round(Math.min(1,L.acc/(st.s*1000))*100);document.querySelectorAll('.glprog').forEach(e=>{e.setAttribute('aria-valuenow',p);const i=e.querySelector('i');if(i)i.style.width=p+'%'});
 const m=document.querySelectorAll('.glmsg');if(L.msg&&!m.length)drawAll();else m.forEach(e=>{if(e.textContent!==L.msg)e.textContent=L.msg})}
function drawAll(){drawPanel();drawStrip()}
document.head.insertAdjacentHTML('beforeend',`<style id="glstyle">
#glpanel{z-index:58}.gllist{list-style:none;padding:0;margin:8px 0;display:grid;gap:8px}.gllist button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;width:100%;text-align:left;padding:10px 12px;min-height:48px;border-radius:12px}
.glbox,.glstrip{border:1px solid var(--line);border-left:5px solid #1f8f84;border-radius:12px;padding:8px 12px;margin:8px 0;background:var(--card)}.glstrip[hidden]{display:none}
.glstep{font:600 17px/1.35 Inter,system-ui,sans-serif;margin:4px 0}.glwhy{margin:2px 0 6px}.glmsg{font-weight:600;margin:6px 0}#glpanel button,.glstrip button{min-height:40px}#glpanel button.primary,.glstrip button.primary{background:var(--ink);color:var(--card)}
@media (max-width:600px){#glstrip{order:-5}}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<aside class="cpanel" id="glpanel" hidden aria-label="Guided lessons"><div class="cphead"><h2 style="margin:0">Guided lessons</h2><button type="button" id="glX" aria-label="Close the guided lessons">✕</button></div><div class="cpin" id="glbody"></div></aside>`);
const GB={back:null};
function open(id){const P=GL$('glpanel');if(P.hidden)GB.back=document.activeElement;P.hidden=false;if(id&&LM[id])start(id);else drawPanel();GL$('glX').focus()}
function close(){const l=LM[L.id];if(l&&!l.cam)stop();GL$('glpanel').hidden=true;const b=GB.back;GB.back=null;if(b&&b.isConnected&&b.focus)b.focus()}
GL$('glX').addEventListener('click',close);
GL$('glpanel').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}});
function act(e){const b=e.target.closest('[data-gl]');if(!b)return;const a=b.dataset.gl,l=LM[L.id];
 if(a==='start')start(b.dataset.id);else if(a==='next'||a==='skip'){L.msg='';adv()}else if(a==='stop')stop();else if(a==='again'&&l)start(l.id);
 else if(a==='list'){stop();open()}else if(a==='guide'&&l&&window.SCGuides)SCGuides.open(l.guide);else if(a==='mirror'&&window.SCBowMirror)SCBowMirror.open();else if(a==='ltc'&&window.SCLongTone){close();SCLongTone.open()}}
GL$('glpanel').addEventListener('click',act);
const menu=o=>(window.SCMenuQueue=window.SCMenuQueue||[]).push(['add',o]);
menu({menu:'Tools',id:'gl-open',label:'Guided lessons: technique step by step…',run:()=>open(),group:'Practice tools',order:57,keywords:'lesson tutorial technique guided step bow straight sounding point tone colour even tone crescendo diminuendo dynamics camera microphone'});
window.SCLessons={open,close,start,stop,lessons:LESSONS,_t:{L,GS,MIC,LM,check,tick,adv,micStep,cur,famNow}};
})();
/* ---- end guided lessons ---- */
