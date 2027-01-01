/* ===================== Progress over takes (creative round 21; sharing with a teacher, round 22b) =====================
   Every marked take's findings (not its sound) are kept per piece: how many notes landed with the beat, how many were in tune, how many
   phrases were shaped, the rhythm spots, the leaning scale degrees and the tempo. The panel charts the last takes of a piece and says in
   words what changed: what got steadier, what keeps coming back, what has been fixed and since when. Saved takes (Practice › Compare) are
   read in too. localStorage sc-progress keeps up to 8 takes for each of 12 pieces: findings only. A student can save this piece or all pieces as a
   file for their teacher (no name, no sound); a teacher opens such files and sees them as Student 1, 2… in memory only, file names never
   shown. window.SCProgress. */
(()=>{
const PG$=id=>document.getElementById(id),PGE=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const PGK='sc-progress',MAXT=8,MAXP=12;
const DB=(()=>{try{const o=JSON.parse(localStorage.getItem(PGK)||'{}');return o&&o.v===1&&o.pieces?o:{v:1,pieces:{}}}catch(_){return{v:1,pieces:{}}}})();
const pgSave=()=>{try{localStorage.setItem(PGK,JSON.stringify(DB))}catch(_){}};
const V={piece:null,msg:'',mode:'mine'};
const meanA=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length);
const KINDW={rush:'rushed',drag:'dragged',long:'cut a long note short',uneven:'wandered off the beat'},KFIX={rush:'stopped rushing',drag:'stopped dragging',long:'kept the long note’s full count',uneven:'settled onto the beat'};
const barsW=(a,b)=>a==null?'':a===b?`bar ${a}`:`bars ${a}–${b}`;
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
const fam=c=>c&&c.wind?'wind':c&&c.bowed?'bowed':'plucked';
/* the findings of one take: measured straight from the take, plus what each coach finds in it */
function findings(t,c){if(!t||!t.res||!t.fg||!t.date)return null;const tol=t.tol||{c:(c&&c.tolC)||35,ms:(c&&c.tolMs)||210};
 const timed=t.res.filter(r=>r&&r.dt!=null&&r.st!=='wrong'&&r.st!=='missed'),beat=timed.length?timed.filter(r=>Math.abs(r.dt)<=tol.ms*.5).length/timed.length:null;
 const single=t.res.filter((r,i)=>r&&r.ct!=null&&['ok','tune','late','early'].includes(r.st)&&Math.abs(r.ct)<50&&t.fg[i]&&t.fg[i].ms&&t.fg[i].ms.length===1);
 const tuneOk=fam(c)!=='plucked'&&single.length?single.filter(r=>Math.abs(r.ct)<=Math.max(5,tol.c*.3)).length/single.length:null;
 const old=window.__scFBTake;let spots=[],work=[],key=null,ph=null;window.__scFBTake={t,c};
 try{const RH=window.SCRhythm&&SCRhythm._t;if(RH){RH.load();spots=RH.R.spots.map(s=>({b0:s.b0,b1:s.b1,kind:s.kind}))}}catch(_){}
 try{const TK=window.SCTuneKey&&SCTuneKey._t;if(TK&&fam(c)!=='plucked'){TK.load();work=TK.Q.work.map(g=>({iv:g.iv,nm:g.nm,c:Math.round(g.c)}));key=TK.Q.key&&TK.Q.key.name}}catch(_){}
 try{const PH=window.SCPhrase&&SCPhrase._t;if(PH&&t.ana){PH.load();const S=PH.P.list.map((_,j)=>PH.stat(j)).filter(x=>x.v);if(S.length)ph={shaped:S.filter(x=>x.kind==='shaped').length,n:S.length}}}catch(_){}
 window.__scFBTake=old;
 return{date:t.date,bpm:t.bpm||null,n:t.res.length,beat:beat==null?null:Math.round(beat*100)/100,tune:tuneOk==null?null:Math.round(tuneOk*100)/100,ph,spots,work,key}}
function record(t,c){if(!t||!t.piece&&!t.title)return false;const f=findings(t,c);if(!f)return false;const k=t.piece||t.title;
 const P=DB.pieces[k]||(DB.pieces[k]={title:String(t.title||'').slice(0,60),inst:String(t.inst||'').slice(0,12),takes:[]});
 if(P.takes.some(x=>x.date===f.date))return false;P.takes.push(f);P.takes.sort((a,b)=>String(a.date).localeCompare(String(b.date)));if(P.takes.length>MAXT)P.takes.splice(0,P.takes.length-MAXT);
 const keys=Object.keys(DB.pieces);if(keys.length>MAXP){keys.sort((a,b)=>String(last(a)).localeCompare(String(last(b))));keys.slice(0,keys.length-MAXP).forEach(x=>delete DB.pieces[x])}
 pgSave();return true}
const last=k=>{const T=DB.pieces[k]&&DB.pieces[k].takes;return T&&T.length?T[T.length-1].date:''};
/* every take whose feedback is built is recorded (after the feedback is done) */
document.addEventListener('sc-take-built',e=>{const d=e.detail||{};setTimeout(()=>{try{if(record(d.t,d.c)&&!PG$('pgpanel').hidden)draw()}catch(_){}},0)});
/* saved takes are read in when the panel opens */
async function backfill(){try{if(typeof IDB==='undefined'||!IDB.all)return;const all=await IDB.all();let n=0;for(const t of all){if(!t||!t.piece||!t.res)continue;const P=DB.pieces[t.piece];if(P&&P.takes.some(x=>x.date===t.date))continue;
  let c=null;try{c=fbCtx(t)}catch(_){}if(record(t,c))n++}return n}catch(_){return 0}}
/* ---- words ---- */
const pct=v=>v==null?'–':Math.round(v*100)+'%';
function trend(name,vals,fmt,up,down,same){const v=vals.filter(x=>x!=null);if(v.length<2)return null;const a=v[0],b=v[v.length-1],d=b-a;
 return`${d>=.1?up:d<=-.1?down:same}: ${fmt(a)} in the first take, ${pct(b)} in the latest.`}
function words(P){const T=P.takes,n=T.length,out=[];if(n<2)return out;
 const r=trend('rhythm',T.map(x=>x.beat),v=>`${pct(v)} of notes with the beat`,'Rhythm got steadier','Rhythm slipped','Rhythm held about the same');if(r)out.push(r);
 const tu=trend('tuning',T.map(x=>x.tune),v=>`${pct(v)} of notes in tune`,'Tuning got closer','Tuning drifted','Tuning held about the same');if(tu)out.push(tu);
 const ph=T.filter(x=>x.ph);if(ph.length>=2){const a=ph[0].ph,b=ph[ph.length-1].ph,ra=a.shaped/a.n,rb=b.shaped/b.n;out.push(`${rb-ra>=.1?'Phrasing grew':rb-ra<=-.1?'Phrasing flattened':'Phrasing held about the same'}: ${a.shaped} of ${a.n} phrases shaped in the first take, ${b.shaped} of ${b.n} in the latest.`)}
 const bp=T.map(x=>x.bpm).filter(Boolean);if(bp.length>=2&&bp[0]!==bp[bp.length-1])out.push(`Tempo: ${bp[0]} beats a minute in the first take, ${bp[bp.length-1]} in the latest.`);
 return out}
const ov=(x,y)=>!(x.b1<y.b0||x.b0>y.b1);
function patterns(P,who){const yo=who||'your',Yo=cap(yo);const T=P.takes,n=T.length,out=[];if(n<2)return out;const k=Math.min(3,n),lastK=T.slice(-k);
 /* rhythm spots that keep coming back, and ones that went away */
 const seen=[];T.forEach(x=>x.spots.forEach(s=>{if(!seen.some(y=>ov(y,s)&&y.kind===s.kind))seen.push(s)}));
 seen.forEach(s=>{const has=x=>x.spots.some(y=>ov(y,s)&&y.kind===s.kind),idx=T.map(has);
  if(lastK.every(has))out.push({ok:false,w:`${cap(barsW(s.b0,s.b1))} ${KINDW[s.kind]} in each of ${yo} last ${k} takes.`});
  else{const lastOn=idx.lastIndexOf(true);if(lastOn>=0&&lastOn<=n-3)out.push({ok:true,w:`${cap(barsW(s.b0,s.b1))} ${KFIX[s.kind]} after take ${lastOn+1}.`})}});
 /* scale degrees that keep leaning, and ones that settled */
 const degs=[];T.forEach(x=>(x.work||[]).forEach(g=>{if(!degs.some(y=>y.iv===g.iv&&Math.sign(y.c)===Math.sign(g.c)))degs.push(g)}));
 degs.forEach(g=>{const has=x=>(x.work||[]).some(y=>y.iv===g.iv&&Math.sign(y.c)===Math.sign(g.c)),idx=T.map(has);
  if(lastK.every(has))out.push({ok:false,w:`${Yo} ${g.nm}s leaned ${g.c>0?'sharp':'flat'} in each of ${yo} last ${k} takes.`});
  else{const lastOn=idx.lastIndexOf(true);if(lastOn>=0&&lastOn<=n-3)out.push({ok:true,w:`${Yo} ${g.nm}s settled after take ${lastOn+1}.`})}});
 return out}
/* ---- drawing ---- */
const dateW=d=>{try{return new Date(d).toLocaleString(undefined,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}catch(_){return String(d).slice(0,16)}};
function chart(P){const T=P.takes,n=T.length,W=560,H=230,X=j=>44+(n<2?.5:j/(n-1))*(W-64),Y=v=>H-28-v*(H-48);
 const lines=[['beat','pgr','with the beat'],['tune','pgt','in tune'],['ph','pgp','phrases shaped']],val=(x,k)=>k==='ph'?(x.ph?x.ph.shaped/x.ph.n:null):x[k];
 let g='';[0,.5,1].forEach(v=>g+=`<line x1="40" y1="${Y(v)}" x2="${W-16}" y2="${Y(v)}" class="pggrid"/><text x="36" y="${Y(v)+4}" class="pglab" text-anchor="end">${v*100}%</text>`);
 T.forEach((x,j)=>g+=`<text x="${X(j).toFixed(1)}" y="${H-10}" class="pglab" text-anchor="middle">${j+1}</text>`);
 lines.forEach(([k,cls])=>{const pts=T.map((x,j)=>{const v=val(x,k);return v==null?null:[X(j),Y(v)]}).filter(Boolean);if(!pts.length)return;
  if(pts.length>1)g+=`<polyline class="${cls}" fill="none" points="${pts.map(p=>p.map(z=>z.toFixed(1)).join(',')).join(' ')}"/>`;pts.forEach(p=>g+=`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4" class="${cls}d"/>`)});
 return`<svg class="pgsvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Progress over the last ${n} takes">${g}<text x="${W/2}" y="${H-0}" class="pglab" text-anchor="middle"></text></svg>
 <p class="pgkey small">${lines.filter(([k])=>T.some(x=>val(x,k)!=null)).map(([k,cls,w])=>`<span class="pgk ${cls}k"></span>${w}`).join(' ')} · numbers along the bottom are takes</p>`}
/* ---- sharing with a teacher ---- */
const ST={students:null,who:0,piece:0,err:'',drafts:{}};
/* ---- a teacher's note back (round 27): a short note and up to three goals, saved as a file; the student opens it beside their chart ---- */
const TNK='sc-teachernote',GOALW={beat:'notes with the beat',tune:'notes in tune',ph:'phrases shaped'};
const TN=(()=>{try{const o=JSON.parse(localStorage.getItem(TNK)||'{}');return Array.isArray(o.notes)?o:{notes:[]}}catch(_){return{notes:[]}}})();
const tnSave=()=>{try{localStorage.setItem(TNK,JSON.stringify({notes:TN.notes}))}catch(_){}};
function cleanNote(o){if(!o||o.kind!=='sc-teachernote'||!o.piece||typeof o.piece!=='object')return null;const note=str(o.note,600).trim(),title=str(o.piece.title,60);
 const goals=(Array.isArray(o.goals)?o.goals:[]).slice(0,3).map(g=>({k:GOALW[g&&g.k]?g.k:null,v:n01(g&&g.v)})).filter(g=>g.k&&g.v!=null&&g.v>=.05);
 if(!title||(!note&&!goals.length))return null;return{date:/^\d{4}-\d\d-\d\d$/.test(str(o.date,10))?str(o.date,10):'',piece:{title,inst:str(o.piece.inst,12)},note,goals}}
function keepNote(n){TN.notes=TN.notes.filter(x=>!(x.piece.title===n.piece.title&&x.piece.inst===n.piece.inst));TN.notes.push(n);if(TN.notes.length>MAXP)TN.notes.splice(0,TN.notes.length-MAXP);tnSave()}
const noteFor=P=>TN.notes.slice().reverse().find(x=>x.piece.title===P.title&&(!x.piece.inst||!P.inst||x.piece.inst===P.inst));
const latestVal=(P,k)=>{const L=P.takes[P.takes.length-1];return!L?null:k==='ph'?(L.ph?L.ph.shaped/L.ph.n:null):L[k]};
function noteHtml(P){const N=noteFor(P);if(!N)return'';
 return`<section class="pgnote"><h3 class="pgh">From your teacher${N.date?`, ${PGE(N.date)}`:''}</h3>${N.note?`<p class="pgnotet">${PGE(N.note)}</p>`:''}
 ${N.goals.length?`<ul class="pggoals">${N.goals.map(g=>{const v=latestVal(P,g.k),ok=v!=null&&v>=g.v-1e-9;return`<li class="${ok?'ok':''}">${ok?'✓ ':''}Goal: at least ${pct(g.v)} of ${GOALW[g.k]}${v!=null?` (your latest take: ${pct(v)})`:''}</li>`}).join('')}</ul>`:''}
 <div class="cxact"><button type="button" data-pg="note-del">Remove this note</button></div></section>`}
function draftFor(k,p){const d=ST.drafts[k]||(ST.drafts[k]={note:'',goals:{}});['beat','tune','ph'].forEach(g=>{if(d.goals[g]==null){const v=latestVal(p,g);d.goals[g]={on:false,v:v==null?null:Math.min(100,Math.round(v*100/5)*5+10)}}});return d}
function noteBackHtml(p){const key=ST.who+':'+ST.piece,d=draftFor(key,p),sug=patterns(p,'your').filter(x=>!x.ok).slice(0,3);
 return`<section class="pgnote"><h3 class="pgh">Note back to Student ${ST.who+1}</h3><p class="small">Write a short note and set goals for this piece. It saves as a file with no name in it; send it to this student the way you sent the set.</p>
 <textarea rows="3" maxlength="600" data-pgn="note" aria-label="Your note">${PGE(d.note)}</textarea>
 ${sug.length?`<p class="small">Add a line from what the coach found: ${sug.map((x,j)=>`<button type="button" class="pgsug" data-pg="sug:${j}">${PGE(x.w)}</button>`).join(' ')}</p>`:''}
 <div class="pggoalset">${['beat','tune','ph'].filter(g=>d.goals[g].v!=null).map(g=>`<label class="small"><input type="checkbox" data-pgg="${g}"${d.goals[g].on?' checked':''}> At least <input type="number" min="5" max="100" step="5" data-pgv="${g}" value="${d.goals[g].v}" aria-label="Goal for ${GOALW[g]}">% of ${GOALW[g]}</label>`).join('')}</div>
 <div class="cxact"><button type="button" class="primary" data-pg="note-save">Save the note for this student</button></div></section>`}
async function saveNote(){const S=ST.students||[],s=S[ST.who],p=s&&s.pieces[ST.piece];if(!p)return;const d=ST.drafts[ST.who+':'+ST.piece];if(!d)return;
 const o=cleanNote({kind:'sc-teachernote',v:1,date:new Date().toISOString().slice(0,10),piece:{title:p.title,inst:p.inst},note:d.note,goals:Object.keys(d.goals).filter(g=>d.goals[g].on).map(g=>({k:g,v:(+d.goals[g].v||0)/100}))});
 if(!o){V.msg='Write a note or tick a goal first.';draw();return}
 const safe=String(p.title||'piece').replace(/[^\w-]+/g,'-').slice(0,40);
 if(await download(`teacher-note-${safe}-${o.date}.json`,JSON.stringify(Object.assign({kind:'sc-teachernote',v:1},o),null,1))){V.msg=`Note saved, with no name in it. Send it to Student ${ST.who+1} the usual way.`;draw()}}
const isTeacher=()=>{try{return document.documentElement.dataset.role==='teacher'||(document.getElementById('scrole')||{}).value==='teacher'}catch(_){return false}};
const str=(v,n)=>String(v==null?'':v).replace(/[\u0000-\u001f]/g,' ').slice(0,n);
const n01=v=>{v=+v;return Number.isFinite(v)&&v>=0&&v<=1?Math.round(v*100)/100:null};
const intIn=(v,a,b)=>{v=Math.round(+v);return Number.isFinite(v)&&v>=a&&v<=b?v:null};
const KINDS=['rush','drag','long','uneven'];
function cleanTake(x){if(!x||typeof x!=='object')return null;const d=str(x.date,30);if(!/^\d{4}-\d\d-\d\d/.test(d))return null;
 const ph=x.ph&&typeof x.ph==='object'?{shaped:intIn(x.ph.shaped,0,99),n:intIn(x.ph.n,1,99)}:null;
 return{date:d,bpm:intIn(x.bpm,20,400),n:intIn(x.n,0,9999),beat:n01(x.beat),tune:n01(x.tune),ph:ph&&ph.shaped!=null&&ph.n!=null&&ph.shaped<=ph.n?ph:null,
  spots:(Array.isArray(x.spots)?x.spots:[]).slice(0,6).map(s=>({b0:intIn(s&&s.b0,1,999),b1:intIn(s&&s.b1,1,999),kind:KINDS.includes(s&&s.kind)?s.kind:null})).filter(s=>s.b0!=null&&s.b1!=null&&s.kind),
  work:(Array.isArray(x.work)?x.work:[]).slice(0,4).map(g=>({iv:intIn(g&&g.iv,0,11),nm:str(g&&g.nm,24),c:intIn(g&&g.c,-60,60)})).filter(g=>g.iv!=null&&g.c!=null&&g.nm),key:x.key?str(x.key,24):null}}
function cleanShare(o){if(!o||o.kind!=='sc-progress-share'||!Array.isArray(o.pieces))return null;
 const pieces=o.pieces.slice(0,MAXP).map(p=>{if(!p||typeof p!=='object')return null;const takes=(Array.isArray(p.takes)?p.takes:[]).slice(-MAXT).map(cleanTake).filter(Boolean);return takes.length?{title:str(p.title,60),inst:str(p.inst,12),takes}:null}).filter(Boolean);
 return pieces.length?{date:str(o.date,10),pieces}:null}
const readText=f=>f&&typeof f.text==='function'?f.text():new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result||''));r.onerror=()=>rej(r.error);r.readAsText(f)});
async function download(name,text){let dl=null;try{if(window.claude&&window.claude.use)dl=await window.claude.use('downloads')}catch(_){}
 if(dl){try{await dl.save({filename:name,data:text});return true}catch(e){V.msg=e&&e.code==='declined'?'Not saved.':'This file couldn’t be saved here.';draw();return false}}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);return true}
async function share(all){const keys=all?Object.keys(DB.pieces):[V.piece].filter(k=>k&&DB.pieces[k]);if(!keys.length)return;const today=new Date().toISOString().slice(0,10);
 const o={kind:'sc-progress-share',v:1,date:today,pieces:keys.map(k=>{const P=DB.pieces[k];return{title:P.title,inst:P.inst,takes:P.takes}})};
 if(await download(`progress-for-my-teacher-${today}.json`,JSON.stringify(o,null,1))){V.msg=`Saved ${keys.length===1?'this piece':`${keys.length} pieces`} for your teacher, with no name and no sound in the file. Send it the usual way.`;draw()}}
async function readFiles(files){const out=[];let bad=0;for(const f of[...files].slice(0,40)){try{const s=cleanShare(JSON.parse(await readText(f)));if(s)out.push(s);else bad++}catch(_){bad++}}
 addStudents(out,bad)}
function addStudents(list,bad){ST.students=(ST.students||[]).concat(list);ST.err=bad?`${bad} ${bad===1?'file wasn’t a progress file and was':'files weren’t progress files and were'} left out.`:'';if(list.length){ST.who=ST.students.length-list.length;ST.piece=0}V.mode='class';draw()}
/* ---- drawing ---- */
function pieceHtml(P,ro){const T=P.takes,n=T.length,W=words(P),PT=patterns(P,ro?'their':'your');
 return`<p class="small">${PGE(P.title||'This piece')}${ro&&P.inst?` (${PGE(P.inst)})`:''}: ${n} ${n===1?'take':'takes'}${n>=MAXT?' (the latest 8)':''}.</p>
 ${chart(P)}
 ${n<2?`${ro?'':'<p class="pgline">Play another Marked play-through of this piece: from the second take you’ll see what changed.</p>'}<p class="small">${ro?'Their only take':'This take'}: ${pct(T[0].beat)} of notes with the beat${T[0].tune!=null?`, ${pct(T[0].tune)} in tune`:''}${T[0].ph?`, ${T[0].ph.shaped} of ${T[0].ph.n} phrases shaped`:''}.</p>`:''}
 ${W.length?`<div class="pgwords">${W.map(w=>`<p class="pgline">${PGE(w)}</p>`).join('')}</div>`:''}
 ${PT.length?`<ul class="pgpat">${PT.map(x=>`<li class="${x.ok?'ok':''}">${x.ok?'✓ ':''}${PGE(x.w)}</li>`).join('')}</ul>`:''}
 ${!ro&&n>=2&&PT.some(x=>!x.ok)&&window.SCTakePlan?'<div class="cxact"><button type="button" class="primary" data-pg="plan">Make a practice plan from the latest take</button></div>':''}
 <details class="jmdet"><summary>The takes</summary><ol class="pgtakes">${T.map((x,j)=>`<li>Take ${j+1}: ${PGE(dateW(x.date))}${x.bpm?` · ${x.bpm} beats a minute`:''} · ${pct(x.beat)} with the beat${x.tune!=null?` · ${pct(x.tune)} in tune`:''}${x.ph?` · ${x.ph.shaped}/${x.ph.n} phrases`:''}</li>`).join('')}</ol></details>`}
const HOW='<details class="jmdet"><summary>How it’s measured</summary><p class="small">With the beat: notes within half the level’s timing window. In tune: single notes within a third of the level’s tuning window (bowed strings and winds). Phrases shaped: phrases that grew to their high point and relaxed, as the phrase coach hears them. Only these findings are kept, never the sound. Saved takes in Practice › Compare are read in too.</p></details>';
function classHtml(){const S=ST.students||[];
 let h=`<h3 class="pgh">Students’ progress</h3><p class="small">Open the progress files your students sent. They show as Student 1, 2… in the order opened; names and file names aren’t shown or kept, and nothing is stored on this device.</p>
 <div class="cxact"><button type="button" data-pg="open-files">Open progress files…</button>${S.length?'<button type="button" data-pg="forget">Close all</button>':''}</div>${ST.err?`<p class="jmwarn">${PGE(ST.err)}</p>`:''}`;
 if(!S.length)return h;
 const latest=p=>p.takes[p.takes.length-1],first=p=>p.takes[0];
 h+=`<table class="pgtab"><thead><tr><th scope="col">Student</th><th scope="col">Piece</th><th scope="col">Takes</th><th scope="col">With the beat</th><th scope="col">In tune</th></tr></thead><tbody>${S.map((s,k)=>s.pieces.map((p,j)=>{const L=latest(p),F=first(p),d=L.beat!=null&&F.beat!=null&&p.takes.length>1?Math.round((L.beat-F.beat)*100):null;
  return`<tr${k===ST.who&&j===ST.piece?' class="on"':''}><td>${j?'':`<button type="button" class="pglink" data-pg="who:${k}:0">Student ${k+1}</button>`}</td><td><button type="button" class="pglink" data-pg="who:${k}:${j}">${PGE(p.title||'Untitled')}</button></td><td>${p.takes.length}</td><td>${pct(L.beat)}${d?` <span class="${d>0?'pgup':'pgdn'}">${d>0?'+':''}${d}</span>`:''}</td><td>${pct(L.tune)}</td></tr>`}).join('')).join('')}</tbody></table>
 <p class="small">The small numbers show the change since that student’s first take of the piece.</p>`;
 const s=S[ST.who],p=s&&s.pieces[ST.piece];if(p)h+=`<h3 class="pgh">Student ${ST.who+1}${s.date?`, saved ${PGE(s.date)}`:''}</h3>${pieceHtml(p,true)}${noteBackHtml(p)}`;return h}
function draw(){const B=PG$('pgbody');if(!B||PG$('pgpanel').hidden)return;const T0=isTeacher();if(!T0&&V.mode==='class')V.mode='mine';
 const nav=T0?`<div class="pgnav" role="tablist"><button type="button" role="tab" data-pg="mode:mine" aria-selected="${V.mode!=='class'}">My progress</button><button type="button" role="tab" data-pg="mode:class" aria-selected="${V.mode==='class'}">Students</button></div>`:'';
 const msg=V.msg?`<p class="ctmsg">${PGE(V.msg)}</p>`:'';
 if(V.mode==='class'){B.innerHTML=nav+msg+classHtml()+HOW;return}
 const keys=Object.keys(DB.pieces).sort((a,b)=>String(last(b)).localeCompare(String(last(a))));
 if(!keys.length){B.innerHTML=nav+msg+`<p class="jmlead">Play a Marked play-through of a piece. Each take’s findings are kept here, so after a second take of the same piece you can see what changed.</p>`;return}
 let cur=V.piece&&DB.pieces[V.piece]?V.piece:null;if(!cur){try{const pk=pieceKey();if(DB.pieces[pk])cur=pk}catch(_){}}if(!cur)cur=keys[0];V.piece=cur;const P=DB.pieces[cur];
 B.innerHTML=`${nav}${msg}${keys.length>1?`<label class="small">Piece <select id="pgsel">${keys.map(k=>`<option value="${PGE(k)}"${k===cur?' selected':''}>${PGE(DB.pieces[k].title||'Untitled')}${DB.pieces[k].inst?` (${PGE(DB.pieces[k].inst)})`:''}, ${DB.pieces[k].takes.length} ${DB.pieces[k].takes.length===1?'take':'takes'}</option>`).join('')}</select></label>`:''}
 ${pieceHtml(P,false)}
 ${noteHtml(P)}
 <div class="cxact"><button type="button" data-pg="note-open">Open a note from my teacher…</button></div>
 <div class="cxact"><button type="button" data-pg="share:1">Save this piece for my teacher</button>${keys.length>1?`<button type="button" data-pg="share:all">Save all ${keys.length} pieces for my teacher</button>`:''}</div>
 <p class="small">The file holds these numbers and the bars and notes they name. No name and no sound go in it.</p>
 ${HOW}
 <div class="cxact"><button type="button" data-pg="clear">Clear this piece’s progress</button></div>`;
 const sel=PG$('pgsel');if(sel)sel.addEventListener('change',()=>{V.piece=sel.value;V.msg='';draw()})}
document.head.insertAdjacentHTML('beforeend',`<style id="pgstyle">#pgpanel{z-index:58}#pgpanel button{min-height:40px}#pgpanel button.primary{background:var(--ink);color:var(--card)}
.pgsvg{width:100%;max-width:640px;height:auto;border:1px solid var(--line);border-radius:10px;background:var(--card)}.pggrid{stroke:var(--line);stroke-width:1}.pglab{font:11px Inter,system-ui,sans-serif;fill:var(--mute)}
.pgr{stroke:#3b7dd8;stroke-width:2.5}.pgt{stroke:#e0662a;stroke-width:2.5}.pgp{stroke:#1f8f84;stroke-width:2.5}.pgrd{fill:#3b7dd8}.pgtd{fill:#e0662a}.pgpd{fill:#1f8f84}
.pgkey{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center}.pgk{display:inline-block;width:16px;height:0;border-top:3px solid;margin-right:4px;vertical-align:middle}.pgrk{border-color:#3b7dd8}.pgtk{border-color:#e0662a}.pgpk{border-color:#1f8f84}
.pgnav{display:flex;gap:6px;margin-bottom:8px}.pgnav [aria-selected=true]{background:var(--ink);color:var(--card)}.pgh{margin:12px 0 4px}#pgpanel .ctmsg{color:#1f7a3d;font-weight:600}
.pgnote{border:1px solid var(--line);border-left:5px solid #3b7dd8;border-radius:12px;padding:6px 12px;margin:10px 0;background:var(--card)}.pgnote textarea{width:100%;box-sizing:border-box}.pgnotet{white-space:pre-wrap;font:600 15px/1.45 Inter,system-ui,sans-serif}.pggoals{margin:4px 0;padding-left:18px}.pggoals li.ok{color:#1f7a3d}.pggoalset{display:grid;gap:4px;margin:6px 0}.pggoalset input[type=number]{width:4.5em}.pgsug{font-size:13px;min-height:32px!important;text-align:left}
.pgtab{border-collapse:collapse;width:100%;font:14px/1.3 Inter,system-ui,sans-serif;margin:8px 0}.pgtab th,.pgtab td{border-bottom:1px solid var(--line);padding:4px 6px;text-align:left}.pgtab tr.on td{background:color-mix(in srgb,var(--ink) 8%,transparent)}.pglink{background:none;border:0;padding:0;min-height:32px!important;text-decoration:underline;color:inherit;font:inherit;cursor:pointer}.pgup{color:#1f7a3d;font-size:12px}.pgdn{color:#b3261e;font-size:12px}
.pgline{font:600 15px/1.4 Inter,system-ui,sans-serif;margin:6px 0}.pgpat{margin:6px 0;padding-left:18px}.pgpat li.ok{color:#1f7a3d}.pgtakes{margin:4px 0;padding-left:20px}#pgsel{min-height:40px;margin-left:6px}</style>`);
document.body.insertAdjacentHTML('beforeend',`<aside class="cpanel" id="pgpanel" hidden aria-label="Progress over takes"><div class="cphead"><h2 style="margin:0">Progress over takes</h2><button type="button" id="pgX" aria-label="Close progress over takes">✕</button></div><div class="cpin" id="pgbody"></div><input type="file" id="pgfiles" accept=".json,application/json" multiple hidden><input type="file" id="pgnotef" accept=".json,application/json" hidden></aside>`);
const PB={back:null};
async function open(mode){const Pn=PG$('pgpanel');if(Pn.hidden)PB.back=document.activeElement;Pn.hidden=false;V.msg='';if(mode)V.mode=mode;
 try{const L=window.__scFBTake;if(L&&L.t)record(L.t,L.c)}catch(_){}draw();PG$('pgX').focus();const n=await backfill();if(n)draw()}
function close(){PG$('pgpanel').hidden=true;const b=PB.back;PB.back=null;if(b&&b.isConnected&&b.focus)b.focus()}
PG$('pgX').addEventListener('click',close);
PG$('pgfiles').addEventListener('change',async e=>{const el=e.target;if(el.files.length)await readFiles(el.files);el.value=''});
function useNote(o){const n=cleanNote(o);if(!n){V.mode='mine';V.msg='That file isn’t a note from a teacher.';draw();return false}keepNote(n);V.mode='mine';
 const k=Object.keys(DB.pieces).find(x=>DB.pieces[x].title===n.piece.title&&(!n.piece.inst||DB.pieces[x].inst===n.piece.inst));if(k)V.piece=k;
 V.msg=k?`Your teacher’s note for ${n.piece.title} is beside the chart.`:`Your teacher’s note for ${n.piece.title} is kept. Play a Marked play-through of that piece and it shows beside the chart.`;draw();return true}
PG$('pgnotef').addEventListener('change',async e=>{const el=e.target;if(el.files[0]){try{useNote(JSON.parse(await readText(el.files[0])))}catch(_){V.msg='That file couldn’t be read.';draw()}}el.value=''});
PG$('pgpanel').addEventListener('input',e=>{const el=e.target,S=ST.students||[],p=S[ST.who]&&S[ST.who].pieces[ST.piece];if(!p)return;const d=draftFor(ST.who+':'+ST.piece,p);
 if(el.dataset.pgn==='note')d.note=el.value.slice(0,600);else if(el.dataset.pgv)d.goals[el.dataset.pgv].v=Math.max(5,Math.min(100,+el.value||0))});
PG$('pgpanel').addEventListener('change',e=>{const el=e.target;if(el.dataset&&el.dataset.pgg){const S=ST.students||[],p=S[ST.who]&&S[ST.who].pieces[ST.piece];if(p)draftFor(ST.who+':'+ST.piece,p).goals[el.dataset.pgg].on=el.checked}});
PG$('pgpanel').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}});
PG$('pgpanel').addEventListener('click',e=>{const b=e.target.closest('[data-pg]');if(!b)return;const a=b.dataset.pg;
 if(a==='plan'&&window.SCTakePlan)SCTakePlan.open();
 else if(a.startsWith('mode:')){V.mode=a.slice(5);V.msg='';draw()}
 else if(a.startsWith('share:'))share(a==='share:all');
 else if(a==='open-files')PG$('pgfiles').click();
 else if(a==='forget'){ST.students=null;ST.err='';draw()}
 else if(a.startsWith('who:')){const[,k,j]=a.split(':');ST.who=+k;ST.piece=+j;draw()}
 else if(a.startsWith('sug:')){const S=ST.students||[],p=S[ST.who]&&S[ST.who].pieces[ST.piece];if(p){const x=patterns(p,'your').filter(y=>!y.ok)[+a.slice(4)],d=draftFor(ST.who+':'+ST.piece,p);if(x){d.note=(d.note?d.note.replace(/\s+$/,'')+'\n':'')+x.w;d.note=d.note.slice(0,600);draw()}}}
 else if(a==='note-save')saveNote();
 else if(a==='note-open')PG$('pgnotef').click();
 else if(a==='note-del'){const P=DB.pieces[V.piece],N=P&&noteFor(P);if(N){TN.notes=TN.notes.filter(x=>x!==N);tnSave();V.msg='Note removed.';draw()}}
 else if(a==='clear'){if(b.dataset.sure){delete DB.pieces[V.piece];V.piece=null;pgSave();draw()}else{b.dataset.sure='1';b.textContent='Press again to clear this piece’s progress'}}});
const menu=o=>(window.SCMenuQueue=window.SCMenuQueue||[]).push(['add',o]);
menu({menu:'Teacher',id:'cx-progress-t',label:'Students’ progress files…',run:()=>open('class'),group:'Class work',order:40,keywords:'student progress file class takes chart teacher read'});
menu({menu:'Tools',id:'cx-progress',label:'Progress over takes: how this piece has changed…',run:()=>open(),group:'Practice tools',order:60,keywords:'progress history takes improvement chart compare over time rhythm tuning phrasing'});
/* progress files opened from File › Open come here */
try{if(typeof importPractice==='function'&&!importPractice.__pg){const ip0=importPractice;const ip1=function(j){
  if(j&&j.kind==='sc-teachernote'){open('mine');useNote(j);return true}
  if(j&&j.kind==='sc-progress-share'){if(!isTeacher()){open('mine');V.msg='This is a student’s progress file. Switch to Teacher to read it.';draw();return true}
   const s=cleanShare(j);open('class');addStudents(s?[s]:[],s?0:1);return true}
  return ip0.apply(this,arguments)};ip1.__pg=1;importPractice=ip1}}catch(_){}
window.SCProgress={open,close,record,_t:{TN,cleanNote,useNote,saveNote,noteFor,DB,V,ST,findings,words,patterns,backfill,cleanShare,share,readFiles,addStudents}};
})();
/* ---- end progress over takes ---- */
