/* ===================== Rhythm circle (Dec 2026, interactive thread) =====================
   Practice menu › Rhythm circle. One bar drawn as a circle: each small step of the bar is a dot, group starts are bigger,
   so 5/4 (3+2 or 2+3), 7/8 (2+2+3, 3+2+2, 2+3+2) and the compound metres show their shape. A hand goes round with a click.
   The student plays the lit dots by tapping (Space or the pad) or on the instrument (onsets from the practice
   microphone); each hit is marked on the circle early, on time or late, and the round ends with how steady it was.
   Patterns: beats, every step, off-beats, a syncopation, this bar of the open piece, or dots the student taps to set.
   Options: swing for the quaver metres, and quiet bars (the click drops out every other bar).
   One closed function before the window.SCMain anchor; window.SCRhythmCircle only. Storage: sc-ix-rc (settings, best). */
(()=>{
const R$=id=>document.getElementById(id);
const rEsc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const rC=(e,sel)=>e.target&&e.target.closest?e.target.closest(sel):null;
const rGet=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(_){return d}};
const rSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}};
/* metres: n steps a bar, the step's length in quarter notes, group starts (first = bar start), beats (where the main
   pulse falls), label of the beat for the speed */
const METRES={
 '2/4':{n:4,u:.5,g:[0,2],beats:[0,2],bn:'crotchet'},
 '3/4':{n:6,u:.5,g:[0,2,4],beats:[0,2,4],bn:'crotchet'},
 '4/4':{n:8,u:.5,g:[0,2,4,6],beats:[0,2,4,6],bn:'crotchet'},
 '5/4 (3+2)':{n:10,u:.5,g:[0,6],beats:[0,2,4,6,8],bn:'crotchet'},
 '5/4 (2+3)':{n:10,u:.5,g:[0,4],beats:[0,2,4,6,8],bn:'crotchet'},
 '6/8':{n:6,u:.5,g:[0,3],beats:[0,3],bn:'dotted crotchet'},
 '7/8 (2+2+3)':{n:7,u:.5,g:[0,2,4],beats:[0,2,4],bn:'quaver',q8:true},
 '7/8 (3+2+2)':{n:7,u:.5,g:[0,3,5],beats:[0,3,5],bn:'quaver',q8:true},
 '7/8 (2+3+2)':{n:7,u:.5,g:[0,2,5],beats:[0,2,5],bn:'quaver',q8:true},
 '9/8':{n:9,u:.5,g:[0,3,6],beats:[0,3,6],bn:'dotted crotchet'},
 '12/8':{n:12,u:.5,g:[0,3,6,9],beats:[0,3,6,9],bn:'dotted crotchet'}};
const PATS={beats:'The beats',all:'Every step',off:'Off-beats',synco:'A syncopation',piece:'This bar of the piece',own:'My own dots'};
const RC=Object.assign({metre:'4/4',pat:'beats',bpm:80,swing:0,quiet:false,how:'tap',own:{},best:{}},rGet('sc-ix-rc',{}),{run:null});
const rcSave=()=>rSet('sc-ix-rc',{metre:RC.metre,pat:RC.pat,bpm:RC.bpm,swing:RC.swing,quiet:RC.quiet,how:RC.how,own:RC.own,best:RC.best});
document.head.insertAdjacentHTML('beforeend',`<style id="rccss">
.rcp .rcrow{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}
.rcp .rcrow label{display:flex;gap:6px;align-items:center;font-size:14px}
.rcp .rcrow select,.rcp .rcrow button,.rcp .rcrow input[type=number]{width:auto;min-height:40px;padding:0 12px}
.rcp .rcrow input[type=number]{width:5.2em}
.rcp .rcwrap{display:flex;justify-content:center;margin:6px 0}
.rcp svg.rcc{width:min(320px,100%);height:auto;touch-action:manipulation}
.rcp svg.rcc circle.ring{fill:none;stroke:var(--line);stroke-width:2}
.rcp svg.rcc g.st circle{fill:var(--card);stroke:var(--mute);stroke-width:1.5;cursor:pointer}
.rcp svg.rcc g.st.on circle{fill:#1fb3a6;stroke:#137a71}
.rcp svg.rcc g.st.grp circle{stroke-width:3}
.rcp svg.rcc g.st.now circle{stroke:#d29a2a;stroke-width:4}
.rcp svg.rcc text{font:11px Inter,system-ui,sans-serif;fill:var(--mute)}
.rcp svg.rcc line.hand{stroke:var(--ink);stroke-width:2.5;stroke-linecap:round}
.rcp svg.rcc circle.hit{stroke:none}.rcp svg.rcc circle.hit.ok{fill:#2e8b57}.rcp svg.rcc circle.hit.early{fill:#2f6fb3}.rcp svg.rcc circle.hit.late{fill:#c0392b}.rcp svg.rcc circle.hit.miss{fill:none;stroke:#c0392b;stroke-width:2}
.rcp .rcpad{display:block;width:100%;min-height:72px;font:600 18px Inter,system-ui,sans-serif;border-radius:12px;margin:6px 0}
.rcp .rcbig{font:600 18px/1.3 Inter,system-ui,sans-serif;margin:6px 0}
.rcp .rcmute{color:var(--mute);font-size:14px}
.rcp .rcok{color:#2e8b57;font-weight:600}
.rcp .rckey{display:flex;gap:12px;flex-wrap:wrap;font-size:13px;color:var(--mute)}.rcp .rckey i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:4px;vertical-align:-1px}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<aside class="cpanel ixp rcp" id="rcp" hidden aria-label="Rhythm circle"><div class="cphead"><h2 style="margin:0;font-size:18px">Rhythm circle</h2><button type="button" id="rcpX" aria-label="Close Rhythm circle">✕</button></div><div class="cpin" id="rcpb"></div></aside>`);

const M=()=>METRES[RC.metre]||METRES['4/4'];
/* which steps are lit */
function lit(){
 const m=M(),n=m.n,s=new Set();
 if(RC.pat==='beats')m.beats.forEach(i=>s.add(i));
 else if(RC.pat==='all')for(let i=0;i<n;i++)s.add(i);
 else if(RC.pat==='off'){for(let i=0;i<n;i++)if(!m.beats.includes(i))s.add(i)}
 else if(RC.pat==='synco'){ /* a step before each group start held across it, plus the first beat */
  s.add(0);m.g.slice(1).forEach(g=>s.add((g-1+n)%n));if(n>=8)s.add(3);if(n===6&&m.g.length===2)s.add(2)}
 else if(RC.pat==='piece'){pieceSteps().forEach(i=>s.add(i))}
 else if(RC.pat==='own'){const o=RC.own[RC.metre]||[];o.forEach(i=>{if(i<n)s.add(i)})}
 return [...s].sort((a,b)=>a-b);
}
/* the onsets of the bar the cursor is in, rounded to the circle's steps (only when the bar's metre matches) */
function pieceSteps(){
 try{const Ms=song&&song.measures;if(!Ms||!Ms.length)return[];const bi=Math.max(0,barOf(cur)-1),b=Ms[bi],m=M();
  if(Math.abs(b.len-m.n*m.u)>1e-6)return[];const out=new Set();events.forEach(e=>{if(e.q>=b.q-1e-6&&e.q<b.q+b.len-1e-6)out.add(Math.round((e.q-b.q)/m.u)%m.n)});return[...out]}catch(_){return[]}
}
function pieceMetre(){
 try{const b=song.measures[Math.max(0,barOf(cur)-1)],ts=b.beats+'/'+b.bt;if(METRES[ts])return ts;
  if(ts==='5/4')return '5/4 (3+2)';if(ts==='7/8')return '7/8 (2+2+3)';}catch(_){}return null;
}
/* step times inside the bar (seconds from the bar start), with swing on the off quavers of the quaver metres */
function stepDur(){const m=M();const beatQ=m.bn==='dotted crotchet'?1.5:m.bn==='quaver'?.5:1;return 60/RC.bpm/beatQ*m.u}
function stepAt(i){const d=stepDur(),m=M();let t=i*d;if(RC.swing&&!m.q8&&m.bn==='crotchet'&&i%2===1)t+=d*(RC.swing/50-1)*1;return t}
function barLen(){return M().n*stepDur()}
/* ---------- drawing ---------- */
const CX=160,CY=160,RR=118;
function ang(f){return -Math.PI/2+2*Math.PI*f}
function circleSVG(){
 const m=M(),n=m.n,on=new Set(lit()),R=RC.run,L=barLen();let g=`<circle class="ring" cx="${CX}" cy="${CY}" r="${RR}"/>`;
 for(let i=0;i<n;i++){const a=ang(stepAt(i)/L),x=CX+RR*Math.cos(a),y=CY+RR*Math.sin(a),grp=m.g.includes(i),beat=m.beats.includes(i);
  const r=grp?15:beat?12:9;
  g+=`<g class="st${on.has(i)?' on':''}${grp?' grp':''}${R&&R.step===i?' now':''}" data-rc="st:${i}" role="button" tabindex="0" aria-pressed="${on.has(i)}" aria-label="Step ${i+1}${grp?', group start':beat?', beat':''}${on.has(i)?', lit':''}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/></g>`;
  if(grp||beat){const xt=CX+(RR+28)*Math.cos(a),yt=CY+(RR+28)*Math.sin(a);g+=`<text x="${xt.toFixed(1)}" y="${(yt+4).toFixed(1)}" text-anchor="middle">${m.beats.indexOf(i)+1||''}</text>`}}
 if(R){(R.hits||[]).slice(-24).forEach(h=>{const a=ang(h.f),rr=RR-26+((h.bar%3)*6),x=CX+rr*Math.cos(a),y=CY+rr*Math.sin(a);g+=`<circle class="hit ${h.kind}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5"/>`});
  const a=ang(R.f||0);g+=`<line class="hand" x1="${CX}" y1="${CY}" x2="${(CX+(RR-14)*Math.cos(a)).toFixed(1)}" y2="${(CY+(RR-14)*Math.sin(a)).toFixed(1)}"/>`}
 g+=`<text x="${CX}" y="${CY+4}" text-anchor="middle" style="font-size:14px;fill:var(--ink)">${rEsc(RC.metre)}</text>`;
 return `<svg class="rcc" viewBox="0 0 320 320" role="group" aria-label="The bar as a circle">${g}</svg>`;
}
function draw(msg){
 const B=R$('rcpb');if(!B)return;const R=RC.run,m=M(),pm=pieceMetre();
 const mOpts=Object.keys(METRES).map(k=>`<option${k===RC.metre?' selected':''}>${k}</option>`).join('');
 const pOpts=Object.entries(PATS).map(([k,v])=>`<option value="${k}"${k===RC.pat?' selected':''}>${v}</option>`).join('');
 const sw=!m.q8&&m.bn==='crotchet';
 B.innerHTML=`<p class="rcmute">One bar goes round the circle. Play the lit dots as the hand reaches them. Big dots start a group, so you can see where 5/4 and 7/8 lean.</p>
 <div class="rcrow"><label>Metre <select id="rcm"${R?' disabled':''}>${mOpts}</select></label>${pm&&pm!==RC.metre&&!R?`<button type="button" data-rc="usepiece">Use the piece’s ${rEsc(pm)}</button>`:''}
 <label>Play <select id="rcpat"${R?' disabled':''}>${pOpts}</select></label></div>
 <div class="rcrow"><label>Speed <input type="number" id="rcbpm" min="30" max="220" value="${RC.bpm}"${R?' disabled':''}> ${rEsc(m.bn)}s a minute</label>
 ${sw?`<label>Swing <select id="rcsw"${R?' disabled':''}>${[[0,'Straight'],[58,'Light'],[67,'Triplet swing']].map(([v,t])=>`<option value="${v}"${+RC.swing===v?' selected':''}>${t}</option>`).join('')}</select></label>`:''}
 <label><input type="checkbox" id="rcq"${RC.quiet?' checked':''}${R?' disabled':''}> Quiet bars</label></div>
 ${RC.pat==='own'&&!R?'<p class="rcmute">Tap dots on the circle to light them.</p>':''}${RC.pat==='piece'&&!lit().length?`<p class="rcmute">This needs the cursor in a bar of ${rEsc(RC.metre)}. Choose the piece’s metre or move the cursor.</p>`:''}
 <div class="rcwrap">${circleSVG()}</div>
 <div class="rckey"><span><i style="background:#2e8b57"></i>on time</span><span><i style="background:#2f6fb3"></i>early</span><span><i style="background:#c0392b"></i>late</span><span><i style="border:2px solid #c0392b"></i>missed</span></div>
 ${R?`<button type="button" class="rcpad" data-rc="pad" aria-label="Tap here, or press Space">Tap here (or Space)</button>
  <p class="rcbig" aria-live="off">${R.count?`Count-in: ${R.count}`:`Bar ${Math.min(R.bars,R.bar+1)} of ${R.bars}${RC.quiet&&R.bar%2===1?' · quiet bar, keep going':''}`}</p>
  <div class="rcrow"><button type="button" data-rc="stop">■ Stop</button></div>`:
 `<div class="rcrow"><label>Answer by <select id="rchow">${[['tap','tapping'],['play','playing my instrument']].map(([k,v])=>`<option value="${k}"${RC.how===k?' selected':''}>${v}</option>`).join('')}</select></label>
  <button type="button" data-rc="hear">▶ Hear it</button><button type="button" class="primary" data-rc="go"${lit().length?'':' disabled'}>▶ Start (4 bars)</button></div>`}
 <div aria-live="polite">${msg?`<p>${msg}</p>`:''}</div>
 ${RC.best[RC.metre+'|'+RC.pat]?`<p class="rcmute">Your best here: ${RC.best[RC.metre+'|'+RC.pat]}% on time.</p>`:''}`;
}
function frameDraw(){const R=RC.run;if(!R||R$('rcp').hidden)return;const w=R$('rcp').querySelector('.rcwrap');if(w)w.innerHTML=circleSVG();const b=R$('rcp').querySelector('.rcbig');if(b)b.textContent=R.count?`Count-in: ${R.count}`:`Bar ${Math.min(R.bars,R.bar+1)} of ${R.bars}${RC.quiet&&R.bar%2===1?' · quiet bar, keep going':''}`}
/* ---------- sound ---------- */
function click(t,kind){try{const o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=kind===2?1760:kind===1?1320:990;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(kind===2?.09:kind===1?.06:.035,t+.002);g.gain.exponentialRampToValueAtTime(.0004,t+.05);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.07)}catch(_){}}
function wood(t){try{const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=660;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12,t+.003);g.gain.exponentialRampToValueAtTime(.0005,t+.12);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.15)}catch(_){}}
function hear(){try{audio();if(ac.state==='suspended')ac.resume()}catch(_){return}const t0=ac.currentTime+.1,m=M(),on=lit();
 for(let b=0;b<2;b++)for(let i=0;i<m.n;i++){const t=t0+b*barLen()+stepAt(i);if(i===0)click(t,2);else if(m.g.includes(i))click(t,1);if(on.includes(i))wood(t)}}
/* ---------- a round ---------- */
/* the on-time window: half the marking level's timing window, but never more than a third of a step, so fast rhythms are judged as closely as slow ones */
function tolS(){let l=.1;try{l=(LV[R$('plevel').value]||LV.intermediate).ms/1000*.5}catch(_){}return Math.min(l,stepDur()/3)}
async function start(){
 try{audio();if(ac.state==='suspended')ac.resume()}catch(_){return}
 if(RC.how==='play'&&!PR.on){try{await micOn()}catch(_){}if(!PR.on){draw('The microphone is needed to answer by playing. Answer by tapping instead.');return}}
 const L=barLen(),t0=ac.currentTime+.2,m=M(),on=lit();
 RC.run={t0:t0+L,count:m.beats.length,bars:4,bar:0,step:-1,f:0,hits:[],tgt:[],lastOn:-1,tm:null,lat:(RC.how==='play'&&window.SCJam&&SCJam._t&&SCJam._t.lat?(()=>{try{return SCJam._t.lat()}catch(_){return .05}})():RC.how==='play'?.05:(ac.outputLatency||0))};
 const R=RC.run;
 /* count-in: one bar of beat clicks */
 m.beats.forEach((i,k)=>click(t0+stepAt(i),k===0?2:1));
 for(let b=0;b<R.bars;b++)for(let i=0;i<m.n;i++){const t=R.t0+b*L+stepAt(i);if(!(RC.quiet&&b%2===1)){if(i===0)click(t,2);else if(m.g.includes(i))click(t,1)}if(on.includes(i))R.tgt.push({t,bar:b,i,hit:false})}
 R.tm=setInterval(tick,30);draw();
}
function tick(){
 const R=RC.run;if(!R)return;const now=ac.currentTime,L=barLen();
 if(now<R.t0){R.count=Math.max(1,Math.ceil((R.t0-now)/L*M().beats.length));R.f=1-(R.t0-now)/L}else{R.count=0;const x=(now-R.t0)/L;R.bar=Math.floor(x);R.f=x-R.bar;
  const st=M();let k=-1;for(let i=0;i<st.n;i++)if(stepAt(i)/L<=R.f+1e-6)k=i;R.step=k}
 if(now>R.t0+R.bars*L+.35){finish();return}
 frameDraw();
}
function hit(t){
 const R=RC.run;if(!R||R.count&&t<R.t0-.25)return;const L=barLen(),tol=tolS();
 let best=null;for(const g of R.tgt){const d=t-g.t;if(Math.abs(d)<=Math.min(.45*stepDur()*2,.35)&&(!best||Math.abs(d)<Math.abs(best.d)))best={g,d}}
 const f=(((t-R.t0)/L)%1+1)%1,bar=Math.max(0,Math.floor((t-R.t0)/L));
 if(!best||best.g.hit){R.hits.push({f,bar,kind:'late',extra:true});return}
 best.g.hit=true;best.g.d=best.d;R.hits.push({f,bar,kind:Math.abs(best.d)<=tol?'ok':best.d<0?'early':'late',d:best.d});
}
function finish(){
 const R=RC.run;clearInterval(R.tm);RC.run=null;const L=barLen();
 R.tgt.filter(g=>!g.hit).forEach(g=>R.hits.push({f:stepAt(g.i)/L,bar:g.bar,kind:'miss'}));
 const n=R.tgt.length,hitN=R.tgt.filter(g=>g.hit).length,okN=R.hits.filter(h=>h.kind==='ok').length,ds=R.tgt.filter(g=>g.hit).map(g=>g.d),extra=R.hits.filter(h=>h.extra).length;
 const mean=ds.length?ds.reduce((a,b)=>a+b,0)/ds.length:0,sd=ds.length>1?Math.sqrt(ds.reduce((a,b)=>a+(b-mean)**2,0)/(ds.length-1)):0;
 const q=R.tgt.filter(g=>RC.quiet&&g.bar%2===1),qOk=q.filter(g=>g.hit&&Math.abs(g.d)<=tolS()).length;
 const pct=Math.round(okN/Math.max(1,n)*100),key=RC.metre+'|'+RC.pat,nb=!RC.best[key]||pct>RC.best[key];if(nb&&pct>0){RC.best[key]=pct;rcSave()}
 const lean=Math.abs(mean)*1000<15?'right with the beat':mean<0?`a little ahead of the beat (about ${Math.round(-mean*1000)} ms early)`:`a little behind the beat (about ${Math.round(mean*1000)} ms late)`;
 const steady=sd*1000<25?'very steady':sd*1000<50?'steady':'uneven';
 R.done={pct,okN,n,hitN,extra,lean,steady,q:q.length,qOk};RC.last=R;
 draw(`<span class="rcok">${pct}% on time</span> (${okN} of ${n} dots${hitN<n?`, ${n-hitN} missed`:''}${extra?`, ${extra} extra`:''}). On average you were ${lean}, and ${steady}.${q.length?` In the quiet bars ${qOk} of ${q.length} were on time.`:''}${nb&&pct>0?' A new best.':''}`);
 const w=R$('rcp').querySelector('.rcwrap');if(w){RC.run={hits:R.hits,f:0,bar:0,step:-1,view:true};w.innerHTML=circleSVG();RC.run=null}
}
function stop(){const R=RC.run;if(R&&R.tm)clearInterval(R.tm);RC.run=null;draw('Stopped.')}
/* playing: an onset is a jump in level from the practice microphone's frames */
const ON={hist:[],last:-1};
{const _of=onFrame;onFrame=function(f){try{return _of(f)}finally{try{onsetFrame(f)}catch(_){}}}}
function onsetFrame(f){
 const R=RC.run;if(!R||!R.tm||RC.how!=='play')return;const db=20*Math.log10(Math.max(1e-6,f.rms||0)),t=f.time;
 ON.hist.push({t,db});while(ON.hist.length&&ON.hist[0].t<t-.09)ON.hist.shift();
 const lo=Math.min(...ON.hist.map(h=>h.db));
 if(db>-45&&db-lo>=6&&t-ON.last>.12){ON.last=t;hit(t-R.lat)}
}
/* tapping: Space while running, or the pad */
addEventListener('keydown',e=>{if(!RC.run||!RC.run.tm||e.repeat)return;if(e.code==='Space'||e.key===' '){if(R$('rcp').hidden)return;e.preventDefault();e.stopPropagation();hit(ac.currentTime-(ac.outputLatency||0))}},true);
R$('rcp').addEventListener('pointerdown',e=>{if(rC(e,'[data-rc="pad"]')&&RC.run&&RC.run.tm){e.preventDefault();hit(ac.currentTime-(ac.outputLatency||0))}});
R$('rcp').addEventListener('change',e=>{const id=e.target.id;
 if(id==='rcm')RC.metre=e.target.value;else if(id==='rcpat')RC.pat=e.target.value;else if(id==='rcbpm')RC.bpm=Math.max(30,Math.min(220,+e.target.value||80));
 else if(id==='rcsw')RC.swing=+e.target.value;else if(id==='rcq')RC.quiet=e.target.checked;else if(id==='rchow')RC.how=e.target.value;else return;rcSave();draw()});
R$('rcp').addEventListener('click',e=>{const b=rC(e,'[data-rc]');if(!b)return;const[k,a]=b.dataset.rc.split(':');
 if(k==='st'){if(RC.run)return;const i=+a,o=new Set(RC.own[RC.metre]||lit());RC.pat='own';o.has(i)?o.delete(i):o.add(i);RC.own[RC.metre]=[...o].sort((x,y)=>x-y);rcSave();draw()}
 else if(k==='usepiece'){const pm=pieceMetre();if(pm){RC.metre=pm;rcSave();draw()}}
 else if(k==='hear')hear();else if(k==='go')start();else if(k==='stop')stop();
});
R$('rcp').addEventListener('keydown',e=>{const g=rC(e,'[data-rc^="st:"]');if(g&&(e.key==='Enter'||(e.key===' '&&!RC.run))){e.preventDefault();g.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
function open(){const P=R$('rcp');if(P.hidden)RC.back=document.activeElement;P.hidden=false;const pm=pieceMetre();if(pm&&!RC.touched){RC.metre=pm;RC.touched=true}draw();const x=R$('rcpX');x&&x.focus()}
function close(){const P=R$('rcp');if(!P||P.hidden)return;if(RC.run&&RC.run.tm)clearInterval(RC.run.tm);RC.run=null;P.hidden=true;try{RC.back&&RC.back.focus&&RC.back.focus()}catch(_){}}
document.addEventListener('click',e=>{if(rC(e,'#rcpX'))close()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented&&R$('rcp')&&!R$('rcp').hidden){e.stopPropagation();close()}});
(window.SCMenuQueue=window.SCMenuQueue||[]).push(['add',{menu:'Practice',id:'rc-open',label:'Rhythm circle…',run:open,group:'Listen and mark',order:49,keywords:'rhythm circle metre meter time signature 5/4 7/8 6/8 swing syncopation beat pulse clap tap groove steady'}]);
window.SCRhythmCircle={open,close,state:RC,_t:{METRES,lit,stepAt,barLen,stepDur,hit,start,finish,stop,tick,pieceMetre,pieceSteps,onsetFrame}};
})();
/*@@END-RC@@*/
