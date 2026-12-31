/* ---------- pure helpers (tested in Node) ---------- */
/* Goertzel tone detector: finds when a beep of one pitch starts. 128-sample blocks; a block counts when the tone is
   strong, well above the running floor, and most of the block's energy. */
function Det(sr,freq,o){o=o||{};const N=128,w=2*Math.PI*freq/sr,c=2*Math.cos(w),ref=o.refractory||0.35;let floor=1e-4,last=-1e9;
 return{push(x,t){const out=[];for(let s=0;s+N<=x.length;s+=N){let s1=0,s2=0,e=0;for(let i=0;i<N;i++){const v=x[s+i];e+=v*v;const s0=v+c*s1-s2;s2=s1;s1=s0}
   const p=Math.max(0,s1*s1+s2*s2-c*s1*s2),a=2*Math.sqrt(p)/N,ratio=e>0?(a*a/2)/(e/N):0,tt=t+s/sr;
   if(a>Math.max(o.abs||0.004,floor*6)&&ratio>0.3){if(tt-last>ref){out.push(tt);last=tt}}else floor=floor*0.97+a*0.03;}
  return out}}}
const median=a=>{const b=a.slice().sort((x,y)=>x-y),n=b.length;return n?(n%2?b[n>>1]:(b[n/2-1]+b[n/2])/2):null};
/* start codes: C72-4-2-1-4-41835 = call and response, 72 bpm, 4 beats, 2 bars a turn, 1 rest beat, 4 rounds, start second (mod 100000) */
function enc(c){return`${c.mode==='cr'?'C':'L'}${c.tempo}-${c.beats}-${c.bars}-${c.gap}-${c.rounds}-${c.start%100000}`}
function dec(code,nowS){const m=String(code||'').trim().toUpperCase().replace(/\s+/g,'').match(/^([CL])(\d{2,3})-(\d)-(\d{1,2})-(\d)-(\d{1,2})-(\d{1,5})$/);if(!m)return null;
 const c={mode:m[1]==='C'?'cr':'sl',tempo:+m[2],beats:+m[3],bars:+m[4],gap:+m[5],rounds:+m[6]};if(c.tempo<30||c.tempo>240||c.beats<1||c.bars<1||c.rounds<1)return null;
 const base=nowS-(nowS%100000),cands=[base-100000,base,base+100000].map(b=>b+(+m[7]));c.start=cands.reduce((a,b)=>Math.abs(b-nowS)<Math.abs(a-nowS)?b:a);return c}
/* the lesson timeline: count-in bar, then turns; times in seconds from the start */
function plan(c){const b=60/c.tempo,ev=[],seg=[];let i=0;
 for(let k=0;k<c.beats;k++)ev.push({t:i*b+0,beat:k,who:'C',acc:k===0}),i++;seg.push({who:'C',a:0,z:c.beats*b});
 const turns=c.mode==='cr'?c.rounds*2:1;
 for(let k=0;k<turns;k++){const who=c.mode==='cr'?(k%2?'S':'T'):'S',a=i*b;
  for(let q=0;q<c.bars*c.beats;q++){ev.push({t:i*b,beat:q%c.beats,bar:Math.floor(q/c.beats),who,acc:q%c.beats===0,turn:k});i++}
  seg.push({who,a,z:i*b,turn:k});if(c.gap&&k<turns-1){seg.push({who:'R',a:i*b,z:(i+c.gap)*b});i+=c.gap}}
 return{ev,seg,len:i*b,b}}
/* WAV-free sound file names; no names of people in them */
const stamp=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`};
window.SCRemoteLib={Det,median,enc,dec,plan,K,F_SEND,F_ANS};

