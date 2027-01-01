/* ===================== Articulation coach (creative round 52) =====================
   Tools › Articulation coach, for the bowed strings and the winds. Finds the bars of the open piece with written short notes (staccato,
   staccatissimo, spiccato) or slurs, explains how to play them, plays the bar as written (short notes clipped, slurred notes joined), and
   listens: the loudness of each note (time shared out by the written lengths) shows whether a short note stopped early enough and whether
   the sound kept going through each slur. Reads the main script's events, barOf, nName, inst, pieceKey, setCur, sol.
   Own mic analyser; nothing is recorded. localStorage sc-artic {done:{pieceKey:[bar…]}}. window.SCArtic (A.inject/A.now test hooks). */
(()=>{ /* its own function scope */
const AR$=id=>document.getElementById(id),ARE=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const AKEY='sc-artic',AV=(()=>{try{const o=JSON.parse(localStorage.getItem(AKEY)||'{}');return{done:o&&o.done&&typeof o.done==='object'?o.done:{}}}catch(_){return{done:{}}}})();
const avSave=()=>{try{localStorage.setItem(AKEY,JSON.stringify(AV))}catch(_){}};
const A={k:0,on:false,tm:0,fr:[],t0:0,lastOn:0,res:undefined,msg:'',inject:null,now:null,pick:false};
const MIC={on:false,stream:null,ctx:null,an:null,tb:null,msg:''};
const fam=()=>{try{return inst.wind?'wind':inst.bowed?'bowed':'plucked'}catch(_){return'bowed'}};
const pk=()=>{try{return pieceKey()}catch(_){return''}};
const SK=()=>{try{return window.SCStrict?SCStrict.k():1}catch(_){return 1}};
const meanA=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
const nm=i=>{try{return nName(i)}catch(_){return''}};
/* ---- the written marks: short notes, and notes inside a slur that join on to the next ---- */
function marks(){const out=[];let inS=false;try{events.forEach((e,i)=>{if(!e||!e.ns||!e.ns.length)return;const st=e.ns.some(n=>n.sl),sp=e.ns.some(n=>n.sle);
  const sh=e.ns.some(n=>n.stac||(Array.isArray(n.ar)&&n.ar.some(a=>a==='stac'||a==='stacc2'||a==='spic')));
  if(sh)out.push({i,want:'short'});else if((inS||st)&&!sp)out.push({i,want:'joined'});if(st)inS=true;if(sp)inS=false})}catch(_){}return out}
function bars(){const M=marks(),by=new Map();try{for(let i=0;i<events.length;i++){const e=events[i];if(!e||!e.ns||!e.ns.length)continue;const b=barOf(i);if(b==null)continue;const o=by.get(b)||{bar:b,idx:[],m:[]};o.idx.push(i);by.set(b,o)}}catch(_){return[]}
 M.forEach(m=>{let b=null;try{b=barOf(m.i)}catch(_){}const o=by.get(b);if(o)o.m.push(m)});
 return[...by.values()].filter(o=>o.m.length).sort((a,b)=>a.bar-b.bar).map(o=>Object.assign(o,{sh:o.m.filter(m=>m.want==='short').length,jn:o.m.filter(m=>m.want==='joined').length}))}
/* ---- from the last take: bars whose marked notes didn't come through (the take's own measure of how long each note sounded) ---- */
function takeNow(){const L=window.__scFBTake;const t=L&&L.t;return t&&t.ana&&t.ana.notes&&t.piece===pk()?t:null}
function fromTake(t){if(!t||fam()==='plucked')return[];const N=t.ana.notes,out=[];bars().forEach(B=>{let s=0,j=0,n=0;B.m.forEach(m=>{const a=N[m.i];if(!a||a.silent||!a.art)return;n++;if(m.want==='short'&&a.art==='legato')s++;else if(m.want==='joined'&&a.art==='short')j++});
  if(n&&s+j>=Math.max(1,Math.ceil(n/2)))out.push({bar:B.bar,kind:s>=j?'short':'joined',n:s+j,of:n})});return out}
function tips(B){const F=fam(),L=[];
 if(B.sh){if(F==='wind')L.push('Short notes: start each with the tongue and stop it with the tongue too, like saying “tut”. Keep the air ready between them.');
  else L.push('Short notes: stop the bow after each one. The bow stays on the string, stops still, then moves again for the next note.');
  L.push('Short isn’t rushed: each note still starts on its beat; only the end comes early.')}
 if(B.jn){if(F==='wind')L.push('Slurs: tongue only the first note of the slur, then keep the air flowing while the fingers change the notes.');
  else L.push('Slurs: keep the bow moving at the same speed through the slur; only the left hand changes the notes.');
  L.push('Plan the bow (or breath) for the whole slur before you start it, so it doesn’t run out half way.')}
 return L}
/* ---- listening ---- */
async function micOn(){if(MIC.on||A.inject)return true;try{MIC.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false},video:false});
  const AC=window.AudioContext||window.webkitAudioContext;MIC.ctx=new AC();try{await MIC.ctx.resume()}catch(_){}const src=MIC.ctx.createMediaStreamSource(MIC.stream);MIC.an=MIC.ctx.createAnalyser();MIC.an.fftSize=2048;src.connect(MIC.an);MIC.tb=new Float32Array(MIC.an.fftSize);MIC.on=true;MIC.msg='';return true}
 catch(_){MIC.msg='The coach couldn’t use the microphone. Allow it in the browser, then press Play the bar again.';return false}}
function micOff(){try{if(MIC.stream)MIC.stream.getTracks().forEach(t=>t.stop());if(MIC.ctx)MIC.ctx.close()}catch(_){}Object.assign(MIC,{on:false,stream:null,ctx:null,an:null})}
function dbNow(){if(A.inject)return A.inject();if(!MIC.on||!MIC.an)return null;try{MIC.an.getFloatTimeDomainData(MIC.tb);let e=0;for(let i=0;i<MIC.tb.length;i++)e+=MIC.tb[i]*MIC.tb[i];return 10*Math.log10(e/MIC.tb.length+1e-12)}catch(_){return null}}
const now=()=>A.now?A.now():performance.now();
async function listen(){if(!cur()||fam()==='plucked')return;if(!(await micOn())){draw();return}Object.assign(A,{on:true,fr:[],t0:0,lastOn:0,res:undefined,msg:''});clearInterval(A.tm);A.tm=setInterval(tick,25);draw()}
function stop(){A.on=false;clearInterval(A.tm);A.tm=0;micOff();draw()}
/* a short note leaves silence inside the bar, so listening stops only after 0.8 s of quiet */
function tick(){if(!A.on)return;const t=now(),db=dbNow();if(db==null)return;if(!A.t0){if(db>=-45){A.t0=t;A.lastOn=t}else return}
 if(db>=-50)A.lastOn=t;A.fr.push([(t-A.t0)/1000,db]);const el=AR$('atlive');if(el)el.textContent=`Listening… ${((t-A.t0)/1000).toFixed(1)} s`;if(t-A.lastOn>800||t-A.t0>20000)finish()}
/* each note's slot from its share of the written time; how much of the slot sounds (within 15 dB of the note's own peak); for a slurred note,
   whether the sound dipped at the change to the next note. A short note passes when it sounds for under 75% of its slot (85% Gentle, 65% Strict);
   a slurred note passes when the dip at the change stays under 9 dB (13 Gentle, 6 Strict). */
function analyse(B,fr,end){const w=B.idx.map(i=>Math.max(.05,(events[i]&&events[i].d)||.5)),Wt=w.reduce((a,b)=>a+b,0);let acc=0;const slot=[];
 B.idx.forEach((_,j)=>{const a=acc/Wt*end,b=(acc+w[j])/Wt*end;slot.push([a,b]);acc+=w[j]});
 const k=SK(),fill=slot.map(([a,b])=>{const v=fr.filter(f=>f[0]>=a&&f[0]<b-(b-a)*.08);/* the last 8% is left out: the next note's start can smear into it */if(v.length<2)return null;const pk2=Math.max(...v.map(f=>f[1]));if(pk2<-55)return null;
  const on=v.map(f=>f[1]>=pk2-15);let last=on.lastIndexOf(true);return{frac:(last+1)/v.length,peak:pk2,mid:meanA(v.slice(0,Math.max(1,last+1)).map(f=>f[1]))}});
 const shortMax=Math.min(.9,.75*Math.max(.85,Math.min(1.15,1+(k-1)*.35))),dipMax=9/k;
 const out=B.m.map(m=>{const j=B.idx.indexOf(m.i);const f=j>=0?fill[j]:null;if(!f)return{m,kind:'unheard'};
  if(m.want==='short')return f.frac<shortMax?{m,kind:'ok',frac:f.frac}:{m,kind:'long',frac:f.frac};
  const g=fill[j+1];if(!g)return{m,kind:'ok',frac:f.frac};const t=slot[j][1],near=fr.filter(x=>Math.abs(x[0]-t)<=.06).map(x=>x[1]),mn=near.length?Math.min(...near):0,dip=Math.min(f.mid,g.mid)-mn;
  return dip>dipMax?{m,kind:'gap',dip}:{m,kind:'ok',dip}});
 return{fill,out,slot,ok:out.every(o=>o.kind==='ok'),n:out.length}}
function finish(){A.on=false;clearInterval(A.tm);A.tm=0;micOff();const B=cur(),end=(A.lastOn-A.t0)/1000;if(!B){draw();return}
 if(end<.6){A.msg='That was too short to follow. Play the whole bar, then stop.';draw();return}
 const r=analyse(B,A.fr,end);A.res=r;if(r.ok){const L=AV.done[pk()]||(AV.done[pk()]=[]);if(!L.includes(B.bar))L.push(B.bar);avSave();try{document.dispatchEvent(new CustomEvent('sc-coach-done',{detail:{tool:'artic',bar:B.bar}}))}catch(_){}}draw()}
function oneWords(o){const s=`${ARE(nm(o.m.i))}`;
 if(o.kind==='unheard')return`${s}: the coach couldn’t hear this note clearly.`;
 if(o.m.want==='short')return o.kind==='ok'?`✓ ${s}: short, about ${Math.round(o.frac*100)}% of its length.`:`${s}: sounded for about ${Math.round(o.frac*100)}% of its length. Stop it sooner and leave a little silence before the next note.`;
 return o.kind==='ok'?`✓ ${s}: joined smoothly to the next note.`:`${s}: the sound dropped about ${Math.round(o.dip)} dB before the next note, so the slur broke. Keep the ${fam()==='wind'?'air':'bow'} moving through the change.`}
function verdict(r){if(!r)return'';if(r.ok)return`✓ It came through: all ${r.n} marked ${r.n===1?'note':'notes'} sounded as written.`;const bad=r.out.filter(o=>o.kind!=='ok').length;return`${bad} of ${r.n} marked ${r.n===1?'note':'notes'} to work on.`}
/* ---- hearing it as written ---- */
let AC=null;
function hear(){const B=cur();if(!B)return 0;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume&&AC.resume()}catch(_){return 0}
 let bpm=80;try{bpm=+document.querySelector('.tempo input,#bpm').value||80}catch(_){}const spb=60/bpm;let t=AC.currentTime+.1;
 B.idx.forEach(i=>{let m=69;try{m=sol[i].ms[0]}catch(_){try{m=events[i].ns[0].m}catch(__){}}const w=B.m.find(x=>x.i===i),d=Math.max(.15,((events[i]&&events[i].d)||.5)*spb),len=w&&w.want==='short'?d*.45:w&&w.want==='joined'?d*1.02:d*.9;
  const o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.value=440*Math.pow(2,(m-69)/12);o.connect(g);g.connect(AC.destination);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.1,t+.02);g.gain.setValueAtTime(.1,t+Math.max(.03,len-.03));g.gain.exponentialRampToValueAtTime(.0001,t+len);o.start(t);o.stop(t+len+.01);t+=d});return B.idx.length}
/* ---- drawing ---- */
const cur=()=>{const L=bars();if(!L.length)return null;if(A.k>=L.length)A.k=0;return L[A.k]};
function chart(B,r){const W=560,H=110,T=r.slot.length?r.slot[r.slot.length-1][1]:1,X=t=>24+t/T*(W-36),Y=v=>H-16-(Math.max(-60,Math.min(0,v))+60)/60*(H-30);
 const pts=A.fr.filter(f=>f[0]<=T).map(f=>`${X(f[0]).toFixed(1)},${Y(f[1]).toFixed(1)}`).join(' ');
 const boxes=r.slot.map(([a,b],j)=>{const i=B.idx[j],o=r.out.find(x=>x.m.i===i),cls=!o?'':o.kind==='ok'?' ok':' bad',w=B.m.find(x=>x.i===i);return`<rect x="${X(a).toFixed(1)}" y="6" width="${Math.max(1,X(b)-X(a)-2).toFixed(1)}" height="${H-22}" class="atbox${cls}"/><text x="${((X(a)+X(b))/2).toFixed(1)}" y="${H-3}" class="shtx" text-anchor="middle">${w?(w.want==='short'?'·':'⌒'):''}</text>`}).join('');
 return`<svg class="shsvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="The loudness through the bar, each note's place shaded">${boxes}<polyline points="${pts}" class="shln" fill="none"/></svg><p class="small shkey">The line is the loudness through the bar. Each box is one note’s share of the time: · a short note (the line should drop inside its box), ⌒ a slurred note (the line should stay up into the next box). Green came through, orange to work on.</p>`}
function draw(){const P=AR$('atbody');if(!P||AR$('atpanel').hidden)return;const F=fam();
 if(F==='plucked'){P.innerHTML='<p class="jmlead">The articulation coach is for the bowed strings and the winds. On guitar, the String crossing coach and the Workshop’s picking styles help with clean, separate notes.</p>';return}
 const L=bars();if(!L.length){P.innerHTML='<p class="jmlead">This piece has no staccato notes or slurs written in it. Try a study with slurs and staccato, or a dance such as a polka or gavotte.</p>';return}
 const TK=fromTake(takeNow()),tkOf=b=>TK.find(x=>x.bar===b);
 const B=cur(),done=AV.done[pk()]||[],r=A.res;
 P.innerHTML=`<p class="small">${L.length} ${L.length===1?'bar has':'bars have'} short notes or slurs. Pick one, hear it as written, then play it: the coach listens for short notes that stop early and slurs that keep sounding.</p>${TK.length?`<p class="small"><b>From your last take:</b> ${TK.length} ${TK.length===1?'bar':'bars'} didn’t come through as written (marked below).</p>`:''}
 <div class="shlist" role="group" aria-label="Bars with short notes or slurs">${L.map((b,j)=>`<button type="button" data-at="k:${j}" aria-pressed="${j===A.k}">${done.includes(b.bar)?'✓ ':''}Bar ${b.bar}${b.sh?` · ${b.sh} short`:''}${b.jn?` · ${b.jn} slurred`:''}${tkOf(b.bar)?` <span class="phmiss">· ${tkOf(b.bar).kind==='short'?'too long':'slur broke'} in your take</span>`:''}</button>`).join('')}</div>
 <div class="shcard"><h3 class="phh">Bar ${B.bar}: ${[B.sh?`${B.sh} short ${B.sh===1?'note':'notes'}`:'',B.jn?`${B.jn} slurred ${B.jn===1?'note':'notes'}`:''].filter(Boolean).join(' and ')}</h3>
 <p class="small">Notes: ${ARE(B.idx.map(i=>{const w=B.m.find(x=>x.i===i);return nm(i)+(w?(w.want==='short'?' (short)':' ⌒'):'')}).join(', '))}</p>
 ${tkOf(B.bar)?`<p class="small">In your take, ${tkOf(B.bar).n} of ${tkOf(B.bar).of} marked notes in this bar ${tkOf(B.bar).kind==='short'?'sounded full length where they should be short':'sounded short where the slur should join them'}.</p>`:''}
 <ul class="shhow">${tips(B).map(t=>`<li>${ARE(t)}</li>`).join('')}</ul>
 <div class="cxact"><button type="button" data-at="hear">▶ Hear it as written</button><button type="button" class="primary" data-at="${A.on?'stop':'listen'}">${A.on?'■ Stop':'🎙 Play the bar'}</button><button type="button" data-at="show">Show it in the music</button></div>
 <p class="phlive" id="atlive" aria-live="polite">${A.on?`Listening: play bar ${B.bar}, then stop.`:''}</p>${MIC.msg?`<p class="jmwarn">${ARE(MIC.msg)}</p>`:''}${A.msg?`<p>${ARE(A.msg)}</p>`:''}
 ${r?`${chart(B,r)}<div class="phres ${r.ok?'ok':''}"><p class="phbig">${ARE(verdict(r))}</p><ul class="crlist">${r.out.map(o=>`<li>${oneWords(o)}</li>`).join('')}</ul></div>`:''}
 ${window.SCWorkshop?'<div class="cxact"><button type="button" data-at="ws">The strokes in the Workshop</button></div>':''}</div>`}
document.head.insertAdjacentHTML('beforeend',`<style id="atstyle">#atpanel{z-index:58}#atpanel button{min-height:40px}#atpanel button.primary{background:var(--ink);color:var(--card)}.atbox{fill:var(--line);opacity:.35}.atbox.ok{fill:#2fbf5b;opacity:.18}.atbox.bad{fill:#e0662a;opacity:.25}.crlist{margin:4px 0;padding-left:18px}.crlist li{margin:3px 0}</style>`);
document.body.insertAdjacentHTML('beforeend',`<aside class="cpanel" id="atpanel" hidden aria-label="Articulation coach"><div class="cphead"><h2 style="margin:0">Articulation coach</h2><button type="button" id="atX" aria-label="Close the articulation coach">✕</button></div><div class="cpin" id="atbody"></div></aside>`);
const ABK={back:null};
function open(){const P=AR$('atpanel');if(P.hidden){ABK.back=document.activeElement;if(!A.pick){const TK=fromTake(takeNow());if(TK.length){const j=bars().findIndex(b=>b.bar===TK[0].bar);if(j>=0){A.k=j;A.res=undefined;A.msg=''}}}}A.pick=false;P.hidden=false;draw();AR$('atX').focus()}
function close(){stop();AR$('atpanel').hidden=true;const b=ABK.back;ABK.back=null;if(b&&b.isConnected&&b.focus)b.focus()}
function openBar(bar){A.pick=true;const L=bars(),j=L.findIndex(b=>b.bar===bar);A.k=j>=0?j:0;A.res=undefined;A.msg=j<0&&L.length?`Bar ${bar} has no short notes or slurs. Here are the bars that do.`:'';open();try{const B=cur();if(B)setCur(B.idx[0])}catch(_){}return j}
AR$('atX').addEventListener('click',close);
AR$('atpanel').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}});
AR$('atpanel').addEventListener('click',e=>{const b=e.target.closest('[data-at]');if(!b)return;const a=b.dataset.at;
 if(a.startsWith('k:')){stop();A.k=+a.slice(2);A.res=undefined;A.msg='';draw()}else if(a==='hear')hear();else if(a==='listen')listen();else if(a==='stop')stop();
 else if(a==='show'){const B=cur();if(B)try{setCur(B.idx[0])}catch(_){}}else if(a==='ws'){try{SCWorkshop.open('bow')}catch(_){}}});
const menu=o=>(window.SCMenuQueue=window.SCMenuQueue||[]).push(['add',o]);
menu({menu:'Tools',id:'cx-artic',label:'Articulation coach: short notes and slurs…',run:()=>open(),group:'Practice tools',order:62.8,keywords:'articulation staccato slur slurs legato short detached spiccato tongue tonguing'});
window.SCArtic={open,close,openBar,fromTake,_t:{A,AV,marks,bars,tips,analyse,verdict,oneWords,hear,listen,finish,tick,cur}};
})();
/* ---- end articulation coach ---- */
