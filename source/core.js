/* ===== Core: instruments, fingering engine, parsers (no DOM except DOMParser in parseXml) ===== */
const NOTE=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const NALT=[0,1,0,-1,0,0,1,0,-1,0,-1,0];
/* Position names by the semitone under finger 1 (US/Suzuki-style cello and Simandl-style bass naming
   for the lower positions). Method books differ: check against yours. */
const PN=['Open','Half','1st','2nd','2½','3rd','3½','4th'];
const INST={
  cello:{id:'cello',name:'Cello',str:['A','D','G','C'],open:[57,50,43,36],L:69,maxOff:26,bowed:true,nw:2.4,ew:4.4,wood:0x1c1815,wshift:0,h:.04,thumbC:1.2,shiftBase:1.2,shiftPer:.35,tapes:[2,4,5]},
  bass:{id:'bass',name:'Double bass',str:['G','D','A','E'],open:[43,38,33,28],L:106,maxOff:24,bowed:true,nw:3.4,ew:6.2,wood:0x1c1815,wshift:12,h:.2,thumbC:1.4,shiftBase:1.2,shiftPer:.3,tapes:[2,3,4]},
  violin:{id:'violin',name:'Violin',str:['E','A','D','G'],open:[76,69,62,55],L:32.5,maxOff:24,bowed:true,nw:2.4,ew:4.2,wood:0x1c1815,wshift:0,h:.05,thumbC:0,shiftBase:1.1,shiftPer:.3,tapes:[2,4,5,7]},
  guitar:{id:'guitar',name:'Acoustic guitar',str:['E','B','G','D','A','E'],open:[64,59,55,50,45,40],L:65,maxOff:19,bowed:false,nw:4.4,ew:5.6,wood:0x3a2317,wshift:12,h:.08,thumbC:0,shiftBase:.9,shiftPer:.25,tapes:[]}
};
function makeFrames(id){
  const F=[];
  if(id==='cello'){
    for(let p=1;p<=11;p++){
      F.push({p,kind:'neck',v:'closed',f:{1:0,2:1,3:2,4:3},c:0});
      if(p>=2&&p<=7){F.push({p,kind:'neck',v:'fwd',f:{1:0,2:2,3:3,4:4},c:.55});F.push({p,kind:'neck',v:'back',f:{1:-1,2:1,3:2,4:3},c:.55});}
    }
    for(let p=12;p<=22;p++){
      F.push({p,kind:'thumb',v:'t1',f:{T:0,1:1,2:2,3:3},c:0});
      F.push({p,kind:'thumb',v:'t2',f:{T:0,1:2,2:3,3:4},c:0});
      F.push({p,kind:'thumb',v:'t3',f:{T:0,1:2,2:4,3:5},c:.2});
    }
  }else if(id==='bass'){
    for(let p=1;p<=11;p++)F.push({p,kind:'neck',v:'closed',f:{1:0,2:1,4:2},c:0});
    for(let p=12;p<=21;p++){
      F.push({p,kind:'thumb',v:'t1',f:{T:0,1:1,2:2,3:3},c:0});
      F.push({p,kind:'thumb',v:'t2',f:{T:0,1:2,2:3,3:4},c:.1});
    }
  }else if(id==='violin'){
    /* violin: four fingers in tones and semitones; p = semitone of the 1st finger above the open string.
       Shapes: 2nd finger high or low, 3rd high, and a 4th-finger extension. */
    for(let p=1;p<=20;p++){
      F.push({p,kind:'neck',v:'hi2',f:{1:0,2:2,3:3,4:5},c:0});
      F.push({p,kind:'neck',v:'lo2',f:{1:0,2:1,3:3,4:5},c:0});
      F.push({p,kind:'neck',v:'hi3',f:{1:0,2:2,3:4,4:5},c:.1});
      F.push({p,kind:'neck',v:'ext4',f:{1:0,2:2,3:4,4:6},c:.4});
    }
  }else{
    for(let p=1;p<=16;p++){
      F.push({p,kind:'neck',v:'closed',f:{1:0,2:1,3:2,4:3},c:0});
      if(p<=13)F.push({p,kind:'neck',v:'stretch',f:{1:0,2:1,3:2,4:4},c:.45});
    }
  }
  return F;
}
for(const k in INST)INST[k].frames=makeFrames(k);

const SH=[['C',0],['C',1],['D',0],['D',1],['E',0],['F',0],['F',1],['G',0],['G',1],['A',0],['A',1],['B',0]];
const FL=[['C',0],['D',-1],['D',0],['E',-1],['E',0],['F',0],['G',-1],['G',0],['A',-1],['A',0],['B',-1],['B',0]];
function spell(m,fifths){const[st,a]=(fifths<0?FL:SH)[((m%12)+12)%12];return{step:st,alt:a}}
function noteName(n){return n.step+(n.alt>0?'♯'.repeat(n.alt):'♭'.repeat(-n.alt||0))}
/* Bar list from time-signature and key changes (q = quarter notes from the start). */
function buildMeasures(endQ,ts,keys){
  ts=ts.slice().sort((a,b)=>a.q-b.q);keys=keys.slice().sort((a,b)=>a.q-b.q);
  const at=(arr,q,d)=>{let v=d;for(const x of arr){if(x.q<=q+1e-6)v=x;else break}return v};
  const out=[];let q=0,guard=0;
  while(q<endQ-1e-6&&guard++<5000){
    const t=at(ts,q,{beats:4,bt:4}),k=at(keys,q,{fifths:0});
    const len=t.beats*4/t.bt;out.push({q,len,beats:t.beats,bt:t.bt,fifths:k.fifths});q+=len;
  }
  if(!out.length)out.push({q:0,len:4,beats:4,bt:4,fifths:0});
  return out;
}
function keyAt(measures,q){let f=0;for(const m of measures){if(m.q<=q+1e-6)f=m.fifths;else break}return f}

function combos(n,k,consec){
  const out=[];
  const rec=(st,acc)=>{
    if(acc.length===k){out.push(acc.slice());return}
    for(let i=st;i<n;i++){
      if(consec&&acc.length&&i!==acc[acc.length-1]+1)break;
      acc.push(i);rec(i+1,acc);acc.pop();
    }
  };
  rec(0,[]);return out;
}

/* All ways to play one event (ms sorted high to low; string 0 is the highest string). */
function cands(inst,ms){
  const out=[],k=ms.length;
  for(const ss of combos(inst.open.length,k,inst.bowed)){
    const os=ms.map((m,i)=>m-inst.open[ss[i]]);
    if(os.some(o=>o<0||o>inst.maxOff))continue;
    const allOpen=os.every(o=>o===0);
    if(inst.id==='guitar'&&k>1&&!allOpen){const g=guitarShape(inst,ss,os,ms);if(g)out.push(g);continue}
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
      out.push({fr,ss,os,fs,allOpen,c,k,ms});
    }
  }
  out.sort((a,b)=>a.c-b.c);
  return out.slice(0,90);
}

/* Guitar chords use chord-shape fingering: fingers in fret order (lower string first), finger 1 barres when more than four strings are stopped. */
function guitarShape(inst,ss,os,ms){
  const st=ss.map((s,i)=>({i,s,o:os[i]})).filter(x=>x.o>0);
  const lo=Math.min(...st.map(x=>x.o)),hi=Math.max(...st.map(x=>x.o));
  if(hi-lo>3)return null;
  st.sort((a,b)=>a.o-b.o||b.s-a.s);
  const fs=os.map(()=>0);let f=1;const barre=st.length>4;
  for(const x of st){if(barre&&x.o===lo){fs[x.i]='1';continue}if(barre&&f===1)f=2;if(f>4)return null;fs[x.i]=String(f++)}
  const ff={};fs.forEach((v,i)=>{if(v)ff[v]=os[i]-lo});
  return {fr:{p:lo,kind:'neck',v:'chord',f:ff,c:0},ss,os,fs,allOpen:false,c:inst.h*lo+.1*(hi-lo)+(barre?.5:0),k:ss.length,ms};
}
function trans(inst,a,b,dt,gap){
  let c=0;const fa=a.fr,fb=b.fr;
  if(fa.p!==fb.p||fa.kind!==fb.kind){
    let s=inst.shiftBase+inst.shiftPer*Math.abs(fa.p-fb.p);
    if(fa.kind!==fb.kind)s+=.6;
    if(a.k===1&&b.k===1&&a.ss[0]===b.ss[0]&&a.fs[0]===b.fs[0]&&a.fs[0]!==0){
      /* same-finger (guide finger) shift: easy on fingers 1-3; sliding up and down on the 4th finger is a glissando,
         not a way to move through a scale, so it costs more (one clean shift beats a chain of little slides) */
      if(inst.bowed&&a.fs[0]===4)s+=.6;else s=Math.max(.5,s-.5);
    }
    if(b.allOpen)s*=.4;                       /* the hand moves while an open string sounds */
    else{if(dt<.18)s*=1.6;if(gap>.5)s*=.6}
    c+=s;
  }else if(fa.v!==fb.v)c+=.25;
  const d=Math.abs(a.ss[0]-b.ss[0]);
  if(inst.bowed)c+=(.12*d+(d>1?.7*(d-1):0))*(dt<.2?1.5:1);
  else c+=.04*d;
  return c;
}

/* a fingering's identity: which string and which finger for each note */
function fkey(c){return c.ss.join(',')+'|'+c.fs.join(',')}
/* Viterbi over the whole piece: lowest total cost of hand positions, shifts and string crossings. */
function solve(inst,events){
  const C=events.map(e=>{
    let ms=[...new Set(e.ms)].sort((a,b)=>b-a),drop=0,cs=cands(inst,ms);
    while(!cs.length&&ms.length>1){ms=ms.slice(0,-1);drop++;cs=cands(inst,ms)}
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
  if(inst.id==='violin'){const VP=['','Half','1st','2nd','2nd','3rd','3rd','4th','5th','5th','6th','6th','7th','7th','8th','8th','9th','9th','10th','10th','10th'];return (VP[fr.p]||'High')+' position'}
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

/* ---------- MIDI ---------- */
function parseMidi(buf){
  {const u=new Uint8Array(buf);if(u[0]===82&&u[1]===73&&u[2]===70&&u[3]===70){for(let i=12;i<u.length-4;i++)if(u[i]===77&&u[i+1]===84&&u[i+2]===104&&u[i+3]===100){buf=buf.slice(i);break}}}
  const v=new DataView(buf);
  const tag=p=>String.fromCharCode(v.getUint8(p),v.getUint8(p+1),v.getUint8(p+2),v.getUint8(p+3));
  if(buf.byteLength<14||tag(0)!=='MThd')throw new Error('This does not look like a MIDI file.');
  const hl=v.getUint32(4),nt=v.getUint16(10),div=v.getUint16(12);
  if(div&0x8000)throw new Error('This MIDI file uses SMPTE timing, which isn’t supported.');
  let p=8+hl;const tempos=[],raw=[],names={},chans={},tsig=[],ksig=[];
  for(let t=0;t<nt&&p+8<=buf.byteLength;t++){
    if(tag(p)!=='MTrk'){break}
    const len=v.getUint32(p+4);let q=p+8;const end=Math.min(q+len,buf.byteLength);p=q+len;
    let tick=0,rs=0;
    const vlq=()=>{let x=0,b;do{b=v.getUint8(q++);x=x*128+(b&127)}while(b&128&&q<end);return x};
    while(q<end){
      tick+=vlq();
      let st=v.getUint8(q);
      if(st<0x80){if(!rs)break;st=rs}else{q++;if(st<0xF0)rs=st}
      if(st===0xFF){
        const ty=v.getUint8(q++),l=vlq();
        if(ty===0x51&&l===3)tempos.push({tick,us:(v.getUint8(q)<<16)|(v.getUint8(q+1)<<8)|v.getUint8(q+2)});
        if(ty===0x58&&l>=2)tsig.push({q:tick/div,beats:v.getUint8(q),bt:Math.pow(2,v.getUint8(q+1))});
        if(ty===0x59&&l>=1)ksig.push({q:tick/div,fifths:v.getInt8(q)});
        if(ty===0x03&&!names[t])names[t]=new TextDecoder('latin1').decode(new Uint8Array(buf,q,l)).trim();
        q+=l;if(ty===0x2F)break;
      }else if(st===0xF0||st===0xF7){q+=vlq()}
      else{
        const ty=st>>4,ch=st&15,d1=v.getUint8(q++),d2=(ty===0xC||ty===0xD)?0:v.getUint8(q++);
        if(ty===9||ty===8){raw.push({tick,ch,m:d1,on:ty===9&&d2>0,tr:t});(chans[t]=chans[t]||new Set()).add(ch)}
      }
    }
  }
  tempos.sort((a,b)=>a.tick-b.tick);
  if(!tempos.length||tempos[0].tick>0)tempos.unshift({tick:0,us:500000});
  const segs=[];let acc=0;
  for(let i=0;i<tempos.length;i++){
    if(i)acc+=(tempos[i].tick-tempos[i-1].tick)*tempos[i-1].us/div/1e6;
    segs.push({tick:tempos[i].tick,us:tempos[i].us,s:acc});
  }
  const sec=tk=>{let g=segs[0];for(const x of segs){if(x.tick<=tk)g=x;else break}return g.s+(tk-g.tick)*g.us/div/1e6};
  raw.sort((a,b)=>a.tick-b.tick||(a.on-b.on));
  const open={},parts={};
  for(const r of raw){
    if(r.ch===9)continue;
    const key=r.tr+'_'+r.ch,nk=key+'_'+r.m;
    if(r.on)(open[nk]=open[nk]||[]).push(r.tick);
    else if(open[nk]&&open[nk].length){
      const t0=open[nk].shift(),t=sec(t0);
      (parts[key]=parts[key]||[]).push({t,d:Math.max(.05,sec(r.tick)-t),q:t0/div,qd:(r.tick-t0)/div,m:r.m});
    }
  }
  const out=Object.keys(parts).map(key=>{
    const[tr,ch]=key.split('_').map(Number);
    let nm=names[tr]||('Track '+(tr+1));
    if(chans[tr]&&chans[tr].size>1)nm+=' · channel '+(ch+1);
    return {id:key,name:nm,notes:parts[key]};
  }).filter(x=>x.notes.length);
  if(!out.length)throw new Error('No pitched notes found in this MIDI file.');
  const endQ=Math.max(...out.map(p=>Math.max(...p.notes.map(n=>n.q+n.qd))));
  const measures=buildMeasures(endQ,tsig,ksig);
  for(const p of out)for(const n of p.notes)Object.assign(n,spell(n.m,keyAt(measures,n.q)));
  return {title:'',parts:out,measures};
}

/* ---------- MusicXML ---------- */
function parseXml(text){
  const doc=new DOMParser().parseFromString(text,'application/xml');
  if(doc.getElementsByTagName('parsererror').length)throw new Error('This file is not valid XML.');
  const root=doc.documentElement;
  if(root.nodeName==='score-timewise')throw new Error('Timewise MusicXML isn’t supported. Export as standard (partwise) MusicXML.');
  if(root.nodeName!=='score-partwise')throw new Error('This XML file is not a MusicXML score.');
  const kid=(el,n)=>{for(const c of el.children)if(c.nodeName===n)return c;return null};
  const txt=(el,n,d)=>{const c=el&&kid(el,n);return c?c.textContent.trim():d};
  const names={};
  for(const sp of root.getElementsByTagName('score-part'))names[sp.getAttribute('id')]=txt(sp,'part-name',sp.getAttribute('id'));
  const STEP={C:0,D:2,E:4,F:5,G:7,A:9,B:11},BU={whole:4,half:2,quarter:1,eighth:.5,'16th':.25};
  const tempo=[],parts=[],measures=[];let pi=0,ts={beats:4,bt:4},fifths=0;
  for(const part of root.children){
    if(part.nodeName!=='part')continue;
    let div=1,cur=0,last=0,tr=0;const notes=[],ties={},dyn=[];
    for(const meas of part.children){
      if(meas.nodeName!=='measure')continue;
      if(pi===0)measures.push({q:cur,beats:ts.beats,bt:ts.bt,fifths});
      for(const el of meas.children){
        const nn=el.nodeName;
        /* written dynamics and hairpins, for the phrasing check (any part) */
        if(nn==='direction'){const off=(+txt(el,'offset',0)||0)/div;
          for(const d of el.getElementsByTagName('dynamics'))for(const c of d.children)dyn.push({k:'dyn',q:cur+off,v:c.nodeName});
          for(const w of el.getElementsByTagName('wedge')){const ty=w.getAttribute('type');if(ty==='crescendo'||ty==='diminuendo')dyn.push({k:'wedge',q:cur+off,v:ty==='crescendo'?'cresc':'dim',open:1});
            else if(ty==='stop'){const o=dyn.slice().reverse().find(x=>x.k==='wedge'&&x.open);if(o){o.q1=cur+off;delete o.open}}}}
        if(nn==='attributes'){
          const d=txt(el,'divisions');if(d)div=+d||1;
          if(pi===0){const tm=kid(el,'time');if(tm&&txt(tm,'beats')){ts={beats:parseInt(txt(tm,'beats'))||4,bt:+txt(tm,'beat-type',4)||4}}
            const ky=kid(el,'key');if(ky&&txt(ky,'fifths')!==undefined)fifths=+txt(ky,'fifths',0)||0;
            Object.assign(measures[measures.length-1],{beats:ts.beats,bt:ts.bt,fifths})}
          const t=kid(el,'transpose');if(t)tr=(+txt(t,'chromatic',0)||0)+12*(+txt(t,'octave-change',0)||0);
        }else if(nn==='backup'){cur-=(+txt(el,'duration',0))/div}
        else if(nn==='forward'){cur+=(+txt(el,'duration',0))/div}
        else if((nn==='direction'||nn==='sound')&&pi===0){
          const s=nn==='sound'?el:kid(el,'sound');
          if(s&&s.getAttribute('tempo'))tempo.push({q:cur,bpm:+s.getAttribute('tempo')});
          else if(nn==='direction'){
            const mt=el.getElementsByTagName('metronome')[0];
            if(mt&&txt(mt,'per-minute')){let f=BU[txt(mt,'beat-unit','quarter')]||1;if(kid(mt,'beat-unit-dot'))f*=1.5;const b=parseFloat(txt(mt,'per-minute'))*f;if(b>0)tempo.push({q:cur,bpm:b})}
          }
        }else if(nn==='note'){
          if(kid(el,'grace')||kid(el,'cue'))continue;
          const dur=(+txt(el,'duration',0)||0)/div,chord=!!kid(el,'chord'),st=chord?last:cur;
          if(!chord){last=cur;cur+=dur}
          const pt=kid(el,'pitch');if(!pt)continue;
          const step=txt(pt,'step','C'),alt=Math.round(+txt(pt,'alter',0)||0),oct=+txt(pt,'octave',4);
          const m=(oct+1)*12+STEP[step]+alt+tr;
          const tt=[...el.children].filter(c=>c.nodeName==='tie').map(c=>c.getAttribute('type'));
          if(tt.includes('stop')&&ties[m]){const n=ties[m];n.qd=st+dur-n.q;if(!tt.includes('start'))delete ties[m];continue}
          const n={q:st,qd:dur,m,step,alt};
          const nt=kid(el,'notations');
          if(nt)for(const x of nt.getElementsByTagName('*')){
            if(x.nodeName==='up-bow')n.bow='up';else if(x.nodeName==='down-bow')n.bow='down';
            else if(x.nodeName==='slur'){const ty=x.getAttribute('type');if(ty==='start')n.sl=(n.sl||0)+1;if(ty==='stop')n.sle=1}
          }
          notes.push(n);if(tt.includes('start'))ties[m]=n;
        }
      }
    }
    dyn.forEach(x=>{if(x.open){x.q1=cur;delete x.open}});
    parts.push({id:part.getAttribute('id'),name:names[part.getAttribute('id')]||('Part '+(pi+1)),notes,dyn});pi++;
  }
  tempo.sort((a,b)=>a.q-b.q);
  if(!tempo.length||tempo[0].q>0)tempo.unshift({q:0,bpm:120});
  const segs=[];let acc=0;
  for(let i=0;i<tempo.length;i++){if(i)acc+=(tempo[i].q-tempo[i-1].q)*60/tempo[i-1].bpm;segs.push({q:tempo[i].q,bpm:tempo[i].bpm,s:acc})}
  const sec=q=>{let g=segs[0];for(const x of segs){if(x.q<=q+1e-9)g=x;else break}return g.s+(q-g.q)*60/g.bpm};
  for(const p of parts)p.notes=p.notes.map(n=>({t:sec(n.q),d:Math.max(.05,sec(n.q+n.qd)-sec(n.q)),q:n.q,qd:n.qd,m:n.m,step:n.step,alt:n.alt,bow:n.bow,sl:n.sl,sle:n.sle}));
  const out=parts.filter(p=>p.notes.length);
  if(!out.length)throw new Error('No pitched notes found in this score.');
  const title=txt(kid(root,'work')||root,'work-title','')||txt(root,'movement-title','');
  const endQ=Math.max(...out.map(p=>Math.max(...p.notes.map(n=>n.q+n.qd))));
  measures.forEach((m,i)=>{m.len=i<measures.length-1?measures[i+1].q-m.q:m.beats*4/m.bt});
  const ms=measures.filter(m=>m.len>1e-6);
  return {title,parts:out,measures:ms.length?ms:buildMeasures(endQ,[],[])};
}

async function unzipMxl(buf){
  const v=new DataView(buf);let e=-1;
  for(let i=buf.byteLength-22;i>=Math.max(0,buf.byteLength-66000);i--)if(v.getUint32(i,true)===0x06054b50){e=i;break}
  if(e<0)throw new Error('Could not open this .mxl file.');
  const n=v.getUint16(e+10,true);let p=v.getUint32(e+16,true);const files={};
  for(let i=0;i<n;i++){
    if(v.getUint32(p,true)!==0x02014b50)break;
    const meth=v.getUint16(p+10,true),csz=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),off=v.getUint32(p+42,true);
    files[new TextDecoder().decode(new Uint8Array(buf,p+46,nl))]={meth,csz,off};p+=46+nl+xl+cl;
  }
  const read=async nm=>{
    const f=files[nm],lnl=v.getUint16(f.off+26,true),lxl=v.getUint16(f.off+28,true);
    const data=new Uint8Array(buf,f.off+30+lnl+lxl,f.csz);
    if(f.meth===0)return new TextDecoder().decode(data);
    if(f.meth!==8)throw new Error('This .mxl file uses an unsupported compression method.');
    return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
  };
  let root=null;
  if(files['META-INF/container.xml']){const m=(await read('META-INF/container.xml')).match(/full-path="([^"]+)"/);if(m)root=m[1]}
  if(!root||!files[root])root=Object.keys(files).find(k=>/\.(xml|musicxml)$/i.test(k)&&!k.startsWith('META-INF'));
  if(!root)throw new Error('No score found inside this .mxl file.');
  return read(root);
}

/* ---------- Demo pieces (generated, public-domain melody) ---------- */
function demoNotes(inst,which){
  const lo=Math.min(...inst.open),out=[];let t=0;
  let q=0;const add=(m,beats,bpm)=>{const s=60/bpm;out.push(Object.assign({t,d:beats*s*.95,q,qd:beats,m},spell(m,2)));t+=beats*s;q+=beats};
  const D=lo+((2-lo%12)+12)%12; /* lowest D on the instrument */
  if(which==='scale'){
    const st=[0,2,4,5,7,9,11];const seq=[];
    for(let o=0;o<2;o++)for(const s of st)seq.push(D+12*o+s);seq.push(D+24);
    [...seq,...seq.slice(0,-1).reverse()].forEach(m=>add(m,1,96));
  }else{
    const base=inst.id==='cello'?50:inst.id==='bass'?38:62; /* D3, D2, D4 sounding */
    const deg={D:0,E:2,'F#':4,G:5,A:7};
    const ph='F# F# G A A G F# E D D E F# F#:1.5 E:.5 E:2 F# F# G A A G F# E D D E F# E:1.5 D:.5 D:2';
    ph.split(' ').forEach(x=>{const[n,b]=x.split(':');add(base+deg[n],b?+b:1,100)});
  }
  return out;
}

if(typeof module!=='undefined')module.exports={bowings,INST,solve,toEvents,fitOctave,parseMidi,demoNotes,posLabel,cands,buildMeasures,spell};
