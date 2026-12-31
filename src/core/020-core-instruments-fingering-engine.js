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
  viola:{id:'viola',name:'Viola',str:['A','D','G','C'],open:[69,62,55,48],L:37,maxOff:24,bowed:true,nw:2.5,ew:4.5,wood:0x1c1815,wshift:0,h:.05,thumbC:0,shiftBase:1.1,shiftPer:.3,tapes:[2,4,5,7]},
  altosax:{id:'altosax',name:'Alto saxophone',str:['Sax'],open:[49],L:69,maxOff:31,bowed:false,wind:true,tr:9,kf:3,ls:5,wshift:9,nw:4,ew:4,wood:0xc9a04a,h:.05,thumbC:0,shiftBase:1,shiftPer:.3,tapes:[]},
  trumpet:{id:'trumpet',name:'Trumpet',str:['Trumpet'],open:[52],L:69,maxOff:30,bowed:false,wind:true,tr:2,kf:2,ls:1,wshift:2,nw:4,ew:4,wood:0xc9a04a,h:.05,thumbC:0,shiftBase:1,shiftPer:.3,tapes:[]},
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
  }else if(id==='violin'||id==='viola'){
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

