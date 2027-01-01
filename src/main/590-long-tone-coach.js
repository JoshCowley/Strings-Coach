/* ===================== Long-tone coach (creative round 15) =====================
   Tools › Long-tone coach, made for sax and trumpet (any instrument can use "Any note"). The student picks a note (written pitch), a goal
   length and a kind of long tone (steady, swell < >, soft), then holds it. The coach listens with its own analyser and pitch tracker and
   says, in musical words, how long the note lasted, how centred and steady the pitch was, whether it started off-centre or sagged at the
   end, and how even (or how well shaped) the loudness was. A trace shows pitch (cents) and loudness over time. Nothing is recorded.
   localStorage sc-longtone {goal, kind, note, best:{<inst>:<written midi>:seconds}}. window.SCLongTone. */
(()=>{ /* its own function scope: in a plain block, function declarations also land on window (sloppy mode), and overwrote page functions such as spell and micOn */
const LT$=id=>document.getElementById(id),LTE=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LTK='sc-longtone';
const LS=(()=>{try{const o=JSON.parse(localStorage.getItem(LTK)||'{}');return Object.assign({goal:10,kind:'steady',note:{},best:{}},o&&typeof o==='object'?o:{})}catch(_){return{goal:10,kind:'steady',note:{},best:{}}}})();
const ltSave=()=>{try{localStorage.setItem(LTK,JSON.stringify(LS))}catch(_){}};
const instId=()=>{try{return inst.id}catch(_){return'violin'}},isWind=()=>{try{return !!inst.wind}catch(_){return false}},trOf=()=>{try{return inst.wind?(inst.tr||0):0}catch(_){return 0}};
const PCN=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'],nm=m=>PCN[((m%12)+12)%12]+(Math.floor(m/12)-1);
/* written-pitch notes in the comfortable middle register, where long tones usually start */
const NOTES={trumpet:[67,72,64,60,74,62],altosax:[67,69,72,74,65,62]};
const GOALS=[6,10,15,20,30],KINDS=[['steady','Steady, mezzo-forte'],['swell','Swell: crescendo, then diminuendo'],['soft','Soft (piano), and still centred']];
/* ---- listening ---- */
const MIC={on:false,stream:null,ctx:null,an:null,tb:null,msg:''};
const LT={on:false,tm:0,state:'idle',fr:[],t0:0,lastOn:0,res:null,hist:[],live:null,target:null};
async function micOn(){if(MIC.on)return true;try{MIC.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false},video:false});
  const AC=window.AudioContext||window.webkitAudioContext;MIC.ctx=new AC();try{await MIC.ctx.resume()}catch(_){}const src=MIC.ctx.createMediaStreamSource(MIC.stream);MIC.an=MIC.ctx.createAnalyser();MIC.an.fftSize=4096;src.connect(MIC.an);MIC.tb=new Float32Array(MIC.an.fftSize);MIC.on=true;MIC.msg='';return true}
 catch(e){MIC.msg=e&&e.name==='NotAllowedError'?'The microphone wasn’t allowed. Allow it in the browser’s address bar or settings, then press Start again.':'The microphone couldn’t start.';return false}}
function micOff(){if(MIC.stream)MIC.stream.getTracks().forEach(t=>t.stop());try{MIC.ctx&&MIC.ctx.close()}catch(_){}Object.assign(MIC,{on:false,stream:null,ctx:null,an:null})}
/* pitch of one frame: cumulative-mean-normalised difference (YIN), 55–1100 Hz, parabola between samples */
const DF={d:null};
function pitchOf(x,sr){const N=Math.min(x.length,4096),tMin=Math.floor(sr/1100),tMax=Math.min(Math.floor(sr/55),N>>1),W=N-tMax;if(W<256)return null;
 const d=DF.d&&DF.d.length>=tMax+2?DF.d:(DF.d=new Float64Array(tMax+2));let run=0;d[0]=1;
 for(let t=1;t<=tMax;t++){let s=0;for(let j=0;j<W;j+=2){const v=x[j]-x[j+t];s+=v*v}run+=s;d[t]=run>0?s*t/run:1}
 let best=-1;for(let t=tMin;t<=tMax;t++)if(d[t]<.15){while(t+1<=tMax&&d[t+1]<d[t])t++;best=t;break}if(best<0)return null;
 const a=d[best-1],b=d[best],c=d[best+1]||b,den=a-2*b+c,sh=den>0?(a-c)/(2*den):0;return sr/(best+sh)}
function frame(){if(LT.inject)return LT.inject();if(!MIC.on||!MIC.an)return null;try{MIC.an.getFloatTimeDomainData(MIC.tb);let e=0;for(let i=0;i<MIC.tb.length;i++)e+=MIC.tb[i]*MIC.tb[i];const db=10*Math.log10(e/MIC.tb.length+1e-12);
  return{db,f:db>-50?pitchOf(MIC.tb,MIC.ctx.sampleRate):null}}catch(_){return null}}
const now=()=>LT.now?LT.now():performance.now();
async function start(){const ok=LT.inject?true:await micOn();if(!ok){draw();return}Object.assign(LT,{on:true,state:'wait',fr:[],res:null,live:null});clearInterval(LT.tm);LT.tm=setInterval(tick,100);draw()}
function stop(){LT.on=false;clearInterval(LT.tm);LT.tm=0;if(LT.state==='hold')finish();LT.state='idle';micOff();draw()}
function targetConcert(){const w=curNote();return w==null?null:w-trOf()}
function tick(){if(!LT.on)return;const t=now(),f=frame();if(!f)return;const on=f.db>=-45;
 if(LT.state==='wait'){if(on){LT.state='hold';LT.t0=t;LT.lastOn=t;LT.fr=[];LT.target=targetConcert()}else return}
 if(LT.state==='hold'){if(f.db>=-50)LT.lastOn=t;LT.fr.push({t:(t-LT.t0)/1000,db:f.db,f:f.f});
  if(t-LT.lastOn>350){finish();LT.state='wait';draw();return}liveRead();drawLive()}}
const cents=(f,m)=>1200*Math.log2(f/(440*Math.pow(2,(m-69)/12)));
const med=a=>{if(!a.length)return null;const b=a.slice().sort((x,y)=>x-y);return b[b.length>>1]};
function liveRead(){const fr=LT.fr,last=fr[fr.length-1];if(!last)return;const m=LT.target!=null?LT.target:(()=>{const p=med(fr.filter(x=>x.f).map(x=>x.f));return p?Math.round(69+12*Math.log2(p/440)):null})();
 const rec=fr.slice(-5).filter(x=>x.f).map(x=>cents(x.f,m));LT.live={s:last.t,c:rec.length?med(rec):null,m}}
/* ---- the verdict for one held note ---- */
function centsW(c){const a=Math.abs(c),s=c>0?'sharp':'flat';return a<=5?'in tune':a<=15?`a shade ${s}`:a<=30?s:`very ${s}`}
function analyse(fr,target,kind,goal,fam){const loud=fr.filter(x=>x.db>=-50),end=loud.length?loud[loud.length-1].t:0;const dur=Math.max(0,end);fr=fr.filter(x=>x.t<=end+.05);
 const voiced=fr.filter(x=>x.f);let m=target;if(m==null){const p=med(voiced.map(x=>x.f));m=p?Math.round(69+12*Math.log2(p/440)):null}
 const R={dur,m,goal,kind,lines:[],tips:[],ok:{}};if(m==null||voiced.length<5){R.lines.push(`I heard a sound for ${dur.toFixed(1)} seconds but couldn’t follow its pitch.`);return R}
 const body=voiced.filter(x=>x.t>=.4&&x.t<=dur-.3),C=x=>cents(x.f,m),cb=body.map(C),centre=med(cb.length?cb:voiced.map(C));
 if(Math.abs(centre)>60){const near=Math.round(m+centre/100);R.lines.push(`That note was nearer ${nm(near+trOf())}${isWind()?' (written)':''} than the ${nm(m+trOf())} we aimed for.`);R.wrong=true;return R}
 const dev=cb.length?med(cb.map(v=>Math.abs(v-centre))):0,startC=med(voiced.filter(x=>x.t<.4).map(C)),endC=med(voiced.filter(x=>x.t>dur-1.3&&x.t<=dur-.2).map(C));
 R.centre=centre;R.dev=dev;
 R.lines.push(`Held for ${dur.toFixed(1)} seconds${goal?(dur>=goal?`: goal of ${goal} s reached.`:`: your goal is ${goal}.`):'.'}`);R.ok.len=!goal||dur>=goal;
 R.lines.push(`Pitch: ${centsW(centre)} on average${Math.abs(centre)>5?` (${centre>0?'+':'−'}${Math.round(Math.abs(centre))} cents)`:''}, ${dev<=4?'very steady':dev<=8?'steady':dev<=15?'wavering a little':'wavering'}.`);R.ok.pitch=Math.abs(centre)<=15&&dev<=8;
 if(startC!=null&&Math.abs(startC-centre)>15){R.lines.push(`It started ${startC>centre?'sharp':'flat'} and then settled.`);R.tips.push('Set the embouchure and the air before the note begins, so the first sound is already centred.')}
 if(endC!=null&&dur>2&&endC-centre<-12){R.lines.push('The pitch sagged at the end.');R.tips.push('Keep the air fast and supported to the very end, even as the note gets softer.')}
 else if(endC!=null&&dur>2&&endC-centre>12){R.lines.push('The pitch rose at the end.');R.tips.push(fam==='wind'?'As the air runs out, relax rather than pinch: keep the lips and the corners of the mouth still.':'Keep the weight steady as the note ends.')}
 if(dev>8)R.tips.push(fam==='wind'?`Keep the air speed even, from low in the body, and keep the corners of the mouth still.`:'Keep the bow or touch even all the way through the note.');
 const lb=fr.filter(x=>x.t>=.4&&x.t<=dur-.5).map(x=>x.db),sm=lb.map((v,i)=>{const w=lb.slice(Math.max(0,i-1),i+2);return w.reduce((a,b)=>a+b,0)/w.length});
 if(sm.length>=6){const span=Math.max(...sm)-Math.min(...sm);
  if(kind==='swell'){const pk=sm.indexOf(Math.max(...sm)),pos=pk/(sm.length-1),rise=sm[pk]-Math.min(...sm.slice(0,pk+1)),fall=sm[pk]-Math.min(...sm.slice(pk));
   R.ok.dyn=pos>=.25&&pos<=.75&&rise>=6&&fall>=6;R.lines.push(`Swell: ${Math.round(rise)} dB up and ${Math.round(fall)} dB down, loudest ${pos<.25?'near the start':pos>.75?'near the end':'in the middle'}.`);
   if(!R.ok.dyn)R.tips.push(pos<.25||pos>.75?'Place the loudest point in the middle of the note: grow for half the breath, fade for the other half.':'Make the swell bigger: start softer, grow further, and fade right down.');
   const loud=body.filter((x,i)=>i>=body.length*.35&&i<=body.length*.65).map(C),soft=body.filter((x,i)=>i<body.length*.15||i>body.length*.85).map(C);
   if(loud.length>2&&soft.length>2){const dl=med(loud)-med(soft);if(Math.abs(dl)>10){R.lines.push(`The pitch went ${dl>0?'sharp':'flat'} as it got louder (about ${Math.round(Math.abs(dl))} cents).`);R.tips.push(dl>0?'As you grow louder, open the sound rather than pushing: keep the pitch where it was.':'Support the loud part with faster air so the pitch stays up.')}}}
  else{R.ok.dyn=span<=6;R.lines.push(`Loudness: ${span<=3?'very even':span<=6?'even':`it moved by about ${Math.round(span)} dB`}.`);if(span>6)R.tips.push('Aim for one even dynamic all the way, with no bumps or dips.');
   if(kind==='soft'&&med(lb)>-28)R.tips.push('That was more mezzo-forte than piano: try it softer and keep the pitch centred.')}}
 return R}
function finish(){if(LT.fr.length<5){LT.fr=[];return}const R=analyse(LT.fr,LT.target,LS.kind,LS.goal,isWind()?'wind':'other');LT.res=R;LT.hist.unshift({dur:R.dur,m:R.m,centre:R.centre,dev:R.dev});LT.hist=LT.hist.slice(0,6);
 if(!R.wrong&&R.m!=null){const k=instId()+':'+(R.m+trOf());if(R.dur>(LS.best[k]||0)){LS.best[k]=Math.round(R.dur*10)/10;R.best=true;ltSave()}}LT.fr=LT.fr.slice();LT.last=LT.fr;LT.fr=[]}
/* ---- drawing ---- */
function curNote(){const id=instId(),v=LS.note[id];return v==null?(NOTES[id]?NOTES[id][0]:null):v===-1?null:v}
function noteOpts(){const id=instId(),L=NOTES[id]||[],v=curNote();return L.map(m=>`<option value="${m}"${v===m?' selected':''}>${nm(m)}${isWind()?'':''}</option>`).join('')+`<option value="-1"${v==null?' selected':''}>Any note (the coach finds it)</option>`}
function resHtml(){const R=LT.res;if(!R)return'';const k=R.m!=null?instId()+':'+(R.m+trOf()):'';
 return`<div class="ltcres"><p class="ltcbig">${R.ok.len&&R.ok.pitch&&R.ok.dyn!==false?'✓ ':''}${LTE(R.m!=null?nm(R.m+trOf()):'')}${isWind()&&R.m!=null?' (written)':''}</p>${R.lines.map(l=>`<p>${LTE(l)}</p>`).join('')}
 ${R.tips.length?`<p class="ltctip"><b>Next time:</b> ${LTE(R.tips[0])}</p>`:''}${R.best?'<p class="small">Your longest on this note so far.</p>':k&&LS.best[k]?`<p class="small">Your longest on this note: ${LS.best[k]} s.</p>`:''}</div>`}
function draw(){const B=LT$('ltcbody');if(!B||LT$('ltcpanel').hidden)return;const w=isWind();
 B.innerHTML=`<p class="jmlead">Hold one note as long as a good breath lasts. The coach listens to how long, how centred and how steady it is, and how even the loudness is.${w?'':' Made for sax and trumpet; on other instruments use Any note.'}</p>
 <div class="ltcrow"><label class="jmf">Note${w?' (written)':''}<select id="ltcnote">${noteOpts()}</select></label><button type="button" data-ltc="hear"${curNote()==null?' disabled':''}>▶ Hear it</button>
 <label class="jmf">Goal<select id="ltcgoal">${GOALS.map(g=>`<option value="${g}"${LS.goal===g?' selected':''}>${g} seconds</option>`).join('')}</select></label>
 <label class="jmf">Kind<select id="ltckind">${KINDS.map(([k,n])=>`<option value="${k}"${LS.kind===k?' selected':''}>${n}</option>`).join('')}</select></label></div>
 <div class="ltcrow"><button type="button" class="primary" data-ltc="${LT.on?'stop':'start'}">${LT.on?'■ Stop listening':'🎙 Start listening'}</button></div>
 ${MIC.msg?`<p class="jmwarn">${LTE(MIC.msg)}</p>`:''}
 <p class="ltclive" id="ltclive" aria-live="polite">${LT.on?(LT.state==='hold'?'':'Listening: breathe in, then play.'):''}</p><canvas id="ltccv" class="ltccv" width="640" height="160" aria-label="Pitch and loudness of the note over time"></canvas>
 ${resHtml()}
 ${LT.hist.length>1?`<p class="small">This session: ${LT.hist.map(h=>`${h.dur.toFixed(1)} s`).join(' · ')}</p>`:''}
 <details class="jmdet"><summary>How it listens</summary><p class="small">The coach follows the note's pitch in cents (a hundredth of a semitone) against the note you chose${w?', converted from written to concert pitch':''}, and its loudness in decibels. The green band on the trace is ±5 cents. The first 0.4 s (the attack) and the very end are left out of the averages. Nothing is recorded, and the microphone stops when you stop listening or close the coach.</p></details>`;
 drawTrace()}
function drawLive(){const el=LT$('ltclive');if(el&&LT.live)el.textContent=`Holding: ${LT.live.s.toFixed(1)} s${LT.live.c!=null?` · ${centsW(LT.live.c)}${Math.abs(LT.live.c)>5?` (${LT.live.c>0?'+':'−'}${Math.round(Math.abs(LT.live.c))} c)`:''}`:''}`;drawTrace()}
function drawTrace(){const c=LT$('ltccv');if(!c)return;const x=c.getContext&&c.getContext('2d');if(!x)return;const W=c.width,H=c.height,fr=LT.state==='hold'?LT.fr:(LT.last||[]),m=LT.state==='hold'?(LT.target!=null?LT.target:LT.live&&LT.live.m):(LT.res&&LT.res.m);
 x.clearRect(0,0,W,H);const T=Math.max(LS.goal||10,fr.length?fr[fr.length-1].t:0),X=t=>8+t/T*(W-16),Y=cv=>H/2-Math.max(-50,Math.min(50,cv))/50*(H/2-10);
 x.fillStyle='rgba(47,191,91,.18)';x.fillRect(8,Y(5),W-16,Y(-5)-Y(5));x.strokeStyle='rgba(128,128,128,.5)';x.setLineDash([4,4]);x.beginPath();x.moveTo(8,H/2);x.lineTo(W-8,H/2);x.moveTo(X(LS.goal||10),6);x.lineTo(X(LS.goal||10),H-6);x.stroke();x.setLineDash([]);
 x.fillStyle='rgba(128,128,128,.8)';x.font='11px Inter,system-ui,sans-serif';x.fillText('+50 c',10,12);x.fillText('−50 c',10,H-4);x.fillText(`goal ${LS.goal||10} s`,Math.min(W-60,X(LS.goal||10)+4),12);
 if(!fr.length||m==null)return;x.strokeStyle='rgba(224,102,42,.35)';x.lineWidth=2;x.beginPath();fr.forEach((p,i)=>{const y=H-8-Math.max(0,Math.min(1,(p.db+60)/50))*(H-16);i?x.lineTo(X(p.t),y):x.moveTo(X(p.t),y)});x.stroke();
 x.strokeStyle='#1f8f84';x.lineWidth=2.5;x.beginPath();let pen=false;fr.forEach(p=>{if(!p.f){pen=false;return}const y=Y(cents(p.f,m));pen?x.lineTo(X(p.t),y):x.moveTo(X(p.t),y);pen=true});x.stroke()}
document.head.insertAdjacentHTML('beforeend',`<style id="ltcstyle">#ltcpanel{z-index:58}.ltcrow{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:flex-end;margin:8px 0}#ltcpanel button{min-height:40px}#ltcpanel button.primary{background:var(--ink);color:var(--card)}
.ltclive{font:600 17px/1.35 Inter,system-ui,sans-serif;min-height:1.4em;margin:8px 0 4px}.ltccv{width:100%;max-width:720px;height:auto;aspect-ratio:4/1;border:1px solid var(--line);border-radius:10px;background:var(--card)}
.ltcres{border:1px solid var(--line);border-left:5px solid #1f8f84;border-radius:12px;padding:8px 12px;margin:10px 0;background:var(--card);max-width:72ch}.ltcres p{margin:4px 0}.ltcbig{font:600 19px/1.3 Spectral,Georgia,serif}.ltctip{border-top:1px solid var(--line);padding-top:6px}</style>`);
document.body.insertAdjacentHTML('beforeend',`<aside class="cpanel" id="ltcpanel" hidden aria-label="Long-tone coach"><div class="cphead"><h2 style="margin:0">Long-tone coach</h2><button type="button" id="ltcX" aria-label="Close the long-tone coach">✕</button></div><div class="cpin" id="ltcbody"></div></aside>`);
const LB={back:null};
function open(){const P=LT$('ltcpanel');if(P.hidden)LB.back=document.activeElement;P.hidden=false;draw();LT$('ltcX').focus()}
function close(){stop();LT$('ltcpanel').hidden=true;const b=LB.back;LB.back=null;if(b&&b.isConnected&&b.focus)b.focus()}
LT$('ltcX').addEventListener('click',close);
LT$('ltcpanel').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}});
LT$('ltcpanel').addEventListener('click',e=>{const b=e.target.closest('[data-ltc]');if(!b)return;const a=b.dataset.ltc;
 if(a==='start')start();else if(a==='stop')stop();else if(a==='hear'){const m=targetConcert();if(m!=null){try{SCJam._t.playNotes([{m,d:2}],60)}catch(_){}}}});
LT$('ltcpanel').addEventListener('change',e=>{const el=e.target;if(el.id==='ltcnote'){LS.note[instId()]=+el.value;ltSave();draw()}else if(el.id==='ltcgoal'){LS.goal=+el.value;ltSave();drawTrace()}else if(el.id==='ltckind'){LS.kind=el.value;ltSave()}});
const menu=o=>(window.SCMenuQueue=window.SCMenuQueue||[]).push(['add',o]);
menu({menu:'Tools',id:'cx-ltc',label:'Long-tone coach: steady notes and breath length…',run:()=>open(),group:'Practice tools',order:63,keywords:'long tones breath breathing air support sax saxophone trumpet steady pitch tone swell messa di voce embouchure'});
window.SCLongTone={open,close,start,stop,_t:{LT,LS,MIC,analyse,pitchOf,tick,finish,centsW,NOTES,curNote,targetConcert}};
})();
/* ---- end long-tone coach ---- */
