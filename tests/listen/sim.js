/* Strings Coach test program: simulated students on violin, cello, double bass and guitar.
   After Scale Practice's test program: each student makes known mistakes; the audio is synthesised and run through the
   same Listen engine and marking the page uses; a case passes only if every note gets exactly the expected mark.
   Run: node sim.js [hard] */
global.ChordCheck=require('./chord_check.js');
const L=require('./listen.js');
const HARD=process.argv.includes('hard');
const SR=+(process.env.SR||48000);

/* deterministic PRNG (mulberry32) */
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6d2b79f5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}

/* a string tone: 24 harmonics with a random tilt, slight inharmonicity, delayed vibrato (bowed), bow or pluck attack */
function addNote(buf,r,m,cents,start,end,kind,amp){
 const f0=L.hz(m)*Math.pow(2,cents/1200),bowed=kind!=='guitar',B=bowed?0:8e-5,vibC=HARD?30:12,vib=bowed?(Math.pow(2,vibC/1200)-1):0,tilt=.6+r()*.8;
 const hs=[],ph=[];for(let h=1;h<=24;h++){let a=Math.pow(h,-tilt)*(.5+r());if(h===1&&m<45)a*=.3;hs.push(a);ph.push(r()*6.283)}
 const i0=Math.max(0,Math.floor(start*SR)),i1=Math.min(buf.length,Math.floor(end*SR)),w=2*Math.PI*(5+r());
 for(let i=i0;i<i1;i++){const t=(i-i0)/SR,dur=(i1-i0)/SR;
  const env=bowed?Math.min(1,t/.04)*Math.min(1,(dur-t)/.03):Math.min(1,t/.003)*Math.exp(-t*1.2)*Math.min(1,(dur-t)/.02);
  const vd=bowed?vib*Math.min(1,Math.max(0,(t-.15)/.2)):0,T=t+vd*(1-Math.cos(w*t))/w;
  let s=0;for(let h=1;h<=24;h++){const f=h*f0*Math.sqrt(1+B*h*h);if(f>SR*.45)break;s+=hs[h-1]*Math.sin(2*Math.PI*f*T+ph[h-1])}
  /* bow or pluck noise at the start */
  const nz=(bowed?.25:.6)*Math.exp(-t/.02)*(r()*2-1);
  buf[i]+=amp*(s*env+nz)}
}

/* written passages (sounding pitch): single-line scales and repeated notes, and double stops / chords */
const SCALE=(root,iv,oct)=>{const o=[];for(let k=0;k<oct;k++)for(const x of iv)o.push(root+12*k+x);o.push(root+12*oct);return o.concat(o.slice(0,-1).reverse())};
const MAJ=[0,2,4,5,7,9,11];
const INST={
 violin:{lo:55,hi:93,minHz:180,maxHz:2200,win:1024,bpm:96,scale:SCALE(55,MAJ,2),rep:[69,69,69,71,71,71,73,73,74,74,74],chords:[[59,67],[64,67],[62,69],[55,62],[60,69],[69,76],[67,74],[64,72]]},
 cello:{lo:36,hi:76,minHz:60,maxHz:1000,win:1024,bpm:80,scale:SCALE(36,MAJ,2),rep:[48,48,48,50,50,50,52,52,53,53,53],chords:[[53,62],[52,55],[55,62],[43,55],[48,57],[57,64],[50,57],[45,53]]},
 bass:{lo:28,hi:67,minHz:38,maxHz:500,win:2048,bpm:72,scale:SCALE(31,MAJ,2),rep:[36,36,36,38,38,38,40,40,41,41,41],chords:[[43,50],[45,52],[48,55],[41,50],[43,52],[38,45]]},
 guitar:{lo:40,hi:83,minHz:75,maxHz:1400,win:1024,lpHz:900,bpm:90,scale:SCALE(40,MAJ,2),rep:[57,57,57,59,59,59,61,61,62,62,62],chords:[[48,52,55,60,64],[43,47,50,55,59,67],[50,57,62,66],[45,52,57,60,64],[40,47,52,56,59,64],[41,48,53,57,60,65]]}
};

/* students: edits per written index -> expected grade */
function students(n,isChord){
 const pick=(k,c)=>{const o=[];for(let j=0;j<c;j++)o.push(1+Math.floor((j+1)*(n-2)/(c+1)));return o};
 if(!isChord)return{
  accurate:()=>({}),
  'out of tune':()=>{const [a,b]=pick(0,2);return{[a]:{cents:37,exp:'tune'},[b]:{cents:-37,exp:'tune'}}},
  'wrong notes':()=>{const [a,b]=pick(0,2);return{[a]:{dm:1,exp:'wrong'},[b]:{dm:-2,exp:'wrong'}}},
  'rushing and dragging':()=>{const [a,b]=pick(0,2);return{[a]:{shift:.22,exp:'late'},[b]:{shift:-.2,exp:'early'}}},
  'missed notes':()=>{const [a,b]=pick(0,2);return{[a]:{miss:1,exp:'missed'},[b]:{miss:1,exp:'missed'}}},
  mixed:()=>{const [a,b,c,d]=pick(0,4);return{[a]:{dm:2,exp:'wrong'},[b]:{cents:40,exp:'tune'},[c]:{shift:.22,exp:'late'},[d]:{miss:1,exp:'missed'}}}};
 return{
  accurate:()=>({}),
  'note missing':()=>{const [a]=pick(0,1);return{[a]:{drop:1,exp:'part'}}},
  'one note wrong':()=>{const [a]=pick(0,1);return{[a]:{wrongTop:1,exp:'part'}}},
  'out of tune':()=>{const [a]=pick(0,1);return{[a]:{centsTop:35,exp:'tune'}}},
  'late and early':()=>{const [a,b]=pick(0,2);return{[a]:{shift:.22,exp:'late'},[b]:{shift:-.2,exp:'early'}}},
  'missed chord':()=>{const [a]=pick(0,1);return{[a]:{miss:1,exp:'missed'}}}};
}

/* run one take: returns per-target grades */
function take(name,inst,line,isChord,edits,seed){
 const I=INST[inst],r=rng(seed),beat=60/I.bpm,dur=isChord?2*beat:beat,lead=.6;
 const targets=line.map((x,i)=>({i,m:isChord?null:x,ms:isChord?x:[x],onset:lead+i*dur,dur}));
 const total=lead+line.length*dur+1;const buf=new Float32Array(Math.ceil(total*SR));
 const starts=targets.map((T,i)=>T.onset+((edits[i]&&edits[i].shift)!=null?edits[i].shift:(r()*2-1)*.03));
 targets.forEach((T,i)=>{const e=edits[i]||{};if(e.miss)return;const end=(i+1<targets.length?starts[i+1]:T.onset+T.dur)-Math.min(.05,.06*T.dur);
  let ms=T.ms.slice().sort((a,b)=>a-b);const top=(()=>{for(let j=ms.length-1;j>0;j--)if(!ms.some(x=>x<ms[j]&&[12,19,24,31,36].includes(ms[j]-x)))return j;return ms.length-1})();
  if(e.drop)ms.splice(top,1);if(e.wrongTop)ms[top]+=1;if(e.dm)ms=ms.map(m=>m+e.dm);
  const amp=(HARD?.05:.12)/Math.sqrt(ms.length);
  ms.forEach((m,k)=>addNote(buf,r,m,e.cents!=null?e.cents:(k===top&&e.centsTop)?e.centsTop:(r()*2-1)*8,starts[i],end,inst,amp))});
 /* room noise */
 const nz=HARD?Math.pow(10,-40/20):Math.pow(10,-54/20);for(let i=0;i<buf.length;i++)buf[i]+=nz*(r()+r()+r()+r()-2)*1.2;
 /* analyse exactly as the page does: decimate by 2, push in 64-sample blocks */
 const x=L.decimate(buf),rate=SR/2,frames=[],cfr=[];
 const en=L.engine({rate,minHz:I.minHz,maxHz:I.maxHz,yinWindow:I.win,gate:.01,spec:isChord,lpHz:I.lpHz},{frame:f=>frames.push(f),spec:s=>{
  if(!isChord)return;const t=s.time;let k=-1;for(const T of targets)if(t>=T.onset+.12&&t<T.onset+T.dur-.22)k=T.i;if(k<0||!s.loud)return;
  cfr.push({t,k,res:ChordCheck.check(s.db,s.sr,s.N,targets[k].ms,{minHz:I.minHz*.9,lowMidi:I.lo})})}});
 for(let i=0;i<x.length;i+=64)en.push(x.subarray(i,i+64),i/rate);
 const cfg={minEventFrames:3,maxGapFrames:2,settleFrames:4,hyst:.45,search:.3,wrong:50,cents:25,time:.12,latency:0};
 const ons=L.onsets(frames);
 if(isChord)return{res:targets.map(T=>L.gradeChord(T,cfr,ons,cfg)),frames,ons};
 const evs=L.segment(frames,cfg,ons);
 return{res:L.alignSingle(targets,evs,cfg),frames,ons,evs};
}

let pass=0,total=0,terr=[],cerr=[];const bias={};const fails=[];
for(const inst of Object.keys(INST)){const I=INST[inst];
 for(const [kind,line,isChord] of [['scale',I.scale,false],['repeated notes',I.rep,false],['chords',I.chords,true]]){
  const S=students(line.length,isChord);let seed=7;
  for(const [sname,mk] of Object.entries(S)){
   if(kind==='repeated notes'&&sname!=='accurate'&&sname!=='missed notes')continue;
   const ed=mk(),{res}=take(sname,inst,line,isChord,ed,seed++);total++;
   const exp=line.map((_,i)=>ed[i]?ed[i].exp:'ok'),got=res.map(x=>x.st);
   const ok=exp.every((e,i)=>e===got[i]);if(ok)pass++;else fails.push(`${inst} ${kind} · ${sname}: `+exp.map((e,i)=>e===got[i]?'.':`${i}:${got[i]}(want ${e}${res[i].dt!=null?', '+Math.round(res[i].dt)+'ms':''}${res[i].ct!=null?', '+Math.round(res[i].ct)+'c':''})`).join(' '));
   res.forEach((x,i)=>{if(exp[i]==='ok'&&x.st==='ok'){if(x.dt!=null)terr.push(Math.abs(x.dt));if(x.ct!=null){cerr.push(Math.abs(x.ct));(bias[inst]=bias[inst]||[]).push(x.ct)}}});
  }}}
fails.forEach(f=>console.log('FAIL',f));for(const k in bias)console.log('mean signed tuning',k,(bias[k].reduce((a,b)=>a+b,0)/bias[k].length).toFixed(1),'c');
const mean=a=>a.length?(a.reduce((p,q)=>p+q,0)/a.length).toFixed(1):'-';
console.log(`${HARD?'HARD ':''}${pass}/${total} takes fully right · mean timing error ${mean(terr)} ms · mean tuning error ${mean(cerr)} cents (single notes include vibrato)`);

/* blind multi-pitch (Find my note): single notes and chords, how often the exact set is found */
{let ok=0,n=0;const bad=[];
 for(const inst of Object.keys(INST)){const I=INST[inst],r=rng(99);const maxN=inst==='guitar'?6:2;
  const sets=I.chords.map(c=>({c,exp:[...new Set(c)].filter(m=>!c.some(x=>x<m&&(m-x)%12===0))}));
  for(let k=0;k<10;k++){const m=I.lo+Math.floor(r()*(Math.min(I.hi,I.lo+30)-I.lo));sets.push({c:[m],exp:[m]})}
  for(const s of sets){const N=8192,buf=new Float32Array(Math.ceil(.8*SR));s.c.forEach(m=>addNote(buf,r,m,(r()*2-1)*8,0,.8,inst,.1));
   const x=L.decimate(buf);let last=null;const en=L.engine({rate:SR/2,minHz:I.minHz,maxHz:I.maxHz,yinWindow:I.win,spec:true},{spec:sp=>last=sp});en.push(x,0);
   const got=L.multiPitch(last.db,last.sr,last.N,{lo:I.lo,hi:I.hi,max:maxN,minHz:I.minHz*.9});n++;
   const want=s.exp.slice().sort((a,b)=>a-b).join(','),g=got.slice().sort((a,b)=>a-b).join(',');if(want===g)ok++;else bad.push(`${inst} [${s.c}] → [${got}] want [${want}]`)}}
 bad.slice(0,20).forEach(b=>console.log('MP',b));console.log(`Find my note (blind): ${ok}/${n} exact`)}
