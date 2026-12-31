/* ---------- Violin course ----------
   Violin strings sit an octave and a fifth above the cello's (cello C G D A → violin G D A E), so each cello exercise
   moved up that interval keeps the same strings and finger layout in a key a fifth higher. Spellings are worked out
   again by degree (a fifth up = four letter names), and key names in titles move with them. */
const V5=19;
const tpName=t=>t.replace(/\b([A-G])([♯♭]?)(?=[\s,:;.)\-–]|$)/g,(m0,l,a)=>{const li=(LET.indexOf(l)+4)%7,nl=LET[li],nat=NAT[LET.indexOf(l)]+(a==='♯'?1:a==='♭'?-1:0)+7,
  d=((nat%12)-NAT[li]+12)%12,alt=d>6?d-12:d;return nl+(alt>0?'♯'.repeat(alt):'♭'.repeat(-alt))});
function shiftTo3(st){
 if(!st||st.k!=='notes'||!/^First shift: 1st to [34](rd|th) position/.test(st.t||'')||!st.seq||!st.seq.length)return st;
 const open=st.seq[0][0]-2,b=st.seq[0][1],seq=[];[[2,[0,2,3]],[5,[0,2,4]]].forEach(([p,pat])=>{const up=pat.map(x=>open+p+x);up.concat(up.slice(0,-1).reverse()).forEach(m=>seq.push([m,b,null]))});seq.push([open+2,2,null]);
 const NM={76:['F♯','A','A, B and C♯'],69:['B','D','D, E and F♯']}[open];
 return Object.assign({},st,{seq,chrom:0,fx:['0|1','0|2','0|3','0|2','0|1','0|1','0|2','0|3','0|2','0|1','0|1'],f:NM?'Slide on the 1st finger from '+NM[0]+' up to '+NM[1]+', light and quick; then play '+NM[2]+' in 3rd position.':st.f});
}
function toViolin(st){
 const o=Object.assign({},st,{t:st.t?tpName(st.t):st.t,f:tpName(st.f||'')});
 if(st.k==='scale'){o.pc=(st.pc+7)%12;if(st.root!=null)o.root=st.root+V5}
 else{o.fifths=(st.fifths||0)+1;if(o.fifths>6)o.fifths-=12;
  o.seq=st.seq.map(([m,b,sp,x])=>[m+V5,b,sp?degName(m+V5,LET.indexOf(sp.step)+4):null,x]);}
 return o;
}
PATHS.violin={};for(const g of GRADE_KEYS)PATHS.violin[g]=PATHS.cello[g].map(toViolin).map(shiftTo3);
/* violin fingering words replace the cello's thumb-position language */
for(const g of GRADE_KEYS)PATHS.violin[g].forEach(st=>{st.f=st.f.replace(/thumb position/gi,'high positions').replace(/the thumb lies across the string at the harmonic; fingers 1-2-3 above it\./i,'Shift up to the octave harmonic; keep the hand frame the same shape.').replace(/Thumb on the harmonic, then on the [^.]*\./i,'High positions on the E string: the thumb moves under the neck towards the body.');
 st.t=st.t?st.t.replace(/Into thumb position/g,'Into the high positions').replace(/thumb position/gi,'high positions'):st.t;
 /* cello position numbers become the violin's: cello 4th position ≈ violin 3rd */
 const pos=x=>x.replace(/1st to 4th position/g,'1st to 3rd position').replace(/1st–2nd–3rd–4th/g,'1st–2nd–3rd').replace(/4th–7th positions/g,'3rd–5th positions').replace(/Fourth position on every string/g,'Third position on every string').replace(/Second and fourth positions/g,'Second and third positions');
 if(st.t)st.t=pos(st.t);st.f=pos(st.f);if(st.t)st.t=st.t[0].toUpperCase()+st.t.slice(1);
 /* anything that would run off the top of the violin fingerboard comes down an octave */
 if(st.seq&&Math.max(...st.seq.map(x=>x[0]))>95)st.seq=st.seq.map(([m,b,sp,x])=>[m-12,b,sp,x]);});

