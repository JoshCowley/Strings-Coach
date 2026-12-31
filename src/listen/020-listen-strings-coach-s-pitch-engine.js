/* ---------- Listen: Strings Coach's pitch engine ----------
   Built from the Scale Practice engine (pitch-assess, Oct 2026): the same YIN detector (de Cheveigné & Kawahara 2002),
   the same note segmentation with hysteresis, and the same alignment of played notes to written notes, ported to plain
   JavaScript. Added for string instruments:
   - a long spectrum (about 0.34 s) for chords and double stops: each written note is checked by its own harmonics
     (ChordCheck), and a blind multi-pitch estimate lets 'Find my note' show chords and double stops;
   - spectral-flux onsets, so a re-bowed or re-plucked note on the same pitch counts as a new note, and chords get a start time.
   Pure code with no browser dependencies: the page and the Node test program run exactly the same engine.
   Input is mono audio already decimated by 2 (about 24 kHz), with the time of the first sample on the audio clock. */
const Listen=(()=>{
 const hz=m=>440*Math.pow(2,(m-69)/12),midiOf=f=>69+12*Math.log2(f/440);

 /* ---- FFT (radix 2), Blackman window, dB magnitudes like AnalyserNode.getFloatFrequencyData ---- */
 function makeFFT(N){
  const rev=new Uint32Array(N),cs=new Float64Array(N/2),sn=new Float64Array(N/2),win=new Float64Array(N),re=new Float64Array(N),im=new Float64Array(N);
  for(let i=0,j=0;i<N;i++){rev[i]=j;let b=N>>1;while(j&b){j^=b;b>>=1}j|=b}
  for(let k=0;k<N/2;k++){cs[k]=Math.cos(-2*Math.PI*k/N);sn[k]=Math.sin(-2*Math.PI*k/N)}
  for(let i=0;i<N;i++)win[i]=.42-.5*Math.cos(2*Math.PI*i/N)+.08*Math.cos(4*Math.PI*i/N);
  /* x: N samples (oldest first). out: N/2 dB values */
  function db(x,out){
   for(let i=0;i<N;i++){re[rev[i]]=x[i]*win[i];im[rev[i]]=0}
   for(let len=2;len<=N;len<<=1){const h=len>>1,st=N/len;
    for(let i=0;i<N;i+=len)for(let k=0;k<h;k++){const c=cs[k*st],s=sn[k*st],a=i+k,b=a+h,vr=re[b]*c-im[b]*s,vi=re[b]*s+im[b]*c;re[b]=re[a]-vr;im[b]=im[a]-vi;re[a]+=vr;im[a]+=vi}}
   for(let i=0;i<N/2;i++)out[i]=20*Math.log10(Math.hypot(re[i],im[i])/N+1e-12);
   return out;
  }
  return{N,db};
 }

 /* ---- YIN, as in Scale Practice's StreamingPitchAnalyser ---- */
 function yin(x,W,tauMin,tauMax,thr,ceil,d,upMin){
  const I=W-tauMax;d[0]=1;let run=0;const r=yin.r&&yin.r.length>=tauMax+2?yin.r:(yin.r=new Float64Array(tauMax+2));
  for(let tau=1;tau<=tauMax;tau++){let s=0;for(let j=0;j<I;j++){const v=x[j]-x[j+tau];s+=v*v}r[tau]=s;run+=s;d[tau]=run>0?s*tau/run:1}
  let best=-1;
  for(let tau=tauMin;tau<=tauMax;tau++)if(d[tau]<thr){while(tau+1<=tauMax&&d[tau+1]<d[tau])tau++;best=tau;break}
  if(best<0){let mv=Infinity;for(let tau=tauMin;tau<=tauMax;tau++)if(d[tau]<mv){mv=d[tau];best=tau}if(best<0||mv>ceil)return null}
  /* octave check (pitch round 5, tested offline on 307 recorded notes + test tones): a plucked note's fundamental fades
     faster than its octave, and low strings and brass can have a weak fundamental, so the first dip under the threshold
     can sit at half (or a third of) the period. If the dip at 2-4x the lag is much deeper, the period is that longer lag.
     Then the reverse: if the dip at half (or a third of) the lag is nearly as deep, the shorter lag is the period.
     Raw differences are compared (the normalised curve is inflated at short lags), against the frame's energy. */
  let E=0;for(let j=0;j<I;j++)E+=x[j]*x[j];E=2*E||1;
  /* depth of a dip between whole-sample lags (parabola through three points) */
  const dep=k=>{if(k<=1||k>=tauMax)return r[k];const a=r[k-1],b=r[k],c=r[k+1],den=a-2*b+c;return den>0?Math.max(0,b-(a-c)*(a-c)/(8*den)):b};
  const near=c=>{const a=Math.max(tauMin,Math.floor(c*.96)),b=Math.min(tauMax,Math.ceil(c*1.04));let k=-1,v=Infinity;for(let j=a;j<=b;j++)if(r[j]<v){v=r[j];k=j}return k};
  for(let go=0;go<3;go++){let moved=false;
   /* above about E5 whole-sample lags are too coarse to compare closely, so only a far deeper dip counts there */
   const q=best<(upMin||0)?.04:.2;
   for(const m of [2,3,4]){if(best*m*.96>tauMax)continue;const k=near(best*m);if(k>0){const a=dep(best),b=dep(k);if(b<q*a&&(a-b)/E>.015){best=k;moved=true;break}}}
   if(!moved)break}
  for(const m of [2,3]){const c=best/m;if(c<tauMin)continue;const k=near(c);if(k>0&&dep(k)<=1.5*dep(best)+.01*E&&d[k]<=ceil){best=k;break}}
  /* sub-sample position from the raw difference function (the normalised one reads high notes up to 11 c sharp) */
  let t=best;if(best>1&&best<tauMax){const a=r[best-1],b=r[best],c=r[best+1],den=a-2*b+c;if(den>0){const sh=.5*(a-c)/den;if(Math.abs(sh)<=1)t=best+sh}}
  return{tau:t,clarity:Math.max(0,Math.min(1,1-d[best]))};
 }

 /* ---- the streaming engine ---- */
 function engine(o,cb){
  /* o: rate (decimated sample rate), minHz, maxHz, yinWindow, hop, gate (linear RMS), thr, ceil, specN, specHop, fluxN */
  const rate=o.rate,W=o.yinWindow||1024,hop=o.hop||256,SN=o.specN||8192,SH=o.specHop||512,FN=o.fluxN||1024;
  const RING=Math.max(SN,W,FN)*2,ring=new Float32Array(RING),yring=new Float32Array(RING);
  /* optional low-pass for the pitch path only (plucked strings: their stretched upper partials pull a period estimate sharp) */
  let lp=null;if(o.lpHz){const w0=2*Math.PI*o.lpHz/rate,al=Math.sin(w0)/(2*.7071),c=Math.cos(w0),a0=1+al;lp={b0:(1-c)/2/a0,b1:(1-c)/a0,b2:(1-c)/2/a0,a1:-2*c/a0,a2:(1-al)/a0,x1:0,x2:0,y1:0,y2:0}}let w=0,filled=0,sinceHop=0,sinceSpec=0,n=0;
  const tauMax=Math.min(Math.floor(rate/o.minHz),W>>1),tauMin=Math.max(2,Math.floor(rate/o.maxHz)),d=new Float64Array(tauMax+2);
  const xw=new Float32Array(W),xs=new Float32Array(SN),xf=new Float32Array(FN),fs=makeFFT(SN),ff=makeFFT(FN),sdb=new Float32Array(SN/2),fdb=new Float32Array(FN/2),prev=new Float32Array(FN/2);
  const fLo=Math.max(1,Math.floor(55/(rate/FN))),fHi=Math.min(FN/2-1,Math.ceil(5000/(rate/FN)));
  let t0=null,gate=o.gate||.01,thr=o.thr||.15,ceil=o.ceil||.35;const st={spec:!!o.spec};
  const copy=(dst,L,src)=>{src=src||ring;const s=(w-L+RING)%RING;for(let i=0;i<L;i++)dst[i]=src[(s+i)%RING]};
  function frame(tEnd){
   copy(xw,W,yring);let mean=0;for(let i=0;i<W;i++)mean+=xw[i];mean/=W;let e=0;for(let i=0;i<W;i++){xw[i]-=mean;e+=xw[i]*xw[i]}
   const rms=Math.sqrt(e/W),time=tEnd-W/rate/2;lastRms=rms;
   /* onset strength: rise in log-magnitude over a short window (half-wave rectified spectral flux) */
   copy(xf,FN);ff.db(xf,fdb);let flux=0;for(let i=fLo;i<=fHi;i++){const v=fdb[i]-prev[i];if(v>0&&fdb[i]>-90)flux+=v;prev[i]=fdb[i]}flux/=(fHi-fLo+1);
   if(rms<gate){cb.frame&&cb.frame({time,rms,voiced:false,f:0,clarity:0,gated:true,flux,tf:tEnd-FN/rate/2});return}
   const r=yin(xw,W,tauMin,tauMax,thr,ceil,d,Math.round(rate/660));const f=r?rate/r.tau:0,ok=r&&f>=o.minHz&&f<=o.maxHz*1.05;
   cb.frame&&cb.frame({time,rms,voiced:!!ok,f:ok?f:0,m:ok?midiOf(f):null,clarity:ok?r.clarity:0,gated:false,flux,tf:tEnd-FN/rate/2});
  }
  let lastRms=0;
  function spec(tEnd){copy(xs,SN);fs.db(xs,sdb);cb.spec&&cb.spec({time:tEnd-SN/rate/2,db:sdb,sr:rate,N:SN,loud:lastRms>=gate})}
  return{
   st,tauMin,tauMax,window:W/rate,
   set(u){if(u.gate!=null)gate=u.gate;if(u.thr!=null)thr=u.thr;if(u.spec!=null)st.spec=u.spec},
   /* x: decimated samples; tFirst: audio-clock time of x[0] */
   push(x,tFirst){
    for(let i=0;i<x.length;i++){
     ring[w]=x[i];let yv=x[i];if(lp){yv=lp.b0*x[i]+lp.b1*lp.x1+lp.b2*lp.x2-lp.a1*lp.y1-lp.a2*lp.y2;lp.x2=lp.x1;lp.x1=x[i];lp.y2=lp.y1;lp.y1=yv}yring[w]=yv;w=(w+1)%RING;filled++;sinceHop++;sinceSpec++;
     const tEnd=tFirst+(i+1)/rate;
     if(sinceHop>=hop&&filled>=W){sinceHop=0;frame(tEnd)}
     if(st.spec&&sinceSpec>=SH&&filled>=SN){sinceSpec=0;spec(tEnd)}
    }
   }
  };
 }

 /* ---- boxcar decimation by 2 (what the audio tap does), for the tests ---- */
 function decimate(x){const y=new Float32Array(x.length>>1);for(let i=0;i<y.length;i++)y[i]=(x[2*i]+x[2*i+1])/2;return y}

 /* ---- onsets: peaks in the flux curve above a moving median ---- */
 function onsets(frames,o){
  o=o||{};const k=o.k||1.6,minGap=o.minGap||.08,floor=o.floor||.6,out=[];
  for(let i=2;i<frames.length-2;i++){const v=frames[i].flux;if(v<floor||v<frames[i-1].flux||v<frames[i+1].flux)continue;
   const win=frames.slice(Math.max(0,i-30),i).map(x=>x.flux).sort((a,b)=>a-b),med=win.length?win[win.length>>1]:0;
   if(v<med*k+floor*.5)continue;const t=frames[i].tf;if(out.length&&t-out[out.length-1].t<minGap){if(v>out[out.length-1].v)out[out.length-1]={t,v};continue}out.push({t,v})}
  return out;
 }

 /* ---- 1. segment voiced frames into played notes (Scale Practice's segmentFrames, plus a split at a strong onset) ---- */
 function segment(frames,cfg,ons){
  const ev=[];let run=[],sum=0,pend=[],gap=0,oi=0,split=false;ons=ons||[];
  const close=()=>{if(run.length>=cfg.minEventFrames&&!(split&&run[run.length-1].t-run[0].t<.08)){ /* a split-off scrap under 80 ms is a release, not a note */const s=run.length>cfg.settleFrames+2?run.slice(cfg.settleFrames):run,ms=s.map(p=>p.m).sort((a,b)=>a-b),h=ms.length>>1,med=ms.length%2?ms[h]:(ms[h-1]+ms[h])/2;
   ev.push({start:run[0].t,end:run[run.length-1].t,mid:med,note:Math.round(med),n:run.length})}run=[];sum=0;split=false};
  const begin=p=>{run=p.slice();sum=p.reduce((a,b)=>a+b.m,0)};
  for(const f of frames){
   const t=f.time-(cfg.latency||0);
   while(oi<ons.length&&ons[oi].t-(cfg.latency||0)<t-.03)oi++;
   if(!f.voiced){gap++;pend=[];if(gap>cfg.maxGapFrames&&run.length)close();continue}
   gap=0;const p={t,m:f.m};
   if(!run.length){begin([p]);continue}
   /* a fresh bow stroke or pluck on the same pitch: a strong onset just before this frame starts a new note */
   if(oi<ons.length&&Math.abs(ons[oi].t-(cfg.latency||0)-t)<.03&&ons[oi].v>=(cfg.splitFlux||3.5)&&run.length>=cfg.minEventFrames*2&&t-run[0].t>.12){close();begin([p]);split=true;oi++;continue}
   const c=sum/run.length;
   if(Math.abs(p.m-c)<cfg.hyst){run.push(p);sum+=p.m;pend=[];continue}
   if(pend.length&&Math.abs(p.m-pend[0].m)>=cfg.hyst)pend=[];
   pend.push(p);if(pend.length>=cfg.minEventFrames){close();begin(pend);pend=[]}
  }
  close();return ev;
 }

 /* ---- 2. align played notes to written single notes, then grade (Scale Practice's alignAndGrade) ----
    targets: {i, m, onset, dur}; grades: ok, wrong, tune, early, late, missed */
 function alignSingle(targets,events,cfg){
  const res=[];let next=0;
  for(const T of targets){
   const before=Math.min(Math.max(cfg.search,.4*T.dur),.85*T.dur),after=Math.min(Math.max(cfg.search,.6*T.dur),.85*T.dur),from=T.onset-before,to=T.onset+after;
   let br=-1,ba=-1;
   for(let j=next;j<events.length;j++){const e=events[j];if(e.start>to)break;if(e.start<from)continue;const dd=Math.abs(e.start-T.onset);
    if(e.note===T.m&&(br<0||dd<Math.abs(events[br].start-T.onset)))br=j;
    /* a wrong note must last: a short fragment (a note's release, a slip of the bow) isn't marked as a wrong note */
    if(e.end-e.start>=Math.min(cfg.minWrong||.1,.3*T.dur)&&(ba<0||dd<Math.abs(events[ba].start-T.onset)))ba=j}
   const ch=br>=0?br:ba;
   if(ch<0){res.push({i:T.i,st:'missed'});continue}
   next=ch+1;const e=events[ch],ct=(e.mid-T.m)*100,dt=e.start-T.onset;
   const st=Math.abs(ct)>=cfg.wrong?'wrong':Math.abs(ct)>cfg.cents?'tune':dt<-cfg.time?'early':dt>cfg.time?'late':'ok';
   res.push({i:T.i,st,ct,dt:dt*1000,heard:e.note,start:e.start,end:e.end});
  }
  return res;
 }

 /* ---- chords: per-frame ChordCheck results inside the chord's own time, plus the nearest onset for timing ----
    cfr: [{t, k, res}] spectrum checks against target k; grades: ok, part (a note missing), wrong (none heard),
    foreign (an unwritten lower note), tune, early, late, missed */
 function gradeChord(T,cfr,ons,cfg,nextOnset){
  const fr=cfr.filter(x=>x.k===T.i);if(!fr.length)return{i:T.i,st:'missed'};
  const notes=[...new Set(T.ms)],miss=[],cts=[];
  for(const m of notes){const rr=fr.map(x=>x.res.find(y=>y.m===m)).filter(Boolean),yes=rr.filter(y=>y.st!=='no');
   if(yes.length<fr.length*(cfg.chordShare||.33))miss.push(m);else{const a=yes.map(y=>y.ct).filter(c=>c!=null).sort((p,q)=>p-q);if(a.length)cts.push({m,c:a[a.length>>1]})}}
  const heard=notes.length-miss.length;
  if(!heard)return{i:T.i,st:fr.some(x=>x.res.some(y=>y.st!=='no'))?'part':'wrong',miss};
  const fg=fr.filter(x=>x.res.foreign!=null);
  if(!miss.length&&fg.length>fr.length*.5){const f=fg.map(x=>x.res.foreign).sort((a,b)=>a-b);return{i:T.i,st:'foreign',foreign:f[f.length>>1]}}
  if(miss.length)return{i:T.i,st:'part',miss};
  /* timing: the onset nearest the written start, inside the search window */
  const before=Math.min(Math.max(cfg.search,.4*T.dur),.85*T.dur),after=Math.min(Math.max(cfg.search,.6*T.dur),.85*T.dur);
  let on=null,ov=0;for(const o of ons){const t=o.t-(cfg.latency||0);if(t<T.onset-before||t>T.onset+after)continue;if(o.v>ov){ov=o.v;on=t}} /* the strongest attack near the written start */
  const w=cts.reduce((a,b)=>Math.abs(b.c)>Math.abs(a?a.c:0)?b:a,null),ct=w?w.c:0,dt=on==null?null:on-T.onset;
  const st=Math.abs(ct)>cfg.cents?'tune':dt==null?'ok':dt<-cfg.time?'early':dt>cfg.time?'late':'ok';
  return{i:T.i,st,ct,tn:w?w.m:null,dt:dt==null?null:dt*1000};
 }

 /* ---- blind multi-pitch (for Find my note): iterative harmonic-sum estimation with cancellation (after Klapuri 2006),
    every note found is then confirmed with ChordCheck so subharmonics and stray partials are dropped ---- */
 function multiPitch(db,sr,N,o){
  const lo=o.lo,hi=o.hi,maxN=o.max||2,bw=sr/N,L=new Float32Array(db.length);let gmax=-Infinity;
  for(let i=0;i<db.length;i++){L[i]=Math.pow(10,db[i]/20);if(db[i]>gmax)gmax=db[i]}
  if(gmax<(o.minDb||-75))return[];
  const sal=(m)=>{const f0=hz(m);let s=0;for(let h=1;h<=12;h++){const f=h*f0;if(f>sr*.45)break;const a=Math.max(1,Math.floor(f*.985/bw)),b=Math.min(L.length-1,Math.ceil(f*1.015/bw));let pk=0;for(let i=a;i<=b;i++)if(L[i]>pk)pk=L[i];s+=pk*(f0+27)/(h*f0+320)}return s};
  const kill=(m)=>{const f0=hz(m);for(let h=1;h<=16;h++){const f=h*f0;if(f>sr*.45)break;const a=Math.max(1,Math.floor(f*.98/bw)),b=Math.min(L.length-1,Math.ceil(f*1.02/bw));for(let i=a;i<=b;i++)L[i]*=.08}};
  const found=[];let first=0;
  for(let n=0;n<maxN+2;n++){let bm=-1,bs=0;for(let m=lo;m<=hi;m++){if(found.includes(m))continue;const s=sal(m);if(s>bs){bs=s;bm=m}}
   if(bm<0)break;if(!n)first=bs;else if(bs<first*(o.rel||.2))break;found.push(bm);kill(bm)}
  if(!found.length)return[];
  /* confirm: each note must pass ChordCheck alongside the others; keep the strongest consistent set */
  let set=found.slice().sort((a,b)=>a-b);
  for(let it=0;it<4&&set.length;it++){const r=ChordCheck.check(db,sr,N,set,{minHz:o.minHz,lowMidi:null});const bad=r.filter(x=>x.st==='no').map(x=>x.m);if(!bad.length)break;set=set.filter(m=>!bad.includes(m))}
  /* an octave pair sounds like its lower note with strong even harmonics: when the note an octave below is really there
     (its own odd harmonics), report that one; then drop octave and twelfth copies of a lower note */
  const fund=f=>{const i=Math.round(f/bw);if(i<2||i>=db.length-2)return false;let bi=i;for(let j=i-1;j<=i+1;j++)if(db[j]>db[bi])bi=j;if(db[bi]<db[bi-1]||db[bi]<db[bi+1])return false;
   let s=0,c=0;for(let j=bi-12;j<=bi+12;j++)if(j>0&&j<db.length&&Math.abs(j-bi)>3){s+=db[j];c++}return db[bi]-s/c>=12}; /* a clear peak at the note's own fundamental */
  set=set.map(m=>{for(const d of [12,24]){const x=m-d;if(x<lo)break;if(fund(hz(x))&&ChordCheck.check(db,sr,N,[x],{minHz:o.minHz})[0].st==='yes')return x}return m});
  set=[...new Set(set)].sort((a,b)=>a-b);
  set=set.filter(m=>!set.some(x=>x<m&&[12,19,24,31,36].includes(m-x)));
  return set.slice(0,maxN);
 }

 return{hz,midiOf,makeFFT,engine,decimate,onsets,segment,alignSingle,gradeChord,multiPitch};
})();

