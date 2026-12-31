/* ===================== Green tuning band + colour-blind option (Jan 2027, tuning band thread) =====================
   1. Teachers choose the green band: follow the student's level (as before: 40% of the marking band on the tuning display,
      the marking band on the worm and the live pitch line) or one band for every level (±3 to ±30 cents). Optionally the
      same band marks notes in tune (Wait for me, Marked play-through). Sent to students as a short code (SCB1.…) or a
      file (kind sc-tuneband) that File › Open reads. Kept on the device: localStorage sc-tuneband. No names.
   2. Colour-blind friendly colours and symbols (localStorage sc-a11y {cvd}): body.sc-cvd swaps green/amber/red for
      blue/orange/plum/vermillion (checked with protan, deutan and tritan simulations) and adds shapes: ▲ sharp / ▼ flat
      on the tuning display, hatched sharp zone and dotted flat zone on the traces, a hollow worm where sharp, and small
      marks under marked notes (◀ early, ▶ late, ✕ wrong, out of tune or missed).
   window.SCTB {band, green, mark, cvd, setCvd, tc, zone, hatch, dot, open, close, code, readCode, apply, _t}. */
(()=>{
const TB$=id=>document.getElementById(id);
const tbGet=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return Object.assign({},d,v&&typeof v==='object'?v:{})}catch(_){return Object.assign({},d)}};
const tbSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}};
const DEF={v:1,mode:'level',c:10,mark:false,src:'',date:''};
const TB=tbGet('sc-tuneband',DEF);
const A=tbGet('sc-a11y',{cvd:false});
const clampC=c=>Math.max(3,Math.min(30,Math.round(+c||10)));
TB.c=clampC(TB.c);if(TB.mode!=='own')TB.mode='level';TB.mark=!!TB.mark;
const tbSave=()=>tbSet('sc-tuneband',{v:1,mode:TB.mode,c:TB.c,mark:TB.mark,src:TB.src,date:TB.date});
const teacher=()=>{try{return roleOf()==='teacher'}catch(_){return document.documentElement.dataset.role==='teacher'}};
const own=()=>TB.mode==='own';

/* ---------- 1 the band ---------- */
/* the marking levels read the teacher's band when it marks too; otherwise their own cents */
const BASE={};
try{for(const k of Object.keys(LV)){BASE[k]=LV[k].c;Object.defineProperty(LV[k],'c',{get:()=>own()&&TB.mark?TB.c:BASE[k],set:v=>{BASE[k]=v},enumerable:true,configurable:true})}}catch(e){console.error(e)}
const lvName=()=>{try{return $('plevel').value}catch(_){return 'intermediate'}};
const displayBand=k=>Math.max(5,Math.round((BASE[k]||35)*.4));
/* the teacher's band, or null when it follows the level */
const band=()=>own()?TB.c:null;
/* the band for a display that would otherwise use cents c (worm, live pitch line) */
const green=c=>own()?TB.c:c;

/* ---------- 2 colours ---------- */
const PAL={norm:{ok:['#2e8b57','#2e8b57'],sh:['#c0392b','#c0392b'],fl:['#2f6fb3','#2f6fb3'],none:['#8a8478','#8a8478']},
 cvd:{ok:['#1f62c4','#3d86e6'],sh:['#c8401a','#ff8a5c'],fl:['#6b1f5e','#f2c6f7'],none:['#8a8478','#8a8478']}};
const ZONE={norm:{ok:'rgba(46,139,87,.2)',sh:'rgba(192,57,43,.09)',fl:'rgba(47,111,179,.09)'},
 cvd:{ok:['rgba(31,98,196,.18)','rgba(61,134,230,.24)'],sh:['rgba(200,64,26,.10)','rgba(255,138,92,.14)'],fl:['rgba(107,31,94,.10)','rgba(242,198,247,.12)']}};
const dark=()=>{const t=document.documentElement.getAttribute('data-theme');if(t==='dark')return true;if(t==='light')return false;try{return matchMedia('(prefers-color-scheme: dark)').matches}catch(_){return false}};
const cvd=()=>!!A.cvd;
const kindOf=(c,L)=>c==null?'none':c>L?'sh':c<-L?'fl':'ok';
const col=k=>{const P=cvd()?PAL.cvd:PAL.norm;return (P[k]||P.none)[dark()?1:0]};
const tc=(c,L)=>col(kindOf(c,L));
const zone=(k,ix)=>{if(!cvd()){const z=ZONE.norm[k];return ix?z.replace(/\.(09|2)\)/,m=>m==='.2)'?'.16)':'.08)'):z}return ZONE.cvd[k][dark()?1:0]};
/* patterns on a canvas zone in colour-blind mode: diagonal lines for sharp, dots for flat */
function hatch(x,X,Y,W,H,k){if(!cvd()||W<=0||H<=0)return;x.save();x.beginPath();x.rect(X,Y,W,H);x.clip();x.strokeStyle=x.fillStyle=col(k);x.globalAlpha=.32;
 const s=Math.max(6,Math.round(Math.min(18,(x.canvas&&x.canvas.height||60)/6)));
 if(k==='sh'){x.lineWidth=1;x.beginPath();for(let i=X-H;i<X+W+H;i+=s){x.moveTo(i,Y+H);x.lineTo(i+H,Y)}x.stroke()}
 else if(k==='fl'){const r=Math.max(.8,s/9);for(let yy=Y+s/2;yy<Y+H;yy+=s)for(let xx=X+((Math.round(yy/s))%2?s/2:0);xx<X+W;xx+=s){x.beginPath();x.arc(xx,yy,r,0,Math.PI*2);x.fill()}}
 x.restore()}
/* the marker at the end of a trace: circle in tune; triangle up sharp, down flat in colour-blind mode */
function dot(x,cx,cy,r,c,L){const k=kindOf(c,L);x.fillStyle=col(k);x.beginPath();
 if(cvd()&&k==='sh'){x.moveTo(cx,cy-r*1.25);x.lineTo(cx+r*1.15,cy+r*.8);x.lineTo(cx-r*1.15,cy+r*.8);x.closePath()}
 else if(cvd()&&k==='fl'){x.moveTo(cx,cy+r*1.25);x.lineTo(cx+r*1.15,cy-r*.8);x.lineTo(cx-r*1.15,cy-r*.8);x.closePath()}
 else x.arc(cx,cy,r,0,Math.PI*2);
 x.fill()}

document.head.insertAdjacentHTML('beforeend',`<style id="sctbcss">
:root{--cvd-ok:light-dark(#1f62c4,#3d86e6);--cvd-sh:light-dark(#c8401a,#ff8a5c);--cvd-fl:light-dark(#6b1f5e,#f2c6f7);--cvd-late:light-dark(#c27c00,#f2b134);--cvd-early:light-dark(#6b1f5e,#f2c6f7);--cvd-bad:light-dark(#a3240f,#ff6a4a)}
body.sc-cvd .score g.ok,body.sc-cvd .score g.ok [fill]:not([fill=none]){fill:var(--cvd-ok)}body.sc-cvd .score g.ok,body.sc-cvd .score g.ok [stroke]:not([stroke=none]){stroke:var(--cvd-ok)}
body.sc-cvd .score g.late,body.sc-cvd .score g.late [fill]:not([fill=none]){fill:var(--cvd-late)}body.sc-cvd .score g.late,body.sc-cvd .score g.late [stroke]:not([stroke=none]){stroke:var(--cvd-late)}
body.sc-cvd .score g.early,body.sc-cvd .score g.early [fill]:not([fill=none]){fill:var(--cvd-early)}body.sc-cvd .score g.early,body.sc-cvd .score g.early [stroke]:not([stroke=none]){stroke:var(--cvd-early)}
body.sc-cvd .score g.bad,body.sc-cvd .score g.bad [fill]:not([fill=none]){fill:var(--cvd-bad)}body.sc-cvd .score g.bad,body.sc-cvd .score g.bad [stroke]:not([stroke=none]){stroke:var(--cvd-bad)}
.score g.sctbmk{pointer-events:none}.score g.sctbmk path{stroke-linecap:round;stroke-linejoin:round}
.score g.sctbmk .mk-late{fill:var(--cvd-late)!important;stroke:var(--card)!important;stroke-width:1.2px!important;paint-order:stroke}
.score g.sctbmk .mk-early{fill:var(--cvd-early)!important;stroke:var(--card)!important;stroke-width:1.2px!important;paint-order:stroke}
.score g.sctbmk .mk-bad{fill:none!important;stroke:var(--cvd-bad)!important;stroke-width:1.8px!important}
.score g.sctbmk .mk-halo{fill:none!important;stroke:var(--card)!important;stroke-width:4px!important}
body.sc-cvd #scvz .vr b.ok,body.sc-cvd #scvz .vc.ok{color:var(--cvd-ok)}body.sc-cvd #scvz .vr b.sh,body.sc-cvd #scvz .vc.sh{color:var(--cvd-sh)}body.sc-cvd #scvz .vr b.fl,body.sc-cvd #scvz .vc.fl{color:var(--cvd-fl)}
body.sc-cvd #scvz .vd.ok{background:var(--cvd-ok)}
body.sc-cvd #scvz .vd.sh{background:var(--cvd-sh);border-radius:0;clip-path:polygon(50% 0,100% 100%,0 100%)}
body.sc-cvd #scvz .vd.fl{background:var(--cvd-fl);border-radius:0;clip-path:polygon(0 0,100% 0,50% 100%)}
body.sc-cvd .ixp .ixok,body.sc-cvd .fbx .fbok,body.sc-cvd .rcp .rcok{color:var(--cvd-ok)}body.sc-cvd .ixp .ixbad,body.sc-cvd .fbx .fbbad{color:var(--cvd-bad)}
body.sc-cvd .ixp .ixmeter i{background:var(--cvd-ok)}
body.sc-cvd .rcp svg.rcc circle.hit.ok{fill:var(--cvd-ok)}body.sc-cvd .rcp svg.rcc circle.hit.early{fill:var(--cvd-early)}body.sc-cvd .rcp svg.rcc circle.hit.late{fill:var(--cvd-late);stroke:var(--ink);stroke-width:1.5}body.sc-cvd .rcp svg.rcc circle.hit.miss{stroke:var(--cvd-bad);stroke-dasharray:2 2}
body.sc-cvd .rcp .rckey i[style*="2e8b57"]{background:var(--cvd-ok)!important}body.sc-cvd .rcp .rckey i[style*="2f6fb3"]{background:var(--cvd-early)!important}body.sc-cvd .rcp .rckey i[style*="c0392b"]{background:var(--cvd-late)!important}
body.sc-cvd .wkey i[style*="c0392b"]{color:var(--cvd-sh)!important}body.sc-cvd .wkey i[style*="2e8b57"]{color:var(--cvd-ok)!important}body.sc-cvd .wkey i[style*="2f6fb3"]{color:var(--cvd-fl)!important}
body.sc-cvd [fill="#2b7a3d"]{fill:var(--cvd-ok)}body.sc-cvd [stroke="#2b7a3d"]{stroke:var(--cvd-ok)}
body.sc-cvd .pathres.ok,body.sc-cvd .steps li.done .sn{color:var(--cvd-ok)}body.sc-cvd .steps li.done .sn{background:var(--cvd-ok);border-color:var(--cvd-ok);color:#fff}
body.sc-cvd #tnNeedle.ok{background:var(--cvd-ok)}
#tbpanel .tbrow{display:flex;gap:10px;align-items:flex-start;margin:8px 0}#tbpanel .tbrow input[type=radio],#tbpanel .tbrow input[type=checkbox]{margin-top:4px;flex:0 0 auto}
#tbpanel .tbsl{display:flex;gap:10px;align-items:center;margin:4px 0 8px 28px;flex-wrap:wrap}#tbpanel .tbsl input[type=range]{flex:1 1 160px}#tbpanel .tbsl b{min-width:5.5em;font-variant-numeric:tabular-nums}
#tbpanel .tbmute{color:var(--mute);font-size:14px}#tbpanel .tbnote{border-left:4px solid var(--acc);padding:4px 10px;margin:8px 0}
#tbpanel .tbbar{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}#tbpanel .tbbar button{width:auto}
#tbpanel textarea,#tbpanel input[type=text]{width:100%;font:14px/1.4 ui-monospace,Menlo,monospace}
#tbpanel svg.tbpv{display:block;width:100%;max-width:420px;height:auto;margin:6px 0}#tbpanel svg.tbpv text{font:11px Inter,system-ui,sans-serif;fill:var(--mute)}
#tbpanel h3{font-size:15px;margin:14px 0 4px}
.sctbline{font-size:14px;color:var(--mute);margin:2px 0 8px}.sctbline button{width:auto;margin-left:6px}
</style>`);

/* ---------- 3 shapes on marked notes ---------- */
const NS='http://www.w3.org/2000/svg';
function mkLayer(svg){let g=svg.querySelector(':scope > g.sctbmk');if(!g){g=document.createElementNS(NS,'g');g.setAttribute('class','sctbmk');g.setAttribute('aria-hidden','true');svg.appendChild(g)}return g}
function headBox(g){const h=g.querySelector('.vf-notehead')||g;try{return h.getBBox()}catch(_){return null}}
function shapePath(k,cx,cy){const r=4.2;
 if(k==='late')return `M${cx-r} ${cy-r*1.1}L${cx+r*1.2} ${cy}L${cx-r} ${cy+r*1.1}Z`;
 if(k==='early')return `M${cx+r} ${cy-r*1.1}L${cx-r*1.2} ${cy}L${cx+r} ${cy+r*1.1}Z`;
 return `M${cx-r} ${cy-r}L${cx+r} ${cy+r}M${cx+r} ${cy-r}L${cx-r} ${cy+r}`}
let mkRaf=0;
function drawMarks(){mkRaf=0;const box=TB$('score');if(!box)return;const svgs=box.querySelectorAll('svg');
 svgs.forEach(svg=>{const old=svg.querySelector(':scope > g.sctbmk');if(old)old.remove()});
 if(!cvd())return;
 let P=null,E=null;try{P=PAINT;E=noteEls}catch(_){}
 const list=[];
 if(P&&E){for(const k in P){const c=P[k];if(c==='ok')continue;for(const id of E[k]||[]){const g=document.getElementById(id);if(g)list.push([g,c])}}}
 else box.querySelectorAll('g.late,g.early,g.bad').forEach(g=>{const c=g.classList.contains('late')?'late':g.classList.contains('early')?'early':'bad';list.push([g,c])});
 const seen=new Set(),boxes=new Map();
 /* staves and dynamics of each svg, so a mark sits in its own lane under the staff, clear of the stem tip and the dynamics */
 const geo=svg=>{if(!boxes.has(svg)){const bb=sel=>[...svg.querySelectorAll(sel)].map(e=>{try{return e.getBBox()}catch(_){return null}}).filter(b=>b&&b.width);boxes.set(svg,{st:bb('.vf-stave'),dy:bb('.vf-scdyn,.vf-scpin')})}return boxes.get(svg)};
 for(const[g,c] of list){if(seen.has(g))continue;seen.add(g);const svg=g.ownerSVGElement;if(!svg)continue;const hb=headBox(g);if(!hb||!hb.width)continue;
  const cx=hb.x+hb.width/2,G=geo(svg),hy=hb.y+hb.height/2;let gb=hb.y+hb.height;try{const b=g.getBBox();gb=Math.max(gb,b.y+b.height)}catch(_){}
  let st=null,dd=1e9;for(const b of G.st){if(cx<b.x-2||cx>b.x+b.width+2)continue;const d=hy<b.y?b.y-hy:hy>b.y+b.height?hy-b.y-b.height:0;if(d<dd){dd=d;st=b}}
  let cy=Math.max(st?st.y+st.height+9:0,gb+7);
  for(const b of G.dy)if(cx+5>b.x&&cx-5<b.x+b.width&&cy+5>b.y&&cy-5<b.y+b.height){cy=b.y-6>=(st?st.y+st.height+5:gb+4)?b.y-6:b.y+b.height+7;break}
  const L=mkLayer(svg),d=shapePath(c,cx,cy);
  if(c==='bad'){const h=document.createElementNS(NS,'path');h.setAttribute('d',d);h.setAttribute('class','mk-halo');L.appendChild(h)}
  const p=document.createElementNS(NS,'path');p.setAttribute('d',d);p.setAttribute('class','mk-'+c);p.setAttribute('data-k',c);L.appendChild(p)}}
const queueMarks=()=>{if(!mkRaf)mkRaf=requestAnimationFrame(drawMarks)};
function watchScore(){const box=TB$('score');if(!box||box.__tb)return;box.__tb=1;
 new MutationObserver(ms=>{for(const m of ms){const t=m.target;if(t&&t.closest&&t.closest('g.sctbmk'))continue;if(m.type==='attributes'&&!/\b(ok|late|early|bad)\b/.test(String(t.getAttribute('class')||'')+' '+String(m.oldValue||'')))continue;
  if(m.type==='childList'&&[...m.addedNodes,...m.removedNodes].every(n=>n.nodeType===1&&n.matches&&n.matches('g.sctbmk')))continue;queueMarks();return}})
  .observe(box,{subtree:true,childList:true,attributes:true,attributeFilter:['class'],attributeOldValue:true})}

/* ---------- 4 apply ---------- */
function levelLabels(){const s=TB$('plevel');if(!s)return;const N={beginner:'Beginner',intermediate:'Intermediate',advanced:'Advanced',pro:'Pro'};
 for(const o of s.options){const k=o.value,ms=(LV[k]||{}).ms;if(!N[k])continue;o.textContent=`${N[k]} (±${own()&&TB.mark?TB.c+' cents, your teacher’s band':BASE[k]+' cents'}, ±${ms} ms)`}}
function bandWords(){return own()?`±${TB.c} cents for every level${TB.mark?', also used to mark notes':''}`:`follows the level (now ±${displayBand(lvName())} cents)`}
function prefLine(){const s=TB$('plevel');if(!s)return;let p=TB$('sctbpref');
 if(!p){p=document.createElement('div');p.id='sctbpref';p.className='sctbline';const lab=s.closest('label')||s;lab.insertAdjacentElement('afterend',p)}
 p.innerHTML=`Green tuning band: ${bandWords()}${TB.src==='code'?' (from your teacher’s code)':''}. <button type="button" data-tb="open">${teacher()?'Change…':'Details…'}</button>`;
 let q=TB$('sctbcvdp');const fl=TB$('flip');
 if(!q&&fl){q=document.createElement('label');q.id='sctbcvdp';q.className='chk';q.innerHTML='<input type="checkbox" id="sctbcvd"> Colour-blind friendly colours and symbols';(fl.closest('label')||fl).insertAdjacentElement('afterend',q)}
 const c=TB$('sctbcvd');if(c)c.checked=cvd()}
function apply(){document.body.classList.toggle('sc-cvd',cvd());levelLabels();prefLine();
 try{SCDock.vzDraw()}catch(_){}try{drawWorm()}catch(_){}if(cvd())queueMarks();else drawMarks();try{SCMenu.refresh()}catch(_){}if(TB$('tbpanel')&&!TB$('tbpanel').hidden)draw()}
function setCvd(on){A.cvd=!!on;tbSet('sc-a11y',{cvd:A.cvd});apply();try{msg(A.cvd?'Colour-blind friendly colours and symbols are on.':'Colour-blind friendly colours are off.')}catch(_){}}

/* ---------- 5 codes and files for students ---------- */
const b64=s=>btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unb64=s=>decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/'))));
const payload=()=>({kind:'sc-tuneband',v:1,mode:TB.mode,c:TB.c,mark:own()&&TB.mark});
const code=()=>'SCB1.'+b64(JSON.stringify({m:TB.mode==='own'?1:0,c:TB.c,k:own()&&TB.mark?1:0}));
function clean(j){if(!j||typeof j!=='object')return null;
 if(j.kind==='sc-tuneband'){const mode=j.mode==='own'?'own':'level';return{mode,c:clampC(j.c),mark:mode==='own'&&!!j.mark}}
 if('m' in j&&'c' in j){const mode=+j.m===1?'own':'level';return{mode,c:clampC(j.c),mark:mode==='own'&&+j.k===1}}return null}
function readCode(t){const m=String(t||'').match(/SCB1\.([A-Za-z0-9_-]{4,200})/);if(!m)return null;try{return clean(JSON.parse(unb64(m[1])))}catch(_){return null}}
function useBand(x,src){TB.mode=x.mode;TB.c=x.c;TB.mark=x.mark;TB.src=src||'';TB.date=new Date().toLocaleDateString('en-CA');tbSave();apply()}
async function saveFile(){const name='tuning-band.json',text=JSON.stringify(payload(),null,1);let dl=null;try{if(window.claude&&window.claude.use)dl=await window.claude.use('downloads')}catch(_){}
 if(dl){try{await dl.save({filename:name,data:text});V.msg='Saved '+name+'.';draw();return}catch(e){V.msg=e&&e.code==='declined'?'Not saved.':'This file couldn’t be saved here.';draw();return}}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);V.msg='Saved '+name+'.';draw()}
async function copyCode(){const t=code();let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(_){try{const ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();ok=document.execCommand('copy');ta.remove()}catch(_){}}
 V.msg=ok?'Code copied. Paste it into a message to your students.':'Select the code and copy it.';V.show=true;draw()}
try{if(typeof importPractice==='function'&&!importPractice.__tb){const ip0=importPractice;const ip1=function(j){if(j&&j.kind==='sc-tuneband'){const x=clean(j);open();if(x){useBand(x,'code');V.msg='Your teacher’s tuning band is set: '+bandWords()+'.'}else V.msg='That file isn’t a tuning band.';draw();return true}return ip0.apply(this,arguments)};ip1.__tb=1;importPractice=ip1}}catch(_){}

/* ---------- 6 the panel ---------- */
const V={msg:'',show:false,paste:''};
document.body.insertAdjacentHTML('beforeend',`<aside class="cpanel ixp" id="tbpanel" hidden aria-label="Green tuning band"><div class="cphead"><h2 style="margin:0;font-size:18px">Green tuning band</h2><button type="button" id="tbpanelX" aria-label="Close Green tuning band">✕</button></div><div class="cpin" id="tbpanelb"></div></aside>`);
let tbBack=null;
function open(){const P=TB$('tbpanel');if(P.hidden)tbBack=document.activeElement;V.msg='';V.show=false;P.hidden=false;draw();const b=TB$('tbpanelX');b&&b.focus()}
function close(){const P=TB$('tbpanel');if(!P||P.hidden)return;P.hidden=true;try{tbBack&&tbBack.focus&&tbBack.focus()}catch(_){}}
/* a picture of the band against the distance to the next note (±50 cents = halfway) */
function preview(c){const W=420,H=46,x=v=>W/2+v/50*(W/2-10);const pc=c||displayBand(lvName());
 return `<svg class="tbpv" viewBox="0 0 ${W} ${H}" role="img" aria-label="Green band ±${pc} cents out of the 50 cents to halfway between notes">
 <rect x="10" y="8" width="${W-20}" height="16" rx="3" fill="${cvd()?zone('fl'):'rgba(47,111,179,.12)'}"/>
 <rect x="${W/2}" y="8" width="${W/2-10}" height="16" rx="3" fill="${cvd()?zone('sh'):'rgba(192,57,43,.12)'}"/>
 <rect x="${x(-pc)}" y="6" width="${x(pc)-x(-pc)}" height="20" rx="3" fill="${col('ok')}" fill-opacity=".55"/>
 <line x1="${W/2}" y1="4" x2="${W/2}" y2="28" stroke="currentColor" stroke-dasharray="2 3"/>
 <text x="10" y="40">flat</text><text x="${W/2}" y="40" text-anchor="middle">in tune ±${pc} c</text><text x="${W-10}" y="40" text-anchor="end">sharp</text></svg>`}
function draw(){const B=TB$('tbpanelb');if(!B)return;const T=teacher(),dis=T?'':' disabled',lv=lvName();
 const levels=['beginner','intermediate','advanced','pro'].map(k=>`${k[0].toUpperCase()+k.slice(1)} ±${displayBand(k)}`).join(', ');
 const marks=['beginner','intermediate','advanced','pro'].map(k=>`${k[0].toUpperCase()+k.slice(1)} ±${BASE[k]}`).join(', ');
 B.innerHTML=`<p>The green band on the tuning display shows how close a note has to be to count as in tune. A narrow band suits older or advanced players; a wide band keeps a beginner encouraged.</p>
 ${T?'':`<p class="tbnote">Your teacher sets this band. It is now: <b>${bandWords()}</b>${TB.src==='code'&&TB.date?' (from a code on '+TB.date+')':''}.</p>`}
 <div class="tbrow"><input type="radio" name="tbmode" id="tbm-level" value="level"${own()?'':' checked'}${dis}><label for="tbm-level">Follow the level <span class="tbmute">(${levels} cents)</span></label></div>
 <div class="tbrow"><input type="radio" name="tbmode" id="tbm-own" value="own"${own()?' checked':''}${dis}><label for="tbm-own">The same band for every level</label></div>
 <div class="tbsl"${own()?'':' hidden'}><input type="range" id="tbc" min="3" max="30" step="1" value="${TB.c}" aria-label="Green band in cents"${dis}><b id="tbcv">±${TB.c} cents</b></div>
 ${preview(own()?TB.c:0)}
 <p class="tbmute">For comparison, 50 cents is halfway to the next note. Most players hear a difference of about 5 to 10 cents on a held note.</p>
 <div class="tbrow"${own()?'':' hidden'}><input type="checkbox" id="tbmark"${TB.mark?' checked':''}${dis}><label for="tbmark">Also use this band when the coach marks notes in tune (Wait for me and Marked play-through)<br><span class="tbmute">Without this, marking uses the level (${marks} cents). Those wider bands mostly check that the right note was played.</span></label></div>
 ${T?`<h3>Send it to your students</h3><p class="tbmute">Students paste the code under Preferences › Practice, or open the file with File › Open. The code holds only the band, no names.</p>
 <div class="tbbar"><button type="button" data-tb="copy">Copy a code</button><button type="button" data-tb="file">Save as a file</button><button type="button" data-tb="showcode">Show the code</button></div>
 ${V.show?`<input type="text" readonly id="tbcode" value="${code()}" aria-label="Tuning band code">`:''}
 ${own()?'<div class="tbbar"><button type="button" data-tb="reset">Back to the level’s band</button></div>':''}`
 :`<h3>Code from your teacher</h3><div class="tbbar" style="flex-wrap:nowrap"><input type="text" id="tbpaste" placeholder="Paste the code here (starts SCB1.)" aria-label="Code from your teacher" value="${String(V.paste).replace(/[&"<>]/g,c=>({'&':'&amp;','"':'&quot;','<':'&lt;','>':'&gt;'}[c]))}"><button type="button" data-tb="use">Use</button></div>`}
 <h3>Colours</h3><div class="tbrow"><input type="checkbox" id="tbcvdp"${cvd()?' checked':''}><label for="tbcvdp">Colour-blind friendly colours and symbols<br><span class="tbmute">Blue for in tune, orange-red with ▲ for sharp, plum with ▼ for flat, and small marks on notes: ◀ early, ▶ late, ✕ wrong or out of tune. Each person can turn this on for themselves.</span></label></div>
 <p class="tbmute" aria-live="polite">${V.msg}</p>
 <p class="tbmute">Kept on this device.</p>`}
document.addEventListener('click',e=>{const t=e.target&&e.target.closest?e.target:null;if(!t)return;
 if(t.closest('#tbpanelX')){close();return}
 const b=t.closest('[data-tb]');if(!b)return;const k=b.dataset.tb;
 if(k==='open'){open();return}
 if(k==='copy'){copyCode();return}if(k==='file'){saveFile();return}if(k==='showcode'){V.show=!V.show;draw();return}
 if(k==='reset'&&teacher()){useBand({mode:'level',c:TB.c,mark:false},'');V.msg='Back to the level’s band.';draw();return}
 if(k==='use'){const x=readCode(TB$('tbpaste')&&TB$('tbpaste').value);if(x){useBand(x,'code');V.paste='';V.msg='Done. Your teacher’s band is set: '+bandWords()+'.'}else V.msg='That code didn’t work. Check it starts with SCB1. and was copied whole.';draw()}});
document.addEventListener('input',e=>{const t=e.target;if(!t)return;if(t.id==='tbc'&&teacher()){TB.c=clampC(t.value);const v=TB$('tbcv');if(v)v.textContent='±'+TB.c+' cents';const pv=TB$('tbpanelb').querySelector('svg.tbpv');if(pv)pv.outerHTML=preview(TB.c)}if(t.id==='tbpaste')V.paste=t.value});
document.addEventListener('change',e=>{const t=e.target;if(!t)return;
 if(t.id==='sctbcvd'||t.id==='tbcvdp'){setCvd(t.checked);return}
 if(!teacher())return;
 if(t.name==='tbmode'){TB.mode=t.value==='own'?'own':'level';if(!own())TB.mark=false;TB.src='';tbSave();apply();return}
 if(t.id==='tbc'){TB.c=clampC(t.value);TB.src='';tbSave();apply();return}
 if(t.id==='tbmark'){TB.mark=t.checked;tbSave();apply()}});
addEventListener('keydown',e=>{if(e.key!=='Escape'||e.defaultPrevented)return;const P=TB$('tbpanel');if(P&&!P.hidden){e.stopPropagation();close()}});
try{TB$('plevel').addEventListener('change',()=>setTimeout(apply,0))}catch(_){}
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{try{SCDock.vzDraw()}catch(_){}})}catch(_){}
try{new MutationObserver(()=>{levelLabels();prefLine();if(!TB$('tbpanel').hidden)draw()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-role']})}catch(_){}

(window.SCMenuQueue=window.SCMenuQueue||[]).push(
 ['add',{menu:'View',id:'tb-cvd',label:'Colour-blind friendly colours and symbols',run:()=>setCvd(!cvd()),check:()=>cvd(),group:'Practice views',order:74,keywords:'colour blind color blind colorblind colourblind deuteranopia protanopia tritanopia accessibility red green tuning colours symbols shapes'}],
 ['add',{menu:'Practice',id:'tb-open',label:'Green tuning band…',run:open,group:'Listen and mark',order:48,keywords:'green band tuning band in tune cents tolerance strict intonation teacher code'}],
 ['add',{menu:'Teacher',id:'tb-open-t',label:'Green tuning band…',run:open,group:'Practice settings',order:31,role:'teacher',keywords:'green band tuning band in tune cents tolerance strict intonation send code students'}]);

watchScore();setTimeout(()=>{watchScore();apply()},0);
window.SCTB={band,green,mark:()=>own()&&TB.mark,cvd,setCvd,tc,col,zone,hatch,dot,open,close,code,readCode,apply,_t:{TB,A,BASE,V,clean,useBand,drawMarks,displayBand,kindOf}};
})();
/*@@END-TUNEBAND@@*/
