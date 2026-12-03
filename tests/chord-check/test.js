const CC=require('./chord_check.js');
/* FFT (radix 2) with Blackman window, dB like AnalyserNode (smoothing 0) */
function spectrum(x){const N=x.length,re=new Float64Array(N),im=new Float64Array(N);
 for(let i=0;i<N;i++){const a=.16,w=(1-a)/2-.5*Math.cos(2*Math.PI*i/N)+a/2*Math.cos(4*Math.PI*i/N);re[i]=x[i]*w}
 for(let i=1,j=0;i<N;i++){let b=N>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]]}}
 for(let len=2;len<=N;len<<=1){const ang=-2*Math.PI/len;for(let i=0;i<N;i+=len)for(let k=0;k<len/2;k++){const c=Math.cos(ang*k),s=Math.sin(ang*k),ur=re[i+k],ui=im[i+k],vr=re[i+k+len/2]*c-im[i+k+len/2]*s,vi=re[i+k+len/2]*s+im[i+k+len/2]*c;re[i+k]=ur+vr;im[i+k]=ui+vi;re[i+k+len/2]=ur-vr;im[i+k+len/2]=ui-vi}}
 const db=new Float32Array(N/2);for(let i=0;i<N/2;i++)db[i]=20*Math.log10(Math.hypot(re[i],im[i])/N+1e-12);return db}
let seed=1;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const gauss=()=>{let u=0;for(let i=0;i<6;i++)u+=rnd();return u-3};
/* a bowed or plucked string tone: harmonics with a random spectral tilt, slight inharmonicity, vibrato, detune */
function tone(x,sr,m,amp,cents,kind){const f0=CC.hz(m)*Math.pow(2,cents/1200),B=kind==='guitar'?2e-4:5e-5,vib=kind==='guitar'?0:.004,tilt=.6+rnd()*.8,ph=[];
 for(let h=1;h<=24;h++)ph.push(rnd()*6.28);
 const hs=[];for(let h=1;h<=24;h++){let a=Math.pow(h,-tilt)*(.5+rnd());if(h===1&&m<45)a*=.25;hs.push(a)} /* low notes: weak fundamental */
 for(let i=0;i<x.length;i++){const t=i/sr,w=2*Math.PI*5.5,T=t+vib*(1-Math.cos(w*t))/w;let s=0;for(let h=1;h<=24;h++){const f=h*f0*Math.sqrt(1+B*h*h);if(f>sr*.48)break;s+=hs[h-1]*Math.sin(2*Math.PI*f*T+ph[h-1])}x[i]+=amp*s}}
function run(name,kind,ms,play,noiseDb,expect){const sr=48000,N=16384,x=new Float32Array(N);
 play.forEach(([m,c,a])=>tone(x,sr,m,a==null?.2:a,c||0,kind));
 const n=Math.pow(10,noiseDb/20);for(let i=0;i<N;i++)x[i]+=n*gauss();
 const r=CC.check(spectrum(x),sr,N,ms,{lowMidi:LOW[kind]}),v=CC.verdict(r);
 const got=v.all?'all':'missing '+v.no.map(z=>z.m).join(',');const pass=got===expect;
 console.log((pass?'PASS':'FAIL'),name,'→',got,r.map(z=>`${z.m}:${z.st}${z.ct!=null?'('+z.ct.toFixed(0)+'c)':''}`).join(' '));return pass}
const LOW={violin:55,cello:36,bass:28,guitar:40};
let P=0,T=0;const t=(...a)=>{T++;if(run(...a))P++};
const sets=[
 ['vln 6th B3+G4','violin',[59,67]],['vln 3rd E4+G4','violin',[64,67]],['vln 5th D4+A4','violin',[62,69]],['vln octave G3+G4','violin',[55,67]],['vln E5+C#6','violin',[76,85]],
 ['vc 6th F3+D4','cello',[53,62]],['vc 5th G3+D4','cello',[55,62]],['vc low C2+G2','cello',[36,43]],['vc 3rd E3+G3','cello',[52,55]],
 ['cb 5th E1+B1','bass',[28,35]],['cb 6th A1+F#2','bass',[33,42]],['cb 4th D2+G2','bass',[38,43]],
 ['gtr C','guitar',[48,52,55,60,64]],['gtr G','guitar',[43,47,50,55,59,67]],['gtr Am','guitar',[45,52,57,60,64]],['gtr D','guitar',[50,57,62,66]],['gtr E','guitar',[40,47,52,56,59,64]],['gtr F barre','guitar',[41,48,53,57,60,65]],['gtr Em7','guitar',[40,47,50,55,59,64]]];
for(const noise of [-90,-50,-40]){
 for(const [n,k,ms] of sets){
  t(n+` all, noise ${noise}`,k,ms,ms.map(m=>[m,(rnd()-.5)*16]),noise,'all');
  /* one note missing (not one that is only an octave copy) */
  const lowest=ms[0],idx=ms.findIndex((m,i)=>i>0&&!ms.some(o=>o<m&&(m-o)%12===0))
  if(idx>0){const play=ms.filter((_,i)=>i!==idx).map(m=>[m,0]);t(n+` without ${ms[idx]}, noise ${noise}`,k,ms,play,noise,'missing '+ms[idx])}
  /* one note a semitone wrong */
  if(idx>0){const play=ms.map((m,i)=>[i===idx?m+1:m,0]);t(n+` ${ms[idx]} played a semitone sharp, noise ${noise}`,k,ms,play,noise,'missing '+ms[idx])}
 }}
console.log(`${P}/${T} passed`);
/* harder: one note 12 dB quieter; heavy noise; notes 20 cents out of tune (still heard, tuning reported) */
let P2=0,T2=0;const t2=(...a)=>{T2++;if(run(...a))P2++};
for(const [n,k,ms] of sets){
 t2(n+' one note 12 dB quieter','' +k,ms,ms.map((m,i)=>[m,0,i===ms.length-1?.05:.2]),-60,'all');
 t2(n+' noise -30','' +k,ms,ms.map(m=>[m,0]),-30,'all');
 t2(n+' 20c sharp','' +k,ms,ms.map(m=>[m,20]),-60,'all');
}
console.log(`harder ${P2}/${T2}`);
/* a different chord sounding: the check must not pass */
let P3=0,T3=0;
for(const k of ['violin','cello','bass','guitar']){const ss=sets.filter(x=>x[1]===k);
 for(const a of ss)for(const b of ss){if(a===b)continue;T3++;const sr=48000,N=16384,x=new Float32Array(N);a[2].forEach(m=>tone(x,sr,m,.2,0,k));for(let i=0;i<N;i++)x[i]+=.003*gauss();
  const v=CC.verdict(CC.check(spectrum(x),sr,N,b[2],{lowMidi:LOW[k]}));if(!v.all)P3++;else console.log('FALSE PASS: played',a[0],'checked',b[0])}}
console.log(`other chord rejected ${P3}/${T3}`);

/* the case from the browser test: G2+G3 sounding while G3+D4 is written */
{const sr=48000,N=16384,x=new Float32Array(N);[43,55].forEach(m=>tone(x,sr,m,.2,0,'cello'));const v=CC.verdict(CC.check(spectrum(x),sr,N,[55,62],{lowMidi:36}));console.log('G2+G3 for G3+D4:',v.all?'FALSE PASS':'rejected (foreign '+v.foreign+')')}
