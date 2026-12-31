/* ===================== Phrase shaping coach (creative round 16) =====================
   Round 19: it opens on the whole piece (every phrase's shape, the piece's peak, the contrast between phrases), and each phrase opens to the coaching below.
   After a marked take, the coach picks one phrase (the coach's own phrase finder: long notes, rests and bar groups), shows the shape it asks
   for (grow towards its high point, relax after) beside the loudness the take had, and says in musical words what to change. The student can
   hear the shape (a simple synth playing the phrase with that rise and fall), then play the phrase again: the microphone follows the loudness,
   each note gets its share of the time (by written length, so any tempo works), and the coach says whether the phrase now leans on its high
   point and whether the ending relaxed. Nothing is recorded. localStorage sc-phrase {tries, shaped} counts only. window.SCPhrase. */
(()=>{ /* its own function scope: in a plain block, function declarations also land on window (sloppy mode), and overwrote page functions such as spell and micOn */
const PH$=id=>document.getElementById(id),PHE=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const PHK='sc-phrase';const PS=(()=>{try{return Object.assign({tries:0,shaped:0},JSON.parse(localStorage.getItem(PHK)||'{}'))}catch(_){return{tries:0,shaped:0}}})();
const phSave=()=>{try{localStorage.setItem(PHK,JSON.stringify({tries:PS.tries,shaped:PS.shaped}))}catch(_){}};
const PEAK=1.5,ENDDB=2;
const ccDone=detail=>{try{document.dispatchEvent(new CustomEvent('sc-coach-done',{detail}))}catch(_){}};
const P={t:null,c:null,list:[],k:0,view:'all',att:null,on:false,tm:0,fr:[],t0:0,lastOn:0,msg:'',mode:'phrase',cAtt:null,hk:null,hAtt:null,lvK:null,lvRes:{},pre:[]};
const MIC={on:false,stream:null,ctx:null,an:null,tb:null,msg:''};
const famOf=c=>{try{if(c&&(c.wind!=null||c.bowed!=null))return c.wind?'wind':c.bowed?'bowed':'plucked';return inst.wind?'wind':inst.bowed?'bowed':'plucked'}catch(_){return'bowed'}};
const meanA=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length);
/* phrases of the take that the coach could judge (enough notes with a level) */
function load(){const L=window.__scFBTake;P.t=L&&L.t||null;P.c=L&&L.c||null;P.list=[];P.k=0;P.att=null;P.msg='';P.cAtt=null;P.hk=null;P.hAtt=null;P.lvK=null;P.lvRes={};
 if(!P.t||!P.t.ana||!P.t.fg||typeof CoachFB==='undefined'||!CoachFB.phrases)return;
 try{P.list=CoachFB.phrases(P.t,P.t.ana,P.t.fg).filter(p=>p.ok)}catch(_){P.list=[]}
 const k=P.list.findIndex(p=>!p.shaped);P.k=k>=0?k:Math.max(0,P.list.findIndex(p=>p.bump));P.view=P.list.length>=2?'all':'one'}
function cur(){return P.list[P.k]||null}
/* ---- the whole piece (round 19): every phrase's shape, the piece's peak, and the contrast between phrases ---- */
function stat(j){const p=P.list[j],idx=notesOf(p),tk=takeLevels(idx),ok=!tk.some(x=>x==null),v=ok?judge(p,idx,tk):null;
 const top=P.t.fg[p.top],topM=top&&top.ms?top.ms[top.ms.length-1]:null;
 return{j,p,idx,tk,v,kind:!v?'unknown':v.shaped&&!v.bump?'shaped':v.shaped?'bump':v.bump?'flatbump':'flat',peak:ok?Math.max(...tk):null,mean:ok?meanA(tk):null,topM}}
const KINDW={shaped:'✓ grew to its high point and relaxed',bump:'grew to its high point, but the ending bumped',flat:'didn’t lean on its high point',flatbump:'didn’t lean on its high point, and the ending bumped',unknown:'too few clear notes to judge'};
function piece(){const S=P.list.map((_,j)=>stat(j)),J=S.filter(x=>x.v);if(!J.length)return{S,lines:[]};
 const nm=x=>`phrase ${x.j+1}`,list=a=>a.length<=1?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
 const sh=J.filter(x=>x.kind==='shaped'),fl=J.filter(x=>x.kind==='flat'||x.kind==='flatbump'),bu=J.filter(x=>x.kind==='bump'||x.kind==='flatbump');
 const lines=[];lines.push(sh.length===J.length?`Every phrase grew to its high point and relaxed after: ${J.length} of ${J.length}.`:`${sh.length} of ${J.length} phrases grew to their high point and relaxed after.`);
 if(fl.length)lines.push(`${cap(list(fl.map(nm)))} ${fl.length===1?'stayed':'stayed'} level, without leaning on ${fl.length===1?'its':'their'} high point.`);
 if(bu.length)lines.push(`${cap(list(bu.map(nm)))} ended with a bump: the last note was louder than the notes before it.`);
 /* the piece's own peak: the phrase whose high point is the highest note (the later one on a tie) */
 let pk=null;J.forEach(x=>{if(x.topM!=null&&(!pk||x.topM>=pk.topM))pk=x});const loud=J.reduce((a,x)=>x.peak>a.peak?x:a,J[0]);
 let what='the piece’s highest note',cb=null;try{const W=writtenPlan();if(W&&W.climax!=null){const x=J.find(x=>x.p.start<=W.climax&&W.climax<=x.p.end);if(x){pk=x;what=`the written climax (${W.climaxW})`;cb=barOf(W.climax)}}}catch(_){}
 if(pk&&J.length>=3){const b=cb!=null?cb:barOf(pk.p.top);if(loud.j===pk.j)lines.push(`Your loudest phrase was ${nm(pk)}, which holds ${what}${b!=null?` (bar ${b})`:''}: the climax of the piece came through.`);
  else if(loud.peak-pk.peak>=1.5)lines.push(`Your loudest phrase was ${nm(loud)}, but ${what} comes in ${nm(pk)}${b!=null?` (bar ${b})`:''}. Keep something in reserve so that phrase can be the climax.`)}
 if(J.length>=3){const span=Math.max(...J.map(x=>x.mean))-Math.min(...J.map(x=>x.mean));if(span<3)lines.push('The phrases all sat at about the same level, so the piece stayed at one dynamic. Let the quieter phrases be really quiet and the big ones grow.')}
 return{S,lines,pk:pk?pk.j:null}}
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
function spark(x){const W=120,H=34,tg=target(x.p,x.idx),n=x.idx.length,X=j=>4+j/Math.max(1,n-1)*(W-8),Y=v=>H-4-v*(H-8);
 const pl=(vals,cls,dash)=>`<polyline class="${cls}" points="${vals.map((v,j)=>`${X(j).toFixed(1)},${Y(v).toFixed(1)}`).join(' ')}" fill="none"${dash?' stroke-dasharray="4 3"':''}/>`;
 return`<svg class="phspark" viewBox="0 0 ${W} ${H}" aria-hidden="true">${pl(tg,'phtg',true)}${x.v?pl(norm(x.tk,x.lo,x.hi),'phtk'):''}</svg>`}
/* ---- dynamics and climax (round 26): the written p, f and hairpins against the take's loudness ---- */
const SKf=()=>{try{return window.SCStrict?SCStrict.k():1}catch(_){return 1}};
const LVN=['ppp','pp','p','mp','mf','f','ff','fff'],LVI={ppp:0,pp:1,p:2,mp:3,mf:4,f:5,ff:6,fff:7,fp:2};
/* the written plan for the take's piece: a level per note (marks, with hairpins sloping between them) and the climax */
function writtenPlan(){const t=P.t;if(!t||!t.fg)return null;let marks=null,qOf=null;
 try{if(t.piece===pieceKey()&&song&&song.parts&&events&&events.length===t.fg.length){const pt=song.parts[+$('part').value||0];marks=(pt&&pt.dyn)||[];qOf=i=>events[i]?events[i].q:0}}catch(_){}
 if(!marks)return{none:'other'};
 const lv=marks.filter(m=>m.k==='dyn'&&LVI[m.v]!=null).sort((a,b)=>a.q-b.q),wd=marks.filter(m=>m.k==='wedge'&&m.q1!=null).sort((a,b)=>a.q-b.q);
 if(!lv.length&&!wd.length)return{none:'marks'};
 const n=t.fg.length,L=new Array(n).fill(null),base=q=>{let v=lv.length?LVI[lv[0].v]:4;for(const m of lv)if(m.q<=q+1e-6)v=LVI[m.v];return v};
 for(let i=0;i<n;i++){if(!t.fg[i]||!t.fg[i].ms||!t.fg[i].ms.length)continue;const q=qOf(i);let v=base(q);
  for(const h of wd)if(q>=h.q-1e-6&&q<=h.q1+1e-6){const b0=base(h.q),nx=lv.find(m=>m.q>h.q1-1e-6&&m.q<=h.q1+4),end=nx?LVI[nx.v]:b0+(h.v==='cresc'?1:-1),fr=h.q1>h.q?(q-h.q)/(h.q1-h.q):1;v=b0+(end-b0)*Math.max(0,Math.min(1,fr))}
  L[i]=v}
 const vals=L.filter(v=>v!=null);if(!vals.length)return{none:'marks'};const mx=Math.max(...vals),mn=Math.min(...vals);
 if(mx-mn<.5)return{flat:true,L,lvl:LVN[Math.round(mx)]||'',lv,wd,qOf};
 /* the climax: the loudest written stretch (the one the music climbs into most, the later on a tie), at its highest note */
 const runs=[];let r=null;for(let i=0;i<n;i++){if(L[i]!=null&&L[i]>=mx-.01){if(!r){r={a:i,b:i};runs.push(r)}else r.b=i}else if(L[i]!=null)r=null}
 const rise=x=>{let lo=L[x.a];for(let k=Math.max(0,x.a-6);k<x.a;k++)if(L[k]!=null)lo=Math.min(lo,L[k]);return L[x.a]-lo};
 const best=runs.reduce((a,x)=>!a||rise(x)>rise(a)+.01||(Math.abs(rise(x)-rise(a))<=.01&&x.a>a.a)?x:a,null);
 let cl=best.a;for(let i=best.a;i<=best.b;i++){const m=t.fg[i]&&t.fg[i].ms?Math.max(...t.fg[i].ms):null,c=t.fg[cl]&&t.fg[cl].ms?Math.max(...t.fg[cl].ms):null;if(m!=null&&(c==null||m>c))cl=i}
 return{L,lv,wd,qOf,climax:cl,run:best,climaxW:LVN[Math.round(mx)]||'',mx,mn}}
function dynReport(){const t=P.t,W=writtenPlan(),out={W,lines:[],ok:[],todo:[]};if(!t||!t.ana||!W||W.none||W.flat)return out;
 const db=i=>{const x=t.ana.notes[i];return x&&!x.silent&&x.db!=null?x.db:null},bars={};
 t.fg.forEach((f,i)=>{const v=db(i),b=barOf(i);if(v==null||b==null)return;(bars[b]=bars[b]||[]).push(v)});
 const bm=Object.keys(bars).map(b=>({b:+b,m:meanA(bars[b]),n:bars[b].length})),cb=barOf(W.climax),all=bm.map(x=>x.m),avg=meanA(all);
 const C=bm.find(x=>x.b===cb),loud=bm.reduce((a,x)=>!a||x.m>a.m?x:a,null);out.cb=cb;out.lb=loud&&loud.b;
 out.lines.push(`The written climax is the ${W.climaxW} in bar ${cb}${nameOf(W.climax)?`, on the ${nameOf(W.climax)}`:''}.`);
 if(C&&loud){const others=bm.filter(x=>x.b!==cb).map(x=>x.m),mo=others.length?Math.max(...others):-99;
  if(C.m>=mo-.5&&C.m>=avg+1.5){out.ok.push(`Your loudest bar was bar ${cb}: the climax came through.`);out.climaxOk=true}
  else if(loud.b!==cb){const lvlAt=(()=>{const i=t.fg.findIndex((f,j)=>barOf(j)===loud.b&&W.L[j]!=null);return i>=0?LVN[Math.round(W.L[i])]:''})();
   out.todo.push(`Your loudest bar was bar ${loud.b}${lvlAt?` (marked ${lvlAt})`:''}, and the climax in bar ${cb} was ${Math.max(1,Math.round(loud.m-C.m))} dB softer. Keep something in reserve before it, so bar ${cb} can be the biggest moment.`)}
  else out.todo.push(`Bar ${cb} was your loudest, but only just: make the climax stand out further from the music around it.`)}
 /* the ladder of written levels: each level should sit above the one below */
 const grp={};t.fg.forEach((f,i)=>{const v=db(i);if(v==null||W.L[i]==null||Math.abs(W.L[i]-Math.round(W.L[i]))>.01)return;const k=Math.round(W.L[i]);(grp[k]=grp[k]||[]).push(v)});
 const steps=Object.keys(grp).map(Number).filter(k=>grp[k].length>=2).sort((a,b)=>a-b).map(k=>({k,m:meanA(grp[k])}));
 if(steps.length>=2){const same=[];for(let j=1;j<steps.length;j++)if(steps[j].m-steps[j-1].m<1.5)same.push([steps[j-1],steps[j]]);
  if(!same.length)out.ok.push(`Your ${steps.map(x=>LVN[x.k]).join(', ').replace(/, ([^,]*)$/,' and $1')} were ${steps.length} clear steps of loudness.`);
  else same.forEach(([a,b])=>out.todo.push(`Your ${LVN[a.k]} and ${LVN[b.k]} sounded about the same${b.m<a.m?' (the louder mark was even a little softer)':''}: make the ${LVN[b.k]} clearly bigger than the ${LVN[a.k]}.`))}
 out.steps=steps;
 /* hairpins: the take's own check (ToneCheck.dynamics) */
 (t.dyn||[]).filter(d=>d.k==='cresc'||d.k==='dim').forEach(d=>{const b=barOf(d.i),w=d.k==='cresc'?'crescendo':'diminuendo';if(d.ok)out.ok.push(`The ${w} in bar ${b} ${d.k==='cresc'?'grew':'faded'}.`);else out.todo.push(`The ${w} in bar ${b} stayed level: spread the change over the whole hairpin.`)});
 out.tip=famOf(P.c)==='bowed'?'For a bigger climax: more bow, more weight and the bow nearer the bridge; save bow in the bars before it.':famOf(P.c)==='wind'?'For a bigger climax: more air, supported from the body, with the same open sound; take a good breath before the run-up.':'For a bigger climax: pluck firmer and nearer the bridge; play the bars before it lighter so it has room to grow.';
 return out}
function dynChart(W){const t=P.t,n=t.fg.length,Wd=560,H=170,w=t.fg.map(f=>f?Math.max(.05,f.d||.5):.05),T=w.reduce((a,b)=>a+b,0);let acc=0;const xs=w.map(x=>{const c=(acc+x/2)/T;acc+=x;return 30+c*(Wd-48)});
 const Y=v=>H-26-v*(H-62),lv=i=>W.L[i]==null?null:(W.L[i]-W.mn)/Math.max(1,W.mx-W.mn),dbs=t.fg.map((_,i)=>{const x=t.ana&&t.ana.notes[i];return x&&!x.silent&&x.db!=null?x.db:null});
 const known=dbs.filter(v=>v!=null),tk=known.length?(()=>{const lo=Math.min(...known),hi=Math.max(...known),r=Math.max(6,hi-lo),b=lo-(r-(hi-lo))/2;return dbs.map(v=>v==null?null:Math.max(0,Math.min(1,(v-b)/r)))})():dbs;
 const line=(vals,cls,dash)=>{let d='',pen=false;vals.forEach((v,j)=>{if(v==null){pen=false;return}d+=`${pen?'L':'M'}${xs[j].toFixed(1)} ${Y(v).toFixed(1)}`;pen=true});return d?`<path class="${cls}" d="${d}" fill="none"${dash?' stroke-dasharray="6 5"':''}/>`:''};
 let marks='';W.lv.forEach(m=>{const i=t.fg.findIndex((f,j)=>f&&W.qOf(j)>=m.q-1e-6);if(i>=0)marks+=`<text x="${xs[i].toFixed(1)}" y="14" class="phdyn" text-anchor="middle">${PHE(m.v)}</text>`});
 let bl='';let pb=null;t.fg.forEach((f,i)=>{const b=barOf(i);if(b!=null&&b!==pb&&(pb==null||b%2===1||n<40)){bl+=`<text x="${xs[i].toFixed(1)}" y="${H-8}" class="phnm" text-anchor="middle">${b}</text>`}pb=b});
 const ci=W.climax;
 return`<svg class="phsvg" viewBox="0 0 ${Wd} ${H}" role="img" aria-label="Written dynamics and your take’s loudness, note by note"><line x1="30" y1="${H-26}" x2="${Wd-18}" y2="${H-26}" class="phax"/>${marks}${line(t.fg.map((_,i)=>lv(i)),'phtg',true)}${line(tk,'phtk')}
 <text x="${xs[ci].toFixed(1)}" y="${(Y(lv(ci))-8).toFixed(1)}" class="phstar" text-anchor="middle">★</text>${bl}</svg>
 <p class="phkey small"><span class="kd tg"></span>the written dynamics <span class="kd tk"></span>your take ★ the climax · numbers along the bottom are bars</p>`}
function dynView(B){const t=P.t;const head=P.list.length>=2?tabs():`<div class="phtabs"><button type="button" data-ph="all">← Back to the phrase</button></div>`;
 if(!t){B.innerHTML=`${head}<p class="jmlead">Play a Marked play-through of a piece first.</p>`;return}
 const R=dynReport(),W=R.W;
 if(!W||W.none==='other'){B.innerHTML=`${head}<p class="jmlead">Open ${PHE(t.title||'this piece')} in the coach to compare this take with its written dynamics.</p>`;return}
 if(W.none==='marks'){B.innerHTML=`${head}<p class="jmlead">This piece has no written dynamics, so there’s no written climax to follow. The Phrases view shapes each phrase to its high point instead.</p>`;return}
 if(W.flat){B.innerHTML=`${head}<p class="jmlead">The whole piece is marked ${PHE(W.lvl)}, with no hairpins, so there’s no written climax. Keep one steady ${PHE(W.lvl)}, and let each phrase lean on its high point.</p>`;return}
 if(!t.ana){B.innerHTML=`${head}<p>${PHE(R.lines[0]||'')}</p><p class="jmlead">This take has no recording, so the coach can’t hear its loudness. Turn on recording for Marked play-through and play it again.</p>`;return}
 B.innerHTML=`${head}<p class="small">From your take of ${PHE((t.title||'').slice(0,60))}.</p>${dynChart(W)}
 <p class="phplan">${PHE(R.lines[0])}</p>
 ${R.ok.length?`<ul class="phok">${R.ok.map(x=>`<li>✓ ${PHE(x)}</li>`).join('')}</ul>`:''}${R.todo.length?`<ul class="phtodo">${R.todo.map(x=>`<li>${PHE(x)}</li>`).join('')}</ul>`:''}
 ${R.todo.length?`<p><b>Try this:</b> ${PHE(R.tip)}</p>`:''}
 <div class="cxact"><button type="button" class="primary" data-ph="cb:${R.cb}">Practise the climax phrase</button>${famOf(P.c)==='bowed'&&window.SCBowMirror?'<button type="button" data-fbtool="bm:contact">Contact point game</button>':''}<button type="button" data-guide="phrasing">Phrasing guide</button></div>
 ${climaxHtml(W)}
 ${hairpinHtml(W)}
 ${levelsHtml(W)}
 <details class="jmdet"><summary>How it compares</summary><p class="small">The coach reads the dynamics and hairpins written in the part, finds the loudest written stretch (the one the music climbs into most), and places the climax on its highest note. It then compares the average loudness of each bar in your take, and the loudness of each written level. Loudness is relative to the rest of your take, so the microphone’s distance doesn’t matter. Nothing is recorded.</p></details>`}
/* ---- hear and try the climax (round 27): the run-up (two bars before the climax bar to its end) ---- */
function runup(W){const t=P.t,cb=barOf(W.climax);if(cb==null)return null;const ok=i=>t.fg[i]&&t.fg[i].ms&&t.fg[i].ms.length&&W.L[i]!=null;
 let a=-1,b=-1;for(let i=0;i<t.fg.length;i++){const bi=barOf(i);if(!ok(i)||bi==null)continue;if(bi>=cb-2&&bi<=cb){if(a<0)a=i;b=i}}
 if(a<0)return null;const idx=[];for(let i=a;i<=b;i++)if(ok(i))idx.push(i);return{a,b,idx,cb,b0:barOf(a)}}
const gainOf=L=>.03*Math.pow(1.45,Math.max(0,Math.min(7,L)));
function hearClimax(){const W=writtenPlan();if(!W||W.climax==null)return;const R=runup(W);if(!R)return;const bpm=(P.c&&P.c.bpm)||80,spb=60/bpm;
 try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume&&AC.resume()}catch(_){return}
 let t=AC.currentTime+.1;R.idx.forEach(i=>{const f=P.t.fg[i],m=f.ms[f.ms.length-1],d=Math.max(.15,f.d||spb),o=AC.createOscillator(),g=AC.createGain(),pk=gainOf(W.L[i]);o.type='triangle';o.frequency.value=440*Math.pow(2,(m-69)/12);o.connect(g);g.connect(AC.destination);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(pk,t+.03);g.gain.setValueAtTime(pk,t+Math.max(.06,d*.85-.05));g.gain.exponentialRampToValueAtTime(.0001,t+d*.92);o.start(t);o.stop(t+d);t+=d});P.heard=R.idx.length;return R.idx.length}
async function listenClimax(){const W=writtenPlan();if(!W||W.climax==null||!runup(W))return;if(!(await micOn())){draw();return}Object.assign(P,{on:true,fr:[],t0:0,lastOn:0,msg:'',mode:'climax',cAtt:null});clearInterval(P.tm);P.tm=setInterval(tick,50);draw()}
/* the try: time shared out by written lengths, as in the phrase try; then bar means against the written plan */
function judgeClimax(W,R,db){const bars={};R.idx.forEach((i,j)=>{const b=barOf(i);if(db[j]>-60)(bars[b]=bars[b]||[]).push(db[j])});
 const bm=Object.keys(bars).map(b=>({b:+b,m:meanA(bars[b])})).sort((x,y)=>x.b-y.b);const C=bm.find(x=>x.b===R.cb),first=bm[0];if(!C||!first||bm.length<2)return null;
 const others=bm.filter(x=>x.b!==R.cb),mo=Math.max(...others.map(x=>x.m)),loudest=C.m>=mo-.5;
 const lv=i=>W.L[i],La=meanA(R.idx.filter(i=>barOf(i)===first.b).map(lv)),Lc=meanA(R.idx.filter(i=>barOf(i)===R.cb).map(lv)),wantRise=Lc-La>=.9,rise=C.m-first.m;
 const riseOk=!wantRise||rise>=3/SKf();return{ok:loudest&&riseOk,loudest,riseOk,wantRise,rise,cb:R.cb,fb:first.b,lb:bm.reduce((a,x)=>x.m>a.m?x:a).b,gap:mo-C.m}}
function finishClimax(){P.on=false;clearInterval(P.tm);P.tm=0;micOff();const W=writtenPlan(),R=W&&runup(W),end=(P.lastOn-P.t0)/1000;
 if(!R){draw();return}if(end<1){P.msg='That was too short to follow. Play from the first note of the run-up to the end of the climax bar, then stop.';draw();return}
 const w=R.idx.map(i=>Math.max(.05,P.t.fg[i].d||1)),Wt=w.reduce((a,b)=>a+b,0);let acc=0;
 const db=R.idx.map((_,j)=>{const a=acc/Wt*end,b=(acc+w[j])/Wt*end;acc+=w[j];const lo=a+(b-a)*.15,hi=b-(b-a)*.15,v=P.fr.filter(f=>f[0]>=lo&&f[0]<=hi&&f[1]>-60).map(f=>f[1]);return v.length?meanA(v):-60});
 const v=judgeClimax(W,R,db);P.cAtt={db,v};if(v&&v.ok)ccDone({tool:'climax',bar:R.cb});draw()}
function climaxTryWords(v){if(!v)return'The coach couldn’t hear enough of that. Play the whole run-up, from its first note to the end of the climax bar.';
 if(v.ok)return`✓ That grew into the climax: bar ${v.cb} was your loudest${v.wantRise?`, about ${Math.round(v.rise)} dB over bar ${v.fb}`:''}.`;
 if(!v.loudest)return`Not yet: bar ${v.lb} was louder than the climax in bar ${v.cb}. Start the run-up softer and keep the most for bar ${v.cb}.`;
 return`Nearly: bar ${v.cb} was your loudest, but only about ${Math.max(0,Math.round(v.rise))} dB over bar ${v.fb}. Let the crescendo grow more, step by step.`}
function runChart(W,R,att){const t=P.t,Wd=560,H=130,w=R.idx.map(i=>Math.max(.05,t.fg[i].d||.5)),T=w.reduce((a,b)=>a+b,0);let acc=0;const xs=w.map(x=>{const c=(acc+x/2)/T;acc+=x;return 24+c*(Wd-48)});
 const Y=v=>H-24-v*(H-44),wl=R.idx.map(i=>(W.L[i]-W.mn)/Math.max(1,W.mx-W.mn)),tk=t.ana?takeLevels(R.idx):[null],tkN=tk.some(x=>x==null)?null:norm(tk),at=(att!==undefined?att:P.cAtt)?norm((att!==undefined?att:P.cAtt).db):null;
 const line=(vals,cls,dash)=>vals&&vals.length>1?`<polyline class="${cls}" points="${vals.map((v,j)=>`${xs[j].toFixed(1)},${Y(v).toFixed(1)}`).join(' ')}" fill="none"${dash?' stroke-dasharray="6 5"':''}/>`:'';
 let bl='',pb=null;R.idx.forEach((i,j)=>{const b=barOf(i);if(b!==pb)bl+=`<text x="${xs[j].toFixed(1)}" y="${H-6}" class="phnm" text-anchor="middle">bar ${b}</text>`;pb=b});const k=R.kind&&R.kind!=='climax'?-1:R.idx.indexOf(W.climax);
 return`<svg class="phsvg" viewBox="0 0 ${Wd} ${H}" role="img" aria-label="${R.kind&&R.kind!=='climax'?(R.kind==='cresc'?'The crescendo':'The diminuendo'):'The run-up to the climax'}: written dynamics, your take${at?' and your new try':''}"><line x1="24" y1="${H-24}" x2="${Wd-24}" y2="${H-24}" class="phax"/>${line(wl,'phtg',true)}${line(tkN,'phtk')}${line(at,'phat')}${k>=0?`<text x="${xs[k].toFixed(1)}" y="${(Y(wl[k])-8).toFixed(1)}" class="phstar" text-anchor="middle">★</text>`:''}${bl}</svg>
 <p class="phkey small"><span class="kd tg"></span>the written dynamics <span class="kd tk"></span>your take${at?' <span class="kd at"></span>your new try':''}</p>`}
function climaxHtml(W){const R=runup(W);if(!R)return'';return`<section class="phclx"><h3 class="phh">Practise the run-up</h3><p class="small">${R.b0===R.cb?`Bar ${R.cb}`:`Bars ${R.b0}–${R.cb}`}, ending on the climax. Hear it with the written dynamics, then play it and the coach checks that it grows into the climax.</p>
 ${runChart(W,R)}
 <div class="cxact"><button type="button" data-ph="chear">▶ Hear the run-up</button><button type="button" class="primary" data-ph="${P.on&&P.mode==='climax'?'stop':'clisten'}">${P.on&&P.mode==='climax'?'■ Stop':'🎙 Play the run-up'}</button></div>
 <p class="phlive" ${P.on&&P.mode==='climax'?'id="phlive" ':''}aria-live="polite">${P.on&&P.mode==='climax'?`Listening: play from bar ${R.b0} to the end of bar ${R.cb}, then stop.`:''}</p>${P.mode==='climax'&&MIC.msg?`<p class="jmwarn">${PHE(MIC.msg)}</p>`:''}${P.mode==='climax'&&P.msg?`<p>${PHE(P.msg)}</p>`:''}
 ${P.cAtt?`<div class="phres ${P.cAtt.v&&P.cAtt.v.ok?'ok':''}"><p class="phbig">${PHE(climaxTryWords(P.cAtt.v))}</p></div>`:''}</section>`}
/* ---- practise any hairpin (round 28): every written crescendo and diminuendo, heard and tried with the mic ---- */
function hairpins(W){const t=P.t;if(!W||!W.wd||!t)return[];const out=[],ok=i=>t.fg[i]&&t.fg[i].ms&&t.fg[i].ms.length&&W.L[i]!=null;
 W.wd.forEach(h=>{if(h.v!=='cresc'&&h.v!=='dim')return;const idx=[];let after=-1;
  for(let i=0;i<t.fg.length;i++){if(!ok(i))continue;const q=W.qOf(i);if(q>=h.q-1e-6&&q<h.q1-1e-6)idx.push(i);else if(q>=h.q1-1e-6&&after<0&&q<=h.q1+1+1e-6)after=i}
  if(after>=0)idx.push(after);if(idx.length<2)return;
  const missed=(t.dyn||[]).some(d=>d.k===h.v&&!d.ok&&idx.includes(d.i)),grew=(t.dyn||[]).some(d=>d.k===h.v&&d.ok&&idx.includes(d.i));
  out.push({kind:h.v,idx,a:idx[0],b:idx[idx.length-1],b0:barOf(idx[0]),b1:barOf(idx[idx.length-1]),q:h.q,missed,grew})});
 return out.sort((x,y)=>x.q-y.q)}
const HPW=k=>k==='cresc'?'crescendo':'diminuendo',hpBars=H=>H.b0===H.b1?`bar ${H.b0}`:`bars ${H.b0}–${H.b1}`;
function curHp(W){const L=hairpins(W);if(!L.length)return{L,H:null};if(P.hk==null||!L[P.hk]){const m=L.findIndex(x=>x.missed);P.hk=m>=0?m:0}return{L,H:L[P.hk]}}
function hearIdx(idx,W){const bpm=(P.c&&P.c.bpm)||80,spb=60/bpm;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume&&AC.resume()}catch(_){return 0}
 let t=AC.currentTime+.1;idx.forEach(i=>{const f=P.t.fg[i],m=f.ms[f.ms.length-1],d=Math.max(.15,f.d||spb),o=AC.createOscillator(),g=AC.createGain(),pk=gainOf(W.L[i]);o.type='triangle';o.frequency.value=440*Math.pow(2,(m-69)/12);o.connect(g);g.connect(AC.destination);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(pk,t+.03);g.gain.setValueAtTime(pk,t+Math.max(.06,d*.85-.05));g.gain.exponentialRampToValueAtTime(.0001,t+d*.92);o.start(t);o.stop(t+d);t+=d});P.heard=idx.length;return idx.length}
function hearHairpin(){const W=writtenPlan(),{H}=curHp(W);if(!H)return 0;return hearIdx(H.idx,W)}
async function listenHairpin(){const W=writtenPlan(),{H}=curHp(W);if(!H)return;if(!(await micOn())){draw();return}Object.assign(P,{on:true,fr:[],t0:0,lastOn:0,msg:'',mode:'hairpin',hAtt:null});clearInterval(P.tm);P.tm=setInterval(tick,50);draw()}
function shareOut(idx,end){const w=idx.map(i=>Math.max(.05,P.t.fg[i].d||1)),Wt=w.reduce((a,b)=>a+b,0);let acc=0;
 return idx.map((_,j)=>{const a=acc/Wt*end,b=(acc+w[j])/Wt*end;acc+=w[j];const lo=a+(b-a)*.15,hi=b-(b-a)*.15,v=P.fr.filter(f=>f[0]>=lo&&f[0]<=hi&&f[1]>-60).map(f=>f[1]);return v.length?meanA(v):-60})}
/* a hairpin passes when its end is ≥3 dB past its start in the right direction, and the change is spread (not all on the last note) */
function judgeHairpin(H,db){const n=db.length,heard=db.filter(v=>v>-60).length;if(n<2||heard<Math.max(2,Math.ceil(n*.6)))return null;
 const k=Math.max(1,Math.round(n/3)),first=meanA(db.slice(0,k).filter(v=>v>-60).concat(db.slice(0,k).every(v=>v<=-60)?[-60]:[])),last=meanA(db.slice(n-k).filter(v=>v>-60).concat(db.slice(n-k).every(v=>v<=-60)?[-60]:[]));
 const sg=H.kind==='cresc'?1:-1,change=sg*(last-first);let sudden=false;
 if(n>=4&&change>=3/SKf()){const before=meanA(db.slice(n-k-1,n-1).filter(v=>v>-60)),part=sg*(before-first);sudden=part<.3*change&&sg*(db[n-1]-db[n-2])>=.6*change}
 return{ok:change>=3/SKf()&&!sudden,change,sudden,kind:H.kind,b0:H.b0,b1:H.b1}}
function finishHairpin(){P.on=false;clearInterval(P.tm);P.tm=0;micOff();const W=writtenPlan(),{H}=curHp(W),end=(P.lastOn-P.t0)/1000;if(!H){draw();return}
 if(end<.5){P.msg=`That was too short to follow. Play the whole ${HPW(H.kind)}, ${hpBars(H)}, then stop.`;draw();return}
 const db=shareOut(H.idx,end),v=judgeHairpin(H,db);P.hAtt={db,v,k:P.hk};if(v&&v.ok)ccDone({tool:'hairpin',bar:H.b0,b1:H.b1,kind:H.kind});draw()}
function hairpinWords(v){if(!v)return'The coach couldn’t hear enough of that. Play every note of the hairpin, then stop.';const w=HPW(v.kind),bars=hpBars(v),N=Math.round(Math.abs(v.change));
 if(v.ok)return v.kind==='cresc'?`✓ That crescendo grew by about ${N} dB, spread across ${bars}.`:`✓ That diminuendo faded by about ${N} dB, spread across ${bars}.`;
 if(v.sudden)return`Nearly: it ${v.kind==='cresc'?'grew':'faded'} about ${N} dB, but most of it came on the last note. Spread the change evenly through ${bars}.`;
 if(v.change>0)return v.kind==='cresc'?`Nearly: it grew only about ${N} dB. Start softer, so the crescendo has room to grow.`:`Nearly: it faded only about ${N} dB. Start fuller, so the diminuendo has room to fade.`;
 return v.kind==='cresc'?`Not yet: it got softer instead of growing. Begin quietly and add a little more on each note.`:`Not yet: it got louder instead of fading. Begin full and take a little away on each note.`}
function hpTip(k){const f=famOf(P.c),c=k==='cresc';
 return f==='bowed'?(c?'Start near the fingerboard with light weight and slow bow; move nearer the bridge and add weight and bow as it grows.':'Start near the bridge with weight; lighten and drift towards the fingerboard as it fades, keeping the bow moving.')
  :f==='wind'?(c?'Support from the body and add air bit by bit; keep the mouth shape the same so the pitch doesn’t rise.':'Take air away slowly but keep the support; the pitch tends to drop as you get softer, so lift it a touch.')
  :(c?'Pluck a little firmer and nearer the bridge on each note.':'Pluck a little lighter and nearer the neck on each note.')}
function hairpinHtml(W){const {L,H}=curHp(W);if(!H)return P.mode==='hairpin'&&P.msg?`<section class="phclx phhp"><h3 class="phh">Practise a hairpin</h3><p>${PHE(P.msg)}</p></section>`:'';const live=P.on&&P.mode==='hairpin',att=P.hAtt&&P.hAtt.k===P.hk?P.hAtt:null;
 return`<section class="phclx phhp"><h3 class="phh">Practise a hairpin</h3><p class="small">Each crescendo and diminuendo written in the piece. Pick one, hear it with the written dynamics, then play it and the coach checks that it ${H.kind==='cresc'?'grows':'fades'} smoothly.</p>
 <div class="phhps" role="group" aria-label="Hairpins in this piece">${L.map((x,j)=>`<button type="button" data-ph="hp:${j}" aria-pressed="${j===P.hk}">${x.kind==='cresc'?'&lt;':'&gt;'} ${HPW(x.kind)[0].toUpperCase()+HPW(x.kind).slice(1)}, ${hpBars(x)}${x.missed?' <span class="phmiss">· level in your take</span>':x.grew?' <span class="phgrew">✓</span>':''}</button>`).join('')}</div>
 ${runChart(W,Object.assign({kind:H.kind},H),att)}
 <p class="small">${PHE(hpTip(H.kind))}</p>
 <div class="cxact"><button type="button" data-ph="hhear">▶ Hear the ${HPW(H.kind)}</button><button type="button" class="primary" data-ph="${live?'stop':'hlisten'}">${live?'■ Stop':`🎙 Play the ${HPW(H.kind)}`}</button></div>
 <p class="phlive" ${live?'id="phlive" ':''}aria-live="polite">${live?`Listening: play ${hpBars(H)}, then stop.`:''}</p>${live&&MIC.msg?`<p class="jmwarn">${PHE(MIC.msg)}</p>`:''}${P.mode==='hairpin'&&P.msg?`<p>${PHE(P.msg)}</p>`:''}
 ${att?`<div class="phres ${att.v&&att.v.ok?'ok':''}"><p class="phbig">${PHE(hairpinWords(att.v))}</p></div>`:''}</section>`}
function openHairpin(bar){open();P.view='dyn';const W=writtenPlan(),L=hairpins(W);if(bar!=null){const j=L.findIndex(x=>x.b0<=bar&&bar<=x.b1);if(j>=0){P.hk=j;P.hAtt=null;P.msg=''}else{P.mode='hairpin';P.msg=L.length?`No hairpin covers bar ${bar}. Here are the ones in this piece.`:`This take has no hairpins written in it, so there’s nothing to practise for bar ${bar}.`}}draw();setTimeout(()=>{const s=PH$('phbody')&&PH$('phbody').querySelector('.phhp');s&&s.scrollIntoView&&s.scrollIntoView({block:'nearest'})},30);return P.hk}
/* ---- soft and loud contrast (round 30): each written level of the piece, softest to loudest, played so each one is clearly above the last ---- */
const LVWORD={ppp:'very, very soft',pp:'very soft',p:'soft',mp:'moderately soft',mf:'moderately loud',f:'loud',ff:'very loud',fff:'very, very loud'},medA=a=>{const b=[...a].sort((x,y)=>x-y);return b.length?b[b.length>>1]:null};
function levels(W){const t=P.t;if(!W||!W.lv||!t)return[];const by={};
 W.lv.forEach(m=>{const k=LVI[m.v];if(k==null||m.v==='fp')return;const i=t.fg.findIndex((f,j)=>f&&f.ms&&f.ms.length&&W.qOf(j)>=m.q-1e-6);if(i<0)return;const b=barOf(i);(by[k]=by[k]||{k,v:LVN[k],bars:[],i}).bars.includes(b)||by[k].bars.push(b)});
 return Object.values(by).sort((a,b)=>a.k-b.k)}
/* each level should be ≥3 dB above the one below it (judged on the levels played so far) */
function judgeLevels(L,res){const got=L.filter(x=>res[x.k]!=null).map(x=>({k:x.k,v:x.v,db:res[x.k]}));if(got.length<2)return{n:got.length,steps:[],all:false};
 const steps=[];for(let j=1;j<got.length;j++){const d=got[j].db-got[j-1].db;steps.push({lo:got[j-1],hi:got[j],d,ok:d>=3/SKf()})}
 const all=got.length===L.length&&steps.every(s=>s.ok);return{n:got.length,steps,all,span:got[got.length-1].db-got[0].db}}
function levelWords(L,J){if(J.n<2)return'';const lst=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
 if(J.all)return`✓ Your ${lst(L.map(x=>x.v))} are ${L.length} clear steps of loudness, about ${Math.round(J.span)} dB from softest to loudest.`;
 const bad=J.steps.filter(s=>!s.ok);if(!bad.length)return`So far so good: each level you’ve played is clearly louder than the one below. ${L.length-J.n} still to play.`;
 return bad.map(s=>s.d<0?`Your ${s.hi.v} came out softer than your ${s.lo.v}. Play the ${s.lo.v} softer, or the ${s.hi.v} fuller.`:`Your ${s.lo.v} and ${s.hi.v} sounded about the same (only ${Math.max(0,Math.round(s.d))} dB apart). Make the ${s.hi.v} clearly bigger than the ${s.lo.v}.`).join(' ')}
function lvTip(v){const f=famOf(P.c),k=LVI[v],soft=k<=3;
 if(k===3||k===4)return f==='bowed'?'Medium weight and bow speed, the bow halfway between bridge and fingerboard.':f==='wind'?'A steady, medium air stream; a comfortable, full sound.':'A medium pluck, over the sound hole.';
 return f==='bowed'?(soft?'Light arm weight, the bow nearer the fingerboard, less bow.':'More arm weight and bow, the bow nearer the bridge.')
  :f==='wind'?(soft?'Less air but full support; keep the sound focused.':'More air from the body, the same open mouth shape.')
  :(soft?'Pluck lightly, nearer the neck.':'Pluck firmly, nearer the bridge.')}
function lvNote(x){const f=P.t.fg[x.i];return f&&f.ms&&f.ms.length?f.ms[f.ms.length-1]:69}
function toneAt(m,L,t,d){const o=AC.createOscillator(),g=AC.createGain(),pk=gainOf(L);o.type='triangle';o.frequency.value=440*Math.pow(2,(m-69)/12);o.connect(g);g.connect(AC.destination);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(pk,t+.04);g.gain.setValueAtTime(pk,t+d-.12);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.start(t);o.stop(t+d+.02)}
function acOk(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume&&AC.resume();return true}catch(_){return false}}
function hearLevel(j){const L=levels(writtenPlan()),x=L[j];if(!x||!acOk())return 0;toneAt(lvNote(x),x.k,AC.currentTime+.1,1.2);return 1}
function hearLevels(){const L=levels(writtenPlan());if(!L.length||!acOk())return 0;const m=lvNote(L[0]);let t=AC.currentTime+.1;L.forEach(x=>{toneAt(m,x.k,t,1);t+=1.15});return L.length}
async function listenLevel(j){const L=levels(writtenPlan());if(!L[j])return;if(!(await micOn())){draw();return}Object.assign(P,{on:true,fr:[],t0:0,lastOn:0,msg:'',mode:'levels',lvK:j,pre:[],floor:-70});clearInterval(P.tm);P.tm=setInterval(tick,50);draw()}
function finishLevel(){P.on=false;clearInterval(P.tm);P.tm=0;micOff();const L=levels(writtenPlan()),x=L[P.lvK],end=(P.lastOn-P.t0)/1000;if(!x){draw();return}
 if(end<.8){P.msg=`That was too short to measure. Hold a note, or play the bar, for at least a second at ${x.v}.`;draw();return}
 const v=P.fr.filter(f=>f[0]>=end*.2&&f[0]<=end*.8&&f[1]>-70).map(f=>f[1]);if(!v.length){P.msg='The coach couldn’t hear that. Move a little nearer the microphone and try again.';draw();return}
 P.lvRes[x.k]=meanA(v);const J=judgeLevels(L,P.lvRes);if(J.all)ccDone({tool:'levels',n:L.length});draw()}
function levelsHtml(W){const L=levels(W);if(L.length<2)return'';const J=judgeLevels(L,P.lvRes),live=P.on&&P.mode==='levels',R=P.lvRes;
 const got=L.filter(x=>R[x.k]!=null).map(x=>R[x.k]),lo=got.length?Math.min(...got):0,hi=got.length?Math.max(...got):0,rg=Math.max(9,hi-lo),bw=d=>Math.round(12+88*Math.max(0,Math.min(1,(d-(hi-rg))/rg)));
 const stepOf=x=>J.steps.find(s=>s.hi.k===x.k);
 return`<section class="phclx phlv"><h3 class="phh">Soft and loud contrast</h3><p class="small">The levels written in this piece, softest to loudest. Hear them, then play each one: hold a note, or play the bar it’s marked in. The coach checks that each level is clearly louder than the one below.</p>
 <div class="cxact"><button type="button" data-ph="lvall">▶ Hear all ${L.length} levels</button>${got.length?'<button type="button" data-ph="lvreset">Start again</button>':''}</div>
 <ol class="phlvl">${L.map((x,j)=>{const st=stepOf(x),on=live&&P.lvK===j;return`<li class="${R[x.k]!=null?(st&&!st.ok?'bad':'got'):''}"><div class="phlvh"><span class="phdynt">${PHE(x.v)}</span> <b>${PHE(LVWORD[x.v]||'')}</b> <span class="small">· bar${x.bars.length>1?'s':''} ${x.bars.slice(0,4).join(', ')}${x.bars.length>4?'…':''}</span></div>
  <p class="small">${PHE(lvTip(x.v))}</p>
  ${R[x.k]!=null?`<div class="phlvbar" aria-hidden="true"><i style="width:${bw(R[x.k])}%"></i></div><p class="small">${st?(st.ok?`✓ About ${Math.round(st.d)} dB above your ${PHE(st.lo.v)}.`:st.d<0?`Softer than your ${PHE(st.lo.v)}.`:`Only ${Math.max(0,Math.round(st.d))} dB above your ${PHE(st.lo.v)}.`):'Played.'}</p>`:''}
  <div class="cxact"><button type="button" data-ph="lvh:${j}">▶ Hear ${PHE(x.v)}</button><button type="button" class="${R[x.k]==null&&(j===0||R[L[j-1].k]!=null)?'primary':''}" data-ph="${on?'stop':'lvp:'+j}">${on?'■ Stop':`🎙 Play your ${PHE(x.v)}`}</button></div>
  ${on?`<p class="phlive" id="phlive" aria-live="polite">Listening: play at ${PHE(x.v)} for a few seconds, then stop.</p>`:''}</li>`}).join('')}</ol>
 ${P.mode==='levels'&&MIC.msg?`<p class="jmwarn">${PHE(MIC.msg)}</p>`:''}${P.mode==='levels'&&P.msg?`<p>${PHE(P.msg)}</p>`:''}
 ${J.n>=2?`<div class="phres ${J.all?'ok':''}"><p class="phbig">${PHE(levelWords(L,J))}</p></div>`:''}</section>`}
function openLevels(){open();P.view='dyn';draw();setTimeout(()=>{const s=PH$('phbody')&&PH$('phbody').querySelector('.phlv');s&&s.scrollIntoView&&s.scrollIntoView({block:'nearest'})},30)}
function openDyn(){open();P.view='dyn';draw()}
function tabs(){return`<div class="phtabs" role="tablist"><button type="button" role="tab" data-ph="all" aria-selected="${P.view!=='dyn'}">Phrases</button><button type="button" role="tab" data-ph="dyn" aria-selected="${P.view==='dyn'}">Dynamics and climax</button></div>`}
function allView(B){const R=piece(),all=R.S.filter(x=>x.v).flatMap(x=>x.tk);R.S.forEach(x=>{x.lo=Math.min(...all);x.hi=Math.max(...all)});const title=(P.t.title||'').slice(0,60);
 B.innerHTML=`${tabs()}<p class="small">${title?`From your take of ${PHE(title)}: `:''}${P.list.length} phrases.</p>
 <div class="phsum">${R.lines.map((l,i)=>`<p${i?'':' class="phplan"'}>${PHE(l)}</p>`).join('')}</div>
 <ol class="phlist">${R.S.map(x=>{const b=barsW(x.p.start,x.p.end),hp=nameOf(x.p.top);return`<li class="phrow ${x.kind}"><button type="button" data-ph="go:${x.j}" aria-label="Practise phrase ${x.j+1}">${spark(x)}<span class="phrt"><b>Phrase ${x.j+1}</b>${b?` · ${PHE(b)}`:''}${hp?` · high point ${PHE(hp)}`:''}${R.pk===x.j?' · the piece’s climax':''}<br><span class="small">${PHE(KINDW[x.kind])}</span></span></button></li>`}).join('')}</ol>
 <p class="small">Choose a phrase to practise it. The dashed line is the shape each phrase asks for; the orange line is your take.</p>`}
/* the notes of a phrase with a level; idx = note indexes, w = written lengths */
function notesOf(p){const t=P.t,idx=[];for(let i=p.start;i<=p.end;i++)if(t.fg[i]&&t.fg[i].ms&&t.fg[i].ms.length)idx.push(i);return idx}
const nameOf=i=>{const t=P.t,c=P.c,f=t.fg[i];try{if(c&&c.nameOf)return c.nameOf(f.ms[f.ms.length-1])}catch(_){}return(t.names&&t.names[i])||''};
const barOf=i=>P.t.bars?P.t.bars[i]:null;
function barsW(a,b){const x=barOf(a),y=barOf(b);return x==null?'':x===y?`bar ${x}`:`bars ${x}–${y}`}
/* the shape a phrase asks for, 0..1 per note: rise to the high point, relax after (a phrase that climbs to its end grows all the way) */
function target(p,idx){const k=idx.indexOf(p.top),n=idx.length;return idx.map((_,j)=>k>=n-1?.35+.65*j/Math.max(1,n-1):j<=k?.35+.65*(k?j/k:1):1-.7*(j-k)/Math.max(1,n-1-k))}
/* levels to 0..1 for drawing; a range under 6 dB is drawn as 6 dB, so a level phrase looks level */
function norm(v,lo0,hi0){const lo=lo0!=null?lo0:Math.min(...v),hi=hi0!=null?hi0:Math.max(...v),r=Math.max(6,hi-lo),b=lo-(r-(hi-lo))/2;return v.map(x=>Math.max(0,Math.min(1,(x-b)/r)))}
/* the verdict on a list of note levels (dB) for phrase p */
function judge(p,idx,db){const k=idx.indexOf(p.top),last=idx.length-1;if(k<0||idx.length<3)return null;
 const near=[k-1,k,k+1].filter(j=>j>=0&&j<=last&&!(j===last&&k!==last)),rest=idx.map((_,j)=>j).filter(j=>!near.includes(j)&&j!==last);
 const shaped=k===last?db[last]>=meanA(db.slice(0,last))+PEAK/2:meanA(near.map(j=>db[j]))>=meanA((rest.length?rest:[0]).map(j=>db[j]))+PEAK;
 const body=db.slice(0,last),bump=k!==last&&db[last]>=Math.max(...body.slice(-3))+.5&&db[last]>=meanA(body)+ENDDB;
 const loud=db.indexOf(Math.max(...db));return{shaped,bump,loud,k}}
function takeLevels(idx){return idx.map(i=>{const n=P.t.ana.notes[i];return n&&n.db!=null&&!n.silent?n.db:null})}
/* ---- words ---- */
function planWords(p,idx){const f=famOf(P.c),k=idx.indexOf(p.top),more=f==='wind'?'air':f==='bowed'?'bow (more weight, nearer the bridge)':'right-hand weight';
 const top=`${nameOf(p.top)}${barOf(p.top)!=null?` in bar ${barOf(p.top)}`:''}`;
 if(k===idx.length-1)return`This phrase climbs to its last note, the ${top}. Start mezzo-piano and grow all the way to it, with a little more ${more} on every note.`;
 return`The high point is the ${top}. Start mezzo-piano, grow towards it with a little more ${more}, lean on it, then let the rest of the phrase relax to piano${barOf(p.end)!=null?` by bar ${barOf(p.end)}`:''}.`}
function playedWords(p,idx,db,v,who){if(!v)return'';const loud=idx[v.loud];
 const a=v.shaped?`${who} leaned on the high point${v.loud===v.k?'':`; the loudest note was the ${nameOf(loud)}${barOf(loud)!=null?` (bar ${barOf(loud)})`:''}`}.`:
  `${who==='You'?'This time the':'In your take the'} loudest note was the ${nameOf(loud)}${barOf(loud)!=null?` in bar ${barOf(loud)}`:''}${v.loud===0?', right at the start,':''} and the high point was no louder than the rest.`;
 return a+(v.bump?' The last note was louder than the notes before it, so the ending sounded bumped rather than finished.':'')}
/* ---- hearing the shape ---- */
let AC=null;
function hear(){const p=cur();if(!p)return;const idx=notesOf(p),tg=target(p,idx),bpm=(P.c&&P.c.bpm)||80,spb=60/bpm;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume&&AC.resume()}catch(_){return}
 let t=AC.currentTime+.1;idx.forEach((i,j)=>{const f=P.t.fg[i],m=f.ms[f.ms.length-1],d=Math.max(.15,f.d||spb) /* the take keeps each note's written length in seconds at its own tempo */,o=AC.createOscillator(),g=AC.createGain(),pk=.05+.25*tg[j];o.type='triangle';o.frequency.value=440*Math.pow(2,(m-69)/12);o.connect(g);g.connect(AC.destination);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(pk,t+.03);g.gain.setValueAtTime(pk,t+Math.max(.06,d*.85-.05));g.gain.exponentialRampToValueAtTime(.0001,t+d*.92);o.start(t);o.stop(t+d);t+=d})}
/* ---- listening to a new try ---- */
async function micOn(){if(MIC.on||P.inject)return true;try{MIC.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false},video:false});
  const A=window.AudioContext||window.webkitAudioContext;MIC.ctx=new A();try{await MIC.ctx.resume()}catch(_){}const src=MIC.ctx.createMediaStreamSource(MIC.stream);MIC.an=MIC.ctx.createAnalyser();MIC.an.fftSize=2048;src.connect(MIC.an);MIC.tb=new Float32Array(MIC.an.fftSize);MIC.on=true;MIC.msg='';return true}
 catch(e){MIC.msg=e&&e.name==='NotAllowedError'?'The microphone wasn’t allowed. Allow it in the browser’s address bar or settings, then try again.':'The microphone couldn’t start.';return false}}
function micOff(){if(MIC.stream)MIC.stream.getTracks().forEach(t=>t.stop());try{MIC.ctx&&MIC.ctx.close()}catch(_){}Object.assign(MIC,{on:false,stream:null,ctx:null,an:null})}
function dbNow(){if(P.inject)return P.inject();if(!MIC.on)return null;try{MIC.an.getFloatTimeDomainData(MIC.tb);let e=0;for(let i=0;i<MIC.tb.length;i++)e+=MIC.tb[i]*MIC.tb[i];return 10*Math.log10(e/MIC.tb.length+1e-12)}catch(_){return null}}
const now=()=>P.now?P.now():performance.now();
async function listen(){if(!cur())return;if(!(await micOn())){draw();return}Object.assign(P,{on:true,fr:[],t0:0,lastOn:0,msg:'',mode:'phrase'});clearInterval(P.tm);P.tm=setInterval(tick,50);draw()}
function stopListen(){P.on=false;clearInterval(P.tm);P.tm=0;micOff();draw()}
function tick(){if(!P.on)return;const t=now(),db=dbNow();if(db==null)return;
 if(P.mode==='levels'){if(!P.t0){P.pre.push(db);const fl=P.pre.length>=6?medA(P.pre.slice(-20)):-70;P.floor=fl;if(P.pre.length>=6&&db>=Math.max(-62,fl+8)){P.t0=t;P.lastOn=t}else return}
  if(db>=Math.max(-65,P.floor+5))P.lastOn=t}
 else{if(!P.t0){if(db>=-45){P.t0=t;P.lastOn=t}else return}
 if(db>=-50)P.lastOn=t}P.fr.push([(t-P.t0)/1000,db]);const el=PH$('phlive');if(el)el.textContent=`Listening… ${((t-P.t0)/1000).toFixed(1)} s`;
 if(t-P.lastOn>800)finishTry()}
function finishTry(){if(P.mode==='levels'){finishLevel();return}if(P.mode==='climax'){finishClimax();return}if(P.mode==='hairpin'){finishHairpin();return}P.on=false;clearInterval(P.tm);P.tm=0;micOff();const p=cur(),idx=notesOf(p),end=(P.lastOn-P.t0)/1000;
 if(end<.6){P.msg='That was too short to follow. Play the whole phrase, then stop.';draw();return}
 const w=idx.map(i=>Math.max(.05,P.t.fg[i].d||1)),W=w.reduce((a,b)=>a+b,0);let acc=0;
 const db=idx.map((_,j)=>{const a=acc/W*end,b=(acc+w[j])/W*end;acc+=w[j];const lo=a+(b-a)*.15,hi=b-(b-a)*.15,v=P.fr.filter(f=>f[0]>=lo&&f[0]<=hi&&f[1]>-60).map(f=>f[1]);return v.length?meanA(v):-60});
 const v=judge(p,idx,db);P.att={db,v};PS.tries++;if(v&&v.shaped&&!v.bump){PS.shaped++;ccDone({tool:'phrase',j:P.k})}phSave();draw()}
/* ---- drawing ---- */
function chart(p,idx){const W=560,H=150,tg=target(p,idx),tk=takeLevels(idx),k=idx.indexOf(p.top);const w=idx.map(i=>Math.max(.05,P.t.fg[i].d||1)),Wt=w.reduce((a,b)=>a+b,0);let acc=0;const xs=w.map(x=>{const c=(acc+x/2)/Wt;acc+=x;return 24+c*(W-48)});
 const Y=v=>H-22-v*(H-44),line=(vals,cls,dash)=>{const pts=vals.map((v,j)=>v==null?null:`${xs[j].toFixed(1)},${Y(v).toFixed(1)}`).filter(Boolean);return pts.length>1?`<polyline class="${cls}" points="${pts.join(' ')}" fill="none"${dash?' stroke-dasharray="6 5"':''}/>`:''};
 const tkN=tk.some(x=>x==null)?null:norm(tk),atN=P.att?norm(P.att.db):null;
 return`<svg class="phsvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="The phrase’s shape: what it asks for, your take${P.att?', and your new try':''}">
 <line x1="24" y1="${H-22}" x2="${W-24}" y2="${H-22}" class="phax"/>${line(tg,'phtg',true)}${tkN?line(tkN,'phtk'):''}${atN?line(atN,'phat'):''}
 ${xs.map((x,j)=>`<text x="${x.toFixed(1)}" y="${H-6}" class="phnm" text-anchor="middle">${PHE(nameOf(idx[j]))}</text>`).join('')}
 <text x="${xs[k].toFixed(1)}" y="${(Y(tg[k])-8).toFixed(1)}" class="phstar" text-anchor="middle">★</text></svg>
 <p class="phkey small"><span class="kd tg"></span>the shape it asks for <span class="kd tk"></span>your take${P.att?' <span class="kd at"></span>your new try':''}</p>`}
function draw(){const B=PH$('phbody');if(!B||PH$('phpanel').hidden)return;const p=cur();
 if(P.view==='dyn'){dynView(B);return}
 if(P.t&&p&&P.view==='all'&&P.list.length>=2&&!P.on){allView(B);return}
 if(!P.t){B.innerHTML=`<p class="jmlead">Play a Marked play-through of a piece first. Then open the phrase shaping coach from the take’s feedback, or from here.</p>`;return}
 if(!p){B.innerHTML=`<p class="jmlead">The coach couldn’t find a phrase in this take with enough clear notes to shape. Try a longer piece, or play it again with every note sounding.</p>`;return}
 const idx=notesOf(p),tk=takeLevels(idx),vt=tk.some(x=>x==null)?null:judge(p,idx,tk),title=(P.t.title||'').slice(0,60);
 B.innerHTML=`${P.list.length>=2?'<button type="button" class="phback" data-ph="all">← The whole piece</button>':'<button type="button" class="phback" data-ph="dyn">Dynamics and climax →</button>'}<p class="small">${title?`From your take of ${PHE(title)}. `:''}Phrase ${P.k+1} of ${P.list.length}${barsW(p.start,p.end)?`: ${PHE(barsW(p.start,p.end))}`:''}.</p>
 ${chart(p,idx)}
 <p class="phplan">${PHE(planWords(p,idx))}</p>${vt?`<p>${PHE(playedWords(p,idx,tk,vt,'Your take'))}</p>`:''}
 <div class="cxact"><button type="button" data-ph="hear">▶ Hear the shape</button><button type="button" class="primary" data-ph="${P.on?'stop':'listen'}">${P.on?'■ Stop':'🎙 Play the phrase again'}</button>
 ${P.list.length>1?`<button type="button" data-ph="prev"${P.k?'':' disabled'}>Previous phrase</button><button type="button" data-ph="next"${P.k<P.list.length-1?'':' disabled'}>Next phrase</button>`:''}</div>
 <p class="phlive" id="phlive" aria-live="polite">${P.on?'Listening: play the phrase from its first note, then stop.':''}</p>${MIC.msg?`<p class="jmwarn">${PHE(MIC.msg)}</p>`:''}${P.msg?`<p>${PHE(P.msg)}</p>`:''}
 ${P.att&&P.att.v?`<div class="phres ${P.att.v.shaped&&!P.att.v.bump?'ok':''}"><p class="phbig">${P.att.v.shaped&&!P.att.v.bump?'✓ That phrase had a shape: it grew to its high point and relaxed after.':P.att.v.shaped?'Nearly: it grew to its high point, but the ending bumped.':'Not yet: the phrase didn’t lean on its high point.'}</p><p>${PHE(playedWords(p,idx,P.att.db,P.att.v,'You'))}</p>${P.att.v.shaped&&!P.att.v.bump?'<p class="small">Now play the whole piece with each phrase shaped like this one.</p>':''}</div>`:''}
 <details class="jmdet"><summary>How it listens</summary><p class="small">The coach follows how loud you play while the phrase lasts and shares the time out between the notes by their written lengths, so any tempo works. It compares the notes around the high point with the rest of the phrase, and the last note with the notes before it. Nothing is recorded.</p></details>`}
document.head.insertAdjacentHTML('beforeend',`<style id="phstyle">.phtabs{display:flex;gap:6px;margin-bottom:8px}.phtabs [aria-selected=true]{background:var(--ink);color:var(--card)}.phdyn{font:italic 700 14px Spectral,Georgia,serif;fill:var(--ink)}.phok{list-style:none;padding:0;margin:6px 0;color:#1f7a3d}.phtodo{margin:6px 0;padding-left:18px;font-weight:600}.phclx{border-top:1px solid var(--line);margin-top:10px;padding-top:6px}.phhps{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.phhps [aria-pressed=true]{background:var(--ink);color:var(--card)}.phmiss{color:#b54708;font-weight:600}.phhps [aria-pressed=true] .phmiss{color:inherit}.phgrew{color:#1f7a3d}.phlvl{list-style:none;padding:0;margin:6px 0;display:grid;gap:8px}.phlvl>li{border:1px solid var(--line);border-left:5px solid var(--mute);border-radius:10px;padding:6px 10px;background:var(--card)}.phlvl>li.got{border-left-color:#2fbf5b}.phlvl>li.bad{border-left-color:#e0662a}.phlvl p{margin:3px 0}.phdynt{font:italic 700 18px Spectral,Georgia,serif}.phlvbar{height:8px;border-radius:4px;background:var(--line);overflow:hidden;margin:4px 0}.phlvbar i{display:block;height:100%;background:#1f8f84}.phh{margin:6px 0 2px}
#phpanel{z-index:58}#phpanel button{min-height:40px}#phpanel button.primary{background:var(--ink);color:var(--card)}
.phsvg{width:100%;max-width:640px;height:auto;border:1px solid var(--line);border-radius:10px;background:var(--card)}.phax{stroke:var(--line);stroke-width:1}
.phtg{stroke:var(--mute);stroke-width:2}.phtk{stroke:#e0662a;stroke-width:2.5}.phat{stroke:#1f8f84;stroke-width:3}.phnm{font:11px Inter,system-ui,sans-serif;fill:var(--mute)}.phstar{font:16px sans-serif;fill:#e6a817}
.phkey{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center}.kd{display:inline-block;width:18px;height:0;border-top:3px solid;vertical-align:middle;margin-right:4px}.kd.tg{border-top:2px dashed var(--mute)}.kd.tk{border-color:#e0662a}.kd.at{border-color:#1f8f84}
.phplan{font:600 16px/1.4 Inter,system-ui,sans-serif;margin:8px 0}.phlist{list-style:none;padding:0;margin:8px 0;display:grid;gap:6px}.phrow button{display:flex;gap:10px;align-items:center;width:100%;text-align:left;border:1px solid var(--line);border-left:5px solid #e0662a;border-radius:10px;padding:6px 10px;background:var(--card);min-height:48px}.phrow.shaped button{border-left-color:#2fbf5b}.phrow.unknown button{border-left-color:var(--line)}.phspark{width:120px;height:34px;flex:0 0 auto}.phrt{line-height:1.35}.phback{margin-bottom:6px}.phlive{font-weight:600;min-height:1.3em}.phres{border:1px solid var(--line);border-left:5px solid #e0662a;border-radius:12px;padding:8px 12px;margin:8px 0;background:var(--card)}.phres.ok{border-left-color:#2fbf5b}.phbig{font:600 17px/1.35 Inter,system-ui,sans-serif;margin:2px 0}</style>`);
document.body.insertAdjacentHTML('beforeend',`<aside class="cpanel" id="phpanel" hidden aria-label="Phrase shaping coach"><div class="cphead"><h2 style="margin:0">Phrase shaping coach</h2><button type="button" id="phX" aria-label="Close the phrase shaping coach">✕</button></div><div class="cpin" id="phbody"></div></aside>`);
const PB={back:null};
function open(){const Pn=PH$('phpanel');if(Pn.hidden)PB.back=document.activeElement;Pn.hidden=false;load();draw();PH$('phX').focus()}
function close(){stopListen();PH$('phpanel').hidden=true;const b=PB.back;PB.back=null;if(b&&b.isConnected&&b.focus)b.focus()}
PH$('phX').addEventListener('click',close);
PH$('phpanel').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}});
PH$('phpanel').addEventListener('click',e=>{const b=e.target.closest('[data-ph]');if(!b)return;const a=b.dataset.ph;
 if(a.startsWith('go:')){P.k=+a.slice(3);P.view='one';P.att=null;P.msg='';draw();return}if(a==='all'){stopListen();P.view=P.list.length>=2?'all':'one';P.att=null;draw();return}if(a==='dyn'){stopListen();P.view='dyn';P.att=null;draw();return}if(a.startsWith('cb:')){openBar(+a.slice(3));return}
 if(a.startsWith('lvh:')){hearLevel(+a.slice(4));return}if(a.startsWith('lvp:')){listenLevel(+a.slice(4));return}if(a==='lvall'){hearLevels();return}if(a==='lvreset'){P.lvRes={};P.lvK=null;P.msg='';draw();return}if(a.startsWith('hp:')){stopListen();P.hk=+a.slice(3);P.hAtt=null;P.msg='';draw();return}if(a==='hhear'){hearHairpin();return}if(a==='hlisten'){listenHairpin();return}if(a==='chear'){hearClimax();return}if(a==='clisten'){listenClimax();return}if(a==='hear')hear();else if(a==='listen')listen();else if(a==='stop')stopListen();else if(a==='prev'&&P.k>0){P.k--;P.att=null;P.msg='';draw()}else if(a==='next'&&P.k<P.list.length-1){P.k++;P.att=null;P.msg='';draw()}});
const menu=o=>(window.SCMenuQueue=window.SCMenuQueue||[]).push(['add',o]);
menu({menu:'Tools',id:'cx-levels',label:'Soft and loud contrast: play each written level of the piece…',run:()=>openLevels(),group:'Practice tools',order:66,keywords:'dynamics soft loud piano forte contrast levels p mf f pp ff loudness'});
menu({menu:'Tools',id:'cx-dyn',label:'Dynamics and climax: does your take follow the written dynamics…',run:()=>openDyn(),group:'Practice tools',order:65,keywords:'dynamics climax piano forte crescendo diminuendo hairpin loud soft contrast written marks'});
menu({menu:'Tools',id:'cx-phrase',label:'Phrase shaping coach: shape the phrases of your last take…',run:()=>open(),group:'Practice tools',order:64,keywords:'phrase phrasing shape high point climax dynamics crescendo musical expression take feedback'});
function openBar(b){open();if(!P.t||!P.list.length)return null;const j=P.list.findIndex(p=>barOf(p.start)<=b&&b<=barOf(p.end));if(j<0){P.view='one';P.msg=`No phrase in this take covers bar ${b}.`;draw();return null}openAt(j);return j}
function openAt(j){open();if(P.list[j]){stopListen();P.k=j;P.view='one';P.att=null;P.msg='';draw()}}
window.SCPhrase={open,close,openAt,openBar,openDyn,openHairpin,openLevels,_t:{levels,judgeLevels,levelWords,hearLevel,hearLevels,listenLevel,finishLevel,runup,hairpins,judgeHairpin,hearHairpin,listenHairpin,finishHairpin,hairpinWords,judgeClimax,hearClimax,listenClimax,finishClimax,writtenPlan,dynReport,stat,piece,KINDW,P,PS,load,target,judge,notesOf,finishTry,tick,planWords,playedWords,cur}};
})();
/* ---- end phrase shaping coach ---- */
