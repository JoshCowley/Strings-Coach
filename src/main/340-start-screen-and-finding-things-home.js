/* ---------- Start screen and finding things (Dec 2026): Home start screen with the next step, tiles by job, phone tab bar, touch sizes. Source: strings-coach-uxreview/ux.js ---------- */
(()=>{
const H$=id=>document.getElementById(id),app=document.querySelector('.app');if(!app||!H$('scbar')||H$('schome')||!window.SCUI)return;
const hesc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hst={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(_){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}}};
const css=`
.schomeB{min-height:34px;height:34px;padding:0 10px;border:0;background:none;border-radius:6px;font-weight:600;font-size:15px;gap:6px;margin-right:4px}
.schomeB:hover,.schomeB[aria-expanded=true]{background:var(--stage)}
.scword{cursor:pointer}
.schome{position:fixed;z-index:67;inset:44px 0 0 0;overflow:auto;background:var(--bg);padding:20px 16px 40px}
.schome[hidden]{display:none}
.schome .in{max-width:980px;margin:0 auto}
.schome .top{display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;margin-bottom:14px}
.schome h2{font:600 26px/1.15 Spectral,Georgia,serif;margin:0;flex:1;min-width:220px}
.schome .who{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.schome .who button,.schome .chip{min-height:40px;padding:0 14px;border:1px solid var(--line);border-radius:999px;background:var(--card);font-size:14px}
.schome .srch{display:flex;gap:8px;margin:0 0 16px}
.schome .srch input{flex:1;min-height:48px;font-size:16px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);padding:0 14px}
.schome .next{display:flex;flex-wrap:wrap;align-items:center;gap:12px 18px;background:var(--card);border:1px solid var(--line);border-left:5px solid var(--acc);border-radius:12px;padding:16px 18px;margin-bottom:16px}
.schome .next .tx{flex:1;min-width:220px}
.schome .next .k{color:var(--mute);font-size:13px;margin:0 0 2px}
.schome .next h3{font:600 21px/1.2 Spectral,Georgia,serif;margin:0}
.schome .next .go{min-height:52px;font-size:17px;padding:0 26px;border-radius:10px;background:var(--acc);color:var(--acc-ink);border:1px solid var(--acc);font-weight:600}
.schome .next .alt{min-height:44px;font-size:14px;padding:0 14px;border-radius:10px;border:1px solid var(--line);background:var(--bg)}
.schome .grades{display:flex;flex-wrap:wrap;gap:6px;margin:-4px 0 18px}
.schome .grades .chip[aria-current=true]{border-color:var(--acc);font-weight:600}
.schome .grades .chip .d{color:var(--f2,#3c8c5a);margin-right:4px}
.schome .week{color:var(--mute);font-size:14px;margin:-6px 0 16px}
.schome .tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px}
.schome .tile{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 12px 10px}
.schome .tile h4{margin:0 0 6px;font-size:13px;letter-spacing:.02em;color:var(--mute);font-weight:600;text-transform:uppercase}
.schome .tile .ic{font-size:20px;margin-right:6px}
.schome .tile button{display:flex;width:100%;justify-content:flex-start;text-align:left;min-height:44px;padding:6px 8px;border:0;border-radius:8px;background:none;font-size:15px;font-weight:500;color:var(--ink);white-space:normal}
.schome .tile button:hover,.schome .tile button:focus-visible{background:var(--stage)}
.schome .tile button small{display:block;color:var(--mute);font-weight:400;font-size:12.5px;margin-top:1px}
.schome .foot{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;margin-top:18px;color:var(--mute);font-size:14px}
.schome .foot label{display:flex;gap:8px;align-items:center;min-height:44px}
.schome .foot button{min-height:40px;border:1px solid var(--line);border-radius:8px;background:var(--card);padding:0 12px;font-size:14px}
.sctabbar{display:none}
@media(max-width:820px){
 .schome{inset:44px 0 58px 0;padding:14px 12px 24px}.schome h2{font-size:22px}
 .schomeB{display:none}
 .sctabbar{display:grid;grid-template-columns:repeat(5,1fr);border-top:1px solid var(--line);background:var(--card);position:relative;z-index:69;padding-bottom:env(safe-area-inset-bottom)}
 .sctabbar button{min-height:56px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border:0;border-radius:0;background:none;font-size:12px;font-weight:500;color:var(--mute);padding:4px 2px}
 .sctabbar button .i{font-size:19px;line-height:1}
 .sctabbar button[aria-current=page]{color:var(--acc)}
}
@media(pointer:coarse){
 .scmb,.scfind,.scpick,.scbar select,.scburger,.schomeB{min-height:44px;height:44px}
 .scit{min-height:44px}
 .sctool .rbar button,.sctool .rbar select,.sctool .rbar #bpm{min-height:44px;min-width:44px}
 .sclesson li button{min-height:44px}
}
.scit:focus-visible,.schome button:focus-visible,.sctabbar button:focus-visible,.schomeB:focus-visible{outline:2px solid var(--acc);outline-offset:-2px}
`;
document.head.insertAdjacentHTML('beforeend',`<style id="scuxcss">${css}</style>`);
/* ---------- finding a menu item by its words, so the tiles keep working when other parts rename or move things ---------- */
function items(m){try{return SCUI.items(m)||[]}catch(_){return[]}}
function find(menus,re){for(const m of [].concat(menus))for(const x of items(m)){if(x.sep||x.head||x.off)continue;if(x.label&&re.test(x.label)&&x.run)return x;if(x.sub)for(const s of x.sub.filter(Boolean))if(!s.off&&s.label&&re.test(s.label)&&s.run)return s}return null}
const run=(x)=>{if(!x)return;close();setTimeout(()=>{try{x.run()}catch(e){console.error(e)}},0)};
/* ---------- the next step on the learning path ---------- */
const LAST='sc-ux-last';
try{const ls=loadStep;loadStep=function(g,i){const r=ls.apply(this,arguments);try{hst.set(LAST,{inst:inst.id,g,i})}catch(_){}try{if(!H$('schome').hidden)close()}catch(_){}return r}}catch(_){}
function gKeys(){try{const P=PATHS[inst.id]||{};return GRADE_KEYS.filter(g=>Array.isArray(P[g])&&P[g].length)}catch(_){return[]}}
function passed(P,g,j){const r=P[stepId(g,j)];return !!(r&&r.pass)}
function nextStep(){let P={};try{P=prog()}catch(_){}
 const L=hst.get(LAST,null);
 try{if(L&&L.inst===inst.id&&PATHS[inst.id][L.g]&&PATHS[inst.id][L.g][L.i]){const list=PATHS[inst.id][L.g];
  if(!passed(P,L.g,L.i))return {g:L.g,i:L.i,how:'again'};
  for(let j=L.i+1;j<list.length;j++)if(!passed(P,L.g,j))return {g:L.g,i:j,how:'next'}}}catch(_){}
 for(const g of gKeys()){const list=PATHS[inst.id][g];for(let j=0;j<list.length;j++)if(!passed(P,g,j))return {g,i:j,how:Object.keys(P).length?'next':'first'}}
 return null}
function stepName(g,i){try{const st=PATHS[inst.id][g][i];return stTitle(st)}catch(_){return 'Step '+(i+1)}}
function gradeName(g){try{return ((GRADES[g]||{}).n||g).replace(/ style$/,'')}catch(_){return g}}
function gradeDoneCount(g){let P={};try{P=prog()}catch(_){}try{const list=PATHS[inst.id][g];return [list.filter((_,j)=>passed(P,g,j)).length,list.length]}catch(_){return [0,0]}}
function openGrade(g){const x=find('Learn',new RegExp('^'+gradeName(g).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$','i'));if(x)return run(x);close();try{setDrawer(true)}catch(_){}}
/* ---------- this week's practice, from the practice log ---------- */
function week(){const L=hst.get('sc-plog',null);if(!L||!Array.isArray(L.entries)||!L.entries.length)return null;
 const day=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate()),iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 const now=day(new Date()),from=iso(new Date(now-6*864e5)),days=new Set(L.entries.map(e=>String(e.date||'').slice(0,10)));
 const min=L.entries.filter(e=>String(e.date||'').slice(0,10)>=from).reduce((a,e)=>a+(+e.min||0),0);
 let streak=0,d=new Date(now);if(!days.has(iso(d)))d=new Date(d-864e5);while(days.has(iso(d))){streak++;d=new Date(d-864e5)}
 return {min,streak,target:+L.target||0}}
/* ---------- tiles: grouped by what you want to do, not by where the code lives ---------- */
const isTeacher=()=>document.documentElement.dataset.role==='teacher'||(H$('scrole')||{}).value==='teacher';
function tiles(){const T=[
 {h:'Learn',ic:'📘',L:[
  ['Learning path','Every grade, step by step',['Learn'],/^Learning path$/,()=>{close();try{setDrawer(true)}catch(_){}}],
  ['Theory and quizzes','',['Learn'],/^Theory/],
  ['Technique guides','Bow hold, posture, intonation, shifting, tone',['Learn'],/^(Bow hold|Posture|Breathing|Embouchure)/],
  ['Scales and arpeggios','',['Learn'],/^Scales and arpeggios/],
  ['Rock school','Guitar: riffs, band and TAB',['Learn'],/^Rock school/]]},
 {h:'Practise',ic:'🎯',L:[
  ["Today's routine",'Warm-up to wrap-up, timed',['Practice'],/^Today's routine/],
  ['Listen and mark me','The coach hears you play',['Practice'],/^(Start|Stop) listening/],
  ['Practice log','Minutes, streak and notes',['Practice'],/^Practice log/],
  ['Weekly plan','',['Practice'],/^Weekly/],
  ['Takes and compare','Hear how you are going',['Practice'],/^Takes and compare/]]},
 {h:'Practice tools',ic:'🛠',L:[
  ['Tuner','',['Tools'],/^Tuner$/],
  ['Metronome','',['Tools'],/^Metronome$/],
  ['Drone','Play in tune against a held note',['Tools'],/^Drone/],
  ['Speed builder','Loop a section and speed it up',['Tools'],/^Speed builder/],
  ['Ear training','',['Tools'],/^Ear training/],
  ['Sight-reading','',['Tools'],/^Sight-reading/],
  ['Rhythm','',['Tools'],/^Rhythm/],
  ['Note reading','',['Tools'],/^Note reading/],
  ['Scale shuffle','',['Tools'],/^Scale shuffle/]]},
 {h:'Play and create',ic:'🎸',L:[
  ['Jam room','Play with a band and effects',['Jam'],/^Jam$/],
  ['Improvise over chords','Blues, jazz and modal tunes',['Workshop'],/^Improvisation/],
  ['Play in an ensemble','The coach plays the other parts',['Workshop'],/^Ensemble/],
  ['Motif lab','',['Jam'],/^Motif lab/],
  ['Looper and recordings','',['Jam'],/^Looper/]]},
 {h:'My music',ic:'🎼',L:[
  ['Open music','Pieces, scales or your own file',['File'],/^Open music/],
  ['Recent files','',['File'],/^Recent files/],
  ['Simplify music for a grade','Auto arranger',['Tools'],/^Auto arranger/],
  ['Save as MusicXML or MIDI','',['File'],/^Save as MusicXML/],
  ['Summary for my teacher','',['Practice','File'],/^Summary for my teacher/]]}];
 if(isTeacher())T.unshift({h:'Teacher',ic:'🧑‍🏫',L:[
  ['Teacher tools','',['Teacher'],/^Teacher tools/],
  ['Practice logs','Students’ minutes and comments',['Teacher'],/^Practice logs/],
  ['Simplify music for a grade','Arrange for each student’s grade',['Tools'],/^Auto arranger/],
  ['Ensemble pieces','',['Workshop'],/^Ensemble/],
  ['Remote lessons','Lag check and play along on a call',['Tools'],/^(Remote lessons|Set up the call)/]]});
 return T}
let tileRuns=[];
/* ---------- the start screen as a hub (interface thread, round 5, 22 Dec 2026): Dorico's Hub has a list of
   sections down the left, the chosen list in the middle and the open/new buttons along the bottom.
   Here: Continue, Recent, Learn, Practise, Create, My music (and Teacher) down the left; help on the right on wide screens. ---------- */
const HUBREC='sc-hub-recent';
try{const ls2=loadStep;loadStep=function(g,i){const r=ls2.apply(this,arguments);try{const L=(hst.get(HUBREC,[])||[]).filter(x=>!(x.k==='step'&&x.inst===inst.id&&x.g===g&&x.i===i));L.unshift({k:'step',inst:inst.id,g,i,t:Date.now()});hst.set(HUBREC,L.slice(0,16))}catch(_){}return r}}catch(_){}
let HSEC='home',HFILES=null,hubRuns=[];
const hubAct=x=>{hubRuns.push(x);return hubRuns.length-1};
function whenTxt(t){if(!t)return '';const d=new Date(t),n=new Date(),day=x=>new Date(x.getFullYear(),x.getMonth(),x.getDate()).getTime(),dd=Math.round((day(n)-day(d))/864e5);
 if(dd<=0)return 'Today';if(dd===1)return 'Yesterday';if(dd<7)return d.toLocaleDateString(undefined,{weekday:'long'});return d.toLocaleDateString(undefined,{day:'numeric',month:'short'})}
function hubFiles(){if(HFILES)return HFILES;HFILES=[];try{if(window.SCFiles&&SCFiles.list)SCFiles.list().then(a=>{HFILES=(a||[]).slice(0,12);if(!H$('schome').hidden&&(HSEC==='recent'||HSEC==='home'||HSEC==='music'))draw()}).catch(()=>{})}catch(_){}return HFILES}
function hubRecent(){const steps=(hst.get(HUBREC,[])||[]).filter(x=>x.k==='step'&&x.inst===inst.id).map(x=>{let nm='';try{if(!PATHS[inst.id][x.g][x.i])return null;nm=stepName(x.g,x.i)}catch(_){return null}
  return {t:x.t,ic:'📘',nm,sub:gradeName(x.g)+' · step '+(x.i+1),run:{run:()=>{try{loadStep(x.g,x.i)}catch(e){console.error(e)}}}}}).filter(Boolean);
 const files=hubFiles().map(f=>({t:f.last,ic:'🎼',nm:f.name,sub:'File on this device',run:{run:()=>{try{SCFiles.openFile({name:f.name,arrayBuffer:async()=>f.bytes.slice(0)},{fromLib:true})}catch(e){console.error(e)}}}}));
 return steps.concat(files).sort((a,b)=>(b.t||0)-(a.t||0))}
function hubList(L,empty){if(!L.length)return `<p class="hbempty">${hesc(empty)}</p>`;
 return `<ul class="hblist">${L.map(x=>`<li><button type="button" data-hx="${hubAct(x.run)}"><span class="ic" aria-hidden="true">${x.ic}</span><span class="tx"><b>${hesc(x.nm)}</b><small>${hesc(x.sub||'')}</small></span><span class="wh">${hesc(whenTxt(x.t))}</span></button></li>`).join('')}</ul>`}
function hubTiles(heads){return `<div class="tiles">${tiles().filter(t=>heads.includes(t.h)).map(t=>{const L=t.L.map(([lb,sm,ms,re,fb])=>{const x=find(ms,re);if(!x&&!fb)return '';tileRuns.push(x||{run:fb});return `<button type="button" data-t="${tileRuns.length-1}">${hesc(lb)}${sm?`<small>${hesc(sm)}</small>`:''}</button>`}).join('');return L?`<section class="tile"><h4><span class="ic" aria-hidden="true">${t.ic}</span>${hesc(t.h)}</h4>${L}</section>`:''}).join('')}</div>`}
function hubGrades(N){return `<div class="hbgrades">${gKeys().map(g=>{const [dn,tt]=gradeDoneCount(g),pc=tt?Math.round(dn/tt*100):0;
  return `<button type="button" data-g="${hesc(g)}" ${N&&g===N.g?'aria-current="true"':''}><span class="gn">${hesc(gradeName(g))}</span><span class="bar" aria-hidden="true"><i style="width:${pc}%"></i></span><small>${dn&&dn===tt?'✓ done':dn?`${dn} of ${tt} steps`:`${tt} steps`}</small></button>`}).join('')}</div>`}
function hubHelp(){const H=[['Take the tour',['Help'],/^Take the tour/,'9 short stops round the screen'],['Help mode',['Help'],/^Help mode/,'Click anything to see what it does'],['Keyboard shortcuts',['Help'],/^Keyboard shortcuts/,''],['How it works and credits',['Help'],/^Developer page/,'For teachers and the curious']];
 const L=H.map(([lb,ms,re,sm])=>{const x=find(ms,re);return x?`<button type="button" data-hx="${hubAct(x)}">${hesc(lb)}${sm?`<small>${hesc(sm)}</small>`:''}</button>`:''}).join('');return L?`<aside class="hbside" aria-label="Help"><h4>Help and getting started</h4>${L}</aside>`:''}
function draw(){const B=H$('schomeIn');if(!B)return;tileRuns=[];hubRuns=[];
 const nm=((document.querySelector('.seg.inst [aria-pressed=true]')||{}).textContent||'your instrument').trim();
 const N=nextStep(),W=week(),T=isTeacher();
 const SECS=(T?[['teacher','🧑‍🏫','Teacher']]:[]).concat([['home','★','Continue'],['recent','🕘','Recent'],['learn','📘','Learn'],['practise','🎯','Practise'],['create','🎸','Create'],['music','🎼','My music']]);
 if(!SECS.some(s=>s[0]===HSEC))HSEC='home';
 let h=`<div class="top"><h2 id="schomeH">Strings Coach</h2><div class="who"><button type="button" data-h="inst" aria-label="Change instrument, now ${hesc(nm)}">🎻 ${hesc(nm)} ▾</button>${H$('scrole')?`<button type="button" data-h="role">${T?'Teacher':'Student'} ▾</button>`:''}</div></div>`;
 h+=`<div class="srch" role="search"><input id="schomeQ" type="search" placeholder="Search: tuner, slow down, scales, jazz, save…" aria-label="Search for a tool or lesson" autocomplete="off"></div>`;
 h+=`<div class="hub"><nav class="hbrail" aria-label="Start screen sections">${SECS.map(([k,i,l])=>`<button type="button" data-sec="${k}" ${k===HSEC?'aria-current="page"':''}><span class="i" aria-hidden="true">${i}</span>${l}</button>`).join('')}</nav><div class="hbmain">`;
 if(HSEC==='home'){
  if(N){const [,t]=gradeDoneCount(N.g);
   h+=`<div class="next"><div class="tx"><p class="k">${N.how==='first'?'Start here':N.how==='again'?'Keep going':'Up next'} · ${hesc(gradeName(N.g))} · step ${N.i+1} of ${t}</p><h3>${hesc(stepName(N.g,N.i))}</h3></div><button type="button" class="go" data-h="go">${N.how==='first'?'Start':'Continue'}</button><button type="button" class="alt" data-h="path">See every step</button></div>`}
  if(W)h+=`<p class="week">This week: ${W.min} minutes${W.target?` of ${W.target}`:''}${W.streak>1?` · ${W.streak} days in a row`:''}</p>`;
  const R=hubRecent().slice(0,4);if(R.length)h+=`<h4 class="hbh">Recent</h4>${hubList(R,'')}`;
  const Q=[["Today's routine",['Practice'],/^Today's routine/,'🎯'],['Tuner',['Tools'],/^Tuner$/,'🎚'],['Metronome',['Tools'],/^Metronome$/,'⏱'],['Jam room',['Jam'],/^Jam$/,'🎸']].map(([lb,ms,re,ic])=>{const x=find(ms,re);return x?`<button type="button" data-hx="${hubAct(x)}"><span aria-hidden="true">${ic}</span> ${hesc(lb)}</button>`:''}).join('');
  if(Q)h+=`<h4 class="hbh">Quick start</h4><div class="hbquick">${Q}</div>`;
  if(gKeys().length)h+=`<h4 class="hbh">Your grades</h4>${hubGrades(N)}`}
 else if(HSEC==='recent')h+=`<h4 class="hbh">Recent pieces and files on ${hesc(nm)}</h4>${hubList(hubRecent(),'Nothing yet. Pieces you open from the learning path and files you open will show here.')}`;
 else if(HSEC==='learn')h+=`<h4 class="hbh">Learning path for ${hesc(nm)}</h4>${hubGrades(N)}${hubTiles(['Learn'])}`;
 else if(HSEC==='practise')h+=hubTiles(['Practise','Practice tools']);
 else if(HSEC==='create')h+=hubTiles(['Play and create']);
 else if(HSEC==='music'){const F=hubFiles().map(f=>({t:f.last,ic:'🎼',nm:f.name,sub:Math.max(1,Math.round(f.size/1024))+' KB',run:{run:()=>{try{SCFiles.openFile({name:f.name,arrayBuffer:async()=>f.bytes.slice(0)},{fromLib:true})}catch(e){console.error(e)}}}}));
  h+=hubTiles(['My music'])+`<h4 class="hbh">Files on this device</h4>${hubList(F,'No files yet. Open a MusicXML or MIDI file and it is kept here.')}`}
 else if(HSEC==='teacher')h+=hubTiles(['Teacher']);
 const op=find('File',/^Open a MusicXML or MIDI/),sc=find('File',/^Load a scale or arpeggio/);
 h+=`<div class="hbbar">${op?`<button type="button" data-hx="${hubAct(op)}">Open a file…</button>`:''}${sc?`<button type="button" data-hx="${hubAct(sc)}">Scale or arpeggio…</button>`:''}<span class="sp"></span><button type="button" class="pri" data-h="close">Go to the music</button></div>`;
 h+=`</div>${hubHelp()}</div>`;
 h+=`<div class="foot"><label><input type="checkbox" id="schomeOn" ${hst.get('sc-ux-home',true)?'checked':''}> Show this when the coach opens</label><button type="button" data-h="all">Every menu and setting</button><button type="button" data-bkopen>Save or restore everything</button></div>`;
 B.innerHTML=h;
 /* on phones and upright iPads the hub ends exactly where the tab bar starts */
 try{const tb=H$('sctabbar'),hm=H$('schome');const r=tb&&tb.getBoundingClientRect();hm.style.bottom=r&&r.height>0?Math.max(0,Math.round(innerHeight-r.top))+'px':''}catch(_){}}
document.addEventListener('click',e=>{if(!e.target.closest||!e.target.closest('#schome'))return;const s=e.target.closest('[data-sec]');if(s){HSEC=s.dataset.sec;if(HSEC==='recent'||HSEC==='music')HFILES=null;draw();const f=H$('schome').querySelector(`[data-sec="${HSEC}"]`);if(f)f.focus();return}
 const x=e.target.closest('[data-hx]');if(x){run(hubRuns[+x.dataset.hx])}});
/* each time the start screen closes it goes back to Continue, so it always opens on the next step */
setTimeout(()=>{const el=H$('schome');if(el)new MutationObserver(()=>{if(el.hidden)HSEC='home'}).observe(el,{attributes:true,attributeFilter:['hidden']})},0);
document.head.insertAdjacentHTML('beforeend',`<style id="schubcss">
.schome .in{max-width:1180px}
.schome .hub{display:grid;grid-template-columns:190px minmax(0,1fr) 240px;gap:18px;align-items:start}
.schome .hbrail{display:flex;flex-direction:column;gap:2px;position:sticky;top:0}
.schome .hbrail button{display:flex;align-items:center;justify-content:flex-start;gap:10px;min-height:44px;padding:0 12px;border:0;border-radius:10px;background:none;font-size:15px;font-weight:500;color:var(--ink);text-align:left}
.schome .hbrail button .i{width:22px;text-align:center}
.schome .hbrail button:hover{background:var(--stage)}
.schome .hbrail button[aria-current=page]{background:var(--card);box-shadow:inset 3px 0 0 var(--acc),0 0 0 1px var(--line);font-weight:600}
.schome .hbmain{min-width:0;display:flex;flex-direction:column}
.schome .hbh{margin:18px 0 8px;font-size:13px;letter-spacing:.02em;color:var(--mute);font-weight:600;text-transform:uppercase}
.schome .hbmain>.hbh:first-child{margin-top:0}
.schome .hblist{list-style:none;margin:0;padding:0;background:var(--card);border:1px solid var(--line);border-radius:12px;overflow:hidden}
.schome .hblist li+li{border-top:1px solid var(--line)}
.schome .hblist button{display:flex;align-items:center;gap:12px;width:100%;min-height:56px;padding:8px 14px;border:0;border-radius:0;background:none;text-align:left;color:var(--ink)}
.schome .hblist button:hover{background:var(--stage)}
.schome .hblist .ic{font-size:20px;width:26px;text-align:center}
.schome .hblist .tx{flex:1;min-width:0}.schome .hblist b{display:block;font-weight:600;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.schome .hblist small{color:var(--mute);font-size:12.5px}.schome .hblist .wh{color:var(--mute);font-size:13px;flex:none}
.schome .hbempty{color:var(--mute);background:var(--card);border:1px dashed var(--line);border-radius:12px;padding:16px;margin:0}
.schome .hbquick{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
.schome .hbquick button{justify-content:flex-start;min-height:52px;border:1px solid var(--line);border-radius:12px;background:var(--card);font-size:15px;font-weight:500;justify-content:flex-start;padding:0 14px;gap:8px}
.schome .hbgrades{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin-bottom:16px}
.schome .hbgrades button{display:flex;flex-direction:column;align-items:stretch;gap:6px;min-height:72px;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--card);text-align:left;color:var(--ink)}
.schome .hbgrades button[aria-current=true]{border-color:var(--acc);box-shadow:0 0 0 1px var(--acc)}
.schome .hbgrades .gn{font-weight:600;font-size:15px}.schome .hbgrades small{color:var(--mute);font-size:12.5px}
.schome .hbgrades .bar{height:6px;border-radius:3px;background:var(--line);overflow:hidden}.schome .hbgrades .bar i{display:block;height:100%;background:var(--f2,#3c8c5a)}
.schome .hbbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:18px;padding-top:14px;border-top:1px solid var(--line)}
.schome .hbbar .sp{flex:1}
.schome .hbbar button{min-height:44px;padding:0 16px;border:1px solid var(--line);border-radius:10px;background:var(--card);font-size:15px}
.schome .hbbar .pri{background:var(--acc);border-color:var(--acc);color:var(--acc-ink);font-weight:600}
.schome .hbside{display:flex;flex-direction:column;gap:2px;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px}
.schome .hbside h4{margin:0 0 6px;font-size:13px;letter-spacing:.02em;color:var(--mute);font-weight:600;text-transform:uppercase}
.schome .hbside button{display:block;width:100%;min-height:44px;padding:6px 8px;border:0;border-radius:8px;background:none;text-align:left;font-size:15px;font-weight:500;color:var(--ink)}
.schome .hbside button:hover{background:var(--stage)}.schome .hbside small{display:block;color:var(--mute);font-weight:400;font-size:12.5px}
.schome .next{margin-bottom:12px}
@media(max-width:1100px){.schome .hub{grid-template-columns:170px minmax(0,1fr)}.schome .hbside{grid-column:2}}
@media(max-width:700px){.schome .hub{grid-template-columns:minmax(0,1fr);gap:12px}.schome .hbside{grid-column:1}
 .schome .hbrail{flex-direction:row;overflow-x:auto;position:static;gap:6px;margin:0 -12px;padding:0 12px 4px;scrollbar-width:none}
 .schome .hbrail button{flex:none;border:1px solid var(--line);border-radius:999px;background:var(--card);padding:0 14px}
 .schome .hbrail button[aria-current=page]{box-shadow:none;border-color:var(--acc);color:var(--acc)}
 .schome .hbbar .sp{display:none}.schome .hbbar button{flex:1 1 auto}}
</style>`);
/* ---------- open and close ---------- */
let back=null;
function open(){back=document.activeElement;try{SCUI.refresh&&0}catch(_){}document.querySelectorAll('.scdd').forEach(e=>e.hidden=true);if(H$('scdrawer'))H$('scdrawer').hidden=true;
 draw();H$('schome').hidden=false;H$('schomeB').setAttribute('aria-expanded','true');tab('home');const f=H$('schome').querySelector('.go')||H$('schomeQ');if(f)f.focus()}
function close(){if(H$('schome').hidden)return;H$('schome').hidden=true;H$('schomeB').setAttribute('aria-expanded','false');tab('');if(back&&back.focus&&document.contains(back)&&!H$('schome').contains(back))try{back.focus()}catch(_){}}
document.body.insertAdjacentHTML('beforeend',`<div class="schome" id="schome" role="dialog" aria-modal="false" aria-labelledby="schomeH" hidden><div class="in" id="schomeIn"></div></div>`);
H$('scmenus').insertAdjacentHTML('beforebegin',`<button type="button" class="schomeB" id="schomeB" aria-controls="schome" aria-expanded="false" title="Start screen"><span aria-hidden="true">⌂</span> Home</button>`);
const word=document.querySelector('.scword');if(word){word.setAttribute('role','button');word.tabIndex=0;word.title='Start screen';word.addEventListener('click',()=>H$('schome').hidden?open():close());word.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}})}
H$('schomeB').addEventListener('click',()=>H$('schome').hidden?open():close());
H$('schome').addEventListener('click',e=>{const t=e.target.closest('[data-t]');if(t){run(tileRuns[+t.dataset.t]);return}
 const g=e.target.closest('[data-g]');if(g){openGrade(g.dataset.g);return}
 const b=e.target.closest('[data-h]');if(!b)return;const k=b.dataset.h;
 if(k==='go'){const N=nextStep();if(N){close();try{loadStep(N.g,N.i)}catch(err){console.error(err)}}}
 else if(k==='path'){const N=nextStep();if(N)openGrade(N.g);else{close();try{setDrawer(true)}catch(_){}}}
 else if(k==='inst'){close();setTimeout(()=>{const p=H$('scpick');if(p)p.click();else if(H$('scburger'))H$('scburger').click()},0)}
 else if(k==='role'){const s=H$('scrole');if(s){s.value=isTeacher()?'student':'teacher';s.dispatchEvent(new Event('change',{bubbles:true}));setTimeout(draw,30)}}
 else if(k==='all'){close();setTimeout(()=>{if(innerWidth<=820&&H$('scburger'))H$('scburger').click();else SCUI.open('File')},0)}
 else if(k==='close')close()});
H$('schome').addEventListener('change',e=>{if(e.target.id==='schomeOn')hst.set('sc-ux-home',e.target.checked)});
H$('schome').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}
 else if(e.target.id==='schomeQ'&&e.key==='Enter'){e.preventDefault();const q=e.target.value;close();SCUI.find();const i=H$('scq');if(i){i.value=q;i.dispatchEvent(new Event('input',{bubbles:true}));i.focus()}}});
H$('schome').addEventListener('input',e=>{if(e.target.id!=='schomeQ')return;const q=e.target.value;if(q.trim().length<2)return;close();SCUI.find();const i=H$('scq');if(i){i.value=q;i.dispatchEvent(new Event('input',{bubbles:true}));i.focus();try{i.setSelectionRange(q.length,q.length)}catch(_){}}});
/* the start screen follows instrument and role changes while it is open */
const seg=document.querySelector('.seg.inst');if(seg)new MutationObserver(()=>{if(!H$('schome').hidden)draw()}).observe(seg,{subtree:true,attributes:true,attributeFilter:['aria-pressed']});
/* ---------- phone tab bar: Home, Learn, Practise, Tools, Find ---------- */
app.insertAdjacentHTML('beforeend',`<nav class="sctabbar" id="sctabbar" aria-label="Main sections">${[['home','⌂','Home'],['learn','📘','Learn'],['practice','🎯','Practise'],['tools','🛠','Tools'],['find','⌕','Find']].map(([k,i,l])=>`<button type="button" data-tb="${k}"><span class="i" aria-hidden="true">${i}</span>${l}</button>`).join('')}</nav>`);
function tab(k){document.querySelectorAll('#sctabbar [data-tb]').forEach(b=>{if(b.dataset.tb===k)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')})}
function phoneSection(m){close();const D=H$('scdrawer'),B=H$('scburger');if(!D||!B)return;if(D.hidden)B.click();setTimeout(()=>{D.querySelectorAll('details[data-dm]').forEach(d=>d.open=d.dataset.dm===m);const s=D.querySelector(`details[data-dm="${m}"] summary`);if(s){s.scrollIntoView({block:'start'});s.focus()}},0)}
H$('sctabbar').addEventListener('click',e=>{const b=e.target.closest('[data-tb]');if(!b)return;const k=b.dataset.tb;
 if(k==='home'){H$('schome').hidden?open():close();return}
 if(k==='find'){close();SCUI.find();tab('find');return}
 const m={learn:'Learn',practice:'Practice',tools:'Tools'}[k];const D=H$('scdrawer');
 if(D&&!D.hidden&&b.getAttribute('aria-current')==='page'){H$('scburger').click();tab('');return}
 phoneSection(m);tab(k)});
if(H$('scburger'))H$('scburger').addEventListener('click',()=>setTimeout(()=>{if(H$('scdrawer').hidden)tab('')},0));
/* ---------- menu entries ---------- */
(window.SCMenuQueue=window.SCMenuQueue||[]).push(['add',{menu:'View',id:'ux-home',label:'Start screen',run:open,group:'Start',order:-10,keywords:'home start begin dashboard next step continue'}],
 ['add',{menu:'Help',id:'ux-start',label:'Getting started',run:open,group:'Start',order:-10,keywords:'home start begin new first time how'}]);
/* ---------- keys: Alt+H opens the start screen ---------- */
document.addEventListener('keydown',e=>{if(e.altKey&&!e.ctrlKey&&!e.metaKey&&(e.key==='h'||e.key==='H'||e.code==='KeyH')){e.preventDefault();H$('schome').hidden?open():close()}
 else if(e.key==='Escape'&&!H$('schome').hidden&&H$('scpal').hidden&&H$('scdd').hidden){close()}},true);
window.SCHome={open,close,draw,next:nextStep};
if(hst.get('sc-ux-home',true))setTimeout(()=>{if(H$('schome').hidden&&!location.hash)open()},60);
})();

