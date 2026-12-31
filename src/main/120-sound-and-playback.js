/* ---------- Sound and playback (sound upgrade, Dec 2026) ----------
   Recorded samples from tonejs-instruments (Nicholas Brosowsky and contributors, CC BY 3.0): violin and double bass
   from Versilian Studios (VSCO), cello and nylon-string guitar from Freesound, steel-string acoustic guitar from the
   University of Iowa Musical Instrument Samples, electric guitar from Karoryfer Samples.
   Prepared for the coach (source in strings-coach-sounds/): silent lead-in trimmed, levels matched, each recording's
   tuning measured and corrected at playback (SMAN cents), and bowed notes given crossfaded loops (ls/le, seconds) so
   long notes hold without a click. SMAN rows: [note, cents sharp, bow attack s, loop start, loop end] or [note, cents]; optional [5] folder, [6] the pitch the file really sounds when it differs from its name. */
const SMAN={
 altosax:[['Cs3',0.1,0.04,1.4451,4.05],['E3',0.1,0.08,1.4955,4.05],['G3',0.1,0.04,2.3856,4.0234],['As3',0.2,0.03,1.42,4.05],['Cs4',0.0,0.03,2.3688,4.05],['E4',0.2,0.03,1.4197,4.05],['G4',-0.2,0.03,2.2821,4.05],['As4',-0.4,0.03,2.4323,4.05],['Cs5',-0.2,0.02,1.7248,4.05],['E5',0.0,0.02,2.0811,4.05],['G5',0.1,0.03,2.4185,4.05],['A5',0.0,0.07,1.567,4.05]],
 trumpet:[['C3',-0.2,0.02,2.2154,4.05,0,'C4'],['A3',1.8,0.04,1.9726,4.05],['As3',1.2,0.03,2.339,4.05,0,'As4'],['Ds4',-2.4,0.05,2.252,4.05],['F4',-0.6,0.03,1.6867,4.05],['G4',-0.5,0.04,1.9632,4.05],['D5',2.6,0.03,1.8844,4.05],['F5',4.2,0.04,1.9552,4.05],['A5',1.0,0.04,2.1562,4.05],['C6',-1.0,0.07,1.4763,4.05]],
 violin:[['G3',-1.1,0.03,2.8379,4.45],['A3',-0.8,0.02,2.7373,4.45],['C4',0.2,0.06,2.1021,4.45],['E4',3.1,0.03,2.2458,4.45],['G4',1.9,0.11,1.7109,4.45],['A4',12.8,0.04,2.7345,4.45],['C5',2.7,0.06,1.9058,4.45],['E5',14.1,0.05,1.9356,4.45],['G5',5.0,0.05,1.793,4.45],['A5',3.5,0.04,2.4765,4.45],['C6',-7.5,0.08,1.7882,4.45],['E6',13.8,0.14,2.2251,4.45],['G6',10.0,0.06,1.9704,4.45],['A6',9.2,0.02,2.7562,4.45],['C7',-0.4,0.06,1.7647,4.45]],
 cello:[['C2',0.9,0.26,1.7959,3.3554],['D2',0.3,0.05,1.6743,3.736],['Ds2',1.1,0.15,1.0442,2.9212],['F2',-1.0,0.06,1.5854,3.4537],['G2',1.8,0.21,1.5743,3.3703],['A2',0.8,0.08,1.9132,3.6315],['B2',0.7,0.19,1.3212,2.9735],['Cs3',0.6,0.15,1.4379,2.6861],['Ds3',0.1,0.42,0.9083,2.1948],['F3',0.0,0.41,1.2013,2.456],['G3',-1.2,0.29,1.2924,2.4249],['A3',-0.6,0.31,1.0289,2.5294],['B3',1.1,0.18,1.214,2.9474],['Cs4',1.1,0.32,1.0063,2.2471],['Ds4',-1.2,0.39,1.2849,2.451],['F4',0.3,0.36,1.2577,2.4461],['G4',-1.2,0.4,1.0899,2.0442],['A4',-1.0,0.39,0.9036,1.997],['B4',-0.2,0.06,1.0028,2.1426],['C5',0.9,0.23,1.2551,2.874]],
 bass:[['Fs1',1.9,0.06,2.4232,4.65],['G1',0.4,0.07,2.8128,4.65],['As1',5.4,0.26,2.0582,4.65],['C2',3.1,0.14,2.922,4.65],['D2',2.4,0.1,2.0625,4.65],['E2',1.0,0.27,1.809,4.65],['Fs2',0.5,0.36,2.2395,4.65],['Gs2',4.1,0.25,2.1463,4.65],['A2',2.0,0.25,1.6363,4.65],['Cs3',0.1,0.11,1.6623,4.65],['E3',0.7,0.21,1.9594,4.65],['Gs3',1.9,0.3,1.6511,4.65],['B3',0.7,0.22,2.0995,4.65]],
 guitar:[['E2',0.3],['Fs2',-0.5],['Gs2',0.6],['As2',-0.3],['C3',0.2],['D3',0.8],['E3',-0.2],['Fs3',-0.3],['Gs3',0.2],['As3',-0.2],['C4',0.3],['D4',-0.3],['E4',1.7],['Fs4',0.7],['Gs4',0.2],['As4',1.6],['C5',-0.4],['D5',-0.2]],
 nylon:[['E2',-0.2],['Fs2',1.6],['Gs2',0.9],['A2',1.5],['B2',0.4],['Cs3',1.6],['D3',-0.4],['E3',1.0],['Fs3',-0.5],['G3',1.4],['A3',-0.7],['B3',0.3],['Cs4',11.2],['Ds4',-0.6],['E4',6.0],['Fs4',2.0],['Gs4',3.2],['A4',-0.2],['B4',4.4],['Cs5',11.3],['Ds5',-0.3],['E5',-2.3],['Fs5',6.7],['G5',-3.3],['A5',-10.1]],
 electric:[['E2',1.1],['Fs2',5.3],['A2',4.3],['C3',1.8],['Ds3',1.0],['Fs3',1.2],['A3',2.6],['C4',-2.1],['Ds4',-0.5],['Fs4',1.0],['A4',0.6],['C5',-1.5],['Ds5',6.9],['Fs5',3.1],['A5',0.7],['C6',0.6]]};
const nm2m=n=>{const L={C:0,D:2,E:4,F:5,G:7,A:9,B:11},m=n.match(/^([A-G])(s?)(\d)$/);return(+m[3]+1)*12+L[m[1]]+(m[2]?1:0)};
/* Viola: its own sustained (arco) recordings, the viola section of VSCO 2 Community Edition by Versilian Studios
   (Sam Gossner, Simon Dalzell), CC0 public domain, http://vis.versilstudios.net/vsco-community.html (susvib, louder layer).
   Prepared like the main set (strings-coach-content/src/prep.py): lead-in trimmed, level matched, tuning measured,
   crossfaded loop. Before Jan 2027 the viola borrowed cello recordings below middle C and violin ones above. @@VIOLA-ARCO@@ */
SMAN.viola=[['C3',0.3,0.25,1.8963,4.25],['D3',0.6,0.11,2.0767,4.25],['E3',1.1,0.09,2.5262,4.25],['G3',0.2,0.07,1.7167,4.25],['B3',0.3,0.07,1.9907,4.25],['D4',-1.8,0.21,1.8953,4.25],['F4',1.0,0.07,2.1605,4.25],['A4',1.4,0.16,1.572,4.25],['C5',-0.3,0.08,2.5462,4.25],['E5',-1.1,0.1,2.1961,4.25],['G5',1.4,0.07,1.5844,4.25],['B5',-0.3,0.09,2.5117,4.25],['D6',0.5,0.24,1.4904,4.25]];
const GTONES={auto:{dir:'guitar',name:'steel-string guitar'},steel:{dir:'guitar',name:'steel-string guitar'},nylon:{dir:'nylon',name:'nylon-string guitar'},electric:{dir:'electric',name:'clean electric guitar'},drive:{dir:'electric',name:'overdriven electric guitar'}};
let gTone=(()=>{try{const v=localStorage.getItem('sc-gtone');return GTONES[v]?v:'auto'}catch(_){return'auto'}})();
/* Auto: steel-string acoustic, but overdriven electric while a Rock school piece is loaded */
const rockStep=()=>{try{return!!(PATH.step&&/^rk/.test(PATH.step.g))}catch(_){return false}};
const effTone=()=>gTone==='auto'?(rockStep()?'drive':'steel'):gTone;
const sndDir=id=>id==='guitar'?GTONES[effTone()].dir:id;
const BK={},banks={};
/* banks.guitar follows the chosen guitar sound (and Rock school in Auto), loading it on first use */
Object.defineProperty(banks,'guitar',{enumerable:true,get(){const d=sndDir('guitar');if(!BK[d])loadDir(d);return BK[d]},set(){}});
function sndName(){return inst.id==='guitar'?GTONES[effTone()].name:inst.name.toLowerCase()}
function gToneUI(){
 let row=$('gtoneRow');
 if(!row){const lab=$('snd')&&$('snd').closest('label');if(!lab)return;
  row=document.createElement('label');row.className='row2';row.id='gtoneRow';
  row.innerHTML='<span>Guitar sound</span><select id="gtone"><option value="auto">Auto: acoustic, electric for Rock school</option><option value="steel">Steel-string acoustic</option><option value="nylon">Nylon-string (classical)</option><option value="electric">Electric, clean</option><option value="drive">Electric, overdriven</option></select>';
  lab.insertAdjacentElement('afterend',row);
  $('gtone').addEventListener('change',e=>setGuitarTone(e.target.value));}
 $('gtone').value=gTone;row.hidden=inst.id!=='guitar';
}
function setGuitarTone(v){
 if(!GTONES[v])return;gTone=v;try{localStorage.setItem('sc-gtone',v)}catch(_){}
 if(inst.id==='guitar')loadBank('guitar');sndStatus();
 if(inst.id==='guitar'){try{vsegSync();if(scene){buildBoard();drawMarks()}}catch(_){}}
}
function sndStatus(){gToneUI();const b=banks[inst.id],el=$('sndst');if(!el)return;el.textContent=!b||b.state==='loading'?'Loading '+sndName()+' sounds…':b.state==='ready'?'Recorded '+sndName():'Simple synth (recordings unavailable)'}
function loadBank(id){return loadDir(sndDir(id))}
function loadDir(dir){
 if(BK[dir])return BK[dir].p;
 const b=BK[dir]={state:'loading',list:[],bowed:dir in{violin:1,viola:1,cello:1,bass:1,altosax:1,trumpet:1}};
 const OC=window.OfflineAudioContext||window.webkitOfflineAudioContext;
 if(dir!=='guitar'&&dir!=='nylon'&&dir!=='electric')banks[dir]=b;
 if(!OC||!window.fetch||!SMAN[dir]){b.state='failed';b.p=Promise.resolve();sndStatus();return b.p}
 const dc=new OC(1,1,44100);
 const dec=ab=>new Promise((res,rej)=>{const r=dc.decodeAudioData(ab,res,rej);if(r&&r.then)r.then(res,rej)});
 b.p=Promise.all(SMAN[dir].map(r=>fetch('snd/'+(r[5]||dir)+'/'+r[0]+'.mp3').then(x=>{if(!x.ok)throw new Error(x.status);return x.arrayBuffer()}).then(dec)
   .then(buf=>({m:nm2m(r[6]||r[0]),c:r[1]||0,a:r[2]||0,ls:r[3]||0,le:r[4]||0,buf}))))
  .then(list=>{b.list=list.sort((x,y)=>x.m-y.m);b.state='ready'}).catch(()=>{b.state='failed'}).then(sndStatus);
 sndStatus();return b.p;
}
let rev=null,ibus=null,drv=null;const act=[];
/* small practice room: stereo, darker as it decays, with a few early reflections (about 1.2 s) */
function roomIR(){
 const sr=ac.sampleRate,len=Math.floor(sr*1.4),ir=ac.createBuffer(2,len,sr);
 const er=[[.0071,.5],[.0113,.38],[.0167,.3],[.0229,.24],[.0293,.18],[.0371,.14]];
 for(let c=0;c<2;c++){const d=ir.getChannelData(c);let lp=0;
  for(let i=0;i<len;i++){const t=i/sr,k=.2+.75*Math.min(1,t/1.1);lp+=((Math.random()*2-1)-lp)*(1-k);d[i]=lp*Math.exp(-t*5.6)*Math.min(1,t/.012)*(1+2.2*k)}
  er.forEach(([t,a],j)=>{d[Math.floor((t+(c?.0009*j:0))*sr)]+=a*(j%2^c?-1:1)})}
 return ir;
}
function audio(){
 if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ac=new A();master=ac.createGain();master.gain.value=.5;master.connect(ac.destination);
  /* instruments go through a gentle limiter so guitar chords don't clip; the metronome does not */
  ibus=ac.createGain();
  try{const cp=ac.createDynamicsCompressor();cp.threshold.value=-8;cp.knee.value=8;cp.ratio.value=4;cp.attack.value=.004;cp.release.value=.2;ibus.connect(cp);cp.connect(master)}catch(_){ibus.connect(master)}
  try{rev=ac.createConvolver();rev.buffer=roomIR();const wet=ac.createGain();wet.gain.value=.17;master.connect(rev);rev.connect(wet);wet.connect(ac.destination)}catch(_){}}
 if(ac.state==='suspended')ac.resume().catch(()=>{});return ac;
}
/* overdrive for the electric guitar: soft clipping, then a speaker-like band limit */
function driveIn(){
 if(drv)return drv;
 const pre=ac.createGain();pre.gain.value=4;const ws=ac.createWaveShaper(),n=2048,cu=new Float32Array(n);
 for(let i=0;i<n;i++){const x=i/(n-1)*2-1;cu[i]=Math.tanh(2.2*x)/Math.tanh(2.2)}
 ws.curve=cu;try{ws.oversample='4x'}catch(_){}
 const hp=ac.createBiquadFilter();hp.type='highpass';hp.frequency.value=90;
 const mid=ac.createBiquadFilter();mid.type='peaking';mid.frequency.value=900;mid.Q.value=.8;mid.gain.value=3;
 const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=4200;lp.Q.value=.7;
 const out=ac.createGain();out.gain.value=.3;
 pre.connect(ws);ws.connect(hp);hp.connect(mid);mid.connect(lp);lp.connect(out);out.connect(ibus);
 return drv=pre;
}
function track(src,g,pb){const v={src,g,pb};act.push(v);src.onended=()=>{const i=act.indexOf(v);if(i>=0)act.splice(i,1)}}
/* fade out notes that playback scheduled (not reference tones) when playback stops */
function hush(){
 if(!ac)return;const now=ac.currentTime;
 for(const v of act.slice()){if(!v.pb)continue;try{const p=v.g.gain;if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(now);else{p.cancelScheduledValues(now);p.setValueAtTime(p.value,now)}p.setTargetAtTime(0,now,.03);v.src.stop(now+.2)}catch(_){}}
}
function voice(m,when,d){
 const b=banks[inst.id];
 if(!(b&&b.state==='ready'&&b.list.length)){synth(m,when,d);return}
 let s=b.list[0];for(const x of b.list)if(Math.abs(x.m-m)<Math.abs(s.m-m))s=x;
 const src=ac.createBufferSource(),g=ac.createGain(),rate=Math.pow(2,(m-s.m-s.c/100)/12);
 src.buffer=s.buf;src.playbackRate.value=rate;src.connect(g);
 const tn=inst.id==='guitar'?effTone():'';
 g.connect(tn==='drive'?driveIn():ibus);
 const vv=1+(Math.random()-.5)*.06;let end;
 if(b.bowed){
  end=when+Math.max(.12,d);
  /* short notes skip some of a slow bow attack so quick passages stay clear */
  const off=d<.45&&s.a>.06?Math.min(s.a*.55,.16):0,pk=.8*vv;
  if(s.le>s.ls&&off+(end-when+.3)*rate>s.le-.05){src.loop=true;src.loopStart=s.ls;src.loopEnd=s.le}
  g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(pk,when+(off?.012:.03));g.gain.setValueAtTime(pk,end);
  g.gain.setTargetAtTime(0,end,Math.min(.08,.035+d*.04));
  src.start(when,off);src.stop(end+.5);
 }else{
  const len=s.buf.duration/rate,pk=(tn==='electric'||tn==='drive'?.85:.75)*vv;
  end=when+Math.min(len,d+(tn==='nylon'?.5:.4));
  g.gain.setValueAtTime(pk,when);g.gain.setValueAtTime(pk,end);g.gain.setTargetAtTime(0,end,.06);
  src.start(when);src.stop(Math.min(when+len,end+.45));
 }
 track(src,g,playing);
}
function synth(m,when,d){
 const f=440*Math.pow(2,(m-69)/12),g=ac.createGain(),lp=ac.createBiquadFilter();lp.type='lowpass';g.connect(ibus||master);lp.connect(g);
 if(inst.bowed||inst.wind){
  lp.frequency.value=Math.min(4200,f*7);const o1=ac.createOscillator(),o2=ac.createOscillator(),lf=ac.createOscillator(),lg=ac.createGain();
  o1.type=o2.type='sawtooth';o1.frequency.value=f;o2.frequency.value=f*1.004;lf.frequency.value=5.4;lg.gain.value=f*.004;
  lf.connect(lg);lg.connect(o1.frequency);lg.connect(o2.frequency);o1.connect(lp);o2.connect(lp);
  const e=when+Math.max(.1,d);g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(.16,when+.06);g.gain.setValueAtTime(.16,e);g.gain.linearRampToValueAtTime(0,e+.12);
  for(const o of[o1,o2,lf]){o.start(when);o.stop(e+.2)}
 }else{
  const o=ac.createOscillator(),o2=ac.createOscillator();o.type='triangle';o2.type='sawtooth';o.frequency.value=f;o2.frequency.value=f;
  const g2=ac.createGain();g2.gain.value=.35;o.connect(lp);o2.connect(g2);g2.connect(lp);
  const e=when+Math.min(2.4,d+1);lp.frequency.setValueAtTime(Math.min(8000,f*9),when);lp.frequency.exponentialRampToValueAtTime(f*1.6,when+.45);
  g.gain.setValueAtTime(.0001,when);g.gain.exponentialRampToValueAtTime(.22,when+.006);g.gain.exponentialRampToValueAtTime(.0001,e);
  for(const x of[o,o2]){x.start(when);x.stop(e+.05)}
 }
}
window.SCSound={hush,setGuitarTone,guitarTone:()=>gTone,guitarSound:effTone,guitarTones:()=>Object.keys(GTONES),
 tuning:id=>(SMAN[sndDir(id||inst.id)]||[]).map(r=>({note:r[0],cents:r[1]}))};
