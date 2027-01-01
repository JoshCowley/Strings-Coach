/* ===================== Learning tools (Dec 2026) =====================
   Practice tools and musicianship trainers for violin, cello, double bass and guitar:
   Drone, Speed builder (loop bars and raise the tempo), Scale shuffle (mixed-order scales),
   Sight-reading (new graded exercises loaded into the score), Rhythm (tap it back),
   Ear training (intervals, chords, melody memory) and Note reading.
   Original exercises, generated on the device; nothing is uploaded. Progress is kept in this browser (localStorage key sc-tools).
   Sits inside the main script, just after fnBuild(), so it can use the player; its own names stay inside one function.
   Its own panel (#ltpanel), styles and menu group. Links in: data-tool="drone|speed|shuffle|sight|rhythm|ear|notes",
   #tool-… links, or window.SCTools.open(id). Wrapped in a function so none of its names leak onto the page. */
(()=>{
const L$=id=>document.getElementById(id);
/* ===== Original studies for alto saxophone and trumpet, Preliminary to Grade 8 (Grades thread, Dec 2026) =====
   One study per grade, written in WRITTEN pitch inside the range both instruments share at that grade, then moved to sounding
   pitch for each instrument. Graded wind syllabuses informed the level only; every note here is original.
   Tokens: letter, # or b, octave, length (w h q e s, '.' dotted), then marks: ( slur start, ) slur end, * staccato. Bars split by |.
   Added at the end of each grade so saved ticks on earlier steps keep their places. */
const WSTUDY={
 prelim:{t:'Study: Long and Low',ts:[4,4],bpm:66,wf:0,f:'Breathe at the end of each two-bar phrase. Hold the minims for their full length and keep the sound even to the end of every note.',
  m:'C4h E4h|D4q C4q D4h|E4q F4q G4h|G4w|A4q G4q F4h|E4q D4q C4h|D4q E4q F4q D4q|C4w'},
 g1:{t:'Study: Slurred Steps',ts:[3,4],bpm:80,wf:1,f:'Slur the pairs with steady air and tongue the third note gently. Breathe every four bars.',
  m:'G4q( A4q) B4q|C5h B4q|A4q( B4q) C5q|D5h.|D5q( C5q) B4q|B4q( A4q) G4q|A4q* B4q* A4q*|G4h.|B4q( C5q) D5q|C5h B4q|C5q( B4q) A4q|B4h G4q|F#4q( G4q) A4q|D5h C5q|B4q A4q F#4q|G4h.'},
 g2:{t:'Study: Legato and Staccato',ts:[4,4],bpm:84,wf:-1,f:'Short notes are light and bouncy, slurred notes smooth and connected. The air keeps moving through the staccato notes.',
  m:'F4e G4e A4e Bb4e C5q* C5q*|D5e( C5e Bb4e A4e) G4h|C5e* A4e* F4e* A4e* C5q( D5q)|C5h F4h|G4e A4e Bb4e C5e D5q* D5q*|E5e( D5e C5e Bb4e) A4h|G4e* Bb4e* D5e* Bb4e* A4q( G4q)|F4w'},
 g3:{t:'Study: Lilting Six',ts:[6,8],bpm:90,wf:-1,f:'Feel two beats in each bar. Keep the dotted rhythms crisp and lift slightly at the end of each slur.',
  m:'D4q A4e F4q A4e|D5q. C#5q.|Bb4q A4e G4e. A4s Bb4e|A4q.( E4q.)|F4q G4e A4q Bb4e|C5q. D5q.|E5e.( D5s C#5e) D5e A4e F4e|G4q E4e C#4q E4e|A4q. Bb4q.|A4e( G4e F4e) E4e( F4e G4e)|F4q E4e D4q C#4e|D4h.'},
 g4:{t:'Study: Over the Leaps',ts:[4,4],bpm:88,wf:-3,f:'Slur the wide leaps with faster air for the top note rather than more pressure. Keep the quaver runs even.',
  m:'Eb4q( Eb5q) Bb4q( G4q)|Ab4q( F5q) D5h|Eb5e D5e C5e Bb4e Ab4e G4e F4e Eb4e|Bb3h( Bb4h)|C5q( G5q) F5q( D5q)|Eb5e* Bb4e* G4e* Eb4e* F4h|Ab4e( C5e Eb5e G5e) F5q( D5q)|Eb5w'},
 g5:{t:'Study: Blue Corner',ts:[4,4],bpm:112,wf:-2,f:'A twelve-bar blues. Learn it with straight quavers, then swing them: long-short, with the off-beats a little lighter.',
  m:'Bb4e D5e F5e G5e Ab5q( F5q)|Eb5e D5e Db5e C5e Bb4h|F4e* Bb4e* D5e* F5e* G5e( F5e Db5e C5e)|Bb4w|Eb5e G5e Ab5e G5e Gb5q( Eb5q)|Eb5e Db5e C5e Bb4e Ab4h|Bb4e D5e F5e D5e Bb4q( Ab4q)|G4q.( Bb4e) D5h|F5e A4e C5e Eb5e D5q( C5q)|Eb5e D5e C5e Bb4e Ab4e G4e F4e Eb4e|D4q( F4q) Bb4q( D5q)|C5e( Db5e D5e F5e) Bb4h'},
 g6:{t:'Study: Running Semiquavers',ts:[4,4],bpm:72,wf:2,f:'Two slurred, two tongued throughout. The tongued notes keep the same length as the slurred ones; only the start changes.',
  m:'D4s( E4s) F#4s* G4s* A4s( B4s) C#5s* D5s* E5s( D5s) C#5s* B4s* A4q|B4s( C#5s) D5s* E5s* F#5s( G5s) A5s* F#5s* D5h|G5s( F#5s) E5s* D5s* E5s( D5s) C#5s* B4s* C#5s( B4s) A4s* G4s* F#4q|E4e( F#4e) G4e( A4e) B4e( C#5e) D5q|D5s( C#5s) B4s* A4s* B4s( A4s) G4s* F#4s* G4s( F#4s) E4s* D4s* C#4q|D4s( F#4s) A4s* D5s* F#5s( A5s) F#5s* D5s* B4q( G4q)|A4e. B4s C#5e. D5s E5q( C#5q)|D5w'},
 g7:{t:'Study: Wide Horizons',ts:[3,4],bpm:69,wf:-3,f:'Slur across the whole range without a bump in the sound. Grow each phrase towards its top note and fall away after it.',
  m:'C4q( G4q Eb5q)|D5h( Bb3q)|Ab4q( F5q) D5q|G5h.|C6q( Ab5q) F5q|B4h( D5q)|G4q( Eb5q C5q)|Ab4h.|F4q( D5q B4q)|C5q( G5q Eb5q)|D5q( B4q) G4q|C4h.'},
 g8:{t:'Concert study: Quicksilver',ts:[4,4],bpm:92,wf:4,f:'Double tongue the repeated semiquavers (tu-ku) and keep them as even as the slurred runs. Learn it slowly with the speed builder, then build up.',
  m:'E4s E4s E4s E4s G#4s G#4s G#4s G#4s B4s B4s B4s B4s E5q|E5s D#5s C#5s B4s A4s G#4s F#4s E4s F#4s G#4s A4s B4s C#5q|B4s B4s B4s B4s D#5s D#5s D#5s D#5s F#5s F#5s F#5s F#5s B5q|A5s( G#5s F#5s E5s) D#5s* C#5s* B4s* A4s* G#4e( E4e) B3q|C#5s C#5s C#5s C#5s E5s E5s E5s E5s G#5s G#5s G#5s G#5s A5q|F#5s( E5s D#5s C#5s) B4s( A4s G#4s F#4s) E4e* G#4e* B4e* E5e*|D#5e. E5s F#5e. G#5s A5q( F#5q)|B4s C#5s D#5s E5s F#5s G#5s A5s B5s B5q( B4q)|E5s B4s G#4s E4s E5s B4s G#4s E4s F#5s C#5s A4s F#4s F#5s C#5s A4s F#4s|G#5s D#5s B4s G#4s G#5s D#5s B4s G#4s A5s E5s C#5s A4s B5s F#5s D#5s B4s|E5e( G#5e) B5e( G#5e) E5q( B4q)|E5w'}};
const WS_ERR=[];
function wsParse(g,o){const LT='CDEFGAB',PCS=[0,2,4,5,7,9,11],DUR={w:4,h:2,q:1,e:.5,s:.25},out=[],bl=o.ts[0]*4/o.ts[1];
 o.m.split('|').forEach((bar,bi)=>{let sum=0;bar.trim().split(/\s+/).forEach(tok=>{const x=/^([A-G])([#b]?)(\d)([whqes])(\.?)([()*]*)$/.exec(tok);if(!x){WS_ERR.push(g+' bad token '+tok);return}
  const L=LT.indexOf(x[1]),alt=x[2]==='#'?1:x[2]==='b'?-1:0,oc=+x[3],m=12*(oc+1)+PCS[L]+alt,b=DUR[x[4]]*(x[5]?1.5:1),mk=x[6],ex={};
  if(mk.includes('('))ex.sl=1;if(mk.includes(')'))ex.sle=1;if(mk.includes('*'))ex.stac=1;out.push({m,b,li:L+7*oc,ex:Object.keys(ex).length?ex:null});sum+=b});
  if(Math.abs(sum-bl)>1e-6)WS_ERR.push(`${g} bar ${bi+1}: ${sum} beats, want ${bl}`)});return out}
for(const g in WSTUDY){const o=WSTUDY[g],ns=wsParse(g,o);
 for(const id of ['altosax','trumpet']){try{const I=INST[id];if(!I||!PATHS[id]||!PATHS[id][g])continue;const tr=I.tr,ls=I.ls;
  let cf=o.wf-I.kf;if(cf>7)cf-=12;if(cf<-7)cf+=12;
  const QR=(window.__SCSQ||{}).SQ_RANGE||{},[lo,hi]=(QR[id]&&QR[id][g])||[0,127];ns.forEach(n=>{if(n.m-tr<lo||n.m-tr>hi)WS_ERR.push(`${id} ${g}: ${n.m} out of range`)});
  if(PATHS[id][g].some(s=>s.wstudy))continue;
  const xw=PATHS[id][g].filter(s=>s.pz&&s.pz.xw).length;PATHS[id][g].push({k:'notes',sec:'etude',wstudy:1,t:o.t+' (original)',f:o.f,...(xw?{oid:g+':'+(PATHS[id][g].length-xw)}:{}),fifths:cf,bpm:o.bpm,ts:o.ts.slice(),
   seq:ns.map(n=>[n.m-tr,n.b,degName(n.m-tr,n.li-ls),n.ex])})}catch(e){WS_ERR.push(id+' '+g+' '+e.message)}}}
window.__WSERR=WS_ERR;if(WS_ERR.length)console.warn('Wind studies:',WS_ERR);

const IN={violin:'Violin',viola:'Viola',cello:'Cello',bass:'Double bass',guitar:'Guitar',altosax:'Alto saxophone',trumpet:'Trumpet'};
const curI=()=>{try{if(inst&&IN[inst.id])return inst.id;if(inst&&inst.wind)return 'violin'}catch(_){}return 'cello'};
/* winds: the tools work in written pitch; WT = semitones from concert up to written, WLS = letter steps */
const isW=id=>{try{return!!(INST[id]&&INST[id].wind)}catch(_){return false}},WT=id=>isW(id)?INST[id].tr:0,WLS=id=>isW(id)?INST[id].ls:0,WKF=id=>isW(id)?INST[id].kf:0;
const fold7=f=>f>7?f-12:f<-7?f+12:f;
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const say=(t,e)=>{try{msg(t,e)}catch(_){}};
const ST={get(){try{return JSON.parse(localStorage.getItem('sc-tools'))||{}}catch(_){return{}}},set(v){try{localStorage.setItem('sc-tools',JSON.stringify(v))}catch(_){}},
 up(f){const v=this.get();f(v);this.set(v);return v}};
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const LG=['prelim','g1','g2','g3','g4','g5','g6','g7','g8'],LGN={prelim:'Preliminary',g1:'Grade 1',g2:'Grade 2',g3:'Grade 3',g4:'Grade 4',g5:'Grade 5',g6:'Grade 6',g7:'Grade 7',g8:'Grade 8'};
const GI=g=>LG.indexOf(g);
const pcOf0=n=>({C:0,D:2,E:4,F:5,G:7,A:9,B:11}[n[0]]+(n.includes('♯')?1:n.includes('♭')?-1:0)+12)%12;
/* keys by grade (majors, minors) and comfortable ranges in sounding pitch: the same lists the Learning path uses */
const KEYS={
 violin:{prelim:['D A G','E A'],g1:['G D A C','E A D'],g2:['D G A C F B♭','G D B E A'],g3:['A D B♭ E♭ E G','D A G C'],g4:['A♭ B C E B♭ E♭ A','G B C D F♯']},
 cello:{prelim:['D G C','A D'],g1:['G D C F','A D'],g2:['F A B♭ C G D','G D E'],g3:['A C D F G B♭ E♭','A C D G'],g4:['E♭ F A B♭ E A♭','E F B C']},
 bass:{prelim:['D A G','E A'],g1:['G D F A','E A'],g2:['F G B♭ D C','A B E'],g3:['E A C D G','E G D'],g4:['E F G A B♭','F♯ B C']},
 guitar:{prelim:['C G','A E'],g1:['G C F','A E'],g2:['D C G A','A D E'],g3:['A G D E','E B F♯'],g4:['B♭ F E A','C G D']}};
const RANGE={violin:{prelim:[55,81],g1:[55,83],g2:[55,83],g3:[55,86],g4:[55,88]},
 cello:{prelim:[36,62],g1:[36,62],g2:[36,64],g3:[36,67],g4:[36,69]},
 bass:{prelim:[28,45],g1:[28,47],g2:[28,47],g3:[28,50],g4:[28,50]},
 guitar:{prelim:[48,67],g1:[40,69],g2:[40,69],g3:[40,69],g4:[40,71]}};
/* Grades 5 to 8: the same keys and ranges as the Learning path */
for(const id of ['violin','cello','bass','guitar'])for(const g of ['g5','g6','g7','g8']){try{const Q=window.__SCSQ;if(Q.SQ_KEYS[id][g])KEYS[id][g]=Q.SQ_KEYS[id][g].slice();if(Q.SQ_RANGE[id][g])RANGE[id][g]=Q.SQ_RANGE[id][g].slice()}catch(_){}
 if(!KEYS[id][g])KEYS[id][g]=KEYS[id].g4.slice();if(!RANGE[id][g])RANGE[id][g]=RANGE[id].g4.slice()}
/* a key written with flats (G♭, E♭ minor) or sharps (C♯) keeps its own key signature */
const fixF=(f,tn)=>tn.includes('♭')&&f>0?f-12:tn.includes('♯')&&f<0?f+12:f;
for(const id of ['altosax','trumpet']){KEYS[id]={};RANGE[id]={};const tr=id==='altosax'?9:2;
 for(const g of LG){try{const Q=window.__SCSQ;KEYS[id][g]=Q.WIND_K[g].slice();RANGE[id][g]=Q.WIND_W[id][g].slice()}catch(_){
  try{const Q=window.__SCSQ,MJ=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'],MN=['C','C♯','D','E♭','E','F','F♯','G','G♯','A','B♭','B'];
   KEYS[id][g]=Q.SQ_KEYS[id][g].map((x,mi)=>x.split(' ').map(n=>(mi?MN:MJ)[(pcOf0(n)+tr)%12]).join(' '));RANGE[id][g]=Q.SQ_RANGE[id][g].map(m=>m+tr)}
  catch(_){KEYS[id][g]=['C G F','A'];RANGE[id][g]=id==='altosax'?[60,77]:[55,72]}}}}
KEYS.viola={};for(const g of LG){try{const V=window.__SCSQ.SQ_KEYS.viola;KEYS.viola[g]=V[g].slice()}catch(_){KEYS.viola[g]=KEYS.cello[g]}}
RANGE.viola=new Proxy({},{get:(t,g)=>{try{const r=window.__SCSQ.SQ_RANGE.viola[g];if(r)return r.slice()}catch(_){}const r=RANGE.cello[g];return r&&[r[0]+12,Math.min(89,r[1]+12)]}}); /* viola: its own keys and ranges from the Learning path */
/* scale lists follow ABRSM (Dec 23 curriculum round 13): at each grade, the keys ABRSM brings in at that grade first, then earlier grades'.
   Guitar Preliminary keeps its list (the Prep Test sets no scales); sax and trumpet lists are in written pitch, as ABRSM names them */
try{const AB=window.__SCSQ.SQ_AB,MJ=['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'],MN=['C','C♯','D','E♭','E','F','F♯','G','G♯','A','B♭','B'];
 for(const id of ['violin','cello','bass','guitar','altosax','trumpet']){const T=AB&&AB[id];if(!T||!KEYS[id])continue;const tr=id==='altosax'?9:id==='trumpet'?2:0;
  LG.forEach((g,i)=>{const pick=j=>{const out=[],seen=new Set();for(let k=i;k>=0;k--)(T[k]&&T[k][j]||'').split(' ').forEach(n=>{if(!n)return;const p=(pcOf0(n)+tr)%12;if(!seen.has(p)){seen.add(p);out.push(tr?(j?MN:MJ)[p]:n)}});return out.join(' ')};
   const L=[pick(0),pick(1)],old=KEYS[id][g]||['',''];if(L[0]||L[1])KEYS[id][g]=[L[0]||old[0],L[1]||old[1]]})}}catch(_){}
const PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11},pcOf=n=>(PC[n[0]]+(n.includes('♯')?1:n.includes('♭')?-1:0)+12)%12;
const MAJ=[0,2,4,5,7,9,11],HMIN=[0,2,3,5,7,8,11],NMIN=[0,2,3,5,7,8,10];
const FIF={0:0,7:1,2:2,9:3,4:4,11:5,6:6,5:-1,10:-2,3:-3,8:-4,1:-5};
const WRITTEN=id=>id==='bass'||id==='guitar'?12:0; /* bass and guitar are written an octave above how they sound */
const NN=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const nameOf=(m,f)=>{try{const n=spell(m,f||0);return n.step+(n.alt>0?'♯':n.alt<0?'♭':'')}catch(_){return NN[((m%12)+12)%12]}};
const gradeSel=(id,g)=>`<label class="ltf"><span>Level</span><select id="${id}">${LG.map(k=>`<option value="${k}"${k===g?' selected':''}>${LGN[k]}</option>`).join('')}</select></label>`;
const curG=()=>{const v=ST.get().g;if(LG.includes(v))return v;try{if(PATH&&LG.includes(PATH.g))return PATH.g}catch(_){}return 'g1'};
const setG=g=>ST.up(v=>{v.g=g});

/* ---------- sound helpers ---------- */
const AC=()=>{try{return audio()}catch(_){return null}};
function tone(m,when,d,vol){const a=AC();if(!a)return;
 try{if(typeof voice==='function'&&$('snd')&&$('snd').checked){voice(m,when,d);return}}catch(_){}
 const o=a.createOscillator(),g=a.createGain();o.type='triangle';o.frequency.value=440*Math.pow(2,(m-69)/12);o.connect(g);g.connect(a.destination);
 g.gain.setValueAtTime(.0001,when);g.gain.exponentialRampToValueAtTime(vol||.25,when+.02);g.gain.setValueAtTime(vol||.25,when+Math.max(.05,d-.08));g.gain.exponentialRampToValueAtTime(.0001,when+d);o.start(when);o.stop(when+d+.02)}
function tick(at,acc,vol){const a=AC();if(!a)return;const o=a.createOscillator(),g=a.createGain();o.frequency.value=acc?1600:1050;o.connect(g);g.connect(a.destination);
 const v=vol!=null?vol:(+($('mvol')||{}).value||.35);g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(v,at+.002);g.gain.exponentialRampToValueAtTime(.0001,at+.05);o.start(at);o.stop(at+.06)}
function tock(at){const a=AC();if(!a)return;const o=a.createOscillator(),g=a.createGain();o.type='square';o.frequency.value=620;const f=a.createBiquadFilter();f.type='bandpass';f.frequency.value=900;
 o.connect(f);f.connect(g);g.connect(a.destination);g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.45,at+.003);g.gain.exponentialRampToValueAtTime(.0001,at+.09);o.start(at);o.stop(at+.1)}

/* ---------- notation helper (VexFlow, already on the page) ---------- */
const VFD={4:'w',3:'h',2:'h',1.5:'q',1:'q',.75:'8',.5:'8',.25:'16'},DOT={3:1,1.5:1,.75:1};
function vfDraw(box,o){/* o: {clef,ts:[b,bt],fifths,notes:[{keys:['c/4'],d:1,rest,acc}],w} */
 const VF=window.Vex&&Vex.Flow;if(!VF||!VF.Renderer)return false;
 try{box.innerHTML='';const W=o.w||Math.min(560,Math.max(260,box.clientWidth||520)),H=o.h||130;
  const R=new VF.Renderer(box,VF.Renderer.Backends.SVG);R.resize(W,H);const ctx=R.getContext();
  const ink=getComputedStyle(box).color||'#1c1a17';ctx.setFillStyle(ink);ctx.setStrokeStyle(ink);
  const st=new VF.Stave(6,10,W-14);if(o.clef)st.addClef(o.clef,'default',o.oct8?'8vb':undefined);
  if(o.fifths){const K={'-7':'Cb','-6':'Gb','-5':'Db','-4':'Ab','-3':'Eb','-2':'Bb','-1':'F',1:'G',2:'D',3:'A',4:'E',5:'B',6:'F#',7:'C#'};st.addKeySignature(K[o.fifths])}
  if(o.ts)st.addTimeSignature(o.ts.join('/'));st.setContext(ctx).draw();
  try{kcPatch()}catch(_){}const kcVW={};
  const N=o.notes.map(n=>{const d=VFD[n.d]||'q',sn=new VF.StaveNote({keys:n.keys||['b/4'],duration:d+(n.rest?'r':''),clef:o.clef||'treble',align_center:!!n.center});
   if(DOT[n.d]){if(VF.Dot&&VF.Dot.buildAndAttach)VF.Dot.buildAndAttach([sn],{all:true});else if(sn.addDotToAll)sn.addDotToAll()}
   if(n.acc)sn.addModifier(new VF.Accidental(n.acc),0);if(n.color)sn.setStyle({fillStyle:n.color,strokeStyle:n.color});
   else if(o.fifths&&!n.rest){try{(n.keys||[]).forEach((k,j)=>{const st=String(k).split('/')[0],L=st[0].toUpperCase(),kk=L+String(k).split('/')[1],a=j===0?n.acc:null;
    if(a)kcVW[kk]=1;else if(st.length===1&&!kcVW[kk])kcPaint(sn,j,kcFor(L,o.fifths))})}catch(_){}}return sn});
  const v=new VF.Voice({num_beats:o.ts?o.ts[0]:4,beat_value:o.ts?o.ts[1]:4});if(v.setMode)v.setMode(VF.Voice.Mode.SOFT);else v.setStrict(false);v.addTickables(N);
  const beams=o.beam!==false&&VF.Beam.generateBeams?VF.Beam.generateBeams(N,o.ts&&o.ts[1]===8?{groups:[new VF.Fraction(3,8)]}:undefined):[];
  new VF.Formatter().joinVoices([v]).format([v],W-(o.clef?90:40)-(o.fifths?Math.abs(o.fifths)*10:0)-(o.ts?20:0));v.draw(ctx,st);beams.forEach(b=>b.setContext(ctx).draw());
  return true}catch(e){box.textContent='';return false}}

/* ---------- 1. Drone ---------- */
const DR={on:false,nodes:[],pc:2,fifth:true,vol:.5};
/* the drone's main note: one octave above the lowest string's octave (violin: from its G string up) */
function droneRoot(pc){const id=curI();pc=(pc-WT(id)+12)%12;const lo=id==='violin'?55:Math.min(...((typeof inst!=='undefined'&&inst&&inst.open)||[36]))+12;return lo+((pc-lo%12)+12)%12}
function droneStart(){droneStop(true);const a=AC();if(!a)return;const root=droneRoot(DR.pc),out=a.createGain(),lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1400;lp.Q.value=.4;
 out.gain.setValueAtTime(.0001,a.currentTime);out.gain.exponentialRampToValueAtTime(.09*DR.vol+.0002,a.currentTime+.8);lp.connect(out);out.connect(a.destination);
 const ms=[root].concat(DR.fifth?[root+7]:[]).concat(DR.low?[root-12]:[]),os=[];
 ms.forEach((m,k)=>{const f=440*Math.pow(2,(m-69)/12);[[-.03,'sawtooth',.5],[.03,'sawtooth',.5],[0,'sine',1.1]].forEach(([dt,ty,gv])=>{const o=a.createOscillator(),g=a.createGain();o.type=ty;o.frequency.value=f;o.detune.value=dt*100;
  g.gain.value=gv*(k===1?.7:1);o.connect(g);g.connect(lp);o.start();os.push(o)})});
 DR.nodes={out,os};DR.on=true;chip();drawBody()}
function droneStop(quiet){const N=DR.nodes;if(N&&N.out){try{const a=AC(),t=a.currentTime;N.out.gain.cancelScheduledValues(t);N.out.gain.setValueAtTime(N.out.gain.value,t);N.out.gain.exponentialRampToValueAtTime(.0001,t+.25);N.os.forEach(o=>o.stop(t+.3))}catch(_){}}
 DR.nodes=null;DR.on=false;chip();if(!quiet)drawBody()}
function droneVol(v){DR.vol=v;const N=DR.nodes;if(N&&N.out){try{N.out.gain.setTargetAtTime(.09*v+.0002,AC().currentTime,.1)}catch(_){}}}
function chip(){let c=L$('ltchip');if(!DR.on){if(c)c.remove();return}
 if(!c){c=document.createElement('div');c.id='ltchip';c.className='ltchip';(L$('stage')||document.body).appendChild(c)}
 c.innerHTML=`<span>Drone: ${E(nameOf(DR.pc,FIF[DR.pc]))}${DR.fifth?' + fifth':''}</span><button type="button" data-lta="dstop" aria-label="Stop the drone">■ Stop</button>`}
function songTonic(){try{if(!song||!song.measures||!song.measures.length)return null;const f=song.measures[0].fifths||0;return((f*7+WT(curI()))%12+12)%12}catch(_){return null}}
function dDrone(B){const t=songTonic(),f=FIF[DR.pc];
 B.innerHTML=`<h2>Drone</h2><p class="ltlead">A drone holds the key note under your playing so you can hear each note lock in tune with it. Play slow scales and long notes against it and listen for the sound to go smooth and still.</p>
 <div class="ltrow"><label class="ltf"><span>Note</span><select id="ltdpc">${NN.map((n,k)=>`<option value="${k}"${k===DR.pc?' selected':''}>${n}</option>`).join('')}</select></label>
 <label class="chk"><input type="checkbox" id="ltdfif"${DR.fifth?' checked':''}> Add the fifth</label><label class="chk"><input type="checkbox" id="ltdlow"${DR.low?' checked':''}> Add the low octave</label>
 <label class="ltf"><span>Volume</span><input type="range" id="ltdvol" min=".1" max="1" step=".05" value="${DR.vol}"></label></div>
 <div class="ltrow"><button type="button" class="primary" data-lta="${DR.on?'dstop':'dgo'}">${DR.on?'■ Stop the drone':'▶ Start the drone'}</button>
 ${t!=null?`<button type="button" data-lta="dsong">Use the key of the music (${E(NN[t])})</button>`:''}${(()=>{try{return `<button type="button" data-lta="dscale">Use the scale key (${E(NN[(+$('skey').value+WT(curI()))%12])})</button>`}catch(_){return''}})()}</div>
 ${isW(curI())?`<p class="small">The note menu is in written pitch for the ${IN[curI()].toLowerCase()}; the drone sounds the concert note (${E(NN[(DR.pc-WT(curI())+12)%12])}) so it matches what you play.</p>`:''}
 <h3>Ways to use it</h3><ul class="ltlist">${isW(curI())?'<li>Long notes against the drone: listen for the beats, the wobble in the sound, to slow down and stop. Adjust with the air and the mouth, not by biting.</li><li>Your scale, one note per breath, holding each note until it rings with the drone. The tonic, 4th, 5th and octave should sound completely still.</li><li>The first phrase of your piece with the drone on its key note.</li></ul>':''}${isW(curI())?'':`<li>Long open-string bows (or plucked notes) against the drone: listen for the beats, the wobble in the sound, to slow down and stop.</li>
 <li>Your scale, one note per bow, stopping on each note until it rings with the drone. The tonic, 4th, 5th and octave should sound completely still.</li>
 <li>The first phrase of your piece with the drone on its key note. Leave it running while you play along with the music.</li></ul>`}
 <p class="small">The drone keeps going while you close this panel; stop it from the small Drone box on the instrument view. For more on playing in tune, open the <button type="button" class="ltlink" data-guide="intonation">intonation guide</button>.</p>`}

/* ---------- 2. Speed builder: loop bars and raise the tempo step by step ---------- */
const SB={since:0,on:false,a:1,b:4,start:60,step:5,target:100,reps:2,pct:60,rep:0,tA:0,tB:0,timer:null,wait:false};
const barCount=()=>{try{return song&&song.measures?song.measures.length:0}catch(_){return 0}};
const tAtQ=Q=>{try{for(const e of events)if(e.q>=Q-1e-6)return e.t;return dur}catch(_){return 0}};
function sbStart(){const n=barCount();if(!n||!events.length){say('Open a piece or a scale first, then build up its speed here.',1);return}
 SB.a=Math.max(1,Math.min(n,SB.a));SB.b=Math.max(SB.a,Math.min(n,SB.b));const M=song.measures;SB.tA=tAtQ(M[SB.a-1].q);SB.tB=SB.b<n?tAtQ(M[SB.b].q):dur;
 if(SB.tB-SB.tA<.2){say('Those bars have no notes to loop.',1);return}
 try{if(practising()){$('pmode').value='watch';$('pmode').dispatchEvent(new Event('change'))}}catch(_){}
 SB.pct=SB.start;SB.rep=0;SB.on=true;setRate(SB.pct/100);sbGo();clearInterval(SB.timer);SB.timer=setInterval(sbWatch,30);drawBody()}
function sbGo(){SB.since=performance.now();try{stop();off=SB.tA;setCur(findEv(off));off=SB.tA;showTime(off);play()}catch(_){}
 say(`Speed builder: bars ${SB.a}–${SB.b} at ${SB.pct}% (♩ = ${Math.round(baseBpm()*SB.pct/100)}), time ${SB.rep+1} of ${SB.reps}.`)}
function sbWatch(){if(!SB.on||SB.wait)return;let t;try{t=songT()}catch(_){return}
 if(!playing&&t<SB.tB-.05){if(performance.now()-SB.since<5000)return;sbEnd('Speed builder stopped.');return}
 if(t>=SB.tB-.01||(!playing&&t>=SB.tB-.05)){try{stop()}catch(_){}SB.rep++;
  if(SB.rep>=SB.reps){SB.rep=0;if(SB.pct>=SB.target){sbEnd(`Speed builder finished: bars ${SB.a}–${SB.b} at ${SB.pct}% of the written tempo. Well done.`);ST.up(v=>{v.sb=(v.sb||0)+1});return}SB.pct=Math.min(SB.target,SB.pct+SB.step);setRate(SB.pct/100)}
  SB.wait=true;const gap=Math.max(.6,60/Math.max(30,baseBpm()*SB.pct/100))*1000;setTimeout(()=>{SB.wait=false;if(SB.on)sbGo();drawBody(true)},gap)}}
function sbEnd(t){SB.on=false;SB.wait=false;clearInterval(SB.timer);try{stop()}catch(_){}if(t)say(t);drawBody()}
function dSpeed(B){const n=barCount();if(SB.b>n&&n)SB.b=Math.min(n,4);
 B.innerHTML=`<h2>Speed builder</h2><p class="ltlead">Loop a few bars slowly, then let the coach nudge the tempo up a little at a time. Practising small sections slowly and building speed gradually is one of the habits that grows as players improve.</p>
 ${n?`<p class="small">Music loaded: <b>${E(song.title||'Untitled')}</b>, ${n} bar${n===1?'':'s'}, written tempo ♩ = ${Math.round(baseBpm())}.</p>`:'<p class="ltwarn">Open a piece, a scale or a learning-path step first. Then come back here.</p>'}
 <div class="ltrow"><label class="ltf"><span>From bar</span><input type="number" id="ltsa" min="1" max="${n||1}" value="${SB.a}"></label><label class="ltf"><span>To bar</span><input type="number" id="ltsb" min="1" max="${n||1}" value="${Math.min(SB.b,n||SB.b)}"></label>
 <label class="ltf"><span>Start at</span><select id="ltss">${[40,50,60,70,80].map(v=>`<option value="${v}"${v===SB.start?' selected':''}>${v}%</option>`).join('')}</select></label>
 <label class="ltf"><span>Raise by</span><select id="ltst">${[2,5,10].map(v=>`<option value="${v}"${v===SB.step?' selected':''}>${v}%</option>`).join('')}</select></label>
 <label class="ltf"><span>Up to</span><select id="ltsg">${[80,90,100,110,120].map(v=>`<option value="${v}"${v===SB.target?' selected':''}>${v}%</option>`).join('')}</select></label>
 <label class="ltf"><span>Times at each speed</span><select id="ltsr">${[1,2,3,4].map(v=>`<option value="${v}"${v===SB.reps?' selected':''}>${v}</option>`).join('')}</select></label></div>
 <div class="ltrow">${SB.on?`<button type="button" class="primary" data-lta="sbstop">■ Stop</button><span class="ltbig" aria-live="polite">${SB.pct}% · ♩ = ${Math.round(baseBpm()*SB.pct/100)} · time ${SB.rep+1} of ${SB.reps}</span>`:`<button type="button" class="primary" data-lta="sbgo"${n?'':' disabled'}>▶ Start the loop</button>`}</div>
 <p class="small">Play along with the loop, or turn the sound off in Settings and play on your own with the metronome. If a speed feels messy, stop, choose that speed as the start, and use more times at each speed. Switch on the metronome under the music to keep the pulse steady.</p>`}

/* ---------- 3. Scale shuffle: scales in a mixed order ---------- */
const SS={hist:[]};
function ssPool(id,g){const K=KEYS[id][g],oct=['prelim','g1'].includes(g)?1:2,P=[];
 K[0].split(' ').forEach(n=>{P.push({n:n+' major',pc:pcOf(n),type:'major',oct});if(g!=='prelim')P.push({n:n+' major arpeggio',pc:pcOf(n),type:'arpM',oct})});
 K[1].split(' ').forEach(n=>{P.push({n:n+(g==='prelim'||g==='g1'?' natural minor':' harmonic minor'),pc:pcOf(n),type:g==='prelim'||g==='g1'?'natural':'harmonic',oct});
  if(GI(g)>=2)P.push({n:n+' melodic minor',pc:pcOf(n),type:'melodic',oct});if(g!=='prelim')P.push({n:n+' minor arpeggio',pc:pcOf(n),type:'arpm',oct})});
 if(GI(g)>=3)K[0].split(' ').slice(0,GI(g)>=5?4:2).forEach(n=>P.push({n:'Dominant 7th in '+n,pc:(pcOf(n)+7)%12,type:'dom7',oct:1}));
 if(GI(g)>=4)K[0].split(' ').slice(0,GI(g)>=6?2:1).forEach(n=>P.push({n:'Chromatic on '+n,pc:pcOf(n),type:'chromatic',oct:GI(g)>=6?2:1}));
 if(GI(g)>=5)K[1].split(' ').slice(0,GI(g)>=7?3:2).forEach(n=>P.push({n:'Diminished 7th on '+NN[(pcOf(n)+11)%12],pc:(pcOf(n)+11)%12,type:'dim7',oct:GI(g)>=7?2:1}));
 return P}
function ssNext(){const g=curG(),P=ssPool(curI(),g),rec=SS.hist.slice(-Math.min(3,P.length-1)).map(x=>x.n);const C=P.filter(x=>!rec.includes(x.n)),s=rnd(C.length?C:P);
 SS.hist.push(Object.assign({g},s));const bpm={prelim:60,g1:66,g2:72,g3:80,g4:88,g5:96,g6:104,g7:112,g8:120}[g];
 try{PATH.step=null}catch(_){}try{makeScale({pc:(s.pc-WT(curI())+12)%12,type:s.type,oct:s.oct,bpm,pat:'straight',title:s.n+(s.oct>1?', 2 octaves':', 1 octave')})}catch(e){say('Couldn’t load that scale.',1)}
 ST.up(v=>{v.ss=(v.ss||0)+1});drawBody()}
function dShuffle(B){const g=curG(),P=ssPool(curI(),g),last=SS.hist[SS.hist.length-1];
 B.innerHTML=`<h2>Scale shuffle</h2><p class="ltlead">Practise your scales in a surprise order instead of the same order every day. Mixing things up feels harder at first, but it trains you to find each key's pattern from cold, just as an exam or a new piece asks you to.</p>
 <div class="ltrow">${gradeSel('ltgss',g)}<button type="button" class="primary" data-lta="ssnext">${last?'Next scale':'Give me a scale'}</button></div>
 ${last?`<p class="ltbig" aria-live="polite">${E(last.n)}</p><p class="small">Loaded under the music. Before you play: name the sharps or flats, find the starting note, and set the finger pattern. Then play it once, slowly, with your best sound.</p>`:''}
 <details class="ltdet"><summary>The ${P.length} scales at this level for ${IN[curI()].toLowerCase()}</summary><p class="small">${P.map(x=>E(x.n)).join(' · ')}</p></details>
 ${SS.hist.length>1?`<p class="small">This session: ${SS.hist.map(x=>E(x.n)).join(' → ')}</p>`:''}`}

/* ---------- 4. Sight-reading: a new graded exercise, loaded into the score ---------- */
const SR={g:null,ex:null,look:0,lt:null};
/* rhythm cells by level, in quarter-note beats (r = rest). Simple time first; 6/8 from Grade 3. */
const CELLS0={prelim:[[1],[1],[2],[1,1]],g1:[[1],[2],[.5,.5],[1],[3]],g2:[[1],[.5,.5],[2],[1.5,.5],['r1'],[3]],g3:[[1],[.5,.5],[1.5,.5],[2],['r1'],[.5,.5,1],[3]],g4:[[1],[.5,.5],[1.5,.5],[.25,.25,.25,.25],[.5,.25,.25],['r1'],[2],[.75,.25]]};
const C680={g3:[[1,.5],[.5,.5,.5],[1.5],[1.5]],g4:[[1,.5],[.5,.5,.5],[1.5],[.5,1],[.75,.25,.5]]};
const SRS0={prelim:{ts:[[4,4],[2,4]],bars:4,span:[0,4],lp:0},g1:{ts:[[4,4],[3,4],[2,4]],bars:4,span:[0,5],lp:.15},g2:{ts:[[4,4],[3,4]],bars:6,span:[-2,7],lp:.22},g3:{ts:[[4,4],[3,4],[6,8]],bars:8,span:[-3,8],lp:.28},g4:{ts:[[4,4],[3,4],[6,8],[2,4]],bars:8,span:[-4,9],lp:.32}};
/* Grades 5 to 8: syncopation, quaver rests, semiquaver groups and dotted figures; 9/8, 12/8, 5/4 and 3/8 */
const CELLS=Object.assign({},CELLS0);CELLS.g5=CELLS0.g4.concat([[.5,1,.5],['r.5',.5]]);CELLS.g6=CELLS.g5.concat([[.25,.5,.25],[.5,.5,.5,.5]]);
CELLS.g7=CELLS.g6.concat([['r.5',.25,.25],[.25,.25,.5]]);CELLS.g8=CELLS.g7.concat([[.75,.25,.75,.25],['r.25',.25,.25,.25]]);
const C68=Object.assign({},C680);C68.g5=C680.g4.concat([[.5,.25,.25,.5]]);C68.g6=C68.g5.concat([['r.5',.5,.5]]);C68.g7=C68.g6.concat([[.25,.25,.25,.25,.5]]);C68.g8=C68.g7.concat([[.75,.25,.5],['r.5',.25,.25,.5]]);
const SRS=Object.assign({},SRS0,{g5:{ts:[[4,4],[3,4],[6,8],[2,4]],bars:8,span:[-4,9],lp:.34},g6:{ts:[[4,4],[3,4],[6,8],[9,8],[2,4]],bars:8,span:[-5,9],lp:.36},
 g7:{ts:[[4,4],[3,4],[6,8],[9,8],[5,4]],bars:12,span:[-5,10],lp:.4},g8:{ts:[[4,4],[3,4],[6,8],[9,8],[12,8],[5,4],[3,8]],bars:12,span:[-6,11],lp:.44}});
const cellLen=c=>c.reduce((s,x)=>s+(typeof x==='string'?+x.slice(1):x),0);
function rhythmBars(g,ts,bars){const six=ts[1]===8,bl=ts[0]*4/ts[1],out=[];
 for(let b=0;b<bars;b++){const last=b===bars-1,bar=[];let left=bl;
  if(last){/* the last bar ends on a long note */const end=six?1.5:Math.min(bl,bl>=3&&g!=='prelim'?(bl===4?rnd([2,4]):3):2);
   while(left-end>1e-6){const c=rnd((six?C68[g]:CELLS[g]).filter(c=>cellLen(c)<=left-end+1e-6&&!c.some(x=>typeof x==='string')))||[left-end];c.forEach(x=>bar.push(x));left-=cellLen(c)}bar.push(end)}
  else while(left>1e-6){const pos=bl-left;let C=(six?C68[g]:CELLS[g]).filter(c=>cellLen(c)<=left+1e-6);
   C=C.filter(c=>{const L=cellLen(c);if(L>=2&&!six&&pos%2)return false;if(L===1.5&&!six&&pos%1)return false;if(b===0&&pos===0&&typeof c[0]==='string')return false;return true});
   const c=rnd(C.length?C:[[left]]);c.forEach(x=>bar.push(x));left-=cellLen(c)}
  out.push(bar)}return out}
function srMake(id,g){const S=SRS[g],K=KEYS[id][g],minor=g!=='prelim'&&Math.random()<.3,tn=rnd(K[minor?1:0].split(' ')),pc=pcOf(tn),iv=minor?(g==='g1'||(g==='g2'&&SRB.includes(id))?NMIN:HMIN):MAJ;
 const fifths=fixF(minor?FIF[(pc+3)%12]:FIF[pc],tn),tL='CDEFGAB'.indexOf(tn[0]),ts=rnd(S.ts),[lo,hi]=RANGE[id][g],ctr=lo+(hi-lo)*.42;
 const semi=s=>iv[((s%7)+7)%7]+12*Math.floor(s/7);
 /* the tonic octave that keeps the whole melody in range; on small ranges (double bass) the melody's span narrows to fit */
 const sp=S.span.slice();let root=null;
 for(let guard=0;root==null&&guard<12;guard++){let bd=1e9;for(let r=lo-12;r<=hi;r++){if(((r%12)+12)%12!==pc)continue;if(r+semi(sp[0])<lo||r+semi(sp[1])>hi)continue;const d=Math.abs(r+semi(Math.round((sp[0]+sp[1])/2))-ctr);if(d<bd){bd=d;root=r}}
  if(root==null){if(sp[0]<0&&(-sp[0]>=sp[1]-4||sp[1]<=4))sp[0]++;else if(sp[1]>4)sp[1]--;else sp[0]++}}
 if(root==null){root=lo+((pc-lo%12)+12)%12}
 const R=rhythmBars(g,ts,S.bars),flat=[];R.forEach((bar,bi)=>bar.forEach(x=>flat.push({d:typeof x==='string'?+x.slice(1):x,rest:typeof x==='string',bar:bi})));
 const pitched=flat.filter(x=>!x.rest);let s=rnd([0,0,2,4].filter(v=>v>=sp[0]&&v<=sp[1]));
 pitched.forEach((x,i)=>{const n=pitched.length;
  if(i===n-1)s=0;else if(i===n-2)s=rnd([1,-1].filter(v=>v>=sp[0]))||1;
  else if(i>0){const leap=Math.random()<S.lp;let st=leap?rnd([2,-2,3,-3,4,-4].concat(GI(g)>=6?[5,-5,7,-7]:[]).filter(v=>GI(g)>=3||Math.abs(v)<=3)):rnd([1,-1,1,-1,0].filter(v=>g!=='prelim'||v!==0));
   let t=s+st;if(t<sp[0]||t>sp[1])t=s-st;if(t<sp[0]||t>sp[1])t=s;
   if(leap&&!(GI(g)>=3)){/* early grades leap only between notes of the tonic chord */const tri=[0,2,4,7,-3,-5].filter(v=>v>=sp[0]&&v<=sp[1]);if(!tri.includes(t)||!tri.includes(s))t=s+(st>0?1:-1);if(t<sp[0]||t>sp[1])t=s}
   if(i===n-3&&Math.abs(t)>4)t=t>0?Math.min(t,3):Math.max(t,-3);s=t}
  x.s=s});
 const bpm={prelim:72,g1:72,g2:80,g3:80,g4:88,g5:92,g6:96,g7:100,g8:104}[g]*(ts[1]===8?1.5:1),spq=60/bpm,notes=[];let q=0;
 const T=WT(id),LS=WLS(id);
 flat.forEach(x=>{if(!x.rest){const m=root+semi(x.s)-T,li=tL+x.s-LS,nm=degName(m,li);notes.push(Object.assign({t:q*spq,d:x.d*spq*.92,q,qd:x.d,m},nm))}q+=x.d});
 let keyN=tn+(minor?' minor':' major'),cf=fifths;
 if(T){cf=fold7(fifths-WKF(id));const wf=fold7(cf+WKF(id));if(wf!==fifths){/* the score shows the written key folded to 7 accidentals: name it the same way */
  const MJ={'-7':'C♭','-6':'G♭','-5':'D♭','-4':'A♭','-3':'E♭','-2':'B♭','-1':'F',0:'C',1:'G',2:'D',3:'A',4:'E',5:'B',6:'F♯',7:'C♯'},MN={'-7':'A♭','-6':'E♭','-5':'B♭','-4':'F','-3':'C','-2':'G','-1':'D',0:'A',1:'E',2:'B',3:'F♯',4:'C♯',5:'G♯',6:'D♯',7:'A♯'};
  keyN=(minor?MN:MJ)[wf]+(minor?' minor':' major')}}
 return{title:`Sight-reading: ${LGN[g]} in ${keyN}, ${ts.join('/')}`,notes,ts,fifths:cf,wfifths:fifths,endQ:q,bars:S.bars,keyN,g,bpm:Math.round(bpm/(ts[1]===8?1.5:1)),six:ts[1]===8}}
/* ABRSM's sight-reading parameters for bowed strings (syllabus from 2024; Dec 23 curriculum round 15). For violin, viola, cello and
   double bass the exercises now follow ABRSM grade by grade: length, time signatures, dynamics (f and p from Grade 1; mp and hairpins
   from Grade 2; pp and ff from Grade 4), two-note slurs from Grade 2, staccato from Grade 3, and accidentals in minor keys from Grade 3.
   ABRSM gives no tempos, so the speeds stay as they were. Not yet: ties, pizzicato, hooked bowing, accents, anacrusis, triplets,
   5/8 and 7/8. Wind and guitar exercises are unchanged (their syllabuses' sight-reading tables haven't been checked). */
const SRB=['violin','viola','cello','bass'];
const SRAB=(()=>{const T1=[[4,4],[3,4],[2,4]],T4=T1.concat([[6,8]]),T6=T4.concat([[9,8],[5,4]]),T7=T6.concat([[7,4]]),T8=T7.concat([[12,8]]),
  D2=['mf','f','p','mp'],D4=D2.concat(['pp','ff']);
 return{prelim:{ts:[[4,4],[2,4]],bars:4,dyn:['mf'],say:'4 bars in 4/4 or 2/4, mf, separate bows'},
  g1:{ts:T1,bars:4,dyn:['f','p'],sw:1,say:'4 bars, 3/4 as well, f and p'},
  g2:{ts:T1,bars:8,dyn:D2,sw:1,hp:1,sl:.35,say:'8 bars, mp, hairpins and two-note slurs'},
  g3:{ts:T1,bars:8,dyn:D2,sw:1,hp:1,sl:.35,st:.25,say:'8 bars, staccato, accidentals in minor keys'},
  g4:{ts:T4,bars:8,dyn:D4,sw:1,hp:1,sl:.4,st:.25,say:'about 8 bars, 6/8, pp and ff'},
  g5:{ts:T4,bars:12,dyn:D4,sw:1,hp:1,sl:.4,st:.25,say:'8 to 16 bars (12 here), simple syncopation'},
  g6:{ts:T6,bars:12,dyn:D4,sw:1,hp:1,sl:.4,st:.25,say:'12 to 16 bars (12 here), 9/8 and 5/4'},
  g7:{ts:T7,bars:16,dyn:D4,sw:1,hp:1,sl:.4,st:.25,say:'16 to 20 bars (16 here), 7/4'},
  g8:{ts:T8,bars:16,dyn:D4,sw:1,hp:1,sl:.4,st:.25,say:'16 to 24 bars (16 here), 12/8'}}})();
const srMake0=srMake;
srMake=function(id,g){const A=SRAB[g];if(!SRB.includes(id)||!A)return srMake0(id,g);
 const keep=SRS[g];SRS[g]=Object.assign({},keep,{ts:A.ts,bars:A.bars});let x;try{x=srMake0(id,g)}finally{SRS[g]=keep}
 const bq=x.ts[0]*4/x.ts[1],N=x.notes,d0=rnd(A.dyn),dyn=[{k:'dyn',q:0,v:d0}];
 if(A.sw&&Math.random()<.6){const h=Math.floor(x.bars/2),alt={f:'p',p:'f',mf:'p',mp:'f',pp:'mf',ff:'p'}[d0];dyn.push({k:'dyn',q:h*bq,v:alt})}
 if(A.hp&&x.bars>=8){dyn.push({k:'wedge',q:bq,q1:3*bq-.1,v:'cresc'});dyn.push({k:'wedge',q:(x.bars-2)*bq,q1:x.bars*bq-.1,v:'dim'})}
 dyn.sort((a,b)=>a.q-b.q);
 const bar=q=>Math.floor(q/bq+1e-9);
 if(A.sl)for(let i=0;i+2<N.length;i++){const a=N[i],b=N[i+1];if(a.sl||a.sle||b.sl||b.sle)continue;
  if(Math.abs(b.q-(a.q+a.qd))>1e-6||bar(a.q)!==bar(b.q)||a.qd>1||b.qd>1||a.m===b.m||Math.abs(a.m-b.m)>2)continue;
  if(Math.random()<A.sl){a.sl=1;b.sle=1;i++}}
 if(A.st)for(let i=0;i+1<N.length;i++){const a=N[i];if(a.sl||a.sle||Math.abs(a.qd-1)>1e-6)continue;
  if(Math.random()<A.st){const k=Math.random()<.6?2:1;let j=i;for(;j<Math.min(N.length-1,i+k);j++){const n=N[j];if(n.sl||n.sle||Math.abs(n.qd-1)>1e-6)break;n.stac=1;n.d=n.d/.92*.55}i=j}}
 x.dyn=dyn;x.ab=`ABRSM ${LGN[g]} sight-reading for bowed strings: ${A.say}. In the exam you get half a minute to look first.`;
 return x};
function srLoad(){const g=curG(),id=curI(),x=srMake(id,g);SR.ex=x;
 try{PATH.step=null}catch(_){}
 try{setSong({title:x.title,parts:[{name:x.title,notes:x.notes,dyn:x.dyn||[]}],measures:buildMeasures(x.endQ,[{q:0,beats:x.ts[0],bt:x.ts[1]}],[{q:0,fifths:x.fifths}])});setRate(1);$('oct').value='0';rebuild()}catch(e){say('Couldn’t make an exercise just now.',1);return}
 ST.up(v=>{v.sr=v.sr||{};v.sr[id+'-'+g]=(v.sr[id+'-'+g]||0)+1});drawBody();say(x.title+' is under the music. Take 30 seconds to look before you play.')}
function srLook(){clearInterval(SR.lt);SR.look=30;drawBody(true);SR.lt=setInterval(()=>{SR.look--;const el=L$('ltlook');if(el)el.textContent=SR.look>0?SR.look+' s':'Play it now';
 if(SR.look<=0){clearInterval(SR.lt);say('Time to play: keep going whatever happens, and keep the pulse steady.')}},1000)}
function dSight(B){const g=curG(),x=SR.ex,n=(ST.get().sr||{})[curI()+'-'+g]||0;
 B.innerHTML=`<h2>Sight-reading</h2><p class="ltlead">A new short piece every time, written for your level on the ${IN[curI()].toLowerCase()}. Reading lots of easy music is how you build the patterns that make reading fast. Each exercise is generated here and loads under the music, with fingering, so you can use Wait for me or a Marked play-through on it.</p>
 <div class="ltrow">${gradeSel('ltgsr',g)}<button type="button" class="primary" data-lta="srnew">${x?'New exercise':'Make an exercise'}</button></div>
 ${x?`<p class="ltbig">${E(x.keyN)} · ${x.ts.join('/')} · ${x.bars} bars · ♩${x.six?'.':''} = ${x.bpm}</p>${x.ab?`<p class="small">${E(x.ab)}</p>`:''}
 <h3>1. Look for 30 seconds</h3><ul class="ltlist"><li>Key: which sharps or flats, and which finger pattern?</li><li>Time signature: count one bar out loud before you start.</li><li>Find the highest and lowest notes and any leaps.</li><li>Tap or clap the rhythm of the tricky bar.</li></ul>
 <div class="ltrow"><button type="button" data-lta="srlook">Start the 30-second look</button><span class="ltbig" id="ltlook" aria-live="polite">${SR.look>0?SR.look+' s':''}</span></div>
 <h3>2. Play it once without stopping</h3><p class="small">Keep the pulse going even after a slip; skip a note rather than going back. For marking, choose <b>Marked play-through</b> as the practice mode and press <b>Start</b>; the analysis shows what to fix.</p>
 <div class="ltrow"><button type="button" data-lta="srmark">Set up a marked play-through</button><button type="button" data-lta="srhear">Hear it (after you’ve tried)</button></div>`:''}
 <p class="small">Exercises made at this level on this instrument: ${n}. They follow the keys and note ranges of the Learning path, with rhythms that grow from crotchets and minims to quavers, dotted rhythms, rests, semiquavers and 6/8.</p>`}

/* ---------- 5. Rhythm: hear it, then tap it back with a steady click ---------- */
const RH={ex:null,taps:[],run:null,res:null,bpm:80,cal:false};
function rhMake(g){const S=SRS[g],ts=g==='prelim'?[4,4]:rnd(S.ts),bars=g==='prelim'||g==='g1'?2:GI(g)>=4?4:3,R=rhythmBars(g,ts,bars),ev=[];let q=0;
 R.forEach((bar,bi)=>bar.forEach(x=>{const r=typeof x==='string',d=r?+x.slice(1):x;ev.push({q,d,rest:r,bar:bi});q+=d}));return{ts,ev,len:q,bars,R}}
function rhDraw(){const box=L$('ltrsvg');if(!box||!RH.ex)return;const x=RH.ex;
 const notes=x.ev.map((e,i)=>{const r=RH.res&&RH.res.per[i];return{keys:['b/4'],d:e.d,rest:e.rest,color:r?(r.k==='ok'?'#2b7a3d':r.k==='miss'?'#b2362a':'#b46a12'):null}});
 /* bar lines: VexFlow formats one voice, so add BarNotes between bars */
 const VF=window.Vex&&Vex.Flow;if(!VF)return;
 try{box.innerHTML='';const W=Math.min(760,Math.max(300,box.clientWidth||600)),R=new VF.Renderer(box,VF.Renderer.Backends.SVG);R.resize(W,120);const ctx=R.getContext();const ink=getComputedStyle(box).color;ctx.setFillStyle(ink);ctx.setStrokeStyle(ink);
  const st=new VF.Stave(6,8,W-14);st.addClef('percussion').addTimeSignature(x.ts.join('/'));st.setEndBarType(VF.Barline.type.END);st.setContext(ctx).draw();
  const T=[],groups=[];let bar=0,cur=[];x.ev.forEach((e,i)=>{if(e.bar!==bar){T.push(new VF.BarNote());groups.push(cur);cur=[];bar=e.bar}
   const n=notes[i],sn=new VF.StaveNote({keys:['b/4'],duration:(VFD[e.d]||'q')+(e.rest?'r':''),clef:'percussion'});if(DOT[e.d]){if(VF.Dot&&VF.Dot.buildAndAttach)VF.Dot.buildAndAttach([sn],{all:true});else if(sn.addDotToAll)sn.addDotToAll()}
   if(n.color)sn.setStyle({fillStyle:n.color,strokeStyle:n.color});T.push(sn);cur.push(sn)});groups.push(cur);
  const v=new VF.Voice({num_beats:x.ts[0]*x.bars,beat_value:x.ts[1]});if(v.setMode)v.setMode(VF.Voice.Mode.SOFT);else v.setStrict(false);v.addTickables(T);
  const beams=[];groups.forEach(gp=>{try{beams.push(...VF.Beam.generateBeams(gp,x.ts[1]===8?{groups:[new VF.Fraction(3,8)]}:undefined))}catch(_){}});
  new VF.Formatter().joinVoices([v]).format([v],W-90);v.draw(ctx,st);beams.forEach(b=>b.setContext(ctx).draw())}catch(e){box.textContent=''}}
function countText(x){const out=[];const six=x.ts[1]===8;x.ev.forEach(e=>{const inBar=e.q-x.ev.find(f=>f.bar===e.bar).q;
  if(six){const k2=inBar*2,k=Math.round(k2);if(Math.abs(k2-k)>.01){out.push((e.rest?'(':'')+'a'+(e.rest?')':''));return}out.push((e.rest?'(':'')+(k%3===0?String(k/3+1):k%3===1?'la':'li')+(e.rest?')':''))}
  else{const b=Math.floor(inBar+1e-6)+1,fr=inBar-Math.floor(inBar+1e-6);out.push((e.rest?'(':'')+(fr<.01?String(b):Math.abs(fr-.5)<.01?'+':Math.abs(fr-.25)<.01?'e':'a')+(e.rest?')':''))}});return out.join(' ')}
function rhPlay(tap){const a=AC();if(!a||!RH.ex)return;rhStop(true);const x=RH.ex,spq=60/(RH.bpm*(x.ts[1]===8?1.5:1)),beat=x.ts[1]===8?1.5:1,bl=x.ts[0]*4/x.ts[1],t0=a.currentTime+.15;
 const per=beat*spq;let k=0;for(let t=0;t<bl-1e-6;t+=beat)tick(t0+t*spq,k++===0); /* one bar of count-in */
 const s0=t0+bl*spq;for(let t=0;t<x.len-1e-6;t+=beat)tick(s0+t*spq,Math.abs(t%bl)<1e-6,.12);
 if(!tap)x.ev.forEach(e=>{if(!e.rest)tock(s0+e.q*spq)});
 RH.run={tap,s0,spq,end:s0+x.len*spq+.6,per};RH.taps=[];RH.res=null;setTimeout(()=>{const b=L$('lttap');if(tap&&b)b.focus()},0);
 setTimeout(()=>{if(RH.run&&RH.run.s0===s0){if(tap)rhScore();RH.run=null;drawBody(true)}},(RH.run.end-a.currentTime)*1000+50);drawBody(true)}
function rhStop(q){RH.run=null;if(!q)drawBody(true)}
function rhTap(){const a=AC();if(!a||!RH.run||!RH.run.tap)return;RH.taps.push(a.currentTime-(ST.get().lat||0)/1000);const b=L$('lttap');if(b){b.classList.add('hit');setTimeout(()=>b.classList.remove('hit'),90)}}
function rhScore(){const x=RH.ex,r=RH.run,on=x.ev.map(e=>e.rest?null:r.s0+e.q*r.spq),used=new Set(),tolMs=(()=>{try{return LV[$('plevel').value].ms}catch(_){return 210}})(),win=Math.min(.45*r.spq*Math.min(...x.ev.filter(e=>!e.rest).map(e=>e.d)),tolMs/1000*1.6);
 const per=on.map((t,i)=>{if(t==null)return null;let bi=-1,bd=1e9;RH.taps.forEach((tp,j)=>{if(used.has(j))return;const d=Math.abs(tp-t);if(d<bd){bd=d;bi=j}});
  if(bi<0||bd>Math.max(win,tolMs/1000))return{k:'miss'};used.add(bi);const ms=Math.round((RH.taps[bi]-t)*1000);return{k:Math.abs(ms)<=tolMs?'ok':ms<0?'early':'late',ms}});
 const P=per.filter(Boolean),ok=P.filter(p=>p.k==='ok').length,hits=P.filter(p=>p.ms!=null),mean=hits.length?Math.round(hits.reduce((s,p)=>s+p.ms,0)/hits.length):0,extra=RH.taps.length-used.size;
 RH.res={per,ok,n:P.length,mean,extra,tol:tolMs};const g=curG();ST.up(v=>{v.rh=v.rh||{};const k=curI()+'-'+g,o=v.rh[k]||{n:0,best:0};o.n++;o.best=Math.max(o.best,Math.round(100*ok/P.length));v.rh[k]=o})}
function rhCal(){const a=AC();if(!a)return;RH.cal={taps:[],t0:a.currentTime+.3,per:.6};for(let i=0;i<10;i++)tick(RH.cal.t0+i*.6,i%4===0);
 setTimeout(()=>{const c=RH.cal;RH.cal=false;if(!c)return;const d=[];c.taps.forEach(t=>{const k=Math.round((t-c.t0)/c.per);if(k>=2&&k<10)d.push(t-(c.t0+k*c.per))});
  if(d.length>=4){d.sort((p,q)=>p-q);const med=d[Math.floor(d.length/2)];ST.up(v=>{v.lat=Math.round(med*1000)});say(`Tap delay set to ${Math.round(med*1000)} ms. The rhythm marking now allows for it.`)}else say('Not enough taps to measure. Try again and tap with every click.',1);drawBody(true)},10*600+700);drawBody(true);setTimeout(()=>{const b=document.querySelector('[data-lta="caltap"]');if(b)b.focus()},0)}
function dRhythm(B){const g=curG(),x=RH.ex,rr=RH.res,best=((ST.get().rh||{})[curI()+'-'+g]||{}).best,lat=ST.get().lat;
 B.innerHTML=`<h2>Rhythm</h2><p class="ltlead">Read a short rhythm, hear it, then tap it back against a steady click. Tap with the big button, the space bar or any key. Your taps are marked against the beat, using the timing allowance of your marking level.</p>
 <div class="ltrow">${gradeSel('ltgrh',g)}<label class="ltf"><span>Tempo</span><select id="ltrbpm">${[60,72,80,92,104].map(v=>`<option value="${v}"${v===RH.bpm?' selected':''}>${v} beats a minute</option>`).join('')}</select></label><button type="button" class="primary" data-lta="rhnew">${x?'New rhythm':'Make a rhythm'}</button></div>
 ${x?`<div class="ltsvg" id="ltrsvg" aria-label="Rhythm in notation"></div><p class="small ltcount">Count: ${E(countText(x))}</p>
 <div class="ltrow"><button type="button" data-lta="rhhear"${RH.run?' disabled':''}>▶ Hear it</button><button type="button" class="primary" data-lta="rhgo"${RH.run?' disabled':''}>Tap it back</button>
 <button type="button" class="lttap" id="lttap" data-lta="tap" ${RH.run&&RH.run.tap?'':'disabled'}>TAP</button></div>
 ${RH.run&&RH.run.tap?'<p class="ltbig" aria-live="assertive">One bar of clicks, then tap the rhythm.</p>':''}
 ${rr?`<p class="ltbig" aria-live="polite">${rr.ok} of ${rr.n} notes on time${rr.n?` (${Math.round(100*rr.ok/rr.n)}%)`:''}.</p><p class="small">${rr.mean?`On average you were ${Math.abs(rr.mean)} ms ${rr.mean<0?'early':'late'}. `:''}${rr.extra>0?`${rr.extra} extra tap${rr.extra===1?'':'s'}. `:''}${rhAdvice(rr)} Green notes were on time, orange early or late, red missed.</p>`:''}`:''}
 <details class="ltdet"><summary>Tap delay${lat?`: ${lat} ms`:''}</summary><p class="small">Wireless headphones and some screens add a delay between the click and your tap. Tap along with ten clicks and the coach measures it, so your marking is fair.</p>
 <div class="ltrow"><button type="button" data-lta="cal"${RH.cal?' disabled':''}>Measure my tap delay</button>${RH.cal?'<button type="button" class="lttap" data-lta="caltap">TAP</button>':''}${lat?'<button type="button" data-lta="calx">Reset</button>':''}</div></details>
 ${best!=null?`<p class="small">Best at this level: ${best}% on time.</p>`:''}`;
 rhDraw()}
function rhAdvice(r){const late=r.per.filter(p=>p&&p.k==='late').length,early=r.per.filter(p=>p&&p.k==='early').length,miss=r.per.filter(p=>p&&p.k==='miss').length;
 if(r.ok===r.n)return'Steady and accurate. Try the next tempo up, or a new rhythm.';
 if(miss>r.n/3)return'Say the counting out loud first, then tap while you say it.';
 if(early>late&&early>1)return'You rushed a little: let each long note last its full value before the next tap.';
 if(late>early&&late>1)return'You came in a little late: feel the beat before each note, so the tap lands on it.';
 return'Close. Try it again, counting along under your breath.'}

/* ---------- 6. Ear training ---------- */
const IVN=['Unison','Minor 2nd','Major 2nd','Minor 3rd','Major 3rd','Perfect 4th','Tritone','Perfect 5th','Minor 6th','Major 6th','Minor 7th','Major 7th','Octave'];
const EARS={iv:{prelim:[2,4,7,12],g1:[2,3,4,7,12],g2:[2,3,4,5,7,12],g3:[1,2,3,4,5,7,8,9,12],g4:[1,2,3,4,5,6,7,8,9,10,11,12]},
 ch:{prelim:['M','m'],g1:['M','m'],g2:['M','m'],g3:['M','m','d','a'],g4:['M','m','d','a','7']},mem:{prelim:3,g1:3,g2:4,g3:5,g4:6}};
['g5','g6','g7','g8'].forEach(g=>{EARS.iv[g]=EARS.iv.g4.slice()});
Object.assign(EARS.ch,{g5:['M','m','d','a','7'],g6:['M','m','d','a','7','M7','m7'],g7:['M','m','d','a','7','M7','m7','d7'],g8:['M','m','d','a','7','M7','m7','d7']});
Object.assign(EARS.mem,{g5:6,g6:7,g7:7,g8:8});
const CHN={M:'Major',m:'Minor',d:'Diminished',a:'Augmented','7':'Dominant 7th',M7:'Major 7th',m7:'Minor 7th',d7:'Diminished 7th'},CHI={M:[0,4,7],m:[0,3,7],d:[0,3,6],a:[0,4,8],'7':[0,4,7,10],M7:[0,4,7,11],m7:[0,3,7,10],d7:[0,3,6,9]};
const EA={mode:'iv',q:null,ans:null,how:'up',sess:{ok:0,n:0,streak:0},sel:[]};
const earMid=()=>{const id=curI();return{violin:67,viola:62,cello:50,bass:43,guitar:57,altosax:60,trumpet:65}[id]||60}; /* sounding middle of each instrument's easy range */
function earW(kind,g,opts){const S=(ST.get().ear||{})[kind+'-'+g]||{};return opts.map(o=>{const s=S[o]||{n:0,ok:0};return 1+2*(s.n?1-s.ok/s.n:.5)})}
function pickW(opts,W){let t=W.reduce((a,b)=>a+b,0),r=Math.random()*t;for(let i=0;i<opts.length;i++){r-=W[i];if(r<=0)return opts[i]}return opts[opts.length-1]}
function earNew(){const g=curG(),k=EA.mode,mid=earMid();EA.ans=null;EA.sel=[];
 if(k==='iv'){const o=EARS.iv[g],v=pickW(o,earW('iv',g,o)),lo=mid-6+Math.floor(Math.random()*6),how=EA.how==='mix'?rnd(['up','down','tog']):EA.how;EA.q={k,v,lo,how,opts:o}}
 else if(k==='ch'){const o=EARS.ch[g],v=pickW(o,earW('ch',g,o));EA.q={k,v,lo:mid-5+Math.floor(Math.random()*5),opts:o,arp:Math.random()<.5}}
 else{const n=EARS.mem[g],major=g==='prelim'||Math.random()<.65,iv=major?MAJ:NMIN,K=KEYS[curI()][g],tn=rnd(K[major?0:1].split(' ')),pc=pcOf(tn),f=fixF(major?FIF[pc]:FIF[(pc+3)%12],tn);
  const T=WT(curI());let root=mid-7+((pc-T-(mid-7))%12+12)%12;const degs=[0];let s=0;for(let i=1;i<n;i++){let st=rnd(g==='prelim'?[1,-1,1]:[1,-1,2,-2,1,-1]);if(s+st<0||s+st>(g==='prelim'?4:7))st=-st;s+=st;degs.push(s)}
  const tL='CDEFGAB'.indexOf(tn[0]),ms=degs.map(d=>root+iv[d%7]+12*Math.floor(d/7));
  EA.q={k:'mem',degs,ms,root,iv,f,tn,major,names:[0,1,2,3,4,5,6,7].map(d=>{const m=root+iv[d%7]+12*Math.floor(d/7),n=degName(m+T,tL+d);return n.step+(n.alt>0?'♯':n.alt<0?'♭':'')})}}
 earPlay();drawBody(true)}
function earPlay(){const a=AC(),q=EA.q;if(!a||!q)return;const t=a.currentTime+.1;
 if(q.k==='iv'){const hi=q.lo+q.v;if(q.how==='tog'){tone(q.lo,t,1.6);tone(hi,t,1.6)}else if(q.how==='down'){tone(hi,t,.8);tone(q.lo,t+.9,1)}else{tone(q.lo,t,.8);tone(hi,t+.9,1)}}
 else if(q.k==='ch'){CHI[q.v].forEach((iv,i)=>tone(q.lo+iv,t+(q.arp?i*.45:0),q.arp?1.8-i*.45+.6:1.8))}
 else{/* the key chord first, then the tune */[0,4,7].forEach(v=>tone(q.root+q.iv[0]+(v===4?(q.major?4:3):v),t,1.1));q.ms.forEach((m,i)=>tone(m,t+1.4+i*.6,.55))}}
function earAnswer(v){const q=EA.q;if(!q||EA.ans)return;let ok;
 if(q.k==='mem'){EA.sel.push(v);const i=EA.sel.length-1;if(EA.sel[i]!==q.degs[i]){ok=false}else if(EA.sel.length<q.degs.length){drawBody(true);return}else ok=true}
 else ok=v===q.v;
 EA.ans={ok,v};EA.sess.n++;if(ok){EA.sess.ok++;EA.sess.streak++}else EA.sess.streak=0;
 const g=curG(),key=q.k==='mem'?'mem':q.v;ST.up(S=>{S.ear=S.ear||{};const b=S.ear[q.k+'-'+g]=S.ear[q.k+'-'+g]||{};const o=b[key]=b[key]||{n:0,ok:0};o.n++;if(ok)o.ok++});drawBody(true)}
function earStats(k,g){const b=(ST.get().ear||{})[k+'-'+g]||{};const L=Object.entries(b).filter(([,o])=>o.n>=3).map(([x,o])=>({x,p:o.ok/o.n}));
 if(!L.length)return'';L.sort((p,q)=>p.p-q.p);const nm=x=>k==='iv'?IVN[x]:k==='ch'?CHN[x]:'Melodies';return`Your hardest so far: ${L.slice(0,2).map(o=>`${nm(o.x)} (${Math.round(o.p*100)}%)`).join(', ')}. These come up more often until they improve.`}
function dEar(B){const g=curG(),q=EA.q,a=EA.ans,k=EA.mode;
 const tabs=[['iv','Intervals'],['ch','Chords'],['mem','Melody memory']];
 let body='';
 if(q&&q.k===k){if(k==='iv')body=`<p>What’s the interval?</p><div class="ltans">${q.opts.map(v=>`<button type="button" data-lte="${v}" class="${a?(v===q.v?'ok':a.v===v?'no':''):''}">${IVN[v]}</button>`).join('')}</div>`;
  else if(k==='ch')body=`<p>What kind of chord?</p><div class="ltans">${q.opts.map(v=>`<button type="button" data-lte="${v}" class="${a?(v===q.v?'ok':a.v===v?'no':''):''}">${CHN[v]}</button>`).join('')}</div>`;
  else body=`<p>${q.tn} ${q.major?'major':'minor'}: you hear the key chord, then ${q.degs.length} notes starting on ${q.names[0]}. Tap the notes in order.</p>
   <p class="ltbig" aria-live="polite">${q.degs.map((d,i)=>i<EA.sel.length?E(q.names[EA.sel[i]]):'·').join(' ')}</p>
   <div class="ltans">${q.names.map((n,d)=>`<button type="button" data-lte="${d}">${E(n)}${d===7?' (high)':''}</button>`).join('')}</div>`;
  if(a)body+=`<p class="ltbig ${a.ok?'ltok':'ltno'}" aria-live="assertive">${a.ok?'Yes!':'Not quite.'} ${k==='iv'?`It was a ${IVN[q.v].toLowerCase()}.`:k==='ch'?`It was ${CHN[q.v].toLowerCase()}.`:`It was ${q.degs.map(d=>q.names[d]).join(' ')}.`}</p>${k==='iv'&&!a.ok?`<p class="small">${ivHint(q.v)}</p>`:''}`}
 B.innerHTML=`<h2>Ear training</h2><p class="ltlead">Hearing music in your head before you play it helps your tuning, your sight-reading and the aural part of an exam. These short drills use your instrument’s sound. Each round adapts: the ones you miss come back more often.</p>
 <div class="ltrow"><div class="seg" role="group" aria-label="Ear training drill">${tabs.map(([v,n])=>`<button type="button" data-ltm="${v}" aria-pressed="${v===k}">${n}</button>`).join('')}</div>${gradeSel('ltgear',g)}
 ${k==='iv'?`<label class="ltf"><span>Played</span><select id="lthow">${[['up','Going up'],['down','Going down'],['tog','Together'],['mix','Mixed']].map(([v,n])=>`<option value="${v}"${v===EA.how?' selected':''}>${n}</option>`).join('')}</select></label>`:''}</div>
 <div class="ltrow"><button type="button" class="primary" data-lta="earnew">${q&&q.k===k?(a?'Next':'Skip'):'Start'}</button>${q&&q.k===k?'<button type="button" data-lta="earplay">▶ Play again</button>':''}
 ${EA.sess.n?`<span class="small">This session: ${EA.sess.ok} of ${EA.sess.n}${EA.sess.streak>2?` · ${EA.sess.streak} in a row`:''}</span>`:''}</div>${body}
 <p class="small">${E(earStats(k,g))}</p>`}
function ivHint(v){return({1:'A minor 2nd is the smallest step: next-door notes, half a finger apart.',2:'A major 2nd is a scale step, like the first two notes of a major scale.',3:'A minor 3rd sounds like the start of a minor chord.',4:'A major 3rd sounds like the bottom of a major chord.',5:'A perfect 4th sounds open and strong, like many fanfares and calls.',
 6:'The tritone sits halfway across the octave and sounds unsettled.',7:'A perfect 5th is the gap between two neighbouring strings on violin, viola and cello.',8:'A minor 6th is a minor 3rd turned upside down: rich but dark.',9:'A major 6th sounds wide and bright.',10:'A minor 7th wants to fall back by step.',11:'A major 7th is one semitone short of the octave and pulls upwards.',12:'The octave: the same note name, higher.'})[v]||''}

/* ---------- 7. Note reading ---------- */
const NR={q:null,ans:null,mode:'name',timer:null,left:0,score:0,n:0};
const clefOf=id=>id==='violin'||id==='guitar'||isW(id)?'treble':id==='viola'?'alto':'bass';
function nrPool(id,g){const [lo,hi]=RANGE[id][g],w=WRITTEN(id),out=[];const acc=GI(g)>=2;
 const top=({violin:{prelim:76,g1:79,g2:81,g3:83,g4:86,g5:88,g6:89,g7:91,g8:93},cello:{prelim:57,g1:57,g2:60,g3:62,g4:64,g5:65,g6:67,g7:69,g8:72},bass:{prelim:43,g1:45,g2:47,g3:47,g4:50,g5:50,g6:52,g7:53,g8:55},guitar:{prelim:64,g1:64,g2:67,g3:69,g4:69,g5:71,g6:72,g7:74,g8:76},viola:{prelim:69,g1:69,g2:72,g3:74,g4:76,g5:77,g6:79,g7:81,g8:83}}[id]||{})[g]||hi;
 for(let m=lo;m<=Math.min(hi,top);m++){const pc=m%12,nat=[0,2,4,5,7,9,11].includes(pc);if(!nat&&!acc)continue;out.push(m)}return out}
/* strings that reach the note in first position (half position included on double bass) */
function nrString(m,id){const I=INST[id],R=[],top={violin:7,viola:7,cello:5,bass:4,guitar:5}[id];I.open.forEach((o,i)=>{const off=m-o;if(off>=0&&off<=top)R.push(i)});return R}
function nrNew(){const id=curI(),g=curG(),P0=nrPool(id,g),P1=NR.mode==='str'&&!isW(id)?P0.filter(m=>nrString(m,id).length):P0,P=P1.length?P1:P0;let m;do{m=rnd(P)}while(NR.q&&P.length>1&&m===NR.q.m);
 const sp=Math.random()<.5?1:-1,n=spell(m,sp),w=m+WRITTEN(id);NR.q={m,w,n,str:nrString(m,id)};NR.ans=null;drawBody(true);nrDraw()}
function nrDraw(){const box=L$('ltnsvg'),q=NR.q;if(!box||!q)return;const id=curI(),w=q.w,oc=Math.floor(w/12)-1,key=q.n.step.toLowerCase()+(q.n.alt>0?'#':q.n.alt<0?'b':'')+'/'+oc;
 if(!vfDraw(box,{clef:clefOf(id),oct8:id==='guitar',notes:[{keys:[key],d:4,acc:q.n.alt>0?'#':q.n.alt<0?'b':null,center:true}],w:220,h:150,beam:false}))box.textContent=`(Notation can’t be drawn here. The note is ${q.n.step}${q.n.alt>0?'♯':q.n.alt<0?'♭':''}.)`}
function nrAnswer(v){const q=NR.q;if(!q||NR.ans)return;const id=curI();let ok;
 if(NR.mode==='name'){const nm=q.n.step+(q.n.alt>0?'♯':q.n.alt<0?'♭':'');ok=v===nm||(v.length===2&&pcOf(v)===q.m%12)}else ok=q.str.includes(+v);
 NR.ans={ok,v};if(NR.left>0){NR.n++;if(ok)NR.score++;setTimeout(()=>{if(NR.left>0)nrNew()},ok?250:900)}
 ST.up(S=>{S.nr=S.nr||{};const k=id+'-'+curG(),o=S.nr[k]=S.nr[k]||{n:0,ok:0,best:0};o.n++;if(ok)o.ok++});drawBody(true);nrDraw()}
function nrChallenge(){clearInterval(NR.timer);NR.left=60;NR.score=0;NR.n=0;nrNew();NR.timer=setInterval(()=>{NR.left--;const el=L$('ltnleft');if(el)el.textContent=NR.left+' s';
 if(NR.left<=0){clearInterval(NR.timer);const k=curI()+'-'+curG();let best;ST.up(S=>{S.nr=S.nr||{};const o=S.nr[k]=S.nr[k]||{n:0,ok:0,best:0};o.best=Math.max(o.best||0,NR.score);best=o.best});
  say(`Note-reading challenge: ${NR.score} right out of ${NR.n} in 60 seconds. Best: ${best}.`);drawBody(true);nrDraw()}},1000);drawBody(true);nrDraw()}
function dNotes(B){const id=curI(),g=curG(),q=NR.q,a=NR.ans,acc=GI(g)>=2,S=((ST.get().nr||{})[id+'-'+g])||null,I=INST[id];
 const strB=I.str.map((s,i)=>({s,i})).reverse();
 const nameB=(acc?['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B']:['C','D','E','F','G','A','B']);
 B.innerHTML=`<h2>Note reading</h2><p class="ltlead">Name notes quickly on the ${clefOf(id)} clef${id==='guitar'?' (guitar music sounds an octave lower than written)':id==='bass'?' (double bass music sounds an octave lower than written)':isW(id)?` as written for the ${IN[id].toLowerCase()}`:''}${isW(id)?'':', or find the string you’d play them on in first position'}. Quick, accurate note reading frees your attention for rhythm and sound when you sight-read.</p>
 <div class="ltrow">${gradeSel('ltgnr',g)}<div class="seg" role="group" aria-label="Question type">${(isW(id)?[['name','Name the note']]:[['name','Name the note'],['str','Which string?']]).map(([v,n])=>`<button type="button" data-ltn="${v}" aria-pressed="${v===NR.mode}">${n}</button>`).join('')}</div>
 <button type="button" class="primary" data-lta="nrnew">${q?'Next note':'Start'}</button><button type="button" data-lta="nrch"${NR.left>0?' disabled':''}>60-second challenge</button>${NR.left>0?`<span class="ltbig" id="ltnleft">${NR.left} s</span><span class="ltbig">${NR.score}</span>`:''}</div>
 ${q?`<div class="ltsvg ltnote" id="ltnsvg" aria-label="A note on the stave"></div>
 <div class="ltans">${NR.mode==='name'||isW(id)?nameB.map(n=>`<button type="button" data-ltr="${n}" class="${a&&a.v===n?(a.ok?'ok':'no'):''}">${n}</button>`).join(''):strB.map(({s,i})=>`<button type="button" data-ltr="${i}" class="${a?(q.str.includes(i)?'ok':a.v==String(i)?'no':''):''}">${E(s)} string</button>`).join('')}</div>
 ${a?`<p class="ltbig ${a.ok?'ltok':'ltno'}" aria-live="assertive">${a.ok?'Yes!':'Not quite.'} It’s ${E(q.n.step+(q.n.alt>0?'♯':q.n.alt<0?'♭':''))}${q.str.length?`, played on the ${q.str.map(i=>E(I.str[i])).join(' or ')} string in first position`:''}.</p>`:''}`:''}
 <p class="small">${S?`All-time: ${S.ok} of ${S.n} right${S.best?` · best 60-second score ${S.best}`:''}. `:''}${acc?'Sharps and flats are included at this level.':'Natural notes only at this level; sharps and flats come in from Grade 2.'}</p>`;
 nrDraw()}

/* ---------- the panel ---------- */
/* ===================== Learning hub, Echo, Long notes, Fingering (Dec 14) =====================
   Inserted inside the Learning tools block, just before its TOOLS list, so it shares that block's helpers.
   - Home: a daily workout of four short goals picked from the student's weakest skills, a day streak, a week strip,
     six skill levels (Ear, Rhythm, Reading, Technique, Sound, Fingering) that grow with XP, and badges.
   - Echo: the coach plays a short phrase on the instrument's sound; the student plays it back into the microphone.
   - Long notes: hold one note; the microphone graphs pitch and loudness and marks steadiness (a swell at higher grades).
   - Fingering: a note on the stave; answer with string and finger (strings, guitar), valves (trumpet) or the key chart (sax).
   Research informed which features to build (daily goals, streaks, levels, badges, play-back by ear, long-tone feedback,
   fingering charts appear across leading learning apps); nothing is copied. Progress stays in this browser (sc-tools.hub);
   no names or personal details are asked for or kept. */
const HSK=[{id:'ear',n:'Ear',c:'light-dark(#2563c9,#86adf0)'},{id:'rhythm',n:'Rhythm',c:'light-dark(#b8500f,#f0a36b)'},{id:'read',n:'Reading',c:'light-dark(#6d43b8,#b99af0)'},
 {id:'tech',n:'Technique',c:'light-dark(#177a50,#6fd0a2)'},{id:'tone',n:'Sound',c:'light-dark(#9a6a00,#e3bd5c)'},{id:'inst',n:'Fingering',c:'light-dark(#b02c62,#f08fb4)'}];
const HLV=[0,40,120,240,400,600,850,1150,1500,1900,2400];
const hLevel=x=>{let l=1;for(let i=1;i<HLV.length;i++)if(x>=HLV[i])l=i+1;return Math.min(l,HLV.length)};
const hDay=(d)=>{d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const hYest=()=>{const d=new Date();d.setDate(d.getDate()-1);return hDay(d)};
const HB0=()=>({xp:{},days:{},badges:{},cnt:{},used:{},mic:true,streak:0,best:0,last:''});
const hGet=()=>Object.assign(HB0(),ST.get().hub||{});
function hUp(f){let out;ST.up(v=>{v.hub=Object.assign(HB0(),v.hub||{});f(v.hub);out=v.hub});return out}
const hXP=(H,id)=>((H.xp[id]||{})[curI()]||0)+0;
const hXPall=(H,sk)=>Object.values(H.xp[sk]||{}).reduce((a,b)=>a+b,0);
/* goals that a workout can hold */
const HG={
 ear:{t:'Get 5 ear-training questions right',tool:'ear',ev:'ear',need:5,sk:'ear'},
 read:{t:'Name 10 notes correctly',tool:'notes',ev:'read',need:10,sk:'read'},
 rhythm:{t:'Tap a rhythm with 80% or more on time',tool:'rhythm',ev:'rhythm80',need:1,sk:'rhythm'},
 sight:{t:'Sight-read one new exercise',tool:'sight',ev:'sight',need:1,sk:'read'},
 scale:{t:'Play 2 scales from the shuffle',tool:'shuffle',ev:'scale',need:2,sk:'tech'},
 long:{t:'Hold 3 long notes with two stars or more',tool:'long',ev:'long2',need:3,sk:'tone',mic:1},
 echo:{t:'Play 3 phrases back by ear',tool:'echo',ev:'echoOk',need:3,sk:'ear',mic:1},
 finger:{t:'Get 6 fingerings right',tool:'finger',ev:'finger',need:6,sk:'inst'},
 drone:{t:'Tune your notes against the drone',tool:'drone',ev:'drone',need:1,sk:'tone'}};
/* a seeded shuffle, so the day's workout stays the same all day */
function hSeed(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=Math.imul(h^(h>>>15),2246822507);h=Math.imul(h^(h>>>13),3266489909);return((h^=h>>>16)>>>0)/4294967296}}
function hPick(H,day){const r=hSeed(day+curI()),mic=H.mic!==false,keys=Object.keys(HG).filter(k=>mic||!HG[k].mic);
 const sk=HSK.map(s=>({id:s.id,x:hXP(H,s.id)+r()*5})).sort((a,b)=>a.x-b.x),weak=sk[0].id;
 const sh=keys.slice().sort(()=>r()-.5),out=[];
 const first=sh.find(k=>HG[k].sk===weak);if(first)out.push(first);
 /* one goal that has the instrument in hand */
 const playK=sh.find(k=>!out.includes(k)&&['scale','long','echo','sight'].includes(k));if(playK)out.push(playK);
 for(const k of sh){if(out.length>=4)break;if(out.includes(k))continue;if(out.some(o=>HG[o].sk===HG[k].sk)&&sh.filter(x=>!out.includes(x)&&!out.some(o=>HG[o].sk===HG[x].sk)).length)continue;out.push(k)}
 return out.slice(0,4)}
function hToday(H){const d=hDay();let D=H.days[d];if(!D||!D.g||!D.g.length||D.g.some(k=>!HG[k])){D=H.days[d]={g:hPick(H,d),p:[0,0,0,0],done:0}}return D}
/* badges */
const HBD=[
 {id:'first',n:'First workout',d:'Finish a daily workout',ok:H=>Object.values(H.days).some(x=>x.done)},
 {id:'s3',n:'Three in a row',d:'A 3-day streak',ok:H=>H.best>=3},
 {id:'s7',n:'Week of practice',d:'A 7-day streak',ok:H=>H.best>=7},
 {id:'s30',n:'Month of practice',d:'A 30-day streak',ok:H=>H.best>=30},
 {id:'ear50',n:'Good ears',d:'50 ear-training answers right',ok:H=>(H.cnt.earOk||0)>=50},
 {id:'read100',n:'Quick reader',d:'100 notes named correctly',ok:H=>(H.cnt.readOk||0)>=100},
 {id:'rh100',n:'In the pocket',d:'A rhythm tapped 100% on time',ok:H=>(H.cnt.rh100||0)>=1},
 {id:'echo10',n:'Echo',d:'10 phrases played back perfectly',ok:H=>(H.cnt.echoPerfect||0)>=10},
 {id:'long10',n:'Steady as a rock',d:'A three-star long note of 10 seconds or more',ok:H=>(H.cnt.long10||0)>=1},
 {id:'fing50',n:'Finger finder',d:'50 fingerings right',ok:H=>(H.cnt.fingOk||0)>=50},
 {id:'speed',n:'Up to speed',d:'Finish a speed builder run',ok:H=>(H.cnt.speed||0)>=1},
 {id:'explore',n:'Explorer',d:'Try every learning tool',ok:H=>['drone','speed','shuffle','sight','rhythm','ear','notes','echo','long','finger'].every(t=>H.used[t])},
 {id:'round3',n:'All-rounder',d:'Every skill at level 3 on one instrument',ok:H=>HSK.every(s=>hLevel(hXP(H,s.id))>=3)},
 {id:'level6',n:'Specialist',d:'Any skill at level 6',ok:H=>HSK.some(s=>hLevel(hXP(H,s.id))>=6)}];
/* a small note that floats at the top of the panel: XP gained, goals met, badges earned */
let hToastT=0;
function hToast(t,big){const P=L$('ltpanel');if(!P||P.hidden)return;let el=L$('lhtoast');if(!el){el=document.createElement('div');el.id='lhtoast';el.setAttribute('role','status');P.appendChild(el)}
 el.textContent=t;el.className=big?'big on':'on';clearTimeout(hToastT);hToastT=setTimeout(()=>{el.className=''},big?3200:1400)}
function hChime(){const a=AC();if(!a)return;const t=a.currentTime+.05;[72,76,79,84].forEach((m,i)=>{try{const o=a.createOscillator(),g=a.createGain();o.type='triangle';o.frequency.value=440*Math.pow(2,(m-69)/12);o.connect(g);g.connect(a.destination);
 g.gain.setValueAtTime(.0001,t+i*.09);g.gain.exponentialRampToValueAtTime(.12,t+i*.09+.01);g.gain.exponentialRampToValueAtTime(.0001,t+i*.09+.35);o.start(t+i*.09);o.stop(t+i*.09+.4)}catch(_){}})}
/* every scored action in the tools comes through here */
function hubEv(kind,val){let gain=0,sk=null,evs=[],msgs=[];const id=curI();
 const H=hUp(H=>{const add=(s,n)=>{if(!n)return;H.xp[s]=H.xp[s]||{};H.xp[s][id]=(H.xp[s][id]||0)+n;gain+=n;sk=s};const c=k=>{H.cnt[k]=(H.cnt[k]||0)+1};
  const tool={ear:'ear',read:'notes',rhythm:'rhythm',sight:'sight',scale:'shuffle',speed:'speed',drone:'drone',echo:'echo',long:'long',finger:'finger'}[kind];if(tool)H.used[tool]=1;
  if(kind==='ear'){add('ear',val?5:1);if(val){c('earOk');evs.push('ear')}}
  else if(kind==='read'){if(val){add('read',3);c('readOk');evs.push('read')}}
  else if(kind==='rhythm'){add('rhythm',Math.round(val/10)+2);if(val>=80)evs.push('rhythm80');if(val>=100)c('rh100')}
  else if(kind==='sight'){add('read',8);evs.push('sight')}
  else if(kind==='scale'){add('tech',5);evs.push('scale')}
  else if(kind==='speed'){add('tech',15);c('speed');evs.push('speed')}
  else if(kind==='drone'){add('tone',3);evs.push('drone')}
  else if(kind==='echo'){add('ear',2+Math.round(val.score*8)+(val.score>=1?4:0));if(val.score>=.8)evs.push('echoOk');if(val.score>=1)c('echoPerfect')}
  else if(kind==='long'){add('tone',2+Math.round(val.score/10));if(val.stars>=2)evs.push('long2');if(val.stars>=3&&val.secs>=10)c('long10')}
  else if(kind==='finger'){if(val){add('inst',4);c('fingOk');evs.push('finger')}}
  /* the day's workout */
  const D=hToday(H);if(!D.done){D.g.forEach((k,i)=>{const G=HG[k];if(evs.includes(G.ev)&&D.p[i]<G.need){D.p[i]++;if(D.p[i]>=G.need)msgs.push('Goal done: '+G.t+'.')}});
   if(D.g.every((k,i)=>D.p[i]>=HG[k].need)){D.done=1;const d=hDay();if(H.last!==d){H.streak=H.last===hYest()?H.streak+1:1;H.last=d;H.best=Math.max(H.best,H.streak)}
    msgs.push(`Workout complete! ${H.streak} day${H.streak===1?'':'s'} in a row.`);add(HSK.slice().sort((a,b)=>hXP(H,a.id)-hXP(H,b.id))[0].id,20)}}
  for(const b of HBD)if(!H.badges[b.id]&&b.ok(H)){H.badges[b.id]=hDay();msgs.push('New badge: '+b.n+'!')}
  /* keep about two months of days */
  const ks=Object.keys(H.days).sort();while(ks.length>70)delete H.days[ks.shift()]});
 if(msgs.length){hChime();hToast(msgs.join(' '),true)}else if(gain)hToast(`+${gain} ${HSK.find(s=>s.id===sk).n}`);
 return H}
/* the ring that shows a skill's level and how far it is to the next */
function hRing(s,H){const x=hXP(H,s.id),l=hLevel(x),a=HLV[l-1]||0,b=HLV[l]||a+600,p=Math.max(0,Math.min(1,(x-a)/(b-a))),R=26,C=2*Math.PI*R;
 return `<div class="lhsk" style="--k:${s.c}"><svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><circle cx="32" cy="32" r="${R}" class="lhrb"/><circle cx="32" cy="32" r="${R}" class="lhrf" stroke-dasharray="${(C*p).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 32 32)"/><text x="32" y="38" text-anchor="middle">${l}</text></svg>
 <b>${s.n}</b><span class="small">Level ${l}${l<HLV.length?` · ${b-x} XP to ${l+1}`:' · top level'}</span></div>`}
function hWeek(H){const d=new Date(),wd=(d.getDay()+6)%7,out=[];for(let i=0;i<7;i++){const x=new Date(d);x.setDate(d.getDate()-wd+i);const k=hDay(x),D=H.days[k];
  out.push(`<span class="lhwd${D&&D.done?' done':''}${k===hDay()?' today':''}" title="${['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][i]}${D&&D.done?': workout done':''}">${'MTWTFSS'[i]}</span>`)}return out.join('')}
const HICON={ear:'M9 18a6 6 0 1 1 12 0c0 3-2 4-3 5s-1 3-3 3',rhythm:'M8 6v14M8 20a3 3 0 1 1-3-3M16 4v12M16 16a3 3 0 1 1-3-3',read:'M4 8h20M4 12h20M4 16h20M4 20h20',
 tech:'M4 22l6-8 5 4 8-12',tone:'M3 14h4l3-7 4 14 3-7h6',inst:'M10 4v10M14 3v11M18 5v9M6 9v7c0 4 3 7 7 7s7-3 7-7v-2'};
const hIco=sk=>`<svg viewBox="0 0 28 28" width="22" height="22" aria-hidden="true"><path d="${HICON[sk]}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
function dHome(B){/* make and save the day's picks first, so every tool counts towards the same goals */
 hUp(h=>{hToday(h)});const H=hGet(),D=H.days[hDay()],id=curI(),g=curG();
 const done=D.done,nDone=D.g.filter((k,i)=>D.p[i]>=HG[k].need).length,streakAlive=H.last===hDay()||H.last===hYest(),st=streakAlive?H.streak:0;
 const nB=Object.keys(H.badges).length,tryNew=['echo','long','finger','sight','rhythm','ear','notes','shuffle','drone','speed'].find(t=>!H.used[t]);
 const TN={echo:'Echo',long:'Long notes',finger:'Fingering',sight:'Sight-reading',rhythm:'Rhythm',ear:'Ear training',notes:'Note reading',shuffle:'Scale shuffle',drone:'Drone',speed:'Speed builder'};
 B.innerHTML=`<div class="lhhero"><div class="lhhi"><h2>${done?'Workout done for today':'Today’s workout'}</h2>
  <p class="ltlead">${E(IN[id])}, ${E(LGN[g])}. ${done?'Nice work. Keep exploring the tools below, or come back tomorrow for a new set.':`Four short activities, about ten minutes in all. ${nDone} of 4 done.`}</p>
  <div class="ltrow">${gradeSel('ltghub',g)}</div></div>
  <div class="lhstreak" aria-label="${st} day streak"><svg viewBox="0 0 32 40" width="34" height="42" aria-hidden="true"><path d="M16 2c2 7 10 11 10 22a10 10 0 0 1-20 0c0-6 3-9 5-12 0 4 2 6 4 6-1-6 0-11 1-16z" class="lhfl${streakAlive&&st?' on':''}"/></svg>
  <div><b class="lhsn">${st}</b><span>day${st===1?'':'s'} in a row</span><span class="small">Best ${H.best||0}</span></div><div class="lhweek" aria-label="This week">${hWeek(H)}</div></div></div>
 <ol class="lhgoals">${D.g.map((k,i)=>{const G=HG[k],p=Math.min(D.p[i],G.need),ok=p>=G.need,s=HSK.find(x=>x.id===G.sk);
  return `<li class="lhgoal${ok?' done':''}" style="--k:${s.c}"><span class="lhgi">${ok?'<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 12l5 5 9-10" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>':hIco(G.sk)}</span>
  <div class="lhgt"><b>${E(G.t)}</b><div class="lhbar" role="progressbar" aria-valuemin="0" aria-valuemax="${G.need}" aria-valuenow="${p}"><i style="width:${Math.round(100*p/G.need)}%"></i></div><span class="small">${s.n} · ${p} of ${G.need}${G.mic?' · uses the microphone':''}</span></div>
  <button type="button" class="${ok?'':'primary'}" data-tool="${G.tool}">${ok?'Again':p?'Carry on':'Start'}</button></li>`}).join('')}</ol>
 ${done?'<p class="lhdone">All four done. Your streak is safe for today.</p>':''}
 <h3>Your skills on the ${E(IN[id].toLowerCase())}</h3><div class="lhskills">${HSK.map(s=>hRing(s,H)).join('')}</div>
 ${tryNew?`<p class="lhtry">Try something new: <button type="button" class="ltlink" data-tool="${tryNew}">${TN[tryNew]}</button></p>`:''}
 <h3>Badges <span class="small">${nB} of ${HBD.length}</span></h3><div class="lhbadges">${HBD.map(b=>{const got=H.badges[b.id];
  return `<div class="lhbadge${got?' got':''}" title="${E(b.d)}"><svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true"><path d="M20 3l5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2z" class="lhstar"/></svg><b>${E(b.n)}</b><span class="small">${E(b.d)}</span></div>`}).join('')}</div>
 <details class="ltdet"><summary>Settings for the hub</summary>
  <label class="lhchk"><input type="checkbox" id="lhmic"${H.mic!==false?' checked':''}> Include goals that use the microphone</label>
  <p class="small">Skills and levels are kept for each instrument, so a cellist who also plays guitar sees two sets. Progress is kept in this browser only.</p>
  <button type="button" data-lh="reset">Clear hub progress on this device</button></details>`}
/* ---------- the microphone, shared by Echo and Long notes ---------- */
const MC={on:false,stream:null,src:null,node:null,sink:null,en:null,cb:null,err:''};
async function mcOpen(cb){MC.cb=cb;if(MC.on)return true;const a=AC();if(!a){MC.err='This browser can’t play or hear sound from the page.';return false}
 try{if(a.state==='suspended')await a.resume()}catch(_){}
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){MC.err='This browser won’t give the page a microphone. Try Chrome, Edge, Firefox or Safari.';return false}
 try{if(typeof PR!=='undefined'&&PR.on&&typeof micOff==='function')micOff()}catch(_){}try{window.SCJam&&SCJam._t&&SCJam._t.MIC.on&&SCJam._t.micStop()}catch(_){}
 try{MC.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:1}})}
 catch(e){MC.err=e&&e.name==='NotAllowedError'?'Microphone access was declined. Allow it in the address bar, then try again.':e&&e.name==='NotFoundError'?'No microphone was found.':'The microphone couldn’t start.';return false}
 const I=inst,lo=Math.min(...I.open),hi=Math.max(...I.open)+I.maxOff,minHz=Listen.hz(lo-2)*.97,maxHz=Listen.hz(hi+3);
 MC.en=Listen.engine({rate:a.sampleRate/2,minHz,maxHz,yinWindow:minHz<55?2048:1024,lpHz:I.id==='guitar'?900:0,gate:Math.pow(10,-52/20),spec:false},{frame:f=>{try{MC.cb&&MC.cb(f)}catch(_){}}});
 MC.src=a.createMediaStreamSource(MC.stream);MC.sink=a.createGain();MC.sink.gain.value=0;MC.sink.connect(a.destination);
 const feed=(x,t)=>{if(MC.en)MC.en.push(x,t)};
 try{if(!a.audioWorklet||typeof TAP_SRC==='undefined')throw 0;if(!PR.tapOk){const u=URL.createObjectURL(new Blob([TAP_SRC],{type:'application/javascript'}));await a.audioWorklet.addModule(u);URL.revokeObjectURL(u);PR.tapOk=true}
  MC.node=new AudioWorkletNode(a,'sc-tap',{numberOfInputs:1,numberOfOutputs:1,channelCount:1,channelCountMode:'explicit'});MC.node.port.onmessage=ev=>feed(ev.data.x,ev.data.t)}
 catch(_){const sp=a.createScriptProcessor(2048,1,1);sp.onaudioprocess=ev=>{const c=ev.inputBuffer.getChannelData(0),y=new Float32Array(c.length>>1);for(let i=0;i<y.length;i++)y[i]=(c[2*i]+c[2*i+1])/2;feed(y,ev.playbackTime-c.length/a.sampleRate)};MC.node=sp}
 MC.src.connect(MC.node);MC.node.connect(MC.sink);MC.on=true;MC.err='';return true}
function mcClose(){try{MC.stream&&MC.stream.getTracks().forEach(t=>t.stop())}catch(_){}try{MC.src&&MC.src.disconnect();MC.node&&MC.node.disconnect();MC.sink&&MC.sink.disconnect()}catch(_){}
 if(MC.node&&MC.node.port)MC.node.port.onmessage=null;Object.assign(MC,{on:false,stream:null,src:null,node:null,sink:null,en:null,cb:null})}
/* sounding MIDI to the name the student reads (written pitch for sax and trumpet), with or without the octave */
const pcName=(m,id)=>{const w=Math.round(m)+WT(id||curI());return NN[((w%12)+12)%12]};
const octName=(m,id)=>{id=id||curI();const w=Math.round(m)+WT(id)+WRITTEN(id);return NN[((w%12)+12)%12]+(Math.floor(w/12)-1)};
/* turn pitch frames into notes: a run of voiced frames near one pitch, at least 0.1 s long */
function segNotes(fr){const out=[];let cur=null;const close=()=>{if(cur&&cur.t1-cur.t0>=.1){const s=cur.ms.slice().sort((a,b)=>a-b),med=s[s.length>>1];out.push({m:Math.round(med),f:med,t0:cur.t0,t1:cur.t1,n:s.length})}cur=null};
 for(const f of fr){if(!f.voiced||f.m==null){if(cur&&f.time-cur.t1>.09)close();continue}
  if(cur&&Math.abs(f.m-cur.ref)<.6&&f.time-cur.t1<.12){cur.ms.push(f.m);cur.t1=f.time;if(cur.ms.length<=4)cur.ref=cur.ms.reduce((a,b)=>a+b,0)/cur.ms.length}
  else{close();cur={ms:[f.m],ref:f.m,t0:f.time,t1:f.time}}}
 close();
 /* a wobble at the start of a note can split it: merge neighbours that round to the same note */
 const M=[];for(const n of out){const p=M[M.length-1];if(p&&p.m===n.m&&n.t0-p.t1<.15){p.t1=n.t1;p.f=(p.f*p.n+n.f*n.n)/(p.n+n.n);p.n+=n.n}else M.push(Object.assign({},n))}return M}
/* ---------- Echo: hear a phrase, play it back ---------- */
const EC={q:null,st:'idle',frames:[],heard:[],res:null,tries:0,t0:0,timer:0,live:null,show1:false};
const ECN={prelim:3,g1:3,g2:4,g3:4,g4:5,g5:5,g6:6,g7:6,g8:7},ECT={prelim:.75,g1:.7,g2:.65,g3:.6,g4:.55,g5:.5,g6:.5,g7:.45,g8:.45};
function echoMake(id,g){const n=ECN[g],K=KEYS[id][g],T=WT(id),I=INST[id],lo=Math.min(...I.open)+(I.wind?3:0),hi=Math.max(...I.open)+(I.bowed?7:I.wind?Math.min(I.maxOff,20):5),mid=earMid();
 for(let tries=0;;tries++){const major=GI(g)<1||Math.random()<.65,tn=rnd(K[major?0:1].split(' ')),pc=pcOf(tn),iv=major?MAJ:(GI(g)>=3?HMIN:NMIN);
  const r0=mid-7+((pc-T-(mid-7))%12+12)%12;
  const steps=GI(g)<=1?[1,-1,1,-1,1]:GI(g)<=3?[1,-1,2,-2,1,-1]:[1,-1,2,-2,3,-3,4,-4,1,-1],span=GI(g)<=1?[0,4]:GI(g)<=3?[-2,7]:[-3,9];
  const degs=[0];let s=0;for(let i=1;i<n;i++){let st=rnd(steps);if(s+st<span[0]||s+st>span[1])st=-st;if(s+st<span[0]||s+st>span[1])st=st>0?-1:1;s+=st;degs.push(s)}
  if(GI(g)>=2&&Math.random()<.6&&degs[n-2]!==0&&Math.abs(degs[n-2])<=2)degs[n-1]=0; /* often end on the home note */
  const at=root=>degs.map(d=>root+iv[((d%7)+7)%7]+12*Math.floor(d/7));
  /* the octave that keeps the tune on the instrument, nearest its comfortable middle */
  const fit=[r0,r0-12,r0+12,r0-24,r0+24].map(r=>({r,ms:at(r)})).filter(o=>Math.min(...o.ms)>=lo&&Math.max(...o.ms)<=hi).sort((a,b)=>Math.abs(a.ms.reduce((p,q)=>p+q,0)/n-mid)-Math.abs(b.ms.reduce((p,q)=>p+q,0)/n-mid))[0];
  if(!fit&&tries<40)continue;const root=fit?fit.r:r0,ms=fit?fit.ms:at(r0).map(m=>Math.max(lo,Math.min(hi,m)));
  const tL='CDEFGAB'.indexOf(tn[0]),names=degs.map((d,i)=>{const nm=degName(ms[i]+T,tL+d);return nm.step+(['𝄫','♭','','♯','𝄪'][nm.alt+2]||'')});
  return{ms,degs,root,iv,major,tn,names,g,id,beat:ECT[g]}}}
function echoPlay(){const a=AC(),q=EC.q;if(!a||!q)return;const t=a.currentTime+.1,r=q.root,third=q.major?4:3;
 [0,third,7].forEach(v=>tone(r+v,t,.9,.18));q.ms.forEach((m,i)=>tone(m,t+1.2+i*q.beat,q.beat*.92));EC.tries++;return 1.2+q.ms.length*q.beat}
function echoNew(){const id=curI(),g=curG();EC.q=echoMake(id,g);EC.res=null;EC.heard=[];EC.tries=0;EC.show1=false;EC.st='idle';const d=echoPlay();drawBody(true)}
function echoCompare(q,heard){const per=q.ms.map((m,i)=>{const h=heard[i];if(!h)return{k:'miss'};const c=Math.round((h.f-m)*100);
  return h.m===m?{k:'ok',h:h.m,c}:((h.m-m)%12===0)?{k:'oct',h:h.m,c:Math.round((h.f-h.m)*100)}:{k:'no',h:h.m}});
 const ok=per.filter(p=>p.k==='ok').length,oc=per.filter(p=>p.k==='oct').length,extra=Math.max(0,heard.length-q.ms.length);
 const score=Math.max(0,(ok+.5*oc)/q.ms.length-(extra>1?.1:0));return{per,ok,oc,extra,score}}
async function echoListen(){if(!EC.q)echoNew();EC.frames=[];EC.res=null;EC.st='start';drawBody(true);
 const ok=await mcOpen(f=>{EC.frames.push({time:f.time,voiced:f.voiced&&f.clarity>.65,m:f.m,rms:f.rms});EC.live=f.voiced&&f.clarity>.65?f.m:EC.live&&f.time-(EC.lastV||0)<.3?EC.live:null;if(f.voiced&&f.clarity>.65)EC.lastV=f.time});
 if(!ok){EC.st='idle';say(MC.err,1);drawBody(true);return}
 EC.st='listen';EC.t0=performance.now();drawBody(true);clearInterval(EC.timer);
 EC.timer=setInterval(()=>{if(EC.st!=='listen'){clearInterval(EC.timer);return}const H=segNotes(EC.frames),n=EC.q.ms.length,el=L$('lhecl'),wait=performance.now()-EC.t0;
  if(el){el.textContent=EC.live!=null?pcName(EC.live):'–';const c=L$('lheccount');if(c)c.textContent=`${Math.min(H.length,n)} of ${n} notes heard`}
  const quiet=EC.frames.length&&(EC.frames[EC.frames.length-1].time-(EC.lastV||0))>.7;
  if((H.length>=n&&quiet)||wait>(n*1.6+6)*1000)echoStop()},150)}
function echoStop(){clearInterval(EC.timer);if(EC.st!=='listen'&&EC.st!=='start')return;mcClose();EC.heard=segNotes(EC.frames);EC.res=echoCompare(EC.q,EC.heard);EC.st='done';
 hubEv('echo',{score:EC.res.score});drawBody(true)}
function dEcho(B){const id=curI(),g=curG();if(EC.q&&(EC.q.id!==id||EC.q.g!==g)&&EC.st!=='listen'){EC.q=null;EC.res=null;EC.st='idle'}const q=EC.q,r=EC.res;
 B.innerHTML=`<h2>Echo</h2><p class="ltlead">The coach plays a short tune on the ${E(IN[id].toLowerCase())} sound. Play it back into the microphone. Finding tunes by ear joins up what you hear with where the notes are on your instrument.</p>
 <div class="ltrow">${gradeSel('ltgec',g)}<button type="button" class="${q?'':'primary'}" data-lh="ecnew">${q?'New tune':'Play me a tune'}</button>${q?`<button type="button" data-lh="ecplay"${EC.st==='listen'?' disabled':''}>▶ Hear it again</button>`:''}
 ${q&&EC.st!=='listen'?`<button type="button" class="primary" data-lh="eclisten">🎤 My turn</button>`:''}${EC.st==='listen'?`<button type="button" class="primary" data-lh="ecstop">I’ve finished</button>`:''}</div>
 ${q?`<p class="small">${q.ms.length} notes in ${E(q.tn)} ${q.major?'major':'minor'}${isW(id)?' (written key)':''}. It starts with the key chord, then the tune. ${EC.show1||r?`The first note is <b>${E(q.names[0])}</b>.`:`<button type="button" class="ltlink" data-lh="ec1">Show me the first note</button>`}</p>`:''}
 ${EC.st==='listen'||EC.st==='start'?`<div class="lhlisten" aria-live="polite"><span class="lhmic"></span><div><span class="small">Hearing</span><b class="ltbig" id="lhecl">–</b><span class="small" id="lheccount">0 of ${q.ms.length} notes heard</span></div></div>`:''}
 ${r?`<div class="lhecres">${q.ms.map((m,i)=>{const p=r.per[i];return `<div class="lhen ${p.k}"><b>${E(q.names[i])}</b><span>${p.k==='ok'?'✓':p.k==='oct'?'octave':p.k==='miss'?'not heard':E(pcName(p.h))}</span></div>`}).join('')}</div>
  <p class="ltbig ${r.score>=.8?'ltok':'ltno'}" aria-live="assertive">${r.score>=1?'Perfect!':r.score>=.8?'Very close!':r.ok+r.oc?`${r.ok} of ${q.ms.length} notes right.`:'Let’s try that again.'}</p>
  <p class="small">${echoAdvice(q,r)}</p>`:''}
 <details class="ltdet"><summary>How to get good at this</summary><ul class="ltlist"><li>Sing the tune quietly first. If you can sing it, you can find it.</li><li>Find the first note, then work out whether each next note goes up or down, by a step or a jump.</li><li>The key chord at the start tells you where home is. Many tunes end there.</li>${id==='guitar'||id==='bass'?'<li>The microphone works best with single notes, let each one ring and stop the string before the next.</li>':''}</ul></details>`}
function echoAdvice(q,r){if(r.score>=1)return'Ready for a longer tune? Try the next level up.';
 if(r.per.some(p=>p.k==='oct'))return'Some notes were right but in another octave. Listen for how high or low the tune sits, and start in the same place.';
 if(r.per.filter(p=>p.k==='miss').length>q.ms.length/2)return'The coach heard only some notes. Play a little louder and let each note last, or move closer to the microphone.';
 const first=r.per[0];if(first&&first.k==='no')return'The first note was different, so the rest moved with it. Show the first note, then find the others from it.';
 const cs=r.per.filter(p=>p.k==='ok'&&p.c!=null).map(p=>p.c);if(cs.length&&Math.abs(cs.reduce((a,b)=>a+b,0)/cs.length)>18)return'The notes were right but a little '+(cs.reduce((a,b)=>a+b,0)>0?'sharp':'flat')+'. Check your tuning with the tuner or the drone.';
 return'Hear it again and focus on the notes that were different: do they go up or down?'}
/* ---------- Long notes: hold a note, keep pitch and sound steady ---------- */
const LN={mode:'steady',st:'idle',frames:[],res:null,target:null,t0:0,timer:0,best:{}};
const LNG={prelim:4,g1:5,g2:6,g3:8,g4:10,g5:12,g6:14,g7:16,g8:20};
const lnGoal=(id,g)=>id==='guitar'?Math.min(5,Math.max(3,LNG[g]/3)):LNG[g];
const lnTol=()=>{try{return LV[$('plevel').value].c}catch(_){return 35}};
async function lnStart(){LN.frames=[];LN.res=null;LN.target=null;LN.st='start';drawBody(true);
 const ok=await mcOpen(f=>{if(LN.st!=='listen')return;LN.frames.push({time:f.time,voiced:f.voiced&&f.clarity>.6,m:f.m,rms:f.rms});lnDraw()});
 if(!ok){LN.st='idle';say(MC.err,1);drawBody(true);return}LN.st='listen';LN.t0=performance.now();drawBody(true);lnDraw();clearInterval(LN.timer);
 LN.timer=setInterval(()=>{if(LN.st!=='listen'){clearInterval(LN.timer);return}const F=LN.frames,v=F.filter(x=>x.voiced),now=F.length?F[F.length-1].time:0,w=performance.now()-LN.t0;
  if(v.length>8&&now-v[v.length-1].time>.45)lnStop();else if(w>40000||(!v.length&&w>12000))lnStop()},120)}
/* analyse a held note: from the first steady pitch to where the sound stops */
function lnAnalyse(F,mode,id,tol){const v=F.filter(x=>x.voiced);if(v.length<6)return null;
 const s=v.map(x=>x.m).slice(0,Math.min(12,v.length)).sort((a,b)=>a-b),target=Math.round(s[s.length>>1]);
 const on=v.filter(x=>Math.abs(x.m-target)<.7);if(on.length<6)return null;const t0=on[0].time,t1=on[on.length-1].time,secs=t1-t0;
 /* leave out the attack and the release (the first and last fifth of a second) */
 const mid=on.filter(x=>x.time>t0+.2&&x.time<t1-.2),use=mid.length>=5?mid:on;
 const cents=use.map(x=>(x.m-target)*100),mean=cents.reduce((a,b)=>a+b,0)/cents.length,sd=Math.sqrt(cents.reduce((a,c)=>a+(c-mean)*(c-mean),0)/cents.length);
 const db=use.map(x=>20*Math.log10(Math.max(1e-6,x.rms))),dm=db.reduce((a,b)=>a+b,0)/db.length;
 /* steady: how far the loudness wanders around a straight line through it (a slow fade on a plucked note is allowed) */
 const n=db.length,ts=use.map(x=>x.time-t0),tm=ts.reduce((a,b)=>a+b,0)/n,sl=ts.reduce((a,t,i)=>a+(t-tm)*(db[i]-dm),0)/Math.max(1e-9,ts.reduce((a,t)=>a+(t-tm)*(t-tm),0));
 const lsd=Math.sqrt(db.reduce((a,d,i)=>{const e=d-(dm+sl*(ts[i]-tm));return a+e*e},0)/n),flatSd=Math.sqrt(db.reduce((a,d)=>a+(d-dm)*(d-dm),0)/n);
 /* swell: louder to the middle, softer to the end */
 let swell=0;if(mode==='swell'){const h=Math.floor(n/2),a=db.slice(0,Math.max(1,Math.floor(n*.2))),m=db.slice(Math.floor(n*.4),Math.max(Math.floor(n*.4)+1,Math.floor(n*.6))),e=db.slice(Math.floor(n*.8));
  const av=x=>x.reduce((p,q)=>p+q,0)/x.length;swell=Math.min(av(m)-av(a),av(m)-av(e))}
 const drift=(()=>{const k=Math.max(2,Math.floor(cents.length/4)),a=cents.slice(0,k),b=cents.slice(-k);return b.reduce((p,q)=>p+q,0)/k-a.reduce((p,q)=>p+q,0)/k})();
 const goal=lnGoal(id,curG()),pT=tol/2.5,lT=id==='guitar'?99:tol>=49?4.5:tol>=35?3.5:3;
 const s1=secs>=goal,s2=sd<=pT&&Math.abs(mean)<=tol,s3=mode==='swell'?swell>=6:(id==='guitar'?true:lsd<=lT&&flatSd<=lT*1.8);
 const score=Math.round(100*(Math.min(1,secs/goal)*.35+Math.max(0,1-sd/(pT*2))*.35+(mode==='swell'?Math.max(0,Math.min(1,swell/8)):id==='guitar'?1:Math.max(0,1-lsd/(lT*2)))*.3));
 return{target,secs,mean,sd,lsd,swell,drift,goal,stars:[s1,s2,s3].filter(Boolean).length,s1,s2,s3,score,t0,t1}}
function lnStop(){clearInterval(LN.timer);if(LN.st!=='listen'&&LN.st!=='start')return;mcClose();const id=curI();LN.res=lnAnalyse(LN.frames,LN.mode,id,lnTol());LN.st='done';
 if(LN.res){ST.up(v=>{v.ln=v.ln||{};const k=id+'-'+curG(),o=v.ln[k]||{n:0,best:0};o.n++;o.best=Math.max(o.best,LN.res.score);v.ln[k]=o});hubEv('long',{score:LN.res.score,stars:LN.res.stars,secs:LN.res.secs})}
 drawBody(true);lnDraw()}
function lnDraw(){const cv=L$('lhlncv');if(!cv)return;let x;try{x=cv.getContext('2d')}catch(_){return}if(!x||!x.fillRect)return;
 const W=cv.width,Hh=cv.height,F=LN.frames,v=F.filter(f=>f.voiced),cs=getComputedStyle(cv),ink=cs.color||'#222';x.clearRect(0,0,W,Hh);
 const goal=lnGoal(curI(),curG()),span=Math.max(goal+2,v.length?(v[v.length-1].time-v[0].time)+1:0),t0=v.length?v[0].time:0,px=t=>8+(t-t0)/span*(W-16);
 x.globalAlpha=.25;x.strokeStyle=ink;x.beginPath();x.moveTo(8,Hh*.35);x.lineTo(W-8,Hh*.35);x.stroke();x.globalAlpha=.12;x.fillStyle=ink;const tol=lnTol(),cy=c=>Hh*.35-c/60*(Hh*.3);
 x.fillRect(8,cy(tol/2),W-16,cy(-tol/2)-cy(tol/2));x.globalAlpha=.35;x.beginPath();x.moveTo(px(t0+goal),4);x.lineTo(px(t0+goal),Hh-4);x.stroke();x.globalAlpha=1;
 if(!v.length)return;const s=v.slice(0,12).map(f=>f.m).sort((a,b)=>a-b),tg=Math.round(s[s.length>>1]);
 x.lineWidth=2.5;x.strokeStyle='#e0603a';x.beginPath();v.forEach((f,i)=>{const c=Math.max(-60,Math.min(60,(f.m-tg)*100));i?x.lineTo(px(f.time),cy(c)):x.moveTo(px(f.time),cy(c))});x.stroke();
 x.lineWidth=2;x.strokeStyle=ink;x.globalAlpha=.6;x.beginPath();v.forEach((f,i)=>{const d=Math.max(-70,20*Math.log10(Math.max(1e-6,f.rms))),y=Hh-6-(d+70)/60*(Hh*.3);i?x.lineTo(px(f.time),y):x.moveTo(px(f.time),y)});x.stroke();x.globalAlpha=1;
 x.fillStyle=ink;x.font='12px Inter,system-ui,sans-serif';x.fillText(pcName(tg)+'  pitch',10,14);x.fillText('loudness',10,Hh-8)}
function lnAdvice(r,id){const t=[],W=isW(id),bow=INST[id]&&INST[id].bowed;
 if(!r.s1)t.push(W?'Take a full, low breath before you start and let the air out slowly and evenly.':bow?'Use a slower bow so it lasts: plan to reach the tip just as you reach the goal.':'Let the note ring: press the string down firmly just behind the fret and don’t lift until the end.');
 if(Math.abs(r.drift)>12)t.push(r.drift<0?(W?'The pitch sank towards the end: keep the air support steady as you run out of breath.':bow?'The pitch sank towards the end: keep the finger firm and the bow weight even.':'The pitch fell as the note faded.'):(W?'The pitch rose during the note: relax the lips and don’t bite.':'The pitch rose during the note: check the finger isn’t creeping.'));
 else if(Math.abs(r.mean)>lnTol())t.push(`The note sat ${Math.round(Math.abs(r.mean))} cents ${r.mean>0?'sharp':'flat'}. Check it with the drone or the tuner.`);
 if(!r.s2&&Math.abs(r.drift)<=12&&Math.abs(r.mean)<=lnTol())t.push('The pitch wobbled. Keep everything still: '+(W?'steady air and a still mouth.':'a relaxed hand and a steady finger.'));
 if(!r.s3&&LN.mode==='swell')t.push('Make the swell bigger: start soft, grow to the middle of the note, then fade away.');
 else if(!r.s3&&id!=='guitar')t.push(W?'The sound got louder and softer: blow a steady stream, like blowing through a straw.':'The sound got louder and softer: keep the bow speed and contact point the same all the way.');
 return t.length?t.join(' '):'Three stars. Try the swell, or a note at the top of your range.'}
function dLong(B){const id=curI(),g=curG();if(LN.res&&LN.rk!==id+g){LN.res=null;LN.st='idle'}LN.rk=id+g;const r=LN.res,goal=lnGoal(id,g),best=((ST.get().ln||{})[id+'-'+g]||{}).best;
 B.innerHTML=`<h2>Long notes</h2><p class="ltlead">Play one note and hold it${id==='guitar'?' while it rings':''} for ${Math.round(goal)} seconds. The microphone draws your pitch (the coloured line) and loudness (the grey line). ${isW(id)?'Long notes build breath support and a steady, centred sound.':INST[id]&&INST[id].bowed?'Long bows build a steady, even sound and a straight bow.':'Long notes show how cleanly each note rings.'}</p>
 <div class="ltrow">${gradeSel('ltgln',g)}${id!=='guitar'&&GI(g)>=3?`<div class="seg" role="group" aria-label="Kind of long note">${[['steady','Steady'],['swell','Swell (soft, loud, soft)']].map(([v,n])=>`<button type="button" data-lhm="${v}" aria-pressed="${LN.mode===v}">${n}</button>`).join('')}</div>`:''}
 ${LN.st==='listen'?'<button type="button" class="primary" data-lh="lnstop">Finished</button>':`<button type="button" class="primary" data-lh="lngo">🎤 ${r?'Again':'Start'}</button>`}</div>
 ${LN.st==='listen'?'<p class="ltbig" aria-live="polite">Listening: play your note now and hold it.</p>':''}
 <canvas id="lhlncv" class="lhcv" width="560" height="180" aria-label="Pitch and loudness graph"></canvas>
 ${r?`<p class="ltbig" aria-live="assertive"><span class="lhstars" aria-label="${r.stars} of 3 stars">${'★'.repeat(r.stars)}${'☆'.repeat(3-r.stars)}</span> ${E(pcName(r.target))} for ${r.secs.toFixed(1)} s</p>
  <ul class="ltlist lhcheck"><li class="${r.s1?'ok':''}">Length: ${r.secs.toFixed(1)} of ${Math.round(goal)} seconds</li><li class="${r.s2?'ok':''}">Pitch: ${Math.abs(Math.round(r.mean))?`${Math.abs(Math.round(r.mean))} cents ${r.mean>0?'sharp':'flat'}`:'centred'}, wobble ${Math.round(r.sd)} cents</li>
  <li class="${r.s3?'ok':''}">${LN.mode==='swell'?`Swell: ${Math.round(r.swell)} dB louder in the middle`:id==='guitar'?'Loudness: a plucked note fades, so this isn’t marked':`Loudness: varied by ${r.lsd.toFixed(1)} dB`}</li></ul>
  <p class="small">${lnAdvice(r,id)}</p>`:LN.st==='done'?'<p class="ltwarn">The coach didn’t hear a clear, held note. Play a little louder or closer to the microphone, and hold one pitch.</p>':''}
 ${best!=null?`<p class="small">Best score at this level: ${best}.</p>`:''}`;lnDraw()}
/* ---------- Fingering: which string and finger, which valves, which keys ---------- */
const FG={q:null,sel:{},ans:null,sess:{n:0,ok:0}};
/* first position (and half position on double bass): fingers for each number of semitones above the open string */
const FPOS={violin:{0:['0'],1:['1'],2:['1'],3:['2'],4:['2'],5:['3'],6:['3','4'],7:['4']},cello:{0:['0'],1:['1'],2:['1'],3:['2'],4:['3'],5:['4']},
 bass:{0:['0'],1:['1'],2:['1','2'],3:['2','4'],4:['4']},guitar:{0:['0'],1:['1'],2:['2'],3:['3'],4:['4']}};FPOS.viola=FPOS.violin;
const TPO=['0','1','2','12','23','13','123'],TPN={'0':'Open','1':'1','2':'2','12':'1 + 2','23':'2 + 3','13':'1 + 3','123':'1 + 2 + 3'};
function fgPairs(m,id){const I=INST[id],F=FPOS[id],R=[];if(!F)return R;I.open.forEach((o,i)=>{const off=m-o;(F[off]||[]).forEach(f=>R.push(i+':'+f))});return R}
function fgNew(){const id=curI(),g=curG();let P=nrPool(id,g),q=null;
 if(id==='trumpet'){const tv=w=>{try{const f=windFing(w);return f&&f.v!=null?f.v:null}catch(_){return null}};P=P.filter(w=>tv(w)!=null);const w=rnd(P);q={k:'tp',w,m:w,v:tv(w)}}
 else if(id==='altosax'){P=P.filter(w=>saxKeys(w));const w=rnd(P),key=saxKeys(w).join(' ');
  const near=[1,-1,2,-2,3,-3,5,-5,12,-12].map(d=>w+d).filter(x=>saxKeys(x)&&saxKeys(x).join(' ')!==key);const ds=[];for(const x of near.sort(()=>Math.random()-.5)){if(ds.length>=2)break;if(!ds.some(y=>saxKeys(y).join(' ')===saxKeys(x).join(' ')))ds.push(x)}
  const opts=[w].concat(ds).sort(()=>Math.random()-.5);q={k:'sx',w,m:w,opts}}
 else{P=P.filter(m=>fgPairs(m,id).length);const m=rnd(P);q={k:'st',m,w:m+WRITTEN(id),pairs:fgPairs(m,id)}}
 if(FG.q&&P.length>1&&q.m===FG.q.m)return fgNew();
 const sp=Math.random()<.5?1:-1;q.n=spell(q.m,sp);q.id=id;q.g=g;FG.q=q;FG.sel={};FG.ans=null;drawBody(true)}
function fgAnswer(v){const q=FG.q;if(!q||FG.ans)return;let ok;if(q.k==='tp')ok=v===q.v;else if(q.k==='sx')ok=+v===q.w;
 else{if(v.s!=null)FG.sel.s=v.s;if(v.f!=null)FG.sel.f=v.f;if(FG.sel.s==null||FG.sel.f==null){drawBody(true);return}ok=q.pairs.includes(FG.sel.s+':'+FG.sel.f);v=FG.sel.s+':'+FG.sel.f}
 FG.ans={ok,v};FG.sess.n++;if(ok)FG.sess.ok++;ST.up(S=>{S.fg=S.fg||{};const k=curI()+'-'+curG(),o=S.fg[k]=S.fg[k]||{n:0,ok:0};o.n++;if(ok)o.ok++});hubEv('finger',ok);drawBody(true)}
function fgDraw(){const box=L$('lhfgsvg'),q=FG.q;if(!box||!q)return;const id=curI(),w=q.w,n=q.n,oc=Math.floor((w-(n.alt||0))/12)-1,key=n.step.toLowerCase()+(n.alt>0?'#':n.alt<0?'b':'')+'/'+oc;
 if(!vfDraw(box,{clef:clefOf(id),oct8:id==='guitar',notes:[{keys:[key],d:4,acc:n.alt>0?'#':n.alt<0?'b':null,center:true}],w:220,h:150,beam:false}))box.textContent=`(Notation can’t be drawn here. The note is ${fgNm(q)}.)`}
const fgNm=q=>q.n.step+(q.n.alt>0?'♯':q.n.alt<0?'♭':'')+(Math.floor((q.w-(q.n.alt||0))/12)-1);
const fgChart=f=>{try{return windChart(f).split('<div class="wleg"')[0]}catch(_){return''}};
function dFinger(B){const id=curI(),g=curG();if(FG.q&&(FG.q.id!==id||FG.q.g!==g)){FG.q=null;FG.ans=null;FG.sel={}}const q=FG.q,a=FG.ans,I=INST[id],S=((ST.get().fg||{})[id+'-'+g])||null;
 const how=id==='trumpet'?'which valves you press':id==='altosax'?'which key chart plays the note':id==='guitar'?'the string and fret in open position (the finger matches the fret)':id==='bass'?'the string and finger in half or first position':'the string and finger in first position';
 let ans='';if(q){if(q.k==='tp')ans=`<div class="ltans">${TPO.map(v=>`<button type="button" data-lhf="${v}" class="${a?(v===q.v?'ok':a.v===v?'no':''):''}">${TPN[v]}</button>`).join('')}</div>`;
  else if(q.k==='sx')ans=`<div class="ltans lhsx">${q.opts.map((w,i)=>`<button type="button" data-lhf="${w}" aria-label="Chart ${i+1}" class="${a?(w===q.w?'ok':+a.v===w?'no':''):''}">${fgChart({keys:saxKeys(w)})}</button>`).join('')}</div>`;
  else{const fl=id==='guitar'?['Open','Fret 1','Fret 2','Fret 3','Fret 4']:['Open','1','2','3','4'],sel=FG.sel,okS=a?new Set(q.pairs.map(p=>p.split(':')[0])):null;
   ans=`<p class="small">String</p><div class="ltans">${I.str.map((s,i)=>({s,i})).reverse().map(({s,i})=>`<button type="button" data-lhs="${i}" aria-pressed="${sel.s===String(i)}" class="${a&&okS.has(String(i))?'ok':''}">${E(s)}</button>`).join('')}</div>
   <p class="small">${id==='guitar'?'Fret':'Finger'}</p><div class="ltans">${fl.map((n,f)=>`<button type="button" data-lhg="${f}" aria-pressed="${sel.f===String(f)}">${n}</button>`).join('')}</div>`}}
 const right=q?(q.k==='tp'?TPN[q.v]+(q.v==='0'?'':' down'):q.k==='sx'?(()=>{try{return windWords({keys:saxKeys(q.w)})}catch(_){return''}})():q.pairs.map(p=>{const[s,f]=p.split(':');return `${I.str[s]} string, ${f==='0'?'open':(id==='guitar'?'fret '+f:'finger '+f)}`}).join(' or ')):'';
 B.innerHTML=`<h2>Fingering</h2><p class="ltlead">Read the note, then choose ${how}. Knowing where each note lives on your instrument makes reading new music much faster.</p>
 <div class="ltrow">${gradeSel('ltgfg',g)}<button type="button" class="primary" data-lh="fgnew">${q?'Next note':'Start'}</button>${FG.sess.n?`<span class="small">This session: ${FG.sess.ok} of ${FG.sess.n}</span>`:''}</div>
 ${q?`<div class="ltsvg ltnote" id="lhfgsvg" aria-label="A note on the stave"></div>${ans}
 ${a?`<p class="ltbig ${a.ok?'ltok':'ltno'}" aria-live="assertive">${a.ok?'Yes!':'Not quite.'} ${E(fgNm(q))}: ${E(right)}.</p>${q.k==='sx'&&!a.ok?`<div class="lhsxa">${fgChart({keys:saxKeys(q.w)})}</div>`:''}`:''}`:''}
 <p class="small">${S?`All-time at this level: ${S.ok} of ${S.n} right. `:''}${isW(id)?'Notes are in written pitch. ':''}${id==='violin'||id==='viola'?'Low and high finger positions both count (for example, a low or high 2nd finger).':''}</p>`;fgDraw()}
/* ---------- XP from the tools that were already here ---------- */
{const _ea=earAnswer;earAnswer=function(v){const was=EA.ans;_ea(v);if(!was&&EA.ans)hubEv('ear',EA.ans.ok?1:0)};
 const _nr=nrAnswer;nrAnswer=function(v){const was=NR.ans;_nr(v);if(!was&&NR.ans)hubEv('read',NR.ans.ok?1:0)};
 const _rs=rhScore;rhScore=function(){_rs();if(RH.res&&RH.res.n)hubEv('rhythm',Math.round(100*RH.res.ok/RH.res.n))};
 const _sl=srLoad;srLoad=function(){const was=SR.ex;_sl();if(SR.ex&&SR.ex!==was)hubEv('sight')};
 const _ss=ssNext;ssNext=function(){_ss();hubEv('scale')};
 let dT=0;const _de=droneStart;droneStart=function(){_de();if(DR.on&&Date.now()-dT>60000){dT=Date.now();hubEv('drone')}};
 const _sb=sbEnd;sbEnd=function(t){const fin=typeof t==='string'&&/finished/.test(t);_sb(t);if(fin)hubEv('speed')}}
/* the hub's own buttons */
document.addEventListener('click',e=>{const t=e.target.closest('#ltpanel [data-lh],#ltpanel [data-lhf],#ltpanel [data-lhs],#ltpanel [data-lhg],#ltpanel [data-lhm]');if(!t||t.disabled)return;const d=t.dataset;
 if(d.lhm){LN.mode=d.lhm;LN.res=null;LN.st='idle';drawBody(true);return}
 if(d.lhf!=null){fgAnswer(d.lhf);return}if(d.lhs!=null){fgAnswer({s:d.lhs});return}if(d.lhg!=null){fgAnswer({f:d.lhg});return}
 ({ecnew:echoNew,ecplay:()=>{echoPlay()},eclisten:echoListen,ecstop:echoStop,ec1:()=>{EC.show1=true;drawBody(true)},lngo:lnStart,lnstop:lnStop,fgnew:fgNew,
  reset:()=>{if(confirm('Clear the hub’s streak, levels and badges on this device?')){ST.up(v=>{delete v.hub});drawBody(true)}}}[d.lh]||(()=>{}))()});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='lhmic'&&t.closest('#ltpanel')){hUp(H=>{H.mic=t.checked;const D=H.days[hDay()];if(D&&!D.done&&!D.p.some(x=>x>0))delete H.days[hDay()]});drawBody(true)}});
/* leaving Echo or Long notes, or closing the panel, turns the microphone off */
function mcStopAll(){clearInterval(EC.timer);clearInterval(LN.timer);if(EC.st==='listen'||EC.st==='start')EC.st='idle';if(LN.st==='listen'||LN.st==='start')LN.st='idle';mcClose()}
{const _db=drawBody;drawBody=function(k){if(MC.on&&!['echo','long'].includes(LT.t))mcStopAll();_db(k)};
 const _cl=close;close=function(){if(MC.on)mcStopAll();_cl()}}
document.head.insertAdjacentHTML('beforeend',`<style>
#ltpanel .lthome{font-weight:600}
.lhhero{display:flex;flex-wrap:wrap;gap:12px 24px;align-items:flex-start;justify-content:space-between;margin:4px 0 8px}.lhhi{flex:1 1 300px}
.lhstreak{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;border:1px solid var(--line);border-radius:12px;padding:10px 14px;background:var(--bg);max-width:340px}
.lhstreak>div{display:flex;flex-direction:column;line-height:1.2}.lhsn{font:700 28px/1 Inter,system-ui,sans-serif;color:var(--ink)}
.lhfl{fill:var(--line)}.lhfl.on{fill:light-dark(#e0603a,#ff8a5c)}
.lhweek{display:flex;gap:4px;flex-basis:100%}.lhwd{width:26px;height:26px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font:600 11px Inter,system-ui,sans-serif;border:1px solid var(--line);color:var(--mute)}
.lhwd.done{background:light-dark(#e0603a,#ff8a5c);border-color:transparent;color:#fff}.lhwd.today{outline:2px solid var(--ink);outline-offset:1px}
.lhgoals{list-style:none;padding:0;margin:8px 0;display:grid;gap:8px;max-width:760px}
.lhgoal{display:flex;align-items:center;gap:12px;border:1px solid var(--line);border-left:5px solid var(--k);border-radius:10px;padding:8px 10px;background:var(--bg)}
.lhgi{flex:none;width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:var(--k);background:color-mix(in srgb,var(--k) 14%,transparent)}
.lhgoal.done .lhgi{background:var(--k);color:var(--card)}.lhgt{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
.lhbar{height:8px;border-radius:4px;background:var(--line);overflow:hidden}.lhbar i{display:block;height:100%;background:var(--k);border-radius:4px;transition:width .4s}
.lhgoal button{flex:none}.lhdone{font-weight:600;color:light-dark(#2b7a3d,#7fc98f)}
.lhskills{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;max-width:760px}
.lhsk{display:grid;grid-template-columns:64px 1fr;grid-template-rows:auto auto;align-items:center;column-gap:8px;border:1px solid var(--line);border-radius:10px;padding:6px 8px}
.lhsk svg{grid-row:span 2}.lhsk b{align-self:end}.lhsk .small{align-self:start}
.lhrb{fill:none;stroke:var(--line);stroke-width:7}.lhrf{fill:none;stroke:var(--k);stroke-width:7;stroke-linecap:round}.lhsk text{font:700 18px Inter,system-ui,sans-serif;fill:var(--k)}
.lhbadges{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;max-width:760px}
.lhbadge{display:grid;grid-template-columns:40px 1fr;column-gap:8px;align-items:center;border:1px dashed var(--line);border-radius:10px;padding:6px 8px;opacity:.55}
.lhbadge svg{grid-row:span 2}.lhbadge .small{line-height:1.25}.lhstar{fill:var(--line)}
.lhbadge.got{opacity:1;border-style:solid}.lhbadge.got .lhstar{fill:light-dark(#d79b00,#f2c14e)}
.lhtry{margin:12px 0}.lhchk{display:flex;gap:8px;align-items:center;min-height:40px}
#lhtoast{position:sticky;bottom:12px;margin:8px auto 0;width:max-content;max-width:90%;padding:8px 14px;border-radius:999px;background:var(--ink);color:var(--card);font:600 14px Inter,system-ui,sans-serif;opacity:0;transform:translateY(8px);transition:opacity .2s,transform .2s;pointer-events:none;z-index:3}
#lhtoast.on{opacity:1;transform:none}#lhtoast.big{border-radius:12px;font-size:15px;background:light-dark(#2b7a3d,#3e8f50);color:#fff}
.lhlisten{display:flex;align-items:center;gap:14px;margin:10px 0}.lhlisten>div{display:flex;flex-direction:column}
.lhmic{width:18px;height:18px;border-radius:50%;background:var(--acc);animation:lhp 1.2s infinite}@keyframes lhp{0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--acc) 50%,transparent)}100%{box-shadow:0 0 0 14px transparent}}
@media (prefers-reduced-motion:reduce){.lhmic{animation:none}#lhtoast,.lhbar i{transition:none}}
.lhecres{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}.lhen{display:flex;flex-direction:column;align-items:center;min-width:58px;padding:6px 8px;border-radius:8px;border:2px solid var(--line);font-size:13px}
.lhen b{font-size:17px}.lhen.ok{border-color:light-dark(#2b7a3d,#7fc98f)}.lhen.oct{border-color:light-dark(#9a6a00,#e3bd5c)}.lhen.no,.lhen.miss{border-color:var(--acc)}
.lhcv{display:block;width:100%;max-width:560px;height:auto;aspect-ratio:560/180;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink);margin:8px 0}
.lhstars{color:light-dark(#d79b00,#f2c14e);letter-spacing:2px}.lhcheck li::before{content:'○ ';color:var(--mute)}.lhcheck li.ok::before{content:'✓ ';color:light-dark(#2b7a3d,#7fc98f)}.lhcheck{list-style:none;padding-left:0}
.lhsx button{min-height:0!important;padding:4px!important}.lhsx svg,.lhsxa svg{display:block}.lhsxa{margin:6px 0}
</style>`);
const HUBT={hubEv,hGet,hUp,hToday,hPick,HG,HBD,HSK,hLevel,hDay,echoMake,echoCompare,echoNew,segNotes,lnAnalyse,lnGoal,fgNew,fgAnswer,fgPairs,FG,EC,LN,MC,mcClose,pcName};

const TOOLS=[{id:'home',name:'Learning hub',d:dHome,grp:'Home'},{id:'drone',name:'Drone',d:dDrone,grp:'Practice tools'},{id:'speed',name:'Speed builder',d:dSpeed,grp:'Practice tools'},{id:'shuffle',name:'Scale shuffle',d:dShuffle,grp:'Practice tools'},
 {id:'sight',name:'Sight-reading',d:dSight,grp:'Musicianship'},{id:'rhythm',name:'Rhythm',d:dRhythm,grp:'Musicianship'},{id:'ear',name:'Ear training',d:dEar,grp:'Musicianship'},{id:'notes',name:'Note reading',d:dNotes,grp:'Musicianship'},{id:'echo',name:'Echo',d:dEcho,grp:'Musicianship'},
 {id:'long',name:'Long notes',d:dLong,grp:'Your instrument'},{id:'finger',name:'Fingering',d:dFinger,grp:'Your instrument'}];
const LT={t:'home',back:null};
document.head.insertAdjacentHTML('beforeend',`<style>
#ltpanel{z-index:58}#ltpanel .ltnav{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:12px 0 4px}
#ltpanel .seg{flex-wrap:wrap}#ltpanel h2{margin:14px 0 6px}#ltpanel h3{margin:14px 0 4px;font-size:15px}
.ltlead{max-width:72ch;margin:0 0 10px}.ltrow{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:flex-end;margin:10px 0}
.ltf{display:flex;flex-direction:column;gap:3px;font-size:12.5px;color:var(--mute)}.ltf select,.ltf input{min-height:40px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);padding:4px 8px;font:400 15px Inter,system-ui,sans-serif}
.ltf input[type=number]{width:90px}.ltf input[type=range]{padding:0;min-width:140px}
#ltpanel button{min-height:40px}#ltpanel button.primary{background:var(--ink);color:var(--card)}
.ltbig{font:600 18px/1.3 Inter,system-ui,sans-serif;color:var(--ink);margin:6px 0}.ltok{color:light-dark(#2b7a3d,#7fc98f)}.ltno{color:var(--acc)}
.ltans{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}.ltans button{min-width:64px;justify-content:center;border:1px solid var(--line);background:var(--bg);color:var(--ink);font:500 15px Inter,system-ui,sans-serif}
.ltans button.ok{border-color:light-dark(#2b7a3d,#7fc98f);box-shadow:0 0 0 2px light-dark(#2b7a3d,#7fc98f)}.ltans button.no{border-color:var(--acc);box-shadow:0 0 0 2px var(--acc)}
.ltsvg{color:var(--ink);overflow-x:auto;margin:8px 0;max-width:100%}.ltnote{width:230px}
.lttap{min-width:160px;min-height:72px!important;font:700 20px Inter,system-ui,sans-serif!important;justify-content:center;border:2px solid var(--ink)!important;color:var(--ink)!important;background:var(--bg)!important;touch-action:manipulation;user-select:none}
.lttap.hit{background:var(--ink)!important;color:var(--card)!important}.lttap:disabled{opacity:.4}
.ltlist{margin:4px 0 8px;padding-left:20px;max-width:72ch}.ltlist li{margin:3px 0}.ltdet{margin:12px 0;border-top:1px solid var(--line);padding-top:4px}.ltdet summary{cursor:pointer;min-height:40px;display:flex;align-items:center;font-weight:600}
.ltwarn{border-left:3px solid var(--acc);padding:6px 10px;background:var(--bg)}.ltcount{font-family:'IBM Plex Mono',ui-monospace,monospace;letter-spacing:.04em}
.ltlink{display:inline!important;min-height:0!important;padding:0!important;margin:0!important;border:0!important;background:none!important;color:var(--acc)!important;text-decoration:underline;font:inherit!important;width:auto!important}
.ltchip{position:absolute;right:10px;bottom:52px;z-index:6;display:flex;gap:8px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:4px 6px 4px 12px;font:500 13px Inter,system-ui,sans-serif;color:var(--ink);box-shadow:0 4px 14px rgba(0,0,0,.12)}
.ltchip button{min-height:34px;width:auto;margin:0;padding:0 10px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink)}
.ltgrp{font:500 11px/1 'IBM Plex Mono',ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase;color:var(--mute);margin-right:2px}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<aside class="cpanel" id="ltpanel" hidden aria-label="Learning tools"><div class="cphead"><div class="ltnav">
<button type="button" class="lthome" data-lt="home" aria-pressed="false">Home</button>${['Practice tools','Musicianship','Your instrument'].map(gp=>`<span class="ltgrp">${gp}</span><div class="seg" role="group" aria-label="${gp}">${TOOLS.filter(t=>t.grp===gp).map(t=>`<button type="button" data-lt="${t.id}" aria-pressed="false">${t.name}</button>`).join('')}</div>`).join('')}
</div><button type="button" id="ltX" aria-label="Close the learning tools">✕</button></div><div class="cpin" id="ltbody">${TOOLS.map(t=>`<section id="tool-${t.id}" hidden></section>`).join('')}
<p class="small ltfoot">Every exercise here is generated on this device for the instrument you have chosen; nothing is uploaded. Progress is kept in this browser.</p></div></aside>`);
function drawBody(keepScroll){const P=L$('ltpanel');if(!P||P.hidden)return;const y=P.scrollTop;
 TOOLS.forEach(t=>{const s=L$('tool-'+t.id),on=t.id===LT.t;s.hidden=!on;if(on)t.d(s)});
 document.querySelectorAll('#ltpanel [data-lt]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lt===LT.t)));if(keepScroll)P.scrollTop=y}
function open(id){const t=TOOLS.find(x=>x.id===String(id||'').replace(/^#?tool-/,''));if(t)LT.t=t.id;const P=L$('ltpanel'),was=P.hidden;
 if(was){LT.back=document.activeElement;const side=L$('side');if(side&&!side.hidden&&L$('menuX'))L$('menuX').click()}
 P.hidden=false;drawBody();P.scrollTop=0;L$('ltX').focus()}
function close(){L$('ltpanel').hidden=true;RH.run=null;if(location.hash.startsWith('#tool-'))try{history.replaceState(null,'',location.pathname+location.search)}catch(_){}
 const b=LT.back;LT.back=null;if(b&&b.isConnected&&b.focus)b.focus()}
L$('ltX').addEventListener('click',close);
const P=L$('ltpanel');
P.addEventListener('click',e=>{const t=e.target.closest('[data-lt],[data-lta],[data-lte],[data-ltm],[data-ltr],[data-ltn]');if(!t||t.disabled)return;const d=t.dataset;
 if(d.lt){LT.t=d.lt;drawBody();P.scrollTop=0;return}
 if(d.ltm){EA.mode=d.ltm;EA.q=null;EA.ans=null;drawBody(true);return}
 if(d.lte!=null){earAnswer(EA.q&&EA.q.k!=='mem'&&isNaN(+d.lte)?d.lte:(EA.q&&EA.q.k==='ch'?d.lte:+d.lte));return}
 if(d.ltn){NR.mode=d.ltn;NR.ans=null;drawBody(true);return}
 if(d.ltr!=null){nrAnswer(d.ltr);return}
 ({dgo:droneStart,dstop:()=>droneStop(),dsong:()=>{const t=songTonic();if(t!=null){DR.pc=t;if(DR.on)droneStart();else drawBody(true)}},dscale:()=>{DR.pc=(+$('skey').value+WT(curI()))%12;if(DR.on)droneStart();else drawBody(true)},
  sbgo:sbStart,sbstop:()=>sbEnd('Speed builder stopped.'),ssnext:ssNext,srnew:srLoad,srlook:srLook,
  srmark:()=>{try{$('pmode').value='mark';$('pmode').dispatchEvent(new Event('change'));close();say('Marked play-through is ready: press Start under the music, wait for the count-in, then play.')}catch(_){}},
  srhear:()=>{close();try{if(practising()){$('pmode').value='watch';$('pmode').dispatchEvent(new Event('change'))}off=0;play()}catch(_){}},
  rhnew:()=>{RH.ex=rhMake(curG());RH.res=null;drawBody(true)},rhhear:()=>rhPlay(false),rhgo:()=>rhPlay(true),cal:rhCal,calx:()=>{ST.up(v=>{delete v.lat});drawBody(true)},
  earnew:earNew,earplay:earPlay,nrnew:nrNew,nrch:nrChallenge}[d.lta]||(()=>{}))()});
/* pointerdown makes the tap button respond as fast as possible */
P.addEventListener('pointerdown',e=>{const t=e.target.closest('#lttap,[data-lta="caltap"]');if(!t||t.disabled)return;e.preventDefault();if(t.id==='lttap')rhTap();else calTap()},{passive:false});
function calTap(){const a=AC();if(RH.cal&&a)RH.cal.taps.push(a.currentTime)}
P.addEventListener('change',e=>{const t=e.target,id=t.id;
 if(/^ltg/.test(id)){setG(t.value);if(id==='ltgear'){EA.q=null;EA.ans=null}if(id==='ltgnr'){NR.q=null;NR.ans=null}if(id==='ltgrh'){RH.ex=null;RH.res=null}drawBody(true);return}
 if(id==='ltdpc'){DR.pc=+t.value;if(DR.on)droneStart()}else if(id==='ltdfif'){DR.fifth=t.checked;if(DR.on)droneStart()}else if(id==='ltdlow'){DR.low=t.checked;if(DR.on)droneStart()}
 else if(id==='ltsa')SB.a=Math.max(1,+t.value||1);else if(id==='ltsb')SB.b=Math.max(1,+t.value||1);else if(id==='ltss')SB.start=+t.value;else if(id==='ltst')SB.step=+t.value;else if(id==='ltsg')SB.target=+t.value;else if(id==='ltsr')SB.reps=+t.value;
 else if(id==='ltrbpm')RH.bpm=+t.value;else if(id==='lthow'){EA.how=t.value}});
P.addEventListener('input',e=>{if(e.target.id==='ltdvol')droneVol(+e.target.value)});
/* keys inside the panel stay in the panel; while tapping a rhythm any key (or space) is a tap */
/* while tapping a rhythm (or measuring the tap delay) any key is a tap, wherever the focus is */
document.addEventListener('keydown',e=>{if(P.hidden||!(RH.run&&RH.run.tap||RH.cal)||e.repeat||['Tab','Shift','Escape','Meta','Control','Alt'].includes(e.key)||/^(SELECT|INPUT|TEXTAREA)$/.test(e.target.tagName))return;
 e.preventDefault();e.stopPropagation();if(RH.cal)calTap();else rhTap()},true);
P.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close();return}if([' ','ArrowLeft','ArrowRight'].includes(e.key))e.stopPropagation()});
document.addEventListener('click',e=>{const t=e.target.closest('[data-lta="dstop"]');if(t&&!P.contains(t))droneStop()});
/* links in from anywhere */
document.addEventListener('click',e=>{const t=e.target.closest('[data-tool],a[href^="#tool-"]');if(!t)return;const id=(t.dataset.tool||t.getAttribute('href')).replace(/^#?tool-/,'');if(!TOOLS.some(x=>x.id===id))return;e.preventDefault();open(id)});
const fromHash=()=>{if(/^#tool-/.test(location.hash))open(location.hash)};addEventListener('hashchange',fromHash);fromHash();
/* stop the loop if the instrument or music changes under it */
document.addEventListener('click',e=>{if(SB.on&&e.target.closest('[data-inst],#sload,#file'))sbEnd()},true);
window.SCTools={open,close,ids:TOOLS.map(t=>'tool-'+t.id),_t:{srMake,rhythmBars,rhMake,ssPool,nrPool,nrString,countText,SB,DR,RH,EA,NR,earNew,earAnswer,rhScore,ST,TOOLS}};
window.SCTools._h=HUBT;
(window.SCMenuQueue=window.SCMenuQueue||[]).push(['add',{menu:'Learn',id:'lt-hub',label:'Learning hub: today’s workout',run:()=>window.SCTools.open('home'),group:'Learning tools',order:5,keywords:'workout streak badges goals daily levels echo long notes fingering'}]);
/* the menu: a "Learning tools" group, just before Technique guides (or Practice) */
const L=L$('fnlist');if(L){const d=document.createElement('details');d.className='fcat';let o=true;try{const v=localStorage.getItem('sc-cat-Learning tools');if(v!=null)o=JSON.parse(v)}catch(_){}d.open=o;
 d.innerHTML=`<summary>Learning tools</summary><div class="fn"><div class="fbody tgrow" style="padding-left:0;display:flex;flex-wrap:wrap;gap:6px 8px">${TOOLS.map(t=>`<button type="button" data-tool="${t.id}" style="width:auto">${t.name}</button>`).join('')}</div></div>`;
 d.addEventListener('toggle',()=>{try{localStorage.setItem('sc-cat-Learning tools',JSON.stringify(d.open))}catch(_){}});
 const before=[...L.children].find(c=>{const s=c.querySelector('summary');return s&&['Technique guides','Practice'].includes(s.textContent.trim())});L.insertBefore(d,before||null)}
})();

