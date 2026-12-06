/* ===================== Practice (Dec 2026): routine, goals, notes, technique, summary; teacher space =====================
   Everything is kept in this browser (localStorage) until a backend exists. The teacher owns the picture: a student
   exports a summary file (or emails a summary), the teacher imports it in the Teacher tab, writes feedback and sends a
   feedback file or a routine back. Names are not needed: students are known by a code they choose.
   The Teacher/Student switch is a convenience, not security: anyone using this device can change it. */
const PRAC={};
const roleOf=()=>store.get('sc-role','student'),isT=()=>roleOf()==='teacher';
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const mondayOf=(d=new Date())=>{const x=new Date(d);const k=(x.getDay()+6)%7;x.setDate(x.getDate()-k);return x.toLocaleDateString('en-CA')};
const STD_ROUTINE=()=>[
 {id:uid(),name:'Warm-up: open strings and long bows',min:5,kind:'tune',by:'standard'},
 {id:uid(),name:'Scales and arpeggios',min:10,kind:'scales',by:'standard'},
 {id:uid(),name:'Technique study',min:10,kind:'technique',by:'standard'},
 {id:uid(),name:'Piece: marked play-through, then fix the flagged spots',min:15,kind:'piece',by:'standard'},
 {id:uid(),name:'Reflect: write your session notes',min:5,kind:'notes',by:'standard'}];
const KIND={tune:'Tuner',scales:'Scales',technique:'Learning path',piece:'Marked play-through',notes:'Session notes',free:'—'};
const routine=()=>{let r=store.get('sc-routine',null);if(!r||!r.steps||!r.steps.length){r={steps:STD_ROUTINE(),by:'standard'};store.set('sc-routine',r)}return r};
const sess=()=>store.get('sc-rsess',null),setSess=s=>{store.set('sc-rsess',s);ribbonRoutine()};
const TECH_DEF=()=>(inst.bowed?['Bow hold and straight bow','Tone: contact point, weight and speed','Intonation and finger frames','Shifting','String crossings','Vibrato','Double stops','Bow strokes (détaché, legato, staccato, spiccato)','Dynamics and phrasing']
 :['Left-hand shape and fretting','Right-hand plucking and rest strokes','Tone and dynamics','Shifting and position playing','Chords and barre','Scales and arpeggios','Phrasing']).map(n=>({id:uid(),name:n,self:0,teacher:0,hist:[]}));
const tech=()=>{let t=store.get('sc-tech-'+inst.id,null);if(!t){t={items:TECH_DEF()};store.set('sc-tech-'+inst.id,t)}return t};
const goals=()=>store.get('sc-goals',{weekly:[],long:[]});
const notesL=()=>store.get('sc-notes',[]);
/* ---- time on the app: counted in 15-second ticks while the page is visible and someone has used it in the last two minutes ---- */
let lastAct=Date.now();['pointerdown','keydown','wheel'].forEach(t=>addEventListener(t,()=>lastAct=Date.now(),{passive:true}));
setInterval(()=>{if(document.visibilityState!=='visible'||Date.now()-lastAct>120000)return;const T=store.get('sc-time',{}),d=today();T[d]=(T[d]||0)+15;store.set('sc-time',T);
 const s=sess();if(s&&!s.done&&!s.paused){s.el=s.el||{};const id=routine().steps[s.idx]&&routine().steps[s.idx].id;if(id){s.el[id]=(s.el[id]||0)+15;store.set('sc-rsess',s);ribbonRoutine()}}},15000);
const mins=s=>Math.round((s||0)/60);
const fmtMin=s=>{const m=Math.floor((s||0)/60);return m>=60?Math.floor(m/60)+' h '+(m%60)+' min':m+' min'};
/* ---- leaving before the routine is finished: the browser's own warning, and a reminder next time ---- */
addEventListener('beforeunload',e=>{const s=sess();if(s&&!s.done&&!s.paused){e.preventDefault();e.returnValue=''}});
function resumeNote(){const s=sess();if(!s||s.done)return;const R=routine(),st=R.steps[s.idx];if(!st)return;
 prMsg(`<b>Your practice routine isn’t finished.</b> You stopped at step ${s.idx+1} of ${R.steps.length}: ${esc(st.name)}. <button type="button" data-pr="resume">Pick up where you left off</button>`,true)}
$('pres').addEventListener('click',e=>{const b=e.target.closest('[data-pr]');if(b&&b.dataset.pr==='resume'){const s=sess();if(s){s.paused=false;setSess(s)}openPanel('practice','today')}});
/* ---- Practice tab ---- */
const PSUB={today:'Today',goals:'Goals',notes:'Session notes',tech:'Technique',summary:'Summary for teacher'};
function drawPractice(B){const sub=CP.sub||'today';
 B.innerHTML=`<div class="cpin"><div class="seg psub" role="group" aria-label="Practice sections">${Object.entries(PSUB).map(([k,v])=>`<button type="button" data-ps="${k}" aria-pressed="${k===sub}">${v}</button>`).join('')}</div><div id="pbody"></div></div>`;
 ({today:pToday,goals:pGoals,notes:pNotes,tech:pTech,summary:pSummary})[sub]($('pbody'))}
function pToday(P){const R=routine(),s=sess(),N=notesL(),last=N[N.length-1],G=goals(),wk=G.weekly.filter(g=>g.week===mondayOf()),T=store.get('sc-time',{});
 const total=R.steps.reduce((a,x)=>a+(+x.min||0),0),run=s&&!s.done;
 P.innerHTML=`<p class="eyebrow">Practice</p><h2>Today’s routine <span class="small">· ${total} min${R.by!=='standard'?' · set by the '+esc(R.by):''}</span></h2>
 ${last&&last.next?`<div class="pnext"><b>Next steps from your last session (${esc(last.date)}):</b> ${esc(last.next)}${last.fb?`<br><b>Teacher:</b> ${esc(last.fb)}`:''}</div>`:''}
 ${wk.length?`<p class="small">This week’s goals: ${wk.map(g=>(g.done?'✓ ':'')+esc(g.text)).join(' · ')}</p>`:''}
 <ol class="rsteps">${R.steps.map((st,k)=>{const el=s&&s.el?s.el[st.id]||0:0,state=run?(k<s.idx?'done':k===s.idx?'cur':''):(s&&s.done&&s.date===today()?'done':'');
  return `<li class="${state}"><div><b>${esc(st.name)}</b><span class="small">${st.min} min · ${KIND[st.kind]||''}${st.by!=='standard'?' · changed by the '+esc(st.by):''}${el?' · '+fmtMin(el)+' so far':''}</span></div>
  ${run&&k===s.idx?`<div class="bar"><button type="button" data-p="go" data-k="${st.kind}">Go to ${esc(KIND[st.kind]||'step')}</button><button type="button" class="primary" data-p="next">${k===R.steps.length-1?'Finish':'Done, next step'}</button></div>`:''}</li>`}).join('')}</ol>
 <div class="bar">${run?`<button type="button" data-p="pause">${s.paused?'Resume':'Pause'}</button><button type="button" data-p="end">End session early</button>`:`<button type="button" class="primary" data-p="start">${s&&s.done&&s.date===today()?'Start another session':'Start the routine'}</button>`}
 <button type="button" data-p="editr">Change the routine</button></div>
 ${run?'<p class="small">If you close the page before the last step, the browser asks first, and the routine picks up here next time.</p>':''}
 <div id="redit"></div><p class="small">Time in the app today: ${fmtMin(T[today()])} · this week: ${fmtMin(Object.entries(T).filter(([d])=>d>=mondayOf()).reduce((a,[,v])=>a+v,0))}</p>`}
function routineEditor(P){const R=routine();
 P.innerHTML=`<h3>Change the routine</h3><p class="small">Changes are labelled with who made them (${isT()?'teacher':'student'}). A teacher can export the routine as a file for students to import.</p>
 <ol class="redit">${R.steps.map((st,k)=>`<li data-k="${k}"><input data-r="name" value="${esc(st.name)}" aria-label="Step name" maxlength="80"><input data-r="min" type="number" min="1" max="120" value="${st.min}" aria-label="Minutes"> min
 <select data-r="kind" aria-label="Step type">${Object.entries(KIND).map(([v,l])=>`<option value="${v}"${v===st.kind?' selected':''}>${l}</option>`).join('')}</select>
 <button type="button" data-p="up" data-k="${k}" aria-label="Move up">↑</button><button type="button" data-p="dn" data-k="${k}" aria-label="Move down">↓</button><button type="button" data-p="rm" data-k="${k}" aria-label="Remove step">✕</button></li>`).join('')}</ol>
 <div class="bar"><button type="button" data-p="add">Add a step</button><button type="button" data-p="std">Back to the standard routine</button>${isT()?'<button type="button" data-p="rexp">Export routine file for students</button>':''}<button type="button" data-p="rdone">Done</button></div>`}
function pGoals(P){const G=goals(),wk=mondayOf(),W=G.weekly.filter(g=>g.week===wk),old=G.weekly.filter(g=>g.week<wk).slice(-12).reverse();
 P.innerHTML=`<p class="eyebrow">Goals</p><h2>This week <span class="small">(from ${esc(wk)})</span></h2>
 <ul class="glist">${W.map(g=>`<li><label class="chk"><input type="checkbox" data-g="wd" data-id="${g.id}"${g.done?' checked':''}> ${esc(g.text)}</label><span class="small">${g.by!=='student'?'set by the '+esc(g.by):''}</span><button type="button" data-p="gdel" data-id="${g.id}" aria-label="Remove goal">✕</button></li>`).join('')||'<li class="small">No goals for this week yet.</li>'}</ul>
 <form class="bar" data-f="wk"><label class="sr" for="gw">New weekly goal</label><input id="gw" maxlength="140" placeholder="e.g. Bars 1–8 with even bow speed, 3 days this week"><button type="submit">Add</button></form>
 <h2>Long-term goals</h2><ul class="glist">${G.long.map(g=>`<li class="lg"><div><b>${esc(g.text)}</b><span class="small">${g.target?'by '+esc(g.target):''}${g.by!=='student'?' · set by the '+esc(g.by):''}</span></div>
  <label class="fld"><span>Progress ${g.prog||0}%</span><input type="range" min="0" max="100" step="5" value="${g.prog||0}" data-g="lp" data-id="${g.id}"></label><button type="button" data-p="ldel" data-id="${g.id}" aria-label="Remove goal">✕</button></li>`).join('')||'<li class="small">None yet: an exam, a performance, a piece to learn.</li>'}</ul>
 <form class="bar" data-f="lg"><label class="sr" for="gl">New long-term goal</label><input id="gl" maxlength="140" placeholder="e.g. Perform the Bach minuet at the term concert"><label class="sr" for="gt">Target date</label><input id="gt" type="date"><button type="submit">Add</button></form>
 ${old.length?`<details><summary>Earlier weeks</summary><ul class="glist">${old.map(g=>`<li>${g.done?'✓':'○'} ${esc(g.text)} <span class="small">week of ${esc(g.week)}</span></li>`).join('')}</ul></details>`:''}`}
function pNotes(P){const N=notesL().slice().reverse();
 P.innerHTML=`<p class="eyebrow">Session notes</p><h2>After today’s practice</h2><form class="nform" data-f="note">
 <label class="fld"><span>What went well</span><textarea id="nw" rows="2" maxlength="600"></textarea></label>
 <label class="fld"><span>What still needs work</span><textarea id="nf" rows="2" maxlength="600"></textarea></label>
 <label class="fld"><span>Next steps (shown at the start of your next session)</span><textarea id="nn" rows="2" maxlength="600"></textarea></label>
 <button type="submit" class="primary">Save notes</button></form>
 <h3>Earlier notes</h3>${N.length?`<ul class="nlist">${N.map(n=>`<li><b>${esc(n.date)}</b>${n.went?`<p><i>Went well:</i> ${esc(n.went)}</p>`:''}${n.fix?`<p><i>Needs work:</i> ${esc(n.fix)}</p>`:''}${n.next?`<p><i>Next:</i> ${esc(n.next)}</p>`:''}
 ${n.fb?`<p class="fb"><i>Teacher:</i> ${esc(n.fb)}</p>`:''}${isT()?`<label class="fld"><span>Teacher feedback</span><textarea data-n="fb" data-id="${n.id}" rows="2" maxlength="600">${esc(n.fb||'')}</textarea></label>`:''}</li>`).join('')}</ul>`:'<p class="small">None yet.</p>'}`}
function runsFor(){return store.get('sc-runs',[]).filter(r=>r.inst===inst.id)}
function spark(vals,w=120,h=28,none='not enough takes yet'){const v=vals.filter(x=>x!=null);if(v.length<2)return `<span class="small">${none}</span>`;const pts=vals.map((x,i)=>x==null?null:[4+i*(w-8)/(vals.length-1),h-4-x*(h-8)]).filter(Boolean);
 return `<svg width="${w}" height="${h}" class="spark" aria-hidden="true"><path d="${pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join('')}" style="fill:none;stroke:var(--acc);stroke-width:2px"/></svg>`}
function pTech(P){const T=tech(),R=runsFor().slice(-10);
 const m=f=>R.map(r=>r.n?f(r):null),pc=v=>v==null?'–':Math.round(v*100)+'%',lastOf=a=>{const v=a.filter(x=>x!=null);return v.length?v[v.length-1]:null};
 const rows=[['Right notes',m(r=>r.ok/r.n)],['In tune (of notes heard)',m(r=>{const h=r.n-r.wrong-r.missed;return h?(h-r.tune)/h:null})],['In time',m(r=>{const h=r.n-r.wrong-r.missed;return h?(h-r.late-r.early)/h:null})],
  ['Clean starts (no noisy-start flag)',m(r=>r.flags?1-r.flags.noisy/r.n:null)],['Steady sustain',m(r=>r.flags?1-r.flags.unsteady/r.n:null)],['Full tone (no thin flag)',m(r=>r.flags?1-r.flags.thin/r.n:null)]];
 P.innerHTML=`<p class="eyebrow">Technique</p><h2>From your marked play-throughs</h2><p class="small">The last ${R.length} marked play-throughs on ${esc(inst.name.toLowerCase())}, oldest to newest.</p>
 <table class="ctab"><tbody>${rows.map(([n,a])=>`<tr><td>${n}</td><td>${pc(lastOf(a))}</td><td>${spark(a)}</td></tr>`).join('')}</tbody></table>
 <h2>Technique checklist</h2><p class="small">Rate each from 0 (not started) to 5 (secure). ${isT()?'You are rating as the teacher.':'The teacher’s rating shows beside yours.'}</p>
 <table class="ctab tech"><thead><tr><th>Technique</th><th>Student</th><th>Teacher</th><th>History</th></tr></thead><tbody>${T.items.map(t=>`<tr><td>${esc(t.name)}</td>
 <td>${isT()?t.self:`<select data-tk="self" data-id="${t.id}" aria-label="Your rating">${[0,1,2,3,4,5].map(v=>`<option${v===t.self?' selected':''}>${v}</option>`).join('')}</select>`}</td>
 <td>${isT()?`<select data-tk="teacher" data-id="${t.id}" aria-label="Teacher rating">${[0,1,2,3,4,5].map(v=>`<option${v===t.teacher?' selected':''}>${v}</option>`).join('')}</select>`:t.teacher||'–'}</td>
 <td>${spark(t.hist.slice(-10).map(h=>(isT()?h.teacher:h.self)/5),120,28,'no ratings yet')}</td></tr>`).join('')}</tbody></table>
 <form class="bar" data-f="tech"><label class="sr" for="tn">Add a technique</label><input id="tn" maxlength="80" placeholder="Add a technique to track"><button type="submit">Add</button></form>`}
/* ---- the summary for the teacher ---- */
function summaryText(days=7){const since=new Date(Date.now()-days*864e5).toLocaleDateString('en-CA'),T=store.get('sc-time',{}),G=goals(),N=notesL().filter(n=>n.date>=since),
  R=store.get('sc-runs',[]).filter(r=>r.d.slice(0,10)>=since),S=store.get('sc-rlog',[]).filter(x=>x.date>=since),code=store.get('sc-code','');
 const t=Object.entries(T).filter(([d])=>d>=since).reduce((a,[,v])=>a+v,0),wk=G.weekly.filter(g=>g.week>=mondayOf(new Date(Date.now()-days*864e5)));
 const L=[];L.push(`Strings Coach practice summary${code?' · student '+code:''}`,`${since} to ${today()}`,'');
 L.push(`Time in the app: ${fmtMin(t)}. Practice routine: ${S.filter(x=>x.done).length} session${S.filter(x=>x.done).length===1?'':'s'} finished, ${S.filter(x=>!x.done).length} stopped early.`);
 if(wk.length){L.push('','Weekly goals:');wk.forEach(g=>L.push(`  ${g.done?'[done]':'[ ]'} ${g.text}`))}
 if(G.long.length){L.push('','Long-term goals:');G.long.forEach(g=>L.push(`  ${g.text}: ${g.prog||0}%${g.target?' (by '+g.target+')':''}`))}
 if(R.length){L.push('',`Marked play-throughs: ${R.length}`);const by={};R.forEach(r=>{(by[r.title]=by[r.title]||[]).push(r)});
  for(const k in by){const a=by[k],l=a[a.length-1];L.push(`  ${k||'Untitled'}: ${a.length} take${a.length>1?'s':''}; latest ${l.ok}/${l.n} right, ${l.tune} out of tune, ${l.late+l.early} early or late${l.flags?`, tone flags ${l.flags.noisy} noisy start / ${l.flags.unsteady} unsteady / ${l.flags.thin} thin`:''}`)}}
 if(N.length){L.push('','Session notes:');N.forEach(n=>{L.push(`  ${n.date}`);if(n.went)L.push(`    Went well: ${n.went}`);if(n.fix)L.push(`    Needs work: ${n.fix}`);if(n.next)L.push(`    Next: ${n.next}`);if(n.fb)L.push(`    Teacher feedback: ${n.fb}`)})}
 const fb=store.get('sc-fb',[]).filter(f=>f.date>=since);if(fb.length){L.push('','Feedback received from the teacher:');fb.forEach(f=>L.push(`  ${f.date}: ${f.text}`))}
 const tk=tech().items.filter(x=>x.self||x.teacher);if(tk.length){L.push('','Technique ratings (student / teacher, out of 5):');tk.forEach(x=>L.push(`  ${x.name}: ${x.self} / ${x.teacher}`))}
 L.push('','Measures come from the app’s microphone analysis and are a guide only.');return L.join('\n')}
function studentFile(){return{kind:'sc-student',v:1,code:store.get('sc-code',''),exported:new Date().toISOString(),inst:inst.id,goals:goals(),notes:notesL(),routine:routine(),
 tech:tech(),runs:store.get('sc-runs',[]).slice(-100),time:store.get('sc-time',{}),rlog:store.get('sc-rlog',[]).slice(-60),summary:summaryText(7)}}
function pSummary(P){const mail=store.get('sc-tmail',''),code=store.get('sc-code','');
 P.innerHTML=`<p class="eyebrow">Summary for teacher</p><h2>The last 7 days</h2>
 <div class="bar"><label class="fld"><span>Student code (not a full name)</span><input data-s="code" value="${esc(code)}" maxlength="24" placeholder="e.g. VLN-07"></label>
 <label class="fld"><span>Teacher’s email (kept on this device only)</span><input data-s="mail" type="email" value="${esc(mail)}" maxlength="120" placeholder="teacher@school.example"></label></div>
 <pre class="sumtxt">${esc(summaryText(7))}</pre>
 <div class="bar"><button type="button" class="primary" data-p="mail">Email to teacher…</button><button type="button" data-p="copy">Copy</button><button type="button" data-p="txt">Download as text</button><button type="button" data-p="sfile">Export data file for the teacher</button></div>
 <p class="small">“Email to teacher” opens your own email app with the summary filled in, for you to check and send. Strings Coach doesn’t send email itself: automatic weekly emails need the server described in the backend design. The data file holds goals, notes, routine, technique ratings and take results (no audio), for the teacher to import.</p>`}
/* ---- Teacher tab ---- */
const TSUB={students:'Students',feedback:'Feedback and routines',community:'Community (mock-up)'};
function drawTeacher(B){const sub=CP.sub||'students';
 B.innerHTML=`<div class="cpin"><div class="trole"><label class="fld"><span>Using the app as</span><select data-x="role"><option value="student"${!isT()?' selected':''}>Student</option><option value="teacher"${isT()?' selected':''}>Teacher</option></select></label>
 <p class="small">Teacher-only space. This switch is not protected: anyone using this device can change it. Real teacher-only access needs accounts and a server (see the backend design).</p></div>
 ${isT()?`<div class="seg psub" role="group" aria-label="Teacher sections">${Object.entries(TSUB).map(([k,v])=>`<button type="button" data-ts="${k}" aria-pressed="${k===sub}">${v}</button>`).join('')}</div><div id="tbody"></div>`:'<p>Switch to <b>Teacher</b> to see students’ summaries, write feedback, set routines and visit the teacher community.</p>'}</div>`;
 if(isT())({students:tStudents,feedback:tFeedback,community:tCommunity})[sub]($('tbody'))}
const studs=()=>store.get('sc-students',{});
function tStudents(P){const S=studs(),ks=Object.keys(S).sort();
 P.innerHTML=`<h2>Students on this device</h2><p class="small">Import the data file a student exported (Practice → Summary for teacher). Students are listed by their code. Files stay on this device.</p>
 <div class="bar"><label class="btn" for="timp">Import a student file…</label><input type="file" id="timp" accept=".json,application/json"></div>
 ${ks.length?ks.map(k=>{const s=S[k],R=(s.runs||[]).slice(-1)[0];return `<details class="stu"><summary><b>${esc(k)}</b> <span class="small">exported ${esc(fmtD(s.exported))} · ${esc(s.inst||'')}${R?` · latest take ${R.ok}/${R.n} right`:''}</span></summary>
 <pre class="sumtxt">${esc(s.summary||'')}</pre><div class="bar"><button type="button" data-p="tfb" data-code="${esc(k)}">Write feedback</button><button type="button" data-p="tdel" data-code="${esc(k)}">Remove</button></div></details>`}).join(''):'<p class="small">No student files imported yet.</p>'}`}
function tFeedback(P,code){const S=studs(),ks=Object.keys(S).sort();code=code||PRAC.fbCode||ks[0]||'';
 P.innerHTML=`<h2>Feedback and routines</h2>${ks.length?`<label class="fld"><span>Student</span><select data-x="fbc">${ks.map(k=>`<option${k===code?' selected':''}>${esc(k)}</option>`).join('')}</select></label>
 <label class="fld"><span>Feedback for ${esc(code)}</span><textarea id="tfbt" rows="4" maxlength="1200" placeholder="What to focus on this week"></textarea></label>
 ${(S[code]&&S[code].notes||[]).slice(-3).length?`<p class="small">Their latest session notes:</p><ul class="nlist">${S[code].notes.slice(-3).reverse().map(n=>`<li><b>${esc(n.date)}</b> ${esc([n.went,n.fix,n.next].filter(Boolean).join(' · '))}</li>`).join('')}</ul>`:''}
 <label class="chk"><input type="checkbox" id="tfbr"> Include my current routine (${routine().steps.length} steps)</label>
 <div class="bar"><button type="button" class="primary" data-p="tfbx">Export feedback file</button></div>
 <p class="small">The student imports this file in Takes &amp; compare → Import. The feedback then shows on their Today page and in their next summary.</p>`:'<p class="small">Import a student file first.</p>'}
 <h3>Routine for students</h3><p class="small">Edit the routine in Practice → Today → Change the routine while you’re in Teacher mode; steps you change are labelled “teacher”. Then export it here or with the feedback.</p>
 <button type="button" data-p="rexp">Export routine file</button>`}
function tCommunity(P){
 const posts=[{ch:'Technique teaching',t:'A five-minute warm-up for beginner violins',b:'Open-string long bows to a drone, then the same on one finger. What do you add once the bow is straight?',tags:['Shared routine'],r:4},
  {ch:'Repertoire and programs',t:'Ensemble pieces for a mixed Year 8 strings group',b:'Looking for arrangements that give the cellos the tune for once. Suggestions welcome.',tags:[],r:7},
  {ch:'Assessment',t:'Using marked play-throughs as formative feedback',b:'I ask students to export one take a week and comment on two flagged notes before the lesson.',tags:['Reference take'],r:3}];
 P.innerHTML=`<div class="mock"><b>Mock-up.</b> Layout only: these are sample posts, not real teachers or real posts. Posting, replies and private school spaces need accounts and a server; see the backend design.</div>
 <div class="comm"><nav aria-label="Channels"><h3>Channels</h3><ul>${['All','Technique teaching','Repertoire and programs','Assessment','Resources','Ask a colleague'].map((c,k)=>`<li><button type="button" aria-pressed="${k===0}" disabled>${c}</button></li>`).join('')}</ul>
 <h3>Spaces</h3><ul><li><button type="button" disabled>Open community</button></li><li><button type="button" disabled>My school (closed)</button></li></ul></nav>
 <section><div class="compose"><label class="sr" for="cmpt">New post</label><textarea id="cmpt" rows="2" placeholder="Share a routine, a reference take or a question… (posting isn’t available in the mock-up)" disabled></textarea><div class="bar"><button type="button" disabled>Attach a routine</button><button type="button" disabled>Attach a take</button><button type="button" class="primary" disabled>Post</button></div></div>
 ${posts.map(p=>`<article class="post"><p class="small"><span class="tag">Sample post</span> ${esc(p.ch)} · Sample teacher</p><h4>${esc(p.t)}</h4><p>${esc(p.b)}</p>${p.tags.map(x=>`<span class="att">${esc(x)}</span>`).join('')}<p class="small">${p.r} sample replies</p></article>`).join('')}</section></div>`}
/* ---- events in the Practice and Teacher tabs ---- */
$('cpanel').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.ps){CP.sub=d.ps;drawPanel();return}if(d.ts){CP.sub=d.ts;drawPanel();return}
 if(!d.p)return;const R=routine();
 switch(d.p){
  case 'start':setSess({date:today(),idx:0,el:{},done:false,start:new Date().toISOString()});drawPanel();break;
  case 'next':{const s=sess();s.idx++;if(s.idx>=R.steps.length){s.done=true;logSess(s);CP.sub='notes'}setSess(s);drawPanel();if(s.done)msg('Routine finished. Write a few notes for next time.');break}
  case 'pause':{const s=sess();s.paused=!s.paused;setSess(s);drawPanel();break}
  case 'end':if(confirmEnd(b)){const s=sess();logSess(Object.assign({},s,{done:false}));store.set('sc-rsess',null);ribbonRoutine();drawPanel()}break;
  case 'go':goStep(d.k);break;
  case 'editr':routineEditor($('redit'));break;
  case 'add':R.steps.push({id:uid(),name:'New step',min:5,kind:'free',by:roleOf()});R.by=roleOf();store.set('sc-routine',R);routineEditor($('redit'));break;
  case 'rm':R.steps.splice(+d.k,1);R.by=roleOf();store.set('sc-routine',R);routineEditor($('redit'));break;
  case 'up':case 'dn':{const k=+d.k,j=d.p==='up'?k-1:k+1;if(j>=0&&j<R.steps.length){[R.steps[k],R.steps[j]]=[R.steps[j],R.steps[k]];R.by=roleOf();store.set('sc-routine',R)}routineEditor($('redit'));break}
  case 'std':store.set('sc-routine',{steps:STD_ROUTINE(),by:'standard'});routineEditor($('redit'));break;
  case 'rdone':drawPanel();break;
  case 'rexp':download('strings-coach-routine.json',JSON.stringify({kind:'sc-routine',v:1,routine:routine(),by:roleOf()}));break;
  case 'gdel':{const G=goals();G.weekly=G.weekly.filter(g=>g.id!==d.id);store.set('sc-goals',G);drawPanel();break}
  case 'ldel':{const G=goals();G.long=G.long.filter(g=>g.id!==d.id);store.set('sc-goals',G);drawPanel();break}
  case 'mail':{const to=store.get('sc-tmail',''),body=summaryText(7),short=body.length>1800?body.slice(0,1750)+'\n…(shortened: use Download or Copy for the full summary)':body;
   location.href=`mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent('Practice summary'+(store.get('sc-code','')?' · '+store.get('sc-code',''):''))}&body=${encodeURIComponent(short)}`;break}
  case 'copy':navigator.clipboard&&navigator.clipboard.writeText(summaryText(7)).then(()=>msg('Summary copied.'),()=>msg('Couldn’t copy: use Download instead.',true));break;
  case 'txt':download('practice-summary-'+today()+'.txt',summaryText(7),'text/plain');break;
  case 'sfile':download('strings-coach-student-'+fileSafe(store.get('sc-code','student'))+'-'+today()+'.json',JSON.stringify(studentFile()));break;
  case 'tdel':if(confirmDel(b)){const S=studs();delete S[d.code];store.set('sc-students',S);drawPanel()}break;
  case 'tfb':PRAC.fbCode=d.code;CP.sub='feedback';drawPanel();break;
  case 'tfbx':{const c=$('cpanel').querySelector('[data-x=fbc]').value,txt=$('tfbt').value.trim();if(!txt&&!$('tfbr').checked){msg('Write some feedback first.',true);break}
   download('strings-coach-feedback-'+fileSafe(c)+'-'+today()+'.json',JSON.stringify({kind:'sc-feedback',v:1,code:c,date:today(),text:txt,routine:$('tfbr').checked?Object.assign({},routine(),{by:'teacher'}):null}));msg('Feedback file ready to send to the student.');break}
 }});
function confirmEnd(b){if(b.dataset.armed)return true;b.dataset.armed=1;b.textContent='End without finishing?';setTimeout(()=>{if(b.isConnected){delete b.dataset.armed;b.textContent='End session early'}},4000);return false}
function logSess(s){const L=store.get('sc-rlog',[]);L.push({date:s.date||today(),done:!!s.done,steps:s.idx,el:Object.values(s.el||{}).reduce((a,v)=>a+v,0)});store.set('sc-rlog',L.slice(-200))}
function goStep(k){closePanel();
 if(k==='tune'){$('pmode').value='tuner';$('pmode').dispatchEvent(new Event('change'))}
 else if(k==='scales'||k==='technique'){setDrawer(true)}
 else if(k==='piece'){$('pmode').value='mark';$('pmode').dispatchEvent(new Event('change'));prMsg('Press <b>▶ Start</b> for a marked play-through. Afterwards, open the analysis and work on the flagged notes.',true)}
 else if(k==='notes'){openPanel('practice','notes')}}
$('cpanel').addEventListener('submit',e=>{e.preventDefault();const f=e.target.dataset.f;
 if(f==='wk'){const v=$('gw').value.trim();if(v){const G=goals();G.weekly.push({id:uid(),week:mondayOf(),text:v,done:false,by:roleOf()});store.set('sc-goals',G);drawPanel()}}
 if(f==='lg'){const v=$('gl').value.trim();if(v){const G=goals();G.long.push({id:uid(),text:v,target:$('gt').value||'',prog:0,by:roleOf()});store.set('sc-goals',G);drawPanel()}}
 if(f==='note'){const n={id:uid(),date:today(),went:$('nw').value.trim(),fix:$('nf').value.trim(),next:$('nn').value.trim(),by:roleOf()};if(n.went||n.fix||n.next){const N=notesL();N.push(n);store.set('sc-notes',N.slice(-300));msg('Notes saved.');drawPanel()}}
 if(f==='tech'){const v=$('tn').value.trim();if(v){const T=tech();T.items.push({id:uid(),name:v,self:0,teacher:0,hist:[]});store.set('sc-tech-'+inst.id,T);drawPanel()}}});
$('cpanel').addEventListener('change',e=>{const el=e.target,d=el.dataset;
 if(d.g==='wd'){const G=goals(),g=G.weekly.find(x=>x.id===d.id);if(g){g.done=el.checked;store.set('sc-goals',G)}}
 if(d.g==='lp'){const G=goals(),g=G.long.find(x=>x.id===d.id);if(g){g.prog=+el.value;store.set('sc-goals',G);drawPanel()}}
 if(d.n==='fb'){const N=notesL(),n=N.find(x=>x.id===d.id);if(n){n.fb=el.value.trim();store.set('sc-notes',N)}}
 if(d.tk){const T=tech(),t=T.items.find(x=>x.id===d.id);if(t){t[d.tk]=+el.value;t.hist.push({d:today(),self:t.self,teacher:t.teacher});t.hist=t.hist.slice(-40);store.set('sc-tech-'+inst.id,T);drawPanel()}}
 if(d.s==='code')store.set('sc-code',el.value.trim().slice(0,24));if(d.s==='mail')store.set('sc-tmail',el.value.trim());if(d.s){const p=$('cpanel').querySelector('.sumtxt');if(p)p.textContent=summaryText(7)}
 if(d.x==='role'){store.set('sc-role',el.value);CP.sub=null;drawPanel();syncRole()}
 if(d.x==='fbc'){PRAC.fbCode=el.value;drawPanel()}
 if(el.id==='timp'){importFile(el.files[0]);el.value=''}
 if(d.r){const li=el.closest('li'),R=routine(),st=R.steps[+li.dataset.k];if(st){st[d.r]=d.r==='min'?Math.max(1,+el.value||1):el.value;st.by=roleOf();R.by=roleOf();store.set('sc-routine',R)}}});
/* files from the other side: a student file (teacher), a feedback or routine file (student) */
function importPractice(j){
 if(j.kind==='sc-student'){if(!isT()){msg('Switch to Teacher (Teacher tab) to import a student’s file.',true);return true}const S=studs(),k=(j.code||'').trim()||('student-'+uid().slice(-4));S[k]=j;store.set('sc-students',S);msg('Student file imported: '+k+'.');CP.tab='teacher';CP.sub='students';return true}
 if(j.kind==='sc-feedback'){const F=store.get('sc-fb',[]);if(j.text)F.push({date:j.date||today(),text:j.text});store.set('sc-fb',F.slice(-100));
  if(j.text){const N=notesL();const n=N[N.length-1];if(n&&!n.fb){n.fb=j.text;store.set('sc-notes',N)}else{N.push({id:uid(),date:j.date||today(),went:'',fix:'',next:'',fb:j.text,by:'teacher'});store.set('sc-notes',N)}}
  if(j.routine&&j.routine.steps){store.set('sc-routine',Object.assign(j.routine,{by:'teacher'}))}msg('Teacher feedback imported'+(j.routine?' with a new routine':'')+'.');CP.tab='practice';CP.sub='today';return true}
 if(j.kind==='sc-routine'&&j.routine){store.set('sc-routine',Object.assign(j.routine,{by:j.by||'teacher'}));msg('Routine imported.');CP.tab='practice';CP.sub='today';return true}
 return false}
function syncRole(){document.documentElement.dataset.role=roleOf();const s=$('fnrole');if(s)s.value=roleOf()}
/* ===================== Menu: every function in one list; a tick pins it to the ribbon ===================== */
const FN=[],CATS=['Music','Playback','View','Listen & assess','Recordings','Practice','Teacher','Settings'];
const FN_DEF=['transport','tempo','metro','listen','mode'];
/* kinds: ctl = a control that moves between the menu and the ribbon; act = a button (one in each place); pane = settings that stay in the menu (the ribbon gets a shortcut) */
function fnAdd(o){FN.push(o)}
function fnBuild(){
 const side=$('side'),ab=side.querySelector('.appbar'),pop=side.querySelector('details.menu .pop'),lvl=$('plevel').closest('label'),viewB=$('view');
 const wrap=(nodes,cls)=>{const s=document.createElement('span');s.className='fx '+(cls||'');nodes.filter(Boolean).forEach(n=>s.appendChild(n));return s};
 /* split the old Settings box into its sections */
 const sec={};let curS=null;[...pop.children].forEach(c=>{if(c.matches('h4.sh')){curS=c.textContent.trim();sec[curS]=document.createElement('div');sec[curS].className='fpane';return}if(curS)sec[curS].appendChild(c)});
 const mic=$('mic'),grpMic=mic.parentNode,meter=grpMic.querySelector('.meter');
 const modeL=grpMic.querySelector('label[for=pmode]');
 const rb=document.querySelector('.rbar');
 const g=sel=>[...rb.children].find(c=>c.matches(sel));
 const instP=document.createElement('div');instP.className='fpane';instP.append(ab.querySelector('.seg.inst'),$('part'));
 const seekG=ab.querySelector('.sgrp .grp');
 const laneC=document.createElement('span');laneC.className='fx';laneC.innerHTML=`<label class="row2"><span>Waveform</span><select id="colane" aria-label="Colour the waveform by">${Object.entries(LANES).map(([k,v])=>`<option value="${k}"${k===CO.lane?' selected':''}>${v}</option>`).join('')}</select></label><label class="chk"><input type="checkbox" id="cowave"${CO.wave?' checked':''}> Show</label>`;
 const recC=document.createElement('span');recC.className='fx';recC.innerHTML=`<label class="chk"><input type="checkbox" id="corec"${CO.recOn?' checked':''}> Record marked play-throughs</label>`;
 const roleC=document.createElement('span');roleC.className='fx';roleC.innerHTML=`<label class="row2"><span>Role</span><select id="fnrole"><option value="student">Student</option><option value="teacher">Teacher</option></select></label>`;
 const routC=document.createElement('button');routC.type='button';routC.id='rchip';routC.className='rchip';
 [['inst','Music','Instrument and part','pane',instP],['open','Music','Open music','ctl',$('learnBtn')],['fing','Music','Edit fingering','ctl',g('.fgw')],
  ['transport','Playback','Play, previous, next','ctl',g('.grp:not(.tempo):not(.fgw)')],['tempo','Playback','Tempo','ctl',g('.tempo')],['metro','Playback','Metronome','ctl',$('metro').closest('.grp')],['seek','Playback','Position in the piece','ctl',seekG],
  ['tuner','View','Tuner','ctl',$('tunerBtn')],['reset','View','Reset the 3D view','ctl',viewB],['display','View','Display settings','pane',sec['Display']],
  ['listen','Listen & assess','Start listening','ctl',wrap([mic,meter])],['mode','Listen & assess','Practice mode','ctl',wrap([modeL,$('pmode'),$('pstart')])],['level','Listen & assess','Marking level','ctl',wrap([lvl])],
  ['lane','Listen & assess','Waveform colours','ctl',laneC],['analysis','Listen & assess','Analysis','act',()=>openPanel('analysis')],
  ['rec','Recordings','Record marked play-throughs','ctl',recC],['takes','Recordings','Takes and compare','act',()=>openPanel('takes')],
  ['routine','Practice','Practice routine','act',()=>openPanel('practice','today'),routC],['goals','Practice','Goals','act',()=>openPanel('practice','goals')],['notes','Practice','Session notes','act',()=>openPanel('practice','notes')],
  ['tech','Practice','Technique tracking','act',()=>openPanel('practice','tech')],['summary','Practice','Summary for teacher','act',()=>openPanel('practice','summary')],
  ['role','Teacher','Student or teacher','ctl',roleC],['teacher','Teacher','Teacher tools','act',()=>openPanel('teacher','students')],['community','Teacher','Teacher community (mock-up)','act',()=>openPanel('teacher','community')],
  ['sound','Settings','Sound','pane',sec['Sound']],['psettings','Settings','Practice settings','pane',sec['Practice']]
 ].forEach(([id,cat,label,kind,x,rib])=>fnAdd({id,cat,label,kind,node:kind==='act'?null:x,act:kind==='act'?x:null,rib}));
 /* the menu panel, rebuilt as the list */
 const head=ab.querySelector('.shead');ab.innerHTML='';ab.appendChild(head);
 ab.insertAdjacentHTML('beforeend',`<p class="small fnintro">Tick a function to pin it to the ribbon under the music. Unticked functions stay here.</p><div id="fnlist"></div><button type="button" id="fnreset">Back to the default ribbon</button>`);
 const L=$('fnlist');
 for(const c of CATS){const d=document.createElement('details');d.className='fcat';d.open=store.get('sc-cat-'+c,true);d.innerHTML=`<summary>${esc(c)}</summary>`;d.addEventListener('toggle',()=>store.set('sc-cat-'+c,d.open));
  for(const f of FN.filter(x=>x.cat===c)){const row=document.createElement('div');row.className='fn';row.dataset.fn=f.id;
   row.innerHTML=`<label class="pin"><input type="checkbox" aria-label="Pin ${esc(f.label)} to the ribbon"><span>${esc(f.label)}</span></label><div class="fbody"></div>`;
   f.row=row;f.body=row.querySelector('.fbody');f.cb=row.querySelector('input');f.cb.addEventListener('change',()=>{const P=pins();P[f.id]=f.cb.checked;store.set('sc-pins',P);fnPlace()});
   if(f.kind==='act'){const b=document.createElement('button');b.type='button';b.textContent=f.label;b.addEventListener('click',f.act);f.body.appendChild(b)}
   if(f.kind==='pane'&&f.node)f.body.appendChild(f.node);
   d.appendChild(row)}
  L.appendChild(d)}
 $('fnreset').addEventListener('click',()=>{store.set('sc-pins',{});fnPlace()});
 /* the ribbon: pinned items, then the "More" button, then the status line */
 rb.insertAdjacentHTML('afterbegin','<div class="ritems" id="ritems"></div><div class="rmorew"><button type="button" id="rmore" aria-expanded="false" aria-controls="rmorep" hidden>More ▾</button><div class="rmorep" id="rmorep" hidden></div></div>');
 $('rmore').addEventListener('click',()=>{const o=$('rmorep').hidden,P=$('rmorep');P.hidden=!o;$('rmore').setAttribute('aria-expanded',String(o));if(o){const r=$('rmore').getBoundingClientRect(),w=P.offsetWidth;P.style.left=Math.max(8,Math.min(r.left,innerWidth-w-8))+'px';P.style.bottom=(innerHeight-r.top+8)+'px'}});
 document.addEventListener('click',e=>{if(!$('rmorep').hidden&&!e.target.closest('.rmorew'))$('rmorep').hidden=true,$('rmore').setAttribute('aria-expanded','false')});
laneC.querySelector('#colane').addEventListener('change',e=>{CO.lane=e.target.value;store.set('sc-lane',CO.lane);drawLane();if(!$('cpanel').hidden)drawPanel()});
laneC.querySelector('#cowave').addEventListener('change',e=>{CO.wave=e.target.checked;store.set('sc-wave',CO.wave);renderScore()});
recC.querySelector('#corec').addEventListener('change',e=>{CO.recOn=e.target.checked;store.set('sc-recon',CO.recOn)});
roleC.querySelector('#fnrole').addEventListener('change',e=>{store.set('sc-role',e.target.value);syncRole();if(!$('cpanel').hidden)drawPanel()});
 routC.addEventListener('click',()=>openPanel('practice','today'));
 fnPlace();[...rb.children].forEach(c=>{if(!c.matches('#ritems,.rmorew,#msg')&&!c.children.length)c.remove()}); /* the old, now empty, groups */
 addEventListener('resize',ribbonFit);
}
const pins=()=>store.get('sc-pins',{}),pinned=f=>{const P=pins();return f.id in P?!!P[f.id]:FN_DEF.includes(f.id)};
function fnPlace(){const R=$('ritems');R.innerHTML='';$('rmorep').innerHTML='';
 for(const f of FN){const on=pinned(f);f.cb.checked=on;f.row.classList.toggle('on',on);
  if(f.kind==='ctl'){if(on){const s=document.createElement('span');s.className='rit';s.dataset.fn=f.id;s.appendChild(f.node);R.appendChild(s);f.body.innerHTML='<span class="onrib">On the ribbon</span>'}
   else{f.body.innerHTML='';f.body.appendChild(f.node)}}
  else if(on){const s=document.createElement('span');s.className='rit';s.dataset.fn=f.id;let b=f.rib;
   if(!b){b=document.createElement('button');b.type='button';b.textContent=f.label;b.addEventListener('click',f.kind==='pane'?()=>menuGo(f):f.act)}s.appendChild(b);R.appendChild(s)}}
 ribbonRoutine();ribbonFit()}
function menuGo(f){menuOpen(true);const d=f.row.closest('details');d.open=true;f.row.scrollIntoView({block:'center'});f.row.classList.add('flash');setTimeout(()=>f.row.classList.remove('flash'),1200)}
/* items that don't fit on one line go into "More" (the status text gives way first) */
function ribbonFit(){const R=$('ritems'),M=$('rmorep'),btn=$('rmore');if(!R)return;
 while(M.firstChild)R.appendChild(M.firstChild);M.hidden=true;btn.hidden=true;
 const its=[...R.children];if(!its.length)return;const max=R.parentNode.clientWidth-24;
 if(R.scrollWidth<=max-120)return;btn.hidden=false;const room=max-btn.offsetWidth-16;
 let w=0;const gap=12;for(const it of its){w+=it.offsetWidth+gap;if(w>room)M.appendChild(it)}}
function ribbonRoutine(){const b=$('rchip');if(!b)return;const s=sess(),R=routine();
 if(s&&!s.done){const st=R.steps[s.idx];b.textContent=`Routine · ${s.idx+1}/${R.steps.length}${st?' · '+st.name.split(':')[0]:''}${s.paused?' (paused)':''}`;b.classList.add('live')}
 else{b.textContent='Practice routine';b.classList.remove('live')}}
fnBuild();syncRole();setTimeout(resumeNote,1500);
