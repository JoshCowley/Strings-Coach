/* ===================== Weekly practice plan (Dec 2026) =====================
   A student picks an instrument, a level, how many days a week and how long a day. The plan fills each practice day with a
   warm-up, scales, a technique study and their piece, drawn from the coach's own Learning path for that instrument and level
   (so every item can be opened and played here). Pieces come from the student's own piece list for that level; the plan never
   names repertoire of its own. Levels follow the Learning path: a general sequence, not an official exam syllabus.
   Kept in this browser like the rest of Practice. Self-contained: it adds a "Weekly plan" section to the Practice tab. */
const PLN_DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const PLN_ON={3:[0,2,4],4:[0,1,3,5],5:[0,1,2,4,5],6:[0,1,2,3,4,5],7:[0,1,2,3,4,5,6]};
const PLN_MIN=[15,20,30,45,60];
const planGet=()=>store.get('sc-plan',null),planSet=p=>store.set('sc-plan',p);
const planInsts=()=>Object.values(INST).filter(x=>PATHS[x.id]);
function planWeekNo(p){const w=Math.round((Date.parse(mondayOf())-Date.parse(p.start))/6048e5);return Math.max(0,w||0)}
function planDayDate(p,d){const x=new Date(mondayOf()+'T12:00:00');x.setDate(x.getDate()+d);return x}
/* the items of one practice day: [{part,name,min,kind,ref}] */
function planDay(p,d){
 const on=PLN_ON[p.days]||PLN_ON[5],k=on.indexOf(d);if(k<0)return null;
 const L=(PATHS[p.inst]||{})[p.grade]||[],w=planWeekNo(p),seq=w*on.length+k;
 const pick=(sec)=>L.map((st,i)=>({st,i})).filter(x=>sec.includes(x.st.sec));
 const W=pick(['bow']),SCL=pick(['scale']),TEC=pick(['tech','etude']);
 const M=+p.min||30,short=M<=15,I=[],ref=x=>({g:p.grade,i:x.i});
 const it=(part,x,min,kind,name)=>I.push({part,name:name||stTitle(x.st),min,kind,ref:x?ref(x):null});
 let warm,scl,tec,ref5;
 if(short){warm=3;ref5=2;scl=k%2?0:5;tec=k%2?5:0}
 else{warm=Math.max(3,Math.round(M*.15));ref5=M>=30?5:3;scl=Math.round(M*.2);tec=Math.round(M*.2)}
 if(W.length)it('Warm-up',W[seq%W.length],warm,'technique');
 else it('Warm-up',null,warm,'tune',(INST[p.inst]&&INST[p.inst].bowed)?'open strings with long, straight bows':'slow, even strokes on the open strings');
 if(scl&&SCL.length){const n=M<=20?1:M<=45?2:3,days=short?Math.ceil(on.length/2):on.length,sk=short?Math.floor(k/2):k,base=(w*days+sk)*n,
   use=[...new Set(Array.from({length:Math.min(n,SCL.length)},(_,j)=>(base+j)%SCL.length))].map(j=>SCL[j]),each=Math.max(2,Math.round(scl/use.length));
  use.forEach((x,j)=>it('Scales',x,j===use.length-1?Math.max(2,scl-each*(use.length-1)):each,'scales'))}
 else if(scl)it('Scales',null,scl,'scales','the scales your teacher has set');
 if(tec&&TEC.length)it('Technique',TEC[seq%TEC.length],tec,'technique');
 else if(tec)it('Technique',null,tec,'technique','one item from your Technique checklist');
 const R=store.get('sc-rep-'+p.inst,{}),P=(R[p.grade]||[]).filter(x=>!x.done);
 const used=I.reduce((a,x)=>a+x.min,0)+ref5;
 I.push({part:'Piece',name:(P.length?P[seq%P.length].t:'your current piece')+' (marked play-through, then fix the flagged spots)',min:Math.max(5,M-used),kind:'piece',ref:null});
 I.push({part:'Reflect',name:'write your session notes',min:ref5,kind:'notes',ref:null});
 return I}
function planToday(p){return planDay(p,(new Date().getDay()+6)%7)}
/* today's practice day becomes the routine; "by: plan" lets a student's or teacher's own change win from then on */
function planApply(p,quiet){const I=planToday(p);if(!I){if(!quiet)msg('Today is a rest day in your plan, so the routine stays as it is.');return false}
 store.set('sc-routine',{steps:I.map(x=>({id:uid(),name:(n=>n.length>80?n.slice(0,79)+'…':n)(x.part+': '+x.name),min:x.min,kind:x.kind,by:'plan'})),by:'plan',planDate:today()});
 if(typeof ribbonRoutine==='function')ribbonRoutine();if(!quiet)msg('Today’s plan is now your routine.');return true}
function planSync(){const p=planGet(),R=store.get('sc-routine',null),s=sess();
 if(!p||!p.follow||isT()||(s&&!s.done)||(R&&R.by!=='plan'&&R.by!=='standard')||(R&&R.planDate===today()))return;planApply(p,true)}
function planLabel(p){return `${INST[p.inst]?INST[p.inst].name:p.inst}, ${GRADES[p.grade]?GRADES[p.grade].n:p.grade}, ${p.days} days a week, ${p.min} min a day`}
function pPlan(P){const p=planGet(),d0=p||{inst:inst.id,grade:PATH.grade||'prelim',days:5,min:30},td=(new Date().getDay()+6)%7;
 const sel=(id,lab,opts,v)=>`<label class="fld"><span>${lab}</span><select data-plf="${id}">${opts.map(([k,n])=>`<option value="${esc(k)}"${String(k)===String(v)?' selected':''}>${esc(n)}</option>`).join('')}</select></label>`;
 let h=`<p class="eyebrow">Weekly plan</p><h2>${p?'Your practice plan':'Build a practice plan'}</h2>
 <p class="small">Choose your instrument and level. The plan fills each practice day with a warm-up, scales, a technique study and your piece, using the steps in the Learning path, so you can open each one and play it here.</p>
 <form class="bar plform" data-f="plan">${sel('inst','Instrument',planInsts().map(x=>[x.id,x.name]),d0.inst)}${sel('grade','Level',GRADE_KEYS.map(g=>[g,GRADES[g].n]),d0.grade)}
 ${sel('days','Days a week',[3,4,5,6,7].map(n=>[n,n+' days']),d0.days)}${sel('min','Minutes a day',PLN_MIN.map(n=>[n,n+' min']),d0.min)}
 <button type="submit" class="${p?'':'primary'}">${p?'Rebuild the plan':'Build my plan'}</button></form>
 <p class="small">Levels follow the coach’s Learning path: a general Preliminary to Grade 6 sequence, not an official exam syllabus. Ask your teacher which level to use.</p>`;
 if(p){const w=planWeekNo(p),info=(GINFO[p.inst]||{})[p.grade]||{focus:[]},R=store.get('sc-rep-'+p.inst,{}),nP=(R[p.grade]||[]).filter(x=>!x.done).length,on=PLN_ON[p.days]||PLN_ON[5];
  h+=`<h3>Week ${w+1} · from ${esc(mondayOf())} <span class="small">· ${esc(planLabel(p))}${p.by&&p.by!=='student'?' · set by the '+esc(p.by):''}</span></h3>`;
  if(p.inst!==inst.id)h+=`<p class="pnext">This plan is for ${esc(INST[p.inst].name.toLowerCase())}, and the coach is showing ${esc(inst.name.toLowerCase())}. <button type="button" data-pl="inst">Switch to ${esc(INST[p.inst].name.toLowerCase())}</button></p>`;
  if(info.focus&&info.focus.length)h+=`<details class="plfocus"><summary>Technique at ${esc(GRADES[p.grade].n)}</summary><ul>${info.focus.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></details>`;
  if(!nP)h+=`<p class="small">No pieces in your list for ${esc(GRADES[p.grade].n)} yet. Add the pieces your teacher chose to the repertoire checklist (Open music → Learning path → Repertoire checklist for this grade), and the plan will rotate them through the week.</p>`;
  h+=`<div class="plweek">${PLN_DAYS.map((dn,d)=>{const I=planDay(p,d),dt=planDayDate(p,d).toLocaleDateString(undefined,{day:'numeric',month:'short'}),isTd=d===td,nxt=on.find(x=>x>=td);
   if(!I)return `<div class="plday rest${isTd?' today':''}"><div class="plh"><b>${dn}</b> <span class="small">${esc(dt)}${isTd?' · today':''} · rest day</span></div></div>`;
   const tot=I.reduce((a,x)=>a+x.min,0);
   return `<details class="plday${isTd?' today':''}"${d===nxt?' open':''}><summary class="plh"><b>${dn}</b> <span class="small">${esc(dt)}${isTd?' · today':''}${!isTd&&d===nxt?' · next':''} · ${tot} min</span></summary>
   <ol class="plsteps">${I.map(x=>`<li><span><b>${esc(x.part)}:</b> ${esc(x.name)} <span class="small">${x.min} min</span></span>${x.ref?`<button type="button" data-pl="open" data-g="${esc(x.ref.g)}" data-i="${x.ref.i}" data-inst="${esc(p.inst)}" aria-label="Open ${esc(x.name)}">Open</button>`:''}</li>`).join('')}</ol></details>`}).join('')}</div>`;
  h+=`<div class="bar"><button type="button" class="primary" data-pl="apply">${planToday(p)?'Use today’s session as my routine':'Today is a rest day'}</button>
  <label class="chk"><input type="checkbox" data-plf="follow"${p.follow?' checked':''}> Update my routine from the plan each day</label>
  <button type="button" data-pl="goals">Add this week’s plan to my goals</button>${isT()?'<button type="button" data-pl="exp">Export plan file for students</button>':''}<button type="button" data-pl="del">Remove the plan</button></div>
  <p class="small">The plan moves on through the scales and studies each week. If you or your teacher change the routine by hand, the plan stops replacing it until you press “Use today’s session”.${isT()?' Students import the plan file in Takes &amp; compare → Import.':''}</p>`}
 P.innerHTML=h}
/* the Practice tab gets a "Weekly plan" section after Today */
{const e=Object.entries(PSUB);for(const k in PSUB)delete PSUB[k];e.forEach(([k,v])=>{PSUB[k]=v;if(k==='today')PSUB.plan='Weekly plan'});if(!PSUB.plan)PSUB.plan='Weekly plan'}
const planDrawPractice0=drawPractice;
drawPractice=function(B){planSync();
 if((CP.sub||'today')!=='plan'){planDrawPractice0(B);const p=planGet(),b=$('pbody');
  if(p&&b&&(CP.sub||'today')==='today'){const I=planToday(p);b.insertAdjacentHTML('afterbegin',`<p class="small plnote">Weekly plan: ${esc(planLabel(p))}. ${I?(store.get('sc-routine',{}).by==='plan'?'Today’s routine comes from the plan.':'Your routine has been changed by hand, so the plan isn’t replacing it.'):'Today is a rest day in your plan.'} <button type="button" data-ps="plan">See the week</button></p>`)}return}
 B.innerHTML=`<div class="cpin"><div class="seg psub" role="group" aria-label="Practice sections">${Object.entries(PSUB).map(([k,v])=>`<button type="button" data-ps="${k}" aria-pressed="${k==='plan'}">${v}</button>`).join('')}</div><div id="pbody"></div></div>`;
 pPlan($('pbody'))};
function planOpen(id,g,i){const b=document.querySelector(`[data-inst="${id}"]`);if(inst.id!==id&&b)b.click();if(!PATHS[inst.id]||!PATHS[inst.id][g]||!PATHS[inst.id][g][i])return;
 closePanel();PATH.grade=g;loadStep(g,i);if(typeof learnDone==='function')learnDone()}
$('cpanel').addEventListener('submit',e=>{if(e.target.dataset.f!=='plan')return;e.preventDefault();const f=e.target,v=k=>f.querySelector(`[data-plf="${k}"]`).value,old=planGet();
 const p={inst:v('inst'),grade:v('grade'),days:+v('days'),min:+v('min'),start:old&&old.inst===v('inst')&&old.grade===v('grade')?old.start:mondayOf(),follow:old?!!old.follow:true,by:roleOf()};
 planSet(p);if(p.follow&&!isT())planApply(p,true);msg(old?'Plan rebuilt.':'Your plan is ready.'+(p.follow&&!isT()&&planToday(p)?' Today’s session is now your routine.':''));drawPanel()});
$('cpanel').addEventListener('click',e=>{const b=e.target.closest('[data-pl]');if(!b)return;const d=b.dataset,p=planGet();if(!p)return;
 switch(d.pl){
  case 'open':planOpen(d.inst,d.g,+d.i);break;
  case 'inst':{const x=document.querySelector(`[data-inst="${p.inst}"]`);if(x)x.click();drawPanel();break}
  case 'apply':planApply(p);drawPanel();break;
  case 'goals':{const G=goals(),wk=mondayOf(),on=PLN_ON[p.days]||PLN_ON[5],sc=[...new Set(on.flatMap(dd=>(planDay(p,dd)||[]).filter(x=>x.part==='Scales'&&x.ref).map(x=>x.name)))],
    add=[`Practise ${p.days} days this week, ${p.min} minutes a day`,sc.length?(()=>{let t='Scales this week: ',k=0;for(;k<sc.length;k++){const nx=t+(k?'; ':'')+sc[k];if(nx.length>118)break;t=nx}return k<sc.length?t+` and ${sc.length-k} more`:t})():''].filter(Boolean);let n=0;
   add.forEach(t=>{if(!G.weekly.some(g=>g.week===wk&&g.text===t)){G.weekly.push({id:uid(),week:wk,text:t,done:false,by:roleOf()});n++}});store.set('sc-goals',G);msg(n?'Added to this week’s goals.':'Those goals are already there.');break}
  case 'exp':download('strings-coach-plan.json',JSON.stringify({kind:'sc-plan',v:1,plan:Object.assign({},p,{by:'teacher'})}));msg('Plan file ready to send to students.');break;
  case 'del':if(b.dataset.armed){store.set('sc-plan',null);const R=store.get('sc-routine',null);if(R&&R.by==='plan')store.set('sc-routine',{steps:STD_ROUTINE(),by:'standard'});ribbonRoutine();msg('Plan removed.');drawPanel()}
   else{b.dataset.armed=1;b.textContent='Remove it?';setTimeout(()=>{if(b.isConnected){delete b.dataset.armed;b.textContent='Remove the plan'}},4000)}break}});
$('cpanel').addEventListener('change',e=>{if(e.target.dataset.plf!=='follow')return;const p=planGet();if(!p)return;p.follow=e.target.checked;planSet(p);if(p.follow){const R=store.get('sc-routine',null);if(!R||R.by==='plan'||R.by==='standard')planApply(p,true)}});
/* a plan file from the teacher */
const planImport0=importPractice;
importPractice=function(j){if(j&&j.kind==='sc-plan'&&j.plan&&PATHS[j.plan.inst]&&GRADES[j.plan.grade]){const q=j.plan,p={inst:q.inst,grade:q.grade,days:PLN_ON[+q.days]?+q.days:5,min:PLN_MIN.includes(+q.min)?+q.min:30,start:mondayOf(),follow:true,by:'teacher'};
  planSet(p);if(!isT())planApply(p,true);msg('Weekly plan imported from the teacher.');CP.tab='practice';CP.sub='plan';return true}return planImport0(j)};
/* the plan shows in the summary for the teacher */
const planSummary0=summaryText;
summaryText=function(days){const t=planSummary0(days),p=planGet();if(!p)return t;const L=t.split('\n');L.splice(Math.max(3,L.length-2),0,'',`Weekly plan: ${planLabel(p)}${p.by&&p.by!=='student'?' (set by the '+p.by+')':''}.`);return L.join('\n')};
fnAdd({id:'plan',cat:'Practice',label:'Weekly practice plan',kind:'act',node:null,act:()=>openPanel('practice','plan'),rib:null});
document.head.insertAdjacentHTML('beforeend',`<style>
.plweek{display:flex;flex-direction:column;gap:6px;margin:10px 0}
.plday{border:1px solid var(--line);border-radius:8px;padding:6px 10px;background:var(--bg)}
.plday.today{border-color:var(--acc);box-shadow:inset 3px 0 0 var(--acc)}
.plday.rest{opacity:.75}
.plh{cursor:pointer;padding:4px 0}.plday.rest .plh{cursor:default}
.plsteps{padding-left:20px;margin:6px 0}.plsteps li{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:5px 0;border-bottom:1px solid var(--line)}
.plsteps li:last-child{border-bottom:0}.plsteps button{min-height:36px;flex:none}
.plform{margin:8px 0}.plfocus{margin:8px 0}.plfocus ul{margin:6px 0;padding-left:20px}
.plnote{margin:4px 0 8px;max-width:none}.plnote button{min-height:32px;margin-left:6px}
</style>`);
planSync();
