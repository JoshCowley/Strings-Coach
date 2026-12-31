/* ===================== Help: developer page, hover help, note fingering pop-ups, help mode and tour (help thread, Dec 18) =====================
   Runs inside the main script, before the window.SCMain anchor, so it can read events, sol, inst and the note helpers.
   Settings only in localStorage sc-help. Nothing leaves the device. Source: strings-coach-help/src/help.js */
(()=>{
const H$=id=>document.getElementById(id);if(H$('schelpB')||H$('schtip'))return;
{const st=document.createElement('style');st.id='schelpcss';st.textContent='#schtip{position:fixed;z-index:90;max-width:min(320px,calc(100vw - 12px));background:var(--card,#fff);color:var(--ink,#222);border:1px solid var(--line,#ccc);border-radius:10px;box-shadow:0 10px 28px rgba(0,0,0,.2);padding:9px 12px;font:400 14px/1.4 Inter,system-ui,sans-serif;pointer-events:auto}\n#schtip .hph{display:block;font-weight:600;margin-bottom:3px}#schtip .hpsub{display:block;color:var(--mute,#666);font-size:13px;margin:4px 0}\n#schtip .hpft{margin-top:6px;font-size:13px;color:var(--mute,#666)}#schtip kbd{font:600 12px/1 ui-monospace,monospace;border:1px solid var(--line,#ccc);border-bottom-width:2px;border-radius:5px;padding:2px 5px;background:var(--bg,#f6f6f6);color:var(--ink,#222)}\n#schtip .hplink{border:0;background:none;padding:4px 0;color:var(--acc-ink,#1a5fb4);text-decoration:underline;cursor:pointer;font:inherit;min-height:0}\n#schtip .hprow{display:flex;gap:8px;align-items:center;margin:3px 0}#schtip .hprow .badge{flex:none;font-style:normal}\n#schtip .hpwarn{margin-top:4px;font-size:13px;font-weight:600;color:var(--acc-ink,#8a4b00)}#schtip .bowg{display:inline-block;width:22px;text-align:center}\n#schtip .hpwc{margin:6px 0;max-width:150px}#schtip .hpwc svg{width:100%;height:auto;max-height:180px}\n.schelpB{min-width:32px;min-height:32px;border-radius:50%;border:1px solid var(--line,#ccc);background:var(--card,#fff);color:var(--ink,#222);font:700 15px/1 Inter,system-ui,sans-serif;cursor:pointer;margin:0 4px;padding:0}\n.schelpB[aria-pressed="true"]{background:var(--acc,#2f7de1);color:#fff;border-color:var(--acc,#2f7de1)}\nbody.schm *{cursor:help!important}body.schm #schmbar *{cursor:pointer!important}\n#schmbar{position:fixed;z-index:89;left:50%;transform:translateX(-50%);bottom:max(12px,env(safe-area-inset-bottom));display:flex;gap:10px;align-items:center;background:var(--ink,#222);color:var(--bg,#fff);border-radius:22px;padding:6px 6px 6px 14px;font:500 14px/1.3 Inter,system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25);max-width:calc(100vw - 16px)}\n#schmbar button{min-height:36px;border-radius:18px;border:0;padding:0 14px;background:var(--bg,#fff);color:var(--ink,#222);font:600 14px Inter,system-ui,sans-serif;cursor:pointer}\n#schtour{position:fixed;inset:0;z-index:88;pointer-events:none}\n#schtourh{position:fixed;border-radius:10px;box-shadow:0 0 0 3px var(--acc,#2f7de1),0 0 0 9999px rgba(0,0,0,.42);transition:all .2s;pointer-events:none}\n#schtourc{position:fixed;pointer-events:auto;width:min(320px,calc(100vw - 16px));background:var(--card,#fff);color:var(--ink,#222);border:1px solid var(--line,#ccc);border-radius:12px;box-shadow:0 14px 34px rgba(0,0,0,.25);padding:12px 14px;font:400 14px/1.45 Inter,system-ui,sans-serif}\n#schtourc h3{margin:2px 0 4px;font:600 16px/1.3 Inter,system-ui,sans-serif}#schtourc p{margin:0 0 8px}#schtourc .hpstep{font-size:12px;color:var(--mute,#666);margin:0}\n.hpbar{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.hpbar .hpsp{flex:1}.hpbar button{min-height:40px}\n#schoffer{position:fixed;z-index:87;right:12px;bottom:max(12px,env(safe-area-inset-bottom));display:flex;gap:8px;align-items:center;flex-wrap:wrap;max-width:min(420px,calc(100vw - 24px));background:var(--card,#fff);color:var(--ink,#222);border:1px solid var(--line,#ccc);border-radius:12px;box-shadow:0 10px 28px rgba(0,0,0,.2);padding:10px 12px;font:400 14px/1.4 Inter,system-ui,sans-serif}\n#schoffer span{flex:1 1 200px}#schoffer button{min-height:40px}\n#devpanel .hpdev{max-width:780px;font-size:15px;line-height:1.5}#devpanel .hpdl{color:var(--mute,#666)}\n#devpanel .hptoc{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 4px}#devpanel .hptoc a{border:1px solid var(--line,#ccc);border-radius:14px;padding:4px 10px;font-size:13px;text-decoration:none;color:var(--ink,#222)}\n#devpanel section{scroll-margin-top:60px}#devpanel .hptab{border-collapse:collapse;font-size:13px;width:100%}#devpanel .hptab th,#devpanel .hptab td{border-bottom:1px solid var(--line,#ddd);text-align:left;padding:4px 6px;vertical-align:top}\n.hpnote{margin-top:6px}.hpnote button{min-height:40px}\n@media (max-width:820px){.schelpB{min-width:40px;min-height:40px}}\n@media (hover:none){#schtip .hpft:has(kbd){display:none}}';document.head.appendChild(st)}
const hesc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const HMAC=/Mac|iP(hone|ad|od)/.test(navigator.platform||''),HMOD=HMAC?'⌘':'Ctrl ';
const HS=Object.assign({tips:false,notes:false,press:false,tour:0,offer:1},(()=>{try{return JSON.parse(localStorage.getItem('sc-help')||'{}')||{}}catch(_){return{}}})());
const hsave=()=>{try{localStorage.setItem('sc-help',JSON.stringify(HS))}catch(_){}};
/* Dec 21: pop-ups were getting in the way, so they start off; anyone who saved the old defaults gets the new ones once */
if(!(HS.v>=2)){HS.tips=HS.notes=HS.press=false;HS.offer=1;HS.v=2;hsave()}

/* ---------- 1 what each part of the coach does: [selector, title, words, {key, guide}] ---------- */
const G=w=>({guide:w});
const HELP=[
 ['.scmb[data-m="File"]','File','Open music from your device, save it as MusicXML or MIDI, and find your recordings.',{key:HMOD+'O'}],
 ['.scmb[data-m="Edit"]','Edit','Change the fingering, set up your microphone and speakers, and open Preferences.',{key:HMOD+','}],
 ['.scmb[data-m="View"]','View','Choose what you see: the hand, finger guides, note names, the lesson panel, highlights and more.'],
 ['.scmb[data-m="Learn"]','Learn','The learning path grade by grade: pieces, scales, studies, theory and the technique guides.'],
 ['.scmb[data-m="Practice"]','Practice','Play to the microphone and get marked, plan your practice, and look back at your takes.'],
 ['.scmb[data-m="Workshop"]','Workshop','Lessons in improvising, playing in a group, bowing and extra techniques.'],
 ['.scmb[data-m="Jam"]','Jam','Play along with a backing band, loop yourself, try sound effects and make up tunes.'],
 ['.scmb[data-m="Tools"]','Tools','Tuner, Metronome studio, practice games, the auto arranger and audio setup.'],
 ['.scmb[data-m="Teacher"]','Teacher','Tools for teachers: students’ files, feedback, routines and practice loop settings.'],
 ['.scmb[data-m="Help"]','Help','Getting started, the tour, help mode, keyboard shortcuts and the developer page.'],
 ['#schelpB','Help mode','Press this, then click or tap anything to find out what it does. Press it again when you’re done.',{key:'F1'}],
 ['#scfind','Find a function','Type what you want to do, like “slow down” or “tuner”, and pick it from the list.',{key:HMOD+'K'}],
 ['#scrole','Student or teacher','Teacher shows extra tools for setting work and giving feedback.'],
 ['#scpick','Instrument','Choose your instrument. The music, fingering and 3D instrument change to match.'],
 ['.scword','Start screen','Go back to the start screen to pick what to do next.',{key:'Alt H'}],
 ['#scburger','Menu','All the menus in one list.'],
 ['#sccustB','Customise the toolbar','Choose which buttons the toolbar shows.'],
 ['#scrail [data-rk="start"]','Back to the start','Jump back to the first note.'],
 ['#scrail [data-rk="prev"],#prev','Previous note','Step back one note. The 3D instrument shows how to play it.',{key:'←'}],
 ['#scrail [data-rk="play"],#play','Play','Hear the music while the cursor and the fingers move along. Press again to pause.',{key:'Space'}],
 ['#scrail [data-rk="next"],#next','Next note','Step forward one note.',{key:'→'}],
 ['#scrail [data-rk="slow"],[data-pct="-5"]','Slower','Slows the music down by 5%. Slow practice builds accuracy.'],
 ['#scrail [data-rk="fast"],[data-pct="5"]','Faster','Speeds the music up by 5%.'],
 ['#scrailbpm,#bpm','Speed','Beats per minute. Type a number, or use − and +.'],
 ['#scrail [data-rk="tempo"]','Speed and metronome','Change the speed and turn the metronome on or off.'],
 ['#scrail [data-rk="metro"],#metro','Metronome','Tick it for a click all through the piece. Leave it unticked for one bar of count-in, then just the music. It follows the piece’s time signature and speed.'],
 ['#scvzmic','Listen','Turns on the microphone so the coach can hear you. Nothing leaves this device.'],
 ['#scvzsz','Size','Makes the intonation display smaller or bigger.'],
 ['#scvz','Intonation','Shows how in tune you are. Above the middle is sharp (too high), below is flat (too low). Try to stay in the green band.',G('intonation')],
 ['#fingBtn','Edit fingering','Change the finger or string for the selected note, if your teacher shows you another way.'],
 ['#mic','Listen','Turns the microphone on so the coach can hear you play. Nothing is recorded unless you choose to.'],
 ['#tunerBtn','Tuner','Play one string at a time and tune until the needle sits in the middle.',G('intonation')],
 ['#pmode','Practice mode','Choose how you want to practise, then press Start.'],
 ['#pstart','Start','Starts the practice mode you chose.'],
 ['#cv','3D instrument','Shows where each finger goes for the current note. Drag to turn it, scroll or pinch to zoom.'],
 ['.vseg [data-v="whole"]','Whole view','Shows the whole instrument.'],
 ['.vseg [data-v="neck"]','Neck view','Zooms in on the fingerboard, where the fingers go.'],
 ['.vseg [data-v="strings"]','Strings view','Looks along the strings, so you can see which string each finger is on.'],
 ['#now','This note','The note to play now: its string, finger and position. It also warns you before a shift and tells you the bow direction.',G('shifting')],
 ['#scstat','Status bar','Messages from the coach, where you are in the piece, and your marking level.'],
 ['#sclesson','Lesson panel','The step you’re working on, with what to practise and what to listen for.'],
 ['.sctabbar [data-tb="home"]','Home','The start screen.'],
 ['.sctabbar [data-tb="learn"]','Learn','The learning path, scales and technique guides.'],
 ['.sctabbar [data-tb="practice"]','Practise','Listening, marking and planning your practice.'],
 ['.sctabbar [data-tb="tools"]','Tools','Tuner, metronome, games and more.'],
 ['.sctabbar [data-tb="find"]','Find','Type what you want to do.'],
 ['#pgrades','Grades','Pick a grade to see its pieces, studies, scales and theory. A tick means you’ve finished it.'],
 ['#replist,#repadd','Repertoire checklist','Add the pieces your teacher chose and tick them off when they’re ready.'],
 ['#skey,#stype,#soct,#spat,#sbpm','Scales and arpeggios','Choose a key, type, number of octaves and speed, then press Load scale.'],
 ['#sload','Load scale','Puts the scale in the music, fingered for your instrument.'],
 ['label[for="file"]','Open a file','Open a MusicXML or MIDI file from your device. It stays on your device.'],
 ['[data-guide]','Technique guide','Opens a short guide with pictures and tips for this skill.'],
 ['.cphead [aria-label^="Close"],.dh [aria-label="Close"]','Close','Closes this window.',{key:'Esc'}]
];
const HSEL=HELP.map(h=>h[0]).join(',');
function helpFor(el){
 if(!el||!el.closest)return null;
 const d=el.closest('[data-help]');
 for(let n=el,k=0;n&&n!==document.body&&k<8;n=n.parentElement,k++){
  if(d===n){const p=d.dataset.help.split('|');return{el:n,h:{t:p[0],w:p[1]||''}}}
  if(n.matches&&n.matches(HSEL)){const h=HELP.find(x=>n.matches(x[0]));if(h)return{el:n,h:{t:h[1],w:h[2],key:(h[3]||{}).key,guide:(h[3]||{}).guide}}}
 }
 return null}

/* ---------- 2 how to play a note in the score ---------- */
const ORD=['1st','2nd','3rd','4th','5th','6th'];
function noteIdx(el){const g=el&&el.closest&&el.closest('#score [id^="vf-e"]');if(!g)return -1;const m=/^vf-e(\d+)_/.exec(g.id);return m?+m[1]:-1}
function noteCard(i){
 try{
  const e=events[i],c=sol[i];if(!e)return null;
  if(inst.wind){
   if(!c)return{t:e.ns.map(n=>wWritten(n)).join(' '),w:`Too low or too high for the ${hesc(inst.name.toLowerCase())} in the coach.`,raw:1};
   const n=e.ns.find(x=>x.m===c.ms[0])||{m:c.ms[0]};
   return{t:wWritten(n),raw:1,w:`<span class="hpsub">Sounds ${hesc(concertName(n))} (concert pitch)</span><div class="hpwc">${windChart(c.wind)}</div><div>${hesc(windWords(c.wind))}</div>`}}
  if(!c)return{t:e.ns.map(written).join(' '),w:`Can’t be played on the ${hesc(inst.name.toLowerCase())} as written.`,raw:1};
  const gtr=inst.id==='guitar';
  const rows=c.ms.map((m,k)=>{const f=c.fs[k],n=e.ns.find(x=>x.m===m)||{m},s=c.ss[k];
   const sn=hesc(inst.str[s])+' string'+(gtr?` (${ORD[s]||''})`:'');
   const fw=f===0?'open string':f==='T'?'thumb':'finger '+f;
   const fr=gtr&&f!==0?`, fret ${m-inst.open[s]}`:'';
   return `<div class="hprow"><i class="badge b${f===0?'0':f}">${f===0?'0':f}</i><span><b>${hesc(written(n))}</b> · ${sn}, ${fw}${fr}</span></div>`}).join('');
  let x=`<div class="hpsub">${hesc(posLabel(inst,c))}</div>`;
  if(i>0&&isShift(i)){const a=sol[i-1];x+=`<div class="hpwarn">Shift ${c.fr.p>a.fr.p||c.fr.kind==='thumb'?'up':'down'} from ${hesc(posLabel(inst,a).split(' ·')[0])}</div>`}
  if(bows[i])x+=`<div class="hprow"><b class="bowg">${bows[i]==='down'?'⊓':'V'}</b>${bows[i]==='down'?'Down-bow':'Up-bow'}</div>`;
  if(e.ns.some(n=>n.moved))x+='<div class="hpwarn">Moved by an octave to fit the instrument</div>';
  return{t:c.ms.length>1?'Chord':'How to play it',w:rows+x,raw:1}
 }catch(_){return null}}

/* ---------- 3 the pop-up ---------- */
document.body.insertAdjacentHTML('beforeend',`<div id="schtip" role="tooltip" hidden></div><div id="schmbar" role="status" hidden><span>Help mode: click or tap anything to see what it does.</span><button type="button" id="schmX">Finish</button></div>`);
const TIP=H$('schtip');let tipFor=null,tipSticky=false,showT=0,hideT=0,autoT=0,restoreTitle=null;
function tipHTML(h){return `<b class="hph">${hesc(h.t)}</b>${h.raw?h.w:hesc(h.w)}${h.key?`<div class="hpft">Shortcut: <kbd>${hesc(h.key)}</kbd></div>`:''}${h.guide?`<div class="hpft"><button type="button" class="hplink" data-guide="${hesc(h.guide)}">Learn more in the technique guide</button></div>`:''}${h.foot?`<div class="hpft">${hesc(h.foot)}</div>`:''}`}
function place(r,px,py){TIP.style.left='0px';TIP.style.top='0px';const w=TIP.offsetWidth,h=TIP.offsetHeight,W=innerWidth,Hh=innerHeight;
 let x,y;if(r){x=r.left+r.width/2-w/2;y=r.bottom+8;if(y+h>Hh-6)y=r.top-h-8}else{x=px+14;y=py+18;if(y+h>Hh-6)y=py-h-12;if(x+w>W-6)x=px-w-14}
 TIP.style.left=Math.max(6,Math.min(x,W-w-6))+'px';TIP.style.top=Math.max(6,Math.min(y,Hh-h-6))+'px'}
function tipShow(el,h,o={}){clearTimeout(showT);clearTimeout(hideT);clearTimeout(autoT);if(!h)return;untitle();
 if(el&&el.hasAttribute&&el.hasAttribute('title')){restoreTitle=[el,el.getAttribute('title')];el.removeAttribute('title')}
 TIP.innerHTML=tipHTML(h);TIP.hidden=false;tipFor=el;tipSticky=!!o.sticky;TIP.classList.toggle('hpnote',!!o.note);
 place(o.at?null:(el&&el.getBoundingClientRect?el.getBoundingClientRect():null),o.at&&o.at[0],o.at&&o.at[1]);
 if(o.auto)autoT=setTimeout(tipHide,o.auto)}
function untitle(){if(restoreTitle){const[el,t]=restoreTitle;if(el&&!el.hasAttribute('title'))el.setAttribute('title',t);restoreTitle=null}}
function tipHide(){clearTimeout(showT);clearTimeout(hideT);clearTimeout(autoT);TIP.hidden=true;tipFor=null;tipSticky=false;untitle()}
const menuOpen=()=>[...document.querySelectorAll('.scdd')].some(x=>!x.hidden);

/* mouse and pen: hover */
let lastNote=-1;
document.addEventListener('pointerover',e=>{
 if(e.pointerType==='touch'||HM.on||e.buttons)return;if(TIP.contains(e.target)){clearTimeout(hideT);return}
 const ni=HS.notes?noteIdx(e.target):-1;
 if(ni>=0){if(ni===lastNote&&!TIP.hidden)return;lastNote=ni;clearTimeout(hideT);clearTimeout(showT);const x=e.clientX,y=e.clientY,g=e.target.closest('[id^="vf-e"]');
  showT=setTimeout(()=>{const h=noteCard(ni);if(h){h.foot='Click to go to this note.';tipShow(g,h,{note:1})}},TIP.hidden?220:60);return}
 lastNote=-1;
 if(!HS.tips||tipSticky)return;
 const f=helpFor(e.target);
 if(!f){if(!TIP.hidden&&tipFor&&!tipFor.contains(e.target)){clearTimeout(hideT);hideT=setTimeout(tipHide,160)}return}
 if(f.el===tipFor&&!TIP.hidden){clearTimeout(hideT);return}
 if(f.el.closest('#scmenus')&&menuOpen())return;
 clearTimeout(showT);clearTimeout(hideT);showT=setTimeout(()=>{if(f.el.isConnected&&!menuOpen())tipShow(f.el,f.h)},TIP.hidden?450:90)},true);
document.addEventListener('pointerout',e=>{if(e.pointerType==='touch'||tipSticky)return;const to=e.relatedTarget;
 if(to&&(TIP.contains(to)||(tipFor&&tipFor.contains&&tipFor.contains(to))))return;
 if(to&&noteIdx(to)>=0)return;
 clearTimeout(showT);if(!TIP.hidden){clearTimeout(hideT);hideT=setTimeout(()=>{lastNote=-1;tipHide()},180)}},true);
TIP.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch'&&!tipSticky){clearTimeout(hideT);hideT=setTimeout(tipHide,180)}});
TIP.addEventListener('pointerenter',()=>clearTimeout(hideT));
TIP.addEventListener('click',e=>{if(e.target.closest('[data-guide]'))setTimeout(tipHide,0)});
document.addEventListener('pointerdown',e=>{if(TIP.contains(e.target))return;if(e.pointerType!=='touch'&&!HM.on){clearTimeout(showT);if(!TIP.hidden&&!tipSticky)tipHide()}},true);
addEventListener('scroll',e=>{if(!TIP.hidden&&!tipSticky&&!(e.target&&e.target.nodeType===1&&TIP.contains(e.target)))tipHide()},true);
/* keyboard: show the help for the focused control after a pause (keyboard focus only) */
let kbd=false;document.addEventListener('keydown',e=>{if(e.key==='Tab')kbd=true},true);document.addEventListener('pointerdown',()=>{kbd=false},true);
document.addEventListener('focusin',e=>{if(!kbd||!HS.tips||HM.on)return;const f=helpFor(e.target);if(!f||f.el.closest('#scmenus')){if(!tipSticky)tipHide();return}
 clearTimeout(showT);showT=setTimeout(()=>{if(document.activeElement&&f.el.contains(document.activeElement))tipShow(f.el,f.h)},700)});
document.addEventListener('focusout',()=>{if(kbd&&!tipSticky){clearTimeout(showT);tipHide()}});

/* touch: press and hold for help; a tap on a note shows how to play it */
let LP={t:0,x:0,y:0,el:null,fired:false,eat:false,tap:false};
document.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'||HM.on)return;if(TIP.contains(e.target))return;
 if(!TIP.hidden)tipHide();clearTimeout(LP.t);LP={t:0,x:e.clientX,y:e.clientY,el:e.target,fired:false,eat:false,tap:true};
 if(!HS.press)return;
 LP.t=setTimeout(()=>{const ni=noteIdx(LP.el);const f=ni>=0?null:helpFor(LP.el);const h=ni>=0?noteCard(ni):f&&f.h;if(!h)return;
  LP.fired=LP.eat=true;tipShow(ni>=0?LP.el.closest('[id^="vf-e"]'):f.el,h,{note:ni>=0,auto:7000})},550)},true);
document.addEventListener('pointermove',e=>{if(e.pointerType==='touch'&&LP.t&&Math.hypot(e.clientX-LP.x,e.clientY-LP.y)>10){clearTimeout(LP.t);LP.t=0;LP.tap=false}},true);
document.addEventListener('pointerup',e=>{if(e.pointerType==='touch'){clearTimeout(LP.t);LP.t=0}},true);
document.addEventListener('pointercancel',()=>{clearTimeout(LP.t);LP.t=0;LP.tap=false},true);
document.addEventListener('contextmenu',e=>{if(LP.fired){e.preventDefault();LP.fired=false}},true);
document.addEventListener('click',e=>{
 if(LP.eat){LP.eat=false;e.preventDefault();e.stopPropagation();return}
 if(HM.on)return hmClick(e);
 if(LP.tap&&HS.notes){LP.tap=false;const ni=noteIdx(e.target);if(ni>=0){const g=e.target.closest('[id^="vf-e"]');setTimeout(()=>{const h=noteCard(ni);if(h)tipShow(g,h,{note:1,auto:6000})},40)}}
 LP.tap=false},true);

/* ---------- 4 help mode: the next click or tap explains instead of acting ---------- */
const HM={on:false};
function helpMode(on){HM.on=on==null?!HM.on:!!on;document.body.classList.toggle('schm',HM.on);H$('schmbar').hidden=!HM.on;
 const b=H$('schelpB');if(b)b.setAttribute('aria-pressed',String(HM.on));tipHide();
 if(HM.on){try{document.querySelectorAll('.scdd').forEach(x=>x.hidden=true)}catch(_){}}
 try{window.SCMenu&&SCMenu.refresh&&SCMenu.refresh()}catch(_){}}
function hmClick(e){const t=e.target;
 if(t.closest('#schmbar')||t.closest('#schelpB')||TIP.contains(t))return;
 e.preventDefault();e.stopPropagation();
 const ni=noteIdx(t);if(ni>=0){const h=noteCard(ni);if(h){tipShow(t.closest('[id^="vf-e"]'),h,{sticky:1,note:1});return}}
 const f=helpFor(t);
 if(f)tipShow(f.el,f.h,{sticky:1});
 else tipShow(null,{t:'Nothing to explain here',w:'Try a button, a menu name, the 3D instrument, a note in the music or the intonation display.'},{sticky:1,at:[e.clientX,e.clientY]})}
H$('schmX').addEventListener('click',()=>helpMode(false));
document.addEventListener('keydown',e=>{
 if(e.key==='F1'){e.preventDefault();helpMode();return}
 if(e.key==='Escape'){if(TOUR.on){tourEnd();e.stopPropagation();return}if(!TIP.hidden){tipHide();if(!HM.on)return}if(HM.on){helpMode(false);e.stopPropagation()}}},true);

/* the ? button in the menu bar */
{const f=H$('scfind'),bar=H$('scbar');const html=`<button type="button" class="schelpB" id="schelpB" aria-pressed="false" aria-label="Help mode: click anything to see what it does">?</button>`;
 if(f)f.insertAdjacentHTML('beforebegin',html);else if(bar)bar.insertAdjacentHTML('beforeend',html);
 const b=H$('schelpB');if(b)b.addEventListener('click',e=>{e.preventDefault();helpMode()})}

/* ---------- 5 the tour ---------- */
const TSTEPS=[
 ['#scmenus,#scburger','Menus','Everything the coach can do lives in these menus. Learn has the graded path, Practice has listening and marking, Tools has the tuner and games.'],
 ['#scfind','Find a function','Can’t find something? Type what you want, like “slow down” or “tuner”.'],
 ['#scpick','Your instrument','Choose your instrument here.'],
 ['#cv','The 3D instrument','Shows where each finger goes for the note you’re on. Drag to turn it.'],
 ['#now','This note','Names the note, string and finger, and warns you before a shift.'],
 ['#score','The music','Click a note to go there. To see how to play a note when you point at it or tap it, switch it on in the Help menu.'],
 ['#scrail','Play and speed','Play, pause and change the speed here. The metronome follows the piece.'],
 ['#scvz','Intonation','Press Listen and play: the line shows whether you’re sharp or flat.'],
 ['#schelpB','Help any time','Press ? (or F1), then click or tap anything to find out what it does. The Help menu has more.']
];
const TOUR={on:false,i:0,steps:[]};
document.body.insertAdjacentHTML('beforeend',`<div id="schtour" hidden><div id="schtourh"></div><div id="schtourc" role="dialog" aria-modal="false" aria-labelledby="schtourt"><p class="hpstep" id="schtourn"></p><h3 id="schtourt"></h3><p id="schtourw"></p><div class="hpbar"><button type="button" data-tour="end">Skip the tour</button><span class="hpsp"></span><button type="button" data-tour="back">Back</button><button type="button" class="primary" data-tour="next">Next</button></div></div></div>
<div id="schoffer" role="status" hidden><span>New to Strings Coach? Take a one-minute tour of the screen.</span><button type="button" class="primary" data-offer="go">Show me around</button><button type="button" data-offer="no">Not now</button></div>`);
const vis=el=>{if(!el)return false;const r=el.getBoundingClientRect();return r.width>4&&r.height>4&&getComputedStyle(el).visibility!=='hidden'};
function pickEl(sel){for(const s of sel.split(',')){const el=document.querySelector(s);if(vis(el))return el}return null}
function tourStart(){offerHide(true);try{window.SCHome&&SCHome.close&&SCHome.close()}catch(_){}helpMode(false);tipHide();
 TOUR.steps=TSTEPS.filter(s=>pickEl(s[0]));if(!TOUR.steps.length)return;TOUR.on=true;TOUR.i=0;H$('schtour').hidden=false;tourDraw();addEventListener('resize',tourDraw)}
function tourEnd(){TOUR.on=false;H$('schtour').hidden=true;HS.tour=1;hsave();removeEventListener('resize',tourDraw)}
function tourDraw(){if(!TOUR.on)return;const s=TOUR.steps[TOUR.i],el=pickEl(s[0]),hl=H$('schtourh'),c=H$('schtourc');
 H$('schtourn').textContent=`${TOUR.i+1} of ${TOUR.steps.length}`;H$('schtourt').textContent=s[1];H$('schtourw').textContent=s[2];
 c.querySelector('[data-tour="back"]').disabled=TOUR.i===0;c.querySelector('[data-tour="next"]').textContent=TOUR.i===TOUR.steps.length-1?'Done':'Next';
 if(!el){hl.style.display='none';c.style.left='50%';c.style.top='30%';c.style.transform='translateX(-50%)';return}
 try{el.scrollIntoView({block:'nearest'})}catch(_){}
 const r=el.getBoundingClientRect(),pad=4;hl.style.display='block';Object.assign(hl.style,{left:(r.left-pad)+'px',top:(r.top-pad)+'px',width:(r.width+2*pad)+'px',height:(r.height+2*pad)+'px'});
 c.style.transform='none';const w=c.offsetWidth||300,h=c.offsetHeight||150;let y=r.bottom+12;if(y+h>innerHeight-8)y=Math.max(8,r.top-h-12);if(y<8||(y<r.bottom&&y+h>r.top))y=Math.max(8,innerHeight-h-8);
 c.style.left=Math.max(8,Math.min(r.left+r.width/2-w/2,innerWidth-w-8))+'px';c.style.top=y+'px';c.querySelector('[data-tour="next"]').focus()}
H$('schtourc').addEventListener('click',e=>{const b=e.target.closest('[data-tour]');if(!b)return;const k=b.dataset.tour;
 if(k==='end')return tourEnd();if(k==='back'&&TOUR.i>0)TOUR.i--;if(k==='next'){if(TOUR.i>=TOUR.steps.length-1)return tourEnd();TOUR.i++}tourDraw()});
document.addEventListener('keydown',e=>{if(!TOUR.on)return;if(e.key==='ArrowRight'){e.preventDefault();H$('schtourc').querySelector('[data-tour="next"]').click()}else if(e.key==='ArrowLeft'){e.preventDefault();H$('schtourc').querySelector('[data-tour="back"]').click()}},true);
/* one offer, once, for someone new */
function offerHide(done){H$('schoffer').hidden=true;if(done){HS.offer=1;hsave()}}
H$('schoffer').addEventListener('click',e=>{const b=e.target.closest('[data-offer]');if(!b)return;if(b.dataset.offer==='go')tourStart();else offerHide(true)});
/* Dec 21: no automatic offer; the tour starts only from Help › Take the tour */

/* ---------- 6 the developer page ---------- */
document.body.insertAdjacentHTML('beforeend',`<aside class="cpanel" id="devpanel" hidden aria-label="Developer page"><div class="cphead"><h2 style="margin:0;font-size:18px">Developer page: how it works and credits</h2><button type="button" id="devX" aria-label="Close the developer page">✕</button></div><div class="cpin" id="devbody"></div></aside>`);
const KEYDESC={'sc-help':'help settings','sc-plan':'weekly practice plan','sc-plog':'practice log','sc-theory':'theory quiz answers','sc-tools':'learning tools settings and scores','sc-jam':'Jam room settings','sc-remote':'remote lesson settings','sc-gtone':'guitar sound','sc-fstyle':'fingering rules','sc-pins':'toolbar buttons','sc-ui':'menus and lesson panel','sc-ux':'start screen','sc-ix':'interactive practice','sc-grow':'Grow the piece','sc-gran':'Granular lab settings','sc-dock':'intonation display size','sc-keycol':'key signature highlight','sc-mstudio':'Metronome studio settings','sc-audio':'audio setup','sc-arrange':'arranger settings','sc-workshop':'Workshop settings and progress','sc-rock':'Rock school progress','sc-cat':'menu sections opened','sc-files':'recent music files'};
function storeHTML(){const R=[];try{for(let k=0;k<localStorage.length;k++){const n=localStorage.key(k);if(!/^sc-/.test(n))continue;const v=localStorage.getItem(n)||'';
 const d=Object.keys(KEYDESC).sort((a,b)=>b.length-a.length).find(p=>n===p||n.startsWith(p+'-')||n.startsWith(p));R.push([n,v.length,d?KEYDESC[d]:'']) }}catch(_){}
 R.sort((a,b)=>a[0]<b[0]?-1:1);const tot=R.reduce((a,r)=>a+r[1],0);
 return R.length?`<p class="small">${R.length} items, about ${Math.max(1,Math.round(tot/1024))} KB, in this browser’s storage. Takes and opened files are kept separately in the browser’s database.</p><table class="hptab"><tr><th>Item</th><th>What it holds</th><th>Size</th></tr>${R.map(r=>`<tr><td><code>${hesc(r[0])}</code></td><td>${hesc(r[2])}</td><td>${r[1]<1024?r[1]+' B':Math.round(r[1]/1024)+' KB'}</td></tr>`).join('')}</table>`:'<p class="small">Nothing saved yet.</p>'}
let devBack=null;
function devOpen(sec){const P=H$('devpanel'),B=H$('devbody');if(P.hidden)devBack=document.activeElement;
 try{if(H$('side')&&!H$('side').hidden&&typeof menuOpen==='function')0}catch(_){}
 if(!B.firstChild){const t=H$('scdevtpl');if(t&&t.content)B.appendChild(t.content.cloneNode(true));else B.innerHTML='<p class="small">The developer page could not load.</p>'}
 const s=B.querySelector('[data-hpstore]');if(s)s.innerHTML=storeHTML();
 try{document.querySelectorAll('.scdd').forEach(x=>x.hidden=true);const dl=H$('scdlg');if(dl&&!dl.hidden){const x=H$('scdlgX');x&&x.click()}}catch(_){}
 P.hidden=false;H$('devX').focus();if(sec){const el=B.querySelector('#'+sec);if(el)setTimeout(()=>{try{el.scrollIntoView({block:'start'})}catch(_){}},0)}}
function devClose(){const P=H$('devpanel');if(P.hidden)return;P.hidden=true;try{devBack&&devBack.focus&&devBack.focus()}catch(_){}}
H$('devX').addEventListener('click',devClose);
H$('devpanel').addEventListener('click',e=>{const a=e.target.closest('.hptoc a[href^="#hpd-"]');if(!a)return;e.preventDefault();const el=H$('devbody').querySelector(a.getAttribute('href'));if(el)el.scrollIntoView({block:'start',behavior:'smooth'})});
H$('devpanel').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();devClose()}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-hpdev]');if(!b)return;e.preventDefault();devOpen(b.dataset.hpdev||'')});

/* ---------- 7 menu items ---------- */
(window.SCMenuQueue=window.SCMenuQueue||[]).push(
 ['add',{menu:'Help',id:'hp-tour',label:'Take the tour',run:tourStart,group:'Start',order:-9,keywords:'tour guide show around new help introduction'}],
 ['add',{menu:'Help',id:'hp-mode',label:'Help mode: click anything to see what it does',shortcut:'F1',run:()=>helpMode(true),group:'Help pop-ups',order:10,keywords:'help explain what does this do question tooltip'}],
 ['add',{menu:'Help',id:'hp-tips',label:'Pop-up help when hovering or holding',check:()=>HS.tips,run:()=>{HS.tips=HS.press=!HS.tips;hsave();tipHide()},group:'Help pop-ups',order:11,keywords:'tooltips hover hints pop-ups'}],
 ['add',{menu:'Help',id:'hp-notes',label:'Show how to play a note when hovering over it',check:()=>HS.notes,run:()=>{HS.notes=!HS.notes;hsave();tipHide()},group:'Help pop-ups',order:12,keywords:'finger position string fret note fingering hover'}],
 ['add',{menu:'Help',id:'hp-dev',label:'Developer page: how it works and credits',run:()=>devOpen(),group:'About',order:90,keywords:'developer credits licences licenses how it works technical about version privacy data'}]);

window.SCHelp={tip:tipShow,hide:tipHide,helpFor,noteCard,helpMode,tour:tourStart,tourEnd,dev:devOpen,devClose,state:()=>Object.assign({},HS,{mode:HM.on,touring:TOUR.on,step:TOUR.i}),entries:HELP.map(h=>h[0])};
})();

