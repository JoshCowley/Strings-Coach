/* ---------- Learning path ----------
   A general Preliminary → Grade 1 sequence written from common string and classical-guitar teaching practice.
   Studies are original. Pitches are sounding MIDI (bass and guitar sound an octave below written).
   Each step unlocks the next when Marked play-through scores at least the pass mark at full tempo. */
const S=(t,o)=>Object.assign({k:'scale'},o,{t});            // scale or arpeggio from the builder
const N=(t,o)=>Object.assign({k:'notes'},o,{t});            // a written exercise: seq of [midi, beats]
const rep4=(a,b=1)=>a.map(m=>[m,b]);
const PATHS={
 cello:{
  prelim:[
   N('Open strings: A and D',{f:'Straight bows on two strings; keep the bow halfway between bridge and fingerboard.',fifths:2,bpm:60,seq:rep4([57,57,50,50,57,50,57,50],2)}),
   N('All four open strings',{f:'Crossing to the next string by moving the arm level, not the wrist.',fifths:0,bpm:60,seq:rep4([36,36,43,43,50,50,57,57,57,57,50,50,43,43,36,36])}),
   N('D string: D E F♯ G',{f:'First finger, then third and fourth together: a square, relaxed hand.',fifths:2,bpm:60,seq:rep4([50,52,54,55,55,54,52,50,50,52,54,55,54,52]).concat([[50,2]])}),
   N('A string: A B C♯ D',{f:'The same finger pattern one string higher.',fifths:2,bpm:60,seq:rep4([57,59,61,62,62,61,59,57,57,59,61,62,61,59]).concat([[57,2]])}),
   N('G string: G A B C',{f:'Same pattern on the G string; the arm sits a little higher.',fifths:0,bpm:60,seq:rep4([43,45,47,48,48,47,45,43,43,45,47,48,47,45]).concat([[43,2]])}),
   S('D major scale, 1 octave',{f:'Joining the D-string and A-string patterns.',pc:2,type:'major',oct:1,root:50,bpm:60}),
   S('G major scale, 1 octave',{f:'Crossing from the G string to the D string.',pc:7,type:'major',oct:1,root:43,bpm:60}),
   S('C major scale, 1 octave',{f:'The lowest string: a heavier, slower bow.',pc:0,type:'major',oct:1,root:36,bpm:60}),
   S('D major arpeggio, 1 octave',{f:'Skipping notes: hear each pitch before you play it.',pc:2,type:'arpM',oct:1,root:50,bpm:60}),
   N('Study: Crossing the strings (original)',{f:'Returning to the open A after each note: small, smooth bow crossings.',fifths:2,bpm:63,seq:rep4([50,57,54,57,52,57,55,57,54,57,59,57,55,57,52,57]).concat([[50,4]])})],
  g1:[
   S('C major scale, 2 octaves',{f:'All four strings in first position.',pc:0,type:'major',oct:2,root:36,bpm:72}),
   S('F major scale, 1 octave',{f:'B♭ on the G string: a lower second finger.',pc:5,type:'major',oct:1,root:41,bpm:72}),
   S('A natural minor scale, 1 octave',{f:'Low second finger for C, F and G.',pc:9,type:'natural',oct:1,root:45,bpm:72}),
   S('A harmonic minor scale, 1 octave',{f:'The raised 7th (G♯): listen for the wide step from F.',pc:9,type:'harmonic',oct:1,root:45,bpm:72}),
   S('D natural minor scale, 1 octave',{f:'Minor colour on the D and A strings.',pc:2,type:'natural',oct:1,root:50,bpm:72}),
   S('C major arpeggio, 2 octaves',{f:'Long string crossings; keep the elbow leading.',pc:0,type:'arpM',oct:2,root:36,bpm:72}),
   S('G major arpeggio, 1 octave',{f:'Arpeggio across the G and D strings.',pc:7,type:'arpM',oct:1,root:43,bpm:72}),
   S('A minor arpeggio, 1 octave',{f:'Minor arpeggio: the low C on the G string.',pc:9,type:'arpm',oct:1,root:45,bpm:72}),
   S('Study: G major in broken thirds (original)',{f:'Thirds pattern: hand frame stays still while the fingers move.',pc:7,type:'major',oct:1,root:43,bpm:66,pat:'thirds'}),
   N('Study: Close fingers (original)',{chrom:1,f:'Half-step fingers 1-2-3-4 on the G and D strings.',fifths:0,bpm:66,seq:rep4([45,46,47,48,47,46,45,43,52,53,54,55,54,53,52,50]).concat([[43,4]])})]},
 bass:{
  prelim:[
   N('Open strings: D and G',{f:'Full, ringing open strings; weight from the arm into the string.',fifths:1,bpm:60,seq:rep4([38,38,43,43,38,43,38,43],2)}),
   N('All four open strings',{f:'Crossing evenly from E to G and back.',fifths:0,bpm:60,seq:rep4([28,28,33,33,38,38,43,43,43,43,38,38,33,33,28,28])}),
   N('D string: D E F♯ G',{f:'First position, fingers 1 and 4 (Simandl); open G to finish.',fifths:2,bpm:60,seq:rep4([38,40,42,43,43,42,40,38,38,40,42,43,42,40]).concat([[38,2]])}),
   N('A string: A B C♯ D',{f:'The same 1–4 shape one string lower.',fifths:2,bpm:60,seq:rep4([33,35,37,38,38,37,35,33,33,35,37,38,37,35]).concat([[33,2]])}),
   S('G major scale, 1 octave',{f:'Starting on the E string; the hand stays in one shape.',pc:7,type:'major',oct:1,root:31,bpm:60}),
   S('F major scale, 1 octave',{f:'Half position: first finger close to the nut.',pc:5,type:'major',oct:1,root:29,bpm:60}),
   S('G major arpeggio, 1 octave',{f:'Arpeggio: G, B, D, G.',pc:7,type:'arpM',oct:1,root:31,bpm:60}),
   N('Study: Walking in G (original)',{f:'A walking bass line: every crotchet the same length and weight.',fifths:1,bpm:66,seq:rep4([31,35,38,35,36,40,43,40,38,42,45,42,31,35,38,35]).concat([[31,4]])})],
  g1:[
   S('A major scale, 1 octave',{f:'C♯ and G♯ with the fourth finger.',pc:9,type:'major',oct:1,root:33,bpm:72}),
   S('E natural minor scale, 1 octave',{f:'From the lowest string; strong, even bow.',pc:4,type:'natural',oct:1,root:28,bpm:72}),
   S('E harmonic minor scale, 1 octave',{f:'D♯: half position on the D string.',pc:4,type:'harmonic',oct:1,root:28,bpm:72}),
   S('B♭ major scale, 1 octave',{f:'Half position across three strings.',pc:10,type:'major',oct:1,root:34,bpm:72}),
   S('E minor arpeggio, 1 octave',{f:'E, G, B, E: crossing every string.',pc:4,type:'arpm',oct:1,root:28,bpm:72}),
   S('A major arpeggio, 1 octave',{f:'A, C♯, E, A.',pc:9,type:'arpM',oct:1,root:33,bpm:72}),
   N('Study: 1-2-4 (original)',{f:'Simandl 1-2-4 in half position on the A and D strings.',fifths:-1,bpm:66,seq:rep4([33,34,35,36,35,34,33,33,38,39,40,41,40,39,38,38]).concat([[33,4]])})]},
 guitar:{
  prelim:[
   N('Open strings: 1st, 2nd and 3rd',{f:'Alternate i and m; rest strokes, even volume.',fifths:0,bpm:60,seq:rep4([64,64,59,59,55,55,59,64,64,59,55,59]).concat([[64,4]])}),
   N('Open bass strings with p',{f:'Thumb on the 6th, 5th and 4th strings; a warm, round tone.',fifths:0,bpm:60,seq:rep4([40,40,45,45,50,50,45,40,40,45,50,45]).concat([[40,4]])}),
   N('1st string: E F G',{f:'First finger on fret 1, third finger on fret 3, just behind the fret.',fifths:0,bpm:60,seq:rep4([64,65,67,67,65,64,64,65,67,65]).concat([[64,2]])}),
   N('2nd string: B C D',{f:'The same frets one string lower.',fifths:0,bpm:60,seq:rep4([59,60,62,62,60,59,59,60,62,60]).concat([[59,2]])}),
   N('3rd string: G A',{f:'Second finger on fret 2.',fifths:0,bpm:60,seq:rep4([55,57,55,57,59,57,55,57]).concat([[55,2]])}),
   S('C major scale, 1 octave',{f:'Across four strings in first position.',pc:0,type:'major',oct:1,root:48,bpm:60}),
   S('A natural minor scale, 1 octave',{f:'Starting on the open 5th string.',pc:9,type:'natural',oct:1,root:45,bpm:60}),
   N('Study: Open-string arpeggio p-i-m (original)',{f:'p on the bass string, then i on G and m on B.',fifths:0,bpm:66,seq:rep4([40,55,59,55,45,55,59,55,50,55,59,55,40,55,59,55]).concat([[40,4]])})],
  g1:[
   S('G major scale, 2 octaves',{f:'All six strings in first position.',pc:7,type:'major',oct:2,root:43,bpm:72}),
   S('E natural minor scale, 2 octaves',{f:'Open 6th string up to the open 1st.',pc:4,type:'natural',oct:2,root:40,bpm:72}),
   S('A harmonic minor scale, 1 octave',{f:'G♯ on the 3rd string, fret 1.',pc:9,type:'harmonic',oct:1,root:45,bpm:72}),
   S('F major scale, 1 octave',{f:'Fret 1 on the 6th string: keep the first finger arched.',pc:5,type:'major',oct:1,root:41,bpm:72}),
   S('C major arpeggio, 1 octave',{f:'C, E, G, C.',pc:0,type:'arpM',oct:1,root:48,bpm:72}),
   S('G major arpeggio, 2 octaves',{f:'Two octaves across all strings.',pc:7,type:'arpM',oct:2,root:43,bpm:72}),
   N('Study: Chromatic spider (original)',{chrom:1,f:'One finger per fret, 1-2-3-4, on the 1st and 2nd strings.',fifths:0,bpm:66,seq:rep4([64,65,66,67,68,67,66,65,59,60,61,62,63,62,61,60]).concat([[59,4]])})]}};
const GRADES={prelim:{n:'Preliminary style',lv:'beginner',pass:80},g1:{n:'Grade 1 style',lv:'intermediate',pass:80}};
const PATH={step:null,grade:'prelim'};
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const progKey=()=>'sc-path-'+inst.id,prog=()=>store.get(progKey(),{}),repKey=()=>'sc-rep-'+inst.id;
function stepId(g,i){return g+':'+i}
function gradeDone(g){const P=prog();return PATHS[inst.id][g].every((_,j)=>P[stepId(g,j)]&&P[stepId(g,j)].pass)}
function gradeOpen(g){return true} /* every grade and piece is open; ticks still record what has been passed */
function unlocked(g,i){return gradeOpen(g)} /* everything in an open grade can be practised in any order */
function stTitle(st){if(st.t)return st.t;const ty=SC[st.type],kn=KN[st.pc].split('/'),parPc=ty.lead?((st.pc+1)+3)%12:((st.pc-ty.par)%12+12)%12,f=MAJF[parPc];
 return `${kn.length>1?kn[f<0?1:0]:kn[0]} ${ty.n}, ${st.oct} octave${st.oct>1?'s':''}${st.pat==='thirds'?', broken thirds':''}`}
function loadStep(g,i){presFade(false);
 const st=PATHS[inst.id][g][i];stop();if(PR.running)prStop(true);
 PATH.step={g,i};$('plevel').value=GRADES[g].lv;
 if(st.k==='scale')makeScale({pc:st.pc,type:st.type,oct:st.oct,root:st.root,bpm:st.bpm,pat:st.pat||'straight',title:stTitle(st)});
 else{
  const spq=60/st.bpm,notes=[],ts=st.ts||[4,4],barQ=ts[0]*4/ts[1];let q=st.pick?barQ-st.pick:0; /* a pickup starts late in the first bar */
  let pm=null;st.seq.forEach(([m,b,sp0,x])=>{const up=pm==null||m>=pm,sp=sp0||(st.chrom&&pm!=null&&m%12!==pm%12?spell(m,up?1:-1):spell(m,st.fifths));pm=m;const n=Object.assign({t:q*spq,d:b*spq*(x&&x.stac?.55:.95),q,qd:b,m},sp);if(x){if(x.bow)n.bow=x.bow;if(x.stac)n.stac=1;if(x.ar)n.ar=x.ar;if(x.sl)n.sl=1;if(x.sle)n.sle=1;if(x.bp)n.bp=x.bp}notes.push(n);q+=b}); /* bowing exercises carry bow marks, slurs and the part of the bow to use */ /* études carry their own degree spelling; chromatic studies: sharps up, flats down */
  notes.forEach(n=>n.t=(n.q-(st.pick?barQ-st.pick:0))*spq); /* time from the first note */
  setSong({title:st.t,parts:[{name:st.t,notes}],measures:buildMeasures(Math.ceil(q/barQ-1e-6)*barQ,[{q:0,beats:ts[0],bt:ts[1]}],[{q:0,fifths:st.fifths}])});
  setRate(1);$('oct').value='0';rebuild();
 }
 $('pmode').value='mark';$('pmode').dispatchEvent(new Event('change'));
 prMsg(`<b>${esc(stTitle(st))}</b> · ${esc(st.f)}<br>Practise with <b>Wait for me</b> if it’s new, then pass it in <b>Marked play-through</b>: ${GRADES[g].pass}% of notes green at ♩ = ${st.bpm}, ${GRADES[g].lv} level${st.k==='scale'||st.sec==='etude'&&st.seq&&st.seq.some(x=>x[1]<1)?' (quavers count as half beats)':''}.`);
 drawPath();setDrawer(false);
}
function recordPath(){
 if(!PATH.step||$('pmode').value!=='mark')return;
 const {g,i}=PATH.step,n=events.length,ok=PR.res.filter(r=>r&&r.st==='ok').length,pct=Math.round(ok/Math.max(1,n)*100);
 const full=RATE>=.995,lvOk=$('plevel').value===GRADES[g].lv||($('plevel').value==='advanced')||($('plevel').value==='pro'),pass=full&&lvOk&&pct>=GRADES[g].pass;
 const P=prog(),k=stepId(g,i),was=P[k]||{best:0,pass:false};
 P[k]={best:Math.max(was.best,full&&lvOk?pct:0),pass:was.pass||pass,tries:(was.tries||0)+1};store.set(progKey(),P);
 let h=`<p class="pathres ${pass?'ok':''}">${pass?'✓ Step passed':'Not passed yet'}: ${pct}% of notes green`;
 if(!full)h+=` (played at ${Math.round(RATE*100)}% speed: pass at 100%)`;else if(!lvOk)h+=` (set Level to ${GRADES[g].lv} to count)`;
 h+=pass&&PATHS[inst.id][g][i+1]?'. The next step is unlocked.':pass||!full||!lvOk?'.':`. Aim for ${GRADES[g].pass}%.`;
 $('pres').insertAdjacentHTML('afterbegin',h+'</p>');drawPath();
}
function drawPath(){
 const P=prog(),g=PATH.grade,list=PATHS[inst.id][g]||[],open=gradeOpen(g),info=GINFO[inst.id][g]||{focus:[],books:[]};
 $('pgrades').innerHTML=GRADE_KEYS.map(k=>`<button type="button" data-grade="${k}" aria-pressed="${k===g}">${gradeDone(k)?'✓ ':gradeOpen(k)?'':'🔒 '}${esc(GRADES[k].n)}</button>`).join('');
 const card=(st,i)=>{const r=P[stepId(g,i)],cur=PATH.step&&PATH.step.g===g&&PATH.step.i===i,t=stTitle(st);
  return `<li class="${r&&r.pass?'done':''} ${cur?'cur':''}"><button type="button" data-step="${i}" ${open?'':'disabled'} aria-label="${esc(t)}${open?'':' (locked)'}">
  <span class="sn">${r&&r.pass?'✓':i+1}</span><span class="st"><b>${esc(t)}</b><small>${esc(st.f)}</small></span><span class="sb">${open?(r&&r.best?r.best+'%':'♩ = '+st.bpm):'🔒'}</span></button></li>`};
 const sec=(k,h)=>{const its=list.map((st,i)=>({st,i})).filter(x=>x.st.sec===k);return its.length?`<h4>${h}</h4><ol class="steps">${its.map(x=>card(x.st,x.i)).join('')}</ol>`:''};
 $('psteps').innerHTML=(info.focus.length?`<div class="focus"><b>Technique introduced in ${esc(GRADES[g].n)}</b><ul>${info.focus.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:'')
  +(open?'':`<p class="small">🔒 Pass every step in ${esc(GRADES[GRADE_KEYS[GRADE_KEYS.indexOf(g)-1]].n)} to open this grade (or tick “Teacher: unlock all steps”).</p>`)
  +sec('song','🎄 Christmas song')+sec('bow',inst.wind?'Tone and breathing':'Bowing technique')+sec('tech','Technical studies')+sec('scale','Scales and arpeggios')+sec('etude','Études (original, playable here)')
  +(info.books.length?`<div class="books"><b>Published études to choose from</b> <span class="small">(public-domain collections; approximate level, teacher’s choice — not playable in the app)</span><ul>${info.books.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:'');
 const done=list.filter((_,i)=>P[stepId(g,i)]&&P[stepId(g,i)].pass).length;$('pcount').textContent=`${done} of ${list.length} passed in ${GRADES[g].n}`;
 drawRep();
}
function drawRep(){
 const R=store.get(repKey(),{}),L=R[PATH.grade]||[];
 $('replist').innerHTML=L.length?L.map((p,i)=>`<li><label><input type="checkbox" data-rep="${i}" ${p.done?'checked':''}> ${esc(p.t)}</label><button type="button" class="x" data-rdel="${i}" aria-label="Remove ${esc(p.t)}">×</button></li>`).join(''):'<li class="small">No pieces yet. Add the pieces chosen for this grade.</li>';
}
$('pgrades').addEventListener('click',e=>{const b=e.target.closest('[data-grade]');if(b){PATH.grade=b.dataset.grade;drawPath()}});
$('psteps').addEventListener('click',e=>{const b=e.target.closest('[data-step]');if(b&&!b.disabled){loadStep(PATH.grade,+b.dataset.step);learnDone()}});
/* after choosing something to learn, put the panels away so the instrument and music are in view */
function learnDone(){drawer.hidden=true;$('learnBtn').setAttribute('aria-expanded','false');$('learnBtn').textContent='Open ▾';if(!$('side').hidden)menuOpen(false)}

$('preset').addEventListener('click',()=>{if(confirm('Clear this instrument’s saved progress on this computer?')){store.set(progKey(),{});drawPath()}});
$('repadd').addEventListener('submit',e=>{e.preventDefault();const t=$('reptitle').value.trim();if(!t)return;const R=store.get(repKey(),{});(R[PATH.grade]=R[PATH.grade]||[]).push({t,done:false});store.set(repKey(),R);$('reptitle').value='';drawRep()});
$('replist').addEventListener('change',e=>{const c=e.target.closest('[data-rep]');if(!c)return;const R=store.get(repKey(),{});R[PATH.grade][+c.dataset.rep].done=c.checked;store.set(repKey(),R)});
$('replist').addEventListener('click',e=>{const b=e.target.closest('[data-rdel]');if(!b)return;const R=store.get(repKey(),{});R[PATH.grade].splice(+b.dataset.rdel,1);store.set(repKey(),R);drawRep()});

