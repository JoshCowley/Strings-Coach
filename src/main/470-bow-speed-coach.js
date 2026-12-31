/* ===================== Bow speed coach (creative round 39; in your piece round 46) =====================
   Tools › Bow speed coach, for the bowed strings: what bow speed does to the sound (with weight and contact point), then drills that
   listen. One whole bow for 2, 4, 6 or 8 clicks at 60: the coach measures how long the note lasted against the clicks and how even the
   sound stayed from the start of the bow to the end (first, middle and last third of the note), and says what to change in plain
   words: too much bow at the start, a swell in the middle, running out of bow, a fade or a push at the end. A class set's strictness
   scales the steps. It hears only the sound; the bow mirror's Even bow speed drill watches the bow hand with the camera.
   Own mic analyser (25 ms frames); nothing is recorded. localStorage sc-bowspeed {done:{2:true,…}}. window.SCBowSpeed (B.inject/B.now). */
(()=>{ /* its own function scope */
const BS$=id=>document.getElementById(id),BSE=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const BKEY='sc-bowspeed',BD=(()=>{try{const o=JSON.parse(localStorage.getItem(BKEY)||'{}');return{done:o&&o.done&&typeof o.done==='object'?o.done:{}}}catch(_){return{done:{}}}})();
const bdSave=()=>{try{localStorage.setItem(BKEY,JSON.stringify(BD))}catch(_){}};
const B={beats:4,bpm:60,on:false,tm:0,fr:[],t0:0,start:0,lastOn:0,clk:0,res:null,msg:'',inject:null,now:null,view:'learn'};
const MIC={on:false,stream:null,ctx:null,an:null,tb:null,msg:''};
const bowed=()=>{try{return!!inst.bowed}catch(_){return true}};
const SK=()=>{try{return window.SCStrict?SCStrict.k():1}catch(_){return 1}};
const meanA=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
const now=()=>B.now?B.now():performance.now();
async function micOn(){if(MIC.on||B.inject)return true;try{MIC.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false},video:false});
  const AC=window.AudioContext||window.webkitAudioContext;MIC.ctx=new AC();try{await MIC.ctx.resume()}catch(_){}const src=MIC.ctx.createMediaStreamSource(MIC.stream);MIC.an=MIC.ctx.createAnalyser();MIC.an.fftSize=2048;src.connect(MIC.an);MIC.tb=new Float32Array(MIC.an.fftSize);MIC.on=true;MIC.msg='';return true}
 catch(_){MIC.msg='The coach couldn’t use the microphone. Allow it in the browser, then press Play again.';return false}}
function micOff(){try{if(MIC.stream)MIC.stream.getTracks().forEach(t=>t.stop());if(MIC.ctx)MIC.ctx.close()}catch(_){}Object.assign(MIC,{on:false,stream:null,ctx:null,an:null})}
function dbNow(){if(B.inject)return B.inject();if(!MIC.on||!MIC.an)return null;try{MIC.an.getFloatTimeDomainData(MIC.tb);let e=0;for(let i=0;i<MIC.tb.length;i++)e+=MIC.tb[i]*MIC.tb[i];return 10*Math.log10(e/MIC.tb.length+1e-12)}catch(_){return null}}
let AC=null;
function click(hi){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=hi?1800:1300;o.connect(g);g.connect(AC.destination);const w=AC.currentTime;g.gain.setValueAtTime(.12,w);g.gain.exponentialRampToValueAtTime(.001,w+.04);o.start(w);o.stop(w+.05)}catch(_){}}
const spb=()=>60/B.bpm;
async function listen(){if(!bowed())return;if(!(await micOn())){draw();return}Object.assign(B,{on:true,fr:[],t0:0,start:now(),lastOn:0,clk:0,res:null,msg:''});clearInterval(B.tm);B.tm=setInterval(tick,25);draw()}
function stop(){B.on=false;clearInterval(B.tm);B.tm=0;micOff();draw()}
function tick(){if(!B.on)return;const t=now();
 /* clicks from the press: one bar of four to count in, then on through the note */
 const k=Math.floor((t-B.start)/(spb()*1000));if(k>=B.clk){B.clk=k+1;if(!B.inject)click(k%4===0)}
 const db=dbNow();if(db==null)return;if(!B.t0){if(db>=-45){B.t0=t;B.lastOn=t}else{if(t-B.start>15000){B.msg='The coach didn’t hear a note. Check the microphone, then press Play again.';stop()}return}}
 if(db>=-52)B.lastOn=t;B.fr.push([(t-B.t0)/1000,db]);
 const el=BS$('bslive');if(el){const s=(t-B.t0)/1000;el.textContent=`Click ${Math.min(B.beats,Math.floor(s/spb())+1)} of ${B.beats}…`}
 if(t-B.lastOn>400||t-B.t0>(B.beats*spb()+3)*1000)finish()}
/* the note's length against the clicks, and its loudness in the first, middle and last third */
function analyse(fr,beats){const on=fr.filter(f=>f[1]>-52);if(on.length<8)return null;const end=on[on.length-1][0],want=beats*spb();
 const third=k=>{const a=end*k/3,b=end*(k+1)/3,v=fr.filter(f=>f[0]>=a+.05&&f[0]<b-.05&&f[1]>-60).map(f=>f[1]);return v.length?meanA(v):null};
 const T=[third(0),third(1),third(2)];if(T.some(x=>x==null))return{len:end,want,T:null};
 const mid=fr.filter(f=>f[0]>=end*.15&&f[0]<=end*.85&&f[1]>-60).map(f=>f[1]),m=meanA(mid),sd=Math.sqrt(meanA(mid.map(x=>(x-m)*(x-m))));
 return{len:Math.round(end*10)/10,want,T:T.map(x=>Math.round(x*10)/10),wave:Math.round(sd*10)/10}}
function judge(r,beats){const k=SK(),L=[],out={ok:false,lines:L};if(!r){L.push('That was too short to follow. Play one whole bow, then stop.');return out}
 const ratio=r.len/r.want,lenOk=Math.abs(ratio-1)<=.15/k,beatsW=Math.round(r.len/spb()*2)/2;
 const U=B.piece?'beats':'clicks';
 L.push(lenOk?`✓ The note lasted the full ${beats} ${U}.`:ratio<1?`The note stopped after about ${beatsW} of ${beats} ${U}: you ran out of bow. Move slower, so the bow lasts.`:`The note went on for about ${beatsW} ${U}, longer than ${beats}. Use a little more speed so the bow arrives on the last ${U==='beats'?'beat':'click'}.`);
 if(!r.T){L.push('The coach couldn’t hear all of the note clearly.');return out}
 const [a,b,c]=r.T,th=4/k,start=a-b,endD=c-b,spread=Math.max(a,b,c)-Math.min(a,b,c);let even=spread<=th&&r.wave<=th;
 if(even)L.push('✓ The sound stayed even from one end of the bow to the other.');
 else if(a-c>th&&a>=b)L.push(`It started about ${Math.round(a-c)} dB louder than it ended: too much bow at the start, so the end faded. Start slower and save bow for the end.`);
 else if(c-a>th&&c>=b)L.push(`It ended about ${Math.round(c-a)} dB louder than it started: the bow sped up at the end. Keep one speed all the way.`);
 else if(b-Math.max(a,c)>th)L.push(`The sound swelled in the middle (about ${Math.round(b-Math.max(a,c))} dB): the bow sped up there. Keep the speed the same at the middle.`);
 else if(Math.min(a,c)-b>th)L.push('The middle went soft: keep the weight in the string through the middle of the bow.');
 else if(r.wave>th)L.push('The sound wavered: keep the bow speed and weight steady, and the contact point in one lane.');
 else L.push('The sound changed a little along the bow. Keep one speed and one contact point.');
 out.ok=lenOk&&even;return out}
function finish(){B.on=false;clearInterval(B.tm);B.tm=0;micOff();const end=B.lastOn&&B.t0?(B.lastOn-B.t0)/1000:0;
 if(end<.8){B.res=null;if(!B.msg)B.msg='That was too short to follow. Play one whole bow, then stop.';draw();return}
 const r=analyse(B.fr,B.beats),j=judge(r,B.beats);B.res={r,j};
 if(j.ok){if(!B.piece)BD.done[B.beats]=true;bdSave();try{document.dispatchEvent(new CustomEvent('sc-coach-done',{detail:B.piece?{tool:'bowspeed',beats:B.beats,piece:true,i:B.piece.i}:{tool:'bowspeed',beats:B.beats}}))}catch(_){}}draw()}
/* ---- drawing ---- */
function chart(fr){const P=fr.filter(f=>f[1]>-60);if(P.length<6)return'';const W=520,H=100,t1=P[P.length-1][0]||1,lo=Math.min(...P.map(f=>f[1])),hi=Math.max(...P.map(f=>f[1])),sp=Math.max(12,hi-lo);
 const x=t=>12+t/t1*(W-24),y=v=>H-12-(v-(hi-sp))/sp*(H-24);const thirds=[1,2].map(k=>`<line x1="${x(t1*k/3).toFixed(1)}" x2="${x(t1*k/3).toFixed(1)}" y1="6" y2="${H-6}" class="shgrid"/>`).join('');
 return`<svg class="bssvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Your loudness along the bow, in thirds">${thirds}<polyline class="phat" fill="none" points="${P.map(f=>`${x(f[0]).toFixed(1)},${y(f[1]).toFixed(1)}`).join(' ')}"/></svg>`}
const LEARN=['Bow speed is how fast the bow travels. With the weight and the contact point (how near the bridge), it makes the sound.',
 'Faster bow: a bigger, freer sound. Move the contact point a little away from the bridge and use less weight.',
 'Slower bow: a focused, singing sound that lasts. Move nearer the bridge and add a little weight.',
 'For an even long note, share the bow out: reach the middle of the bow halfway through the note, so there is bow left for the end.',
 'Saving bow: on a long note after a short one, start slower. Spending bow: on an accent or a crescendo, speed up.'];
/* ---- round 46: bow speed in the piece ----
   The piece's long notes (1.5 beats or more, from each note's length in beats, one note, bowed), with the coach's own bow plan for each (bowPlan, the note card's
   "half the bow in the middle"), how long that is at the piece's tempo, and so how fast the bow travels. Practise plays one of
   them on an open string or the note itself at the piece's tempo, and listens as the drill does. The last take's shape for that
   note (even / fade / swell / arch, from the take's own analysis) shows beside it. */
const cap=x=>x?x[0].toUpperCase()+x.slice(1):x;
function pieceTempo(){try{return Math.max(30,Math.min(200,+document.getElementById('bpm').value||60))}catch(_){return 60}}
function longNotes(){const out=[];try{const T=pieceTempo();for(let i=0;i<events.length;i++){const e=events[i],c=sol[i],qd=e&&(e.qd!=null?e.qd:null);if(!e||!(qd>=1.5)||!c||!c.ms||c.ms.length!==1)continue;
  const pl=typeof bowPlan!=='undefined'&&bowPlan?bowPlan[i]:null,amt=pl?Math.min(1,Math.abs(pl.b-pl.a)):null,sec=qd*60/T,dir=typeof bows!=='undefined'&&bows?bows[i]:null;
  out.push({i,bar:barOf(i),nm:nName(i),d:Math.round(qd*100)/100,sec:Math.round(sec*10)/10,amt,dir,words:pl&&typeof bowWords==='function'?bowWords(pl):'',speed:amt!=null?amt/sec:null})}}catch(_){}
 return out.sort((a,b)=>b.sec-a.sec).slice(0,8).sort((a,b)=>a.i-b.i)}
const spK=o=>o.speed==null?null:o.speed<.25?'slow':o.speed<.6?'mid':'fast';
function speedW(o){const k=spK(o);return k==='slow'?'a slow bow':k==='mid'?'a middle-speed bow':k==='fast'?'a fast bow':''}
function speedTip(o){const k=spK(o);return k==='slow'?'Slow bow: save bow, stay a little nearer the bridge and add a little weight, so the sound keeps singing.':k==='fast'?'Fast bow: keep the contact point a little further from the bridge and lighten the weight, so the sound stays clear.':k==='mid'?'Middle speed: keep one steady speed and the contact point in one lane.':''}
const SHW={fade:'faded towards the end: too much bow at the start',swell:'got louder towards the end: the bow sped up',arch:'swelled in the middle: the bow sped up there'};
function takeShape(i){try{const L=window.__scFBTake,t=L&&L.t;if(!t||t.piece!==pieceKey()||!t.ana||!t.ana.notes[i]||t.ana.notes[i].silent)return null;const sh=t.ana.notes[i].shape;return sh&&sh!=='even'?sh:(sh==='even'?'even':null)}catch(_){return null}}
function pieceHtml(){const L=longNotes(),T=pieceTempo();if(!L.length)return'<p class="small">This piece has no long notes (1.5 beats or more). Try a slow piece, or the whole-bow drill.</p>';
 const R=B.res,cur=B.piece;
 return`<p class="small">The long notes in this piece, with the bow the coach plans for each at ♩ = ${T}. Practise one: the click counts four, then play that note with its planned bow, making it last its full length with the same sound all the way.</p>
 <ul class="vblist bslist">${L.map(o=>{const sh=takeShape(o.i);return`<li><span><b>Bar ${BSE(o.bar)}, ${BSE(o.nm)}</b> · ${o.d} beats${o.dir?`, ${o.dir==='down'?'down-bow':'up-bow'}`:''}<br>${o.words?BSE(cap(o.words))+' in ':'About '}${o.sec} seconds${o.speed!=null?`: ${BSE(speedW(o))}`:''}.${sh?` <i class="bsshape">${sh==='even'?'✓ Even in your last take.':`In your last take it ${BSE(SHW[sh])}.`}</i>`:''}</span><span class="bsbtn"><button type="button" data-bs="pgo:${o.i}">Show it</button><button type="button" data-bs="pplay:${o.i}"${cur&&cur.i===o.i?' class="primary"':''}>Practise</button></span></li>`}).join('')}</ul>
 ${cur?`<div class="bscur"><p><b>Bar ${BSE(cur.bar)}, ${BSE(cur.nm)}: ${cur.d} beats at ♩ = ${B.bpm}${cur.words?`, ${BSE(cur.words)}`:''}.</b></p>${speedTip(cur)?`<p class="small">${BSE(speedTip(cur))}</p>`:''}<div class="cxact"><button type="button" class="primary" data-bs="${B.on?'stop':'listen'}">${B.on?'■ Stop':'🎙 Play the note'}</button></div><p class="phlive" id="bslive" aria-live="polite">${B.on?'Count in four, then play.':''}</p>${MIC.msg?`<p class="jmwarn">${BSE(MIC.msg)}</p>`:''}${B.msg?`<p>${BSE(B.msg)}</p>`:''}
 ${R?`${chart(B.fr)}<div class="phres ${R.j.ok?'ok':''}">${R.j.ok?`<p class="phbig">✓ An even ${BSE(cur.nm)}, the full ${cur.d} beats.</p>`:''}<ul class="crlist">${R.j.lines.map(l=>`<li>${BSE(l)}</li>`).join('')}</ul></div>`:''}</div>`:''}`}
function draw(){const P=BS$('bsbody');if(!P||BS$('bspanel').hidden)return;
 if(!bowed()){P.innerHTML='<p class="jmlead">Bow speed is for the bowed strings. On guitar, the picking or plucking hand coach in Workshop covers an even sound; on sax and trumpet, the Long-tone coach does.</p>'+(window.SCLongTone?'<div class="cxact"><button type="button" data-bs="ltc">Open the Long-tone coach</button></div>':'');return}
 const R=B.res,done=BD.done;
 P.innerHTML=`<div class="phtabs" role="tablist"><button type="button" role="tab" data-bs="view:learn" aria-selected="${B.view==='learn'}">How it works</button><button type="button" role="tab" data-bs="view:drill" aria-selected="${B.view==='drill'}">${[2,4,6,8].some(n=>done[n])?'✓ ':''}Whole-bow drill</button><button type="button" role="tab" data-bs="view:piece" aria-selected="${B.view==='piece'}">In your piece</button></div>
 ${B.view==='piece'?pieceHtml():B.view==='learn'?`<ul class="shhow">${LEARN.map(x=>`<li>${BSE(x)}</li>`).join('')}</ul><div class="cxact"><button type="button" class="primary" data-bs="view:drill">Try the whole-bow drill</button>${window.SCBowMirror?'<button type="button" data-bs="mirror">Watch it in the bow mirror</button>':''}</div>`:
 `<p class="small">One whole bow, frog to tip (or tip to frog), on an open string. The click counts four to start, then keeps going: make the note last exactly the clicks you chose, with the same sound all the way.</p>
 <div class="shlist" role="group" aria-label="Clicks per bow">${[2,4,6,8].map(n=>`<button type="button" data-bs="beats:${n}" aria-pressed="${B.beats===n}">${done[n]?'✓ ':''}${n} clicks</button>`).join('')}</div>
 <div class="cxact"><button type="button" class="primary" data-bs="${B.on?'stop':'listen'}">${B.on?'■ Stop':'🎙 Play one whole bow'}</button></div>
 <p class="phlive" id="bslive" aria-live="polite">${B.on?'Count in four clicks, then play.':''}</p>${MIC.msg?`<p class="jmwarn">${BSE(MIC.msg)}</p>`:''}${B.msg?`<p>${BSE(B.msg)}</p>`:''}
 ${R?`${chart(B.fr)}<div class="phres ${R.j.ok?'ok':''}">${R.j.ok?`<p class="phbig">✓ An even ${B.beats}-click bow.</p>`:''}<ul class="crlist">${R.j.lines.map(l=>`<li>${BSE(l)}</li>`).join('')}</ul></div>${R.j.ok&&B.beats<8?`<div class="cxact"><button type="button" data-bs="beats:${B.beats+2}">Next: ${B.beats+2} clicks</button></div>`:''}`:''}
 <p class="small">${B.beats>=6?'Long bows need a slower bow, nearer the bridge, with a little more weight.':'Shorter bows move faster: keep the contact point a little further from the bridge.'}</p>
 ${window.SCBowMirror?'<div class="cxact"><button type="button" data-bs="mirror">Even bow speed in the bow mirror</button></div>':''}`}
 <details class="jmdet"><summary>How the coach listens</summary><p class="small">It measures how long the note lasts against the clicks, and compares the loudness of the first, middle and last third of the note. A change of more than about 4 dB between thirds is clear to hear. It doesn’t see the bow: the bow mirror’s camera does that. Nothing is recorded.</p></details>`}
document.head.insertAdjacentHTML('beforeend',`<style id="bsstyle">#bspanel{z-index:58}#bspanel button{min-height:40px}#bspanel button.primary{background:var(--ink);color:var(--card)}.bssvg{width:100%;height:auto;max-height:120px;margin:6px 0}.bslist li{align-items:flex-start}.bsbtn{display:flex;gap:6px;flex:none}.bsbtn button{white-space:nowrap}.bsshape{display:block;font-style:normal;color:var(--mute);margin-top:2px}.bscur{border-top:1px solid var(--line,#ddd);margin-top:8px;padding-top:6px}</style>`);
document.body.insertAdjacentHTML('beforeend',`<aside class="cpanel" id="bspanel" hidden aria-label="Bow speed coach"><div class="cphead"><h2 style="margin:0">Bow speed coach</h2><button type="button" id="bsX" aria-label="Close the bow speed coach">✕</button></div><div class="cpin" id="bsbody"></div></aside>`);
const BK={back:null};
function open(view){const P=BS$('bspanel');if(P.hidden)BK.back=document.activeElement;if(view)B.view=view==='drill'||view==='piece'?view:'learn';P.hidden=false;draw();BS$('bsX').focus()}
function close(){stop();BS$('bspanel').hidden=true;const b=BK.back;BK.back=null;if(b&&b.isConnected&&b.focus)b.focus()}
BS$('bsX').addEventListener('click',close);
BS$('bspanel').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}});
BS$('bspanel').addEventListener('click',e=>{const b=e.target.closest('[data-bs]');if(!b)return;const a=b.dataset.bs;
 if(a.startsWith('view:')){if(B.on)stop();B.view=a.slice(5);if(B.view!=='piece'){B.piece=null;B.bpm=60;B.beats=[2,4,6,8].includes(B.beats)?B.beats:4}B.res=null;draw()}
 else if(a.startsWith('pgo:')){try{setCur(+a.slice(4))}catch(_){}}
 else if(a.startsWith('pplay:')){if(B.on)stop();const o=longNotes().find(x=>x.i===+a.slice(6));if(o){B.piece=o;B.beats=o.d;B.bpm=pieceTempo();B.res=null;B.msg='';try{setCur(o.i)}catch(_){}}draw()}
 else if(a.startsWith('beats:')){if(B.on)stop();B.view='drill';B.piece=null;B.bpm=60;B.beats=[2,4,6,8].includes(+a.slice(6))?+a.slice(6):4;B.res=null;B.msg='';draw()}
 else if(a==='listen')listen();else if(a==='stop')finish();
 else if(a==='ltc'){try{SCLongTone.open()}catch(_){}}
 else if(a==='mirror'){try{if(window.SCMenu&&SCMenu.run)SCMenu.run('cx-bowdist')}catch(_){}}});
const menu=o=>(window.SCMenuQueue=window.SCMenuQueue||[]).push(['add',o]);
menu({menu:'Tools',id:'cx-bowspeed',label:'Bow speed coach: an even sound across the bow…',run:()=>open(),group:'Practice tools',order:60.5,keywords:'bow speed even sound whole bow save bow spend bow fade contact point weight tone long notes'});
window.SCBowSpeed={open,close,openPiece:i=>{open('piece');if(i!=null){const o=longNotes().find(x=>x.i===i);if(o){B.piece=o;B.beats=o.d;B.bpm=pieceTempo();B.res=null;try{setCur(i)}catch(_){}}draw()}},_t:{longNotes,speedW,speedTip,takeShape,pieceTempo,B,BD,analyse,judge,finish,tick}};
})();
/* ---- end bow speed coach ---- */
