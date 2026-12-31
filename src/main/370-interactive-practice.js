/* ===================== Interactive practice (Dec 2026) =====================
   Five pieces that use the practice microphone (PR, the Listen engine) and the score cursor:
   1 Live pitch line (View): a smoothed line of the pitch heard, against the note being aimed at, with sharp/flat shading,
     steadiness and vibrato width. Design follows Pardue & McPherson 2019 (smooth it, show direction, let students turn it off).
   2 Wait for me hint (Practice): after a few seconds stuck on a note, the coach plays it once and names the string and finger.
   3 Looper (Practice; called Mistake looper until Dec 18): loops the weakest bars of the last marked play-through, marking every pass; the tempo rises
     only when the bars come out clean (idea from Rocksmith's Riff Repeater; nothing copied).
   4 Play it games (Tools): note reading, interval leaps and scale climbs answered by playing into the microphone, with stars.
   5 Grow the piece (Practice): the piece starts as a simpler arrangement (window.SCArrange) and grows a stage at a time as
     marked play-throughs pass (idea from adaptive difficulty in Rocksmith+; nothing copied).
   Runs inside the main script, before the window.SCMain anchor. Everything stays on the device.
   Storage: sc-ix (settings), sc-ix-play (game bests), sc-grow (stage progress). window.SCIX. */
{
const IX$=id=>document.getElementById(id);
const ixEsc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ixGet=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(_){return d}};
const ixSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}};
const IXS=Object.assign({line:false,hint:true,hintSec:5,guide:false,pass:80,auto:true},ixGet('sc-ix',{}));
const ixSave=()=>ixSet('sc-ix',IXS);
const ixLv=()=>LV[IX$('plevel')&&IX$('plevel').value]||LV.intermediate;
const ixMode=()=>IX$('pmode')?IX$('pmode').value:'watch';
const ixSetMode=v=>{const s=IX$('pmode');if(s&&s.value!==v){s.value=v;s.dispatchEvent(new Event('change'))}};
const ixNow=()=>ac?ac.currentTime:performance.now()/1000;
const ixName=m=>{try{return wName(m)}catch(_){return String(m)}};
const IXG_N={prelim:'Preliminary',g1:'Grade 1',g2:'Grade 2',g3:'Grade 3',g4:'Grade 4',g5:'Grade 5',g6:'Grade 6',g7:'Grade 7',g8:'Grade 8'};
const IXG_K=Object.keys(IXG_N);
const ixC=(e,sel)=>e.target&&e.target.closest?e.target.closest(sel):null;

document.head.insertAdjacentHTML('beforeend',`<style>
#ixline{position:fixed;z-index:54;right:10px;bottom:44px;width:min(420px,calc(100vw - 20px));background:var(--card);border:1px solid var(--line);border-radius:12px;box-shadow:0 10px 26px rgba(0,0,0,.16);padding:8px 10px 10px}
#ixline .ixh{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:14px}
#ixline .ixh b{font-size:15px}#ixline button{min-height:34px;padding:0 10px;font-size:14px}
#ixline canvas{display:block;width:100%;height:140px;border-radius:8px;background:var(--bg);margin-top:6px}
#ixline .ixr{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:13px;color:var(--mute);margin-top:6px}
#ixline .ixr b{color:var(--ink)}#ixline label{font-size:13px;color:var(--mute);display:flex;gap:6px;align-items:center}
.ixp .ixbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}
.ixp .ixbar button,.ixp .ixbar select{width:auto;min-height:40px;padding:0 14px}
.ixp .ixchips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}
.ixp .ixchips button{width:auto;min-height:36px;padding:0 12px;border-radius:18px}
.ixp .ixchips button[aria-pressed="true"]{background:var(--acc);color:var(--acc-ink);border-color:transparent}
.ixp .ixbig{font:600 22px/1.3 Inter,system-ui,sans-serif;margin:10px 0 4px}
.ixp .ixstaff{background:#fff;border-radius:10px;display:inline-block;padding:4px 8px;min-height:120px}
.ixp .ixstaff svg{display:block}
.ixp .ixstars{font-size:26px;letter-spacing:4px;color:#d29a2a}
.ixp .ixmute{color:var(--mute);font-size:14px}
.ixp .ixok{color:#2e8b57;font-weight:600}.ixp .ixbad{color:#c0392b;font-weight:600}
.ixp ol.ixladder{list-style:none;padding:0;margin:8px 0;display:grid;gap:8px}
.ixp ol.ixladder li{display:flex;gap:10px;align-items:center;flex-wrap:wrap;border:1px solid var(--line);border-radius:10px;padding:8px 10px}
.ixp ol.ixladder li.on{border-color:var(--acc);box-shadow:0 0 0 2px color-mix(in srgb,var(--acc) 25%,transparent)}
.ixp ol.ixladder li .ixst{flex:1 1 200px}.ixp ol.ixladder li button{width:auto;min-height:38px;padding:0 12px}
.ixp .ixmeter{height:10px;border-radius:5px;background:var(--line);overflow:hidden;width:160px}.ixp .ixmeter i{display:block;height:100%;background:#2e8b57}
.ixp table{border-collapse:collapse;font-size:14px;margin:6px 0}.ixp td,.ixp th{border-bottom:1px solid var(--line);padding:4px 8px;text-align:left}
#pres .ixloopbtn{margin-left:6px}
</style>`);
const ixPanel=(id,title)=>{document.body.insertAdjacentHTML('beforeend',`<aside class="cpanel ixp" id="${id}" hidden aria-label="${title}"><div class="cphead"><h2 style="margin:0;font-size:18px">${title}</h2><button type="button" data-ixclose="${id}" aria-label="Close ${title}">✕</button></div><div class="cpin" id="${id}b"></div></aside>`);return IX$(id)};
let ixBack=null;
function ixOpen(id){const P=IX$(id);if(P.hidden){ixBack=document.activeElement;try{if(!IX$('side').hidden)menuOpen(false)}catch(_){}}
 ['ixgrowp','ixloopp','ixplayp','ixtloopp'].forEach(x=>{if(x!==id&&IX$(x))IX$(x).hidden=true});P.hidden=false;const b=P.querySelector('[data-ixclose]');b&&b.focus()}
function ixClose(id){const P=IX$(id);if(!P||P.hidden)return;P.hidden=true;if(id==='ixplayp')gameStop();try{ixBack&&ixBack.focus&&ixBack.focus()}catch(_){}}
document.addEventListener('click',e=>{const b=ixC(e,'[data-ixclose]');if(b)ixClose(b.dataset.ixclose)});
addEventListener('keydown',e=>{if(e.key!=='Escape')return;for(const id of ['ixgrowp','ixloopp','ixplayp','ixtloopp'])if(IX$(id)&&!IX$(id).hidden){e.stopPropagation();ixClose(id);return}});

/* ---------- shared: every analysis frame of the practice microphone ---------- */
const IXF={hist:[],ring:[],ema:null,tgt:null,tgtSince:0,cand:null,candSince:0};
{const _of=onFrame;onFrame=function(f){try{return _of(f)}finally{try{ixFrame(f)}catch(e){console.error(e)}}}}
function ixFrame(f){
 lineFrame(f);
 if(GM.on)gameFrame(f);
}

/* ================= 1 Live pitch line ================= */
document.body.insertAdjacentHTML('beforeend',`<section id="ixline" hidden aria-label="Live pitch line"><div class="ixh"><span><b>Live pitch line</b> <span id="ixlnote" class="ixmute"></span></span><span><button type="button" id="ixlmic">🎙 Listen</button> <button type="button" id="ixlx" aria-label="Close the live pitch line">✕</button></span></div>
<canvas id="ixlcv" width="840" height="280" role="img" aria-label="Your pitch over the last five seconds: above the middle is sharp, below is flat"></canvas>
<div class="ixr" id="ixlread" aria-live="polite"></div>
<div class="ixr"><label><input type="checkbox" id="ixlguide"> Guide tone (wear headphones)</label><span>Above the line: sharp · below: flat · the green band is in tune at your level</span></div></section>`);
function lineShow(on){IXS.line=!!on;ixSave();IX$('ixline').hidden=!on;if(on){lineMicBtn();lineDraw()}else guideOff();try{SCMenu.refresh()}catch(_){}}
function lineMicBtn(){const b=IX$('ixlmic');if(b)b.hidden=!!PR.on}
IX$('ixlx').addEventListener('click',()=>lineShow(false));
IX$('ixlmic').addEventListener('click',async()=>{await micOn();lineMicBtn()});
IX$('ixlguide').checked=!!IXS.guide;
IX$('ixlguide').addEventListener('change',e=>{IXS.guide=e.target.checked;ixSave();if(!IXS.guide)guideOff()});
/* the note aimed at: the current written note while practising, otherwise the nearest semitone (with a little hysteresis) */
function lineTarget(mf,now){
 const md=ixMode();
 if(PR.running&&(md==='wait'||md==='mark')&&events[cur]&&events[cur].ms.length===1)return events[cur].ms[0];
 if(GM.on&&GM.want!=null)return GM.want;
 const r=Math.round(mf);
 if(IXF.tgt==null||Math.abs(mf-IXF.tgt)>.6){if(IXF.cand!==r){IXF.cand=r;IXF.candSince=now}if(IXF.tgt==null||now-IXF.candSince>.12)IXF.tgt=r}
 return IXF.tgt;
}
function lineFrame(f){
 if(IX$('ixline').hidden)return;
 const now=f.time;
 if(f.voiced&&f.clarity>.6){
  IXF.ring.push(f.m);if(IXF.ring.length>5)IXF.ring.shift();
  const med=IXF.ring.slice().sort((a,b)=>a-b)[IXF.ring.length>>1];
  IXF.ema=IXF.ema==null||Math.abs(med-IXF.ema)>.7?med:IXF.ema+.35*(med-IXF.ema);
  const tg=lineTarget(IXF.ema,now);IXF.hist.push({t:now,c:(IXF.ema-tg)*100,tg});
 }else{IXF.ring=[];IXF.ema=null;IXF.hist.push({t:now,c:null,tg:null})}
 while(IXF.hist.length&&IXF.hist[0].t<now-5.5)IXF.hist.shift();
 guideTick();
 if(!IXF.raf)IXF.raf=requestAnimationFrame(()=>{IXF.raf=0;lineDraw()});
}
/* steadiness and vibrato from the last 0.8 s of one held note */
function lineStats(){
 const H=IXF.hist;if(!H.length)return null;const last=H[H.length-1];if(last.c==null)return null;
 const seg=[];for(let i=H.length-1;i>=0;i--){const h=H[i];if(h.c==null||h.tg!==last.tg||last.t-h.t>.8)break;seg.unshift(h)}
 if(seg.length<20)return{c:last.c,tg:last.tg};
 const n=seg.length,mt=seg.reduce((s,h)=>s+h.t,0)/n,mc=seg.reduce((s,h)=>s+h.c,0)/n;
 let sxy=0,sxx=0;for(const h of seg){sxy+=(h.t-mt)*(h.c-mc);sxx+=(h.t-mt)**2}const k=sxx?sxy/sxx:0;
 const d=seg.map(h=>h.c-mc-k*(h.t-mt)),sd=Math.sqrt(d.reduce((s,x)=>s+x*x,0)/n);
 let zc=0;for(let i=1;i<n;i++)if((d[i-1]<0)!==(d[i]<0))zc++;
 const span=seg[n-1].t-seg[0].t,hz=span>0?zc/2/span:0,srt=d.slice().sort((a,b)=>a-b),w=srt[Math.floor(n*.95)]-srt[Math.floor(n*.05)];
 return{c:mc,tg:last.tg,sd,vib:hz>=3.5&&hz<=8.5&&w>=10?{hz,w}:null,drift:k};
}
function lineDraw(){
 const cv=IX$('ixlcv');if(!cv||IX$('ixline').hidden)return;
 const W=cv.width,H=cv.height,x=cv.getContext('2d'),L0=ixLv(),TBS=window.SCTB/*TB5*/,L={c:TBS?TBS.green(L0.c):L0.c,ms:L0.ms},R=60,yOf=c=>H/2-Math.max(-R,Math.min(R,c))/R*(H/2-14);
 const cs=getComputedStyle(document.documentElement),ink=cs.getPropertyValue('--ink').trim()||'#222',mute=cs.getPropertyValue('--mute').trim()||'#777';
 x.clearRect(0,0,W,H);
 x.fillStyle=TBS/*TB6*/?TBS.zone('sh',1):'rgba(192,57,43,.08)';x.fillRect(0,0,W,yOf(L.c));x.fillStyle=TBS?TBS.zone('fl',1):'rgba(47,111,179,.08)';x.fillRect(0,yOf(-L.c),W,H-yOf(-L.c));
 x.fillStyle=TBS?TBS.zone('ok',1):'rgba(46,139,87,.16)';x.fillRect(0,yOf(L.c),W,yOf(-L.c)-yOf(L.c));if(TBS){TBS.hatch(x,0,0,W,yOf(L.c),'sh');TBS.hatch(x,0,yOf(-L.c),W,H-yOf(-L.c),'fl')}
 x.strokeStyle=mute;x.globalAlpha=.5;x.setLineDash([4,6]);x.beginPath();x.moveTo(0,H/2);x.lineTo(W,H/2);x.stroke();x.setLineDash([]);x.globalAlpha=1;
 x.font='20px Inter,system-ui,sans-serif';x.fillStyle=mute;x.fillText('sharp',8,24);x.fillText('flat',8,H-10);
 const Hs=IXF.hist;if(!Hs.length){x.fillStyle=mute;x.fillText(PR.on?'Play a long note…':'Press Listen, then play',W/2-120,H/2-12);return}
 const t1=Hs[Hs.length-1].t,xs=t=>W-(t1-t)/5*W;
 x.lineWidth=5;x.lineCap='round';let prev=null,lastTg=null;
 for(const h of Hs){
  if(h.c==null){prev=null;continue}
  if(h.tg!==lastTg){lastTg=h.tg;x.fillStyle=ink;x.font='600 20px Inter,system-ui,sans-serif';x.fillText(ixName(h.tg),Math.min(W-60,Math.max(4,xs(h.t))),H/2+28)}
  const px=xs(h.t),py=yOf(h.c);
  if(prev&&prev.tg===h.tg){x.strokeStyle=TBS/*TB7*/?TBS.tc(h.c,L.c):h.c>L.c?'#c0392b':h.c<-L.c?'#2f6fb3':'#2e8b57';x.beginPath();x.moveTo(prev.x,prev.y);x.lineTo(px,py);x.stroke()}
  prev={x:px,y:py,tg:h.tg};
 }
 const s=lineStats(),rd=IX$('ixlread'),nt=IX$('ixlnote');
 if(!s){rd.innerHTML='<span>Silence</span>';nt.textContent='';return}
 const c=Math.round(s.c);nt.textContent=ixName(s.tg);
 let h=`<span><b>${c===0||Math.abs(c)<=Math.min(5,L.c)?'In tune':Math.abs(c)+' cents '+(c>0?'sharp':'flat')}</b></span>`;
 if(s.sd!=null)h+=`<span>Steadiness: <b>${s.sd<4?'very steady':s.sd<8?'steady':s.sd<15?'wavering':'unsteady'}</b></span>`;
 if(s.vib)h+=`<span>Vibrato: <b>about ${Math.round(s.vib.w)} cents wide, ${s.vib.hz.toFixed(1)} per second</b></span>`;
 else if(s.drift!=null&&Math.abs(s.drift)>25)h+=`<span>Pitch is <b>${s.drift>0?'creeping up':'sinking'}</b></span>`;
 rd.innerHTML=h;
}
/* guide tone: a soft sine on the target note, only while the student is aiming at a written note */
const GD={o:null,g:null,m:null};
function guideTick(){
 const md=ixMode(),want=IXS.guide&&!IX$('ixline').hidden&&((PR.running&&(md==='wait'||md==='mark')&&events[cur]&&events[cur].ms.length===1)||(GM.on&&GM.want!=null));
 if(!want){guideOff();return}
 const m=GM.on&&GM.want!=null?GM.want:events[cur].ms[0];if(GD.m===m)return;
 if(!ac)return;
 if(!GD.o){GD.o=ac.createOscillator();GD.g=ac.createGain();GD.g.gain.value=0;GD.o.type='sine';GD.o.connect(GD.g);GD.g.connect(ac.destination);GD.o.start()}
 GD.m=m;GD.o.frequency.setTargetAtTime(440*Math.pow(2,(m-69)/12),ac.currentTime,.02);GD.g.gain.setTargetAtTime(.05,ac.currentTime,.05);
}
function guideOff(){if(GD.o){try{GD.g.gain.setTargetAtTime(0,ac.currentTime,.03);const o=GD.o;setTimeout(()=>{try{o.stop()}catch(_){}},200)}catch(_){}}GD.o=GD.g=GD.m=null}

/* ================= 2 Wait for me: a hint when stuck ================= */
const HN={cur:-1,since:0,done:false};
function hintTick(){
 if(!(IXS.hint&&PR.running&&ixMode()==='wait'&&events[cur])){HN.cur=-1;return}
 const now=performance.now();
 if(cur!==HN.cur){HN.cur=cur;HN.since=now;HN.done=false;return}
 if(HN.done||now-HN.since<IXS.hintSec*1000)return;
 HN.done=true;hintPlay();
}
function hintPlay(){
 const e=events[cur],c=sol[cur];if(!e)return;
 const nm=e.ms.map(ixName).join(' + ');
 /* the coach's own note would be heard by the microphone: mark it as already heard, so the student must play it after */
 if(e.ms.length===1){PR.need=true;PR.needM=e.ms[0]}else PR.cNeed=true;
 try{audio();if(ac){const t=ac.currentTime+.05;e.ms.forEach(m=>voice(m,t,1.1))}}catch(_){}
 let how='';
 if(!inst.wind&&c&&c.ms){how=c.ms.map((m,k)=>{const f=c.fs[k];return `${ixEsc(ixName(m))} on the ${ixEsc(inst.str[c.ss[k]])} string, ${f===0?'open':f==='T'?'thumb':'finger '+f}`}).join('; ')}
 else if(inst.wind)how='the fingering chart shows which keys to press';
 prMsg(`<b>Listen: this is ${ixEsc(nm)}.</b> ${how?'Play '+how+'.':''} <button type="button" data-ixhint>Hear it again</button>`,true);
 try{setCur(cur,true)}catch(_){}
}
document.addEventListener('click',e=>{if(ixC(e,'[data-ixhint]')){HN.since=performance.now();hintPlay()}});
setInterval(()=>{try{hintTick();loopTick()}catch(e){console.error(e)}},200);

/* ================= 3 Mistake looper ================= */
const LP={on:false,passing:false,iA:0,iB:0,b0:0,nb:2,rate:.7,full:1,cleanFull:0,passes:[],last:null,stopAt:null,waitT:null};
ixPanel('ixloopp','Looper');
/* Practice loop after each take (Josh, Dec 15): the teacher sets these on this device in teacher mode */
const TL_DEF={auto:true,reps:3,start:.6,maxBars:4,secs:2,hold:true,skip:true,retry:false};
/* every loop finished or skipped goes in sc-ix-loop (last 50); skips show in the summary for the teacher */
function loopLog(o){const L=ixGet('sc-ix-loop',[]);try{L.push(Object.assign({d:new Date().toLocaleDateString('en-CA'),t:new Date().toISOString(),piece:pieceName()},o))}catch(_){}ixSet('sc-ix-loop',L.slice(-50))}
const TL=Object.assign({},TL_DEF,ixGet('sc-ix-tloop',{}));
const tlSave=()=>ixSet('sc-ix-tloop',TL);
const ixTeacher=()=>{try{return roleOf()==='teacher'}catch(_){return document.documentElement.dataset.role==='teacher'}};
/* trouble in each bar of the last take: wrong and missed count 2, other slips 1 */
function barBad(){const M=ixM(),bad=new Array(M.length).fill(0);PR.res.forEach((r,i)=>{if(!r||!events[i])return;const w=r.st==='ok'?0:r.st==='wrong'||r.st==='missed'?2:1;bad[barIdx(events[i].q)]+=w});return bad}
/* sections of 1 to maxBars bars around the worst bars, at most n of them, in the order of the piece */
function planSections(maxBars,n){
 const bad=barBad(),used=new Array(bad.length).fill(false),out=[];
 const order=bad.map((v,i)=>i).filter(i=>bad[i]>0).sort((a,b)=>bad[b]-bad[a]||a-b);
 for(const b of order){if(out.length>=n)break;if(used[b])continue;let a=b,e=b;
  while(e-a+1<maxBars){const L=a>0&&!used[a-1]?bad[a-1]:-1,R=e<bad.length-1&&!used[e+1]?bad[e+1]:-1;if(Math.max(L,R)<=0)break;if(R>=L)e++;else a--}
  let sum=0;for(let k=a;k<=e;k++)sum+=bad[k];if(sum<2)continue;
  for(let k=Math.max(0,a-1);k<=Math.min(bad.length-1,e+1);k++)used[k]=true;out.push({b0:a,nb:e-a+1,bad:sum})}
 return out.sort((x,y)=>x.b0-y.b0);
}
/* speeds for the repeats: the first at the teacher's starting speed, speeding up each time, the last at full speed */
function planRates(full,start,reps){const r0=Math.max(.3,full*start);if(reps<=1)return[Math.round(r0*100)/100];const out=[];for(let k=0;k<reps;k++)out.push(Math.round((r0+(full-r0)*k/(reps-1))*100)/100);return out}
const barsTxt=x=>x.nb>1?`bars ${x.b0+1}–${x.b0+x.nb}`:`bar ${x.b0+1}`;
function planStart(secs){
 if(LP.on)loopStop();clearTimeout(LP.autoT);
 const full=Math.min(RATE,1)>=.3?Math.min(RATE,1):1;
 LP.plan={piece:pieceName(),secs,k:0,good:0,tries:0,done:false,full,rates:planRates(full,TL.start,TL.reps),hold:TL.hold};
 ixSet('sc-ix-plan',{piece:LP.plan.piece,secs,hold:TL.hold,d:Date.now()});
 planSection();LP.last=`Get ready: ${barsTxt(secs[0])} first.`;ixOpen('ixloopp');loopDraw();
 LP.autoT=setTimeout(()=>{if(LP.plan&&!LP.plan.done&&!LP.on&&!IX$('ixloopp').hidden)loopStart()},3500);
}
function planSection(){const P=LP.plan,x=P.secs[P.k];LP.b0=x.b0;LP.nb=x.nb;LP.full=P.full;P.good=0;P.tries=0;LP.rate=P.rates[0]}
function planEnd(skipped){
 const P=LP.plan;if(!P)return;clearTimeout(LP.autoT);if(LP.on)loopStop();
 if(skipped&&!P.done)loopLog({skip:true,auto:true,bars:P.secs.slice(P.k).map(x=>`${x.b0+1}-${x.b0+x.nb}`).join(', '),done:Math.min(P.good,P.rates.length),of:P.rates.length,left:P.secs.length-P.k});
 P.done=true;LP.after=P.piece;localStorage.removeItem('sc-ix-plan');
 LP.last=skipped?'Loop skipped. You can play the whole piece now. Your teacher will see the skip in your practice summary.':`All ${P.secs.length>1?P.secs.length+' sections':'the loops'} done. Now play the whole piece again.`;
 try{setCur(0,true);off=0}catch(_){}loopDraw();
}
/* hold the whole piece while a loop from the last take is still to do (also after a reload) */
function planPending(){if(LP.plan)return !LP.plan.done&&LP.plan.hold;const s=ixGet('sc-ix-plan',null);return !!(s&&s.hold&&s.piece===pieceName())}
{const _ps=prStart;prStart=function(){
 if(!LP.passing&&['mark','wait'].includes(ixMode())&&planPending()){
  if(!LP.plan){const s=ixGet('sc-ix-plan',null);LP.plan={piece:s.piece,secs:s.secs,k:0,good:0,tries:0,done:false,full:1,rates:planRates(1,TL.start,TL.reps),hold:true};planSection()}
  prMsg(`<b>Loop ${ixEsc(barsTxt(LP.plan.secs[LP.plan.k]))} first.</b> The whole piece opens again once the loops are done, or press Skip in the Looper.`,true);ixOpen('ixloopp');loopDraw();return}
 return _ps.apply(this,arguments)}}
const ixM=()=>song&&song.measures&&song.measures.length?song.measures:[{q:0,len:4}];
function barIdx(q){const M=ixM();let b=0;for(let i=0;i<M.length;i++)if(M[i].q<=q+1e-6)b=i;else break;return b}
/* the bars of the last marked take with the most trouble: wrong and missed count double */
function weakBars(nb){
 const M=ixM(),bad=new Array(M.length).fill(0);let any=false;
 PR.res.forEach((r,i)=>{if(!r||!events[i])return;const w=r.st==='ok'?0:r.st==='wrong'||r.st==='missed'?2:1;if(w)any=true;bad[barIdx(events[i].q)]+=w});
 if(!any)return null;
 let best=0,bs=-1;for(let b=0;b+nb<=M.length;b++){let s=0;for(let k=0;k<nb;k++)s+=bad[b+k];if(s>bs){bs=s;best=b}}
 return best;
}
function loopRange(){
 const M=ixM(),b1=Math.min(M.length-1,LP.b0+LP.nb-1),qA=M[LP.b0].q,qB=M[b1].q+M[b1].len;
 let iA=events.findIndex(e=>e.q>=qA-1e-6),iB=-1;events.forEach((e,i)=>{if(e.q<qB-1e-6)iB=i});
 if(iA<0)iA=events.length-1;if(iB<iA)iB=iA;LP.iA=iA;LP.iB=iB;
 const nx=events[iB+1];LP.stopAt=nx?nx.t:dur;
}
function loopOpen(fromTake){
 if(!events.length){msg('Open a piece first.',1);return}
 if(LP.plan&&LP.plan.done)LP.plan=null;
 if(!LP.on&&!LP.plan)LP.passes=[];
 if(fromTake){const b=weakBars(LP.nb);LP.b0=b==null?0:b}
 LP.b0=Math.max(0,Math.min(LP.b0,ixM().length-1));
 if(!LP.on){LP.rate=Math.max(.5,Math.round(Math.min(RATE,1)*.7*20)/20);LP.full=Math.min(RATE,1)>=.5?Math.min(RATE,1):1}
 ixOpen('ixloopp');loopDraw();
}
function loopDraw(){
 const B=IX$('ixlooppb');if(!B)return;if(LP.plan){planDraw(B);return}const M=ixM();loopRange();
 const e0=events[LP.iA],e1=events[LP.iB],last=LP.passes.slice(-8);
 B.innerHTML=`<p>Loop the hard bars slowly. Every time through is marked; the speed goes up only when the bars come out clean, until they’re clean at full speed twice.</p>
 <div class="ixbar"><span>Bars</span><button type="button" data-lp="prev" aria-label="Earlier bars">◀</button><b>${LP.b0+1}${LP.nb>1?'–'+Math.min(M.length,LP.b0+LP.nb):''}</b><button type="button" data-lp="next" aria-label="Later bars">▶</button>
 <select id="ixlpn" aria-label="How many bars">${[1,2,3,4].map(n=>`<option value="${n}"${n===LP.nb?' selected':''}>${n} bar${n>1?'s':''}</option>`).join('')}</select>
 ${PR.res.some(r=>r&&r.st!=='ok')?'<button type="button" data-lp="weak">Pick my weakest bars</button>':''}</div>
 <p class="ixmute">${e0?ixEsc(e0.ns.map(n=>ixName(n.m)).join(' + ')):''} to ${e1?ixEsc(e1.ns.map(n=>ixName(n.m)).join(' + ')):''} · ${LP.iB-LP.iA+1} notes</p>
 <div class="ixbar"><span>Start at</span><b>${Math.round(LP.rate*100)}%</b><span class="ixmute">of the tempo (full speed is ${Math.round(LP.full*100)}%)</span></div>
 <div class="ixbar">${LP.on?'<button type="button" class="primary" data-lp="stop">■ Stop looping</button>':'<button type="button" class="primary" data-lp="go">▶ Start looping</button><button type="button" data-lp="slower">Slower</button><button type="button" data-lp="faster">Faster</button>'}<button type="button" data-lp="skip" data-help="Skip the Looper|Leave the loop and carry on. Each skip is listed in the practice summary for your teacher.">⏭ Skip</button></div>
 <div aria-live="polite">${LP.last?`<p class="ixbig">${ixEsc(LP.last)}</p>`:''}</div>
 ${last.length?`<table><tr><th>Pass</th><th>Speed</th><th>Green notes</th></tr>${last.map(p=>`<tr><td>${p.n}</td><td>${Math.round(p.rate*100)}%</td><td class="${p.clean?'ixok':''}">${p.ok} of ${p.tot}${p.clean?' ✓ clean':''}</td></tr>`).join('')}</table>`:''}
 <p class="ixmute">Wear headphones if the coach is playing along, so the microphone hears only you. The marking level is the one in Practice settings.</p>`;
}
IX$('ixloopp').addEventListener('change',e=>{if(e.target.id==='ixlpn'){LP.nb=+e.target.value;loopDraw()}});
IX$('ixloopp').addEventListener('click',e=>{const b=ixC(e,'[data-lp]');if(!b)return;const k=b.dataset.lp,M=ixM();
 if(LP.plan){if(k==='go'){clearTimeout(LP.autoT);loopStart()}else if(k==='stop')loopStop('Paused. Press Go on when you’re ready.');else if(k==='skip')planEnd(true);
  else if(k==='whole'){LP.plan=null;ixClose('ixloopp');ixSetMode('mark');prStart();return}else if(k==='close'){LP.plan=null;ixClose('ixloopp');return}else if(k==='tset'){tlOpen();return}
  loopDraw();return}
 if(k==='prev'&&!LP.on)LP.b0=Math.max(0,LP.b0-1);else if(k==='next'&&!LP.on)LP.b0=Math.min(M.length-1,LP.b0+1);
 else if(k==='weak'&&!LP.on){const w=weakBars(LP.nb);if(w!=null)LP.b0=w}
 else if(k==='slower'&&!LP.on)LP.rate=Math.max(.4,Math.round((LP.rate-.05)*20)/20);else if(k==='faster'&&!LP.on)LP.rate=Math.min(LP.full,Math.round((LP.rate+.05)*20)/20);
 else if(k==='go')loopStart();else if(k==='stop')loopStop('Stopped.');
 else if(k==='skip'){loopLog({skip:true,bars:`${LP.b0+1}-${LP.b0+LP.nb}`,passes:LP.passes.length});if(LP.on)loopStop();LP.passes=[];LP.last=null;ixClose('ixloopp');
  try{prMsg('<b>Looper skipped.</b> Your teacher will see the skip in your practice summary.',true)}catch(_){}return}
 loopDraw()});
/* light band behind the bars being looped, in the notation itself */
let IXSTV=[];
const ixRS0=renderScore;
renderScore=function(){
 const VF=window.Vex&&Vex.Flow,SP=VF&&VF.Stave&&VF.Stave.prototype,d0=SP&&SP.draw;IXSTV=[];
 if(d0)try{SP.draw=function(){try{IXSTV.push({x:this.getX(),w:this.getWidth(),y:this.getYForLine(0),y4:this.getYForLine(4)})}catch(_){}return d0.apply(this,arguments)}}catch(_){}
 try{return ixRS0.apply(this,arguments)}finally{if(d0)SP.draw=d0;try{loopHL()}catch(_){}}
};
function loopHLOn(){const P=IX$('ixloopp');return !!(events.length&&(LP.on||LP.plan&&!LP.plan.done||P&&!P.hidden))}
function loopHL(){
 const svg=SCG&&SCG.svg;if(!svg)return;for(const o of svg.querySelectorAll('#ixlphl'))o.remove();
 if(!loopHLOn())return;
 if(!IXSTV.length){if(!loopHL.busy&&typeof renderScore==='function'){loopHL.busy=true;try{renderScore()}finally{loopHL.busy=false}}return}
 const M=ixM(),b0=Math.max(0,Math.min(LP.b0,M.length-1)),b1=Math.min(M.length-1,b0+LP.nb-1);if(!IXSTV[b0]||!IXSTV[b1])return;
 /* one brush stroke per line of music the looped bars sit on (a loop can wrap onto the next line) */
 const rows=[];for(let b=b0;b<=b1;b++){const S=IXSTV[b];if(!S)continue;const R=rows[rows.length-1];
  if(R&&Math.abs(R.y-S.y)<1&&S.x>=R.x1-1)R.x1=S.x+S.w;else rows.push({y:S.y,y4:S.y4,x0:S.x,x1:S.x+S.w,b})}
 if(!rows.length)return;
 const NS='http://www.w3.org/2000/svg',doc=svg.ownerDocument,g=doc.createElementNS(NS,'g');
 g.setAttribute('id','ixlphl');g.setAttribute('aria-hidden','true');g.setAttribute('class','ixlphl');
 g.setAttribute('data-b0',String(b0));g.setAttribute('data-b1',String(b1));g.setAttribute('data-x',String(rows[0].x0+2));
 const C='#1fb3a6',mk=(d,o)=>{const p=doc.createElementNS(NS,'path');p.setAttribute('d',d);for(const k in o)p.setAttribute(k,o[k]);g.appendChild(p)};
 for(const R of rows){const x0=R.x0+2,x1=R.x1-2,L=Math.max(10,x1-x0),sp=(R.y4-R.y)/4||10,H=(R.y4-R.y)+sp*2.6,cx=x0+L/2,cy=(R.y+R.y4)/2,
   seed=(R.b+1)*2654435761^Math.round(L)*40503^Math.round(R.y)*9973,r=ixRnd(seed);
  const d1=ixBrush(cx,cy,L,H,r,1),d2=ixBrush(cx+(r()-.5)*L*.06,cy+(r()-.5)*sp*.5,L*.9,H*.7,r,.7);
  mk(d1,{class:'ixw1',fill:C,'fill-opacity':'.17'});mk(d2,{class:'ixw2',fill:C,'fill-opacity':'.12'});
  /* a few dry-brush streaks running along the stroke */
  for(let k=0;k<3;k++){const yy=cy+(r()-.5)*H*.62,ll=L*(.35+r()*.45),xx=x0+r()*(L-ll)+ll/2;
   mk(ixBrush(xx,yy,ll,sp*(.2+r()*.25),r,.3),{class:'ixw4',fill:C,'fill-opacity':'.08'})}
  mk(d1,{class:'ixw3',fill:'none',stroke:C,'stroke-opacity':'.32','stroke-width':'.8','stroke-linejoin':'round'})}
 svg.insertBefore(g,svg.firstChild);
}
/* small seeded random so the stroke keeps its shape every time the score is redrawn */
function ixRnd(seed){let s=(seed>>>0)||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return((s>>>0)%10000)/10000}}
/* outline of a long horizontal brush stroke centred at cx,cy (length L, height H): blunt loaded start, uneven
   wavy edges, a slightly thinner dry tail. w = how wobbly. Returns an SVG path d */
function ixBrush(cx,cy,L,H,r,w){const N=Math.max(10,Math.min(60,Math.round(L/12))),top=[],bot=[],
  p1=r()*6.28,p2=r()*6.28,p3=r()*6.28,f1=1.3+r()*1.2,f2=3.5+r()*3,tilt=(r()-.5)*H*.12,bow=(r()-.5)*H*.1;
 for(let i=0;i<=N;i++){const t=i/N,x=cx-L/2+L*t+(i&&i<N?(r()-.5)*L/N*.5:0),
   sn=Math.sin(Math.PI*(.015+.97*t)),prof=Math.pow(sn,t<.5?.16:.4)*(1-.12*t*t),mid=cy+tilt*(t-.5)+bow*Math.sin(Math.PI*t),
   e=(a,b)=>H*.045*w*(Math.sin(f1*Math.PI*2*t+a)+.5*Math.sin(f2*Math.PI*2*t+b))+(r()-.5)*H*.03*w;
  top.push([x,mid-H/2*prof+e(p1,p2)]);bot.push([x,mid+H/2*prof+e(p3,p1)])}
 const pts=top.concat(bot.reverse()),n=pts.length,f=v=>v.toFixed(1);
 let d='M'+f((pts[n-1][0]+pts[0][0])/2)+' '+f((pts[n-1][1]+pts[0][1])/2);
 for(let i=0;i<n;i++){const p=pts[i],q=pts[(i+1)%n];d+='Q'+f(p[0])+' '+f(p[1])+' '+f((p[0]+q[0])/2)+' '+f((p[1]+q[1])/2)}
 return d+'Z'}
{const ixSum0=summaryText;summaryText=function(days=7){const t=ixSum0.apply(this,arguments);try{
 const since=new Date(Date.now()-(days||7)*864e5).toLocaleDateString('en-CA'),E=ixGet('sc-ix-loop',[]).filter(x=>x&&x.d>=since);if(!E.length)return t;
 const sk=E.filter(x=>x.skip),fin=E.length-sk.length,L=t.split('\n'),add=['',`Looper: ${fin} loop${fin===1?'':'s'} finished, ${sk.length} skipped.`];
 sk.slice(-8).forEach(x=>add.push(`  Skipped ${x.d}: ${x.piece||'Untitled'}, bars ${String(x.bars||'').replace(/-/g,'–')}${x.of?` (after ${x.done||0} of ${x.of} repeats${x.left>1?', '+x.left+' sections left':''})`:` (after ${x.passes||0} pass${x.passes===1?'':'es'})`}`));
 if(sk.length>8)add.push(`  …and ${sk.length-8} earlier skip${sk.length-8>1?'s':''}`);
 L.splice(Math.max(3,L.length-2),0,...add);return L.join('\n')}catch(_){return t}}}
const ixLD0=loopDraw;loopDraw=function(){const r=ixLD0.apply(this,arguments);try{loopHL()}catch(_){}try{lxSync()}catch(_){}return r};
/* the Looper's X (and Esc) is the skip: it stops the loop, ends a pending loop and notes the skip for the teacher */
function lxSkippable(){const P=LP.plan;return P?!P.done:!!(LP.on||LP.passes.length)}
function lxSync(){const b=IX$('ixloopp')&&IX$('ixloopp').querySelector('[data-ixclose]');if(!b)return;const k=lxSkippable();
 b.classList.toggle('ixxskip',k);b.textContent=k?'Skip ✕':'✕';
 b.setAttribute('aria-label',k?'Skip the loop and close the Looper':'Close Looper');
 if(k)b.dataset.help='Skip the loop|Stops the loop and closes the Looper. Each skip is listed in the practice summary for your teacher.';else delete b.dataset.help}
function loopExit(){
 const P=LP.plan;
 if(P&&!P.done){planEnd(true);ixClose('ixloopp');try{prMsg('<b>Loop skipped.</b> You can play the whole piece now. Your teacher will see the skip in your practice summary.',true)}catch(_){}return}
 if(!P&&(LP.on||LP.passes.length)){loopLog({skip:true,bars:`${LP.b0+1}-${LP.b0+LP.nb}`,passes:LP.passes.length});if(LP.on)loopStop();LP.passes=[];LP.last=null;ixClose('ixloopp');
  try{prMsg('<b>Looper skipped.</b> Your teacher will see the skip in your practice summary.',true)}catch(_){}return}
 if(P)LP.plan=null;if(LP.on)loopStop();ixClose('ixloopp')}
IX$('ixloopp').addEventListener('click',e=>{if(!ixC(e,'[data-ixclose]'))return;e.stopPropagation();e.preventDefault();loopExit()},true);
addEventListener('keydown',e=>{if(e.key!=='Escape'||!IX$('ixloopp')||IX$('ixloopp').hidden)return;e.stopPropagation();e.preventDefault();loopExit()},true);
document.head.insertAdjacentHTML('beforeend','<style>#ixloopp .cphead [data-ixclose]{min-width:44px;min-height:44px;font-size:20px;font-weight:700;border:2px solid var(--line);border-radius:10px}#ixloopp .cphead .ixxskip{font-size:16px;padding:0 12px;border-color:var(--acc);color:var(--acc)}</style>');
const ixCl0=ixClose;ixClose=function(id){const r=ixCl0.apply(this,arguments);if(id==='ixloopp')try{loopHL()}catch(_){}return r};
function loopStart(){
 if(PR.running)prStop(true);
 LP.on=true;if(!LP.plan||!LP.passes.length&&LP.plan.k===0)LP.passes=[];LP.cleanFull=0;LP.last='Get ready…';if(LP.rate0==null)LP.rate0=RATE;loopPass();
}
function loopStop(why){
 LP.on=false;clearTimeout(LP.waitT);
 if(LP.passing){LP.passing=false;prStop(true)}
 if(LP.rate0!=null){try{setRate(LP.rate0);IX$('bpm').value=Math.round(baseBpm()*RATE)}catch(_){}LP.rate0=null}
 if(why)LP.last=why;loopDraw();
}
async function loopPass(){
 if(!LP.on)return;
 if(!PR.on){await micOn();if(!PR.on){loopStop('The microphone is needed for the looper.');return}}
 ixSetMode('mark');loopRange();
 stop();clearPaint();PR.worm=false;PR.res=[];PR.frames=[];PR.cfr=[];PR.tg=[];PR.chSince=null;PR.cNeed=false;PR.chHeard=null;PR.need=false;PR.needM=null;
 setRate(LP.rate);try{IX$('bpm').value=Math.round(baseBpm()*RATE)}catch(_){}
 PR.judged=LP.iA-1;PR.running=true;PR.started=false;LP.passing=true;syncPlay();
 setCur(LP.iA,true);off=events[LP.iA].t;
 LP.last=LP.plan?`${barsTxt(LP.plan.secs[LP.plan.k])[0].toUpperCase()+barsTxt(LP.plan.secs[LP.plan.k]).slice(1)}, repeat ${LP.plan.good+1} of ${LP.plan.rates.length} at ${Math.round(LP.rate*100)}%: count-in…`:`Pass ${LP.passes.length+1} at ${Math.round(LP.rate*100)}%: count-in…`;loopDraw();
 const down=await countIn();if(!PR.running||!LP.on){LP.passing=false;if(LP.on)loopStop('Stopped.');return}
 prMsg(`Bars ${LP.b0+1}${LP.nb>1?'–'+(LP.b0+LP.nb):''} at ${Math.round(LP.rate*100)}%: play now…`);
 off=events[LP.iA].t;await play();if(playing&&ac)t0=Math.max(ac.currentTime,down);
 off=events[LP.iA].t;markTargets();PR.started=playing;
}
/* while a pass runs: silence the music at the end of the bars, and finish once every note in them is marked */
function loopTick(){
 if(!LP.on||!LP.passing)return;
 if(!PR.running){LP.passing=false;loopStop('Stopped.');return}
 if(!PR.started)return;
 if(playing&&songT()>=LP.stopAt-.02)stop();
 if(PR.judged>=LP.iB)loopEndPass();
}
function loopEndPass(){
 LP.passing=false;PR.running=false;PR.started=false;syncPlay();
 let ok=0,tot=0,bad=0;for(let i=LP.iA;i<=LP.iB;i++){const r=PR.res[i];tot++;if(r&&r.st==='ok')ok++;if(!r||r.st==='wrong'||r.st==='missed')bad++}
 PR.worm=true;try{drawWorm()}catch(_){}
 const clean=ok/Math.max(1,tot)>=.9&&bad===0,p={n:LP.passes.length+1,rate:LP.rate,ok,tot,clean};LP.passes.push(p);
 if(LP.plan){const P=LP.plan;
  if(TL.retry&&ok/Math.max(1,tot)<.5&&P.tries<1){P.tries++;p.redo=true;LP.last=`${ok} of ${tot} green. One extra try at ${Math.round(LP.rate*100)}%.`}
  else{P.good++;
   if(P.good>=P.rates.length){const x=P.secs[P.k];try{const L=ixGet('sc-ix-loop',[]);L.push({d:new Date().toISOString().slice(0,10),piece:pieceName(),bars:`${x.b0+1}-${x.b0+x.nb}`,passes:P.rates.length,auto:true});ixSet('sc-ix-loop',L.slice(-50))}catch(_){}
    if(P.k+1>=P.secs.length){planEnd(false);prMsg(`<b>${ixEsc(LP.last)}</b>`,true);return}
    P.k++;planSection();LP.last=`${barsTxt(x)[0].toUpperCase()+barsTxt(x).slice(1)} done. Next: ${barsTxt(P.secs[P.k])} at ${Math.round(LP.rate*100)}%.`}
   else{LP.rate=P.rates[P.good];LP.last=`${ok} of ${tot} green. Speeding up to ${Math.round(LP.rate*100)}%.`}}
  prMsg(`<b>${ixEsc(LP.last)}</b>`,true);loopDraw();LP.waitT=setTimeout(loopPass,1800);return}
 const atFull=LP.rate>=LP.full-.001;
 if(clean&&atFull){LP.cleanFull++;if(LP.cleanFull>=2){LP.last=`Clean at full speed twice in ${LP.passes.length} passes. Well done: now play the whole piece.`;loopStop(LP.last);recordLoop(p);return}LP.last='Clean at full speed. Once more to lock it in.'}
 else if(clean){LP.rate=Math.min(LP.full,Math.round((LP.rate+.1)*20)/20);LP.last=`Clean! Speeding up to ${Math.round(LP.rate*100)}%.`}
 else if(ok/Math.max(1,tot)<.5){LP.rate=Math.max(.4,Math.round((LP.rate-.05)*20)/20);LP.cleanFull=0;LP.last=`${ok} of ${tot} green. Slowing to ${Math.round(LP.rate*100)}% so it can settle.`}
 else{LP.cleanFull=0;LP.last=`${ok} of ${tot} green. Same speed again.`}
 if(LP.passes.length>=30){loopStop('Thirty passes: take a break and come back to these bars later.');return}
 prMsg(`<b>${ixEsc(LP.last)}</b>`,true);loopDraw();
 LP.waitT=setTimeout(loopPass,1800);
}
function recordLoop(p){const L=ixGet('sc-ix-loop',[]);try{L.push({d:new Date().toISOString().slice(0,10),piece:pieceName(),bars:`${LP.b0+1}-${LP.b0+LP.nb}`,passes:LP.passes.length})}catch(_){}ixSet('sc-ix-loop',L.slice(-50))}
function planDraw(B){
 const P=LP.plan,last=LP.passes.slice(-8),T=ixTeacher();loopRange();
 const secs=P.secs.map((x,i)=>`<li>${P.done||i<P.k?'✓':i===P.k?'▶':'○'} ${ixEsc(barsTxt(x))}${i===P.k&&!P.done?` · repeat ${Math.min(P.good+1,P.rates.length)} of ${P.rates.length}`:''}</li>`).join('');
 const sp=P.rates.map((r,i)=>`<span class="${!P.done&&i===P.good?'ixok':'ixmute'}">${Math.round(r*100)}%</span>`).join(' → ');
 B.innerHTML=`<p><b>Practice loop from your last take.</b> Each section plays ${P.rates.length} time${P.rates.length>1?'s':''}, slower first and faster each repeat${P.hold?', before you play the whole piece again':''}.</p>
 <ol style="list-style:none;padding-left:0">${secs}</ol>
 <div class="ixbar"><span>Speeds</span>${sp}</div>
 <div class="ixbar">${P.done?'<button type="button" class="primary" data-lp="whole">▶ Play the whole piece</button><button type="button" data-lp="close">Close</button>':LP.on?'<button type="button" class="primary" data-lp="stop">■ Pause the loop</button>':'<button type="button" class="primary" data-lp="go">▶ '+(LP.passes.length?'Go on':'Start the loop')+'</button>'}
 ${!P.done?'<button type="button" data-lp="skip" data-help="Skip the Looper|Leave the loop and carry on. Each skip is listed in the practice summary for your teacher.">⏭ Skip the loop</button>':''}</div>
 <div aria-live="polite">${LP.last?`<p class="ixbig">${ixEsc(LP.last)}</p>`:''}</div>
 ${last.length?`<table><tr><th>Pass</th><th>Speed</th><th>Green notes</th></tr>${last.map(p=>`<tr><td>${p.n}</td><td>${Math.round(p.rate*100)}%</td><td class="${p.clean?'ixok':''}">${p.ok} of ${p.tot}${p.clean?' ✓':''}${p.redo?' · again':''}</td></tr>`).join('')}</table>`:''}
 <p class="ixmute">Set by ${T?'you':'your teacher'}: ${TL.reps} repeat${TL.reps>1?'s':''} from ${Math.round(TL.start*100)}% speed. Skips are listed in the summary for the teacher.${T?' <button type="button" data-lp="tset">Change</button>':''}</p>`;
}
/* after a marked play-through: offer the looper on the weakest bars */
{const _pd=prDone;prDone=function(){const mark=ixMode()==='mark';_pd.apply(this,arguments);if(!mark)return;
 try{if(GR.active)growAfter()}catch(e){console.error(e)}
 if(LP.on||LP.passing)return;
 const ixFree=!!LP.after&&LP.after===pieceName();LP.after=null;
 try{if(TL.auto&&!GR.active&&!ixFree){const secs=planSections(TL.maxBars,TL.secs);if(secs.length){IX$('pres').insertAdjacentHTML('beforeend',`<p><b>Practice loop next:</b> ${ixEsc(secs.map(barsTxt).join(', '))}, ${TL.reps} time${TL.reps>1?'s':''} each, from ${Math.round(TL.start*100)}% speed.</p>`);planStart(secs)}else localStorage.removeItem('sc-ix-plan');return}}catch(e){console.error(e)}
 try{const w=weakBars(2);if(w!=null&&!LP.on){const M=ixM();IX$('pres').insertAdjacentHTML('beforeend',`<p><button type="button" class="ixloopbtn" data-ixloop>Loop bars ${w+1}–${Math.min(M.length,w+2)} until they’re clean</button></p>`)}}catch(e){console.error(e)}}}
document.addEventListener('click',e=>{if(ixC(e,'[data-ixloop]')){LP.nb=2;loopOpen(true)}});

/* ---- teacher settings for the practice loop ---- */
ixPanel('ixtloopp','Practice loop settings');
function tlOpen(){ixOpen('ixtloopp');tlDraw()}
function tlDraw(){
 const B=IX$('ixtlooppb');if(!B)return;const T=ixTeacher(),dis=T?'':' disabled',P=planRates(1,TL.start,TL.reps);
 const sel=(id,vals,cur,fmt)=>`<select id="${id}"${dis}>${vals.map(v=>`<option value="${v}"${Math.abs(v-cur)<1e-9?' selected':''}>${fmt(v)}</option>`).join('')}</select>`;
 const chk=(id,on,txt)=>`<label class="chk" style="display:flex;gap:8px;align-items:flex-start;margin:8px 0"><input type="checkbox" id="${id}"${on?' checked':''}${dis}> <span>${txt}</span></label>`;
 B.innerHTML=`<p>After each marked play-through the coach finds the weakest bars and loops them, slower first and faster each repeat.${T?'':' <b>Only a teacher can change these.</b> Switch to teacher on this device to change them.'}</p>
 ${chk('tlauto',TL.auto,'Loop the weakest bars automatically after each take')}
 <div class="ixbar"><span>Repeats of each section</span>${sel('tlreps',[1,2,3,4,5,6,8,10],TL.reps,v=>v)}</div>
 <div class="ixbar"><span>First repeat at</span>${sel('tlstart',[.4,.45,.5,.55,.6,.65,.7,.75,.8,.85,.9,.95],TL.start,v=>Math.round(v*100)+'%')}<span class="ixmute">of the student’s tempo</span></div>
 <div class="ixbar"><span>Longest section</span>${sel('tlbars',[1,2,3,4],TL.maxBars,v=>v+' bar'+(v>1?'s':''))}</div>
 <div class="ixbar"><span>Sections after each take</span>${sel('tlsecs',[1,2,3],TL.secs,v=>v)}</div>
 ${chk('tlhold',TL.hold,'Students finish the loops before they can play the whole piece again')}
 ${chk('tlretry',TL.retry,'If under half the notes are right, add one extra try at the same speed (once per section)')}
 <p class="ixmute">Each section moves on after the repeats set here. Students can always skip the loop; each skip is listed in their practice summary for you.</p>
 <p class="ixmute">Speeds for each section: ${P.map(r=>Math.round(r*100)+'%').join(' → ')} of the tempo. The last repeat is at full speed.</p>
 ${T?'<div class="ixbar"><button type="button" id="tlreset">Back to the usual settings</button></div>':''}
 <p class="ixmute">These settings are kept on this device. Set them on each student’s device in teacher mode, then switch back to student.</p>`;
}
IX$('ixtloopp').addEventListener('change',e=>{if(!ixTeacher())return;const t=e.target,m={tlreps:'reps',tlstart:'start',tlbars:'maxBars',tlsecs:'secs'},c={tlauto:'auto',tlhold:'hold',tlretry:'retry',tlskip:'skip'};
 if(m[t.id])TL[m[t.id]]=+t.value;else if(c[t.id])TL[c[t.id]]=t.checked;else return;tlSave();tlDraw();try{if(!IX$('ixloopp').hidden)loopDraw()}catch(_){}});
IX$('ixtloopp').addEventListener('click',e=>{if(e.target.id==='tlreset'&&ixTeacher()){Object.assign(TL,TL_DEF);tlSave();tlDraw()}});

/* ================= 4 Play it games ================= */
const GM={on:false,kind:'notes',g:'prelim',seq:[],i:0,want:null,first:true,t0:0,res:[],st:{m:null,since:0},cs:[],need:false,needM:null,wrongAt:null,key:null,custom:''};
const GAMES={notes:{n:'Note rush',d:'A note appears on the stave. Play it as fast as you can.'},leap:{n:'Interval leap',d:'Play the first note, then the note at the interval shown.'},climb:{n:'Scale climb',d:'Play the scale up and down, one note after another.'}};
ixPanel('ixplayp','Play it games');
Object.assign(GM,ixGet('sc-ix',{}).game||{});
function gameSave(){const s=ixGet('sc-ix',{});s.game={kind:GM.kind,g:GM.g,custom:GM.custom};Object.assign(s,IXS,{game:s.game});ixSet('sc-ix',s)}
const SQ=()=>window.__SCSQ||{};
function gRange(g){
 const id=inst.id,R=(SQ().SQ_RANGE||{})[id];let r=R&&(R[g]||R[IXG_K.slice(0,IXG_K.indexOf(g)+1).reverse().find(x=>R[x])]);
 if(!r){const lo=Math.min(...inst.open),hi=Math.max(...inst.open)+(inst.maxOff||12),gi=IXG_K.indexOf(g);r=[lo,Math.min(hi,lo+19+gi*3)]}
 if(inst.wind&&inst.wind!==true&&!r)r=[58,82];
 return r;
}
function gKeys(g){
 const K=(SQ().SQ_KEYS||{})[inst.id]||(SQ().SQ_KEYS||{}).violin||{};const maj=[];
 for(const x of IXG_K.slice(0,IXG_K.indexOf(g)+1)){const k=K[x];if(k&&k[0])k[0].split(/\s+/).forEach(n=>{if(n&&!maj.includes(n))maj.push(n)})}
 return maj.length?maj:['C','G','D'];
}
const PCOF={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const pcOf=n=>{let p=PCOF[n[0]];for(const c of n.slice(1)){if(c==='♯'||c==='#')p++;if(c==='♭'||c==='b')p--}return(p+12)%12};
const fifthsOf=pc=>({0:0,7:1,2:2,9:3,4:4,11:5,6:6,5:-1,10:-2,3:-3,8:-4,1:-5})[pc];
const MAJ=[0,2,4,5,7,9,11];
function scaleNotes(pc,lo,hi){const out=[];for(let m=lo;m<=hi;m++)if(MAJ.includes(((m-pc)%12+12)%12))out.push(m);return out}
/* custom set: written note names with octaves, e.g. "G3 A3 B3 C4" (wind players type written pitch) */
function parseCustom(s){const out=[];for(const t of String(s).split(/[\s,]+/)){const mm=t.match(/^([A-Ga-g])([#♯b♭]?)(-?\d)$/);if(!mm)continue;
 let m=(+mm[3]+1)*12+PCOF[mm[1].toUpperCase()]+(mm[2]==='#'||mm[2]==='♯'?1:mm[2]==='b'||mm[2]==='♭'?-1:0);
 if(inst.wind)m-=inst.tr;else m-=inst.wshift||0;out.push(m)}return out}
const IVN={1:'minor 2nd',2:'major 2nd',3:'minor 3rd',4:'major 3rd',5:'perfect 4th',7:'perfect 5th',8:'minor 6th',9:'major 6th',10:'minor 7th',11:'major 7th',12:'octave'};
function ivPool(g){const gi=IXG_K.indexOf(g);return gi<=0?[2,4,5,7,12]:gi<=2?[2,3,4,5,7,12]:gi<=4?[1,2,3,4,5,7,8,9,12]:[1,2,3,4,5,7,8,9,10,11,12]}
function gameBuild(){
 const [lo,hi]=gRange(GM.g),keys=gKeys(GM.g),kn=keys[Math.floor(Math.random()*keys.length)],pc=pcOf(kn);
 GM.key={name:kn,fifths:fifthsOf(pc)??0,pc};
 const pool=scaleNotes(pc,lo,hi),pick=a=>a[Math.floor(Math.random()*a.length)];GM.seq=[];
 if(GM.kind==='notes'){
  const cu=parseCustom(GM.custom);const P=cu.length?cu:pool;if(cu.length)GM.key={name:'',fifths:0,pc:0};
  let prev=null;for(let i=0;i<10;i++){let m=pick(P),g=0;while(P.length>1&&m===prev&&g++<10)m=pick(P);prev=m;GM.seq.push({ms:[m]})}
 }else if(GM.kind==='leap'){
  const iv=ivPool(GM.g);for(let i=0;i<8;i++){let a,d,g=0;do{a=pick(pool);d=pick(iv)*(Math.random()<.7?1:-1)}while((a+d<lo||a+d>hi)&&g++<40);if(a+d<lo||a+d>hi)d=-d;GM.seq.push({ms:[a,a+d],iv:d})}
 }else{
  let r=pc;while(r<lo)r+=12;const oct=IXG_K.indexOf(GM.g)>=3&&r+24<=hi?2:1;if(r+12*oct>hi)r-=12;if(r<lo)r+=12;
  const up=scaleNotes(pc,r,r+12*oct);GM.seq=[{ms:up.concat(up.slice(0,-1).reverse())}];
 }
 GM.i=0;GM.j=0;GM.res=[];GM.first=true;
}
function gameWant(){const s=GM.seq[GM.i];return s?s.ms[GM.j]:null}
async function gameStart(){
 if(PR.running)prStop(true);if(LP.on)loopStop();
 if(!PR.on){await micOn();if(!PR.on){gameDraw('The microphone is needed for these games.');return}}
 ixSetMode('watch');gameBuild();GM.on=true;GM.want=gameWant();GM.t0=performance.now();GM.tStart=GM.t0;GM.need=false;GM.st={m:null,since:0};GM.wrongAt=null;gameDraw();
}
function gameStop(){GM.on=false;GM.want=null;guideOff()}
function gameFrame(f){
 if(GM.want==null)return;
 const now=f.time*1000,m=f.voiced&&f.clarity>.65?Math.round(f.m):null;
 if(m!==GM.st.m){GM.st={m,since:now};GM.cs=[]}
 if(m!=null)GM.cs.push((f.m-m)*100);
 if(GM.need){if(m!==GM.needM)GM.need=false;else return}
 if(m==null)return;const held=now-GM.st.since;
 if(m===GM.want&&held>=140&&GM.cs.length>=4){
  const q=GM.cs.slice(-10).sort((a,b)=>a-b),ct=q[q.length>>1];
  GM.need=true;GM.needM=m;gameHit(ct);
 }else if(m!==GM.want&&held>=320&&f.clarity>.75&&GM.wrongAt!==GM.st.since){GM.wrongAt=GM.st.since;GM.first=false;gameMiss(m)}
}
function gameHit(ct){
 const tms=performance.now()-GM.t0,s=GM.seq[GM.i];
 GM.res.push({m:GM.want,first:GM.first,ms:tms,ct,tune:Math.abs(ct)<=ixLv().c});
 GM.first=true;GM.t0=performance.now();GM.j++;
 if(GM.j>=s.ms.length){GM.i++;GM.j=0}
 GM.want=gameWant();
 if(GM.want==null){GM.on=false;gameEnd();return}
 GM.flash=`<span class="ixok">✓ ${ixEsc(ixName(GM.res[GM.res.length-1].m))}${GM.res[GM.res.length-1].tune?'':' (a little '+(ct>0?'sharp':'flat')+')'}</span>`;gameDraw();
}
function gameMiss(m){const d=m-GM.want;GM.flash=`<span class="ixbad">That’s ${ixEsc(ixName(m))}.</span> Go ${Math.abs(d)>=12?'an octave or more ':''}${d>0?'lower':'higher'}.`;gameDraw()}
function gameEnd(){
 const n=GM.res.length,first=GM.res.filter(r=>r.first).length,tune=GM.res.filter(r=>r.tune).length,avg=GM.res.reduce((s,r)=>s+r.ms,0)/Math.max(1,n)/1000;
 const acc=first/Math.max(1,n),fast=GM.kind==='climb'?avg<=1.2:GM.kind==='leap'?avg<=2.5:avg<=2.2;
 const stars=acc>=.9&&tune/Math.max(1,n)>=.8&&fast?3:acc>=.75?2:1;
 const key=[inst.id,GM.kind,GM.g].join('|'),B=ixGet('sc-ix-play',{}),was=B[key]||{stars:0,best:null};
 const total=(performance.now()-GM.tStart)/1000;B[key]={stars:Math.max(was.stars,stars),best:was.best==null?total:Math.min(was.best,total),plays:(was.plays||0)+1};ixSet('sc-ix-play',B);
 GM.summary={stars,first,n,tune,avg,total,newBest:was.best==null||total<was.best};gameDraw();
}
function staffSVG(ms,fifths){
 const VF=window.Vex&&Vex.Flow;if(!VF)return `<p class="ixbig">${ms.map(m=>ixEsc(ixName(m))).join(' → ')}</p>`;
 const d=document.createElement('div');
 try{
  try{W_KEY=fifths}catch(_){}
  const ps=ms.map(m=>wp(Object.assign({m},spell(m,fifths))));const clef=pickClef(ps.map(p=>p.wm),null);
  const R=new VF.Renderer(d,VF.Renderer.Backends.SVG),w=90+ms.length*70;R.resize(w,140);const ctx=R.getContext();
  const st=new VF.Stave(6,16,w-12);st.addClef(clef,'default',inst.id==='guitar'?'8vb':undefined);if(fifths&&KEYN[fifths])st.addKeySignature(KEYN[fifths]);st.setContext(ctx).draw();
  const ka=keyAlts(fifths),notes=ps.map(p=>{const sn=new VF.StaveNote({clef,keys:[p.step.toLowerCase()+'/'+p.oct],duration:'q',auto_stem:true});if(p.alt!==(ka[p.step]||0))sn.addModifier(new VF.Accidental(ACC[p.alt]),0);else if(ka[p.step])kcPaint(sn,0,kcFor(p.step,fifths));return sn});
  VF.Formatter.FormatAndDraw(ctx,st,notes);
 }catch(e){console.error(e);return `<p class="ixbig">${ms.map(m=>ixEsc(ixName(m))).join(' → ')}</p>`}
 return d.innerHTML;
}
function gameDraw(note){
 const B=IX$('ixplaypb');if(!B)return;const bests=ixGet('sc-ix-play',{});
 const best=k=>{const b=bests[[inst.id,k,GM.g].join('|')];return b?'★'.repeat(b.stars)+'☆'.repeat(3-b.stars):'☆☆☆'};
 let h=`<p>Answer by playing your ${ixEsc(inst.name.toLowerCase())}. The microphone listens; nothing is recorded or sent.</p>
 <div class="ixchips" role="group" aria-label="Game">${Object.entries(GAMES).map(([k,v])=>`<button type="button" data-gk="${k}" aria-pressed="${GM.kind===k}">${v.n} <span class="ixmute">${best(k)}</span></button>`).join('')}</div>
 <div class="ixbar"><select id="ixgg" aria-label="Grade">${IXG_K.map(g=>`<option value="${g}"${g===GM.g?' selected':''}>${IXG_N[g]}</option>`).join('')}</select>
 ${GM.on?'<button type="button" data-gm="stop">■ Stop</button>':'<button type="button" class="primary" data-gm="go">▶ Start</button>'}</div>`;
 if(GM.kind==='notes'&&!GM.on)h+=`<details${GM.custom?' open':''}><summary>Your own notes (for teachers)</summary><p class="ixmute">Type written notes with octaves, such as <code>G3 A3 B3 C4 D4</code>. Students can copy the same line into their coach.</p><input id="ixgcu" type="text" value="${ixEsc(GM.custom)}" style="width:100%;min-height:40px" aria-label="Notes to practise"></details>`;
 if(note)h+=`<p class="ixbad">${ixEsc(note)}</p>`;
 if(GM.on){
  const s=GM.seq[GM.i],total=GM.kind==='climb'?s.ms.length:GM.seq.length,done=GM.kind==='climb'?GM.j:GM.i;
  h+=`<p class="ixmute">${ixEsc(GAMES[GM.kind].d)}${GM.key&&GM.key.name?' Key: '+ixEsc(GM.key.name)+' major.':''} ${done} of ${total}</p>`;
  if(GM.kind==='notes')h+=`<div class="ixstaff">${staffSVG([GM.want],GM.key.fifths)}</div>`;
  else if(GM.kind==='leap')h+=`<div class="ixstaff">${staffSVG([s.ms[0]],GM.key.fifths)}</div><p class="ixbig">${GM.j===0?'Play this note':'Now a '+IVN[Math.abs(s.iv)]+' '+(s.iv>0?'up':'down')}</p>`;
  else h+=`<p class="ixbig">${ixEsc(GM.key.name)} major scale: ${s.ms.map((m,k)=>k<GM.j?`<span class="ixok">${ixEsc(ixName(m))}</span>`:k===GM.j?`<b>[${ixEsc(ixName(m))}]</b>`:`<span class="ixmute">${ixEsc(ixName(m))}</span>`).join(' ')}</p>`;
  h+=`<p aria-live="polite">${GM.flash||''}</p>`;
 }else if(GM.summary){const S=GM.summary;
  h+=`<p class="ixstars" aria-label="${S.stars} stars">${'★'.repeat(S.stars)}${'☆'.repeat(3-S.stars)}</p><p><b>${S.first} of ${S.n}</b> right first time · <b>${S.tune}</b> in tune · ${S.avg.toFixed(1)} s a note · ${S.total.toFixed(0)} s in all${S.newBest?' · <b>new best time</b>':''}.</p>
  <p class="ixmute">Three stars: nearly all right first time, mostly in tune, and quick.</p>`;
 }
 B.innerHTML=h;
}
IX$('ixplayp').addEventListener('click',e=>{const b=ixC(e,'button');if(!b)return;
 if(b.dataset.gk&&!GM.on){GM.kind=b.dataset.gk;GM.summary=null;gameSave();gameDraw()}
 if(b.dataset.gm==='go'){GM.summary=null;GM.flash='';gameStart()}else if(b.dataset.gm==='stop'){gameStop();gameDraw()}});
IX$('ixplayp').addEventListener('change',e=>{if(e.target.id==='ixgg'){GM.g=e.target.value;GM.summary=null;gameSave();gameDraw()}if(e.target.id==='ixgcu'){GM.custom=e.target.value.trim();gameSave()}});
function playOpen(){ixOpen('ixplayp');gameDraw()}

/* ================= 5 Grow the piece ================= */
const GR={active:false,base:null,part:0,title:'',stages:[],at:0,key:''};
ixPanel('ixgrowp','Grow the piece');
const growKey=()=>[inst.id,GR.title,GR.part].join('|');
function growBuild(){
 const A=window.SCArrange;if(!A||!A.arrange)throw new Error('The auto arranger isn’t available here.');
 const src={song:GR.base,part:GR.part,inst};let bpm=90;try{bpm=baseBpm()}catch(_){}
 const st=[];let prevN=-1,origN=GR.base.parts[GR.part].notes.length;
 for(const g of IXG_K){
  let r;try{r=A.arrange(src,{g,keepKey:true,line:'auto',chords:true,bpm})}catch(_){continue}
  const n=r&&r.after?r.after.n:(r&&r.song?r.song.parts[0].notes.length:0);
  if(!r||!r.song||!n)continue;
  if(n>=origN*.97)break; /* already as hard as the piece itself */
  if(prevN>=0&&n<=prevN*1.08)continue; /* too little change to be its own stage */
  st.push({g,label:IXG_N[g]+' version',song:r.song,n});prevN=n;
 }
 /* keep at most four simpler stages, spread across the ladder */
 while(st.length>4){let k=1,best=Infinity;for(let i=1;i<st.length-1;i++){const d=st[i+1].n-st[i-1].n;if(d<best){best=d;k=i}}st.splice(k,1)}
 st.push({g:'orig',label:'The real piece',song:GR.base,part:GR.part,n:origN});
 GR.stages=st;
}
function growProg(){return ixGet('sc-grow',{})[growKey()]||{}}
function growPut(i,v){const all=ixGet('sc-grow',{}),P=all[growKey()]||{};P[i]=Object.assign(P[i]||{},v);all[growKey()]=P;ixSet('sc-grow',all)}
function growOpen(){
 if(!song||!song.parts||!song.parts.length){msg('Open a piece first.',1);return}
 if(!GR.active||!GR.stages.some(s=>s.song===song)){
  GR.base=song.arranged&&window.SCArrange&&SCArrange._t&&SCArrange._t.AS&&SCArrange._t.AS.orig?SCArrange._t.AS.orig:song;
  GR.part=GR.base===song?(+IX$('part').value||0):(SCArrange._t.AS.origPart||0);GR.title=GR.base.title||'';GR.stages=[];GR.err='';
  try{growBuild()}catch(e){GR.err=(e&&e.message)||'This piece couldn’t be simplified.'}
  const P=growProg();GR.at=0;GR.stages.forEach((s,i)=>{if(P[i-1]&&P[i-1].pass)GR.at=i});
 }
 ixOpen('ixgrowp');growDraw();
}
function growDraw(){
 const B=IX$('ixgrowpb');if(!B)return;const P=growProg();
 if(GR.err){B.innerHTML=`<p class="ixbad">${ixEsc(GR.err)}</p>`;return}
 const open=i=>i===0||(P[i-1]&&P[i-1].pass);
 B.innerHTML=`<p>Start with a simpler version of <b>${ixEsc(GR.title||'this piece')}</b>. Pass a stage (a marked play-through with ${IXS.pass}% of notes green, at 90% speed or more) and the next one opens, until you’re playing the real piece.</p>
 ${GR.stages.length<2?'<p class="ixmute">This piece is already about as simple as the arranger can make it, so there’s only the real piece to play.</p>':''}
 <ol class="ixladder">${GR.stages.map((s,i)=>{const p=P[i]||{},on=GR.active&&song===s.song;return `<li class="${on?'on':''}"><span class="ixst"><b>${i+1}. ${ixEsc(s.label)}</b><br><span class="ixmute">${s.n} notes${i>0?' · '+(s.n-GR.stages[i-1].n>0?'+':'')+(s.n-GR.stages[i-1].n)+' from the stage before':''}</span></span>
  <span class="ixmeter" title="Best ${p.best||0}%"><i style="width:${p.best||0}%"></i></span><span>${p.pass?'✓ passed':p.best?'best '+p.best+'%':''}</span>
  <button type="button" data-gr="${i}" ${open(i)?'':'disabled'}>${on?'Playing':open(i)?'Play':'🔒 Locked'}</button></li>`}).join('')}</ol>
 <div class="ixbar"><label><input type="checkbox" id="ixgrauto" ${IXS.auto?'checked':''}> Move to the next stage by itself after a pass</label></div>
 <div class="ixbar"><span>Pass mark</span><select id="ixgrpass">${[60,70,80,90].map(v=>`<option value="${v}"${v===IXS.pass?' selected':''}>${v}% green</option>`).join('')}</select>
 ${GR.active?'<button type="button" data-gr="orig">Back to the real piece and stop growing</button>':''}</div>
 ${GR.msg?`<p class="ixbig" aria-live="polite">${ixEsc(GR.msg)}</p>`:''}
 <p class="ixmute">Stages come from the auto arranger, which keeps the key and simplifies rhythm, range, leaps and chords for each grade.</p>`;
}
function growPlay(i){
 const s=GR.stages[i];if(!s)return;GR.active=true;GR.at=i;GR.msg='';
 if(PR.running)prStop(true);
 setSong(s.song);if(s.part!=null){try{IX$('part').value=s.part;rebuild()}catch(_){}}
 ixSetMode('mark');
 prMsg(`<b>Stage ${i+1}: ${ixEsc(s.label)}.</b> Press Start for a marked play-through.`,true);
 growDraw();
}
function growAfter(){
 const i=GR.stages.findIndex(s=>s.song===song);if(i<0)return;
 const n=events.length,ok=PR.res.filter(r=>r&&r.st==='ok').length,pct=Math.round(ok/Math.max(1,n)*100),fast=RATE>=.895;
 const was=growProg()[i]||{},pass=pct>=IXS.pass&&fast;growPut(i,{best:Math.max(was.best||0,pct),pass:!!(was.pass||pass)});
 let t;
 if(pass&&i<GR.stages.length-1){t=`Stage ${i+1} passed with ${pct}% green. Stage ${i+2} is open: ${GR.stages[i+1].label}.`;if(IXS.auto)setTimeout(()=>growPlay(i+1),2500)}
 else if(pass){t=`You’ve grown it all the way: ${pct}% green on the real piece.`}
 else t=!fast?`${pct}% green, at ${Math.round(RATE*100)}% speed. Play it at 90% speed or more to pass.`:`${pct}% green. ${IXS.pass}% passes this stage.`;
 GR.msg=t;IX$('pres').insertAdjacentHTML('beforeend',`<p class="pathres ${pass?'ok':''}">${ixEsc(t)}</p>`);growDraw();
}
IX$('ixgrowp').addEventListener('click',e=>{const b=ixC(e,'[data-gr]');if(!b)return;const k=b.dataset.gr;
 if(k==='orig'){GR.active=false;GR.msg='';setSong(GR.base);try{IX$('part').value=GR.part;rebuild()}catch(_){}growDraw();return}
 growPlay(+k)});
IX$('ixgrowp').addEventListener('change',e=>{if(e.target.id==='ixgrauto'){IXS.auto=e.target.checked;ixSave()}if(e.target.id==='ixgrpass'){IXS.pass=+e.target.value;ixSave();growDraw()}});
/* another piece or instrument ends the growing */
document.addEventListener('click',e=>{if(ixC(e,'[data-inst]')){GR.active=false;GR.stages=[];if(!IX$('ixgrowp').hidden)setTimeout(()=>{ixClose('ixgrowp')},0);gameStop();if(!IX$('ixplayp').hidden)setTimeout(gameDraw,40)}});

/* ---------- menu entries ---------- */
(window.SCMenuQueue=window.SCMenuQueue||[]).push(
 ['add',{menu:'View',id:'ix-line',label:'Live pitch line',run:()=>lineShow(IX$('ixline').hidden),check:()=>!IX$('ixline').hidden,group:'Practice views',order:70,keywords:'pitch intonation tuning graph line sharp flat vibrato steady tuner trace'}],
 ['add',{menu:'Practice',id:'ix-hint',label:'Wait for me: play the note when I’m stuck',run:()=>{IXS.hint=!IXS.hint;ixSave();try{SCMenu.refresh()}catch(_){}},check:()=>!!IXS.hint,group:'Listen and mark',order:42,keywords:'hint help stuck wait for me guide tone'}],
 ['add',{menu:'Practice',id:'ix-loop',label:'Looper…',run:()=>loopOpen(true),group:'Listen and mark',order:44,keywords:'looper mistake looper loop skip repeat mistakes hard bars slow speed up riff tricky passage'}],
 ['add',{menu:'Teacher',id:'ix-tloop',label:'Practice loop settings…',run:tlOpen,group:'Practice settings',order:30,keywords:'loop repeats tempo slow speed weakest bars teacher settings practice loop'}],
 ['add',{menu:'Practice',id:'ix-grow',label:'Grow the piece…',run:growOpen,group:'Listen and mark',order:46,keywords:'grow easier simpler stages level up adaptive difficulty arranger beginner version'}],
 ['add',{menu:'Tools',id:'ix-play',label:'Play it games…',run:playOpen,group:'Practice tools',order:15,keywords:'game games note reading interval scale stars play microphone note rush'}]);
if(IXS.line)setTimeout(()=>lineShow(true),0);
setInterval(lineMicBtn,1000);
window.SCIX={line:lineShow,hint:hintPlay,loop:{open:loopOpen,start:loopStart,stop:loopStop,weak:weakBars,state:LP,settings:TL,plan:planStart,teacher:tlOpen},
 play:{open:playOpen,start:gameStart,stop:gameStop,state:GM,build:gameBuild,frame:gameFrame},
 grow:{open:growOpen,play:growPlay,state:GR,after:growAfter},_t:{IXSTV:()=>IXSTV,setStv:v=>{IXSTV=v},loopHL,loopHLOn,TL,TL_DEF,barBad,planSections,planRates,planStart,planEnd,planPending,tlDraw,IXS,IXF,HN,lineStats,lineFrame,lineDraw,hintTick,loopTick,loopEndPass,loopRange,parseCustom,gRange,gKeys,gameWant,growBuild}};
}

