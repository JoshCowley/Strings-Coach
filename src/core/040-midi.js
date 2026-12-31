/* ---------- MIDI ---------- */
function parseMidi(buf){
  {const u=new Uint8Array(buf);if(u[0]===82&&u[1]===73&&u[2]===70&&u[3]===70){for(let i=12;i<u.length-4;i++)if(u[i]===77&&u[i+1]===84&&u[i+2]===104&&u[i+3]===100){buf=buf.slice(i);break}}}
  const v=new DataView(buf);
  const tag=p=>String.fromCharCode(v.getUint8(p),v.getUint8(p+1),v.getUint8(p+2),v.getUint8(p+3));
  if(buf.byteLength<14||tag(0)!=='MThd')throw new Error('This does not look like a MIDI file.');
  const hl=v.getUint32(4),nt=v.getUint16(10),div=v.getUint16(12);
  if(div&0x8000)throw new Error('This MIDI file uses SMPTE timing, which isn’t supported.');
  let p=8+hl;const tempos=[],raw=[],names={},chans={},tsig=[],ksig=[],progs={};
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
        if(ty===0xC)(progs[t+'_'+ch]=progs[t+'_'+ch]||[]).push({tick,p:d1});
        if(ty===9||ty===8){raw.push({tick,ch,m:d1,on:ty===9&&d2>0,tr:t,vel:d2});(chans[t]=chans[t]||new Set()).add(ch)}else if(ty===0xE&&(d1||d2!==64))IMPW.flag('bend')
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
    if(r.ch===9){if(r.on)IMPW.n('drums');continue}
    const key=r.tr+'_'+r.ch,nk=key+'_'+r.m;
    if(r.on)(open[nk]=open[nk]||[]).push(r);
    else if(open[nk]&&open[nk].length){
      const o0=open[nk].shift(),t0=o0.tick,t=sec(t0);
      (parts[key]=parts[key]||[]).push(Object.assign({t,d:Math.max(.05,sec(r.tick)-t),q:t0/div,qd:(r.tick-t0)/div,m:r.m,vel:o0.vel},midiArt(progs[key],t0)));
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

