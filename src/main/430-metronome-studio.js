/* ===================== Metronome studio (Dec 2026) =====================
   A full practice metronome under Tools, with original equivalents of what a professional practice metronome offers:
   tempo 30–250 with a slider, steps and tap tempo; 0–9 beats in a bar (0 = no accent) with groupings for 5–9; a second beat
   that runs across the bar (cross-rhythm); a rhythm mixer (accent, beats, eighths, sixteenths, triplets, five levels each);
   30 original drum patterns; four click sounds (wood tick, beep, click, counting voice); count-in; a rhythm coach
   (quiet count, gradual up/down, step up/down, and a timing check that listens to taps or the microphone); a reference
   tone C2–B6 with A4 = 430–450 Hz; 50 memories, a practice chain that plays memories in order; practice timer; flash on beat 1;
   following another device's MIDI clock; keys and a page-turner pedal. All sound is made on this device; nothing is sent.
   Runs inside the main script (uses audio()/ac, inst, song). Settings and memories in localStorage sc-mstudio. window.SCMStudio. */
{
const MS$=id=>document.getElementById(id);
const msEsc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const msGet=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(_){return d}};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const MSDEF={bpm:90,beats:4,grp:'',beat2:0,voice:'wood',mix:{acc:4,q:3,e:0,s:0,t:0},mode:'beat',pat:'rock8a',patVol:3,patClick:false,cin:0,flash:false,vol:.8,
 coach:'none',qc:{on:4,off:4,soft:false,hide:true},gr:{top:120,by:1,every:2,down:true},st:{top:120,by:5,every:4,down:true},
 tc:{on:false,src:'tap',lvl:'normal',grid:'beat'},tone:{pc:9,oct:4,a4:440,wave:'soft'},stopAfter:0,lat:.12,midi:false,tab:'beat'};
const MSST=msGet('sc-mstudio',{});
const S=Object.assign(JSON.parse(JSON.stringify(MSDEF)),MSST.set||{});
for(const k of ['mix','qc','gr','st','tc','tone'])S[k]=Object.assign({},MSDEF[k],(MSST.set||{})[k]||{});
const PRE=Array.isArray(MSST.pre)?MSST.pre.slice(0,50):[];
let CHAIN=Array.isArray(MSST.chain)?MSST.chain.slice(0,50):[];
let chainOn=!!MSST.chainOn;
function msSave(){try{localStorage.setItem('sc-mstudio',JSON.stringify({set:S,pre:PRE,chain:CHAIN,chainOn}))}catch(_){}}
const KEEP=['bpm','beats','grp','beat2','voice','mix','mode','pat','patVol','patClick','cin','coach','qc','gr','st'];
const snap=()=>JSON.parse(JSON.stringify(Object.fromEntries(KEEP.map(k=>[k,S[k]]))));

/* ---------- reference tables ---------- */
const GROUPS={5:['3+2','2+3'],6:['3+3','2+2+2'],7:['2+2+3','3+2+2','2+3+2'],8:['3+3+2','2+2+2+2','3+2+3'],9:['3+3+3','2+2+2+3']};
const VOICES={wood:'Wood tick',beep:'Beep',click:'Click',voice:'Counting voice'};
const MIXN=[['acc','Accent on beat 1'],['q','Beats ♩'],['e','Eighths ♪♪'],['s','Sixteenths ♬♬'],['t','Triplets']];
const LVG=[0,.22,.42,.68,1];
const TNAME=b=>b<40?'Grave':b<60?'Largo':b<66?'Larghetto':b<76?'Adagio':b<108?'Andante':b<120?'Moderato':b<156?'Allegro':b<176?'Vivace':b<200?'Presto':'Prestissimo';
const NOTE=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
/* drum patterns, all written for this coach. beats in a bar, steps per beat, then one line per drum (x hit, X accent, g soft) */
const PATS={
 rock8a:{n:'8-beat rock 1',g:'Pop and rock',b:4,s:4,K:'x.......x.x.....',S:'....x.......x...',H:'x.x.x.x.x.x.x.x.'},
 rock8b:{n:'8-beat rock 2',g:'Pop and rock',b:4,s:4,K:'x.....x.x.......',S:'....x.......x...',H:'X.x.X.x.X.x.X.x.'},
 rock8c:{n:'8-beat open hi-hat',g:'Pop and rock',b:4,s:4,K:'x......xx.x.....',S:'....x.......x...',H:'x.x.x.x.x.x.x...',O:'..............x.'},
 ballad:{n:'8-beat ballad (side stick)',g:'Pop and rock',b:4,s:4,K:'x.......x.......',X:'....x.......x...',H:'x.x.x.x.x.x.x.x.'},
 pop16a:{n:'16-beat 1',g:'Pop and rock',b:4,s:4,K:'x.....x...x.....',S:'....x.......x...',H:'XxxxXxxxXxxxXxxx'},
 pop16b:{n:'16-beat 2',g:'Pop and rock',b:4,s:4,K:'x..x..x...x..x..',S:'....x..g....x...',H:'XxXxXxXxXxXxXxXx'},
 pop16c:{n:'16-beat on the ride',g:'Pop and rock',b:4,s:4,K:'x.....x.x.......',S:'....x.......x..g',R:'x.x.x.x.x.x.x.x.'},
 half:{n:'Half-time',g:'Pop and rock',b:4,s:4,K:'x.......x.x.....',S:'........x.......',H:'x.x.x.x.x.x.x.x.'},
 funk1:{n:'Funk 1',g:'Funk, dance and reggae',b:4,s:4,K:'x.x....x..x.....',S:'....x..g.g..x..g',H:'xxxxxxxxxxxxxxxx'},
 funk2:{n:'Funk 2',g:'Funk, dance and reggae',b:4,s:4,K:'x......x.xx...x.',S:'....x.g.....x.g.',H:'x.xxx.x.x.xxx.x.',O:'......x.........'},
 house:{n:'Four on the floor',g:'Funk, dance and reggae',b:4,s:4,K:'x...x...x...x...',S:'....x.......x...',O:'..x...x...x...x.',H:'gggggggggggggggg'},
 techno:{n:'Electronic pulse',g:'Funk, dance and reggae',b:4,s:4,K:'x...x...x...x...',H:'..x...x...x...x.',P:'XxxxXxxxXxxxXxxx',X:'....x.......x...'},
 reggae:{n:'Reggae one drop',g:'Funk, dance and reggae',b:4,s:4,K:'........x.......',X:'........x.......',H:'..x...x...x...x.'},
 shuf1:{n:'Shuffle',g:'Blues, jazz and country',b:4,s:3,K:'x.....x.x...',S:'...x.....x..',H:'x.xx.xx.xx.x'},
 shuf2:{n:'Half-time shuffle',g:'Blues, jazz and country',b:4,s:3,K:'x.......x..x',S:'..g..gx.g..g',H:'x.xx.xx.xx.x'},
 shuf3:{n:'Shuffle on the ride',g:'Blues, jazz and country',b:4,s:3,K:'x.....x.....',S:'...x.....x..',R:'x.xx.xx.xx.x'},
 blues:{n:'Slow blues in 12/8',g:'Blues, jazz and country',b:4,s:3,K:'x.....x.x...',S:'...x.....x..',H:'XxxXxxXxxXxx'},
 swing:{n:'Jazz swing',g:'Blues, jazz and country',b:4,s:3,R:'x..x.xx..x.x',H:'...x.....x..',K:'g..g..g..g..'},
 jwaltz:{n:'Jazz waltz',g:'Blues, jazz and country',b:3,s:3,R:'x..x.xx..',H:'...x..x..',K:'g........'},
 country:{n:'Country train',g:'Blues, jazz and country',b:4,s:4,K:'x.......x.......',S:'gXgxgXgxgXgxgXgx'},
 clave32:{n:'Clave 3-2',g:'Latin',b:4,s:4,C:'x..x..x...x.x...',P:'x.x.x.x.x.x.x.x.'},
 clave23:{n:'Clave 2-3',g:'Latin',b:4,s:4,C:'..x.x...x..x..x.',P:'x.x.x.x.x.x.x.x.'},
 salsa:{n:'Salsa',g:'Latin',b:4,s:4,C:'x..x..x...x.x...',W:'x...x...x...x...',K:'...x..x....x..x.',T:'......xx......xx'},
 rumba:{n:'Rumba',g:'Latin',b:4,s:4,C:'x..x...x..x.x...',T:'......x.......xx',P:'xgxgxgxgxgxgxgxg'},
 bossa:{n:'Bossa nova',g:'Latin',b:4,s:4,bars:2,X:'x..x..x...x..x....x..x...x..x...',K:'x..xx..xx..xx..xx..xx..xx..xx..x',H:'x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.'},
 samba:{n:'Samba',g:'Latin',b:4,s:4,K:'x..xx..xx..xx..x',P:'XxxxXxxxXxxxXxxx',X:'x.x..x.x..x..x.x'},
 chacha:{n:'Cha-cha-cha',g:'Latin',b:4,s:4,W:'x...x...x...x...',T:'x...........x.x.',K:'x.......x.......',P:'x.x.x.x.x.x.x.x.'},
 mambo:{n:'Mambo',g:'Latin',b:4,s:4,W:'x.x.xx.xx.x.xx.x',K:'...x..x....x..x.',C:'..x.x...x..x..x.'},
 tango:{n:'Tango',g:'Latin',b:4,s:4,K:'x..xx...x..xx...',X:'x...x...x...x...'},
 waltz:{n:'Waltz',g:'Classical and folk',b:3,s:2,K:'x.....',S:'..x.x.',H:'x.x.x.'},
 march:{n:'March',g:'Classical and folk',b:2,s:4,K:'x...x...',S:'X.gxx.gg'},
 six8:{n:'Folk in 6/8',g:'Classical and folk',b:2,s:3,K:'x.....',S:'...x..',H:'Xxxxxx'},
 five:{n:'Five beats (3+2)',g:'Odd metres',b:5,s:2,K:'x.....x...',S:'....x...x.',H:'x.x.x.x.x.'},
 seven:{n:'Seven beats (2+2+3)',g:'Odd metres',b:7,s:2,K:'x...x.........',S:'........x.....',H:'x.x.x.x.x.x.x.'}};

/* ---------- sound ---------- */
let NOISE=null,OUT=null;
function msAC(){try{audio()}catch(_){}return typeof ac!=='undefined'?ac:null}
function msOut(a){if(!OUT||OUT.context!==a){OUT=a.createGain();OUT.connect(a.destination)}OUT.gain.value=ME.mute?0:clamp(S.vol,0,1);return OUT}
function noise(a){if(!NOISE||NOISE.__a!==a){const n=a.sampleRate,b=a.createBuffer(1,n,n),d=b.getChannelData(0);let x=12345;for(let i=0;i<n;i++){x=(x*1103515245+12345)&0x7fffffff;d[i]=x/0x3fffffff-1}b.__a=a;NOISE=b}return NOISE}
function env(a,at,g,dec,dst){const v=a.createGain();v.gain.setValueAtTime(.0001,at);v.gain.exponentialRampToValueAtTime(Math.max(.0002,g),at+.002);v.gain.exponentialRampToValueAtTime(.0001,at+dec);v.connect(dst);return v}
function tone(a,at,type,f,f2,g,dec,dst){const o=a.createOscillator();o.type=type;o.frequency.setValueAtTime(f,at);if(f2)o.frequency.exponentialRampToValueAtTime(f2,at+dec*.8);o.connect(env(a,at,g,dec,dst));o.start(at);o.stop(at+dec+.02)}
function nz(a,at,ft,f,q,g,dec,dst){const s=a.createBufferSource();s.buffer=noise(a);const fl=a.createBiquadFilter();fl.type=ft;fl.frequency.value=f;fl.Q.value=q;s.connect(fl);fl.connect(env(a,at,g,dec,dst));s.start(at,Math.random()*.5);s.stop(at+dec+.02)}
/* p: 3 accent, 2 group start, 1 beat, 0 eighth, -1 sixteenth, -2 triplet */
function sClick(at,p,g,kind){const a=msAC();if(!a||g<=0)return;const o=msOut(a),k=kind||S.voice;
 const F={3:1,2:.88,1:.78,0:.66,'-1':.58,'-2':.62}[p]||.7;
 if(k==='beep'){tone(a,at,'sine',1800*F,0,g*.6,.06,o)}
 else if(k==='click'){tone(a,at,'square',3600*F,0,g*.28,.012,o)}
 else{nz(a,at,'bandpass',2900*F,7,g*1.4,.03,o);tone(a,at,'sine',1150*F,0,g*.35,.035,o)}}
function sCross(at,g){const a=msAC();if(!a||g<=0)return;const o=msOut(a),f=a.createBiquadFilter();f.type='bandpass';f.frequency.value=760;f.Q.value=3;f.connect(env(a,at,g*.9,.12,o));
 for(const fr of [560,845]){const x=a.createOscillator();x.type='square';x.frequency.value=fr;x.connect(f);x.start(at);x.stop(at+.14)}}
function drum(at,ch,g){const a=msAC();if(!a||g<=0)return;const o=msOut(a);
 if(ch==='K'){tone(a,at,'sine',150,45,g*1.1,.32,o);nz(a,at,'lowpass',1200,.7,g*.12,.012,o)}
 else if(ch==='S'){nz(a,at,'highpass',900,.7,g*.55,.17,o);tone(a,at,'triangle',190,150,g*.35,.1,o)}
 else if(ch==='H'){nz(a,at,'highpass',7200,.7,g*.32,.045,o)}
 else if(ch==='O'){nz(a,at,'highpass',6800,.7,g*.28,.28,o)}
 else if(ch==='R'){nz(a,at,'bandpass',5200,.9,g*.32,.5,o);tone(a,at,'square',3420,0,g*.03,.4,o)}
 else if(ch==='X'){tone(a,at,'triangle',1750,1200,g*.4,.03,o);nz(a,at,'bandpass',2100,3,g*.4,.03,o)}
 else if(ch==='C'){tone(a,at,'sine',2500,0,g*.5,.06,o)}
 else if(ch==='W'){sCross(at,g*.8)}
 else if(ch==='T'){tone(a,at,'sine',210,165,g*.7,.25,o)}
 else if(ch==='P'){nz(a,at,'bandpass',6200,1.2,g*.25,.05,o)}}
/* counting voice: the device's own speech, timed to the beat (best up to about 140 beats a minute) */
const WORDS=['one','two','three','four','five','six','seven','eight','nine'];
function say(at,n){const sy=window.speechSynthesis,a=msAC();if(!sy||!a||typeof SpeechSynthesisUtterance==='undefined')return false;
 setTimeout(()=>{try{const u=new SpeechSynthesisUtterance(WORDS[n%9]);u.rate=Math.min(2.2,1.1+ME.cur/160);u.volume=clamp(S.vol,0,1);sy.cancel();sy.speak(u)}catch(_){}},Math.max(0,(at-a.currentTime)*1000-60));return true}

/* ---------- engine ---------- */
const ME={on:false,tm:0,next:0,bar:0,beat:0,cur:S.bpm,dir:1,beatsDone:0,barsDone:0,mute:false,lights:[],grid:[],started:0,el:0,chainK:0,chainLeft:0,cal:null};
const barLen=()=>S.mode==='pat'?(PATS[S.pat]||PATS.rock8a).b:(S.beats||4);
function grpStarts(){const B=barLen();const g=(S.grp&&GROUPS[B]&&GROUPS[B].includes(S.grp))?S.grp:'';if(!g)return new Set([0]);const st=new Set();let x=0;for(const n of g.split('+')){st.add(x);x+=+n}return st}
function quietNow(){if(S.coach!=='qc'||ME.bar<0)return false;const c=S.qc.on+S.qc.off;return (ME.bar%c)>=S.qc.on}
function schedBeat(at){
 const per=60/ME.cur,B=barLen(),b=ME.beat,cin=ME.bar<0,q=quietNow(),gm=q?(S.qc.soft?.25:0):1;
 const acc=S.mode!=='pat'&&S.beats>0,gs=grpStarts();
 ME.grid.push({at,bar:ME.bar,beat:b,q});if(S.tc.grid==='half'&&!cin)ME.grid.push({at:at+per/2,bar:ME.bar,beat:b+.5,q});
 if(ME.grid.length>96)ME.grid.splice(0,ME.grid.length-96);
 ME.lights.push({at,b,lv:cin?(b===0?2:1):acc&&b===0?2:acc&&gs.has(b)?1:0,q,cin});
 if(cin){sClick(at,b===0?3:1,.8,'beep');return}
 if(ME.cal&&ME.cal.need>0){sClick(at,3,1,'click');ME.cal.ats.push(at);ME.cal.need--;return}
 if(S.mode==='pat'){
  const P=PATS[S.pat]||PATS.rock8a,bars=P.bars||1,sp=P.s,base=((ME.bar%bars)*P.b+b)*sp,pg=LVG[S.patVol]*gm;
  for(const ch of 'KSHORXCWTP'){const L=P[ch];if(!L)continue;for(let i=0;i<sp;i++){const c=L[base+i];if(!c||c==='.')continue;drum(at+i*per/sp,ch,pg*(c==='X'?1:c==='g'?.35:.72))}}
  if(S.patClick)sClick(at,b===0?3:1,LVG[S.mix.q]*gm*.8);
 }else{
  const M=S.mix,beatG=(acc&&b===0?Math.max(LVG[M.acc],LVG[M.q]):acc&&gs.has(b)?(LVG[M.q]+LVG[M.acc])/2||LVG[M.q]:LVG[M.q])*gm;
  if(S.voice==='voice'&&beatG>0&&say(at,b))sClick(at,acc&&b===0?3:1,beatG*.35,'click');else sClick(at,acc&&b===0?3:acc&&gs.has(b)?2:1,beatG);
  const sub=[[.5,Math.max(LVG[M.e],LVG[M.s]),0],[.25,LVG[M.s],-1],[.75,LVG[M.s],-1],[1/3,LVG[M.t],-2],[2/3,LVG[M.t],-2]];
  for(const[f,g,p]of sub)if(g>0)sClick(at+f*per,p,g*gm);
 }
 if(S.beat2>0&&B>0){const N=S.beat2;for(let k=0;k<N;k++){const pos=k*B/N;if(pos>=b-1e-9&&pos<b+1-1e-9)sCross(at+(pos-b)*per,.7*gm*(k===0?1:.75))}}
}
function advance(){
 ME.beat++;ME.beatsDone++;
 if(S.coach==='gr'&&ME.bar>=0&&ME.beatsDone%Math.max(1,S.gr.every)===0)ramp(S.gr);
 if(ME.beat>=barLen()){ME.beat=0;ME.bar++;if(ME.bar>0){ME.barsDone++;barEnd()}}
}
function ramp(R){if(!ME.dir)return;const top=Math.max(S.bpm,R.top);ME.cur=clamp(ME.cur+R.by*ME.dir,30,250);
 if(ME.dir>0&&ME.cur>=top){ME.cur=top;ME.dir=R.down?-1:0}else if(ME.dir<0&&ME.cur<=S.bpm){ME.cur=S.bpm;ME.dir=1}}
function barEnd(){
 if(S.coach==='st'&&ME.barsDone%Math.max(1,S.st.every)===0)ramp(S.st);
 if(chainOn&&CHAIN.length&&!S.midi){ME.chainLeft--;if(ME.chainLeft<=0)chainNext()}
}
function chainStep(k){const st=CHAIN[k],p=st&&PRE.find(x=>x.id===st.id);return p&&st.bars>0?p:null}
function chainNext(first){
 const n=CHAIN.length;for(let tries=0;tries<n;tries++){if(!first||tries>0)ME.chainK=(ME.chainK+1)%n;first=false;const p=chainStep(ME.chainK);
  if(p){applyPreset(p,true);ME.chainLeft=CHAIN[ME.chainK].bars;return true}}
 return false}
function msTick(){const a=msAC();if(!a||!ME.on)return;
 if(S.midi)return;
 while(ME.next<a.currentTime+.12){schedBeat(ME.next);ME.next+=60/ME.cur;advance()}
 if(S.stopAfter>0&&ME.el+(Date.now()-ME.started)>=S.stopAfter*60000){msStop();ME.done=`Time is up: ${S.stopAfter} minutes of practice.`;msDraw()}
}
function msStart(){const a=msAC();if(!a)return;try{a.resume&&a.resume()}catch(_){}
 ME.on=true;ME.next=a.currentTime+.08;ME.beat=0;ME.bar=-(+S.cin||0);ME.cur=S.bpm;ME.dir=1;ME.beatsDone=0;ME.barsDone=0;ME.lights=[];ME.grid=[];ME.started=Date.now();ME.done='';
 if(chainOn&&CHAIN.length&&!S.midi){ME.chainK=CHAIN.length-1;if(!chainNext()){chainOn=false}else ME.cur=S.bpm}
 clearInterval(ME.tm);ME.tm=setInterval(msTick,25);msTick();msLoop();msDraw();chip()}
function msStop(){if(!ME.on)return;ME.on=false;clearInterval(ME.tm);ME.el+=Date.now()-ME.started;ME.lights=[];try{window.speechSynthesis&&speechSynthesis.cancel()}catch(_){}
 if(OUT){try{const g=OUT;g.gain.setValueAtTime(0,ac.currentTime);OUT=null;setTimeout(()=>{try{g.disconnect()}catch(_){}},50)}catch(_){}}
 msLive();chip()}
const msToggle=()=>ME.on?msStop():msStart();
function setBpm(v){S.bpm=clamp(Math.round(v),30,250);if(ME.on&&S.coach!=='gr'&&S.coach!=='st')ME.cur=S.bpm;else if(!ME.on)ME.cur=S.bpm;else if(ME.cur<S.bpm)ME.cur=S.bpm;msSave();msLive()}
const TAPS=[];
function tapTempo(){const t=performance.now();while(TAPS.length&&t-TAPS[TAPS.length-1]>2000)TAPS.length=0;TAPS.push(t);if(TAPS.length>5)TAPS.shift();
 if(TAPS.length>=2){const d=(TAPS[TAPS.length-1]-TAPS[0])/(TAPS.length-1);setBpm(60000/d)}msLive(TAPS.length<2?'Tap again…':'')}

/* ---------- timing check: taps or the microphone, judged against the beat ---------- */
const WIN={easy:.06,normal:.035,hard:.02};
const TC={hits:[],mic:null,last:null};
function judge(t){
 if(!ME.on||!ME.grid.length)return;const per=60/ME.cur;let best=null;
 for(const g of ME.grid){if(g.bar<0)continue;const d=t-g.at;if(!best||Math.abs(d)<Math.abs(best.d))best={d,g}}
 if(!best||Math.abs(best.d)>per*(S.tc.grid==='half'?.25:.45))return;
 const h={d:best.d,q:best.g.q,ok:Math.abs(best.d)<=WIN[S.tc.lvl]};TC.hits.push(h);if(TC.hits.length>200)TC.hits.shift();TC.last=h;tcDraw()}
function tapHit(){const a=msAC();if(!a)return;judge(a.currentTime-(a.outputLatency||a.baseLatency||0))}
async function micOnMS(){
 if(TC.mic)return true;const a=msAC();if(!a)return false;
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){ME.done='This browser can’t use the microphone here. Use the tap pad.';msDraw();return false}
 let st;try{st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}catch(e){ME.done='The microphone wasn’t allowed, so the tap pad is used instead.';S.tc.src='tap';msSave();msDraw();return false}
 const src=a.createMediaStreamSource(st),sp=a.createScriptProcessor?a.createScriptProcessor(1024,1,1):null;if(!sp){st.getTracks().forEach(t=>t.stop());return false}
 const z=a.createGain();z.gain.value=0;src.connect(sp);sp.connect(z);z.connect(a.destination);
 const D={avg:.0005,last:-1};
 sp.onaudioprocess=e=>{const x=e.inputBuffer.getChannelData(0),n=x.length,sr=a.sampleRate,now=a.currentTime;
  for(let h=0;h+256<=n;h+=256){let s=0;for(let i=h;i<h+256;i++)s+=x[i]*x[i];s/=256;
   const t=now-(n-h)/sr;if(s>.0008&&s>D.avg*5&&t-D.last>.09){D.last=t;micOnset(t-(S.lat||0))}D.avg=D.avg*.9+s*.1}};
 TC.mic={st,src,sp,z};return true}
function micOffMS(){const m=TC.mic;if(!m)return;try{m.sp.onaudioprocess=null;m.src.disconnect();m.sp.disconnect();m.z.disconnect();m.st.getTracks().forEach(t=>t.stop())}catch(_){}TC.mic=null}
function micOnset(t){
 if(ME.cal){ME.cal.got.push(t+(S.lat||0));return}
 if(S.tc.on&&S.tc.src==='mic')judge(t)}
/* measure the delay between a click leaving the speaker and the microphone hearing it */
async function calibrate(){
 if(!await micOnMS())return;const wasOn=ME.on;if(!wasOn)msStart();
 ME.cal={need:8,ats:[],got:[]};ME.done='Measuring: keep the room quiet and the sound on the speaker for a few seconds…';msDraw();
 setTimeout(()=>{const C=ME.cal;ME.cal=null;const ds=[];for(const at of C.ats){const g=C.got.filter(t=>t>at-.01&&t<at+.5).sort((x,y)=>x-y)[0];if(g!=null)ds.push(g-at)}
  ds.sort((x,y)=>x-y);if(ds.length>=4){S.lat=Math.round(ds[ds.length>>1]*1000)/1000;ME.done=`Delay measured: ${Math.round(S.lat*1000)} ms. Hits from the microphone are corrected by this much.`}
  else ME.done='The microphone didn’t hear the clicks clearly. Turn the volume up, or wear no headphones while measuring, then try again.';
  msSave();if(!wasOn)msStop();if(!(S.tc.on&&S.tc.src==='mic'))micOffMS();msDraw()},Math.round((8*60/ME.cur+1)*1000)+400)}
function tcStats(list){const n=list.length;if(!n)return null;const ok=list.filter(h=>h.ok).length,m=list.reduce((s,h)=>s+h.d,0)/n,sd=Math.sqrt(list.reduce((s,h)=>s+(h.d-m)*(h.d-m),0)/n);return{n,pct:Math.round(ok/n*100),avg:m,sd}}
function tcAdvice(s){if(!s||s.n<6)return'';if(s.pct>=85)return'Very steady. Try a faster tempo, the hard setting, or quiet count.';
 if(Math.abs(s.avg)>.02)return s.avg>0?'You tend to come in a little late. Feel the beat coming and play right on it.':'You tend to rush ahead of the click. Let each note land with the click, not before it.';
 if(s.sd>.03)return'Your timing moves around. Slow down a few clicks and count out loud while you play.';return'Close. Keep going and watch the dots settle on the middle line.'}

/* ---------- reference tone ---------- */
const RT={on:false,o:null,g:null};
function toneFreq(){return S.tone.a4*Math.pow(2,((12*(S.tone.oct+1)+S.tone.pc)-69)/12)}
function toneOn(midi){const a=msAC();if(!a)return;toneOff(true);if(midi!=null){S.tone.pc=((midi%12)+12)%12;S.tone.oct=clamp(Math.floor(midi/12)-1,2,6)}
 const g=a.createGain();g.gain.setValueAtTime(.0001,a.currentTime);g.gain.exponentialRampToValueAtTime(.18*clamp(S.vol,.05,1),a.currentTime+.05);g.connect(a.destination);
 const f=toneFreq(),os=[];const add=(m,v,type)=>{const o=a.createOscillator();o.type=type;o.frequency.value=f*m;const gg=a.createGain();gg.gain.value=v;o.connect(gg);gg.connect(g);o.start();os.push(o)};
 if(S.tone.wave==='bright'){add(1,.7,'triangle');add(2,.12,'sine')}else{add(1,1,'sine');add(2,.06,'sine')}
 RT.on=true;RT.o=os;RT.g=g;msSave();msDraw()}
function toneOff(quiet){if(RT.on&&RT.g){const a=msAC(),g=RT.g,os=RT.o;try{g.gain.setTargetAtTime(.0001,a.currentTime,.03);setTimeout(()=>{os.forEach(o=>{try{o.stop()}catch(_){}});try{g.disconnect()}catch(_){}},200)}catch(_){}}RT.on=false;RT.o=null;RT.g=null;if(!quiet)msDraw()}

/* ---------- MIDI clock from another device ---------- */
const MC={acc:null,clocks:0,last:0,ints:[],msg:''};
async function midiOn(){
 if(!navigator.requestMIDIAccess){MC.msg='This browser can’t use MIDI. Chrome and Edge on a computer can.';S.midi=false;msSave();msDraw();return}
 try{MC.acc=await navigator.requestMIDIAccess()}catch(_){MC.msg='MIDI wasn’t allowed.';S.midi=false;msSave();msDraw();return}
 const hook=()=>{let n=0;MC.acc.inputs.forEach(i=>{n++;i.onmidimessage=midiMsg});MC.msg=n?`Listening to ${n} MIDI input${n>1?'s':''}. Press play on the other device.`:'No MIDI device is connected yet.';msDraw()};
 MC.acc.onstatechange=hook;hook()}
function midiOff(){if(MC.acc){MC.acc.inputs.forEach(i=>{i.onmidimessage=null});MC.acc.onstatechange=null}MC.acc=null;MC.msg=''}
function midiMsg(e){const s=e.data&&e.data[0];const a=msAC();if(!a||!S.midi)return;
 if(s===0xFA){if(!ME.on)msStart();ME.beat=0;ME.bar=0;MC.clocks=0}
 else if(s===0xFC){msStop();msDraw()}
 else if(s===0xF8&&ME.on){const t=performance.now();if(MC.last){MC.ints.push(t-MC.last);if(MC.ints.length>48)MC.ints.shift()}MC.last=t;
  if(MC.clocks%24===0){if(MC.ints.length>=12){const avg=MC.ints.reduce((x,y)=>x+y,0)/MC.ints.length;ME.cur=clamp(60000/(avg*24),30,300)}schedBeat(a.currentTime+.01);advance()}
  MC.clocks++}}

/* ---------- memories ---------- */
function applyPreset(p,fromChain){const s=JSON.parse(JSON.stringify(p.s||{}));for(const k of KEEP)if(s[k]!=null)S[k]=typeof S[k]==='object'&&!Array.isArray(S[k])?Object.assign({},MSDEF[k],s[k]):s[k];
 ME.cur=S.bpm;ME.dir=1;if(!fromChain)msSave();msDraw()}
function presetSum(s){return `${s.bpm} bpm · ${s.mode==='pat'?(PATS[s.pat]||{}).n||'pattern':(s.beats||'no accent')+(s.beats?' beats':'')}${s.coach&&s.coach!=='none'?' · '+({qc:'quiet count',gr:'gradual',st:'step'}[s.coach]):''}`}

/* ---------- copy the piece's time signature and tempo ---------- */
function fromPiece(){const M=window.SCMetro;if(!M)return'';const F=M.now();if(F.none)return'Open a piece first.';
 let beats=F.beats,bpm=F.bpm*F.bt/4;S.mode='beat';S.grp='';S.mix=Object.assign({},S.mix,{e:0,s:0,t:0});
 if(F.cmp&&bpm>=150){beats=F.beats/3;bpm=bpm/3;S.mix.t=2}
 if(F.bt===8&&(F.beats===5||F.beats===7))S.grp=F.beats===5?'3+2':'2+2+3';
 if(F.cmp&&beats===F.beats)S.grp=GROUPS[beats]?GROUPS[beats][0]:'';
 S.beats=clamp(beats|0,0,9);setBpm(bpm);ME.cur=S.bpm;msSave();msDraw();return `Set to ${F.key} time at ${M.beatText(F).w} a minute.`}

/* ---------- panel ---------- */
document.head.insertAdjacentHTML('beforeend',`<style id="mscss">
#mspanel{width:min(760px,calc(100vw - 16px))}
#mspanel .msd{margin:12px 0;padding:14px;border:1px solid var(--line);border-radius:12px;background:var(--bg)}
#mspanel .mstop{display:flex;justify-content:space-between;align-items:flex-end;gap:10px;flex-wrap:wrap}
#mspanel .msbig{font:700 54px/1 Inter,system-ui,sans-serif;font-variant-numeric:tabular-nums;color:var(--ink)}
#mspanel .msmute{color:var(--mute);font-size:14px}
#mspanel .msdots{display:flex;gap:8px;margin:14px 0 6px;flex-wrap:wrap}
#mspanel .msdot{width:26px;height:26px;border-radius:50%;border:2px solid var(--line);background:var(--card);transition:background .05s}
#mspanel .msdot.a{width:30px;height:30px;border-color:var(--acc)}#mspanel .msdot.g{border-color:color-mix(in srgb,var(--acc) 60%,var(--line))}
#mspanel .msdot.on{background:var(--acc)}#mspanel .msdot.on.qt{background:var(--line)}
#mspanel .msrow{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}
#mspanel .msrow button,#mspanel .msrow select{width:auto;min-height:42px;padding:0 14px}
#mspanel .msrow input[type=range]{flex:1 1 160px;min-width:120px}
#mspanel .msgo{min-width:120px;font-weight:700;background:var(--acc);color:#fff;border-color:var(--acc)}
#mspanel [aria-pressed=true]{border-color:var(--acc);box-shadow:inset 0 0 0 1px var(--acc);color:var(--acc)}
#mspanel .msgo[aria-pressed=true]{color:#fff}
#mspanel .mstabs{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}
#mspanel .mstabs button{min-height:40px;width:auto;padding:0 14px}
#mspanel table{width:100%;border-collapse:collapse;font-size:14px}#mspanel td{padding:4px;vertical-align:middle}
#mspanel td input[type=range]{width:100%}
#mspanel .mspat{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:6px;margin:4px 0 10px}
#mspanel .mspat button{min-height:40px;text-align:left;padding:4px 10px;width:100%}
#mspanel h3{font:600 15px/1.3 Inter,system-ui,sans-serif;margin:14px 0 4px}
#mspanel .mspad{width:100%;min-height:90px;font:700 20px Inter,system-ui,sans-serif;border-radius:12px}
#mspanel canvas.mstc{display:block;width:100%;height:90px;border-radius:8px;background:var(--bg);border:1px solid var(--line)}
#mspanel .msok{color:var(--ok,#2e8540)}#mspanel .msnote{color:var(--mute);font-size:14px;max-width:62ch}
#mspanel input[type=number],#mspanel input[type=text]{min-height:40px;width:auto}
#mspanel .mspre td:first-child{width:40%}
#mspanel .msfl{animation:msfl .12s}@keyframes msfl{from{background:color-mix(in srgb,var(--acc) 30%,var(--card))}}
#mschip{position:fixed;right:10px;top:58px;z-index:54;display:flex;gap:6px;align-items:center;padding:6px 8px 6px 12px;background:var(--card);border:1px solid var(--line);border-radius:999px;box-shadow:0 6px 16px rgba(0,0,0,.15);font:500 14px Inter,system-ui,sans-serif;color:var(--ink)}
#mschip[hidden]{display:none}#mschip button{min-height:34px;width:auto;padding:0 10px}
@media(max-width:600px){#mspanel .msbig{font-size:44px}#mspanel .msdot{width:22px;height:22px}#mspanel .msdot.a{width:26px;height:26px}}
@media(pointer:coarse){#mspanel button,#mspanel select{min-height:44px}}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<aside class="cpanel" id="mspanel" hidden aria-label="Metronome studio"><div class="cphead"><h2 style="margin:0;font-size:18px">Metronome studio</h2><button type="button" id="msx" aria-label="Close the metronome studio">✕</button></div><div class="cpin" id="msbody"></div></aside>
<div id="mschip" hidden role="status"><span id="mschipt">Metronome</span><button type="button" data-msc="open">Open</button><button type="button" data-msc="stop" aria-label="Stop the metronome">■ Stop</button></div>`);
let msBack=null;
function msOpen(tab){const P=MS$('mspanel');if(P.hidden){msBack=document.activeElement;try{if(!MS$('side').hidden)menuOpen(false)}catch(_){}}
 for(const id of ['ixgrowp','ixloopp','ixplayp','gnpanel'])if(MS$(id))MS$(id).hidden=true;if(tab)S.tab=tab;P.hidden=false;msDraw();chip();MS$('msx').focus()}
function msClose(){const P=MS$('mspanel');if(P.hidden)return;P.hidden=true;if(S.tc.src==='mic'&&!ME.cal)micOffMS();chip();try{msBack&&msBack.focus()}catch(_){}}
function chip(){const c=MS$('mschip');if(!c)return;const show=(ME.on||RT.on)&&MS$('mspanel').hidden;c.hidden=!show;if(show)MS$('mschipt').textContent=ME.on?`Metronome ${Math.round(ME.cur)}`:`Tone ${NOTE[S.tone.pc]}${S.tone.oct}`}
MS$('msx').addEventListener('click',msClose);
MS$('mschip').addEventListener('click',e=>{const b=e.target.closest('[data-msc]');if(!b)return;if(b.dataset.msc==='open')msOpen();else{msStop();toneOff(true);chip()}});
const chips=(name,opts,cur)=>opts.map(([v,l])=>`<button type="button" data-ms="${name}" data-v="${msEsc(v)}" aria-pressed="${String(String(cur)===String(v))}">${msEsc(l)}</button>`).join('');
const sel=(id,opts,cur,lab)=>`<select data-mf="${id}" aria-label="${msEsc(lab)}">${opts.map(([v,l])=>`<option value="${msEsc(v)}"${String(v)===String(cur)?' selected':''}>${msEsc(l)}</option>`).join('')}</select>`;
const num=n=>Array.from({length:n},(_,i)=>i+1);
function msDraw(){
 const B=MS$('msbody');if(!B||MS$('mspanel').hidden)return;
 const tabs=[['beat','Beat'],['rhy','Rhythms'],['coach','Coach'],['tone','Reference tone'],['mem','Memories']];
 B.innerHTML=`<div class="msd" id="msd">
 <div class="mstop"><div><div class="msbig" id="msbpm">${Math.round(ME.on?ME.cur:S.bpm)}</div><div class="msmute">beats a minute · <span id="msname"></span></div></div>
  <div class="msmute" id="mspos" aria-live="off"></div></div>
 <div class="msdots" id="msdots" aria-hidden="true"></div>
 <p class="msnote" id="msinfo" aria-live="polite">${msEsc(ME.done||'')}</p>
 <div class="msrow"><button type="button" data-ms="b-5" aria-label="5 slower">−5</button><button type="button" data-ms="b-1" aria-label="1 slower">−1</button>
  <input type="range" id="msrange" min="30" max="250" step="1" value="${S.bpm}" aria-label="Tempo, beats a minute"><button type="button" data-ms="b+1" aria-label="1 faster">+1</button><button type="button" data-ms="b+5" aria-label="5 faster">+5</button></div>
 <div class="msrow"><button type="button" class="msgo" data-ms="go" aria-pressed="${ME.on}">${ME.on?'■ Stop':'▶ Start'}</button><button type="button" data-ms="tap" title="Tap at least twice (key T)">Tap tempo</button>
  <button type="button" data-ms="mute" aria-pressed="${ME.mute}">Mute</button><label class="msmute" style="display:flex;align-items:center;gap:6px;flex:1 1 180px">Volume <input type="range" id="msvol" min="0" max="100" value="${Math.round(S.vol*100)}" aria-label="Volume"></label></div>
 </div>
 <div class="mstabs" role="tablist">${tabs.map(([k,l])=>`<button type="button" role="tab" data-ms="tab" data-v="${k}" aria-selected="${S.tab===k}" aria-pressed="${S.tab===k}">${l}</button>`).join('')}</div>
 <div id="mstab">${tabHTML()}</div>`;
 msLive();tcDraw();chip();
}
function tabHTML(){
 const t=S.tab;
 if(t==='beat'){const B=S.beats,G=GROUPS[B];
  return `<h3>Beats in a bar</h3><div class="msrow">${chips('beats',[[0,'0 (no accent)'],...num(9).map(n=>[n,n])],B)}</div>
  ${G?`<h3>How the beats group</h3><div class="msrow">${chips('grp',[['','Beat 1 only'],...G.map(g=>[g,g])],S.grp)}</div>`:''}
  <h3>Second beat across the bar</h3><p class="msnote">A second sound plays this many even beats in each bar, against the main beat: 3 against 2, 3 against 4 and so on.</p>
  <div class="msrow">${sel('beat2',[[0,'Off'],...num(9).slice(1).map(n=>[n,n+' in each bar'])],S.beat2,'Second beat')}</div>
  <h3>Sound</h3><div class="msrow">${chips('voice',Object.entries(VOICES),S.voice)}</div>
  ${S.voice==='voice'?`<p class="msnote">The counting voice uses this device’s own speech, so it can be a little late. It works best up to about 140 beats a minute; a soft click keeps the exact beat underneath.</p>`:''}
  <h3>Count-in</h3><div class="msrow">${chips('cin',[[0,'Off'],[1,'1 bar'],[2,'2 bars']],S.cin)}</div>
  <div class="msrow"><label class="chk"><input type="checkbox" data-mf="flash"${S.flash?' checked':''}> Flash on beat 1 (for loud rooms)</label></div>
  <h3>From the open piece</h3><div class="msrow"><button type="button" data-ms="piece">Use the piece’s time signature and tempo</button></div>
  <p class="msnote" id="mspiece">${msEsc(pieceTxt())}</p>`}
 if(t==='rhy'){const groups={};for(const[k,p]of Object.entries(PATS))(groups[p.g]=groups[p.g]||[]).push([k,p]);
  return `<div class="msrow">${chips('mode',[['beat','Click with rhythm mixer'],['pat','Drum pattern']],S.mode)}</div>
  ${S.mode==='beat'?`<h3>Rhythm mixer</h3><p class="msnote">Turn up the notes you want to hear inside each beat. 0 is off, 4 is loudest.</p>
  <table>${MIXN.map(([k,l])=>`<tr><td style="width:42%">${l}</td><td><input type="range" min="0" max="4" step="1" data-mx="${k}" value="${S.mix[k]}" aria-label="${msEsc(l)}"></td><td style="width:2.5em" id="msmx-${k}">${S.mix[k]}</td></tr>`).join('')}</table>
  <div class="msrow"><button type="button" data-ms="mixp" data-v="b">Beats only</button><button type="button" data-ms="mixp" data-v="e">Count eighths</button><button type="button" data-ms="mixp" data-v="s">Count sixteenths</button><button type="button" data-ms="mixp" data-v="t">Triplets</button></div>`
  :`${Object.entries(groups).map(([g,ps])=>`<h3>${msEsc(g)}</h3><div class="mspat">${ps.map(([k,p])=>`<button type="button" data-ms="pat" data-v="${k}" aria-pressed="${S.pat===k}">${msEsc(p.n)}<br><span class="msmute">${p.b}${p.s===3&&p.b===2?' (6/8)':''} beats</span></button>`).join('')}</div>`).join('')}
  <table><tr><td style="width:42%">Drum volume</td><td><input type="range" min="1" max="4" step="1" data-mf="patVol" value="${S.patVol}" aria-label="Drum volume"></td></tr></table>
  <div class="msrow"><label class="chk"><input type="checkbox" data-mf="patClick"${S.patClick?' checked':''}> Keep the click on too</label></div>`}`}
 if(t==='coach'){const c=S.coach;
  let set='';
  if(c==='qc')set=`<p class="msnote">The click plays for some bars, then goes quiet while you keep the beat going yourself. See if you land back with it.</p>
   <div class="msrow">Click for ${sel('qc.on',num(8).map(n=>[n,n+' bar'+(n>1?'s':'')]),S.qc.on,'Bars with the click')} then quiet for ${sel('qc.off',num(8).map(n=>[n,n+' bar'+(n>1?'s':'')]),S.qc.off,'Bars without the click')}</div>
   <div class="msrow"><label class="chk"><input type="checkbox" data-mf="qc.soft"${S.qc.soft?' checked':''}> Very soft instead of silent</label><label class="chk"><input type="checkbox" data-mf="qc.hide"${S.qc.hide?' checked':''}> Hide the lights while quiet</label></div>`;
  if(c==='gr'||c==='st'){const R=S[c];set=`<p class="msnote">${c==='gr'?'The tempo creeps up a little at a time':'The tempo goes up in steps'} from your tempo (${S.bpm}) to the top tempo${R.down?', then back down, over and over':', then stays there'}.</p>
   <div class="msrow">Top tempo <input type="number" min="31" max="250" data-mf="${c}.top" value="${R.top}" aria-label="Top tempo" style="width:5.5em"> <button type="button" data-ms="topnow">Use the tempo now</button></div>
   <div class="msrow">Change by ${sel(c+'.by',(c==='gr'?[1,2,3,4,5]:[1,2,3,4,5,6,8,10,15,20]).map(n=>[n,n+' bpm']),R.by,'Change by')} every ${sel(c+'.every',(c==='gr'?num(8).map(n=>[n,n+' beat'+(n>1?'s':'')]):num(16).map(n=>[n,n+' bar'+(n>1?'s':'')])),R.every,'How often')}</div>
   <div class="msrow"><label class="chk"><input type="checkbox" data-mf="${c}.down"${R.down?' checked':''}> Come back down again</label></div>`}
  return `<h3>Practice mode</h3><div class="msrow">${chips('coach',[['none','Steady'],['qc','Quiet count'],['gr','Gradual up and down'],['st','Step up and down']],c)}</div>${set}
  <h3>Timing check</h3><div class="msrow"><label class="chk"><input type="checkbox" data-mf="tc.on"${S.tc.on?' checked':''}> Check my timing</label></div>
  ${S.tc.on?`<div class="msrow">${chips('tcsrc',[['tap','Tap pad'],['mic','Microphone']],S.tc.src)} ${sel('tc.lvl',[['easy','Easy (±60 ms)'],['normal','Normal (±35 ms)'],['hard','Hard (±20 ms)']],S.tc.lvl,'How strict')} ${sel('tc.grid',[['beat','On the beats'],['half','Beats and half-beats']],S.tc.grid,'What to check')}</div>
  ${S.tc.src==='tap'?`<button type="button" class="mspad" data-ms="pad">Tap here on the beat (or press J)</button>`:`<p class="msnote">Wear headphones so the microphone hears your playing, not the click. The sound stays on this device. Delay correction: ${Math.round(S.lat*1000)} ms.</p><div class="msrow"><button type="button" data-ms="cal">Measure the delay</button></div>`}
  <canvas class="mstc" id="mstc" width="680" height="90" role="img" aria-label="Your last hits: above the line is late, below is early"></canvas>
  <p id="mstcs" aria-live="polite"></p><div class="msrow"><button type="button" data-ms="tcclr">Clear</button></div>`:''}`}
 if(t==='tone'){const open=(!inst.wind&&inst.open)?inst.open:[];
  return `<p class="msnote">A steady note to tune to or to check your intonation against, from C2 to B6.</p>
  <h3>Note</h3><div class="msrow">${chips('tpc',NOTE.map((n,i)=>[i,n]),S.tone.pc)}</div>
  <div class="msrow">Octave ${chips('toct',[2,3,4,5,6].map(o=>[o,o]),S.tone.oct)}</div>
  ${open.length?`<div class="msrow">Open strings (${msEsc(inst.name)}): ${open.map(m=>`<button type="button" data-ms="topen" data-v="${m}">${NOTE[m%12]}${Math.floor(m/12)-1}</button>`).join('')}</div>`:''}
  <h3>Pitch of A</h3><div class="msrow"><button type="button" data-ms="a4" data-v="-1" aria-label="Lower">−</button><b id="msa4">A4 = ${S.tone.a4} Hz</b><button type="button" data-ms="a4" data-v="1" aria-label="Higher">+</button><button type="button" data-ms="a4" data-v="0">440</button></div>
  <div class="msrow">${chips('twave',[['soft','Soft'],['bright','Bright']],S.tone.wave)}</div>
  <div class="msrow"><button type="button" class="msgo" data-ms="tone" aria-pressed="${RT.on}">${RT.on?'■ Stop the tone':'▶ Play '+NOTE[S.tone.pc]+S.tone.oct}</button><span class="msmute">${toneFreq().toFixed(1)} Hz</span></div>`}
 /* memories */
 const opts=PRE.map(p=>[p.id,p.name]);
 return `<h3>Save these settings</h3><div class="msrow"><input type="text" id="msname2" maxlength="40" placeholder="Name, e.g. Scales warm-up" aria-label="Name for these settings" style="flex:1 1 200px"><button type="button" data-ms="save">Save</button></div>
 <p class="msnote">${PRE.length} of 50 memories used. Memories stay on this device.</p>
 ${PRE.length?`<table class="mspre">${PRE.map((p,i)=>`<tr><td><b>${msEsc(p.name)}</b><br><span class="msmute">${msEsc(presetSum(p.s))}</span></td><td><div class="msrow"><button type="button" data-ms="pload" data-v="${i}">Load</button><button type="button" data-ms="pover" data-v="${i}" title="Save the current settings here">Save over</button>${i?`<button type="button" data-ms="pup" data-v="${i}" aria-label="Move up">↑</button>`:''}<button type="button" data-ms="pdel" data-v="${i}" aria-label="Delete ${msEsc(p.name)}">Delete</button></div></td></tr>`).join('')}</table>`:''}
 <h3>Practice chain</h3><p class="msnote">Plays your memories one after another, each for a number of bars, then starts again. 0 bars skips a step.</p>
 ${PRE.length?`<table>${CHAIN.map((c,i)=>`<tr><td>${sel('ch.'+i,opts,c.id,'Step '+(i+1))}</td><td><input type="number" min="0" max="255" data-mf="chb.${i}" value="${c.bars}" aria-label="Bars for step ${i+1}" style="width:5em"> bars</td><td><button type="button" data-ms="chdel" data-v="${i}" aria-label="Remove step ${i+1}">✕</button></td></tr>`).join('')}</table>
 <div class="msrow"><button type="button" data-ms="chadd">Add a step</button><label class="chk"><input type="checkbox" data-mf="chainOn"${chainOn?' checked':''}> Start plays the chain</label></div>`:'<p class="msnote">Save a memory first.</p>'}
 <h3>Practice timer</h3><div class="msrow"><span id="mstime">${fmtT()}</span> ${sel('stopAfter',[[0,'Keep going'],[5,'Stop after 5 min'],[10,'Stop after 10 min'],[15,'Stop after 15 min'],[20,'Stop after 20 min'],[30,'Stop after 30 min'],[45,'Stop after 45 min']],S.stopAfter,'Stop after')}<button type="button" data-ms="treset">Reset</button></div>
 <h3>Another device’s clock</h3><div class="msrow"><label class="chk"><input type="checkbox" data-mf="midi"${S.midi?' checked':''}> Follow MIDI clock (start, stop and tempo from a keyboard or app)</label></div>${MC.msg?`<p class="msnote">${msEsc(MC.msg)}</p>`:''}
 <h3>Keys</h3><p class="msnote">Space or a page-turner pedal’s Page Down: start and stop · T: tap tempo · ↑ ↓: tempo (with Shift, by 5) · M: mute · J: tap pad. Keys work while this window is open.</p>`}
function fmtT(){const ms=ME.el+(ME.on?Date.now()-ME.started:0),s=Math.floor(ms/1000);return `Practised ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`}
function pieceTxt(){const M=window.SCMetro;if(!M)return'';const F=M.now();return F.none?'No piece is open.':`The piece here: ${F.key} time, ${M.beatText(F).w} a minute.`}
function msLive(extra){
 const v=Math.round(ME.on?ME.cur:S.bpm),e=MS$('msbpm');if(!e)return;e.textContent=v;MS$('msname').textContent=TNAME(v)+(ME.on&&S.midi?' · MIDI clock':'');
 const r=MS$('msrange');if(r&&document.activeElement!==r)r.value=S.bpm;
 const D=MS$('msdots'),n=barLen()||4,gs=grpStarts(),acc=S.mode==='pat'||S.beats>0;
 if(D&&D.childElementCount!==n){D.innerHTML=Array.from({length:n},(_,i)=>`<span class="msdot${acc&&i===0?' a':acc&&gs.has(i)?' g':''}"></span>`).join('')}
 const p=MS$('mspos');if(p)p.textContent=ME.on?(ME.bar<0?`Count-in ${ME.bar+(+S.cin)+1}`:`Bar ${ME.bar+1}`)+(S.coach==='qc'&&quietNow()?' · quiet: keep counting':'')+(chainOn&&CHAIN.length&&!S.midi&&ME.on?` · ${(PRE.find(x=>x.id===(CHAIN[ME.chainK]||{}).id)||{}).name||''}`:''):'';
 const go=MS$('msbody')&&MS$('msbody').querySelector('[data-ms="go"]');if(go){go.textContent=ME.on?'■ Stop':'▶ Start';go.setAttribute('aria-pressed',String(ME.on))}
 const i=MS$('msinfo');if(i&&extra!=null)i.textContent=extra;
 const tm=MS$('mstime');if(tm)tm.textContent=fmtT();
 chip();
}
/* lights: turned on when each scheduled beat sounds */
let raf=0,lastLiveT=0;
function msLoop(){cancelAnimationFrame(raf);const a=msAC();
 const step=()=>{if(!ME.on){const D=MS$('msdots');if(D)D.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));return}
  const now=a.currentTime;let L=null;while(ME.lights.length&&ME.lights[0].at<=now)L=ME.lights.shift();
  if(L){const D=MS$('msdots');if(D){const ds=D.children;for(let i=0;i<ds.length;i++){ds[i].classList.toggle('on',i===L.b&&!(L.q&&S.qc.hide));ds[i].classList.toggle('qt',!!L.q)}}
   if(S.flash&&L.lv===2&&!L.q){const d=MS$('msd');if(d){d.classList.remove('msfl');void d.offsetWidth;d.classList.add('msfl')}}}
  if(performance.now()-lastLiveT>250){lastLiveT=performance.now();msLive()}
  raf=requestAnimationFrame(step)};
 raf=requestAnimationFrame(step);
 /* backup when animation frames are paused (background tab, tests) */
 clearInterval(ME.lt);ME.lt=setInterval(()=>{if(!ME.on){clearInterval(ME.lt);return}const now=a.currentTime;while(ME.lights.length&&ME.lights[0].at<now-.5)ME.lights.shift()},500)}
function tcDraw(){
 const c=MS$('mstc'),s=MS$('mstcs');if(!c||!s)return;const H=TC.hits.slice(-24);
 try{const x=c.getContext('2d'),W=c.width,Ht=c.height;x.clearRect(0,0,W,Ht);const mid=Ht/2,sc=mid/.1,w=WIN[S.tc.lvl];
  x.fillStyle='rgba(46,133,64,.15)';x.fillRect(0,mid-w*sc,W,2*w*sc);x.strokeStyle='rgba(128,128,128,.6)';x.beginPath();x.moveTo(0,mid);x.lineTo(W,mid);x.stroke();
  H.forEach((h,i)=>{const px=(i+.5)*W/24,py=mid-clamp(h.d,-.1,.1)*sc;x.fillStyle=h.ok?'#2e8540':Math.abs(h.d)<w*2?'#c78a00':'#c0392b';x.beginPath();x.arc(px,py,h.q?4:6,0,7);x.fill()})}catch(_){}
 const st=tcStats(TC.hits.slice(-32)),sq=tcStats(TC.hits.slice(-32).filter(h=>h.q));
 const l=TC.last;s.innerHTML=!st?'Hits will show here. Above the line is late, below is early.':
  `${l?`Last: <b>${l.ok?'on time':Math.round(Math.abs(l.d)*1000)+' ms '+(l.d>0?'late':'early')}</b>. `:''}On time: <b>${st.pct}%</b> of ${st.n} · average ${Math.round(Math.abs(st.avg)*1000)} ms ${st.avg>0?'late':'early'} · spread ${Math.round(st.sd*1000)} ms.${sq?` While quiet: ${sq.pct}% on time.`:''} ${msEsc(tcAdvice(st))}`}

/* ---------- events ---------- */
const P=MS$('mspanel');
P.addEventListener('click',e=>{const b=e.target.closest('[data-ms]');if(!b)return;const k=b.dataset.ms,v=b.dataset.v;
 if(k==='go'){msToggle()}
 else if(/^b[+-]\d$/.test(k)){setBpm(S.bpm+(+k.slice(1)))}
 else if(k==='tap')tapTempo();
 else if(k==='mute'){ME.mute=!ME.mute;if(OUT)OUT.gain.value=ME.mute?0:S.vol;b.setAttribute('aria-pressed',String(ME.mute))}
 else if(k==='tab'){S.tab=v;msSave();msDraw()}
 else if(k==='beats'){S.beats=+v;if(!(GROUPS[S.beats]||[]).includes(S.grp))S.grp='';msSave();msDraw()}
 else if(k==='grp'){S.grp=v;msSave();msDraw()}
 else if(k==='voice'){S.voice=v;msSave();msDraw()}
 else if(k==='cin'){S.cin=+v;msSave();msDraw()}
 else if(k==='piece'){const t=fromPiece();const i=MS$('mspiece');if(i&&t)i.textContent=t}
 else if(k==='mode'){S.mode=v;msSave();msDraw()}
 else if(k==='pat'){S.pat=v;S.mode='pat';msSave();msDraw()}
 else if(k==='mixp'){S.mix=Object.assign({},S.mix,{e:0,s:0,t:0},v==='e'?{e:3}:v==='s'?{e:3,s:2}:v==='t'?{t:3}:{});msSave();msDraw()}
 else if(k==='coach'){S.coach=v;if((v==='gr'||v==='st')&&S[v].top<=S.bpm)S[v].top=clamp(S.bpm+30,31,250);ME.cur=ME.on&&v!=='gr'&&v!=='st'?S.bpm:ME.cur;msSave();msDraw()}
 else if(k==='topnow'){const c=S.coach;if(S[c]){S[c].top=clamp(Math.round(ME.on?ME.cur:S.bpm),31,250);msSave();msDraw()}}
 else if(k==='tcsrc'){S.tc.src=v;if(v==='mic')micOnMS();else micOffMS();msSave();msDraw()}
 else if(k==='pad')tapHit();
 else if(k==='cal')calibrate();
 else if(k==='tcclr'){TC.hits=[];TC.last=null;tcDraw()}
 else if(k==='tpc'){S.tone.pc=+v;if(RT.on)toneOn();else msDraw();msSave()}
 else if(k==='toct'){S.tone.oct=+v;if(RT.on)toneOn();else msDraw();msSave()}
 else if(k==='topen'){toneOn(+v)}
 else if(k==='a4'){S.tone.a4=+v===0?440:clamp(S.tone.a4+(+v),430,450);if(RT.on)toneOn();else msDraw();msSave()}
 else if(k==='twave'){S.tone.wave=v;if(RT.on)toneOn();else msDraw();msSave()}
 else if(k==='tone'){RT.on?toneOff():toneOn()}
 else if(k==='save'){const nm=(MS$('msname2').value||'').trim().slice(0,40)||`Memory ${PRE.length+1}`;if(PRE.length>=50){msLive('All 50 memories are used. Delete one first.');return}
  PRE.push({id:'m'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),name:nm,s:snap()});msSave();msDraw();msLive(`Saved “${nm}”.`)}
 else if(k==='pload'){const p=PRE[+v];if(p){applyPreset(p);msLive(`Loaded “${p.name}”.`)}}
 else if(k==='pover'){const p=PRE[+v];if(p){p.s=snap();msSave();msDraw();msLive(`Saved over “${p.name}”.`)}}
 else if(k==='pup'){const i=+v;if(i>0){[PRE[i-1],PRE[i]]=[PRE[i],PRE[i-1]];msSave();msDraw()}}
 else if(k==='pdel'){const i=+v,p=PRE[i];if(p){PRE.splice(i,1);CHAIN=CHAIN.filter(c=>c.id!==p.id);msSave();msDraw();msLive(`Deleted “${p.name}”.`)}}
 else if(k==='chadd'){if(PRE.length&&CHAIN.length<50){CHAIN.push({id:PRE[0].id,bars:8});msSave();msDraw()}}
 else if(k==='chdel'){CHAIN.splice(+v,1);msSave();msDraw()}
 else if(k==='treset'){ME.el=0;if(ME.on)ME.started=Date.now();msLive()}
});
P.addEventListener('input',e=>{const t=e.target;
 if(t.id==='msrange')setBpm(+t.value);
 else if(t.id==='msvol'){S.vol=clamp(+t.value/100,0,1);if(OUT&&!ME.mute)OUT.gain.value=S.vol;if(RT.g)try{RT.g.gain.setTargetAtTime(.18*clamp(S.vol,.05,1),ac.currentTime,.03)}catch(_){}msSave()}
 else if(t.dataset.mx){S.mix[t.dataset.mx]=+t.value;const o=MS$('msmx-'+t.dataset.mx);if(o)o.textContent=t.value;msSave()}});
P.addEventListener('change',e=>{const t=e.target,f=t.dataset&&t.dataset.mf;if(!f)return;const val=t.type==='checkbox'?t.checked:t.value;
 if(f==='chainOn'){chainOn=!!val;msSave();return}
 if(f.startsWith('ch.')){const i=+f.slice(3);if(CHAIN[i])CHAIN[i].id=val;msSave();return}
 if(f.startsWith('chb.')){const i=+f.slice(4);if(CHAIN[i])CHAIN[i].bars=clamp(Math.round(+val||0),0,255);msSave();return}
 if(f==='midi'){S.midi=!!val;msSave();if(S.midi)midiOn();else{midiOff();msDraw()}return}
 const path=f.split('.');let o=S;for(let i=0;i<path.length-1;i++)o=o[path[i]];const key=path[path.length-1];
 o[key]=typeof val==='boolean'?val:(typeof MSDEF[path[0]]==='object'&&typeof (MSDEF[path[0]]||{})[key]==='string')||isNaN(+val)?val:+val;
 if(f==='tc.on'){if(!val)micOffMS();else if(S.tc.src==='mic')micOnMS()}
 if((path[0]==='gr'||path[0]==='st')&&key==='top')S[path[0]].top=clamp(Math.round(+val||S.bpm+1),31,250);
 msSave();if(t.tagName==='SELECT'||t.type==='checkbox')msDraw()});
/* keys while the studio is open (capture, so the score's own Space doesn't also play) */
addEventListener('keydown',e=>{if(P.hidden)return;
 if(e.key==='Escape'){e.stopPropagation();msClose();return}
 if(e.target.closest&&e.target.closest('input[type=text],input[type=number],select,textarea'))return;
 let done=true;
 if(e.key===' '&&!(e.target.closest&&e.target.closest('button')))msToggle();
 else if(e.key==='PageDown')msToggle();
 else if(e.key==='t'||e.key==='T')tapTempo();
 else if(e.key==='ArrowUp')setBpm(S.bpm+(e.shiftKey?5:1));
 else if(e.key==='ArrowDown')setBpm(S.bpm-(e.shiftKey?5:1));
 else if(e.key==='m'||e.key==='M'){ME.mute=!ME.mute;if(OUT)OUT.gain.value=ME.mute?0:S.vol;const b=P.querySelector('[data-ms="mute"]');if(b)b.setAttribute('aria-pressed',String(ME.mute))}
 else if((e.key==='j'||e.key==='J'||e.key==='Enter')&&S.tc.on&&S.tc.src==='tap'&&!(e.target.closest&&e.target.closest('button:not(.mspad)')))tapHit();
 else done=false;
 if(done){e.preventDefault();e.stopPropagation()}},true);
P.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('.mspad')){e.preventDefault();tapHit();e.target.closest('.mspad').dataset.pd='1'}});
P.addEventListener('click',e=>{const p=e.target.closest&&e.target.closest('.mspad');if(p&&p.dataset.pd){delete p.dataset.pd;e.stopImmediatePropagation()}},true);
if(S.midi)setTimeout(()=>{S.midi=false;msSave()},0); /* MIDI needs a fresh yes each visit */
(window.SCMenuQueue=window.SCMenuQueue||[]).push(['add',{menu:'Tools',id:'ms-open',label:'Metronome studio: rhythms, coach, reference tone…',run:()=>msOpen(),group:'Practice tools',order:5,
 keywords:'metronome click beat tempo bpm tap rhythm subdivision drum pattern groove coach timing steady speed up quiet count reference tone tuning a440 pitch practice timer'}]);
window.SCMStudio={open:msOpen,close:msClose,start:msStart,stop:msStop,toggle:msToggle,setBpm,tap:tapTempo,fromPiece,toneOn,toneOff,state:()=>({S,ME,TC,PRE,CHAIN,chainOn,RT}),
 _t:{PATS,GROUPS,schedBeat,advance,judge,tcStats,barLen,quietNow,applyPreset,chainNext,midiMsg,TNAME,toneFreq}};
}

