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


