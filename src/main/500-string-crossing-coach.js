/* ===================== String crossing coach (creative round 33) =====================
   Tools › String crossing coach, for the bowed strings and guitar. Finds the bars of the open piece where the notes change string,
   explains how to cross smoothly (slurred or separate, string skips), plays the bar, and listens: the loudness of each note (time shared
   out by the written lengths) shows whether the new string came in with a bump or too weak, and dips at the crossing show a gap.
   Reads the main script's sol, events, bows, barOf, nName, inst. Own mic analyser; nothing is recorded.
   localStorage sc-cross {done:{pieceKey:[bar…]}}. window.SCCross (C.inject/C.now test hooks). */
(()=>{ /* its own function scope */
const CR$=id=>document.getElementById(id),CRE=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const CKEY='sc-cross',CV=(()=>{try{const o=JSON.parse(localStorage.getItem(CKEY)||'{}');return{done:o&&o.done&&typeof o.done==='object'?o.done:{}}}catch(_){return{done:{}}}})();
const cvSave=()=>{try{localStorage.setItem(CKEY,JSON.stringify(CV))}catch(_){}};
const C={k:0,on:false,tm:0,fr:[],t0:0,lastOn:0,res:undefined,msg:'',inject:null,now:null,pick:false};
/* ---- crossings from the last take (round 38): the bars whose crossings came out uneven in the shown take ---- */
function takeNow(){const L=window.__scFBTake;const t=L&&L.t;return t&&t.ana&&t.piece===pk()?t:null}
const MIC={on:false,stream:null,ctx:null,an:null,tb:null,msg:''};
const fam=()=>{try{return inst.wind?'wind':inst.bowed?'bowed':'plucked'}catch(_){return'bowed'}};
const pk=()=>{try{return pieceKey()}catch(_){return''}};
const strW=s=>{try{return inst.str[s]||''}catch(_){return''}};
const SK=()=>{try{return window.SCStrict?SCStrict.k():1}catch(_){return 1}};
const meanA=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
/* ---- the bars with string crossings ---- */
function passages(){const by=new Map();try{for(let i=0;i<events.length;i++){const c=sol[i];if(!c||c.ms.length!==1)continue;const b=barOf(i);if(b==null)continue;const e=by.get(b)||{bar:b,idx:[]};e.idx.push(i);by.set(b,e)}}catch(_){return[]}
 const out=[];for(const e of [...by.values()].sort((a,b)=>a.bar-b.bar)){const X=[];
  /* a crossing at the bar line: start from the last note of the bar before */
  {const f=e.idx[0],p=f-1;if(p>=0&&sol[p]&&sol[p].ms.length===1&&sol[p].ss[0]!==sol[f].ss[0]&&!(events[f].t-events[p].t>((events[p].d||.5)+1.5))){e.idx.unshift(p);e.lead=true}}for(let j=1;j<e.idx.length;j++){const a=sol[e.idx[j-1]],b=sol[e.idx[j]];if(a.ss[0]!==b.ss[0]){let sl=false;try{sl=!!bows[e.idx[j]]&&bows[e.idx[j]]===bows[e.idx[j-1]]}catch(_){}X.push({j,i:e.idx[j],from:a.ss[0],to:b.ss[0],skip:Math.abs(a.ss[0]-b.ss[0])>=2,slur:sl})}}
  if(X.length)out.push({bar:e.bar,idx:e.idx,X,lead:!!e.lead})}return out}
function tips(P){const F=fam(),L=[],sk=P.X.some(x=>x.skip),sl=P.X.some(x=>x.slur),sep=P.X.some(x=>!x.slur);
 if(F==='bowed'){L.push('Move the whole arm to the new string level, not just the hand: start the move near the end of the note before, so the bow is already there.');
  if(sl)L.push('In a slur, roll smoothly between the strings with the bow speed steady, so the new string doesn’t bump.');
  if(sep)L.push('With separate bows, keep the bow on the string through the change: no lift, just a quick level change at the bow change.');
  if(sk)L.push('A string skip: lift the arm across in one clean movement without touching the string in between.');
  L.push('Keep the contact point and weight the same on both strings, so they sound like one line.')}
 else{L.push('Keep the hand still and let the fingers find the new string; alternate fingers (i and m) rather than repeating one.');if(sk)L.push('A string skip: aim the finger straight to the new string so the one in between stays quiet.');L.push('Pluck both strings with the same weight, so the change isn’t heard.')}
 return L}
/* ---- listening ---- */
async function micOn(){if(MIC.on||C.inject)return true;try{MIC.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false},video:false});
  const AC=window.AudioContext||window.webkitAudioContext;MIC.ctx=new AC();try{await MIC.ctx.resume()}catch(_){}const src=MIC.ctx.createMediaStreamSource(MIC.stream);MIC.an=MIC.ctx.createAnalyser();MIC.an.fftSize=2048;src.connect(MIC.an);MIC.tb=new Float32Array(MIC.an.fftSize);MIC.on=true;MIC.msg='';return true}
 catch(_){MIC.msg='The coach couldn’t use the microphone. Allow it in the browser, then press Play the bar again.';return false}}
function micOff(){try{if(MIC.stream)MIC.stream.getTracks().forEach(t=>t.stop());if(MIC.ctx)MIC.ctx.close()}catch(_){}Object.assign(MIC,{on:false,stream:null,ctx:null,an:null})}
function dbNow(){if(C.inject)return C.inject();if(!MIC.on||!MIC.an)return null;try{MIC.an.getFloatTimeDomainData(MIC.tb);let e=0;for(let i=0;i<MIC.tb.length;i++)e+=MIC.tb[i]*MIC.tb[i];return 10*Math.log10(e/MIC.tb.length+1e-12)}catch(_){return null}}
const now=()=>C.now?C.now():performance.now();
async function listen(){if(!cur())return;if(!(await micOn())){draw();return}Object.assign(C,{on:true,fr:[],t0:0,lastOn:0,res:undefined,msg:''});clearInterval(C.tm);C.tm=setInterval(tick,25);draw()}
function stop(){C.on=false;clearInterval(C.tm);C.tm=0;micOff();draw()}
function tick(){if(!C.on)return;const t=now(),db=dbNow();if(db==null)return;if(!C.t0){if(db>=-45){C.t0=t;C.lastOn=t}else return}
 if(db>=-50)C.lastOn=t;C.fr.push([(t-C.t0)/1000,db]);const el=CR$('crlive');if(el)el.textContent=`Listening… ${((t-C.t0)/1000).toFixed(1)} s`;if(t-C.lastOn>800||t-C.t0>20000)finish()}
/* each note's loudness from its share of the time; each crossing checked for a bump, a weak start or a gap */
function analyse(P,fr,end){const w=P.idx.map(i=>Math.max(.05,(events[i]&&events[i].d)||.5)),Wt=w.reduce((a,b)=>a+b,0);let acc=0;const edge=[];
 const db=P.idx.map((_,j)=>{const a=acc/Wt*end,b=(acc+w[j])/Wt*end;edge.push(a);acc+=w[j];const lo=a+(b-a)*.2,hi=b-(b-a)*.2,v=fr.filter(f=>f[0]>=lo&&f[0]<=hi&&f[1]>-60).map(f=>f[1]);return v.length?meanA(v):null});
 const k=SK(),out=P.X.map(x=>{const a=db[x.j-1],b=db[x.j];if(a==null||b==null)return{x,kind:'unheard'};const t=edge[x.j],near=fr.filter(f=>Math.abs(f[0]-t)<=.07).map(f=>f[1]),mn=near.length?Math.min(...near):0,d=b-a;
  if(mn<Math.min(a,b)-10/k)return{x,kind:'gap',d,dip:Math.min(a,b)-mn};if(d>4/k)return{x,kind:'bump',d};if(d<-4/k)return{x,kind:'weak',d};return{x,kind:'ok',d}});
 return{db,out,ok:out.every(o=>o.kind==='ok'),n:out.length}}
function finish(){C.on=false;clearInterval(C.tm);C.tm=0;micOff();const P=cur(),end=(C.lastOn-C.t0)/1000;if(!P){draw();return}
 if(end<.6){C.msg='That was too short to follow. Play the whole bar, then stop.';draw();return}
 const r=analyse(P,C.fr,end);C.res=r;if(r.ok){const L=CV.done[pk()]||(CV.done[pk()]=[]);if(!L.includes(P.bar))L.push(P.bar);cvSave();try{document.dispatchEvent(new CustomEvent('sc-coach-done',{detail:{tool:'cross',bar:P.bar}}))}catch(_){}}draw()}
function nm(i){try{return nName(i)}catch(_){return''}}
/* ---- crossings in a marked take (round 34): each note's loudness as the take measured it. The take's levels are rougher than the
   coach's own listening, so a step needs 6 dB (not 4) to count, and a crossing where the music marks a new dynamic is left out. Gaps are only
   checked in the coach itself. Used by the practice plan. */
function fromTake(t){try{if(!t||!t.ana||!t.ana.notes||t.piece!==pk()||fam()==='wind')return[]}catch(_){return[]}
 const k=SK(),N=t.ana.notes,db=i=>{const n=N[i];return n&&!n.silent&&n.db!=null?n.db:null};let marks=[];try{const p=song.parts[+(CR$('part')||{}).value||0];marks=p&&p.dyn||[]}catch(_){}
 const qOf=i=>{try{return events[i].q}catch(_){return 0}},newDyn=(a,b)=>marks.some(m=>m.k==='dyn'&&m.q>qOf(a)+1e-6&&m.q<=qOf(b)+1e-6);
 const out=[];passages().forEach(P=>{const bad=[];P.X.forEach(x=>{const a=db(P.idx[x.j-1]),b=db(x.i);if(a==null||b==null||newDyn(P.idx[x.j-1],x.i))return;const d=b-a;if(d>6/k)bad.push({x,kind:'bump',d});else if(d<-6/k)bad.push({x,kind:'weak',d})});
  if(bad.length)out.push({bar:P.bar,bad:bad.sort((p,q)=>Math.abs(q.d)-Math.abs(p.d)),worst:Math.max(...bad.map(o=>Math.abs(o.d)))})});
 return out.sort((a,b)=>b.worst-a.worst)}
function fbButton(t){try{if(fam()==='wind')return'';const n=fromTake(t).length;return n?`<p class="cofbact"><button type="button" data-fbtool="cx-cross">Practise the ${n} ${n===1?'bar':'bars'} where a string crossing wasn’t even</button></p>`:''}catch(_){return''}}
function takeChip(o){return`${Math.round(Math.abs(o.d))} dB ${o.kind==='bump'?'louder':'softer'} in your take`}
function takeWords(o){const x=o.x;return`In your take, crossing from the ${strW(x.from)} to the ${strW(x.to)} string into the ${nm(x.i)}, the new string came in about ${Math.round(Math.abs(o.d))} dB ${o.kind==='bump'?'louder, like an accent':'softer'}.`}

function oneWords(o){const x=o.x,s=`${CRE(strW(x.from))} to ${CRE(strW(x.to))} string (into the ${CRE(nm(x.i))})`;
 return o.kind==='ok'?`✓ ${s}: even.`:o.kind==='bump'?`${s}: the new string came in about ${Math.round(o.d)} dB louder, like an accent. Lighten the arm as you arrive.`:o.kind==='weak'?`${s}: the new string came in about ${Math.round(-o.d)} dB softer. Get to the new level a little earlier and keep the weight.`:o.kind==='gap'?`${s}: the sound dipped at the crossing, so there was a small gap. Keep the ${fam()==='bowed'?'bow on the string':'other finger ready'} and change level sooner.`:`${s}: the coach couldn’t hear these notes clearly.`}
function verdict(r){if(!r)return'';if(r.ok)return`✓ Smooth: ${r.n===1?'the crossing was':`all ${r.n} crossings were`} even.`;const bad=r.out.filter(o=>o.kind!=='ok').length;return`${bad} of ${r.n} ${r.n===1?'crossing':'crossings'} to smooth out.`}
/* ---- hearing it ---- */
let AC=null;
function hear(){const P=cur();if(!P)return 0;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume&&AC.resume()}catch(_){return 0}
 let bpm=80;try{bpm=+document.querySelector('.tempo input,#bpm').value||80}catch(_){}const spb=60/bpm;let t=AC.currentTime+.1;
 P.idx.forEach(i=>{const m=sol[i].ms[0],d=Math.max(.15,((events[i]&&events[i].d)||.5)*spb),o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.value=440*Math.pow(2,(m-69)/12);o.connect(g);g.connect(AC.destination);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.1,t+.02);g.gain.setValueAtTime(.1,t+d*.92-.02);g.gain.exponentialRampToValueAtTime(.0001,t+d*.98);o.start(t);o.stop(t+d);t+=d});return P.idx.length}
/* ---- drawing ---- */
const cur=()=>{const L=passages();if(!L.length)return null;if(C.k>=L.length)C.k=0;return L[C.k]};
function chart(P,r){const W=560,H=110,n=P.idx.length,X=j=>30+(j+.5)/n*(W-48),known=r.db.filter(v=>v!=null),lo=Math.min(...known)-3,hi=Math.max(...known)+3,Y=v=>H-18-(v-lo)/Math.max(6,hi-lo)*(H-34);
 const pts=r.db.map((v,j)=>v==null?null:`${X(j).toFixed(1)},${Y(v).toFixed(1)}`).filter(Boolean).join(' ');
 const marks=r.out.map(o=>{const x=(X(o.x.j-1)+X(o.x.j))/2;return`<line x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="8" y2="${H-14}" class="crx ${o.kind}"/>`}).join('');
 const labs=P.idx.map((i,j)=>`<text x="${X(j).toFixed(1)}" y="${H-3}" class="shtx" text-anchor="middle">${CRE((strW(sol[i].ss[0])||'').slice(0,1))}</text>`).join('');
 return`<svg class="shsvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Loudness of each note in the bar, with the string crossings marked">${marks}<polyline points="${pts}" class="shln" fill="none"/>${labs}</svg><p class="small shkey">Each note’s loudness; upright lines mark the crossings (green even, orange to smooth out); letters are the strings.</p>`}
function draw(){const B=CR$('crbody');if(!B||CR$('crpanel').hidden)return;const F=fam();
 if(F==='wind'){B.innerHTML='<p class="jmlead">String crossings are for the string instruments. On sax and trumpet, the Long-tone coach helps with smooth changes between notes.</p>';return}
 const L=passages();if(!L.length){B.innerHTML='<p class="jmlead">This piece stays on one string in every bar, so there are no string crossings to practise. Try a scale, an arpeggio or a piece with wider leaps.</p>';return}
 const TK=fromTake(takeNow()),tkOf=b=>TK.find(x=>x.bar===b);
 const P=cur(),done=CV.done[pk()]||[],r=C.res,sk=P.X.filter(x=>x.skip).length,sl=P.X.filter(x=>x.slur).length;
 B.innerHTML=`<p class="small">${L.length} ${L.length===1?'bar':'bars'} with string crossings. Pick one, hear it, then play it: the coach listens for an even sound across each change of string.</p>${TK.length?`<p class="small"><b>From your last take:</b> ${TK.length} ${TK.length===1?'bar had':'bars had'} a crossing that wasn’t even (marked below).</p>`:''}
 <div class="shlist" role="group" aria-label="Bars with string crossings">${L.map((p,j)=>`<button type="button" data-cr="k:${j}" aria-pressed="${j===C.k}">${done.includes(p.bar)?'✓ ':''}Bar ${p.bar} · ${p.X.length} ${p.X.length===1?'crossing':'crossings'}${tkOf(p.bar)?` <span class="phmiss">· ${CRE(takeChip(tkOf(p.bar).bad[0]))}</span>`:''}</button>`).join('')}</div>
 <div class="shcard"><h3 class="phh">Bar ${P.bar}: ${P.X.length} ${P.X.length===1?'crossing':'crossings'}${sl?`, ${sl===P.X.length?'all':sl} slurred`:''}${sk?`, ${sk} string ${sk===1?'skip':'skips'}`:''}</h3>
 <p class="small">Strings: ${CRE(P.idx.map(i=>strW(sol[i].ss[0])).join(' – '))}${P.lead?` (starting from the last note of bar ${P.bar-1}, so the crossing at the bar line counts)`:''}</p>
 ${tkOf(P.bar)?`<p class="small">${CRE(takeWords(tkOf(P.bar).bad[0]))}${tkOf(P.bar).bad.length>1?` ${tkOf(P.bar).bad.length-1} more ${tkOf(P.bar).bad.length===2?'crossing':'crossings'} in this bar ${tkOf(P.bar).bad.length===2?'was':'were'} uneven too.`:''}</p>`:''}
 <ul class="shhow">${tips(P).map(t=>`<li>${CRE(t)}</li>`).join('')}</ul>
 <div class="cxact"><button type="button" data-cr="hear">▶ Hear the bar</button><button type="button" class="primary" data-cr="${C.on?'stop':'listen'}">${C.on?'■ Stop':'🎙 Play the bar'}</button><button type="button" data-cr="show">Show it in the music</button></div>
 <p class="phlive" id="crlive" aria-live="polite">${C.on?`Listening: play ${P.lead?`the last note of bar ${P.bar-1} and `:''}bar ${P.bar}, then stop.`:''}</p>${MIC.msg?`<p class="jmwarn">${CRE(MIC.msg)}</p>`:''}${C.msg?`<p>${CRE(C.msg)}</p>`:''}
 ${r?`${chart(P,r)}<div class="phres ${r.ok?'ok':''}"><p class="phbig">${CRE(verdict(r))}</p><ul class="crlist">${r.out.map(o=>`<li>${oneWords(o)}</li>`).join('')}</ul></div>`:''}
 ${F==='bowed'&&window.SCBowMirror?'<div class="cxact"><button type="button" data-fbtool="bm:bow">Straight bow in the mirror</button></div>':''}</div>`}
document.head.insertAdjacentHTML('beforeend',`<style id="crstyle">#crpanel{z-index:58}#crpanel button{min-height:40px}#crpanel button.primary{background:var(--ink);color:var(--card)}.crx{stroke-width:2;stroke-dasharray:4 3}.crx.ok{stroke:#2fbf5b}.crx.bump,.crx.weak,.crx.gap,.crx.unheard{stroke:#e0662a}.crlist{margin:4px 0;padding-left:18px}.crlist li{margin:3px 0}</style>`);
document.body.insertAdjacentHTML('beforeend',`<aside class="cpanel" id="crpanel" hidden aria-label="String crossing coach"><div class="cphead"><h2 style="margin:0">String crossing coach</h2><button type="button" id="crX" aria-label="Close the string crossing coach">✕</button></div><div class="cpin" id="crbody"></div></aside>`);
const CB={back:null};
function open(){const P=CR$('crpanel');if(P.hidden){CB.back=document.activeElement;if(!C.pick){const TK=fromTake(takeNow());if(TK.length){const j=passages().findIndex(p=>p.bar===TK[0].bar);if(j>=0){C.k=j;C.res=undefined;C.msg=''}}}}C.pick=false;P.hidden=false;draw();CR$('crX').focus()}
function close(){stop();CR$('crpanel').hidden=true;const b=CB.back;CB.back=null;if(b&&b.isConnected&&b.focus)b.focus()}
function openBar(bar){C.pick=true;const L=passages(),j=L.findIndex(p=>p.bar===bar);C.k=j>=0?j:0;C.res=undefined;C.msg=j<0&&L.length?`Bar ${bar} has no string crossings. Here are the bars that do.`:'';open();return j}
CR$('crX').addEventListener('click',close);
CR$('crpanel').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}});
CR$('crpanel').addEventListener('click',e=>{const b=e.target.closest('[data-cr]');if(!b)return;const a=b.dataset.cr;
 if(a.startsWith('k:')){stop();C.k=+a.slice(2);C.res=undefined;C.msg='';draw()}else if(a==='hear')hear();else if(a==='listen')listen();else if(a==='stop')stop();
 else if(a==='show'){const P=cur();if(P)try{setCur(P.idx[0])}catch(_){}}});
const menu=o=>(window.SCMenuQueue=window.SCMenuQueue||[]).push(['add',o]);
menu({menu:'Tools',id:'cx-cross',label:'String crossing coach: smooth changes of string…',run:()=>open(),group:'Practice tools',order:62.7,keywords:'string crossing crossings level bow arm smooth even skip slur arpeggio'});
window.SCCross={open,close,openBar,fromTake,takeWords,fbButton,_t:{C,CV,passages,tips,analyse,verdict,oneWords,hear,listen,finish,tick,cur}};
})();
/* ---- end string crossing coach ---- */
