/* ===================== Harmony view (Dec 2026, interactive thread) =====================
   Learn menu › Harmony view. For the open piece: the key, every note coloured by its scale degree, a chord number
   (Roman numeral) for each bar or half bar, cadences at phrase ends, and which chord tends to come next in the coach's
   own Learning-path pieces (table NEXT, counted offline from those pieces with this same analysis).
   The chords are worked out from the notes alone (diatonic triads plus the dominant 7th, raised leading note in minor),
   so they are a guess, and the panel says so. Hear the chords / Play the tune with chords use the coach's own sounds.
   One closed function before the window.SCMain anchor; only window.SCHarmony is exposed. Storage: sc-ix-hv (settings). */
(()=>{
const H$=id=>document.getElementById(id);
const hEsc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const hC=(e,sel)=>e.target&&e.target.closest?e.target.closest(sel):null;
const hGet=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(_){return d}};
const hSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}};
/* degree colours (1..7) and chromatic grey; light-dark pairs so they read on both themes */
const DCOL=['#0f8f86','#c98a12','#3f9a3a','#8a55c4','#2f6fb3','#d2602a','#c0392b'];
document.head.insertAdjacentHTML('beforeend',`<style id="hvcss">
.hvp .hvrow{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}
.hvp .hvrow button,.hvp .hvrow select{width:auto;min-height:40px;padding:0 12px}
.hvp .hvkey{font:600 18px/1.3 Inter,system-ui,sans-serif;margin:6px 0 2px}
.hvp .hvmute{color:var(--mute);font-size:14px}
.hvp .hvleg{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}
.hvp .hvleg span{display:inline-flex;align-items:center;gap:5px;font-size:13px;border:1px solid var(--line);border-radius:14px;padding:2px 9px 2px 4px}
.hvp .hvleg i{display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;color:#fff;font:700 12px Inter,system-ui,sans-serif;font-style:normal}
.hvp .hvbars{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.hvp .hvbar{width:auto;min-width:88px;flex:0 0 auto;display:flex;flex-direction:column;align-items:stretch;gap:2px;padding:4px 6px 6px;border:1px solid var(--line);border-radius:10px;background:var(--card);text-align:left;min-height:0;cursor:pointer}
.hvp .hvbar .bn{font-size:11px;color:var(--mute)}
.hvp .hvbar .rn{font:600 17px/1.2 Spectral,Georgia,serif;display:flex;gap:10px;justify-content:space-between}
.hvp .hvbar .rn .cad{font:600 10px/1.6 Inter,system-ui,sans-serif;color:var(--mute);align-self:flex-end}
.hvp .hvbar svg{display:block;width:100%;height:42px}
.hvp .hvbar.cur{border-color:var(--acc);box-shadow:0 0 0 2px color-mix(in srgb,var(--acc) 30%,transparent)}
.hvp .hvbar.sel{background:color-mix(in srgb,var(--acc) 10%,var(--card))}
.hvp .hvbar.lit{background:color-mix(in srgb,#f2c14e 35%,var(--card))}
.hvp .hvdet{border:1px solid var(--line);border-radius:10px;padding:8px 12px;margin:8px 0}
.hvp .hvdet h3{margin:0 0 4px;font-size:16px}
.hvp .hvdet ul{margin:4px 0;padding-left:18px}
.hvp .hvnext{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0}
.hvp .hvnext span{border:1px solid var(--line);border-radius:12px;padding:2px 8px;font-size:13px}
.hvp .hvnext span b{font-family:Spectral,Georgia,serif}
${DCOL.map((c,i)=>`.hvp .d${i+1}{fill:${c};background:${c}}`).join('')}
.hvp .d0{fill:transparent;stroke:var(--mute);stroke-width:1.5}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<aside class="cpanel ixp hvp" id="hvp" hidden aria-label="Harmony view"><div class="cphead"><h2 style="margin:0;font-size:18px">Harmony view</h2><button type="button" id="hvpX" aria-label="Close Harmony view">✕</button></div><div class="cpin" id="hvpb"></div></aside>`);

/* ---------- music basics ---------- */
const LET='CDEFGAB',LPC=[0,2,4,5,7,9,11];
const MAJN={'-7':'C♭','-6':'G♭','-5':'D♭','-4':'A♭','-3':'E♭','-2':'B♭','-1':'F','0':'C','1':'G','2':'D','3':'A','4':'E','5':'B','6':'F♯','7':'C♯'};
const MINN={'-7':'A♭','-6':'E♭','-5':'B♭','-4':'F','-3':'C','-2':'G','-1':'D','0':'A','1':'E','2':'B','3':'F♯','4':'C♯','5':'G♯','6':'D♯','7':'A♯'};
const pcOfF=f=>((f*7)%12+12)%12;
/* letter index of the tonic from the key name */
const letIdx=n=>LET.indexOf(n[0]);
function spellDeg(key,deg,pc){ /* deg 0..6 from the tonic, pc the sounding pitch class */
 const li=(letIdx(key.name)+deg)%7,nat=LPC[li];let a=((pc-nat)%12+12)%12;if(a>6)a-=12;
 return LET[li]+(a>0?'♯'.repeat(a):a<0?'♭'.repeat(-a):'');
}
const MAJ=[0,2,4,5,7,9,11],NMIN=[0,2,3,5,7,8,10];
/* chords: [label, root degree 0..6, intervals from root in semitones, weight, minor-only flag] */
const CH_MAJ=[['I',0,[0,4,7],1],['ii',1,[0,3,7],.78],['iii',2,[0,3,7],.6],['IV',3,[0,4,7],.9],['V',4,[0,4,7],.95],['V7',4,[0,4,7,10],.8],['vi',5,[0,3,7],.75],['vii°',6,[0,3,6],.55]];
const CH_MIN=[['i',0,[0,3,7],1],['ii°',1,[0,3,6],.66],['III',2,[0,4,7],.62],['iv',3,[0,3,7],.88],['V',4,[0,4,7],.95],['V7',4,[0,4,7,10],.8],['v',4,[0,3,7],.5],['VI',5,[0,4,7],.72],['VII',6,[0,4,7],.6],['vii°',6,[0,3,6],.55,'raised']];
const FUNC={I:'the home chord: music comes to rest here',i:'the home chord: music comes to rest here',ii:'a lead-in chord that usually moves on to V',
 'ii°':'a lead-in chord that usually moves on to V',iii:'a softer cousin of the home chord',III:'the major chord that sounds like a bright side of the key',
 IV:'moves away from home, often heading to V or back to I',iv:'moves away from home, often heading to V or back to i',V:'tension that wants to go home to the tonic',
 V7:'the strongest pull home: the added 7th wants to fall a step',v:'a gentle minor dominant, with less pull home',vi:'a gentle surprise: the relative minor',
 VI:'a warm, open chord on the 6th degree',VII:'a major chord on the lowered 7th, common in folk and modal tunes','vii°':'a tense chord that works like V'};
/* how the chord numbers usually move in the coach's own Learning-path pieces (counted with this analysis; see header) */
const NEXT=/*@@HVNEXT@@*/{"M:I":{"V":29,"V7":29,"IV":29,"vi":6},"M:V":{"I":66,"IV":16,"V7":12},"M:IV":{"I":45,"V":34,"V7":15},"M:V7":{"I":75,"V":12,"IV":8},"M:ii":{"I":42,"V":37,"V7":11,"IV":6},"M:vi":{"ii":29,"IV":28,"I":18,"V":11},"M:iii":{"vi":48,"V":16,"V7":16,"IV":12},"M:vii°":{"I":52,"IV":30,"V":19},"m:i":{"iv":40,"V7":14,"V":14,"III":12},"m:iv":{"i":34,"V":33,"V7":16,"III":9},"m:V":{"i":78,"iv":15},"m:V7":{"i":68,"iv":11,"V":11,"III":7},"m:VI":{"V":29,"iv":24,"i":19,"VII":16},"m:III":{"i":43,"iv":20,"VII":13,"V7":11},"m:VII":{"i":34,"VI":18,"V7":16,"iv":15},"m:v":{"i":32,"iv":26,"VII":21,"V7":11},"m:ii°":{"V7":44,"i":28,"iv":11,"VI":11}};

/* ---------- key ---------- */
const KKM=[6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88],KKm=[6.33,2.68,3.52,5.38,2.6,3.53,2.54,4.75,3.98,2.69,3.34,3.17];
function corr(h,p,r){let mx=0,my=0;for(let i=0;i<12;i++){mx+=h[i];my+=p[i]}mx/=12;my/=12;let a=0,b=0,c=0;for(let i=0;i<12;i++){const x=h[(i+r)%12]-mx,y=p[i]-my;a+=x*y;b+=x*x;c+=y*y}return a/Math.sqrt(b*c||1)}
function keyOf(evs,fifths){
 const h=new Array(12).fill(0);evs.forEach(e=>e.ms.forEach(m=>h[((m%12)+12)%12]+=Math.max(.1,e.qd||e.d||.5)));
 const maj=pcOfF(fifths),min=(maj+9)%12,last=evs.length?evs[evs.length-1].ms:[],lowL=last.length?Math.min(...last):null;
 let sM=corr(h,KKM,maj),sm=corr(h,KKm,min);
 if(lowL!=null){const p=((lowL%12)+12)%12;if(p===maj)sM+=.15;if(p===min)sm+=.15}
 const first=evs.length?((Math.min(...evs[0].ms)%12)+12)%12:null;if(first===maj)sM+=.04;if(first===min)sm+=.04;
 const minor=sm>sM;return{minor,tonic:minor?min:maj,fifths,name:(minor?MINN:MAJN)[String(fifths)]||'C',scale:minor?NMIN:MAJ};
}
/* ---------- chords for one window ---------- */
function winHist(evs,a,b,M,bt){
 const h=new Array(12).fill(0);let low=null,tot=0;
 for(const e of evs){const q0=e.q,q1=e.q+(e.qd||0);if(q1<=a+1e-6||q0>=b-1e-6)continue;
  const v=Math.min(q1,b)-Math.max(q0,a);let w=v;if(Math.abs(q0-a)<1e-6)w*=1.5;else if(Math.abs(((q0-a)/bt)-Math.round((q0-a)/bt))<1e-6)w*=1.15;
  const short=(e.qd||0)<bt*.5;if(short)w*=.75;
  e.ms.forEach(m=>{h[((m%12)+12)%12]+=w;tot+=w});const lm=Math.min(...e.ms);if(e.ms.length>1&&(!low||lm<low))low=lm}
 return{h,tot,low};
}
function bestChord(W,key,bonus){
 if(W.tot<1e-6)return null;const L=key.minor?CH_MIN:CH_MAJ;let best=null;
 for(const c of L){
  const rootPc=(key.tonic+(key.minor&&c[1]===6&&c[4]==='raised'?11:key.scale[c[1]]))%12;
  let pcs=c[2].map(x=>(rootPc+x)%12);
  let s=0;for(let p=0;p<12;p++)s+=pcs.includes(p)?W.h[p]:-.6*W.h[p];
  s=s/W.tot*c[3];
  if(c[0]==='V7'&&W.h[(rootPc+10)%12]<.05*W.tot)s-=.5; /* a 7th chord only when the 7th is there */
  if(W.low!=null&&((W.low%12)+12)%12===rootPc)s+=.08;
  if(bonus&&bonus[c[0]])s+=bonus[c[0]];
  if(!best||s>best.s)best={rn:c[0],deg:c[1],root:rootPc,pcs,s};
 }
 return best;
}
function chordName(c,key){
 const third=c.pcs[1],deg=c.deg,root=spellDeg(key,deg,c.root),notes=c.pcs.map((p,i)=>spellDeg(key,(deg+[0,2,4,6][i])%7,p));
 const q=/°/.test(c.rn)?' diminished':c.pcs.length===4?'7':((third-c.root+12)%12===3?' minor':' major');
 return{name:root+q,notes};
}
/* ---------- whole piece ---------- */
function analyse(evs,M){
 if(!evs||!evs.length||!M||!M.length)return null;
 const key=keyOf(evs,M[0].fifths||0),bars=[];let prev=null;
 M.forEach((m,bi)=>{
  const bt=4/(m.bt||4)*((m.bt===8&&m.beats%3===0)?3:1),a=m.q,b=m.q+m.len,last=bi===M.length-1,pen=bi===M.length-2;
  const bonus=last?{I:.35,i:.35}:pen?{V:.1,V7:.1}:null;
  const Wb=winHist(evs,a,b,M,bt),one=bestChord(Wb,key,bonus);
  let segs=one?[{a,b,c:one}]:[];
  const beats=Math.round(m.len/bt);
  if(one&&beats>=2&&beats%2===0&&!last){const mid=a+m.len/2,W1=winHist(evs,a,mid,M,bt),W2=winHist(evs,mid,b,M,bt),c1=bestChord(W1,key),c2=bestChord(W2,key,pen?{V:.1,V7:.1}:null);
   if(c1&&c2&&c1.rn!==c2.rn){const sp=(c1.s*W1.tot+c2.s*W2.tot)/Math.max(1e-6,Wb.tot);if(sp>one.s+.18)segs=[{a,b:mid,c:c1},{a:mid,b,c:c2}]}}
  if(!segs.length&&prev)segs=[{a,b,c:prev,held:true}];
  segs.forEach(s=>{s.name=chordName(s.c,key)});
  if(segs.length)prev=segs[segs.length-1].c;
  bars.push({i:bi,q:a,len:m.len,segs});
 });
 /* cadences: at the last chord of a bar that ends a phrase (a rest or a note of 1.5 beats or more reaching the bar line), and the final bar */
 const cad=[];
 bars.forEach((B,bi)=>{if(!B.segs.length)return;const m=M[bi],bt=4/(m.bt||4)*((m.bt===8&&m.beats%3===0)?3:1),end=B.q+B.len;
  const inBar=evs.filter(e=>e.q>=B.q-1e-6&&e.q<end-1e-6),lastE=inBar[inBar.length-1],next=evs.find(e=>e.q>=end-1e-6);
  const ends=bi===bars.length-1||(lastE&&((lastE.qd||0)>=bt*1.5||lastE.q+(lastE.qd||0)<end-1e-6-bt*.4))||(next&&lastE&&next.q-(lastE.q+(lastE.qd||0))>=bt*.9);
  if(!ends)return;const segs=bars.slice(Math.max(0,bi-1),bi+1).flatMap(x=>x.segs),c=segs[segs.length-1].c.rn,p=segs.length>1?segs[segs.length-2].c.rn:null;
  const home=c==='I'||c==='i',dom=c==='V'||c==='V7';let kind=null;
  if(home&&(p==='V'||p==='V7'||p==='vii°'))kind='perfect';else if(home&&(p==='IV'||p==='iv'))kind='plagal';else if(dom)kind='half';else if(p&&(p==='V'||p==='V7')&&(c==='vi'||c==='VI'))kind='interrupted';
  if(kind){B.cad=kind;cad.push({bar:bi+1,kind,from:p,to:c})}});
 return{key,bars,cad};
}
const CADW={perfect:'Perfect cadence: V to I, the strongest ending',plagal:'Plagal cadence: IV to I, a soft "amen" ending',half:'Half cadence: the phrase stops on V, like a comma',interrupted:'Interrupted cadence: V goes to vi instead of home, a surprise'};
const CADS={perfect:'end',plagal:'amen',half:'comma',interrupted:'surprise'};
function degOf(pc,key){const d=((pc-key.tonic)%12+12)%12;let i=key.scale.indexOf(d);if(i<0&&key.minor){if(d===11)i=6;else if(d===9)i=5}return i<0?-1:i}

/* ---------- panel ---------- */
const HV=Object.assign({sel:0},hGet('sc-ix-hv',{}),{A:null,sig:'',lit:null,tm:null,playT:[]});
function sig(){return (song&&song.title||'')+'|'+(events?events.length:0)+'|'+(events&&events.length?events[events.length-1].q:0)+'|'+(inst&&inst.id)}
function ensure(){const s=sig();if(s!==HV.sig||!HV.A){HV.sig=s;HV.A=song&&song.measures?analyse(events,song.measures):null;HV.sel=0}return HV.A}
function curBar(){try{return Math.max(0,barOf(cur)-1)}catch(_){return 0}}
function barSVG(B){
 const evs=events.filter(e=>e.q<B.q+B.len-1e-6&&e.q+(e.qd||0)>B.q+1e-6);if(!evs.length)return '<svg viewBox="0 0 80 42"></svg>';
 const ms=evs.flatMap(e=>e.ms),lo=Math.min(...ms)-1,hi=Math.max(...ms)+1,sp=Math.max(6,hi-lo),A=HV.A;
 return `<svg viewBox="0 0 80 42" aria-hidden="true">`+evs.flatMap(e=>e.ms.map(m=>{const x=4+72*Math.max(0,(e.q-B.q)/B.len),w=Math.max(3,72*Math.min(e.qd||.5,B.len)/B.len-1.5),y=38-34*(m-lo)/sp,d=degOf(((m%12)+12)%12,A.key);
  return `<rect class="d${d+1}" x="${x.toFixed(1)}" y="${(y-3).toFixed(1)}" width="${w.toFixed(1)}" height="6" rx="3"/>`})).join('')+'</svg>';
}
function writtenKey(key){if(!inst||!inst.wind)return '';let f=key.fifths+(((inst.tr||0)*7)%12+12)%12;if(f>6)f-=12;if(f<-6)f+=12;const n=(key.minor?MINN:MAJN)[String(f)];return n?` (written for ${inst.name.toLowerCase()}: ${n} ${key.minor?'minor':'major'})`:''}
function legend(key){const names=key.minor?['tonic','supertonic','mediant','subdominant','dominant','submediant','leading note / 7th']:['tonic','supertonic','mediant','subdominant','dominant','submediant','leading note'];
 return `<div class="hvleg" aria-label="Scale degree colours">${names.map((n,i)=>`<span><i class="d${i+1}">${i+1}</i>${n}</span>`).join('')}<span><i class="d0" style="border:1.5px solid var(--mute)"></i>not in the key</span></div>`}
function detail(A,bi){
 const B=A.bars[bi];if(!B||!B.segs.length)return '<div class="hvdet"><p class="hvmute">No notes in this bar.</p></div>';
 const rows=B.segs.map(s=>{const nx=NEXT[(A.key.minor?'m:':'M:')+s.c.rn];const top=nx?Object.entries(nx).sort((a,b)=>b[1]-a[1]).slice(0,3):[];
  return `<li><b style="font-family:Spectral,Georgia,serif;font-size:17px">${hEsc(s.c.rn)}</b> = ${hEsc(s.name.name)} (${hEsc(s.name.notes.join(' '))})${s.held?' <span class="hvmute">(no notes: held over)</span>':''}<br><span class="hvmute">${hEsc(FUNC[s.c.rn]||'')}</span>
   ${top.length?`<div class="hvnext"><span class="hvmute" style="border:0;padding:0">In the coach’s pieces it most often goes to:</span>${top.map(([k,v])=>`<span><b>${hEsc(k)}</b> ${v}%</span>`).join('')}</div>`:''}</li>`}).join('');
 const nb=A.bars[bi+1],go=nb&&nb.segs.length?`<p class="hvmute">Here it goes on to <b style="font-family:Spectral,Georgia,serif">${hEsc(nb.segs[0].c.rn)}</b> in bar ${bi+2}.</p>`:'';
 return `<div class="hvdet"><h3>Bar ${bi+1}</h3><ul>${rows}</ul>${B.cad?`<p><b>${hEsc(CADW[B.cad])}</b></p>`:''}${go}
 <div class="hvrow"><button type="button" data-hv="hear:${bi}">▶ Hear this chord</button><button type="button" data-hv="go:${bi}">Go to bar ${bi+1}</button></div></div>`;
}
function draw(msg){
 const Bx=H$('hvpb');if(!Bx)return;const A=ensure();
 if(!A){Bx.innerHTML='<p>Open a piece first.</p>';return}
 const cb=curBar(),key=A.key;
 Bx.innerHTML=`<p class="hvkey">${hEsc(key.name)} ${key.minor?'minor':'major'}<span class="hvmute" style="font:400 14px Inter,system-ui,sans-serif">${hEsc(writtenKey(key))}</span></p>
 <p class="hvmute">Each note is coloured by its step in the key. The chord numbers are the coach’s best guess from the notes of this part alone, so treat them as a starting point to talk about.</p>
 ${legend(key)}
 <div class="hvrow"><button type="button" data-hv="chords">${HV.playT.length?'■ Stop':'▶ Hear the chords'}</button><button type="button" data-hv="both"${HV.playT.length?' disabled':''}>▶ Tune with chords</button></div>
 <div class="hvbars" role="list">${A.bars.map((B,i)=>`<button type="button" role="listitem" class="hvbar${i===cb?' cur':''}${i===HV.sel?' sel':''}${HV.lit===i?' lit':''}" data-hv="bar:${i}" aria-label="Bar ${i+1}: ${B.segs.map(s=>s.c.rn).join(' then ')||'no notes'}${B.cad?', '+B.cad+' cadence':''}"><span class="bn">Bar ${i+1}</span><span class="rn"><span>${B.segs.map(s=>hEsc(s.c.rn)).join(' &nbsp;')||'–'}</span>${B.cad?`<span class="cad">${CADS[B.cad]}</span>`:''}</span>${barSVG(B)}</button>`).join('')}</div>
 ${detail(A,HV.sel)}
 ${A.cad.length?`<div class="hvdet"><h3>Cadences</h3><ul>${A.cad.map(c=>`<li>Bar ${c.bar}: ${hEsc(CADW[c.kind])}</li>`).join('')}</ul></div>`:''}
 <div aria-live="polite">${msg?`<p>${msg}</p>`:''}</div>`;
}
function hvOpen(){const P=H$('hvp');if(P.hidden)HV.back=document.activeElement;P.hidden=false;ensure();HV.sel=curBar();draw();const x=H$('hvpX');x&&x.focus();
 clearInterval(HV.tm);HV.tm=setInterval(()=>{if(H$('hvp').hidden){clearInterval(HV.tm);return}const s=sig();if(s!==HV.sig){HV.A=null;draw();return}
  const cb=curBar(),el=H$('hvp').querySelector('.hvbar.cur');if(!el||+el.dataset.hv.split(':')[1]!==cb){H$('hvp').querySelectorAll('.hvbar.cur').forEach(x=>x.classList.remove('cur'));const n=H$('hvp').querySelector(`[data-hv="bar:${cb}"]`);if(n)n.classList.add('cur')}},250)}
function hvClose(){const P=H$('hvp');if(!P||P.hidden)return;P.hidden=true;stopPlay();clearInterval(HV.tm);try{HV.back&&HV.back.focus&&HV.back.focus()}catch(_){}}
document.addEventListener('click',e=>{if(hC(e,'#hvpX'))hvClose()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented&&H$('hvp')&&!H$('hvp').hidden){e.stopPropagation();hvClose()}});
function goBar(bi){try{const q=song.measures[bi].q,i=events.findIndex(e=>e.q>=q-1e-6);if(i>=0){if(playing)stop();setCur(i,true);off=events[i].t}}catch(_){}}
/* ---------- sound ---------- */
function stopPlay(){HV.playT.forEach(t=>clearTimeout(t));HV.playT=[];HV.lit=null}
function chordVoicing(c){ /* close position around middle C for the upper notes, root an octave or two below */
 const base=c.root+48,up=c.pcs.map(p=>{let m=p+60;while(m>67)m-=12;return m}).sort((a,b)=>a-b);return{bass:base<40?base+12:base,up}}
/* chords on a soft piano, so they never sound like the student's own instrument (a trumpet can't play chords) */
let pbus=null;function pOut(){if(!pbus||pbus.context!==ac){pbus=ac.createGain();pbus.gain.value=.45;pbus.connect(ac.destination)}return pbus}
function piano(m,t,d,v=.7){try{const f=440*Math.pow(2,(m-69)/12),g=ac.createGain(),o1=ac.createOscillator(),o2=ac.createOscillator(),g2=ac.createGain();
 o1.type='triangle';o1.frequency.value=f;o2.type='sine';o2.frequency.value=f*2;g2.gain.value=.25;const pk=.16*v,end=t+Math.max(.15,d);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(pk,t+.008);g.gain.exponentialRampToValueAtTime(pk*.35,t+.35);g.gain.setValueAtTime(pk*.35,end);g.gain.exponentialRampToValueAtTime(.0002,end+.25);
 o1.connect(g);o2.connect(g2);g2.connect(g);g.connect(pOut());o1.start(t);o2.start(t);o1.stop(end+.3);o2.stop(end+.3)}catch(_){}}
function sndChord(c,when,d,vol){try{const v=chordVoicing(c);piano(v.bass,when,d);v.up.forEach(m=>piano(m,when,d,.6))}catch(_){}}
function spq(){/* seconds per quarter note at the piece's tempo and speed */try{const e=events[events.length-1];return e&&e.q>0?(e.t/e.q)/Math.max(.25,RATE||1):.6}catch(_){return .6}}
function playAll(withTune){
 const A=ensure();if(!A)return;stopPlay();try{audio();if(ac.state==='suspended')ac.resume()}catch(_){return}
 const sq=spq(),t0=ac.currentTime+.15,ms=performance.now()+150;
 A.bars.forEach((B,i)=>{B.segs.forEach(s=>{sndChord(s.c,t0+(s.a-A.bars[0].q)*sq,Math.max(.2,(s.b-s.a)*sq*.95))});
  HV.playT.push(setTimeout(()=>{HV.lit=i;const P=H$('hvp');P.querySelectorAll('.hvbar.lit').forEach(x=>x.classList.remove('lit'));const n=P.querySelector(`[data-hv="bar:${i}"]`);if(n)n.classList.add('lit')},(B.q-A.bars[0].q)*sq*1000+150))});
 if(withTune)events.forEach(e=>{try{e.ms.forEach(m=>voice(m,t0+(e.q-A.bars[0].q)*sq,Math.max(.12,(e.qd||.5)*sq*.95)))}catch(_){}});
 const end=A.bars.reduce((x,B)=>Math.max(x,B.q+B.len),0)-A.bars[0].q;
 HV.playT.push(setTimeout(()=>{stopPlay();draw()},end*sq*1000+400));draw();
}
H$('hvp').addEventListener('click',e=>{const b=hC(e,'[data-hv]');if(!b)return;const[k,a]=b.dataset.hv.split(':');
 if(k==='bar'){HV.sel=+a;hSet('sc-ix-hv',{});draw();const n=H$('hvp').querySelector(`[data-hv="bar:${a}"]`);n&&n.focus()}
 else if(k==='go')goBar(+a);
 else if(k==='hear'){const B=HV.A&&HV.A.bars[+a];if(!B||!B.segs.length)return;try{audio();if(ac.state==='suspended')ac.resume();let t=ac.currentTime+.05;B.segs.forEach(s=>{sndChord(s.c,t,.9);t+=1})}catch(_){}}
 else if(k==='chords'){if(HV.playT.length){stopPlay();draw()}else playAll(false)}
 else if(k==='both')playAll(true);
});
H$('hvp').addEventListener('keydown',e=>{const b=hC(e,'.hvbar');if(!b)return;const i=+b.dataset.hv.split(':')[1],n=HV.A?HV.A.bars.length:0;let j=i;
 if(e.key==='ArrowRight')j=Math.min(n-1,i+1);else if(e.key==='ArrowLeft')j=Math.max(0,i-1);else return;e.preventDefault();const t=H$('hvp').querySelector(`[data-hv="bar:${j}"]`);t&&t.focus()});
(window.SCMenuQueue=window.SCMenuQueue||[]).push(['add',{menu:'Learn',id:'hv-open',label:'Harmony view…',run:hvOpen,group:'Learning tools',order:62,keywords:'harmony chords roman numerals scale degree colour key cadence analysis theory progression functional'}]);
window.SCHarmony={open:hvOpen,close:hvClose,analyse,_t:{keyOf,bestChord,winHist,chordName,spellDeg,degOf,ensure,state:HV,playAll,stopPlay,NEXT,CH_MAJ,CH_MIN}};
})();
/*@@END-HV@@*/
