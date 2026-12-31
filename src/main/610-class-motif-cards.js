/* ===================== Class motif cards (creative round 11) =====================
   A teacher picks a motif and a few Motif cards and saves them as a class set: a small file, or a code to paste
   wherever the class finds its work. A student opens the set in Motif cards: the Jam room's motif becomes the class
   motif, the set's cards come in order, and the student can write a short note on each in musical words.
   "Save my answers" makes a small file the student sends back the usual way (save and send). No names are asked for
   or kept, nothing goes over the network, and answer files the teacher opens are shown, not kept.
   localStorage sc-motifclass {draft, set, done, notes, prev}. window.SCClass. */
(()=>{ /* its own function scope: in a plain block, function declarations also land on window (sloppy mode), and overwrote page functions such as spell and micOn */
const CC$=id=>document.getElementById(id),CCE=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const CCK='sc-motifclass',MAXC=8;
const CCD={draft:{title:'',note:'',cards:[]},set:null,done:[],notes:{},prev:null};
const CS=(()=>{try{const o=JSON.parse(localStorage.getItem(CCK)||'{}');return Object.assign({},CCD,o&&typeof o==='object'?o:{})}catch(_){return Object.assign({},CCD)}})();
if(!CS.draft||typeof CS.draft!=='object')CS.draft={title:'',note:'',cards:[]};
const ccSave=()=>{try{localStorage.setItem(CCK,JSON.stringify({draft:CS.draft,set:CS.set,done:CS.done,notes:CS.notes,prev:CS.prev}))}catch(_){}};
const ccJ=()=>window.SCJam&&SCJam._t;
const ccCards=()=>(window.SCCreate&&SCCreate.cards)||[];
const ccCard=id=>ccCards().find(c=>c.id===id);
const ccTeacher=()=>{try{return typeof isT==='function'?isT():document.documentElement.dataset.role==='teacher'}catch(_){return false}};
const ccMsg=(t,bad)=>{try{if(typeof msg==='function')msg(t,bad)}catch(_){}};
const ST={code:'',status:'',answers:null,ansErr:'',open:{}};
/* own save helper (same as the coach's: the Claude downloads service where offered, else a normal download) */
async function ccDownload(name,text){let dl=null;try{if(window.claude&&window.claude.use)dl=await window.claude.use('downloads')}catch(_){}
 if(dl){try{await dl.save({filename:name,data:text});return true}catch(e){ccMsg(e&&e.code==='declined'?'Not saved.':'This file couldn’t be saved here.',e&&e.code!=='declined');return false}}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);return true}

/* ---- the set: checking what comes in ---- */
function cleanMotif(M){if(!Array.isArray(M)||!M.length||M.length>64)return null;const out=[];let tot=0;
 for(const x of M){if(!x||typeof x!=='object')return null;const d=+x.d;if(!(d>0&&d<=16))return null;
  const m=x.m==null?null:Math.round(+x.m);if(m!=null&&!(m>=21&&m<=108))return null;tot+=d;out.push({m,d})}
 return tot<=64&&out.some(x=>x.m!=null)?out:null}
function hashOf(s){let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return h.toString(16)}
function cleanSet(o){if(!o||typeof o!=='object'||o.kind!=='sc-motifset')return{err:'This isn’t a class set.'};
 const motif=cleanMotif(o.motif);if(!motif)return{err:'The motif in this class set couldn’t be read.'};
 const all=Array.isArray(o.cards)?o.cards.filter(x=>typeof x==='string').slice(0,12):[];
 const cards=all.filter(id=>ccCard(id)),miss=all.length-cards.length;
 if(!cards.length)return{err:'This class set has no cards this version of the coach knows.'};
 const J=ccJ(),modes=J&&J.JC&&J.JC.MODES||{};
 const pc=Number.isInteger(o.pc)&&o.pc>=0&&o.pc<12?o.pc:null,mode=typeof o.mode==='string'&&modes[o.mode]?o.mode:null;
 const bpm=Number.isFinite(+o.bpm)&&+o.bpm>=30&&+o.bpm<=240?Math.round(+o.bpm):null;
 const set={kind:'sc-motifset',v:1,title:String(o.title||'').slice(0,60).trim(),note:String(o.note||'').slice(0,300).trim(),motif,pc,mode,bpm,cards};
 set.id=hashOf(JSON.stringify([set.title,set.note,set.motif,set.pc,set.mode,set.bpm,set.cards]));
 return{set,miss}}
/* a class code: SCM1. + base64url of the set (works pasted into a class page, a message or a slide) */
const b64u=s=>btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unb64u=s=>decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'==='.slice((s.length+3)%4))));
function toCode(set){return'SCM1.'+b64u(JSON.stringify({kind:set.kind,v:1,title:set.title,note:set.note,motif:set.motif.map(x=>x.m==null?{d:x.d}:{m:x.m,d:x.d}),pc:set.pc,mode:set.mode,bpm:set.bpm,cards:set.cards}))}
function fromText(t){t=String(t||'').trim();if(!t)return{err:'Paste the class code first.'};
 const m=t.replace(/\s+/g,'').match(/SCM1\.([A-Za-z0-9_-]+)/);let o=null;
 try{o=m?JSON.parse(unb64u(m[1])):JSON.parse(t)}catch(_){return{err:'That code couldn’t be read. Check it was copied whole.'}}
 return cleanSet(o)}
/* ---- words for a motif ---- */
function motifWords(M){const J=ccJ();try{return M.map(x=>x.m==null?'rest':J.JC.nm(x.m)).join(' ')}catch(_){return''}}
function keyWords(s){const J=ccJ();try{if(s.pc==null||!s.mode)return'';return J.JC.PCN[s.pc]+' '+J.JC.MODES[s.mode].n.toLowerCase()}catch(_){return''}}
function hear(M,bpm){const J=ccJ();if(!J||!M)return;try{J.playNotes(M,bpm||undefined)}catch(_){}}
/* ---- opening a set (student) ---- */
function useSet(set,why){const J=ccJ();
 if(!CS.set||CS.set.id!==set.id){CS.done=[];CS.notes={};}
 if(J&&!CS.prev){try{CS.prev={motif:J.motif().map(x=>({m:x.m,d:x.d})),pc:J.S.pc,mode:J.S.mode,bpm:J.S.bpm}}catch(_){}}
 CS.set=set;ccSave();
 if(J){try{if(set.pc!=null)J.S.pc=set.pc;if(set.mode)J.S.mode=set.mode;if(set.bpm)J.S.bpm=set.bpm;J.setMotif(set.motif.map(x=>Object.assign({},x)),why||'')}catch(_){}}
 const C=window.SCCreate&&SCCreate._t&&SCCreate._t.CX;const nx=set.cards.find(id=>!CS.done.includes(id))||set.cards[0];if(C)C.cur=nx;
 ST.status='';redraw()}
function closeSet(back){const J=ccJ();if(back&&CS.prev&&J){try{const p=CS.prev;if(p.pc!=null)J.S.pc=p.pc;if(p.mode)J.S.mode=p.mode;if(p.bpm)J.S.bpm=p.bpm;J.setMotif(p.motif,'Your own motif is back.')}catch(_){}}
 CS.set=null;CS.done=[];CS.notes={};CS.prev=null;ccSave();redraw()}
function openFromObj(o,how){const r=cleanSet(o);if(r.err){ST.status=r.err;redraw();return false}
 useSet(r.set,'The Jam room’s motif is now the class motif.');ST.status='Class set opened'+(r.miss?`. ${r.miss} card${r.miss>1?'s':''} in it need a newer version of the coach and are left out`:'')+'.';redraw();ccMsg('Class set opened'+(how?' '+how:'')+'.');return true}
/* ---- answers ---- */
function answers(){const s=CS.set;return{kind:'sc-motifans',v:1,set:{id:s.id,title:s.title},date:new Date().toISOString().slice(0,10),
 cards:s.cards.map(id=>{const c=ccCard(id);return{id,t:c?c.t:id,word:c?c.w[0]:'',done:CS.done.includes(id),note:String(CS.notes[id]||'').slice(0,300)}})}}
const readText=f=>f&&typeof f.text==='function'?f.text():new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result||''));r.onerror=()=>rej(r.error);r.readAsText(f)});
const safeName=s=>String(s||'').replace(/[^\w\- ]+/g,'').trim().slice(0,30).replace(/ +/g,'-').toLowerCase();
function saveAnswers(){if(!CS.set)return;const n='motif-answers'+(safeName(CS.set.title)?'-'+safeName(CS.set.title):'')+'.json';
 ST.last={name:n,text:JSON.stringify(answers())};ccDownload(n,ST.last.text)
 ST.status='Saved '+n+'. Send it to your teacher the way they asked. It has your notes and which cards you did, and no name.';redraw()}
function saveSetFile(){const r=draftSet();if(r.err){ST.status=r.err;redraw();return}
 const n='motif-class-set'+(safeName(r.set.title)?'-'+safeName(r.set.title):'')+'.json';
 ST.last={name:n,text:JSON.stringify(Object.assign({},r.set,{id:undefined}))};ccDownload(n,ST.last.text);ST.status='Saved '+n+'. Students open it in Motif cards › Open a class set.';redraw()}
function draftSet(){const J=ccJ();if(!J)return{err:'The Jam room isn’t ready yet.'};const d=CS.draft;
 if(!d.cards.length)return{err:'Tick at least one card for the class.'};
 let M;try{M=J.motif()}catch(_){M=null}
 return cleanSet({kind:'sc-motifset',title:d.title,note:d.note,motif:M,pc:J.S.pc,mode:J.S.mode,bpm:J.S.bpm,cards:d.cards})}
function cleanAns(o){if(!o||o.kind!=='sc-motifans'||!Array.isArray(o.cards))return null;
 return{title:String(o.set&&o.set.title||'').slice(0,60),id:String(o.set&&o.set.id||'').slice(0,16),date:String(o.date||'').slice(0,10),
  cards:o.cards.slice(0,12).map(c=>({id:String(c&&c.id||'').slice(0,20),t:String(c&&c.t||'').slice(0,60),word:String(c&&c.word||'').slice(0,40),done:!!(c&&c.done),note:String(c&&c.note||'').slice(0,300)}))}}
async function readAnswers(files){const out=[];let bad=0;
 for(const f of [...files].slice(0,40)){try{const a=cleanAns(JSON.parse(await readText(f)));if(a)out.push(a);else bad++}catch(_){bad++}}
 ST.answers=out;ST.ansErr=bad?`${bad} file${bad>1?'s':''} weren’t answer files and were skipped.`:'';redraw()}
/* ---- drawing, inside the Motif cards panel ---- */
function setHtml(){const s=CS.set;if(!s)return'';const C=window.SCCreate&&SCCreate._t&&SCCreate._t.CX,cur=C&&C.cur;
 const dn=s.cards.filter(id=>CS.done.includes(id)).length,kw=keyWords(s);
 return `<section class="ccset" aria-label="Class set"><p class="cxtag">Class set</p><h3 class="cct">${CCE(s.title||'Motif task')}</h3>
 ${s.note?`<p class="ccnote">${CCE(s.note)}</p>`:''}
 <p class="small">Class motif: ${CCE(motifWords(s.motif))}${kw?' · '+CCE(kw):''}${s.bpm?' · ♩ = '+s.bpm:''}</p>
 <div class="cxact"><button type="button" data-cc="hear">▶ Hear the class motif</button>${CS.prev?'<button type="button" data-cc="back">Put my own motif back</button>':'<button type="button" data-cc="close">Close the class set</button>'}</div>
 <ol class="cclist">${s.cards.map(id=>{const c=ccCard(id),d=CS.done.includes(id),nt=CS.notes[id];return `<li${id===cur?' class="on"':''}><button type="button" data-ccshow="${id}" aria-current="${id===cur}">${d?'✓ ':''}${CCE(c.t)}<span class="small"> · ${CCE(c.w[0])}${nt?' · note written':''}</span></button></li>`}).join('')}</ol>
 <p class="small">${dn} of ${s.cards.length} done</p>
 <div class="cxact"><button type="button" class="primary" data-cc="save">Save my answers to send</button></div></section>`}
function noteHtml(id){return `<label class="ccnl"><span>Note for your teacher: what did you change? Use the card’s musical word if you can.</span><textarea data-ccnote="${id}" maxlength="300" rows="2">${CCE(CS.notes[id]||'')}</textarea></label>`}
function openHtml(){return `<details class="jmdet ccopen" data-ccdet="open"${(ST.open.open!=null?ST.open.open:!CS.set)?' open':''}><summary>Open a class set from your teacher</summary>
 <p class="small">Your teacher gives you a class set file or a code. Opening it changes the Jam room’s motif to the class motif; you can put your own back afterwards.</p>
 <div class="cxact"><button type="button" data-ccpickfile="set">Open a class set file…</button><input type="file" accept=".json,application/json" data-ccfile="set" aria-label="Class set file" tabindex="-1"></div>
 <label class="ccnl"><span>Or paste the class code</span><textarea data-cc-code rows="2" placeholder="SCM1.…"></textarea></label>
 <div class="cxact"><button type="button" data-cc="paste">Open the code</button></div></details>`}
function makeHtml(){const d=CS.draft,J=ccJ();let M=null;try{M=J&&J.motif()}catch(_){}
 const CATS=[['change','Change it'],['mood','Character'],['build','Build a phrase'],['listen','Listen and think'],['together','Play along']];
 return `<details class="jmdet ccmake" data-ccdet="make"${ST.open.make?' open':''}><summary>Make a class set (teachers)</summary>
 <p class="small">The set uses the motif, key and tempo now in the Jam room’s Motif lab. Students open it, try each card and send back a small answers file. No names go in the set or the answers.</p>
 <p class="small">Motif: ${CCE(M?motifWords(M):'not set yet')}${J?' · '+CCE(keyWords({pc:J.S.pc,mode:J.S.mode}))+' · ♩ = '+CCE(J.S.bpm||''):''}</p>
 <div class="cxact"><button type="button" data-cc="hearmine">▶ Hear it</button><button type="button" data-cc="lab">Change it in the Motif lab</button></div>
 <label class="ccnl"><span>Task title (no student names)</span><input type="text" data-ccd="title" maxlength="60" value="${CCE(d.title)}" placeholder="Motif task, week 3"></label>
 <label class="ccnl"><span>Note for the class (optional)</span><textarea data-ccd="note" maxlength="300" rows="2" placeholder="Try two cards in class and finish the rest at home.">${CCE(d.note)}</textarea></label>
 <p class="small">Cards for the class, in order (up to ${MAXC}): ${d.cards.length} ticked${d.cards.length?': '+CCE(d.cards.map(id=>(ccCard(id)||{}).t).filter(Boolean).join(', ')):''}</p>
 ${CATS.map(([k,n])=>`<fieldset class="ccpick"><legend>${n}</legend>${ccCards().filter(c=>c.cat===k).map(c=>`<label><input type="checkbox" data-ccpick="${c.id}"${d.cards.includes(c.id)?' checked':''}${!d.cards.includes(c.id)&&d.cards.length>=MAXC?' disabled':''}> ${CCE(c.t)} <span class="small">· ${CCE(c.w[0])}</span></label>`).join('')}</fieldset>`).join('')}
 <div class="cxact"><button type="button" class="primary" data-cc="savefile">Save the class set file</button><button type="button" data-cc="code">Make a class code</button><button type="button" data-cc="try">Try it as a student</button></div>
 ${ST.code?`<label class="ccnl"><span>Class code: paste it wherever your class finds its work</span><textarea readonly rows="3" data-cc-out>${CCE(ST.code)}</textarea></label><div class="cxact"><button type="button" data-cc="copy">Copy the code</button></div>`:''}
 <h4>Students’ answers</h4><p class="small">Open the answers files students send you. They’re shown as Student 1, Student 2 and so on, in the order opened, and not kept.</p>
 <div class="cxact"><button type="button" data-ccpickfile="ans">Open answers files…</button><input type="file" accept=".json,application/json" multiple data-ccfile="ans" aria-label="Answers files" tabindex="-1"></div>
 ${ST.ansErr?`<p class="small">${CCE(ST.ansErr)}</p>`:''}${ansHtml()}</details>`}
function ansHtml(){const A=ST.answers;if(!A||!A.length)return'';
 const ids=[];A.forEach(a=>a.cards.forEach(c=>{if(!ids.includes(c.id))ids.push(c.id)}));
 const nm=id=>{for(const a of A){const c=a.cards.find(x=>x.id===id);if(c&&c.t)return c.t}return id};
 const done=id=>A.filter(a=>a.cards.some(c=>c.id===id&&c.done)).length;
 return `<p class="small">${A.length} answer file${A.length>1?'s':''}${A[0].title?' for '+CCE(A[0].title):''}.</p>
 <ul class="ccsum">${ids.map(id=>`<li><b>${CCE(nm(id))}:</b> done in ${done(id)} of ${A.length}</li>`).join('')}</ul>
 ${A.map((a,i)=>`<div class="ccans"><p class="cxtag">Student ${i+1}${a.date?' · '+CCE(a.date):''}</p><ul>${a.cards.map(c=>`<li>${c.done?'✓':'○'} ${CCE(c.t)}${c.note?`: <q>${CCE(c.note)}</q>`:''}</li>`).join('')}</ul></div>`).join('')}`}
function inject(B){if(!B)return;const lead=B.querySelector('.jmlead');
 B.insertAdjacentHTML('beforeend',(ST.status?`<p class="ccstat" role="status">${CCE(ST.status)}</p>`:'')+openHtml()+(ccTeacher()?makeHtml():''));
 if(CS.set){if(lead)lead.insertAdjacentHTML('afterend',setHtml());else B.insertAdjacentHTML('afterbegin',setHtml());
  const C=window.SCCreate&&SCCreate._t&&SCCreate._t.CX,card=B.querySelector('.cxcard');
  if(card&&C&&CS.set.cards.includes(C.cur))card.insertAdjacentHTML('beforeend',noteHtml(C.cur))}}
function redraw(){const P=CC$('cxpanel');if(P&&!P.hidden&&window.SCCreate&&SCCreate.redraw)SCCreate.redraw()}
/* the Motif cards' "I did it" on a class card moves to the next class card instead of drawing a random one */
function onDone(id){const s=CS.set;if(!s||!s.cards.includes(id))return false;if(!CS.done.includes(id))CS.done.push(id);ccSave();
 const C=SCCreate._t.CX,i=s.cards.indexOf(id),nx=s.cards.slice(i+1).concat(s.cards.slice(0,i)).find(x=>!CS.done.includes(x));
 if(nx){C.cur=nx;ST.status=''}else ST.status='All the class cards are done. Save your answers to send them to your teacher.';
 redraw();return true}
/* ---- events ---- */
document.head.insertAdjacentHTML('beforeend',`<style id="ccstyle">
.ccset{border:1px solid var(--line);border-left:6px solid var(--acc);border-radius:12px;padding:10px 14px;margin:10px 0;background:var(--card);max-width:72ch}
.cct{font:600 20px/1.2 Spectral,Georgia,serif;margin:2px 0 4px}.ccnote{margin:4px 0 6px;white-space:pre-wrap}
.cclist{margin:8px 0 4px;padding-left:1.6em;display:grid;gap:4px}.cclist button{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:flex-start;gap:0 6px;text-align:left!important;min-height:36px!important;width:100%;max-width:60ch}.cclist button .small{white-space:normal}.cclist li.on button{box-shadow:0 0 0 2px var(--acc)}
.ccnl{display:flex;flex-direction:column;gap:4px;margin:8px 0;max-width:72ch}.ccnl textarea,.ccnl input{font:inherit;padding:6px 8px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);width:100%;box-sizing:border-box}
.ccpick{border:1px solid var(--line);border-radius:10px;margin:6px 0;padding:4px 10px;display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:0 14px}.ccpick label{display:flex;gap:6px;align-items:center;min-height:34px}
.ccstat{border-left:3px solid var(--acc);padding:4px 10px;margin:8px 0}.ccans{border-top:1px solid var(--line);margin-top:8px;padding-top:6px}.ccans ul,.ccsum{margin:4px 0;padding-left:1.2em}
</style>`);
const P=CC$('cxpanel');
if(P){
 P.addEventListener('click',e=>{const b=e.target.closest('[data-cc],[data-ccshow],[data-ccpickfile]');if(!b)return;const C=SCCreate._t.CX;
  if(b.dataset.ccpickfile){const f=CC$('cxbody').querySelector(`[data-ccfile="${b.dataset.ccpickfile}"]`);f&&f.click();return}
  if(b.dataset.ccshow){C.cur=b.dataset.ccshow;redraw();const c=CC$('cxbody').querySelector('.cxcard');c&&c.scrollIntoView&&c.scrollIntoView({block:'nearest'});return}
  const a=b.dataset.cc,J=ccJ();
  if(a==='hear'&&CS.set)hear(CS.set.motif,CS.set.bpm);
  else if(a==='back')closeSet(true);
  else if(a==='close')closeSet(false);
  else if(a==='save')saveAnswers();
  else if(a==='paste'){const t=CC$('cxbody').querySelector('[data-cc-code]');const r=fromText(t&&t.value);if(r.err){ST.status=r.err;redraw()}else openFromObj(Object.assign({},r.set),'from the code')}
  else if(a==='hearmine'&&J){try{hear(J.motif())}catch(_){}}
  else if(a==='lab'){SCCreate.close();window.SCJam&&SCJam.open('motif')}
  else if(a==='savefile')saveSetFile();
  else if(a==='code'){const r=draftSet();if(r.err){ST.status=r.err;ST.code=''}else{ST.code=toCode(r.set);ST.status=''}redraw()}
  else if(a==='copy'){const o=CC$('cxbody').querySelector('[data-cc-out]');if(o){try{navigator.clipboard.writeText(o.value).then(()=>ccMsg('Class code copied.'),()=>{o.select();ccMsg('Select the code and copy it.')})}catch(_){o.select()}}}
  else if(a==='try'){const r=draftSet();if(r.err){ST.status=r.err;redraw()}else{useSet(r.set,'The Jam room’s motif is now the class motif.');ST.status='This is what students see. Close the class set to get back.';redraw()}}});
 P.addEventListener('change',e=>{const el=e.target;
  if(el.dataset.ccpick){const d=CS.draft,id=el.dataset.ccpick;if(el.checked){if(!d.cards.includes(id)&&d.cards.length<MAXC)d.cards.push(id)}else d.cards=d.cards.filter(x=>x!==id);ST.code='';ccSave();redraw();return}
  if(el.dataset.ccd){CS.draft[el.dataset.ccd]=el.value.slice(0,el.dataset.ccd==='title'?60:300);ST.code='';ccSave();return}
  if(el.dataset.ccfile==='set'&&el.files[0]){const f=el.files[0];readText(f).then(t=>{let o=null;try{o=JSON.parse(t)}catch(_){}if(!o){ST.status='That file couldn’t be read.';redraw();return}openFromObj(o,'from the file')});return}
  if(el.dataset.ccfile==='ans'&&el.files.length){readAnswers(el.files);return}});
 P.addEventListener('toggle',e=>{const k=e.target&&e.target.dataset&&e.target.dataset.ccdet;if(k)ST.open[k]=e.target.open},true);
 P.addEventListener('input',e=>{const el=e.target;if(el.dataset.ccnote){CS.notes[el.dataset.ccnote]=el.value.slice(0,300);ccSave()}});
}
/* class sets and answers opened from File › Open go to Motif cards */
try{if(typeof importPractice==='function'&&!importPractice.__cc){const ip0=importPractice;const ip1=function(j){
  if(j&&j.kind==='sc-motifset'){SCCreate.open();openFromObj(j,'from the file');return true}
  if(j&&j.kind==='sc-motifans'){if(!ccTeacher()){ccMsg('Switch to Teacher to read class answers.',true);return true}const a=cleanAns(j);if(a){ST.answers=(ST.answers||[]).concat([a]);ST.ansErr='';ST.open.make=true;SCCreate.open()}return true}
  return ip0.apply(this,arguments)};ip1.__cc=1;importPractice=ip1}}catch(_){}
window.SCClass={inject,onDone,open:()=>SCCreate.open(),_t:{CS,ST,cleanSet,toCode,fromText,answers,cleanAns,useSet,closeSet,draftSet,readAnswers,hashOf}};
})();
/* ---- end class motif cards ---- */
