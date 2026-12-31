/* ===================== Backing that follows you (Dec 2026, interactive thread) =====================
   Practice menu › Backing that follows. A soft piano plays the open piece's chords (from window.SCHarmony) while the
   student plays the tune. It listens through the practice microphone: each time a note of the tune is heard at the
   right pitch, the backing's place in the music is set to that note and its speed eases towards the student's speed,
   so it slows down, speeds up and, when "Wait for me" is on, stops at the next chord until the student plays on.
   The score cursor follows the student. Nothing is recorded or kept. Design: score following by matching expected
   notes and smoothing tempo (the idea behind accompaniment systems such as Music Plus One and Metronaut); nothing copied.
   One closed function before the window.SCMain anchor; window.SCFollow only. Storage: sc-ix-fm (settings). */
(()=>{
const F$=id=>document.getElementById(id);
const fEsc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fC=(e,sel)=>e.target&&e.target.closest?e.target.closest(sel):null;
const fGet=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(_){return d}};
const fSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}};
const FM=Object.assign({resp:'normal',wait:true,style:'beats',vol:.7},fGet('sc-ix-fm',{}),{run:null});
const fmSave=()=>fSet('sc-ix-fm',{resp:FM.resp,wait:FM.wait,style:FM.style,vol:FM.vol});
const RESP={gentle:{n:'Gently',a:.2},normal:{n:'Normally',a:.35},quick:{n:'Quickly',a:.55}};
document.head.insertAdjacentHTML('beforeend',`<style id="fmcss">
.fmp .fmrow{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}
.fmp .fmrow label{display:flex;gap:6px;align-items:center;font-size:14px}
.fmp .fmrow select,.fmp .fmrow button{width:auto;min-height:40px;padding:0 12px}
.fmp .fmbig{font:600 22px/1.3 Inter,system-ui,sans-serif;margin:8px 0 2px}
.fmp .fmmute{color:var(--mute);font-size:14px}
.fmp .fmstate{font-size:15px;min-height:1.4em}
.fmp svg.fmg{width:100%;height:90px;display:block;background:var(--bg);border-radius:8px;border:1px solid var(--line)}
.fmp svg.fmg polyline{fill:none;stroke:#1fb3a6;stroke-width:2}.fmp svg.fmg line{stroke:var(--line)}.fmp svg.fmg text{font:11px Inter,system-ui,sans-serif;fill:var(--mute)}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<aside class="cpanel ixp fmp" id="fmp" hidden aria-label="Backing that follows"><div class="cphead"><h2 style="margin:0;font-size:18px">Backing that follows</h2><button type="button" id="fmpX" aria-label="Close Backing that follows">✕</button></div><div class="cpin" id="fmpb"></div></aside>`);

/* ---------- a soft piano, so the backing never sounds like the student's own instrument ---------- */
let bus=null;
function busOut(){if(!bus||bus.context!==ac){bus=ac.createGain();bus.connect(ac.destination)}bus.gain.value=.5*FM.vol;return bus}
function piano(m,t,d,v=.7){try{const f=440*Math.pow(2,(m-69)/12),g=ac.createGain(),o1=ac.createOscillator(),o2=ac.createOscillator(),g2=ac.createGain();
 o1.type='triangle';o1.frequency.value=f;o2.type='sine';o2.frequency.value=f*2;g2.gain.value=.25;
 const pk=.16*v,end=t+Math.max(.15,d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(pk,t+.008);g.gain.exponentialRampToValueAtTime(pk*.35,t+.35);g.gain.setValueAtTime(pk*.35,end);g.gain.exponentialRampToValueAtTime(.0002,end+.25);
 o1.connect(g);o2.connect(g2);g2.connect(g);g.connect(busOut());o1.start(t);o2.start(t);o1.stop(end+.3);o2.stop(end+.3)}catch(_){}}
function voicing(c){const up=c.pcs.map(p=>{let m=p+60;while(m>67)m-=12;return m}).sort((a,b)=>a-b);let bass=c.root+36;if(bass<38)bass+=12;return{bass,up}}

/* ---------- what to play: chord events in quarter notes ---------- */
function plan(){
 const A=window.SCHarmony&&SCHarmony.analyse(events,song.measures);if(!A)return null;const ev=[];
 A.bars.forEach((B,bi)=>{const m=song.measures[bi],bt=4/(m.bt||4)*((m.bt===8&&m.beats%3===0)?3:1);
  B.segs.forEach(s=>{const v=voicing(s.c);
   if(FM.style==='pad')ev.push({q:s.a,d:s.b-s.a,ms:[v.bass,...v.up],bar:bi});
   else for(let q=s.a;q<s.b-1e-6;q+=bt){const first=Math.abs(q-s.a)<1e-6;ev.push({q,d:Math.min(bt,s.b-q)*.9,ms:first?[v.bass,...v.up]:v.up,bar:bi,soft:!first})}})});
 return{A,ev};
}
/* the tune's notes, one pitch each (the top note of a chord) */
function tune(){return events.map((e,i)=>({i,q:e.q,qd:e.qd||.5,m:Math.max(...e.ms)}))}

/* ---------- following ---------- */
function baseSpq(){try{const e=events[events.length-1];return e&&e.q>0?(e.t/e.q)/Math.max(.25,RATE||1):.6}catch(_){return .6}}
function posAt(t){const R=FM.run;let s=R.sA+(t-R.tA)/R.spq;if(FM.wait){const nx=R.T[R.next];if(nx&&s>nx.q+R.cap){s=nx.q+R.cap;if(!R.waiting){R.waiting=true;R.waitBar=barAt(nx.q)}}else R.waiting=false}return s}
function barAt(q){const M=song.measures;let b=0;for(let k=0;k<M.length;k++)if(M[k].q<=q+1e-6)b=k;return b+1}
function timeOf(q){const R=FM.run;return R.tA+(q-R.sA)*R.spq}
async function start(){
 if(!song||!events.length){draw('Open a piece first.');return}
 try{audio();if(ac.state==='suspended')ac.resume()}catch(_){return}
 if(!PR.on){try{await micOn()}catch(_){}if(!PR.on){draw('The backing listens through the microphone, so it needs the microphone switched on.');return}}
 const P=plan();if(!P){draw('There are no chords to play for this piece.');return}
 try{if(playing)stop();if(PR.running)prStop(true)}catch(_){}
 const spq=baseSpq(),M0=song.measures[0],barQ=M0.len,t0=ac.currentTime+.15,bt=4/(M0.bt||4)*((M0.bt===8&&M0.beats%3===0)?3:1);
 /* one bar of count-in clicks at the written speed; the music starts at the first note */
 const q0=events[0].q;for(let q=0;q<barQ-1e-6;q+=bt)tick(t0+q*spq,q===0);
 FM.run={P,T:tune(),next:0,spq,spq0:spq,sA:q0,tA:t0+barQ*spq,sched:0,started:false,matched:0,hist:[],waiting:false,cap:bt*.5,last:null,st:{m:null,since:0,done:false},tm:null,graph:[],t0};
 const R=FM.run;R.sched=R.P.ev.findIndex(e=>e.q>=q0-1e-6);if(R.sched<0)R.sched=0;
 R.tm=setInterval(loop,40);try{setCur(0,true)}catch(_){}draw();
}
function tick(t,acc){try{const o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=acc?1600:1100;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(acc?.07:.045,t+.002);g.gain.exponentialRampToValueAtTime(.0004,t+.05);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.07)}catch(_){}}
function loop(){
 const R=FM.run;if(!R)return;const now=ac.currentTime,ahead=now+.25,s=posAt(ahead);
 while(R.sched<R.P.ev.length&&R.P.ev[R.sched].q<=s+1e-6){const e=R.P.ev[R.sched++],t=Math.max(now+.02,timeOf(e.q));
  e.ms.forEach(m=>piano(m,t,Math.max(.2,e.d*R.spq),e.soft?.5:.75))}
 const endQ=song.measures.reduce((x,m)=>Math.max(x,m.q+m.len),0);
 if(R.sched>=R.P.ev.length&&posAt(now)>=endQ-1e-3||R.next>=R.T.length&&now>timeOf(endQ)+.6){finish();return}
 if(!F$('fmp').hidden){const st=F$('fmp').querySelector('.fmstate'),bg=F$('fmp').querySelector('.fmbig');
  if(bg)bg.textContent=Math.round(60/R.spq)+' beats a minute';if(st)st.textContent=R.waiting?`Waiting for you in bar ${R.waitBar}…`:R.started?`Following you · bar ${barAt(Math.max(0,posAt(now)))}`:now<R.tA?'Count-in…':'Start playing: the backing comes in with you.'}
}
/* every frame of the practice microphone: a note of the tune heard at the right pitch moves the backing to it */
{const _of=onFrame;onFrame=function(f){try{return _of(f)}finally{try{fmFrame(f)}catch(_){}}}}
function fmFrame(f){
 const R=FM.run;if(!R)return;const t=f.time,m=f.voiced&&f.clarity>.7?f.m:null;
 const near=(x,y)=>x!=null&&Math.abs(x-y)<.6;
 if(m==null){if(R.st.m!=null&&t-R.st.lastV>.06)R.st={m:null,since:t,done:false,lastV:t};return}
 if(R.st.m==null||!near(m,R.st.m)){R.st={m,since:t,done:false,lastV:t}}else R.st.lastV=t;
 if(R.st.done||t-R.st.since<.05)return;
 /* look for the heard pitch among the next three notes of the tune (a skipped note is fine) */
 for(let k=R.next;k<Math.min(R.T.length,R.next+3);k++){const n=R.T[k];
  if(near(R.st.m,n.m)){R.st.done=true;match(k,R.st.since);return}}
}
function match(k,t){
 const R=FM.run,n=R.T[k],a=RESP[FM.resp].a,lat=.06,tt=t-lat;
 if(R.last){const dq=n.q-R.last.q,dt=tt-R.last.t;if(dq>=.45&&dt>.05){const obs=dt/dq,cl=Math.max(R.spq0*.5,Math.min(R.spq0*2,obs));R.spq=R.spq*(1-a)+cl*a}}
 R.sA=n.q;R.tA=tt;R.last={q:n.q,t:tt};R.next=k+1;R.matched++;R.started=true;R.waiting=false;
 R.graph.push({t:tt-R.t0,bpm:60/R.spq});if(R.graph.length>400)R.graph.shift();
 try{if(!playing)setCur(n.i,false)}catch(_){}
 if(!F$('fmp').hidden){const g=F$('fmp').querySelector('.fmgw');if(g)g.innerHTML=graph()}
}
function finish(msg){
 const R=FM.run;if(!R)return;clearInterval(R.tm);FM.run=null;FM.lastRun=R;
 const bp=R.graph.map(x=>x.bpm),lo=bp.length?Math.round(Math.min(...bp)):0,hi=bp.length?Math.round(Math.max(...bp)):0;
 draw(msg||(R.matched?`Done. The backing followed ${R.matched} of ${R.T.length} notes, between ${lo} and ${hi} beats a minute.`:'Done. It heard none of the tune’s notes; check that the microphone can hear you.'));
}
function stopRun(){if(FM.run)finish('Stopped.')}
function graph(){
 const R=FM.run||FM.lastRun;const G=R?R.graph:[];if(G.length<2)return `<svg class="fmg" viewBox="0 0 300 90" aria-hidden="true"><text x="8" y="50">The speed you play at shows here.</text></svg>`;
 const t1=G[G.length-1].t,t0=G[0].t,b=G.map(x=>x.bpm),lo=Math.min(...b)-5,hi=Math.max(...b)+5,base=60/R.spq0;
 const X=t=>8+284*(t-t0)/Math.max(1e-3,t1-t0),Y=v=>82-74*(v-lo)/Math.max(1,hi-lo);
 return `<svg class="fmg" viewBox="0 0 300 90" role="img" aria-label="Speed over the piece, from ${Math.round(Math.min(...b))} to ${Math.round(Math.max(...b))} beats a minute">${base>lo&&base<hi?`<line x1="8" x2="292" y1="${Y(base).toFixed(1)}" y2="${Y(base).toFixed(1)}"/><text x="10" y="${(Y(base)-3).toFixed(1)}">written ${Math.round(base)}</text>`:''}<polyline points="${G.map(x=>X(x.t).toFixed(1)+','+Y(x.bpm).toFixed(1)).join(' ')}"/></svg>`;
}
function draw(msg){
 const B=F$('fmpb');if(!B)return;const R=FM.run;
 const opt=(id,cur,list)=>`<select id="${id}"${R?' disabled':''}>${list.map(([k,v])=>`<option value="${k}"${k===cur?' selected':''}>${v}</option>`).join('')}</select>`;
 B.innerHTML=`<p class="fmmute">A soft piano plays the chords while you play the tune. It listens, keeps to your speed, and can wait for you. Wear headphones so the microphone hears only you.</p>
 <div class="fmrow"><label>Follow me ${opt('fmresp',FM.resp,Object.entries(RESP).map(([k,v])=>[k,v.n]))}</label>
 <label>Backing ${opt('fmstyle',FM.style,[['beats','Chords on the beats'],['pad','Held chords']])}</label>
 <label><input type="checkbox" id="fmwait"${FM.wait?' checked':''}${R?' disabled':''}> Wait for me at each note</label></div>
 <div class="fmrow"><label>Backing volume <input type="range" id="fmvol" min="0" max="1" step=".05" value="${FM.vol}" style="width:140px"></label></div>
 <p class="fmbig" aria-live="off">${R?Math.round(60/R.spq)+' beats a minute':(FM.lastRun?'':'')}</p>
 <p class="fmstate" aria-live="polite">${R?'Count-in…':''}</p>
 <div class="fmgw">${graph()}</div>
 <div class="fmrow">${R?'<button type="button" data-fm="stop">■ Stop</button>':`<button type="button" class="primary" data-fm="go"${song&&events.length?'':' disabled'}>▶ Start with the backing</button>`}</div>
 <div aria-live="polite">${msg?`<p>${msg}</p>`:''}</div>`;
}
F$('fmp').addEventListener('change',e=>{const id=e.target.id;if(id==='fmresp')FM.resp=e.target.value;else if(id==='fmstyle')FM.style=e.target.value;else if(id==='fmwait')FM.wait=e.target.checked;else if(id==='fmvol'){FM.vol=+e.target.value;if(bus)bus.gain.value=.5*FM.vol}else return;fmSave();if(id!=='fmvol')draw()});
F$('fmp').addEventListener('input',e=>{if(e.target.id==='fmvol'){FM.vol=+e.target.value;if(bus)bus.gain.value=.5*FM.vol}});
F$('fmp').addEventListener('click',e=>{const b=fC(e,'[data-fm]');if(!b)return;if(b.dataset.fm==='go')start();else if(b.dataset.fm==='stop')stopRun()});
function open(){const P=F$('fmp');if(P.hidden)FM.back=document.activeElement;P.hidden=false;draw();const x=F$('fmpX');x&&x.focus()}
function close(){const P=F$('fmp');if(!P||P.hidden)return;stopRun();P.hidden=true;try{FM.back&&FM.back.focus&&FM.back.focus()}catch(_){}}
document.addEventListener('click',e=>{if(fC(e,'#fmpX'))close()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented&&F$('fmp')&&!F$('fmp').hidden){e.stopPropagation();close()}});
(window.SCMenuQueue=window.SCMenuQueue||[]).push(['add',{menu:'Practice',id:'fm-open',label:'Backing that follows…',run:open,group:'Listen and mark',order:50,keywords:'accompaniment backing follow me chords piano rubato tempo waits listens play along band'}]);
window.SCFollow={open,close,state:FM,_t:{plan,tune,start,match,finish,stopRun,posAt,timeOf,fmFrame,loop,baseSpq}};
})();
/*@@END-FM@@*/
