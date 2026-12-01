/* ---------- Practice: Strings Coach listens ----------
   Pitch detection is Josh's Note Pong detector (note-pong-pitch.js: McLeod Pitch Method, median filter,
   onset guard, octave-error repair), unchanged, set up per instrument: 4096-sample window for the double bass's
   low E (41 Hz), 2048 for cello and guitar. The browser's echo cancelling, noise suppression and auto gain are
   switched off because they flatten a steady bowed tone.
   Modes: Find my note (the board follows whatever is played), Wait for me (the music moves on when the
   right note is played), Marked play-through (plays in time, then marks every note), plus a scale and arpeggio builder.
   Colours match Scale Practice: green right, amber late, yellow early, red wrong / out of tune / missed. */
const PP=window.NotePongPitch;
const LV={beginner:{c:35,ms:250},intermediate:{c:25,ms:150},advanced:{c:15,ms:90}};
const PR={on:false,stream:null,src:null,an:null,det:null,cfg:null,buf:null,running:false,mode:'watch',
 st:{m:null,since:0},need:false,liveM:null,liveC:null,reads:[],res:[],judged:-1,wrongSince:0,raf:0};
let liveOv=null;
const keyF=()=>{const k=song&&song.measures&&song.measures.length?keyAt(song.measures,events[cur]?events[cur].q:0):null;return k?k.fifths||0:0};
function prMsg(t){$('pres').innerHTML=t}
function detCfg(){
 const lo=Math.min(...inst.open),hi=Math.max(...inst.open)+inst.maxOff,minHz=PP.midiToHz(lo-1)*.97,maxHz=PP.midiToHz(hi+2);
 return{sampleRate:ac.sampleRate,windowSize:minHz<60?4096:2048,minHz,maxHz,rangeMinHz:minHz,rangeMaxHz:maxHz,noiseGateDb:+$('pgate').value};
}
function detSetup(){if(!PR.an)return;PR.cfg=detCfg();PR.an.fftSize=PR.cfg.windowSize;PR.buf=new Float32Array(PR.an.fftSize);PR.det=PP.createDetector(PR.cfg)}
async function micOn(){
 if(!PP){prMsg('The pitch detector didn’t load. Reload the page.');return}
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){prMsg('<b>This browser won’t give the page a microphone.</b> Try Chrome, Edge, Firefox or Safari.');return}
 audio();
 try{PR.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}
 catch(e){prMsg('<b>'+(e&&e.name==='NotAllowedError'?'Microphone access was declined.</b> Allow it in the address bar, then press Start listening again.':e&&e.name==='NotFoundError'?'No microphone was found.</b> Plug one in or choose one in your sound settings.':'The microphone couldn’t be opened.</b>'));return}
 PR.src=ac.createMediaStreamSource(PR.stream);PR.an=ac.createAnalyser();PR.an.smoothingTimeConstant=0;PR.src.connect(PR.an);detSetup();
 PR.on=true;$('mic').textContent='■ Stop listening';$('mic').setAttribute('aria-pressed','true');$('tuner').hidden=false;
 if(!$('pres').textContent)prMsg('Listening. Play a note to see it on the board.');
 cancelAnimationFrame(PR.raf);PR.raf=requestAnimationFrame(prLoop);
}
function micOff(){
 if(PR.running)prStop(true);
 if(PR.stream)PR.stream.getTracks().forEach(t=>t.stop());if(PR.src)PR.src.disconnect();
 Object.assign(PR,{on:false,stream:null,src:null,an:null,det:null});cancelAnimationFrame(PR.raf);
 $('mic').textContent='🎙 Start listening';$('mic').setAttribute('aria-pressed','false');$('tuner').hidden=true;$('lvl').style.width='0';
 if(liveOv){liveOv=null;drawMarks()}
}
const wName=m=>{const s=spell(m,keyF()),wm=m+inst.wshift;return noteName(s)+(Math.floor((wm-(s.alt||0))/12)-1)};
function tuner(r){
 const n=$('tnNote'),nd=$('tnNeedle'),c=$('tnC');
 $('lvl').style.width=Math.max(0,Math.min(100,(r.dbfs+70)*1.6))+'%';
 if(!r.voiced||r.smoothedMidi==null){n.textContent='–';c.textContent='';nd.style.left='50%';nd.className='';return}
 const mf=r.smoothedMidi,m=Math.round(mf),ct=Math.round((mf-m)*100),L=LV[$('plevel').value];
 n.textContent=wName(m);c.textContent=ct===0?'in tune':(ct>0?'+':'−')+Math.abs(ct)+' c '+(ct>0?'sharp':'flat');
 nd.style.left=(50+Math.max(-50,Math.min(50,ct)))+'%';nd.className=Math.abs(ct)<=L.c?'ok':'off';
}
function prLoop(now){
 PR.raf=requestAnimationFrame(prLoop);
 if(!PR.an||!PR.det)return;
 PR.an.getFloatTimeDomainData(PR.buf);
 const r=PR.det.process(PR.buf,now);tuner(r);
 const m=r.voiced&&r.midi!=null?Math.round(r.midi):null;
 if(m!==PR.st.m){PR.st={m,since:now}}
 const held=now-PR.st.since;
 if(!r.voiced)PR.need=false;
 const mode=$('pmode').value;
 if(PR.running&&mode==='mark'&&playing)PR.reads.push({t:songT(),m:r.voiced?r.midi:null,v:r.voiced,c:r.voiced&&r.smoothedMidi!=null?(r.smoothedMidi-Math.round(r.smoothedMidi))*100:null});
 if(mode==='live'&&m!=null&&held>=70&&m!==PR.liveM)showLive(m);
 if(mode==='wait'&&PR.running)waitStep(r,m,held,now);
 if(mode==='mark'&&PR.running)markStep();
}
/* Find my note: the cheapest fingering for the note heard, given where the hand already is */
function showLive(m){
 const cs=cands(inst,[m]);PR.liveM=m;
 if(!cs.length){$('now').innerHTML=`<div class="nm">${esc(wName(m))}</div><div class="warn">Outside the ${esc(inst.name.toLowerCase())}’s range here.</div>`;return}
 let best=cs[0],bc=Infinity;for(const x of cs){const v=x.c+(PR.liveC?trans(inst,PR.liveC,x,.5,0):0);if(v<bc){bc=v;best=x}}
 PR.liveC=best;const n=Object.assign({m},spell(m,keyF()));
 liveOv={c:best,e:{t:0,d:1,q:0,ns:[n],ms:[m]}};
 const f=best.fs[0];
 $('now').innerHTML=`<div class="nm">${esc(wName(m))}</div><div class="row"><i class="badge b${f===0?'0':f}">${f===0?'0':f}</i>${esc(inst.str[best.ss[0]])} string · ${f===0?'open':f==='T'?'thumb':'finger '+f}</div><div class="pos">${esc(posLabel(inst,best))}</div>`;
 drawMarks();
}
/* Wait for me */
function waitStep(r,m,held,now){
 const e=events[cur];if(!e)return;
 if(PR.need){if(held>650&&m!=null)PR.need=false;else return}
 if(m==null)return;
 if(e.ms.includes(m)&&held>=110&&r.judgeable){
  const ct=r.smoothedMidi!=null?(r.smoothedMidi-Math.round(r.smoothedMidi))*100:0,L=LV[$('plevel').value];
  const st=PR.res[cur]&&PR.res[cur].tries?'retry':Math.abs(ct)<=L.c?'ok':'tune';
  PR.res[cur]=Object.assign(PR.res[cur]||{},{st,ct});paintNote(cur,st==='ok'?'ok':st==='tune'?'bad':'late');
  PR.need=true;
  if(cur+1<events.length){setCur(cur+1);prMsg(`<b>Next: ${esc(events[cur].ns.map(n=>wName(n.m)).join(' + '))}</b>${st==='tune'?' · last note was '+(ct>0?'sharp':'flat'):''}`)}
  else prDone();
 }else if(!e.ms.includes(m)&&held>=300&&r.judgeable){
  if(PR.wrongSince!==PR.st.since){PR.wrongSince=PR.st.since;PR.res[cur]=Object.assign(PR.res[cur]||{},{tries:((PR.res[cur]||{}).tries||0)+1});
   const want=e.ms[0],d=m-want;prMsg(`You’re playing <b>${esc(wName(m))}</b>. Aim for <b>${esc(wName(want))}</b>, ${Math.abs(d)>=12?'an octave or more '+(d>0?'lower':'higher'):Math.abs(d)+' semitone'+(Math.abs(d)>1?'s':'')+' '+(d>0?'lower':'higher')}.`)}
 }
}
/* Marked play-through: notes are judged once the next one has started */
function markStep(){
 const t=songT(),L=LV[$('plevel').value];
 while(PR.judged+1<events.length){
  const k=PR.judged+1,nx=events[k+1],end=nx?nx.t+L.ms/1000*rate():events[k].t+events[k].d+.3;
  if(t<end&&playing)break;judge(k);PR.judged=k;
 }
 if(!playing&&PR.running)prDone();
}
function judge(k){
 const e=events[k],L=LV[$('plevel').value],nx=events[k+1];
 const a=e.t-L.ms/1000*rate()*1.5,b=nx?nx.t+L.ms/1000*rate():e.t+e.d+.3;
 const rs=PR.reads.filter(x=>x.t>=a&&x.t<b&&x.v&&x.m!=null);
 const lat=PR.cfg?PR.cfg.windowSize/PR.cfg.sampleRate*500:40; /* detector window delay, ms */
 const hit=rs.filter(x=>e.ms.some(m=>Math.abs(x.m-m)<.5));
 let res;
 if(!hit.length)res={st:rs.length>3?'wrong':'missed',heard:rs.length?Math.round(rs[Math.floor(rs.length/2)].m):null};
 else{
  const cs=hit.map(x=>x.c).filter(c=>c!=null).sort((p,q)=>p-q),ct=cs.length?cs[Math.floor(cs.length/2)]:0;
  const dt=((hit[0].t-e.t)/rate())*1000-lat;
  res={ct,dt,st:Math.abs(ct)>L.c?'tune':dt>L.ms?'late':dt<-L.ms?'early':'ok'};
 }
 PR.res[k]=res;paintNote(k,res.st==='ok'?'ok':res.st==='late'?'late':res.st==='early'?'early':'bad');
}
function paintNote(k,cls){for(const id of noteEls[k]||[]){const g=document.getElementById(id);if(g){g.classList.remove('ok','late','early','bad');g.classList.add(cls)}}}
function clearPaint(){$('score').querySelectorAll('g.ok,g.late,g.early,g.bad').forEach(g=>g.classList.remove('ok','late','early','bad'))}
function prDone(){
 PR.running=false;$('pstart').textContent='Start';
 const rs=PR.res.filter(Boolean),n=events.length,cnt=s=>rs.filter(r=>r.st===s).length;
 const tn=rs.filter(r=>r.ct!=null&&r.st!=='wrong'&&r.st!=='missed'),avg=tn.length?tn.reduce((s,r)=>s+r.ct,0)/tn.length:0;
 let h;
 if($('pmode').value==='wait'){
  const first=rs.filter(r=>r.st==='ok').length;
  h=`<b>Finished.</b> ${first} of ${n} notes right first time and in tune · ${cnt('tune')} out of tune · ${cnt('retry')} needed another go.`;
 }else{
  h=`<b>Finished.</b> ${cnt('ok')} of ${n} notes right · ${cnt('tune')} out of tune · ${cnt('late')} late · ${cnt('early')} early · ${cnt('wrong')} wrong · ${cnt('missed')} missed.`;
 }
 if(tn.length>3&&Math.abs(avg)>=8)h+=` Overall you tend to play <b>${avg>0?'sharp':'flat'}</b> (${avg>0?'+':'−'}${Math.round(Math.abs(avg))} cents).`;
 const worst=PR.res.map((r,i)=>({r,i})).filter(x=>x.r&&x.r.st!=='ok').slice(0,6);
 if(worst.length)h+='<ul class="fix">'+worst.map(({r,i})=>`<li><button type="button" data-go="${i}">${esc(events[i].ns.map(x=>wName(x.m)).join(' + '))}</button> ${r.st==='tune'?(r.ct>0?'sharp':'flat')+' by '+Math.round(Math.abs(r.ct))+' cents':r.st==='late'?'late by '+Math.round(r.dt)+' ms':r.st==='early'?'early by '+Math.round(-r.dt)+' ms':r.st==='wrong'?'wrong note'+(r.heard!=null?' (heard '+esc(wName(r.heard))+')':''):r.st==='retry'?'needed another go':'not heard'}</li>`).join('')+'</ul><p class="small">Select a note to jump to it and see its fingering.</p>';
 prMsg(h);
}
function countIn(){
 return new Promise(res=>{
  audio();const e0=events[0],e1=events.find(e=>e.q>e0.q+1e-6);
  const spq=e1?(e1.t-e0.t)/(e1.q-e0.q):.6,beat=Math.max(.25,spq/rate()),M=song.measures&&song.measures[0],nb=M?Math.round(M.len)||4:4;
  const t=ac.currentTime+.1;
  for(let i=0;i<nb;i++){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=i?1000:1500;o.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(.4,t+i*beat);g.gain.exponentialRampToValueAtTime(.001,t+i*beat+.06);o.start(t+i*beat);o.stop(t+i*beat+.08)}
  prMsg(`Count-in: ${nb} beats…`);setTimeout(res,(nb*beat+.1)*1000);
 });
}
async function prStart(){
 const mode=$('pmode').value;
 if(mode==='watch'||mode==='live'){prMsg(mode==='live'?'In <b>Find my note</b> just play: the board shows where each note sits and which finger to use.':'Choose <b>Wait for me</b> or <b>Marked play-through</b> to practise the music, or <b>Find my note</b> to explore.');return}
 if(!events.length)return;
 if(!PR.on){await micOn();if(!PR.on)return}
 stop();clearPaint();PR.res=[];PR.reads=[];PR.judged=-1;PR.need=true;
 PR.running=true;$('pstart').textContent='■ Stop';
 if(mode==='wait'){setCur(0,true);prMsg(`<b>Play ${esc(events[0].ns.map(n=>wName(n.m)).join(' + '))}</b>. The music moves on when you play the right note.`+(inst.id==='guitar'&&events.some(e=>e.ms.length>1)?' For chords, any one note of the chord counts.':''));return}
 setCur(0,true);off=0;await countIn();if(!PR.running)return;
 prMsg((($('snd').checked&&$('pback').checked)?'Playing along: wear headphones so the microphone hears only you. ':'')+'Play now…');
 await play();
}
function prStop(quiet){PR.running=false;stop();$('pstart').textContent='Start';if(!quiet)prMsg('Stopped.')}
/* Scale and arpeggio builder */
const SC={major:{n:'major scale',up:[0,2,4,5,7,9,11]},natural:{n:'natural minor scale',up:[0,2,3,5,7,8,10],mi:1},harmonic:{n:'harmonic minor scale',up:[0,2,3,5,7,8,11],mi:1},
 melodic:{n:'melodic minor scale',up:[0,2,3,5,7,9,11],dn:[0,2,3,5,7,8,10],mi:1},chromatic:{n:'chromatic scale',up:[0,1,2,3,4,5,6,7,8,9,10,11]},
 arpM:{n:'major arpeggio',up:[0,4,7]},arpm:{n:'minor arpeggio',up:[0,3,7],mi:1},dom7:{n:'dominant 7th arpeggio',up:[0,4,7,10]}};
const MAJF={0:0,7:1,2:2,9:3,4:4,11:5,6:6,5:-1,10:-2,3:-3,8:-4,1:-5};
const KN=['C','C♯/D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
function makeScale(){
 const pc=+$('skey').value,ty=SC[$('stype').value],oct=+$('soct').value,bpm=+$('sbpm').value;
 const fifths=MAJF[ty.mi?(pc+3)%12:pc],lo=Math.min(...inst.open),hi=Math.max(...inst.open)+inst.maxOff-2;
 let root=lo+((pc-lo%12)+12)%12;let o=oct;while(o>1&&root+12*o>hi)o--;
 const up=[];for(let k=0;k<o;k++)for(const s of ty.up)up.push(root+12*k+s);up.push(root+12*o);
 const dset=ty.dn||ty.up,dn=[];for(let k=o-1;k>=0;k--)for(const s of dset.slice().reverse())dn.push(root+12*k+s);
 const seq=up.concat(dn.slice(0,0)).concat(dn.filter((m,i)=>!(i===0&&m===up[up.length-1])));
 const spq=60/bpm,notes=[];let q=0;
 seq.forEach((m,i)=>{const last=i===seq.length-1,b=last?2:1;const sp=ty===SC.chromatic?spell(m,i<up.length?1:-1):spell(m,fifths);notes.push(Object.assign({t:q*spq,d:b*spq*.95,q,qd:b,m},sp));q+=b});
 const KNm=ty.mi?KN[pc].split('/')[fifths<0?1:0]||KN[pc]:KN[pc].split('/')[fifths<0?1:0]||KN[pc];
 const title=`${KNm} ${ty.n}, ${o} octave${o>1?'s':''}`;
 setSong({title,parts:[{name:title,notes}],measures:buildMeasures(Math.ceil(q/4)*4,[{q:0,beats:4,bt:4}],[{q:0,fifths}])});
 $('oct').value='0';rebuild();
 if(o<oct)msg(`${title}: the top of ${oct} octaves is out of reach here, so it stops at ${o}.`);
}
$('mic').addEventListener('click',()=>PR.on?micOff():micOn());
$('pstart').addEventListener('click',()=>PR.running?prStop():prStart());
$('pmode').addEventListener('change',()=>{if(PR.running)prStop(true);PR.liveM=null;if(liveOv){liveOv=null;setCur(cur,true)}
 const m=$('pmode').value;$('pstart').disabled=m==='watch'||m==='live';
 prMsg({watch:'Watch the fingering and listen. Nothing is marked.',live:'Play any note: the board, hand and tuner follow you.'+(PR.on?'':' Press <b>Start listening</b> first.'),wait:'Press <b>Start</b>. The music waits until you play each note.',mark:'Press <b>Start</b>: after a count-in the music plays in time and every note is marked.'}[m]);
 if((m==='live')&&!PR.on)micOn();});
$('pgate').addEventListener('change',()=>{if(PR.det){PR.cfg.noiseGateDb=+$('pgate').value;PR.det=PP.createDetector(PR.cfg)}});
$('sload').addEventListener('click',makeScale);
$('pres').addEventListener('click',ev=>{const b=ev.target.closest('[data-go]');if(b){stop();setCur(+b.dataset.go)}});
$('pstart').disabled=true;
