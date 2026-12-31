/* ---------- Menu bar and shell (Dec 2026): menu bar, toolbar, instrument picker, preferences, lesson panel, status bar. Source: strings-coach-ui/ui.js ---------- */
(()=>{
const U$=id=>document.getElementById(id),app=document.querySelector('.app');if(!app||U$('scbar'))return;
const uesc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MAC=/Mac|iP(hone|ad|od)/.test(navigator.platform||''),MOD=MAC?'⌘':'Ctrl ';
const ust={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(_){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}}};
const fire=(el,t)=>el&&el.dispatchEvent(new Event(t||'change',{bubbles:true}));
const fnOf=id=>FN.find(f=>f.id===id);
const pinOn=id=>{const f=fnOf(id);if(f&&!pinned(f)){f.cb.checked=true;fire(f.cb)}};
/* ---------- the shell ---------- */
const css=`
.app{grid-template-rows:auto auto minmax(0,1fr) auto auto}
.scbar{display:flex;align-items:center;gap:2px;min-height:44px;padding:0 8px;background:var(--card);border-bottom:1px solid var(--line);position:relative;z-index:20}
.scword{font:600 19px/1 Spectral,Georgia,serif;margin:0 12px 0 6px;white-space:nowrap}
.scmenus{display:flex;align-items:center}
.scmb{min-height:34px;height:34px;padding:0 10px;border:0;background:none;border-radius:6px;font-weight:500;font-size:15px}
.scmb:hover,.scmb[aria-expanded=true]{background:var(--stage);border:0}
.scsp{flex:1}
.scfind,.scpick,.scbar select,.scburger{min-height:34px;height:34px;font-size:14px;padding:0 10px;border:1px solid var(--line);border-radius:8px;background:var(--bg)}
.scfind{color:var(--mute);gap:8px;margin-right:6px}.scfind kbd,.scit kbd{font:12px Inter,system-ui,sans-serif;color:var(--mute)}
.scbar select{margin-right:6px}
.scpick{font-weight:600;gap:6px}
.scburger{display:none;font-weight:600}
.sctool{display:flex;align-items:center;border-bottom:1px solid var(--line);background:var(--card);min-width:0}
.sctool .rbar{flex:1;min-width:0;padding:4px 8px}
.sctool .rbar button,.sctool .rbar select,.sctool .rbar #bpm{min-height:34px}
.sctool .rit{padding-right:10px;margin-right:2px;border-right:1px solid var(--line)}
.sctool .rit:last-child{border-right:0}
.sccust{flex:none;min-height:34px;height:34px;margin:0 8px;border:0;background:none;color:var(--mute);font-size:14px}
.scmain{display:flex;min-height:0}.scmain .right{flex:1;min-width:0}
.sclesson{width:264px;flex:none;border-right:1px solid var(--line);background:var(--card);overflow:auto;padding:12px 14px 16px;font-size:14px}
.sclesson[hidden]{display:none}
.sclesson h2{font:600 19px/1.2 Spectral,Georgia,serif;margin:2px 0 4px}
.sclesson .k{color:var(--mute);font-size:13px;margin:0}
.sclesson ol{list-style:none;padding:0;margin:10px 0}
.sclesson li button{width:100%;min-height:36px;justify-content:flex-start;gap:8px;border:0;border-top:1px solid var(--line);border-radius:0;background:none;padding:4px 2px;font-size:14px;font-weight:400;text-align:left}
.sclesson li button[aria-current=step]{font-weight:600}
.sclesson .d{width:10px;height:10px;border-radius:50%;border:2px solid var(--mute);flex:none}.sclesson .d.ok{background:var(--f2,#3c8c5a);border-color:var(--f2,#3c8c5a)}.sclesson .d.cur{background:var(--acc);border-color:var(--acc)}
.sclesson .acts{display:flex;flex-direction:column;gap:6px;margin-top:8px}.sclesson .acts button{min-height:38px;font-size:14px}
.sclesson .lhd{display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--mute);font-weight:600;margin-bottom:6px}
.sclesson .lhd button{min-height:28px;height:28px;padding:0 8px;border:0;background:none;color:var(--mute)}
.ribbon .rbar{display:none}
.scstat{display:flex;align-items:center;gap:16px;min-height:28px;padding:2px 12px;border-top:1px solid var(--line);background:var(--card);font-size:13px;color:var(--mute);white-space:nowrap;overflow:hidden}
.scstat .msg{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;color:var(--ink);font-size:13px}
.scstat .msg.err{color:var(--acc)}
#menuBtn{display:none}.stage .now{top:12px}
.cpanel{top:52px;max-height:calc(100dvh - 60px)}.fpop{top:52px}.jmmini,#rlmini{bottom:40px}
.scdd{position:fixed;z-index:70;min-width:260px;max-width:min(380px,94vw);max-height:calc(100dvh - 60px);overflow:auto;background:var(--card);border:1px solid var(--line);border-radius:10px;box-shadow:0 12px 32px rgba(0,0,0,.18);padding:5px;display:flex;flex-direction:column}
.scdd[hidden]{display:none}
.scit{display:flex;align-items:center;gap:10px;min-height:34px;padding:0 10px 0 28px;border:0;background:none;border-radius:6px;text-align:left;justify-content:flex-start;font-size:14.5px;font-weight:400;position:relative;white-space:nowrap;width:100%}
.scit:hover,.scit:focus{background:var(--stage);outline:none;border:0}
.scit .lb{flex:1;overflow:hidden;text-overflow:ellipsis}
.scit .ck{position:absolute;left:9px;font-size:13px}
.scit .tag{font-size:11px;font-weight:600;color:var(--acc)}
.scit.sub::after{content:'›';color:var(--mute);font-size:17px}
.scit:disabled{opacity:.5}
.schr{border-top:1px solid var(--line);margin:4px 4px}
.schd{font-size:12px;color:var(--mute);padding:6px 10px 2px 28px;font-weight:600}
.scip{padding:12px;min-width:320px}
.scip h4{margin:4px 2px 6px;font-size:12px;color:var(--mute);font-weight:600}
.scipg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-bottom:6px}
.scipg button{min-height:40px;justify-content:flex-start;font-weight:500}
.scipg button[aria-pressed=true]{border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink)}
.scip #part{width:100%;margin-top:8px;max-width:none}.scip .seg.inst{display:none}
.scdlg{position:fixed;z-index:68;left:50%;top:56px;transform:translateX(-50%);width:min(600px,calc(100vw - 16px));max-height:calc(100dvh - 72px);overflow:auto;background:var(--card);border:1px solid var(--line);border-radius:12px;box-shadow:0 16px 40px rgba(0,0,0,.22);padding:0 18px 18px}
.scdlg[hidden]{display:none}
.scdlg .dh{display:flex;justify-content:space-between;align-items:center;position:sticky;top:0;background:var(--card);padding:12px 0 8px;z-index:1}
.scdlg .dh h2{font:600 22px/1.1 Spectral,Georgia,serif;margin:0}
.sctabs{display:flex;gap:4px;border-bottom:1px solid var(--line);margin-bottom:10px}
.sctabs button{border:0;border-bottom:2px solid transparent;border-radius:0;background:none;min-height:38px;color:var(--mute)}
.sctabs button[aria-selected=true]{color:var(--ink);border-bottom-color:var(--acc)}
.scdlg .fpane{display:flex}.scdlg .fpane[hidden]{display:none}
.scdlg .cg{margin:8px 0}.scdlg .cg h3{font-size:12px;color:var(--mute);font-weight:600;margin:10px 0 4px}
.scdlg .cg label{display:flex;gap:10px;align-items:center;min-height:36px}
.scdlg table{border-collapse:collapse;width:100%;font-size:14px}.scdlg td{border-top:1px solid var(--line);padding:6px 4px}.scdlg td:last-child{text-align:right;color:var(--mute)}
#scpal{top:64px}#scpal input{width:100%;min-height:44px;font-size:16px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);padding:0 12px;margin-top:12px}
#scpres{margin-top:6px}#scpres .scit{padding-left:10px}#scpres .w{font-size:12px;color:var(--mute)}
.scdrawer{position:fixed;z-index:66;left:0;right:0;top:44px;bottom:0;overflow:auto;background:var(--card);padding:6px 14px 24px}
.scdrawer[hidden]{display:none}
.scdrawer details{border-bottom:1px solid var(--line)}
.scdrawer summary{min-height:48px;display:flex;align-items:center;font-weight:600;cursor:pointer;list-style:none}
.scdrawer summary::after{content:'▾';margin-left:auto;color:var(--mute)}
.scdrawer .scit{min-height:44px;white-space:normal}
@media(max-width:1000px){.sclesson{display:none}}
@media(max-width:820px){.scmenus,.scword{display:none}.scburger{display:inline-flex}.scfind kbd,.scfind .t{display:none}.scstat .lv{display:none}}
@media(max-width:520px){.scbar select{display:none}}
`;
document.head.insertAdjacentHTML('beforeend',`<style id="scuicss">${css}</style>`);
const right=app.querySelector('.right'),ribbon=app.querySelector('.ribbon'),rbar=document.querySelector('.rbar');
app.insertAdjacentHTML('afterbegin',`<header class="scbar" id="scbar"><span class="scword">Strings Coach</span><nav class="scmenus" id="scmenus" aria-label="Menu bar"></nav><button type="button" class="scburger" id="scburger" aria-expanded="false" aria-controls="scdrawer">☰ Menu</button><span class="scsp"></span><button type="button" class="scfind" id="scfind" aria-label="Find a function"><span class="t">Find a function</span><kbd>${MOD}K</kbd><span aria-hidden="true" class="ic">⌕</span></button><label class="sr" for="scrole">Role</label><select id="scrole"><option value="student">Student</option><option value="teacher">Teacher</option></select><button type="button" class="scpick" id="scpick" aria-expanded="false" aria-haspopup="dialog"><span id="scpickL">Instrument</span> ▾</button></header><div class="sctool" id="sctool" aria-label="Toolbar"></div><div class="scmain" id="scmain"><aside class="sclesson" id="sclesson" aria-label="Lesson"></aside></div>`);
U$('sctool').appendChild(rbar);U$('sctool').insertAdjacentHTML('beforeend',`<button type="button" class="sccust" id="sccustB" title="Choose what the toolbar shows">Customise</button>`);
U$('scmain').appendChild(right);app.appendChild(ribbon);
app.insertAdjacentHTML('beforeend',`<footer class="scstat" id="scstat"><span class="pos" id="scpos"></span><span class="lv" id="sclv"></span></footer>`);
U$('scstat').insertBefore(U$('msg'),U$('scstat').firstChild);
document.body.insertAdjacentHTML('beforeend',`<div class="scdd" id="scdd" role="menu" hidden></div><div class="scdd" id="scdd2" role="menu" hidden></div><div class="scdd scip" id="scip" role="dialog" aria-label="Instrument" hidden><div id="scipg"></div></div>
<div class="scdrawer" id="scdrawer" hidden></div>
<div class="scdlg" id="scpal" role="dialog" aria-label="Find a function" hidden><input id="scq" placeholder="Find a function, tool or setting" aria-label="Find a function" autocomplete="off"><div id="scpres"></div></div>
<div class="scdlg" id="scdlg" role="dialog" aria-modal="false" aria-labelledby="scdlgH" hidden><div class="dh"><h2 id="scdlgH"></h2><button type="button" id="scdlgX" aria-label="Close">✕</button></div><div id="scdlgB"></div></div>`);
/* the instrument buttons and part list move into the picker; the real buttons stay (other parts add to them) */
const segInst=document.querySelector('.seg.inst');U$('scip').appendChild(segInst);U$('scip').appendChild(U$('part'));
/* the settings panes move into Preferences */
const PREF=[['sound','Sound'],['psettings','Practice'],['display','Display']].map(([id,n])=>({id,n,node:(fnOf(id)||{}).node})).filter(p=>p.node);
const prefBox=document.createElement('div');prefBox.innerHTML=`<div class="sctabs" role="tablist">${PREF.map((p,i)=>`<button type="button" role="tab" data-pt="${p.id}" aria-selected="${!i}">${p.n}</button>`).join('')}</div>`;
PREF.forEach((p,i)=>{p.node.hidden=i>0;p.node.dataset.pt=p.id;prefBox.appendChild(p.node)});
prefBox.addEventListener('click',e=>{const b=e.target.closest('[data-pt]');if(!b||b.matches('.fpane'))return;prefTab(b.dataset.pt)});
function prefTab(id){prefBox.querySelectorAll('[role=tab]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.pt===id)));PREF.forEach(p=>p.node.hidden=p.id!==id)}
/* new defaults for the toolbar: tuner and fingering join the play and listen controls (anyone's own ticks win) */
['tuner','fing'].forEach(id=>{if(!FN_DEF.includes(id))FN_DEF.push(id)});fnPlace();
/* ---------- dialogs ---------- */
let dlgBack=null,dlgKind='';
function dlg(kind,title,body){closeMenus();if(dlgKind==='pref'&&kind!=='pref'&&prefBox.parentNode===U$('scdlgB')){U$('scdlgB').removeChild(prefBox);U$('scmain').appendChild(prefBox);prefBox.hidden=true} /* opening About or Shortcuts over Preferences put the settings back first (they were lost, and the sound switch threw errors every frame) */dlgBack=document.activeElement;dlgKind=kind;U$('scdlgH').textContent=title;const B=U$('scdlgB');while(B.firstChild)B.removeChild(B.firstChild);if(typeof body==='string')B.innerHTML=body;else B.appendChild(body);U$('scdlg').hidden=false;U$('scdlgX').focus()}
function dlgClose(){if(U$('scdlg').hidden)return;U$('scdlg').hidden=true;if(dlgKind==='pref'){U$('scdlgB').removeChild(prefBox);U$('scmain').appendChild(prefBox);prefBox.hidden=true}dlgKind='';if(dlgBack&&dlgBack.focus)dlgBack.focus()}
U$('scmain').appendChild(prefBox);prefBox.hidden=true; /* parked, out of view, so settings keep working when the window is shut */
U$('scdlgX').addEventListener('click',dlgClose);
function prefs(tab){dlg('pref','Preferences',prefBox);prefBox.hidden=false;prefTab(tab||PREF[0].id)}
function custom(){const box=document.createElement('div');
 box.innerHTML=`<p class="small">Tick what the toolbar shows. Anything that doesn't fit goes under More.</p>${CATS.map(c=>{const L=FN.filter(f=>f.cat===c);return L.length?`<div class="cg"><h3>${uesc(c)}</h3>${L.map(f=>`<label><input type="checkbox" data-pin="${uesc(f.id)}" ${pinned(f)?'checked':''}> ${uesc(f.label)}</label>`).join('')}</div>`:''}).join('')}<button type="button" id="scpinreset">Back to the default toolbar</button>`;
 box.addEventListener('change',e=>{const c=e.target.closest('[data-pin]');if(!c)return;const f=fnOf(c.dataset.pin);if(f){f.cb.checked=c.checked;fire(f.cb)}});
 box.querySelector('#scpinreset').addEventListener('click',()=>{U$('fnreset').click();box.querySelectorAll('[data-pin]').forEach(c=>{const f=fnOf(c.dataset.pin);if(f)c.checked=pinned(f)})});
 dlg('cust','Customise the toolbar',box)}
U$('sccustB').addEventListener('click',custom);
function keysDlg(){const K=[['Space','Play or pause'],['← →','Previous or next note'],[MOD+'K','Find a function'],[MOD+'O','Open music'],[MOD+',','Preferences'],['Esc','Close a menu, or the panel in front'],[MOD+(MAC?'⇧':'Shift ')+'8','Reopen the panel you just closed'],[MOD+(MAC?'⇧':'Shift ')+'9','Tuck the panels away or show them'],[MOD+(MAC?'⇧':'Shift ')+'0','Just the music'],['Alt + F10','Go to the menu bar'],['Alt + H','Start screen'],['F1','Help mode: click anything to see what it does']];
 dlg('keys','Keyboard shortcuts',`<table>${K.map(([k,v])=>`<tr><td>${uesc(v)}</td><td>${uesc(k)}</td></tr>`).join('')}</table>`)}
function legendDlg(){const L=document.querySelector('.legend');dlg('leg','Finger colours',L?`<div class="legend" style="display:flex;flex-wrap:wrap;gap:8px 16px">${L.innerHTML}</div>`:'')}
function aboutDlg(){dlg('about','About Strings Coach',`<p>A practice studio for string, guitar, sax and trumpet players: a 3D instrument, the score with fingerings, listening feedback, a graded learning path and practice tools.</p><p>Everything you do here stays on this device. Recordings and logs are saved only when you choose to save them.</p><p class="small">Graded material is original and modelled on how exam syllabuses progress; it is not an official syllabus.</p><p><button type="button" data-hpdev="hpd-credits">How it works, and credits for the sounds and 3D models</button></p>`)}
/* ---------- menu content (built fresh each time a menu opens) ---------- */
const SEP={sep:1};
const act=id=>{const f=fnOf(id);return f&&f.act?f.act:null};
const fnItem=(id,label)=>{const f=fnOf(id);return f&&f.act?{label:label||f.label,run:f.act}:null};
const selSub=(id,lbl)=>{const s=document.querySelector('select#'+id); /* the waveform's svg group is also id colane, which broke the View menu and Find a function */if(!s)return null;return {label:lbl,sub:[...s.options].map(o=>({label:o.text,check:s.value===o.value,radio:1,run:()=>{s.value=o.value;fire(s)}}))}};
const chk=(id,lbl)=>{const c=U$(id);return c?{label:lbl||(c.closest('label')||c).textContent.trim(),check:c.checked,run:()=>{c.checked=!c.checked;fire(c)}}:null};
const LEGACY={'Jam room':['Jam',0],'Learning tools':['Tools',1,'Practice tools'],'Technique guides':['Learn',1],'Remote lessons':['Tools',1]};
const FN_CATS=new Set(CATS);
function legacyGroups(){const out=[];const L=U$('fnlist');if(!L)return out;
 for(const d of L.querySelectorAll(':scope > details.fcat')){if(d.dataset.scm)continue;const s=d.querySelector('summary');if(!s)continue;const name=s.textContent.trim();if(FN_CATS.has(name))continue;
  const bs=[...d.querySelectorAll('.fbody button')].filter(b=>!b.disabled);if(!bs.length)continue;
  const m=LEGACY[name]||['Tools',1];out.push({name,menu:m[0],nested:m[1],head:m[2]||'',items:bs.map(b=>({label:b.textContent.trim(),run:()=>b.click()}))})}
 return out}
function legacyFor(menu){const R=[];for(const g of legacyGroups().filter(g=>g.menu===menu)){if(g.nested)R.push({label:g.head||g.name,sub:g.items});else{if(g.head)R.push({head:g.head});R.push(...g.items)}}return R}
function regFor(menu){if(!window.SCMenu)return[];const R=[];let grp=null;
 for(const x of SCMenu.list(menu)){if(grp!==null&&x.group!==grp)R.push(SEP);grp=x.group;
  R.push({id:x.id,label:x.label,key:x.shortcut,check:x.check?!!x.check():undefined,kw:x.keywords,run:x.run,sub:x.sub?x.sub.map(s=>({id:s.id,label:s.label,run:s.run,check:s.check?!!s.check():undefined})):null})}
 return R}
const withSep=(a,b)=>b.length?a.concat(a.length?[SEP]:[],b):a;
/* FN functions nobody placed get a home from their old section */
const PLACED=new Set(['inst','open','fing','transport','tempo','metro','seek','tuner','reset','display','listen','mode','level','lane','analysis','rec','takes','routine','goals','notes','tech','summary','plan','role','teacher','community','sound','psettings']);
const CAT2MENU={Music:'File',Playback:'Practice',View:'View','Listen & assess':'Practice',Recordings:'Practice',Practice:'Practice',Teacher:'Teacher',Settings:'Edit'};
const extraFn=menu=>FN.filter(f=>!PLACED.has(f.id)&&f.act&&(CAT2MENU[f.cat]||'Tools')===menu).map(f=>({label:f.label,run:f.act}));
function drawerTo(sel){setDrawer(true);if(sel)setTimeout(()=>{const el=document.querySelector(sel);if(!el)return;if(el.tagName==='DETAILS')el.open=true;el.scrollIntoView({block:'start'});const f=el.matches('select,input,button')?el:el.querySelector('summary,select,button');if(f)f.focus()},30)}
function gradeItems(){try{drawPath()}catch(_){}const P=U$('pgrades');const bs=P?[...P.querySelectorAll('[data-grade]')]:[];
 return bs.map(b=>({label:b.textContent.replace(/^[✓🔒]\s*/u,'').trim(),check:b.getAttribute('aria-pressed')==='true'&&!drawer.hidden,radio:0,run:()=>{setDrawer(true);const x=U$('pgrades').querySelector(`[data-grade="${b.dataset.grade}"]`);if(x)x.click()}}))}
function rockItem(){const t=U$('rktrack');if(!t||!document.querySelector('[data-inst="guitar"]'))return null;
 return {label:'Rock school (guitar)',run:()=>{const g=document.querySelector('[data-inst="guitar"]');if(g&&g.getAttribute('aria-pressed')!=='true')g.click();setTimeout(()=>{setDrawer(true);const b=U$('rktrack').querySelector('[data-rktrack="rock"]');if(b)b.click()},30)}}}
function viewSub(){const bs=[...document.querySelectorAll('.vseg [data-v]')];return bs.length?{label:'Instrument view',sub:bs.map(b=>({label:b.textContent.trim(),check:b.getAttribute('aria-pressed')==='true',radio:1,run:()=>b.click()}))}:null}
const lessonOn=()=>!U$('sclesson').hidden;
const MENUS={
 File:()=>withSep([{label:'Open music…',key:MOD+'O',run:()=>drawerTo()},window.SCMenu&&SCMenu.get('file-import')?null:{label:'Open a MusicXML or MIDI file…',run:()=>U$('file').click(),kw:'import musicxml midi mxl xml file'},{label:'Load a scale or arpeggio…',run:()=>drawerTo('#skey'),kw:'scales arpeggios key'}],
   regFor('File').concat(window.SCMenu&&SCMenu.get('file-save-musicxml')?[]:[SEP,{label:'Save as MusicXML…',tag:'coming soon',off:1},{label:'Save as MIDI…',tag:'coming soon',off:1}]))
   .concat([SEP,fnItem('takes','Recordings and takes…'),fnItem('summary','Summary for my teacher…')],extraFn('File')),
 Edit:()=>withSep([{label:'Edit fingering',run:()=>{pinOn('fing');setTimeout(()=>U$('fingBtn').click(),0)}},selSub('fstyle','Fingering rules'),SEP,{label:'Preferences…',key:MOD+',',run:()=>prefs()}],regFor('Edit').concat(extraFn('Edit'))),
 View:()=>withSep([viewSub(),{label:'Reset the 3D view',run:()=>U$('view').click()},SEP,chk('hand','Hand'),chk('guides','Finger guides and shift arrows'),chk('names','Note names instead of finger numbers'),chk('anim','Smooth moves'),chk('flip',(U$('flipLbl')||{}).textContent||'Flip strings'),
   selSub('line','Notes to show'),selSub('oct','Octave'),selSub('colane','Waveform colours'),chk('cowave','Show the waveform'),SEP,
   {label:'Lesson panel',check:lessonOn(),run:()=>lessonShow(!lessonOn())},{label:'Customise the toolbar…',run:custom},{label:'Display preferences…',run:()=>prefs('display')},
   document.fullscreenEnabled?{label:document.fullscreenElement?'Leave full screen':'Full screen',run:()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{})}}:null],regFor('View').concat(extraFn('View'))),
 Learn:()=>{const G=gradeItems();return withSep([G.length?{label:'Learning path',sub:G}:{label:'Learning path',run:()=>drawerTo()},rockItem(),{label:'Scales and arpeggios…',run:()=>drawerTo('#skey')},{label:'Theory and quizzes',run:()=>drawerTo('details.sqth'),kw:'theory quiz'},{label:'Repertoire checklist',run:()=>drawerTo('details.repc')}],legacyFor('Learn').concat(regFor('Learn')))},
 Practice:()=>{const ps=U$('pstart'),mic=U$('mic');return withSep([{head:'Listen and mark'},selSub('pmode','Practice mode'),ps&&!ps.disabled&&!ps.hidden?{label:ps.textContent.trim()+' the play-through',run:()=>ps.click()}:null,selSub('plevel','Marking level'),mic?{label:mic.getAttribute('aria-pressed')==='true'?'Stop listening':'Start listening',run:()=>mic.click(),kw:'microphone mic'}:null,{head:'Plan and track'},
   fnItem('routine',"Today's routine"),fnItem('plan'),fnItem('goals'),fnItem('notes'),fnItem('tech'),{head:'Review your playing'},fnItem('analysis','Analysis of the last take'),fnItem('takes','Takes and compare'),chk('corec','Record marked play-throughs'),fnItem('summary','Summary for my teacher')],regFor('Practice').concat(extraFn('Practice')))},
 Workshop:()=>{const R=regFor('Workshop').concat(legacyFor('Workshop'));return R.length?R:[{label:'Improvisation, ensemble and bowing lessons',tag:'coming soon',off:1}]},
 Jam:()=>withSep(legacyFor('Jam'),regFor('Jam')),
 Tools:()=>withSep([{label:'Tuner',check:(U$('tunerBtn')||{}).getAttribute&&U$('tunerBtn').getAttribute('aria-pressed')==='true',run:()=>U$('tunerBtn').click()},chk('metro','Metronome')],legacyFor('Tools').concat(regFor('Tools'),extraFn('Tools'))),
 Teacher:()=>withSep([fnItem('teacher','Teacher tools'),fnItem('community','Teacher community (mock-up)')],regFor('Teacher').concat(extraFn('Teacher'))),
 Window:()=>{try{return window.SCLayout?SCLayout.windowItems():[]}catch(e){console.error(e);return []}},
 Help:()=>withSep([{label:'Find a function',key:MOD+'K',run:()=>palOpen()},{label:'Keyboard shortcuts',run:keysDlg},{label:'Finger colours',run:legendDlg},SEP,{label:'About Strings Coach',run:aboutDlg}],regFor('Help'))
};
const isTeacher=()=>(typeof roleOf==='function'?roleOf():document.documentElement.dataset.role)==='teacher';
const menuNames=()=>Object.keys(MENUS).filter(m=>m!=='Teacher'||isTeacher());
const barNames=()=>{const N=menuNames();try{return window.SCLayout?SCLayout.barFilter(N):N.filter(m=>m!=='Window')}catch(_){return N}};
const itemsOf=m=>{const L=(MENUS[m]()||[]).filter(Boolean).filter((x,i,a)=>!(x.sep&&(i===0||a[i-1].sep||i===a.length-1)));/* round 13: menus in categories */try{return window.SCLayout&&SCLayout.cats?SCLayout.cats(m,L):L}catch(e){console.error(e);return L}};
/* ---------- menu bar behaviour ---------- */
let openM=null,cur=[],cur2=[];
function drawBar(){U$('scmenus').innerHTML=barNames().map(m=>`<button type="button" class="scmb" data-m="${m}" aria-haspopup="menu" aria-expanded="false">${m}</button>`).join('')}
function itemHTML(x,i){if(x.sep)return '<div class="schr" role="separator"></div>';if(x.head)return `<div class="schd">${uesc(x.head)}</div>`;
 return `<button type="button" role="${x.check!==undefined?(x.radio?'menuitemradio':'menuitemcheckbox'):'menuitem'}" ${x.check!==undefined?`aria-checked="${!!x.check}"`:''} class="scit${x.sub?' sub':''}" data-i="${i}" ${x.off?'disabled':''} ${x.sub?'aria-haspopup="menu"':''}><span class="ck">${x.check?(x.radio?'•':'✓'):''}</span><span class="lb">${uesc(x.label)}</span>${x.tag?`<span class="tag">${uesc(x.tag)}</span>`:''}${x.key?`<kbd>${uesc(x.key)}</kbd>`:''}</button>`}
function placeAt(el,r,side){el.hidden=false;const w=el.offsetWidth,h=el.offsetHeight;let x=side?r.right+2:r.left,y=side?r.top-5:r.bottom+4;
 if(side&&x+w>innerWidth-4)x=r.left-w-2;x=Math.max(4,Math.min(x,innerWidth-w-4));y=Math.max(4,Math.min(y,innerHeight-h-4));el.style.left=x+'px';el.style.top=y+'px'}
function closeMenus(){U$('scdd').hidden=U$('scdd2').hidden=U$('scip').hidden=true;openM=null;document.querySelectorAll('.scmb').forEach(b=>b.setAttribute('aria-expanded','false'));U$('scpick').setAttribute('aria-expanded','false')}
function openMenu(m,focus){closeMenus();openM=m;const b=document.querySelector(`.scmb[data-m="${m}"]`);if(!b)return;b.setAttribute('aria-expanded','true');
 cur=itemsOf(m);U$('scdd').innerHTML=cur.map(itemHTML).join('');U$('scdd').setAttribute('aria-label',m);placeAt(U$('scdd'),b.getBoundingClientRect());if(focus){const f=U$('scdd').querySelector('.scit:not(:disabled)');if(f)f.focus()}}
function openSub(btn,focus){const x=cur[+btn.dataset.i];if(!x||!x.sub)return;cur2=x.sub.filter(Boolean);U$('scdd2').innerHTML=cur2.map(itemHTML).join('')||'<div class="schd">Nothing here yet</div>';U$('scdd2').setAttribute('aria-label',x.label);placeAt(U$('scdd2'),btn.getBoundingClientRect(),1);if(focus){const f=U$('scdd2').querySelector('.scit');if(f)f.focus()}}
function runIt(x){closeMenus();U$('scdrawer').hidden=true;U$('scburger').setAttribute('aria-expanded','false');if(x&&x.run)try{x.run()}catch(e){console.error(e);msg('That didn’t open: '+e.message,true)}}
U$('scmenus').addEventListener('click',e=>{const b=e.target.closest('.scmb');if(!b)return;openM===b.dataset.m?closeMenus():openMenu(b.dataset.m)});
U$('scmenus').addEventListener('mouseover',e=>{const b=e.target.closest('.scmb');if(b&&openM&&openM!==b.dataset.m)openMenu(b.dataset.m)});
U$('scmenus').addEventListener('keydown',e=>{const b=e.target.closest('.scmb');if(!b)return;const N=barNames(),k=N.indexOf(b.dataset.m);
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();e.stopPropagation();const j=N[(k+(e.key==='ArrowRight'?1:N.length-1))%N.length];document.querySelector(`.scmb[data-m="${j}"]`).focus();if(openM)openMenu(j)}
 else if(e.key==='ArrowDown'||e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();openMenu(b.dataset.m,true)}});
U$('scdd').addEventListener('click',e=>{const b=e.target.closest('.scit');if(!b||b.disabled)return;const x=cur[+b.dataset.i];if(x.sub)openSub(b,true);else runIt(x)});
U$('scdd2').addEventListener('click',e=>{const b=e.target.closest('.scit');if(!b||b.disabled)return;runIt(cur2[+b.dataset.i])});
U$('scdd').addEventListener('mouseover',e=>{const b=e.target.closest('.scit');if(!b)return;const x=cur[+b.dataset.i];if(x&&x.sub)openSub(b);else U$('scdd2').hidden=true});
function listKeys(e,box){const its=[...box.querySelectorAll('.scit:not(:disabled)')],k=its.indexOf(document.activeElement);
 if(['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Escape','Home','End'].includes(e.key))e.stopPropagation();
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(its.length)its[(k+(e.key==='ArrowDown'?1:its.length-1)+its.length)%its.length].focus()}
 else if(e.key==='Home'||e.key==='End'){e.preventDefault();if(its.length)its[e.key==='Home'?0:its.length-1].focus()}
 else if(e.key==='ArrowRight'&&box===U$('scdd')){const a=document.activeElement;if(a.classList.contains('sub')){e.preventDefault();openSub(a,true)}else if(openM){e.preventDefault();const N=menuNames();openMenu(N[(N.indexOf(openM)+1)%N.length],true)}}
 else if(e.key==='ArrowLeft'){e.preventDefault();if(box===U$('scdd2')){U$('scdd2').hidden=true;const s=U$('scdd').querySelector('.scit.sub');(U$('scdd').querySelector(`.scit[data-i="${cur.findIndex(x=>x.sub&&x.sub.length===cur2.length&&x.sub[0]&&cur2[0]&&x.sub[0].label===cur2[0].label)}"]`)||s||U$('scdd')).focus()}else if(openM){const N=menuNames();openMenu(N[(N.indexOf(openM)+N.length-1)%N.length],true)}}
 else if(e.key==='Escape'){e.preventDefault();const m=openM;if(box===U$('scdd2')&&!U$('scdd').hidden){U$('scdd2').hidden=true;U$('scdd').querySelector('.scit').focus();return}closeMenus();const b=m&&document.querySelector(`.scmb[data-m="${m}"]`);if(b)b.focus()}}
U$('scdd').addEventListener('keydown',e=>listKeys(e,U$('scdd')));U$('scdd2').addEventListener('keydown',e=>listKeys(e,U$('scdd2')));
document.addEventListener('pointerdown',e=>{if(!e.target||!e.target.closest)return;if(!e.target.closest('.scdd,.scmb,#scpick'))closeMenus();if(!U$('scpal').hidden&&!e.target.closest('#scpal,#scfind'))U$('scpal').hidden=true},true);
/* ---------- instrument picker ---------- */
const FAM={violin:'Strings',viola:'Strings',cello:'Strings',bass:'Strings',guitar:'Guitars',electric:'Guitars',eguitar:'Guitars',egtr:'Guitars',sax:'Wind and brass',altosax:'Wind and brass',asax:'Wind and brass',trumpet:'Wind and brass',tpt:'Wind and brass'};
const FAMS=['Strings','Guitars','Wind and brass','Other'];
const instBtns=()=>[...segInst.querySelectorAll('[data-inst]')];
function famOf(id){const m=window.SCMenu&&SCMenu.instrument(id);return m?m.family:FAM[id]||'Other'}
function pickLabel(){const b=instBtns().find(x=>x.getAttribute('aria-pressed')==='true');U$('scpickL').textContent=b?b.textContent.trim():'Instrument'}
function drawPick(){const B=instBtns();U$('scipg').innerHTML=FAMS.map(f=>{const L=B.filter(b=>famOf(b.dataset.inst)===(FAMS.includes(famOf(b.dataset.inst))?f:'Other')&&(f!=='Other'||!FAMS.slice(0,3).includes(famOf(b.dataset.inst))));
  return L.length?`<h4>${f}</h4><div class="scipg">${L.map(b=>`<button type="button" data-pi="${uesc(b.dataset.inst)}" aria-pressed="${b.getAttribute('aria-pressed')==='true'}">${uesc(b.textContent.trim())}</button>`).join('')}</div>`:''}).join('')}
U$('scpick').addEventListener('click',()=>{if(!U$('scip').hidden){closeMenus();return}closeMenus();drawPick();U$('scpick').setAttribute('aria-expanded','true');placeAt(U$('scip'),U$('scpick').getBoundingClientRect());const f=U$('scip').querySelector('[aria-pressed=true]')||U$('scip').querySelector('button');if(f)f.focus()});
U$('scip').addEventListener('click',e=>{const b=e.target.closest('[data-pi]');if(!b)return;const r=instBtns().find(x=>x.dataset.inst===b.dataset.pi);if(r)r.click();drawPick();pickLabel();if(U$('part').hidden)closeMenus()});
U$('scip').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();closeMenus();U$('scpick').focus()}});
new MutationObserver(pickLabel).observe(segInst,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-pressed']});pickLabel();
/* ---------- role ---------- */
function syncRoleSel(){const r=isTeacher()?'teacher':'student';U$('scrole').value=r;drawBar()}
U$('scrole').addEventListener('change',()=>{const s=U$('fnrole');if(s){s.value=U$('scrole').value;fire(s)}setTimeout(syncRoleSel,0)});
new MutationObserver(syncRoleSel).observe(document.documentElement,{attributes:true,attributeFilter:['data-role']});
/* ---------- find a function ---------- */
function flat(){const R=[];for(const m of menuNames()){for(const x of itemsOf(m)){if(x.sep||x.head||x.off)continue;if(x.sub){for(const s of x.sub.filter(Boolean))if(!s.off&&!s.head&&!s.sep)R.push({path:x.label+' › '+s.label,lb:x.cat?s.label:'',m,x:s,kw:(x.kw||'')+' '+(s.kw||'')})}else R.push({path:x.label,m,x,kw:x.kw||''})}}return R}
let palL=[];
function palExtra(){const R=[];try{for(const b of instBtns()){const n=b.textContent.trim();R.push({path:'Instrument › '+n,m:'Instrument',x:{run:()=>b.click()},kw:'instrument change switch '+n,low:1})}}catch(_){}
 try{const P=PATHS[inst.id]||{};for(const g of GRADE_KEYS)(P[g]||[]).forEach((st,i)=>{let t='';try{t=stTitle(st)}catch(_){return}const gn=((GRADES[g]||{}).n||g).replace(/ style$/,'');R.push({path:'Learning path › '+gn+' › '+t,m:'Learn',x:{run:()=>loadStep(g,i)},kw:'piece step lesson '+gn,low:1})})}catch(_){}return R}
function palOpen(){closeMenus();palL=flat().concat(palExtra());PALV=null;U$('scpal').hidden=false;U$('scq').value='';palDraw();U$('scq').focus()}
/* Find: everyday words and their music words find each other; best matches first; recent picks first when empty (UI review, Dec 14) */
const SYN={bar:'measure',bars:'measure bar',measure:'bar',measures:'bar',speed:'tempo bpm slower faster speed builder',tempo:'speed bpm',slow:'tempo speed slower',slower:'tempo speed',slowdown:'tempo speed',fast:'tempo speed faster',faster:'tempo speed',click:'metronome beat',beat:'metronome rhythm',metronome:'click beat',tick:'metronome',tune:'tuner tuning drone',tuning:'tuner drone',intonation:'tuner drone intonation',pitch:'tuner intonation',mic:'listen microphone',microphone:'listen mic',listen:'microphone mic listening',record:'recording takes record',recording:'takes record',recordings:'takes record',loop:'speed builder looper repeat',repeat:'loop repeats',repeats:'parts repeats',homework:'summary teacher routine plan',assignment:'summary teacher plan',fingers:'fingering finger hand',finger:'fingering hand',fingering:'fingers',chord:'chords harmony improvisation',chords:'chord harmony improvisation',scale:'scales arpeggios',scales:'scale arpeggio',arpeggio:'scales arpeggios',ear:'aural ear training',aural:'ear training',sight:'sight-reading',sightreading:'sight-reading',reading:'sight-reading note reading',notes:'note names reading',song:'music open piece',songs:'music open piece',piece:'music open',pieces:'music open repertoire',import:'open musicxml midi file',export:'save musicxml midi',save:'save export',print:'save summary',sound:'sound audio volume',volume:'sound',bow:'bowing bow hold',bowing:'bow bowing',jazz:'improvisation blues',blues:'improvisation',improvise:'improvisation jam',band:'backing ensemble jam',grade:'learning path grade',grades:'learning path grade',level:'marking level grade',exam:'grade learning path',ameb:'grade learning path',home:'start screen',start:'start screen getting started',help:'keyboard shortcuts getting started',theory:'theory quiz',quiz:'theory quizzes',practise:'practice',practising:'practice',colour:'colours color',color:'colour colours',simplify:'arranger simplify',arrange:'arranger',easier:'arranger simplify',simpler:'arranger simplify',harder:'level marking',teacher:'teacher summary',instrument:'instrument view',hand:'hand fingering',camera:'jam camera',effects:'jam effects',video:'remote lessons call',zoom:'remote lessons call',call:'remote lessons'};
/* Find, round 7 (interface thread): more everyday words, whole phrases, spelling slips, instruments and pieces as results */
Object.assign(SYN,{settings:'preferences',options:'preferences',preferences:'settings',setup:'audio setup preferences',dark:'display preferences',theme:'display preferences',display:'display preferences',
 counting:'metronome rhythm count',count:'metronome rhythm',duet:'ensemble part',orchestra:'ensemble',group:'ensemble',squeaky:'tone bow contact-point',scratchy:'tone bow contact-point',scratch:'tone bow contact-point',crunchy:'tone bow',
 compose:'motif composing',composing:'motif composing',write:'motif composing',create:'motif jam composing',melody:'motif',
 pdf:'save summary',mistakes:'looper analysis',mistake:'looper analysis',wrong:'looper analysis',hard:'looper speed builder',tricky:'looper speed builder',
 position:'shifting position',positions:'shifting position',shift:'shifting',vibrato:'vibrato',warm:'warm-up',warmup:'warm-up',
 reset:'put the layout back reset',layout:'put the layout back window',panels:'panels window',window:'window panels',
 undo:'back to automatic fingering',instruments:'instrument',instrument:'instrument',
 lesson:'learning path lesson remote',lessons:'learning path remote lessons',teacher:'teacher summary practice logs',
 cello:'instrument cello',violin:'instrument violin',viola:'instrument viola',bass:'instrument bass',sax:'instrument saxophone',saxophone:'instrument saxophone',trumpet:'instrument trumpet',guitar:'instrument guitar rock',
 tab:'rock school',riff:'rock school',riffs:'rock school',fork:'tuner drone reference tone',hz:'reference tone',
 log:'practice log',diary:'practice log',journal:'practice log',minutes:'practice log',timer:'practice log metronome studio',
 page:'page view music layout',line:'one line music layout',wrap:'page view music layout',bigger:'bigger music size',smaller:'smaller music size'});
const PALPHR=[[/click track/g,'metronome'],[/backing (track|band)/g,'jam band'],[/play ?along/g,'jam ensemble play along'],[/make (it |this )?easier/g,'arranger simplify'],[/how did i (go|do)|how am i going/g,'analysis takes compare'],
 [/write (my own|a) (tune|song|piece)/g,'motif composing'],[/wrong notes?/g,'looper analysis'],[/dark mode|night mode/g,'display preferences'],[/out of tune|in tune/g,'tuner intonation'],[/exam pieces?/g,'learning path grade'],
 [/chang(e|ing) (the |my )?instrument/g,'switch instrument'],[/hard (bit|bars?|part|section)/g,'looper speed builder'],[/speed (it )?up/g,'speed builder'],[/slow (it )?down|practi[cs]e slowly/g,'speed builder tempo'],
 [/not working|doesn'?t work|can'?t hear/g,'audio setup'],[/full ?screen/g,'full screen'],[/a ?440|a ?442/g,'reference tone'],[/zoom (lesson|call)|video (lesson|call)|online lesson/g,'remote lessons'],[/what('?s| is) (this|that)/g,'help mode']];
function palPhr(q){q=' '+q.toLowerCase()+' ';for(const [re,to] of PALPHR)q=q.replace(re,' '+to+' ');return q.trim()}
let PALV=null;function palVocab(){if(PALV)return PALV;const V=new Set();for(const r of palL)for(const w of (r.path+' '+r.kw).toLowerCase().split(/[^\p{L}\p{N}-]+/u))if(w.length>3)V.add(w);for(const k in SYN)V.add(k);return PALV=V}
function palDist(a,b,max){if(Math.abs(a.length-b.length)>max)return max+1;let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];let m=i;for(let j=1;j<=b.length;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1)+(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1]?-1:0));if(c[j]<m)m=c[j]}if(m>max)return max+1;p=c}return p[b.length]}
function palFix(w){if(w.length<4||SYN[w])return w;const V=palVocab();if(V.has(w))return w;const max=w.length>=8?2:1;let best=w,bd=max+1;for(const v of V){if(v[0]!==w[0]&&w.length<7)continue;const d=palDist(w,v,max);if(d<bd){bd=d;best=v}}return best}
const PALR='sc-ui-recent',PALSTOP=new Set(['a','an','the','to','my','me','i','how','do','can','want','for','of','and','down','up','some','please','in','on','with']),PALWEAK=new Set(['music','piece','song','play','playing','practice','make','thing','help']);
function palWords(w){const v=[w];if(w.length>3&&w.endsWith('s'))v.push(w.slice(0,-1));for(const x of v.slice())if(SYN[x])v.push(...SYN[x].split(' '));return v}
function palDraw(){const q=palPhr(U$('scq').value.trim()).replace(/[^\p{L}\p{N}\s'-]/gu,' ').split(/\s+/).filter(w=>w&&!PALSTOP.has(w)).map(palFix);
 const rec=ust.get(PALR,[]);let R;
 if(!q.length)R=palL.slice().sort((a,b)=>{const i=rec.indexOf(a.path),j=rec.indexOf(b.path);return (i<0?99:i)-(j<0?99:j)}).slice(0,60);
 else R=palL.map(r=>{const lb=(r.lb||r.path).toLowerCase(),h=(r.path+' '+r.m+' '+r.kw).toLowerCase();let sc=0;
  let hit=0;for(const w of q){let best=0;for(const [k,v] of palWords(w).entries()){const f=k?.6:1;if(new RegExp('(^|[\\s›(:\'-])'+v.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).test(lb))best=Math.max(best,3*f);else if(lb.includes(v))best=Math.max(best,2*f);else if(h.includes(v))best=Math.max(best,1*f)}if(best)hit++;sc+=PALWEAK.has(w)?best*.3:best}
  if(!hit)return null;if(r.low)sc*=.75;if(rec.includes(r.path))sc+=.5;return {r,sc,all:hit===q.length}}).filter(Boolean);
 if(q.length){const A=R.filter(x=>x.all);R=(A.length?A:R).sort((a,b)=>b.sc-a.sc).map(x=>x.r).slice(0,60)}
 U$('scpres').innerHTML=R.length?R.map((r,i)=>`<button type="button" class="scit" data-pi="${palL.indexOf(r)}"><span class="lb">${uesc(r.path)}</span><span class="w">${uesc(r.m)}</span></button>`).join(''):'<p class="small" style="padding:6px 10px">Nothing matches. Try a word like tuner, slow down, scales, jazz or save.</p>'}
U$('scq').addEventListener('input',palDraw);
U$('scq').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){const b=U$('scpres').querySelector('.scit');if(b)b.click()}else if(e.key==='ArrowDown'){e.preventDefault();const b=U$('scpres').querySelector('.scit');if(b)b.focus()}else if(e.key==='Escape'){U$('scpal').hidden=true;U$('scfind').focus()}});
U$('scpres').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();U$('scpal').hidden=true;U$('scfind').focus()}else listKeys(e,U$('scpres'))});
U$('scpres').addEventListener('click',e=>{const b=e.target.closest('.scit');if(!b)return;U$('scpal').hidden=true;const r=palL[+b.dataset.pi];ust.set(PALR,[r.path].concat(ust.get(PALR,[]).filter(p=>p!==r.path)).slice(0,6));try{window.SCLayout&&SCLayout.fromMenu(r.m)}catch(_){}runIt(r.x)});
U$('scfind').addEventListener('click',palOpen);
/* ---------- phone list ---------- */
function drawDrawer(){const D=U$('scdrawer');D._L={};/* round 13: menus in categories */
 D.innerHTML=menuNames().map(m=>{const L=itemsOf(m).filter(x=>!x.sep&&!x.head);D._L[m]=L;
  const btn=(x,i,j,lab)=>`<button type="button" class="scit" data-dm="${m}" data-i="${i}"${j!=null?` data-j="${j}"`:''} ${x.off?'disabled':''}><span class="ck">${x.check?'✓':''}</span><span class="lb">${uesc(lab)}</span>${x.tag?`<span class="tag">${uesc(x.tag)}</span>`:''}</button>`;
  return `<details data-dm="${m}"><summary>${m}</summary>${L.map((x,i)=>{if(!x.sub)return btn(x,i,null,x.label);const inner=x.sub.filter(Boolean).map((s,j)=>s.sep?'':s.head?`<div class="schd">${uesc(s.head)}</div>`:btn(s,i,j,s.label)).join('');
   return x.cat?`<details class="lycat"><summary>${uesc(x.label)}</summary>${inner}</details>`:`<div class="schd">${uesc(x.label)}</div>${inner}`}).join('')}</details>`}).join('')+`<details><summary>Instrument</summary>${instBtns().map(b=>`<button type="button" class="scit" data-di="${uesc(b.dataset.inst)}"><span class="ck">${b.getAttribute('aria-pressed')==='true'?'✓':''}</span><span class="lb">${uesc(b.textContent.trim())}</span></button>`).join('')}</details>`;}
U$('scburger').addEventListener('click',()=>{const D=U$('scdrawer'),o=D.hidden;if(o)drawDrawer();D.hidden=!o;U$('scburger').setAttribute('aria-expanded',String(o));if(o){const s=D.querySelector('summary');if(s)s.focus()}});
U$('scdrawer').addEventListener('click',e=>{const b=e.target.closest('.scit');if(!b||b.disabled)return;if(b.dataset.di){const r=instBtns().find(x=>x.dataset.inst===b.dataset.di);if(r)r.click();runIt(null);return}
 const x=U$('scdrawer')._L[b.dataset.dm][+b.dataset.i];try{window.SCLayout&&SCLayout.fromMenu(b.dataset.dm)}catch(_){}runIt(b.dataset.j!=null?x.sub.filter(Boolean)[+b.dataset.j]:x)});
U$('scdrawer').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();U$('scdrawer').hidden=true;U$('scburger').setAttribute('aria-expanded','false');U$('scburger').focus()}});
/* ---------- lesson panel ---------- */
function lessonShow(o){U$('sclesson').hidden=!o;ust.set('sc-ui-lesson',o);lessonDraw(true);setTimeout(()=>{try{resize()}catch(_){}try{ribbonFit()}catch(_){}},30)}
let lsig='';
function lessonDraw(force){const L=U$('sclesson');if(L.hidden)return;let st=null,list=[],g=null,P={};
 try{if(PATH.step&&PATHS[inst.id]&&PATHS[inst.id][PATH.step.g]){g=PATH.step.g;list=PATHS[inst.id][g];st=list[PATH.step.i];P=prog()}}catch(_){}
 const title=song&&song.title&&song.title!=='Demo'?song.title:'';const sig=JSON.stringify([inst.id,title,PATH.step,st?Object.keys(P).length+JSON.stringify(P[stepId(g,PATH.step.i)]||0):0]);if(!force&&sig===lsig)return;lsig=sig;
 const tt=x=>{try{return stTitle(x)}catch(_){return x.t||'Step'}};
 let h=`<div class="lhd"><span>Lesson</span><button type="button" data-l="hide" aria-label="Hide the lesson panel">Hide</button></div>`;
 if(st){const i=PATH.step.i,gn=(GRADES[g]||{}).n||g,done=list.filter((_,j)=>P[stepId(g,j)]&&P[stepId(g,j)].pass).length;
  h+=`<p class="k">${uesc(gn)} · step ${i+1} of ${list.length}</p><h2>${uesc(tt(st))}</h2>${st.f?`<p class="k">${uesc(st.f)}</p>`:''}`;
  const a=Math.max(0,Math.min(i-2,list.length-7)),win=list.slice(a,a+7);
  h+=`<ol>${win.map((s,k)=>{const j=a+k,r=P[stepId(g,j)];return `<li><button type="button" data-l="step" data-j="${j}" ${j===i?'aria-current="step"':''}><span class="d ${j===i?'cur':r&&r.pass?'ok':''}" aria-hidden="true"></span><span>${uesc(tt(s))}</span></button></li>`}).join('')}</ol><p class="k">${done} of ${list.length} passed</p>`;
  h+=`<div class="acts">${list[i+1]?`<button type="button" class="primary" data-l="next">Next step</button>`:''}<button type="button" data-l="path">Open the learning path</button></div>`}
 else h+=`<p class="k">${title?'Your own music':'Nothing open yet'}</p><h2>${uesc(title||'Choose something to learn')}</h2><div class="acts"><button type="button" class="primary" data-l="path">Open the learning path</button><button type="button" data-l="file">Open a MusicXML or MIDI file…</button></div>`;
 const rt=fnOf('routine');h+=`<div class="acts" style="margin-top:14px">${rt?`<button type="button" data-l="routine">Today's routine</button>`:''}${fnOf('notes')?`<button type="button" data-l="notes">Session notes</button>`:''}</div>`;
 L.innerHTML=h}
U$('sclesson').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(!b)return;const k=b.dataset.l;
 if(k==='hide')lessonShow(false);else if(k==='step'||k==='next'){const j=k==='next'?PATH.step.i+1:+b.dataset.j;try{loadStep(PATH.step.g,j)}catch(err){console.error(err)}lessonDraw(true)}
 else if(k==='path')drawerTo();else if(k==='file')U$('file').click();else if(k==='routine')act('routine')();else if(k==='notes')act('notes')()});
U$('sclesson').hidden=!ust.get('sc-ui-lesson',true);setInterval(()=>lessonDraw(false),1200);
/* ---------- status bar ---------- */
function statDraw(){const t=U$('time');U$('scpos').textContent=t?t.textContent:'';const l=U$('plevel');U$('sclv').textContent=l?'Level: '+(l.options[l.selectedIndex]||{text:''}).text.replace(/\s*\(.*$/,''):''}
if(U$('time'))new MutationObserver(statDraw).observe(U$('time'),{childList:true,characterData:true,subtree:true});if(U$('plevel'))U$('plevel').addEventListener('change',statDraw);statDraw();
/* ---------- old entry points now lead to the new places ---------- */
menuOpen=function(o){if(o&&innerWidth<=820)U$('scburger').click();else if(o)palOpen()};
menuGo=function(f){if(f&&f.id==='inst'){U$('scpick').click();return}const p=PREF.find(x=>x.id===(f&&f.id));if(p){prefs(p.id);return}custom()};
const pd=placeDrawer;placeDrawer=function(){pd();const b=U$('scbar').getBoundingClientRect().bottom+6;drawer.style.top=b+'px';drawer.style.maxHeight=(innerHeight-b-12)+'px'};
/* ---------- keys ---------- */
document.addEventListener('keydown',e=>{const k=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey;
 if(mod&&!e.altKey&&k==='k'){e.preventDefault();palOpen()}
 else if(mod&&!e.altKey&&!e.shiftKey&&k==='o'){e.preventDefault();drawerTo()}
 else if(mod&&!e.altKey&&e.key===','){e.preventDefault();prefs()}
 else if(e.key==='F10'&&e.altKey){e.preventDefault();const b=document.querySelector('.scmb');if(b)b.focus()}
 else if(e.key==='Escape'){if(!U$('scdd').hidden||!U$('scip').hidden)closeMenus();else if(!U$('scpal').hidden)U$('scpal').hidden=true;else if(!U$('scdlg').hidden)dlgClose()}},true);
addEventListener('resize',closeMenus);
window.SCUI={open:m=>openMenu(m,true),items:m=>itemsOf(m),find:palOpen,prefs,custom,lesson:lessonShow,refresh:()=>{drawBar();pickLabel();lessonDraw(true)}};
if(window.SCMenu){SCMenu.legacy=false;document.querySelectorAll('#fnlist details.fcat[data-scm]').forEach(d=>d.remove());SCMenu.onChange(()=>{drawBar()})}
drawBar();syncRoleSel();lessonDraw(true);setTimeout(()=>{try{resize()}catch(_){}try{ribbonFit()}catch(_){}},50);
})();

