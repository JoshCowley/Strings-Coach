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

module.exports={spectrum,tone,gauss,rnd};
