/* ---------- Practice: Strings Coach listens ----------
   The pitch engine is Listen (see the engine script): Scale Practice's YIN detector, note segmentation and note alignment,
   with a long spectrum for chords and double stops and onsets for re-bowed notes. Audio reaches it through a small
   AudioWorklet 'tap' that halves the sample rate and stamps every block with its time on the audio clock, so timing is
   measured on the same clock as the music, not on screen refreshes. The browser's echo cancelling, noise suppression
   and auto gain are switched off because they flatten a steady bowed tone.
   Modes: Find my note (the board follows whatever is played, chords and double stops too), Wait for me (the music
   moves on when the right note or chord is played), Marked play-through (plays in time, then marks every note), Tuner.
   Colours match Scale Practice: green right, amber late, yellow early, red wrong / out of tune / missed. */
/* Dec 2026: beginner, intermediate and advanced allow 40% more than before (cents and ms x 1.4); Pro keeps the old advanced standard */
const LV={beginner:{c:49,ms:350},intermediate:{c:35,ms:210},advanced:{c:21,ms:126},pro:{c:15,ms:90}};
const PR={on:false,stream:null,src:null,tap:null,sink:null,en:null,gateDb:-50,running:false,
 st:{m:null,since:0},cs:[],need:false,liveM:null,liveC:null,liveSet:null,res:[],judged:-1,wrongSince:0,frames:[],cfr:[],tg:[],ring:[],lastRms:0,last:null};
let liveOv=null;
const keyF=()=>song&&song.measures&&song.measures.length?keyAt(song.measures,events[cur]?events[cur].q:0)||0:0;
function prMsg(t,show){$('pres').innerHTML=t;if(show)presFade(false)}
/* the instructions box fades away while playing or practising; corrections and results bring it back */
function presFade(on){$('pres').classList.toggle('faded',!!on)}
const isChord=e=>e&&new Set(e.ms).size>1;
const instLo=()=>Math.min(...inst.open),instHi=()=>Math.max(...inst.open)+inst.maxOff;
/* audio tap: halves the sample rate (boxcar) and posts 256-sample blocks with the audio-clock time of their first sample */
const TAP_SRC=`class SCTap extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(256);this.n=0;this.a=0;this.k=0;this.t=0}
process(inp){const c=inp[0]&&inp[0][0];if(!c)return true;for(let i=0;i<c.length;i++){if(this.k===0&&this.n===0)this.t=(currentFrame+i)/sampleRate;this.a+=c[i];if(++this.k<2)continue;
this.b[this.n++]=this.a/2;this.a=0;this.k=0;if(this.n===256){this.port.postMessage({x:this.b,t:this.t},[this.b.buffer]);this.b=new Float32Array(256);this.n=0}}return true}}
registerProcessor('sc-tap',SCTap);`;
function engineSetup(){
 if(!ac)return;const lo=instLo(),hi=instHi(),minHz=Listen.hz(lo-1)*.97,maxHz=Listen.hz(hi+2);
 PR.gateDb=+$('pgate').value;PR.lastRms=0;
 PR.en=Listen.engine({rate:ac.sampleRate/2,minHz,maxHz,yinWindow:minHz<55?2048:1024,lpHz:inst.id==='guitar'?900:0,gate:Math.pow(10,PR.gateDb/20),spec:true},{frame:onFrame,spec:onSpec});
 PR.minHz=minHz;
}
async function micOn(){
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){prMsg('<b>This browser won’t give the page a microphone.</b> Try Chrome, Edge, Firefox or Safari.');return}
 if(PR.on||PR.starting)return; /* already listening, or about to: a second tap would feed the engine twice */
 audio();PR.starting=true;
 try{PR.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:1}})}
 catch(e){PR.starting=false;prMsg('<b>'+(e&&e.name==='NotAllowedError'?'Microphone access was declined.</b> Allow it in the address bar, then press Start listening again.':e&&e.name==='NotFoundError'?'No microphone was found.</b> Plug one in or choose one in your sound settings.':'The microphone couldn’t be opened.</b>'));return}
 PR.src=ac.createMediaStreamSource(PR.stream);engineSetup();
 PR.sink=ac.createGain();PR.sink.gain.value=0;PR.sink.connect(ac.destination); /* keeps the tap running; outputs silence */
 const feed=(x,t)=>{if(PR.en)PR.en.push(x,t);recFeed(x,t)};
 try{
  if(!ac.audioWorklet)throw 0;
  if(!PR.tapOk){const url=URL.createObjectURL(new Blob([TAP_SRC],{type:'application/javascript'}));await ac.audioWorklet.addModule(url);URL.revokeObjectURL(url);PR.tapOk=true}
  PR.tap=new AudioWorkletNode(ac,'sc-tap',{numberOfInputs:1,numberOfOutputs:1,channelCount:1,channelCountMode:'explicit'});
  PR.tap.port.onmessage=ev=>feed(ev.data.x,ev.data.t);
 }catch(_){
  /* fallback where AudioWorklet isn't available: the same tap on the main thread */
  const sp=ac.createScriptProcessor(2048,1,1);
  sp.onaudioprocess=ev=>{const c=ev.inputBuffer.getChannelData(0),y=new Float32Array(c.length>>1);for(let i=0;i<y.length;i++)y[i]=(c[2*i]+c[2*i+1])/2;feed(y,ev.playbackTime-c.length/ac.sampleRate)};
  PR.tap=sp;
 }
 PR.src.connect(PR.tap);PR.tap.connect(PR.sink);
 PR.on=true;PR.starting=false;$('mic').textContent='■ Stop listening';$('mic').setAttribute('aria-pressed','true');$('tuner').hidden=false;
 if(!$('pres').textContent)prMsg('Listening. Play a note to see it on the board.');
}
function micOff(){
 if(PR.running)prStop(true);
 if(PR.stream)PR.stream.getTracks().forEach(t=>t.stop());
 try{PR.src&&PR.src.disconnect();PR.tap&&PR.tap.disconnect();PR.sink&&PR.sink.disconnect()}catch(_){}
 if(PR.tap&&PR.tap.port)PR.tap.port.onmessage=null;
 Object.assign(PR,{on:false,stream:null,src:null,tap:null,sink:null,en:null});
 $('mic').textContent='🎙 Start listening';$('mic').setAttribute('aria-pressed','false');$('tuner').hidden=true;$('lvl').style.width='0';
 if(liveOv){liveOv=null;drawMarks()}
}
const wName=m=>{if(inst.wind)return wWritten({m});const s=spell(m,keyF()),wm=m+inst.wshift;return noteName(s)+(Math.floor((wm-(s.alt||0))/12)-1)};
/* tuner: median of the last five voiced frames (about 50 ms) */
function tuner(f){
 const n=$('tnNote'),nd=$('tnNeedle'),c=$('tnC'),dbfs=20*Math.log10(Math.max(1e-9,f.rms));
 $('lvl').style.width=Math.max(0,Math.min(100,(dbfs+70)*1.6))+'%';
 PR.ring.push(f.voiced?f.m:null);if(PR.ring.length>5)PR.ring.shift();
 const v=PR.ring.filter(x=>x!=null);
 if(!f.voiced||v.length<3){n.textContent='–';c.textContent='';nd.style.left='50%';nd.className='';return}
 const mf=v.slice().sort((a,b)=>a-b)[v.length>>1],m=Math.round(mf),ct=Math.round((mf-m)*100),L=LV[$('plevel').value];
 n.textContent=wName(m);c.textContent=ct===0?'in tune':(ct>0?'+':'−')+Math.abs(ct)+' c '+(ct>0?'sharp':'flat');
 if($('pmode').value==='tuner'){const t=tunerStrings(mf);if(Math.abs(t.d)<150){const d=Math.round(t.d);n.textContent=inst.str[t.i]+' string';c.textContent=Math.abs(d)<=3?'in tune':(d>0?'+':'−')+Math.abs(d)+' c · '+(d>0?'tune down':'tune up');nd.style.left=(50+Math.max(-50,Math.min(50,d)))+'%';nd.className=Math.abs(d)<=5?'ok':'off';return}}
 nd.style.left=(50+Math.max(-50,Math.min(50,ct)))+'%';nd.className=Math.abs(ct)<=L.c?'ok':'off';
}
/* every analysis frame (about every 10.7 ms, stamped on the audio clock) */
function onFrame(f){
 PR.last=f;PR.lastRms=f.rms;
 const now=f.time*1000,mode=$('pmode').value;
 if(!PR.tf||now-PR.tf>30){PR.tf=now;tuner(f)} /* the tuner display needn't change faster than the screen */
 if(PR.running&&mode==='mark'&&PR.started)PR.frames.push(f);
 /* the heard note stays the same until the pitch moves 0.7 semitone away from it (pitch round 5): wide vibrato or a
    note 15-25 c off used to flip between neighbouring notes, which restarted the hold and Wait for me never moved on */
 let m=f.voiced?Math.round(f.m):null;if(m!=null&&PR.st.m!=null&&Math.abs(f.m-PR.st.m)<.7)m=PR.st.m;
 if(m!==PR.st.m){PR.st={m,since:now};PR.cs=[];PR.ctm=[]}
 if(m!=null&&f.clarity>.7){PR.cs.push((f.m-m)*100);(PR.ctm||(PR.ctm=[])).push(now)}
 const held=now-PR.st.since;
 if(!f.voiced)PR.need=false;
 if(mode==='live'&&m!=null&&held>=((m<instLo()||m>instHi())?400:70)&&m!==PR.liveM&&!(PR.liveSet&&now-PR.liveSetAt<400&&PR.liveSet.includes(m)))showLive(m);
 if(mode==='wait'&&PR.running&&!isChord(events[cur]))waitStep(f,m,held,now);
 if(mode==='mark'&&PR.running&&PR.started&&(!PR.mt||now-PR.mt>50)){PR.mt=now;markStep(f.time)}
}
/* every long-spectrum frame (about every 21 ms; the window is about 0.34 s) */
function onSpec(s){
 const mode=$('pmode').value,loud=PR.lastRms>=Math.pow(10,PR.gateDb/20),now=s.time*1000;
 if(mode==='live'){
  if(!loud){PR.mpRun=null;return}
  const set=Listen.multiPitch(s.db,s.sr,s.N,{lo:instLo(),hi:instHi(),max:inst.bowed?2:6,minHz:PR.minHz*.9});
  const key=set.join(',');if(PR.mpRun&&PR.mpRun.k===key)PR.mpRun.n++;else PR.mpRun={k:key,n:1};
  if(set.length>=2&&PR.mpRun.n>=3&&key!==(PR.liveSet||[]).join(','))showLiveChord(set,now);
  return}
 const e=events[cur];
 if(mode==='wait'&&PR.running&&isChord(e))waitChord(e,s,loud,now);
 if(mode==='mark'&&PR.running&&PR.started&&loud){
  /* check the chord whose own time holds this whole window */
  for(const T of PR.tg){if(!T.chord)continue;const a=T.onset+Math.min(.12,.25*T.dur),b=T.onset+T.dur-Math.min(.22,.3*T.dur),lo=b<a?T.onset+T.dur/2:a,hi=b<a?lo:b;
   if(s.time-PR.io>=lo&&s.time-PR.io<=hi+1e-3){PR.cfr.push({t:s.time,k:T.i,res:ChordCheck.check(s.db,s.sr,s.N,T.ms,{minHz:PR.minHz*.9,lowMidi:instLo()})});break}}
 }
}
/* Find my note: the cheapest fingering for the note heard, given where the hand already is */
function showLive(m){
 if(inst.wind)return windLive(m);
 const cs=cands(inst,[m]);PR.liveM=m;PR.liveSet=null;
 if(!cs.length){$('now').innerHTML=`<div class="nm">${esc(wName(m))}</div><div class="warn">Outside the ${esc(inst.name.toLowerCase())}’s range here.</div>`;return}
 let best=cs[0],bc=Infinity;for(const x of cs){const v=x.c+(PR.liveC?trans(inst,PR.liveC,x,.5,0):0);if(v<bc){bc=v;best=x}}
 PR.liveC=best;const n=Object.assign({m},spell(m,keyF()));
 liveOv={c:best,e:{t:0,d:1,q:0,ns:[n],ms:[m]}};
 const f=best.fs[0];
 $('now').innerHTML=`<div class="nm">${esc(wName(m))}</div><div class="row"><i class="badge b${f===0?'0':f}">${f===0?'0':f}</i>${esc(inst.str[best.ss[0]])} string · ${f===0?'open':f==='T'?'thumb':'finger '+f}</div><div class="pos">${esc(posLabel(inst,best))}</div>`;
 drawMarks();
}
/* Find my note, chords and double stops: the notes heard together, fingered as one shape */
function showLiveChord(set,now){
 if(inst.wind)return;
 const ms=set.slice().sort((a,b)=>b-a),cs=cands(inst,ms);if(!cs.length)return;
 PR.liveSet=set;PR.liveSetAt=now;PR.liveM=null;
 let best=cs[0],bc=Infinity;for(const x of cs){const v=x.c+(PR.liveC?trans(inst,PR.liveC,x,.5,0):0);if(v<bc){bc=v;best=x}}
 PR.liveC=best;const ns=ms.map(m=>Object.assign({m},spell(m,keyF())));
 liveOv={c:best,e:{t:0,d:1,q:0,ns,ms}};
 const rows=best.ms.map((m,k)=>{const f=best.fs[k];return `<div class="row"><i class="badge b${f===0?'0':f}">${f===0?'0':f}</i>${esc(wName(m))} · ${esc(inst.str[best.ss[k]])} string · ${f===0?'open':f==='T'?'thumb':'finger '+f}</div>`}).join('');
 $('now').innerHTML=`<div class="nm">${esc(best.ms.map(wName).join(' + '))}</div>${rows}<div class="pos">${esc(posLabel(inst,best))}</div>`;
 drawMarks();
}
/* Wait for me, single notes */
function waitStep(f,m,held,now){
 const e=events[cur];if(!e)return;
 if(PR.need){if(m!==PR.needM)PR.need=false;else return} /* the note just accepted is still ringing: wait for a new one */
 if(m==null)return;
 if(e.ms.includes(m)&&held>=220&&PR.cs.length>=4){
  const tm=PR.ctm||[],w=PR.cs.filter((v,k)=>tm[k]==null||tm[k]>=now-190).sort((a,b)=>a-b),lo=Math.floor(w.length*.2),hi=Math.max(lo+1,Math.ceil(w.length*.8)),tw=w.slice(lo,hi),ct=tw.reduce((a,b)=>a+b,0)/tw.length,L=LV[$('plevel').value]; /* pitch round 5: trimmed mean of the last 0.19 s (about one vibrato cycle); the median of 12 frames sat up to 24 c off on a wide vibrato */ /* median of the settled part of the note */
  const st=PR.res[cur]&&PR.res[cur].tries?'retry':Math.abs(ct)<=L.c?'ok':'tune';
  PR.res[cur]=Object.assign(PR.res[cur]||{},{st,ct});paintNote(cur,st==='ok'?'ok':st==='tune'?'bad':'late');
  PR.need=true;PR.needM=m;
  if(cur+1<events.length){setCur(cur+1);prMsg(`<b>Next: ${esc(events[cur].ns.map(n=>wName(n.m)).join(' + '))}</b>${st==='tune'?' · last note was '+(ct>0?'sharp':'flat'):''}`)}
  else prDone();
 }else if(!e.ms.includes(m)&&held>=300&&f.clarity>.7){
  if(PR.wrongSince!==PR.st.since){PR.wrongSince=PR.st.since;PR.res[cur]=Object.assign(PR.res[cur]||{},{tries:((PR.res[cur]||{}).tries||0)+1});
   const want=e.ms[0],d=m-want;prMsg(`You’re playing <b>${esc(wName(m))}</b>. Aim for <b>${esc(wName(want))}</b>, ${Math.abs(d)>=12?'an octave or more '+(d>0?'lower':'higher'):Math.abs(d)+' semitone'+(Math.abs(d)>1?'s':'')+' '+(d>0?'lower':'higher')}.`,true)}
 }
}
/* Wait for me, chords and double stops: every written note must sound together for a quarter of a second */
function waitChord(e,s,loud,now){
 if(!loud){PR.cNeed=false;PR.chSince=null;return}
 const res=ChordCheck.check(s.db,s.sr,s.N,e.ms,{minHz:PR.minHz*.9,lowMidi:instLo()}),v=ChordCheck.verdict(res),L=LV[$('plevel').value],c=sol[cur];
 if(PR.cNeed){if(v.all)return;PR.cNeed=false} /* the chord just accepted is still ringing (a repeat needs a new attack) */
 if(!v.all){PR.chSince=null;PR.chC=null;
  if(!PR.chHeard)PR.chHeard=now;
  if(v.foreign!=null&&!v.no.length&&now-PR.chHeard>700&&now-(PR.chMsg||0)>400){PR.chMsg=now;prMsg(`There’s also a <b>${esc(wName(v.foreign))}</b> sounding under the chord. Play only <b>${esc(e.ms.map(wName).join(' + '))}</b>.`,true);return}
  if(now-PR.chHeard>700&&v.yes.length&&now-(PR.chMsg||0)>400){PR.chMsg=now;
   const miss=v.no.map(x=>{const i=c?c.ms.indexOf(x.m):-1;return esc(wName(x.m))+(i>=0?' ('+esc(inst.str[c.ss[i]])+' string)':'')});
   prMsg(`Heard ${v.yes.map(x=>'<b>'+esc(wName(x.m))+'</b> ✓').join(' · ')}. Still listening for <b>${miss.join(', ')}</b>${inst.bowed?': let the bow rest on both strings.':': check that string isn’t muted.'}`,true)}
  return}
 PR.chHeard=null;if(PR.chSince==null){PR.chSince=now;PR.chC={}}
 v.yes.forEach(x=>{if(x.ct!=null)(PR.chC[x.m]=PR.chC[x.m]||[]).push(x.ct)});
 if(now-PR.chSince<250)return;
 const med=a=>{a=a.slice().sort((p,q)=>p-q);return a[a.length>>1]},cts=Object.entries(PR.chC).map(([mm,a])=>({m:+mm,c:med(a)}));
 const worst=cts.reduce((a,b)=>Math.abs(b.c)>Math.abs(a?a.c:0)?b:a,null),ct=worst?worst.c:0;
 const st=PR.res[cur]&&PR.res[cur].tries?'retry':Math.abs(ct)<=L.c?'ok':'tune';
 PR.res[cur]=Object.assign(PR.res[cur]||{},{st,ct,tn:worst?worst.m:null});paintNote(cur,st==='ok'?'ok':st==='tune'?'bad':'late');
 PR.cNeed=true;PR.chSince=null;
 const sh=v.shared.length?` (${v.shared.map(x=>esc(wName(x.m))).join(', ')}: an octave above another note, so it can’t be heard on its own)`:'';
 if(cur+1<events.length){setCur(cur+1);prMsg(`<b>Next: ${esc(events[cur].ns.map(n=>wName(n.m)).join(' + '))}</b>${st==='tune'?' · last chord: '+esc(wName(worst.m))+' was '+(ct>0?'sharp':'flat'):''}${sh}`)}
 else prDone();
}
/* Marked play-through: written notes as targets on the audio clock (tempo slider included), graded once each is over */
function markTargets(){
 const r=rate(),io=ac?((ac.outputLatency||0)+(ac.baseLatency||0)):0; /* the student hears the beat late, and the microphone hears them late */
 PR.io=io;
 PR.tg=events.map((e,i)=>{const nx=events[i+1],on=t0+(e.t-off)/r,dur=((nx?nx.t:e.t+e.d)-e.t)/r;return{i,m:e.ms[0],ms:e.ms,chord:isChord(e),onset:on,dur}});
}
function markCfg(){const L=LV[$('plevel').value];return{minEventFrames:3,maxGapFrames:2,settleFrames:4,hyst:.45,search:Math.max(.3,L.ms/1000),wrong:50,cents:L.c,time:L.ms/1000,latency:PR.io||0}}
function markStep(now){
 const cfg=markCfg();
 const due=k=>{const T=PR.tg[k];return now-cfg.latency>T.onset+T.dur+.25};
 if(PR.judged+1<PR.tg.length&&due(PR.judged+1)){
  const ons=Listen.onsets(PR.frames),single=PR.tg.filter(T=>!T.chord),evs=Listen.segment(PR.frames,cfg,ons),sr=Listen.alignSingle(single,evs,cfg),by={};
  sr.forEach(r=>by[r.i]=r);
  while(PR.judged+1<PR.tg.length&&due(PR.judged+1)){const k=PR.judged+1,T=PR.tg[k];
   const r=T.chord?Listen.gradeChord(T,PR.cfr,ons,cfg):by[k];PR.res[k]=r;PR.judged=k;
   paintNote(k,r.st==='ok'?'ok':r.st==='late'?'late':r.st==='early'?'early':'bad')}
  PR.worm=true;drawWorm();
 }
 if(PR.running&&PR.judged+1>=PR.tg.length)prDone();
}
function paintNote(k,cls){PAINT[k]=cls;for(const id of noteEls[k]||[]){const g=document.getElementById(id);if(g){g.classList.remove('ok','late','early','bad');g.classList.add(cls)}}}
function clearPaint(){PAINT={};if(SCG&&SCG.svg){const w=SCG.svg.querySelector('#worm');if(w)w.remove()}$('score').querySelectorAll('g.ok,g.late,g.early,g.bad').forEach(g=>g.classList.remove('ok','late','early','bad'))}
function prDone(){presFade(false);
 PR.running=false;syncPlay();
 setTimeout(recordPath,0);
 const rs=PR.res.filter(Boolean),n=events.length,cnt=s=>rs.filter(r=>r.st===s).length;
 const tn=rs.filter(r=>r.ct!=null&&r.st!=='wrong'&&r.st!=='missed'),avg=tn.length?tn.reduce((s,r)=>s+r.ct,0)/tn.length:0;
 let h;
 if($('pmode').value==='wait'){
  const first=rs.filter(r=>r.st==='ok').length;
  h=`<b>Finished.</b> ${first} of ${n} notes right first time and in tune · ${cnt('tune')} out of tune · ${cnt('retry')} needed another go.`;
 }else{
  h=`<b>Finished.</b> ${cnt('ok')} of ${n} notes right · ${cnt('tune')} out of tune · ${cnt('late')} late · ${cnt('early')} early · ${cnt('wrong')} wrong · ${cnt('missed')} missed${cnt('part')?' · '+cnt('part')+' chord'+(cnt('part')>1?'s':'')+' with a note missing':''}${cnt('foreign')?' · '+cnt('foreign')+' with an extra note':''}.`;
  h+=` <span class="wkey">Worm under the notes: higher = rushing, lower = dragging · <i style="color:#c0392b">■</i> sharp <i style="color:#2e8b57">■</i> in tune <i style="color:#2f6fb3">■</i> flat.</span>`;
 }
 if(tn.length>3&&Math.abs(avg)>=8)h+=` Overall you tend to play <b>${avg>0?'sharp':'flat'}</b> (${avg>0?'+':'−'}${Math.round(Math.abs(avg))} cents).`;
 const worst=PR.res.map((r,i)=>({r,i})).filter(x=>x.r&&x.r.st!=='ok').slice(0,6);
 if(worst.length)h+='<ul class="fix">'+worst.map(({r,i})=>`<li><button type="button" data-go="${i}">${esc(events[i].ns.map(x=>wName(x.m)).join(' + '))}</button> ${r.st==='part'?'missing '+r.miss.map(x=>esc(wName(x))).join(', '):r.st==='foreign'?'an extra '+esc(wName(r.foreign))+' sounding under it':r.st==='tune'?(r.tn!=null&&events[i].ms.length>1?esc(wName(r.tn))+' ':'')+(r.ct>0?'sharp':'flat')+' by '+Math.round(Math.abs(r.ct))+' cents':r.st==='late'?'late by '+Math.round(r.dt)+' ms':r.st==='early'?'early by '+Math.round(-r.dt)+' ms':r.st==='wrong'?(events[i].ms.length>1?'none of these notes heard':'wrong note'+(r.heard!=null?' (heard '+esc(wName(r.heard))+')':'')):r.st==='retry'?'needed another go':'not heard'}</li>`).join('')+'</ul><p class="small">Select a note to jump to it and see its fingering.</p>';
 prMsg(h);
}
function countIn(){
 if(window.SCMetro&&SCMetro.countIn)return SCMetro.countIn();
 return new Promise(res=>{
  audio();const e0=events[0],e1=events.find(e=>e.q>e0.q+1e-6);
  const spq=e1?(e1.t-e0.t)/(e1.q-e0.q):.6,beat=Math.max(.25,spq/rate()),M=song.measures&&song.measures[0],nb=M?Math.round(M.len)||4:4;
  const t=ac.currentTime+.1;
  for(let i=0;i<nb;i++){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=i?1000:1500;o.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(.4,t+i*beat);g.gain.exponentialRampToValueAtTime(.001,t+i*beat+.06);o.start(t+i*beat);o.stop(t+i*beat+.08)}
  prMsg(`Count-in: ${nb} beats…`);const down=t+nb*beat;setTimeout(()=>res(down),Math.max(0,(down-ac.currentTime-.06)*1000));
 });
}
async function prStart(){
 const mode=$('pmode').value;
 if(mode==='watch'||mode==='live'||mode==='tuner'){prMsg(mode==='live'?'In <b>Find my note</b> just play: the board shows where each note sits and which finger to use.':'Choose <b>Wait for me</b> or <b>Marked play-through</b> to practise the music, or <b>Find my note</b> to explore.');return}
 if(!events.length)return;
 if(!PR.on){await micOn();if(!PR.on)return}
 stop();clearPaint();PR.worm=false;PR.res=[];PR.frames=[];PR.cfr=[];PR.tg=[];PR.chSince=null;PR.cNeed=false;PR.chHeard=null;PR.judged=-1;PR.need=false;PR.needM=null;
 PR.running=true;PR.started=false;syncPlay();
 if(mode==='wait'){setCur(0,true);prMsg(`<b>Play ${esc(events[0].ns.map(n=>wName(n.m)).join(' + '))}</b>. The music moves on when you play the right note.`+(events.some(e=>e.ms.length>1)?(inst.bowed?' Both notes of a double stop are checked.':' Every note of a chord is checked (a note an octave above another can’t be heard on its own).'):''));return}
 setCur(0,true);off=0;const down=await countIn();if(!PR.running)return;
 prMsg((($('snd').checked&&$('pback').checked)?'Playing along: wear headphones so the microphone hears only you. ':'')+'Play now…');
 await play();if(playing&&ac)t0=Math.max(ac.currentTime,down); /* the first note lands exactly on the beat after the count-in */
 markTargets();PR.started=playing;
}
function prStop(quiet){PR.running=false;stop();if(!quiet)prMsg('Stopped.')}
/* Scale and arpeggio builder */
/* Scales, modes and arpeggios for classical study.
   iv: semitones above the tonic; lt: letter steps above the tonic letter, so every note is spelled by degree
   (G harmonic minor shows F♯, never G♭); par: semitones from the tonic down to the parent major key (key signature). */
const SC={
 major:{n:'major scale',iv:[0,2,4,5,7,9,11],par:0},
 natural:{n:'natural minor scale',iv:[0,2,3,5,7,8,10],par:9},
 harmonic:{n:'harmonic minor scale',iv:[0,2,3,5,7,8,11],par:9},
 melodic:{n:'melodic minor scale',iv:[0,2,3,5,7,9,11],dn:[0,2,3,5,7,8,10],par:9},
 dorian:{n:'Dorian mode',iv:[0,2,3,5,7,9,10],par:2},phrygian:{n:'Phrygian mode',iv:[0,1,3,5,7,8,10],par:4},
 lydian:{n:'Lydian mode',iv:[0,2,4,6,7,9,11],par:5},mixolydian:{n:'Mixolydian mode',iv:[0,2,4,5,7,9,10],par:7},
 aeolian:{n:'Aeolian mode',iv:[0,2,3,5,7,8,10],par:9},locrian:{n:'Locrian mode',iv:[0,1,3,5,6,8,10],par:11},
 chromatic:{n:'chromatic scale',iv:[0,1,2,3,4,5,6,7,8,9,10,11],par:0,chrom:1},
 whole:{n:'whole-tone scale',iv:[0,2,4,6,8,10],lt:[0,1,2,3,4,5],par:0},
 pentM:{n:'major pentatonic scale',iv:[0,2,4,7,9],lt:[0,1,2,4,5],par:0},
 pentm:{n:'minor pentatonic scale',iv:[0,3,5,7,10],lt:[0,2,3,4,6],par:9},
 arpM:{n:'major arpeggio',iv:[0,4,7],lt:[0,2,4],par:0},arpm:{n:'minor arpeggio',iv:[0,3,7],lt:[0,2,4],par:9},
 aug:{n:'augmented arpeggio',iv:[0,4,8],lt:[0,2,4],par:0},
 dom7:{n:'dominant 7th arpeggio',iv:[0,4,7,10],lt:[0,2,4,6],par:7,keyNote:'in the key of',kOff:5},
 dim7:{n:'diminished 7th arpeggio',iv:[0,3,6,9],lt:[0,2,4,6],par:-3,lead:1}};
const MAJF={0:0,7:1,2:2,9:3,4:4,11:5,6:6,5:-1,10:-2,3:-3,8:-4,1:-5};
const KN=['C','C♯/D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'],LET='CDEFGAB',NAT=[0,2,4,5,7,9,11];
function degName(m,li){const L=((li%7)+7)%7;let a=(m%12)-NAT[L];if(a>6)a-=12;if(a<-6)a+=12;return{step:LET[L],alt:a}}
function makeScale(O){
 O=O||{};const pc=O.pc!=null?O.pc:+$('skey').value,ty=SC[O.type||$('stype').value],oct=O.oct||+$('soct').value,bpm=O.bpm||+$('sbpm').value,pat=O.pat||$('spat').value;
 /* key signature: the parent major key (dim7: the harmonic minor whose leading note is the root) */
 const parPc=ty.lead?((pc+1)+3)%12:((pc-ty.par)%12+12)%12,fifths=MAJF[parPc];
 const kn=KN[pc].split('/'),tonic=kn.length>1?kn[fifths<0?1:0]:kn[0],tL=LET.indexOf(tonic[0]);
 const lo=Math.min(...inst.open),hi=Math.max(...inst.open)+inst.maxOff-2;
 const root=O.root!=null?O.root:lo+((pc-lo%12)+12)%12;let o=oct;while(o>1&&root+12*o>hi)o--;
 const lt=ty.lt||ty.iv.map((_,i)=>i),nm=(m,i,up)=>ty.chrom?spell(m,up?1:-1):degName(m,tL+lt[i%lt.length]+7*Math.floor(i/lt.length));
 const A=[],D=[];
 for(let k=0;k<o;k++)ty.iv.forEach((v,i)=>A.push({m:root+12*k+v,n:nm(root+12*k+v,k*lt.length+i,1)}));
 A.push({m:root+12*o,n:{step:tonic[0],alt:degName(root,tL).alt}});
 const dIv=ty.dn||ty.iv;
 for(let k=o-1;k>=0;k--)for(let i=dIv.length-1;i>=0;i--){const m=root+12*k+dIv[i];D.push({m,n:ty.chrom?spell(m,-1):degName(m,tL+lt[i%lt.length]+7*Math.floor(i/lt.length))})}
 let seq,step=1;
 if(pat==='thirds'&&!ty.chrom&&ty.iv.length>=5){ /* broken thirds: 1-3, 2-4, 3-5 … then down the same way */
  seq=[];for(let i=0;i+2<A.length;i++)seq.push(A[i],A[i+2]);           /* 1-3 2-4 … 6-8 */
  const DD=[A[A.length-1]].concat(D);for(let i=1;i+2<DD.length;i++)seq.push(DD[i],DD[i+2]); /* 7-5 6-4 … 3-1 */
  step=.5;
 }else seq=A.concat(D);
 if(pat==='thirds'&&(ty.chrom||ty.iv.length<5))msg('Broken thirds suit 7-note scales, so this one is played straight.');
 const spq=60/bpm,notes=[];let q=0;
 seq.forEach((x,i)=>{const last=i===seq.length-1,b=last?2:step;notes.push(Object.assign({t:q*spq,d:b*spq*.95,q,qd:b,m:x.m},x.n));q+=b});
 const title=O.title||`${tonic} ${ty.n}, ${o} octave${o>1?'s':''}${pat==='thirds'&&!ty.chrom&&ty.iv.length>=5?', broken thirds':''}`;
 setSong({title,parts:[{name:title,notes}],measures:buildMeasures(Math.ceil(q/4)*4,[{q:0,beats:4,bt:4}],[{q:0,fifths}])});
 setRate(1);$('oct').value='0';rebuild();
 if(o<oct)msg(`${title}: the top of ${oct} octaves is out of reach here, so it stops at ${o}.`);
}
/* Tempo: a beats-per-minute box plus percentage steps; the change takes effect mid-play without a jump */
let RATE=1;
function baseBpm(){const e0=events[0],e1=e0&&events.find(e=>e.q>e0.q+1e-6);return e1?60*(e1.q-e0.q)/(e1.t-e0.t):100}
function setRate(r){
 r=Math.max(.25,Math.min(2,r));
 if(playing&&ac){off=songT();t0=ac.currentTime;sched=playNotes.findIndex(n=>n.t>=off-1e-6);if(sched<0)sched=playNotes.length;mIdx=metroBeats.findIndex(b=>b.t>=off-1e-6);if(mIdx<0)mIdx=metroBeats.length}
 RATE=r;$('bpm').value=Math.round(baseBpm()*r);
}
/* Metronome: locked to the music's beats while playing, free-running at the tempo box otherwise */
let metroBeats=[],mIdx=0,mFree=null;
function buildBeats(){
 metroBeats=[];if(!song||!song.measures||!events.length)return;
 const ev=events,qt=q=>{let i=0;while(i+1<ev.length&&ev[i+1].q<=q)i++;const a=ev[i],b=ev[i+1];if(!b||b.q===a.q){const sp=60/baseBpm();return a.t+(q-a.q)*sp}return a.t+(q-a.q)*(b.t-a.t)/(b.q-a.q)};
 for(const M of song.measures){const step=4/M.bt;for(let b=0;b<M.beats;b++){const q=M.q+b*step,t=qt(q);if(t<=dur+.01)metroBeats.push({t,acc:b===0})}}
}
function click(at,acc){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=acc?1600:1050;o.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(+$('mvol').value,at+.002);g.gain.exponentialRampToValueAtTime(.0001,at+.05);o.start(at);o.stop(at+.06)}
function metroTick(){
 if(!$('metro').checked||!ac)return;
 if(playing){while(mIdx<metroBeats.length&&metroBeats[mIdx].t<songT()+.2){const b=metroBeats[mIdx++];const at=t0+(b.t-off)/rate();if(at>ac.currentTime-.01)click(Math.max(at,ac.currentTime),b.acc)}return}
 const per=60/Math.max(20,+$('bpm').value||60);if(!mFree)mFree={next:ac.currentTime+.05,n:0};
 while(mFree.next<ac.currentTime+.2){click(mFree.next,mFree.n%4===0);mFree.next+=per;mFree.n++}
}
setInterval(()=>{if(!playing&&$('metro').checked)metroTick()},50);
/* Tuner: nearest open string and a reference tone for each string */
function tunerStrings(mf){if(inst.wind)return{i:-1,d:999};let best=0,bd=1e9;inst.open.forEach((m,i)=>{const d=Math.abs(mf-m);if(d<bd){bd=d;best=i}});return{i:best,d:(mf-inst.open[best])*100}}
function refRow(){if(inst.wind)return windRefs();$('refs').innerHTML='<span class="small">Reference: </span>'+inst.open.map((m,i)=>({m,i})).sort((a,b)=>a.m-b.m).map(({m,i})=>`<button type="button" data-ref="${m}">${esc(inst.str[i])}</button>`).join('')}
