/* ===================== Vibrato coach (creative round 39; take feedback round 40) =====================
   Tools › Vibrato coach: a step-by-step vibrato lesson that listens. 1 In tune first (a straight note), 2 Waves to the click (2, 3 or 4
   waves per click at 60, with a soft click), 3 Free vibrato (5 to 7 waves a second, even, the right width), 4 In your piece (the long
   notes to use it on). It listens with its own mic and pitch tracker (25 ms frames, the newest 2048 samples so a wave isn't smeared)
   and measures waves per second, width (cents, top to bottom), how even they are, and where the wave sits against the note: on the
   bowed strings and the winds the top of each wave is the note; on guitar the bend starts from the note, so the bottom is.
   The Workshop's vibrato check (Workshop › Extras) stays as it is; this coach links to the vibrato guide and the Workshop.
   localStorage sc-vib {done:{beat2,beat3,beat4,free}}. window.SCVibrato (V.inject/V.now test hooks). */
(()=>{ /* its own function scope */
const VB$=id=>document.getElementById(id),VBE=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const VKEY='sc-vib',VD=(()=>{try{const o=JSON.parse(localStorage.getItem(VKEY)||'{}');return{done:o&&o.done&&typeof o.done==='object'?o.done:{}}}catch(_){return{done:{}}}})();
const vdSave=()=>{try{localStorage.setItem(VKEY,JSON.stringify(VD))}catch(_){}};
const V={stage:'tune',per:2,bpm:60,on:false,tm:0,fr:[],t0:0,lastOn:0,res:null,msg:'',inject:null,now:null,clk:0};
const MIC={on:false,stream:null,ctx:null,an:null,tb:null,msg:''};
const fam=()=>{try{return inst.wind?'wind':inst.bowed?'bowed':'plucked'}catch(_){return'bowed'}};
const SK=()=>{try{return window.SCStrict?SCStrict.k():1}catch(_){return 1}};
const med=a=>{const v=a.filter(x=>x!=null&&isFinite(x)).sort((x,y)=>x-y);return v.length?v[v.length>>1]:null};
const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
const sd=a=>{const m=mean(a);return a.length>1?Math.sqrt(a.reduce((s,x)=>s+(x-m)*(x-m),0)/(a.length-1)):0};
const NN=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];const mName=m=>NN[((Math.round(m)%12)+12)%12]+(Math.floor(Math.round(m)/12)-1);
const now=()=>V.now?V.now():performance.now();
const toM=f=>69+12*Math.log2(f/440);
/* ---- listening ---- */
async function micOn(){if(MIC.on||V.inject)return true;try{MIC.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false},video:false});
  const AC=window.AudioContext||window.webkitAudioContext;MIC.ctx=new AC();try{await MIC.ctx.resume()}catch(_){}const src=MIC.ctx.createMediaStreamSource(MIC.stream);MIC.an=MIC.ctx.createAnalyser();MIC.an.fftSize=2048;src.connect(MIC.an);MIC.tb=new Float32Array(MIC.an.fftSize);MIC.on=true;MIC.msg='';return true}
 catch(_){MIC.msg='The coach couldn’t use the microphone. Allow it in the browser, then press Play again.';return false}}
function micOff(){try{if(MIC.stream)MIC.stream.getTracks().forEach(t=>t.stop());if(MIC.ctx)MIC.ctx.close()}catch(_){}Object.assign(MIC,{on:false,stream:null,ctx:null,an:null})}
const DF={d:null};
function pitchOf(x,sr){const N=x.length,tMin=Math.floor(sr/1100),tMax=Math.min(Math.floor(sr/45),N>>1),W=N-tMax;if(W<256)return null;
 const d=DF.d&&DF.d.length>=tMax+2?DF.d:(DF.d=new Float64Array(tMax+2));let run=0;d[0]=1;
 for(let t=1;t<=tMax;t++){let s=0;for(let j=0;j<W;j+=2){const v=x[j]-x[j+t];s+=v*v}run+=s;d[t]=run>0?s*t/run:1}
 let best=-1;for(let t=tMin;t<=tMax;t++)if(d[t]<.15){while(t+1<=tMax&&d[t+1]<d[t])t++;best=t;break}if(best<0)return null;
 const a=d[best-1],b=d[best],c=d[best+1]||b,den=a-2*b+c,sh=den>0?(a-c)/(2*den):0;return sr/(best+sh)}
function frame(){if(V.inject)return V.inject();if(!MIC.on||!MIC.an)return null;try{MIC.an.getFloatTimeDomainData(MIC.tb);let e=0;for(let i=0;i<MIC.tb.length;i++)e+=MIC.tb[i]*MIC.tb[i];const db=10*Math.log10(e/MIC.tb.length+1e-12);
  return{db,f:db>-50?pitchOf(MIC.tb,MIC.ctx.sampleRate):null}}catch(_){return null}}
let AC=null;
function click(t){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=1500;o.connect(g);g.connect(AC.destination);const w=AC.currentTime+(t||0);g.gain.setValueAtTime(.12,w);g.gain.exponentialRampToValueAtTime(.001,w+.04);o.start(w);o.stop(w+.05)}catch(_){}}
async function listen(){if(!(await micOn())){draw();return}Object.assign(V,{on:true,fr:[],t0:0,lastOn:0,res:null,msg:'',clk:0});clearInterval(V.tm);V.tm=setInterval(tick,25);draw()}
function stop(){V.on=false;clearInterval(V.tm);V.tm=0;micOff();draw()}
const maxS=()=>V.stage==='beat'?8000:6000;
function tick(){if(!V.on)return;const t=now();
 if(V.stage==='beat'){const per=60000/V.bpm,k=Math.floor((t-(V.t0||t))/per);if(V.t0&&k>=V.clk){V.clk=k+1;if(!V.inject)click(0)}}
 const F=frame();if(!F)return;if(!V.t0){if(F.db>=-45){V.t0=t;V.lastOn=t}else return}
 if(F.db>=-52)V.lastOn=t;V.fr.push({t:(t-V.t0)/1000,db:F.db,m:F.f?toM(F.f):null});
 const el=VB$('vblive');if(el)el.textContent=`Listening… ${((t-V.t0)/1000).toFixed(1)} s`;
 if(t-V.lastOn>600||t-V.t0>maxS())finish()}
/* ---- measuring the wave ---- */
function analyse(fr){const P=fr.filter(f=>f.m!=null&&f.t>=.3);if(P.length<16)return null;const end=P[P.length-1].t;const Q=P.filter(f=>f.t<=end-.15);if(Q.length<16)return null;
 const centre=med(Q.map(f=>f.m)),note=Math.round(centre),c=Q.map(f=>(f.m-centre)*100),t=Q.map(f=>f.t);
 if(c.some(x=>Math.abs(x)>150))return{bad:true,dur:end};
 const s=c.map((_,i)=>mean(c.slice(Math.max(0,i-1),i+2)));/* 3-frame smoothing */
 const tr=s.map((_,i)=>{let a=0,n=0;for(let j=0;j<s.length;j++)if(Math.abs(t[j]-t[i])<=.2){a+=s[j];n++}return a/n});/* slow drift over 0.4 s */
 const d=s.map((x,i)=>x-tr[i]),dr=c.map((x,i)=>x-tr[i]);
 /* the smoothing finds the tops and bottoms; the wave's size is read from the unsmoothed pitch at each one (±1 frame), so smoothing doesn't shrink it */
 const at=(i,up)=>{let b=i;for(let j=Math.max(0,i-1);j<=Math.min(dr.length-1,i+1);j++)if(up?dr[j]>dr[b]:dr[j]<dr[b])b=j;return b};
 const ex=(i,k)=>{const j=at(i,k==='p');return{k,v:dr[j],a:c[j],t:t[j]}};
 /* tops and bottoms with 4 cents of hysteresis, so small wiggles don't count as waves */
 const E=[];let dir=0,mx=d[0],mxi=0,mn=d[0],mni=0;
 for(let i=1;i<d.length;i++){const v=d[i];if(v>mx){mx=v;mxi=i}if(v<mn){mn=v;mni=i}
  if(dir>=0&&mx-v>=4){E.push(ex(mxi,'p'));dir=-1;mn=v;mni=i}
  else if(dir<=0&&v-mn>=4){E.push(ex(mni,'t'));dir=1;mx=v;mxi=i}}
 const pk=E.filter(e=>e.k==='p'),tg=E.filter(e=>e.k==='t');
 const widths=[];for(let j=1;j<E.length;j++)widths.push(Math.abs(E[j].v-E[j-1].v));
 const per=[];for(let j=1;j<pk.length;j++)per.push(pk[j].t-pk[j-1].t);
 const rate=per.length?1/mean(per):0,width=widths.length?med(widths):0,sdC=sd(c);
 const top=pk.length?med(pk.map(e=>e.a))+(centre-note)*100:null,bot=tg.length?med(tg.map(e=>e.a))+(centre-note)*100:null;
 return{dur:end,note,centre:Math.round((centre-note)*100),rate:Math.round(rate*10)/10,width:Math.round(width),waves:pk.length,cvR:per.length>2?sd(per)/mean(per):0,cvW:widths.length>2?sd(widths)/mean(widths):0,top:top==null?null:Math.round(top),bot:bot==null?null:Math.round(bot),sd:Math.round(sdC)}}
const isVib=r=>r&&!r.bad&&r.waves>=3&&r.width>=8;
/* ---- judging each step ---- */
function judge(stage,r){const k=SK(),F=fam(),out={ok:false,lines:[]};const L=out.lines;
 if(!r){L.push('That was too short to measure. Hold one note for at least two seconds, then stop.');return out}
 if(r.bad){L.push('The pitch moved too far: play one note and stay on it.');return out}
 const ev=r.cvR<=.3/k&&r.cvW<=.4/k,ref=F==='plucked'?r.bot:r.top;
 if(stage==='tune'){const steady=!isVib(r)&&r.sd<=8/k,tuned=Math.abs(r.centre)<=12/k;out.ok=steady&&tuned;
  L.push(steady?`✓ Steady: the ${mName(r.note)} stayed on one pitch.`:`The pitch wavered by about ${Math.max(r.width,r.sd*2)} cents. Play the note straight first, with no vibrato.`);
  L.push(tuned?`✓ In tune (${r.centre>0?'+':''}${r.centre} cents).`:`It sat ${Math.abs(r.centre)} cents ${r.centre>0?'sharp':'flat'}. Tune it to the drone before adding vibrato.`);return out}
 if(!isVib(r)){L.push('No wave yet: the pitch stayed steady. Start slowly, one wave per click, and let the finger roll.');return out}
 if(stage==='beat'){const want=V.per*V.bpm/60,near=Math.abs(r.rate-want)<=want*.2/k;out.ok=near&&ev;
  L.push(near?`✓ ${r.rate} waves a second: right on ${V.per} per click.`:`${r.rate} waves a second; ${V.per} per click is ${want}. ${r.rate>want?'Slow down and count each wave with the click.':'Make each wave a little quicker.'}`);
  L.push(ev?'✓ The waves were even.':'The waves weren’t even yet: keep the same size and speed for every wave.');return out}
 /* free vibrato */
 const rOk=r.rate>=4.5&&r.rate<=7.5,wLo=F==='bass'?20:12,wOk=r.width>=wLo&&r.width<=70,refOk=ref==null||(F==='plucked'?(ref>=-15/k&&ref<=10/k):(ref>=-15/k&&ref<=12/k));
 L.push(rOk?`✓ ${r.rate} waves a second, a singing speed.`:r.rate<4.5?`${r.rate} waves a second is slow. Speed up gradually towards 5 or 6, with the metronome.`:`${r.rate} waves a second is fast and tight. Loosen the thumb and slow down.`);
 L.push(wOk?`✓ ${r.width} cents wide.`:r.width>70?`${r.width} cents is very wide. Roll a little less for a sweeter sound.`:`${r.width} cents is very narrow. Let the finger roll a little further.`);
 L.push(ev?'✓ Even waves.':'The waves changed in size or speed. Keep them the same, as if counting.');
 if(ref!=null)L.push(refOk?(F==='plucked'?'✓ Each bend started from the note.':'✓ The top of each wave was the note in tune.'):F==='plucked'?(ref>0?`The bottom of the wave sat ${ref} cents sharp, so the note sounds sharp. Start each bend from the note.`:`The bottom of the wave sat ${-ref} cents flat. Fret the note in tune before you bend.`):ref>0?`The wave went ${ref} cents above the note. Start each wave from the note and roll back, so the top is in tune.`:`The whole wave sat below the note (top ${-ref} cents flat), so it sounds flat. Place the finger in tune, then roll back from it.`);
 out.ok=rOk&&wOk&&ev&&refOk;return out}
function finish(){V.on=false;clearInterval(V.tm);V.tm=0;micOff();const end=V.lastOn&&V.t0?(V.lastOn-V.t0)/1000:0;
 if(end<1.2){V.res=null;V.msg='That was too short to measure. Hold one note for at least two seconds, then stop.';draw();return}
 const r=analyse(V.fr),j=judge(V.stage,r);V.res={r,j};
 if(j.ok){const key=V.stage==='beat'?'beat'+V.per:V.stage;VD.done[key]=true;vdSave();try{document.dispatchEvent(new CustomEvent('sc-coach-done',{detail:{tool:'vib',stage:V.stage,per:V.stage==='beat'?V.per:undefined}}))}catch(_){}}
 draw()}
/* ---- the piece's long notes ---- */
function longNotes(){const out=[];try{for(let i=0;i<events.length;i++){const c=sol[i];if(!c||c.ms.length!==1||c.allOpen)continue;const d=events[i].d||0;if(d>=1.5)out.push({i,d,bar:barOf(i),nm:nName(i)})}}catch(_){}
 return out.sort((a,b)=>b.d-a.d).slice(0,6).sort((a,b)=>a.i-b.i)}
/* ---- round 40: vibrato on the long notes of a take ----
   Each long note in the take's own recording (sounding 0.8 s or more, one written pitch) is tracked 100 times a second with a search
   near its written pitch, then measured like the coach's free step: waves a second, width, evenness, and where the wave sits against
   the written note (top for bowed strings, bottom for guitar; winds aren't judged on that). A straight note is only described, never
   marked as wrong. Results are kept per take object. */
const TV=new WeakMap();
function trackNote(x,sr,a,b,f0){const dec=f0<150?4:f0<300?2:1,R=sr/dec,i0=Math.max(0,Math.floor(a*sr)),i1=Math.min(x.length,Math.floor(b*sr));if(i1-i0<sr*.5)return[];
 const n=Math.floor((i1-i0)/dec),y=new Float32Array(n);for(let k=0;k<n;k++){let s=0;for(let j=0;j<dec;j++)s+=x[i0+k*dec+j]||0;y[k]=s/dec}
 const lo=R/(f0*Math.pow(2,2/12)),hi=R/(f0*Math.pow(2,-2/12)),tMin=Math.max(2,Math.floor(lo)),tMax=Math.ceil(hi)+1,W=Math.max(Math.round(R*.03),3*tMax),hop=Math.round(R*.01),out=[];
 for(let st=0;st+W+tMax<n;st+=hop){let e=0;for(let j=0;j<W;j++)e+=y[st+j]*y[st+j];if(e<1e-7*W){out.push({t:st/R,m:null});continue}
  let best=-1,bv=-2,vals=[];for(let tau=tMin;tau<=tMax;tau++){let c=0,e2=0;for(let j=0;j<W;j++){c+=y[st+j]*y[st+j+tau];e2+=y[st+j+tau]*y[st+j+tau]}const v=c/Math.sqrt(e*e2+1e-12);vals.push(v);if(v>bv){bv=v;best=tau}}
  if(bv<.6||best<=tMin||best>=tMax){out.push({t:st/R,m:null});continue}
  const k=best-tMin,l=vals[k-1],c0=vals[k],r=vals[k+1],den=l-2*c0+r,sh=den?.5*(l-r)/den:0,f=R/(best+Math.max(-.5,Math.min(.5,sh)));
  out.push({t:st/R,m:69+12*Math.log2(f/440)})}
 return out}
function takeNotes(t){if(!t||!t.x||!t.sr||!t.wins||!t.ana||!t.ana.notes)return null;if(TV.has(t))return TV.get(t);const out=[];
 try{const cand=t.wins.filter(w=>w&&w.f0&&(w.end-w.start)>=.8&&t.ana.notes[w.i]&&!t.ana.notes[w.i].silent).sort((p,q)=>(q.end-q.start)-(p.end-p.start)).slice(0,8).sort((p,q)=>p.i-q.i);
  for(const w of cand){const fr=trackNote(t.x,t.sr,w.start,w.end,w.f0),wm=69+12*Math.log2(w.f0/440),r=analyse(fr);if(!r||r.bad)continue;
   const sh=Math.round(r.note-wm)*100;['centre','top','bot'].forEach(k=>{if(r[k]!=null)r[k]+=sh});out.push({i:w.i,bar:t.bars?t.bars[w.i]:null,nm:t.names?t.names[w.i]:'',dur:Math.round((w.end-w.start)*10)/10,a:w.start,b:w.end,r,fr})}}catch(e){}
 TV.set(t,out);return out}
/* one note's words, in musical language */
function noteVerdict(o,F){const r=o.r,k=SK();if(!isVib(r))return{kind:'straight',ok:true,txt:'a straight note, no vibrato'};
 const ev=r.cvR<=.3/k&&r.cvW<=.4/k,wLo=F==='bass'?20:12,ref=F==='plucked'?r.bot:F==='wind'?null:r.top,num=`${r.rate} a second, ${r.width} cents`;
 const issues=[];if(r.rate>7.5)issues.push(['fast','fast and tight: let it relax and slow a little']);else if(r.rate<4.5)issues.push(['slow','slow, so it sounds like a wobble: let the waves move a little quicker']);
 if(r.width>70)issues.push(['wide','very wide: roll a little less for a sweeter sound']);else if(r.width<wLo&&!issues.length)issues.push(['narrow','very narrow: let it roll a little further']);
 if(!ev)issues.push(['uneven','uneven: keep every wave the same size and speed']);
 if(ref!=null){if(F==='plucked'?ref>10/k:ref>12/k)issues.push(['above',F==='plucked'?'the bends started sharp of the note, so it sounds sharp':'the waves went above the note, so it sounds sharp: keep the top of each wave on the note']);
  else if(F!=='plucked'&&ref<-25/k)issues.push(['below','the whole wave sat under the note, so it sounds flat: start each wave from the note in tune'])}
 return issues.length?{kind:issues[0][0],ok:false,txt:`${issues.map(x=>x[1]).join('; ')} (${num})`}:{kind:'good',ok:true,txt:`a warm, even vibrato (${num})`}}
function fromTake(t){const L=takeNotes(t);if(!L)return null;const F=fam();return L.map(o=>Object.assign({},o,{v:noteVerdict(o,F)}))}
function takeSum(L){const g=L.filter(o=>o.v.kind==='good').length,s=L.filter(o=>o.v.kind==='straight').length,b=L.length-g-s,P=[];
 if(g)P.push(`${g} sang with an even vibrato`);if(b)P.push(`${b} to work on`);if(s)P.push(`${s} straight`);return`${L.length} long ${L.length===1?'note':'notes'}: ${P.join(', ')}.`}
function fbHtml(t){try{const L=fromTake(t);if(!L||!L.length)return'';const bad=L.filter(o=>!o.v.ok);
 return`<details class="cofbm cofbvib"${bad.length?' open':''}><summary>Vibrato on the long notes (${L.length})</summary><p class="small">${VBE(takeSum(L))}</p><ul class="vbtake">${L.map(o=>`<li>${o.v.ok?(o.v.kind==='good'?'✓ ':''):''}<b>Bar ${VBE(o.bar)}, ${VBE(o.nm)}:</b> ${VBE(o.v.txt)}. <button type="button" data-go="${o.i}">Show it</button></li>`).join('')}</ul><p class="cofbact"><button type="button" data-fbtool="cx-vib">${bad.length?'Practise vibrato in the vibrato coach':'Open the vibrato coach'}</button></p></details>`}catch(_){return''}}
const lastTake=()=>{try{const T=window.__scFBTake&&window.__scFBTake.t;return T&&T.piece===pieceKey()?T:null}catch(_){return null}};
/* ---- drawing ---- */
const STAGES=[['tune','1. In tune first'],['beat','2. Waves to the click'],['free','3. Free vibrato'],['piece','4. In your piece']];
function how(){const F=fam(),id=(()=>{try{return inst.id}catch(_){return''}})();
 if(F==='plucked')return'On guitar, vibrato is a small, even bend: the fingertip pushes the string a little across the fret and lets it back, so the pitch rises from the note and returns.';
 if(F==='wind')return id==='trumpet'?'On trumpet, a gentle rocking of the right hand on the valves, or a small movement of the jaw, makes the pitch wave just below the note and back.':'On sax, the jaw moves gently down and up, like saying “wah-wah” without the lips moving, so the pitch dips just below the note and returns.';
 if(id==='cello'||id==='bass')return`On ${id==='bass'?'double bass':'cello'}, the forearm rolls the finger on the string, like turning a door handle, so the pitch dips below the note and comes back to it.`;
 return'On violin and viola, the finger rocks from the note back towards the scroll and returns, so the pitch dips below the note and comes back to it. The top of each wave is the note.'}
function stageHtml(){const done=VD.done;
 if(V.stage==='tune')return`<h3 class="phh">Step 1: in tune first</h3><p>Choose a comfortable note with the ${fam()==='wind'?'air':'finger'} you use most, often ${fam()==='plucked'?'finger 2 or 3 on the G string':fam()==='wind'?'a middle note':'finger 2 or 3'}. Play it straight, with no vibrato, for about three seconds. Vibrato only works on a note that is already in tune.</p>`;
 if(V.stage==='beat'){const want=V.per*V.bpm/60;return`<h3 class="phh">Step 2: waves to the click</h3><p>The click is at ${V.bpm}. Make ${V.per} waves for every click (${want} a second): slow, wide and even, counting each wave. When ${V.per} is easy, move on.</p>
  <div class="shlist" role="group" aria-label="Waves per click">${[2,3,4].map(n=>`<button type="button" data-vb="per:${n}" aria-pressed="${V.per===n}">${done['beat'+n]?'✓ ':''}${n} per click</button>`).join('')}</div>`}
 if(V.stage==='free')return`<h3 class="phh">Step 3: free vibrato</h3>${V.focus&&V.focus.nm?`<p class="vbfocus"><b>Your practice plan: use the ${VBE(V.focus.nm)}${V.focus.bar!=null?` from bar ${VBE(V.focus.bar)}`:''}.</b> Hold it and make the waves even, then play the bar with it.</p>`:''}<p>Now let the waves flow without the click, at a singing speed of about 5 to 7 a second. Keep every wave the same size, and keep the ${fam()==='bowed'?'bow':fam()==='wind'?'air':'note'} moving steadily underneath.</p>`;
 const L=longNotes();return`<h3 class="phh">Step 4: in your piece</h3><p>Use vibrato on the long, singing notes first. Fast notes usually stay straight.</p>
  ${L.length?`<ul class="vblist">${L.map(x=>`<li><span>Bar ${x.bar}: ${VBE(x.nm)}</span> <button type="button" data-vb="go:${x.i}">Show it</button></li>`).join('')}</ul>`:'<p class="small">This piece has no long notes. Try a slow piece, or a slow scale with four beats on each note.</p>'}
  ${(()=>{const T=lastTake(),R=T&&fromTake(T);if(!T)return'<p class="small">Record a marked play-through of this piece, and the coach will say how the vibrato went on each long note.</p>';if(!R)return'<p class="small">The last take of this piece has no recording kept, so its vibrato can’t be measured. Record it again.</p>';if(!R.length)return'<p class="small">In your last take, no long note was clear enough to measure.</p>';
   return`<h3 class="phh">From your last take</h3><p class="small">${VBE(takeSum(R))}</p><ul class="vblist vbtake">${R.map(o=>`<li><span>${o.v.ok&&o.v.kind==='good'?'✓ ':''}<b>Bar ${VBE(o.bar)}, ${VBE(o.nm)}:</b> ${VBE(o.v.txt)}.</span> <button type="button" data-vb="go:${o.i}">Show it</button></li>`).join('')}</ul>${R.some(o=>!o.v.ok)?'<p class="small">Go back to step 3 for a few slow, even waves, then try that note again in the piece.</p>':''}`})()}`}
function chart(fr){const P=fr.filter(f=>f.m!=null&&f.t>=.3);if(P.length<8)return'';const cen=med(P.map(f=>f.m)),W=520,H=110,t0=P[0].t,t1=P[P.length-1].t||1;
 const x=t=>12+(t-t0)/Math.max(.1,t1-t0)*(W-24),y=m=>H/2-Math.max(-1,Math.min(1,(m-cen)*100/80))*(H/2-10);
 return`<svg class="vbsvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Your pitch over time: the wave of the vibrato"><line x1="12" x2="${W-12}" y1="${(H/2).toFixed(1)}" y2="${(H/2).toFixed(1)}" class="phax"/><polyline class="phat" fill="none" points="${P.map(f=>`${x(f.t).toFixed(1)},${y(f.m).toFixed(1)}`).join(' ')}"/></svg>`}
function draw(){const B=VB$('vbbody');if(!B||VB$('vbpanel').hidden)return;const R=V.res,done=VD.done;
 B.innerHTML=`<p class="small">${VBE(how())}</p>
 <div class="phtabs" role="tablist">${STAGES.map(([k,w])=>`<button type="button" role="tab" data-vb="st:${k}" aria-selected="${V.stage===k}">${(k==='beat'?done.beat2||done.beat3||done.beat4:done[k])?'✓ ':''}${w}</button>`).join('')}</div>
 <div class="shcard">${stageHtml()}
 ${V.stage!=='piece'?`<div class="cxact"><button type="button" class="primary" data-vb="${V.on?'stop':'listen'}">${V.on?'■ Stop':'🎙 Play'}</button>${window.SCLongTone&&fam()==='wind'?'<button type="button" data-vb="ltc">Long-tone coach</button>':''}</div>
 <p class="phlive" id="vblive" aria-live="polite">${V.on?'Listening: hold the note, then stop.':''}</p>${MIC.msg?`<p class="jmwarn">${VBE(MIC.msg)}</p>`:''}${V.msg?`<p>${VBE(V.msg)}</p>`:''}
 ${R?`${chart(V.fr)}<div class="phres ${R.j.ok?'ok':''}">${R.j.ok?`<p class="phbig">✓ ${V.stage==='tune'?'Ready for vibrato.':V.stage==='beat'?`${V.per} per click done.`:'That’s a singing vibrato.'}</p>`:''}<ul class="crlist">${R.j.lines.map(l=>`<li>${VBE(l)}</li>`).join('')}</ul>${R.r&&!R.r.bad&&V.stage!=='tune'?`<p class="small">Measured: ${R.r.rate} waves a second, ${R.r.width} cents wide, on ${VBE(mName(R.r.note))}.</p>`:''}</div>
  ${R.j.ok?`<div class="cxact">${V.stage==='tune'?'<button type="button" data-vb="st:beat">Next: waves to the click</button>':V.stage==='beat'&&V.per<4?`<button type="button" data-vb="per:${V.per+1}">Next: ${V.per+1} per click</button>`:V.stage==='beat'?'<button type="button" data-vb="st:free">Next: free vibrato</button>':'<button type="button" data-vb="st:piece">Next: use it in your piece</button>'}</div>`:''}`:''}`:''}
 </div>
 <div class="cxact">${window.SCGuides?'<button type="button" data-vb="guide">Read the vibrato guide</button>':''}<button type="button" data-vb="ws">Workshop vibrato check</button></div>
 <details class="jmdet"><summary>How the coach listens</summary><p class="small">It follows the pitch 40 times a second and counts the waves, measures their width from top to bottom in cents (100 cents is a semitone), checks that each wave is about the same, and compares the ${fam()==='plucked'?'bottom':'top'} of the waves with the note. Most players use about 5 to 7 waves a second and 20 to 50 cents. Nothing is recorded.</p></details>`}
document.head.insertAdjacentHTML('beforeend',`<style id="vbstyle">.vbtake button{white-space:nowrap;flex:none}.cofbvib .vbtake{padding-left:1.1em}.cofbvib .vbtake li{margin:4px 0}.cofbvib .vbtake button{min-height:32px;padding:2px 10px;margin-left:4px}#vbpanel{z-index:58}#vbpanel button{min-height:40px}#vbpanel button.primary{background:var(--ink);color:var(--card)}.vbsvg{width:100%;height:auto;max-height:130px;margin:6px 0}.vblist{list-style:none;padding:0;margin:6px 0;display:grid;gap:6px}.vblist li{display:flex;justify-content:space-between;align-items:center;gap:8px}</style>`);
document.body.insertAdjacentHTML('beforeend',`<aside class="cpanel" id="vbpanel" hidden aria-label="Vibrato coach"><div class="cphead"><h2 style="margin:0">Vibrato coach</h2><button type="button" id="vbX" aria-label="Close the vibrato coach">✕</button></div><div class="cpin" id="vbbody"></div></aside>`);
const VBK={back:null};
/* round 41: the practice plan opens step 3 on one long note from the take */
function openAt(i){let nm='',bar=null;try{nm=nName(i);bar=barOf(i);setCur(i)}catch(_){}V.focus={i,nm,bar};open('free')}
function open(stage){const P=VB$('vbpanel');if(P.hidden)VBK.back=document.activeElement;if(stage)setStage(stage);P.hidden=false;draw();VB$('vbX').focus()}
function close(){stop();VB$('vbpanel').hidden=true;const b=VBK.back;VBK.back=null;if(b&&b.isConnected&&b.focus)b.focus()}
function setStage(s){if(V.on)stop();V.stage=STAGES.some(x=>x[0]===s)?s:'tune';V.res=null;V.msg=''}
VB$('vbX').addEventListener('click',close);
VB$('vbpanel').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}});
VB$('vbpanel').addEventListener('click',e=>{const b=e.target.closest('[data-vb]');if(!b)return;const a=b.dataset.vb;
 if(a.startsWith('st:')){setStage(a.slice(3));draw()}
 else if(a.startsWith('per:')){if(V.on)stop();V.stage='beat';V.per=Math.max(2,Math.min(4,+a.slice(4)));V.res=null;V.msg='';draw()}
 else if(a==='listen')listen();else if(a==='stop')finish();
 else if(a.startsWith('go:')){try{setCur(+a.slice(3))}catch(_){}}
 else if(a==='ltc'){try{SCLongTone.open()}catch(_){}}
 else if(a==='guide'){try{SCGuides.open('vibrato')}catch(_){try{SCGuides.open()}catch(__){}}}
 else if(a==='ws'){try{if(window.SCMenu&&SCMenu.run)SCMenu.run('ws-xtra')}catch(_){}}});
const menu=o=>(window.SCMenuQueue=window.SCMenuQueue||[]).push(['add',o]);
menu({menu:'Tools',id:'cx-vib',label:'Vibrato coach: learn it step by step…',run:()=>open(),group:'Practice tools',order:62.8,keywords:'vibrato wave pitch wobble warm singing tone rate width even arm wrist finger roll jaw'});
window.SCVibrato={open,openAt,close,fbHtml,fromTake,_t:{takeNotes,trackNote,noteVerdict,takeSum,V,VD,analyse,judge,finish,tick,longNotes,setStage,isVib}};
})();
/* ---- end vibrato coach ---- */
