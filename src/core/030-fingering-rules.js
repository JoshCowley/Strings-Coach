/* ===== Fingering rules (Dec 2026) =====
   How a teacher chooses fingerings: follow the standard rules (stay in position, open strings in first position, fingers in
   order) and break them when that gives a smoother join between notes. Sources read for this (ideas only, nothing copied):
   Simon Fischer on holding fingers down and on double stops (The Strad); The Strad on cello double stops; violinist.com
   (P. Thompson Kruse) on fingering choices; cellofun.eu on shift types; notreble.com on bass fingering and pivoting;
   Douglas Niedt and classicalguitarcorner.com on guitar fingering, pivot and guide fingers; worshipguitaracademy on guide fingers.
   Rules used (Smooth style):
   - shifts: a semitone shift is the easiest to hide; shifting and crossing strings at the same time is harder; a guide finger
     that stays on its string makes a chord shift easier; on bass a semitone move is a pivot (the thumb stays put); a fast
     chromatic run uses a different finger on each semitone rather than sliding one finger
   - keep a finger down when the next shape has the same note on the same string (pivot finger)
   - two notes in a row on different strings take two different fingers (no hopping one finger across), except a slow fifth
   - double stops: no hopping a finger from string to string between shapes
   - at least two notes in a position: an extension (or another string) beats shifting away and back for one note
   - the 4th finger instead of an open string for a lone crossing (the notes either side are on the lower string) or for a
     long melodic note (vibrato and matching tone). Auto style keeps open strings for Preliminary and Grade 1 steps and for scale
     steps (scales are usually played with open strings in first position).
   - guitar chords: barres only where no open string sounds under the barre; a partial barre or a 2-3-4 shape is offered as
     an alternative so the change to the next chord can keep a finger down
   Data added to each chosen fingering (other fields unchanged): why (plain-English reasons, up to 3), rules (codes),
   hold (fingers kept down from the last note or chord: [{f,s,o}]), guide ({f,s,from,to}: the finger that stays on its string
   and slides), barre (guitar: {f:'1',fret,from,to}, strings from..to, 0 = high string, lie under finger 1). */
const FR={
  cur:null,_c:null,_t:0,
  style(){try{const v=localStorage.getItem('sc-fstyle');return /^(auto|smooth|standard)$/.test(v||'')?v:'auto'}catch(_){return 'auto'}},
  calc(){const now=Date.now();if(this._c&&now-this._t<500)return this._c;
    const s=this.style();let beg=false;try{beg=typeof window!=='undefined'&&typeof window.SCKeepOpen==='function'&&!!window.SCKeepOpen()}catch(_){}
    this._c={on:s!=='standard',open4:s==='smooth'||(s==='auto'&&!beg)};this._t=now;return this._c},
  begin(){this._c=null;this.cur=this.calc()},
  on(){return(this.cur||this.calc()).on},
  open4(){return(this.cur||this.calc()).open4},
  /* musical context of each event: long (a long note, or the last note before a breath) and lonely (an open-string note
     between two nearby notes that sit on the next lower string) */
  ctx(inst,events){const span={violin:5,viola:5,cello:3,bass:2}[inst.id]||0,isOpen=m=>inst.open.includes(m);
    return events.map((e,i)=>{const x={long:false,lonely:false},ms=[...new Set(e.ms)];if(ms.length!==1||!span)return x;
    const m=ms[0],j=inst.open.indexOf(m);if(j<0||j>=inst.open.length-1)return x;
    const one=ev=>{if(!ev)return null;const u=[...new Set(ev.ms)];return u.length===1?u[0]:NaN};
    const p=events[i-1],n=events[i+1],a=one(p),b=one(n),lo=inst.open[j+1],beat=e.qd>0?e.d/e.qd:.5,gapAfter=n?n.t-(e.t+e.d):9;
    /* a neighbour the hand plays on the lower string near this note: stopped, above the lower open string, within the hand's span */
    const near=v=>v!=null&&v===v&&!isOpen(v)&&v>lo&&v>=m-span&&v<=m+4;
    if(!near(a)||(n&&!near(b)&&gapAfter<.5*beat))return x;
    const qa=p.qd||0,qb=n?n.qd||0:0;
    x.long=e.d>=.45&&e.qd>=1&&((!!n&&e.qd>=1.5*Math.max(qa,qb))||(e.qd>=2&&e.qd>qa&&(!n||gapAfter>=.5*beat)));
    if(n&&near(b)&&a<m&&b<m&&m-a<=4&&m-b<=4&&e.t-(p.t+p.d)<.25&&gapAfter<.25)x.lonely=true;
    return x})},
  /* one note in a position between two notes in another: try to keep the hand where it is */
  stay(inst,events,C,res){
    const same=(u,v)=>u.fr.p===v.fr.p&&u.fr.kind===v.fr.kind;
    for(let i=1;i<res.length-1;i++){const a=res[i-1],x=res[i],b=res[i+1],e=events[i];
      if(!a||!x||!b||a.allOpen||x.allOpen||b.allOpen||e.fix||e.fixc||x.k!==1||!C[i])continue;
      if(!same(a,b)||same(a,x))continue;
      const ea=events[i-1],eb=events[i+1],ta=e.t-ea.t,ga=e.t-(ea.t+ea.d),tb=eb.t-e.t,gb=eb.t-(e.t+e.d);
      const now=x.c+trans(inst,a,x,ta,ga)+trans(inst,x,b,tb,gb);let best=null,bv=now+.6;
      for(const y of C[i]){if(y===x||y.allOpen||!same(a,y))continue;const v=y.c+trans(inst,a,y,ta,ga)+trans(inst,y,b,tb,gb);if(v<bv){bv=v;best=y}}
      if(best){best._stay=true;res[i]=best}}
  },
  /* reasons in plain words, plus hold / guide data for the hand model */
  note(inst,events,res,CX){
    const sn=s=>inst.id==='guitar'?'string '+(s+1):'the '+inst.str[s]+' string';
    const moved=(u,v)=>u.fr.p!==v.fr.p||u.fr.kind!==v.fr.kind;
    const EXT={fwd:1,back:1,ext4:1,stretch:1};
    res.forEach((c,i)=>{if(!c)return;const p=res[i-1],n=res[i+1],e=events[i],x=(CX&&CX[i])||{},why=[],rules=[];
      c.hold=[];c.guide=null;
      if(c.barre){why.push(`Barre: finger 1 lies flat across strings ${c.barre.from+1} to ${c.barre.to+1} at fret ${c.barre.fret}.`);rules.push('barre')}
      if(p&&!p.allOpen&&!c.allOpen){
        const an=frAnch(p,c);c.hold=an;
        if(an.length&&(p.k>1||c.k>1)){why.push(an.length===1?`Keep finger ${an[0].f} down on ${sn(an[0].s)}: that note is in both shapes, so the hand pivots around it.`:`Keep fingers ${an.map(a=>a.f).join(' and ')} down: those notes are in both shapes.`);rules.push('pivot')}
        const g=moved(p,c)?frGuide(p,c):null;
        if(g){c.guide=g;if(p.k>1||c.k>1){why.push(`Guide finger ${g.f} stays on ${sn(g.s)} and slides to the new shape.`);rules.push('guide')}}
      }
      if(c.k===1&&!c.allOpen&&inst.bowed&&inst.open.includes(c.ms[0])&&(x.lonely||x.long)&&FR.open4()){
        const op=inst.str[inst.open.indexOf(c.ms[0])];
        why.push(x.lonely?`Finger ${c.fs[0]} on the ${inst.str[c.ss[0]]} string instead of open ${op}: you stay on one string, so there’s no string crossing for a single note.`:`Finger ${c.fs[0]} instead of open ${op}: it’s a long note, so you can use vibrato and it matches the tone of the notes around it.`);rules.push('stopped-not-open')}
      if(c.allOpen&&c.k===1&&p&&n&&!p.allOpen&&!n.allOpen&&moved(p,n)){why.push('Open string: the hand moves to its new position while this note rings, so the shift can’t be heard.');rules.push('shift-on-open')}
      if(p&&!p.allOpen&&!c.allOpen&&moved(p,c)){
        const pe=events[i-1],gap=e.t-(pe.t+pe.d);
        if(gap>.4){why.push('The shift happens in the rest, so nothing is heard.');rules.push('shift-in-rest')}
        else if(p.k===1&&c.k===1&&p.ss[0]===c.ss[0]&&Math.abs(p.ms[0]-c.ms[0])===1){why.push('Shift on a semitone: the smallest move, and the easiest to hide.');rules.push('semitone-shift')}
        if(inst.id==='bass'&&p.fr.kind==='neck'&&c.fr.kind==='neck'&&Math.abs(p.fr.p-c.fr.p)===1){why.push('Pivot: keep the thumb where it is and turn the hand a semitone.');rules.push('bass-pivot')}
      }
      if(c._stay){why.push(EXT[c.fr.v]?`An extension instead of a shift: the hand stays in ${posLabel(inst,c).split(' ·')[0]} for this one note.`:'Played here so the hand stays in position: shifting away and back for one note is harder.');rules.push('stay')}
      if(inst.bowed&&c.k===2&&c.fs[0]!==0&&c.fs[1]!==0){const dm=c.ms[0]-c.ms[1],f=c.fs;
        if(f[0]===f[1]){why.push(`Fifth: finger ${f[0]} lies flat across both strings. Keep it light.`);rules.push('fifth')}
        else if(dm===3||dm===4){why.push(`Third: fingers ${f[1]} and ${f[0]}, the usual shape for thirds (the lower string takes the higher finger).`);rules.push('third')}
        else if(dm===8||dm===9){why.push(`Sixth: neighbouring fingers ${f[1]} and ${f[0]}, the higher finger on the higher string.`);rules.push('sixth')}
        else if(dm===12){why.push(`Octave: fingers ${f[1]} and ${f[0]}. Keep both down as the hand moves.`);rules.push('octave')}}
      c.why=why.slice(0,3);c.rules=rules;
    });
  }
};
/* fingers that stay down: the same finger on the same string at the same place in both shapes */
function frAnch(a,b){const out=[];if(!a||!b)return out;a.fs.forEach((f,i)=>{if(!f)return;for(let j=0;j<b.fs.length;j++)if(String(b.fs[j])===String(f)&&b.ss[j]===a.ss[i]&&b.os[j]===a.os[i]){out.push({f:String(f),s:a.ss[i],o:a.os[i]});break}});return out}
/* a guide finger: the same finger on the same string, at a new place */
function frGuide(a,b){if(!a||!b)return null;for(let i=0;i<a.fs.length;i++){const f=a.fs[i];if(!f||f==='T')continue;for(let j=0;j<b.fs.length;j++)if(String(b.fs[j])===String(f)&&b.ss[j]===a.ss[i]&&b.os[j]!==a.os[i])return{f:String(f),s:a.ss[i],from:a.os[i],to:b.os[j]}}return null}
/* fingers that hop to another string between two shapes */
function frHops(a,b){let n=0;if(!a||!b)return 0;a.fs.forEach((f,i)=>{if(!f||f==='T')return;const j=b.fs.findIndex(g=>String(g)===String(f));if(j>=0&&b.ss[j]!==a.ss[i])n++});return n}

/* All ways to play one event (ms sorted high to low; string 0 is the highest string).
   ctx (optional, from solve): the musical context of this event, used by the Smooth fingering rules. */
function cands(inst,ms,ctx){
  if(inst.wind){const c=ms.length===1&&window.windCand?window.windCand(ms[0]):null;return c?[c]:[]}
  const out=[],k=ms.length;
  for(const ss of combos(inst.open.length,k,inst.bowed)){
    const os=ms.map((m,i)=>m-inst.open[ss[i]]);
    if(os.some(o=>o<0||o>inst.maxOff))continue;
    const allOpen=os.every(o=>o===0);
    if(inst.id==='guitar'&&k>1&&!allOpen){for(const g of guitarShapes(inst,ss,os,ms))out.push(g);continue}
    for(const fr of inst.frames){
      const fs=[],used={};let ok=true;
      for(let i=0;i<k;i++){
        const o=os[i];
        if(o===0){fs.push(0);continue}
        let f=null;
        for(const key in fr.f){if(fr.p+fr.f[key]===o){f=key;break}}
        if(f===null||(used[f]!==undefined&&(used[f]!==o||(inst.id==='guitar'&&f!=='1')))){ok=false;break}
        used[f]=o;fs.push(f);
      }
      if(!ok)continue;
      let c=allOpen?0:(inst.bowed?inst.h*Math.max(0,fr.p-2)+(fr.p===1?.2:0):inst.h*fr.p)+fr.c+(fr.kind==='thumb'?inst.thumbC:0);
      if(inst.bowed&&!allOpen)os.forEach((o,i)=>{if(o>0&&inst.open.includes(ms[i]))c+=.35}); /* the same pitch as an open string: use the open string unless there's a reason not to */
      for(const f of fs){
        if(f==='4'){c+=.08;if(inst.id==='cello'&&fr.p>=8)c+=.6}
        if(f==='T')c+=.15;
      }
      if(inst.bowed&&k>2)c+=.4*(k-2);
      if(ctx&&inst.bowed&&k===1&&allOpen&&FR.open4()&&ms[0]!==inst.open[inst.open.length-1]){if(ctx.lonely)c+=.6;else if(ctx.long)c+=.55} /* Smooth rules: a 4th finger beats the open string for a lone crossing or a long melodic note */
      out.push({fr,ss,os,fs,allOpen,c,k,ms});
    }
  }
  out.sort((a,b)=>a.c-b.c);
  return out.slice(0,90);
}

/* Guitar chords use chord-shape fingering: fingers in fret order (lower string first), finger 1 barres when more than four
   strings are stopped. A barre is only possible when no open string sounds under it. Smooth rules add two alternatives,
   chosen only when they make the change to the next chord easier: a partial barre over the notes at the lowest fret, and a
   2-3-4 shape that leaves finger 1 free. */
function guitarShapes(inst,ss,os,ms){
  const st=ss.map((s,i)=>({i,s,o:os[i]})).filter(x=>x.o>0);
  if(!st.length)return[];
  const lo=Math.min(...st.map(x=>x.o)),hi=Math.max(...st.map(x=>x.o));
  if(hi-lo>3)return[];
  st.sort((a,b)=>a.o-b.o||b.s-a.s);
  const out=[],S=FR.cur||FR.calc();
  const make=(barre,start,extra,v)=>{
    const fs=os.map(()=>0);let f=start;
    for(const x of st){if(barre&&x.o===lo){fs[x.i]='1';continue}if(barre&&f===1)f=2;if(f>4)return null;fs[x.i]=String(f++)}
    let br=null;
    if(barre){const bs=st.filter(x=>x.o===lo).map(x=>x.s),from=Math.min(...bs),to=Math.max(...bs);
      for(let s=from;s<=to;s++){const k=ss.indexOf(s);if(k>=0&&os[k]===0)return null} /* an open string under the barre would be stopped by it */
      if(bs.length>=2)br={f:'1',fret:lo,from,to}}
    const ff={};fs.forEach((x,i)=>{if(x&&ff[x]==null)ff[x]=os[i]-lo});
    return{fr:{p:lo,kind:'neck',v,f:ff,c:0},ss,os,fs,allOpen:false,c:inst.h*lo+.1*(hi-lo)+(barre?.5:0)+extra,k:ss.length,ms,barre:br};
  };
  const need=st.length>4,g0=make(need,1,0,'chord');if(g0)out.push(g0);
  if(S.on&&!need){
    if(st.filter(x=>x.o===lo).length>=2){const g=make(true,1,.15,'chord-barre');if(g)out.push(g)}
    if(st.length<=3){const g=make(false,2,.12,'chord-234');if(g)out.push(g)}
  }
  return out;
}
function guitarShape(inst,ss,os,ms){return guitarShapes(inst,ss,os,ms)[0]||null}
function trans(inst,a,b,dt,gap){
  let c=0;const fa=a.fr,fb=b.fr,S=FR.cur||FR.calc(),solo=a.k===1&&b.k===1&&!a.allOpen&&!b.allOpen;
  if(fa.p!==fb.p||fa.kind!==fb.kind){
    let s=inst.shiftBase+inst.shiftPer*Math.abs(fa.p-fb.p);
    if(fa.kind!==fb.kind)s+=.6;
    if(a.k===1&&b.k===1&&a.ss[0]===b.ss[0]&&a.fs[0]===b.fs[0]&&a.fs[0]!==0){
      /* same-finger (guide finger) shift: easy on fingers 1-3; sliding up and down on the 4th finger is a glissando,
         not a way to move through a scale, so it costs more (one clean shift beats a chain of little slides) */
      if(inst.bowed&&(a.fs[0]===4||(S.on&&String(a.fs[0])==='4')))s+=.6;else s=Math.max(.5,s-.5);
    }   /* (finger names are strings, so Standard never sees the 4th-finger extra; Smooth and Auto do) */
    if(S.on&&!a.allOpen&&!b.allOpen){
      if(solo){const dm=Math.abs(a.ms[0]-b.ms[0]);
        if(a.ss[0]===b.ss[0]){if(dm===1)s*=.7;else if(dm===2)s*=.85;  /* a semitone shift is the easiest to hide */
          if(dm===1&&String(a.fs[0])===String(b.fs[0])&&dt<.3)s+=.35}  /* fast chromatic run: a new finger for each semitone */
        else s+=.3}                                                     /* shifting and crossing strings at once */
      else if(frGuide(a,b))s=Math.max(.4,s-.35);                       /* a chord shift with a guide finger on its string */
      if(inst.id==='bass'&&fa.kind==='neck'&&fb.kind==='neck'&&Math.abs(fa.p-fb.p)===1)s*=.55; /* bass pivot */
    }
    if(b.allOpen)s*=.4;                       /* the hand moves while an open string sounds */
    else{if(dt<.18)s*=1.6;if(gap>.5)s*=.6}
    c+=s;
  }else if(fa.v!==fb.v)c+=.25;
  const d=Math.abs(a.ss[0]-b.ss[0]);
  if(inst.bowed)c+=(.12*d+(d>1?.7*(d-1):0))*(dt<.2?1.5:1);
  else c+=.04*d;
  if(S.on&&!a.allOpen&&!b.allOpen){
    const an=frAnch(a,b).length;if(an&&(a.k>1||b.k>1))c-=Math.min(.36,.12*an);  /* pivot fingers stay down */
    if(solo){const f=a.fs[0];if(f!=='T'&&String(f)===String(b.fs[0])&&a.ss[0]!==b.ss[0])c+=inst.bowed&&a.os[0]===b.os[0]&&dt>.35?.1:.3} /* one finger hopping strings */
    else if(inst.bowed&&(a.k>1||b.k>1))c+=.15*frHops(a,b);              /* double stops: no hopping within the shapes */
  }
  return c;
}

/* a fingering's identity: which string and which finger for each note */
function fkey(c){return c.ss.join(',')+'|'+c.fs.join(',')}
/* Viterbi over the whole piece: lowest total cost of hand positions, shifts and string crossings. */
function solve(inst,events){
  if(inst.wind&&window.windSolve)return window.windSolve(events);
  FR.begin();const CX=FR.ctx(inst,events);
  const C=events.map((e,ei)=>{
    let ms=[...new Set(e.ms)].sort((a,b)=>b-a),drop=0,cs=cands(inst,ms,CX[ei]);
    while(!cs.length&&ms.length>1){ms=ms.slice(0,-1);drop++;cs=cands(inst,ms,CX[ei])}
    e.drop=drop;
    /* a fingering the teacher or student chose for this note is kept; the rest of the piece is worked out around it */
    if(e.fixc)return [e.fixc]; /* a fingering written in the editor, used as it is */
    if(e.fix){const f=cs.filter(x=>fkey(x)===e.fix);if(f.length)return f}
    return cs;
  });
  const res=new Array(events.length).fill(null);
  let seg=[],cost=null,backs=[];
  const flush=()=>{
    if(!seg.length)return;
    let j=0;for(let x=1;x<cost.length;x++)if(cost[x]<cost[j])j=x;
    for(let s=seg.length-1;s>=0;s--){res[seg[s]]=C[seg[s]][j];j=backs[s][j]}
    seg=[];backs=[];cost=null;
  };
  for(let i=0;i<events.length;i++){
    const cs=C[i];
    if(!cs.length){flush();continue}
    const cur=new Float64Array(cs.length),bk=new Int32Array(cs.length).fill(-1);
    if(!cost){cs.forEach((c,j)=>cur[j]=c.c)}
    else{
      const pi=seg[seg.length-1],pc=C[pi],pe=events[pi];
      const dt=events[i].t-pe.t,gap=events[i].t-(pe.t+pe.d);
      for(let j=0;j<cs.length;j++){
        let best=Infinity,bi=0;
        for(let x=0;x<pc.length;x++){
          const v=cost[x]+trans(inst,pc[x],cs[j],dt,gap);
          if(v<best){best=v;bi=x}
        }
        cur[j]=best+cs[j].c;bk[j]=bi;
      }
    }
    seg.push(i);backs.push(bk);cost=cur;
  }
  flush();
  if(FR.cur.on)FR.stay(inst,events,C,res);
  FR.note(inst,events,res,CX);FR.cur=null;
  return res;
}

/* Bow direction for each event: marks in the file first, slurs keep the bow, otherwise alternate.
   The first note, and the first note after a rest of a beat or more, takes a down-bow on a downbeat and an up-bow otherwise. */
function bowings(events,measures){
  let dir=null,inSlur=false;
  return events.map((e,i)=>{
    const mark=(e.ns.find(n=>n.bow)||{}).bow,start=e.ns.some(n=>n.sl),stop=e.ns.some(n=>n.sle);
    let d;
    if(mark)d=mark;
    else if(inSlur&&dir)d=dir;
    else{
      const p=events[i-1],gap=p?e.q-(p.q+p.qd):Infinity;
      let mq=0;for(const m of measures){if(m.q<=e.q+1e-6)mq=m.q;else break}
      if(!p||gap>=1-1e-6)d=Math.abs(e.q-mq)<1e-6?'down':'up';
      else d=dir==='down'?'up':'down';
    }
    if(start)inSlur=true;
    if(stop&&!start)inSlur=false;
    dir=d;return d;
  });
}
function posLabel(inst,c){
  if(!c)return '';
  if(c.allOpen)return 'Open strings';
  const fr=c.fr;
  if(inst.id==='guitar')return 'Position '+roman(fr.p)+(fr.v==='stretch'?' · stretch':'');
  if(inst.id==='violin'||inst.id==='viola'){const VP=['','Half','1st','2nd','2nd','3rd','3rd','4th','5th','5th','6th','6th','7th','7th','8th','8th','9th','9th','10th','10th','10th'];return (VP[fr.p]||'High')+' position'}
  if(fr.kind==='thumb')return 'Thumb position';
  let s=fr.p<=7?PN[fr.p]+' position':'Upper neck position';
  if(fr.v==='fwd')s+=' · forward extension';
  if(fr.v==='back')s+=' · backward extension';
  return s;
}
function roman(n){const R=[['X',10],['IX',9],['V',5],['IV',4],['I',1]];let s='';for(const[r,v]of R)while(n>=v){s+=r;n-=v}return s}

function toEvents(notes,line){
  const ns=notes.slice().sort((a,b)=>a.t-b.t||b.m-a.m),ev=[];
  for(const n of ns){
    const e=ev[ev.length-1];
    if(e&&n.t-e.t<.03){e.ms.push(n.m);e.ns.push(n);e.d=Math.max(e.d,n.d);e.qd=Math.max(e.qd,n.qd)}
    else ev.push({t:n.t,d:n.d,q:n.q,qd:n.qd,ms:[n.m],ns:[n]});
  }
  if(line!=='all')for(const e of ev){
    const pick=line==='top'?e.ns.reduce((a,b)=>b.m>a.m?b:a):e.ns.reduce((a,b)=>b.m<a.m?b:a);
    e.ns=[pick];e.ms=[pick.m];e.d=pick.d;e.qd=pick.qd;
  }
  return ev;
}

function fitOctave(inst,notes,mode){
  const lo=Math.min(...inst.open),hi=Math.max(...inst.open)+inst.maxOff;
  let k=0;
  if(mode==='auto'){
    let best=-1;
    for(const s of [0,-1,1,-2,2]){const n=notes.filter(x=>x.m+12*s>=lo&&x.m+12*s<=hi).length;if(n>best){best=n;k=s}}
  }else k=+mode;
  return {k,notes:notes.map(n=>{let m=n.m+12*k,moved=0;while(m<lo){m+=12;moved++}while(m>hi){m-=12;moved--}return Object.assign({},n,{m,moved})})};
}

/* import notes: what a file holds that the coach can't show, and repeat signs (read by the Music files panel). Source: strings-coach-files/ */
const IMPW={l:{},reset(){this.l={}},n(k,x){this.l[k]=(this.l[k]||0)+(x||1)},flag(k){this.l[k]=this.l[k]||1},
 bar(M,el,kid){if(!M)return;const r=kid(el,'repeat');if(r){if(r.getAttribute('direction')==='forward')M.fwd=1;else M.bwd=Math.max(2,+r.getAttribute('times')||2)}
  const e=kid(el,'ending');if(e){if(e.getAttribute('type')==='start')M.endS=(e.getAttribute('number')||'1').split(/[^0-9]+/).map(Number).filter(x=>x>0);else M.endE=1}},
 jump(el){const so=el.nodeName==='sound'?[el]:[...el.getElementsByTagName('sound')];
  if(so.some(x=>['dacapo','dalsegno','tocoda','fine'].some(a=>x.hasAttribute(a)))||el.getElementsByTagName('segno').length||el.getElementsByTagName('coda').length
   ||[...el.getElementsByTagName('words')].some(w=>/(^|[^a-z])(d\.\s?c\.|d\.\s?s\.|da capo|dal segno|fine|to coda)([^a-z]|$)/i.test(w.textContent)))this.flag('jump')},
 marks(nt){for(const x of nt.getElementsByTagName('*')){const k=x.nodeName;if(/^(articulations|ornaments|tremolo|arpeggiate|glissando|slide|fermata)$/.test(k))this.flag('marks');if(k==='harmonic')this.flag('harmonic')}}};
