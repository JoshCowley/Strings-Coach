/* ---------- lag check ---------- */
const LG={busy:null,rows:[],note:''};
function fmtMs(v){return v==null?'–':Math.round(v)+' ms'}
function drawLag(){const s=R$('remote-lag'),r=role(),d=devLat(),busy=LG.busy;
 const lagLine=ST.lag!=null?`<p class="rlres">Lag (one way): about ${ST.lag} ms${ST.lagAt?` <span class="small">measured ${escH(ST.lagAt)}</span>`:''}</p>`:'<p>No lag measured yet.</p>';
 s.innerHTML=`<h2>Lag check</h2>${rolePick()}
<p>Measures how long sound takes to cross your call, so the <a href="#remote-play">lesson clock</a> can line the teacher’s click up with what the teacher hears.</p>
<h3>1. This device’s own delay</h3><p>Each of you does this once on your own device: speakers on (not headphones), volume up, quiet room. The coach plays six short beeps and listens for them.</p>
<div class="rlrow"><button type="button" data-rla="dev" ${busy?'disabled':''}>${busy==='dev'?'Listening…':'Measure this device'}</button><span>${ST.dev!=null?`This device: <b>${ST.dev} ms</b>${ST.devAt?` (${escH(ST.devAt)})`:''}`:`Not measured: using an estimate of ${Math.round(d.s*1000)} ms`}</span></div>
<h3>2. The call’s lag (both of you, on the call)</h3>
<ol><li>Both: speakers on, not headphones, for this check only. Turn on the music setting from <a href="#remote-setup">Set up the call</a>.</li>
<li>Student: press <b>Answer the beeps</b> and stay quiet.</li><li>Teacher: press <b>Send beeps</b>. Six low beeps go across the call; the student’s device answers each with a high beep.</li></ol>
<div class="rlrow">${r==='student'?`<button type="button" data-rla="ans" ${busy&&busy!=='ans'?'disabled':''}>${busy==='ans'?'Stop answering':'Answer the beeps'}</button>`:`<button type="button" data-rla="send" ${busy?'disabled':''}>${busy==='send'?'Sending…':'Send beeps'}</button>`}</div>
<p role="status" aria-live="polite">${escH(LG.note)}</p>
${LG.rows.length?`<table><thead><tr><th>Beep</th><th>Round trip</th></tr></thead><tbody>${LG.rows.map((x,i)=>`<tr><td>${i+1}</td><td>${x==null?'not heard':fmtMs(x)}</td></tr>`).join('')}</tbody></table>`:''}
${lagLine}
<div class="rlrow"><label>Or type the lag (one way, ms)<input type="number" min="0" max="2000" step="5" id="rllag" value="${ST.lag!=null?ST.lag:''}"></label></div>
<p class="small">How it works: the student’s device always answers ${K*1000} ms after it hears a beep, and each device’s own delay is taken off, so what’s left is the call there and back. Half of that is the one-way figure. Calls change from minute to minute, so check again if the playing starts to feel out.${ST.dev==null?' Measuring each device first makes the answer more accurate.':''}</p>`}
async function devCheck(){if(LG.busy)return;LG.busy='dev';LG.note='';drawLag();
 try{await micOn()}catch(e){LG.busy=null;LG.note=micErr(e);drawLag();return}
 const ac=RA.ac,det=Det(ac.sampleRate,F_SEND,{refractory:.3}),t0=ac.currentTime+.5,Ts=[];for(let i=0;i<6;i++){Ts.push(t0+i*.7);beep(t0+i*.7,F_SEND,.12)}
 const got=Ts.map(()=>null);const f=(x,t)=>det.push(x,t).forEach(o=>{const i=Ts.findIndex((T,k)=>got[k]==null&&o>=T-.005&&o<T+.45);if(i>=0)got[i]=o-Ts[i]});RA.on.push(f);
 await new Promise(r=>setTimeout(r,(t0-ac.currentTime+6*.7+.6)*1000));RA.on=RA.on.filter(x=>x!==f);micOff();
 const ok=got.filter(x=>x!=null);LG.busy=null;
 if(ok.length>=4&&Math.max(...ok)-Math.min(...ok)<.025){ST.dev=Math.round(median(ok)*1000);ST.devAt=new Date().toLocaleDateString();save();LG.note=`This device’s delay is ${ST.dev} ms.`}
 else LG.note=ok.length<4?'The beeps weren’t heard clearly. Use speakers (not headphones), turn the volume up and try again.':'The timings jumped around, so nothing was saved. Try again somewhere quieter.';
 drawLag()}
async function sendBeeps(){if(LG.busy)return;LG.busy='send';LG.rows=[];LG.note='Sending six beeps…';drawLag();
 try{await micOn()}catch(e){LG.busy=null;LG.note=micErr(e);drawLag();return}
 const ac=RA.ac,det=Det(ac.sampleRate,F_ANS,{refractory:.5}),L=devLat().s,t0=ac.currentTime+.6,gap=2.5,Ts=[],got=[];
 for(let i=0;i<6;i++){Ts.push(t0+i*gap);got.push(null);beep(t0+i*gap,F_SEND,.12)}
 const f=(x,t)=>det.push(x,t).forEach(o=>{const i=Ts.findIndex((T,k)=>got[k]==null&&o>T+K-.02&&o<T+K+gap-.1);if(i>=0){got[i]=(o-Ts[i]-L-K)*1000;LG.rows=got.slice(0,i+1);drawLag()}});RA.on.push(f);
 await new Promise(r=>setTimeout(r,(t0-ac.currentTime+6*gap+.3)*1000));RA.on=RA.on.filter(x=>x!==f);micOff();LG.busy=null;LG.rows=got;
 const ok=got.filter(x=>x!=null&&x>-20);
 if(ok.length>=3){const rt=Math.max(0,median(ok));ST.lag=Math.round(rt/2/5)*5;ST.lagAt=new Date().toLocaleString([], {dateStyle:'short',timeStyle:'short'});save();
  LG.note=`Round trip about ${Math.round(rt)} ms, so about ${ST.lag} ms each way.${ok.length<6?` ${6-ok.length} beep${6-ok.length>1?'s weren’t':' wasn’t'} answered.`:''}`}
 else LG.note=got.some(x=>x!=null&&x<=-20)?'The answers came back too soon to be real: the device delays may be off. Measure each device (step 1) and try again.':'Not enough answers came back. Check the student pressed Answer the beeps, both have speakers on and the call’s music setting is on.';
 drawLag()}
async function answerBeeps(){if(LG.busy==='ans'){stopAnswer();return}if(LG.busy)return;LG.busy='ans';LG.n=0;LG.note='Listening for the teacher’s beeps…';drawLag();
 try{await micOn()}catch(e){LG.busy=null;LG.note=micErr(e);drawLag();return}
 const ac=RA.ac,det=Det(ac.sampleRate,F_SEND,{refractory:1.2}),L=devLat();let lastAns=-9;
 LG.f=(x,t)=>det.push(x,t).forEach(o=>{if(o-lastAns<1.2)return;let T=o-L.s+K;if(T<ac.currentTime+.005)T=ac.currentTime+.01;lastAns=o;beep(T,F_ANS,.12);LG.n++;LG.note=`Answered ${LG.n} beep${LG.n>1?'s':''}.${L.est?' (This device’s delay is an estimate: measuring it first makes the check more accurate.)':''}`;drawLag()});
 RA.on.push(LG.f);LG.tm=setTimeout(stopAnswer,90000)}
function stopAnswer(){clearTimeout(LG.tm);micOff();if(LG.busy==='ans'){LG.busy=null;LG.note=LG.n?`Answered ${LG.n} beeps. The teacher’s screen shows the result.`:'Stopped.';drawLag()}}

