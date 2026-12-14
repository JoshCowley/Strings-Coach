/* Strings Coach Workshop (window.SCWorkshop): improvisation, ensemble, bowing, instrument extras. Source: strings-coach-workshop/ (build.js). Reads the main script through window.SCMain. */
(function(){if(!window.SCMain||window.SCWorkshop)return;with(window.SCMain){
/* ---------- Workshop core: theory, generators and analysis. Pure functions, tested in Node (test.js) ---------- */
const WC=(()=>{
const PCN=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
const PCS=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const pcOf=m=>((Math.round(m)%12)+12)%12;
const mod12=x=>((x%12)+12)%12;
/* a small seeded random generator, so every original tune is the same each time */
function rng(seed){let s=0;for(const c of String(seed))s=(s*31+c.charCodeAt(0))>>>0;s=s||1;return()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296}}
const pick=(R,a)=>a[Math.floor(R()*a.length)%a.length];

/* ---------- scales ---------- */
const SCALES={
 ionian:{n:'Major (Ionian)',iv:[0,2,4,5,7,9,11],t:1,why:'the plain major scale; avoid leaning on the 4th'},
 lydian:{n:'Lydian',iv:[0,2,4,6,7,9,11],t:3,why:'major with a raised 4th: a floating, modern sound'},
 pmaj:{n:'Major pentatonic',iv:[0,2,4,7,9],t:1,why:'five safe notes, no clashes anywhere'},
 mixo:{n:'Mixolydian',iv:[0,2,4,5,7,9,10],t:2,why:'major with a flat 7th: the home scale of a dominant 7th chord'},
 bebop:{n:'Bebop dominant',iv:[0,2,4,5,7,9,10,11],t:4,why:'Mixolydian plus a passing note, so chord tones fall on the beat in running quavers'},
 blues:{n:'Blues scale',iv:[0,3,5,6,7,10],t:1,why:'the bluesy sound: works over a whole blues'},
 pmin:{n:'Minor pentatonic',iv:[0,3,5,7,10],t:1,why:'five strong notes for minor and blues sounds'},
 dorian:{n:'Dorian',iv:[0,2,3,5,7,9,10],t:2,why:'minor with a bright 6th: the usual scale for a minor 7th chord'},
 aeolian:{n:'Natural minor',iv:[0,2,3,5,7,8,10],t:2,why:'darker minor with a flat 6th'},
 melmin:{n:'Melodic minor',iv:[0,2,3,5,7,9,11],t:3,why:'minor with a major 7th: the sound of a minor 6th or minor-major chord'},
 locrian:{n:'Locrian',iv:[0,1,3,5,6,8,10],t:3,why:'fits the half-diminished chord'},
 locrian2:{n:'Locrian ♮2',iv:[0,2,3,5,6,8,10],t:4,why:'the smoother half-diminished choice, with a natural 2nd'},
 phrdom:{n:'Phrygian dominant',iv:[0,1,4,5,7,8,10],t:3,why:'the 5th mode of harmonic minor: the V7♭9 of a minor key'},
 altered:{n:'Altered',iv:[0,1,3,4,6,8,10],t:4,why:'every tension (♭9 ♯9 ♯11 ♭13): maximum pull to the next chord'},
 dimHW:{n:'Half-whole diminished',iv:[0,1,3,4,6,7,9,10],t:4,why:'fits a 7♭9 chord with a bright ♮13'},
 dimWH:{n:'Whole-half diminished',iv:[0,2,3,5,6,8,9,11],t:3,why:'the scale of a diminished 7th chord'}
};
/* ---------- chord qualities ---------- */
const Q={
 maj7:{n:'major 7th',sym:'maj7',iv:[0,4,7,11],deg:['1','3','5','7'],gt:[4,11],sc:['ionian','pmaj','lydian']},
 '6':{n:'major 6th',sym:'6',iv:[0,4,7,9],deg:['1','3','5','6'],gt:[4,9],sc:['ionian','pmaj']},
 maj:{n:'major',sym:'',iv:[0,4,7],deg:['1','3','5'],gt:[4],sc:['ionian','pmaj']},
 m:{n:'minor',sym:'m',iv:[0,3,7],deg:['1','♭3','5'],gt:[3],sc:['dorian','pmin','aeolian']},
 '7':{n:'dominant 7th',sym:'7',iv:[0,4,7,10],deg:['1','3','5','♭7'],gt:[4,10],sc:['mixo','blues','bebop']},
 sus:{n:'7sus4',sym:'7sus4',iv:[0,5,7,10],deg:['1','4','5','♭7'],gt:[5,10],sc:['mixo','pmin']},
 m7:{n:'minor 7th',sym:'m7',iv:[0,3,7,10],deg:['1','♭3','5','♭7'],gt:[3,10],sc:['dorian','pmin','aeolian']},
 m6:{n:'minor 6th',sym:'m6',iv:[0,3,7,9],deg:['1','♭3','5','6'],gt:[3,9],sc:['melmin','dorian']},
 mmaj7:{n:'minor-major 7th',sym:'m(maj7)',iv:[0,3,7,11],deg:['1','♭3','5','7'],gt:[3,11],sc:['melmin']},
 m7b5:{n:'half-diminished',sym:'m7♭5',iv:[0,3,6,10],deg:['1','♭3','♭5','♭7'],gt:[3,10],sc:['locrian','locrian2']},
 dim7:{n:'diminished 7th',sym:'dim7',iv:[0,3,6,9],deg:['1','♭3','♭5','𝄫7'],gt:[3,9],sc:['dimWH']},
 '7b9':{n:'dominant 7♭9',sym:'7♭9',iv:[0,4,7,10],deg:['1','3','5','♭7'],gt:[4,10],sc:['phrdom','dimHW','altered'],ten:[1]},
 alt:{n:'altered dominant',sym:'7alt',iv:[0,4,10],deg:['1','3','♭7'],gt:[4,10],sc:['altered','phrdom'],ten:[1,3,6,8]}
};
const SUF=[['m7b5','m7b5'],['m7♭5','m7b5'],['ø7','m7b5'],['ø','m7b5'],['mmaj7','mmaj7'],['m(maj7)','mmaj7'],['mM7','mmaj7'],['maj7','maj7'],['maj9','maj7'],['Δ7','maj7'],['Δ','maj7'],['M7','maj7'],
 ['dim7','dim7'],['o7','dim7'],['°7','dim7'],['7sus4','sus'],['7sus','sus'],['sus','sus'],['7alt','alt'],['alt','alt'],['7b9','7b9'],['7♭9','7b9'],['m6','m6'],['m9','m7'],['m11','m7'],['m7','m7'],['-7','m7'],['min7','m7'],
 ['13','7'],['9','7'],['7','7'],['6','6'],['m','m'],['-','m'],['min','m'],['','maj']];
/* "Bbm7" -> {root:10, q:'m7'} */
function parse(sym){const r=/^([A-G])([b#♭♯]?)(.*)$/.exec(String(sym).trim());if(!r)return null;
 let pc={C:0,D:2,E:4,F:5,G:7,A:9,B:11}[r[1]];if(r[2]==='b'||r[2]==='♭')pc--;if(r[2]==='#'||r[2]==='♯')pc++;
 const s=r[3];for(const[k,q]of SUF)if(s===k)return{root:mod12(pc),q};return null}
/* Roman numerals relative to a key: "IIm7", "bVI7", "#IVdim7" */
const RN={I:0,II:2,III:4,IV:5,V:7,VI:9,VII:11};
function roman(tok,keyPc){const r=/^([b#♭♯]?)(VII|VI|V|IV|III|II|I)(.*)$/.exec(tok);if(!r)throw new Error('bad numeral '+tok);
 let o=RN[r[2]]+(r[1]==='b'||r[1]==='♭'?-1:r[1]?1:0);const s=r[3];let q=null;for(const[k,qq]of SUF)if(s===k){q=qq;break}
 if(!q)throw new Error('bad quality '+tok);return{root:mod12(keyPc+o),q}}
/* chord names: flats for most keys, sharps where a sharp key reads better */
const SHARPKEYS=new Set([2,4,7,9,11]);
function rootName(pc,keyPc){const k=keyPc==null?0:keyPc;return(SHARPKEYS.has(mod12(k))&&[1,3,6,8,10].includes(pc)?PCS:PCN)[pc]}
const cname=(c,keyPc)=>rootName(c.root,keyPc)+Q[c.q].sym;
const chordPcs=c=>Q[c.q].iv.map(v=>mod12(c.root+v));
const guidePcs=c=>Q[c.q].gt.map(v=>mod12(c.root+v));
/* the scales to suggest for a chord at a level (tier 1-4), best first */
function scalesFor(c,tier,ctx){let L=Q[c.q].sc.slice();if(ctx==='blues'&&c.q==='7')L=['blues','mixo','bebop'];if(ctx==='modal'&&c.q==='m7')L=['dorian','pmin'];
 let F=L.filter(k=>SCALES[k].t<=Math.max(tier,1));if(!F.length)F=[L[0]];
 return F.map(k=>({id:k,n:SCALES[k].n,why:SCALES[k].why,pcs:SCALES[k].iv.map(v=>mod12(c.root+v))}))}
/* what a pitch is over a chord: 'root','guide','chord','tension','scale','outside' */
function role(m,c,scalePcs){const p=pcOf(m),iv=mod12(p-c.root),q=Q[c.q];
 if(iv===0)return'root';if(q.gt.includes(iv))return'guide';if(q.iv.includes(iv))return'chord';if(q.ten&&q.ten.includes(iv))return'tension';
 if(scalePcs&&scalePcs.includes(p))return'scale';return'outside'}
function degName(m,c){const iv=mod12(pcOf(m)-c.root),q=Q[c.q],i=q.iv.indexOf(iv);if(i>=0)return q.deg[i];
 return{1:'♭9',2:'9',3:'♯9',5:'11',6:'♯11',8:'♭13',9:'13',10:'♭7',11:'7',4:'3',7:'5'}[iv]||''}

/* ---------- the improvisation units: chords as Roman numerals, so every unit works in any key ---------- */
/* each bar is a string; two chords in a bar get two beats each */
const UNITS=[
 {id:'blues',n:'Blue Step',form:'12-bar blues',key:5,keys:[5,10,7,0],tier:1,grade:'Grades 1–3',ctx:'blues',feel:'swing',bpm:[70,110],
  model:'The 12-bar blues: the chords under countless blues heads, from early jazz to rock and roll.',
  bars:['I7','IV7','I7','I7','IV7','IV7','I7','I7','V7','IV7','I7','V7'],
  focus:['Play the blues scale over the whole form','Hear the change to the IV chord in bar 5','Leave space: short ideas with rests between']},
 {id:'minblues',n:'Night Walker',form:'Minor blues',key:0,keys:[0,7,2,9],tier:2,grade:'Grades 2–4',ctx:'blues',feel:'swing',bpm:[72,120],
  model:'A 12-bar minor blues, the shape behind many modern jazz minor blues tunes.',
  bars:['Im7','IVm7','Im7','Im7','IVm7','IVm7','Im7','Im7','bVI7','V7b9','Im7','Im7 V7b9'],
  focus:['Minor pentatonic over the minor chords','Aim for the ♭3 of each minor chord','The ♭VI7 to V7 bars: lean on their 3rds']},
 {id:'twofive',n:'First Light',form:'Major ii–V–I',key:10,keys:[10,5,3,0,7],tier:2,grade:'Grades 3–4',ctx:'',feel:'swing',bpm:[72,132],
  model:'The ii–V–I: the most common chord move in jazz standards, here in two keys a tone apart.',
  bars:['IIm7','V7','Imaj7','Imaj7','bVIIm7','bIII7','bVImaj7','bVImaj7','IIm7','V7','IIIm7 VI7','IIm7 V7'],
  focus:['Guide tones: the 7th of each chord falls a step to the 3rd of the next','Hear the key move down a tone in bar 5','Land on the 3rd of each major 7th chord']},
 {id:'minor25',n:'Harbour Lights',form:'Minor ii–V–i',key:0,keys:[0,7,2,9],tier:3,grade:'Grades 4–5',ctx:'',feel:'swing',bpm:[72,132],
  model:'The minor ii–V–i, the sad turn found in many ballads and minor standards.',
  bars:['IIm7b5','V7b9','Im6','Im6','IVm7','bVII7','bIIImaj7','bVImaj7','IIm7b5','V7b9','Im6','IIm7b5 V7b9'],
  focus:['The half-diminished chord: ♭3 and ♭5 make it dark','On V7♭9 the ♭9 pulls down to the 5th of the minor chord','Relative major in bars 5–8: the same notes, a brighter home']},
 {id:'jazzblues',n:'Turnaround Blues',form:'Jazz blues with turnarounds',key:5,keys:[5,10,3,0],tier:3,grade:'Grades 5–6',ctx:'blues',feel:'swing',bpm:[90,160],
  model:'The jazz blues: a 12-bar blues with ii–V turnarounds, as in many bebop blues heads.',
  bars:['I7','IV7','I7','Vm7 I7','IV7','#IVdim7','I7','VI7b9','IIm7','V7','I7 VI7b9','IIm7 V7'],
  focus:['Blues scale and chord tones together','The ♯IV diminished chord in bar 6: a passing chord','Turnarounds (I–VI–II–V): connect them with guide tones']},
 {id:'modal',n:'Glass Lake',form:'Modal (Dorian, AABA)',key:2,keys:[2,9,7],tier:3,grade:'Grades 5–6',ctx:'modal',feel:'swing',bpm:[100,180],
  model:'A modal tune: long stretches of one minor chord in a 32-bar AABA shape, the plan of the best-known modal jazz tunes.',
  bars:['Im7','Im7','Im7','Im7','Im7','Im7','Im7','Im7','Im7','Im7','Im7','Im7','Im7','Im7','Im7','Im7','bIIm7','bIIm7','bIIm7','bIIm7','bIIm7','bIIm7','bIIm7','bIIm7','Im7','Im7','Im7','Im7','Im7','Im7','Im7','Im7'],
  focus:['Dorian: the bright 6th is the colour note','With one chord for 8 bars, shape builds the solo: start low and simple','Hear the bridge move up a semitone, then come home']},
 {id:'rhythm',n:'Shape Changer',form:'Rhythm changes (AABA)',key:10,keys:[10,5,3],tier:4,grade:'Grades 7–8',ctx:'',feel:'swing',bpm:[120,220],
  model:'Rhythm changes: the 32-bar chords of a famous 1930 song that hundreds of bebop tunes are built on.',
  bars:['Imaj7 VI7','IIm7 V7','IIIm7 VI7','IIm7 V7','Vm7 I7','IVmaj7 bVII7','IIIm7 VI7','IIm7 V7',
        'Imaj7 VI7','IIm7 V7','IIIm7 VI7','IIm7 V7','Vm7 I7','IVmaj7 bVII7','IIm7 V7','Imaj7',
        'III7','III7','VI7','VI7','II7','II7','V7','V7',
        'Imaj7 VI7','IIm7 V7','IIIm7 VI7','IIm7 V7','Vm7 I7','IVmaj7 bVII7','IIm7 V7','Imaj7'],
  focus:['A sections: two chords a bar, so outline with guide tones','Bridge: dominant 7ths around the cycle of 5ths, two bars each','Bebop dominant scale for running quavers on the bridge']},
 {id:'song',n:'Long Way Round',form:'32-bar song form (AABA)',key:3,keys:[3,10,5,8],tier:4,grade:'Grade 8',ctx:'',feel:'swing',bpm:[96,200],
  model:'The 32-bar AABA song form of the classic popular-song era, with secondary dominants and a tritone substitute.',
  bars:['Imaj7','VIm7','IIm7','V7','IIIm7 VI7','IIm7 V7','Imaj7 bII7','Imaj7',
        'Imaj7','VIm7','IIm7','V7','IIIm7 VI7','IIm7 V7','Imaj7','Vm7 I7',
        'IVmaj7','IVmaj7','IVm7','bVII7','IIIm7','VI7b9','IIm7','V7alt',
        'Imaj7','VIm7','IIm7','V7','IIIm7 VI7','IIm7 V7','Imaj7 bII7','Imaj7'],
  focus:['Secondary dominants (VI7, I7 to IV): their 3rds are the notes outside the key','IVm7–♭VII7 in the bridge: the borrowed "backdoor" move','♭II7 is a tritone substitute for V7: the same guide tones swapped']}
];
const UNIT=Object.fromEntries(UNITS.map(u=>[u.id,u]));
/* a timeline of chords for one chorus: [{root,q,bar,beat,beats}] */
function chart(u,keyPc){const out=[];u.bars.forEach((b,i)=>{const t=b.trim().split(/\s+/),n=t.length;t.forEach((tok,j)=>{const c=roman(tok,keyPc);out.push(Object.assign(c,{bar:i,beat:j*4/n,beats:4/n,tok}))})});return out}
/* tier from a grade number 0..8 */
const tierOf=g=>g<=2?1:g<=4?2:g<=6?3:4;

/* ---------- comfortable range for each instrument (sounding MIDI). Unknown instruments get a range from their open strings ---------- */
const RANGE={violin:[55,84],viola:[48,77],cello:[36,64],bass:[28,50],guitar:[40,72],electric:[40,76]};
function rangeFor(I){if(!I)return[55,79];if(RANGE[I.id])return RANGE[I.id].slice();if(I.range&&I.range.length===2)return I.range.slice();
 if(I.open&&I.open.length){const lo=Math.min(...I.open),hi=Math.max(...I.open);return[lo,Math.max(lo+19,hi+(I.bowed?7:8))]}return[55,79]}
/* nearest MIDI note of pitch class pc to a target */
const near=(pc,t)=>{let m=t-mod12(t-pc);if(t-m>6)m+=12;return m};
const clampOct=(m,lo,hi)=>{while(m<lo)m+=12;while(m>hi)m-=12;return m};

/* ---------- exercises: arrays of {m (MIDI or null), d (beats), c (index of chord)} ---------- */
/* roots: one long root per chord */
function rootsLine(ch,lo,hi){const mid=(lo+hi)/2-4;return ch.map((c,i)=>({m:clampOct(near(c.root,mid),lo,hi),d:c.beats,c:i}))}
/* arpeggios: tier 1 triads up, tier 2 sevenths up, tier 3 up and down by turns, tier 4 from the 3rd (3-5-7-9) */
function arpLine(ch,lo,hi,tier){const out=[];let prev=Math.round(lo+(hi-lo)*.35),dir=1;
 ch.forEach((c,i)=>{const q=Q[c.q];let iv=tier<=1?q.iv.slice(0,3).concat([q.iv[1]]):q.iv.length>=4?q.iv.slice(0,4):q.iv.concat([12]);
  if(tier>=4&&q.iv.length>=4)iv=[q.iv[1],q.iv[2],q.iv[3],(c.q==='m7b5'||c.q==='dim7'||c.q==='7b9'||c.q==='alt')?13:14];
  const n=c.beats>=4?4:2,steps=iv.slice(0,n);
  let base=near(c.root,prev);if(tier>=3&&dir<0)base=near(c.root,prev+7);
  let notes=(tier>=3&&dir<0?steps.slice().reverse():steps).map(v=>base+v-(tier>=3&&dir<0?12:0));
  while(Math.max(...notes)>hi)notes=notes.map(x=>x-12);while(Math.min(...notes)<lo)notes=notes.map(x=>x+12);
  notes.forEach(m=>out.push({m,d:c.beats/n,c:i}));prev=notes[notes.length-1];if(tier>=3)dir=-dir});return out}
/* guide-tone line: one note per chord, the nearest 3rd or 7th to the last note (start on the 3rd or the 7th) */
function guideLine(ch,lo,hi,startOn){const out=[];const mid=Math.round(lo+(hi-lo)*.45);let prev=null;
 ch.forEach((c,i)=>{const g=guidePcs(c);let cands=[];for(const pc of g)for(let m=near(pc,lo);m<=hi;m+=12)if(m>=lo)cands.push(m);
  let m;if(prev==null){const want=g[Math.min(g.length-1,startOn==='7'?1:0)];m=clampOct(near(want,mid),lo,hi)}
  else{cands.sort((a,b)=>Math.abs(a-prev)-Math.abs(b-prev)||((a<prev)?-1:1));m=cands[0];if(m===prev&&cands[1]!=null&&Math.abs(cands[1]-prev)<=2)m=cands[1]}
  out.push({m,d:c.beats,c:i});prev=m});return out}
/* scale run: the first suggested scale, up from the root for each chord */
function scaleLine(ch,lo,hi,tier,ctx){const out=[];let prev=Math.round(lo+(hi-lo)*.3),dir=1;
 ch.forEach((c,i)=>{const s=scalesFor(c,tier,ctx)[0],iv=SCALES[s.id].iv,n=c.beats*2;let r=near(c.root,prev);
  let seq=[];for(let k=0;seq.length<n;k++){const o=Math.floor(k/iv.length);seq.push(r+iv[k%iv.length]+12*o)}
  if(dir<0){seq=[];for(let k=0;seq.length<n;k++){const j=iv.length-1-(k%iv.length),o=Math.floor(k/iv.length);seq.push(r+12+iv[j]-12*o)}}
  while(Math.max(...seq)>hi){seq=seq.map(x=>x-12)}while(Math.min(...seq)<lo)seq=seq.map(x=>x+12);
  seq=seq.map(m=>m>hi?m-12:m<lo?m+12:m);
  seq.forEach(m=>out.push({m,d:.5,c:i}));prev=seq[seq.length-1];dir=-dir});return out}

/* ---------- original phrases ---------- */
/* rhythm cells for one bar (beats); null pitch = rest. Swung quavers are written as 0.5 */
const CELLS={1:[[2,2],[1,1,2],[1,-1,1,1],[3,1],[-1,1,1,1],[2,-1,1]],
 2:[[1,1,.5,.5,1],[.5,.5,1,-1,1],[1.5,.5,2],[-.5,.5,.5,.5,2],[1,.5,.5,1,-1],[.5,.5,.5,.5,2]],
 3:[[.5,.5,.5,.5,1,1],[-.5,.5,1,.5,.5,1],[1,.5,.5,.5,.5,1],[.5,1,.5,1,-1],[.5,.5,.5,.5,.5,.5,1],[-1,.5,.5,.5,.5,1]],
 4:[[.5,.5,.5,.5,.5,.5,.5,.5],[-.5,.5,.5,.5,.5,.5,1],[.5,.5,.5,.5,1,.5,.5],[1/3,1/3,1/3,.5,.5,.5,.5,1],[-.5,.5,.5,.5,.5,.5,.5,.5],[.5,.5,1,.5,.5,.5,.5]]};
/* chord at a beat position */
function chordAt(ch,bar,beat){let c=0;for(let i=0;i<ch.length;i++)if(ch[i].bar<bar||(ch[i].bar===bar&&ch[i].beat<=beat+1e-6))c=i;return c}
/* one phrase over bars [b0,b1): strong beats on chord tones, the rest by step in the scale, approach notes at tier 3+ */
function phrase(ch,b0,b1,lo,hi,tier,ctx,R,o){o=o||{};const out=[];let prev=o.start!=null?o.start:Math.round(lo+(hi-lo)*.45);
 const cells=CELLS[Math.min(4,Math.max(1,tier))];let lastCell=null;
 for(let b=b0;b<b1;b++){let cell=(o.repeatCell&&lastCell&&R()<.55)?lastCell:pick(R,cells);lastCell=cell;
  if(b===b1-1&&o.end!==false)cell=tier<=1?[2,-2]:[1,1,-2];
  let beat=0;cell.forEach((dur,k)=>{const d=Math.abs(dur);if(dur<0){out.push({m:null,d,c:chordAt(ch,b,beat)});beat+=d;return}
   const ci=chordAt(ch,b,beat),c=ch[ci],strong=Math.abs(beat%1)<1e-6&&(beat===0||beat===2);
   const sc=scalesFor(c,tier,ctx)[0];const pcs=sc?sc.pcs:chordPcs(c);let m;
   const last=b===b1-1&&k===cell.filter(x=>x>0).length-1;
   if(strong||last){const tgt=last?(tier<=1?[c.root,mod12(c.root+Q[c.q].iv[1])]:guidePcs(c).concat([c.root])):tier<=1?chordPcs(c).concat(ctx==='blues'?[mod12(c.root+3)]:[]):guidePcs(c).concat(chordPcs(c));
    const cand=[];for(const pc of tgt)for(let x=near(pc,prev)-12;x<=near(pc,prev)+12;x+=12)if(x>=lo&&x<=hi)cand.push(x);
    cand.sort((a,b2)=>Math.abs(a-prev)-Math.abs(b2-prev));m=cand.length?cand[Math.min(cand.length-1,R()<.7?0:1)]:clampOct(prev,lo,hi)}
   else{const dir=prev>hi-4?-1:prev<lo+4?1:(R()<.5?1:-1);const st=R()<.75?1:2;let x=prev;let n=0;
    while(n<st){x+=dir;if(pcs.includes(mod12(x)))n++;if(Math.abs(x-prev)>5)break}
    if(tier>=3&&R()<.2)x=prev+dir; /* a chromatic passing note */
    m=Math.max(lo,Math.min(hi,x))}
   out.push({m,d,c:ci});prev=m;beat+=d})}
 return out}
/* the head (melody) of a unit: an original tune made from 2-bar ideas, the same every time for a key */
function head(u,keyPc,lo,hi){const ch=chart(u,keyPc),R=rng(u.id+':head'),bars=u.bars.length,out=[];let start=null;
 const tier=Math.min(u.tier+1,4);
 for(let b=0;b<bars;b+=4){const end=Math.min(bars,b+4);
  /* a 2-bar idea, then an answer to it that reuses its rhythm */
  const call=phrase(ch,b,Math.min(end,b+2),lo,hi,tier,u.ctx,R,{start,end:false,repeatCell:true});
  call.forEach(x=>out.push(x));start=(call.filter(x=>x.m!=null).slice(-1)[0]||{}).m;
  if(end>b+2){const ans=phrase(ch,b+2,end,lo,hi,tier,u.ctx,R,{start,repeatCell:true});ans.forEach(x=>out.push(x));start=(ans.filter(x=>x.m!=null).slice(-1)[0]||{}).m}}
 return out}
/* a call for call-and-response: two bars from bar b0 */
function call(u,keyPc,lo,hi,tier,b0,seed){const ch=chart(u,keyPc);return phrase(ch,b0,Math.min(u.bars.length,b0+2),lo,hi,tier,u.ctx,rng(u.id+':call:'+seed),{repeatCell:true})}

/* ---------- swing and timing ---------- */
/* swing a beat position (in beats): off-beat quavers are pushed late; ratio .5 = straight, .667 = triplet swing */
function swingPos(q,ratio){const b=Math.floor(q+1e-9),f=q-b;if(Math.abs(f-.5)<1e-6)return b+ratio;return q}

/* ---------- band parts (pure: lists of events in beats) ---------- */
/* walking bass: 4 crotchets per bar: root on 1, chord tones, then a chromatic or scale approach into the next root */
function walk(ch,lo,hi,seed){const R=rng('walk:'+seed),out=[];let prev=null;
 ch.forEach((c,i)=>{const nx=ch[(i+1)%ch.length],n=Math.round(c.beats);let r=prev==null?clampOct(near(c.root,lo+7),lo,hi):(()=>{const a=near(c.root,prev);return a<lo?a+12:a>hi?a-12:a})();
  const pcs=chordPcs(c),nr=near(nx.root,r),line=[r];
  for(let k=1;k<n;k++){if(k===n-1){const app=R()<.5?(nr>r?nr-1:nr+1):(nr+(R()<.5?-2:2));line.push(Math.max(lo,Math.min(hi,app)))}
   else{const cands=pcs.slice(1).map(pc=>near(pc,line[k-1]+2)).filter(x=>x>=lo&&x<=hi);line.push(cands.length?pick(R,cands):line[k-1])}}
  line.forEach((m,k)=>out.push({q:c.bar*4+c.beat+k,m,d:.95}));prev=line[line.length-1]});return out}
/* two-feel bass (for ballads and tier 1): root and fifth */
function twoFeel(ch,lo,hi){const out=[];ch.forEach(c=>{const r=clampOct(near(c.root,lo+7),lo,hi);out.push({q:c.bar*4+c.beat,m:r,d:Math.min(2,c.beats)*.9});
 if(c.beats>=4)out.push({q:c.bar*4+c.beat+2,m:clampOct(r+7,lo,hi),d:1.8})});return out}
/* shell voicings for comping: root-less 3rd and 7th (plus 5th or 9th), voice-led around middle C */
function voicing(c,prevTop){const q=Q[c.q];let iv=q.iv.length>=4?[q.iv[1],q.iv[3],q.iv[2]]:[q.iv[1],q.iv[2],12];
 if(c.q==='7'||c.q==='maj7'||c.q==='m7'||c.q==='6'||c.q==='m6')iv=[q.iv[1],q.iv[3],14];if(c.q==='7b9')iv=[4,10,13];if(c.q==='alt')iv=[4,10,15];
 const center=prevTop?prevTop-5:58;return iv.map(v=>near(mod12(c.root+v),center)).sort((a,b)=>a-b)}
/* comping rhythms: [beat offsets within a bar] per feel */
const COMP={swing:[[0,1.5],[1.5,3],[.5,2],[0,2.5],[1.5,2.5]],latin:[[0,1.5,3],[0,1.5,2.5,3.5]],ballad:[[0],[0,2]],straight:[[0,2],[0,1.5,3]]};
function comp(ch,feel,seed){const R=rng('comp:'+seed),out=[];let top=null;
 ch.forEach(c=>{const v=voicing(c,top);top=v[v.length-1];const pat=pick(R,COMP[feel]||COMP.swing).filter(o=>o>=0&&o<c.beats);if(!pat.length)pat.push(0);
  pat.forEach((o,k)=>{const nxt=k+1<pat.length?pat[k+1]:c.beats;out.push({q:c.bar*4+c.beat+o,ms:v,d:Math.max(.3,Math.min(1.2,nxt-o-.1))})})});return out}

/* ---------- analysis of what the student played ---------- */
/* note segmentation from pitch frames [{time,voiced,m,rms}] -> [{t,d,m}] (seconds) */
function segment(frames,o){o=o||{};const minDur=o.minDur||.07,gap=o.gap||.06,out=[];let cur=null,run=[];
 const close=()=>{if(cur&&cur.t1-cur.t0>=minDur){const v=cur.ms.slice().sort((a,b)=>a-b);out.push({t:cur.t0,d:cur.t1-cur.t0,m:Math.round(v[v.length>>1]),cents:Math.round((v[v.length>>1]-Math.round(v[v.length>>1]))*100)})}cur=null};
 for(const f of frames){if(!f.voiced||f.m==null){if(cur&&f.time-cur.t1>gap)close();continue}
  if(cur&&f.time-cur.t1>gap)close();
  if(cur){const med=cur.ms.slice(-5).sort((a,b)=>a-b),c=med[med.length>>1];if(Math.abs(f.m-c)<.6){cur.ms.push(f.m);cur.t1=f.time;run=[];continue}
   run.push(f);if(run.length<3)continue;const rv=run.map(x=>x.m).sort((a,b)=>a-b),rm=rv[1];
   if(run.every(x=>Math.abs(x.m-rm)<.6)){close();cur={t0:run[0].time,t1:f.time,ms:run.map(x=>x.m)};run=[]}else run.shift();continue}
  cur={t0:f.time,t1:f.time,ms:[f.m]}}
 close();return out}
/* a solo over a chart: notes [{t,d,m}] in seconds; t0 = time of beat 1 of bar 1; spb = seconds per beat; choruses repeat the chart */
function analyseSolo(notes,ch,t0,spb,choruses,scaleOf,win){const bars=ch.length?ch[ch.length-1].bar+1:0,formBeats=bars*4,total=formBeats*(choruses||1);
 const inW=b=>!win||win.some(w=>b>=w[0]-.4&&b<w[1]);
 const inBeats=notes.map(n=>({b:(n.t-t0)/spb,e:(n.t+n.d-t0)/spb,m:n.m})).filter(n=>n.b>=-.4&&n.b<total&&inW(n.b));
 const at=b=>{const fb=((b%formBeats)+formBeats)%formBeats,bar=Math.floor(fb/4),beat=fb-bar*4;return ch[chordAt(ch,bar,beat)]};
 const R={notes:inBeats.length,roles:{root:0,guide:0,chord:0,tension:0,scale:0,outside:0},landings:0,landHit:0,landGuide:0,lo:null,hi:null,restFrac:0,repeats:0,bars:Math.ceil(total/4),perBar:0,longest:0,changes:[]};
 inBeats.forEach(n=>{const c=at(Math.max(0,n.b));const sc=scaleOf?scaleOf(c):chordPcs(c);R.roles[role(n.m,c,sc)]++;R.lo=R.lo==null?n.m:Math.min(R.lo,n.m);R.hi=R.hi==null?n.m:Math.max(R.hi,n.m)});
 /* landings: each chord change (where the chord differs from the one before), the note sounding just after it */
 for(let k=0;k<(choruses||1);k++)ch.forEach((c,i)=>{const p=ch[(i-1+ch.length)%ch.length];if(i>0&&p.root===c.root&&p.q===c.q)return;if(i===0&&k===0)return;
  const b=k*formBeats+c.bar*4+c.beat;if(win&&!win.some(w=>b>=w[0]+.5&&b<w[1]))return;const n=inBeats.find(x=>x.b>=b-.35&&x.b<b+.6)||inBeats.find(x=>x.b<b-.35&&x.e>b+.1);
  R.landings++;if(!n){R.changes.push({b,ok:null});return}const r=role(n.m,c);const ok=r==='root'||r==='guide'||r==='chord';
  if(ok)R.landHit++;if(r==='guide')R.landGuide++;R.changes.push({b,ok,r,m:n.m})});
 /* silence: beats without a sounding note */
 let sounding=0;const sorted=inBeats.slice().sort((a,b)=>a.b-b.b);let end=0;sorted.forEach(n=>{const s=Math.max(n.b,end),e=Math.min(total,n.e);if(e>s){sounding+=e-s;end=e}});
 const span=win?win.reduce((a,w)=>a+Math.max(0,Math.min(total,w[1])-Math.max(0,w[0])),0):total;if(win)R.bars=Math.round(span/4);
 R.restFrac=span?Math.max(0,1-sounding/span):0;R.perBar=R.bars?R.notes/R.bars:0;
 /* repeated rhythms: bars whose onset pattern (quavers) matches an earlier bar */
 const pats=[];for(let b=0;b<Math.ceil(total/4);b++){if(win&&!win.some(w=>b*4>=w[0]-.1&&b*4<w[1])){pats.push(new Set());continue}const on=new Set(sorted.filter(n=>n.b>=b*4-.1&&n.b<b*4+3.9).map(n=>Math.round((n.b-b*4)*2)));pats.push(on)}
 pats.forEach((p,i)=>{if(p.size<2)return;for(let j=0;j<i;j++){const q=pats[j];if(q.size<2)continue;let same=0;p.forEach(x=>{if(q.has(x))same++});if(same/Math.max(p.size,q.size)>=.75){R.repeats++;break}}});
 /* longest run without a rest (in beats) */
 let run=0,best=0;for(let i=0;i<sorted.length;i++){if(i&&sorted[i].b-sorted[i-1].e>.4)run=0;run+=sorted[i].e-sorted[i].b;best=Math.max(best,run)}R.longest=best;
 return R}
/* musical feedback from an analysis: [{t:'good'|'try', s:sentence}], most useful first */
function soloFeedback(R,tier){const F=[];if(!R.notes)return[{t:'try',s:'I didn’t hear any notes. Check the level meter moves when you play, and that the band isn’t too loud for the microphone.'}];
 const all=R.notes,inside=(R.roles.root+R.roles.guide+R.roles.chord+R.roles.scale+R.roles.tension)/all,land=R.landings?R.landHit/R.landings:0;
 if(R.landings>=3){if(land>=.7)F.push({t:'good',s:`You landed on a chord note at ${R.landHit} of ${R.landings} chord changes, so the chords can be heard in your line.`});
  else F.push({t:'try',s:`You landed on a chord note at ${R.landHit} of ${R.landings} chord changes. Aim for the 3rd of each new chord on its first beat; it tells the listener the chord has changed.`})}
 if(tier>=2&&R.landings>=3&&R.landGuide/R.landings<.3)F.push({t:'try',s:'Try the guide tones (the 3rd and 7th) at the changes; they make the smoothest connections between chords.'});
 else if(tier>=2&&R.landings>=3&&R.landGuide/R.landings>=.4)F.push({t:'good',s:'Lots of 3rds and 7ths at the changes: that is how players make the harmony sing.'});
 if(inside<.7)F.push({t:'try',s:`About ${Math.round((1-inside)*100)}% of your notes were outside the suggested scales. Outside notes sound strong when they move by step to a chord note; otherwise keep to the scale for now.`});
 if(R.restFrac<.15&&R.bars>=4)F.push({t:'try',s:'You played almost without a break. Leave rests between ideas, like breaths in a sentence; it gives the band space to answer.'});
 else if(R.restFrac>.65)F.push({t:'try',s:'There was a lot of space. Space is good, but try joining two short ideas into a longer phrase.'});
 else F.push({t:'good',s:'Good balance of playing and space.'});
 if(R.repeats>=2)F.push({t:'good',s:`You repeated a rhythm ${R.repeats} times: repeating and changing an idea is what makes a solo sound planned.`});
 else if(R.bars>=8)F.push({t:'try',s:'Try a motif: play a short rhythm, then repeat it with different notes. It makes a solo easier to follow.'});
 if(R.lo!=null&&R.hi-R.lo<7&&R.notes>=12)F.push({t:'try',s:'Your notes stayed within a small range. Shape the chorus: start low and climb towards the end.'});
 if(R.perBar>6&&tier<=2)F.push({t:'try',s:'Lots of notes per bar. Slower notes, placed well, often say more at this stage.'});
 return F.slice(0,4)}
/* articulation from frames of one exercise: note-length ratio (sound vs. slot), attack time and steadiness */
function articulation(frames,slotSec){const N=segment(frames,{minDur:.04,gap:.03});if(N.length<2)return null;
 const ratios=[];for(let i=0;i<N.length-1;i++){const ioi=N[i+1].t-N[i].t;if(ioi>.05)ratios.push(Math.min(1,N[i].d/ioi))}
 /* attack: frames from the start of each note until the level reaches 80% of that note's peak */
 const atk=[],steady=[];N.forEach(n=>{const fr=frames.filter(f=>f.time>=n.t-.03&&f.time<=n.t+n.d);if(fr.length<3)return;const pk=Math.max(...fr.map(f=>f.rms||0));if(!pk)return;
  const hit=fr.find(f=>(f.rms||0)>=.8*pk);atk.push(hit?hit.time-fr[0].time:0);const mid=fr.slice(Math.floor(fr.length*.25),Math.ceil(fr.length*.75)).map(f=>f.rms||0);
  if(mid.length>2){const av=mid.reduce((a,b)=>a+b,0)/mid.length;const sd=Math.sqrt(mid.reduce((a,b)=>a+(b-av)*(b-av),0)/mid.length);steady.push(av?sd/av:0)}});
 const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
 return{notes:N.length,len:avg(ratios),attack:avg(atk),wobble:avg(steady),cents:avg(N.map(n=>Math.abs(n.cents||0)))}}
/* vibrato: rate (Hz) and width (cents, peak to peak) from voiced frames of one held note */
function vibrato(frames){const v=frames.filter(f=>f.voiced&&f.m!=null);if(v.length<20)return null;
 const t=v.map(f=>f.time),c=v.map(f=>f.m*100);const dur=t[t.length-1]-t[0];if(dur<.6)return null;
 /* remove slow drift with a moving average of about 0.35 s */
 const W=Math.max(3,Math.round(v.length*(.35/dur)));const d=c.map((x,i)=>{let s=0,n=0;for(let j=Math.max(0,i-W);j<=Math.min(c.length-1,i+W);j++){s+=c[j];n++}return x-s/n});
 let cross=0;for(let i=1;i<d.length;i++)if((d[i-1]<0)!==(d[i]<0))cross++;const rate=cross/2/dur;
 const sorted=d.slice().sort((a,b)=>a-b),p=q=>sorted[Math.min(sorted.length-1,Math.max(0,Math.floor(q*sorted.length)))];const width=p(.95)-p(.05);
 return{rate:Math.round(rate*10)/10,width:Math.round(width),dur:Math.round(dur*10)/10,centre:Math.round(c.reduce((a,b)=>a+b,0)/c.length)/100}}
function vibratoFeedback(V){if(!V)return'Hold one note for at least a second with vibrato, then stop.';const s=[];
 if(V.width<12)s.push('The vibrato is very narrow, almost a straight tone. Let the finger roll a little further.');
 else if(V.width>90)s.push('The vibrato is very wide. Narrow it for a sweeter sound; wide vibrato suits only big, passionate moments.');
 else s.push(`Width ${V.width} cents: a usable vibrato.`);
 if(V.rate&&V.rate<3.5)s.push(`Rate ${V.rate} per second is slow. Most players sit between 5 and 7.`);
 else if(V.rate>8)s.push(`Rate ${V.rate} per second is fast and can sound nervous. Try slowing to about 6.`);
 else if(V.rate)s.push(`Rate ${V.rate} per second, in the usual range (5–7).`);return s.join(' ')}
/* timing against a beat grid: onsets (s) vs beat times (s): mean offset and spread, in ms */
function timing(onsets,beats){const off=[];onsets.forEach(o=>{let best=null;for(const b of beats){const d=o-b;if(best==null||Math.abs(d)<Math.abs(best))best=d}if(best!=null&&Math.abs(best)<.25)off.push(best)});
 if(!off.length)return null;const av=off.reduce((a,b)=>a+b,0)/off.length;const sd=Math.sqrt(off.reduce((a,b)=>a+(b-av)*(b-av),0)/off.length);
 return{n:off.length,of:beats.length,mean:Math.round(av*1000),spread:Math.round(sd*1000)}}
/* just tuning: cents a note should sit from equal temperament for its place in a major or minor chord */
const JUST={0:0,7:2,4:-14,3:16,9:-16,8:14,10:-31,5:-2};
const JUSTN={0:'the root (match the bass exactly)',7:'the 5th (a hair wide, +2 cents)',4:'the major 3rd (low, about 14 cents flat)',3:'the minor 3rd (high, about 16 cents sharp)',9:'the 6th (low, about 16 cents flat)',10:'the 7th of a dominant chord (low)',5:'the 4th'};

/* ---------- ensemble pieces (originals) ---------- */
/* voice-lead a chord progression into 4 parts: soprano tune given or made, then bass on the root and inner parts filling the rest */
const SATB={S:[62,77],A:[55,72],T:[48,65],B:[40,55]};
function chorale(prog,keyPc,seed,durs){const R=rng('chorale:'+seed);const ch=prog.map(t=>roman(t,keyPc));const out={S:[],A:[],T:[],B:[]};let s=null,a=null,t=null,b=null;
 ch.forEach((c,i)=>{const pcs=chordPcs(c).slice(0,c.q==='7'||c.q==='m7'||c.q==='maj7'?4:3);const d=durs?durs[i]:2;
  b=b==null?clampOct(near(c.root,45),SATB.B[0],SATB.B[1]):(()=>{let x=near(c.root,b);if(x<SATB.B[0])x+=12;if(x>SATB.B[1]||x>50&&x-12>=SATB.B[0])x-=12;return x})();
  const opt=m=>{const r=[];for(const pc of pcs)for(let x=near(pc,m)-12;x<=near(pc,m)+12;x+=12)r.push(x);return r};
  const choose=(prev,rng0,avoid,mid,up,dn,vary)=>{const ref=prev==null?mid:prev;let c2=opt(ref).filter(x=>x>=rng0[0]&&x<=rng0[1]&&(up==null||x<=up)&&(dn==null||x>=dn));
   if(!c2.length)c2=opt(ref).filter(x=>(up==null||x<=up)&&(dn==null||x>=dn));
   if(!c2.length)c2=opt(ref).filter(x=>(up==null||x<=up)&&x>=rng0[0]-5);
   c2.sort((x,y)=>Math.abs(x-ref)-Math.abs(y-ref));let L=c2.filter(x=>!avoid.some(y=>pcOf(y)===pcOf(x)));if(!L.length)L=c2;
   if(vary&&L.length>1&&L[0]===prev&&R()<.85)return L[1];return L[0]};
  s=choose(s,SATB.S,[],67,null,b+7,true);
  if(i===ch.length-1)s=clampOct(near(c.root,s),SATB.S[0],SATB.S[1]);
  const have=[b,s];a=choose(a,SATB.A,have,62,s-1,b+3);have.push(a);t=choose(t,SATB.T,have,55,a-1,b+1);
  out.S.push({m:s,d});out.A.push({m:a,d});out.T.push({m:t,d});out.B.push({m:b,d})});return{ch,parts:out}}
/* canon: 4 two-bar segments over the same two chords, so any overlap is in harmony. Segment j for voice entering later */
function canon(keyPc){const I=keyPc,V=mod12(keyPc+7);const mk=(arr)=>arr.map(([o,d])=>({m:o==null?null:o,d}));
 /* written for the key of D in octave 4, transposed to the key */
 const sh=mod12(keyPc-2);const T=x=>x==null?null:x+sh;
 const seg=[
  [[66,4],[64,4]],                                   /* F#  | E          (I: 3rd, V: 5th) */
  [[62,2],[66,2],[61,2],[64,2]],                     /* D F# | C# E */
  [[69,.5],[66,.5],[62,.5],[66,.5],[69,1],[74,1],[73,.5],[69,.5],[64,.5],[69,.5],[73,1],[76,1]],
  [[74,1],[69,1],[66,1],[69,1],[73,1],[69,1],[64,1],[69,1]]
 ];
 const melody=[].concat(...seg.map(s=>s.map(([m,d])=>({m:T(m),d}))));
 return{melody,chords:[{root:I,q:'maj'},{root:V,q:'maj'}],segBeats:8,voices:3}}
/* the ensemble pieces: parts in beats [{m,d}], 4/4 */
function pieces(){
 const P=[];
 /* 1. a round */
 {const c=canon(2);const reps=3;const parts=[0,1,2].map(v=>{const p=[];if(v)p.push({m:null,d:8*v});for(let r=0;r<reps;r++)c.melody.forEach(x=>p.push(Object.assign({},x)));if(2-v)p.push({m:null,d:8*(2-v)});return p});
  /* a bass part: I and V, a bar each, all the way through */
  const tb=total(parts[0]),bass=[];for(let q=0;q<tb;q+=8){bass.push({m:38,d:4});if(q+4<tb)bass.push({m:33,d:4})}
  P.push({id:'round',n:'Round the Garden',grade:'Grades 1–2',tier:1,key:2,bpm:84,feel:'straight',skill:'Holding your own line while others play the same tune at a different time.',
   parts:[{n:'Voice 1 (first in)',notes:parts[0],role:'melody'},{n:'Voice 2 (in at bar 3)',notes:parts[1],role:'melody'},{n:'Voice 3 (in at bar 5)',notes:parts[2],role:'melody'},{n:'Bass',notes:bass,role:'bass'}]})}
 /* 2. a chorale with pauses */
 {const prog=['I','IV','V','I','VIm','IIm','V7','I','I','IIIm','IV','I','IIm7','V7','VIm','IV','I','V7','I'];const durs=[2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4];
  const r=chorale(prog,7,'evening',durs);const fermata=[7,11,18];
  P.push({id:'chorale',n:'Evening Chorale',grade:'Grades 3–4',tier:2,key:7,bpm:66,feel:'straight',skill:'Tuning chords and breathing together at pauses (fermatas).',fermata,
   parts:[{n:'Soprano',notes:r.parts.S,role:'melody'},{n:'Alto',notes:r.parts.A,role:'inner'},{n:'Tenor',notes:r.parts.T,role:'inner'},{n:'Bass',notes:r.parts.B,role:'bass'}]})}
 /* 3. a dance: tune, counter-melody (guide tones) and a bass ostinato, D minor */
 {const u={id:'dance',bars:['Im','Im','IVm','V7','Im','bVII','bVI','V7','Im','Im','IVm','V7','bVI','IVm','V7','Im'],tier:2,ctx:''};
  const ch=u.bars.map((t,i)=>Object.assign(roman(t,2),{bar:i,beat:0,beats:4}));const R=rng('dance');
  const tune=[];for(let b=0;b<16;b+=2)phrase(ch,b,b+2,62,79,b<8?2:3,'',R,{repeatCell:true,end:b===14}).forEach(x=>tune.push(x));
  const counter=guideLine(ch,55,69);const bass=[];ch.forEach(c=>{const r=clampOct(near(c.root,40),36,50);bass.push({m:r,d:1.5},{m:clampOct(r+7,36,52),d:1.5},{m:r,d:1})});
  P.push({id:'dance',n:'Market Dance',grade:'Grades 5–6',tier:3,key:2,bpm:116,feel:'straight',skill:'Locking into a syncopated groove, and balancing tune against accompaniment.',
   parts:[{n:'Tune',notes:tune.map(x=>({m:x.m,d:x.d})),role:'melody'},{n:'Counter-melody',notes:counter.map(x=>({m:x.m,d:x.d})),role:'inner'},{n:'Bass (3+3+2)',notes:bass,role:'bass'}]})}
 /* 4. a swing soli: three-part section over a ii–V–I blues-ish form */
 {const u=UNIT.twofive,ch=chart(u,10);const R=rng('soli');const lead=[];for(let b=0;b<12;b+=2)phrase(ch,b,b+2,65,82,3,'',R,{repeatCell:true,end:b===10}).forEach(x=>lead.push(x));
  /* harmony parts follow the lead's rhythm, a chord note below it */
  const under=(L,steps)=>L.map(x=>{if(x.m==null)return{m:null,d:x.d};const c=ch[x.c],pcs=chordPcs(c);let m=x.m-1;let n=0;while(m>x.m-12){if(pcs.includes(mod12(m))){n++;if(n===steps)break}m--}return{m,d:x.d}});
  const bass=walk(ch,40,55,'soli').map(x=>({m:x.m,d:1}));
  P.push({id:'soli',n:'Sectional Swing',grade:'Grades 7–8',tier:4,key:10,bpm:132,feel:'swing',skill:'Swing phrasing as a section: matching note lengths, accents and cut-offs with the lead.',
   parts:[{n:'Lead',notes:lead.map(x=>({m:x.m,d:x.d})),role:'melody'},{n:'Second',notes:under(lead,1),role:'inner'},{n:'Third',notes:under(lead,2),role:'inner'},{n:'Walking bass',notes:bass,role:'bass'}]})}
 return P}
/* move a part by octaves into an instrument's range (best fit) */
function fitPart(notes,lo,hi){const ms=notes.filter(x=>x.m!=null).map(x=>x.m);if(!ms.length)return notes.map(x=>Object.assign({},x));let best=0,bs=-1e9;
 for(let o=-4;o<=4;o++){const sh=o*12;const out=ms.filter(m=>m+sh<lo||m+sh>hi).length;const mid=(Math.min(...ms)+Math.max(...ms))/2+sh;const sc=-out*10-Math.abs(mid-(lo+(hi-lo)*.45))/12;if(sc>bs){bs=sc;best=sh}}
 return notes.map(x=>({m:x.m==null?null:x.m+best,d:x.d}))}
const total=M=>M.reduce((s,x)=>s+x.d,0);

/* ---------- conductor plans for "follow the leader": beat times from a tempo map ---------- */
/* segments: [{beats, bpm, to (bpm at the end, for rit./accel.), hold (seconds added after the last beat, for a pause)}] */
function beatTimes(plan){const out=[];let t=0;plan.forEach(s=>{const n=s.beats;for(let i=0;i<n;i++){out.push(t);const f=n>1?i/(n-1):0;const bpm=s.to?s.bpm+(s.to-s.bpm)*f:s.bpm;t+=60/bpm}if(s.hold)t+=s.hold});return{times:out,end:t}}
const CONDUCT=[
 {id:'steady',n:'Steady, then a ritardando',tier:1,plan:[{beats:12,bpm:84},{beats:4,bpm:84,to:56},{beats:1,bpm:56,hold:1.5}]},
 {id:'pause',n:'Pauses (fermatas)',tier:2,plan:[{beats:8,bpm:76},{beats:1,bpm:76,hold:1.6},{beats:8,bpm:76},{beats:1,bpm:76,hold:2}]},
 {id:'accel',n:'Accelerando and a tempo',tier:3,plan:[{beats:8,bpm:72},{beats:8,bpm:72,to:112},{beats:8,bpm:112},{beats:4,bpm:112,to:72},{beats:4,bpm:72}]},
 {id:'rubato',n:'Rubato: push and pull',tier:4,plan:[{beats:4,bpm:80,to:96},{beats:4,bpm:96,to:70},{beats:1,bpm:70,hold:.8},{beats:6,bpm:88},{beats:4,bpm:88,to:60},{beats:1,bpm:60,hold:1.6}]}];

/* ---------- following a written line: expected [{t (s), m}] vs heard notes [{t,d,m}] ---------- */
function lineMatch(exp,heard,tol){tol=tol||.18;const used=new Set();let hit=0,oct=0;const offs=[],res=[];
 exp.forEach(e=>{if(e.m==null)return;let best=-1,bd=1e9;heard.forEach((h,i)=>{if(used.has(i))return;const d=Math.abs(h.t-e.t);if(d<tol+.12&&d<bd){bd=d;best=i}});
  if(best<0){/* a held (tied) note that is still sounding counts too */const hh=heard.find(h=>h.t<e.t&&h.t+(h.d||0)>e.t+.1&&pcOf(h.m)===pcOf(e.m));if(hh){if(hh.m===e.m)hit++;else oct++;res.push({ok:true,held:true,off:0});return}res.push({ok:false,miss:true});return}const h=heard[best];used.add(best);
  if(h.m===e.m){hit++;offs.push(h.t-e.t);res.push({ok:true,off:h.t-e.t,cents:h.cents||0})}else if(pcOf(h.m)===pcOf(e.m)){oct++;offs.push(h.t-e.t);res.push({ok:true,oct:true,off:h.t-e.t})}else res.push({ok:false,m:h.m,want:e.m})});
 const n=exp.filter(e=>e.m!=null).length,av=offs.length?offs.reduce((a,b)=>a+b,0)/offs.length:0;
 return{n,hit,oct,extra:heard.length-used.size,mean:Math.round(av*1000),res}}
function lineFeedback(L,what){if(!L||!L.n)return['Nothing to check yet.'];const s=[];const all=L.hit+L.oct;
 if(!all)return['I didn’t hear the notes of the line. Check the level meter moves when you play, and use headphones so the microphone hears you, not the band.'];
 s.push(`${all} of ${L.n} ${what||'notes'} heard on time and on the right note${L.oct?` (${L.oct} in another octave)`:''}.`);
 if(L.mean>60)s.push(`You were about ${L.mean} ms late on average: listen to the bass and place your notes with it.`);else if(L.mean<-60)s.push(`You were about ${-L.mean} ms early on average: you’re rushing, so let the beat come to you.`);
 else if(all>=L.n*.6)s.push('Your timing sat right with the band.');
 if(all<L.n*.6)s.push('Slow the tempo down until the line feels easy, then speed up again.');return s}
/* onsets from levels alone (for strums and chords): a sharp rise after a dip */
function onsets(frames,o){o=o||{};const out=[];let last=-1,floor=0;for(let i=1;i<frames.length;i++){const a=frames[i-1].rms||0,b=frames[i].rms||0;floor=floor*.97+Math.min(a,b)*.03;
 if(b>(o.min||.02)&&b>a*1.6&&b>floor*2.5&&frames[i].time-last>(o.gap||.09)){out.push(frames[i].time);last=frames[i].time}}return out}

/* ---------- bowing strokes ---------- */
/* part: [from, to] along the bow (0 = frog, 1 = tip); speed, weight 0..1; contact 0 (by the fingerboard) .. 1 (by the bridge)
   motion for the animation: smooth, bite (quick start then stop), lift (off the string), bounce, slur, cross
   aim: target note-length ratio and attack time (s) for the microphone check */
const STROKES=[
 {id:'detache',n:'Détaché',tier:1,what:'Separate bows, one note per bow, smooth and joined: the basic stroke.',how:['Use the middle of the bow.','Keep the bow straight, parallel to the bridge.','Change bow direction without a gap or an accent.'],part:[.35,.7],speed:.5,weight:.5,contact:.5,motion:'smooth',ex:'detache',aim:{len:[.85,1],attack:[0,.09]},faults:['Bumps at each bow change: relax the fingers so they cushion the change.','Bow drifting towards the fingerboard: watch the contact point in a mirror.']},
 {id:'legato',n:'Legato and slurs',tier:1,what:'Several notes in one bow, joined without breaks.',how:['Plan the bow: share it out between the notes.','Left-hand fingers change the notes; the bow keeps moving at an even speed.','Keep the weight steady across string crossings.'],part:[.05,.95],speed:.35,weight:.5,contact:.5,motion:'slur',ex:'legato',aim:{len:[.9,1],attack:[0,.12]},faults:['Running out of bow: use less bow per note at the start of the slur.','Notes bulging in the middle of the bow: keep the speed even.']},
 {id:'staccato',n:'Staccato',tier:2,what:'Short notes with the bow stopping on the string between them.',how:['Small strokes in the middle or upper half.','Stop the bow on the string after each note.','Keep each note ringing clearly before the stop.'],part:[.45,.7],speed:.6,weight:.55,contact:.55,motion:'bite',ex:'staccato',aim:{len:[.35,.7],attack:[0,.07]},faults:['Notes too long: stop sooner.','Crunchy starts: less weight before you move.']},
 {id:'distrib',n:'Bow distribution',tier:2,what:'Planning how much bow each note gets, so long and short notes have the same volume.',how:['Long notes: slow bow. Short notes: fast bow, or less bow.','Mark the bow in quarters with stickers to practise.','Save bow before a long note.'],part:[0,1],speed:.4,weight:.5,contact:.5,motion:'smooth',ex:'distrib',aim:{len:[.85,1],attack:[0,.12]},faults:['Loud short notes after long ones: use less bow on the short notes.']},
 {id:'cross',n:'String crossings',tier:3,what:'Moving between strings smoothly by changing the arm level.',how:['Move the whole arm to the new string level, led by the elbow.','For quick crossings, a small wrist and finger movement.','Keep the bow on the string and the contact point the same.'],part:[.3,.7],speed:.5,weight:.5,contact:.5,motion:'cross',ex:'cross',aim:{len:[.85,1],attack:[0,.1]},faults:['Touching the string in between: crossing too late or too far.','Scratchy crossings: keep the weight while you move.']},
 {id:'martele',n:'Martelé',tier:3,what:'A hammered stroke: a strong, clean bite, a fast bow, then a full stop on the string.',how:['Set the bow into the string with weight before you move.','Release the weight the moment the bow moves fast.','Stop the bow; the note rings in the silence.'],part:[.5,.9],speed:.9,weight:.85,contact:.6,motion:'bite',ex:'martele',aim:{len:[.4,.75],attack:[0,.04]},faults:['No bite: more weight set in before the stroke.','Pressed, crunchy sound: release weight as soon as the bow moves.']},
 {id:'loure',n:'Louré and hooked bowing',tier:3,what:'Several notes in one bow direction, gently separated (louré), or a dotted rhythm taken in one bow (hooked).',how:['Keep the bow moving the same way and lighten it between the notes.','For a hooked dotted rhythm, stop slightly before the short note.'],part:[.3,.8],speed:.45,weight:.5,contact:.5,motion:'slur',ex:'loure',aim:{len:[.7,.95],attack:[0,.1]},faults:['Notes running together: lighten the bow a little more between them.']},
 {id:'contact',n:'Contact point and tone colour',tier:4,what:'Where the bow touches the string changes the tone: near the bridge is bright and loud, near the fingerboard is soft and veiled.',how:['Forte: more weight, slower bow, closer to the bridge.','Piano: less weight, quicker bow, closer to the fingerboard.','Sul ponticello (on the bridge) and sul tasto (over the fingerboard) are special colours.'],part:[.2,.9],speed:.4,weight:.6,contact:.85,motion:'smooth',ex:'contact',aim:{len:[.85,1],attack:[0,.15]},faults:['Whistling or a thin sound: too fast and too light for that contact point.']},
 {id:'spiccato',n:'Spiccato',tier:5,what:'A bounced stroke: the bow drops onto the string and lifts off for each note.',how:['Just below the middle of the bow, near the balance point.','Drop the bow from a small height in a curved, U-shaped path.','Let the bow’s own spring do the work; the hand only guides it.'],part:[.3,.5],speed:.7,weight:.35,contact:.4,motion:'lift',ex:'spiccato',aim:{len:[.25,.6],attack:[0,.04]},faults:['Bow skidding along the string: make the path more curved.','Uneven bounces: same height and same part of the bow each time.']},
 {id:'colle',n:'Collé',tier:6,what:'A pinched, very short stroke from the fingers, starting on the string and lifting off.',how:['Set the bow on the string near the frog.','Pinch with the fingers to make a tiny, sharp stroke, then lift.','Mostly fingers; the arm only carries the hand.'],part:[.05,.2],speed:.8,weight:.7,contact:.55,motion:'bite',ex:'colle',aim:{len:[.15,.45],attack:[0,.03]},faults:['Stroke too long: use less bow, just a pinch.']},
 {id:'sautille',n:'Sautillé',tier:7,what:'A fast, bouncing stroke where the bow stays close to the string and bounces by itself.',how:['Start with a fast, small détaché at the balance point.','Lighten the hold and let the bow’s spring take over.','Speed and place in the bow decide whether it bounces.'],part:[.4,.55],speed:.95,weight:.3,contact:.45,motion:'bounce',ex:'sautille',aim:{len:[.3,.75],attack:[0,.03]},faults:['Not bouncing: move to the balance point and play faster.','Bouncing too high: hold the bow a little more firmly.']},
 {id:'ricochet',n:'Ricochet',tier:8,what:'Several bounces in one bow stroke, started by one throw of the bow.',how:['Throw the bow onto the string in the upper half.','Let it bounce freely: 2, 3 or 4 notes in one direction.','Practise on an open string first, then across strings.'],part:[.55,.85],speed:.7,weight:.25,contact:.45,motion:'bounce',ex:'ricochet',aim:{len:[.2,.6],attack:[0,.04]},faults:['Uneven bounces: throw from a consistent height.']},
 {id:'upstacc',n:'Up-bow staccato',tier:8,what:'Many short, separated notes in one up-bow, each started by a small pulse.',how:['Start slow: small stops in one up-bow from the tip.','Pulse from the fingers and the forearm together.','Build speed over weeks; keep it relaxed.'],part:[.95,.4],speed:.5,weight:.6,contact:.55,motion:'bite',ex:'upstacc',aim:{len:[.3,.7],attack:[0,.05]},faults:['Stiffness: if the arm locks, stop and shake out.']}
];
/* picking hand for guitar (guitar, electric) */
const PICKING=[
 {id:'alt',n:'Alternate picking',tier:1,what:'Down, up, down, up: the pick alternates on every note.',how:['Small movement from the wrist, not the arm.','Downstrokes on the beat, upstrokes off the beat.','Keep the pick angle slightly turned, so it glides through the string.'],ex:'alt',aim:{even:30},faults:['Big movements: keep the pick close to the strings.']},
 {id:'strum',n:'Strumming patterns',tier:1,what:'Keeping the strumming arm moving down and up all the time, and only touching the strings when the pattern says.',how:['The arm never stops: down on the beat, up between.','Miss the strings on purpose for the silent strokes.','Loosen the wrist.'],ex:'strum',aim:{even:40},faults:['Stopping the arm on the silent strokes: keep it swinging.']},
 {id:'pima',n:'Fingerstyle (p-i-m-a)',tier:2,what:'Thumb (p) for the bass strings, first, second and third fingers (i, m, a) for the treble strings.',how:['Thumb plays the bass notes, fingers stay on their strings.','Pluck towards the palm, not up and away.','Start with p-i-m-a patterns on one chord.'],ex:'pima',aim:{even:35},faults:['Hand bouncing: rest the thumb on a string when it’s not playing.']},
 {id:'mute',n:'Palm muting',tier:2,what:'The edge of the picking hand rests on the strings by the bridge to make a short, chunky sound.',how:['Rest the side of the palm just on the saddle.','Move it further onto the strings for a darker sound.','Keep picking with the same strength.'],ex:'mute',aim:{even:30},faults:['No pitch left: move the palm back towards the bridge.']},
 {id:'legato',n:'Hammer-ons and pull-offs',tier:3,what:'Sounding notes with the fretting hand alone, for smooth lines.',how:['Hammer: bring the finger down firmly just behind the fret.','Pull: flick the finger slightly downwards as it lifts.','Keep the volume of the picked and unpicked notes the same.'],ex:'legatoG',aim:{even:40},faults:['Weak pull-offs: flick the string, don’t just lift.']},
 {id:'hybrid',n:'Hybrid picking',tier:5,what:'Pick and fingers together: the pick takes the lower strings, the middle and ring fingers the higher ones.',how:['Hold the pick between thumb and first finger as usual.','Pluck with the middle and ring fingers.','Great for country and jazz chord stabs.'],ex:'hybrid',aim:{even:35},faults:['Pick angle changing: keep the pick hand still.']},
 {id:'trem',n:'Tremolo picking',tier:6,what:'Very fast alternate picking on one note for a sustained, shimmering sound.',how:['Tiny movements from a loose wrist.','Pick lightly near the bridge.','Lock the speed to a subdivision (semiquavers) before going free.'],ex:'trem',aim:{even:25},faults:['Arm tension: shake out and start slower.']},
 {id:'sweep',n:'Sweep picking',tier:8,what:'One pick stroke drags across several strings in an arpeggio, each note sounded separately.',how:['Let the pick fall through the strings in one motion.','Lift each fretting finger as the next note sounds.','Mute the strings you have passed.'],ex:'sweep',aim:{even:30},faults:['Notes blurring into a chord: lift the fretting fingers in time.']}
];
/* breathing and articulation for wind and brass (added when those instruments arrive) */
const WIND=[
 {id:'long',n:'Long tones',tier:1,what:'Holding one note with a steady sound, pitch and volume.',how:['Breathe low and full; let the belly expand.','Start the note with the tongue, then keep the air steady.','Hold for 8 slow counts, then rest.'],ex:'long',aim:{len:[.9,1],attack:[0,.12]},faults:['Pitch sagging at the end: keep the air support up.']},
 {id:'tongue',n:'Tonguing (“ta” and “da”)',tier:1,what:'Starting each note with the tongue, like saying “ta” (clear) or “da” (soft).',how:['The tongue touches behind the top teeth (or the reed) and releases.','The air keeps flowing; the tongue only interrupts it.'],ex:'tongue',aim:{len:[.75,.95],attack:[0,.06]},faults:['Air stopping between notes: keep blowing through the tonguing.']},
 {id:'stacc',n:'Staccato tonguing',tier:2,what:'Short, light notes with space between them.',how:['Lighter “tut” syllable.','Keep the air ready behind the tongue.'],ex:'staccato',aim:{len:[.35,.7],attack:[0,.05]},faults:['Notes too long: shorten with the air, not the throat.']},
 {id:'slur',n:'Slurs and lip slurs',tier:2,what:'Moving between notes without tonguing; on brass, between notes of the same fingering with the lips and air.',how:['Tongue only the first note.','Faster air for higher notes, slower for lower ones.'],ex:'legato',aim:{len:[.9,1],attack:[0,.12]},faults:['Bumps: keep the air even.']},
 {id:'double',n:'Double tonguing',tier:6,what:'“Ta-ka” tonguing for fast repeated notes.',how:['Say “ta-ka-ta-ka” slowly, then on the instrument.','Make the “ka” as strong as the “ta”.'],ex:'double',aim:{len:[.4,.8],attack:[0,.05]},faults:['Uneven pairs: practise “ka” alone.']}
];
/* exercises: a list of {m, d, bow, sl, sle} on the instrument (sounding MIDI), from its open strings and range */
function strokeEx(id,I){const [lo,hi]=rangeFor(I);const opens=(I&&I.open&&I.open.length?I.open.slice().sort((a,b)=>a-b):[lo,lo+7,lo+14,lo+21]);
 const s2=opens[Math.min(1,opens.length-1)],majS=[0,2,4,5,7,9,11,12].map(v=>s2+v).filter(m=>m<=hi),up=majS,down=majS.slice().reverse();
 const sc=up.concat(down.slice(1));const N=(m,d,o)=>Object.assign({m,d},o||{});const L=[];
 const alt=(arr,d)=>arr.forEach((m,i)=>L.push(N(m,d,{bow:i%2?'up':'down'})));
 switch(id){
  case'detache':alt([s2,s2,s2,s2].concat(sc),1);break;
  case'legato':for(let i=0;i<sc.length-1;i+=2){L.push(N(sc[i],1,{sl:true}),N(sc[i+1],1,{sle:true}))}break;
  case'staccato':case'tongue':sc.forEach((m,i)=>{L.push(N(m,.5,{bow:i%2?'up':'down'}),N(null,.5))});break;
  case'distrib':for(let i=0;i<4;i++){L.push(N(s2+(i%2?7:0),3,{bow:'down'}),N(s2+(i%2?7:0),1,{bow:'up'}))}break;
  case'cross':{const a=opens[0],b=opens[Math.min(1,opens.length-1)];for(let i=0;i<4;i++)L.push(N(a,.5,{sl:true}),N(b,.5),N(a,.5),N(b,.5,{sle:true}));opens.slice(0,3).forEach((m,i)=>L.push(N(m,1,{bow:i%2?'up':'down'})));L.push(N(opens[0],1,{bow:'up'}));break}
  case'martele':case'colle':sc.forEach((m,i)=>{L.push(N(m,id==='colle'?.5:.75,{bow:i%2?'up':'down'}),N(null,id==='colle'?.5:.25))});break;
  case'loure':for(let i=0;i+1<sc.length;i+=2){L.push(N(sc[i],1.5,{bow:i%4?'up':'down',sl:true}),N(sc[i+1],.5,{sle:true}))}break;
  case'contact':[s2,s2+7,s2+12>hi?s2+5:s2+12].forEach(m=>{L.push(N(m,4,{bow:'down'}),N(m,4,{bow:'up'}))});break;
  case'spiccato':case'sautille':case'double':case'trem':sc.forEach(m=>{for(let k=0;k<(id==='spiccato'?2:4);k++)L.push(N(m,id==='spiccato'?.5:.25,{bow:k%2?'up':'down'}))});break;
  case'ricochet':up.forEach(m=>{L.push(N(m,1/3,{bow:'down',sl:true}),N(m,1/3),N(m,1/3,{sle:true}),N(m,1,{bow:'up'}))});break;
  case'upstacc':for(let i=0;i<4;i++){up.slice(0,4).forEach((m,k)=>L.push(N(m,.5,k===0?{bow:'up',sl:true}:k===3?{sle:true}:{})));}break;
  case'long':[s2,s2+2,s2+4,s2+5].forEach(m=>{L.push(N(m,6),N(null,2))});break;
  case'strum':case'mute':case'hybrid':case'pima':case'alt':case'legatoG':case'sweep':default:alt(sc,id==='trem'?.25:.5)}
 return L}
/* strumming patterns: 8 quaver slots, 'D' down, 'U' up, '' a silent stroke */
const STRUMS=[{n:'Down on every beat',p:['D','','D','','D','','D',''],tier:1},{n:'Down, down-up',p:['D','','D','U','D','','D','U'],tier:1},
 {n:'The “island” pattern',p:['D','','D','U','','U','D','U'],tier:2},{n:'Syncopated pop',p:['D','','','U','','U','D','U'],tier:3},{n:'Funk sixteenths feel',p:['D','U','','U','D','','D','U'],tier:4}];

/* ---------- guitar comping shapes: shell voicings, root on the 6th or 5th string ----------
   each shape: frets relative to the root fret, per string (6..1); null = not played */
const SHELL={
 6:{maj7:[0,null,1,1,null,null],'6':[0,null,-1,1,null,null],'7':[0,null,0,1,null,null],m7:[0,null,0,0,null,null],m6:[0,null,-1,0,null,null],m7b5:[0,null,0,0,null,null],dim7:[0,null,-1,0,null,null],'7b9':[0,null,0,1,null,null],alt:[0,null,0,1,null,null],maj:[0,null,null,1,0,null],m:[0,null,null,0,0,null],sus:[0,null,0,2,null,null],mmaj7:[0,null,1,0,null,null]},
 5:{maj7:[null,0,null,1,2,null],'6':[null,0,null,-1,2,null],'7':[null,0,null,0,2,null],m7:[null,0,null,0,1,null],m6:[null,0,null,-1,1,null],m7b5:[null,0,1,0,1,null],dim7:[null,0,1,-1,1,null],'7b9':[null,0,null,0,2,null],alt:[null,0,null,0,2,null],maj:[null,0,2,2,2,null],m:[null,0,2,2,1,null],sus:[null,0,null,0,3,null],mmaj7:[null,0,null,1,1,null]}};
const GOPEN=[40,45,50,55,59,64];/* strings 6..1 */
function shell(c,prevFret){let best=null;for(const rs of[6,5]){const open=GOPEN[6-rs];let f=mod12(c.root-open);if(f<1)f+=12;
 for(const ff of[f,f+12])if(ff<=14){const sh=SHELL[rs][c.q]||SHELL[rs]['7'];const frets=sh.map(x=>x==null?null:ff+x);if(frets.some(x=>x!=null&&x<0))continue;
  const sc=Math.abs(ff-(prevFret==null?5:prevFret));if(!best||sc<best.sc)best={sc,root:rs,fret:ff,frets,midi:frets.map((x,i)=>x==null?null:GOPEN[i]+x)}}}
 return best}

return{lineMatch,lineFeedback,onsets,STROKES,PICKING,WIND,strokeEx,STRUMS,SHELL,GOPEN,shell,PCN,PCS,pcOf,mod12,rng,SCALES,Q,parse,roman,rootName,cname,chordPcs,guidePcs,scalesFor,role,degName,UNITS,UNIT,chart,tierOf,RANGE,rangeFor,near,clampOct,
 rootsLine,arpLine,guideLine,scaleLine,phrase,head,call,chordAt,swingPos,walk,twoFeel,voicing,comp,segment,analyseSolo,soloFeedback,articulation,vibrato,vibratoFeedback,timing,JUST,JUSTN,
 SATB,chorale,canon,pieces,fitPart,total,beatTimes,CONDUCT};
})();


/* ---------- Workshop: band sounds, scheduler and microphone ---------- */
const W$=id=>document.getElementById(id);
/* each section adds its own handlers here */
const WHOOK={click:[],change:[],input:[],live:{},after:[],stop:[]},WACTX={};
const WE=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const WLSget=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(_){return d}},WLSset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}};
/* settings only: nothing personal is stored */
const WS=Object.assign({tab:'impro',unit:'blues',keys:{},bpms:{},feel:'swing',tiers:{},step:'hear',chor:2,hearLine:true,crMode:'answer',bandVol:.8,written:true,
 piece:'round',parts:{},pbpm:{},hearMine:false,drill:'pieces',tuneNote:4,tuneKey:0,cplan:'steady',csound:'pulse',stroke:'detache',pick:'alt',strum:1,sbpm:72,xtra:'vib',
 drone:0,droneIv:7,wunit:'blues'},WLSget('sc-workshop',{}));
const wsave=()=>{const c=Object.assign({},WS);WLSset('sc-workshop',c)};
const PROG=WLSget('sc-workshop-prog',{});const progSet=(k,v)=>{if(!(PROG[k]>=v)){PROG[k]=v;WLSset('sc-workshop-prog',PROG)}};
/* the current instrument (also instruments added later: viola, saxophone, trumpet) */
const WI=()=>{try{return inst}catch(_){return null}};
const wid=()=>(WI()||{}).id||'cello';
const FAMS={};/* instId -> 'bowed' | 'plucked' | 'wind', from SCWorkshop.setFamily */
const wfam=()=>{const I=WI()||{};if(FAMS[I.id])return FAMS[I.id];if(I.family)return I.family;if(I.wind||/sax|trumpet|tpt|horn|clar|flute|trom|^alto|^tenor/i.test(I.id||''))return'wind';return I.bowed?'bowed':'plucked'};
const wname=()=>(WI()||{}).name||'your instrument';
const wrange=()=>WC.rangeFor(WI());
const wshift=()=>{const I=WI()||{};return I.wshift||0};
const FIF={0:0,7:1,2:2,9:3,4:4,11:5,6:6,5:-1,10:-2,3:-3,8:-4,1:-5};
/* written note name for a sounding MIDI note, in a key signature (fifths) */
function wnm(m,fifths){if(m==null)return'rest';const w=Math.round(m)+wshift();try{const s=spell(w,fifths||0);return noteName(s)+(Math.floor((w-(s.alt||0))/12)-1)}catch(_){return WC.PCN[WC.pcOf(w)]+(Math.floor(w/12)-1)}}
/* chord names as the player reads them: transposing instruments (e.g. a saxophone) see their written key */
const tpc=()=>WS.written?WC.mod12(wshift()):0;
const wcn=(c,keyPc)=>WC.cname({root:WC.mod12(c.root+tpc()),q:c.q},WC.mod12(keyPc+tpc()));
const keyLabel=(pc,minor)=>WC.rootName(WC.mod12(pc+tpc()),WC.mod12(pc+tpc()))+(minor?' minor':' major');

/* ---------- audio ---------- */
const BD={a:null,out:null,buf:null,bufA:null,on:false,tm:0,ev:[],i:0,t0:0,spb:.5,swing:false,ratio:.62,times:null,end:0,onEnd:null,kind:'',srcs:[]};
function wbus(){const a=audio();if(!a)return null;if(!BD.out||BD.a!==a){BD.a=a;BD.out=a.createGain();BD.out.gain.value=WS.bandVol;
  try{BD.out.connect(typeof master!=='undefined'&&master?master:a.destination)}catch(_){BD.out.connect(a.destination)}}
 if(!BD.buf||BD.bufA!==a){BD.buf=drumBufs(a);BD.bufA=a}return BD.out}
/* drum sounds, made once as sample buffers */
function drumBufs(a){const sr=a.sampleRate,mk=(sec,fn)=>{const n=Math.floor(sr*sec),b=a.createBuffer(1,n,sr),d=b.getChannelData(0);fn(d,n,sr);let pk=0;for(let i=0;i<n;i++)pk=Math.max(pk,Math.abs(d[i]));if(pk)for(let i=0;i<n;i++)d[i]/=pk;return b};
 const R=WC.rng('drums');const nz=()=>R()*2-1;
 const hp=(d,k)=>{let y=0,x0=0;for(let i=0;i<d.length;i++){const x=d[i];y=k*(y+x-x0);x0=x;d[i]=y}};
 const lp=(d,k)=>{let y=0;for(let i=0;i<d.length;i++){y+=k*(d[i]-y);d[i]=y}};
 const B={};
 B.ride=mk(1.4,(d,n,sr)=>{const P=[];for(let k=0;k<14;k++)P.push([2800+R()*6500,R()*6.28,.4+R()*.6]);for(let i=0;i<n;i++){const t=i/sr;let s=0;for(const[f,ph,a2]of P)s+=a2*Math.sin(6.283*f*t+ph);d[i]=(s*.06+nz()*.25)*Math.exp(-t*2.6)*(t<.002?t/.002:1)+(t<.012?nz()*.6*(1-t/.012):0)}hp(d,.9)});
 B.hat=mk(.09,(d,n,sr)=>{for(let i=0;i<n;i++){const t=i/sr;d[i]=nz()*Math.exp(-t*55)}hp(d,.6)});
 B.foot=mk(.12,(d,n,sr)=>{for(let i=0;i<n;i++){const t=i/sr;d[i]=nz()*Math.exp(-t*38)*(t<.004?t/.004:1)}hp(d,.75)});
 B.snare=mk(.3,(d,n,sr)=>{for(let i=0;i<n;i++){const t=i/sr;d[i]=nz()*Math.exp(-t*16)+Math.sin(6.283*190*t)*Math.exp(-t*30)*.5}hp(d,.92);lp(d,.5)});
 B.brush=mk(.5,(d,n,sr)=>{for(let i=0;i<n;i++){const t=i/sr;d[i]=nz()*Math.sin(Math.PI*Math.min(1,t/.5))*.8}hp(d,.97);lp(d,.35)});
 B.kick=mk(.3,(d,n,sr)=>{let ph=0;for(let i=0;i<n;i++){const t=i/sr,f=48+70*Math.exp(-t*30);ph+=6.283*f/sr;d[i]=Math.sin(ph)*Math.exp(-t*12)}});
 B.rim=mk(.06,(d,n,sr)=>{for(let i=0;i<n;i++){const t=i/sr;d[i]=(Math.sin(6.283*1750*t)*.7+nz()*.4)*Math.exp(-t*90)}});
 B.shaker=mk(.08,(d,n,sr)=>{for(let i=0;i<n;i++){const t=i/sr;d[i]=nz()*Math.sin(Math.PI*t/.08)}hp(d,.6)});
 B.stick=mk(.05,(d,n,sr)=>{for(let i=0;i<n;i++){const t=i/sr;d[i]=(Math.sin(6.283*2500*t)+.6*Math.sin(6.283*3900*t)+nz()*.3)*Math.exp(-t*110)}});
 return B}
function play(name,t,v,pan){const a=BD.a,b=BD.buf&&BD.buf[name];if(!a||!b)return;const s=a.createBufferSource(),g=a.createGain();s.buffer=b;g.gain.value=v;s.connect(g);
 if(pan&&a.createStereoPanner){const p=a.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(BD.out)}else g.connect(BD.out);s.start(t);BD.srcs.push(s);s.onended=()=>{const i=BD.srcs.indexOf(s);if(i>=0)BD.srcs.splice(i,1)}}
const hz=m=>440*Math.pow(2,(m-69)/12);
/* plucked double bass: a soft attack, a woody body and a fading tail */
function wbass(t,m,d,v){const a=BD.a,f=hz(m),o=a.createOscillator(),o2=a.createOscillator(),lpf=a.createBiquadFilter(),g=a.createGain();o.type='triangle';o2.type='sine';o.frequency.value=f;o2.frequency.value=f*2;
 const g2=a.createGain();g2.gain.value=.25;lpf.type='lowpass';lpf.Q.value=1.2;lpf.frequency.setValueAtTime(f*9,t);lpf.frequency.exponentialRampToValueAtTime(f*2.2,t+.18);
 o.connect(lpf);o2.connect(g2);g2.connect(lpf);lpf.connect(g);g.connect(BD.out);const e=t+Math.max(.12,d);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.55*v,t+.008);g.gain.exponentialRampToValueAtTime(.22*v,t+.25);g.gain.setValueAtTime(.22*v*Math.exp(-(d-.25)*1.2),e);g.gain.exponentialRampToValueAtTime(.0001,e+.08);
 o.start(t);o2.start(t);o.stop(e+.1);o2.stop(e+.1)}
/* comping: the clean electric guitar samples when they're loaded, otherwise a soft electric piano */
let compReady=false;function compLoad(){if(compReady)return;try{const p=loadDir('electric');if(p&&p.then)p.then(()=>{compReady=!!(typeof BK!=='undefined'&&BK.electric&&BK.electric.state==='ready')})}catch(_){}}
function wcomp(t,ms,d,v){const a=BD.a;const bk=typeof BK!=='undefined'&&BK.electric;
 ms.forEach((m,i)=>{const tt=t+i*.008;
  if(compReady&&bk&&bk.list&&bk.list.length){let s=bk.list[0];for(const x of bk.list)if(Math.abs(x.m-m)<Math.abs(s.m-m))s=x;const src=a.createBufferSource(),g=a.createGain(),lpf=a.createBiquadFilter();
   src.buffer=s.buf;src.playbackRate.value=Math.pow(2,(m-s.m-(s.c||0)/100)/12);lpf.type='lowpass';lpf.frequency.value=2600;src.connect(lpf);lpf.connect(g);g.connect(BD.out);
   const e=tt+Math.max(.15,d);g.gain.setValueAtTime(.22*v,tt);g.gain.setValueAtTime(.22*v,e);g.gain.setTargetAtTime(0,e,.05);src.start(tt);src.stop(e+.4)}
  else{const f=hz(m),o=a.createOscillator(),o2=a.createOscillator(),g=a.createGain(),g2=a.createGain();o.type='sine';o2.type='sine';o.frequency.value=f;o2.frequency.value=f*4.01;g2.gain.value=.12;
   o.connect(g);o2.connect(g2);g2.connect(g);g.connect(BD.out);const e=tt+Math.max(.15,d);g.gain.setValueAtTime(.0001,tt);g.gain.exponentialRampToValueAtTime(.09*v,tt+.01);g.gain.exponentialRampToValueAtTime(.04*v,tt+.3);g.gain.setValueAtTime(.04*v,e);g.gain.exponentialRampToValueAtTime(.0001,e+.12);
   o.start(tt);o2.start(tt);o.stop(e+.15);o2.stop(e+.15)}})}
/* a bowed ensemble voice (the other players in Ensemble) */
function wbow(t,m,d,v,pan,soft){const a=BD.a,f=hz(m),o=a.createOscillator(),o2=a.createOscillator(),lf=a.createOscillator(),lg=a.createGain(),lpf=a.createBiquadFilter(),g=a.createGain();
 o.type='sawtooth';o2.type=soft?'sine':'sawtooth';o.frequency.value=f;o2.frequency.value=f*1.003;lf.frequency.value=5.2+Math.random()*.6;lg.gain.value=f*.0035;lf.connect(lg);lg.connect(o.frequency);lg.connect(o2.frequency);
 lpf.type='lowpass';lpf.frequency.value=Math.min(3800,f*(soft?3:6));o.connect(lpf);o2.connect(lpf);lpf.connect(g);
 let out=g;if(pan&&a.createStereoPanner){const p=a.createStereoPanner();p.pan.value=pan;g.connect(p);out=p}out.connect(BD.out);
 const e=t+Math.max(.1,d*.96),pk=.07*v;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(pk,t+Math.min(.08,d*.3));g.gain.setValueAtTime(pk,e);g.gain.linearRampToValueAtTime(0,e+.09);
 for(const x of[o,o2,lf]){x.start(t);x.stop(e+.12)}}
/* a pure sustained chord for tuning: sines with a few harmonics, so beats can be heard */
function wpure(t,m,d,v){const a=BD.a,f=hz(m),g=a.createGain();[1,2,3].forEach((h,k)=>{const o=a.createOscillator();o.type='sine';o.frequency.value=f*h;const gg=a.createGain();gg.gain.value=[1,.35,.18][k];o.connect(gg);gg.connect(g);o.start(t);o.stop(t+d+.3)});
 g.connect(BD.out);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.08*v,t+.15);g.gain.setValueAtTime(.08*v,t+d);g.gain.linearRampToValueAtTime(0,t+d+.25)}
/* a line in the player's own instrument sound */
/* Workshop strokes and articulations in the instrument's own sound, with the matching articulation */
const WART={bow:{staccato:['stac'],martele:['marte'],loure:['loure'],spiccato:['spic'],colle:['colle'],sautille:['spic'],ricochet:['ricochet'],upstacc:['upstac']},pick:{mute:['pm'],legato:['ho'],trem:['trem']},wind:{stacc:['stac'],tongue:['stac'],double:['stac']}};
function wart(e,t,d){try{if(!e.art||!window.SCSound||!SCSound.art)return false;const M=(WART[e.fam]||{})[e.art]||[];SCSound.art(e.m,t,d,M,{li:!!e.li,lo:!!e.lo,slot:d,v:e.v==null?1:Math.max(.4,e.v)});return true}catch(_){return false}}
function wlead(t,m,d,v){try{if(typeof voice==='function'){voice(m,t,d);return}}catch(_){}wbow(t,m,d,v||1,0,true)}

/* ---------- scheduler: events {q (beats), type, ...}; q < 0 is the count-in ---------- */
function qTime(q){if(BD.times){if(q<0)return BD.t0+q*BD.spb;const i=Math.floor(q),f=q-i,T=BD.times;if(i>=T.length-1)return BD.t0+T[T.length-1]+(q-(T.length-1))*BD.spb;return BD.t0+T[i]+f*(T[i+1]-T[i])}
 return BD.t0+(BD.swing?WC.swingPos(q,BD.ratio):q)*BD.spb}
function bandPlay(o){bandStop(true);const a=audio();if(!a||!wbus())return false;compLoad();
 BD.ev=o.ev.slice().sort((x,y)=>x.q-y.q);BD.i=0;BD.spb=60/o.bpm;BD.swing=!!o.swing;BD.ratio=o.bpm<120?.64:o.bpm<180?.6:.56;BD.times=o.times||null;
 BD.t0=a.currentTime+.2+(o.countIn||0)*BD.spb;BD.endQ=o.endQ;BD.onEnd=o.onEnd||null;BD.kind=o.kind||'';BD.on=true;BD.out.gain.value=WS.bandVol;
 BD.tm=setInterval(btick,25);btick();return true}
function btick(){const a=BD.a;if(!a||!BD.on)return;const now=a.currentTime,ahead=now+.22;
 while(BD.i<BD.ev.length){const e=BD.ev[BD.i],t=qTime(e.q);if(t>ahead)break;BD.i++;if(t<now-.05)continue;fire(e,t)}
 if(now>qTime(BD.endQ)+.35){const cb=BD.onEnd;bandStop(true);if(cb)cb()}}
function fire(e,t){const v=e.v==null?1:e.v;switch(e.type){
 case'ride':case'hat':case'foot':case'snare':case'brush':case'kick':case'rim':case'shaker':case'stick':play(e.type,t,v*({ride:.22,hat:.12,foot:.16,snare:.12,brush:.08,kick:.35,rim:.2,shaker:.06,stick:.35}[e.type]),e.pan);break;
 case'bass':wbass(t,e.m,e.d*BD.spb,v);break;
 case'comp':wcomp(t,e.ms,e.d*BD.spb,v);break;
 case'lead':if(!wart(e,t,e.d*BD.spb))wlead(t,e.m,e.d*BD.spb,v);break;
 case'bow':if(!wart(e,t,e.d*BD.spb*(e.len||1)))wbow(t,e.m,e.d*BD.spb*(e.len||1),v,e.pan,e.soft);break;
 case'pure':wpure(t,e.m,e.d*BD.spb,v);break;
 case'mark':if(e.fn)e.fn(t);break}}
function bandStop(quiet){if(BD.tm)clearInterval(BD.tm);BD.tm=0;const was=BD.on;BD.on=false;
 const a=BD.a,old=BD.out;BD.out=null;if(a&&old){const g=old.gain,now=a.currentTime;try{g.cancelScheduledValues(now);g.setValueAtTime(g.value,now);g.setTargetAtTime(0,now,.04)}catch(_){}
  setTimeout(()=>{try{old.disconnect()}catch(_){}},300)}
 for(const s of BD.srcs)try{s.stop()}catch(_){}BD.srcs=[];try{if(typeof SCSound!=='undefined')SCSound.hush()}catch(_){}
 if(was&&!quiet)wdraw(true)}
/* where the band is now, in beats from bar 1 (what you hear, so the output delay is taken off) */
function bandPos(){const a=BD.a;if(!a||!BD.on)return null;const t=a.currentTime-((a.outputLatency||0)+(a.baseLatency||0));
 if(BD.times){const T=BD.times,x=t-BD.t0;if(x<0)return x/BD.spb;for(let i=0;i<T.length-1;i++)if(x<T[i+1])return i+(x-T[i])/(T[i+1]-T[i]);return T.length-1+(x-T[T.length-1])/BD.spb}
 return(t-BD.t0)/BD.spb}

/* ---------- microphone ---------- */
const WM={on:false,starting:false,stream:null,src:null,tap:null,sink:null,en:null,f:null,collect:null,msg:''};
function wlat(){const j=WLSget('sc-jam',{});if(j&&typeof j.lat==='number')return j.lat/1000;const r=WLSget('sc-remote',{});if(r&&typeof r.dev==='number'&&r.dev>0&&r.dev<600)return r.dev/1000;const a=BD.a||audio()||{};return Math.min(.3,(a.outputLatency||0)+(a.baseLatency||0)+.03)}
async function wmicStart(){if(WM.on||WM.starting)return true;
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){WM.msg='This browser won’t give the page a microphone. Try Chrome, Edge, Firefox or Safari.';wdraw(true);return false}
 const a=audio();if(!a){WM.msg='This browser can’t play sound from the page.';wdraw(true);return false}
 try{if(PR.on)micOff()}catch(_){}try{if(window.SCJam&&SCJam._t&&SCJam._t.MIC.on)SCJam._t.micStop()}catch(_){}
 WM.starting=true;wdraw(true);
 try{WM.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:1}})}
 catch(e){WM.starting=false;WM.msg=e&&e.name==='NotAllowedError'?'Microphone access was declined. Allow it in the address bar, then press Listen to me again.':e&&e.name==='NotFoundError'?'No microphone was found. Plug one in or choose one in your sound settings.':'The microphone couldn’t be opened.';wdraw(true);return false}
 const I=WI()||{open:[48]};const opens=I.open&&I.open.length?I.open:[wrange()[0]];const[lo,hi]=wrange();
 const minHz=Listen.hz(Math.min(...opens,lo)-1)*.97,maxHz=Listen.hz(Math.max(hi,Math.max(...opens)+(I.maxOff||24))+2);
 WM.src=a.createMediaStreamSource(WM.stream);WM.sink=a.createGain();WM.sink.gain.value=0;WM.sink.connect(a.destination);
 WM.en=Listen.engine({rate:a.sampleRate/2,minHz,maxHz,yinWindow:minHz<55?2048:1024,lpHz:/guitar|electric/.test(I.id||'')?900:0,gate:Math.pow(10,-50/20),spec:false},{frame:wframe});
 const feed=(x,t)=>{if(WM.en)WM.en.push(x,t)};
 try{if(!a.audioWorklet)throw 0;if(!PR.tapOk){const u=URL.createObjectURL(new Blob([TAP_SRC],{type:'application/javascript'}));try{await a.audioWorklet.addModule(u)}catch(_){}URL.revokeObjectURL(u);PR.tapOk=true}
  WM.tap=new AudioWorkletNode(a,'sc-tap',{numberOfInputs:1,numberOfOutputs:1,channelCount:1,channelCountMode:'explicit'});WM.tap.port.onmessage=ev=>feed(ev.data.x,ev.data.t)}
 catch(_){const sp=a.createScriptProcessor(2048,1,1);sp.onaudioprocess=ev=>{const c=ev.inputBuffer.getChannelData(0),y=new Float32Array(c.length>>1);for(let i=0;i<y.length;i++)y[i]=(c[2*i]+c[2*i+1])/2;feed(y,ev.playbackTime-c.length/a.sampleRate)};WM.tap=sp}
 WM.src.connect(WM.tap);WM.tap.connect(WM.sink);WM.on=true;WM.starting=false;WM.msg='';wdraw(true);wlive();return true}
function wmicStop(){if(WM.stream)WM.stream.getTracks().forEach(t=>t.stop());try{WM.src&&WM.src.disconnect();WM.tap&&WM.tap.disconnect();WM.sink&&WM.sink.disconnect()}catch(_){}
 if(WM.tap&&WM.tap.port)WM.tap.port.onmessage=null;Object.assign(WM,{on:false,stream:null,src:null,tap:null,sink:null,en:null,f:null,collect:null});wdraw(true)}
function wframe(f){WM.f=f;const v=f.voiced&&f.clarity>.7;if(WM.collect)WM.collect.push({time:f.time-wlat(),voiced:v,m:v?f.m:null,rms:f.rms})}

/* ---------- Workshop: improvisation ---------- */
const U=()=>WC.UNIT[WS.unit]||WC.UNITS[0];
const ukey=()=>{const u=U(),k=WS.keys[u.id];return u.keys.includes(k)?k:u.key};
const utier=()=>WS.tiers[U().id]||U().tier;
const ubpm=()=>{const u=U(),b=WS.bpms[u.id];return b&&b>=40&&b<=260?b:u.bpm[0]};
const MINSH={minblues:3,minor25:3,modal:10};
const ufifths=c=>FIF[WC.mod12(ukey()+(MINSH[U().id]||0)+(c?0:tpc()))];/* c = concert pitch */
const TIERS=[[1,'Grades 1–2'],[2,'Grades 3–4'],[3,'Grades 5–6'],[4,'Grades 7–8']];
const FEELS=[['swing','Swing'],['latin','Latin (straight quavers)'],['ballad','Ballad']];
const STEPS=[['hear','Hear the tune'],['roots','Roots'],['arps','Arpeggios'],['guide','Guide tones'],['scales','Scales'],['call','Call and response'],['solo','Solo'],['trade','Trading fours']];
const STEPTXT={
 hear:'Listen to the tune (the “head”) over the band. Jazz players learn a tune by ear first, then improvise on its chords. Put it in the score to learn it with fingering and the 3D hand.',
 roots:'Play the root (the note the chord is named after) at the start of each chord. It’s how bass players hear the form, and it trains your ear to feel each change coming.',
 arps:'Play the notes of each chord in turn. When the arpeggios sit under your fingers, every chord in the tune has a shape you can find without thinking.',
 guide:'Play just the 3rd and 7th of each chord: the guide tones. They move by a step or stay put from chord to chord, and they are what makes the changes audible. A solo that lands on guide tones sounds like it knows the tune.',
 scales:'Each chord has a scale that fits it. Run the first scale for each chord, then read why it fits. Higher levels add more colourful choices.',
 call:'The band plays a two-bar idea; you answer in the next two bars. “Echo” means copy it; “Answer” means reply with your own idea using the same feel. This is how jazz musicians talk to each other.',
 solo:'Improvise over the whole form. Aim for chord notes when the chord changes, leave space, and repeat your ideas with small changes. With the microphone on, the coach marks your landings on the chart and gives you feedback at the end.',
 trade:'Trading fours: the band’s soloist plays four bars, then you play four, all the way through. Listen to what it played and answer it.'};
const RUN={kind:'',res:null,cr:[],expect:null,t0:0,spb:.5,win:null,step:''};

function lineFor(step){const u=U(),k=ukey(),ch=WC.chart(u,k),[lo,hi]=wrange(),t=utier();
 if(step==='roots')return WC.rootsLine(ch,lo,hi);if(step==='arps')return WC.arpLine(ch,lo,hi,t);if(step==='guide')return WC.guideLine(ch,lo,hi);
 if(step==='scales')return WC.scaleLine(ch,lo,hi,t,u.ctx);return WC.head(u,k,lo,hi)}
/* the band for a unit: drums, bass and comping for a number of choruses */
function bandEvents(u,k,tier,feel,chor){const ch=WC.chart(u,k),bars=u.bars.length,F=bars*4,ev=[];const R=WC.rng('band:'+u.id+feel);
 for(let i=0;i<4;i++)ev.push({q:-4+i,type:'stick',v:i?.8:1});
 for(let c=0;c<chor;c++){const base=c*F;
  for(let b=0;b<bars;b++){const q=base+b*4;
   if(feel==='swing'){[0,1,1.5,2,3,3.5].forEach(o=>ev.push({q:q+o,type:'ride',v:o%1?.65:o%2?1:.85}));[1,3].forEach(o=>ev.push({q:q+o,type:'foot'}));[0,1,2,3].forEach(o=>ev.push({q:q+o,type:'kick',v:.25}));
    if(R()<.35)ev.push({q:q+(R()<.5?1.5:3.5),type:'snare',v:.6+R()*.4});if(b%4===3&&R()<.5)ev.push({q:q+3.5,type:'snare',v:1})}
   else if(feel==='latin'){for(let o=0;o<4;o+=.5)ev.push({q:q+o,type:'shaker',v:o%1?.7:1});(b%2?[1,2.5]:[0,1.5,3]).forEach(o=>ev.push({q:q+o,type:'rim'}));[0,1.5,2,3.5].forEach(o=>ev.push({q:q+o,type:'kick',v:.5}));[1,3].forEach(o=>ev.push({q:q+o,type:'foot',v:.6}))}
   else{[0,1,2,3].forEach(o=>ev.push({q:q+o,type:'brush',v:o%2?1:.7}));[1,3].forEach(o=>ev.push({q:q+o,type:'foot',v:.5}));[0,2].forEach(o=>ev.push({q:q+o,type:'ride',v:.4}))}}
  const bl=Math.max(28,Math.min(36,28));
  const bass=feel==='ballad'||tier<=1?WC.twoFeel(ch,28,52):feel==='latin'?(()=>{const o=[];ch.forEach(cc=>{const r=WC.clampOct(WC.near(cc.root,35),28,47);o.push({q:cc.bar*4+cc.beat,m:r,d:1.4});if(cc.beats>=2)o.push({q:cc.bar*4+cc.beat+1.5,m:WC.clampOct(r+7,28,52),d:.45});if(cc.beats>=4){o.push({q:cc.bar*4+cc.beat+2,m:WC.clampOct(r+7,28,52),d:1.4});o.push({q:cc.bar*4+cc.beat+3.5,m:r,d:.45})}});return o})():WC.walk(ch,bl,52,u.id+c);
  bass.forEach(x=>ev.push({q:base+x.q,type:'bass',m:x.m,d:x.d,v:.9}));
  WC.comp(ch,feel==='latin'?'latin':feel==='ballad'?'ballad':'swing',u.id+c).forEach(x=>ev.push({q:base+x.q,type:'comp',ms:x.ms,d:x.d,v:.8}))}
 /* a final chord */
 const end=chor*F,c0=ch[0],last=WC.voicing(c0);ev.push({q:end,type:'bass',m:WC.clampOct(WC.near(c0.root,35),28,47),d:2},{q:end,type:'comp',ms:last,d:2},{q:end,type:'ride',v:1},{q:end,type:'kick',v:.6});
 return{ev,ch,F,endQ:end+2}}
const lineEvents=(L,base,v)=>{const out=[];let q=0;L.forEach(x=>{if(x.m!=null)out.push({q:base+q,type:'lead',m:x.m,d:x.d*.95,v});q+=x.d});return out};
async function improRun(step){const u=U(),k=ukey(),t=utier(),feel=WS.feel,bpm=ubpm();const chor=step==='hear'?Math.max(2,WS.chor):WS.chor;
 const B=bandEvents(u,k,t,feel,chor);const[lo,hi]=wrange();RUN.kind='impro';RUN.step=step;RUN.res=null;RUN.cr=[];RUN.win=null;RUN.expect=null;let lead=[];
 if(['roots','arps','guide','scales'].includes(step)){const L=lineFor(step);for(let c=0;c<chor;c++)if(WS.hearLine||c===0&&chor===1)lead=lead.concat(lineEvents(L,c*B.F,.55));RUN.line=L}
 else if(step==='hear'){lead=lineEvents(lineFor('hear'),0,.9);RUN.line=lineFor('hear')}
 else if(step==='call'||step==='trade'){RUN.win=[];const grp=step==='call'?2:4;let n=0;
  for(let c=0;c<chor;c++)for(let b=0;b<u.bars.length;b+=grp*2){const q0=c*B.F+b*4;
   const ph=step==='call'?WC.call(u,k,lo,hi,t,b,c*100+b):WC.phrase(B.ch,b,Math.min(u.bars.length,b+4),lo,hi,Math.min(4,t+1),u.ctx,WC.rng('trade'+c+':'+b),{repeatCell:true});
   lead=lead.concat(lineEvents(ph,q0,.9));const w=[q0+grp*4,Math.min(c*B.F+u.bars.length*4,q0+grp*8)];RUN.win.push(w);
   if(step==='call'){const idx=n++;B.ev.push({q:w[1]+.05,type:'mark',fn:()=>setTimeout(()=>crCheck(idx,ph,w),Math.max(0,(qTime(w[1])-BD.a.currentTime)*1000+wlat()*1000+150))})}}}
 if(WM.on)WM.collect=[];
 const ok=bandPlay({ev:B.ev.concat(lead),bpm,swing:feel==='swing',countIn:4,endQ:B.endQ,kind:'impro',onEnd:improDone});if(!ok)return;
 RUN.t0=BD.t0;RUN.spb=BD.spb;RUN.ch=B.ch;RUN.chor=chor;
 if(RUN.line&&step!=='hear'){RUN.expect=[];for(let c=0;c<chor;c++){let q=0;RUN.line.forEach(x=>{if(x.m!=null)RUN.expect.push({t:qTime(c*B.F+q),m:x.m});q+=x.d})}}
 wdraw(true);wlive()}
/* call and response: check one answer as soon as its two bars end */
function crCheck(i,call,w){if(!WM.on||!WM.collect)return;const fr=WM.collect.filter(f=>(f.time-RUN.t0)/RUN.spb>=w[0]-.3&&(f.time-RUN.t0)/RUN.spb<w[1]+.2);
 const N=WC.segment(fr),cm=call.filter(x=>x.m!=null).map(x=>x.m);let s;
 if(!N.length)s='No answer heard.';
 else if(WS.crMode==='echo'){/* how many of the call's notes came back, in order */
  let j=0,hit=0;N.forEach(n=>{for(let k=j;k<cm.length;k++)if(WC.pcOf(cm[k])===WC.pcOf(n.m)){hit++;j=k+1;break}});s=`Echo: ${hit} of ${cm.length} notes matched${hit===cm.length?'. Spot on.':hit>=cm.length/2?'. Close: listen again for the ones you missed.':'.'}`}
 else{const last=N[N.length-1],bt=(last.t-RUN.t0)/RUN.spb,F=RUN.ch[RUN.ch.length-1].bar*4+4,c=RUN.ch[WC.chordAt(RUN.ch,Math.floor((((bt%F)+F)%F)/4),(((bt%F)+F)%F)%4)];
  const r=WC.role(last.m,c);const end=r==='root'||r==='guide'||r==='chord';const rat=N.length/Math.max(1,cm.length);
  s=`Answer: ${N.length} notes, ending on ${wnm(last.m,ufifths())} (${end?'a chord note: a strong ending':'not a chord note: try ending on the 3rd or the root'})${rat>2.2?'. Busier than the call: try matching its rhythm.':rat<.4?'. Shorter than the call: say a little more.':'.'}`}
 RUN.cr.push(s);const el=W$('wscr');if(el)el.innerHTML=RUN.cr.map(x=>`<li>${WE(x)}</li>`).join('')}
function improDone(){const fr=WM.collect||[];WM.collect=null;const u=U();
 if(RUN.step==='solo'||RUN.step==='trade'){if(WM.on||fr.length){const N=WC.segment(fr);const t=utier();
   const R=WC.analyseSolo(N,RUN.ch,RUN.t0,RUN.spb,RUN.chor,c=>{const S=WC.scalesFor(c,t,u.ctx);const p=new Set();S.forEach(x=>x.pcs.forEach(y=>p.add(y)));WC.chordPcs(c).forEach(y=>p.add(y));return[...p]},RUN.step==='trade'?RUN.win:null);
   RUN.res={kind:'solo',R,F:WC.soloFeedback(R,t)};if(R.landings)progSet(u.id+':solo',Math.round(100*R.landHit/R.landings))}}
 else if(RUN.expect&&(WM.on||fr.length)){const L=WC.lineMatch(RUN.expect,WC.segment(fr));RUN.res={kind:'line',L,F:WC.lineFeedback(L)};if(L.n)progSet(u.id+':'+RUN.step,Math.round(100*(L.hit+L.oct)/L.n))}
 else if(RUN.step==='call'&&RUN.cr.length)RUN.res={kind:'cr'};
 wdraw(true)}
/* the chord chart: rows of four bars */
function chartHtml(){const u=U(),k=ukey(),ch=WC.chart(u,k),marks={};
 if(RUN.res&&RUN.res.kind==='solo'&&RUN.step&&RUN.res.R)RUN.res.R.changes.forEach(c=>{const F=u.bars.length*4,bar=Math.floor((((c.b%F)+F)%F)/4);if(c.ok===false)marks[bar]='no';else if(c.ok&&marks[bar]!=='no')marks[bar]='ok'});
 let h='<div class="wschart" role="table" aria-label="Chord chart">';
 u.bars.forEach((b,i)=>{const cs=ch.filter(c=>c.bar===i);const sect=u.bars.length===32?['A','A','B','A'][Math.floor(i/8)]:'';
  h+=`<div class="wsbar${marks[i]?' '+marks[i]:''}" id="wsb${i}" role="cell">${i%8===0&&sect?`<i class="wssect">${sect}</i>`:''}<span class="wsbn">${i+1}</span>${cs.map(c=>`<b data-wsc="${ch.indexOf(c)}">${WE(wcn(c,k))}</b>`).join('')}</div>`});
 return h+'</div>'}
/* the 12 notes, with the chord's notes and scale marked (degree names above) */
function stripHtml(c,scale){const pcs=WC.chordPcs(c),g=WC.guidePcs(c);let h='<div class="wsstrip" aria-hidden="true">';
 for(let i=0;i<12;i++){const pc=WC.mod12(c.root+i),on=pcs.includes(pc),gt=g.includes(pc),sc=scale&&scale.pcs.includes(pc);
  h+=`<span class="${on?'ct':''}${gt?' gt':''}${sc?' sc':''}" data-pc="${pc}"><small>${on||sc?WE(WC.degName(c.root+i,c)):''}</small>${WE(WC.rootName(WC.mod12(pc+tpc()),WC.mod12(ukey()+tpc())))}</span>`}return h+'</div>'}
function nowHtml(){const u=U(),k=ukey(),ch=WC.chart(u,k),c=ch[0],sc=WC.scalesFor(c,utier(),u.ctx)[0];
 return`<div class="wsnow" id="wsnow"><div><div class="small">Now</div><div class="wsbig" id="wsnc">${WE(wcn(c,k))}</div><div class="small" id="wsnq">${WE(WC.Q[c.q].n)}</div></div>
 <div><div class="small">Next</div><div class="wsmid" id="wsnn">${WE(wcn(ch[1%ch.length],k))}</div></div>
 <div class="wsgrow"><div id="wsns">${stripHtml(c,sc)}</div><div class="small" id="wsnsc">Scale: <b>${WE(sc.n)}</b>. ${WE(sc.why)}</div></div>
 <div class="wsheard"><div class="small">You</div><div class="wsmid" id="wshn">${WM.on?'…':'mic off'}</div><span class="wstag" id="wsht"></span></div></div>`}
function scalesTable(){const u=U(),k=ukey(),ch=WC.chart(u,k),seen=new Set(),rows=[];ch.forEach(c=>{const key=c.root+c.q;if(seen.has(key))return;seen.add(key);rows.push(c)});
 return`<div class="wsscroll"><table class="wstable"><thead><tr><th>Chord</th><th>Chord notes</th><th>Guide tones</th><th>Scales to try (best first)</th></tr></thead><tbody>${rows.map(c=>{const q=WC.Q[c.q];
  return`<tr><th>${WE(wcn(c,k))}</th><td>${q.iv.map((v,i)=>`${WE(WC.rootName(WC.mod12(c.root+v+tpc()),WC.mod12(k+tpc())))}<sub>${WE(q.deg[i])}</sub>`).join(' ')}</td><td>${WC.guidePcs(c).map(p=>WE(WC.rootName(WC.mod12(p+tpc()),WC.mod12(k+tpc())))).join(', ')}</td><td>${WC.scalesFor(c,utier(),u.ctx).map(s=>`<b>${WE(s.n)}</b>: ${WE(s.why)}`).join('<br>')}</td></tr>`}).join('')}</tbody></table></div>`}
function lineText(L){const u=U(),k=ukey(),ch=WC.chart(u,k);const byBar={};L.forEach(x=>{const c=ch[x.c];if(!c)return;(byBar[c.bar]=byBar[c.bar]||[]).push(x.m==null?'–':wnm(x.m,ufifths()))});
 return`<div class="wslinetxt">${u.bars.map((b,i)=>`<span><i>${i+1}</i> ${WE((byBar[i]||[]).join(' '))}</span>`).join('')}</div>`}
function resHtml(){const r=RUN.res;if(!r)return'';if(r.kind==='cr')return'';
 const F=r.F||[];return`<div class="wsres" role="status"><h3>How it went</h3>${r.kind==='solo'&&r.R.landings?`<p class="wsscore">${r.R.landHit} of ${r.R.landings} chord changes landed on a chord note.</p>`:''}<ul>${F.map(f=>typeof f==='string'?`<li>${WE(f)}</li>`:`<li class="${f.t}">${WE(f.s)}</li>`).join('')}</ul>
 ${r.kind==='solo'?'<p class="small">Green bars on the chart: you landed on a chord note there. Orange: try a chord note at that change next time.</p>':''}</div>`}
function dImpro(){const u=U(),k=ukey(),t=utier(),st=WS.step,running=BD.on&&BD.kind==='impro';
 const keys=u.keys.map(x=>[x,keyLabel(x,!!MINSH[u.id]&&u.id!=='modal')+(u.id==='modal'?' (Dorian)':'')]);
 let h=`<p class="wslead">Learn to improvise over chord changes, from the blues to 32-bar song forms. Every tune here is original; famous standards are mentioned only as examples of the chord patterns.</p>
 <div class="wsunits">${WC.UNITS.map((x,i)=>{const p=PROG[x.id+':solo'];return`<button type="button" data-wsunit="${x.id}" aria-pressed="${x.id===u.id}"><b>${i+1}. ${WE(x.n)}</b><span>${WE(x.form)}</span><small>${WE(x.grade)}${p!=null?` · best solo ${p}%`:''}</small></button>`}).join('')}</div>
 <h2>${WE(u.n)} <span class="wsform">${WE(u.form)}</span></h2><p class="small">${WE(u.model)}</p>
 <ul class="wsfocus">${u.focus.map(f=>`<li>${WE(f)}</li>`).join('')}</ul>
 <div class="wsrow">${wsel('wskey',keys,k,'Key')}${wsel('wstier',TIERS,t,'Level')}${wsel('wsfeel',FEELS,WS.feel,'Feel')}${wsel('wschor',[[1,'1'],[2,'2'],[3,'3'],[4,'4']],WS.chor,'Times through')}
 <label class="wsf">Tempo <span><input type="range" id="wsbpm" min="${Math.min(u.bpm[0],60)}" max="${u.bpm[1]}" value="${ubpm()}"> <b id="wsbpmv">${ubpm()}</b></span></label>
 ${tpc()?`<label class="wschk"><input type="checkbox" id="wswritten" ${WS.written?'checked':''}> Chords in my written key</label>`:''}</div>
 <div class="seg wssteps" role="group" aria-label="Steps">${STEPS.map(([id,n])=>{const p=PROG[u.id+':'+id];return`<button type="button" data-wsstep="${id}" aria-pressed="${id===st}">${WE(n)}${p!=null&&id!=='solo'?` <small>${p}%</small>`:''}</button>`}).join('')}</div>
 <p class="wsstep">${WE(STEPTXT[st])}</p>
 ${chartHtml()}${nowHtml()}`;
 if(st==='scales')h+=scalesTable();
 if(['roots','arps','guide','scales','hear'].includes(st)){const L=lineFor(st);h+=`<details class="wsdet"><summary>The notes, bar by bar (${WE(wname())})</summary>${lineText(L)}</details>`}
 h+=`<div class="wsrow">${running?'<button type="button" class="primary" data-wsa="stop">■ Stop</button>':`<button type="button" class="primary" data-wsa="run">▶ Play with the band</button>`}
 <button type="button" data-wsa="${WM.on?'micoff':'micon'}" aria-pressed="${WM.on}">${WM.on?'🎤 Listening (turn off)':'🎤 Listen to me'}</button>
 ${['roots','arps','guide','scales','hear'].includes(st)?`<button type="button" data-wsa="score">Put this in the score</button>`:''}
 ${['roots','arps','guide','scales'].includes(st)?`<label class="wschk"><input type="checkbox" id="wshear" ${WS.hearLine?'checked':''}> Play the line with me</label>`:''}
 ${st==='call'?wsel('wscrmode',[['answer','Answer (your own idea)'],['echo','Echo (copy it)']],WS.crMode,'Mode'):''}
 <label class="wsf">Band volume <span><input type="range" id="wsvol" min="0" max="1.5" step=".05" value="${WS.bandVol}"></span></label></div>
 ${WM.msg?`<p class="wswarn">${WE(WM.msg)}</p>`:''}${WM.on?'<p class="small">Use headphones if you can, so the microphone hears you rather than the band.</p>':''}
 ${st==='call'?`<ol class="wscr" id="wscr">${RUN.cr.map(x=>`<li>${WE(x)}</li>`).join('')}</ol>`:''}${RUN.step===st?resHtml():''}`;
 return h}
/* live: highlight the bar and fill the Now box from the band position and the microphone */
function improLive(){const u=U(),k=ukey();const pos=bandPos();const box=W$('wsnow');if(!box)return;
 if(pos!=null&&BD.kind==='impro'){const F=u.bars.length*4,fb=pos<0?0:((pos%F)+F)%F,bar=Math.floor(fb/4),ch=RUN.ch||WC.chart(u,k),ci=WC.chordAt(ch,bar,fb-bar*4),c=ch[ci],nx=ch[(ci+1)%ch.length];
  if(box.dataset.ci!==String(ci)){box.dataset.ci=ci;const sc=WC.scalesFor(c,utier(),u.ctx)[0];W$('wsnc').textContent=wcn(c,k);W$('wsnq').textContent=WC.Q[c.q].n;W$('wsnn').textContent=wcn(nx,k);W$('wsns').innerHTML=stripHtml(c,sc);W$('wsnsc').innerHTML=`Scale: <b>${WE(sc.n)}</b>. ${WE(sc.why)}`}
  document.querySelectorAll('.wsbar.now').forEach(e=>{if(e.id!=='wsb'+bar)e.classList.remove('now')});const b=W$('wsb'+bar);if(b)b.classList.add('now');
  const cnt=W$('wscount');if(cnt)cnt.textContent=pos<0?`Count-in: ${Math.floor(pos)+5}`:''}
 const hn=W$('wshn'),ht=W$('wsht');if(hn&&WM.on){const f=WM.f,v=f&&f.voiced&&f.clarity>.7;
  if(v){hn.textContent=wnm(Math.round(f.m),ufifths());const ci=Number(box.dataset.ci||0),ch=RUN.ch||WC.chart(u,k),c=ch[ci]||ch[0];const sc=WC.scalesFor(c,utier(),u.ctx)[0];const r=WC.role(f.m,c,sc.pcs);
   ht.textContent={root:'root',guide:'guide tone',chord:'chord note',tension:'tension',scale:'in the scale',outside:'outside'}[r]+' · '+WC.degName(f.m,c);ht.className='wstag '+({root:'ok',guide:'ok',chord:'ok',tension:'sc',scale:'sc',outside:'out'}[r]);
   document.querySelectorAll('#wsns span').forEach(s=>s.classList.toggle('hear',Number(s.dataset.pc)===WC.pcOf(f.m)))}
  else if(f&&f.time-(WM.lastV||0)>.3){hn.textContent='–';ht.textContent='';ht.className='wstag'}if(v)WM.lastV=f.time}}
/* put a line in the score (fingering, Wait for me and the 3D hand all work on it) */
function toScore(L,title,fifths,bpm){try{const spb=60/(bpm||80),notes=[];let q=0;
  L.forEach(x=>{if(x.m!=null){const s=spell(Math.round(x.m),fifths||0);const n=Object.assign({t:q*spb,d:x.d*spb*.92,q,qd:x.d,m:Math.round(x.m)},s);if(x.bow)n.bow=x.bow;if(x.sl)n.sl=true;if(x.sle)n.sle=true;notes.push(n)}q+=x.d});
  const endQ=Math.ceil(q/4-1e-6)*4;try{PATH.step=null}catch(_){}
  setSong({title,parts:[{name:title,notes}],measures:buildMeasures(endQ,[{q:0,beats:4,bt:4}],[{q:0,fifths:fifths||0}])});setRate(1);try{$('oct').value='0'}catch(_){}rebuild();
  wclose();msg(title+' is in the score, with fingering. Press Play to see the 3D hand, or try Wait for me.');return true}catch(e){WM.msg='Couldn’t put that in the score just now.';wdraw(true);return false}}
function improScore(){const u=U(),st=WS.step,L=lineFor(st);const nm={hear:'tune',roots:'roots',arps:'arpeggios',guide:'guide tones',scales:'scales'}[st];
 toScore(L,`${u.n}: ${nm} (${keyLabel(ukey(),!!MINSH[u.id]&&u.id!=='modal')})`,ufifths(true),ubpm())}

/* ---------- Workshop: ensemble skills ---------- */
const PIECES=WC.pieces(),PC=id=>PIECES.find(p=>p.id===id)||PIECES[0];
const ENS={res:null,exp:null,run:'',times:null,beats:null,plan:null,target:null};
const DRILLS=[['pieces','Play a part'],['tune','Tune the chord'],['conduct','Follow the conductor']];
/* which part suits this instrument best: low instruments take the bass */
function defPart(p){const[lo,hi]=wrange(),mid=(lo+hi)/2;let best=0,bs=1e9;p.parts.forEach((x,i)=>{const ms=x.notes.filter(n=>n.m!=null).map(n=>n.m);const pm=(Math.min(...ms)+Math.max(...ms))/2;const fit=WC.fitPart(x.notes,lo,hi).filter(n=>n.m!=null&&(n.m<lo||n.m>hi)).length;const s=Math.abs(pm-mid)+fit*20;if(s<bs){bs=s;best=i}});return best}
const myPart=p=>{const v=WS.parts[p.id];return v!=null&&v<p.parts.length?v:defPart(p)};
const pbpm=p=>WS.pbpm[p.id]||p.bpm;
/* chorale pauses: each paused chord is held about 1.4 seconds longer */
function pieceTimes(p,bpm){const T=WC.total(p.parts[0].notes),spb=60/bpm;if(!p.fermata)return null;
 const durs=p.parts[0].notes.map(n=>n.d),ends=new Set();let q=0;durs.forEach((d,i)=>{q+=d;if(p.fermata.includes(i))ends.add(q)});
 const out=[];let t=0;for(let b=0;b<=T+1;b++){out.push(t);t+=spb+(ends.has(b+1)?1.4:0)}return out}
const tAt=(times,spb,q)=>{if(!times)return q*spb;const i=Math.floor(q),f=q-i;if(i>=times.length-1)return times[times.length-1]+(q-times.length+1)*spb;return times[i]+f*(times[i+1]-times[i])};
function ensRun(){const p=PC(WS.piece),mine=myPart(p),bpm=pbpm(p),spb=60/bpm,times=pieceTimes(p,bpm),[lo,hi]=wrange();const ev=[];
 for(let i=0;i<4;i++)ev.push({q:-4+i,type:'stick',v:i?.7:1});
 const pans=[-.45,.45,-.15,.15];
 p.parts.forEach((part,k)=>{const isMine=k===mine;if(isMine&&!WS.hearMine)return;let q=0;const notes=isMine?WC.fitPart(part.notes,lo,hi):part.notes;
  notes.forEach(n=>{if(n.m!=null){const len=(tAt(times,spb,q+n.d)-tAt(times,spb,q))/(n.d*spb);
    if(isMine)ev.push({q,type:'lead',m:n.m,d:n.d*.95,v:.5});else if(part.role==='bass'&&p.feel==='swing')ev.push({q,type:'bass',m:n.m,d:n.d*.9,v:.9});
    else ev.push({q,type:'bow',m:n.m,d:n.d,len,v:part.role==='melody'?.9:.75,pan:pans[k%4],soft:part.role!=='melody'})}q+=n.d})});
 if(p.feel==='swing'){const T=WC.total(p.parts[0].notes);for(let q=0;q<T;q++){ev.push({q,type:'ride',v:q%2?1:.8},{q:q+.5,type:'ride',v:.45});if(q%2)ev.push({q,type:'foot'})}}
 const T=WC.total(p.parts[0].notes);
 if(!bandPlay({ev,bpm,swing:p.feel==='swing',countIn:4,endQ:T+.5,kind:'ens',times,onEnd:ensDone}))return;
 ENS.run='pieces';ENS.res=null;ENS.times=times;if(WM.on)WM.collect=[];
 ENS.exp=[];let q=0;WC.fitPart(p.parts[mine].notes,lo,hi).forEach(n=>{if(n.m!=null)ENS.exp.push({t:qTime(q),m:n.m,q});q+=n.d})}
function ensDone(){const fr=WM.collect||[];WM.collect=null;
 if(ENS.run==='pieces'&&ENS.exp&&(WM.on||fr.length)){const p=PC(WS.piece),N=WC.segment(fr),L=WC.lineMatch(ENS.exp,N);const F=WC.lineFeedback(L).slice();
  if(p.id==='chorale'&&N.length){/* tuning inside the chord: compare each held note with where it sits best against the bass */
   const bass=p.parts[p.parts.length-1].notes;const errs=[];ENS.exp.forEach((e,i)=>{const r=L.res[i];if(!r||!r.ok||r.oct||r.held)return;let q=0,bm=null;for(const b of bass){if(e.q>=q&&e.q<q+b.d){bm=b.m;break}q+=b.d}
    if(bm==null)return;const iv=WC.mod12(e.m-bm),want=WC.JUST[iv];if(want==null)return;errs.push({iv,d:(r.cents||0)-want})});
   if(errs.length){const av=Math.round(errs.reduce((a,x)=>a+Math.abs(x.d),0)/errs.length);const thirds=errs.filter(x=>x.iv===4||x.iv===3);
    F.push(av<=8?`Your held notes sat within about ${av} cents of where they sound best in each chord. That’s ensemble tuning.`:`Your held notes were on average ${av} cents from where they sound best in each chord.`);
    if(thirds.length){const t=Math.round(thirds.reduce((a,x)=>a+x.d,0)/thirds.length);if(Math.abs(t)>6)F.push(`When you had the 3rd of the chord you were ${Math.abs(t)} cents ${t>0?'high':'low'} of the sweet spot: a major 3rd sounds best about 14 cents below the tuner, a minor 3rd about 16 above.`)}}}
  ENS.res={kind:'line',L,F};if(L.n)progSet('ens:'+p.id,Math.round(100*(L.hit+L.oct)/L.n))}
 else if(ENS.run==='conduct'&&ENS.beats&&(WM.on||fr.length))ENS.res=condFeedback(fr);
 ENS.run='';wdraw(true)}
/* ---- tune the chord: a held chord and one note for you, aiming where it sounds best, not where the tuner says ---- */
const TUNE_IV=[[4,'Major 3rd'],[3,'Minor 3rd'],[7,'5th'],[0,'Root'],[10,'7th of a dominant chord'],[9,'6th']];
function tuneTarget(){const[lo,hi]=wrange(),iv=WS.tuneNote,root=WS.tuneKey;const minor=iv===3;let m=WC.near(WC.mod12(root+iv),Math.round(lo+(hi-lo)*.4));m=WC.clampOct(m,lo,hi);
 const ch=iv===10?[0,4,7]:minor?[0,3,7]:[0,4,7];const others=ch.filter(x=>x!==iv).map(x=>WC.clampOct(WC.near(WC.mod12(root+x),m-5),40,76));const bass=WC.clampOct(WC.near(root,40),33,48);
 return{m,iv,want:WC.JUST[iv]||0,others,bass}}
function tuneRun(){const T=tuneTarget(),ev=[];for(let q=0;q<64;q+=8){ev.push({q,type:'pure',m:T.bass,d:8,v:1});T.others.forEach(m=>ev.push({q,type:'pure',m,d:8,v:.8}))}
 if(!bandPlay({ev,bpm:60,countIn:0,endQ:64,kind:'ens',onEnd:ensDone}))return;ENS.run='tune';ENS.target=T;if(!WM.on)wmicStart()}
function tuneLive(){const T=ENS.target,el=W$('wstn');if(!T||!el||!WM.on)return;const f=WM.f;const v=f&&f.voiced&&f.clarity>.7;
 if(!v){if(f&&f.time-(WM.lastV||0)>.4)W$('wstnv').textContent='Play and hold the note…';return}WM.lastV=f.time;
 const pcOk=WC.pcOf(Math.round(f.m))===WC.pcOf(T.m);const cents=Math.round((f.m-Math.round(f.m))*100),off=cents-T.want;
 const x=Math.max(-50,Math.min(50,off));el.style.left=(50+x)+'%';el.style.background=!pcOk?'#d9822b':Math.abs(off)<=5?'#2e9d5b':'var(--acc)';
 W$('wstnv').textContent=!pcOk?`That’s ${wnm(Math.round(f.m),0)}. The note to find is ${wnm(T.m,0)}.`:Math.abs(off)<=5?`Locked in: ${cents>0?'+':''}${cents} cents on a tuner, right where it rings.`:`${off>0?'A little high':'A little low'}: you’re at ${cents>0?'+':''}${cents} cents, it rings best at ${T.want>0?'+':''}${T.want}. ${off>0?'Ease down':'Ease up'} until the wobble stops.`}
/* ---- follow the conductor: one note per beat, with the baton ---- */
function condRun(){const C=WC.CONDUCT.find(c=>c.id===WS.cplan)||WC.CONDUCT[0];const bt=WC.beatTimes(C.plan);const spb=60/C.plan[0].bpm;
 const ev=[];for(let i=0;i<4;i++)ev.push({q:-4+i,type:'stick',v:i?.6:1});
 if(WS.csound==='pulse')bt.times.forEach((t,i)=>ev.push({q:i,type:'rim',v:i%4?.35:.6}));
 const times=bt.times.map(t=>t);if(!bandPlay({ev,bpm:C.plan[0].bpm,countIn:4,endQ:bt.times.length-.01,kind:'ens',times,onEnd:ensDone}))return;
 ENS.run='conduct';ENS.res=null;ENS.plan=C;ENS.beats=bt.times.map(t=>BD.t0+t);if(WM.on)WM.collect=[]}
function condFeedback(fr){const C=ENS.plan,N=WC.segment(fr,{minDur:.05,gap:.04});let ons=WC.onsets(fr).concat(N.map(n=>n.t)).sort((a,b)=>a-b);ons=ons.filter((t,i)=>!i||t-ons[i-1]>.09);
 if(ons.length<3)return{kind:'cond',F:['I didn’t hear enough notes. Play one short note on every beat the baton gives.']};
 const F=[],segs=[];let b=0;C.plan.forEach(s=>{const beats=ENS.beats.slice(b,b+s.beats);b+=s.beats;const r=WC.timing(ons,beats);segs.push({s,r})});
 const all=WC.timing(ons,ENS.beats);if(all)F.push(`You played with ${all.n} of ${all.of} beats, on average ${Math.abs(all.mean)} ms ${all.mean>0?'late':'early'}${Math.abs(all.mean)<=30?': right with the conductor':''}.`);
 segs.forEach(({s,r})=>{const what=s.to&&s.to<s.bpm?'In the slowing down (ritardando)':s.to&&s.to>s.bpm?'In the speeding up (accelerando)':s.hold?'Around the pause':null;if(!what||!r)return;
  if(Math.abs(r.mean)>45)F.push(`${what} you were ${Math.abs(r.mean)} ms ${r.mean>0?'behind':'ahead of'} the baton. ${r.mean>0?'Watch the top of each beat and move with it, not after it.':'Let the baton lead: wait for each beat to land.'}`);
  else F.push(`${what} you stayed with the baton (within ${Math.abs(r.mean)} ms).`)});
 if(all&&all.spread>60)F.push('Your beats varied a lot from one to the next. Breathe with the baton’s upbeat before each entry.');
 if(all)progSet('cond:'+C.id,Math.max(0,100-Math.round(Math.abs(all.mean)/2)));return{kind:'cond',F}}
/* the baton for 4 beats: down, left, right, up, with a little bounce at each beat */
const PTS=[[.5,.85],[.2,.6],[.82,.6],[.5,.18]];
function condDraw(pos){const cv=W$('wscond');if(!cv||!cv.getContext)return;const g=cv.getContext('2d');if(!g||!g.clearRect)return;const W=cv.width,H=cv.height;g.clearRect(0,0,W,H);
 const css=getComputedStyle(WP),ink=css.getPropertyValue('--ink')||'#222',acc=css.getPropertyValue('--acc')||'#3a6ea5',mute=css.getPropertyValue('--mute')||'#888';
 g.strokeStyle=mute;g.globalAlpha=.35;g.lineWidth=2;g.beginPath();for(let i=0;i<=40;i++){const p=batonAt(i/10);i?g.lineTo(p[0]*W,p[1]*H):g.moveTo(p[0]*W,p[1]*H)}g.stroke();g.globalAlpha=1;
 g.fillStyle=mute;g.font='600 14px Inter,system-ui,sans-serif';PTS.forEach((p,i)=>g.fillText(String(i+1),p[0]*W+8,p[1]*H+18));
 if(pos==null)return;const p=batonAt(pos);g.fillStyle=acc;g.beginPath();g.arc(p[0]*W,p[1]*H,12,0,6.283);g.fill();
 const beat=Math.floor(pos);g.fillStyle=ink;g.font='700 22px Inter,system-ui,sans-serif';g.fillText(pos<0?'Get ready':'Beat '+((beat%4+4)%4+1),14,30)}
function batonAt(pos){const b=Math.floor(pos),f=pos-b,a=PTS[((b%4)+4)%4],c=PTS[(((b+1)%4)+4)%4];const e=f<.5?2*f*f:1-Math.pow(-2*f+2,2)/2;const lift=Math.sin(Math.PI*f)*.12;
 return[a[0]+(c[0]-a[0])*e,a[1]+(c[1]-a[1])*e-lift]}
function ensLive(){const cnt=W$('wscount'),pos=bandPos();if(cnt)cnt.textContent=pos!=null&&pos<0?`Count-in: ${Math.floor(pos)+5}`:'';if(ENS.run==='tune')tuneLive();if(ENS.run==='conduct'||WS.drill==='conduct')condDraw(bandPos())}
function dEns(){const d=WS.drill,running=BD.on&&BD.kind==='ens';let h=`<p class="wslead">Playing with others: keeping your own line, tuning chords together and following a conductor. Your part comes from the microphone; the coach plays everyone else.</p>
 <div class="seg wssteps" role="group" aria-label="Ensemble drills">${DRILLS.map(([k,n])=>`<button type="button" data-wsk="drill:${k}" aria-pressed="${k===d}">${WE(n)}</button>`).join('')}</div>`;
 const runBtn=a=>running?'<button type="button" class="primary" data-wsa="stop">■ Stop</button>':`<button type="button" class="primary" data-wsa="${a}">▶ Start</button>`;
 const mic=`<button type="button" data-wsa="${WM.on?'micoff':'micon'}" aria-pressed="${WM.on}">${WM.on?'🎤 Listening (turn off)':'🎤 Listen to me'}</button>`;
 if(d==='pieces'){const p=PC(WS.piece),mine=myPart(p);
  h+=`<div class="wsunits">${PIECES.map(x=>{const pr=PROG['ens:'+x.id];return`<button type="button" data-wsk="piece:${x.id}" aria-pressed="${x.id===p.id}"><b>${WE(x.n)}</b><span>${x.parts.length} parts</span><small>${WE(x.grade)}${pr!=null?` · best ${pr}%`:''}</small></button>`}).join('')}</div>
  <h2>${WE(p.n)}</h2><p class="small">${WE(p.skill)}</p>
  <div class="wsrow">${wsel('wspart',p.parts.map((x,i)=>[i,x.n]),mine,'Your part')}<label class="wsf">Tempo <span><input type="range" id="wspbpm" min="${Math.round(p.bpm*.6)}" max="${Math.round(p.bpm*1.15)}" value="${pbpm(p)}"> <b id="wspbpmv">${pbpm(p)}</b></span></label>
  <label class="wschk"><input type="checkbox" id="wshearmine" ${WS.hearMine?'checked':''}> Play my part quietly too</label></div>
  ${p.fermata?'<p class="small">The pauses (fermatas) are held a little longer each time: watch for them and move on together.</p>':''}
  <div class="wsrow">${runBtn('ensrun')}${mic}<button type="button" data-wsa="ensscore">Put my part in the score</button><span id="wscount"></span></div>`}
 else if(d==='tune'){const T=tuneTarget();
  h+=`<p class="wsstep">A tuner shows equal temperament, but in a chord some notes ring best slightly away from it. Hold your note against the chord and move it until the wobble (the “beats”) stops.</p>
  <div class="wsrow">${wsel('wstunekey',WC.PCN.map((n,i)=>[i,keyLabel(i,WS.tuneNote===3)]),WS.tuneKey,'Chord')}${wsel('wstuneiv',TUNE_IV,WS.tuneNote,'Your note')}</div>
  <p>Your note: <b>${WE(wnm(T.m,0))}</b>, ${WE(WC.JUSTN[T.iv]||'')}.</p>
  <div class="wsmeters" style="grid-template-columns:1fr;max-width:520px"><div class="wsmeter" style="position:relative;height:18px"><i style="width:2px;position:absolute;left:50%;background:var(--ink)"></i><i id="wstn" style="position:absolute;width:12px;height:18px;border-radius:9px;left:50%;transform:translateX(-6px)"></i></div>
  <div class="small" style="display:flex;justify-content:space-between"><span>50 cents low</span><span>rings best</span><span>50 cents high</span></div></div>
  <p id="wstnv" role="status">${running?'Play and hold the note…':'Press Start: the chord plays for about a minute and the microphone listens.'}</p>
  <div class="wsrow">${runBtn('tunerun')}${mic}</div>`}
 else{const C=WC.CONDUCT.find(c=>c.id===WS.cplan)||WC.CONDUCT[0];
  h+=`<p class="wsstep">Play one short note on every beat, following the baton: it speeds up, slows down and pauses. Breathe in on the beat before you come in.</p>
  <div class="wsrow">${wsel('wscplan',WC.CONDUCT.map(c=>[c.id,c.n+` (${['Grades 1–2','Grades 3–4','Grades 5–6','Grades 7–8'][c.tier-1]})`]),C.id,'Conductor')}${wsel('wscsound',[['pulse','Baton and a soft click'],['silent','Baton only (harder)']],WS.csound,'Help')}</div>
  <canvas id="wscond" class="wscan" width="520" height="300" aria-label="Conductor’s baton"></canvas>
  <div class="wsrow">${runBtn('condrun')}${mic}<span id="wscount"></span></div>`}
 if(WM.msg)h+=`<p class="wswarn">${WE(WM.msg)}</p>`;
 if(ENS.res&&ENS.res.F)h+=`<div class="wsres" role="status"><h3>How it went</h3><ul>${ENS.res.F.map(f=>`<li>${WE(typeof f==='string'?f:f.s)}</li>`).join('')}</ul></div>`;
 return h}
function ensScore(){const p=PC(WS.piece),[lo,hi]=wrange();toScore(WC.fitPart(p.parts[myPart(p)].notes,lo,hi),`${p.n}: ${p.parts[myPart(p)].n}`,FIF[p.key]+(p.id==='dance'?-3:0),pbpm(p))}
Object.assign(WACTX,{ensrun:ensRun,tunerun:tuneRun,condrun:condRun,ensscore:ensScore});
WHOOK.click.push(t=>{const[k,v]=t.dataset.wsk.split(':');if(k==='drill'){bandStop(true);WS.drill=v;ENS.res=null;return true}if(k==='piece'){bandStop(true);WS.piece=v;ENS.res=null;return true}});
WHOOK.change.push(t=>{const p=PC(WS.piece);switch(t.id){case'wspart':WS.parts[p.id]=+t.value;break;case'wshearmine':WS.hearMine=t.checked;break;case'wstunekey':WS.tuneKey=+t.value;break;
 case'wstuneiv':WS.tuneNote=+t.value;break;case'wscplan':WS.cplan=t.value;break;case'wscsound':WS.csound=t.value;break;case'wspbpm':WS.pbpm[p.id]=+t.value;return'keep';default:return false}bandStop(true);ENS.res=null;return true});
WHOOK.input.push(t=>{if(t.id==='wspbpm'){const v=W$('wspbpmv');if(v)v.textContent=t.value}});
WHOOK.live.ens=ensLive;WHOOK.after.push(()=>{if(WS.tab==='ens'&&WS.drill==='conduct')condDraw(BD.on?bandPos():null)});

/* ===== Workshop: bowing (strings), picking and strumming (guitar), articulation (wind), drawn as a side-view diagram ===== */
const BOW={raf:0,run:'',res:null,notes:null,exp:null,t0:0,strikes:null,silent:null};
if(WS.bowItem==null)WS.bowItem={};if(WS.bowbpm==null)WS.bowbpm={};if(WS.strum==null)WS.strum=1;if(WS.bowguide==null)WS.bowguide=true;
function bList(){const f=wfam();if(f==='wind')return WC.WIND.map(x=>Object.assign({kind:'wind'},x));
 if(f==='plucked')return WC.PICKING.map(x=>Object.assign({kind:'pick'},x)).concat([{kind:'strum',id:'strumtr',n:'Strum trainer',tier:1,what:'Practise the strumming patterns with the band’s click: the arm keeps moving down and up, and only touches the strings when the pattern says.',how:['Down on the beat, up between the beats.','For a silent stroke, keep the arm moving but miss the strings.','Count “1 and 2 and 3 and 4 and” out loud at first.'],faults:[]}]);
 return WC.STROKES.map(x=>Object.assign({kind:'bow'},x))}
function bItem(){const L=bList(),f=wfam(),id=WS.bowItem[f];return L.find(x=>x.id===id)||L[0]}
const bBpm=s=>{const v=WS.bowbpm[s.id];if(v>=40&&v<=160)return v;return s.id==='sautille'||s.id==='trem'?100:s.id==='spiccato'||s.id==='ricochet'?84:s.tier>=5?76:66};
const bRun=()=>BD.on&&BD.kind==='bow';
const bGrade=t=>`Grade ${t}`;
/* the exercise for an item, as notes in beats */
function bNotes(s){if(s.kind==='strum')return[];return WC.strokeEx(s.ex,WI())}
const STRUM_CHORD=[43,47,50,55,59,67];/* G major, open shape */
function bEvents(s,quiet){const ev=[];for(let i=0;i<4;i++)ev.push({q:-4+i,type:'stick',v:i?.7:1});const notes=[];let q=0;
 if(s.kind==='strum'){const P=WC.STRUMS[Math.min(WS.strum,WC.STRUMS.length-1)].p;for(let bar=0;bar<4;bar++)P.forEach((x,k)=>{const qq=bar*4+k*.5;if(x){if(!quiet||WS.bowguide)ev.push({q:qq,type:'comp',ms:x==='D'?STRUM_CHORD:STRUM_CHORD.slice().reverse(),d:.45,v:quiet?.35:.8});notes.push({q:qq,d:.5,dir:x==='D'?'down':'up'})}else notes.push({q:qq,d:.5,dir:k%2?'up':'down',silent:true})});
  for(let b=0;b<16;b++)ev.push({q:b,type:'rim',v:b%4?.25:.5});return{ev,notes,endQ:16.3}}
 const L=bNotes(s);let dir='down',inSlur=false;
 L.forEach(n=>{if(n.m!=null){if(n.bow)dir=n.bow;else if(!inSlur&&!n.sle&&notes.length)dir=dir==='down'?'up':'down';
   const len=s.aim&&s.aim.len?(s.aim.len[0]+s.aim.len[1])/2:.9;const v=quiet?.35:.9;
   const li=inSlur&&!n.sl,lo=!!n.sl||(inSlur&&!n.sle);
   if(!quiet||WS.bowguide)ev.push(s.kind==='bow'?{q,type:'bow',m:n.m,d:n.d,len,v,art:s.id,li,lo,fam:s.kind}:{q,type:'lead',m:n.m,d:n.d*len,v,art:s.id,li,lo,fam:s.kind});
   notes.push({q,d:n.d,m:n.m,dir,slur:inSlur||!!n.sl});if(n.sl)inSlur=true;if(n.sle)inSlur=false}q+=n.d});
 for(let b=0;b<Math.ceil(q);b++)ev.push({q:b,type:'rim',v:b%4?.15:.3});return{ev,notes,endQ:q+.5}}
function bPlay(listen){const s=bItem(),E=bEvents(s,listen);if(!bandPlay({ev:E.ev,bpm:bBpm(s),countIn:4,endQ:E.endQ,kind:'bow',onEnd:bDone}))return;
 BOW.run=listen?'try':'demo';BOW.res=null;BOW.notes=E.notes.map(n=>Object.assign({t0:qTime(n.q),t1:qTime(n.q+n.d)},n));
 if(listen){WM.collect=[];if(!WM.on)wmicStart()}bAnim()}
function bDone(){const fr=WM.collect||[];const r=BOW.run;BOW.run='';if(r!=='try'){wdraw(true);return}WM.collect=null;const s=bItem();
 try{BOW.res=s.kind==='strum'||s.kind==='pick'?bTiming(s,fr):bArtic(s,fr)}catch(e){BOW.res={F:['Couldn’t check that take. Try again.']}}wdraw(true)}
function bArtic(s,fr){const t0=BOW.notes&&BOW.notes[0]?BOW.notes[0].t0-.15:0;const A=WC.articulation(fr.filter(f=>f.time>=t0));
 if(!A||!A.notes)return{F:['I didn’t hear enough notes. Check the level meter moves when you play, and use headphones so the microphone hears you, not the coach.']};
 const F=[],[l0,l1]=s.aim.len,[,a1]=s.aim.attack;let sc=100;
 /* compare with the written length: a staccato quaver followed by a rest is written as half of the gap between notes */
 const N=(BOW.notes||[]).filter(n=>n.m!=null),wf=[];for(let i=0;i+1<N.length;i++){const g=N[i+1].q-N[i].q;if(g>0)wf.push(Math.min(1,N[i].d/g))}const wfr=wf.length?wf.reduce((a,b)=>a+b,0)/wf.length:1;
 if(A.len!=null)A.len=Math.min(1.2,A.len/wfr);
 if(A.len!=null){const pct=Math.round(Math.min(1,A.len)*100);if(A.len<l0-.05){F.push(`Your notes lasted about ${pct}% of their written length: ${s.kind==='wind'?'keep the air going longer':'keep the bow moving longer'} for this stroke.`);sc-=25}
  else if(A.len>l1+.05){F.push(`Your notes lasted about ${pct}% of their written length, so they ran together. Leave a clearer gap${s.kind==='wind'?' with the tongue':' by stopping the bow'}.`);sc-=25}
  else F.push(`Notes lasted about ${pct}% of their written length: right for ${s.n.toLowerCase()}.`)}
 if(A.attack!=null){const ms=Math.round(A.attack*1000);if(A.attack>a1+.03){F.push(`The notes took about ${ms} ms to speak. ${s.kind==='wind'?'A firmer, quicker tongue gives a cleaner start.':s.motion==='bite'?'Set the bow into the string before moving for a cleaner bite.':'Start each note with a little more bow speed.'}`);sc-=20}
  else F.push(`The notes spoke quickly (about ${ms} ms).`)}
 if(A.wobble!=null&&A.wobble>.35&&(s.aim.len[0]>=.7)){F.push('The sound swelled and faded inside the notes. Keep the speed and weight even through each stroke.');sc-=15}
 progSet('bow:'+s.id,Math.max(0,sc));return{F,A}}
function bTiming(s,fr){const st=(BOW.notes||[]).filter(n=>!n.silent),si=(BOW.notes||[]).filter(n=>n.silent);const on=WC.onsets(fr);
 if(!on.length)return{F:['I didn’t hear the strokes. Check the level meter moves when you play, and use headphones so the microphone hears you, not the click.']};
 const T=WC.timing(on,st.map(n=>n.t0)),F=[];let sc=100;
 if(T){F.push(`${T.n} of ${T.of} strokes landed with the beat.`);if(T.mean>40){F.push(`You were about ${T.mean} ms late on average.`);sc-=20}else if(T.mean<-40){F.push(`You were about ${-T.mean} ms early on average: let the beat come to you.`);sc-=20}
  const ev=(s.aim&&s.aim.even)||35;F.push(T.spread<=ev?`Your strokes were even (they varied by about ${T.spread} ms).`:`Your strokes varied by about ${T.spread} ms. Keep the hand moving at a steady speed.`);if(T.spread>ev)sc-=20;sc=Math.round(sc*T.n/Math.max(1,T.of))}
 if(si.length){const extra=on.filter(o=>si.some(n=>Math.abs(o-n.t0)<.07)).length;if(extra)F.push(`I heard ${extra} stroke${extra>1?'s':''} where the pattern has a silent one. Keep the arm moving, but miss the strings there.`);else F.push('The silent strokes stayed silent.')}
 progSet('bow:'+s.id,Math.max(0,sc));return{F,T}}

/* ---------- the diagram ---------- */
function bState(s,now){/* {dir, phase 0..1 within the stroke, slur} from playback, or a demo cycle */
 if(bRun()&&BOW.notes){const N=BOW.notes;let n=null;for(const x of N)if(now>=x.t0)n=x;if(!n)return{dir:'down',ph:0,wait:true};
  if(now>n.t1){/* between notes: hold at the end */return{dir:n.dir,ph:1,silent:n.silent,n}}
  if(n.slur){let a=n,i=N.indexOf(n);while(i>0&&N[i-1].slur&&N[i-1].dir===n.dir)i--;const st=N[i];let j=N.indexOf(n);while(j<N.length-1&&N[j+1].slur&&N[j+1].dir===n.dir)j++;const en=N[j];return{dir:n.dir,ph:Math.min(1,(now-st.t0)/Math.max(.05,en.t1-st.t0)),n}}
  return{dir:n.dir,ph:Math.min(1,(now-n.t0)/Math.max(.05,n.t1-n.t0)),silent:n.silent,n}}
 const per=s.kind==='strum'?.5:Math.max(.35,1.6-(s.speed||.5));const k=Math.floor(now/per);let dir=k%2?'up':'down',silent=false;
 if(s.kind==='strum'){const P=WC.STRUMS[Math.min(WS.strum,WC.STRUMS.length-1)].p,x=P[k%8];silent=!x;dir=k%2?'up':'down'}
 return{dir,ph:(now%per)/per,silent}}
function bShape(motion,ph){/* fraction of the stroke covered, and lift (0 on the string .. 1 high) */
 switch(motion){case'bite':return{f:Math.min(1,ph/.35),lift:0};case'lift':return{f:ph,lift:Math.sin(Math.PI*ph)};
  case'bounce':return{f:ph,lift:Math.abs(Math.sin(Math.PI*ph*3))*.5};default:return{f:ph,lift:0}}}
function bDraw(){const c=W$('wsbow');if(!c||!c.getContext)return false;const g=c.getContext('2d');if(!g)return true;const W=c.width,H=c.height,s=bItem();
 const ink=getComputedStyle(c).color||'#888',acc='#2e7dd7',now=BD.a&&bRun()?BD.a.currentTime:performance.now()/1000;g.clearRect(0,0,W,H);g.fillStyle=ink;g.strokeStyle=ink;g.font='12px system-ui,sans-serif';
 const S=bState(s,now);
 if(s.kind==='bow'){const len=380,sx=W/2,sy=96,[a,b]=s.part;const lo=Math.min(a,b),hi=Math.max(a,b);const fwd=a<=b;
  const sh=bShape(s.motion||'smooth',S.ph);let p;if(S.wait)p=fwd?a:b;else{const f=sh.f;p=S.dir==='down'?lo+(hi-lo)*f:hi-(hi-lo)*f}
  const lift=(S.wait?0:sh.lift)*26,frogX=sx-p*len,hy=sy-7-lift;
  /* strings: one, or two for crossings */
  const cross=s.motion==='cross',tilt=cross?(S.n&&S.n.m!=null&&BOW.notes?((BOW.notes.indexOf(S.n)%4)<2?-1:1):(Math.floor(now/.6)%2?1:-1)):0;
  g.beginPath();g.arc(sx,sy,5,0,7);g.fill();if(cross){g.globalAlpha=.5;g.beginPath();g.arc(sx,sy+14,5,0,7);g.fill();g.globalAlpha=1}
  g.save();g.translate(sx,hy);g.rotate(tilt*.05);g.translate(-sx,-hy);
  /* highlight the part of the bow used */
  g.strokeStyle=acc;g.lineWidth=6;g.globalAlpha=.25;g.beginPath();g.moveTo(frogX+lo*len,hy);g.lineTo(frogX+hi*len,hy);g.stroke();g.globalAlpha=1;
  g.strokeStyle=ink;g.lineWidth=1.5;g.beginPath();g.moveTo(frogX,hy);g.lineTo(frogX+len,hy);g.stroke();/* hair */
  g.lineWidth=3;g.beginPath();g.moveTo(frogX-6,hy-16);g.quadraticCurveTo(frogX+len/2,hy-8,frogX+len+4,hy-18);g.stroke();/* stick, cambered */
  g.fillRect(frogX-10,hy-20,22,18);g.beginPath();g.moveTo(frogX+len,hy);g.lineTo(frogX+len+5,hy-19);g.lineTo(frogX+len-4,hy-17);g.fill();g.restore();
  g.fillText('frog',frogX-12,hy-26);g.fillText('tip',frogX+len-6,hy-26);
  if(!S.wait){g.fillStyle=acc;g.font='bold 13px system-ui,sans-serif';g.fillText(S.dir==='down'?'⟵ down-bow (pull)':'up-bow (push) ⟶',sx-60,24);g.font='12px system-ui,sans-serif';g.fillStyle=ink}
  g.globalAlpha=.6;g.fillText('Side view: the string is the dot; the bow moves across it.',10,H-86);g.globalAlpha=1;
  /* contact lane, seen from above */
  const lx=40,rx=W-40,ly=H-56;g.fillRect(lx-14,ly-12,14,24);g.fillRect(rx,ly-14,6,28);g.globalAlpha=.25;g.fillRect(lx,ly-1,rx-lx,2);g.globalAlpha=1;
  g.fillText('fingerboard',lx-14,ly+28);g.fillText('bridge',rx-28,ly+28);g.fillText('From above: where the bow meets the string',lx,ly-20);
  const cx=lx+(rx-lx)*(.12+.76*(s.contact||.5));g.fillStyle=acc;g.fillRect(cx-3,ly-12,6,24);g.fillStyle=ink}
 else if(s.kind==='strum'||s.kind==='pick'){const top=40,gap=16,x0=150,x1=W-60;for(let i=0;i<6;i++){g.globalAlpha=.6;g.fillRect(x0,top+i*gap,x1-x0,i>2?2:1);g.globalAlpha=1;g.fillText(['e','B','G','D','A','E'][i],x0-16,top+i*gap+4)}
  const strum=s.kind==='strum'||s.id==='strum';let y;if(strum){const f=S.ph;y=S.dir==='down'?top-14+f*(5*gap+28):top+5*gap+14-f*(5*gap+28)}else{const amp=10,base=top+(s.id==='pima'?2:3)*gap;y=base+(S.dir==='down'?-amp+2*amp*S.ph:amp-2*amp*S.ph)}
  const hx=S.silent?x0+(x1-x0)/2-70:x0+(x1-x0)/2;g.globalAlpha=S.silent?.35:1;g.fillStyle=acc;g.beginPath();g.moveTo(hx,y);g.lineTo(hx+22,y-8);g.lineTo(hx+22,y+8);g.fill();g.globalAlpha=1;g.fillStyle=ink;
  g.font='bold 13px system-ui,sans-serif';g.fillText(S.silent?'silent stroke: miss the strings':S.dir==='down'?'down ↓':'up ↑',10,24);g.font='12px system-ui,sans-serif';
  if(strum){const P=WC.STRUMS[Math.min(WS.strum,WC.STRUMS.length-1)].p;const cur=S.n&&BOW.notes?BOW.notes.indexOf(S.n)%8:Math.floor(now/.5)%8;
   P.forEach((x,k)=>{const xx=x0+k*((x1-x0)/8)+10;g.globalAlpha=k===cur?1:.55;g.fillText(['1','+','2','+','3','+','4','+'][k],xx,H-34);g.font='bold 14px system-ui,sans-serif';g.fillText(x==='D'?'↓':x==='U'?'↑':'·',xx,H-14);g.font='12px system-ui,sans-serif'});g.globalAlpha=1}}
 else{/* wind: air and tongue on a timeline */const L=BOW.notes&&bRun()?BOW.notes:bEvents(s,false).notes.map(n=>Object.assign({},n));const tot=L.length?L[L.length-1].q+L[L.length-1].d:8;const x0=40,x1=W-30,y=80;
  g.fillText('Air',10,y-30+4);g.fillText('Tongue',10,y+36);const len=s.aim&&s.aim.len?(s.aim.len[0]+s.aim.len[1])/2:.9;const span=Math.min(tot,16),X=q=>x0+(x1-x0)*(q%span)/span;
  g.fillStyle=acc;g.globalAlpha=.35;L.forEach(n=>{if(n.q>=span)return;g.fillRect(X(n.q),y-40,(x1-x0)*n.d*len/span,20)});g.globalAlpha=1;g.fillStyle=ink;
  L.forEach((n,i)=>{if(n.q>=span)return;const pv=L[i-1];if(!(n.slur&&pv&&pv.slur&&pv.dir===n.dir))g.fillRect(X(n.q)-1,y+18,3,14)});
  const qn=bRun()&&BOW.notes&&BD.a?(now-BOW.notes[0].t0)/BD.spb+BOW.notes[0].q:(now*1.2)%span;if(qn>=0){g.strokeStyle=acc;g.beginPath();g.moveTo(X(qn),y-48);g.lineTo(X(qn),y+40);g.stroke()}
  g.globalAlpha=.6;g.fillText('Shaded: the air sounding. Ticks: where the tongue starts a note (slurred notes get none).',10,H-12);g.globalAlpha=1}
 return true}
function bAnim(){if(BOW.raf)return;const loop=()=>{BOW.raf=0;if(WP.hidden||WS.tab!=='bow')return;if(!bDraw())return;BOW.raf=requestAnimationFrame(loop)};BOW.raf=requestAnimationFrame(loop)}
function bMeters(s){if(s.kind!=='bow')return'';const m=(n,v,lo,hi)=>`<div><span class="small">${n}</span><div class="wsmeter"><i style="width:${Math.round(v*100)}%"></i></div><span class="small" style="display:flex;justify-content:space-between"><span>${lo}</span><span>${hi}</span></span></div>`;
 const[a,b]=s.part;const part=Math.max(a,b)-Math.min(a,b)>.7?'whole bow':Math.max(a,b)<=.3?'lower third, near the frog':Math.min(a,b)>=.5?'upper half':Math.min(a,b)>=.25&&Math.max(a,b)<=.6?'middle, around the balance point':'middle of the bow';
 return`<div class="wsmeters">${m('Bow speed',s.speed,'slow','fast')}${m('Weight',s.weight,'light','heavy')}${m('Contact point',s.contact,'fingerboard','bridge')}</div><p class="small">Part of the bow: ${part} (shaded on the diagram).</p>`}
function dBow(){const f=wfam(),L=bList(),s=bItem(),run=bRun();
 let h=`<p class="wslead">${f==='wind'?'Articulation: how the tongue and air start, join and stop notes.':f==='plucked'?'The picking and strumming hand: steady motion, even strokes.':'Bowing: the right arm makes the sound. Each stroke shows the bow moving on a side-view diagram, with its speed, weight and contact point.'} Ordered from early grades to Grade 8.</p>
 <div class="wsunits">${L.map(x=>{const p=PROG['bow:'+x.id];return`<button type="button" data-wsk="bow:${x.id}" aria-pressed="${x.id===s.id}"><b>${WE(x.n)}</b><small>${bGrade(x.tier)}${p!=null?` · best ${p}%`:''}</small></button>`}).join('')}</div>
 <h2>${WE(s.n)}</h2><p>${WE(s.what)}</p><ol class="wsstep">${s.how.map(x=>`<li>${WE(x)}</li>`).join('')}</ol>
 ${s.kind==='strum'?`<div class="wsrow">${wsel('wsstrum',WC.STRUMS.map((x,i)=>[i,`${x.n} (${['Grades 1–2','Grades 3–4','Grades 5–6','Grades 7–8'][x.tier-1]})`]),Math.min(WS.strum,WC.STRUMS.length-1),'Pattern')}</div>`:''}
 <canvas id="wsbow" class="wscan" width="520" height="${s.kind==='bow'?250:180}" aria-label="Diagram of ${WE(s.n)}"></canvas>${bMeters(s)}
 <div class="wsrow"><label class="wsf">Tempo <span><input type="range" id="wsbowbpm" min="40" max="160" value="${bBpm(s)}"> <b id="wsbowbpmv">${bBpm(s)}</b></span></label><label class="wschk"><input type="checkbox" id="wsbowguide" ${WS.bowguide?'checked':''}> Coach plays quietly with me</label></div>
 <div class="wsrow">${run?'<button type="button" class="primary" data-wsa="stop">■ Stop</button>':`<button type="button" class="primary" data-wsa="bowdemo">▶ Watch and listen</button><button type="button" data-wsa="bowtry">🎤 Try it</button>`}<span id="wscount"></span>${s.kind!=='strum'?'<button type="button" data-wsa="bowscore">Put the exercise in the score</button>':''}</div>`;
 if(s.faults&&s.faults.length)h+=`<details><summary>Common problems</summary><ul>${s.faults.map(x=>`<li>${WE(x)}</li>`).join('')}</ul></details>`;
 if(WM.msg)h+=`<p class="wswarn">${WE(WM.msg)}</p>`;
 if(BOW.res&&BOW.res.F)h+=`<div class="wsres" role="status"><h3>How it went</h3><ul>${BOW.res.F.map(x=>`<li>${WE(x)}</li>`).join('')}</ul></div>`;
 return h}
function bScore(){const s=bItem(),L=bNotes(s);if(!L.length)return;const I=WI()||{},o=(I.open&&I.open.length?I.open.slice():[wrange()[0]]).sort((a,b)=>a-b);toScore(L,`${s.n}: exercise`,FIF[WC.mod12(o[Math.min(1,o.length-1)])]||0,bBpm(s))}
function bLive(){const cnt=W$('wscount'),pos=bandPos();if(cnt)cnt.textContent=pos!=null&&pos<0?`Count-in: ${Math.floor(pos)+5}`:''}
Object.assign(WACTX,{bowdemo:()=>bPlay(false),bowtry:()=>bPlay(true),bowscore:bScore});
WHOOK.click.push(t=>{const[k,v]=t.dataset.wsk.split(':');if(k==='bow'){bandStop(true);WS.bowItem[wfam()]=v;BOW.res=null;return true}});
WHOOK.change.push(t=>{if(t.id==='wsstrum'){WS.strum=+t.value;bandStop(true);return true}if(t.id==='wsbowguide'){WS.bowguide=t.checked;return'keep'}if(t.id==='wsbowbpm'){WS.bowbpm[bItem().id]=+t.value;return'keep'}});
WHOOK.input.push(t=>{if(t.id==='wsbowbpm'){const v=W$('wsbowbpmv');if(v)v.textContent=t.value}});
WHOOK.live.bow=bLive;WHOOK.after.push(()=>{if(WS.tab==='bow'&&!WP.hidden){bDraw();bAnim()}});WHOOK.stop.push(()=>{BOW.run=''});

/* ===== Workshop: instrument extras (vibrato, harmonics, thumb position, walking bass, guitar shell voicings, wind long tones) ===== */
const XTRA={run:'',res:null,trace:[],target:null,exp:null,t2:0,reps:null,line:null,seed:1};
const xdef=(k,v)=>{if(WS[k]==null)WS[k]=v};xdef('xitem','vib');xdef('xvrate',0);xdef('xvnote',2);xdef('xstr',0);xdef('xguide',true);xdef('xcomp','24');xdef('xlnote',2);xdef('xshellband',true);
function xOpens(){const I=WI()||{};return(I.open&&I.open.length?I.open.slice():[wrange()[0]]).sort((a,b)=>b-a)}/* highest first */
function xItems(){const f=wfam(),id=wid(),L=[['vib','Vibrato coach']];
 if(f==='bowed')L.push(['harm','Natural harmonics']);
 if(id==='cello'||id==='bass')L.push(['thumb','Thumb position starter']);
 if(id==='bass')L.push(['walk','Walking bass builder']);
 if(f==='plucked')L.push(['shell','Jazz chord shapes']);
 if(f==='wind')L.push(['long','Long tones']);
 XTRA_ADD.forEach(x=>{if(!x.inst||x.inst===id||x.inst===f)L.push([x.id,x.title])});return L}
function xItem(){const L=xItems();return L.some(x=>x[0]===WS.xitem)?WS.xitem:L[0][0]}
/* a few comfortable notes to hold: a major scale from the second-highest string (strings) or low in the range (others) */
function xNotes(){const[lo,hi]=wrange(),o=xOpens(),f=wfam();const base=f==='bowed'&&o.length>1?o[1]:f==='plucked'?o[Math.min(2,o.length-1)]:lo+5;
 return[0,2,4,5,7,9,11,12].map(v=>base+v).filter(m=>m>=lo&&m<=hi)}
const xRun=()=>BD.on&&BD.kind==='xtra';
const xBtn=(a,lbl)=>xRun()?'<button type="button" class="primary" data-wsa="stop">■ Stop</button>':`<button type="button" class="primary" data-wsa="${a}">${lbl||'▶ Start'}</button>`;
const xMic=()=>`<button type="button" data-wsa="${WM.on?'micoff':'micon'}" aria-pressed="${WM.on}">${WM.on?'🎤 Listening (turn off)':'🎤 Listen to me'}</button>`;
function xListen(){WM.collect=[];if(!WM.on)wmicStart()}
function xEnd(){const fr=WM.collect||[];WM.collect=null;const r=XTRA.run;XTRA.run='';
 try{XTRA.res=r==='vib'?xVibDone(fr):r==='thumb'||r==='walk'?xLineDone(fr):r==='walkown'?xWalkOwnDone(fr):r==='long'?xLongDone(fr):null}catch(e){XTRA.res={F:['Couldn’t check that take. Try again.']}}
 wdraw(true)}

/* ---------- vibrato coach ---------- */
const XVTXT={bowed:'Roll the fingertip slightly back and forth along the string while the bow keeps a steady sound. The motion usually comes from the wrist or the arm, not from squeezing. Start slow and wide, then let it become even.',
 plucked:'Guitar vibrato: classical players rock the fingertip along the string; electric and blues players push the string sideways in a tiny bend and let it back. Keep the wave even.',
 wind:'On saxophone, vibrato usually comes from a gentle jaw movement, like slowly saying “wah-wah”; on trumpet, from the lips or a small rocking of the right hand. Keep the air steady underneath it.'};
function xVibRun(){const N=xNotes(),m=N[Math.min(WS.xvnote,N.length-1)],r=+WS.xvrate,ev=[{q:0,type:'pure',m,d:1.5,v:.8}];
 if(r>0)for(let t=2;t<8.01;t+=1/r)ev.push({q:t,type:'rim',v:.5});else ev.push({q:2,type:'rim',v:.6});
 if(!bandPlay({ev,bpm:60,countIn:0,endQ:8.3,kind:'xtra',onEnd:xEnd}))return;XTRA.run='vib';XTRA.res=null;XTRA.target={m};XTRA.t2=qTime(2);XTRA.trace=[];xListen()}
function xVibDone(fr){const v=fr.filter(f=>f.time>=XTRA.t2+.15);const V=WC.vibrato(v),r=+WS.xvrate,F=[WC.vibratoFeedback(V)];
 if(V){if(r>0&&V.rate)F.push(Math.abs(V.rate-r)<=.7?`Your waves matched the clicks (${V.rate} a second against ${r}).`:`Your waves ran at ${V.rate} a second against the clicks’ ${r}: ${V.rate>r?'slow the motion down':'let it speed up'} so one wave fits each click.`);
  const off=Math.round((V.centre-XTRA.target.m)*100);if(Math.abs(off)>=60)F.push(`The pitch I heard was ${wnm(Math.round(V.centre),0)}, not ${wnm(XTRA.target.m,0)}. Hold the note the coach played.`);
  else if(Math.abs(off)>12)F.push(`The middle of your vibrato sat ${Math.abs(off)} cents ${off>0?'sharp':'flat'} of the note. Keep the finger’s home spot on the in-tune pitch.`);
  progSet('x:vib',Math.max(0,Math.min(100,Math.round(100-Math.abs((V.rate||0)-6)*15-Math.max(0,12-V.width)*3-Math.max(0,V.width-90)))))}
 return{F,V}}
function xVibDraw(){const c=W$('wsxvib');if(!c||!c.getContext)return;const g=c.getContext('2d');if(!g)return;const W=c.width,H=c.height;g.clearRect(0,0,W,H);
 const css=getComputedStyle(c),ink=css.color||'#888';g.strokeStyle=ink;g.globalAlpha=.25;g.beginPath();[-50,0,50].forEach(v=>{const y=H/2-v*H/120;g.moveTo(0,y);g.lineTo(W,y)});g.stroke();g.globalAlpha=1;
 g.fillStyle=ink;g.font='11px system-ui,sans-serif';g.fillText('+50 cents',4,H/2-50*H/120-3);g.fillText('the note',4,H/2-3);g.fillText('−50 cents',4,H/2+50*H/120-3);
 const T=XTRA.trace;if(T.length<2)return;const t1=T[T.length-1].t;g.strokeStyle='#2e7dd7';g.lineWidth=2;g.beginPath();let pen=false;
 T.forEach(p=>{const x=W-(t1-p.t)*W/3;if(x<0)return;if(p.c==null){pen=false;return}const y=H/2-Math.max(-60,Math.min(60,p.c))*H/120;if(!pen){g.moveTo(x,y);pen=true}else g.lineTo(x,y)});g.stroke()}

/* ---------- natural harmonics (bowed) ---------- */
const XH=[[2,'the octave','halfway along the string (where the octave above the open string is stopped)',0],[3,'an octave and a 5th','a third of the way along (where you would stop the 5th above the open string), or two thirds along',0],
 [4,'two octaves','a quarter of the way along (where you would stop the 4th above the open string), or three quarters along',0],[5,'two octaves and a major 3rd','a fifth of the way along (where you would stop the major 3rd above the open string)',-14]];
const XHSTOP={2:12,3:7,4:5,5:4};
const xharmPitch=(open,n)=>open+12*Math.log2(n);
function xHarmSvg(n){const W=500,x0=24,x1=W-24,y=34;let s=`<svg viewBox="0 0 ${W} 64" width="100%" style="max-width:520px" role="img" aria-label="Where to touch the string for this harmonic"><line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="currentColor" stroke-width="2"/>
 <rect x="${x0-6}" y="${y-10}" width="6" height="20" fill="currentColor"/><rect x="${x1}" y="${y-8}" width="4" height="16" fill="currentColor" opacity=".6"/>
 <text x="${x0-6}" y="${y+26}" font-size="11" fill="currentColor">nut</text><text x="${x1-22}" y="${y+26}" font-size="11" fill="currentColor">bridge</text>`;
 const gcd=(a,b)=>b?gcd(b,a%b):a;for(let k=1;k<n;k++)if(gcd(k,n)===1){const x=x0+(x1-x0)*k/n;s+=`<circle cx="${x}" cy="${y}" r="${k===1?7:5}" fill="${k===1?'#2e9d5b':'#2e7dd7'}"/><text x="${x-9}" y="${y-12}" font-size="11" fill="currentColor">${k}/${n}</text>`}
 return s+'</svg>'}
function xHarmHear(n){const o=xOpens()[Math.min(WS.xstr,xOpens().length-1)];if(!bandPlay({ev:[{q:0,type:'pure',m:xharmPitch(o,n),d:2,v:.9}],bpm:60,countIn:0,endQ:2.2,kind:'xtra',onEnd:()=>wdraw(true)}))return;XTRA.run=''}
function xHarmCheck(n){const o=xOpens()[Math.min(WS.xstr,xOpens().length-1)];XTRA.target={n,m:xharmPitch(o,n),open:o};if(!WM.on)wmicStart()}
function xHarmLive(){const T=XTRA.target,el=W$('wsxhv');if(!T||!el||!WM.on)return;const f=WM.f;if(!f||!f.voiced||f.clarity<.7){if(f&&f.time-(WM.lastV||0)>.5)el.textContent=`Touch the string lightly at the green dot and draw a fast, light bow near the bridge.`;return}WM.lastV=f.time;
 const d=Math.round((f.m-T.m)*100);if(Math.abs(d)<=35){el.textContent=`That’s the harmonic: ${wnm(Math.round(T.m),0)}. ${T.n===5?'It sounds about 14 cents below a tuner, which is correct for this one.':''}`;progSet('x:harm'+T.n,100);return}
 const stopped=T.open+XHSTOP[T.n];if(Math.abs(f.m-stopped)<.4){el.textContent=`That’s the stopped note ${wnm(stopped,0)}: you are pressing the string down. Touch it so lightly that it doesn’t reach the fingerboard.`;return}
 if(Math.abs(f.m-T.open)<.4){el.textContent='That’s the open string: your finger isn’t touching it yet, or it’s too far from the spot.';return}
 el.textContent=`I hear ${wnm(Math.round(f.m),0)}. Slide the finger slowly along the string until the note jumps to ${wnm(Math.round(T.m),0)}.`}

/* ---------- thumb position starter (cello and bass) ---------- */
function xThumbNotes(){const o=xOpens(),hiS=o[0],loS=o[1]!=null?o[1]:o[0]-7;const L=[];const pat=[[0,'thumb'],[2,'1'],[4,'2'],[5,'3']];
 [[loS,'lower'],[hiS,'upper']].forEach(([s,w])=>pat.forEach(([v,f])=>{const m=s+12+v;if(!L.length||L[L.length-1].m!==m)L.push({m,f,s:w})}));return L}
function xThumbLine(){const N=xThumbNotes(),up=N.map(n=>({m:n.m,d:1})),dn=N.slice(0,-1).reverse().map(n=>({m:n.m,d:1}));const L=up.concat(dn);L[L.length-1].d=2;return L}
const xThumbBpm=()=>wid()==='bass'?60:72;
function xLinePlay(L,bpm,kind,extra){const ev=[];for(let i=0;i<4;i++)ev.push({q:-4+i,type:'stick',v:i?.7:1});let q=0;const exp=[];
 L.forEach(n=>{if(n.m!=null){if(WS.xguide)ev.push({q,type:kind==='bass'?'bass':'lead',m:n.m,d:n.d*.9,v:.45});exp.push({q,m:n.m})}q+=n.d});
 for(let b=0;b<Math.ceil(q);b++)ev.push({q:b,type:'rim',v:b%4?.25:.45});(extra||[]).forEach(e=>ev.push(e));
 if(!bandPlay({ev,bpm,countIn:4,endQ:q+.5,kind:'xtra',onEnd:xEnd}))return false;XTRA.exp=exp.map(e=>({t:qTime(e.q),m:e.m,q:e.q}));XTRA.res=null;xListen();return true}
function xThumbRun(){if(xLinePlay(xThumbLine(),xThumbBpm()))XTRA.run='thumb'}
function xLineDone(fr){if(!XTRA.exp)return null;const L=WC.lineMatch(XTRA.exp,WC.segment(fr));if(L.n)progSet('x:'+XTRA.run,Math.round(100*(L.hit+L.oct)/L.n));return{F:WC.lineFeedback(L),L}}
function xThumbScore(){toScore(xThumbLine(),'Thumb position: first box',wid()==='cello'?2:wid()==='bass'?1:0,xThumbBpm())}

/* ---------- walking bass builder ---------- */
function xWalkLine(){const u=U(),k=ukey(),ch=WC.chart(u,k),[lo,hi]=wrange();return{u,k,ch,line:WC.walk(ch,lo,Math.min(hi,lo+24),u.id+':'+XTRA.seed)}}
function xWalkBand(){const u=U();return bandEvents(u,ukey(),utier(),'swing',1).ev.filter(e=>e.type!=='bass'&&e.q>=0&&e.q<u.bars.length*4)}
function xWalkRun(){const{line}=xWalkLine();if(xLinePlay(line.map(x=>({m:x.m,d:1})),ubpm(),'bass',xWalkBand().map(e=>e.type==='stick'?null:e).filter(Boolean)))XTRA.run='walk'}
function xWalkOwn(){const u=U(),ev=xWalkBand();for(let i=0;i<4;i++)ev.push({q:-4+i,type:'stick',v:i?.7:1});
 if(!bandPlay({ev,bpm:ubpm(),swing:true,countIn:4,endQ:u.bars.length*4+.5,kind:'xtra',onEnd:xEnd}))return;XTRA.run='walkown';XTRA.res=null;XTRA.exp=null;
 XTRA.chq=xWalkLine().ch.map(c=>({t:qTime(c.bar*4+c.beat),root:c.root,c}));xListen()}
function xWalkOwnDone(fr){const N=WC.segment(fr),C=XTRA.chq||[];let on=0,heard=0,app=0,apn=0;
 C.forEach((c,i)=>{const h=N.find(n=>Math.abs(n.t-c.t)<.2);if(h){heard++;if(WC.pcOf(h.m)===WC.pcOf(c.root))on++}
  const nx=C[i+1];if(nx){const pre=N.filter(n=>n.t<nx.t-.05&&n.t>nx.t-.9).pop(),at=N.find(n=>Math.abs(n.t-nx.t)<.2);if(pre&&at){apn++;if(Math.abs(at.m-pre.m)<=2)app++}}});
 if(!heard)return{F:WC.lineFeedback({n:1,hit:0,oct:0})};const F=[`On ${on} of ${C.length} chord changes your first note was the root.`];
 if(apn)F.push(app>=apn*.6?`You stepped into ${app} of ${apn} new chords by a tone or a half step: that’s what makes a walking line pull forward.`:`Only ${app} of ${apn} changes were approached by step. Try making the last note before each new chord a half step above or below its root.`);
 if(on<C.length*.6)F.push('Aim for the root on the first beat of every chord first; the notes between can be simple until that feels sure.');progSet('x:walkown',Math.round(100*on/Math.max(1,C.length)));return{F}}
function xWalkHtml(){const{u,k,ch,line}=xWalkLine();let h='<div class="wsgrid2" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">';
 for(let b=0;b<u.bars.length;b++){const cs=ch.filter(c=>c.bar===b),ns=line.filter(x=>Math.floor(x.q/4)===b);
  h+=`<div class="wsmini" style="position:static;display:block"><b>${cs.map(c=>WE(wcn(c,k))).join(' · ')}</b><div>${ns.map(x=>{const st=x.q%4===0,lst=line.find(y=>y.q===x.q+1);const ap=lst&&ch.some(c=>c.bar*4+c.beat===x.q+1)&&Math.abs(lst.m-x.m)<=2;return`<span style="${st?'font-weight:700':''}${ap?';text-decoration:underline dotted':''}">${WE(wnm(x.m,0))}</span>`}).join(' ')}</div></div>`}
 return h+'</div><p class="small">Bold: the root on the chord’s first beat. Dotted underline: a note a step away from the next chord’s root, leading into it.</p>'}
function xWalkScore(){const{u,k,line}=xWalkLine();toScore(line.map(x=>({m:x.m,d:1})),`${u.n}: walking bass (${keyLabel(k,!!MINSH[u.id]&&u.id!=='modal')})`,ufifths(true),ubpm())}

/* ---------- guitar shell voicings ---------- */
function xShells(){const u=U(),k=ukey(),ch=WC.chart(u,k);let prev=null;return{u,k,ch,S:ch.map(c=>{const s=WC.shell(c,prev);if(s)prev=s.fret;return{c,s}})}}
function xBox(c,s,k){if(!s)return'';const fr=s.frets.filter(x=>x!=null),base=Math.max(1,Math.min(...fr)),W=96,H=118,x0=16,dx=13,y0=28,dy=20;
 let g=`<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${WE(wcn(c,k))} shape"><text x="${x0}" y="12" font-size="12" font-weight="700" fill="currentColor">${WE(wcn(c,k))}</text>`;
 for(let i=0;i<6;i++)g+=`<line x1="${x0+i*dx}" y1="${y0}" x2="${x0+i*dx}" y2="${y0+4*dy}" stroke="currentColor" stroke-width="1"/>`;
 for(let j=0;j<=4;j++)g+=`<line x1="${x0}" y1="${y0+j*dy}" x2="${x0+5*dx}" y2="${y0+j*dy}" stroke="currentColor" stroke-width="${j===0&&base===1?3:1}"/>`;
 s.frets.forEach((f,i)=>{const x=x0+i*dx;if(f==null)g+=`<text x="${x-3.5}" y="${y0-4}" font-size="10" fill="currentColor">×</text>`;else{const r=f-base;g+=`<circle cx="${x}" cy="${y0+r*dy+dy/2}" r="5" fill="${i===6-s.root?'#d9822b':'#2e7dd7'}"/>`}});
 if(base>1)g+=`<text x="${x0+5*dx+5}" y="${y0+dy/2+4}" font-size="10" fill="currentColor">${base}fr</text>`;return g+'</svg>'}
const XCOMP={'24':[1,3],four:[0,1,2,3],charleston:[0,1.5]};
function xShellRun(){const{u,S}=xShells(),hits=XCOMP[WS.xcomp]||XCOMP['24'];let ev=bandEvents(u,ukey(),utier(),'swing',2).ev.filter(e=>e.type!=='comp');
 if(WS.xshellband)for(let c=0;c<2;c++)S.forEach(({c:cd,s})=>{if(!s)return;const ms=s.midi.filter(x=>x!=null);hits.forEach(o=>{if(o>=cd.beat-1e-6&&o<cd.beat+cd.beats-1e-6)ev.push({q:c*u.bars.length*4+cd.bar*4+o,type:'comp',ms,d:WS.xcomp==='four'?.8:.6,v:.7})})});
 if(!bandPlay({ev,bpm:ubpm(),swing:true,countIn:4,endQ:u.bars.length*8+2,kind:'xtra',onEnd:()=>{XTRA.run='';wdraw(true)}}))return;XTRA.run='shell'}

/* ---------- wind long tones ---------- */
function xLongRun(){const N=xNotes(),m=N[Math.min(WS.xlnote,N.length-1)],ev=[{q:-4,type:'pure',m,d:3,v:.7}];
 const reps=[];for(let r=0;r<3;r++){const q0=r*12;for(let b=0;b<12;b++)ev.push({q:q0+b,type:'rim',v:b===0?.6:b<8?.3:.12});reps.push(q0)}
 if(!bandPlay({ev,bpm:60,countIn:4,endQ:36,kind:'xtra',onEnd:xEnd}))return;XTRA.run='long';XTRA.res=null;XTRA.target={m};XTRA.reps=reps.map(q=>qTime(q));xListen()}
function xLongDone(fr){const m=XTRA.target.m,F=[];const R=XTRA.reps.map(t0=>{const v=fr.filter(f=>f.time>=t0-.2&&f.time<=t0+8.3&&f.voiced&&f.m!=null);if(v.length<10)return null;
  const held=Math.min(8,v[v.length-1].time-Math.max(t0,v[0].time)),mid=v.filter(f=>f.time>v[0].time+.3&&f.time<v[v.length-1].time-.2);const use=mid.length>8?mid:v;
  const c=use.map(f=>(f.m-m)*100),mean=c.reduce((a,b)=>a+b,0)/c.length,sd=Math.sqrt(c.reduce((a,b)=>a+(b-mean)*(b-mean),0)/c.length);
  const lv=use.map(f=>f.rms||0),lm=lv.reduce((a,b)=>a+b,0)/lv.length,lcv=lm?Math.sqrt(lv.reduce((a,b)=>a+(b-lm)*(b-lm),0)/lv.length)/lm:0;
  const half=Math.floor(c.length/2),drift=half?c.slice(half).reduce((a,b)=>a+b,0)/(c.length-half)-c.slice(0,half).reduce((a,b)=>a+b,0)/half:0;
  return{held,mean:Math.round(mean),sd:Math.round(sd),lcv,drift:Math.round(drift)}}).filter(Boolean);
 if(!R.length)return{F:['I didn’t hear a held note. Check the level meter moves when you play, and hold the note through all 8 clicks.']};
 const av=k=>R.reduce((a,r)=>a+r[k],0)/R.length,held=av('held'),mean=Math.round(av('mean')),sd=Math.round(av('sd')),lcv=av('lcv'),drift=Math.round(av('drift'));
 F.push(held>=7.2?`You held the note for the full 8 counts${R.length<3?` on ${R.length} of 3 tries`:''}.`:`You held the note for about ${Math.round(held*10)/10} of 8 counts. Take a fuller breath and make the air last to the 8th click.`);
 if(Math.abs(mean)>=60)F.push(`The note I heard wasn’t ${wnm(m,0)}. Check the fingering, then play the note the coach sounded at the start.`);
 else{F.push(sd<=6?`The pitch stayed very steady (it moved about ${sd} cents).`:sd<=12?`The pitch was fairly steady (it moved about ${sd} cents). Keep the air speed even to settle it further.`:`The pitch wavered by about ${sd} cents. Keep the air support constant and the mouth still.`);
  if(Math.abs(mean)>10)F.push(`On average you were ${Math.abs(mean)} cents ${mean>0?'sharp':'flat'}. Adjust the mouthpiece, or your embouchure, until the tuner settles.`);
  if(drift<=-8)F.push(`The pitch sank by about ${-drift} cents towards the end: the air support is fading. Keep the belly firm as the breath runs out.`);else if(drift>=8)F.push(`The pitch rose by about ${drift} cents towards the end: you may be biting or pinching as the air runs low.`)}
 F.push(lcv<.15?'The volume was even all the way through.':lcv<.3?'The volume moved a little. Aim for a sound that neither grows nor fades.':'The volume rose and fell quite a lot. Keep the air pressure even, as if pushing a steady stream through a straw.');
 progSet('x:long',Math.max(0,Math.min(100,Math.round(held/8*50+Math.max(0,50-sd*2)))));return{F,R}}

/* ---------- drawing ---------- */
function dXtra(){const it=xItem(),f=wfam(),run=xRun();let h=`<p class="wslead">Extra lessons for the ${WE(wname().toLowerCase())}: the skills that make it sound like a real player.</p>
 <div class="seg wssteps" role="group" aria-label="Extras">${xItems().map(([k,n])=>{const p=PROG['x:'+k];return`<button type="button" data-wsk="xitem:${k}" aria-pressed="${k===it}">${WE(n)}${p!=null?` <small>${p}%</small>`:''}</button>`}).join('')}</div>`;
 const ext=XTRA_ADD.find(x=>x.id===it);
 if(ext){try{h+=String(ext.html()||'')}catch(_){h+='<p class="wswarn">This lesson couldn’t be drawn.</p>'}}
 else if(it==='vib'){const N=xNotes();h+=`<h2>Vibrato coach</h2><p class="wsstep">${WE(XVTXT[f]||XVTXT.bowed)}</p>
  <div class="wsrow">${wsel('wsxvnote',N.map((m,i)=>[i,wnm(m,0)]),Math.min(WS.xvnote,N.length-1),'Note to hold')}${wsel('wsxvrate',[[0,'No clicks (free)'],[3,'3 waves a second (slow)'],[4,'4 a second'],[5,'5 a second'],[6,'6 a second'],[7,'7 a second']],WS.xvrate,'Clicks')}</div>
  <p class="small">The coach plays your note, then you hold it with vibrato for six seconds${+WS.xvrate?', one wave (forward and back) to each click':''}. Headphones help the microphone hear only you.</p>
  <canvas id="wsxvib" class="wscan" width="520" height="160" aria-label="Your pitch over the last three seconds"></canvas>
  <div class="wsrow">${xBtn('xvibrun')}${xMic()}</div>`}
 else if(it==='harm'){const O=xOpens(),I=WI()||{},sn=(I.str||[]).slice(),si=Math.min(WS.xstr,O.length-1),o=O[si];const T=XTRA.target&&XTRA.target.n?XTRA.target.n:2;
  h+=`<h2>Natural harmonics</h2><p class="wsstep">Touch the string lightly at the right spot, without pressing it down, and bow with a fast, light stroke a little nearer the bridge. The string then sounds a high, flute-like note. Harmonics are also the best way to find your way around higher positions.</p>
  <div class="wsrow">${wsel('wsxstr',O.map((m,i)=>[i,(sn[i]||wnm(m,0).replace(/\d+$/,''))+' string']),si,'String')}</div>${xHarmSvg(T)}
  <div class="wslist">${XH.map(([n,nm,where,ct])=>`<div class="wsrow" style="align-items:baseline"><b style="min-width:9em">${n===T?'▸ ':''}${WE(nm)}</b><span style="flex:1">Sounds ${WE(wnm(Math.round(xharmPitch(o,n)),0))}. Touch ${WE(where)}.${ct?` It sounds about ${-ct} cents below a tuner; that’s correct.`:''}${PROG['x:harm'+n]?' ✓':''}</span>
   <button type="button" data-wsk="xhear:${n}">Hear it</button><button type="button" data-wsk="xharm:${n}" aria-pressed="${!!(XTRA.target&&XTRA.target.n===n&&WM.on)}">Check me</button></div>`).join('')}</div>
  <p id="wsxhv" role="status">${XTRA.target&&XTRA.target.n&&WM.on?'Play the harmonic…':'Press Check me on a harmonic and play it; the coach tells you what it hears.'}</p><div class="wsrow">${xMic()}</div>`}
 else if(it==='thumb'){const N=xThumbNotes(),bass=wid()==='bass';
  h+=`<h2>Thumb position starter</h2><ol class="wsstep"><li>Find the octave harmonic halfway along the top string. It rings clearly when you touch it lightly.</li>
  <li>Lay the side of your thumb across the top two strings at that spot and press both down. The thumb is now a movable nut.</li>
  <li>Curve the hand over the strings and stand fingers 1, 2 and 3 on their tips: a tone, a tone, then a half step above the thumb.${bass?' Many bass players leave the 4th finger out up here.':''}</li>
  <li>Keep the elbow up and the thumb soft; the weight comes from the arm, not from squeezing.</li></ol>
  <table class="wstable"><tr><th>String</th>${N.map(n=>`<th>${WE(n.f==='thumb'?'Thumb':n.f)}</th>`).join('')}</tr><tr><td>${N.map(n=>n.s).filter((v,i,a)=>a.indexOf(v)===i).map(s=>s==='upper'?'top':'next').join(' then ')}</td>${N.map(n=>`<td>${WE(wnm(n.m,0))}</td>`).join('')}</tr></table>
  <p class="small">The box goes up these notes and back down, one per click at ${xThumbBpm()} beats a minute. Use the 3D hand in the score to see the shape.</p>
  <div class="wsrow"><label class="wschk"><input type="checkbox" id="wsxguide" ${WS.xguide?'checked':''}> Coach plays the notes quietly with me</label></div>
  <div class="wsrow">${xBtn('xthumbrun','▶ Play along')}${xMic()}<button type="button" data-wsa="xthumbscore">Put it in the score</button><span id="wscount"></span></div>`}
 else if(it==='walk'){const u=U(),k=ukey();
  h+=`<h2>Walking bass builder</h2><p class="wsstep">A walking line plays one note on every beat. Put the root on the first beat of each chord, fill the middle beats with chord notes or steps, and make the last note before a new chord a step away from its root so the line leads into it.</p>
  <div class="wsrow">${wsel('wsxunit',WC.UNITS.map(x=>[x.id,`${x.n} (${x.form})`]),u.id,'Tune')}${wsel('wsxkey',u.keys.map(x=>[x,keyLabel(x,!!MINSH[u.id]&&u.id!=='modal')]),k,'Key')}<label class="wsf">Tempo <span><input type="range" id="wsxbpm" min="50" max="${u.bpm[1]}" value="${ubpm()}"> <b id="wsxbpmv">${ubpm()}</b></span></label></div>
  ${xWalkHtml()}
  <div class="wsrow"><label class="wschk"><input type="checkbox" id="wsxguide" ${WS.xguide?'checked':''}> Coach plays this line quietly with me</label></div>
  <div class="wsrow">${xBtn('xwalkrun','▶ Play this line')}<button type="button" data-wsa="xwalknew"${run?' disabled':''}>New line</button>${run?'':'<button type="button" data-wsa="xwalkown">▶ Walk my own line</button>'}${xMic()}<button type="button" data-wsa="xwalkscore">Put this line in the score</button><span id="wscount"></span></div>`}
 else if(it==='shell'){const{u,k,S}=xShells();
  h+=`<h2>Jazz chord shapes</h2><p class="wsstep">Jazz guitarists often comp with three-note “shell” shapes: the root on the 6th or 5th string, with the 3rd and 7th on the middle strings. Each shape below stays close to the one before it, so your hand hardly moves. Orange marks the root.</p>
  <div class="wsrow">${wsel('wsxunit',WC.UNITS.map(x=>[x.id,`${x.n} (${x.form})`]),u.id,'Tune')}${wsel('wsxkey',u.keys.map(x=>[x,keyLabel(x,!!MINSH[u.id]&&u.id!=='modal')]),k,'Key')}${wsel('wsxcomp',[['24','On beats 2 and 4'],['four','Four to the bar'],['charleston','Charleston (1 and the “and” of 2)']],WS.xcomp,'Rhythm')}</div>
  <div style="display:flex;flex-wrap:wrap;gap:6px">${S.filter((x,i)=>i===0||x.c.tok!==S[i-1].c.tok||x.c.bar!==S[i-1].c.bar).map(({c,s})=>xBox(c,s,k)).join('')}</div>
  <p class="small">The microphone can’t follow chords yet, so this one is for playing along: the band plays drums and bass for two choruses.</p>
  <div class="wsrow"><label class="wschk"><input type="checkbox" id="wsxshellband" ${WS.xshellband?'checked':''}> Coach plays the shapes too</label></div>
  <div class="wsrow">${xBtn('xshellrun','▶ Play along')}<span id="wscount"></span></div>`}
 else if(it==='long'){const N=xNotes();h+=`<h2>Long tones</h2><p class="wsstep">The coach sounds your note, then counts. Hold it for 8 clicks with a steady pitch and volume, rest for 4, three times. Breathe low and keep the air moving evenly to the very end.</p>
  <div class="wsrow">${wsel('wsxlnote',N.map((m,i)=>[i,wnm(m,0)]),Math.min(WS.xlnote,N.length-1),'Note')}</div>
  <div class="wsrow">${xBtn('xlongrun')}${xMic()}<span id="wscount"></span></div>`}
 if(WM.msg)h+=`<p class="wswarn">${WE(WM.msg)}</p>`;
 if(XTRA.res&&XTRA.res.F)h+=`<div class="wsres" role="status"><h3>How it went</h3><ul>${XTRA.res.F.map(s=>`<li>${WE(s)}</li>`).join('')}</ul></div>`;
 return h}
function xLive(){const cnt=W$('wscount'),pos=bandPos();if(cnt)cnt.textContent=pos!=null&&pos<0?`Count-in: ${Math.floor(pos)+5}`:'';
 const it=xItem();if(it==='harm')xHarmLive();
 if(it==='vib'&&WM.on){const f=WM.f;if(f&&f!==XTRA.lastF){XTRA.lastF=f;const T=XTRA.target;const ok=f.voiced&&f.clarity>.7&&f.m!=null;XTRA.trace.push({t:f.time,c:ok?(f.m-(T?T.m:Math.round(f.m)))*100:null});
   while(XTRA.trace.length&&XTRA.trace[0].t<f.time-3.2)XTRA.trace.shift();xVibDraw()}}}
Object.assign(WACTX,{xvibrun:xVibRun,xthumbrun:xThumbRun,xthumbscore:xThumbScore,xwalkrun:xWalkRun,xwalkown:xWalkOwn,xwalknew:()=>{XTRA.seed++;XTRA.res=null},xwalkscore:xWalkScore,xshellrun:xShellRun,xlongrun:xLongRun});
WHOOK.click.push(t=>{const[k,v]=t.dataset.wsk.split(':');if(k==='xitem'){bandStop(true);WS.xitem=v;XTRA.res=null;XTRA.target=null;XTRA.trace=[];return true}
 if(k==='xhear'){xHarmHear(+v);return true}if(k==='xharm'){xHarmCheck(+v);wlive();return true}});
WHOOK.change.push(t=>{switch(t.id){case'wsxvnote':WS.xvnote=+t.value;break;case'wsxvrate':WS.xvrate=+t.value;break;case'wsxstr':WS.xstr=+t.value;XTRA.target=null;break;case'wsxguide':WS.xguide=t.checked;return'keep';
 case'wsxunit':bandStop(true);WS.unit=t.value;XTRA.res=null;break;case'wsxkey':bandStop(true);WS.keys[U().id]=+t.value;break;case'wsxcomp':WS.xcomp=t.value;break;case'wsxshellband':WS.xshellband=t.checked;return'keep';
 case'wsxlnote':WS.xlnote=+t.value;break;case'wsxbpm':WS.bpms[U().id]=+t.value;return'keep';default:return}return true});
WHOOK.input.push(t=>{if(t.id==='wsxbpm'){const v=W$('wsxbpmv');if(v)v.textContent=t.value}});
WHOOK.live.xtra=xLive;WHOOK.after.push(()=>{if(WS.tab==='xtra'&&xItem()==='vib')xVibDraw()});WHOOK.stop.push(()=>{XTRA.run='';XTRA.target=null});

/* ---------- Workshop: panel, menu and links ---------- */
function wsel(id,opts,val,label){return`<label class="wsf">${WE(label)} <select id="${id}">${opts.map(([v,n])=>`<option value="${WE(v)}"${String(v)===String(val)?' selected':''}>${WE(n)}</option>`).join('')}</select></label>`}
const WTABS=()=>{const f=wfam();const T=[['impro','Improvisation']];
 if(typeof dEns==='function')T.push(['ens','Ensemble']);
 if(typeof dBow==='function')T.push(['bow',f==='wind'?'Articulation':f==='plucked'?'Picking and strumming':'Bowing']);
 if(typeof dXtra==='function')T.push(['xtra',wname()+' extras']);return T};
document.head.insertAdjacentHTML('beforeend',`<style id="wsstyle">
#wspanel h2{font:600 19px Inter,system-ui,sans-serif;margin:16px 0 4px}#wspanel h3{font:600 15px Inter,system-ui,sans-serif;margin:10px 0 4px}
.wsform{font:500 13px Inter,system-ui,sans-serif;color:var(--mute);margin-left:6px}
.wslead{color:var(--mute);margin:10px 0 6px;max-width:72ch}
.wsunits{display:grid;grid-template-columns:repeat(auto-fill,minmax(178px,1fr));gap:8px;margin:8px 0}
.wsunits button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;min-height:64px;padding:8px 10px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink);width:auto;margin:0;font:400 13px Inter,system-ui,sans-serif}
.wsunits button[aria-pressed=true]{border-color:var(--acc);box-shadow:0 0 0 2px color-mix(in srgb,var(--acc) 30%,transparent)}
.wsunits span,.wsunits small{color:var(--mute)}
.wsfocus{margin:4px 0 8px 18px;padding:0;color:var(--ink)}.wsfocus li{margin:2px 0}
.wsrow{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:flex-end;margin:10px 0}
.wsf{display:flex;flex-direction:column;gap:3px;font:500 12px Inter,system-ui,sans-serif;color:var(--mute)}
.wsf select{min-height:40px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);padding:0 8px;font:400 14px Inter,system-ui,sans-serif}
.wsf span{display:flex;align-items:center;gap:6px;color:var(--ink)}
.wschk{display:flex;gap:6px;align-items:center;font:400 13px Inter,system-ui,sans-serif;min-height:40px}
#wspanel .wsrow>button{width:auto;margin:0;min-height:44px;padding:0 14px}
.wssteps{flex-wrap:wrap;margin:10px 0 4px}.wssteps button small{color:var(--mute);margin-left:3px}
.wsstep{margin:6px 0 10px;max-width:78ch}
.wschart{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border:1px solid var(--line);border-radius:10px;overflow:hidden;margin:10px 0}
.wsbar{position:relative;min-height:52px;display:flex;align-items:center;justify-content:space-around;gap:4px;padding:16px 6px 6px;border-right:1px solid var(--line);border-bottom:1px solid var(--line);font:600 16px Inter,system-ui,sans-serif;transition:background .12s}
.wsbar:nth-child(4n){border-right:0}.wsbar b{font-weight:600;white-space:nowrap}
.wsbn{position:absolute;left:6px;top:3px;font:500 10px Inter,system-ui,sans-serif;color:var(--mute)}
.wssect{position:absolute;right:6px;top:2px;font:700 11px Inter,system-ui,sans-serif;color:var(--acc);font-style:normal}
.wsbar.now{background:color-mix(in srgb,var(--acc) 20%,transparent)}
.wsbar.ok{box-shadow:inset 0 -4px 0 #2e9d5b}.wsbar.no{box-shadow:inset 0 -4px 0 #d9822b}
.wsnow{display:flex;flex-wrap:wrap;gap:12px 22px;align-items:flex-start;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--bg)}
.wsgrow{flex:1 1 320px;min-width:0}.wsbig{font:700 30px Inter,system-ui,sans-serif;line-height:1.1}.wsmid{font:600 20px Inter,system-ui,sans-serif}
.wsstrip{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:3px;margin-bottom:6px}
.wsstrip span{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;min-height:46px;border-radius:6px;border:1px solid var(--line);font:600 13px Inter,system-ui,sans-serif;color:var(--mute);padding:2px 0}
.wsstrip small{font:500 10px Inter,system-ui,sans-serif;min-height:12px}
.wsstrip .sc{color:var(--ink);background:color-mix(in srgb,var(--acc) 10%,transparent)}
.wsstrip .ct{color:var(--ink);background:color-mix(in srgb,var(--acc) 28%,transparent);border-color:var(--acc)}
.wsstrip .gt{outline:2px solid var(--acc);outline-offset:-2px}
.wsstrip .hear{background:var(--ink);color:var(--bg)}.wsstrip .hear small{color:var(--bg)}
.wsheard{min-width:110px}.wstag{display:inline-block;margin-top:3px;padding:1px 7px;border-radius:20px;font:500 12px Inter,system-ui,sans-serif}
.wstag.ok{background:#2e9d5b;color:#fff}.wstag.sc{background:color-mix(in srgb,var(--acc) 25%,transparent);color:var(--ink)}.wstag.out{background:#d9822b;color:#fff}
.wsscroll{overflow-x:auto}.wstable{border-collapse:collapse;width:100%;font:400 13px Inter,system-ui,sans-serif;margin:10px 0}
.wstable th,.wstable td{border-bottom:1px solid var(--line);padding:6px 8px;text-align:left;vertical-align:top}.wstable sub{color:var(--mute);font-size:10px}
.wsdet{margin:8px 0}.wsdet summary{cursor:pointer;font:500 14px Inter,system-ui,sans-serif;min-height:36px;display:flex;align-items:center}
.wslinetxt{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:4px 10px;font:400 13px Inter,system-ui,sans-serif}.wslinetxt i{color:var(--mute);font-style:normal;font-size:11px;margin-right:3px}
.wsres{border:1px solid var(--line);border-left:4px solid var(--acc);border-radius:10px;padding:8px 14px;margin:12px 0;background:var(--bg)}
.wsres ul{margin:4px 0 4px 18px;padding:0}.wsres li{margin:3px 0}.wsres li.good::marker{content:'✓  ';color:#2e9d5b}.wsres li.try::marker{content:'→  ';color:#d9822b}
.wsscore{font:600 16px Inter,system-ui,sans-serif;margin:4px 0}
.wswarn{color:#b4531a;font-weight:500}.wscr{margin:8px 0 8px 18px}
#wscount{font:600 15px Inter,system-ui,sans-serif;color:var(--acc);min-width:90px}
.wscan{width:100%;max-width:520px;height:auto;border:1px solid var(--line);border-radius:10px;background:var(--bg);display:block}
.wslist{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.wslist button{width:auto;margin:0;min-height:40px;padding:0 12px;border:1px solid var(--line);border-radius:20px;background:var(--bg);color:var(--ink);font:400 13px Inter,system-ui,sans-serif}
.wslist button[aria-pressed=true]{background:var(--acc);border-color:var(--acc);color:#fff}
.wsmeters{display:grid;grid-template-columns:auto 1fr;gap:4px 10px;align-items:center;font:400 13px Inter,system-ui,sans-serif;max-width:420px}
.wsmeter{height:10px;border-radius:5px;background:var(--line);overflow:hidden}.wsmeter i{display:block;height:100%;background:var(--acc);border-radius:5px}
.wsgrid2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px}@media(max-width:760px){.wsgrid2{grid-template-columns:1fr}.wschart{grid-template-columns:repeat(2,minmax(0,1fr))}.wsbar:nth-child(2n){border-right:0}}
.wsmini{position:fixed;right:12px;bottom:56px;z-index:57;display:flex;gap:8px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:6px 8px 6px 12px;font:500 13px Inter,system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.14)}
.wsmini button{min-height:34px;width:auto;margin:0;padding:0 10px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink)}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<aside class="cpanel" id="wspanel" hidden aria-label="Workshop"><div class="cphead"><div class="seg" role="group" aria-label="Workshop sections" id="wstabs"></div><button type="button" id="wsX" aria-label="Close the Workshop">✕</button></div>
<div class="cpin" id="wsbody"></div><p class="small">The Workshop runs on this device. The microphone is only listened to while you play; nothing is recorded or uploaded. Every tune and exercise here is original.</p></aside>
<div class="wsmini" id="wsmini" hidden><span>Workshop band is playing</span><button type="button" data-wsmini="open">Open</button><button type="button" data-wsmini="stop">■ Stop</button></div>`);
const WP=W$('wspanel'),WX={back:null,raf:0};
function wdraw(keep){if(WP.hidden)return;const T=WTABS();if(!T.some(t=>t[0]===WS.tab))WS.tab='impro';
 W$('wstabs').innerHTML=T.map(([k,n])=>`<button type="button" data-wt="${k}" aria-pressed="${k===WS.tab}">${WE(n)}</button>`).join('');
 const st=WP.scrollTop,fo=document.activeElement&&WP.contains(document.activeElement)?document.activeElement.id:'';
 let h='';try{h=WS.tab==='impro'?dImpro():WS.tab==='ens'?dEns():WS.tab==='bow'?dBow():dXtra()}catch(e){h=`<p class="wswarn">Something went wrong drawing this page. Try another section.</p>`;try{console.error(e)}catch(_){}}
 W$('wsbody').innerHTML=h;if(keep)WP.scrollTop=st;if(fo){const el=W$(fo);if(el)el.focus({preventScroll:true})}
 WHOOK.after.forEach(f=>{try{f()}catch(_){}})}
function wlive(){if(WX.raf)return;const loop=()=>{WX.raf=0;if(WP.hidden||!(BD.on||WM.on))return;
  try{if(WS.tab==='impro')improLive();else if(WHOOK.live[WS.tab])WHOOK.live[WS.tab]()}catch(_){}WX.raf=requestAnimationFrame(loop)};WX.raf=requestAnimationFrame(loop)}
function wopen(tab){tab=String(tab||'').replace(/^#?ws-/,'');if(['impro','ens','bow','xtra'].includes(tab))WS.tab=tab;
 if(WP.hidden){WX.back=document.activeElement;try{if(window.SCJam&&SCJam.close)SCJam.close()}catch(_){}}
 WP.hidden=false;W$('wsmini').hidden=true;wdraw();WP.scrollTop=0;W$('wsX').focus();wlive()}
function wstopAll(){bandStop(true);wmicStop();WHOOK.stop.forEach(f=>f());W$('wsmini').hidden=true;wdraw(true)}
function wclose(){WP.hidden=true;if(WX.raf)cancelAnimationFrame(WX.raf);WX.raf=0;W$('wsmini').hidden=!BD.on;if(!BD.on&&WM.on)wmicStop();
 if(/^#ws-/.test(location.hash))try{history.replaceState(null,'',location.pathname+location.search)}catch(_){}
 const b=WX.back;WX.back=null;if(b&&b.isConnected&&b.focus)b.focus()}
W$('wsX').addEventListener('click',wclose);
W$('wsmini').addEventListener('click',e=>{const t=e.target.closest('[data-wsmini]');if(!t)return;if(t.dataset.wsmini==='open')wopen();else wstopAll()});
const WACT={run:()=>improRun(WS.step),stop:()=>{bandStop();WM.collect=null},micon:()=>wmicStart(),micoff:()=>wmicStop(),score:()=>improScore()};
WP.addEventListener('click',async e=>{const t=e.target.closest('[data-wt],[data-wsunit],[data-wsstep],[data-wsa],[data-wsk]');if(!t||t.disabled)return;const d=t.dataset;
 if(d.wt){if(d.wt!==WS.tab){bandStop(true);WHOOK.stop.forEach(f=>f())}WS.tab=d.wt;wsave();wdraw();WP.scrollTop=0;return}
 if(d.wsunit){bandStop(true);WS.unit=d.wsunit;RUN.res=null;RUN.cr=[];RUN.step='';wsave();wdraw(true);return}
 if(d.wsstep){bandStop(true);WS.step=d.wsstep;RUN.res=null;RUN.cr=[];wsave();wdraw(true);return}
 if(d.wsk!=null){for(const f of WHOOK.click)if(f(t)){wsave();wdraw(true);return}return}
 const f=WACT[d.wsa]||WACTX[d.wsa];if(f){await f(t);if(!['score'].includes(d.wsa))wdraw(true);wlive()}});
WP.addEventListener('change',e=>{const t=e.target,id=t.id,u=U();
 if(id==='wskey')WS.keys[u.id]=+t.value;else if(id==='wstier')WS.tiers[u.id]=+t.value;else if(id==='wsfeel')WS.feel=t.value;else if(id==='wschor')WS.chor=+t.value;
 else if(id==='wscrmode')WS.crMode=t.value;else if(id==='wswritten')WS.written=t.checked;else if(id==='wshear')WS.hearLine=t.checked;
 else if(id==='wsbpm'){WS.bpms[u.id]=+t.value;wsave();return}else if(id==='wsvol'){wsave();return}
 else{const r=WHOOK.change.map(f=>f(t)).find(x=>x);if(!r)return;if(r==='keep'){wsave();return}}
 bandStop(true);RUN.res=null;wsave();wdraw(true)});
WP.addEventListener('input',e=>{const t=e.target;if(t.id==='wsbpm'){const v=W$('wsbpmv');if(v)v.textContent=t.value}
 else if(t.id==='wsvol'){WS.bandVol=+t.value;if(BD.out&&BD.a)BD.out.gain.setTargetAtTime(WS.bandVol,BD.a.currentTime,.03)}else WHOOK.input.forEach(f=>f(t))});
WP.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();wclose();return}if([' ','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)&&e.target.closest('input,select,textarea,button'))e.stopPropagation()});
/* links in from anywhere: data-ws="impro" or href="#ws-impro" */
document.addEventListener('click',e=>{const t=e.target.closest('[data-ws],a[href^="#ws-"]');if(!t)return;const id=(t.dataset.ws||t.getAttribute('href')).replace(/^#?ws-/,'');e.preventDefault();wopen(id)});
const wfromHash=()=>{if(/^#ws-/.test(location.hash))wopen(location.hash)};addEventListener('hashchange',wfromHash);setTimeout(wfromHash,0);
/* the instrument changed: ranges, chord spellings and the lessons follow it */
document.addEventListener('click',e=>{if(e.target.closest('[data-inst]'))setTimeout(()=>{bandStop(true);RUN.res=null;if(!WP.hidden)wdraw(true)},0)},true);
/* the Workshop menu */
const WMENU=[
 {id:'ws-impro',tab:'impro',label:'Improvisation over chord changes',group:'Improvisation',order:10,keywords:'jazz improvise solo blues ii V I chord changes standards backing band guide tones trading fours call and response',
  sub:()=>WC.UNITS.map(u=>({id:'ws-u-'+u.id,label:`${u.n} (${u.form})`,run:()=>{WS.unit=u.id;wsave();wopen('impro')}}))}];
if(typeof dEns!=='undefined')WMENU.push({id:'ws-ens',tab:'ens',label:'Ensemble skills',group:'Ensemble',order:20,keywords:'ensemble chamber orchestra band play a part round chorale tuning just intonation conductor follow the beat ritardando fermata',
  sub:()=>[...WC.pieces().map(p=>({id:'ws-p-'+p.id,label:'Play a part: '+p.n,run:()=>{WS.drill='pieces';WS.piece=p.id;wsave();wopen('ens')}})),{id:'ws-tune',label:'Tune a chord',run:()=>{WS.drill='tune';wsave();wopen('ens')}},{id:'ws-cond',label:'Follow the conductor',run:()=>{WS.drill='conduct';wsave();wopen('ens')}}]});
function wmenuAdd(x){const it={menu:'Workshop',id:x.id,label:x.label,group:x.group,order:x.order,keywords:x.keywords,run:()=>wopen(x.tab)};if(x.sub)it.sub=x.sub();
 if(window.SCMenu&&SCMenu.add)SCMenu.add(it);else(window.SCMenuQueue=window.SCMenuQueue||[]).push(['add',it])}
if(typeof dBow!=='undefined')WMENU.push({id:'ws-bow',tab:'bow',label:'Bowing, picking and articulation',group:'Technique',order:30,keywords:'bowing bow strokes detache legato staccato martele spiccato sautille ricochet contact point bow speed weight picking strumming strum patterns tonguing articulation'});
if(typeof dXtra!=='undefined')WMENU.push({id:'ws-xtra',tab:'xtra',label:'Instrument extras',group:'Technique',order:40,keywords:'vibrato harmonics thumb position walking bass shell voicings jazz chords long tones'});
WMENU.forEach(wmenuAdd);
/* without the menu bar (an older page), a group in the side menu */
if(!window.SCMenu||SCMenu.legacy){const L=W$('fnlist');if(L&&!document.querySelector('[data-wsgroup]')){const d=document.createElement('details');d.className='fcat';d.dataset.wsgroup='1';d.open=true;
 d.innerHTML=`<summary>Workshop</summary><div class="fn"><div class="fbody tgrow" style="padding-left:0;display:flex;flex-wrap:wrap;gap:6px 8px">${WTABS().map(([k,n])=>`<button type="button" data-ws="${k}" style="width:auto">${WE(n)}</button>`).join('')}</div></div>`;
 const before=[...L.children].find(c=>{const s=c.querySelector('summary');return s&&['Jam room','Learning tools','Technique guides','Practice'].includes(s.textContent.trim())});L.insertBefore(d,before||null)}}
/* for the instruments that are coming (viola, alto saxophone, trumpet) and anything later */
const XTRA_ADD=[];
window.SCWorkshop={open:wopen,close:wclose,stopAll:wstopAll,
 setFamily:(id,fam)=>{if(['bowed','plucked','wind'].includes(fam)){FAMS[id]=fam;if(!WP.hidden)wdraw(true)}},
 addExtra:x=>{if(x&&x.id&&x.title&&typeof x.html==='function'){XTRA_ADD.push(x);if(!WP.hidden)wdraw(true)}},
 _t:{WC,WS,BD,WM,RUN,BOW:typeof BOW!=='undefined'?BOW:null,XTRA:typeof XTRA!=='undefined'?XTRA:null,bDone:typeof bDone!=='undefined'?bDone:null,xEnd:typeof xEnd!=='undefined'?xEnd:null,bDraw:typeof bDraw!=='undefined'?bDraw:null,xItems:typeof xItems!=='undefined'?xItems:null,xLive:typeof xLive!=='undefined'?xLive:null,xThumbNotes:typeof xThumbNotes!=='undefined'?xThumbNotes:null,ENS:typeof ENS!=='undefined'?ENS:null,PIECES:typeof PIECES!=='undefined'?PIECES:null,myPart:typeof myPart!=='undefined'?myPart:null,ensDone:typeof ensDone!=='undefined'?ensDone:null,ensLive:typeof ensLive!=='undefined'?ensLive:null,bEvents:typeof bEvents!=='undefined'?bEvents:null,bandPlay,bandStop,bandPos,qTime,improRun,improDone,crCheck,bandEvents,lineFor,toScore,wdraw,wfam,wrange,wframe}};

}})();
