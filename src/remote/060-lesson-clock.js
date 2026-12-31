/* ---------- lesson clock ---------- */
const CL={on:false,cfg:null,P:null,anchor:null,next:0,tm:null,raf:0,code:''};
function cfgFromUI(){return{mode:ST.mode,tempo:ST.tempo,beats:ST.beats,bars:ST.bars,gap:ST.mode==='cr'?ST.gap:0,rounds:ST.mode==='cr'?ST.rounds:1}}
function sel(id,opts,v,lab){return`<label>${lab}<select id="${id}">${opts.map(o=>`<option value="${o[0]}" ${String(o[0])===String(v)?'selected':''}>${o[1]}</option>`).join('')}</select></label>`}
function drawPlay(){const s=R$('remote-play'),r=role(),lag=ST.lag||0;
 s.innerHTML=`<h2>Play along on a call</h2>${rolePick()}
<p>Both devices keep the same beat by the clock, so nobody plays to sound coming through the call. In <b>call and response</b> the teacher plays a phrase, then the student answers. In <b>student plays</b> the student plays to their own click and the teacher listens.</p>
${r==='teacher'?`<div class="rlrow">${sel('rlmode',[['cr','Call and response'],['sl','Student plays, teacher listens']],ST.mode,'Mode')}
<label>Tempo<input type="number" id="rltempo" min="30" max="240" value="${ST.tempo}" style="width:7ch"></label>
${sel('rlbeats',[[2,'2'],[3,'3'],[4,'4'],[5,'5'],[6,'6'],[7,'7']],ST.beats,'Beats in a bar')}
${sel('rlbars',(ST.mode==='cr'?[1,2,4,8]:[4,8,16,32,64]).map(n=>[n,n]),ST.bars,ST.mode==='cr'?'Bars a turn':'Bars')}
${ST.mode==='cr'?sel('rlgap',[[0,'None'],[1,'1 beat'],[2,'2 beats'],[4,'4 beats']],ST.gap,'Rest between turns')+sel('rlrounds',[[2,2],[4,4],[6,6],[8,8]],ST.rounds,'Rounds'):''}</div>
<div class="rlrow"><button type="button" data-rla="mk" ${CL.on?'disabled':''}>Make a start code</button>${CL.code?`<input type="text" class="rlcode" readonly value="${escH(CL.code)}" aria-label="Start code"><button type="button" data-rla="cp">Copy</button>`:''}</div>
<p class="small">Read the code out or paste it in the call’s chat. It starts 30 seconds after you make it, on both devices.</p>
<div class="rlrow"><label>Line the student up with my click (ms)<input type="range" id="rlnudge" min="-300" max="600" step="5" value="${lag+ST.nudge}" style="width:min(320px,70vw)"></label><span id="rlnudgeV">${lag+ST.nudge} ms</span></div>
<p class="small">Your click in the student’s turns is played this much late, so it lines up with what you hear. It starts at the measured lag (${ST.lag!=null?ST.lag+' ms':'not measured: see Lag check'}); move it while the student plays until their playing sits on your click.</p>
<label class="chk"><input type="checkbox" id="rltclick" ${ST.tclick?'checked':''}> Click under the student’s turns</label>`
:`<div class="rlrow"><label>Start code from your teacher<input type="text" class="rlcode" id="rlcode" placeholder="C72-4-2-1-4-12345" autocomplete="off" spellcheck="false"></label><button type="button" data-rla="join" ${CL.on?'disabled':''}>Join</button></div>
<label class="chk"><input type="checkbox" id="rlsclick" ${ST.sclick?'checked':''}> Click while the teacher plays too</label>
<p class="small">Use headphones, so your click doesn’t go into the call. Your click only lines up with your own playing: the teacher’s phrase reaches you a little late, and that’s fine.</p>`}
<p class="small">Both devices go by their own clocks, which phones and computers set automatically. If a device’s clock is off, the turns drift apart by that much: the teacher’s slider can take up a small difference.</p>
<div class="rlstage" id="rlstage" ${CL.on?'':'hidden'}><div id="rlwho" class="rlbig"></div><div class="rlbeat" id="rlbeat"></div><div id="rlsub" class="small"></div>
<div class="rlrow"><button type="button" data-rla="clkstop">Stop</button></div></div>
<p role="status" aria-live="polite" id="rlplaymsg">${escH(CL.msg||'')}</p>
${ST.mode==='cr'&&r==='teacher'&&ST.lag!=null&&ST.gap*60/ST.tempo*1000<ST.lag?`<p class="rlnote">The lag (${ST.lag} ms) is longer than the rest between turns: add a rest so the student’s last note has reached you before you start.</p>`:''}`;
 if(CL.on)tick()}
function startClock(cfg){const ac=AC();if(!ac){CL.msg='This browser can’t play sound from the page.';drawPlay();return}
 CL.cfg=cfg;CL.P=plan(cfg);CL.anchor={ac:ac.currentTime,wall:Date.now()/1000};CL.next=0;CL.on=true;CL.msg='';
 clearInterval(CL.tm);CL.tm=setInterval(sched,25);sched();cancelAnimationFrame(CL.raf);CL.raf=requestAnimationFrame(loop);drawPlay()}
const acAt=w=>CL.anchor.ac+(w-CL.anchor.wall)-((RA.ac&&RA.ac.outputLatency)||0); /* sound leaves the speaker on the wall-clock beat */
function offsetFor(who){return role()==='teacher'&&who==='S'?(((ST.lag||0)+ST.nudge)/1000):0}
function audible(who){if(who==='C'||who==='R')return who==='C';const r=role();if(r==='teacher')return who==='T'||ST.tclick;return who==='S'||ST.sclick}
function sched(){if(!CL.on)return;const ac=RA.ac,E=CL.P.ev,now=ac.currentTime;
 while(CL.next<E.length){const e=E[CL.next],t=acAt(CL.cfg.start+e.t+offsetFor(e.who));if(t>now+.15)break;if(t>now-.01&&audible(e.who))click(Math.max(t,now),e.acc);CL.next++}
 if(acAt(CL.cfg.start+CL.P.len+.6+((ST.lag||0)+Math.max(0,ST.nudge))/1000)<now)stopClock('Finished.')}
function stopClock(m){CL.on=false;clearInterval(CL.tm);cancelAnimationFrame(CL.raf);CL.msg=m||'';R$('rlmini').hidden=true;if(R$('remote-play')&&!R$('rlpanel').hidden&&UI.sec==='play')drawPlay()}
function state(){const now=RA.ac.currentTime,r=role();const rel=w=>now-acAt(CL.cfg.start+w);
 if(rel(0)<0)return{who:'W',left:-rel(0)};
 for(const s of CL.P.seg){const off=offsetFor(s.who),a=rel(s.a+off),z=rel(s.z+off);if(a>=0&&z<0){const b=Math.floor(a/CL.P.b),beat=b%CL.cfg.beats,bar=Math.floor(b/CL.cfg.beats);return{who:s.who,beat,bar,turn:s.turn}}}
 return{who:'G'}}
const WHO={W:'Starting soon',C:'Count-in',T:'Teacher plays',S:'Student plays',R:'Rest',G:'Gap'};
function label(st){const r=role();if(st.who==='W')return`Starts in ${Math.ceil(st.left)} s`;if(st.who==='T')return r==='teacher'?'Your turn':'Teacher plays: listen';
 if(st.who==='S')return r==='student'?'Your turn':(CL.cfg.mode==='cr'?'Student plays: listen':'Student plays');if(st.who==='C')return'Count-in';if(st.who==='R')return'Get ready';return'…'}
function tick(){if(!CL.on)return;const st=state(),w=R$('rlwho'),bt=R$('rlbeat'),sub=R$('rlsub'),stg=R$('rlstage'),L=label(st);
 const mini=R$('rlmini');mini.hidden=!R$('rlpanel').hidden;R$('rlminiT').textContent=L;
 if(!w)return;if(w.textContent!==L)w.textContent=L;stg.className='rlstage '+(st.who==='T'||st.who==='S'?st.who:'');
 const nb=CL.cfg.beats,on=st.beat==null?-1:st.beat;bt.innerHTML=Array.from({length:nb},(_,i)=>`<i class="${i===on&&(st.who!=='W'&&st.who!=='G')?'on':''}"></i>`).join('');
 const turns=CL.cfg.mode==='cr'?CL.cfg.rounds*2:1;sub.textContent=st.who==='T'||st.who==='S'?`Bar ${st.bar+1} of ${CL.cfg.bars}${CL.cfg.mode==='cr'?` · turn ${st.turn+1} of ${turns}`:''} · ${CL.cfg.tempo} bpm`:`${CL.cfg.tempo} bpm, ${nb} beats in a bar`}
function loop(){tick();if(CL.on)CL.raf=requestAnimationFrame(loop)}
function makeCode(){const c=cfgFromUI();c.start=Math.ceil(Date.now()/1000)+30;CL.code=enc(c);startClock(c)}
function joinCode(){const v=R$('rlcode')&&R$('rlcode').value,c=dec(v,Math.floor(Date.now()/1000));
 if(!c){CL.msg='That start code doesn’t look right. It looks like C72-4-2-1-4-12345.';drawPlay();return}
 const d=c.start-Date.now()/1000;if(d<-5){CL.msg='That code’s start time has passed. Ask your teacher for a new one.';drawPlay();return}if(d>600){CL.msg='That code starts more than ten minutes from now: check it, or check this device’s clock.';drawPlay();return}
 startClock(c)}

