/* ---------- ToneCheck: tone and phrasing measures from a recorded take ----------
   Input: the take's mono samples (the engine's half-rate audio, about 24 kHz), its sample rate, and one window per
   written note: {i, f0 (Hz), start, end, slot} in seconds from the first sample (start/end: where the note sounds,
   slot: until the next note starts). Pure code: the page and the Node tests run the same functions.
   Every measure is a guide, not a grade. The thresholds were set on synthetic test tones and still need checking
   against real recordings of students; they are kept together in TH so they can be tuned in one place.
   Per note:
     db       mean loudness of the sustained part (dBFS)
     shape    'swell' (grows), 'fade' (dies away), 'arch' (grows then fades), 'even'
     art      'legato' (sounds through its slot), 'detached', 'short'
     H        harmonicity: share of the energy that sits on the note's harmonics (1 = pure pitched tone, low = hiss/noise)
     R        richness: upper harmonics against the fundamental, in dB
     flags    noisy  (the first ~60 ms is much noisier than the middle: a scratchy or slow-speaking start)
              unsteady (the loudness wavers through the sustain: uneven bow speed or weight)
              thin   (few upper harmonics for this player, or an airy, noisy tone) */
const ToneCheck=(()=>{
 const TH={attackS:.06,noisyDb:8,noisyFloor:-30,steadyDb:.6,steadyMinS:.35,shapeDb:2,thinRel:-7,thinH:.42,sound:20,legato:.85,detached:.55};
 const ffts={};
 function fftOf(N){if(!ffts[N])ffts[N]=(typeof Listen!=='undefined'?Listen:require('./listen.js')).makeFFT(N);return ffts[N]}
 /* loudness envelope: RMS in hops of about 10 ms, in dB */
 function envelope(x,sr,a,b,hop){
  hop=hop||Math.round(sr*.01);const i0=Math.max(0,Math.floor(a*sr)),i1=Math.min(x.length,Math.floor(b*sr)),out=[];
  for(let i=i0;i+hop<=i1;i+=hop){let s=0;for(let k=i;k<i+hop;k++)s+=x[k]*x[k];out.push(10*Math.log10(s/hop+1e-12))}
  return out;
 }
 /* power spectrum of the segment starting at t (seconds), N samples */
 function spec(x,sr,t,N){
  const F=fftOf(N),i0=Math.max(0,Math.min(x.length-N,Math.floor(t*sr)));if(i0<0)return null;
  const seg=new Float64Array(N);for(let k=0;k<N;k++)seg[k]=x[i0+k]||0;
  const db=F.db(seg,new Float64Array(N/2)),p=new Float64Array(N/2);for(let k=0;k<N/2;k++)p[k]=Math.pow(10,db[k]/10);return p;
 }
 /* harmonicity and richness of a power spectrum at fundamental f0 */
 function harm(p,sr,N,f0){
  if(!p||!f0)return{H:null,R:null};
  const bin=sr/N,top=Math.min(sr/2*.95,8000);let tot=0,hs=0,h1=0,hu=0;
  for(let k=Math.max(1,Math.floor(f0*.8/bin));k<p.length&&k*bin<=top;k++)tot+=p[k];
  for(let h=1;h*f0<=top;h++){const c=h*f0/bin,w=Math.max(3.5,c*.03);let s=0;for(let k=Math.max(1,Math.floor(c-w));k<=Math.ceil(c+w)&&k<p.length;k++)s+=p[k];hs+=s;if(h===1)h1=s;else hu+=s}
  /* noise spread evenly would still put a share fb of its energy on the harmonic bins: count only what is above that */
  let nb=0,nt=0;for(let k=Math.max(1,Math.floor(f0*.8/bin));k<p.length&&k*bin<=top;k++){nt++;for(let h=1;h*f0<=top;h++){const c=h*f0/bin,w=Math.max(3.5,c*.03);if(k>=Math.floor(c-w)&&k<=Math.ceil(c+w)){nb++;break}}}
  const fb=nt?nb/nt:0,H=tot>0&&fb<.9?Math.max(0,(Math.min(1,hs/tot)-fb)/(1-fb)):null;
  return{H,R:h1>0?10*Math.log10((hu+1e-15)/h1):null};
 }
 /* share of the energy high up (3–8 kHz), in dB: bow noise and scratch live here, far above most notes' strong harmonics */
 function hf(p,sr,N,f0){if(!p)return null;const bin=sr/N,lo=Math.max(1,Math.floor((f0||60)*.8/bin));let t=0,h=0;for(let k=lo;k<p.length&&k*bin<=8000;k++){t+=p[k];if(k*bin>=3000)h+=p[k]}return t>0?10*Math.log10(h/t+1e-12):null}
 const mean=a=>a.reduce((s,v)=>s+v,0)/Math.max(1,a.length);
 const median=a=>{if(!a.length)return null;const b=a.slice().sort((p,q)=>p-q);return b[b.length>>1]};
 /* spread left after taking out the note's overall direction (a straight line; on long notes a parabola, so a planned swell, fade or arch isn't counted as wavering) */
 function detrendStd(a,quad){const n=a.length;if(n<4)return 0;if(!quad){const xm=(n-1)/2,ym=mean(a);let sxy=0,sxx=0;for(let i=0;i<n;i++){sxy+=(i-xm)*(a[i]-ym);sxx+=(i-xm)*(i-xm)}const k=sxy/sxx;let s=0;for(let i=0;i<n;i++){const r=a[i]-(ym+k*(i-xm));s+=r*r}return Math.sqrt(s/n)}const X=a.map((_,i)=>2*i/(n-1)-1);
  let s0=n,s1=0,s2=0,s3=0,s4=0,t0=0,t1=0,t2=0;for(let i=0;i<n;i++){const x=X[i],y=a[i];s1+=x;s2+=x*x;s3+=x*x*x;s4+=x*x*x*x;t0+=y;t1+=x*y;t2+=x*x*y}
  const M=[[s0,s1,s2,t0],[s1,s2,s3,t1],[s2,s3,s4,t2]];
  for(let c=0;c<3;c++){let p=c;for(let r=c+1;r<3;r++)if(Math.abs(M[r][c])>Math.abs(M[p][c]))p=r;[M[c],M[p]]=[M[p],M[c]];if(Math.abs(M[c][c])<1e-12)return 0;
   for(let r=0;r<3;r++)if(r!==c){const f=M[r][c]/M[c][c];for(let k=c;k<4;k++)M[r][k]-=f*M[c][k]}}
  const b=[M[0][3]/M[0][0],M[1][3]/M[1][1],M[2][3]/M[2][2]];let s=0;for(let i=0;i<n;i++){const r=a[i]-(b[0]+b[1]*X[i]+b[2]*X[i]*X[i]);s+=r*r}return Math.sqrt(s/n)}
 const smooth=(a,w)=>a.map((_,i)=>{let s=0,n=0;for(let k=Math.max(0,i-w);k<=Math.min(a.length-1,i+w);k++){s+=a[k];n++}return s/n});

 function note(x,sr,w){
  const o={i:w.i,start:w.start,end:w.end,slot:w.slot,flags:[]};
  const slotEnd=w.start+Math.max(w.slot||0,w.end-w.start),E=envelope(x,sr,w.start,slotEnd);
  if(E.length<3){o.silent=true;return o}
  const peak=Math.max(...E),hop=.01;
  /* how much of the slot actually sounds */
  const on=E.map(v=>v>peak-TH.sound);let last=on.lastIndexOf(true);o.sound=(last+1)/E.length;
  o.art=o.sound>=TH.legato?'legato':o.sound>=TH.detached?'detached':'short';
  let sus=E.slice(Math.min(E.length-1,Math.round(TH.attackS/hop)),last+1);if(sus.length<3)sus=E.slice(0,last+1);
  /* the sustain: leave out the release at the end (where the sound falls well below the note's own middle level) */
  const md0=median(sus);{let best=[0,0],a=-1;for(let k=0;k<=sus.length;k++){const up=k<sus.length&&sus[k]>md0-9;if(up&&a<0)a=k;if(!up&&a>=0){if(k-a>best[1]-best[0])best=[a,k];a=-1}}if(best[1]-best[0]>=3)sus=sus.slice(best[0],best[1])} /* the longest unbroken stretch of sound: a re-bowed repeat or a gap isn't part of the sustain */
  const md=median(sus),S=sus.slice();for(let k=0;k<6&&S.length>3&&S[S.length-1]<md-3;k++)S.pop();for(let k=0;k<3&&S.length>3&&S[0]<md-3;k++)S.shift(); /* only the last 60 ms and first 30 ms: a planned fade or swell stays */
  o.db=mean(S);o.peak=peak;const dur=(last+1)*hop;
  /* shape: first third against last third of the sounding part (and the middle, for an arch) */
  const t3=Math.max(1,Math.floor(S.length/3)),a=mean(S.slice(0,t3)),m=mean(S.slice(t3,S.length-t3)),z=mean(S.slice(S.length-t3));
  o.shapeDb=z-a;o.shape=dur<.2?'even':(m-a>TH.shapeDb*.75&&m-z>TH.shapeDb*.75)?'arch':(z-a>TH.shapeDb?'swell':(a-z>TH.shapeDb?'fade':'even'));
  /* steadiness through the middle of a long enough note */
  if(dur>=TH.steadyMinS){const mid=smooth(S,9).slice(Math.floor(S.length*.15),Math.ceil(S.length*.85)); /* a 190 ms average: smooths out vibrato (5–6 Hz) but keeps slower wavering of the bow */o.wobble=detrendStd(mid,dur>=1.2);if(o.wobble>TH.steadyDb&&o.shape!=='arch')o.flags.push('unsteady')}
  /* tone: spectrum of the middle against the start */
  const N=w.f0&&w.f0<70?4096:2048,len=N/sr;
  const tm=w.start+Math.max(TH.attackS,(dur-len)/2),pm=dur>=len*.9?spec(x,sr,tm,N):spec(x,sr,w.start+Math.min(TH.attackS,dur/3),Math.min(N,1024));
  const hm=harm(pm,sr,pm?pm.length*2:N,w.f0);o.H=hm.H;o.R=hm.R;
  /* the start: the noisiest 43 ms window from just before the written or heard start (whichever is first) to just after it */
  const Na=1024,a0=w.att!=null?Math.min(w.att,w.start):w.start-.03;let hA=null;for(let ta=Math.max(0,a0);ta<=w.start+.03;ta+=.02){const i0=Math.floor(ta*sr);let e=0;for(let k=i0;k<i0+Na&&k<x.length;k++)e+=x[k]*x[k];if(10*Math.log10(e/Na+1e-12)<o.db-15)continue; /* a gap or the room, not the note */
   const v=hf(spec(x,sr,ta,Na),sr,Na,w.f0);if(v!=null&&(hA==null||v>hA))hA=v}
  o.hfA=hA;o.hfM=hf(pm,sr,pm?pm.length*2:N,w.f0);o.dur=dur;
  o.env=E.filter((_,k)=>k%2===0).map(v=>Math.round(v*10)/10); /* about 20 ms per point, for drawing */
  return o;
 }
 /* the whole take: every note, then the comparisons that need the take as a whole (thin is relative to this player) */
 function take(x,sr,wins){
  const ns=wins.map(w=>note(x,sr,w)),Rs=ns.filter(n=>n.R!=null&&!n.silent).map(n=>n.R),Rmed=median(Rs);
  const hm=median(ns.filter(n=>n.hfM!=null&&!n.silent).map(n=>n.hfM));
  for(const n of ns){if(n.silent||n.hfA==null||n.hfM==null||n.dur<.12)continue;const pv=ns[ns.indexOf(n)-1],ref=Math.max(n.hfM,hm==null?n.hfM:hm,pv&&!pv.silent&&pv.hfM!=null?pv.hfM:-99); /* the previous note's tail may sit in the window */if(n.hfA-ref>=TH.noisyDb&&n.hfA>TH.noisyFloor)n.flags.unshift('noisy')}
  for(const n of ns){if(n.silent)continue;if((n.R!=null&&Rmed!=null&&Rs.length>=4&&n.R-Rmed<TH.thinRel)||(n.H!=null&&n.H<TH.thinH))n.flags.push('thin')}
  const dbs=ns.filter(n=>!n.silent).map(n=>n.db).sort((a,b)=>a-b),q=p=>dbs.length?dbs[Math.min(dbs.length-1,Math.floor(p*(dbs.length-1)))]:null;
  const top=q(.95);for(const n of ns)if(!n.silent)n.rel=n.db-top; /* loudness against this take's loudest notes */
  const sum={notes:ns.length,heard:dbs.length,range:dbs.length?q(.95)-q(.05):null,H:median(ns.filter(n=>n.H!=null).map(n=>n.H)),R:Rmed,
   wobble:median(ns.filter(n=>n.wobble!=null).map(n=>n.wobble)),
   flags:{noisy:ns.filter(n=>n.flags.includes('noisy')).length,unsteady:ns.filter(n=>n.flags.includes('unsteady')).length,thin:ns.filter(n=>n.flags.includes('thin')).length},
   art:{legato:ns.filter(n=>n.art==='legato').length,detached:ns.filter(n=>n.art==='detached').length,short:ns.filter(n=>n.art==='short').length},
   shape:{swell:ns.filter(n=>n.shape==='swell').length,fade:ns.filter(n=>n.shape==='fade').length,arch:ns.filter(n=>n.shape==='arch').length,even:ns.filter(n=>n.shape==='even').length}};
  return{notes:ns,sum};
 }
 /* written dynamics against what was played: each marking's notes should sit above or below the next marking's,
    and a hairpin's last notes should be louder (crescendo) or softer (diminuendo) than its first */
 const LEVEL={ppp:0,pp:1,p:2,mp:3,mf:4,f:5,ff:6,fff:7,sf:5,sfz:5,fp:2};
 function dynamics(notes,marks,qOf){
  const out=[];if(!marks||!marks.length)return out;
  const lv=marks.filter(m=>m.k==='dyn'&&LEVEL[m.v]!=null).sort((a,b)=>a.q-b.q);
  const groups=lv.map((m,j)=>{const q1=j+1<lv.length?lv[j+1].q:1e9;return{m,ns:notes.filter(n=>!n.silent&&qOf(n.i)>=m.q-1e-6&&qOf(n.i)<q1-1e-6)}}).filter(g=>g.ns.length);
  for(let j=1;j<groups.length;j++){const A=groups[j-1],B=groups[j],dl=LEVEL[B.m.v]-LEVEL[A.m.v],dd=mean(B.ns.map(n=>n.db))-mean(A.ns.map(n=>n.db));
   if(dl===0)continue;const ok=dl>0?dd>=2:dd<=-2;out.push({k:'level',from:A.m.v,to:B.m.v,q:B.m.q,i:B.ns[0].i,ok,dd})}
  for(const h of marks.filter(m=>m.k==='wedge')){const ns=notes.filter(n=>!n.silent&&qOf(n.i)>=h.q-1e-6&&qOf(n.i)<=h.q1+1e-6);if(ns.length<2)continue;
   const k=Math.max(1,Math.floor(ns.length/3)),dd=mean(ns.slice(-k).map(n=>n.db))-mean(ns.slice(0,k).map(n=>n.db)),ok=h.v==='cresc'?dd>=2:dd<=-2;
   out.push({k:h.v,q:h.q,i:ns[0].i,i1:ns[ns.length-1].i,ok,dd})}
  return out;
 }
 return{TH,envelope,note,take,dynamics,harm,spec,LEVEL};
})();
if(typeof module!=='undefined')module.exports=ToneCheck;
