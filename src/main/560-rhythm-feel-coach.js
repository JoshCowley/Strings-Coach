/* ===================== Rhythm feel coach (creative round 17) =====================
   After a marked take, the coach finds the bars whose rhythm sat furthest from the beat (rushed, dragged, uneven, or long notes cut short),
   shows where each note landed against the beat, and says it in note values. Then the student practises that spot against a steady click:
   tap the rhythm first (Space or the tap pad, no microphone) or play it (the microphone hears each note start). It starts at 70% speed and
   goes up 10% after each pass where most notes land with the beat, until it holds at full speed. Nothing is recorded.
   localStorage sc-rhythm {mode, guide, done}. window.SCRhythm. */
(()=>{ /* its own function scope: in a plain block, function declarations also land on window (sloppy mode), and overwrote page functions such as spell and micOn */
const RF$=id=>document.getElementById(id),RFE=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const RFK='sc-rhythm';const RS=(()=>{try{return Object.assign({mode:'tap',guide:false,done:0},JSON.parse(localStorage.getItem(RFK)||'{}'))}catch(_){return{mode:'tap',guide:false,done:0}}})();
const rfSave=()=>{try{localStorage.setItem(RFK,JSON.stringify({mode:RS.mode,guide:!!RS.guide,done:RS.done|0}))}catch(_){}};
const ccDone=detail=>{try{document.dispatchEvent(new CustomEvent('sc-coach-done',{detail}))}catch(_){}};
const R={t:null,c:null,spots:[],k:0,run:null,res:null,speed:.7,msg:''};
const meanA=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length),sdA=a=>{const m=meanA(a);return Math.sqrt(meanA(a.map(x=>(x-m)*(x-m))))};
const bpmOf=()=>(R.t&&R.t.bpm)||(R.c&&R.c.bpm)||90,spb=()=>60/bpmOf(),tolMs=()=>(R.t&&R.t.tol&&R.t.tol.ms)||(R.c&&R.c.tolMs)||210;
/* 'with the beat' here is half the level's marking window: the feel should sit closer than a note merely being marked on time */
const winMs=()=>tolMs()*.5*(window.SCStrict?SCStrict.k():1);
/* note values, the same scale as the take feedback */
function valW(ms){const b=Math.abs(ms)/(60000/bpmOf());return b<.12?'a fraction of a beat':b<.35?'about a semiquaver':b<.65?'about a quaver':b<1.25?'about a crotchet':'more than a crotchet'}
function lenW(beats){const t=[[4,'semibreve'],[3,'dotted minim'],[2,'minim'],[1.5,'dotted crotchet'],[1,'crotchet'],[.75,'dotted quaver'],[.5,'quaver'],[1/3,'triplet quaver'],[.25,'semiquaver']];
 let best=t[0];for(const x of t)if(Math.abs(x[0]-beats)<Math.abs(best[0]-beats))best=x;return Math.abs(best[0]-beats)<=best[0]*.12?best[1]:'note'}
const nameOf=i=>{try{if(R.c&&R.c.nameOf&&R.t.fg[i])return R.c.nameOf(R.t.fg[i].ms[R.t.fg[i].ms.length-1])}catch(_){}return(R.t.names&&R.t.names[i])||''};
const barOf=i=>R.t.bars?R.t.bars[i]:null;
function barsW(a,b){return a==null?'':a===b?`bar ${a}`:`bars ${a}–${b}`}
/* ---- finding the spots ---- */
function notesTimed(){const t=R.t,out=[];if(!t||!t.res||!t.fg)return out;
 t.res.forEach((r,i)=>{const f=t.fg[i];if(!f||f.w==null)return;out.push({i,w:f.w,d:f.d||0,dt:r&&r.dt!=null&&r.st!=='wrong'&&r.st!=='missed'?r.dt:null,bar:barOf(i)})});return out}
function load(){const L=window.__scFBTake;R.t=L&&L.t||null;R.c=L&&L.c||null;R.spots=[];R.k=0;R.res=null;R.msg='';R.speed=.7;stopRun(true);
 if(!R.t)return;const N=notesTimed(),tol=tolMs();if(N.length<3)return;
 const ds=N.map(n=>n.d).filter(x=>x>0).sort((a,b)=>a-b),md=ds[ds.length>>1]||spb();
 const bars=[...new Set(N.map(n=>n.bar))].filter(b=>b!=null).sort((a,b)=>a-b),cand=[];
 for(let j=0;j<bars.length;j++)for(const span of[1,2]){const b0=bars[j],b1=bars[j+span-1];if(b1==null)continue;
  const ns=N.filter(n=>n.bar>=b0&&n.bar<=b1),tm=ns.filter(n=>n.dt!=null);if(tm.length<3||tm.length<ns.length*.6)continue;
  const dts=tm.map(n=>n.dt),bias=meanA(dts),spr=sdA(dts),early=dts.filter(x=>x<-tol*.5).length/dts.length,late=dts.filter(x=>x>tol*.5).length/dts.length;
  const aft=tm.filter(n=>{const p=N.find(q=>q.i===n.i-1);return p&&p.d>=Math.max(md*1.8,.4)}),aftE=aft.length&&meanA(aft.map(n=>n.dt))<=-tol*.5;
  let kind=null;if(bias<=-tol*.4&&early>=.5)kind='rush';else if(bias>=tol*.4&&late>=.5)kind='drag';else if(aftE)kind='long';else if(spr>=tol*.6)kind='uneven';
  if(!kind)continue;const score=meanA(dts.map(Math.abs))/tol*(span===2?.92:1);cand.push({b0,b1,kind,bias,spr,score,idx:ns.map(n=>n.i),aft:aft.map(n=>n.i)})}
 cand.sort((a,b)=>b.score-a.score);
 /* a neighbouring bar with the same problem joins its spot (two bars at most), so one habit is practised as one passage */
 for(const c of cand){if(R.spots.some(s=>!(c.b1<s.b0||c.b0>s.b1)))continue;
  const nb=R.spots.find(s=>s.kind===c.kind&&s.b0===s.b1&&c.b0===c.b1&&Math.abs(s.b0-c.b0)===1),two=nb&&cand.find(x=>x.b0===Math.min(nb.b0,c.b0)&&x.b1===Math.max(nb.b0,c.b0)&&x.kind===c.kind);
  if(two){R.spots[R.spots.indexOf(nb)]=two;continue}if(R.spots.length<3)R.spots.push(c)}}
const cur=()=>R.spots[R.k]||null;
/* ---- words ---- */
function spotHeard(s){const W=barsW(s.b0,s.b1),v=valW(s.kind==='uneven'?s.spr:s.bias);
 if(s.kind==='set')return`Your teacher chose ${W}. In your take the notes there sat close to the beat: make them secure at full speed.`;
 if(s.kind==='rush')return`In ${W} the notes came in ahead of the beat, ${v} early on average: the music was rushing.`;
 if(s.kind==='drag')return`In ${W} the notes came in behind the beat, ${v} late on average: the music was dragging.`;
 if(s.kind==='long'){const i=s.aft[0]-1;return`In ${W} the note after the long ${nameOf(i)} came in early, so the long note lost part of its count.`}
 return`In ${W} the notes wandered either side of the beat by ${v}, so the pulse didn’t settle.`}
function subdivW(s){const b=s.idx.map(i=>(R.t.fg[i].d||0)/spb()).filter(x=>x>0),mn=Math.min(...b);
 return Math.abs(mn-1/3)<.06||Math.abs(mn-2/3)<.08?'“1-trip-let 2-trip-let”':mn<=.3?'“1 e & a 2 e & a”':mn<=.55?'“1 & 2 &”':'the beats out loud'}
function spotTry(s){const sub=subdivW(s);
 if(s.kind==='rush')return`Count ${sub} under your breath and let each beat arrive before you move on. Tap it with the click first, then play it.`;
 if(s.kind==='drag')return`Have each note ready before its beat: look one note ahead and count ${sub}. Tap it with the click first, then play it.`;
 if(s.kind==='long')return`Count every beat of the long note (${sub}) and move on only when the count is finished.`;
 return`Count ${sub} so every note has a place in the beat. Tap it with the click first, then play it.`}
/* ---- the practice pass ---- */
let AC=null;const ac=()=>{try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume&&AC.resume()}catch(_){AC=null}return AC};
const MIC={on:false,stream:null,src:null,an:null,tb:null,msg:''};
const outLat=()=>{try{const a=AC||{};return Math.min(.3,(a.outputLatency||0)+(a.baseLatency||0))}catch(_){return 0}};
const playLat=()=>{try{if(window.SCJam&&SCJam._t&&SCJam._t.lat)return SCJam._t.lat()}catch(_){}return Math.min(.3,outLat()+.03)};
function click(t,acc){const a=AC;if(!a)return;const o=a.createOscillator(),g=a.createGain();o.frequency.value=acc?1600:1050;o.connect(g);g.connect(a.destination);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(acc?.5:.32,t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+.05);o.start(t);o.stop(t+.06)}
function tone(t,m,d){const a=AC;if(!a)return;const o=a.createOscillator(),g=a.createGain();o.type='triangle';o.frequency.value=440*Math.pow(2,(m-69)/12);o.connect(g);g.connect(a.destination);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.16,t+.02);g.gain.setValueAtTime(.16,t+Math.max(.03,d*.8));g.gain.exponentialRampToValueAtTime(.0001,t+d*.95);o.start(t);o.stop(t+d)}
/* the written plan of a spot at a speed: expected note starts (s from the first beat), clicks */
function plan(s,speed){const t=R.t,B=spb()/speed,first=t.fg[s.idx[0]].w/spb(),b0=Math.floor(first+1e-6),last=s.idx[s.idx.length-1],endB=(t.fg[last].w+(t.fg[last].d||spb()))/spb();
 const notes=s.idx.map(i=>({i,at:(t.fg[i].w/spb()-b0)*B,len:(t.fg[i].d||spb())/spb()*B,m:t.fg[i].ms[t.fg[i].ms.length-1]})),nb=Math.ceil(endB-b0-1e-6);return{B,notes,nb}}
async function startRun(only){const s=cur();if(!s)return;const a=ac();if(!a){R.msg='Sound can’t start in this browser.';draw();return}
 if(RS.mode==='play'&&!only&&!R.inject&&!(await micOn())){draw();return}
 const P=plan(s,R.speed),CI=4,t0=a.currentTime+.25,start=t0+CI*P.B;
 for(let k=0;k<CI;k++)click(t0+k*P.B,k===0);for(let k=0;k<=P.nb;k++)click(start+k*P.B,k===0);
 if(only||RS.guide)P.notes.forEach(n=>tone(start+n.at,n.m,Math.max(.08,n.len*.9)));
 R.run={only:!!only,start,P,end:start+(P.nb+.5)*P.B,on:[],ef:[],last:-9,lastP:null,pFrames:0,pCand:null,pAt:0,tm:0};R.res=null;R.msg='';
 R.run.tm=setInterval(tick,10);draw()}
function stopRun(quiet){if(R.run){clearInterval(R.run.tm);R.run=null}micOff();if(!quiet)draw()}
async function micOn(){if(MIC.on)return true;try{MIC.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false},video:false});
  MIC.src=AC.createMediaStreamSource(MIC.stream);MIC.an=AC.createAnalyser();MIC.an.fftSize=2048;MIC.src.connect(MIC.an);MIC.tb=new Float32Array(MIC.an.fftSize);MIC.on=true;MIC.msg='';return true}
 catch(e){MIC.msg=e&&e.name==='NotAllowedError'?'The microphone wasn’t allowed. Allow it in the browser’s address bar or settings, or tap the rhythm instead.':'The microphone couldn’t start. You can tap the rhythm instead.';return false}}
function micOff(){if(MIC.stream)MIC.stream.getTracks().forEach(t=>t.stop());try{MIC.src&&MIC.src.disconnect()}catch(_){}Object.assign(MIC,{on:false,stream:null,src:null,an:null})}
/* one frame of the microphone: level (dB) and a rough pitch (midi) */
function frame(wantP){if(R.inject)return R.inject();if(!MIC.on)return null;MIC.an.getFloatTimeDomainData(MIC.tb);const b=MIC.tb;let e=0;for(let i=0;i<b.length;i++)e+=b[i]*b[i];const db=10*Math.log10(e/b.length+1e-12);
 let m=null;if(wantP&&db>-48){ /* pitch only every third frame: enough to hear a change of note on a slur */const sr=AC.sampleRate,W=1024,mn=Math.floor(sr/1100),mx=Math.min(W-2,Math.floor(sr/55));let run=0,best=-1;const d=new Float32Array(mx+2);d[0]=1;
  for(let tau=1;tau<=mx;tau++){let s=0;for(let i=0;i<W;i+=2){const x=b[i]-b[i+tau];s+=x*x}run+=s;d[tau]=s*tau/(run||1);if(tau>=mn&&best<0&&d[tau]<.15){let tt=tau;while(tt+1<=mx){let s2=0;for(let i=0;i<W;i+=2){const x=b[i]-b[i+tt+1];s2+=x*x}const v=s2*(tt+1)/(run+s2||1);if(v<d[tt]){run+=s2;tt++;d[tt]=v}else break}best=tt;break}}
  if(best>0)m=69+12*Math.log2(sr/best/440)}
 return{db,m}}
const nowT=()=>R.now?R.now():AC.currentTime;
function onset(t){const r=R.run;if(!r||t-r.last<.09)return;r.last=t;r.on.push(t)}
function tap(){const r=R.run;if(!r||r.only||RS.mode!=='tap')return;onset(nowT()-outLat());const pad=RF$('rfpad');if(pad){pad.classList.add('hit');setTimeout(()=>pad.classList.remove('hit'),90)}}
function tick(){const r=R.run;if(!r)return;const t=nowT();
 if(!r.only&&RS.mode==='play'){const f=frame((r.n=(r.n||0)+1)%3===0);if(f){r.ef.push([t,f.db]);while(r.ef.length&&r.ef[0][0]<t-.09)r.ef.shift();const lo=Math.min(...r.ef.map(x=>x[1]));
   const tt=t-playLat();if(f.db>=-45&&f.db>=lo+6)onset(tt);
   else if(f.m!=null&&f.db>=-48){if(r.pCand!=null&&Math.abs(f.m-r.pCand)<.5){if(++r.pFrames===3){if(r.lastP!=null&&Math.abs(r.pCand-r.lastP)>=.7)onset(r.pAt);r.lastP=r.pCand}}else{r.pCand=f.m;r.pFrames=1;r.pAt=tt}}}}
 const el=RF$('rflive');if(el){const k=Math.floor((t-r.start)/r.P.B);el.textContent=t<r.start?`Count-in: ${4-Math.max(0,Math.ceil((r.start-t)/r.P.B)-1)}`:k<=r.P.nb?`Beat ${k+1} of ${r.P.nb}`:''}
 if(t>=r.end)finish()}
/* match each written note start to the nearest heard start */
function match(P,on,start){const used=new Set();return P.notes.map((n,j)=>{const exp=start+n.at,prev=j?P.notes[j-1]:null,next=P.notes[j+1],gap=Math.min(prev?n.at-prev.at:9,next?next.at-n.at:9),win=Math.min(.4,Math.max(.08,gap*.6)); /* up to 60% of the way to a neighbour: a rushed note still counts as that note, early */
  let best=-1;on.forEach((o,k)=>{if(used.has(k))return;if(Math.abs(o-exp)<=win&&(best<0||Math.abs(o-exp)<Math.abs(on[best]-exp)))best=k});if(best<0)return{i:n.i,dt:null};used.add(best);return{i:n.i,dt:(on[best]-exp)*1000}})}
function finish(){const r=R.run;clearInterval(r.tm);R.run=null;micOff();if(r.only){draw();return}
 const M=match(r.P,r.on,r.start),tol=winMs(),hit=M.filter(x=>x.dt!=null),good=hit.filter(x=>Math.abs(x.dt)<=tol),miss=M.length-hit.length,extra=Math.max(0,r.on.length-hit.length);
 const ok=good.length>=Math.ceil(M.length*.8)&&miss<=1,bias=hit.length?meanA(hit.map(x=>x.dt)):0,speed=R.speed;
 R.res={M,ok,good:good.length,n:M.length,miss,extra,bias,speed};
 if(ok){if(speed>=.999){RS.done=(RS.done|0)+1;rfSave();R.res.full=true;const sp=cur();if(sp)ccDone({tool:'rhythm',b0:sp.b0,b1:sp.b1})}else R.speed=Math.min(1,Math.round((speed+.1)*10)/10)}
 draw()}
function resWords(res){const s=cur(),tol=winMs(),off=res.M.find(x=>x.dt==null||Math.abs(x.dt)>tol),pct=Math.round(res.speed*100);
 let a=`${res.good} of ${res.n} notes landed with the beat at ${pct}% speed.`;
 if(off){const nm=nameOf(off.i),b=barOf(off.i),len=lenW((R.t.fg[off.i].d||spb())/spb());a+=off.dt==null?` The ${len} ${nm}${b!=null?` in bar ${b}`:''} wasn’t heard.`:` The ${len} ${nm}${b!=null?` in bar ${b}`:''} came ${valW(off.dt)} ${off.dt<0?'early':'late'}.`}
 const hitN=res.M.filter(x=>x.dt!=null).length;if(hitN>=3&&Math.abs(res.bias)>tol*.4)a+=res.bias<0?' Overall you were still a little ahead of the click: let it lead.':' Overall you were a little behind the click: be ready a moment sooner.';
 if(res.extra>=2&&RS.mode==='tap')a+=' There were a few extra taps: tap once for each note, not for the beats.';return a}
/* ---- drawing ---- */
function strip(s){const t=R.t,W=560,H=96,spbS=spb(),first=t.fg[s.idx[0]].w/spbS,b0=Math.floor(first+1e-6),last=s.idx[s.idx.length-1],endB=Math.ceil((t.fg[last].w+(t.fg[last].d||spbS))/spbS-1e-6);
 const nb=Math.max(1,endB-b0),X=b=>60+(b-b0)/nb*(W-76),tol=winMs(),col=dt=>dt==null?'rfmiss':Math.abs(dt)<=tol?'rfok':dt<0?'rfearly':'rflate';
 let g='';for(let k=0;k<=nb;k++)g+=`<line x1="${X(b0+k).toFixed(1)}" y1="8" x2="${X(b0+k).toFixed(1)}" y2="${H-14}" class="rfbeat"/>`;
 let prevBar=null;s.idx.forEach(i=>{const b=barOf(i);if(prevBar!=null&&b!==prevBar){const x=X(Math.floor(t.fg[i].w/spbS+1e-6));g+=`<line x1="${x.toFixed(1)}" y1="2" x2="${x.toFixed(1)}" y2="${H-8}" class="rfbar"/>`}prevBar=b});
 const row=(y,dtOf,lab)=>{let o=`<text x="2" y="${y+4}" class="rflab">${lab}</text>`;s.idx.forEach(i=>{const w=t.fg[i].w/spbS,dt=dtOf(i),x=X(w);o+=`<line x1="${x.toFixed(1)}" y1="${y-9}" x2="${x.toFixed(1)}" y2="${y+9}" class="rfwr"/>`;
   if(dt!==undefined){const xp=dt==null?x:X(w+dt/1000/spbS);o+=`<circle cx="${Math.max(6,Math.min(W-6,xp)).toFixed(1)}" cy="${y}" r="${dt==null?4:5.5}" class="${col(dt)}"/>`}});return o};
 const tk=i=>{const r=t.res[i];return r&&r.dt!=null&&r.st!=='wrong'&&r.st!=='missed'?r.dt:null};
 const pr=R.res?Object.fromEntries(R.res.M.map(x=>[x.i,x.dt])):null;
 return`<svg class="rfsvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Where each note landed against the beat">${g}${row(30,tk,'take')}${pr?row(66,i=>pr[i],'try'):''}</svg>
 <p class="rfkey small"><span class="rfd rfok"></span>with the beat <span class="rfd rfearly"></span>early <span class="rfd rflate"></span>late <span class="rfd rfmiss"></span>not heard · thin lines are beats, ticks are where each note is written</p>`}
function draw(){const B=RF$('rfbody');if(!B||RF$('rfpanel').hidden)return;const s=cur(),r=R.run;
 if(!R.t){B.innerHTML=`<p class="jmlead">Play a Marked play-through of a piece first. Then open the rhythm feel coach from the take’s feedback, or from here.</p>`;return}
 if(!s){B.innerHTML=`<p class="jmlead">✓ Every bar of your take of ${RFE((R.t.title||'this piece').slice(0,60))} sat with the beat closely enough. Nothing to fix here: try a faster tempo or a harder piece.</p>`;return}
 const pct=Math.round(R.speed*100);
 B.innerHTML=`<p class="small">${R.t.title?`From your take of ${RFE(R.t.title.slice(0,60))}. `:''}Spot ${R.k+1} of ${R.spots.length}: ${RFE(barsW(s.b0,s.b1))}.</p>
 ${strip(s)}<p class="rfplan">${RFE(spotHeard(s))}</p><p>${RFE(spotTry(s))}</p>
 <div class="rfrow" role="group" aria-label="How to practise"><button type="button" data-rf="mode:tap" aria-pressed="${RS.mode==='tap'}">👏 Tap it</button><button type="button" data-rf="mode:play" aria-pressed="${RS.mode==='play'}">🎙 Play it</button>
 <label class="small"><input type="checkbox" data-rf="guide"${RS.guide?' checked':''}> Play the notes with me</label></div>
 <div class="cxact"><button type="button" data-rf="hear"${r?' disabled':''}>▶ Hear it at ${pct}%</button><button type="button" class="primary" data-rf="${r?'stop':'go'}">${r?'■ Stop':`Start at ${pct}% speed`}</button>
 ${R.spots.length>1?`<button type="button" data-rf="prev"${R.k?'':' disabled'}>Previous spot</button><button type="button" data-rf="next"${R.k<R.spots.length-1?'':' disabled'}>Next spot</button>`:''}</div>
 ${RS.mode==='tap'?`<button type="button" class="rfpad" id="rfpad" data-rf="tap"${r&&!r.only?'':' disabled'} aria-label="Tap pad: tap once for each note">Tap here or press Space, once for each note</button>`:''}
 <p class="rflive" id="rflive" aria-live="polite">${r?(r.only?'Listen: the click counts in, then the notes play.':'The click counts in four, then go.'):''}</p>${MIC.msg?`<p class="jmwarn">${RFE(MIC.msg)}</p>`:''}${R.msg?`<p>${RFE(R.msg)}</p>`:''}
 ${R.res?`<div class="rfres ${R.res.ok?'ok':''}"><p class="rfbig">${R.res.full?'✓ That spot is with the beat at full speed.':R.res.ok?`✓ Good: next time at ${pct}% speed.`:'Not yet: try it again at the same speed.'}</p><p>${RFE(resWords(R.res))}</p>${R.res.full?`<p class="small">${R.k<R.spots.length-1?'Move on to the next spot, then ':''}play the whole piece with the metronome to keep the feel.</p>`:''}</div>`:''}
 <details class="jmdet"><summary>How it listens</summary><p class="small">Tapping needs no microphone: each tap counts as a note start. Playing uses the microphone to hear where each note starts (a jump in loudness, or a change of note on a slurred passage). The coach allows for the delay of your speakers and microphone, using the loop timing from the Jam room or Remote lessons if you have measured it. A note counts as with the beat when it is within half of your level’s timing window, a little closer than the marking asks. Nothing is recorded.</p></details>`}
document.head.insertAdjacentHTML('beforeend',`<style id="rfstyle">#rfpanel{z-index:58}#rfpanel button{min-height:40px}#rfpanel button.primary{background:var(--ink);color:var(--card)}
.rfsvg{width:100%;max-width:640px;height:auto;border:1px solid var(--line);border-radius:10px;background:var(--card)}.rfbeat{stroke:var(--line);stroke-width:1}.rfbar{stroke:var(--mute);stroke-width:2}.rfwr{stroke:var(--mute);stroke-width:1.5}.rflab{font:11px Inter,system-ui,sans-serif;fill:var(--mute)}
.rfok{fill:#2fbf5b;background:#2fbf5b}.rfearly{fill:#e0662a;background:#e0662a}.rflate{fill:#3b7dd8;background:#3b7dd8}.rfmiss{fill:none;stroke:var(--mute);stroke-width:1.5;border:1.5px solid var(--mute)}
.rfkey{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center}.rfd{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:3px;vertical-align:middle}
.rfplan{font:600 16px/1.4 Inter,system-ui,sans-serif;margin:8px 0}.rfrow{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0}.rfrow [aria-pressed=true]{background:var(--ink);color:var(--card)}
.rfpad{display:block;width:100%;min-height:96px!important;margin:8px 0;border:2px dashed var(--line);border-radius:14px;background:var(--card);font:600 16px Inter,system-ui,sans-serif;touch-action:manipulation}.rfpad.hit{background:#1f8f84;color:#fff}
.rflive{font-weight:600;min-height:1.3em}.rfres{border:1px solid var(--line);border-left:5px solid #e0662a;border-radius:12px;padding:8px 12px;margin:8px 0;background:var(--card)}.rfres.ok{border-left-color:#2fbf5b}.rfbig{font:600 17px/1.35 Inter,system-ui,sans-serif;margin:2px 0}</style>`);
document.body.insertAdjacentHTML('beforeend',`<aside class="cpanel" id="rfpanel" hidden aria-label="Rhythm feel coach"><div class="cphead"><h2 style="margin:0">Rhythm feel coach</h2><button type="button" id="rfX" aria-label="Close the rhythm feel coach">✕</button></div><div class="cpin" id="rfbody"></div></aside>`);
const RB={back:null};
function open(){const Pn=RF$('rfpanel');if(Pn.hidden)RB.back=document.activeElement;Pn.hidden=false;load();draw();RF$('rfX').focus()}
function close(){stopRun(true);RF$('rfpanel').hidden=true;const b=RB.back;RB.back=null;if(b&&b.isConnected&&b.focus)b.focus()}
RF$('rfX').addEventListener('click',close);
RF$('rfpanel').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}});
/* Space taps while a tapping pass runs (and doesn't start the piece's playback) */
window.addEventListener('keydown',e=>{if(e.code!=='Space'&&e.key!==' ')return;const r=R.run;if(!r||r.only||RS.mode!=='tap'||RF$('rfpanel').hidden)return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)tap()},true);
RF$('rfpanel').addEventListener('pointerdown',e=>{if(e.target.closest('#rfpad')){e.preventDefault();tap()}});
RF$('rfpanel').addEventListener('click',e=>{const b=e.target.closest('[data-rf]');if(!b)return;const a=b.dataset.rf;
 if(a==='tap')return;
 if(a.startsWith('mode:')){RS.mode=a.slice(5);rfSave();stopRun(true);R.res=null;draw()}
 else if(a==='guide'){RS.guide=b.checked;rfSave()}
 else if(a==='hear')startRun(true);else if(a==='go')startRun(false);else if(a==='stop')stopRun();
 else if(a==='prev'&&R.k>0){stopRun(true);R.k--;R.res=null;R.speed=.7;draw()}else if(a==='next'&&R.k<R.spots.length-1){stopRun(true);R.k++;R.res=null;R.speed=.7;draw()}});
const menu=o=>(window.SCMenuQueue=window.SCMenuQueue||[]).push(['add',o]);
menu({menu:'Tools',id:'cx-rhythm',label:'Rhythm feel coach: practise the bars that rushed or dragged…',run:()=>open(),group:'Practice tools',order:63,keywords:'rhythm timing rushing dragging pulse beat tempo feel count subdivide tap clap metronome take feedback'});
function openBars(b0,b1){open();if(!R.t)return;b1=b1==null?b0:b1;let k=R.spots.findIndex(s=>s.b0===b0&&s.b1===b1);
 if(k<0){const N=notesTimed(),ns=N.filter(n=>n.bar>=b0&&n.bar<=b1),tm=ns.filter(n=>n.dt!=null),tol=tolMs();
  if(ns.length<2){R.msg=`${cap1(barsW(b0,b1))} isn’t in this take. Open the piece your teacher named and play a Marked play-through.`;draw();return}
  const dts=tm.map(n=>n.dt),bias=dts.length?meanA(dts):0,spr=dts.length?sdA(dts):0,early=dts.filter(x=>x<-tol*.5).length/Math.max(1,dts.length),late=dts.filter(x=>x>tol*.5).length/Math.max(1,dts.length);
  const kind=bias<=-tol*.4&&early>=.5?'rush':bias>=tol*.4&&late>=.5?'drag':spr>=tol*.6?'uneven':'set';
  R.spots.push({b0,b1,kind,bias,spr,score:0,idx:ns.map(n=>n.i),aft:[]});k=R.spots.length-1}
 stopRun(true);R.k=k;R.res=null;R.speed=.7;R.msg='';draw()}
const cap1=s=>s?s[0].toUpperCase()+s.slice(1):s;
function openAt(k){open();if(R.spots[k]){stopRun(true);R.k=k;R.res=null;R.speed=.7;draw()}}
window.SCRhythm={open,close,openAt,openBars,_t:{R,RS,load,plan,match,finish,tick,tap,startRun,stopRun,spotHeard,spotTry,resWords,valW,lenW,cur}};
})();
/* ---- end rhythm feel coach ---- */
