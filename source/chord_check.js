/* ---------- Chord and double-stop check (score-informed polyphonic detection) ----------
   The monophonic detector hears one pitch. For chords and double stops the app already knows which notes should
   sound, so it checks each one in a long FFT: a note counts as heard when several of its harmonics stand out from the
   spectrum around them. Harmonics that coincide with a harmonic of another chord note are not used as evidence, so a
   fifth or a sixth is told apart cleanly. A note an exact octave (or twelfth, double octave...) above another chord
   note has no harmonics of its own, so it can't be heard separately: it is reported as 'shared' and follows the lower note.
   Input: dB magnitudes (AnalyserNode.getFloatFrequencyData), sample rate, FFT size, MIDI notes. */
const ChordCheck=(()=>{
 const hz=m=>440*Math.pow(2,(m-69)/12);
 function check(db,sr,N,ms,opt){
  opt=opt||{};const tol=opt.tolCents||40,need=opt.need||2,prom=opt.promDb||10,H=opt.harmonics||8,bw=sr/N;
  let gmax=-Infinity;for(let i=1;i<db.length;i++)if(db[i]>gmax)gmax=db[i];
  const floor=gmax-(opt.rangeDb||55);
  const notes=[...new Set(ms)].sort((a,b)=>a-b);
  /* does frequency f coincide with a harmonic of another chord note? */
  const shared=(f,self)=>notes.some(o=>{if(o===self)return false;const f0=hz(o),k=Math.round(f/f0);return k>=1&&k<=H*2&&Math.abs(1200*Math.log2(f/(k*f0)))<tol*1.2});
  const peakAt=(f,tol)=>{
   const lo=Math.max(1,Math.floor(f*Math.pow(2,-tol/1200)/bw)),hi=Math.min(db.length-2,Math.ceil(f*Math.pow(2,tol/1200)/bw));
   let bi=-1,bv=-Infinity;for(let i=lo;i<=Math.max(lo,hi);i++)if(db[i]>bv){bv=db[i];bi=i}
   if(bi<1)return null;
   /* must be a local maximum, and stand out from the spectrum within a semitone either side */
   if(db[bi]<db[bi-1]||db[bi]<db[bi+1])return null;
   const sp=Math.max(4,Math.ceil(f*.06/bw)),a=Math.max(1,bi-sp),b=Math.min(db.length-1,bi+sp),ar=[]; /* a semitone either side, at least 8 bins */
   for(let i=a;i<=b;i++)if(Math.abs(i-bi)>2)ar.push(db[i]);
   ar.sort((x,y)=>x-y);const med=ar.length?ar[ar.length>>1]:-Infinity;
   if(bv<floor||bv-med<prom)return null;
   const y0=db[bi-1],y1=db[bi],y2=db[bi+1],d=(y0-2*y1+y2)?.5*(y0-y2)/(y0-2*y1+y2):0; /* parabolic interpolation */
   const pf=(bi+d)*bw;if(Math.abs(1200*Math.log2(pf/f))>tol)return null; /* low notes: a whole bin can be wider than the window */
   return{f:pf,db:bv,p:bv-med};
  };
  const out=notes.map(m=>{
   /* a note 1, 2 or 3 octaves, or a twelfth (+ octaves), above another chord note is made only of that note's harmonics */
   if(notes.some(o=>o<m&&[12,19,24,31,36,43,48].includes(m-o)))return{m,st:'shared'};
   const f0=hz(m);let free=0,ev=0,low=false,cents=[],w=[],has={},isFree={},off=0;
   /* first the 1st and 2nd harmonics with a wide window, which also tells how sharp or flat the note is; then the upper
      harmonics with a narrower window centred on that tuning */
   for(let h=1;h<=H;h++){let f=h*f0;if(f>sr*.45)break;if(f<(opt.minHz||30))continue;
    if(h===3&&cents.length){const c=cents.slice().sort((p,q)=>p-q);off=c[c.length>>1]}
    if(shared(f,m))continue;free++;isFree[h]=1;
    const p=peakAt(f*Math.pow(2,off/1200),h<=2?tol*1.4:tol*.6); /* wide for the first two harmonics (a note well out of tune, or wide vibrato), then narrow around the measured tuning */if(p){ev++;has[h]=1;if(h<=4)low=true;cents.push(1200*Math.log2(p.f/f));w.push(p.p)}}
   /* the even harmonics alone could belong to a note an octave or a fifth lower, so the fundamental must be there too
      (from A2 up; below that the fundamental is often weak, so the 1st or 3rd harmonic will do) */
   const odd=m>=45?(isFree[1]?!!has[1]:isFree[3]?!!has[3]:true):((isFree[1]||isFree[3])?!!(has[1]||has[3]):true);
   if(!free)return{m,st:'shared'};
   const ok=ev>=Math.min(need,free)&&low&&odd;
   let ct=null;if(cents.length){let s=0,sw=0;cents.forEach((c,i)=>{s+=c*w[i];sw+=w[i]});ct=s/sw}
   return{m,st:ok?'yes':'no',ev,free,ct};
  });
  /* a note below the chord that isn't written: its harmonics could stand in for chord notes (D4 is G2's 3rd harmonic),
     so a clear lower note (its fundamental clearly there, plus most of its 2nd–4th harmonics) means the chord isn't right */
  if(opt.lowMidi!=null){const top=notes[0]-1;
   for(let x=Math.max(opt.lowMidi-1,0);x<=top;x++){const f=hz(x);if(f<(opt.minHz||30))continue;
    const pk=[1,2,3,4].map(h=>peakAt(h*f,h<=2?tol:tol*.6));if(!pk[0]||pk.filter(Boolean).length<3)continue;
    const own=[1,2,3,4].filter((h,i)=>pk[i]&&!shared(h*f,-1)).length; /* found harmonics no chord note accounts for */
    if(own>=2||pk[0].p>=prom+12){out.foreign=x;break}}}
  return out;
 }
 /* all notes heard? 'shared' notes count when the note they sit on is heard */
 function verdict(res){const yes=res.filter(r=>r.st==='yes'),no=res.filter(r=>r.st==='no');return{all:!no.length&&yes.length>0&&res.foreign==null,yes,no,shared:res.filter(r=>r.st==='shared'),foreign:res.foreign}}
 return{check,verdict,hz};
})();
if(typeof module!=='undefined')module.exports=ChordCheck;
