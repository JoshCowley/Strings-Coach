/* ===================== Transport on the bottom ribbon and intonation display (Dec 2026, round 3) =====================
   1 Transport (#scrail) is a strip at the top of the bottom ribbon, above the score, and is always there: back to the
     start, previous, play/pause (or start/stop while practising), next, tempo and metronome. It drives the real
     controls, so nothing is duplicated; their copies in the top toolbar are hidden. It is part of the ribbon's normal
     layout and never floats over menus or panels. On a narrow ribbon the tempo folds into a ♩ button with a popover.
   2 Intonation display (#scvz): sits at the right-hand end of the same strip, never floating. It reads the same
     microphone frames as the tuner and the live pitch line (wraps onFrame), so there's no second listener. Mic off: a
     Listen button (the browser asks the student first). Shows the note, cents sharp or flat (colour against the marking
     level's green band) and a 4-second trace; while practising it measures against the written note, in Tuner mode the
     nearest open string. It replaces the old tuner card in the same corner. The – button (or View › "Intonation
     display: small") shrinks it to a dot and the cents.
   3 Sizes: the score strip, the transport and the panels shrink for iPad and iPhone widths and for a phone turned
     sideways (short screens), so the display keeps most of the room.
   4 Smoothing and sharps/flats (round 4): note starts settle before the line is drawn, stray frames are dropped and
     the line is drawn as a curve; the display's green band is 0.4 of the marking band (±14 c at intermediate) and the
     card says "12 c sharp" or "8 c flat".
   Everything stays on the device. Storage: sc-dock (settings only). window.SCDock.
   Runs inside the main script, before the window.SCMain anchor (after the interactive practice block). */
{
const DK$=id=>document.getElementById(id);
const DKS=Object.assign({into:'full'},(()=>{try{return JSON.parse(localStorage.getItem('sc-dock'))||{}}catch(_){return{}}})());
const dkSave=()=>{try{localStorage.setItem('sc-dock',JSON.stringify(DKS))}catch(_){}};
document.head.insertAdjacentHTML('beforeend',`<style id="scdockcss">
#scvz{position:relative;display:flex;align-items:center;gap:6px;margin-left:auto;padding:0 2px 0 8px;border-left:1px solid var(--line);font:500 14px/1.2 Inter,system-ui,sans-serif;color:var(--ink);flex:none;min-width:0}
#scrail{position:static;display:flex;align-items:center;gap:4px;padding:5px 8px;margin:0;background:var(--card);border-bottom:1px solid var(--line);font:500 14px/1.2 Inter,system-ui,sans-serif;color:var(--ink);overflow:hidden;flex:none}
#scrail .lbl{font-size:12.5px;color:var(--mute);margin:0 4px 0 2px;white-space:nowrap}
#scrail.cmp .lbl{display:none}
.sctool .rit:has(#play),.sctool .rit:has(.tempo),.sctool .rit:has(#metro){display:none!important} /* they live on the bottom ribbon now */
#scrail[hidden],#scvz[hidden],#scrailtp[hidden]{display:none}
#scrail button,#scrailtp button{min-height:36px;min-width:38px;margin:0;padding:0 9px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);font:500 15px/1 Inter,system-ui,sans-serif;width:auto}
#scrail .pl{background:var(--acc);color:var(--acc-ink,#fff);border-color:var(--acc);font-weight:600;min-width:96px}
#scrail .sep{width:1px;align-self:stretch;background:var(--line);margin:3px 2px}
#scrail .tf,#scrailtp .tf{display:flex;align-items:center;gap:4px}
#scrail .bpm,#scrailtp .bpm{width:56px;min-height:36px;text-align:center;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);font:500 15px Inter,system-ui,sans-serif;padding:0 2px}
#scrail [aria-pressed=true],#scrailtp [aria-pressed=true]{border-color:var(--acc);box-shadow:inset 0 0 0 1px var(--acc);color:var(--acc)}
#scrail .tb{display:none;font-weight:600}
#scrail.cmp .tb{display:inline-flex}#scrail.cmp .st,#scrail.cmp>.tf{display:none}
#scrailtp{position:fixed;z-index:60;display:flex;flex-direction:column;gap:8px;padding:10px;background:var(--card);border:1px solid var(--line);border-radius:12px;box-shadow:0 10px 26px rgba(0,0,0,.2);font:500 13px Inter,system-ui,sans-serif;color:var(--mute)}
#scvz .vh{display:flex;align-items:center;gap:6px;min-height:36px}
#scvz .vh b{font-size:12.5px;color:var(--mute);font-weight:600;flex:1}
#scvz.on .vh b{display:none}
#scvz .vh .vsp{flex:1}
#scvz .vn{font:600 15px/1 Spectral,Georgia,serif;color:var(--ink)}
#scvz .vx{min-height:28px;min-width:28px;width:auto;margin:0;padding:0 6px;border:0;background:none;color:var(--mute);font-size:16px}
#scvz canvas{display:block;width:120px;height:30px;border-radius:6px;background:var(--bg);flex:none}
#scvz:not(.on) canvas{display:none}
#scvz .vr,#scvz .vi{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap} /* words for screen readers; the card shows the dot, note and cents */
#scvz .vr b{color:var(--ink)}#scvz .vr b.ok{color:#2e8b57}#scvz .vr b.sh{color:#c0392b}#scvz .vr b.fl{color:#2f6fb3}
#scvz .vm{display:inline-block;width:auto;min-height:30px;margin:0;padding:0 8px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);font:500 13px Inter,system-ui,sans-serif}
#scvz .vm[hidden]{display:none}
#scvz.mini canvas,#scrail.cmp #scvz canvas{display:none}
#scrail.cmp #scvz .vh b{display:none}
#scvz.mini .vn{display:none}
#scvz.mini .vh b{flex:none}
#scvz.mini .vm{min-height:28px;padding:0 6px}
#scvz .vd{width:11px;height:11px;border-radius:50%;background:var(--line);flex:none;display:none}
#scvz.on .vd{display:inline-block}
#scvz .vd.ok{background:#2e8b57}#scvz .vd.sh{background:#c0392b}#scvz .vd.fl{background:#2f6fb3}
#scvz .vc{font-size:13px;color:var(--ink);font-weight:600;white-space:nowrap}
#scvz .vc.ok{color:#2e8b57}#scvz .vc.sh{color:#c0392b}#scvz .vc.fl{color:#2f6fb3}
@media(pointer:coarse){#scrail button,#scrail .bpm,#scrailtp button,#scrailtp .bpm{min-height:44px;min-width:44px}#scvz .vx{min-height:36px;min-width:36px}}
#tuner{display:none!important} /* the intonation display on the ribbon takes over from the old tuner card */
/* screen sizes: laptop, iPad, iPhone (upright and sideways) */
.ribbon .score{height:clamp(110px,22dvh,184px)}
@media(max-width:1024px){#scrail .lbl{display:none}#scvz canvas{width:96px}}
@media(max-width:600px){
 #scrail{gap:3px;padding:4px 6px}#scrail .st{display:none}#scrail .pl{min-width:64px;padding:0 8px}
 #scvz{padding-left:6px}#scvz .vh b,#scvz canvas{display:none}
 .cpanel{left:0;top:44px;width:100vw;max-height:calc(100dvh - 102px);border-radius:0;border-left:0;border-right:0}
 .scdd{max-width:100vw}
}
@media(max-height:500px){
 .ribbon .score{height:88px;margin-bottom:4px}
 #scrail{padding:3px 6px}#scrail button,#scrail .bpm{min-height:40px}#scvz canvas{height:26px}
 .scstat{display:none}
 .cpanel{top:44px;max-height:calc(100dvh - 48px)}
}
</style>`);
const ICO={start:'⏮',prev:'◀',next:'▶︎|'};
const dkHTML=`<div id="scrail" role="toolbar" aria-label="Transport: play and tempo">
<button type="button" class="st" data-rk="start" aria-label="Back to the start" title="Back to the start">${ICO.start}</button><button type="button" data-rk="prev" aria-label="Previous note" title="Previous note">${ICO.prev}</button><button type="button" class="pl" data-rk="play">▶ Play</button><button type="button" data-rk="next" aria-label="Next note" title="Next note">${ICO.next}</button><span class="sep" aria-hidden="true"></span>
<span class="tf" id="scrailtf"><button type="button" data-rk="slow" aria-label="5 percent slower" title="5% slower">−</button><input class="bpm" id="scrailbpm" type="number" min="20" max="300" step="1" inputmode="numeric" aria-label="Tempo, beats per minute" title="Tempo (beats per minute)"><button type="button" data-rk="fast" aria-label="5 percent faster" title="5% faster">+</button><button type="button" data-rk="metro" aria-pressed="false" title="Metronome">Metronome</button></span>
<button type="button" class="tb" data-rk="tempo" aria-expanded="false" aria-controls="scrailtp" aria-label="Tempo and metronome">♩ <span id="scrailtv">100</span></button>
<section id="scvz" aria-label="Intonation">
<div class="vh"><span class="vd" id="scvzd" aria-hidden="true"></span><b>Intonation</b><span class="vn" id="scvzn"></span><span class="vc" id="scvzcm"></span><span class="vsp"></span><button type="button" class="vm" id="scvzmic" title="Turn on the microphone. Nothing leaves this device.">🎙 Listen</button><button type="button" class="vx" id="scvzsz" aria-label="Make the intonation display smaller" title="Smaller">–</button></div>
<canvas id="scvzc" width="340" height="60" role="img" aria-label="Your tuning over the last four seconds: above the middle is sharp, below is flat, the green band is in tune at your marking level"></canvas>
<div class="vr" id="scvzr" aria-live="off"></div>
<p class="vi" id="scvzi">The microphone is off. Press Listen to see your tuning. Nothing leaves this device.</p></section></div>`;
const dkHTML2=`<div id="scrailtp" role="dialog" aria-label="Tempo and metronome" hidden><span>Tempo (beats per minute)</span></div>`;
/* the tempo popover goes before the dialogs, so Preferences and Find still sit on top */
{const anc=DK$('scpal');if(anc)anc.insertAdjacentHTML('beforebegin',dkHTML2);else document.body.insertAdjacentHTML('beforeend',dkHTML2);
 /* the transport goes at the top of the bottom ribbon, above the score */
 const rib=document.querySelector('.ribbon');if(rib)rib.insertAdjacentHTML('afterbegin',dkHTML);else document.body.insertAdjacentHTML('beforeend',dkHTML)}
const RAIL=DK$('scrail'),VZ=DK$('scvz'),TP=DK$('scrailtp'),TF=DK$('scrailtf');

/* ---------- 1 transport: every button drives the real control ---------- */
const realPct=p=>document.querySelector(`.tempo [data-pct="${p}"]`)||document.querySelector(`[data-pct="${p}"]`);
function railDo(k){
 const f=DK$('play');
 if(k==='play'){if(f)f.click()}
 else if(k==='prev'||k==='next'){const b=DK$(k);if(b)b.click()}
 else if(k==='start'){const s=DK$('seek');if(s){s.value='0';s.dispatchEvent(new Event('input',{bubbles:true}))}else{try{stop();setCur(0)}catch(_){}}}
 else if(k==='slow'||k==='fast'){const b=realPct(k==='slow'?'-5':'5');if(b)b.click()}
 else if(k==='metro'){const c=DK$('metro');if(c){c.checked=!c.checked;c.dispatchEvent(new Event('change',{bubbles:true}))}}
 else if(k==='tempo'){tpShow(TP.hidden);return}
 railSync();
}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-rk]');if(b&&(RAIL.contains(b)||TP.contains(b))){railDo(b.dataset.rk);return}
 if(!TP.hidden&&!TP.contains(e.target)&&!(e.target.closest&&e.target.closest('[data-rk="tempo"]')))tpShow(false)});
DK$('scrailbpm').addEventListener('change',e=>{const v=Math.round(+e.target.value),b=DK$('bpm');if(b&&v>=20&&v<=300){b.value=String(v);b.dispatchEvent(new Event('change',{bubbles:true}))}railSync()});
DK$('scrailbpm').addEventListener('keydown',e=>{if(e.key==='Enter')e.target.blur()});
function tpShow(on){const tb=RAIL.querySelector('[data-rk="tempo"]');
 if(on){TP.appendChild(TF);TP.hidden=false;const r=tb.getBoundingClientRect(),w=TP.offsetWidth,h=TP.offsetHeight;
  TP.style.left=Math.max(6,Math.min(r.left,innerWidth-w-6))+'px';TP.style.top=Math.max(6,r.top-h-8)+'px';const i=DK$('scrailbpm');if(i)i.focus()}
 else{TP.hidden=true;if(TF.parentNode!==RAIL)RAIL.insertBefore(TF,tb)}
 tb.setAttribute('aria-expanded',String(!!on))}
addEventListener('keydown',e=>{if(e.key==='Escape'&&!TP.hidden){tpShow(false);RAIL.querySelector('[data-rk="tempo"]').focus()}});
function railSync(){
 const p=DK$('play'),pl=RAIL.querySelector('.pl');if(p&&pl&&pl.textContent!==p.textContent)pl.textContent=p.textContent;
 const b=DK$('bpm'),i=DK$('scrailbpm');if(b&&i&&document.activeElement!==i&&i.value!==b.value)i.value=b.value;
 const tv=DK$('scrailtv');if(b&&tv&&tv.textContent!==b.value)tv.textContent=b.value;
 const m=DK$('metro'),mb=TF.querySelector('[data-rk="metro"]');if(m&&mb)mb.setAttribute('aria-pressed',String(!!m.checked));
}
/* can the toolbar's own Play button be seen and pressed right now? */
function toolbarPlayOk(){
 const p=DK$('play');if(!p||!p.isConnected)return false;
 if(p.closest('[hidden]')||p.closest('#side'))return false;
 const r=p.getBoundingClientRect();if(r.width<4||r.height<4)return false;
 const x=r.left+r.width/2,y=r.top+r.height/2;if(x<0||y<0||x>innerWidth||y>innerHeight)return false;
 if(typeof document.elementFromPoint!=='function')return false;
 const el=document.elementFromPoint(x,y);return !!el&&(el===p||p.contains(el));
}
/* the transport strip is always shown now; kept as a function for other parts */
function railVis(){if(RAIL.hidden)RAIL.hidden=false;return true}

/* ---------- layout: everything sits in the ribbon strip; only the narrow-width fold and the canvas size change ---------- */
function place(){
 VZ.classList.toggle('mini',DKS.into==='mini');const wasCmp=RAIL.classList.contains('cmp');
 /* narrow ribbon: the tempo folds into a ♩ button and the intonation trace hides */
 if(!TP.hidden)tpShow(false);RAIL.classList.remove('cmp');
 if(RAIL.scrollWidth>RAIL.clientWidth+1)RAIL.classList.add('cmp');
 if(wasCmp!==RAIL.classList.contains('cmp'))vzDraw();
 const c=DK$('scvzc');if(c&&c.offsetWidth){const d=Math.min(2,devicePixelRatio||1),w=Math.round(c.offsetWidth*d),h=Math.round(c.offsetHeight*d);if(c.width!==w||c.height!==h){c.width=w;c.height=h;vzDraw()}}
}
addEventListener('resize',place);
try{if(window.ResizeObserver){const ro=new ResizeObserver(place);ro.observe(RAIL)}}catch(_){}

/* ---------- 2 intonation display ---------- */
const VZD={ring:[],ema:null,tgt:null,cand:null,candSince:0,hist:[],last:null,raf:0,lastVoiced:0,label:'',tun:false,aim:false,st:'idle',buf:[],odd:[],shown:null};
{const _of=onFrame;onFrame=function(f){try{return _of(f)}finally{try{vzFrame(f)}catch(e){console.error(e)}}}}
const vzLv=()=>{try{return LV[DK$('plevel').value]||LV.intermediate}catch(_){return{c:35}}};
const vzName=m=>{try{return wName(m)}catch(_){return String(m)}};
function vzTarget(mf,now){
 const md=DK$('pmode')?DK$('pmode').value:'watch';VZD.tun=false;VZD.aim=false;
 if(md==='tuner'&&!inst.wind){const t=tunerStrings(mf);if(Math.abs(t.d)<150){VZD.tun=true;VZD.label=inst.str[t.i]+' string';return inst.open[t.i]}}
 if(PR.running&&(md==='wait'||md==='mark')&&events[cur]&&events[cur].ms&&events[cur].ms.length===1){VZD.aim=true;const m=events[cur].ms[0];VZD.label=vzName(m);return m}
 const r=Math.round(mf);
 if(VZD.tgt==null||Math.abs(mf-VZD.tgt)>.6){if(VZD.cand!==r){VZD.cand=r;VZD.candSince=now}if(VZD.tgt==null||now-VZD.candSince>.05)VZD.tgt=r}
 VZD.label=vzName(VZD.tgt);return VZD.tgt;
}
/* Smoothing (round 4). A note's first few frames (bow or tongue noise, the finger landing, a scoop) are held back
   until the pitch settles, then the line starts from where it settled. Single wild frames are dropped; a change that
   lasts is a new note. Inside a note: median of the last 5 frames, then an adaptive average that is calm when the
   pitch is steady and follows quickly when it really moves. Short dropouts inside a note don't break the line. */
const VZ_SETTLE=.07,VZ_GAP=.09,VZ_JUMP=.5;
const vzMed=a=>{const b=a.slice().sort((x,y)=>x-y);return b[b.length>>1]};
function vzStart(now,ms){VZD.ema=vzMed(ms.slice(-Math.max(3,ms.length>>1)));VZD.ring=ms.slice(-5);VZD.tgt=null;VZD.cand=null;VZD.st='track';VZD.odd=[];vzPush(now)}
function vzPush(now){const tg=vzTarget(VZD.ema,now);const h={t:now,c:(VZD.ema-tg)*100,tg};
 /* pitch round 5: the number shows where the note sits, the average of the last 0.22 s (about one vibrato cycle) on the
    same note; the line still shows the vibrato */
 let s=h.c,k=1;for(let i=VZD.hist.length-1;i>=0;i--){const q=VZD.hist[i];if(q.t<now-.22||q.c==null||q.tg!==tg)break;s+=q.c;k++}
 h.cc=s/k;VZD.hist.push(h);VZD.last=h}
function vzFrame(f){
 const now=f.time;
 if(f.voiced&&f.clarity>.6){
  const m=f.m;
  if(VZD.st==='idle'||now-VZD.lastVoiced>VZ_GAP){VZD.st='settle';VZD.t0=now;VZD.buf=[m]}
  else if(VZD.st==='settle'){VZD.buf.push(m);
   const b=VZD.buf,l3=b.slice(-3),steady=b.length>=3&&Math.max(...l3)-Math.min(...l3)<.3;
   if((now-VZD.t0>=VZ_SETTLE&&steady)||now-VZD.t0>.25)vzStart(now,b)}
  else{ /* tracking */
   if(Math.abs(m-VZD.ema)>VZ_JUMP){VZD.odd.push(m);
    const o=VZD.odd;if(o.length>=4&&Math.max(...o.slice(-4))-Math.min(...o.slice(-4))<.3){VZD.st='settle';VZD.t0=now-o.length*.0107;VZD.buf=o.slice();VZD.odd=[]}}
   else{VZD.odd=[];VZD.ring.push(m);if(VZD.ring.length>5)VZD.ring.shift();
    const med=vzMed(VZD.ring),d=Math.abs(med-VZD.ema)*100,a=Math.min(.5,.1+d/60);
    VZD.ema+=a*(med-VZD.ema);vzPush(now)}}
  VZD.lastVoiced=now;
 }else if(VZD.st!=='idle'&&now-VZD.lastVoiced>VZ_GAP){VZD.st='idle';VZD.ring=[];VZD.ema=null;VZD.odd=[];VZD.hist.push({t:now,c:null,tg:null})}
 while(VZD.hist.length&&VZD.hist[0].t<now-4.2)VZD.hist.shift();
 if(!VZD.raf)VZD.raf=requestAnimationFrame(()=>{VZD.raf=0;vzDraw()});
}
/* green band for the display: tighter than the marking band, so a note that is clearly sharp or flat shows as
   sharp or flat (the marking band is up to ±49 cents, nearly the whole way to the next note) */
const vzBand=()=>VZD.tun?5:(window.SCTB&&SCTB.band()!=null/*TB1*/?SCTB.band():Math.max(5,Math.round(vzLv().c*.4)));
const vzTol=vzBand;
function vzDraw(){
 const cv=DK$('scvzc'),on=!!PR.on,mini=DKS.into==='mini';VZ.classList.toggle('on',on);
 DK$('scvzmic').hidden=on;const tight=mini||RAIL.classList.contains('cmp')||innerWidth<=600;DK$('scvzmic').textContent=PR.starting?(tight?'…':'Asking for the mic…'):(tight?'🎙':'🎙 Listen');
 DK$('scvzmic').setAttribute('aria-label','Turn on the microphone to see your tuning');
 DK$('scvzi').hidden=on;
 const L=vzTol(),now=VZD.hist.length?VZD.hist[VZD.hist.length-1].t:0,fresh=VZD.last&&now-VZD.last.t<.35&&on;
 const cls=c=>Math.abs(c)<=L?'ok':c>0?'sh':'fl';
 /* words */
 const n=DK$('scvzn'),rd=DK$('scvzr'),dot=DK$('scvzd'),cm=DK$('scvzcm');
 if(!on){n.textContent='';rd.innerHTML='';dot.className='vd';cm.textContent='';cm.className='vc'}
 else if(!fresh){n.textContent=VZD.last&&now-VZD.last.t<2?VZD.label:'';rd.innerHTML='<span>Play a note</span>';dot.className='vd';cm.textContent=tight?'':'play a note';cm.className='vc'}
 else{const raw=VZD.last.cc!=null?VZD.last.cc:VZD.last.c,sh=VZD.shown;if(!sh||sh.tg!==VZD.last.tg||now-sh.t>.15||Math.abs(raw-sh.c)>8)VZD.shown={c:raw,t:now,tg:VZD.last.tg};
  const c=Math.round(VZD.shown.c),k=cls(c),inT=Math.abs(c)<=L;
  n.textContent=VZD.label;dot.className='vd '+k;cm.textContent=inT?'in tune':Math.abs(c)+' c '+(c>0?'sharp':'flat');cm.className='vc '+(inT?'ok':k);cm.title=VZD.aim?'Aim: '+vzName(VZD.last.tg):VZD.tun?VZD.label:'Green = within ±'+L+' cents';
  const say=VZD.tun?(inT?'In tune':Math.abs(c)+' c · '+(c>0?'tune down':'tune up')):(inT?'In tune':Math.abs(c)+' cents '+(c>0?'sharp':'flat'));
  rd.innerHTML=`<b class="${inT?'ok':k}">${say}</b><span>${VZD.aim?'aim: '+vzName(VZD.last.tg):VZD.tun?'tuner':'green = ±'+L+' c'}</span>`}
 if(!cv||mini||!cv.getContext)return;
 const x=cv.getContext('2d');if(!x)return;
 const W=cv.width,H=cv.height,R=Math.max(30,L*3),yOf=c=>H/2-Math.max(-R,Math.min(R,c))/R*(H/2-4);
 const cs=getComputedStyle(document.documentElement),mute=cs.getPropertyValue('--mute').trim()||'#777';
 x.clearRect(0,0,W,H);
 const TBS=window.SCTB;/*TB2*/x.fillStyle=TBS?TBS.zone('sh'):'rgba(192,57,43,.09)';x.fillRect(0,0,W,yOf(L));x.fillStyle=TBS?TBS.zone('fl'):'rgba(47,111,179,.09)';x.fillRect(0,yOf(-L),W,H-yOf(-L));
 x.fillStyle=TBS?TBS.zone('ok'):'rgba(46,139,87,.2)';x.fillRect(0,yOf(L),W,yOf(-L)-yOf(L));if(TBS){TBS.hatch(x,0,0,W,yOf(L),'sh');TBS.hatch(x,0,yOf(-L),W,H-yOf(-L),'fl')}
 x.strokeStyle=mute;x.globalAlpha=.55;x.lineWidth=1;x.setLineDash([3,5]);x.beginPath();x.moveTo(0,H/2);x.lineTo(W,H/2);x.stroke();x.setLineDash([]);x.globalAlpha=1;
 const fs=Math.round(H*.26);x.font=fs+'px Inter,system-ui,sans-serif';x.fillStyle=mute;x.fillText('♯',4,fs);x.fillText('♭',4,H-3);
 if(!on||!VZD.hist.length)return;
 const t1=now,xs=t=>(W-14)-(t1-t)/4*(W-14);
 x.lineWidth=Math.max(2,H/22);x.lineCap='round';let prev=null;
 for(const h of VZD.hist){if(h.c==null){prev=null;continue}const px=xs(h.t),py=yOf(h.c);
  if(prev&&prev.tg===h.tg&&h.t-prev.t<.15){const mx=(prev.x+px)/2,my=(prev.y+py)/2;x.strokeStyle=TBS/*TB3*/?TBS.tc(h.c,L):h.c>L?'#c0392b':h.c<-L?'#2f6fb3':'#2e8b57';x.beginPath();x.moveTo(prev.mx??prev.x,prev.my??prev.y);x.quadraticCurveTo(prev.x,prev.y,mx,my);x.stroke();prev={x:px,y:py,tg:h.tg,t:h.t,mx,my}}
  else prev={x:px,y:py,tg:h.tg,t:h.t}}
 if(fresh){const c=VZD.last.c;if(TBS/*TB4*/)TBS.dot(x,W-14,yOf(c),Math.max(3,H/9),c,L);else{x.fillStyle=c>L?'#c0392b':c<-L?'#2f6fb3':'#2e8b57';x.beginPath();x.arc(W-14,yOf(c),Math.max(3,H/9),0,Math.PI*2);x.fill()}}
}
DK$('scvzmic').addEventListener('click',async()=>{try{const p=micOn();vzDraw();await p}catch(e){console.error(e)}vzDraw();place()});
function vzSize(mini){DKS.into=mini?'mini':'full';dkSave();const b=DK$('scvzsz');b.textContent=mini?'+':'–';b.title=mini?'Bigger':'Smaller';b.setAttribute('aria-label',mini?'Make the intonation display bigger':'Make the intonation display smaller');vzDraw();place();try{SCMenu.refresh()}catch(_){}}
DK$('scvzsz').addEventListener('click',()=>vzSize(DKS.into!=='mini'));

/* ---------- keep it current ---------- */
let dkLastOn=null;
setInterval(()=>{if(document.hidden)return;railSync();
 if(PR.on!==dkLastOn){dkLastOn=PR.on;if(!PR.on){VZD.hist=[];VZD.last=null;VZD.shown=null;VZD.st='idle'}vzDraw();place()}
 else if(PR.on&&VZD.last&&VZD.hist.length&&!VZD.raf)vzDraw()},300);
['play','prev','next','metro','bpm','pmode'].forEach(id=>{const e=DK$(id);if(e)e.addEventListener(id==='play'||id==='prev'||id==='next'?'click':'change',()=>setTimeout(()=>{railSync();vzDraw()},0))});
document.querySelectorAll('[data-pct]').forEach(b=>b.addEventListener('click',()=>setTimeout(railSync,0)));
vzSize(DKS.into==='mini');railSync();railVis();vzDraw();place();setTimeout(place,300);

(window.SCMenuQueue=window.SCMenuQueue||[]).push(
 ['add',{menu:'View',id:'dk-into',label:'Intonation display: small',run:()=>vzSize(DKS.into!=='mini'),check:()=>DKS.into==='mini',group:'Practice views',order:73,keywords:'intonation tuning tuner pitch cents sharp flat meter visualiser'}]);
window.SCDock={rail:RAIL,vz:VZ,state:DKS,place,railVis,railSync,railDo,vzDraw,vzFrame,vzSize,toolbarPlayOk,_t:VZD};
}

