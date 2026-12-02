/* ---------- Violin course ----------
   Violin strings sit an octave and a fifth above the cello's (cello C G D A → violin G D A E), so each cello exercise
   moved up that interval keeps the same strings and finger layout in a key a fifth higher. Spellings are worked out
   again by degree (a fifth up = four letter names), and key names in titles move with them. */
const V5=19;
const tpName=t=>t.replace(/\b([A-G])([♯♭]?)(?=[\s,:;.)\-–]|$)/g,(m0,l,a)=>{const li=(LET.indexOf(l)+4)%7,nl=LET[li],nat=NAT[LET.indexOf(l)]+(a==='♯'?1:a==='♭'?-1:0)+7,
  d=((nat%12)-NAT[li]+12)%12,alt=d>6?d-12:d;return nl+(alt>0?'♯'.repeat(alt):'♭'.repeat(-alt))});
function toViolin(st){
 const o=Object.assign({},st,{t:st.t?tpName(st.t):st.t,f:tpName(st.f||'')});
 if(st.k==='scale'){o.pc=(st.pc+7)%12;if(st.root!=null)o.root=st.root+V5}
 else{o.fifths=(st.fifths||0)+1;if(o.fifths>6)o.fifths-=12;
  o.seq=st.seq.map(([m,b,sp,x])=>[m+V5,b,sp?degName(m+V5,LET.indexOf(sp.step)+4):null,x]);}
 return o;
}
PATHS.violin={};for(const g of GRADE_KEYS)PATHS.violin[g]=PATHS.cello[g].map(toViolin);
/* violin fingering words replace the cello's thumb-position language */
for(const g of GRADE_KEYS)PATHS.violin[g].forEach(st=>{st.f=st.f.replace(/thumb position/gi,'high positions').replace(/the thumb lies across the string at the harmonic; fingers 1-2-3 above it\./i,'Shift up to the octave harmonic; keep the hand frame the same shape.').replace(/Thumb on the harmonic, then on the [^.]*\./i,'High positions on the E string: the thumb moves under the neck towards the body.');
 st.t=st.t?st.t.replace(/thumb position/gi,'high positions').replace(/Thumb position/g,'High positions').replace(/Into thumb position/g,'Into the high positions'):st.t});
