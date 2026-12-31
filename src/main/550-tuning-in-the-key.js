/* ===================== Tuning in the key (creative round 18) =====================
   After a marked take, the coach finds the piece's key and groups the take's notes by scale degree (tonic, dominant, leading note…),
   so the student sees which degrees lean sharp or flat, not just which notes. Then a drone sounds on the tonic and the student holds
   each degree against it: the microphone measures the held note and the coach says how far it is from ringing with the drone, in words.
   Targets: "Ring with the drone" (pure intervals, the default) or "Like a piano" (equal temperament). Nothing is recorded.
   localStorage sc-tunekey {target, done}. window.SCTuneKey. */
(()=>{ /* its own function scope: in a plain block, function declarations also land on window (sloppy mode), and overwrote page functions such as spell and micOn */
const TQ$=id=>document.getElementById(id),TQE=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const TQK='sc-tunekey';const TS=(()=>{try{return Object.assign({target:'pure',done:0},JSON.parse(localStorage.getItem(TQK)||'{}'))}catch(_){return{target:'pure',done:0}}})();
const tqSave=()=>{try{localStorage.setItem(TQK,JSON.stringify({target:TS.target,done:TS.done|0}))}catch(_){}};
const ccDone=detail=>{try{document.dispatchEvent(new CustomEvent('sc-coach-done',{detail}))}catch(_){}};
const Q={t:null,c:null,key:null,deg:[],work:[],steps:[],k:0,on:false,tm:0,fr:[],live:null,res:null,msg:''};
const meanA=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length);
/* pure (just) intervals against the tonic, in cents away from a piano's */
const PURE=[0,12,4,16,-14,-2,-10,2,14,-16,-4,-12];
const KNS=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'],KNF=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
/* degree names, by semitones above the tonic, for major and minor */
const DEGN={major:{0:['1st','tonic'],2:['2nd','supertonic'],4:['3rd','mediant'],5:['4th','subdominant'],7:['5th','dominant'],9:['6th','submediant'],11:['7th','leading note']},
 minor:{0:['1st','tonic'],2:['2nd','supertonic'],3:['3rd','mediant'],5:['4th','subdominant'],7:['5th','dominant'],8:['6th','submediant'],9:['raised 6th','raised submediant'],10:['7th','subtonic'],11:['raised 7th','leading note']}};
function degName(iv,mode){const d=DEGN[mode][iv];return d?{num:d[0],name:d[1],chrom:false}:{num:'',name:'chromatic note',chrom:true}}
function centsW(c){const a=Math.abs(c);return a<4?'right on':a<8?'a touch':a<14?'a shade':a<22?'a little':a<32?'noticeably':'clearly'}
const lvTol=()=>{const c=(Q.t&&Q.t.tol&&Q.t.tol.c)||(Q.c&&Q.c.tolC)||35;return Math.max(5,Math.round(c*.25*(window.SCStrict?SCStrict.k():1)))};
/* ---- the key: Krumhansl–Kessler profiles over the take's written notes, weighted by length, with the last note as a tie-break;
   when the piece is open, only the key signature's major and relative minor are candidates ---- */
const KMAJ=[6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88],KMIN=[6.33,2.68,3.52,5.38,2.6,3.53,2.54,4.75,3.98,2.69,3.34,3.17];
function corr(a,b){const ma=meanA(a),mb=meanA(b);let s=0,x=0,y=0;for(let i=0;i<12;i++){s+=(a[i]-ma)*(b[i]-mb);x+=(a[i]-ma)**2;y+=(b[i]-mb)**2}return s/Math.sqrt(x*y||1)}
function findKey(){const t=Q.t,h=new Array(12).fill(0);let last=null;t.fg.forEach(f=>{if(!f||!f.ms||!f.ms.length)return;const m=f.ms[f.ms.length-1];h[((m%12)+12)%12]+=Math.max(.1,f.d||.5);last=m});
 let cands=null;try{if(t.piece&&typeof pieceKey==='function'&&t.piece===pieceKey()&&song&&song.measures&&song.measures.length){const f=song.measures[0].fifths||0,maj=((f*7)%12+12)%12;cands=[[maj,'major'],[(maj+9)%12,'minor']]}}catch(_){}
 if(!cands){cands=[];for(let p=0;p<12;p++){cands.push([p,'major']);cands.push([p,'minor'])}}
 let best=null;for(const[p,mode]of cands){const prof=mode==='major'?KMAJ:KMIN,rot=h.map((_,i)=>h[(i+p)%12]);let sc=corr(rot,prof);if(last!=null&&((last%12)+12)%12===p)sc+=.15;if(!best||sc>best.sc)best={pc:p,mode,sc}}
 const tr=windTr(),wp=(best.pc+tr+12)%12;best.name=(flatKey(wp,best.mode)?KNF:KNS)[wp]+' '+best.mode+(tr?' (written)':'');return best}
/* ---- the take, by degree ---- */
function nameOf(i){try{if(Q.c&&Q.c.nameOf&&Q.t.fg[i])return Q.c.nameOf(Q.t.fg[i].ms[Q.t.fg[i].ms.length-1])}catch(_){}return(Q.t.names&&Q.t.names[i])||''}
const stripOct=s=>String(s).replace(/-?\d+$/,'');
function load(){const L=window.__scFBTake;Q.t=L&&L.t||null;Q.c=L&&L.c||null;Q.key=null;Q.deg=[];Q.work=[];Q.steps=[];Q.k=0;Q.res=null;Q.msg='';stopListen(true);droneOff();
 const t=Q.t;if(!t||!t.fg||!t.res)return;Q.key=findKey();const K=Q.key,by={};
 t.res.forEach((r,i)=>{const f=t.fg[i];if(!r||!f||!f.ms||f.ms.length!==1||r.ct==null||!['ok','tune','late','early'].includes(r.st)||Math.abs(r.ct)>=50)return;const m=f.ms[0],iv=(((m-K.pc)%12)+12)%12;
  (by[iv]=by[iv]||{iv,cs:[],idx:[],oct:{}}).cs.push(r.ct);by[iv].idx.push(i);by[iv].oct[m]=(by[iv].oct[m]||0)+1});
 Q.deg=Object.values(by).filter(g=>g.cs.length>=2).map(g=>Object.assign(g,{n:g.cs.length,c:meanA(g.cs),nm:stripOct(nameOf(g.idx[0])),m:+Object.entries(g.oct).sort((a,b)=>b[1]-a[1])[0][0],d:degName(g.iv,K.mode)}))
  .sort((a,b)=>a.iv-b.iv);
 Q.work=Q.deg.filter(g=>g.n>=3&&Math.abs(g.c)>=8).sort((a,b)=>Math.abs(b.c)*Math.sqrt(b.n)-Math.abs(a.c)*Math.sqrt(a.n)).slice(0,2);
 /* the drone steps: tonic, dominant, mediant, then the degrees to work on, then a slow scale */
 const tonicM=(by[0]&&+Object.entries(by[0].oct).sort((a,b)=>b[1]-a[1])[0][0])||(Q.deg[0]?Q.deg[0].m-Q.deg[0].iv:60+K.pc);
 const third=K.mode==='major'?4:3,pick=iv=>{const g=Q.deg.find(x=>x.iv===iv);return g?{iv,m:g.m,nm:g.nm}:{iv,m:tonicM+iv,nm:spell(tonicM+iv)}};
 const seen=new Set();const add=(st)=>{const k=st.kind+':'+st.notes.map(n=>n.iv).join();if(seen.has(k))return;seen.add(k);Q.steps.push(st)};
 add({kind:'one',notes:[pick(0)],why:'The tonic should ring with the drone with no beating at all.'});
 add({kind:'one',notes:[pick(7)],why:'The dominant (a perfect 5th above) rings almost as clearly as the tonic.'});
 add({kind:'one',notes:[pick(third)],why:third===4?'Against a drone, a ringing major 3rd sits a little lower than a piano’s.':'Against a drone, a ringing minor 3rd sits a little higher than a piano’s.'});
 Q.work.forEach(g=>add({kind:'one',notes:[{iv:g.iv,m:g.m,nm:g.nm}],why:workWhy(g),work:true}));
 const sc=(K.mode==='major'?[0,2,4,5,7,9,11,12]:[0,2,3,5,7,8,10,12]);add({kind:'scale',notes:sc.map(iv=>({iv:iv%12,m:tonicM+iv,nm:iv===12?pick(0).nm:pick(iv%12).nm})),why:`A slow ${K.name} scale, each note held against the drone until it rings.`});
 Q.steps.forEach(s=>{s.i=0;s.got=[]})}
const windTr=()=>{try{return(Q.c&&Q.c.wind&&typeof inst!=='undefined'&&inst.tr)||0}catch(_){return 0}};
/* note names for the drone steps (winds read written pitch); flats in flat keys */
function flatKey(pc,mode){const maj=mode==='major'?pc:(pc+3)%12;return[5,10,3,8,1,6].includes(maj)}
function spell(m){const K=Q.key,tr=windTr(),pc=(((m+tr)%12)+12)%12;return(flatKey((K.pc+tr+12)%12,K.mode)?KNF:KNS)[pc]}
function workWhy(g){const K=Q.key,dir=g.c>0?'sharp':'flat';
 if(g.iv===11)return`The leading note pulls up to the tonic. Against the drone a ringing leading note sits a little low; in a melody many players lift it towards the tonic. Your ${g.nm}s were ${dir}, so first find where it rings.`;
 if(g.iv===4||g.iv===3)return`The 3rd decides major or minor, so its tuning is the first thing a listener notices.`;
 if(g.iv===0||g.iv===7||g.iv===5)return`The ${g.d.name} should ring with no beating against the drone, so it is the easiest degree to check by ear.`;
 return`Hold it against the drone and move it until the beating slows and stops.`}
function degLine(g){const sh=g.c>0?'sharp':'flat',k=g.cs.filter(c=>Math.sign(c)===Math.sign(g.c)&&Math.abs(c)>=5).length;
 return`Your ${g.nm}s (${g.d.chrom?'a chromatic note':`the ${g.d.name}, ${g.d.num}`}) sat ${centsW(g.c)} ${sh} on average: ${k} of ${g.n} ${g.n===1?'note':'notes'} leaned ${sh}.`}
/* ---- sound: drone and reference ---- */
let AC=null;const ac=()=>{try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume&&AC.resume()}catch(_){AC=null}return AC};
const D={nodes:null};
function droneOn(){const a=ac();if(!a||D.nodes||!Q.key)return;const base=(typeof inst!=='undefined'&&(inst.id==='bass'||inst.id==='cello'))?36:48,m=base+Q.key.pc,f=440*Math.pow(2,(m-69)/12),g=a.createGain();g.gain.setValueAtTime(.0001,a.currentTime);g.gain.exponentialRampToValueAtTime(.12,a.currentTime+.4);g.connect(a.destination);
 const os=[1,2,3,4].map((h,j)=>{const o=a.createOscillator(),gg=a.createGain();o.type='sine';o.frequency.value=f*h;gg.gain.value=[1,.5,.28,.15][j];o.connect(gg);gg.connect(g);o.start();return o});D.nodes={g,os,m};drawDrone()}
function droneOff(){if(!D.nodes)return;const a=AC,n=D.nodes;D.nodes=null;try{n.g.gain.setTargetAtTime(.0001,a.currentTime,.08);n.os.forEach(o=>o.stop(a.currentTime+.4))}catch(_){}drawDrone()}
function drawDrone(){const b=document.querySelector('#tqbody [data-tq="drone"]');if(b){b.textContent=D.nodes?'■ Stop the drone':'▶ Drone on the tonic';b.setAttribute('aria-pressed',D.nodes?'true':'false')}}
function target(n){return TS.target==='pure'?PURE[n.iv]:0}
function hearIt(){const s=cur();if(!s)return;const n=s.notes[s.kind==='scale'?s.i:0],a=ac();if(!a)return;droneOn();const f=440*Math.pow(2,(n.m-69)/12+target(n)/1200),o=a.createOscillator(),g=a.createGain();o.type='triangle';o.frequency.value=f;o.connect(g);g.connect(a.destination);
 const t=a.currentTime+.05;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.14,t+.08);g.gain.setValueAtTime(.14,t+1.6);g.gain.exponentialRampToValueAtTime(.0001,t+2);o.start(t);o.stop(t+2.05)}
/* ---- listening ---- */
const MIC={on:false,stream:null,src:null,an:null,tb:null,msg:''};const DF={d:null};
function pitchOf(x,sr){const N=Math.min(x.length,4096),tMin=Math.floor(sr/1100),tMax=Math.min(Math.floor(sr/55),N>>1),W=N-tMax;if(W<256)return null;
 const d=DF.d&&DF.d.length>=tMax+2?DF.d:(DF.d=new Float64Array(tMax+2));let run=0;d[0]=1;
 for(let t=1;t<=tMax;t++){let s=0;for(let j=0;j<W;j+=2){const v=x[j]-x[j+t];s+=v*v}run+=s;d[t]=run>0?s*t/run:1}
 let best=-1;for(let t=tMin;t<=tMax;t++)if(d[t]<.15){while(t+1<=tMax&&d[t+1]<d[t])t++;best=t;break}if(best<0)return null;
 const a=d[best-1],b=d[best],c=d[best+1]||b,den=a-2*b+c,sh=den>0?(a-c)/(2*den):0;return sr/(best+sh)}
async function micOn(){if(MIC.on||Q.inject)return true;const a=ac();if(!a)return false;try{MIC.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false},video:false});
  MIC.src=a.createMediaStreamSource(MIC.stream);MIC.an=a.createAnalyser();MIC.an.fftSize=4096;MIC.src.connect(MIC.an);MIC.tb=new Float32Array(MIC.an.fftSize);MIC.on=true;MIC.msg='';return true}
 catch(e){MIC.msg=e&&e.name==='NotAllowedError'?'The microphone wasn’t allowed. Allow it in the browser’s address bar or settings, then try again.':'The microphone couldn’t start.';return false}}
function micOff(){if(MIC.stream)MIC.stream.getTracks().forEach(t=>t.stop());try{MIC.src&&MIC.src.disconnect()}catch(_){}Object.assign(MIC,{on:false,stream:null,src:null,an:null})}
function frame(){if(Q.inject)return Q.inject();if(!MIC.on)return null;MIC.an.getFloatTimeDomainData(MIC.tb);let e=0;for(let i=0;i<MIC.tb.length;i++)e+=MIC.tb[i]*MIC.tb[i];const db=10*Math.log10(e/MIC.tb.length+1e-12);return{db,f:db>-50?pitchOf(MIC.tb,AC.sampleRate):null}}
const cur=()=>Q.steps[Q.k]||null;
async function listen(){if(!cur())return;if(!(await micOn())){draw();return}droneOn();Object.assign(Q,{on:true,fr:[],live:null,res:null,msg:''});clearInterval(Q.tm);Q.tm=setInterval(tick,100);draw()}
function stopListen(quiet){Q.on=false;clearInterval(Q.tm);Q.tm=0;micOff();if(!quiet)draw()}
/* a held note: 10 readings (1 s) in a row within 60 cents of the target note, then the median of them */
function tick(){if(!Q.on)return;const s=cur(),n=s.notes[s.kind==='scale'?s.i:0],f=frame();if(!f)return;
 const c=f.f?1200*Math.log2(f.f/440)+6900-n.m*100:null;/* cents away from the piano's note */
 if(c!=null&&Math.abs(c)<=60&&f.db>-50){Q.fr.push(c);Q.live=c}else{if(Q.fr.length&&Q.fr.length<10)Q.fr=[];Q.live=c!=null&&Math.abs(c)<=150?c:null}
 drawLive(n);
 if(Q.fr.length>=10){const v=Q.fr.slice(2).sort((a,b)=>a-b),med=v[v.length>>1],off=med-target(n);Q.fr=[];judge(s,n,off)}}
function judge(s,n,off){const tol=lvTol(),ok=Math.abs(off)<=tol;
 if(s.kind==='scale'){s.got[s.i]={off,ok};if(s.i<s.notes.length-1){s.i++;drawLive(s.notes[s.i]);draw();return}
  stopListen(true);const bad=s.got.filter(g=>!g.ok).length;Q.res={scale:true,ok:bad===0,bad};if(bad===0){TS.done++;tqSave();ccDone({tool:'tune',scale:true})}draw();return}
 stopListen(true);Q.res={off,ok,nm:n.nm};if(ok){TS.done++;tqSave();ccDone({tool:'tune',iv:n.iv})}draw()}
function offWords(off,nm,ring){const tol=lvTol(),a=Math.abs(off);if(a<=tol)return`✓ The ${nm} ${ring?'rang with the drone':'matched a piano’s'} (${centsW(off)==='right on'?'right on':centsW(off)+' '+(off>0?'sharp':'flat')}).`;
 return`The ${nm} was ${centsW(off)} ${off>0?'sharp':'flat'}: ${off>0?'lower':'raise'} it ${ring?'until the beating against the drone slows and stops':'a little'}.`}
/* ---- drawing ---- */
function meterSvg(c,targ){const W=320,H=46,X=v=>W/2+Math.max(-50,Math.min(50,v))/50*(W/2-14),tol=lvTol();
 return`<svg class="tqmeter" viewBox="0 0 ${W} ${H}" role="img" aria-label="Tuning meter"><rect x="${X(targ-tol).toFixed(1)}" y="8" width="${(X(targ+tol)-X(targ-tol)).toFixed(1)}" height="20" rx="4" class="tqzone"/>
 <line x1="${X(0)}" y1="4" x2="${X(0)}" y2="32" class="tqzero"/>${c==null?'':`<line x1="${X(c).toFixed(1)}" y1="2" x2="${X(c).toFixed(1)}" y2="34" class="tqneedle"/>`}
 <text x="14" y="${H-2}" class="tqlab">flat</text><text x="${W-14}" y="${H-2}" class="tqlab" text-anchor="end">sharp</text><text x="${X(targ)}" y="${H-2}" class="tqlab" text-anchor="middle">${TS.target==='pure'?'rings':'piano'}</text></svg>`}
function drawLive(n){const el=TQ$('tqlive');if(!el)return;el.innerHTML=Q.on?`<p class="tqnow">Hold the ${TQE(n.nm)}${Q.live!=null?`: ${centsW(Q.live-target(n))==='right on'?'right on':`${centsW(Q.live-target(n))} ${Q.live-target(n)>0?'sharp':'flat'}`}`:''}</p>${meterSvg(Q.live,target(n))}`:''}
function degChart(){const W=560,H=150,deg=Q.deg,bw=Math.min(56,(W-40)/Math.max(1,deg.length)),Y=c=>H/2-Math.max(-24,Math.min(24,c))/24*(H/2-30);
 return`<svg class="tqsvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="How each scale degree leaned in your take"><line x1="20" y1="${H/2}" x2="${W-10}" y2="${H/2}" class="tqzero"/>
 <text x="4" y="16" class="tqlab">sharp</text><text x="4" y="${H-4}" class="tqlab">flat</text>
 ${deg.map((g,j)=>{const x=30+j*bw+bw/2,y=Y(g.c),cls=Math.abs(g.c)>=8?(g.c>0?'tqsh':'tqfl'):'tqok';return`<rect x="${(x-bw*.32).toFixed(1)}" y="${Math.min(y,H/2).toFixed(1)}" width="${(bw*.64).toFixed(1)}" height="${Math.max(2,Math.abs(y-H/2)).toFixed(1)}" rx="3" class="${cls}"/><text x="${x.toFixed(1)}" y="${(g.c>=0?H/2+14:H/2-6).toFixed(1)}" class="tqdn" text-anchor="middle">${TQE(g.nm)}</text><text x="${x.toFixed(1)}" y="${(g.c>=0?H/2+26:H/2-18).toFixed(1)}" class="tqlab" text-anchor="middle">${TQE(g.d.num||'chr.')}</text>`}).join('')}</svg>`}
function draw(){const B=TQ$('tqbody');if(!B||TQ$('tqpanel').hidden)return;
 if(!Q.t){B.innerHTML=`<p class="jmlead">Play a Marked play-through of a piece first. Then open tuning in the key from the take’s feedback, or from here.</p>`;return}
 if(!Q.deg.length){B.innerHTML=`<p class="jmlead">Too few single notes in this take were heard clearly to group them by scale degree. Play it again with every note sounding, or try a slower piece.</p>`;return}
 const s=cur(),K=Q.key,ring=TS.target==='pure',n=s?s.notes[s.kind==='scale'?s.i:0]:null;
 B.innerHTML=`<p class="small">${Q.t.title?`From your take of ${TQE(Q.t.title.slice(0,60))}, `:''}in ${TQE(K.name)}.</p>
 ${degChart()}
 ${Q.work.length?Q.work.map(g=>`<p class="tqline">${TQE(degLine(g))}</p>`).join(''):'<p class="tqline">✓ Every scale degree sat close to the middle: no degree leaned one way.</p>'}
 <div class="tqrow" role="group" aria-label="Tune to"><span class="small">Tune to:</span><button type="button" data-tq="t:pure" aria-pressed="${ring}">Ring with the drone</button><button type="button" data-tq="t:et" aria-pressed="${!ring}">Like a piano</button></div>
 <h3 class="tqh">Step ${Q.k+1} of ${Q.steps.length}: ${s.kind==='scale'?'slow scale':TQE(n.nm)+(s.work?' (from your take)':'')}</h3>
 <p>${TQE(s.why)}</p>${s.kind==='scale'?`<p class="tqscale">${s.notes.map((x,j)=>`<span class="${s.got[j]?(s.got[j].ok?'ok':'bad'):j===s.i?'now':''}">${TQE(x.nm)}</span>`).join(' ')}</p>`:''}
 <div class="cxact"><button type="button" data-tq="drone" aria-pressed="${!!D.nodes}">${D.nodes?'■ Stop the drone':'▶ Drone on the tonic'}</button><button type="button" data-tq="hear">Hear it ring</button>
 <button type="button" class="primary" data-tq="${Q.on?'stop':'listen'}">${Q.on?'■ Stop':`🎙 Hold the ${s.kind==='scale'?'notes':TQE(n.nm)}`}</button>
 <button type="button" data-tq="prev"${Q.k?'':' disabled'}>Previous</button><button type="button" data-tq="next"${Q.k<Q.steps.length-1?'':' disabled'}>Next</button></div>
 <div id="tqlive" aria-live="polite"></div>${MIC.msg?`<p class="jmwarn">${TQE(MIC.msg)}</p>`:''}${Q.msg?`<p>${TQE(Q.msg)}</p>`:''}
 ${Q.res?(Q.res.scale?`<div class="tqres ${Q.res.ok?'ok':''}"><p class="tqbig">${Q.res.ok?'✓ Every note of the scale rang with the drone.':`${Q.res.bad} ${Q.res.bad===1?'note':'notes'} of the scale didn’t ring yet.`}</p>${s.got.map((g,j)=>g&&!g.ok?`<p>${TQE(offWords(g.off,s.notes[j].nm,ring))}</p>`:'').join('')}</div>`
  :`<div class="tqres ${Q.res.ok?'ok':''}"><p class="tqbig">${TQE(offWords(Q.res.off,Q.res.nm,ring))}</p>${Q.res.ok&&Q.k<Q.steps.length-1?'<p class="small">Go on to the next step.</p>':''}</div>`):''}
 <details class="jmdet"><summary>How it listens</summary><p class="small">The coach works out the key from the notes of your take (and the key signature when the piece is open), then groups the take’s tuning by scale degree. In the steps, hold each note steadily for about a second: the coach takes the middle of what it hears. “Ring with the drone” uses pure intervals, the tuning where a note and the drone stop beating; “Like a piano” uses equal steps. It counts as in tune within ${lvTol()} cents for your level. Nothing is recorded.</p></details>`;
 if(Q.on)drawLive(n)}
document.head.insertAdjacentHTML('beforeend',`<style id="tqstyle">#tqpanel{z-index:58}#tqpanel button{min-height:40px}#tqpanel button.primary{background:var(--ink);color:var(--card)}
.tqsvg{width:100%;max-width:640px;height:auto;border:1px solid var(--line);border-radius:10px;background:var(--card)}.tqzero{stroke:var(--mute);stroke-width:1.5}.tqlab{font:11px Inter,system-ui,sans-serif;fill:var(--mute)}.tqdn{font:600 12px Inter,system-ui,sans-serif;fill:var(--ink)}
.tqok{fill:#2fbf5b}.tqsh{fill:#e0662a}.tqfl{fill:#3b7dd8}.tqline{font:600 15px/1.4 Inter,system-ui,sans-serif;margin:6px 0}.tqrow{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}.tqrow [aria-pressed=true],#tqpanel [data-tq=drone][aria-pressed=true]{background:var(--ink);color:var(--card)}
.tqh{margin:12px 0 4px}.tqscale span{display:inline-block;padding:2px 6px;border-radius:6px;border:1px solid var(--line);margin:2px}.tqscale .now{border-color:var(--ink);font-weight:700}.tqscale .ok{background:#2fbf5b;color:#fff}.tqscale .bad{background:#e0662a;color:#fff}
.tqmeter{width:100%;max-width:360px;height:auto}.tqzone{fill:#2fbf5b;opacity:.3}.tqneedle{stroke:var(--ink);stroke-width:3}.tqnow{font-weight:600;margin:4px 0}
.tqres{border:1px solid var(--line);border-left:5px solid #e0662a;border-radius:12px;padding:8px 12px;margin:8px 0;background:var(--card)}.tqres.ok{border-left-color:#2fbf5b}.tqbig{font:600 17px/1.35 Inter,system-ui,sans-serif;margin:2px 0}</style>`);
document.body.insertAdjacentHTML('beforeend',`<aside class="cpanel" id="tqpanel" hidden aria-label="Tuning in the key"><div class="cphead"><h2 style="margin:0">Tuning in the key</h2><button type="button" id="tqX" aria-label="Close tuning in the key">✕</button></div><div class="cpin" id="tqbody"></div></aside>`);
const QB={back:null};
function open(){const Pn=TQ$('tqpanel');if(Pn.hidden)QB.back=document.activeElement;Pn.hidden=false;load();draw();TQ$('tqX').focus()}
function close(){stopListen(true);droneOff();TQ$('tqpanel').hidden=true;const b=QB.back;QB.back=null;if(b&&b.isConnected&&b.focus)b.focus()}
TQ$('tqX').addEventListener('click',close);
TQ$('tqpanel').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}});
TQ$('tqpanel').addEventListener('click',e=>{const b=e.target.closest('[data-tq]');if(!b)return;const a=b.dataset.tq;
 if(a.startsWith('t:')){TS.target=a==='t:pure'?'pure':'et';tqSave();Q.res=null;draw()}
 else if(a==='drone'){D.nodes?droneOff():droneOn()}else if(a==='hear')hearIt();else if(a==='listen')listen();else if(a==='stop')stopListen();
 else if(a==='prev'&&Q.k>0){stopListen(true);Q.k--;Q.res=null;const s=cur();s.i=0;s.got=[];draw()}else if(a==='next'&&Q.k<Q.steps.length-1){stopListen(true);Q.k++;Q.res=null;const s=cur();s.i=0;s.got=[];draw()}});
const menu=o=>(window.SCMenuQueue=window.SCMenuQueue||[]).push(['add',o]);
menu({menu:'Tools',id:'cx-tunekey',label:'Tuning in the key: tune each scale degree against a drone…',run:()=>open(),group:'Practice tools',order:62,keywords:'intonation tuning in tune sharp flat drone scale degree leading note third pure just intonation key take feedback'});
const DEGIV={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,11]};
const degIv=n=>Q.key?DEGIV[Q.key.mode][Math.max(1,Math.min(7,n|0))-1]:null;
function openDegree(n,why){open();if(!Q.t||!Q.key||!Q.steps.length)return;let i;
 if(n==='scale')i=Q.steps.findIndex(s=>s.kind==='scale');
 else{const iv=degIv(n);i=Q.steps.findIndex(s=>s.kind==='one'&&s.notes[0].iv===iv);
  if(i<0){const g=Q.deg.find(x=>x.iv===iv),ton=Q.steps[0].notes[0].m,note=g?{iv,m:g.m,nm:g.nm}:{iv,m:ton+iv,nm:spell(ton+iv)},d=degName(iv,Q.key.mode);
   const at=Q.steps.findIndex(s=>s.kind==='scale');Q.steps.splice(at<0?Q.steps.length:at,0,{kind:'one',notes:[note],why:why?String(why).slice(0,200):`Your teacher chose the ${d.name}${d.num?` (${d.num})`:''}. Hold it against the drone until it rings.`,i:0,got:[]});i=at<0?Q.steps.length-1:at}}
 if(i>=0)openAt(i)}
function openAt(i){open();if(Q.steps[i]){stopListen(true);Q.k=i;Q.res=null;const s=cur();s.i=0;s.got=[];draw()}}
window.SCTuneKey={open,close,openAt,openDegree,degIv,_t:{Q,TS,load,findKey,tick,judge,degLine,offWords,target,PURE,cur,droneOn,droneOff,D}};
})();
/* ---- end tuning in the key ---- */
