/* ===================== Fingerboard explorer + Interleaved practice (Dec 2026, interactive thread) =====================
   1 Fingerboard explorer (Learn menu): a flat drawing of the instrument's strings (or, for sax and trumpet, a row of written
     notes with the fingering chart). Touch any spot to hear it and see its name, string, finger and position as the coach's
     own fingering rules give them. Shows scales, arpeggios and intervals as shapes, plays the shape, and has a short
     "Find the note" round. Drawn flat on purpose: it never moves the 3D view.
   2 Interleaved practice (Practice menu): rotates 2 to 4 passages or tasks in short timed blocks (no two blocks of the same
     passage in a row), then asks for one cold play-through of the piece the next day (Carter and Grahn 2016 on interleaved
     practice; nothing copied from any product).
   Runs inside the main script, before the window.SCMain anchor, as one closed function so nothing leaks onto window
   except window.SCFingerboard and window.SCInterleave. Everything stays on the device.
   Storage: sc-ix-fb (explorer settings and best Find-the-note time), sc-ix-ilv (passages, block settings, cold run date). */
(()=>{
const F$=id=>document.getElementById(id);
const fEsc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fGet=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(_){return d}};
const fSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}};
const fC=(e,sel)=>e.target&&e.target.closest?e.target.closest(sel):null;

document.head.insertAdjacentHTML('beforeend',`<style id="fbxcss">
.fbx .fbrow{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}
.fbx .fbrow label{display:flex;gap:6px;align-items:center;font-size:14px}
.fbx .fbrow select,.fbx .fbrow button,.fbx .fbrow input{width:auto;min-height:40px;padding:0 12px}
.fbx .fbrow input[type=number]{width:5em}
.fbx .fbboard{overflow-x:auto;border:1px solid var(--line);border-radius:10px;background:var(--bg);padding:4px 0;touch-action:pan-x}
.fbx .fbboard svg{display:block;width:100%;height:auto}.fbx .fbboard svg.wide{min-width:640px}
.fbx .fbs line.str{stroke:var(--ink);opacity:.55}.fbx .fbs line.fret{stroke:var(--ink);opacity:.25}.fbx .fbs line.nut{stroke:var(--ink);stroke-width:4;opacity:.7}
.fbx .fbs line.tape{stroke:#c08a2a;stroke-width:2;stroke-dasharray:3 3;opacity:.8}
.fbx .fbs circle.dot{fill:var(--ink);opacity:.12}
.fbx .fbs text{font:12px Inter,system-ui,sans-serif;fill:var(--ink)}.fbx .fbs text.sn{font-weight:600}.fbx .fbs text.fn{fill:var(--mute);font-size:11px}
.fbx .fbs g.sp{cursor:pointer}.fbx .fbs g.sp circle{fill:transparent;stroke:transparent;stroke-width:2}
.fbx .fbs g.sp:hover circle,.fbx .fbs g.sp:focus circle{stroke:var(--mute)}
.fbx .fbs g.sp.in circle{fill:color-mix(in srgb,#1fb3a6 34%,transparent);stroke:#1fb3a6}
.fbx .fbs g.sp.root circle{fill:#1fb3a6;stroke:#137a71}.fbx .fbs g.sp.root text{fill:#fff;font-weight:700}
.fbx .fbs g.sp.iv circle{fill:color-mix(in srgb,#d2742a 40%,transparent);stroke:#d2742a}
.fbx .fbs g.sp.same circle{stroke:#d2742a;stroke-dasharray:3 2}
.fbx .fbs g.sp.sel circle{fill:#d2742a;stroke:#9a4f14}.fbx .fbs g.sp.sel text{fill:#fff;font-weight:700}
.fbx .fbs g.sp.lit circle{fill:#f2c14e;stroke:#a8781a}.fbx .fbs g.sp.lit text{fill:#000}
.fbx .fbs g.sp text{pointer-events:none}.fbx .fbs g.sp:focus{outline:none}.fbx .fbs g.sp:focus-visible circle{stroke:var(--ink);stroke-width:3}
.fbx .fbwind{display:flex;flex-wrap:wrap;gap:6px}
.fbx .fbwind button{width:auto;min-width:54px;min-height:44px;padding:0 8px;border-radius:8px}
.fbx .fbwind button.in{background:color-mix(in srgb,#1fb3a6 30%,var(--card));border-color:#1fb3a6}
.fbx .fbwind button.root{background:#1fb3a6;color:#fff;border-color:#137a71}
.fbx .fbwind button.sel{background:#d2742a;color:#fff;border-color:#9a4f14}
.fbx .fbwind button.lit{background:#f2c14e;color:#000}
.fbx .fbnow{min-height:3.2em;margin:8px 0;font-size:15px}.fbx .fbnow b{font-size:18px}
.fbx .fbmute{color:var(--mute);font-size:14px}.fbx .fbok{color:#2e8b57;font-weight:600}.fbx .fbbad{color:#c0392b;font-weight:600}
.fbx .fbchart{display:inline-block;background:#fff;border-radius:8px;padding:4px;margin-top:6px}
.fbx ol.ilv{list-style:none;padding:0;margin:6px 0;display:grid;gap:6px}
.fbx ol.ilv li{display:flex;gap:8px;align-items:center;flex-wrap:wrap;border:1px solid var(--line);border-radius:10px;padding:6px 10px}
.fbx ol.ilv li.on{border-color:var(--acc);box-shadow:0 0 0 2px color-mix(in srgb,var(--acc) 25%,transparent)}
.fbx ol.ilv li .t{flex:1 1 180px}.fbx ol.ilv li button{width:auto;min-height:38px;padding:0 10px}
.fbx .ilbig{font:600 34px/1.2 Inter,system-ui,sans-serif;margin:6px 0}
.fbx .ilcard{border:1px solid var(--acc);border-radius:10px;padding:8px 12px;margin:8px 0}
</style>`);
const mkPanel=(id,title)=>{document.body.insertAdjacentHTML('beforeend',`<aside class="cpanel ixp fbx" id="${id}" hidden aria-label="${title}"><div class="cphead"><h2 style="margin:0;font-size:18px">${title}</h2><button type="button" id="${id}X" aria-label="Close ${title}">✕</button></div><div class="cpin" id="${id}b"></div></aside>`);return F$(id)};
let fBack=null;
function pOpen(id){const P=F$(id);if(P.hidden){fBack=document.activeElement}P.hidden=false;const b=F$(id+'X');b&&b.focus()}
function pClose(id){const P=F$(id);if(!P||P.hidden)return;P.hidden=true;if(id==='fbxp'){FB.find=null;FB.lit=null;clearTimeout(FB.playT)}try{fBack&&fBack.focus&&fBack.focus()}catch(_){}}
document.addEventListener('click',e=>{const b=fC(e,'#fbxpX,#ilvpX');if(b)pClose(b.id.slice(0,-1))});
addEventListener('keydown',e=>{if(e.key!=='Escape'||e.defaultPrevented)return;for(const id of ['fbxp','ilvp'])if(F$(id)&&!F$(id).hidden){e.stopPropagation();pClose(id);return}});

const nm=m=>{try{return wName(m)}catch(_){return String(m)}};
function play1(m,d=.9){try{audio();if(ac){if(ac.state==='suspended')ac.resume();voice(m,ac.currentTime+.04,d)}}catch(_){}}

/* ============================== 1 Fingerboard explorer ============================== */
const KEYS=[['C',0,0],['G',7,1],['D',2,2],['A',9,3],['E',4,4],['B',11,5],['F♯',6,6],['D♭',1,-5],['A♭',8,-4],['E♭',3,-3],['B♭',10,-2],['F',5,-1]];
const SHAPES={
 major:{n:'Major scale',iv:[0,2,4,5,7,9,11],min:false},
 natmin:{n:'Natural minor scale',iv:[0,2,3,5,7,8,10],min:true},
 harmin:{n:'Harmonic minor scale',iv:[0,2,3,5,7,8,11],min:true},
 melmin:{n:'Melodic minor scale (rising)',iv:[0,2,3,5,7,9,11],min:true},
 majarp:{n:'Major arpeggio',iv:[0,4,7],min:false},
 minarp:{n:'Minor arpeggio',iv:[0,3,7],min:true},
 dom7:{n:'Dominant 7th arpeggio',iv:[0,4,7,10],min:false},
 chrom:{n:'Chromatic scale',iv:[0,1,2,3,4,5,6,7,8,9,10,11],min:false},
 none:{n:'No shape',iv:[],min:false}};
const IVS={0:'none',1:'minor 2nd',2:'major 2nd',3:'minor 3rd',4:'major 3rd',5:'perfect 4th',6:'augmented 4th',7:'perfect 5th',8:'minor 6th',9:'major 6th',10:'minor 7th',11:'major 7th',12:'octave'};
const FB=Object.assign({key:0,shape:'major',label:'name',high:false,iv:0,best:{}},fGet('sc-ix-fb',{}),{sel:null,find:null,lit:null,playT:null});
const fbSave=()=>fSet('sc-ix-fb',{key:FB.key,shape:FB.shape,label:FB.label,high:FB.high,iv:FB.iv,best:FB.best});
mkPanel('fbxp','Fingerboard explorer');

const fbPc=()=>KEYS[FB.key][1];
/* key signature for spelling: a minor shape uses the major key three semitones up (its relative major) */
function fbFifths(){const S=SHAPES[FB.shape];if(!S.min)return KEYS[FB.key][2];const r=(fbPc()+3)%12;const k=KEYS.find(x=>x[1]===r);return k?k[2]:0}
/* sax and trumpet read written notes, so the key and shape are in written pitch: wr(m) is the written number of a sounding note */
const wr=m=>inst.wind?m+(inst.tr||0):m;
function fbName(m,oct=true){
 try{
  const x=inst.wind?wr(m):m,s=spell(x,fbFifths()),wm=inst.wind?x:m+(inst.wshift||0);return noteName(s)+(oct?(Math.floor((wm-(s.alt||0))/12)-1):'');
 }catch(_){return nm(m)}
}
/* the sounding name of a wind note, spelt in the concert key that matches the written key */
function concertOf(m){let f=((-(inst.tr||0)*7)%12+12)%12;if(f>6)f-=12;let k=fbFifths()+f;if(k>7)k-=12;if(k<-7)k+=12;const s=spell(m,k);return noteName(s)+(Math.floor((m-(s.alt||0))/12)-1)}
const inShape=m=>{const S=SHAPES[FB.shape];return S.iv.includes(((wr(m)-fbPc())%12+12)%12)};
const isRoot=m=>FB.shape!=='none'&&((wr(m)-fbPc())%12+12)%12===0;
function degOf(m){const S=SHAPES[FB.shape],d=((wr(m)-fbPc())%12+12)%12,i=S.iv.indexOf(d);if(i<0)return '';
 if(FB.shape==='chrom')return '';if(/arp|dom7/.test(FB.shape))return ['1','3','5','7'][i]||'';return String(i+1)}
function fbCols(){if(inst.wind)return 0;if(inst.id==='guitar')return Math.min(inst.maxOff||19,15);return FB.high?Math.min(inst.maxOff||24,24):12}
/* the coach's own fingering rules, for one note on one string (lowest position that reaches it) */
function fingOf(j,o){
 const m=inst.open[j]+o;if(o===0)return{f:'0',pos:'Open string'};
 try{const cs=cands(inst,[m],{}).filter(c=>c&&c.ss&&c.ss[0]===j&&c.fs&&c.fs[0]!=null);if(!cs.length)return null;
  /* a learner's first look: first position where it reaches, then half position, then the cheapest in the coach's rules */
  const rk=c=>{const l=posLabel(inst,c)||'';return (/^1st position$/.test(l)||l==='Position I'?0:/^Half position$/.test(l)?1:2)+(c.fr&&c.fr.v?.5:0)};
  cs.sort((a,b)=>rk(a)-rk(b)||((a.c||0)-(b.c||0))||(((a.fr&&a.fr.p)||0)-((b.fr&&b.fr.p)||0)));const c=cs[0];
  return{f:String(c.fs[0]),pos:posLabel(inst,c)};
 }catch(_){return null}
}
function strName(j){return (inst.str&&inst.str[j]||'')}
function spotWords(j,o){
 const m=inst.open[j]+o,fi=fingOf(j,o),str=strName(j);
 let w=`<b>${fEsc(fbName(m))}</b> · ${fEsc(str)} string`;
 if(inst.id==='guitar')w+=o===0?' · open':` · fret ${o}`;
 if(fi){w+=fi.f==='0'?'':` · ${fi.f==='T'?'thumb':'finger '+fEsc(fi.f)}`;if(fi.pos&&fi.f!=='0')w+=` · ${fEsc(fi.pos)}`}
 const d=degOf(m);if(d&&FB.shape!=='none')w+=` · ${/arp|dom7/.test(FB.shape)?'chord note':'scale degree'} ${d} of ${fEsc(KEYS[FB.key][0])}`;
 const other=[];inst.open.forEach((op,k)=>{const oo=m-op;if(k!==j&&oo>=0&&oo<=fbCols())other.push(strName(k))});
 if(other.length)w+=`<br><span class="fbmute">The same note is also on the ${fEsc(other.join(', '))} string${other.length>1?'s':''} (dashed rings).</span>`;
 return w;
}
function boardSVG(){
 const N=fbCols(),S=inst.open.length,cw=44,rh=34,x0=58,y0=26,W=x0+cw*(N+.6)+10,H=y0+rh*S+18,isG=inst.id==='guitar';
 const xc=o=>o===0?x0-cw*.45:x0+cw*(o-.5),yc=j=>y0+rh*j+rh/2;let g='';
 /* frets or tapes, markers, strings */
 if(isG){for(let o=1;o<=N;o++)g+=`<line class="fret" x1="${x0+cw*o}" y1="${y0+6}" x2="${x0+cw*o}" y2="${y0+rh*S-6}"/>`;
  [3,5,7,9,15].forEach(o=>{if(o<=N)g+=`<circle class="dot" cx="${x0+cw*(o-.5)}" cy="${y0+rh*S+8}" r="4"/>`});
  if(N>=12)g+=`<circle class="dot" cx="${x0+cw*11.5-6}" cy="${y0+rh*S+8}" r="4"/><circle class="dot" cx="${x0+cw*11.5+6}" cy="${y0+rh*S+8}" r="4"/>`;}
 else (inst.tapes||[]).forEach(o=>{if(o<=N)g+=`<line class="tape" x1="${x0+cw*o}" y1="${y0+4}" x2="${x0+cw*o}" y2="${y0+rh*S-4}"/>`});
 g+=`<line class="nut" x1="${x0}" y1="${y0+4}" x2="${x0}" y2="${y0+rh*S-4}"/>`;
 for(let j=0;j<S;j++)g+=`<line class="str" x1="${x0}" y1="${yc(j)}" x2="${W-6}" y2="${yc(j)}" style="stroke-width:${1+j*.35}"/><text class="sn" x="6" y="${yc(j)+4}">${fEsc(strName(j))}</text>`;
 for(let o=1;o<=N;o++)g+=`<text class="fn" x="${xc(o)}" y="${y0-8}" text-anchor="middle">${isG?o:(o%12===0?'8ve':'')}</text>`;
 g+=`<text class="fn" x="${xc(0)}" y="${y0-8}" text-anchor="middle">open</text>`;
 const selM=FB.sel?inst.open[FB.sel[0]]+FB.sel[1]:null;
 for(let j=0;j<S;j++)for(let o=0;o<=N;o++){
  const m=inst.open[j]+o,cls=['sp'];
  if(inShape(m))cls.push(isRoot(m)?'root':'in');
  if(selM!=null&&FB.iv&&(m===selM+FB.iv||m===selM-FB.iv))cls.push('iv');
  if(selM!=null&&m===selM&&!(FB.sel[0]===j&&FB.sel[1]===o))cls.push('same');
  if(FB.sel&&FB.sel[0]===j&&FB.sel[1]===o)cls.push('sel');
  if(FB.lit&&FB.lit[0]===j&&FB.lit[1]===o)cls.push('lit');
  const show=cls.length>1||FB.label==='all';let lab='';
  if(show&&FB.label!=='none'){if(FB.label==='deg')lab=degOf(m)||'';else if(FB.label==='fing'){const fi=fingOf(j,o);lab=fi?(fi.f==='T'?'T':fi.f):''}else lab=fbName(m,false)}
  g+=`<g class="${cls.join(' ')}" data-fb="${j}:${o}" tabindex="-1" role="button" aria-label="${fEsc(fbName(m))}, ${fEsc(strName(j))} string${o?(isG?', fret '+o:', '+o+' semitones up'):', open'}"><circle cx="${xc(o)}" cy="${yc(j)}" r="13"/>${lab?`<text x="${xc(o)}" y="${yc(j)+4}" text-anchor="middle">${fEsc(lab)}</text>`:''}</g>`;
 }
 return `<svg class="fbs${N>12?' wide':''}" viewBox="0 0 ${W} ${H}" role="group" aria-label="${fEsc(inst.name)} fingerboard">${g}</svg>`;
}
/* sax and trumpet: every note the coach has a fingering for, as written notes */
function windNotes(){const out=[];if(!window.windCand)return out;for(let m=40;m<=100;m++){try{if(windCand(m))out.push(m)}catch(_){}}return out}
function windStrip(){
 const ms=windNotes(),sel=FB.sel?FB.sel[1]:null;
 return `<div class="fbwind" role="group" aria-label="${fEsc(inst.name)} notes">`+ms.map(m=>{const c=[];if(inShape(m))c.push(isRoot(m)?'root':'in');if(sel===m)c.push('sel');if(FB.lit&&FB.lit[1]===m)c.push('lit');
  return `<button type="button" class="${c.join(' ')}" data-fbw="${m}" aria-label="${fEsc(fbName(m))}">${fEsc(fbName(m))}</button>`}).join('')+'</div>';
}
function windWordsFor(m){
 let w=`<b>${fEsc(fbName(m))}</b> (written)`;try{w+=` · sounds ${fEsc(concertOf(m))}`}catch(_){}
 const d=degOf(m);if(d&&FB.shape!=='none')w+=` · degree ${d} of ${fEsc(KEYS[FB.key][0])} (written key)`;
 try{const c=windCand(m),f=c&&(c.wind||c);if(f){const ch=window.windChart?windChart(f):'';w+=`<br><span class="fbmute">${fEsc(windWords(f))}</span>${ch?`<br><span class="fbchart">${ch}</span>`:''}`}}catch(_){}
 return w;
}
function fbDraw(msg){
 const B=F$('fbxpb');if(!B)return;const S=SHAPES[FB.shape],wind=!!inst.wind;
 const keyOpts=KEYS.map((k,i)=>`<option value="${i}"${i===FB.key?' selected':''}>${k[0]}</option>`).join('');
 const shOpts=Object.entries(SHAPES).map(([k,v])=>`<option value="${k}"${k===FB.shape?' selected':''}>${v.n}</option>`).join('');
 const ivOpts=Object.entries(IVS).map(([k,v])=>`<option value="${k}"${+k===FB.iv?' selected':''}>${k==='0'?'No interval':v}</option>`).join('');
 const lab=[['name','Note names'],['deg','Scale degrees'],...(wind?[]:[['fing','Finger numbers']]),['none','No labels']].map(([k,v])=>`<option value="${k}"${k===FB.label?' selected':''}>${v}</option>`).join('');
 const fd=FB.find;
 B.innerHTML=`<p class="fbmute">${wind?'Touch a note to hear it and see its fingering. Names are written notes, as on your music.':'Touch any spot to hear it and see where it sits. Fingers and positions come from the coach’s own fingering rules.'}</p>
 <div class="fbrow"><label>Key <select id="fbkey">${keyOpts}</select></label><label>Shape <select id="fbshape">${shOpts}</select></label>
 ${wind?'':`<label>From my note <select id="fbiv">${ivOpts}</select></label>`}<label>Show <select id="fblab">${lab}</select></label>
 ${!wind&&inst.id!=='guitar'?`<label><input type="checkbox" id="fbhigh"${FB.high?' checked':''}> Higher positions</label>`:''}</div>
 <div class="fbboard">${wind?windStrip():boardSVG()}</div>
 <div class="fbnow" aria-live="polite">${msg||FB.msg||(FB.sel?(wind?windWordsFor(FB.sel[1]):spotWords(FB.sel[0],FB.sel[1])):'<span class="fbmute">Nothing chosen yet.</span>')}</div>
 <div class="fbrow">${S.iv.length?`<button type="button" data-fbx="hear">▶ Hear the ${fEsc(S.n.toLowerCase())}</button>`:''}
 ${wind?'':(fd?`<button type="button" data-fbx="fstop">Stop finding</button>`:`<button type="button" data-fbx="find">Find the note</button>`)}
 ${FB.sel?'<button type="button" data-fbx="clear">Clear my note</button>':''}</div>
 ${fd?`<p class="ilcard" aria-live="polite">Find <b>${fEsc(fbName(fd.want))}</b>${fd.str!=null?` on the <b>${fEsc(strName(fd.str))}</b> string`:''}. ${fd.n+1} of 8.</p>`:''}
 ${!wind&&FB.best[inst.id]?`<p class="fbmute">Your best Find the note: ${FB.best[inst.id].toFixed(1)} s for 8.</p>`:''}`;
}
function fbOpen(){FB.sel=null;FB.find=null;FB.msg='';try{const f=keyF();const k=KEYS.findIndex(x=>x[2]===f);if(k>=0&&!fbOpen.done){FB.key=k;fbOpen.done=true}}catch(_){}pOpen('fbxp');fbDraw()}
F$('fbxp').addEventListener('change',e=>{const id=e.target.id;
 if(id==='fbkey')FB.key=+e.target.value;else if(id==='fbshape')FB.shape=e.target.value;else if(id==='fbiv')FB.iv=+e.target.value;
 else if(id==='fblab')FB.label=e.target.value;else if(id==='fbhigh'){FB.high=e.target.checked;if(FB.sel&&FB.sel[1]>fbCols())FB.sel=null}
 else return;fbSave();FB.msg='';fbDraw()});
F$('fbxp').addEventListener('click',e=>{
 const sp=fC(e,'[data-fb]'),wb=fC(e,'[data-fbw]'),b=fC(e,'[data-fbx]');
 if(sp){const[j,o]=sp.dataset.fb.split(':').map(Number);tapSpot(j,o);return}
 if(wb){const m=+wb.dataset.fbw;FB.sel=[0,m];FB.msg='';play1(m);fbDraw();return}
 if(!b)return;const k=b.dataset.fbx;
 if(k==='hear')hearShape();else if(k==='find')findStart();else if(k==='fstop'){FB.find=null;FB.msg='';fbDraw()}
 else if(k==='clear'){FB.sel=null;FB.msg='';fbDraw()}
});
/* keyboard: arrows move along the board, Enter or Space plays */
F$('fbxp').addEventListener('keydown',e=>{
 const g=fC(e,'[data-fb]');if(!g)return;let[j,o]=g.dataset.fb.split(':').map(Number);const N=fbCols();
 if(e.key==='Enter'||e.key===' '){e.preventDefault();tapSpot(j,o);return}
 if(e.key==='ArrowRight')o=Math.min(N,o+1);else if(e.key==='ArrowLeft')o=Math.max(0,o-1);else if(e.key==='ArrowDown')j=Math.min(inst.open.length-1,j+1);else if(e.key==='ArrowUp')j=Math.max(0,j-1);else return;
 e.preventDefault();const n=F$('fbxp').querySelector(`[data-fb="${j}:${o}"]`);if(n)n.focus()});
F$('fbxp').addEventListener('focusin',e=>{const s=F$('fbxp').querySelectorAll('[data-fb]');if(fC(e,'[data-fb]'))s.forEach(x=>x.setAttribute('tabindex',x===e.target?'0':'-1'))});
function tapSpot(j,o){
 const m=inst.open[j]+o;play1(m);
 if(FB.find){findTap(j,o,m);return}
 FB.sel=[j,o];FB.msg='';fbDraw();
 const n=F$('fbxp').querySelector(`[data-fb="${j}:${o}"]`);if(n){n.setAttribute('tabindex','0');n.focus()}
}
/* play the shape: from the lowest root on the board (or in the wind range), up one or two octaves and back down */
function shapePath(){
 const S=SHAPES[FB.shape];if(!S.iv.length)return[];
 if(inst.wind){const ms=windNotes();const r=ms.find(m=>isRoot(m));if(r==null)return[];
  const top=ms.filter(m=>m<=r+24&&inShape(m)&&m>=r),hi=top.filter(m=>m<=r+(ms.includes(r+24)?24:12));return hi.concat(hi.slice(0,-1).reverse()).map(m=>[0,m])}
 const N=fbCols(),spots=[];for(let j=0;j<inst.open.length;j++)for(let o=0;o<=N;o++)spots.push([j,o,inst.open[j]+o]);
 const roots=spots.filter(s=>isRoot(s[2])).sort((a,b)=>a[2]-b[2]);if(!roots.length)return[];
 const r=roots[0][2],hiM=Math.max(...spots.map(s=>s[2])),top=r+(r+24<=hiM&&inst.id!=='bass'?24:12);
 /* each pitch on the lowest string that reaches it in first position or nearest the start of the board */
 const pick=m=>{const c=spots.filter(s=>s[2]===m);c.sort((a,b)=>a[1]-b[1]);const lowish=c.filter(s=>s[1]<=7);return(lowish.length?lowish.sort((a,b)=>b[0]-a[0])[0]:c[0])};
 const up=[];for(let m=r;m<=top;m++)if(inShape(m)){const s=pick(m);if(s)up.push([s[0],s[1]])}
 return up.concat(up.slice(0,-1).reverse());
}
function hearShape(){
 clearTimeout(FB.playT);const P=shapePath();if(!P.length){fbDraw('This shape has no notes on the board in this key.');return}
 let i=0;const sp=/arp|dom7/.test(FB.shape)?420:330;
 const step=()=>{if(F$('fbxp').hidden){FB.lit=null;return}if(i>=P.length){FB.lit=null;fbDraw();return}
  const s=P[i++];FB.lit=s;play1(inst.wind?s[1]:inst.open[s[0]]+s[1],sp/1000*.95);fbDraw(`Playing the ${fEsc(SHAPES[FB.shape].n.toLowerCase())} in ${fEsc(KEYS[FB.key][0])}…`);FB.playT=setTimeout(step,sp)};
 step();
}
/* Find the note: 8 notes from the shape (or any note), sometimes on a named string; time and first-try count */
function findStart(){
 const N=fbCols(),pool=[];for(let j=0;j<inst.open.length;j++)for(let o=0;o<=N;o++){const m=inst.open[j]+o;if(FB.shape==='none'||inShape(m))pool.push([j,o,m])}
 if(!pool.length)return;FB.sel=null;FB.find={pool,n:0,ok:0,t0:performance.now(),first:true};findNext();fbDraw();
}
function findNext(){const F=FB.find,p=F.pool[Math.floor(Math.random()*F.pool.length)];F.want=p[2];F.str=Math.random()<.5?p[0]:null;F.first=true}
function findTap(j,o,m){
 const F=FB.find,okNote=m===F.want&&(F.str==null||F.str===j);
 if(okNote){if(F.first)F.ok++;F.n++;
  if(F.n>=8){const t=(performance.now()-F.t0)/1000,b=FB.best[inst.id];const nb=F.ok>=6&&(!b||t<b);if(nb){FB.best[inst.id]=t;fbSave()}
   FB.find=null;FB.sel=[j,o];fbDraw(`<span class="fbok">Done:</span> ${F.ok} of 8 found first time in ${t.toFixed(1)} s.${nb?' A new best.':F.ok<6?' Find 6 or more first time to set a best.':''}`);return}
  findNext();FB.sel=[j,o];fbDraw(`<span class="fbok">✓ ${fEsc(fbName(m))}</span>`);return}
 F.first=false;FB.sel=[j,o];
 fbDraw(m===F.want?`<span class="fbbad">That’s ${fEsc(fbName(m))}, but on the ${fEsc(strName(j))} string.</span> Find it on the ${fEsc(strName(F.str))} string.`:`<span class="fbbad">That’s ${fEsc(fbName(m))}.</span> Go ${m>F.want?'lower':'higher'}.`);
}

/* ============================== 2 Interleaved practice ============================== */
const IL=Object.assign({items:[],mins:3,rounds:2},fGet('sc-ix-ilv',{}),{run:null});
IL.items=(IL.items||[]).filter(x=>x&&(x.kind==='bars'||x.kind==='task')).slice(0,4);
IL.cold=fGet('sc-ix-ilv',{}).cold||null;
const ilSave=()=>fSet('sc-ix-ilv',{items:IL.items,mins:IL.mins,rounds:IL.rounds,cold:IL.cold});
mkPanel('ilvp','Interleaved practice');
const dayStr=d=>{const x=d||new Date();return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const piece=()=>{try{return pieceName()}catch(_){return ''}};
const nBars=()=>song&&song.measures?song.measures.length:0;
function itemText(x){return x.kind==='bars'?`Bars ${x.b0}${x.b1>x.b0?'–'+x.b1:''}${x.piece&&x.piece!==piece()?' of '+x.piece:''}`:x.text}
/* the weakest bars of the last marked play-through, in 1–4 bar passages */
function weakPassages(n){
 const M=song&&song.measures;if(!M||!PR.res||!PR.res.length)return[];const bad=new Array(M.length).fill(0);
 PR.res.forEach((r,i)=>{if(!r||!events[i])return;const w=r.st==='ok'?0:r.st==='wrong'||r.st==='missed'?2:1;if(w)bad[barOf(i)-1]+=w});
 const out=[],used=new Set();for(let k=0;k<n;k++){let best=-1,bs=0;for(let b=0;b<M.length;b++)if(!used.has(b)&&bad[b]>bs){bs=bad[b];best=b}
  if(best<0||bs<2)break;let a=best,z=best;while(z-a<1&&z+1<M.length&&!used.has(z+1)&&bad[z+1]>0)z++;while(z-a<1&&a>0&&!used.has(a-1)&&bad[a-1]>0)a--;
  for(let b=a-1;b<=z+1;b++)used.add(b);out.push({kind:'bars',b0:a+1,b1:z+1,piece:piece()})}
 return out;
}
function schedule(){
 /* round robin, never the same passage twice in a row; rounds × items blocks */
 const n=IL.items.length,out=[];for(let r=0;r<IL.rounds;r++){const ord=[...Array(n).keys()];if(r%2===1)ord.reverse();
  if(out.length&&ord[0]===out[out.length-1]){ord.push(ord.shift())}out.push(...ord)}
 return out;
}
function ilDraw(msg){
 const B=F$('ilvpb');if(!B)return;const R=IL.run,nb=nBars(),cold=IL.cold,due=cold&&cold.due<=dayStr()&&!cold.done;
 const coldHtml=cold&&!cold.done?`<div class="ilcard">${due?`<b>Cold play-through due</b> for ${fEsc(cold.piece||'your piece')}: play it once, no warming up first. That shows what has really stuck.<div class="fbrow"><button type="button" class="primary" data-il="cold">Start a marked play-through</button><button type="button" data-il="colddrop">Not this time</button></div>`:`<span class="fbmute">Cold play-through of ${fEsc(cold.piece||'this piece')} set for ${fEsc(cold.due)}. Play it then before any warm-up.</span>`}</div>`:'';
 if(R){const it=IL.items[R.ord[R.k]],nx=IL.items[R.ord[R.k+1]],left=Math.max(0,R.end-Date.now()),mm=Math.floor(left/60000),ss=Math.floor(left%60000/1000);
  B.innerHTML=`${coldHtml}<p class="fbmute">Block ${R.k+1} of ${R.ord.length}${R.paused?' · paused':''}</p><p class="ilbig" aria-live="off">${mm}:${String(ss).padStart(2,'0')}</p>
  <p style="font-size:20px;margin:4px 0"><b>${fEsc(itemText(it))}</b></p>${nx?`<p class="fbmute">Next: ${fEsc(itemText(nx))}</p>`:'<p class="fbmute">This is the last block.</p>'}
  <div class="fbrow"><button type="button" data-il="next">${nx?'Next passage now':'Finish now'}</button><button type="button" data-il="pause">${R.paused?'Carry on':'Pause'}</button><button type="button" data-il="stop">Stop</button></div>
  <div aria-live="polite">${msg?`<p>${msg}</p>`:''}</div>`;return}
 const rows=IL.items.map((x,i)=>`<li><span class="t">${fEsc(itemText(x))}</span><button type="button" data-il="up:${i}" aria-label="Move up"${i?'':' disabled'}>↑</button><button type="button" data-il="del:${i}" aria-label="Remove ${fEsc(itemText(x))}">✕</button></li>`).join('');
 const total=IL.items.length*IL.rounds*IL.mins;
 B.innerHTML=`${coldHtml}<p>Short blocks on two to four different passages, swapping often, help them stick better than one long go at each. It feels harder while you do it; that is part of why it works.</p>
 <ol class="ilv">${rows||'<li class="fbmute">No passages yet. Add 2 to 4 below.</li>'}</ol>
 ${IL.items.length<4?`<div class="fbrow">${nb?`<label>Bars <input type="number" id="ilb0" min="1" max="${nb}" value="1"> to <input type="number" id="ilb1" min="1" max="${nb}" value="${Math.min(nb,4)}"></label><button type="button" data-il="addbars">Add bars</button>`:''}
 ${PR.res&&PR.res.some(r=>r&&r.st!=='ok')?'<button type="button" data-il="addweak">Add my weakest bars</button>':''}</div>
 <div class="fbrow"><label>Other task <input type="text" id="iltask" maxlength="60" placeholder="for example, D major scale"></label><button type="button" data-il="addtask">Add task</button></div>`:''}
 <div class="fbrow"><label>Each block <select id="ilmins">${[2,3,4,5].map(n=>`<option value="${n}"${n===IL.mins?' selected':''}>${n} minutes</option>`).join('')}</select></label>
 <label>Rounds <select id="ilrounds">${[1,2,3].map(n=>`<option value="${n}"${n===IL.rounds?' selected':''}>${n}</option>`).join('')}</select></label></div>
 <div class="fbrow"><button type="button" class="primary" data-il="go"${IL.items.length>=2?'':' disabled'}>▶ Start ${IL.items.length>=2?`(${total} minutes)`:''}</button></div>
 <p class="fbmute">${IL.items.length<2?'Add at least two passages or tasks to start.':'The coach moves the cursor to each passage of this piece and gives a soft chime when it is time to swap.'}</p>
 <div aria-live="polite">${msg?`<p>${msg}</p>`:''}</div>`;
}
function ilOpen(){pOpen('ilvp');ilDraw()}
function chime(){try{audio();if(!ac)return;const t=ac.currentTime+.02,o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=880;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12,t+.01);g.gain.exponentialRampToValueAtTime(.0005,t+.9);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+1)}catch(_){}}
function goTo(x){
 if(x.kind!=='bars'||!song||!song.measures)return;if(x.piece&&x.piece!==piece())return;
 const M=song.measures,b=Math.max(0,Math.min(M.length-1,x.b0-1)),q=M[b].q;const i=events.findIndex(e=>e.q>=q-1e-6);
 if(i>=0){try{if(playing)stop();setCur(i,true);off=events[i].t}catch(_){}}
}
function ilStart(){
 const ord=schedule();if(ord.length<2)return;IL.run={ord,k:0,end:Date.now()+IL.mins*60000,paused:false,left:0,t:null};goTo(IL.items[ord[0]]);
 IL.run.t=setInterval(ilTick,250);ilDraw();
}
function ilTick(){
 const R=IL.run;if(!R)return;if(R.paused)return;
 if(Date.now()>=R.end){ilNext(true);return}
 if(!F$('ilvp').hidden){const big=F$('ilvp').querySelector('.ilbig');if(big){const left=Math.max(0,R.end-Date.now());big.textContent=Math.floor(left/60000)+':'+String(Math.floor(left%60000/1000)).padStart(2,'0')}}
}
function ilNext(byTime){
 const R=IL.run;if(!R)return;R.k++;
 if(R.k>=R.ord.length){ilFinish();return}
 R.end=Date.now()+IL.mins*60000;R.paused=false;chime();const it=IL.items[R.ord[R.k]];goTo(it);
 ilDraw(`${byTime?'Time to swap.':'Swapped.'} Now: <b>${fEsc(itemText(it))}</b>.`);
 try{prMsg(`Interleaved practice: now <b>${fEsc(itemText(it))}</b>.`)}catch(_){}
}
function ilStop(msg){const R=IL.run;if(R){clearInterval(R.t)}IL.run=null;ilDraw(msg)}
function ilFinish(){
 const R=IL.run;clearInterval(R.t);IL.run=null;chime();
 const d=new Date();d.setDate(d.getDate()+1);IL.cold={piece:piece(),set:dayStr(),due:dayStr(d),done:false};ilSave();
 ilDraw(`<span class="fbok">All ${R.ord.length} blocks done.</span> Tomorrow, play ${fEsc(piece()||'the piece')} once before warming up: this panel will offer it.`);
}
F$('ilvp').addEventListener('change',e=>{const id=e.target.id;if(id==='ilmins')IL.mins=+e.target.value;else if(id==='ilrounds')IL.rounds=+e.target.value;else return;ilSave();ilDraw()});
F$('ilvp').addEventListener('click',e=>{
 const b=fC(e,'[data-il]');if(!b)return;const[k,a]=b.dataset.il.split(':'),nb=nBars();
 if(k==='addbars'){let b0=+F$('ilb0').value|0,b1=+F$('ilb1').value|0;if(b1<b0)[b0,b1]=[b1,b0];b0=Math.max(1,Math.min(nb,b0));b1=Math.max(b0,Math.min(nb,b1,b0+7));
  IL.items.push({kind:'bars',b0,b1,piece:piece()});ilSave();ilDraw()}
 else if(k==='addweak'){const w=weakPassages(4-IL.items.length);if(!w.length){ilDraw('No bar had enough slips to pick out.');return}IL.items.push(...w);ilSave();ilDraw()}
 else if(k==='addtask'){const t=(F$('iltask').value||'').trim().slice(0,60);if(!t)return;IL.items.push({kind:'task',text:t});ilSave();ilDraw()}
 else if(k==='del'){IL.items.splice(+a,1);ilSave();ilDraw()}
 else if(k==='up'){const i=+a;if(i>0){[IL.items[i-1],IL.items[i]]=[IL.items[i],IL.items[i-1]];ilSave();ilDraw()}}
 else if(k==='go')ilStart();else if(k==='next')ilNext(false);
 else if(k==='pause'){const R=IL.run;if(!R)return;if(R.paused){R.end=Date.now()+R.left;R.paused=false}else{R.left=R.end-Date.now();R.paused=true}ilDraw()}
 else if(k==='stop')ilStop('Stopped.');
 else if(k==='cold'){IL.cold.armed=true;ilSave();try{const s=F$('pmode');if(s&&s.value!=='mark'){s.value='mark';s.dispatchEvent(new Event('change'))}if(playing)stop();setCur(0,true);off=0;prStart()}catch(_){}ilDraw('Play it through once. The result is kept with the cold play-through.')}
 else if(k==='colddrop'){IL.cold.done=true;ilSave();ilDraw()}
});
/* a marked play-through started from the cold card: keep its green share as the cold result */
{const _pd=prDone;prDone=function(){const r=_pd.apply(this,arguments);try{
 const C=IL.cold;if(C&&C.armed&&!C.done&&F$('pmode')&&F$('pmode').value==='mark'){const rs=PR.res.filter(Boolean),ok=rs.filter(x=>x.st==='ok').length,n=events.length||1;
  C.done=true;C.armed=false;C.green=Math.round(ok/n*100);C.on=dayStr();ilSave();
  const p=F$('pres');if(p)p.insertAdjacentHTML('beforeend',`<p class="fbx">Cold play-through: ${C.green}% of the notes green, with no warm-up.</p>`);if(!F$('ilvp').hidden)ilDraw(`Cold play-through: <b>${C.green}%</b> of the notes green.`)}
 }catch(_){}return r}}

(window.SCMenuQueue=window.SCMenuQueue||[]).push(
 ['add',{menu:'Learn',id:'fb-open',label:'Fingerboard explorer…',run:fbOpen,group:'Learning tools',order:60,keywords:'fingerboard fretboard map notes where finger position scale shape arpeggio interval explore find the note keys chart'}],
 ['add',{menu:'Practice',id:'il-open',label:'Interleaved practice…',run:ilOpen,group:'Listen and mark',order:48,keywords:'interleaved timer rotate passages blocks swap mix practice cold run through tomorrow'}]);
window.SCFingerboard={open:fbOpen,close:()=>pClose('fbxp'),state:FB,_t:{fingOf,spotWords,shapePath,boardSVG,windNotes,fbName,degOf,findStart,tapSpot,fbCols}};
window.SCInterleave={open:ilOpen,close:()=>pClose('ilvp'),state:IL,_t:{schedule,weakPassages,ilStart,ilNext,ilFinish,ilStop,itemText,dayStr}};
})();
/*@@END-FBX@@*/
