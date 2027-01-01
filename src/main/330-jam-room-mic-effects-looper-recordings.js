/* ---------- Jam room (window.SCJam): mic, effects, looper, recordings, motif lab. Source: strings-coach-jam/ ---------- */
(()=>{
/* ---------- Jam room core: pure functions, no browser needed (tested in Node with test.js) ---------- */
const JC=(()=>{
const MODES={
 major:{n:'Major',iv:[0,2,4,5,7,9,11]},
 minor:{n:'Natural minor',iv:[0,2,3,5,7,8,10]},
 dorian:{n:'Dorian',iv:[0,2,3,5,7,9,10]},
 mixo:{n:'Mixolydian',iv:[0,2,4,5,7,9,10]},
 pmaj:{n:'Major pentatonic',iv:[0,2,4,7,9]},
 pmin:{n:'Minor pentatonic',iv:[0,3,5,7,10]},
 blues:{n:'Blues',iv:[0,3,5,6,7,10]}
};
/* the seven-note mode used for "diatonic" moves when the jam scale is a five or six-note scale */
const PARENT={major:'major',minor:'minor',dorian:'dorian',mixo:'mixo',pmaj:'major',pmin:'minor',blues:'minor'};
const PCN=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const pcOf=m=>((Math.round(m)%12)+12)%12;
const nm=m=>PCN[pcOf(m)]+(Math.floor(Math.round(m)/12)-1);
const key=(pc,mode)=>({pc:((pc%12)+12)%12,mode:MODES[mode]?mode:'major'});
const ivs=k=>MODES[PARENT[k.mode]].iv;
const inScale=(m,k)=>MODES[k.mode].iv.includes(((pcOf(m)-k.pc)%12+12)%12);
/* scale-degree position of a pitch in the parent mode: whole steps from the tonic of octave 0, plus a chromatic remainder */
function toDeg(m,k){const iv=ivs(k),r=Math.round(m)-k.pc,o=Math.floor(r/12),s=((r%12)+12)%12;let i=iv.length-1;while(i>0&&iv[i]>s)i--;return{d:o*iv.length+i,a:s-iv[i]}}
function fromDeg(d,a,k){const iv=ivs(k),n=iv.length,o=Math.floor(d/n),i=((d%n)+n)%n;return k.pc+12*o+iv[i]+(a||0)}
const clone=M=>M.map(x=>Object.assign({},x));
const total=M=>M.reduce((s,x)=>s+x.d,0);
const pitched=M=>M.filter(x=>x.m!=null);

/* ---- transformations. A motif is [{m (MIDI, null = rest), d (beats)}] ---- */
const T={
 repeat:M=>clone(M),
 real:(M,k,p)=>M.map(x=>({m:x.m==null?null:x.m+(p&&p.n||0),d:x.d})),
 /* tonal sequence: every note moves the same number of scale steps, accidentals kept */
 step:(M,k,p)=>{const n=p&&p.n||0;return M.map(x=>{if(x.m==null)return{m:null,d:x.d};const g=toDeg(x.m,k);return{m:fromDeg(g.d+n,g.a,k),d:x.d}})},
 /* mirror the shape around the first note, counting scale steps */
 invert:(M,k)=>{const f=pitched(M)[0];if(!f)return clone(M);const a=toDeg(f.m,k).d;return M.map(x=>{if(x.m==null)return{m:null,d:x.d};const g=toDeg(x.m,k);return{m:fromDeg(2*a-g.d,g.a?-g.a:0,k),d:x.d}})},
 retro:M=>clone(M).reverse(),
 retroInv:(M,k)=>T.invert(clone(M).reverse(),k),
 augment:M=>M.map(x=>({m:x.m,d:x.d*2})),
 diminish:M=>M.map(x=>({m:x.m,d:Math.max(.25,x.d/2)})),
 /* head = the first half of the notes, tail = the last half (at least two notes) */
 head:M=>{const P=M.length,n=Math.max(2,Math.ceil(P/2));return clone(M.slice(0,n))},
 tail:M=>{const P=M.length,n=Math.max(2,Math.floor(P/2));return clone(M.slice(P-n))},
 /* decorate: the longest notes get an upper neighbour note in the middle */
 decorate:(M,k)=>{const out=[];const L=Math.max(...M.map(x=>x.m==null?0:x.d));
  M.forEach(x=>{if(x.m!=null&&x.d>=1&&x.d===L){const g=toDeg(x.m,k),h=x.d/2,q=Math.min(.5,h/2);out.push({m:x.m,d:h},{m:fromDeg(g.d+1,0,k),d:q},{m:x.m,d:x.d-h-q})}else out.push({m:x.m,d:x.d})});return out},
 /* answer: same rhythm; the last note lands on the nearest tonic, the note before it on a step next to the tonic */
 answer:(M,k)=>{const out=clone(M),P=out.map((x,i)=>x.m==null?-1:i).filter(i=>i>=0);if(!P.length)return out;
  const li=P[P.length-1],last=out[li].m,o=Math.round((last-k.pc)/12),tonic=k.pc+12*o;out[li].m=tonic;
  if(P.length>1){const pi=P[P.length-2],g=toDeg(tonic,k);out[pi].m=fromDeg(g.d+(out[pi].m>=tonic?1:-1),0,k)}
  if(out[li].d<1)out[li].d=Math.min(2,out[li].d*2);return out}
};
/* widen every leap by one scale step (steps stay steps) */
T.expand=(M,k)=>{const P=pitched(M);if(P.length<2)return clone(M);let prev=null,cur=null;
 return M.map(x=>{if(x.m==null)return{m:null,d:x.d};const g=toDeg(x.m,k);if(prev==null){prev=cur=g.d;return{m:x.m,d:x.d}}
  let st=g.d-prev;prev=g.d;if(Math.abs(st)>=2)st+=Math.sign(st);cur+=st;return{m:fromDeg(cur,g.a,k),d:x.d}})};
const MOVES=[
 {id:'repeat',n:'Repeat',why:'Say it again so the listener remembers it.'},
 {id:'stepUp',n:'Sequence up a step',f:(M,k)=>T.step(M,k,{n:1}),why:'The same shape starting one scale step higher: builds energy.'},
 {id:'stepDown',n:'Sequence down a step',f:(M,k)=>T.step(M,k,{n:-1}),why:'The same shape a step lower: relaxes the line.'},
 {id:'thirdUp',n:'Sequence up a third',f:(M,k)=>T.step(M,k,{n:2}),why:'A bigger lift: same shape, two scale steps higher.'},
 {id:'invert',n:'Inversion',why:'Upside down: every step up becomes a step down.'},
 {id:'retro',n:'Retrograde',why:'Backwards: the last note comes first.'},
 {id:'retroInv',n:'Retrograde inversion',why:'Backwards and upside down.'},
 {id:'augment',n:'Augmentation',why:'Every note twice as long: calmer, grander.'},
 {id:'diminish',n:'Diminution',why:'Every note half as long: busier, more urgent.'},
 {id:'head',n:'Fragment (beginning)',why:'Just the first part: a short piece you can repeat or sequence.'},
 {id:'tail',n:'Fragment (ending)',why:'Just the last part.'},
 {id:'decorate',n:'Decorate',why:'A neighbour note added to the long notes.'},
 {id:'expand',n:'Widen the leaps',why:'Leaps get one step wider; steps stay steps.'},
 {id:'answer',n:'Answer (end on the home note)',why:'Same rhythm, but it comes home to the tonic: a full stop.'},
 {id:'real',n:'Transpose up a tone',f:(M,k)=>T.real(M,k,{n:2}),why:'Every note exactly a tone higher, even outside the key.'}
];
MOVES.forEach(x=>{if(!x.f)x.f=T[x.id]});
const MOVE=Object.fromEntries(MOVES.map(x=>[x.id,x]));
/* a phrase plan: each part is a move applied to the motif, or 'frag+stepUp' style chains applied left to right */
function applyChain(M,k,chain){return String(chain).split('+').reduce((acc,id)=>MOVE[id]?MOVE[id].f(acc,k):acc,clone(M))}
const PLANS={
 sentence:{n:'Sentence',parts:['repeat','stepUp','head','head+stepUp','answer'],how:'Idea, idea moved up, then shorter pieces that drive to an ending on the home note.'},
 period:{n:'Question and answer',parts:['repeat','stepDown','repeat','answer'],how:'Two halves that start the same; the second one comes home.'},
 mirror:{n:'Mirror',parts:['repeat','invert','retro','answer'],how:'The idea, its upside-down version, then backwards, then home.'},
 grow:{n:'Grow and shrink',parts:['augment','repeat','diminish','diminish+stepUp','answer'],how:'Slow, normal, fast, faster and higher, then home.'}
};
function buildPhrase(M,k,parts){const out=[],segs=[];let q=0;
 for(const p of parts){const s=applyChain(M,k,p);segs.push({part:p,q,len:total(s)});s.forEach(x=>out.push(x));q+=total(s)}
 return{notes:out,segs}}
/* fit a melody into a range: move the whole thing by octaves, then fold any note still outside */
function fitRange(M,lo,hi){const P=pitched(M);if(!P.length)return clone(M);
 const mn=Math.min(...P.map(x=>x.m)),mx=Math.max(...P.map(x=>x.m)),mid=(mn+mx)/2,want=(lo+hi)/2;let sh=12*Math.round((want-mid)/12);
 while(mn+sh<lo&&mx+sh+12<=hi)sh+=12;while(mx+sh>hi&&mn+sh-12>=lo)sh-=12;
 return M.map(x=>{if(x.m==null)return{m:null,d:x.d};let m=x.m+sh;while(m<lo)m+=12;while(m>hi)m-=12;return{m,d:x.d}})}

/* ---- from pitch frames to notes. frames: [{time, voiced, m, rms}] about every 10 ms ---- */
function segment(frames,o){o=o||{};const minDur=o.minDur||.07,gap=o.gap||.06,out=[];let cur=null,run=[],quiet=0;
 const close=()=>{if(cur&&cur.t1-cur.t0>=minDur){const v=cur.ms.slice().sort((a,b)=>a-b);cur.m=Math.round(v[v.length>>1]);out.push({t:cur.t0,d:cur.t1-cur.t0,m:cur.m})}cur=null};
 for(const f of frames){
  if(!f.voiced||f.m==null){quiet++;if(cur&&f.time-cur.t1>gap)close();continue}
  quiet=0;
  if(cur){const med=cur.ms.slice(-5).sort((a,b)=>a-b),c=med[med.length>>1];
   if(Math.abs(f.m-c)<.6||(f.onset===false&&Math.abs(f.m-c)<.9)){cur.ms.push(f.m);cur.t1=f.time;run=[];continue}
   /* a different pitch has to hold for three frames before it starts a new note */
   run.push(f);if(run.length<3)continue;const rv=run.map(x=>x.m).sort((a,b)=>a-b),rm=rv[1];
   if(run.every(x=>Math.abs(x.m-rm)<.6)){close();cur={t0:run[0].time,t1:f.time,ms:run.map(x=>x.m)};run=[]}else run.shift();continue}
  cur={t0:f.time,t1:f.time,ms:[f.m]}}
 close();
 /* two notes of the same pitch joined by a tiny gap are one note */
 const merged=[];for(const n of out){const p=merged[merged.length-1];if(p&&p.m===n.m&&n.t-(p.t+p.d)<(o.join||.03))p.d=n.t+n.d-p.t;else merged.push(Object.assign({},n))}
 return merged}
/* snap to a grid of beats (0.5 = quavers, 0.25 = semiquavers) from a start time on the beat */
function quantise(N,bpm,t0,grid,maxBeats){grid=grid||.5;const spb=60/bpm,M=[];if(!N.length)return M;
 const qs=N.map(n=>Math.max(0,Math.round((n.t-t0)/spb/grid)*grid));let q=0;
 N.forEach((n,i)=>{let s=qs[i];if(i>0&&s<=qs[i-1])s=qs[i-1]+grid;qs[i]=s;if(maxBeats&&s>=maxBeats)return;
  if(s>q)M.push({m:null,d:s-q});const nx=i<N.length-1?Math.max(qs[i+1],s+grid):Math.max(s+grid,Math.round((n.t+n.d-t0)/spb/grid)*grid);
  let d=Math.max(grid,nx-s);if(i===N.length-1){d=Math.max(grid,Math.round(n.d/spb/grid)*grid)}if(maxBeats)d=Math.min(d,maxBeats-s);if(d<=0)return;
  M.push({m:n.m,d});q=s+d});
 while(M.length&&M[0].m==null)M.shift();return M}

/* ---- what did the student do with the motif? Compare pitch shapes and rhythms ---- */
const ivList=P=>P.slice(1).map((x,i)=>x.m-P[i].m);
const dgList=(P,k)=>{const g=P.map(x=>toDeg(x.m,k).d);return g.slice(1).map((v,i)=>v-g[i])};
const eqA=(a,b,tol)=>{if(a.length!==b.length||!a.length)return false;let bad=0;for(let i=0;i<a.length;i++)if(a[i]!==b[i])bad++;return bad<=(tol||0)};
const sgn=a=>a.map(Math.sign);
function rhythmRatio(A,B){if(A.length!==B.length||!A.length)return null;const r=B[0].d/A[0].d;
 for(let i=0;i<A.length-1;i++){/* the last note's length is free: players hold it as long as they like */if(Math.abs(B[i].d/A[i].d-r)>.26*r)return null}return r}
function classify(M,A,k){const P=pitched(M),Q=pitched(A),res={labels:[],main:null,score:0};
 if(P.length<2||Q.length<2){res.main='too-short';return res}
 const tol=n=>n>=5?1:0,iM=ivList(P),iA=ivList(Q),dM=dgList(P,k),dA=dgList(Q,k);
 const rr=rhythmRatio(P,Q),rrR=rhythmRatio(P.slice().reverse(),Q);
 const tr=Q[0].m-P[0].m,trd=toDeg(Q[0].m,k).d-toDeg(P[0].m,k).d;
 const add=(id,n,s)=>{res.labels.push({id,n,s});if(s>res.score){res.score=s;res.main=id}};
 const near=(a,b)=>eqA(a,b,0)?1:eqA(a,b,tol(a.length+1))?.8:0;
 let s;
 if((s=near(iA,iM))){if(tr===0)add('repeat','Repeat',s);else add('real',`Transposed ${tr>0?'up':'down'} ${Math.abs(tr)} semitone${Math.abs(tr)===1?'':'s'}`,s*.98)}
 if(tr!==0&&(s=near(dA,dM)))add('step',`Sequence ${trd>0?'up':'down'} ${Math.abs(trd)} scale step${Math.abs(trd)===1?'':'s'}`,s*.97);
 if((s=near(dA,dM.map(v=>-v)))&&dM.some(v=>v!==0))add('invert','Inversion',s*.96);
 const dR=dgList(P.slice().reverse(),k);
 if((s=near(dA,dR))&&!eqA(dM,dR,0))add('retro','Retrograde',s*.95);
 if((s=near(dA,dR.map(v=>-v)))&&!eqA(dM,dR.map(v=>-v),0)&&dM.some(v=>v!==0))add('retroInv','Retrograde inversion',s*.94);
 /* fragment: the answer's shape is a run inside the motif's shape */
 if(Q.length<P.length&&Q.length>=2){for(let i=0;i+dA.length<=dM.length;i++)if(eqA(dA,dM.slice(i,i+dA.length),0)){add(i===0?'head':i+dA.length===dM.length?'tail':'frag',i===0?'Fragment (the beginning)':i+dA.length===dM.length?'Fragment (the ending)':'Fragment (the middle)',.85);break}}
 /* extension: starts like the motif and keeps going */
 if(Q.length>P.length&&eqA(dA.slice(0,dM.length),dM,0))add('extend','Extension (the motif, then more)',.8);
 if(Q.length===2*P.length&&eqA(dA.slice(0,dM.length),dM,0)&&eqA(dA.slice(P.length),dM,0))add('seq2','Motif, then a sequence of it',.86);
 /* rhythm */
 const rlab=rr==null?null:Math.abs(rr-1)<.2?'same rhythm':Math.abs(rr-2)<.4?'augmentation (twice as slow)':Math.abs(rr-.5)<.12?'diminution (twice as fast)':null;
 if(rlab&&rlab!=='same rhythm'){res.labels.forEach(l=>l.n+=', '+rlab);add(rr>1?'augment':'diminish',rlab[0].toUpperCase()+rlab.slice(1),.9)}
 if(!res.labels.length){
  if(rr!=null&&Math.abs(rr-1)<.2)add('rhythm','Same rhythm, new notes',.6);
  else if(Q.length===P.length&&eqA(sgn(dA),sgn(dM),0))add('contour','Same up-and-down shape, new intervals',.55);
  else if(rrR!=null&&Math.abs(rrR-1)<.2)add('rhythmR','The rhythm backwards, new notes',.5);
  else add('new','A new idea',.2)}
 /* how many of the answer's notes belong to the key */
 res.inKey=Q.filter(x=>inScale(x.m,k)).length/Q.length;
 return res}
/* the three main families the challenges ask for */
const FAMILY={repeat:'repeat',real:'transpose',step:'transpose',seq2:'transpose',invert:'invert',retro:'retro',retroInv:'retro',augment:'rhythm',diminish:'rhythm',head:'frag',tail:'frag',frag:'frag',extend:'extend'};

/* ---- note entry as text: "D4 q, E4 e, F#4 e, A4 h, r q" (q crotchet, e quaver, s semiquaver, h minim, w semibreve, dots allowed) ---- */
const DUR={w:4,h:2,q:1,e:.5,s:.25};
function parse(txt){const out=[];for(const raw of String(txt).split(/[,;\n]+/)){const t=raw.trim();if(!t)continue;
 const m=t.match(/^(r|rest|([A-Ga-g])([#♯b♭]{0,2})(-?\d))\s*([whqes])?(\.{0,2})$/i);if(!m)return{error:`Couldn’t read “${t}”`};
 let d=DUR[(m[5]||'q').toLowerCase()];if(m[6])d*=m[6].length===1?1.5:1.75;
 if(/^r/i.test(m[1])){out.push({m:null,d});continue}
 const L={C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[2].toUpperCase()],acc=[...m[3]].reduce((s,c)=>s+(c==='#'||c==='♯'?1:-1),0);
 out.push({m:12*(+m[4]+1)+L+acc,d})}
 if(!out.some(x=>x.m!=null))return{error:'Type at least one note, like D4 q, E4 q.'};return{notes:out}}
function unparse(M){return M.map(x=>(x.m==null?'r':nm(x.m).replace('♯','#').replace('♭','b'))+' '+({4:'w',3:'h.',2:'h',1.5:'q.',1:'q',.75:'e.',.5:'e',.25:'s'}[x.d]||'q')).join(', ')}

/* ---- starter motifs (original), written as scale degrees from the tonic (0 = home note) and beats ---- */
const STARTERS=[
 {id:'rise',n:'Rising call',dg:[0,1,2,4],d:[1,.5,.5,2]},
 {id:'turn',n:'Neighbour turn',dg:[2,3,2,1,0],d:[.5,.5,.5,.5,2]},
 {id:'leap',n:'Leap and fall',dg:[0,4,3,2],d:[1,1,1,1]},
 {id:'knock',n:'Knock knock',dg:[4,4,4,2],d:[.5,.5,1,2]},
 {id:'skip',n:'Dotted skip',dg:[0,2,4,2],d:[1.5,.5,1,1]},
 {id:'arch',n:'Arch',dg:[0,2,4,5,4,2],d:[.5,.5,.5,.5,1,1]}
];
function starter(id,k,lo,hi){const S=STARTERS.find(s=>s.id===id)||STARTERS[0];const M=S.dg.map((g,i)=>({m:fromDeg(g,0,k),d:S.d[i]}));return fitRange(M,lo,hi)}

/* ---- simple drum patterns (16 steps a bar of 4/4, 12 for 6/8): k kick, s snare, h hat ---- */
const GROOVES={
 none:{n:'No drums'},
 pulse:{n:'Pulse',steps:16,k:[0,4,8,12],s:[],h:[0,4,8,12]},
 rock:{n:'Rock',steps:16,k:[0,6,8],s:[4,12],h:[0,2,4,6,8,10,12,14]},
 halftime:{n:'Half-time',steps:16,k:[0,10],s:[8],h:[0,2,4,6,8,10,12,14]},
 shuffle:{n:'Shuffle (12/8 feel)',steps:12,k:[0,6],s:[3,9],h:[0,2,3,5,6,8,9,11]},
 latin:{n:'Bossa-style',steps:16,k:[0,3,8,11],s:[3,6,10,13],h:[0,2,4,6,8,10,12,14]}
};
/* chord loops as scale degrees (roots); 'drone' holds the tonic */
const LOOPS={
 drone:{n:'Drone on the home note',r:[0]},
 pop:{n:'I–V–vi–IV',r:[0,4,5,3]},
 minorRock:{n:'i–VI–III–VII (minor keys)',r:[0,5,2,6]},
 blues:{n:'12-bar blues',r:[0,0,0,0,3,3,0,0,4,3,0,4],bl:true},
 twoChord:{n:'Two chords (i–IV)',r:[0,3]}
};
function chordRoot(loop,bar,k){const L=LOOPS[loop]||LOOPS.drone,r=L.r[bar%L.r.length];
 if(L.bl){const iv=[0,0,0,0,5,5,0,0,7,5,0,7][bar%12];return (k.pc+iv)%12}
 return fromDeg(r,0,k)%12}

/* ---- WAV file from mono samples ---- */
function wav(x,sr){const n=x.length,b=new ArrayBuffer(44+n*2),v=new DataView(b);let p=0;
 const s=t=>{for(const c of t)v.setUint8(p++,c.charCodeAt(0))},u32=y=>{v.setUint32(p,y,true);p+=4},u16=y=>{v.setUint16(p,y,true);p+=2};
 s('RIFF');u32(36+n*2);s('WAVE');s('fmt ');u32(16);u16(1);u16(1);u32(sr);u32(sr*2);u16(2);u16(16);s('data');u32(n*2);
 for(let i=0;i<n;i++){const c=Math.max(-1,Math.min(1,x[i]));v.setInt16(p,c<0?c*32768:c*32767,true);p+=2}return b}

/* ---- camera motion: mean absolute change between two small grey frames (0..1) ---- */
function motion(a,b){if(!a||!b||a.length!==b.length)return 0;let s=0;for(let i=0;i<a.length;i++)s+=Math.abs(a[i]-b[i]);return s/a.length/255}

/* ---- jam coaching from the notes heard ---- */
function jamTips(notes,k,lo,hi){const P=notes.filter(n=>n.m!=null);if(P.length<8)return[];const tips=[];
 const pcs=new Set(P.map(n=>((pcOf(n.m)-k.pc)%12+12)%12)),sc=MODES[k.mode].iv,used=sc.filter(v=>pcs.has(v)).length;
 const span=Math.max(...P.map(n=>n.m))-Math.min(...P.map(n=>n.m)),ink=P.filter(n=>inScale(n.m,k)).length/P.length;
 const reps=P.slice(1).filter((n,i)=>n.m===P[i].m).length/(P.length-1),steps=P.slice(1).filter((n,i)=>Math.abs(n.m-P[i].m)<=2).length/(P.length-1);
 if(ink<.75)tips.push({k:'key',t:`About ${Math.round(100*(1-ink))}% of your notes were outside the scale. Outside notes sound best on the way to a scale note, a step away.`});
 if(used<Math.min(sc.length,5))tips.push({k:'notes',t:`You used ${used} of the ${sc.length} scale notes. Try bringing in the ones you’ve missed.`});
 if(span<7)tips.push({k:'range',t:'Your notes stayed close together. Try a phrase that climbs higher or starts lower.'});
 if(steps>.85)tips.push({k:'leaps',t:'Almost every move was a step. A leap now and then, followed by a step back the other way, makes a line more interesting.'});
 if(reps>.4)tips.push({k:'reps',t:'Lots of repeated notes. Repeats are great for rhythm; try changing the pitch on the strong beats.'});
 if(!tips.length)tips.push({k:'good',t:'Good variety: you used the scale, the range and a mix of steps and leaps. Next, try repeating a short idea and changing it each time.'});
 return tips}

return{MODES,PARENT,PCN,pcOf,nm,key,inScale,toDeg,fromDeg,T,MOVES,MOVE,applyChain,PLANS,buildPhrase,fitRange,segment,quantise,classify,FAMILY,parse,unparse,STARTERS,starter,GROOVES,LOOPS,chordRoot,wav,motion,jamTips,total};
})();

/* ---------- Jam room: panel, sound and controls ---------- */
const J$=id=>document.getElementById(id);
const IN={violin:'Violin',viola:'Viola',cello:'Cello',bass:'Double bass',guitar:'Guitar',altosax:'Alto saxophone',trumpet:'Trumpet'};
const curI=()=>{try{if(inst&&IN[inst.id])return inst.id;if(inst&&inst.wind)return 'violin'}catch(_){}return 'cello'};
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LSK='sc-jam',LSget=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(_){return d}},LSset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}};
const S=Object.assign({tab:'jam',pc:2,mode:'major',bpm:84,groove:'rock',loop:'pop',bassOn:true,padOn:false,preset:'clean',
 fx:null,harm:'off',harmVol:.5,cam:'rev',grid:.5,bars:2,lat:null,motif:null,motifs:[],plan:'sentence',parts:null,chal:{ok:0,n:0},
 loopBars:2,starter:'rise'},LSget(LSK,{}));
const save=()=>{const c=Object.assign({},S);delete c.tab;LSset(LSK,c)};
const K=()=>JC.key(S.pc,S.mode);
/* comfortable range for made-up phrases: lowest open string up to about first or second position */
const RANGE={violin:[55,84],viola:[48,79],cello:[36,64],bass:[28,50],guitar:[40,72],altosax:[51,72],trumpet:[53,74]};
const rng=()=>RANGE[curI()];
const FIF={0:0,7:1,2:2,9:3,4:4,11:5,6:6,5:-1,10:-2,3:-3,8:-4,1:-5};
const keyFifths=()=>{const k=K(),maj=['minor','dorian','pmin','blues'].includes(k.mode)?(k.pc+3)%12:k.mode==='mixo'?(k.pc+5)%12:k.pc;return FIF[maj]};
const nmK=m=>{try{const s=spell(Math.round(m),keyFifths());return noteName(s)+(Math.floor((Math.round(m)-(s.alt||0))/12)-1)}catch(_){return JC.nm(m)}};
/* sax and trumpet read in their own written key */
const wFif=()=>{let f=keyFifths()+(inst&&inst.wind?inst.kf||0:0);while(f>6)f-=12;while(f<-6)f+=12;return f};
const wName=m=>{const w=Math.round(m)+(inst&&inst.wshift||0);if(inst&&inst.wind){try{const s=spell(w,wFif());return noteName(s)+(Math.floor((w-(s.alt||0))/12)-1)}catch(_){}}return nmK(w)};

/* effect settings: amounts 0..1 */
const PRESETS={
 clean:{n:'Clean room',drive:0,wah:0,chorus:0,trem:0,echo:0,fb:.3,rev:.18,tone:0},
 hall:{n:'Concert hall',drive:0,wah:0,chorus:0,trem:0,echo:0,fb:.3,rev:.55,tone:.1},
 echo:{n:'Canyon echo',drive:0,wah:0,chorus:0,trem:0,echo:.45,fb:.45,rev:.25,tone:0},
 dream:{n:'Dream pad',drive:0,wah:0,chorus:.6,trem:0,echo:.3,fb:.55,rev:.7,tone:.2},
 trem:{n:'Tremolo shimmer',drive:0,wah:0,chorus:.3,trem:.55,echo:.15,fb:.3,rev:.35,tone:.1},
 wah:{n:'Auto-wah funk',drive:.15,wah:.8,chorus:0,trem:0,echo:0,fb:.2,rev:.12,tone:0},
 drive:{n:'Overdrive',drive:.6,wah:0,chorus:0,trem:0,echo:.15,fb:.3,rev:.2,tone:-.1},
 fuzz:{n:'Fuzz box',drive:.95,wah:0,chorus:.2,trem:0,echo:.2,fb:.35,rev:.2,tone:-.2}
};
const FXN=[['drive','Drive'],['wah','Wah'],['chorus','Chorus'],['trem','Tremolo'],['echo','Echo'],['fb','Echo repeats'],['rev','Reverb'],['tone','Tone (dark ↔ bright)']];
if(!S.fx)S.fx=Object.assign({},PRESETS.clean);
const HARM={off:'Off',octDown:'An octave below',third:'A third above (in the key)',fifth:'A fifth above (in the key)',sixthDown:'A sixth below (in the key)'};
const CAMT={rev:'Reverb amount',echo:'Echo amount',wah:'Wah sweep',harm:'Harmony volume'};

/* ---------- audio graph ---------- */
const G={a:null};
const JCAP_SRC=`class SCJamCap extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(2048);this.n=0;this.t=0}
process(inp){const c=inp[0]&&inp[0][0];if(!c)return true;for(let i=0;i<c.length;i++){if(this.n===0)this.t=(currentFrame+i)/sampleRate;this.b[this.n++]=c[i];
if(this.n===2048){this.port.postMessage({x:this.b,t:this.t},[this.b.buffer]);this.b=new Float32Array(2048);this.n=0}}return true}}
registerProcessor('sc-jamcap',SCJamCap);`;
let capOk=false;
function hallIR(a,sec){const sr=a.sampleRate,n=Math.floor(sr*sec),ir=a.createBuffer(2,n,sr);
 for(let c=0;c<2;c++){const d=ir.getChannelData(c);let lp=0;for(let i=0;i<n;i++){const t=i/sr;lp+=((Math.random()*2-1)-lp)*(.55-.35*t/sec);d[i]=lp*Math.pow(1-t/sec,2.2)*Math.min(1,t/.006)}}return ir}
function driveCurve(k){const n=2048,cu=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;cu[i]=Math.tanh(k*x)/Math.tanh(k)}return cu}
function graph(){const a=audio();if(!a)return null;if(G.a===a)return G;G.a=a;const g=()=>a.createGain(),bq=(t,f,q)=>{const b=a.createBiquadFilter();b.type=t;b.frequency.value=f;if(q!=null)b.Q.value=q;return b};
 G.in=g();G.hp=bq('highpass',60,.7);G.in.connect(G.hp);
 /* drive: dry + shaped */
 G.dDry=g();G.dPre=g();G.ws=a.createWaveShaper();try{G.ws.oversample='4x'}catch(_){}G.dLp=bq('lowpass',3800,.7);G.dWet=g();G.m1=g();
 G.hp.connect(G.dDry);G.dDry.connect(G.m1);G.hp.connect(G.dPre);G.dPre.connect(G.ws);G.ws.connect(G.dLp);G.dLp.connect(G.dWet);G.dWet.connect(G.m1);
 /* wah: a resonant band that sweeps */
 G.wDry=g();G.wBp=bq('bandpass',800,3.5);G.wWet=g();G.m2=g();G.m1.connect(G.wDry);G.wDry.connect(G.m2);G.m1.connect(G.wBp);G.wBp.connect(G.wWet);G.wWet.connect(G.m2);
 /* tone */
 G.lo=bq('lowshelf',220);G.hi=bq('highshelf',2800);G.m2.connect(G.lo);G.lo.connect(G.hi);
 /* chorus: a short delay that wobbles */
 G.cDry=g();G.cDel=a.createDelay(.1);G.cDel.delayTime.value=.018;G.cWet=g();G.cLfo=a.createOscillator();G.cLfo.frequency.value=.9;G.cDep=g();G.cDep.gain.value=.003;
 G.cLfo.connect(G.cDep);G.cDep.connect(G.cDel.delayTime);G.cLfo.start();G.m3=g();G.hi.connect(G.cDry);G.cDry.connect(G.m3);G.hi.connect(G.cDel);G.cDel.connect(G.cWet);G.cWet.connect(G.m3);
 /* tremolo */
 G.tr=g();G.tLfo=a.createOscillator();G.tLfo.frequency.value=5.5;G.tDep=g();G.tDep.gain.value=0;G.tLfo.connect(G.tDep);G.tDep.connect(G.tr.gain);G.tLfo.start();G.m3.connect(G.tr);
 G.post=g();G.tr.connect(G.post);
 G.out=g();G.post.connect(G.out);
 /* echo and reverb sends */
 G.eSend=g();G.eDel=a.createDelay(2);G.eFb=g();G.eLp=bq('lowpass',3200,.5);G.post.connect(G.eSend);G.eSend.connect(G.eDel);G.eDel.connect(G.eLp);G.eLp.connect(G.eFb);G.eFb.connect(G.eDel);G.eLp.connect(G.out);
 G.rSend=g();G.conv=a.createConvolver();try{G.conv.buffer=hallIR(a,2.6)}catch(_){}G.post.connect(G.rSend);G.rSend.connect(G.conv);G.conv.connect(G.out);
 /* harmony voice that follows the detected pitch */
 G.hG=g();G.hG.gain.value=0;G.hLp=bq('lowpass',1800,.8);G.h1=a.createOscillator();G.h2=a.createOscillator();G.h1.type='sawtooth';G.h2.type='triangle';G.h2.detune.value=6;
 G.h1.connect(G.hLp);G.h2.connect(G.hLp);G.hLp.connect(G.hG);G.hG.connect(G.post);G.h1.start();G.h2.start();
 /* monitor (what you hear) and the recorder's input */
 G.mon=g();G.mon.gain.value=S.monitor?1:0;G.out.connect(G.mon);G.mon.connect(a.destination);
 try{G.rec=a.createMediaStreamDestination();G.out.connect(G.rec)}catch(_){G.rec=null}
 /* backing band and loop playback go to the speakers and to recordings */
 G.back=g();G.back.gain.value=.8;G.back.connect(a.destination);if(G.rec)G.back.connect(G.rec);
 G.loops=g();G.loops.connect(a.destination);if(G.rec)G.loops.connect(G.rec);
 G.sink=g();G.sink.gain.value=0;G.sink.connect(a.destination);
 setFx();return G}
const sm=(p,v,tc)=>{try{p.setTargetAtTime(v,G.a.currentTime,tc||.04)}catch(_){p.value=v}};
let camAmt=0,envAmt=0;
function setFx(){if(!G.a)return;const f=S.fx,id=curI();
 sm(G.hp.frequency,({violin:140,viola:95,cello:45,bass:28,guitar:70,altosax:90,trumpet:140}[id]||90));
 sm(G.dDry.gain,1-f.drive*.85);sm(G.dWet.gain,f.drive*.55);sm(G.dPre.gain,1+f.drive*14);G.ws.curve=driveCurve(1.5+f.drive*4);sm(G.dLp.frequency,2600+(1-f.drive)*2600);
 const wahA=Math.max(f.wah,S.camOn&&S.cam==='wah'?.85:0);sm(G.wDry.gain,1-wahA*.9);sm(G.wWet.gain,wahA*2.2);
 sm(G.lo.gain,-f.tone*8);sm(G.hi.gain,f.tone*9);
 sm(G.cWet.gain,f.chorus*.8);sm(G.cDry.gain,1-f.chorus*.25);
 sm(G.tDep.gain,f.trem*.5);sm(G.tr.gain,1-f.trem*.5);
 const bt=60/S.bpm;sm(G.eDel.delayTime,f.echo>0?Math.min(1.5,bt*.75):.3,.1);sm(G.eFb.gain,Math.min(.85,f.fb*.9));
 sm(G.eSend.gain,Math.min(1,f.echo+(S.camOn&&S.cam==='echo'?camAmt*.8:0)));
 sm(G.rSend.gain,Math.min(1.2,f.rev*1.1+(S.camOn&&S.cam==='rev'?camAmt:0)));
 sm(G.out.gain,1/(1+f.rev*.4+f.echo*.3))}

/* ---------- microphone and pitch ---------- */
const MIC={on:false,starting:false,stream:null,src:null,tap:null,cap:null,en:null,f:null,frames:[],notes:[],ring:[],heard:new Set(),capFrames:null,capChunks:null,lastV:0,msg:''};
async function micStart(){if(MIC.on||MIC.starting)return true;
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){MIC.msg='This browser won’t give the page a microphone. Try Chrome, Edge, Firefox or Safari.';draw();return false}
 const a=audio();if(!a||!graph()){MIC.msg='This browser can’t play sound from the page.';draw();return false}
 try{if(PR.on)micOff()}catch(_){}
 MIC.starting=true;
 try{MIC.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:1}})}
 catch(e){MIC.starting=false;MIC.msg=e&&e.name==='NotAllowedError'?'Microphone access was declined. Allow it in the address bar, then press Start again.':e&&e.name==='NotFoundError'?'No microphone was found. Plug one in or choose one in your sound settings.':'The microphone couldn’t be opened.';draw();return false}
 MIC.src=a.createMediaStreamSource(MIC.stream);MIC.src.connect(G.in);
 const lo=Math.min(...inst.open),hi=Math.max(...inst.open)+inst.maxOff,minHz=Listen.hz(lo-1)*.97,maxHz=Listen.hz(hi+2);
 MIC.en=Listen.engine({rate:a.sampleRate/2,minHz,maxHz,yinWindow:minHz<55?2048:1024,lpHz:inst.id==='guitar'?900:0,gate:Math.pow(10,-50/20),spec:false},{frame:onFrame});
 const feed=(x,t)=>{if(MIC.en)MIC.en.push(x,t)},capFeed=(x,t)=>{if(MIC.capChunks)MIC.capChunks.push({x:x.slice?x.slice():x,t})};
 const addW=async src=>{try{const u=URL.createObjectURL(new Blob([src],{type:'application/javascript'}));await a.audioWorklet.addModule(u);URL.revokeObjectURL(u)}catch(_){}};
 try{if(!a.audioWorklet)throw 0;
  /* a second registration of the same name fails harmlessly; the node below is what decides */
  if(!PR.tapOk){await addW(TAP_SRC);PR.tapOk=true}
  if(!capOk){await addW(JCAP_SRC);capOk=true}
  MIC.tap=new AudioWorkletNode(a,'sc-tap',{numberOfInputs:1,numberOfOutputs:1,channelCount:1,channelCountMode:'explicit'});MIC.tap.port.onmessage=ev=>feed(ev.data.x,ev.data.t);
  MIC.cap=new AudioWorkletNode(a,'sc-jamcap',{numberOfInputs:1,numberOfOutputs:1,channelCount:1,channelCountMode:'explicit'});MIC.cap.port.onmessage=ev=>capFeed(ev.data.x,ev.data.t);
 }catch(_){
  const sp=a.createScriptProcessor(2048,1,1);sp.onaudioprocess=ev=>{const c=ev.inputBuffer.getChannelData(0),y=new Float32Array(c.length>>1);for(let i=0;i<y.length;i++)y[i]=(c[2*i]+c[2*i+1])/2;feed(y,ev.playbackTime-c.length/a.sampleRate)};MIC.tap=sp;
  const sc=a.createScriptProcessor(2048,1,1);sc.onaudioprocess=ev=>{const c=ev.inputBuffer.getChannelData(0);capFeed(new Float32Array(c),ev.playbackTime-c.length/a.sampleRate)};MIC.cap=sc}
 MIC.src.connect(MIC.tap);MIC.tap.connect(G.sink);G.out.connect(MIC.cap);MIC.cap.connect(G.sink);
 MIC.on=true;MIC.starting=false;MIC.msg='';MIC.frames=[];MIC.notes=[];MIC.heard=new Set();setFx();draw();return true}
function micStop(){if(MIC.stream)MIC.stream.getTracks().forEach(t=>t.stop());
 try{MIC.src&&MIC.src.disconnect();MIC.tap&&MIC.tap.disconnect();MIC.cap&&MIC.cap.disconnect();if(MIC.cap)G.out.disconnect(MIC.cap)}catch(_){}
 if(MIC.tap&&MIC.tap.port)MIC.tap.port.onmessage=null;if(MIC.cap&&MIC.cap.port)MIC.cap.port.onmessage=null;
 Object.assign(MIC,{on:false,stream:null,src:null,tap:null,cap:null,en:null,capFrames:null,capChunks:null});if(G.hG)sm(G.hG.gain,0,.03);draw()}
function harmTarget(m){const k=K();if(S.harm==='octDown')return m-12;const g=JC.toDeg(m,k);
 return S.harm==='third'?JC.fromDeg(g.d+2,0,k):S.harm==='fifth'?JC.fromDeg(g.d+4,0,k):S.harm==='sixthDown'?JC.fromDeg(g.d-5,0,k):null}
function onFrame(f){MIC.f=f;const now=G.a.currentTime;
 /* envelope for the auto-wah */
 envAmt=envAmt*.85+Math.min(1,f.rms*14)*.15;const wa=S.camOn&&S.cam==='wah'?camAmt:S.fx.wah>0?envAmt:0;if(S.fx.wah>0||S.camOn&&S.cam==='wah')sm(G.wBp.frequency,350+wa*2200,.02);
 const v=f.voiced&&f.clarity>.7;
 if(v){MIC.ring.push(f.m);if(MIC.ring.length>5)MIC.ring.shift();MIC.lastV=f.time}
 if(S.harm!=='off'&&v){const t=harmTarget(f.m);if(t!=null){const hz=Listen.hz(t);sm(G.h1.frequency,hz,.012);sm(G.h2.frequency,hz,.012);
   const vol=(S.camOn&&S.cam==='harm'?camAmt:S.harmVol)*.22;sm(G.hG.gain,vol,.03)}}
 else if(f.time-MIC.lastV>.08)sm(G.hG.gain,0,.05);
 MIC.frames.push({time:f.time,voiced:v,m:v?f.m:null,rms:f.rms});
 if(MIC.capFrames)MIC.capFrames.push({time:f.time,voiced:v,m:v?f.m:null,rms:f.rms});
 /* every second or so, turn the older frames into notes for the jam summary */
 if(MIC.frames.length>150){const cut=f.time-.4,old=MIC.frames.filter(x=>x.time<cut);MIC.frames=MIC.frames.filter(x=>x.time>=cut);
  JC.segment(old).forEach(n=>{MIC.notes.push(n);MIC.heard.add(JC.pcOf(n.m))});if(MIC.notes.length>2000)MIC.notes.splice(0,500)}}
/* the live read-out, about 20 times a second */
let liveT=0;
function live(){if(!MIC.on){liveT=0;return}liveT=requestAnimationFrame(live);const f=MIC.f;if(!f)return;
 const lv=J$('jmlvl');if(lv)lv.style.width=Math.max(0,Math.min(100,(20*Math.log10(Math.max(1e-9,f.rms))+70)*1.6))+'%';
 const nEl=J$('jmnote'),cEl=J$('jmcents'),kEl=J$('jminkey');if(!nEl)return;
 const recent=G.a.currentTime-MIC.lastV<.25&&MIC.ring.length>=3;
 if(!recent){nEl.textContent='–';cEl.textContent='';kEl.textContent='';kEl.className='jmtag';}
 else{const mf=MIC.ring.slice().sort((a,b)=>a-b)[MIC.ring.length>>1],m=Math.round(mf),ct=Math.round((mf-m)*100),ik=JC.inScale(m,K());
  nEl.textContent=wName(m);cEl.textContent=ct===0?'in tune':(ct>0?'+':'−')+Math.abs(ct)+' cents';kEl.textContent=ik?'in the scale':'outside the scale';kEl.className='jmtag '+(ik?'ok':'out');
  document.querySelectorAll('#jmstrip [data-pc]').forEach(c=>c.classList.toggle('now',+c.dataset.pc===JC.pcOf(m)))}
 document.querySelectorAll('#jmstrip [data-pc]').forEach(c=>c.classList.toggle('used',MIC.heard.has(+c.dataset.pc)));
 const cm=J$('jmcamlvl');if(cm)cm.style.width=Math.round(camAmt*100)+'%'}

/* ---------- backing band: drums, bass and a chord pad on a loop of chords ---------- */
const BK={on:false,t0:0,next:0,step:0,tm:0,pad:[]};
const barDur=()=>4*60/S.bpm;
function bkStart(at){const a=audio();if(!a||!graph())return;bkStop();BK.on=true;BK.t0=at||a.currentTime+.12;BK.next=BK.t0;BK.step=0;BK.tm=setInterval(bkTick,25);bkTick();draw(true)}
function bkStop(){if(!BK.on)return;BK.on=false;clearInterval(BK.tm);padOff(G.a?G.a.currentTime:0);draw(true)}
function bkTick(){const a=G.a;if(!a||!BK.on)return;const gr=JC.GROOVES[S.groove]||JC.GROOVES.none,steps=gr.steps||16,sd=barDur()/steps;
 while(BK.next<a.currentTime+.15){const st=BK.step%steps,bar=Math.floor(BK.step/steps),t=BK.next;
  if(gr.k){if(gr.k.includes(st))kick(t);if(gr.s.includes(st))snare(t);if(gr.h.includes(st))hat(t,st%4===0?.5:.3)}
  if(st===0){const r=JC.chordRoot(S.loop,bar,K());if(S.bassOn)bassNote(t,r,barDur()*.48);if(S.padOn)pad(t,r);
   if(S.bassOn&&S.groove!=='none'&&steps===16)bassNote(t+barDur()/2,r,barDur()*.45,S.groove==='rock'?0:7);
   BK.bar=bar;BK.barAt=t}
  BK.step++;BK.next=BK.t0+BK.step*sd}
 const el=J$('jmchord');if(el&&BK.barAt!=null){const r=JC.chordRoot(S.loop,BK.bar||0,K());el.textContent='Chord root now: '+JC.PCN[r]}}
function noiseBuf(a){if(G.nb&&G.nb.sampleRate===a.sampleRate)return G.nb;const n=a.sampleRate*.4,b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return G.nb=b}
function kick(t){const a=G.a,o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(42,t+.12);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.9,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+.3);o.connect(g);g.connect(G.back);o.start(t);o.stop(t+.32)}
function snare(t){const a=G.a,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=noiseBuf(a);f.type='bandpass';f.frequency.value=1800;f.Q.value=.7;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.5,t+.003);g.gain.exponentialRampToValueAtTime(.0001,t+.18);s.connect(f);f.connect(g);g.connect(G.back);s.start(t);s.stop(t+.2)}
function hat(t,v){const a=G.a,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=noiseBuf(a);f.type='highpass';f.frequency.value=7000;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v*.35,t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+.05);s.connect(f);f.connect(g);g.connect(G.back);s.start(t,Math.random()*.2);s.stop(t+.06)}
function bassNote(t,pc,d,up){const a=G.a,m=36+((pc+(up||0))%12),o=a.createOscillator(),o2=a.createOscillator(),lp=a.createBiquadFilter(),g=a.createGain();
 o.type='triangle';o2.type='sawtooth';o.frequency.value=o2.frequency.value=Listen.hz(m);lp.type='lowpass';lp.frequency.value=520;const g2=a.createGain();g2.gain.value=.25;
 o.connect(lp);o2.connect(g2);g2.connect(lp);lp.connect(g);g.connect(G.back);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.42,t+.012);g.gain.setValueAtTime(.42,t+d*.7);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 for(const x of[o,o2]){x.start(t);x.stop(t+d+.02)}}
function chordPcs(rootPc){const k=K(),L=JC.LOOPS[S.loop]||{};if(L.bl)return[rootPc,(rootPc+4)%12,(rootPc+7)%12,(rootPc+10)%12];
 const g=JC.toDeg(48+rootPc,JC.key(k.pc,JC.PARENT[k.mode]));return[0,2,4].map(s=>JC.pcOf(JC.fromDeg(g.d+s,0,JC.key(k.pc,JC.PARENT[k.mode]))))}
function padOff(t){for(const v of BK.pad){try{v.g.gain.cancelScheduledValues(t);v.g.gain.setTargetAtTime(0,t,.15);v.o.stop(t+1)}catch(_){}}BK.pad=[]}
function pad(t,r){const a=G.a;padOff(t);chordPcs(r).forEach((pc,i)=>{const m=52+((pc-4+12)%12),o=a.createOscillator(),lp=a.createBiquadFilter(),g=a.createGain();o.type='sawtooth';o.frequency.value=Listen.hz(m);o.detune.value=(i-1)*5;
  lp.type='lowpass';lp.frequency.value=900;o.connect(lp);lp.connect(g);g.connect(G.back);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.06,t+.25);o.start(t);BK.pad.push({o,g})})}
function click(t,acc){const a=G.a,o=a.createOscillator(),g=a.createGain();o.frequency.value=acc?1600:1050;o.connect(g);g.connect(a.destination);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.4,t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+.05);o.start(t);o.stop(t+.06)}
/* the time a note takes to go out of the speakers, into the microphone and back to the page */
function lat(){if(S.lat!=null)return S.lat/1000;const r=LSget('sc-remote',{});if(r&&typeof r.dev==='number'&&r.dev>0&&r.dev<600)return r.dev/1000;const a=G.a||{};return Math.min(.3,(a.outputLatency||0)+(a.baseLatency||0)+.03)}

/* ---------- looper: layers that repeat in time with the beat ---------- */
const LP={layers:[],srcs:[],start:null,len:0,state:'idle',rec:null,tm:0,msg:''};
function lpLen(){return S.loopBars*barDur()}
async function lpRec(){if(!(await micStart()))return;const a=G.a;if(LP.state==='rec'||LP.state==='count')return;
 if(!LP.layers.length){LP.len=lpLen();let st;
  if(BK.on){const bd=barDur(),n=Math.ceil((a.currentTime+.3-BK.t0)/bd);st=BK.t0+n*bd}
  else{const bt=60/S.bpm,c0=a.currentTime+.15;for(let i=0;i<4;i++)click(c0+i*bt,i===0);st=c0+4*bt}
  LP.start=st;LP.recFrom=st}
 else{if(LP.layers.length>=4){LP.msg='Four layers is the most. Undo one first.';draw();return}const n=Math.ceil((a.currentTime+.05-LP.start)/LP.len);LP.recFrom=LP.start+n*LP.len}
 LP.state=a.currentTime<LP.recFrom-.05?'count':'rec';MIC.capChunks=[];LP.msg='';draw(true);
 clearInterval(LP.tm);LP.tm=setInterval(()=>{const now=a.currentTime;
  if(LP.state==='count'&&now>=LP.recFrom){LP.state='rec';draw(true)}
  const L=lat();if(now>=LP.recFrom+LP.len+L+.12){clearInterval(LP.tm);lpFinish(L)}
  const el=J$('jmlpst');if(el)el.textContent=lpStatus()},50)}
function lpFinish(L){const a=G.a,sr=a.sampleRate,n=Math.round(LP.len*sr),x=new Float32Array(n);
 for(const c of MIC.capChunks||[]){const off=Math.round((c.t-L-LP.recFrom)*sr);for(let i=0;i<c.x.length;i++){const j=off+i;if(j>=0&&j<n)x[j]=c.x[i]}}
 MIC.capChunks=null;const f=Math.min(256,n>>3);for(let i=0;i<f;i++){x[i]*=i/f;x[n-1-i]*=i/f} /* soft edges, no clicks at the loop point */
 const b=a.createBuffer(1,n,sr);b.copyToChannel?b.copyToChannel(x,0):b.getChannelData(0).set(x);LP.layers.push({buf:b,mute:false});LP.state='play';lpPlay();draw(true)}
function lpPlay(){const a=G.a;lpHalt();if(!LP.layers.length){LP.state='idle';return}const now=a.currentTime+.03,off=((now-LP.start)%LP.len+LP.len)%LP.len;
 LP.layers.forEach(l=>{if(l.mute)return;const s=a.createBufferSource();s.buffer=l.buf;s.loop=true;s.loopStart=0;s.loopEnd=l.buf.duration;s.connect(G.loops);s.start(now,off);LP.srcs.push(s)});LP.state='play'}
function lpHalt(){for(const s of LP.srcs)try{s.stop()}catch(_){}LP.srcs=[]}
function lpStop(){clearInterval(LP.tm);MIC.capChunks=null;lpHalt();LP.state=LP.layers.length?'stopped':'idle';draw(true)}
function lpStatus(){const a=G.a;if(!a)return'';if(LP.state==='count')return'Get ready… recording starts on the next bar';if(LP.state==='rec'){const p=Math.min(1,(a.currentTime-LP.recFrom)/LP.len);return`Recording layer ${LP.layers.length+1}: ${Math.round(p*100)}%`}
 if(LP.state==='play')return`Looping ${LP.layers.length} layer${LP.layers.length===1?'':'s'}`;if(LP.state==='stopped')return'Stopped';return'Empty'}
function lpMix(times){const a=G.a;if(!LP.layers.length)return null;const sr=a.sampleRate,n=LP.layers[0].buf.length,x=new Float32Array(n*times);
 LP.layers.forEach(l=>{if(l.mute)return;const d=l.buf.getChannelData(0);for(let r=0;r<times;r++)for(let i=0;i<n;i++)x[r*n+i]+=d[i]*.8});let pk=0;for(const v of x)pk=Math.max(pk,Math.abs(v));if(pk>.98)for(let i=0;i<x.length;i++)x[i]*=.98/pk;return{x,sr}}

/* ---------- takes: a recording of everything you hear, saved only on this device ---------- */
const RC={on:false,mr:null,parts:[],takes:[],t0:0,tm:0,msg:''};
function mimePick(){if(typeof MediaRecorder==='undefined')return null;for(const t of['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg'])try{if(MediaRecorder.isTypeSupported(t))return t}catch(_){}return ''}
async function rcStart(){if(!graph())return;const mp=mimePick();if(mp==null||!G.rec){RC.msg='This browser can’t record from the page. Try Chrome, Edge, Firefox or a recent Safari.';draw();return}
 if(!MIC.on&&!(await micStart()))return;RC.parts=[];try{RC.mr=new MediaRecorder(G.rec.stream,mp?{mimeType:mp}:undefined)}catch(_){RC.msg='Recording couldn’t start in this browser.';draw();return}
 RC.mr.ondataavailable=e=>{if(e.data&&e.data.size)RC.parts.push(e.data)};
 RC.mr.onstop=()=>{const type=(RC.mr&&RC.mr.mimeType)||mp||'audio/webm',blob=new Blob(RC.parts,{type}),secs=Math.round((performance.now()-RC.t0)/1000);
  RC.takes.unshift({blob,url:URL.createObjectURL(blob),type,secs,at:new Date(),n:RC.takes.length+1});if(RC.takes.length>8){const x=RC.takes.pop();URL.revokeObjectURL(x.url)}RC.on=false;RC.mr=null;draw(true)};
 RC.mr.start(500);RC.on=true;RC.t0=performance.now();RC.msg='';draw(true);clearInterval(RC.tm);RC.tm=setInterval(()=>{const el=J$('jmrct');if(el&&RC.on)el.textContent=fmtT((performance.now()-RC.t0)/1000);if(RC.on&&performance.now()-RC.t0>600000)rcStop()},250)}
function rcStop(){clearInterval(RC.tm);if(RC.mr&&RC.mr.state!=='inactive')RC.mr.stop()}
const fmtT=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const stamp=d=>`${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}-${String(d.getHours()).padStart(2,'0')}${String(d.getMinutes()).padStart(2,'0')}`;
const extOf=t=>/mp4/.test(t)?'m4a':/ogg/.test(t)?'ogg':'webm';
function download(blob,name){const u=URL.createObjectURL(blob),el=document.createElement('a');el.href=u;el.download=name;document.body.appendChild(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}

/* ---------- camera: movement in front of the camera turns an effect up (the picture never leaves this device) ---------- */
const CAM={on:false,stream:null,prev:null,tm:0,msg:''};
async function camStart(){if(CAM.on)return;if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){CAM.msg='This browser won’t give the page a camera.';draw(true);return}
 try{CAM.stream=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:320},height:{ideal:240},facingMode:'user'},audio:false})}
 catch(e){CAM.msg=e&&e.name==='NotAllowedError'?'Camera access was declined. Allow it in the address bar, then try again.':'The camera couldn’t be opened.';draw(true);return}
 CAM.on=true;S.camOn=true;CAM.msg='';draw(true);const v=J$('jmvid');if(v){v.srcObject=CAM.stream;try{await v.play()}catch(_){}}
 const cv=document.createElement('canvas');cv.width=64;cv.height=48;const cx=cv.getContext('2d',{willReadFrequently:true});
 CAM.tm=setInterval(()=>{const vv=J$('jmvid');if(!vv||!vv.videoWidth||!cx)return;try{cx.drawImage(vv,0,0,64,48);const d=cx.getImageData(0,0,64,48).data,gr=new Uint8Array(64*48);for(let i=0;i<gr.length;i++)gr[i]=(d[4*i]*3+d[4*i+1]*6+d[4*i+2])/10;
  const m=JC.motion(CAM.prev,gr);CAM.prev=gr;const tgt=Math.min(1,m*9);camAmt=camAmt*.7+tgt*.3;setFx();if(S.cam==='wah'&&G.wBp)sm(G.wBp.frequency,350+camAmt*2200,.03)}catch(_){}},66)}
function camStop(){clearInterval(CAM.tm);if(CAM.stream)CAM.stream.getTracks().forEach(t=>t.stop());CAM.on=false;CAM.stream=null;CAM.prev=null;S.camOn=false;camAmt=0;const v=J$('jmvid');if(v)v.srcObject=null;setFx();draw(true)}

/* ---------- motif lab ---------- */
const MO={res:null,resId:null,ans:null,cls:null,target:null,capState:null,msg:'',capFor:null};
function motif(){if(!S.motif||!S.motif.length)S.motif=JC.starter(S.starter,K(),...rng());return S.motif}
function setMotif(M,why){S.motif=JC.fitRange(M,...rng());MO.res=null;MO.cls=null;save();draw(true);if(why)note(why)}
function note(t){MO.msg=t;const el=J$('jmmsg');if(el)el.textContent=t}
function playNotes(M,bpm){const a=audio();if(!a||!M||!M.length)return 0;const spb=60/(bpm||S.bpm);let t=a.currentTime+.12;
 try{if(typeof voice==='function'&&$('snd')&&$('snd').checked){for(const x of M){if(x.m!=null)voice(x.m,t,x.d*spb*.92);t+=x.d*spb}return t-a.currentTime}}catch(_){}
 for(const x of M){if(x.m!=null){const o=a.createOscillator(),g=a.createGain();o.type='triangle';o.frequency.value=Listen.hz(x.m);o.connect(g);g.connect(a.destination);const d=x.d*spb*.92;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.25,t+.02);g.gain.setValueAtTime(.25,t+Math.max(.05,d-.06));g.gain.exponentialRampToValueAtTime(.0001,t+d);o.start(t);o.stop(t+d+.02)}t+=x.d*spb}
 return t-a.currentTime}
/* listen to the student for a number of bars after a one-bar count-in, then turn what was heard into a motif */
async function capture(bars,done){if(!(await micStart()))return;const a=G.a,bt=60/S.bpm,c0=a.currentTime+.2;for(let i=0;i<4;i++)click(c0+i*bt,i===0);
 const t0=c0+4*bt,t1=t0+bars*4*bt;MIC.capFrames=[];MO.capState={t0,t1};draw(true);
 const tm=setInterval(()=>{const now=a.currentTime,el=J$('jmcapst');
  if(el)el.textContent=now<t0?'Count-in… start on the next beat 1':`Listening: bar ${Math.min(bars,Math.floor((now-t0)/(4*bt))+1)} of ${bars}`;
  if(now>=t1+lat()+.25){clearInterval(tm);const L=lat(),fr=(MIC.capFrames||[]).map(f=>Object.assign({},f,{time:f.time-L}));MIC.capFrames=null;MO.capState=null;
   const notes=JC.segment(fr),q=JC.quantise(notes.filter(n=>n.t>=t0-.15*bt&&n.t<t1),S.bpm,t0,S.grid,bars*4);done(q)}},60)}
function staff(box,M,o){if(!box)return;o=o||{};box.innerHTML='';const txt=M.map(x=>x.m==null?'rest':wName(x.m)).join(' · ');
 const VF=window.Vex&&Vex.Flow;if(!VF||!VF.Renderer){box.innerHTML=`<p class="jmtxt">${E(txt)}</p>`;return}
 try{const id=curI(),clef=id==='cello'||id==='bass'?'bass':id==='viola'?'alto':'treble',ws=inst.wshift||0,fif=wFif();
  const DUR={4:'w',3:'hd',2:'h',1.5:'qd',1:'q',.75:'8d',.5:'8',.25:'16'},beats=JC.total(M),W=Math.min(900,Math.max(300,(box.clientWidth||600))),per=Math.max(4,Math.ceil(beats/4)*4);
  const R=new VF.Renderer(box,VF.Renderer.Backends.SVG);R.resize(W,o.h||120);const ctx=R.getContext(),ink=getComputedStyle(box).color;ctx.setFillStyle(ink);ctx.setStrokeStyle(ink);
  const st=new VF.Stave(4,8,W-10);st.addClef(clef);st.setContext(ctx).draw();
  const T=[],hi=o.hi||[];let q=0;M.forEach((x,i)=>{if(q>0&&q%4===0&&VF.BarNote)T.push(new VF.BarNote());
   const d=DUR[x.d]||(x.d>=4?'w':x.d>=2?'h':x.d>=1?'q':x.d>=.5?'8':'16');let sn;
   if(x.m==null)sn=new VF.StaveNote({clef,keys:[clef==='bass'?'d/3':'b/4'],duration:d+'r'});
   else{const w=Math.round(x.m)+ws,s=spell(w,fif),oc=Math.floor((w-(s.alt||0))/12)-1;sn=new VF.StaveNote({clef,keys:[s.step.toLowerCase()+'/'+oc],duration:d,auto_stem:true});
    if(s.alt)sn.addModifier(new VF.Accidental(s.alt>0?'#'.repeat(s.alt):'b'.repeat(-s.alt)),0)}
   if(/d$/.test(d)){try{if(VF.Dot&&VF.Dot.buildAndAttach)VF.Dot.buildAndAttach([sn],{all:true});else if(sn.addDotToAll)sn.addDotToAll()}catch(_){}}
   if(hi.includes(i))sn.setStyle({fillStyle:'#c2410c',strokeStyle:'#c2410c'});T.push(sn);q+=x.d});
  const v=new VF.Voice({num_beats:per,beat_value:4});if(v.setMode)v.setMode(VF.Voice.Mode.SOFT);else v.setStrict(false);v.addTickables(T);
  const notes=T.filter(t=>!(VF.BarNote&&t instanceof VF.BarNote)),beams=VF.Beam&&VF.Beam.generateBeams?VF.Beam.generateBeams(notes):[];
  new VF.Formatter().joinVoices([v]).format([v],W-70);v.draw(ctx,st);beams.forEach(b=>b.setContext(ctx).draw());
  box.insertAdjacentHTML('beforeend',`<p class="jmtxt">${E(txt)}</p>`)}catch(e){box.innerHTML=`<p class="jmtxt">${E(txt)}</p>`}}
function loadScore(M,title){try{const spb=60/S.bpm,notes=[];let q=0;
  M.forEach(x=>{if(x.m!=null){const s=spell(Math.round(x.m),keyFifths());notes.push(Object.assign({t:q*spb,d:x.d*spb*.92,q,qd:x.d,m:Math.round(x.m)},s))}q+=x.d});
  const endQ=Math.ceil(q/4)*4;try{PATH.step=null}catch(_){}
  setSong({title,parts:[{name:title,notes}],measures:buildMeasures(endQ,[{q:0,beats:4,bt:4}],[{q:0,fifths:keyFifths()}])});setRate(1);try{$('oct').value='0'}catch(_){}rebuild();
  close();msg(title+' is under the music, with fingering. Try Wait for me, or a Marked play-through to have the coach check it.')}catch(e){note('Couldn’t load that into the score just now.')}}
const plan=()=>{if(!S.parts||!S.parts.length)S.parts=JC.PLANS[S.plan].parts.slice();return S.parts};
function phrase(){const k=K(),ph=JC.buildPhrase(motif(),k,plan());return{notes:JC.fitRange(ph.notes,...rng()),segs:ph.segs}}
const FAMS=[['transpose','a sequence (the same shape starting on another note)'],['invert','an inversion (upside down)'],['retro','a retrograde (backwards)'],['rhythm','augmentation or diminution (the same notes, twice as slow or twice as fast)'],['frag','a fragment (just part of it)']];
function newChallenge(){MO.target=FAMS[Math.floor(Math.random()*FAMS.length)][0];MO.ans=null;MO.cls=null;draw(true)}
function checkAnswer(A){MO.ans=A;if(!A.filter(x=>x.m!=null).length){MO.cls=null;note('I didn’t hear any notes. Check the level meter moves when you play, then try again.');draw(true);return}
 MO.cls=JC.classify(motif(),A,K());if(window.SCMChal)try{SCMChal.onAnswer(A,MO.cls)}catch(_){}const fam=MO.cls.labels.map(l=>JC.FAMILY[l.id]).filter(Boolean);
 if(MO.target){S.chal.n++;if(fam.includes(MO.target))S.chal.ok++;save()}draw(true)}

/* ---------- drawing ---------- */
const TABS=[['jam','Jam'],['loop','Looper and recordings'],['motif','Motif lab']];
const sel=(id,opts,v,lab)=>`<label class="jmf">${lab}<select id="${id}">${opts.map(([k,n])=>`<option value="${k}" ${String(k)===String(v)?'selected':''}>${E(n)}</option>`).join('')}</select></label>`;
const keySel=()=>sel('jmpc',JC.PCN.map((n,i)=>[i,n]),S.pc,'Key')+sel('jmmode',Object.entries(JC.MODES).map(([k,m])=>[k,m.n]),S.mode,'Scale')+`<label class="jmf">Tempo <span><input type="range" id="jmbpm" min="50" max="160" value="${S.bpm}"> <b id="jmbpmv">${S.bpm}</b></span></label>`;
function dJam(B){const k=K(),sc=JC.MODES[k.mode].iv.map(v=>(v+k.pc)%12),mic=MIC.on;
 B.innerHTML=`<h2>Jam</h2><p class="jmlead">Play your ${E(IN[curI()].toLowerCase())} into the microphone with live effects and a backing band. The coach shows the note you’re playing and whether it’s in the scale. Use <b>wired headphones</b> to hear the effects: speakers feed back into the microphone, and Bluetooth adds a delay.</p>
 <div class="jmrow"><button type="button" class="primary" data-jm="${mic?'micoff':'micon'}">${mic?'■ Stop the microphone':'🎙 Start the microphone'}</button>
 <label class="jmchk"><input type="checkbox" id="jmmon" ${S.monitor?'checked':''}> Hear the effects (I’m wearing headphones)</label></div>
 ${MIC.msg?`<p class="jmwarn">${E(MIC.msg)}</p>`:''}
 <div class="jmlive"><div><div class="jmbig" id="jmnote">–</div><div class="small" id="jmcents"></div></div><span class="jmtag" id="jminkey"></span><div class="jmmeter"><i id="jmlvl"></i></div></div>
 <div class="jmstrip" id="jmstrip" aria-label="Notes of the scale">${[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>{const pc=(k.pc+i)%12;return`<span data-pc="${pc}" class="${sc.includes(pc)?'sc':''}">${E(nmK(60+pc).replace(/-?\d+$/,''))}</span>`}).join('')}</div>
 <p class="small">Shaded boxes are the scale; boxes light up once you’ve played that note. <button type="button" class="jmlink" data-jm="tips">How did I go?</button> <button type="button" class="jmlink" data-jm="reset">Start counting again</button></p>
 <div id="jmtips">${tipsHtml()}</div>
 <h3>Backing band</h3><div class="jmrow">${keySel()}</div>
 <div class="jmrow">${sel('jmgroove',Object.entries(JC.GROOVES).map(([k2,g])=>[k2,g.n]),S.groove,'Drums')}${sel('jmloop',Object.entries(JC.LOOPS).map(([k2,l])=>[k2,l.n]),S.loop,'Chords')}
 <label class="jmchk"><input type="checkbox" id="jmbass" ${S.bassOn?'checked':''}> Bass</label><label class="jmchk"><input type="checkbox" id="jmpad" ${S.padOn?'checked':''}> Chord pad</label>
 <button type="button" data-jm="${BK.on?'bkoff':'bkon'}">${BK.on?'■ Stop the band':'▶ Start the band'}</button></div>
 <p class="small" id="jmchord" aria-live="polite"></p>
 ${curI()==='guitar'?'<p class="small">Want a fuller band? Rock school’s jam room has backing tracks for each rock grade: Learning path → Rock school → Session skills.</p>':''}
 <h3>Effects</h3><div class="jmrow">${sel('jmpreset',Object.entries(PRESETS).map(([k2,p])=>[k2,p.n]).concat(S.preset==='custom'?[['custom','Your own settings']]:[]),S.preset,'Sound')}</div>
 <div class="jmfx">${FXN.map(([id,n])=>`<label class="jmf">${n}<input type="range" data-fx="${id}" min="${id==='tone'?-1:0}" max="1" step=".01" value="${S.fx[id]}"></label>`).join('')}</div>
 <h3>Harmony voice <span class="jmbeta">experimental</span></h3><p class="small">A synth voice follows the pitch you play and adds a harmony note in the key. It reacts about a fortieth of a second late, so it suits long notes best.</p>
 <div class="jmrow">${sel('jmharm',Object.entries(HARM),S.harm,'Harmony')}<label class="jmf">Volume<input type="range" id="jmhv" min="0" max="1" step=".01" value="${S.harmVol}"></label></div>
 <h3>Camera control <span class="jmbeta">experimental</span></h3><p class="small">Move in front of the camera (sway, lift your scroll or the guitar neck) and the effect you choose turns up. The camera also works as a mirror for checking posture. The picture is only looked at on this device, a few times a second, and is never recorded, saved or sent.</p>
 <div class="jmrow">${sel('jmcam',Object.entries(CAMT),S.cam,'Movement controls')}<button type="button" data-jm="${CAM.on?'camoff':'camon'}">${CAM.on?'■ Turn the camera off':'📷 Turn the camera on'}</button></div>
 ${CAM.msg?`<p class="jmwarn">${E(CAM.msg)}</p>`:''}
 ${CAM.on?`<div class="jmcamrow"><video id="jmvid" muted playsinline autoplay></video><div><div class="small">Movement</div><div class="jmmeter"><i id="jmcamlvl"></i></div></div></div>`:''}`;
 if(CAM.on){const v=J$('jmvid');if(v&&CAM.stream){v.srcObject=CAM.stream;v.play&&v.play().catch(()=>{})}}}
function tipsHtml(){if(!MO.showTips)return'';const T=JC.jamTips(MIC.notes,K());return T.length?`<ul class="jmlist">${T.map(t=>`<li>${E(t.t)}</li>`).join('')}</ul>`:'<p class="small">Play for a bit longer (at least eight notes), then ask again.</p>'}
function dLoop(B){const a=G.a,n=LP.layers.length;
 B.innerHTML=`<h2>Looper</h2><p class="jmlead">Record a short pattern; it repeats while you play over it. Add up to four layers: a bass line, then a rhythm, then a tune. The looper records your instrument with its effects; the backing band keeps time if it’s playing. Use headphones so the loop doesn’t get recorded again.</p>
 <div class="jmrow">${sel('jmlpbars',[[1,'1 bar'],[2,'2 bars'],[4,'4 bars']],S.loopBars,'Loop length')}<label class="jmf">Tempo <span><input type="range" id="jmbpm" min="50" max="160" value="${S.bpm}" ${n?'disabled':''}> <b id="jmbpmv">${S.bpm}</b></span></label></div>
 <div class="jmrow"><button type="button" class="primary" data-jm="lprec" ${LP.state==='rec'||LP.state==='count'?'disabled':''}>⏺ ${n?'Add a layer':'Record a loop'}</button>
 ${LP.state==='play'?'<button type="button" data-jm="lpstop">■ Stop</button>':n?'<button type="button" data-jm="lpplay">▶ Play</button>':''}
 ${n?`<button type="button" data-jm="lpundo">Undo the last layer</button><button type="button" data-jm="lpclear">Clear</button><button type="button" data-jm="lpsave">Save the loop as a sound file</button>`:''}</div>
 ${window.SCCreate?SCCreate.hfHtml():''}
 <p class="jmbig2" id="jmlpst" aria-live="polite">${E(lpStatus())}</p>${LP.msg?`<p class="jmwarn">${E(LP.msg)}</p>`:''}
 ${n?`<ol class="jmlist">${LP.layers.map((l,i)=>`<li>Layer ${i+1} <label class="jmchk"><input type="checkbox" data-lpmute="${i}" ${l.mute?'':'checked'}> On</label></li>`).join('')}</ol>`:''}
 <details class="jmdet"><summary>Loop timing${S.lat!=null?`: ${S.lat} ms`:''}</summary><p class="small">Your playing reaches the page a little late (speakers, headphones and the microphone each add a delay). The looper takes this off so layers line up. If a layer sounds late, raise this; if early, lower it. Currently ${Math.round(lat()*1000)} ms${S.lat==null?' (an estimate'+(LSget('sc-remote',{}).dev?' from the Remote lessons lag check':'')+')':''}.</p>
 <label class="jmf">Delay to take off (ms)<span><input type="range" id="jmlat" min="0" max="400" step="5" value="${Math.round(lat()*1000)}"> <b id="jmlatv">${Math.round(lat()*1000)}</b></span></label> <button type="button" class="jmlink" data-jm="latauto">Use the estimate</button></details>
 <h2>Recordings</h2><p class="jmlead">Record everything you hear: your instrument with effects, the backing band and the loop. Recordings stay on this device. Save a file, then send it yourself if you want your teacher to hear it.</p>
 <div class="jmrow"><button type="button" class="primary" data-jm="${RC.on?'rcstop':'rcstart'}">${RC.on?'■ Stop recording':'⏺ Start recording'}</button><span class="jmbig2" id="jmrct">${RC.on?'0:00':''}</span></div>
 ${RC.msg?`<p class="jmwarn">${E(RC.msg)}</p>`:''}
 ${RC.takes.length?`<ul class="jmtakes">${RC.takes.map((t,i)=>`<li><span>Take ${t.n} · ${fmtT(t.secs)}</span><audio controls src="${t.url}"></audio><button type="button" data-rcsave="${i}">Save file</button><button type="button" data-rcdel="${i}">Delete</button></li>`).join('')}</ul><p class="small">Takes are kept only until you close or reload the page, so save the ones you want.</p>`:''}`;
 void a}
function moveBtns(){return JC.MOVES.map(m=>`<button type="button" data-mv="${m.id}" aria-pressed="${MO.resId===m.id}" title="${E(m.why)}">${E(m.n)}</button>`).join('')}
function dMotif(B){const M=motif(),k=K();const ph=phrase();
 B.innerHTML=`<h2>Motif lab</h2><p class="jmlead">A motif is a short musical idea. Composers build whole pieces by changing one: moving it up, turning it upside down, playing it backwards, stretching it. Make a motif, change it, build a phrase from it, then answer it on your instrument.</p>
 <div class="jmrow">${keySel()}${window.SCCreate?'<button type="button" data-cxopen>Motif cards: try a composing challenge</button>':''}</div>
 <h3>1. Your motif</h3>
 <div class="jmrow">${sel('jmstarter',JC.STARTERS.map(s=>[s.id,s.n]),S.starter,'Starter motif')}<button type="button" data-jm="usestarter">Use this one</button>
 <button type="button" data-jm="capmotif">🎙 Play my own (${S.bars} bars)</button>${sel('jmbars',[[1,'1 bar'],[2,'2 bars']],S.bars,'Length')}${sel('jmgrid',[[.5,'Quavers'],[.25,'Semiquavers']],S.grid,'Shortest note')}</div>
 <p class="jmbig2" id="jmcapst" aria-live="polite">${MO.capState?'Count-in…':''}</p>
 <div class="jmstaff" id="jmm"></div>
 <div class="jmrow"><button type="button" data-jm="playm">▶ Hear it</button><label class="jmf jmgrow">Or type notes <input type="text" id="jmtxt" value="${E(JC.unparse(M))}" spellcheck="false"></label><button type="button" data-jm="typed">Use typed notes</button></div>
 <p class="small">Typing: note name and octave, then q crotchet, e quaver, s semiquaver, h minim, w semibreve; add a dot for dotted, r for a rest. Example: D4 q, E4 e, F#4 e, A4 h. Pitches are as they sound${curI()==='guitar'||curI()==='bass'?' (one octave below how your part is written)':curI()==='altosax'?' (concert pitch: a major 6th below your written note; the stave shows your written notes)':curI()==='trumpet'?' (concert pitch: a tone below your written note; the stave shows your written notes)':''}.</p>
 <h3>2. Change it</h3><div class="jmmoves">${moveBtns()}</div>
 ${MO.res?`<p class="small"><b>${E(JC.MOVE[MO.resId].n)}:</b> ${E(JC.MOVE[MO.resId].why)}</p><div class="jmstaff" id="jmr"></div><div class="jmrow"><button type="button" data-jm="playr">▶ Hear it</button><button type="button" data-jm="keepr">Make this the motif</button><button type="button" data-jm="addr">Add it to the phrase</button><button type="button" data-jm="scorer">Put it in the score</button></div>`:''}
 <h3>3. Build a phrase</h3><div class="jmrow">${sel('jmplan',Object.entries(JC.PLANS).map(([k2,p])=>[k2,p.n]),S.plan,'Plan')}<button type="button" data-jm="planreset">Start from this plan</button></div>
 <p class="small">${E((JC.PLANS[S.plan]||{}).how||'')}</p>
 <ol class="jmparts">${plan().map((p,i)=>`<li>${sel('jmpart'+i,JC.MOVES.map(m=>[m.id,m.n]).concat(p.includes('+')?[[p,p.split('+').map(x=>JC.MOVE[x]?JC.MOVE[x].n:x).join(', then ')]]:[]),p,'')}<button type="button" class="jmx" data-rmpart="${i}" aria-label="Remove part ${i+1}">✕</button></li>`).join('')}</ol>
 <div class="jmrow"><button type="button" data-jm="addpart">Add a part</button><button type="button" data-jm="playp">▶ Hear the phrase</button><button type="button" class="primary" data-jm="scorep">Put the phrase in the score</button></div>
 <div class="jmstaff" id="jmp"></div>
 <p class="small">In the score you get fingering for your instrument, Wait for me, and a Marked play-through where the coach listens and gives feedback.</p>
 <h3>4. Your turn: develop it</h3>
 <p class="small">Hear the motif, then answer it on your instrument. The coach works out what you did with it.${S.chal.n?` Challenges matched: ${S.chal.ok} of ${S.chal.n}.`:''}</p>
 <div class="jmrow"><button type="button" data-jm="chal">${MO.target?'New challenge':'Give me a challenge'}</button><button type="button" data-jm="free">Free answer (no challenge)</button>${sel('jmabars',[[1,'1 bar'],[2,'2 bars'],[4,'4 bars']],S.abars||2,'Answer length')}</div>
 ${MO.target!=null?`<p class="jmbig2">${MO.target?`Play ${E(FAMS.find(f=>f[0]===MO.target)[1])} of the motif.`:'Play anything that grows out of the motif.'}</p><div class="jmrow"><button type="button" data-jm="playm">▶ Hear the motif</button><button type="button" class="primary" data-jm="capans">🎙 Play my answer</button></div>`:''}
 ${window.SCMChal?SCMChal.html('ask'):''}${MO.cls?ansHtml():''}${window.SCMChal?SCMChal.html('look'):''}
 <p class="jmmsg small" id="jmmsg" aria-live="polite">${E(MO.msg)}</p>`;
 staff(J$('jmm'),M);if(MO.res)staff(J$('jmr'),MO.res);staff(J$('jmp'),ph.notes,{h:130});if(MO.ans&&MO.cls)staff(J$('jma'),MO.ans);void k}
function ansHtml(){const c=MO.cls,fam=c.labels.map(l=>JC.FAMILY[l.id]).filter(Boolean),hit=MO.target?fam.includes(MO.target):null;
 const best=c.labels.slice().sort((a,b)=>b.s-a.s);
 const head=c.main==='too-short'?'I only heard one note. Play at least two.':best.length?`What you did: ${best.map(l=>l.n).join('; ')}.`:'';
 const more=hit===true?'That matches the challenge. Nice work.':hit===false?`The challenge was ${FAMS.find(f=>f[0]===MO.target)[1]}. ${hintFor(MO.target)}`:'';
 return`<div class="jmans ${hit===true?'ok':hit===false?'no':''}"><p class="jmbig2">${E(head)}</p><p>${E(more)}</p>
 <p class="small">${Math.round(c.inKey*100)}% of your notes were in the scale. Here’s what I heard:</p><div class="jmstaff" id="jma"></div>
 <div class="jmrow"><button type="button" data-jm="keepans">Make my answer the motif</button><button type="button" data-jm="scoreans">Put my answer in the score</button></div></div>`}
function hintFor(t){return{transpose:'Keep the same shape and rhythm, but start on a different note of the scale.',invert:'Keep the rhythm; where the motif goes up, go down by the same number of scale steps.',
 retro:'Start with the motif’s last note and work back to its first.',rhythm:'Keep the same notes in the same order, but make every note twice as long (or twice as short).',frag:'Play just the first half (or the last half) of the motif.'}[t]||''}
function draw(keep){const P=J$('jmpanel');if(!P||P.hidden)return;const y=P.scrollTop;
 document.querySelectorAll('#jmpanel [data-jt]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.jt===S.tab)));
 const B=J$('jmbody');({jam:dJam,loop:dLoop,motif:dMotif}[S.tab]||dJam)(B);if(keep)P.scrollTop=y;if(MIC.on&&!liveT)live()}

/* ---------- panel, styles and events ---------- */
document.head.insertAdjacentHTML('beforeend',`<style>
#jmpanel{z-index:58}#jmpanel h2{margin:14px 0 6px}#jmpanel h3{margin:16px 0 4px;font-size:15px}
.jmlead{max-width:74ch;margin:0 0 10px}.jmrow{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:flex-end;margin:10px 0}
.jmf{display:flex;flex-direction:column;gap:3px;font-size:12.5px;color:var(--mute)}.jmf select,.jmf input[type=text]{min-height:40px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);padding:4px 8px;font:400 15px Inter,system-ui,sans-serif}
.jmf input[type=range]{min-width:130px}.jmf span{display:flex;align-items:center;gap:6px;color:var(--ink)}.jmgrow{flex:1 1 260px}.jmgrow input{width:100%;font-family:'IBM Plex Mono',ui-monospace,monospace!important}
.jmchk{display:flex;align-items:center;gap:6px;min-height:40px;font-size:14px}
#jmpanel button{min-height:40px}#jmpanel button.primary{background:var(--ink);color:var(--card)}#jmpanel button[aria-pressed=true]{box-shadow:0 0 0 2px var(--acc)}
.jmlive{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;border:1px solid var(--line);border-radius:12px;padding:10px 16px;margin:10px 0;background:var(--bg)}
.jmbig{font:700 clamp(30px,6vw,48px)/1.05 Inter,system-ui,sans-serif;min-width:3.2ch}.jmbig2{font:600 17px/1.35 Inter,system-ui,sans-serif;margin:6px 0}
.jmtag{font:600 13px Inter,system-ui,sans-serif;padding:4px 10px;border-radius:99px}.jmtag.ok{background:light-dark(#dcf3e2,#1d3b26);color:light-dark(#1f6b33,#9fe0ae)}.jmtag.out{background:light-dark(#fde8d7,#4a2a12);color:light-dark(#9a4a0b,#f6c08f)}
.jmmeter{flex:1 1 160px;height:10px;border-radius:6px;background:var(--line);overflow:hidden;min-width:120px}.jmmeter i{display:block;height:100%;width:0;background:var(--acc);transition:width .08s}
.jmstrip{display:grid;grid-template-columns:repeat(12,1fr);gap:4px;max-width:640px}.jmstrip span{text-align:center;font:500 13px Inter,system-ui,sans-serif;padding:8px 0;border-radius:6px;border:1px solid var(--line);color:var(--mute)}
.jmstrip span.sc{background:light-dark(#eef1f5,#252a31);color:var(--ink)}.jmstrip span.used{border-color:var(--ink);font-weight:700}.jmstrip span.now{background:var(--acc);color:#fff;border-color:var(--acc)}
.jmfx{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:8px 16px;max-width:820px}
.jmbeta{font:500 11px 'IBM Plex Mono',ui-monospace,monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--mute);border:1px solid var(--line);border-radius:6px;padding:1px 6px;margin-left:6px}
.jmwarn{border-left:3px solid var(--acc);padding:6px 10px;background:var(--bg)}.jmlist{margin:4px 0 8px;padding-left:20px;max-width:72ch}.jmlist li{margin:3px 0}
.jmlink{display:inline!important;min-height:0!important;padding:0!important;margin:0 0 0 8px!important;border:0!important;background:none!important;color:var(--acc)!important;text-decoration:underline;font:inherit!important;width:auto!important}
.jmcamrow{display:flex;gap:16px;align-items:center;flex-wrap:wrap}.jmcamrow video{width:240px;max-width:100%;border-radius:10px;transform:scaleX(-1);background:#000}
.jmtakes{list-style:none;padding:0;max-width:820px}.jmtakes li{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;border-bottom:1px solid var(--line);padding:6px 0}.jmtakes audio{height:36px;max-width:100%}
.jmstaff{color:var(--ink);overflow-x:auto;max-width:100%;margin:6px 0}.jmtxt{font:500 14px 'IBM Plex Mono',ui-monospace,monospace;color:var(--mute);margin:2px 0}
.jmmoves{display:flex;flex-wrap:wrap;gap:6px 8px;max-width:900px}
.jmparts{padding-left:22px;max-width:640px}.jmparts li{margin:4px 0}.jmparts li{display:list-item}.jmparts .jmf{display:inline-flex}.jmx{width:auto;margin-left:6px}
.jmans{border:1px solid var(--line);border-radius:12px;padding:6px 14px;margin:10px 0;background:var(--bg)}.jmans.ok{border-color:light-dark(#2b7a3d,#7fc98f)}.jmans.no{border-color:var(--acc)}
.jmdet{margin:12px 0;border-top:1px solid var(--line);padding-top:4px}.jmdet summary{cursor:pointer;min-height:40px;display:flex;align-items:center;font-weight:600}
.jmmini{position:fixed;right:12px;bottom:12px;z-index:57;display:flex;gap:8px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:6px 8px 6px 12px;font:500 13px Inter,system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.14)}
.jmmini button{min-height:34px;width:auto;margin:0;padding:0 10px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink)}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<aside class="cpanel" id="jmpanel" hidden aria-label="Jam room"><div class="cphead"><div class="seg" role="group" aria-label="Jam room sections">${TABS.map(([k2,n])=>`<button type="button" data-jt="${k2}" aria-pressed="false">${n}</button>`).join('')}</div><button type="button" id="jmX" aria-label="Close the jam room">✕</button></div>
<div class="cpin" id="jmbody"></div><p class="small">Everything in the Jam room runs on this device. The microphone, camera and recordings are never uploaded; a recording leaves the device only if you save the file and send it yourself.</p></aside>
<div class="jmmini" id="jmmini" hidden><span id="jmminiT">Jam room is running</span><button type="button" data-jmmini="open">Open</button><button type="button" data-jmmini="stop">■ Stop all</button></div>`);
const JM={back:null};
function open(tab){tab=String(tab||'').replace(/^#?jam-/,'');if(TABS.some(t=>t[0]===tab))S.tab=tab;const P=J$('jmpanel');
 if(P.hidden){JM.back=document.activeElement;const side=J$('side');if(side&&!side.hidden&&J$('menuX'))J$('menuX').click()}
 P.hidden=false;J$('jmmini').hidden=true;draw();P.scrollTop=0;J$('jmX').focus()}
function stopAll(){if(RC.on)rcStop();lpStop();bkStop();camStop();micStop();J$('jmmini').hidden=true}
function close(){J$('jmpanel').hidden=true;cancelAnimationFrame(liveT);liveT=0;
 /* sound keeps going while the panel is closed only if something is running; a small bar offers Open and Stop all */
 const running=MIC.on||BK.on||LP.state==='play'||RC.on||CAM.on;J$('jmmini').hidden=!running;
 if(location.hash.startsWith('#jam-'))try{history.replaceState(null,'',location.pathname+location.search)}catch(_){}
 const b=JM.back;JM.back=null;if(b&&b.isConnected&&b.focus)b.focus()}
J$('jmX').addEventListener('click',close);
J$('jmmini').addEventListener('click',e=>{const t=e.target.closest('[data-jmmini]');if(!t)return;if(t.dataset.jmmini==='open')open();else stopAll()});
const P=J$('jmpanel');
P.addEventListener('click',async e=>{const t=e.target.closest('[data-jt],[data-jm],[data-mv],[data-rcsave],[data-rcdel],[data-rmpart]');if(!t||t.disabled)return;const d=t.dataset;
 if(d.jt){S.tab=d.jt;draw();P.scrollTop=0;return}
 if(d.mv){MO.resId=d.mv;MO.res=JC.fitRange(JC.MOVE[d.mv].f(motif(),K()),...rng());draw(true);playNotes(MO.res);return}
 if(d.rcsave!=null){const x=RC.takes[+d.rcsave];if(x)download(x.blob,`jam-take-${stamp(x.at)}.${extOf(x.type)}`);return}
 if(d.rcdel!=null){const x=RC.takes.splice(+d.rcdel,1)[0];if(x)URL.revokeObjectURL(x.url);draw(true);return}
 if(d.rmpart!=null){plan().splice(+d.rmpart,1);save();draw(true);return}
 const A={micon:micStart,micoff:()=>{if(RC.on)rcStop();micStop()},bkon:()=>bkStart(),bkoff:bkStop,camon:camStart,camoff:camStop,
  tips:()=>{MO.showTips=true;const el=J$('jmtips');if(el)el.innerHTML=tipsHtml()},reset:()=>{MIC.notes=[];MIC.heard=new Set();MO.showTips=false;const el=J$('jmtips');if(el)el.innerHTML=''},
  lprec:lpRec,lpstop:lpStop,lpplay:()=>{lpPlay();draw(true)},lpundo:()=>{LP.layers.pop();if(LP.state==='play')lpPlay();if(!LP.layers.length){lpStop()}draw(true)},lpclear:()=>{LP.layers=[];lpStop()},
  lpsave:()=>{const m=lpMix(4);if(m)download(new Blob([JC.wav(m.x,m.sr)],{type:'audio/wav'}),`jam-loop-${stamp(new Date())}.wav`)},
  latauto:()=>{S.lat=null;save();draw(true)},rcstart:rcStart,rcstop:rcStop,
  usestarter:()=>setMotif(JC.starter(S.starter,K(),...rng()),'New motif ready. Press Hear it, then try some changes.'),
  playm:()=>playNotes(motif()),playr:()=>playNotes(MO.res),playp:()=>playNotes(phrase().notes),
  keepr:()=>{if(MO.res)setMotif(MO.res,'That’s your motif now.')},addr:()=>{if(MO.resId){plan().push(MO.resId);save();draw(true);note('Added to the end of the phrase.')}},
  scorer:()=>{if(MO.res)loadScore(MO.res,'Motif: '+JC.MOVE[MO.resId].n)},scorep:()=>loadScore(phrase().notes,'Phrase from my motif ('+JC.PLANS[S.plan].n+')'),
  planreset:()=>{S.parts=JC.PLANS[S.plan].parts.slice();save();draw(true)},addpart:()=>{plan().push('repeat');save();draw(true)},
  typed:()=>{const r=JC.parse((J$('jmtxt')||{}).value||'');if(r.error){note(r.error);return}setMotif(r.notes,'Typed motif ready.')},
  capmotif:()=>capture(S.bars,q=>{if(q.filter(x=>x.m!=null).length<2){note('I heard fewer than two notes. Check the level meter moves when you play, then try again.');draw(true);return}setMotif(q,'Got it. That’s your motif now: press Hear it to check it.')}),
  chal:()=>newChallenge(),free:()=>{MO.target='';MO.cls=null;MO.ans=null;draw(true)},
  capans:()=>capture(S.abars||2,checkAnswer),keepans:()=>{if(MO.ans)setMotif(MO.ans,'Your answer is the motif now.')},scoreans:()=>{if(MO.ans)loadScore(MO.ans,'My answer to the motif')}};
 if(A[d.jm]){await A[d.jm]()}});
P.addEventListener('change',e=>{const t=e.target,id=t.id;if(t.dataset.lpmute!=null){const l=LP.layers[+t.dataset.lpmute];if(l){l.mute=!t.checked;if(LP.state==='play')lpPlay()}return}
 if(id==='jmmon'){S.monitor=t.checked;if(G.mon)sm(G.mon.gain,S.monitor?1:0,.05)}
 else if(id==='jmpc'||id==='jmmode'){S[id==='jmpc'?'pc':'mode']=id==='jmpc'?+t.value:t.value;S.motif=null;MO.res=null;MO.cls=null}
 else if(id==='jmgroove')S.groove=t.value;else if(id==='jmloop')S.loop=t.value;else if(id==='jmbass')S.bassOn=t.checked;else if(id==='jmpad'){S.padOn=t.checked;if(!t.checked)padOff(G.a?G.a.currentTime:0)}
 else if(id==='jmpreset'&&PRESETS[t.value]){S.preset=t.value;const p=PRESETS[t.value];S.fx=Object.fromEntries(FXN.map(([k2])=>[k2,p[k2]]));setFx()}
 else if(id==='jmharm')S.harm=t.value;else if(id==='jmcam'){S.cam=t.value;setFx()}
 else if(id==='jmlpbars'){S.loopBars=+t.value;if(LP.layers.length){LP.layers=[];lpStop();LP.msg='The loop length changed, so the loop was cleared.'}}
 else if(id==='jmstarter')S.starter=t.value;else if(id==='jmbars')S.bars=+t.value;else if(id==='jmgrid')S.grid=+t.value;else if(id==='jmabars')S.abars=+t.value;
 else if(id==='jmplan'){S.plan=t.value;S.parts=JC.PLANS[t.value].parts.slice()}
 else if(/^jmpart\d+$/.test(id)){plan()[+id.slice(6)]=t.value}
 else if(id==='jmbpm'){S.bpm=+t.value;setFx();if(BK.on)bkStart()}
 else return;save();if(!['jmmon','jmharm','jmbpm'].includes(id))draw(true)});
P.addEventListener('input',e=>{const t=e.target;
 if(t.dataset.fx){S.fx[t.dataset.fx]=+t.value;S.preset='custom';setFx();const ps=J$('jmpreset');if(ps&&ps.value!=='custom'){ps.insertAdjacentHTML('beforeend','<option value="custom">Your own settings</option>');ps.value='custom'}save()}
 else if(t.id==='jmhv'){S.harmVol=+t.value;save()}else if(t.id==='jmbpm'){const v=J$('jmbpmv');if(v)v.textContent=t.value}
 else if(t.id==='jmlat'){S.lat=+t.value;const v=J$('jmlatv');if(v)v.textContent=t.value;save()}});
P.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close();return}if([' ','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))e.stopPropagation()});
/* links in from anywhere */
document.addEventListener('click',e=>{const t=e.target.closest('[data-jam],a[href^="#jam-"]');if(!t)return;const id=(t.dataset.jam||t.getAttribute('href')).replace(/^#?jam-/,'');if(!TABS.some(x=>x[0]===id))return;e.preventDefault();open(id)});
const fromHash=()=>{if(/^#jam-/.test(location.hash))open(location.hash)};addEventListener('hashchange',fromHash);fromHash();
/* the instrument changed: phrases refit to the new range next time they're drawn */
document.addEventListener('click',e=>{if(e.target.closest('[data-inst]'))setTimeout(()=>{if(S.motif)S.motif=JC.fitRange(S.motif,...rng());if(MIC.on){micStop()}if(!P.hidden)draw(true)},0)},true);
window.SCJam={open,close,stopAll,_t:{JC,S,G,MIC,LP,BK,RC,MO,CAM,PRESETS,phrase,motif,setMotif,lpStop,lpPlay,playNotes,K,rng,checkAnswer,capture,lpFinish,lpRec,lat,harmTarget,draw,live,onFrame,micStart,micStop,bkStart,bkStop,rcStart,rcStop,camStart,camStop,loadScore,rng}};
/* the menu: a "Jam room" group, just before Learning tools (or Technique guides, or Practice) */
const L=J$('fnlist');if(L){const d=document.createElement('details');d.className='fcat';let o=true;try{const v=localStorage.getItem('sc-cat-Jam room');if(v!=null)o=JSON.parse(v)}catch(_){}d.open=o;
 d.innerHTML=`<summary>Jam room</summary><div class="fn"><div class="fbody tgrow" style="padding-left:0;display:flex;flex-wrap:wrap;gap:6px 8px">${TABS.map(([k2,n])=>`<button type="button" data-jam="${k2}" style="width:auto">${n}</button>`).join('')}</div></div>`;
 d.addEventListener('toggle',()=>{try{localStorage.setItem('sc-cat-Jam room',JSON.stringify(d.open))}catch(_){}});
 const before=[...L.children].find(c=>{const s=c.querySelector('summary');return s&&['Learning tools','Technique guides','Practice'].includes(s.textContent.trim())});L.insertBefore(d,before||null)}

})();

