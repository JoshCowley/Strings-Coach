/* ---------- Auto arranger (window.SCArrange): simplifies a part for a grade. Source: strings-coach-arranger/ ---------- */
(()=>{
/* ---- Auto arranger core (window.SCArrange): simplifies one part of the current piece for a chosen instrument and grade.
   Runs inside the main script, so it reads INST, SQ_KEYS, SQ_RANGE, spell, keyAt, toEvents and solve directly.
   Steps, in the order a teacher would take them:
   1 choose the line: the tune (top line, "skyline") or the bass line, plus the chord notes the grade allows
   2 key: keep it, or move to the nearest key in the grade's key list
   3 range: move the whole line by octaves, then phrase by phrase, then single notes, to fit the grade's range
   4 chromatic notes: grades that haven't met them get the plain note of the key (or lose a passing note)
   5 rhythm: notes are sampled on the grade's shortest note value; long and on-beat notes win; syncopations move to the beat
   6 leaps: large jumps are closed up by an octave where the range allows
   7 check: the coach's own fingering engine must place every note and chord; a chord it can't place loses its extra notes
   Research that informed this (ideas only, nothing copied): Nakamura & Yoshii 2018 (piano reduction under difficulty limits),
   Ramoneda et al. 2024/2025 (interpretable difficulty descriptors; difficulty-controlled simplification keeping a skyline
   melody), Alfred and ASTA/SHAR grading guidelines (keys, positions, rhythms and double stops per level). ---- */
const ARR_GK=['prelim','g1','g2','g3','g4','g5','g6','g7','g8'];
const ARR_GN={prelim:'Preliminary',g1:'Grade 1',g2:'Grade 2',g3:'Grade 3',g4:'Grade 4',g5:'Grade 5',g6:'Grade 6',g7:'Grade 7',g8:'Grade 8'};
/* what each grade allows. grid = shortest note in crotchets; sync = syncopation; chrom 0 none, 1 passing and neighbour notes, 2 any;
   leap = largest jump in semitones; nps = notes per second at the written speed; v = most notes at once per instrument family */
const ARR_R={
 prelim:{grid:1,sync:0,chrom:0,leap:7,nps:2.5,v:{str:1,bass:1,gtr:1,wind:1}},
 g1:{grid:.5,sync:0,chrom:0,leap:9,nps:3.2,v:{str:1,bass:1,gtr:1,wind:1}},
 g2:{grid:.5,sync:1,chrom:1,leap:12,nps:4,v:{str:1,bass:1,gtr:2,wind:1}},
 g3:{grid:.25,sync:1,chrom:1,leap:12,nps:5,v:{str:1,bass:1,gtr:2,wind:1}},
 g4:{grid:.25,sync:1,chrom:2,leap:14,nps:6,v:{str:2,bass:1,gtr:3,wind:1},openDbl:1},
 g5:{grid:.25,sync:1,chrom:2,leap:16,nps:7,v:{str:2,bass:1,gtr:3,wind:1}},
 g6:{grid:.25,sync:1,chrom:2,leap:19,nps:8,v:{str:2,bass:2,gtr:4,wind:1}},
 g7:{grid:.25,sync:1,chrom:2,leap:24,nps:9.5,v:{str:3,bass:2,gtr:4,wind:1}},
 g8:{grid:.25,sync:1,chrom:2,leap:36,nps:11,v:{str:4,bass:2,gtr:6,wind:1}}};
const arrFam=I=>I.wind?'wind':I.id==='guitar'?'gtr':I.id==='bass'?'bass':'str';
const ARR_PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const arrPc=s=>{s=String(s).trim();let p=ARR_PC[s[0]];if(p==null)return null;for(const c of s.slice(1)){if(c==='♯'||c==='#')p++;else if(c==='♭'||c==='b')p--}return(p%12+12)%12};
const ARR_MAJ=['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'],ARR_MIN=['C','C♯','D','E♭','E','F','F♯','G','G♯','A','B♭','B'];
const arrKeyName=(pc,mn)=>(mn?ARR_MIN:ARR_MAJ)[(pc%12+12)%12]+(mn?' minor':' major');
const arrMajTonic=f=>((f*7)%12+12)%12;
/* key signature for a tonic: the spelling with fewer accidentals (F♯ major, not G♭) */
function arrFifths(pc,mn){const maj=mn?(pc+3)%12:pc;let f=null;for(let x=-6;x<=6;x++)if(arrMajTonic(x)===maj&&(f===null||Math.abs(x)<Math.abs(f)))f=x;return f}
function arrKeys(id,g){
 /* a grade's players know its own keys and every earlier grade's */
 const Q=window.__SCSQ||{},SK=Q.SQ_KEYS||{},KI=SK[id]||SK.violin||{},o={maj:new Set(),min:new Set()};
 for(const x of ARR_GK.slice(0,ARR_GK.indexOf(g)+1)){const K=KI[x];if(!K)continue;
  K[0].split(/\s+/).map(arrPc).forEach(p=>p!=null&&o.maj.add(p));(K[1]||'').split(/\s+/).map(arrPc).forEach(p=>p!=null&&o.min.add(p))}
 return{maj:[...o.maj],min:[...o.min]}}
function arrRange(id,g){try{const SR=(window.__SCSQ||{}).SQ_RANGE||{},r=SR[id]&&SR[id][g];if(r)return r.slice()}catch(_){}const I=INST[id];return[Math.min(...I.open),Math.max(...I.open)+I.maxOff]}
const arrQ=x=>Math.round(x*48)/48; /* crotchets to the nearest 1/48 (keeps triplets and semiquavers exact) */
/* beat length in crotchets for a bar: compound time (6/8, 9/8, 12/8) beats in dotted crotchets */
const arrBeat=m=>m.bt===8&&m.beats%3===0&&m.beats>3?1.5:4/m.bt;
function arrBarAt(M,q){let b=M[0];for(const m of M){if(m.q<=q+1e-6)b=m;else break}return b}

/* --- tonic and mode: the key signature's major or relative minor, whichever the notes (and the last note) favour --- */
function arrTonic(notes,M){
 const f=M&&M.length?M[0].fifths||0:0,T=arrMajTonic(f),m=(T+9)%12,w=new Array(12).fill(0);
 for(const n of notes)w[((n.m%12)+12)%12]+=Math.max(.25,n.qd||1);
 const last=notes.length?notes.reduce((a,b)=>b.q>a.q||(b.q===a.q&&b.m<a.m)?b:a):null,lp=last?((last.m%12)+12)%12:-1;
 const sM=w[T]*1.2+w[(T+4)%12]+w[(T+7)%12]*.8+(lp===T?4:0),sm=w[m]*1.2+w[(m+3)%12]+w[(m+7)%12]*.8+w[(m+11)%12]*.6+(lp===m?4:0);
 return sm>sM?{pc:m,mn:1,f}:{pc:T,mn:0,f};
}
/* pitch classes that count as "in the key" at a point: the signature's scale, plus the raised 6th and 7th in minor */
function arrScale(f,mn){const T=arrMajTonic(f),s=new Set([0,2,4,5,7,9,11].map(x=>(T+x)%12));if(mn){const r=(T+9)%12;s.add((r+9)%12);s.add((r+11)%12)}return s}
const arrPcOf=m=>((m%12)+12)%12;
/* the scale of a tonic: major, or minor with its raised 6th and 7th */
const arrScalePc=k=>new Set((k.mn?[0,2,3,5,7,8,9,10,11]:[0,2,4,5,7,9,11]).map(x=>(k.pc+x)%12));
/* --- harmony: the likely chord on each beat, found by matching the notes that sound against chord shapes (template matching,
   after Pardo and Birmingham). Notes that start in the beat count more than notes held into it, and the lowest note counts a
   little extra (it is often the root). A chord tends to last, so the chord of the beat before wins a near tie. --- */
const ARR_CHS=[{iv:[0,4,7],w:1},{iv:[0,3,7],w:1},{iv:[0,4,7,10],w:.92},{iv:[0,3,6],w:.85}];
function arrHarmony(notes,M,key){
 const wins=[];for(const m of M){const bl=arrBeat(m);for(let a=0;a<m.len-1e-6;a+=bl)wins.push({a:arrQ(m.q+a),b:arrQ(Math.min(m.q+m.len,m.q+a+bl))})}
 const ns=notes.slice().sort((a,b)=>a.q-b.q),dia=key?arrScalePc(key):null;let prev=null;
 for(const w of wins){const h=new Array(12).fill(0);let low=null;
  for(const n of ns){if(n.q>=w.b-1e-6)break;const v=Math.min(n.q+n.qd,w.b)-Math.max(n.q,w.a);if(v<=1e-6)continue;h[arrPcOf(n.m)]+=v*(n.q>=w.a-1e-6?1:.6);if(!low||n.m<low.m)low=n}
  if(low)h[arrPcOf(low.m)]+=.3*(w.b-w.a);
  const tot=h.reduce((a,b)=>a+b,0);if(tot<1e-6){w.ch=prev;continue}
  let best=null;
  for(let r=0;r<12;r++)for(const c of ARR_CHS){const pcs=c.iv.map(x=>(r+x)%12);let sc=0;for(let p=0;p<12;p++)sc+=pcs.includes(p)?h[p]:-.5*h[p];
   sc=sc/tot*c.w+(dia&&pcs.every(p=>dia.has(p))?.08:0)+(prev&&prev.root===r&&prev.iv===c.iv?.06:0);
   if(!best||sc>best.s)best={root:r,iv:c.iv,pcs:new Set(pcs),third:(r+c.iv[1])%12,fifth:(r+c.iv[2])%12,s:sc}}
  w.ch=best;prev=best}
 return q=>{let lo=0,hi=wins.length-1;if(hi<0)return null;while(lo<hi){const mid=(lo+hi+1)>>1;if(wins[mid].a<=q+1e-6)lo=mid;else hi=mid-1}return wins[lo].ch};
}
/* beat strength: 3 the bar's first beat, 2 another beat, 1 the middle of a beat, 0 anything shorter */
function arrStrength(M,q){const b=arrBarAt(M,q),r=arrQ(q-b.q),bl=arrBeat(b);return r<1e-6?3:Math.abs(r/bl-Math.round(r/bl))<1e-6?2:Math.abs(r*2/bl-Math.round(r*2/bl))<1e-6?1:0}
/* phrases of a single line: a phrase ends before a rest, on a note of two beats or more, on a note of a beat or more that is three
   times as long as the notes before it, or at the last note; a phrase is at least a bar long. Its highest and lowest notes are its shape. */
function arrPhrases(L,M){
 const ph=[];let cur=[];
 L.forEach((e,i)=>{cur.push(e);const nx=L[i+1],bl=arrBeat(arrBarAt(M,e.q)),prev=cur.slice(-4,-1),avg=prev.length?prev.reduce((a,x)=>a+x.qd,0)/prev.length:e.qd;
  const span=e.q+e.qd-cur[0].q,blen=arrBarAt(M,e.q).len;
  if(!nx||nx.q-(e.q+e.qd)>=.49||(span>=blen-1e-6&&cur.length>3&&(e.qd>=2*bl-1e-6||(e.qd>=bl-1e-6&&e.qd>=avg*3-1e-6)))){ph.push(cur);cur=[]}});
 for(const p of ph){p[p.length-1].end=1;p[0].start=1;let hi=p[0],lo=p[0];for(const e of p){if(e.m>hi.m)hi=e;if(e.m<lo.m)lo=e}if(p.length>2){hi.peak=1;lo.trough=1}}
 return ph;
}
/* --- musical checks on an arrangement, against the line it came from (both in the new key):
   tune = beats where the arrangement still sounds the tune's note (any octave); shape = beat-to-beat rises and falls kept;
   endings = phrase endings kept at the same place, same note; chord = notes on the beat that belong to the beat's chord --- */
function arrMusic(L0,notes,M,H,line,T){
 const pick=(ns,q,held)=>{let r=null;for(const n of ns)if((held?n.q<=q+1e-6&&n.q+n.qd>q+1e-6:Math.abs(n.q-q)<1e-6)&&(!r||(line==='bottom'?n.m<r.m:n.m>r.m)))r=n;return r};
 const beats=[];for(const m of M){const bl=arrBeat(m);for(let a=0;a<m.len-1e-6;a+=bl)beats.push(arrQ(m.q+a))}
 let tune=0,tt=0,sh=0,st=0,ch=0,ct=0,en=0,et=0,pa=null,pb=null;
 for(const q of beats){const a=pick(L0,q,1),b=pick(notes,q,1);if(!a){pa=pb=null;continue}tt++;
  if(b&&arrPcOf(b.m)===arrPcOf(a.m))tune++;
  if(a&&b&&pa&&pb){const da=Math.sign(a.m-pa.m),db=Math.sign(b.m-pb.m);if(da||db){st++;if(da===db)sh++}}
  pa=a;pb=b;
  const on=pick(notes,q,0);if(on&&H){const c=H(q);if(c){ct++;if(c.pcs.has(arrPcOf(on.m)))ch++}}}
 for(const e of L0)if(e.end){et++;const b=notes.find(n=>Math.abs(n.q-e.q)<=.5+1e-6&&arrPcOf(n.m)===arrPcOf(e.m));if(b)en++}
 const pc=(x,t)=>t?Math.round(100*x/t):100;
 return{tune:pc(tune,tt),shape:pc(sh,st),ends:pc(en,et),chord:pc(ch,ct)};
}
/* spelling: the key signature's way, but a minor key's raised 6th and 7th as sharps or naturals (F♯ in G minor, not G♭) */
function arrSp(M,key,m,q){const f=keyAt(M,q),pc=arrPcOf(m),r=key.mn?(arrMajTonic(f)+9)%12:-1;return r>=0&&(pc===(r+11)%12||pc===(r+9)%12)&&!arrScale(f,0).has(pc)?spell(m,1):spell(m,f)}

/* --- difficulty check: interpretable measures (after Chiu & Chen and RubricNet) graded against ARR_R and the grade lists --- */
function arrAnalyse(notes,M,I,bpm){
 const id=I.id,ns=notes.slice().sort((a,b)=>a.q-b.q||b.m-a.m),out={n:ns.length};
 if(!ns.length)return out;
 const ons=[];for(const n of ns){const o=ons[ons.length-1];if(o&&Math.abs(o.q-n.q)<1e-3){o.ms.push(n.m);o.qd=Math.max(o.qd,n.qd)}else ons.push({q:n.q,qd:n.qd,ms:[n.m],n})}
 const top=ons.map(o=>Math.max(...o.ms));
 out.lo=Math.min(...ns.map(n=>n.m));out.hi=Math.max(...ns.map(n=>n.m));
 out.chord=Math.max(...ons.map(o=>new Set(o.ms).size));
 let short=Infinity;for(let i=0;i<ons.length;i++){const nx=i+1<ons.length?ons[i+1].q-ons[i].q:ons[i].qd;const v=Math.min(ons[i].qd,nx>1e-3?nx:ons[i].qd);if(v>1e-3)short=Math.min(short,v)}
 out.short=arrQ(short===Infinity?1:short);
 out.trip=ons.some(o=>{const x=arrQ(o.q*3)%1;return Math.abs(arrQ(o.q*4)-Math.round(o.q*4))>1e-3&&x<1e-3});
 /* largest leap; a plain octave counts as easy (same finger pattern an octave apart) */
 let leap=0;for(let i=1;i<top.length;i++){const d=Math.abs(top[i]-top[i-1]);if(d!==12)leap=Math.max(leap,d)}out.leap=leap;
 let sync=0;for(const o of ons){const b=arrBarAt(M,o.q),bl=arrBeat(b),rel=arrQ(o.q-b.q),off=Math.abs(rel/bl-Math.round(rel/bl))>1e-3;if(off&&o.q+o.qd>b.q+(Math.floor(rel/bl)+1)*bl+1e-3)sync++}out.sync=sync;
 const key=arrTonic(ns,M);out.key=key;
 let ch=0,chP=0;ons.forEach((o,i)=>{const b=arrBarAt(M,o.q),S=arrScale(b.fifths||0,key.mn);for(const m of o.ms)if(!S.has(((m%12)+12)%12)){ch++;
  const p=top[i-1],x=top[i+1];if(p!=null&&x!=null&&Math.abs(p-top[i])<=2&&Math.abs(x-top[i])<=2&&o.qd<=1)chP++}});
 out.chrom=ch;out.chromOther=ch-chP;
 const tl=ons[ons.length-1].n,t0=ons[0].n,secs=tl.t!=null&&t0.t!=null&&tl.t>t0.t?(tl.t+(tl.d||0))-t0.t:((ons[ons.length-1].q+ons[ons.length-1].qd)-ons[0].q)*60/(bpm||90);out.nps=+(ons.length/Math.max(.5,secs)).toFixed(2);
 const h=new Array(12).fill(0);ns.forEach(n=>h[((n.m%12)+12)%12]++);out.ent=+(-h.filter(x=>x).map(x=>x/ns.length).reduce((a,p)=>a+p*Math.log2(p),0)).toFixed(2);
 /* lowest grade that allows each measure */
 const fam=arrFam(I),gi=t=>{for(let i=0;i<ARR_GK.length;i++)if(t(ARR_GK[i],ARR_R[ARR_GK[i]]))return i;return ARR_GK.length-1};
 const G={};
 G.key=gi(g=>{const K=arrKeys(id,g);return(key.mn?K.min:K.maj).includes(key.pc)});
 G.range=gi(g=>{const[a,b]=arrRange(id,g);return out.lo>=a&&out.hi<=b});
 const cmp=M.length&&M.every(m=>arrBeat(m)===1.5); /* compound time: quavers are the beat's thirds, so they come in at the start */
 G.rhythm=Math.max(gi((g,r)=>out.short>=(cmp?Math.min(r.grid,.5):r.grid)-1e-6),out.sync?gi((g,r)=>r.sync):0,out.trip?4:0);
 G.chrom=out.chromOther?gi((g,r)=>r.chrom>=2):ch?gi((g,r)=>r.chrom>=1):0;
 G.leap=gi((g,r)=>leap<=r.leap);
 G.chord=gi((g,r)=>out.chord<=r.v[fam]);
 G.speed=gi((g,r)=>out.nps<=r.nps);
 out.G=G;out.grade=Math.max(...Object.values(G));out.by=Object.keys(G).filter(k=>G[k]===out.grade);
 return out;
}

/* --- the arranger --- */
function arrange(src,o){
 /* src: {song, part (index), inst}; o: {g, keepKey, line:'auto'|'top'|'bottom', chords:true, bpm, T?, key?}
    T and key come from arrangeAll: the shared transposition and the whole score's key */
 const S=src.song,I=src.inst,P=S.parts[src.part],g=o.g,R=ARR_R[g],fam=arrFam(I),id=I.id,log=[],warn=[];
 if(!P||!P.notes.length)throw new Error('This part has no notes to arrange.');
 const M0=S.measures&&S.measures.length?S.measures:buildMeasures(Math.max(...P.notes.map(n=>n.q+n.qd)),[],[]);
 const src0=P.notes.map(n=>Object.assign({},n,{q:arrQ(n.q),qd:Math.max(1/48,arrQ(n.qd))}));
 const before=arrAnalyse(src0,M0,I,o.bpm);
 /* time in seconds from crotchets, read off the source part (keeps the piece's tempo changes) */
 const tq=(()=>{const pts=[];const seen=new Set();for(const n of P.notes.slice().sort((a,b)=>a.q-b.q)){const k=arrQ(n.q);if(!seen.has(k)){seen.add(k);pts.push([k,n.t])}}
  if(pts.length<2){const sp=60/(o.bpm||90);return q=>q*sp}
  return q=>{let i=0;while(i<pts.length-2&&pts[i+1][0]<=q)i++;const[a,ta]=pts[i],[b,tb]=pts[i+1];return ta+(q-a)*(tb-ta)/(b-a||1)}})();
 const V=o.chords===false?1:R.v[fam];
 /* 1 the line: group notes by onset; keep the top (or bottom) note, skipping inner-voice notes under a held melody note */
 const line=o.line==='auto'||!o.line?(id==='bass'?'bottom':'top'):o.line;
 const ons=[];for(const n of src0.slice().sort((a,b)=>a.q-b.q||b.m-a.m)){const x=ons[ons.length-1];if(x&&Math.abs(x.q-n.q)<1e-3)x.ns.push(n);else ons.push({q:n.q,ns:[n]})}
 const L=[];let held=null,skipped=0,thinned=0;
 for(const x of ons){
  const ms=x.ns.slice().sort((a,b)=>b.m-a.m),lead=line==='top'?ms[0]:ms[ms.length-1];
  if(held&&held.q+held.qd>x.q+1e-3&&(line==='top'?lead.m<held.m:lead.m>held.m)){skipped+=x.ns.length;continue}
  const ev={q:x.q,qd:lead.qd,m:lead.m,lead,extra:[]};
  for(const n of ms.slice().reverse())if(n!==lead&&n.m!==lead.m)ev.extra.push(n.m); /* lowest (the bass) first */
  ev.extra=[...new Set(ev.extra)];
  L.push(ev);held=lead;
 }
 /* the line is one voice: a note ends where the next starts */
 for(let i=0;i<L.length-1;i++)if(L[i].q+L[i].qd>L[i+1].q)L[i].qd=arrQ(L[i+1].q-L[i].q);
 const poly=ons.some(x=>x.ns.length>1)||skipped;
 if(skipped)log.push(`Kept the ${line==='top'?'tune (the top line)':'bass line (the bottom line)'} and left out ${skipped} accompaniment note${skipped>1?'s':''} under it.`);
 /* 2 key */
 const key=o.key||arrTonic(src0,M0),K=arrKeys(id,g),okKey=pc=>(key.mn?K.min:K.maj).includes(pc);
 const[lo,hi]=arrRange(id,g);
 const fitCount=t=>{let best=0;for(let k=-3;k<=3;k++){const c=L.filter(e=>e.m+t+12*k>=lo&&e.m+t+12*k<=hi).length;if(c>best)best=c}return best};
 let T=0;const shared=o.T!=null;
 if(shared)T=o.T;
 else if(!o.keepKey&&!okKey(key.pc)){
  let best=null;for(let t=-6;t<=6;t++){if(!okKey((key.pc+t+12)%12))continue;const sc=Math.abs(t)*.6+(L.length-fitCount(t))*3/L.length*10;if(!best||sc<best.sc)best={t,sc}}
  if(best)T=best.t;else warn.push(`No ${key.mn?'minor':'major'} key in the ${ARR_GN[g]} list fits, so the key stays the same.`);
 }
 const newKey={pc:(key.pc+T+12)%12,mn:key.mn};
 if(T)log.push(`Moved from ${arrKeyName(key.pc,key.mn)} to ${arrKeyName(newKey.pc,key.mn)} (${T>0?'up':'down'} ${Math.abs(T)} semitone${Math.abs(T)>1?'s':''})${shared?', the key the whole group plays in':`, a key ${ARR_GN[g]} players know`}.`);
 if(!okKey(newKey.pc))warn.push(`${arrKeyName(newKey.pc,key.mn)} is beyond ${ARR_GN[g]}${shared?'. It is the key the whole group shares, chosen to suit as many parts as possible':o.keepKey?'. It stays because “Keep the key” is on, so it still fits with other players':''}.`);
 const M=M0.map(m=>Object.assign({},m,{fifths:T?arrFifths((arrMajTonic(m.fifths||0)+T+12)%12,0):m.fifths||0}));
 for(const e of L){e.m+=T;e.extra=e.extra.map(m=>m+T)}
 /* harmony on each beat (from every part of the score in ensemble mode), and the phrases of the line with their endings and high points */
 const H=arrHarmony((o.harm||src0).map(n=>({q:arrQ(n.q),qd:arrQ(n.qd),m:n.m+T})),M,newKey);
 const PH=arrPhrases(L,M);
 const L0=L.map(e=>({q:e.q,qd:e.qd,m:e.m,end:e.end}));
 const bassRole=line==='bottom'||o.bassRole;
 /* how much a note matters to the music (weights after Pianolyze's reduction advice and the shortest-path melody reduction of
   2025: beat strength, length, chord note, the phrase's high point and the phrase ending) */
 const imp=e=>{const c=H(e.q),pc=arrPcOf(e.m);let s=[.1,.35,.7,1][arrStrength(M,e.q)]+.3*Math.min(2,e.qd);
  if(c&&c.pcs.has(pc))s+=.6+(pc===c.root?(bassRole?.6:.2):0);if(e.peak&&!bassRole)s+=.45;if(e.trough)s+=bassRole?.3:.15;if(e.end)s+=1;if(e.start)s+=.2;return s};
 /* 4 chromatic notes (done before the range, so the letter of each note still comes from the file) */
 let chFix=0,chDrop=0;
 const accDir=e=>{const b=arrBarAt(M0,e.q),ka=(()=>{const f=b.fifths||0,sh='FCGDAEB',fl='BEADGCF',st=e.lead.step;if(!st)return 0;for(let i=0;i<Math.abs(f);i++)if((f>0?sh:fl)[i]===st)return f>0?1:-1;return 0})();
  return(e.lead.alt||0)-ka};
 if(R.chrom<2){
  for(let i=0;i<L.length;i++){
   const e=L[i],b=arrBarAt(M,e.q),Sc=arrScale(b.fifths||0,key.mn),pc=((e.m%12)+12)%12;
   if(Sc.has(pc))continue;
   const p=L[i-1],x=L[i+1],passing=p&&x&&Math.abs(p.m-e.m)<=2&&Math.abs(x.m-e.m)<=2&&e.qd<=1;
   if(R.chrom===1&&passing)continue;
   if(passing&&e.qd<=R.grid&&p){p.qd=arrQ(p.qd+e.qd);L.splice(i,1);i--;chDrop++;continue}
   const d=accDir(e),c1=d>0?e.m-1:d<0?e.m+1:null,ch=H(e.q),cand=[c1,e.m-1,e.m+1,e.m-2,e.m+2].filter(m=>m!=null&&Sc.has(((m%12)+12)%12)).slice(0,3);
   /* a plain note that belongs to the beat's chord sounds right; otherwise the accidental's own direction decides */
   if(ch)cand.sort((a,b)=>(ch.pcs.has(arrPcOf(b))?1:0)-(ch.pcs.has(arrPcOf(a))?1:0));
   if(cand.length){e.m=cand[0];chFix++}
   e.extra=e.extra.filter(m=>Sc.has(((m%12)+12)%12));
  }
  if(chFix)log.push(`Changed ${chFix} chromatic note${chFix>1?'s':''} to the plain note of the key, since ${ARR_GN[g]} doesn’t use them yet.`);
  if(chDrop)log.push(`Left out ${chDrop} short chromatic passing note${chDrop>1?'s':''}.`);
 }
 /* 5 rhythm: sample the line on the grade's grid */
 let rhy=0,mot=0;
 {
  const cells=[];
  M.forEach((m,mi)=>{const bl=arrBeat(m),gr=Math.min(R.grid,bl===1.5?.5:R.grid);for(let a=0;a<m.len-1e-6;a+=gr)cells.push({a:arrQ(m.q+a),b:arrQ(Math.min(m.q+m.len,m.q+a+gr)),mi,own:null})});
  const ov=(e,c)=>Math.max(0,Math.min(e.q+e.qd,c.b)-Math.max(e.q,c.a));
  const strength=q=>arrStrength(M,q);const IM=new Map(L.map(e=>[e,imp(e)]));
  /* long notes first: each gets the cell at its start, or the next cell (a syncopation moves to the beat) */
  const byIdx=new Map(L.map((e,i)=>[e,i]));
  const longs=L.filter(e=>e.qd>=R.grid*.99).sort((a,b)=>b.qd-a.qd||IM.get(b)-IM.get(a));
  let ci=0;const cellAt=q=>{let lo2=0,hi2=cells.length-1;while(lo2<hi2){const mid=(lo2+hi2+1)>>1;if(cells[mid].a<=q+1e-6)lo2=mid;else hi2=mid-1}return lo2};
  for(const e of longs){const k=cellAt(e.q),cs=[];if(Math.abs(cells[k].a-e.q)<1e-6)cs.push(k);else{if(k+1<cells.length)cs.push(k+1);cs.push(k)}
   for(const j of cs){const c=cells[j];if(c&&!c.own&&ov(e,c)>=(c.b-c.a)*.5-1e-6){c.own=e;e.first=Math.min(e.first==null?j:e.first,j);break}}}
  /* every other cell: the note that weighs most in it; a note can carry on into the next cell but not come back later */
  for(let j=0;j<cells.length;j++){const c=cells[j];if(c.own)continue;let best=null,bs=-1;
   const k0=cellAt(c.a);for(let i=Math.max(0,(byIdx.get(cells[Math.max(0,j-1)].own)??0)-2);i<L.length&&L[i].q<c.b;i++){const e=L[i],v=ov(e,c);if(v<=1e-6)continue;
    const used=cells.some((x,xx)=>x.own===e&&xx<j-1&&!(cells[j-1].own===e));if(used&&cells[j-1].own!==e)continue;
    const s=v+(e.q>=c.a-1e-6?.6:0)+(Math.abs(e.q-c.a)<1e-6?.4:0)+(cells.some(x=>x.own===e)?0:.3)+.6*IM.get(e);if(s>bs){bs=s;best=e}}
   c.own=best}
  /* a held note must not come back after another note took a cell: keep only its first run */
  const runs=[];for(const c of cells){const r=runs[runs.length-1];if(c.own&&r&&r.e===c.own&&Math.abs(r.b-c.a)<1e-6)r.b=c.b;else if(c.own)runs.push({e:c.own,a:c.a,b:c.b});else runs.push({e:null,a:c.a,b:c.b})}
  const seen=new Set(),N=[];
  for(const r of runs){if(!r.e)continue;if(seen.has(r.e)){const p=N[N.length-1];if(p&&p.e===r.e)p.b=r.b;continue}seen.add(r.e);N.push({e:r.e,a:r.a,b:r.b})}
  /* each phrase keeps its high point (its climax), or its low point for a bass line: when the simpler rhythm loses it, it takes the
     cell of the least important note near one of its appearances (never a phrase ending or a long note) */
  let pk=0;for(const p of PH){const ev=p.filter(e=>L.includes(e));if(ev.length<4)continue;const tgt=bassRole?Math.min(...ev.map(e=>e.m)):Math.max(...ev.map(e=>e.m));
   const kept=N.filter(n=>ev.includes(n.e)).map(n=>n.e.m);if(!kept.length||(bassRole?Math.min(...kept)<=tgt+1:Math.max(...kept)>=tgt-1))continue;
   let best=null,bs=Infinity;for(const e of ev){if(e.m!==tgt)continue;for(const n of N){if(!(n.a<e.q+e.qd-1e-6&&n.b>e.q+1e-6))continue;const o=n.e;if(o.end||o.qd>=R.grid*.99||!ev.includes(o))continue;
     const c=IM.get(o)+arrStrength(M,n.a)*.3+Math.abs(n.a-e.q);if(c<bs){bs=c;best=[n,e]}}}
   if(best){best[0].e=best[1];pk++}}
  /* a repeated figure (same rhythm and the same rises and falls, so sequences count too) is simplified the same way each time:
     the first time it appears sets the pattern (arrangers keep motifs recognisable) */
  {const bars=M.map(()=>[]);L.forEach(e=>{const bi=M.indexOf(arrBarAt(M,e.q));if(bi>=0)bars[bi].push(e)});
   const sig=(es,m)=>es.length<2||es.some(e=>e.q+e.qd>m.q+m.len+1e-6)?null:m.len+'|'+es.map((e,i)=>arrQ(e.q-m.q)+':'+e.qd+':'+(i?Math.sign(e.m-es[i-1].m):'')).join(',');
   const inBar=(n,m)=>n.a>=m.q-1e-6&&n.b<=m.q+m.len+1e-6,first={};
   M.forEach((m,bi)=>{const k=sig(bars[bi],m);if(!k)return;if(first[k]==null){first[k]=bi;return}
    const t=first[k],mt=M[t],Et=bars[t],Er=bars[bi],Nt=N.filter(n=>Et.includes(n.e)),Nr=N.filter(n=>Er.includes(n.e));
    if(!Nt.length||!Nt.every(n=>inBar(n,mt))||!Nr.every(n=>inBar(n,m))||N.some(n=>!Er.includes(n.e)&&n.a<m.q+m.len-1e-6&&n.b>m.q+1e-6))return;
    const want=Nt.map(n=>({e:Er[Et.indexOf(n.e)],a:arrQ(n.a-mt.q+m.q),b:arrQ(n.b-mt.q+m.q)}));
    if(want.length===Nr.length&&want.every((x,i)=>x.e===Nr[i].e&&Math.abs(x.a-Nr[i].a)<1e-6&&Math.abs(x.b-Nr[i].b)<1e-6))return;
    for(const n of Nr)N.splice(N.indexOf(n),1);N.push(...want);N.sort((a,b)=>a.a-b.a);mot++})}
  /* no syncopation for grades that haven't met it: a note starting off the beat and held over it starts on the beat */
  if(!R.sync)for(let i=0;i<N.length;i++){const n=N[i],b=arrBarAt(M,n.a),bl=arrBeat(b),rel=arrQ(n.a-b.q),bi=Math.floor(rel/bl+1e-6),nb=arrQ(b.q+(bi+1)*bl);
   if(Math.abs(rel-bi*bl)>1e-6&&n.b>nb+1e-6){const p=N[i-1];if(p&&Math.abs(p.b-n.a)<1e-6)p.b=nb;n.a=nb;rhy++}}
  const kept=new Set(N.map(n=>n.e)),lost=L.filter(e=>!kept.has(e)).length;
  const changed=N.filter(n=>Math.abs(n.a-n.e.q)>1e-6||Math.abs((n.b-n.a)-n.e.qd)>1e-6).length;
  if(lost)log.push(`Simplified the rhythm to ${R.grid>=1?'crotchets and longer notes':R.grid>=.5?'quavers and longer notes':'semiquavers and longer notes'}: ${lost} quick note${lost>1?'s':''} left out and ${changed} note${changed===1?'':'s'} re-timed.`);
  else if(changed)log.push(`Re-timed ${changed} note${changed>1?'s':''} to fit ${ARR_GN[g]} rhythms.`);
  if(rhy)log.push(`Moved ${rhy} syncopated note${rhy>1?'s':''} onto the beat.`);
  if(pk)log.push(`Kept the high point of ${pk} phrase${pk>1?'s':''}${bassRole?' (its lowest note, for a bass line)':''}, which the simpler rhythm would have lost.`);
  if(mot)log.push(`Simplified ${mot} repeated bar${mot>1?'s':''} the same way as ${mot>1?'their':'its'} first appearance, so the figure stays recognisable.`);
  L.length=0;for(const n of N)L.push(Object.assign({},n.e,{q:n.a,qd:arrQ(n.b-n.a)}));
 }
 /* 3 range: whole line by octaves, then phrase by phrase, then note by note */
 /* whole line: the octave that fits most notes, but moving costs (phrases can still move on their own below) */
 let k8=0,bestF=-Infinity;for(let k=-3;k<=3;k++){const c=L.filter(e=>e.m+12*k>=lo&&e.m+12*k<=hi).length,mid=L.reduce((a,e)=>a+e.m+12*k,0)/L.length,ctr=lo+(hi-lo)*.45,sc=c-Math.abs(k)*.15*L.length-Math.abs(mid-ctr)*.01;if(sc>bestF){bestF=sc;k8=k}}
 if(k8){for(const e of L){e.m+=12*k8;e.extra=e.extra.map(m=>m+12*k8)}log.push(`Moved the line ${k8>0?'up':'down'} ${Math.abs(k8)} octave${Math.abs(k8)>1?'s':''} to sit in the ${ARR_GN[g]} range.`)}
 let phr=0,one=0;
 /* phrases end at a rest, or at a note of a beat or more: an arranger moves a whole phrase, not one note, to keep its shape */
 {const ph=[];let cur=[];L.forEach((e,i)=>{cur.push(e);const nx=L[i+1];if(!nx||nx.q-(e.q+e.qd)>=.5||e.qd>=arrBeat(arrBarAt(M,e.q))-1e-6){ph.push(cur);cur=[]}});
  ph.forEach((p,pi)=>{if(p.every(e=>e.m>=lo&&e.m<=hi))return;
   const pv=pi?ph[pi-1][ph[pi-1].length-1].m:null,nx=pi<ph.length-1?ph[pi+1][0].m:null;
   const ok=[12,-12,24,-24].filter(s=>p.every(e=>e.m+s>=lo&&e.m+s<=hi)).sort((a,b)=>{const j=s=>(pv!=null?Math.abs(p[0].m+s-pv):0)+(nx!=null?Math.abs(p[p.length-1].m+s-nx):0);return j(a)-j(b)});
   if(ok.length){const s=ok[0];p.forEach(e=>{e.m+=s;e.extra=e.extra.map(m=>m+s)});phr++}
   for(const e of p){let s=0;while(e.m+s<lo)s+=12;while(e.m+s>hi)s-=12;if(s){e.m+=s;e.extra=e.extra.map(m=>m+s);one++}}})}
 if(phr)log.push(`Moved ${phr} phrase${phr>1?'s':''} by an octave so ${phr>1?'they fit':'it fits'} the range.`);
 if(one)log.push(`Moved ${one} single note${one>1?'s':''} by an octave to stay in the range.`);
 /* 6 leaps */
 let lp=0;
 for(let i=1;i<L.length;i++){const p=L[i-1].m,e=L[i];if(Math.abs(e.m-p)<=R.leap||Math.abs(e.m-p)===12)continue;
  const nx=L[i+1]?L[i+1].m:null,cost=m=>Math.abs(m-p)+(nx!=null?Math.abs(nx-m)*.5:0);
  let best=e.m;for(const s of[-24,-12,12,24]){const m=e.m+s;if(m>=lo&&m<=hi&&cost(m)<cost(best))best=m}
  if(best!==e.m){const s=best-e.m;e.m=best;e.extra=e.extra.map(m=>m+s);lp++}}
 if(lp)log.push(`Closed up ${lp} large leap${lp>1?'s':''} by moving a note an octave.`);
 /* breathing (winds): a young player needs a place to breathe every few seconds. A stretch with no rest that runs too long gets one,
    taken from the end of a long note, best where a phrase ends or just before a strong beat */
 let br=0,brD=0,noBr=0;
 if(fam==='wind'){const lim=[8,8,9,10,11,12,13,14,14][ARR_GK.indexOf(g)],Rg=Math.max(R.grid,.5),sec=(a,b)=>tq(b)-tq(a);
  const cut=(a,z)=>{if(z<=a||sec(L[a].q,L[z].q+L[z].qd)<=lim)return;let best=null,bs=-Infinity;
   for(let k=a;k<z;k++){const e=L[k];if(e.qd-Rg<R.grid-1e-6)continue;const t=sec(L[a].q,e.q+e.qd),s=e.qd+(arrStrength(M,L[k+1].q)>=3?1:arrStrength(M,L[k+1].q)>=2?.5:0)+(e.end?1.2:0)-Math.abs(t-lim*.6)/lim;
    if(t<=lim+.5&&s>bs){bs=s;best=k}}
   if(best==null){/* no long note to shorten: leave out the least important note just before a strong beat, so a rest takes its place */
    for(let k=a+1;k<z;k++){const e=L[k],t=sec(L[a].q,e.q);if(e.end||e.peak||t<lim*.35||t>lim+.5)continue;const s=-imp(e)+(arrStrength(M,L[k+1].q)>=2?.8:0);if(s>bs){bs=s;best=k}}
    if(best==null){noBr++;return}L.splice(best,1);brD++;cut(best,z-1);cut(a,best-1);return}
   L[best].qd=arrQ(L[best].qd-Rg);br++;cut(best+1,z);cut(a,best)};
  const st=[];let a=0;for(let i=1;i<=L.length;i++){if(i===L.length||L[i].q-(L[i-1].q+L[i-1].qd)>=.49){st.push([L[a],L[i-1]]);a=i}}
  for(const[x,y]of st.reverse())cut(L.indexOf(x),L.indexOf(y));
  if(br)log.push(`Left room to breathe in ${br} place${br>1?'s':''} by shortening a long note where the phrase allows.`);
  if(brD)log.push(`Left room to breathe in ${brD} more place${brD>1?'s':''} by leaving out a passing note before a strong beat.`);
  if(noBr)warn.push(`${noBr} long stretch${noBr>1?'es have':' has'} no easy place to breathe. Mark a breath where it suits the phrase.`)}
 /* chords and double stops: keep the melody plus the notes the grade allows. The bass note comes first; then the chord's third
    (unless the tune already has it), then the root, then the fifth. The third and the leading note are not doubled, and low notes
    closer than a fifth are left out because they sound muddy (the low-interval limits arrangers use) */
 const ltn=(newKey.pc+11)%12;let dbl=0,lowI=0;
 for(const e of L){let ex=e.extra.map(m=>{while(m>=e.m)m-=12;while(e.m-m>(fam==='gtr'?24:12))m+=12;while(m<Math.max(lo,Math.min(...I.open))&&m+12<e.m)m+=12;return m}).filter(m=>m<e.m&&m>=Math.max(lo,Math.min(...I.open)));
  ex=[...new Set(ex)].sort((a,b)=>a-b);
  if(R.openDbl&&fam==='str')ex=ex.filter(m=>I.open.includes(m));
  const want=Math.max(0,V-1),ch=H(e.q),mp=arrPcOf(e.m);
  if(ex.length>want){
   const sc=m=>{const p=arrPcOf(m);let s=0;if(ch){if(p===ch.third&&mp!==ch.third)s+=1.5;else if(p===ch.root)s+=1;else if(p===ch.fifth)s+=.5;else if(!ch.pcs.has(p))s-=.5;
     if(p===mp&&p!==ch.root&&p!==ch.fifth)s-=2}else if(p===mp)s-=1;if(p===ltn&&(mp===ltn||ex.some(x=>x!==m&&arrPcOf(x)===ltn)))s-=1.5;return s-Math.abs(e.m-m)*.02};
   const old=want?[ex[0],...ex.slice(1).sort((a,b)=>b-a)].slice(0,want):[];
   const pick=want?[ex[0],...ex.slice(1).sort((a,b)=>sc(b)-sc(a))].slice(0,want):[];
   if(old.slice().sort((a,b)=>a-b).join()!==pick.slice().sort((a,b)=>a-b).join())dbl++;
   thinned+=ex.length-want;ex=pick.sort((a,b)=>a-b)}
  /* low register */
  for(let i=1;i<ex.length;i++)if(ex[i]<52&&ex[i]-ex[i-1]>0&&ex[i]-ex[i-1]<7){ex.splice(i,1);i--;lowI++}
  if(ex.length&&e.m<52&&e.m-ex[ex.length-1]<7){ex.pop();lowI++}
  e.extra=ex.sort((a,b)=>b-a)}
 if(poly&&thinned)log.push(V>1?`Thinned chords to ${V} notes at most (${thinned} note${thinned>1?'s':''} left out).`:`Kept one note at a time: ${thinned} chord note${thinned>1?'s':''} left out.`);
 if(dbl)log.push(`In ${dbl} chord${dbl>1?'s':''}, kept the notes that complete the harmony (the third and root first) rather than doubling the tune.`);
 if(lowI)log.push(`Left out ${lowI} low chord note${lowI>1?'s':''} that sat too close together to sound clear.`);
 /* build the part */
 const sp=(m,q)=>arrSp(M,key,m,q);
 const mk=(m,e)=>Object.assign({q:e.q,qd:e.qd,m,t:tq(e.q),d:Math.max(.05,(tq(e.q+e.qd)-tq(e.q))*.95)},sp(m,e.q),e.lead.bow&&R.grid<1?{bow:e.lead.bow}:{});
 let notes=[];for(const e of L){notes.push(mk(e.m,e));for(const x of e.extra)notes.push(mk(x,e))}
 /* 7 check with the fingering engine: chords it can't place lose their extra notes; notes it can't place are listed */
 let unplaced=0,chordDrop=0;
 try{
  const evs=toEvents(notes,'all'),sol=arrSolve(I,evs);
  const bad=new Set();evs.forEach((e,i)=>{if((e.drop||!sol[i])&&e.ns.length>1)bad.add(arrQ(e.q))});
  if(bad.size){notes=notes.filter(n=>{if(!bad.has(arrQ(n.q)))return true;const top=Math.max(...notes.filter(x=>Math.abs(x.q-n.q)<1e-6).map(x=>x.m));if(n.m!==top){chordDrop++;return false}return true});
   log.push(`The fingering check couldn’t place ${bad.size} chord${bad.size>1?'s':''}, so ${bad.size>1?'they keep':'it keeps'} the melody note only.`)}
  const ev2=toEvents(notes,'all'),s2=arrSolve(I,ev2);unplaced=s2.filter(x=>!x).length;
  if(unplaced)warn.push(`${unplaced} note${unplaced>1?'s':''} couldn’t be given a fingering. Check ${unplaced>1?'them':'it'} in the score.`);
 }catch(err){warn.push('The fingering check didn’t run for this instrument.')}
 const after=arrAnalyse(notes,M,I,o.bpm),music=arrMusic(L0,notes,M,H,line,T);
 if(after.grade>ARR_GK.indexOf(g)){const why={key:'the key',range:'the range',rhythm:'the rhythm',chrom:'chromatic notes',leap:'leaps',chord:'chords',speed:'the speed'};
  warn.push(`The arrangement still reads as ${ARR_GN[ARR_GK[after.grade]]} for ${after.by.map(k=>why[k]).join(' and ')}${after.by.includes('speed')?': try a slower speed with the tempo control':''}.`)}
 const title=(S.title&&S.title!=='Demo'?S.title:P.name)||'Piece';
 return{song:{title:`${title} (${ARR_GN[g]} arrangement for ${I.name.toLowerCase()})`,parts:[{name:`${P.name} · ${ARR_GN[g]} arrangement`,notes,dyn:(P.dyn||[]).map(x=>Object.assign({},x))}],measures:M,arranged:{g,inst:id,from:S.title||P.name,T}},
  log,warn,before,after,T,key:newKey,oldKey:key,music,H,line,unplaced};
}

/* ---- Ensemble: arrange several parts of one score together. Each part gets its own instrument and grade; all share one key,
   chosen to suit the most parts (keys each grade knows first, then ranges, then the smallest move). ---- */
const ARR_INAME={violin:'Violin',viola:'Viola',cello:'Cello',bass:'Double bass',guitar:'Guitar',altosax:'Alto sax',trumpet:'Trumpet'};
function arrGuessInst(name,notes){
 const n=String(name||'');
 if(/viola|vla\b|bratsche/i.test(n))return'viola';if(/violin|vln|vn\b|vl\b/i.test(n))return'violin';if(/cello|violoncell|vc\b/i.test(n))return'cello';
 if(/contrabass|double\s*bass|kontrabass|string\s*bass|\bcb\b|^bass/i.test(n))return'bass';if(/guitar|gtr|git/i.test(n))return'guitar';
 if(/sax/i.test(n))return'altosax';if(/trumpet|tromba|tpt|cornet/i.test(n))return'trumpet';
 const ms=(notes||[]).map(x=>x.m).sort((a,b)=>a-b),med=ms.length?ms[ms.length>>1]:67;
 return med<45?'bass':med<57?'cello':med<64?'viola':'violin';
}
function arrClashes(parts,M){
 /* places on a beat where two parts sound a semitone (or major 7th) apart */
 const pts=new Set();parts.forEach(p=>p.forEach(n=>pts.add(arrQ(n.q))));const out=[];
 for(const q of[...pts].sort((a,b)=>a-b)){const b=arrBarAt(M,q),bl=arrBeat(b);if(Math.abs((q-b.q)/bl-Math.round((q-b.q)/bl))>1e-3)continue;
  const pcs=new Set();parts.forEach(p=>p.forEach(n=>{if(n.q<=q+1e-6&&n.q+n.qd>q+1e-6)pcs.add(((n.m%12)+12)%12)}));
  const a=[...pcs];if(a.some(x=>a.some(y=>(x-y+12)%12===1)))out.push(q)}
 return out;
}
/* --- voice leading between parts (the part-writing rules arrangers check): parallel fifths and octaves, where two parts move the
   same way into the same perfect interval, and crossing, where a lower part climbs above a higher one --- */
function arrLineAt(ns,q,low){let r=null;for(const n of ns)if(n.q<=q+1e-6&&n.q+n.qd>q+1e-6&&(!r||(low?n.m<r.m:n.m>r.m)))r=n;return r}
function arrParallels(A,B){
 const qs=[...new Set([...A,...B].map(n=>arrQ(n.q)))].sort((a,b)=>a-b),out=[];let pa=null,pb=null;
 for(const q of qs){const a=arrLineAt(A,q,0),b=arrLineAt(B,q,1);if(!a||!b){pa=pb=null;continue}
  if(pa&&pb&&a!==pa&&b!==pb){const i1=arrPcOf(pa.m-pb.m),i2=arrPcOf(a.m-b.m),da=a.m-pa.m,db=b.m-pb.m;
   if((i2===7||i2===0)&&i1===i2&&da&&db&&Math.sign(da)===Math.sign(db))out.push({q,a,b,i:i2})}
  pa=a;pb=b}
 return out}
function arrCrossings(A,B){const qs=[...new Set([...A,...B].map(n=>arrQ(n.q)))].sort((a,b)=>a-b),out=[];
 for(const q of qs){const a=arrLineAt(A,q,1),b=arrLineAt(B,q,0);if(a&&b&&b.m>a.m)out.push({q,a,b})}return out}
function arrVoices(parts,src,M,H,specs,key){
 /* parts: arranged note lists, highest part first; src: the same parts' original notes (any key). Only problems the arranging made
    are fixed, so a composer's own choices stay. The top part (the tune) never changes; inner parts change first, then the bass. */
 const n=parts.length,fix={par:0,cross:0},left={par:0,cross:0};if(n<2)return{fix,left};
 const had=(i,j,q,f)=>f(src[i],src[j]).some(x=>Math.abs(x.q-q)<1e-6);
 const rng=parts.map((_,k)=>arrRange(specs[k].inst.id,specs[k].g)),R=parts.map((_,k)=>ARR_R[specs[k].g]);
 const alone=(k,nt)=>parts[k].filter(x=>Math.abs(x.q-nt.q)<1e-6).length===1;
 const nb=(k,nt)=>{const ns=parts[k].filter(x=>x!==nt).sort((a,b)=>a.q-b.q);let p=null,x=null;for(const y of ns){if(y.q<nt.q-1e-6)p=y;else if(y.q>nt.q+1e-6&&!x)x=y}return[p,x]};
 const bad=k=>{let c=0;for(let j=0;j<n;j++){if(j===k)continue;const[i1,j1]=j<k?[j,k]:[k,j];
  c+=arrParallels(parts[i1],parts[j1]).filter(x=>!had(i1,j1,x.q,arrParallels)).length*2+arrCrossings(parts[i1],parts[j1]).filter(x=>!had(i1,j1,x.q,arrCrossings)).length}
  return c+arrClashes([parts[k],...parts.filter((_,j)=>j!==k)],M).length*.5};
 const tryMove=(k,nt,cands)=>{if(!alone(k,nt))return false;const[lo,hi]=rng[k],[p,x]=nb(k,nt),m0=nt.m,b0=bad(k);let best=null;
  for(const m of cands){if(m===m0||m<lo||m>hi)continue;if(p&&Math.abs(m-p.m)>R[k].leap&&Math.abs(m-p.m)!==12)continue;if(x&&Math.abs(x.m-m)>R[k].leap&&Math.abs(x.m-m)!==12)continue;
   nt.m=m;const b=bad(k);nt.m=m0;if(b<b0&&(!best||b<best.b||(b===best.b&&Math.abs(m-m0)<Math.abs(best.m-m0))))best={m,b}}
  if(!best)return false;nt.m=best.m;Object.assign(nt,arrSp(M,key,best.m,nt.q));return true};
 const order=[...Array(n).keys()].slice(1).sort((a,b)=>(a===n-1?1:0)-(b===n-1?1:0)); /* inner parts first, the bass last */
 for(let pass=0;pass<3;pass++){let any=false;
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
   for(const x of arrParallels(parts[i],parts[j]).filter(x=>!had(i,j,x.q,arrParallels))){
    let done=false;for(const k of order){if(k!==i&&k!==j)continue;const nt=k===i?x.a:x.b,c=H(x.q),sc=arrScalePc(key);
     const cand=[];for(let d=-5;d<=5;d++){const m=nt.m+d,pc=arrPcOf(m);if(k===n-1?c&&c.pcs.has(pc):(c?c.pcs.has(pc):sc.has(pc)))cand.push(m)}
     cand.sort((a,b)=>Math.abs(a-nt.m)-Math.abs(b-nt.m));if(tryMove(k,nt,cand)){fix.par++;done=any=true;break}}
    if(done)break}
   for(const x of arrCrossings(parts[i],parts[j]).filter(x=>!had(i,j,x.q,arrCrossings))){
    if((j>0&&tryMove(j,x.b,[x.b.m-12,x.b.m-24]))||(i>0&&tryMove(i,x.a,[x.a.m+12,x.a.m+24]))){fix.cross++;any=true;break}}}
  if(!any)break}
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){left.par+=arrParallels(parts[i],parts[j]).filter(x=>!had(i,j,x.q,arrParallels)).length;left.cross+=arrCrossings(parts[i],parts[j]).filter(x=>!had(i,j,x.q,arrCrossings)).length}
 return{fix,left};
}
function arrangeAll(S,specs,o){
 /* S: the score; specs: [{part, inst (INST object), g, line?, chords?}]; o: {keepKey, bpm} */
 o=o||{};specs=(specs||[]).filter(x=>x&&S.parts[x.part]&&S.parts[x.part].notes.length);
 if(!specs.length)throw new Error('Choose at least one part with notes to arrange.');
 const M0=S.measures&&S.measures.length?S.measures:buildMeasures(Math.max(...[].concat(...specs.map(x=>S.parts[x.part].notes)).map(n=>n.q+n.qd)),[],[]);
 const all=[];specs.forEach(x=>S.parts[x.part].notes.forEach(n=>all.push(Object.assign({},n,{q:arrQ(n.q),qd:Math.max(1/48,arrQ(n.qd))}))));
 const key=arrTonic(all,M0);
 /* score every transposition from down 6 to up 6 semitones */
 const cost=t=>{let miss=0,out=0;const who=[];
  for(const x of specs){const K=arrKeys(x.inst.id,x.g),ok=(key.mn?K.min:K.maj).includes((key.pc+t+12)%12);if(!ok){miss++;who.push(x)}
   const[lo,hi]=arrRange(x.inst.id,x.g),ms=S.parts[x.part].notes.map(n=>n.m+t);let best=0;
   for(let k=-3;k<=3;k++){const c=ms.filter(m=>m+12*k>=lo&&m+12*k<=hi).length;if(c>best)best=c}out+=1-best/Math.max(1,ms.length)}
  return{t,miss,who,sc:miss*10+out*3+Math.abs(t)*.6}};
 let pick=cost(0);
 if(!o.keepKey)for(let t=-6;t<=6;t++){const c=cost(t);if(c.sc<pick.sc-1e-9||(Math.abs(c.sc-pick.sc)<1e-9&&Math.abs(t)<Math.abs(pick.t)))pick=c}
 const T=pick.t,newKey={pc:(key.pc+T+12)%12,mn:key.mn};
 /* parts from highest to lowest (by average pitch): the lowest plays the bass role, so it keeps roots on strong beats */
 const avg=x=>{const ns=S.parts[x.part].notes;return ns.reduce((a,n)=>a+n.m,0)/ns.length};
 const ord=specs.map((x,i)=>i).sort((a,b)=>avg(specs[b])-avg(specs[a])),low=ord[ord.length-1];
 const results=specs.map((x,i)=>arrange({song:S,part:x.part,inst:x.inst},{g:x.g,line:x.line,chords:x.chords,bpm:o.bpm,T,key,harm:all,bassRole:specs.length>1&&i===low}));
 /* names say the instrument first, so the part chooser and MusicXML saving find the right one */
 const cnt={},tot={};specs.forEach(x=>tot[x.inst.id]=(tot[x.inst.id]||0)+1);
 const parts=results.map((r,i)=>{const x=specs[i],id=x.inst.id;cnt[id]=(cnt[id]||0)+1;
  return{name:`${ARR_INAME[id]||x.inst.name}${tot[id]>1?' '+cnt[id]:''}, ${ARR_GN[x.g]}`,notes:r.song.parts[0].notes,dyn:r.song.parts[0].dyn,inst:id,g:x.g,from:S.parts[x.part].name}});
 const M=results[0].song.measures;
 const log=[],warn=[];
 /* voice leading between the parts, highest first */
 const snap=parts.map(p=>p.notes.map(n=>({m:n.m,step:n.step,alt:n.alt})));
 const H=results[0].H,vl=arrVoices(ord.map(i=>parts[i].notes),ord.map(i=>S.parts[specs[i].part].notes.map(n=>({q:arrQ(n.q),qd:arrQ(n.qd),m:n.m}))),M,H,ord.map(i=>specs[i]),newKey);
 /* a changed note must still get a fingering; if not, the arranging is rerun for that part without the change */
 parts.forEach((p,i)=>{try{const ev=toEvents(p.notes,'all'),sol=arrSolve(specs[i].inst,ev);if(sol.filter(x=>!x).length>results[i].unplaced){p.notes.forEach((nt,k)=>Object.assign(nt,snap[i][k]));vl.undone=(vl.undone||0)+1}}catch(_){}});
 if(T)log.push(`The whole group moves from ${arrKeyName(key.pc,key.mn)} to ${arrKeyName(newKey.pc,key.mn)} (${T>0?'up':'down'} ${Math.abs(T)} semitone${Math.abs(T)>1?'s':''}).`);
 else log.push(`The group stays in ${arrKeyName(key.pc,key.mn)}${o.keepKey?', because “Keep the key” is on':''}.`);
 if(vl.fix.par)log.push(`Changed ${vl.fix.par} note${vl.fix.par>1?'s':''} in the lower parts to avoid parallel fifths or octaves that the simplifying had made.`);
 if(vl.fix.cross)log.push(`Moved ${vl.fix.cross} note${vl.fix.cross>1?'s':''} by an octave so a lower part no longer climbs above a higher one.`);
 if(vl.left.par)warn.push(`${vl.left.par} parallel fifth${vl.left.par>1?'s or octaves are':' or octave is'} still there that the original didn’t have. Check by ear.`);
 if(vl.left.cross)warn.push(`Parts cross in ${vl.left.cross} place${vl.left.cross>1?'s':''} where the original didn’t.`);
 if(pick.miss)warn.push(`${arrKeyName(newKey.pc,key.mn)} is beyond the grade for ${pick.who.map(x=>parts[specs.indexOf(x)].name).join(', ')}. No key suits every part, so this one suits the most.`);
 /* semitone clashes the arranging made, which the original didn't have */
 const src=specs.map(x=>S.parts[x.part].notes.map(n=>({q:arrQ(n.q),qd:arrQ(n.qd),m:n.m})));
 const was=new Set(arrClashes(src,M0)),now=arrClashes(parts.map(p=>p.notes),M).filter(q=>!was.has(q));
 if(now.length){const bars=[...new Set(now.map(q=>M.indexOf(arrBarAt(M,q))+1))];
  warn.push(`Parts now clash by a semitone on ${now.length} beat${now.length>1?'s':''} the original didn’t, in bar${bars.length>1?'s':''} ${bars.slice(0,6).join(', ')}${bars.length>6?' and others':''}. Check ${now.length>1?'them':'it'} by ear.`)}
 const title=(S.title&&S.title!=='Demo'?S.title:'Piece');
 return{song:{title:`${title} (ensemble arrangement)`,parts,measures:M,arranged:{ensemble:true,T,from:S.title,parts:specs.map(x=>({part:x.part,inst:x.inst.id,g:x.g}))}},
  results,log,warn,T,key:newKey,oldKey:key,clashes:now,voices:vl};
}

/* the wind fingering chart reads the current instrument, so a wind part arranged while another instrument is shown
   borrows that instrument for the check */
function arrSolve(I,evs){if(!I.wind||I===inst)return solve(I,evs);const o=inst;inst=I;try{return solve(I,evs)}finally{inst=o}}

/* ---- Auto arranger panel (Tools → Auto arranger). The arrangement replaces the score while you work with it; the original
   is kept here so "Back to the original" brings it back. Nothing leaves the device. Settings in localStorage 'sc-arrange'. ---- */
const A$=id=>document.getElementById(id);
const AE=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const AST=(()=>{const d={g:'g1',keepKey:false,line:'auto',chords:true,mode:'one'};try{return Object.assign(d,JSON.parse(localStorage.getItem('sc-arrange')||'{}'))}catch(_){return d}})();
const aSave=()=>{try{localStorage.setItem('sc-arrange',JSON.stringify(AST))}catch(_){}};
const AS={orig:null,origPart:0,res:null,status:'',ens:null,ensFor:null};
const ANOTE=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const aName=m=>ANOTE[((m%12)+12)%12]+(Math.floor(m/12)-1);
const aDur=q=>q>=4?'semibreve':q>=2?'minim':q>=1?'crotchet':q>=.5?'quaver':q>=.25?'semiquaver':'demisemiquaver';
const aG=i=>ARR_GN[ARR_GK[Math.max(0,Math.min(8,i))]];
document.head.insertAdjacentHTML('beforeend',`<style>
#arpanel{max-width:820px}#arpanel h3{margin:18px 0 6px;font-size:16px}#arpanel .arbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}
#arpanel .arbar button{width:auto;min-height:40px;padding:0 14px}#arpanel .argr{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}
#arpanel .argr button{width:auto;min-height:36px;padding:0 12px;border-radius:18px}#arpanel .argr button[aria-pressed="true"]{background:var(--accent,#2f6f4f);color:#fff;border-color:transparent}
#arpanel .arrow{display:flex;gap:8px;align-items:flex-start;padding:5px 0;line-height:1.4}#arpanel .arrow input{margin-top:3px}
#arpanel table{border-collapse:collapse;width:100%;margin:6px 0;font-size:14px}#arpanel th,#arpanel td{text-align:left;padding:6px 8px;border-bottom:1px solid var(--line);vertical-align:top}
#arpanel th{font-weight:600}#arpanel td.ok{color:var(--ok,#2e7d32)}#arpanel td.hi{color:var(--warn,#b26a00);font-weight:600}
#arpanel .armus{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:6px;margin:6px 0}#arpanel .armc{border:1px solid var(--line,#ccc);border-radius:8px;padding:6px 8px;display:flex;flex-direction:column;gap:2px}#arpanel .armc b{font-size:18px}#arpanel .armc b.ok{color:var(--ok,#2e7d32)}#arpanel .armc b.hi{color:var(--warn,#b26a00)}
#arpanel ul{margin:6px 0;padding-left:20px;line-height:1.45}#arpanel .arwarn li{color:var(--warn,#b26a00)}#arpanel .arsum{font-size:15px;margin:6px 0}
#arpanel .arst{min-height:1.4em;font-weight:600}
#arpanel select{min-height:36px;max-width:100%}#arpanel td.arpn{min-width:120px}#arpanel details{margin:6px 0}#arpanel summary{cursor:pointer;padding:4px 0}
#arpanel button[data-arshow][aria-pressed="true"]{background:var(--accent,#2f6f4f);color:#fff;border-color:transparent}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<aside class="cpanel" id="arpanel" hidden aria-label="Auto arranger"><div class="cphead"><h2 style="margin:0;font-size:18px">Auto arranger</h2><button type="button" id="arX" aria-label="Close the auto arranger">✕</button></div><div class="cpin" id="arbody"></div></aside>`);
function aBpm(){try{return baseBpm()}catch(_){return 90}}
function aSrc(){const p=+(A$('part')&&A$('part').value)||0;return{song,part:Math.min(p,song.parts.length-1),inst}}
/* one row per measure: what it is, and the grade it suggests */
function aRows(a,b,g){
 const gi=ARR_GK.indexOf(g),cell=(x,lv)=>`<td class="${lv>gi?'hi':'ok'}">${x}<br><span class="small">${aG(lv)}</span></td>`;
 const one=x=>({key:arrKeyName(x.key.pc,x.key.mn),range:`${aName(x.lo)} to ${aName(x.hi)}`,rhythm:`${aDur(x.short)}s${x.sync?', syncopation':''}${x.trip?', triplets':''}`,
  chrom:x.chrom?`${x.chrom}${x.chromOther?'':' (passing only)'}`:'none',leap:`${x.leap} semitones`,chord:x.chord>1?`${x.chord} notes`:'one at a time',speed:`${x.nps} notes a second`});
 const A=one(a),B=b?one(b):null,lab={key:'Key',range:'Range',rhythm:'Shortest notes',chrom:'Chromatic notes',leap:'Largest leap',chord:'Notes at once',speed:'Speed'};
 return`<table><thead><tr><th>Measure</th><th>${b?'Before':'This part'}</th>${b?'<th>After</th>':''}</tr></thead><tbody>${Object.keys(lab).map(k=>`<tr><th>${lab[k]}</th>${cell(A[k],a.G[k])}${B?cell(B[k],b.G[k]):''}</tr>`).join('')}</tbody></table>`;
}
const AWHY={key:'the key',range:'the range',rhythm:'the rhythm',chrom:'chromatic notes',leap:'leaps',chord:'chords and double stops',speed:'the speed'};
function aDraw(){
 const P=A$('arpanel');if(!P||P.hidden)return;const B=A$('arbody'),y=P.scrollTop;
 if(!song||!song.parts||!song.parts.length){B.innerHTML='<p>Open a piece first.</p>';return}
 const ensRes=!!(song.arranged&&song.arranged.ensemble&&AS.res&&AS.res.results);
 if(ensRes)AST.mode='ens';
 let h=`<div class="argr" role="group" aria-label="What to arrange">${[['one','One part'],['ens','Ensemble: every part']].map(([v,t])=>`<button type="button" data-armode="${v}" aria-pressed="${AST.mode===v}">${t}</button>`).join('')}</div>`;
 if(AST.mode==='ens'){B.innerHTML=h+aDrawEns(ensRes);P.scrollTop=y;return}
 const src=aSrc(),part=song.parts[src.part];
 const isArr=!!song.arranged;
 if(isArr&&AS.res&&!song.arranged.ensemble){
  const r=AS.res,g=song.arranged.g;
  h+=`<p class="arsum"><b>${AE(song.title)}</b> is in the score now.</p>`;
  h+=`<div class="arbar"><button type="button" class="primary" data-ar="play">Play it</button><button type="button" data-ar="orig">Back to the original</button><button type="button" data-ar="save">Save as MusicXML…</button></div>`;
  h+=`<h3>What changed</h3><ul>${r.log.map(x=>`<li>${AE(x)}</li>`).join('')||'<li>Nothing needed changing: the part already fits.</li>'}</ul>`;
  if(r.warn.length)h+=`<ul class="arwarn">${r.warn.map(x=>`<li>${AE(x)}</li>`).join('')}</ul>`;
  h+=aMus(r.music);
  h+=`<h3>Difficulty, before and after</h3><p class="small">Each measure shows the lowest grade that allows it. Orange is above ${AE(ARR_GN[g])}.</p>`+aRows(r.before,r.after,g);
  h+=`<h3>Try another grade</h3>`;
 }else{
  const a=arrAnalyse(part.notes.map(n=>Object.assign({},n,{q:arrQ(n.q),qd:Math.max(1/48,arrQ(n.qd))})),song.measures,inst,aBpm());
  h+=`<p class="arsum"><b>${AE(song.title&&song.title!=='Demo'?song.title:part.name)}</b>${song.parts.length>1?` · part: ${AE(part.name)}`:''} · for ${AE(inst.name.toLowerCase())}</p>`;
  h+=`<p>This part reads as about <b>${AE(aG(a.grade))}</b> for ${AE(inst.name.toLowerCase())}, set by ${a.by.map(k=>AWHY[k]).join(' and ')}.</p>`;
  h+=`<details><summary>See each measure</summary>${aRows(a,null,AST.g)}<p class="small">These measures (key, range, shortest notes, chromatic notes, leaps, notes at once and speed) follow published grading guides and research on rating how hard a score is. They are a guide, not an exam ruling.</p></details>`;
  h+=`<h3>Arrange it for</h3><p class="small">To arrange for another instrument, choose it in the instrument picker first.</p>`;
 }
 h+=`<div class="argr" role="group" aria-label="Grade">${ARR_GK.map(k=>`<button type="button" data-arg="${k}" aria-pressed="${AST.g===k}">${AE(ARR_GN[k])}</button>`).join('')}</div>`;
 h+=`<label class="arrow"><input type="checkbox" data-ao="keepKey" ${AST.keepKey?'checked':''}><span>Keep the key, so the part still fits with other players. Off: move to the nearest key the grade knows.</span></label>`;
 h+=`<label class="arrow"><input type="checkbox" data-ao="chords" ${AST.chords?'checked':''}><span>Keep chords and double stops where the grade allows them.</span></label>`;
 h+=`<div class="arrow"><span>Line to keep:</span>${[['auto','Automatic'],['top','The tune (top)'],['bottom','The bass (bottom)']].map(([v,t])=>`<label><input type="radio" name="arline" value="${v}" ${AST.line===v?'checked':''}> ${t}</label>`).join(' ')}</div>`;
 h+=`<div class="arbar"><button type="button" class="primary" data-ar="go">Arrange for ${AE(ARR_GN[AST.g])}</button>${isArr?'':''}</div><p class="arst" role="status">${AE(AS.status)}</p>`;
 h+=`<p class="small">The arranger keeps the tune, its phrase endings and high points, and the notes that fit each chord, then fits the key, range, chromatic notes, rhythm, leaps and chords to the grade, and checks every note with the coach's fingering. For a score with several parts, use Ensemble. Check the result by ear before giving it to a student.</p>`;
 B.innerHTML=h;P.scrollTop=y;
}
/* ---- ensemble: one row per part of the score (instrument, grade, use it or not) ---- */
const aBase=()=>song.arranged&&AS.orig?AS.orig:song;
function aEns(base){
 if(AS.ensFor!==base||!AS.ens){AS.ensFor=base;AS.ens=base.parts.map((p,i)=>({part:i,on:p.notes.length>0,inst:arrGuessInst(p.name,p.notes),g:AST.g}))}
 return AS.ens}
const aOpts=(list,v)=>list.map(([k,t])=>`<option value="${k}"${k===v?' selected':''}>${AE(t)}</option>`).join('');
const AINST=Object.keys(ARR_INAME).filter(k=>INST[k]).map(k=>[k,ARR_INAME[k]]),AGRD=ARR_GK.map(k=>[k,ARR_GN[k]]);
function aEnsSetup(base,again){
 let h='';
 if(base.parts.length<2||base.title==='Demo')return h+`<p>Ensemble mode arranges a score with two or more parts, such as a string quartet, an orchestra or a band piece. Open one with File, Open, then come back here.</p>`;
 const rows=aEns(base),bpm=aBpm();
 h+=`<h3>${again?'Change the parts':'Parts'}</h3><p class="small">Choose the parts to arrange, who plays each one and their grade. Every part shares one key.</p>`;
 h+=`<table><thead><tr><th>Use</th><th>Part</th><th>Played on</th><th>Grade</th><th>Reads as now</th></tr></thead><tbody>${rows.map((r,i)=>{const p=base.parts[r.part];
  let now='';try{const a=arrAnalyse(p.notes.map(n=>Object.assign({},n,{q:arrQ(n.q),qd:Math.max(1/48,arrQ(n.qd))})),base.measures,INST[r.inst],bpm);now=aG(a.grade)}catch(_){now='–'}
  return`<tr><td><input type="checkbox" data-ae="on" data-i="${i}" ${r.on?'checked':''} aria-label="Arrange ${AE(p.name)}"></td><td class="arpn">${AE(p.name)}<br><span class="small">${p.notes.length} notes</span></td>
  <td><select data-ae="inst" data-i="${i}" aria-label="Instrument for ${AE(p.name)}">${aOpts(AINST,r.inst)}</select></td><td><select data-ae="g" data-i="${i}" aria-label="Grade for ${AE(p.name)}">${aOpts(AGRD,r.g)}</select></td><td>${AE(now)}</td></tr>`}).join('')}</tbody></table>`;
 h+=`<label class="arrow"><span>Set every part to</span><select data-ae="all" aria-label="Grade for every part"><option value="">choose a grade</option>${aOpts(AGRD,'')}</select></label>`;
 h+=`<label class="arrow"><input type="checkbox" data-ao="keepKey" ${AST.keepKey?'checked':''}><span>Keep the key the score is in. Off: move the whole group to the key that suits the most parts.</span></label>`;
 h+=`<label class="arrow"><input type="checkbox" data-ao="chords" ${AST.chords?'checked':''}><span>Keep chords and double stops where each part's grade allows them.</span></label>`;
 h+=`<div class="arbar"><button type="button" class="primary" data-ar="ensgo">${again?'Arrange again':'Arrange the ensemble'}</button></div>`;
 return h;
}
/* the musical checks, in plain words */
function aMus(m){if(!m)return'';const c=(v,t,tip)=>`<div class="armc"><b class="${v>=80?'ok':v>=60?'':'hi'}">${v}%</b><span>${t}</span><span class="small">${tip}</span></div>`;
 return`<h3>How much of the music it keeps</h3><div class="armus">${c(m.tune,'Tune on the beat','beats that still sound the tune’s note')}${c(m.shape,'Shape','rises and falls kept from beat to beat')}${c(m.ends,'Phrase endings','phrase endings kept in place')}${c(m.chord,'Chord notes','notes on the beat that fit the harmony')}</div>`}
function aDrawEns(ensRes){
 let h='';const base=aBase();
 if(ensRes){
  const r=AS.res,cur=+(A$('part')&&A$('part').value)||0;
  h+=`<p class="arsum"><b>${AE(song.title)}</b> is in the score now, with ${song.parts.length} part${song.parts.length>1?'s':''}. Choose a part to see, play and practise it.</p>`;
  h+=`<div class="arbar"><button type="button" class="primary" data-ar="play">Play this part</button><button type="button" data-ar="orig">Back to the original</button><button type="button" data-ar="saveall">Save every part as MusicXML…</button></div>`;
  h+=`<ul>${r.log.map(x=>`<li>${AE(x)}</li>`).join('')}</ul>`;
  if(r.warn.length)h+=`<ul class="arwarn">${r.warn.map(x=>`<li>${AE(x)}</li>`).join('')}</ul>`;
  h+=`<table><thead><tr><th>Part</th><th>Reads as, before → after</th><th>Notes</th><th></th></tr></thead><tbody>${song.parts.map((p,i)=>{const x=r.results[i],gi=ARR_GK.indexOf(p.g);
   return`<tr><td class="arpn">${AE(p.name)}<br><span class="small">from ${AE(p.from)}</span></td><td class="${x.after.grade>gi?'hi':'ok'}">${AE(aG(x.before.grade))} → ${AE(aG(x.after.grade))}</td><td>${x.before.n} → ${x.after.n}</td>
   <td><button type="button" data-arshow="${i}" aria-pressed="${i===cur&&inst.id===p.inst}">${i===cur&&inst.id===p.inst?'Showing':'Show'}</button></td></tr>`}).join('')}</tbody></table>`;
  h+=song.parts.map((p,i)=>{const x=r.results[i];return`<details><summary>${AE(p.name)}: what changed</summary><ul>${x.log.map(t=>`<li>${AE(t)}</li>`).join('')||'<li>Nothing needed changing.</li>'}</ul>${x.warn.length?`<ul class="arwarn">${x.warn.map(t=>`<li>${AE(t)}</li>`).join('')}</ul>`:''}${aMus(x.music)}${aRows(x.before,x.after,p.g)}</details>`}).join('');
 }else{
  h+=`<p class="arsum"><b>${AE(base.title&&base.title!=='Demo'?base.title:'This piece')}</b> · ${base.parts.length} part${base.parts.length>1?'s':''}</p>`;
 }
 h+=aEnsSetup(base,ensRes);
 h+=`<p class="arst" role="status">${AE(AS.status)}</p>`;
 h+=`<p class="small">Each part keeps its own line and is simplified for its player's grade. All parts move to one shared key. The lowest part keeps chord roots on strong beats, and the arranger fixes parallel fifths, octaves and crossings that simplifying made, then points out any new clashes left. Check the result by ear before giving it to students.</p>`;
 return h;
}
function aShow(i){
 const p=song.parts[i];if(!p)return;
 if(p.inst&&inst.id!==p.inst){const b=document.querySelector(`[data-inst="${p.inst}"]`);if(b)b.click()}
 try{A$('part').value=i;rebuild()}catch(_){}
 aDraw();
}
function aGoEns(){
 AS.status='';const base=aBase(),rows=aEns(base).filter(x=>x.on);
 if(!rows.length){AS.status='Tick at least one part to arrange.';aDraw();return}
 try{
  const r=arrangeAll(base,rows.map(x=>({part:x.part,inst:INST[x.inst],g:x.g,line:'auto',chords:AST.chords})),{keepKey:AST.keepKey,bpm:aBpm()});
  if(!song.arranged){AS.orig=song;AS.origPart=+(A$('part')&&A$('part').value)||0}
  AS.res=r;setSong(r.song);
  let i=r.song.parts.findIndex(p=>p.inst===inst.id);if(i<0)i=0;
  aShow(i);
  msg(`Arranged ${r.song.parts.length} part${r.song.parts.length>1?'s':''}.`);
 }catch(err){AS.status=(err&&err.message)||'This score couldn’t be arranged.';aDraw()}
}
function aGo(){
 AS.status='';
 const base=song.arranged&&AS.orig?{song:AS.orig,part:AS.origPart,inst}:aSrc();
 try{
  const r=arrange(base,{g:AST.g,keepKey:AST.keepKey,line:AST.line,chords:AST.chords,bpm:aBpm()});
  if(!song.arranged){AS.orig=song;AS.origPart=base.part}
  AS.res=r;setSong(r.song);msg(`Arranged for ${ARR_GN[AST.g]}: ${r.after.n} notes (was ${r.before.n}).`);
 }catch(err){AS.status=(err&&err.message)||'This piece couldn’t be arranged.'}
 aDraw();
}
function aOrig(){if(!AS.orig)return;const o=AS.orig,p=AS.origPart;AS.orig=null;AS.res=null;setSong(o);try{A$('part').value=p;rebuild()}catch(_){}aDraw()}
let aBack=null;
function aOpen(){const P=A$('arpanel');if(P.hidden){aBack=document.activeElement;try{if(!A$('side').hidden)menuOpen(false)}catch(_){}try{if(!drawer.hidden)setDrawer(false)}catch(_){}}
 if(song&&!song.arranged){AS.orig=null;AS.res=null}P.hidden=false;aDraw();A$('arX').focus()}
function aClose(){A$('arpanel').hidden=true;try{aBack&&aBack.focus&&aBack.focus()}catch(_){}}
A$('arX').addEventListener('click',aClose);
addEventListener('keydown',e=>{if(e.key==='Escape'&&!A$('arpanel').hidden){e.stopPropagation();aClose()}});
A$('arpanel').addEventListener('change',e=>{const t=e.target;if(t.dataset.ao){AST[t.dataset.ao]=t.checked;aSave()}if(t.name==='arline'){AST.line=t.value;aSave()}
 const k=t.dataset.ae;if(k&&AS.ens){if(k==='all'){if(t.value)AS.ens.forEach(r=>r.g=t.value)}else{const r=AS.ens[+t.dataset.i];if(r)r[k]=k==='on'?t.checked:t.value}aDraw()}});
A$('arpanel').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.arg){AST.g=b.dataset.arg;aSave();aDraw();return}
 if(b.dataset.armode){AST.mode=b.dataset.armode;aSave();AS.status='';aDraw();return}
 if(b.dataset.arshow!=null){aShow(+b.dataset.arshow);return}
 const k=b.dataset.ar;if(k==='go')aGo();else if(k==='ensgo')aGoEns();else if(k==='orig')aOrig();else if(k==='play'){const p=A$('play');p&&p.click()}
 else if(k==='save'||k==='saveall'){try{window.SCFiles.open('save');window.SCFiles.save('xml',k==='saveall'?'all':'part')}catch(_){AS.status='Saving isn’t available here.';aDraw()}}});
/* the panel follows the instrument picker and the part chooser */
document.addEventListener('click',e=>{if(e.target.closest('[data-inst]'))setTimeout(aDraw,30)});
(A$('part')||{addEventListener(){}}).addEventListener('change',()=>setTimeout(aDraw,30));
(window.SCMenuQueue=window.SCMenuQueue||[]).push(['add',{menu:'Tools',id:'arr-open',label:'Auto arranger: simplify for a grade…',run:aOpen,group:'Arranging',order:60,
 keywords:'arrange arranger simplify easier grade level difficulty reduce part beginner ensemble orchestra band quartet score'}]);
window.SCArrange={open:aOpen,close:aClose,arrange,arrangeAll,analyse:arrAnalyse,rules:ARR_R,grades:ARR_GK,_t:{AS,AST,clashes:arrClashes,parallels:arrParallels,voices:arrVoices,crossings:arrCrossings,harmony:arrHarmony,music:arrMusic,phrases:arrPhrases,guessInst:arrGuessInst,solve:arrSolve,draw:aDraw,go:aGo,goEns:aGoEns,show:aShow,orig:aOrig}};

})();
