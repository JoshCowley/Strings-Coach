/* ===================== Practice log (Dec 2026): what was practised, how long, how, how it went, and the student's reflection;
   progress and coach's notes for the student; a read-and-comment view for the teacher. Kept in this browser like the rest of
   Practice. It travels to the teacher inside the student data file, and the teacher's comments come back in a file.
   No names: students go by their code. Reflections are mirrored into Session notes, so Today and the summary pick them up. */
const PL={redirect:false,edit:null,code:null,pre:null,preFrom:''};
const PL_WHAT={warm:'Warm-up',scales:'Scales and arpeggios',tech:'Technique or studies',piece:'Pieces',sight:'Sight-reading',ens:'Ensemble part',ear:'By ear or improvising'};
const PL_HOW={slow:'Slow practice',chunk:'Small sections',rep:'Right 3 times in a row',metro:'Metronome',tune:'Tuner or drone',rec:'Recorded myself',sep:'Bow or left hand on its own',perf:'Played it through like a performance'};
const PL_FEEL=['','Hard going','Mixed','Good','Great'];
const PL_FOC=['','1 · distracted','2','3','4','5 · fully focused'];
const plog=()=>{const L=store.get('sc-plog',null);return L&&Array.isArray(L.entries)?L:{entries:[],target:null,tset:null}};
const plSave=L=>store.set('sc-plog',{entries:L.entries.slice(-400),target:L.target||null,tset:L.tset||null});
const plT=()=>store.get('sc-plog-t',{});
const dAdd=(iso,n)=>{const d=new Date(iso+'T12:00:00');d.setDate(d.getDate()+n);return d.toLocaleDateString('en-CA')};
const isoD=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'');
const plDate=iso=>{try{return new Date(iso+'T12:00:00').toLocaleDateString('en-AU',{weekday:'short',day:'numeric',month:'short'})}catch(_){return iso}};
const plSum=E=>E.reduce((a,e)=>a+(+e.min||0),0);
const plOrd=e=>(e.date||'')+(e.at||'');
function plStats(E,target,ref){ref=ref||today();E=(E||[]).filter(e=>e&&isoD(e.date));
 const wk=mondayOf(new Date(ref+'T12:00:00')),by={};E.forEach(e=>{(by[e.date]=by[e.date]||[]).push(e)});
 const days=[0,1,2,3,4,5,6].map(i=>dAdd(wk,i)),wkE=E.filter(e=>e.date>=wk&&e.date<=dAdd(wk,6));
 let streak=0,d=by[ref]?ref:dAdd(ref,-1);while(by[d]){streak++;d=dAdd(d,-1)}
 const weeks=[0,1,2,3,4,5,6,7].map(i=>{const m=dAdd(wk,-7*(7-i));return{m,min:plSum(E.filter(e=>e.date>=m&&e.date<=dAdd(m,6)))}});
 const r28=E.filter(e=>e.date>=dAdd(ref,-27)&&e.date<=ref),how={},what={};
 r28.forEach(e=>{(e.how||[]).forEach(k=>how[k]=(how[k]||0)+1);(e.what||[]).forEach(k=>what[k]=(what[k]||0)+1)});
 const sorted=E.slice().sort((a,b)=>plOrd(a).localeCompare(plOrd(b)));
 return{ref,wk,days,by,wkE,wkMin:plSum(wkE),dayCount:days.filter(x=>by[x]).length,streak,weeks,r28,how,what,sorted,
  foc:sorted.filter(e=>e.focus).slice(-10).map(e=>+e.focus),target:Math.max(0,+target||0)}}
function plProgress(S){const t=S.target,pct=t?Math.min(100,Math.round(S.wkMin/t*100)):0,mx=Math.max(1,t,...S.weeks.map(w=>w.min)),dn=['M','T','W','T','F','S','S'];
 const hk=Object.entries(S.how).sort((a,b)=>b[1]-a[1]),n=S.r28.length;
 return `<div class="plprog"><div class="plweek"><div><p class="plbig">${S.wkMin}<span>min ${S.ref===today()?'this week':'in the week of '+esc(plDate(S.wk))}${t?` of ${t}`:''}</span></p>
 ${t?`<div class="plmeter" role="img" aria-label="${S.wkMin} of ${t} minutes"><i style="width:${pct}%"></i></div>`:''}
 <p class="small">${S.dayCount} day${S.dayCount===1?'':'s'} practised · ${S.streak?`${S.streak}-day streak`:'no current streak'}</p></div>
 <ol class="pldays" aria-label="Days practised that week">${S.days.map((d,i)=>{const m=S.by[d]?plSum(S.by[d]):0;return `<li class="${m?'on':''}${d===S.ref?' now':''}"><b>${dn[i]}</b><span aria-label="${esc(plDate(d))}: ${m?m+' minutes':'no practice logged'}">${m||''}</span></li>`}).join('')}</ol></div>
 <h4>Minutes a week, last 8 weeks</h4>
 <div class="plbars" role="img" aria-label="Minutes a week: ${S.weeks.map(w=>w.min).join(', ')}">${S.weeks.map(w=>`<div class="plbar${t&&w.min>=t?' met':''}${w.m===S.wk?' now':''}"><span>${w.min||''}</span><i style="height:${Math.round(w.min/mx*100)}%"></i><span class="pll">${esc(w.m.slice(8))}/${esc(w.m.slice(5,7))}</span></div>`).join('')}</div>
 <p class="small">${t?'Bars in the accent colour reached the target. ':''}Each bar is a week starting on Monday.</p>
 <div class="plcols"><div><h4>Focus, last ${S.foc.length||''} sessions</h4>${spark(S.foc.map(f=>(f-1)/4),160,32,'not enough sessions yet')}${S.foc.length?`<p class="small">Average ${(S.foc.reduce((a,b)=>a+b,0)/S.foc.length).toFixed(1)} out of 5</p>`:''}</div>
 <div><h4>How they practised, last 4 weeks</h4>${hk.length?hk.slice(0,6).map(([k,v])=>`<div class="plrow"><span>${esc(PL_HOW[k]||k)}</span><i style="width:${Math.round(v/n*100)}%"></i><span>${v}/${n}</span></div>`).join(''):'<p class="small">No strategies ticked yet.</p>'}</div></div></div>`}
function plTips(S){const T=[],last=S.sorted.slice(-5),has=(e,ks)=>(e.how||[]).some(k=>ks.includes(k));
 if(!S.sorted.length)return ['Log a session after you practise. A minute here builds a picture of your progress for you and your teacher.'];
 if(S.target){const left=S.target-S.wkMin,dl=7-((new Date().getDay()+6)%7);
  T.push(left<=0?`You’ve reached this week’s target of ${S.target} minutes.`:`${left} minutes to go for this week’s target: about ${Math.ceil(left/dl)} a day over the ${dl} day${dl>1?'s':''} left.`)}
 if(S.streak>=5)T.push(`${S.streak} days in a row. Keep it going.`);
 if(S.dayCount<=2&&S.wkMin>=60)T.push('Most of this week’s practice was on one or two days. Shorter sessions on more days usually help more than one long one.');
 if(last.length>=3&&!last.some(e=>has(e,['slow','chunk'])))T.push('None of your last few sessions used slow practice or small sections. Pick the two trickiest bars and play them slowly until they’re right three times in a row.');
 if(S.r28.length>=4&&!S.what.scales&&!S.what.tech)T.push('The last four weeks were all pieces. A few minutes of scales or a technique study each time makes the pieces easier.');
 if(S.r28.length>=4&&!S.how.rec)T.push('Try recording yourself with a marked play-through: hearing it back shows things you miss while you play.');
 const f=S.foc;if(f.length>=6){const a=f.slice(-3).reduce((x,y)=>x+y,0)/3,b=f.slice(-6,-3).reduce((x,y)=>x+y,0)/3;if(b-a>=1)T.push('Your focus has dropped lately. Try a shorter session, with one clear goal written down before you start.')}
 if(last.length>=3&&last.slice(-3).every(e=>+e.feel===1))T.push('Your last few sessions felt hard going. Tell your teacher which spot is stuck: they can suggest another way in.');
 return T.slice(0,3)}
function plPrefill(){if(PL.pre){PL.preFrom='your practice routine';return PL.pre}const m=mins((store.get('sc-time',{})||{})[today()]);if(m>=1){PL.preFrom='your time in the app today';return m}PL.preFrom='';return ''}
function plForm(e){const ed=!!e;e=e||{};const pre=ed?'':plPrefill();
 const ck=(nm,map,sel)=>Object.entries(map).map(([k,v])=>`<label class="plchip"><input type="checkbox" name="${nm}" value="${k}"${(sel||[]).includes(k)?' checked':''}><span>${esc(v)}</span></label>`).join('');
 const rad=(nm,labels,val)=>labels.map((l,i)=>i?`<label class="plchip"><input type="radio" name="${nm}" value="${i}"${+val===i?' checked':''}><span>${esc(l)}</span></label>`:'').join('');
 return `<form class="plform" data-f="plog" data-id="${esc(e.id||'')}">
 <div class="bar"><label class="fld"><span>Date</span><input type="date" name="date" value="${esc(e.date||today())}" max="${today()}" required></label>
 <label class="fld"><span>Minutes</span><input type="number" name="min" min="1" max="300" step="1" inputmode="numeric" value="${esc(e.min||pre)}" required></label>
 <label class="fld plpc"><span>Piece or focus (optional)</span><input name="piece" maxlength="80" value="${esc(e.piece||'')}" placeholder="e.g. Minuet, bars 9 to 16"></label></div>
 ${pre&&PL.preFrom?`<p class="small">Minutes filled in from ${esc(PL.preFrom)}. Change them if you practised away from the app too.</p>`:''}
 <fieldset><legend>What did you practise?</legend><div class="plchips">${ck('what',PL_WHAT,e.what)}</div></fieldset>
 <fieldset><legend>How did you practise?</legend><div class="plchips">${ck('how',PL_HOW,e.how)}</div></fieldset>
 <fieldset><legend>How focused were you?</legend><div class="plchips">${rad('focus',PL_FOC,e.focus)}</div></fieldset>
 <fieldset><legend>How did it go?</legend><div class="plchips">${rad('feel',PL_FEEL,e.feel)}</div></fieldset>
 <label class="fld"><span>What got better?</span><textarea name="went" rows="2" maxlength="600">${esc(e.went||'')}</textarea></label>
 <label class="fld"><span>What’s still tricky, and why do you think it is?</span><textarea name="fix" rows="2" maxlength="600">${esc(e.fix||'')}</textarea></label>
 <label class="fld"><span>Next time I’ll… (shown on your Today page)</span><textarea name="next" rows="2" maxlength="600">${esc(e.next||'')}</textarea></label>
 <div class="bar"><button type="submit" class="primary">${ed?'Save changes':'Log this session'}</button>${ed?'<button type="button" data-pl="cancel">Cancel</button>':''}</div>
 <p class="small">Your teacher reads this log when you send them your data file. Leave out other people’s names.</p></form>`}
function plEntries(E,mode,code){const tc=mode==='teacher'?((plT()[code]||{}).c||{}):{},L=(E||[]).filter(e=>e&&isoD(e.date)).sort((a,b)=>plOrd(b).localeCompare(plOrd(a)));
 if(!L.length)return '<p class="small">No sessions logged yet.</p>';
 return `<ul class="pllist">${L.slice(0,60).map(e=>{const c=mode==='teacher'?tc[e.id]:(e.tc&&e.tc.text);
  return `<li><div class="plh"><b>${esc(plDate(e.date))}</b> · ${+e.min||0} min${e.piece?` · ${esc(e.piece)}`:''}${+e.feel?` · ${esc(PL_FEEL[+e.feel]||'')}`:''}${+e.focus?` · focus ${+e.focus}/5`:''}</div>
  ${(e.what||[]).length||(e.how||[]).length?`<p class="small">${(e.what||[]).map(k=>esc(PL_WHAT[k]||k)).join(' · ')}${(e.how||[]).length?`${(e.what||[]).length?'. ':''}Using ${(e.how||[]).map(k=>esc((PL_HOW[k]||k).toLowerCase())).join(', ')}`:''}</p>`:''}
  ${e.went?`<p><i>Got better:</i> ${esc(e.went)}</p>`:''}${e.fix?`<p><i>Still tricky:</i> ${esc(e.fix)}</p>`:''}${e.next?`<p><i>Next time:</i> ${esc(e.next)}</p>`:''}
  ${mode==='teacher'?`<label class="fld"><span>Your comment on this session</span><textarea data-plc="${esc(e.id)}" rows="2" maxlength="600">${esc(c||'')}</textarea></label>`:(c?`<p class="fb"><i>Teacher:</i> ${esc(c)}</p>`:'')}
  ${mode==='student'?`<div class="bar"><button type="button" data-pl="edit" data-id="${esc(e.id)}">Edit</button><button type="button" data-pl="del" data-id="${esc(e.id)}">Delete</button></div>`:''}</li>`}).join('')}</ul>${L.length>60?`<p class="small">Showing the latest 60 of ${L.length} sessions.</p>`:''}`}
function plProgW(L){const S=plStats(L.entries,L.target),tips=plTips(S);
 return plProgress(S)+(tips.length?`<div class="pltips"><h4>Coach’s notes</h4><ul>${tips.map(t=>`<li>${esc(t)}</li>`).join('')}</ul><p class="small">Suggestions from your log, not a mark.</p></div>`:'')}
function pLog(P){const L=plog(),ed=PL.edit?L.entries.find(e=>e.id===PL.edit):null;
 P.innerHTML=`<p class="eyebrow">Practice log</p><h2>${ed?'Edit a session':'Log a practice session'}</h2>${plForm(ed)}
 <h2>Your progress</h2><div id="plpw">${plProgW(L)}</div>
 <label class="fld pltarget"><span>Weekly target in minutes${L.tset==='teacher'?' (set by your teacher)':''}</span><input type="number" data-plt="self" min="0" max="2000" step="5" value="${L.target||''}" placeholder="e.g. 120"></label>
 <h2>Sessions</h2>${plEntries(L.entries,'student')}`}
const plRef=s=>{try{const d=new Date(s.exported).toLocaleDateString('en-CA');return isoD(d)&&d<today()?d:today()}catch(_){return today()}};
function tLogs(P){const S=studs(),ks=Object.keys(S).sort(),code=PL.code&&S[PL.code]?PL.code:null,TT=plT();
 if(!code){P.innerHTML=`<h2>Practice logs</h2><p class="small">From the student data files you’ve imported (Students). Open a student to read their sessions, comment on them and set a weekly target. Each figure is for the week their file was exported.</p>
  ${ks.length?`<table class="ctab"><thead><tr><th>Student</th><th>Week of their file</th><th>Last logged</th><th></th></tr></thead><tbody>${ks.map(k=>{const s=S[k],E=(s.plog&&s.plog.entries)||[],tg=TT[k]&&TT[k].target!=null?TT[k].target:(s.plog&&s.plog.target),St=plStats(E,tg,plRef(s)),la=St.sorted[St.sorted.length-1];
   return `<tr><td><b>${esc(k)}</b>${s.sample?' <span class="tag">Sample</span>':''}</td><td>${E.length?`${St.wkMin}${St.target?' of '+St.target:''} min · ${St.dayCount} day${St.dayCount===1?'':'s'}`:'<span class="small">no log in this file</span>'}</td><td>${la?esc(plDate(la.date)):'–'}</td><td><button type="button" data-pl="open" data-code="${esc(k)}">Open</button></td></tr>`}).join('')}</tbody></table>`:'<p class="small">No student files imported yet.</p>'}
  <div class="bar"><button type="button" data-pl="sample">Add a sample student (made-up data)</button></div>`;return}
 const s=S[code],E=(s.plog&&s.plog.entries)||[],T=TT[code]||{},tg=T.target!=null?T.target:(s.plog&&s.plog.target),St=plStats(E,tg,plRef(s));
 P.innerHTML=`<div class="bar"><button type="button" data-pl="back">← All students</button></div><h2>${esc(code)}${s.sample?' <span class="tag">Sample, made-up data</span>':''}</h2>
 <p class="small">From their file exported ${esc(fmtD(s.exported))}.${s.plog?'':' This file has no practice log: it was exported before the log existed, or nothing was logged.'}</p>
 ${plProgress(St)}
 <label class="fld pltarget"><span>Weekly target for ${esc(code)}, in minutes</span><input type="number" data-plt="teacher" min="0" max="2000" step="5" value="${tg||''}" placeholder="e.g. 120"></label>
 <h3>Sessions</h3>${plEntries(E,'teacher',code)}
 <div class="bar"><button type="button" class="primary" data-pl="texp">Export comments file for ${esc(code)}</button></div>
 <p class="small">The student imports this file in Takes &amp; compare → Import. Your comments then show under each session in their log, and the target in their progress.</p>`}
function plSample(){const S=studs(),k='SAMPLE-01',r=(i=>()=>(i=(i*9301+49297)%233280)/233280)(7),pick=a=>a[Math.floor(r()*a.length)],E=[];
 const went=['Bars 1 to 8 are smoother now','String crossings in the minuet are cleaner','Kept the bow straighter on the open strings','G major scale in tune most of the way up'],
  fix=['Third finger is flat on the A string, maybe because my hand creeps back','The shift in bar 12 lands late because I rush the slide','Running out of bow on the long notes'],
  next=['Slow practice on bar 12 with the tuner','Plan the bow before the long notes','Play the scale against a drone'];
 for(let i=24;i>=0;i--){if(r()<.42)continue;const h=Object.keys(PL_HOW).filter(()=>r()<.3);
  E.push({id:'s'+i,date:dAdd(today(),-i),at:'',min:10+Math.round(r()*5)*5,piece:pick(['Minuet, bars 9 to 16','G major scale','Bach minuet','']),what:Object.keys(PL_WHAT).filter(()=>r()<.35),how:h,focus:2+Math.floor(r()*4),feel:1+Math.floor(r()*4),
   went:r()<.7?pick(went):'',fix:r()<.6?pick(fix):'',next:r()<.6?pick(next):''})}
 S[k]={kind:'sc-student',v:1,code:k,sample:true,exported:new Date().toISOString(),inst:'violin',goals:{weekly:[],long:[]},notes:[],runs:[],time:{},rlog:[],
  summary:'Made-up sample student for trying the teacher views. Not a real student.',plog:{entries:E,target:120}};
 store.set('sc-students',S);PL.code=k}
function plNote(e){const N=notesL(),id='pl-'+e.id,i=N.findIndex(n=>n.id===id);
 if(!e.went&&!e.fix&&!e.next){if(i>=0){N.splice(i,1);store.set('sc-notes',N)}return}
 const n={id,date:e.date,went:e.went,fix:e.fix,next:e.next,by:roleOf(),log:true};if(i>=0)N[i]=Object.assign(N[i],n);else N.push(n);store.set('sc-notes',N.slice(-300))}
/* hooks into the Practice and Teacher tabs, the menu and the files */
{const e=Object.entries(PSUB);e.forEach(([k])=>delete PSUB[k]);e.forEach(([k,v])=>{PSUB[k]=v;if(k==='today')PSUB.log='Practice log'});if(!PSUB.log)PSUB.log='Practice log'}
{const e=Object.entries(TSUB);e.forEach(([k])=>delete TSUB[k]);e.forEach(([k,v])=>{TSUB[k]=v;if(k==='students')TSUB.logs='Practice logs'});if(!TSUB.logs)TSUB.logs='Practice logs'}
KIND.notes='Practice log';
{const _dp=drawPractice;drawPractice=function(B){if(PL.redirect&&CP.sub==='notes')CP.sub='log';PL.redirect=false;
 if(CP.sub!=='log')return _dp(B);CP.sub='today';try{_dp(B)}finally{CP.sub='log'}
 B.querySelectorAll('[data-ps]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ps==='log'));const P=$('pbody');if(P)pLog(P)}}
{const _dt=drawTeacher;drawTeacher=function(B){if(CP.sub!=='logs'||!isT())return _dt(B);CP.sub='students';try{_dt(B)}finally{CP.sub='logs'}
 B.querySelectorAll('[data-ts]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ts==='logs'));const P=$('tbody');if(P)tLogs(P)}}
{const _pn=pNotes;pNotes=function(P){_pn(P);P.insertAdjacentHTML('afterbegin','<p class="small">Reflections from your <button type="button" class="pllink" data-ps="log">Practice log</button> show here too.</p>')}}
{const _gs=goStep;goStep=function(k){if(k==='notes'){openPanel('practice','log');return}return _gs(k)}}
{const _ls=logSess;logSess=function(s){_ls(s);if(s&&s.done){PL.redirect=true;PL.pre=Math.max(1,mins(Object.values(s.el||{}).reduce((a,v)=>a+v,0)))}}}
{const _sf=studentFile;studentFile=function(){const f=_sf(),L=plog();f.plog={entries:L.entries.slice(-200),target:L.target||null};return f}}
{const _st=summaryText;summaryText=function(days=7){const out=_st(days),since=new Date(Date.now()-days*864e5).toLocaleDateString('en-CA'),L=plog(),E=L.entries.filter(e=>isoD(e.date)&&e.date>=since);
 if(!E.length&&!L.target)return out;const how={};E.forEach(e=>(e.how||[]).forEach(k=>how[k]=(how[k]||0)+1));const F=E.filter(e=>+e.focus);
 const add=['',`Practice log: ${E.length} session${E.length===1?'':'s'} on ${new Set(E.map(e=>e.date)).size} day${new Set(E.map(e=>e.date)).size===1?'':'s'}, ${plSum(E)} min logged${L.target?` (weekly target ${L.target} min)`:''}.`];
 const hk=Object.entries(how).sort((a,b)=>b[1]-a[1]);if(hk.length)add.push(`  Practised using: ${hk.map(([k,v])=>`${(PL_HOW[k]||k).toLowerCase()} (${v})`).join(', ')}`);
 if(F.length)add.push(`  Average focus: ${(F.reduce((a,e)=>a+ +e.focus,0)/F.length).toFixed(1)} out of 5`);
 const i=out.lastIndexOf('\n\nMeasures come');return i>=0?out.slice(0,i)+'\n'+add.join('\n')+out.slice(i):out+'\n'+add.join('\n')}}
{const _ip=importPractice;importPractice=function(j){if(!j||j.kind!=='sc-logfb')return _ip(j);
 if(isT()){msg('This comments file is for a student: switch to Student to import it.',true);return true}
 const L=plog();let n=0;(Array.isArray(j.comments)?j.comments:[]).forEach(c=>{const e=c&&L.entries.find(x=>x.id===c.id);if(!e||typeof c.text!=='string')return;const t=c.text.trim().slice(0,600);
  if(t){e.tc={text:t,date:isoD(j.date)?j.date:today()};n++}else delete e.tc});
 const tg=j.target==null?null:Math.round(+j.target);if(tg!=null&&isFinite(tg)){L.target=Math.max(0,Math.min(2000,tg))||null;L.tset='teacher'}
 plSave(L);msg(`Teacher comments imported on ${n} session${n===1?'':'s'}${tg!=null&&isFinite(tg)?', with a weekly target':''}.`);CP.tab='practice';CP.sub='log';return true}}
{const _fa=fnAdd;fnAdd=function(o){_fa(o);if(o.id==='notes')_fa({id:'plog',cat:'Practice',label:'Practice log',kind:'act',node:null,act:()=>openPanel('practice','log')});
 if(o.id==='teacher')_fa({id:'tlogs',cat:'Teacher',label:'Students’ practice logs',kind:'act',node:null,act:()=>{PL.code=null;openPanel('teacher','logs')}})}}
$('cpanel').addEventListener('click',e=>{const b=e.target.closest('[data-pl]');if(!b||b.tagName!=='BUTTON')return;const d=b.dataset;
 switch(d.pl){
  case 'edit':{PL.edit=d.id;drawPanel();const f=$('cpanel').querySelector('.plform');if(f)f.scrollIntoView({block:'start'});break}
  case 'cancel':PL.edit=null;drawPanel();break;
  case 'del':if(confirmDel(b)){const L=plog();L.entries=L.entries.filter(x=>x.id!==d.id);plSave(L);plNote({id:d.id});if(PL.edit===d.id)PL.edit=null;drawPanel();msg('Session deleted.')}break;
  case 'open':PL.code=d.code;drawPanel();break;
  case 'back':PL.code=null;drawPanel();break;
  case 'sample':plSample();drawPanel();msg('Sample student added: SAMPLE-01. Remove it in Students when you’re done.');break;
  case 'texp':{const c=PL.code,T=plT()[c]||{},cm=Object.entries(T.c||{}).map(([id,text])=>({id,text}));
   if(!cm.some(x=>x.text)&&T.target==null){msg('Write a comment or set a target first.',true);break}
   download('strings-coach-log-comments-'+fileSafe(c)+'-'+today()+'.json',JSON.stringify({kind:'sc-logfb',v:1,code:c,date:today(),target:T.target!=null?T.target:null,comments:cm}));msg('Comments file ready to send to '+c+'.');break}
 }});
$('cpanel').addEventListener('submit',e=>{const f=e.target;if(f.dataset.f!=='plog')return;e.preventDefault();const F=new FormData(f),g=k=>String(F.get(k)||'').trim();
 const date=g('date'),min=Math.round(+g('min'));if(!isoD(date)||date>today()){msg('Choose a date up to today.',true);return}if(!(min>=1&&min<=300)){msg('Enter the minutes you practised (1 to 300).',true);return}
 const L=plog(),id=f.dataset.id,old=id&&L.entries.find(x=>x.id===id),en={id:old?old.id:uid(),date,min,at:old?old.at:new Date().toISOString(),piece:g('piece').slice(0,80),
  what:F.getAll('what').filter(k=>k in PL_WHAT),how:F.getAll('how').filter(k=>k in PL_HOW),focus:+g('focus')||0,feel:+g('feel')||0,went:g('went').slice(0,600),fix:g('fix').slice(0,600),next:g('next').slice(0,600),by:roleOf()};
 if(old&&old.tc)en.tc=old.tc;if(old)L.entries[L.entries.indexOf(old)]=en;else L.entries.push(en);plSave(L);plNote(en);PL.edit=null;PL.pre=null;
 drawPanel();msg(old?'Session updated.':`Logged: ${min} min on ${plDate(date)}.`)});
$('cpanel').addEventListener('change',e=>{const el=e.target,d=el.dataset;
 if(d.plt==='self'){const L=plog(),v=Math.round(+el.value);L.target=v>0?Math.min(2000,v):null;L.tset=L.target?roleOf():null;plSave(L);const w=$('plpw');if(w)w.innerHTML=plProgW(L);const sp=el.closest('.fld').querySelector('span');if(sp)sp.textContent='Weekly target in minutes'}
 if(d.plt==='teacher'&&PL.code){const T=plT(),v=Math.round(+el.value);T[PL.code]=T[PL.code]||{};T[PL.code].target=v>0?Math.min(2000,v):null;store.set('sc-plog-t',T);drawPanel()}
 if(d.plc&&PL.code){const T=plT();T[PL.code]=T[PL.code]||{};T[PL.code].c=T[PL.code].c||{};T[PL.code].c[d.plc]=el.value.trim().slice(0,600);store.set('sc-plog-t',T)}});
document.head.insertAdjacentHTML('beforeend',`<style>
.plform fieldset{border:0;padding:0;margin:10px 0 4px;min-width:0}
.plform legend{font-size:13px;color:var(--mute);font-weight:500;padding:0;margin-bottom:6px}
.plform .fld{margin:8px 0}.plform input[type=number]{width:7em}.plpc{flex:1 1 220px}
.plchips{display:flex;flex-wrap:wrap;gap:6px}
.plchip{position:relative;display:inline-flex}
.plchip input{position:absolute;opacity:0;width:1px;height:1px;margin:0}
.plchip span{display:inline-flex;align-items:center;min-height:40px;padding:0 13px;border:1px solid var(--line);border-radius:20px;background:var(--bg);font-size:14px;cursor:pointer}
.plchip input:checked+span{background:var(--ink);color:var(--card);border-color:var(--ink)}
.plchip input:focus-visible+span{outline:2px solid var(--acc);outline-offset:2px}
.plprog{border:1px solid var(--line);border-radius:10px;padding:12px 14px;background:var(--bg);margin:6px 0 10px}
.plweek{display:flex;flex-wrap:wrap;gap:12px 24px;align-items:center;justify-content:space-between}
.plbig{font:700 32px/1.1 Inter,system-ui,sans-serif;margin:0}.plbig span{font:400 14px/1.3 Inter,system-ui,sans-serif;color:var(--mute);margin-left:6px}
.plmeter{height:8px;border-radius:4px;background:var(--line);overflow:hidden;margin:8px 0 6px;max-width:300px}.plmeter i{display:block;height:100%;background:var(--acc)}
.pldays{display:flex;gap:4px;list-style:none;padding:0;margin:0}
.pldays li{width:36px;text-align:center;font-size:12px;color:var(--mute)}.pldays b{display:block;font-weight:500}
.pldays span{display:flex;align-items:center;justify-content:center;height:32px;border-radius:6px;border:1px solid var(--line);margin-top:2px;font-size:12px}
.pldays li.on span{background:var(--acc);color:var(--acc-ink);border-color:var(--acc);font-weight:600}.pldays li.now b{color:var(--ink);font-weight:700}
.plbars{display:flex;gap:6px;align-items:flex-end;height:120px;margin:4px 0 2px}
.plbar{flex:1 1 0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;font-size:11px;color:var(--mute)}
.plbar i{display:block;width:100%;max-width:40px;background:var(--line);border-radius:4px 4px 0 0;min-height:2px}
.plbar.met i{background:var(--acc)}.plbar.now .pll{color:var(--ink);font-weight:700}.plbar .pll{margin-top:4px}
.plcols{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:4px 24px}
.plrow{display:grid;grid-template-columns:minmax(0,12em) minmax(0,1fr) 3em;gap:8px;align-items:center;font-size:13px;margin:4px 0}
.plrow i{display:block;height:8px;background:var(--acc);border-radius:4px}.plrow span:last-child{color:var(--mute);text-align:end}
.pltips{border-left:3px solid var(--acc);padding:2px 12px;margin:12px 0}.pltips ul{margin:4px 0 6px;padding-left:18px}.pltips li{margin:3px 0}
.pltarget{max-width:16em;margin:8px 0}
.pllist{list-style:none;padding:0;margin:0}.pllist>li{border-top:1px solid var(--line);padding:10px 0}.pllist p{margin:4px 0}.pllist .fb{color:var(--acc)}
.pllist .small{margin:2px 0}
.pllink{background:none;border:0;padding:0;min-height:0;color:var(--acc);text-decoration:underline;font:inherit;cursor:pointer}
</style>`);
