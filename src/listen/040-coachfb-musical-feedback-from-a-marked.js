/* ---------- CoachFB: musical feedback from a marked take (Dec 2026, round 2: musical language) ----------
   Turns the measurements of one take into what a teacher would say: what went well, up to three things to work on
   (each with what was heard, where, why, and a way to practise it), and what the microphone couldn't judge.
   Round 2 (creative thread, 22 Dec): the words a teacher would use, not numbers. Cents become "a shade sharp",
   milliseconds become note values ("about a semiquaver early"), decibels become dynamics and phrase shape.
   Every item keeps its measurements in f.num (shown only when the student or teacher asks for them).
   Advice is written for each family: bowed strings, guitar, alto sax and trumpet.
   New: phrasing (does each phrase lead to its high point, do phrase endings relax) and a guide link per item (f.guide).
   Pure code: input is the take (res, ana, dyn, fg) and a small context; output is plain text, no markup.
   Every pattern needs enough notes behind it (MIN) and a clear lean in one direction (LEAN) before it is named,
   so one stray note never becomes a "habit". Thresholds sit in FT so they can be tuned in one place. */
const CoachFB=(()=>{
 const FT={MIN:3,LEAN:.7,biasC:8,spreadC:1.15,openC:10,biasMsK:.45,spreadMsK:1.1,driftMs:70,tempoK:.04,flagShare:.7,fadeShare:.6,longS:.8,flatRange:4,phrMin:3,phrNotes:4,peakDb:1.5,endDb:2};
 const mean=a=>a.reduce((s,v)=>s+v,0)/Math.max(1,a.length);
 const sd=a=>{if(a.length<2)return 0;const m=mean(a);return Math.sqrt(mean(a.map(v=>(v-m)*(v-m))))};
 const lean=(a,sign)=>a.length?a.filter(v=>Math.sign(v)===sign).length/a.length:0;
 const ORD=['','first','second','third','fourth'];const fingerW=f=>f==='T'?'thumb':(ORD[f]||'finger '+f)+(ORD[f]?' finger':'');
 const plural=(n,w,ws)=>n+' '+(n===1?w:(ws||w+'s'));
 const NUMW=['no','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'];
 const countW=n=>NUMW[n]||String(n);
 const shareW=(k,n)=>k>=n?'every':k/n>=.85?'nearly every':k/n>=.6?'most':k/n>=.4?'about half of the':'some';
 const phrW=(k,n)=>{const sh=shareW(k,n);return sh==='every'||sh==='nearly every'?sh+' phrase':sh==='about half of the'?'about half of the phrases':sh+' phrases'};
 const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
 const cap=s=>s.charAt(0).toUpperCase()+s.slice(1),low=s=>s.charAt(0).toLowerCase()+s.slice(1);
 /* "bars 3, 4 and 7" with runs joined: "bars 3–5 and 9" */
 function barsW(bs){const u=[...new Set(bs.filter(b=>b!=null))].sort((a,b)=>a-b),r=[];for(let k=0;k<u.length;k++){let j=k;while(j+1<u.length&&u[j+1]===u[j]+1)j++;r.push(j>k?u[k]+'–'+u[j]:''+u[k]);k=j}
  return u.length?(u.length>1?'bars ':'bar ')+list(r):''}
 /* how far out of tune, as a teacher hears it (cents stay in f.num) */
 function centsW(c){const a=Math.abs(c);return a<6?'a touch':a<12?'a shade':a<20?'a little':a<30?'noticeably':a<42?'clearly':'well'}
 const dirW=s=>s>0?'sharp':'flat';
 /* a time difference as a note value; the coach's tempo is always in crotchets (♩ =) */
 function beatW(ms,bpm){const b=Math.abs(ms)/(60000/(bpm||100));
  return b<.12?'a fraction':b<.35?'about a semiquaver':b<.65?'about a quaver':b<1.25?'about a crotchet':'more than a crotchet'}
 /* "Most notes played with your third finger", "Every note on the A string" */
 function groupNotesW(g){const k=Math.round(g.lean*g.n),sh=shareW(k,g.n),pl=!/^(every|nearly every)$/.test(sh),nn=pl?'notes':'note';
  const what=g.kind==='all'?`clearly heard ${nn}`:g.kind==='shift'?`${nn} after a shift`:g.kind==='finger'?`${nn} played with ${g.label}`:g.kind==='register'?(pl?'of '+g.label:'one of '+g.label):g.kind==='string'?`${nn} on ${g.label}`:`${nn} ${g.label}`;
  return cap((pl&&sh!=='some'&&sh!=='most'?sh+' ':sh+' ')+what).replace(/^About half of the of /,'About half of ').replace(/^Most of /,'Most of ').replace(/^Some of /,'Some of ')}
 const fam=c=>c.wind?'wind':c.bowed?'bowed':'guitar';
 const isTpt=c=>c.inst==='trumpet';
 /* where the note should go, in words for this instrument */
 function fixPitch(sign,c){
  if(c.wind)return isTpt(c)?(sign>0?'relax the lips and open the throat (think “ah”), so the air fills the note instead of pinching it':'firm the corners of the mouth and keep the air fast and supported from the body')
   :(sign>0?'loosen the bite, drop the jaw a little and open the throat (think “oh”)':'keep the air fast and supported, and firm the corners of the mouth round the mouthpiece without biting');
  if(!c.bowed)return sign>0?'ease the pressure, press right behind the fret and keep the string from being pulled sideways':'check the string’s tuning, because a flat fretted note usually means the string itself is low';
  return sign>0?'bring the finger back a fraction, towards the scroll':'reach a fraction further forward, towards the bridge'}
 const drone=c=>c.wind?' Hold each note against the drone and listen for the beats between the two sounds to slow down and stop.':c.bowed?' Play the notes slowly against the drone or the open string next to them until they ring.':'';

 function build(t,c){try{window.__scFBTake={t,c};document.dispatchEvent(new CustomEvent('sc-take-built',{detail:{t,c}}))}catch(_){} /* round 21: progress over takes records each take's findings */ /* the phrase shaping coach works on the take whose feedback was built last */
  const out={wins:[],focus:[],limits:[],headline:''},res=t.res||[],A=t.ana,fg=t.fg||null,n=res.length,name=i=>(t.names&&t.names[i])||'',bar=i=>t.bars?t.bars[i]:null;
  const F=fam(c),cnt=s=>res.filter(r=>r&&r.st===s).length,ok=cnt('ok'),heardN=n-cnt('missed');
  const single=i=>fg&&fg[i]?fg[i].ms.length===1:!(c.chord&&c.chord(i));
  const bowOrAir=F==='wind'?'air':F==='bowed'?'bow':'right hand';
  /* ---- 1. intonation: well-placed single notes only (a wrong note or a chord says nothing about finger placement) ---- */
  const P=res.map((r,i)=>({i,r})).filter(({r,i})=>r&&r.ct!=null&&['ok','tune','late','early'].includes(r.st)&&Math.abs(r.ct)<50&&single(i)).map(({r,i})=>({i,c:r.ct,f:fg&&fg[i]?fg[i]:null}));
  const tuneOk=P.filter(p=>Math.abs(p.c)<=c.tolC).length;
  const groups=[];
  if(P.length>=FT.MIN){
   const allM=mean(P.map(p=>p.c));
   const add=(key,label,ps,kind)=>{if(ps.length<FT.MIN)return;const v=ps.map(p=>p.c),m=mean(v),s=Math.sign(m);if(Math.abs(m)<Math.max(FT.biasC,c.tolC*.5)||lean(v,s)<FT.LEAN)return;
    groups.push({key,label,kind,m,n:ps.length,lean:lean(v,s),score:Math.abs(m)*Math.sqrt(ps.length),is:ps.map(p=>p.i)})};
   if(fg&&!c.wind){
    /* open strings show the instrument's tuning, not the hand */
    const open=P.filter(p=>p.f&&p.f.fs&&p.f.fs[0]===0);
    if(open.length>=2){const v=open.map(p=>p.c),m=mean(v);if(Math.abs(m)>=FT.openC&&lean(v,Math.sign(m))>=FT.LEAN){
     const bys={};open.forEach(p=>{(bys[p.f.ss[0]]=bys[p.f.ss[0]]||[]).push(p.c)});
     const strs=Object.entries(bys).filter(([,a])=>Math.abs(mean(a))>=FT.openC).map(([s])=>c.strName(+s)),names=strs.length?strs:Object.keys(bys).map(s=>c.strName(+s));
     out.focus.push({key:'tuning',pri:100,guide:'intonation',title:'Tune the instrument first',
      heard:`Your open ${names.length>1?'strings':'string'} (${list(names)}) sounded ${centsW(m)} ${dirW(m)}, so everything built on ${names.length>1?'them':'it'} started out of tune.`,
      why:'An open string can only be out because of the tuning, and every note you finger is measured against it.',
      try:c.bowed?'Tune with the tuner (Practice mode: Tune strings), check each pair of strings together for a clean, ringing fifth, then play the piece again.':'Tune each string with the tuner, check the octaves and the 5th-fret matches, then play the piece again.',
      num:`Open strings ${Math.round(Math.abs(m))} cents ${dirW(m)} on average (${open.length} notes).`,is:open.map(p=>p.i)})}}
    const fing=P.filter(p=>p.f&&p.f.fs&&p.f.fs[0]!==0);
    const byF={},byS={},byP={};fing.forEach(p=>{const f=p.f;(byF[f.fs[0]]=byF[f.fs[0]]||[]).push(p);(byS[f.ss[0]]=byS[f.ss[0]]||[]).push(p);if(f.pos)(byP[f.pos]=byP[f.pos]||[]).push(p)});
    for(const f in byF)add('f'+f,'your '+fingerW(f==='T'?'T':+f),byF[f],'finger');
    for(const s in byS)add('s'+s,'the '+c.strName(+s)+' string',byS[s],'string');
    if(Object.keys(byP).length>1)for(const p in byP)add('p'+p,p.toLowerCase().startsWith('open')?p:'in '+p.replace(/^(\w)/,x=>x.toLowerCase()),byP[p],'position');
    add('shift','notes you shift to',fing.filter(p=>p.f.sh),'shift');
   }
   if(c.wind){ /* winds: the top and bottom of the range drift in opposite ways for most players */
    const ms=P.filter(p=>p.f&&p.f.ms).map(p=>p.f.ms[0]).sort((a,b)=>a-b);
    if(ms.length>=8){const lo=ms[Math.floor(ms.length*.25)],hi=ms[Math.floor(ms.length*.75)];
     add('high','your higher notes',P.filter(p=>p.f&&p.f.ms&&p.f.ms[0]>=hi&&hi>lo),'register');add('low','your lower notes',P.filter(p=>p.f&&p.f.ms&&p.f.ms[0]<=lo&&hi>lo),'register')}}
   add('all','your notes overall',P,'all');
   groups.sort((a,b)=>b.score-a.score);
   /* name at most two patterns that point at different notes */
   const used=new Set(),picked=[];for(const g of groups){if(picked.length>=2)break;const nw=g.is.filter(i=>!used.has(i)).length;if(nw<Math.max(2,g.n*.5))continue;picked.push(g);g.is.forEach(i=>used.add(i))}
   for(const g of picked){
    const s=Math.sign(g.m),how=centsW(g.m)+' '+dirW(g.m);
    const hint=g.kind==='shift'?(s>0?'You’re overshooting the shifts: travel a little less far, and let the guide finger arrive before the new finger drops.':'You’re falling short on the shifts: hear the new note before you move, and slide all the way with the guide finger.')
     :g.kind==='position'?`When you play ${g.label}, ${fixPitch(s,c)}; check the first note of the position against an open string.`
     :g.kind==='register'?(c.wind?(g.key==='high'?(s>0?'High notes go sharp when the mouth tightens to reach them. Keep the throat open and let faster air, not a tighter mouth, carry you up.':'High notes sag when the air slows down. Speed the air up and support it from the body as you climb.')
       :(s>0?'Low notes go sharp when the mouth stays tight. Open the throat and drop the jaw a little for the bottom of the range.':'Low notes sag when the air gets lazy. Keep the air moving and the corners firm right down to the bottom.')):fixPitch(s,c)+'.')
     :g.kind==='all'?cap(fixPitch(s,c))+'.':g.kind==='string'?`On ${g.label}, ${fixPitch(s,c)}.`:`When this finger lands, ${fixPitch(s,c)}.`;
    const title=g.kind==='all'?`Your intonation leans ${dirW(g.m)}`:g.kind==='register'?`${cap(g.label)} sit ${how}`:`${cap(g.label)} ${g.kind==='shift'?'land':g.kind==='string'?'runs':'tends to land'} ${how}`;
    out.focus.push({key:'pitch-'+g.key,pri:g.kind==='all'?60:70,guide:g.kind==='shift'?'shifting':'intonation',tool:c.bowed||c.wind?'cx-tunekey':undefined,title,
     heard:`${groupNotesW(g)} sounded ${how}.`,
     why:g.kind==='all'&&c.bowed?'When everything leans the same way it’s usually the whole hand frame sitting slightly out of place, not one finger.':g.kind==='all'&&c.wind?'When everything leans the same way it’s usually the tuning or the way the mouth and air are set, not any one note.':g.kind==='all'?'When everything leans the same way it’s usually the tuning or finger pressure, not any one note.':'Because it happens in the same place each time, it’s a habit, and a short focused drill will fix it.',
     try:(g.kind==='all'?(c.bowed?`Before you play, set your hand frame against the open strings: ${fixPitch(s,c)}.`:c.wind?`Check your tuning note first (${isTpt(c)?'main tuning slide':'mouthpiece on the neck cork'}), then ${fixPitch(s,c)}.`:hint):hint)+drone(c),
     num:`${Math.round(g.lean*g.n)} of ${g.n} notes ${dirW(g.m)}, ${Math.round(Math.abs(g.m))} cents on average.`,is:g.is})}
   /* no single direction but scattered: consistency is the issue */
   const spread=sd(P.map(p=>p.c));
   if(!picked.length&&P.length>=6&&spread>c.tolC*FT.spreadC&&Math.abs(allM)<FT.biasC)
    out.focus.push({key:'pitch-spread',pri:55,guide:'intonation',tool:c.bowed||c.wind?'cx-tunekey':undefined,title:'Make the intonation consistent',heard:'Some notes were sharp and some flat, with no lean either way, so the tuning wandered from note to note.',
     why:c.wind?'A scatter like this usually means the air and mouth shape change from note to note.':'A scatter like this usually means the hand hasn’t settled into a frame yet, rather than a single habit.',
     try:c.bowed?'Practise the passage slowly, stopping on each note to check it against an open string or the drone before moving on.':c.wind?'Play the passage slowly over a drone with one steady stream of air, and keep the mouth shape the same from note to note.':'Play slowly with even, light finger pressure, right behind each fret.',
     num:`Spread about ${Math.round(spread)} cents, average ${Math.round(allM)} cents.`,is:P.filter(p=>Math.abs(p.c)>c.tolC).map(p=>p.i)});
   const tuneW=out.focus.some(f=>f.key==='tuning');
   if(!picked.length&&!tuneW&&P.length>=6&&tuneOk/P.length>=.85)out.wins.push('Your intonation was secure: the notes sat in tune right through.');
   else if(!picked.length&&!tuneW&&P.length>=6&&tuneOk/P.length>=.65)out.wins.push('Most of your notes were well in tune.');
  }else out.limits.push('Too few single notes were heard clearly to find tuning patterns.');

  /* ---- 2. wrong and missed notes: key-signature slips, and the bars that need slow practice ---- */
  const W=res.map((r,i)=>({r,i})).filter(x=>x.r&&x.r.st==='wrong');
  if(W.length&&fg){const slip={};W.forEach(({r,i})=>{if(r.heard==null||!fg[i]||fg[i].ms.length!==1)return;const d=r.heard-fg[i].ms[0];if(Math.abs(d)!==1)return;const k=fg[i].ms[0]%12+':'+d;(slip[k]=slip[k]||[]).push(i)});
   for(const k in slip){const is=slip[k];if(is.length<2)continue;const i=is[0],d=+k.split(':')[1],want=c.nameOf(fg[i].ms[0]).replace(/-?\d+$/,''),got=c.nameOf(fg[i].ms[0]+d).replace(/-?\d+$/,'');
    out.focus.push({key:'slip-'+k,pri:90,title:`Check the ${want}s`,heard:`${is.length===2?'Twice':cap(countW(is.length))+' times'} you played ${got} where the music has ${want} (${barsW(is.map(bar))}).`,
     why:'The same note a semitone out each time is usually a key signature or accidental that has slipped your mind, not a slip of the hand.',
     try:`Find every ${want} in the music (the coach highlights notes changed by the key signature), say the note names aloud as you play through slowly, then play the passage again.`,num:`${is.length} notes a semitone ${d>0?'high':'low'}.`,is})}}
  const bad=res.map((r,i)=>({r,i})).filter(x=>x.r&&(x.r.st==='wrong'||x.r.st==='missed'||x.r.st==='part'));
  if(bad.length&&n){const byBar={};bad.forEach(({i})=>{const b=bar(i);(byBar[b]=byBar[b]||[]).push(i)});
   const hot=Object.entries(byBar).filter(([,a])=>a.length>=2).sort((a,b)=>b[1].length-a[1].length).slice(0,3);
   if(hot.length){const is=hot.flatMap(([,a])=>a);out.focus.push({key:'notes',pri:80,title:`Learn the notes in ${barsW(hot.map(([b])=>+b))}`,
    heard:`The notes went astray in ${hot.length>1?'these bars':'this bar'}${bad.length>is.length?', while the slips elsewhere were one-offs':''}.`,
    why:'Notes that go wrong together point to a passage that isn’t learnt yet, not to the whole piece.',
    try:'Use Wait for me on just these bars until every note is right, then add them back into a Marked play-through at a slower tempo.',num:`${is.length} of ${bad.length} wrong or unheard notes are in ${hot.length>1?'these bars':'this bar'}.`,is})}}
  if(n>=6&&ok/n>=.8)out.wins.push(ok===n?'Every note was right, in tune and in time.':'Nearly every note was right, in tune and in time.');
  else if(n>=6&&(n-cnt('wrong')-cnt('missed'))/n>=.85&&!out.wins.length)out.wins.push('You found the right notes almost all the way through.');

  /* ---- 3. rhythm: rushing or dragging, tempo drift, long notes cut short ---- */
  const T=res.map((r,i)=>({r,i})).filter(x=>x.r&&x.r.dt!=null&&x.r.st!=='wrong'&&x.r.st!=='missed').map(x=>({i:x.i,d:x.r.dt,w:fg&&fg[x.i]?fg[x.i].w:null}));
  if(T.length>=4){
   const bias=mean(T.map(x=>x.d)),spr=sd(T.map(x=>x.d)),tol=c.tolMs;let timed=false;
   let drift=null;if(T.every(x=>x.w!=null)&&T.length>=6){const xm=mean(T.map(x=>x.w)),ym=mean(T.map(x=>x.d));let sxy=0,sxx=0;T.forEach(x=>{sxy+=(x.w-xm)*(x.d-ym);sxx+=(x.w-xm)*(x.w-xm)});
    if(sxx>0){const k=sxy/sxx,span=Math.max(...T.map(x=>x.w))-Math.min(...T.map(x=>x.w));drift={k,total:k*span}}}
   if(drift&&Math.abs(drift.total)>=Math.max(FT.driftMs,tol*.8)){const faster=drift.total<0,pct=Math.abs(drift.k)/1000*100,nb=Math.round(c.bpm/(1+drift.k/1000));
    out.focus.push({key:'drift',pri:65,tool:'ms-open',title:faster?'Hold the tempo steady (it crept faster)':'Hold the tempo steady (it slowed down)',
     heard:faster?`The tempo crept forward as you went, an accelerando the music doesn’t ask for: by the end you were ${beatW(drift.total,c.bpm)} ahead of the beat.`:`The tempo sagged as you went, like a ritardando the music doesn’t ask for: by the end you were ${beatW(drift.total,c.bpm)} behind the beat.`,
     why:faster?'Speeding up usually creeps in when a passage feels comfortable or exciting; to a listener it sounds nervous.':'Slowing down usually means the harder bars are setting the tempo for the whole piece.',
     try:faster?'Play with the metronome, and feel each beat land rather than chasing the next one. Notice the bar where it starts to pull ahead.':'Choose a tempo you can hold in the hardest bars and play the whole piece at that tempo with the metronome.',
     num:`${Math.round(Math.abs(drift.total))} ms ${faster?'ahead':'behind'} by the end${pct>=FT.tempoK*100?`; about ♩ = ${nb} instead of ${c.bpm}`:''}.`,
     is:T.filter(x=>Math.sign(x.d-bias)===Math.sign(drift.total)).slice(-6).map(x=>x.i)});timed=true}
   else if(Math.abs(bias)>=tol*FT.biasMsK&&lean(T.map(x=>x.d),Math.sign(bias))>=FT.LEAN){const early=bias<0,k=Math.round(lean(T.map(x=>x.d),Math.sign(bias))*T.length);
    out.focus.push({key:'bias',pri:62,tool:'cx-rhythm',title:early?'Don’t rush: let each beat arrive':'Stay with the beat: you were dragging behind it',
     heard:`${cap(shareW(k,T.length))} note came in ${early?'ahead of':'behind'} the beat, ${beatW(bias,c.bpm)} ${early?'early':'late'}.`.replace(/^(Most|Some|About half of the) note came/,'$1 notes came'),
     why:early?'Arriving ahead of the beat is the most common sign of rushing: the music sounds hurried and the long notes get squeezed.':'Arriving behind the beat usually means each note is being found just before it’s played.',
     try:early?'Count the rests and long notes out loud; give each note its full value before moving on.':'Look one note ahead in the music, and have the next finger ready before the beat arrives.',
     num:`${k} of ${T.length} notes ${early?'early':'late'}, ${Math.round(Math.abs(bias))} ms on average.`,is:T.filter(x=>Math.sign(x.d)===Math.sign(bias)).map(x=>x.i)});timed=true}
   if(fg&&A){const ds=fg.map(f=>f?f.d:0).filter(Boolean).sort((a,b)=>a-b),md=ds[ds.length>>1]||0;
    const after=T.filter(x=>x.i>0&&fg[x.i-1]&&fg[x.i-1].d>=md*1.8&&fg[x.i-1].d>=.6);
    const longs=A.notes.filter((nn,i)=>nn&&!nn.silent&&fg[i]&&fg[i].d>=Math.max(md*1.8,.6)),cut=longs.filter(nn=>nn.art==='short');
    if(!timed&&after.length>=FT.MIN&&mean(after.map(x=>x.d))<=-Math.max(60,tol*.5)&&lean(after.map(x=>x.d),-1)>=FT.LEAN){
     out.focus.push({key:'long',pri:58,guide:'phrasing',tool:'cx-rhythm',title:'Give the long notes their full value',heard:`After the long notes you moved on too soon${cut.length?', and some long notes stopped sounding before their time was up':''}.`,
      why:'Long notes feel longer than they are, so it’s tempting to move on before the count is finished.',try:'Count every beat of the long notes out loud (or tap your foot), and keep the sound alive until the count is done.',
      num:`${Math.round(lean(after.map(x=>x.d),-1)*after.length)} of ${after.length} notes after a long note came in early${cut.length?`; ${cut.length} long notes cut short`:''}.`,is:after.map(x=>x.i-1)});timed=true}
    else if(cut.length>=FT.MIN&&cut.length/Math.max(1,longs.length)>=.5){
     out.focus.push({key:'cut',pri:45,guide:'articulation',title:'Sustain the long notes (sostenuto)',heard:'Several long notes stopped sounding well before the next note was due, so the line had holes in it.',
      why:'Unless the music asks for a gap, a long note should sing right up to the next one.',try:c.wind?'Breathe before the long note, and keep the air moving right through to its end.':c.bowed?'Plan the bow so there’s enough left for the whole note, and keep it moving until the next note starts.':'Keep the fretting finger down and let the string ring until the next note is played.',
      num:`${cut.length} of ${longs.length} long notes cut short.`,is:cut.map(nn=>nn.i)})}}
   if(!timed&&spr>tol*FT.spreadMsK){out.focus.push({key:'pulse',pri:50,tool:'cx-rhythm',title:'Steady the pulse',heard:`The notes wandered either side of the beat, typically by ${beatW(spr,c.bpm)}, without settling into a steady pulse.`,
     why:'An uneven pulse usually comes from slowing for hard notes and catching up on easy ones.',try:'Play the passage with the metronome at a slower tempo, then raise the tempo a few clicks at a time.',
     num:`Spread about ${Math.round(spr)} ms, average ${Math.round(bias)} ms.`,is:T.filter(x=>Math.abs(x.d)>tol).map(x=>x.i)});timed=true}
   if(!timed&&Math.abs(bias)<tol*.3&&spr<tol*.7)out.wins.push('Your rhythm was steady and right with the beat.');
  }else out.limits.push('Too few notes had a clear start to judge the rhythm.');

  /* ---- 4. tone: where the flags cluster (bow direction, string, position) ---- */
  if(A&&A.notes){const L=A.notes.filter(nn=>nn&&!nn.silent);
   const fl=k=>L.filter(nn=>nn.flags.includes(k));
   const where=(ns,all)=>{if(!fg||ns.length<FT.MIN)return null;const tests=[];
    if(c.bowed){const dir=k=>ns.filter(nn=>fg[nn.i]&&fg[nn.i].bow===k).length,base=k=>all.filter(nn=>fg[nn.i]&&fg[nn.i].bow===k).length;
     for(const k of ['down','up'])if(dir(k)/ns.length>=FT.flagShare&&base(k)/Math.max(1,all.length)<.75)tests.push({k:'bow',v:k,n:dir(k)})}
    if(!c.wind){const bs={};ns.forEach(nn=>{if(fg[nn.i]&&fg[nn.i].ss){const s=fg[nn.i].ss[0];bs[s]=(bs[s]||0)+1}});
     for(const s in bs){const base=all.filter(nn=>fg[nn.i]&&fg[nn.i].ss&&fg[nn.i].ss[0]===+s).length/Math.max(1,all.length);if(bs[s]/ns.length>=FT.flagShare&&base<.75)tests.push({k:'string',v:+s,n:bs[s]})}}
    const hi=ns.filter(nn=>fg[nn.i]&&fg[nn.i].hi).length,hb=all.filter(nn=>fg[nn.i]&&fg[nn.i].hi).length/Math.max(1,all.length);if(hi/ns.length>=FT.flagShare&&hb<.75)tests.push({k:'high',n:hi});
    return tests.sort((a,b)=>b.n-a.n)[0]||null};
   const wW=w=>w.k==='bow'?`on ${w.v}-bows`:w.k==='string'?`on the ${c.strName(w.v)} string`:c.wind?'in the upper register':'in the higher positions';
   const nz=fl('noisy'),us=fl('unsteady'),th=fl('thin');
   if(nz.length>=2&&nz.length/L.length>=.15){const w=where(nz,L);
    out.focus.push({key:'noisy',pri:40,guide:'tone',tool:c.bowed?'bm:bow':c.wind?'ws:bow:tongue':'ws:bow:alt',title:c.bowed?'Cleaner note starts':c.wind?'Cleaner note starts (tonguing)':'Cleaner plucks',heard:`${c.bowed?'Some notes started with a scratch or took a moment to speak':c.wind?'Some notes started with a puff of air or a splutter before the sound came':'Some notes started with a buzz or click'}${w?`, mostly ${wW(w)}`:''}.`,
     why:c.bowed?(w&&w.k==='bow'?(w.v==='up'?'Up-bows often start near the tip, where the bow is light, so the string slips before it grips.':'Down-bows often start near the frog, where the bow is heavy, so too much weight crushes the start.'):w&&w.k==='string'?'Each string needs its own weight and speed to speak; thicker strings need a slower, heavier start.':'The string needs to be gripped before the bow moves, or it slips and scratches.')
      :c.wind?'A rough start usually means the tongue and the air aren’t starting together, or the air arrives before the mouth is set.':'A buzz or click at the start usually comes from the fretting finger landing late or too far from the fret.',
     try:c.bowed?(w&&w.k==='bow'&&w.v==='up'?'Practise up-bow starts on an open string: set the bow on the string, add a little index-finger weight, then move.':w&&w.k==='bow'?'Practise down-bow starts on an open string: lighten the weight at the frog and start with a little speed.':'Practise starting each note from the string: set, grip, then move, on an open string first.')
      :c.wind?'Practise long notes started with a soft “too” or “doo”: set the mouth, fill with air, and let the tongue release the note like a valve.':'Place the fretting finger first, then pluck, and check each note rings clearly.',
     num:`${nz.length} of ${L.length} notes flagged noisy${w?` (${w.n} ${wW(w)})`:''}.`,is:nz.map(nn=>nn.i)})}
   if(th.length>=2&&th.length/L.length>=.2){const w=where(th,L);
    out.focus.push({key:'thin',pri:35,guide:'tone',tool:c.bowed?'bm:contact':c.wind?'ws:bow:long':'ws:bow:pima',title:'A fuller, rounder sound',heard:`Some notes sounded thinner or airier than the rest of your playing${w?`, mostly ${wW(w)}`:''}.`,
     why:c.bowed?(w&&w.k==='high'?'Higher up, the string is shorter, so the bow needs to move closer to the bridge to keep the sound full.':'A thin sound usually means the bow is too fast or too light for where it sits on the string.'):c.wind?'A thin sound usually means too little air support or a pinched mouth.':'A thin sound on guitar usually comes from plucking too close to the neck or too lightly.',
     try:c.bowed?(w&&w.k==='high'?'In the high notes, move the bow nearer the bridge and slow it down a little.':'Try a little more arm weight and a slightly slower bow, a little closer to the bridge.'):c.wind?'Take a fuller breath, support it from the body and keep the throat open. Long notes on one breath build the core of the sound.':'Pluck a little firmer and nearer the bridge, following through into the next string.',
     num:`${th.length} of ${L.length} notes flagged thin.`,is:th.map(nn=>nn.i)})}
   if(us.length>=2&&us.length/L.length>=.15&&(c.bowed||c.wind)){out.focus.push({key:'unsteady',pri:38,guide:'tone',tool:c.bowed?'bm:dist:even':'cx-ltc',title:c.bowed?'An even bow through long notes':'Steady air through long notes',heard:`The sound wavered in loudness through some notes${fg&&us.some(nn=>fg[nn.i]&&fg[nn.i].d>=.6)?', especially the long ones':''}.`,
     why:c.bowed?'Wavering loudness comes from bow speed or weight changing part-way through a stroke.':'Wavering loudness comes from the air support changing part-way through the note.',
     try:c.bowed?'Practise long open-string bows, counting so the bow travels the same distance on every beat.':'Practise long notes against the drone, keeping the air pressure the same from the first beat to the last.',
     num:`${us.length} of ${L.length} notes flagged unsteady.`,is:us.map(nn=>nn.i)})}
   /* long notes dying away (bowed and wind: a plucked string always fades, so that's not a fault) */
   if(c.bowed||c.wind){const lg=L.filter(nn=>nn.dur>=FT.longS&&nn.art!=='short'),fd=lg.filter(nn=>nn.shape==='fade');const hasDim=(t.dyn||[]).some(d=>d.k==='dim');
    if(lg.length>=FT.MIN&&fd.length/lg.length>=FT.fadeShare&&!hasDim)out.focus.push({key:'fade',pri:33,guide:'tone',tool:c.bowed?(()=>{const bs=[...new Set(fd.map(nn=>bar(nn.i)).filter(x=>x!=null))].sort((a,b)=>a-b).slice(0,5);return bs.length?'bm:plan@'+bs.join(','):'bm:dist:even'})():c.wind?'cx-ltc':'ws:bow:long',title:'Carry the sound to the end of long notes',heard:`${cap(shareW(fd.length,lg.length))} long note faded away before its end.`.replace(/^(Most|Some|About half of the) long note faded away before its end/,'$1 long notes faded away before their end'),
     why:c.bowed?'When the bow slows down or runs out near the end of a stroke, the note dies before its time.':'When the air support drops near the end of a breath, the note dies before its time.',try:c.bowed?'Save bow at the start of long notes so you can keep the speed even right to the end.':'Breathe in good time, and keep the air going right to the end of the note, as if the sound had to reach the back of the hall.',
     num:`${fd.length} of ${lg.length} long notes faded.`,is:fd.map(nn=>nn.i)})}
   if(L.length>=8&&!nz.length)out.wins.push(c.bowed||c.wind?'Every note started cleanly.':'Every pluck started cleanly.');
  }
  /* ---- 5. dynamics: written markings and the contrast actually played ---- */
  const D=t.dyn||[];
  if(D.length){const okD=D.filter(d=>d.ok),bd=D.filter(d=>!d.ok);
   if(bd.length){out.focus.push({key:'dyn',pri:48,guide:'phrasing',tool:'cx-dyn',title:'Make the dynamics speak',heard:`${okD.length?'Some of the written dynamics came through, but not all':'The written dynamics didn’t come through yet'}: ${list(bd.slice(0,3).map(d=>d.k==='level'?`the ${d.to} after ${d.from} (${barsW([bar(d.i)])}) sounded much the same as before`:`the ${d.k==='cresc'?'crescendo':'diminuendo'} in ${barsW([bar(d.i)])} stayed level`))}.`,
     why:'A microphone, like an audience, hears contrast less than you feel it; what feels like a big change is often small to a listener.',
     try:c.bowed?'Exaggerate the contrast: more bow and weight, nearer the bridge, for forte; less bow, further from the bridge, for piano.':c.wind?'Exaggerate the contrast: more air for forte, less air (but still supported) for piano, with the same quality of sound.':'Exaggerate the contrast: pluck firmer and nearer the bridge for forte, lighter and nearer the sound hole for piano.',
     num:`${okD.length} of ${D.length} dynamic changes came through.`,is:bd.map(d=>d.i)})}
   else out.wins.push(D.length>1?'Your dynamics came through: the louds and softs in the music were clear.':'The written dynamic change came through clearly.')}
  else if(A&&A.sum&&A.sum.range!=null&&A.sum.heard>=8&&A.sum.range<FT.flatRange)out.focus.push({key:'flat',pri:20,guide:'phrasing',title:'Shape the phrases',heard:'Every note sat at much the same loudness, so the music didn’t yet rise and fall.',
   why:'There are no dynamics written here, but music still breathes: a phrase usually grows towards its high point and relaxes after.',try:'Choose the high point of each phrase, grow towards it and ease off afterwards, then listen back.',num:`Loudness range about ${Math.round(A.sum.range)} dB from softest to loudest.`,is:[]});
  /* ---- 6. phrasing: phrases from long notes and bar groups; does each lead to its high point, do the endings relax ---- */
  if(A&&A.notes&&fg&&!out.focus.some(f=>f.key==='flat')){const phr=phrases(t,A,fg);
   const an=phr.filter(p=>p.ok);
   if(an.length>=FT.phrMin){
    const shaped=an.filter(p=>p.shaped),bump=an.filter(p=>p.bump),wr=D.length>0;
    if(shaped.length/an.length>=.6)out.wins.push('Your phrases had shape: they grew towards their high points and relaxed after.');
    else if(!wr&&shaped.length/an.length<.34)out.focus.push({key:'phrase-shape',pri:30,guide:'phrasing',tool:'cx-phrase',title:'Lead each phrase to its high point',
     heard:`In ${phrW(an.length-shaped.length,an.length)} the loudest moment wasn’t at the top of the line, so the music didn’t seem to be going anywhere.`,
     why:'A melody usually builds towards its highest or most important note and relaxes afterwards, like a sentence leaning on its key word.',
     try:`Sing the phrase first and notice where it wants to go. Then play it with a little more ${bowOrAir} towards that note, and let it relax after.`,
     num:`${shaped.length} of ${an.length} phrases peaked near their high note.`,is:an.filter(p=>!p.shaped).map(p=>p.top)});
    if(bump.length/an.length>=.5)out.focus.push({key:'phrase-end',pri:28,guide:'phrasing',tool:'cx-phrase',title:'Let phrase endings relax',
     heard:`The last note of ${phrW(bump.length,an.length)} was louder than the rest of the phrase (${barsW(bump.map(p=>bar(p.end)))}), so the endings sounded bumped rather than finished.`,
     why:'A phrase ending is like the end of a spoken sentence: the voice falls and lets go.',
     try:c.bowed?'On the last note of a phrase, lighten and slow the bow and let the note ring rather than pressing into it.':c.wind?'Ease the air on the last note and let it finish by itself rather than stopping it with the tongue.':'Pluck the last note of each phrase a little softer and let it ring its full length.',
     num:`${bump.length} of ${an.length} phrase endings louder than the phrase.`,is:bump.map(p=>p.end)});
    else if(bump.length===0&&an.length>=4&&shaped.length/an.length<.6)out.wins.push('Your phrase endings relaxed naturally.');
   }}
  /* ---- progress on this piece since the last marked take ---- */
  if(c.prev&&c.prev.n===n&&n){const d=ok-c.prev.ok;if(d>0)out.wins.unshift(`That’s better than your last take of this piece: ${plural(d,'more note')} right this time.`)}
  /* ---- what the microphone couldn't judge ---- */
  if(n&&cnt('missed')/n>.3)out.limits.push('Quite a few notes weren’t picked up, so the patterns may be off. Check the microphone level (Edit › Audio setup) and play a little closer to it.');
  if(fg&&fg.some(f=>f&&f.ms.length>1))out.limits.push('Chords and double stops are checked note by note, but they aren’t used for the finger and string patterns.');
  if(!fg)out.limits.push(c.wind?'This take was saved before fingering was recorded with takes, so register and phrase patterns can’t be shown for it.':'This take was saved before fingering was recorded with takes, so finger, string, position, bow and phrase patterns can’t be shown for it.');
  out.limits.push('Tone, loudness and phrase shape are a guide from the microphone: listen back, and trust your ear and your teacher.');
  /* ---- order: what changes the most first ---- */
  out.focus.sort((a,b)=>b.pri-a.pri);out.more=out.focus.slice(3);out.focus=out.focus.slice(0,3);
  if(!out.wins.length&&heardN>=n*.5&&n)out.wins.push('You kept going to the end of the piece, which is the first step to a secure performance.');
  /* a note inside the marking tolerance counts as right, so the accuracy win only claims "in tune" and "in time" when no pitch or rhythm habit was found */
  {const all=out.focus.concat(out.more||[]),hasP=all.some(f=>/^(pitch-|tuning)/.test(f.key)),hasT=all.some(f=>/^(drift|bias|pulse|long)$/.test(f.key));
   out.wins=out.wins.map(w=>{const m=w.match(/^(Every|Nearly every) note was right, in tune and in time\.$/);if(!m)return w;
    return m[1]+' note was '+(!hasP&&!hasT?'right, in tune and in time.':hasP&&hasT?'the right note.':hasP?'right and in time.':'right and in tune.')})}
  /* when every note was right, in tune and in time, the separate tuning and rhythm wins say the same thing again: keep room for musical ones */
  if(out.wins.some(w=>/^(Every|Nearly every) note was right/.test(w))&&out.wins.length>3)out.wins=out.wins.filter(w=>!/^Your (intonation was secure|rhythm was steady)/.test(w));
  out.wins=out.wins.slice(0,3);
  const lead=n&&ok/n>=.9?'A secure, confident take.':n&&ok/n>=.7?'A solid take with plenty to build on.':n&&ok/n>=.4?'This piece is taking shape.':'Early days with this piece, and that’s fine.';
  out.headline=out.focus.length?`${lead} The main thing to work on: ${low(out.focus[0].title)}.`:`${lead} Nothing stood out as a habit to fix. Now make it your own: decide where each phrase is going and listen back.`;
  return out;
 }
 /* phrases: break after a long note (≥1.8× the typical length), a silence, or every 4 bars when nothing else breaks it */
 function phrases(t,A,fg){const n=fg.length,ds=fg.map(f=>f?f.d:0).filter(Boolean).sort((a,b)=>a-b),md=ds[ds.length>>1]||0,bar=i=>t.bars?t.bars[i]:null,out=[];
  let s=0;for(let i=0;i<n;i++){const f=fg[i],nx=fg[i+1],end=i===n-1||!f||!nx||(f.d>=Math.max(md*1.8,.5)&&i-s>=2)||(A.notes[i+1]&&A.notes[i+1].silent&&A.notes[i]&&!A.notes[i].silent&&i-s>=2)||(bar(i)!=null&&bar(i+1)!=null&&bar(i+1)-bar(s)>=4&&i-s>=3);
   if(end){out.push(phraseInfo(s,i,A,fg));s=i+1}}
  return out}
 function phraseInfo(a,b,A,fg){const idx=[];for(let i=a;i<=b;i++)if(A.notes[i]&&!A.notes[i].silent&&A.notes[i].db!=null&&fg[i]&&fg[i].ms&&fg[i].ms.length)idx.push(i);
  const p={start:a,end:b,ok:false};if(idx.length<FT.phrNotes||idx[idx.length-1]!==b)return p;
  const db=i=>A.notes[i].db,m=mean(idx.map(db)),hiM=Math.max(...idx.map(i=>Math.max(...fg[i].ms))),cands=idx.filter(i=>Math.max(...fg[i].ms)===hiM);
  /* the high point: the first note at the top of the line, unless that's the last note (then the phrase climbs to its end) */
  const top=cands[0];if(top===b&&cands.length===1){p.ok=true;p.top=top;p.shaped=db(b)>=m;p.bump=false;return p}
  const k=idx.indexOf(top),near=idx.slice(Math.max(0,k-1),k+2),rest=idx.filter(i=>!near.includes(i)&&i!==b);
  p.ok=rest.length>=1;p.top=top;p.shaped=mean(near.map(db))>=mean(rest.length?rest.map(db):[m])+FT.peakDb;
  const body=idx.filter(i=>i!==b);p.bump=db(b)>=Math.max(...body.slice(-3).map(db))+.5&&db(b)>=mean(body.map(db))+FT.endDb;return p}
 /* one note, in words: what was heard and what to do */
 function noteText(t,c,i){const r=t.res[i],f=t.fg&&t.fg[i];if(!r)return null;const where=!c.wind&&f&&f.ms.length===1&&f.fs?(f.fs[0]===0?`open ${c.strName(f.ss[0])} string`:`${fingerW(f.fs[0])}, ${c.strName(f.ss[0])} string`):null;
  if(r.st==='tune')return `${cap(centsW(r.ct))} ${dirW(r.ct)}${where?' ('+where+')':''}. ${f&&f.fs&&f.fs[0]===0&&!c.wind?'Check the open string with the tuner.':cap(fixPitch(Math.sign(r.ct),c))+'.'}`;
  if(r.st==='late'||r.st==='early')return `${r.st==='late'?'A little late':'A little early'}, ${beatW(r.dt,c.bpm)}. ${r.st==='late'?'Have this note ready before the beat.':'Wait for the beat: give the note before its full value.'}`;
  if(r.st==='wrong')return r.heard!=null&&f&&f.ms.length===1?`Heard ${c.nameOf(r.heard)} instead of ${c.nameOf(f.ms[0])}${Math.abs(r.heard-f.ms[0])<=2?' ('+(Math.abs(r.heard-f.ms[0])===1?'a semitone':'a tone')+' '+(r.heard>f.ms[0]?'high':'low')+')':''}.`:'A different note was heard.';
  if(r.st==='missed')return 'Not heard. Make sure it sounds, or check the microphone.';
  return null}
 return{FT,build,noteText,beatW,centsW,phrases};
})();


