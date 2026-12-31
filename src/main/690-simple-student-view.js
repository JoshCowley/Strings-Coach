/* ===================== Simple student view (Jan 2027, simple-view thread; Josh's list item 11) =====================
   Beginners see a few tools instead of dozens: their piece and the learning path, play-along, the tuner and live intonation,
   the metronome, and recording a marked take. Every other tool is still in the coach; the simple view only filters what the
   menus, the phone list, Find, the toolbar and the start screen offer. One press shows every tool again.
   How it is chosen: localStorage sc-view = "simple" or "full" once someone presses the switch (or a class set sets it).
   With no choice yet: teachers get the full view; students get the simple view until they have passed a step above Grade 2
   on any instrument (Rock school: above Rock 2), worked out when the coach opens and when the role changes.
   It filters through SCLayout.cats (the round 13 menu categories), so the interface thread's menu layout is untouched;
   SCUI.items still returns every item, so the start screen, the toolbar buttons and the shared lesson find hidden tools.
   Switches: the "Simple view" button in the top bar (computers and iPads), the start screen pill, the top of the phone list,
   View and Help › Show every tool, and View › Screen › Simple view. Class sets can set it (Class tasks › Student view).
   Never touches the 3D camera. window.SCSimple {on, set, choice, auto, KEEP, _t}. */
(()=>{
const KV='sc-view',GORD=['prelim','g1','g2','g3','g4','g5','g6','g7','g8'];
const SV={auto:null,bypass:0,wrapped:false};
const choice=()=>{try{const v=JSON.parse(localStorage.getItem(KV)||'null');return v==='simple'||v==='full'?v:null}catch(_){return null}};
const isT=()=>{try{return document.documentElement.dataset.role==='teacher'||(document.getElementById('scrole')||{}).value==='teacher'}catch(_){return false}};
/* the highest grade with a passed step, on any instrument (-1 when nothing is passed yet) */
function topGrade(){let best=-1;try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!/^sc-path-/.test(k||''))continue;let P={};try{P=JSON.parse(localStorage.getItem(k)||'{}')||{}}catch(_){continue}
 for(const id in P){const r=P[id];if(!r||!r.pass)continue;const g=String(id).split(':')[0];let n=GORD.indexOf(g);if(n<0&&/^rk\d$/.test(g))n=+g.slice(2);if(n>best)best=n}}}catch(_){}return best}
function autoView(){return isT()?'full':(topGrade()<=2?'simple':'full')}
const on=()=>(choice()||SV.auto||(SV.auto=autoView()))==='simple';

/* ---------- what the simple view keeps, by the items' own words (order = order shown). [re, subRe] keeps only matching sub-items. ---------- */
const KEEP={
 File:[/^Open music/,/^Recordings and takes/,/^Summary for my teacher/],
 View:[/^Instrument view$/,/^Reset the 3D view/,/^Note names instead of finger numbers/,/^Colour-blind friendly/,/^Full screen/],
 Learn:[/^Learning path$/,/^Technique guides$/],
 Practice:[/^Start listening/,/^Practice mode$/,/^Today.?s routine/,/^Takes and compare/],
 Tools:[/^Tuner$/,/^Metronome$/,[/^Practice tools$/,/^Drone$/],/^Class tasks/,/^Audio setup/],
 Help:[/^Find a function/,/^Getting started/,/^Take the tour/,/^Help mode/,/^Finger colours/]};
const BAR=['File','View','Learn','Practice','Tools','Teacher','Help'];
const SHOWALL={label:'Show every tool (full view)',run:()=>set('full'),kw:'all tools full view every tool advanced more simple view off'};
const SIMPLEON=()=>({label:'Simple view: only the main tools',check:on(),run:()=>set(on()?'full':'simple'),kw:'simple view beginner student fewer tools easy main tools'});
function pick(m,L){if(m==='Teacher')return L;const K=KEEP[m];if(!K)return [];const its=(L||[]).filter(x=>x&&!x.sep&&!x.head),out=[];
 for(const k of K){const re=Array.isArray(k)?k[0]:k,sr=Array.isArray(k)?k[1]:null;const x=its.find(y=>re.test(String(y.label||'').trim()));if(!x||out.includes(x))continue;
  if(sr&&x.sub){const s=x.sub.filter(z=>z&&!z.sep&&!z.head&&sr.test(String(z.label||'').trim()));if(s.length===1)out.push(s[0]);else if(s.length)out.push(Object.assign({},x,{sub:s}))}else out.push(x)}
 return out}
function addSwitch(m,r){r=Array.isArray(r)?r.slice():r;if(!Array.isArray(r))return r;
 if(on()){if(m==='View'||m==='Help')r.push({sep:1},SHOWALL);return r}
 if(m==='View'){const scr=r.find(x=>x&&x.cat&&x.label==='Screen'&&Array.isArray(x.sub));if(scr){const c=Object.assign({},scr,{sub:scr.sub.concat([{sep:1},SIMPLEON()])});r[r.indexOf(scr)]=c}else r.push({sep:1},SIMPLEON())}
 return r}

/* ---------- switching ---------- */
function set(v,quiet){try{localStorage.setItem(KV,JSON.stringify(v==='simple'?'simple':'full'))}catch(_){}apply();if(!quiet)say(v==='simple'?'Simple view: only the main tools. View › Show every tool brings the rest back.':'Every tool is showing. View › Screen › Simple view goes back to the main tools.')}
function say(t){let el=document.getElementById('scsvsay');if(!el){el=document.createElement('div');el.id='scsvsay';el.setAttribute('role','status');el.setAttribute('aria-live','polite');document.body.appendChild(el)}
 el.textContent=t;el.classList.add('on');clearTimeout(say._t);say._t=setTimeout(()=>el.classList.remove('on'),3800)}
function apply(){const s=on();document.body.classList.toggle('sc-simple',s);
 try{if(s&&window.SCLayout&&SCLayout.mode&&SCLayout.mode()==='create'&&SCLayout.setMode)SCLayout.setMode('learn')}catch(_){}
 try{window.SCUI&&SCUI.refresh&&SCUI.refresh()}catch(_){}
 const b=document.getElementById('scsvB');if(b){b.setAttribute('aria-pressed',String(s))}
 drawerRow();homeMark();fit();
 try{const D=document.getElementById('scdrawer');if(D&&!D.hidden){const bg=document.getElementById('scburger');if(bg){bg.click();bg.click()}}}catch(_){}}

/* ---------- top bar button (computers and iPads; the phone uses its list) ---------- */
function topButton(){const r=document.getElementById('scrole');if(!r||document.getElementById('scsvB'))return;
 const b=document.createElement('button');b.type='button';b.id='scsvB';b.className='scsvB';b.textContent='Simple view';
 b.setAttribute('aria-pressed',String(on()));b.dataset.help='Simple view|Shows only the main tools: your piece, play-along, tuner, metronome and recording a take. Press again to see every tool.';
 b.title='Simple view: only the main tools';b.addEventListener('click',()=>set(on()?'full':'simple'));
 const lab=r.previousElementSibling&&r.previousElementSibling.tagName==='LABEL'?r.previousElementSibling:r;lab.parentNode.insertBefore(b,lab)}
function fit(){const r=document.getElementById('scrole'),b=document.getElementById('scsvB');let top=false;
 if(b){const hid=!r||getComputedStyle(r).display==='none';b.classList.toggle('scsv-off',hid);top=!hid}
 document.querySelectorAll('#schome .scsvpill').forEach(p=>p.classList.toggle('scsv-off',top))}
/* ---------- phone list: a switch at the top; menus left empty by the simple view are hidden by CSS ---------- */
function drawerRow(){const D=document.getElementById('scdrawer');if(!D)return;let r=D.querySelector('.scsvrow');
 if(!r){r=document.createElement('button');r.type='button';r.className='scsvrow';r.addEventListener('click',e=>{e.stopPropagation();set(on()?'full':'simple')});D.insertBefore(r,D.firstChild)}
 r.setAttribute('aria-pressed',String(on()));r.innerHTML=`<span class="ck">${on()?'✓':''}</span><span class="lb">Simple view: only the main tools</span>`}
/* ---------- start screen: keep the main tiles, add the switch beside Student/Teacher ---------- */
const HOMEKEEP=/^(Learning path|Technique guides|Today.?s routine|Listen and mark me|Practice log|Takes and compare|Tuner|Metronome|Drone)/;
function homeMark(){const H=document.getElementById('schome');if(!H)return;
 H.querySelectorAll('.hbmain [data-t], .hbquick [data-hx]').forEach(b=>{const t=b.textContent.trim().replace(/^[^A-Za-z]+/,'');b.classList.toggle('scsv-hide',!HOMEKEEP.test(t))});
 H.querySelectorAll('[data-sec="create"], .foot [data-h="all"]').forEach(b=>b.classList.add('scsv-hide'));
 const who=H.querySelector('.who');if(who){let p=who.querySelector('.scsvpill');
  if(!p){p=document.createElement('button');p.type='button';p.className='scsvpill';p.dataset.help='Simple view|Only the main tools. Press to see every tool, or to go back to the main tools.';p.addEventListener('click',e=>{e.stopPropagation();set(on()?'full':'simple')});who.appendChild(p)}
  const s=on(),txt=s?'✓ Simple view':'Simple view';if(p.textContent!==txt)p.textContent=txt;p.setAttribute('aria-pressed',String(s))}fit()}

/* ---------- wiring into the menu code (waits until the menus and the layout have loaded) ---------- */
function wrap(){if(SV.wrapped)return true;const L=window.SCLayout,U=window.SCUI;if(!L||!U||typeof L.cats!=='function'||typeof U.items!=='function')return false;
 const cats0=L.cats,bar0=typeof L.barFilter==='function'?L.barFilter:null,items0=U.items;
 L.cats=function(m,list){if(SV.bypass)return cats0.call(this,m,list);const s=on();return addSwitch(m,cats0.call(this,m,s?pick(m,list):list))};
 if(bar0)L.barFilter=function(N){if(!on())return bar0.call(this,N);return BAR.filter(m=>(N||[]).includes(m))};
 U.items=function(m){SV.bypass++;try{return items0.apply(this,arguments)}finally{SV.bypass--}};
 SV.wrapped=true;topButton();apply();
 /* the phone list and the start screen redraw themselves: mark them again after each redraw */
 const D=document.getElementById('scdrawer');if(D)new MutationObserver(()=>{if(!D.querySelector('.scsvrow'))drawerRow()}).observe(D,{childList:true});
 const H=document.getElementById('schome');if(H)new MutationObserver(muts=>{if(muts.some(x=>[...x.addedNodes].some(n=>n.nodeType===1&&!(n.classList&&n.classList.contains('scsvpill')))))homeMark()}).observe(H,{childList:true,subtree:true});
 new MutationObserver(()=>{const was=SV.auto;SV.auto=autoView();if(!choice()&&was!==SV.auto)apply()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-role']});
 addEventListener('storage',e=>{if(e.key===KV)apply()});addEventListener('resize',()=>{clearTimeout(fit._t);fit._t=setTimeout(fit,120)});
 return true}
document.head.insertAdjacentHTML('beforeend',`<style id="scsvcss">
.scsvB{font:inherit;font-size:13px;font-weight:600;align-self:center;min-height:32px;padding:4px 10px;margin-right:6px;border-radius:8px;border:1px solid var(--line,#d9d0c0);background:var(--card,#fbf8f2);color:var(--ink,#1c1a17);cursor:pointer;white-space:nowrap}
.scsvB[aria-pressed=true]{border-color:var(--acc,#b2362a);color:var(--acc,#b2362a)}
.scsvB[aria-pressed=true]::before{content:'✓ '}
.scsvB.scsv-off,.scsvpill.scsv-off{display:none!important}
.scsvpill[aria-pressed=true]{border-color:var(--acc,#b2362a)!important;color:var(--acc,#b2362a)!important}
.scsvrow{display:flex;align-items:center;justify-content:flex-start;gap:8px;width:100%;min-height:48px;padding:8px 12px;font:inherit;font-weight:600;text-align:left;background:var(--card,#fbf8f2);border:0;border-bottom:1px solid var(--line,#d9d0c0);color:var(--ink,#1c1a17);cursor:pointer}
.scsvrow .ck{display:inline-block;width:1.4em;text-align:center;color:var(--acc,#b2362a)}
body.sc-simple .scsv-hide{display:none!important}
body.sc-simple #lymodes [data-mode="create"]{display:none!important}
body.sc-simple #fingBtn{display:none!important}
body.sc-simple #ritems .rit:has(#fingBtn){display:none!important}
body.sc-simple #sccustB{display:none!important}
body.sc-simple #lyquick [data-help^="Theory"],body.sc-simple #lyquick [data-help^="Looper"],body.sc-simple #lyquick [data-help^="Metronome studio"],body.sc-simple #lyquick [data-help^="Improvise"],body.sc-simple #lyquick [data-help^="Motif"],body.sc-simple #lyquick [data-help^="Jam room"]{display:none!important}
body.sc-simple #scdrawer details[data-dm]:not(:has(.scit)){display:none!important}
#scsvsay{position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom,0px));transform:translateX(-50%) translateY(8px);max-width:min(92vw,520px);padding:10px 14px;border-radius:10px;background:var(--ink,#1c1a17);color:var(--bg,#f3eee4);font-size:14px;line-height:1.35;box-shadow:0 6px 24px rgba(0,0,0,.18);opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;z-index:90}
#scsvsay.on{opacity:1;transform:translateX(-50%) translateY(0)}
</style>`);
let tries=0;const boot=()=>{if(!wrap()&&tries++<120)setTimeout(boot,150)};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else setTimeout(boot,0);
window.SCSimple={on,set,choice,auto:()=>SV.auto||autoView(),KEEP,fromSet(v){if(v==='simple'||v==='full')set(v)},_t:{pick,topGrade,autoView,SV,apply,BAR,HOMEKEEP,fit}};
})();
/*@@END-SIMPLE@@*/
/* window.SCMain: read-only view of the main script's values for blocks kept in their own files (Workshop). */
