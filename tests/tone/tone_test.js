const T=require('../../source/tone.js');const sr=24000;
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const notes=[],wins=[];let t=0;const x=new Float32Array(sr*14);
function add(kind,f0,len,slot){const i0=Math.round(t*sr),n=Math.round(len*sr);let ph=0,am=1,amT=0;
 for(let k=0;k<n;k++){const tt=k/sr;let g=Math.min(1,tt/.03)*Math.min(1,(len-tt)/.03);
  if(kind==='vib')g*=Math.pow(10,2*Math.sin(2*Math.PI*5.5*tt)/20);if(kind==='arch')g*=Math.pow(10,(6*Math.sin(Math.PI*tt/len)-3)/20);if(kind==='swell')g*=Math.pow(10,(-8+16*tt/len)/20);
  if(kind==='unsteady'){if(tt>amT){am=Math.pow(10,(rnd()*8-4)/20);amT=tt+.12}g*=am}
  ph+=2*Math.PI*f0*(1+.004*Math.sin(2*Math.PI*5.5*tt))/sr;const nh=kind==='thin'?2:12;let s=0;for(let h=1;h<=nh;h++){const a=kind==='thin'?(h===1?1:.05):1/h;s+=a*Math.sin(h*ph)}
  s*=.2;if(kind==='noisy'&&tt<.08)s=s*.3+(rnd()*2-1)*.35;s+=(rnd()*2-1)*.002;x[i0+k]+=s*g}
 wins.push({i:wins.length,f0,start:t,end:t+len,slot});notes.push(kind);t+=slot}
for(const[k,f]of [['clean',294],['clean',330],['noisy',370],['clean',392],['unsteady',440],['thin',392],['swell',370],['short',330],['clean',294],['clean',220],['vib',440],['arch',392],['clean',294]])add(k,f,k==='short'?.25:.7,.75);
const r=T.take(x,sr,wins);
r.notes.forEach((n,j)=>console.log(notes[j].padEnd(9),n.art.padEnd(9),n.shape.padEnd(6),'H',n.H.toFixed(2),'hf',(n.hfA||0).toFixed(0)+'/'+(n.hfM||0).toFixed(0),'R',n.R.toFixed(1),'wob',(n.wobble||0).toFixed(2),'rel',n.rel.toFixed(1),n.flags.join(',')));
console.log(JSON.stringify(r.sum));
console.log(r.notes[4].env.join(' '));
