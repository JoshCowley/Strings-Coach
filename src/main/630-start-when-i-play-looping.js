/* ===================== Start-when-I-play looping (creative round 10) =====================
   An option for the Jam room's Looper: instead of a count-in, Record arms the Looper and listens. The layer starts at the first
   note you play (with a short lead-in so the attack isn't clipped) and lasts one loop length. On the first layer that note
   becomes the start of the loop; on later layers what you play is placed in time with the loop, wherever in the loop you started,
   so a phrase that starts half-way through still lands where you played it.
   Works through window.SCJam._t (LP, MIC, S, G, lat, micStart, draw, lpPlay). Setting in localStorage sc-autoloop. Nothing leaves the device. */
(()=>{ /* its own function scope: in a plain block, function declarations also land on window (sloppy mode), and overwrote page functions such as spell and micOn */
const AL$=id=>document.getElementById(id);
const ALS=Object.assign({on:false,lvl:'normal'},(()=>{try{return JSON.parse(localStorage.getItem('sc-autoloop'))||{}}catch(_){return{}}})());
const alSave=()=>{try{localStorage.setItem('sc-autoloop',JSON.stringify({on:!!ALS.on,lvl:ALS.lvl}))}catch(_){}};
const AL={armed:false,rec:false,t0:0,ix:0,floor:null,fl:[],thr:null,win:0,seam:0,tm:0,PRE:.08,FLOOR_S:.4,WAIT_S:60,now:null};
const LVL={soft:9,normal:14,loud:20}; /* dB above the room (and any loop playing) that counts as "you started" */
const JT=()=>window.SCJam&&SCJam._t;
const alNow=()=>{const t=JT();return AL.now?AL.now():(t&&t.G&&t.G.a?t.G.a.currentTime:0)};
const dbOf=x=>{let e=0;for(let i=0;i<x.length;i++)e+=x[i]*x[i];return 10*Math.log10(e/Math.max(1,x.length)+1e-12)};
function status(txt){const el=AL$('jmlpst');if(el)el.textContent=txt}
/* Record pressed with the option on: start listening */
async function arm(){const t=JT();if(!t)return false;const LP=t.LP;if((AL.armed||AL.rec)&&!t.MIC.capChunks){AL.armed=false;AL.rec=false} /* stopped from the Looper's own Stop */
 if(AL.armed||AL.rec||LP.state==='rec'||LP.state==='count')return false;
 if(LP.layers.length>=4){LP.msg='Four layers is the most. Undo one first.';t.draw(true);return false}
 if(!(await t.micStart()))return false;
 t.MIC.capChunks=[];Object.assign(AL,{armed:true,rec:false,t0:alNow(),ix:0,floor:null,fl:[],thr:null});LP.state='count';LP.msg='';t.draw(true);
 status('Listening… start playing when you’re ready.');
 clearInterval(LP.tm);LP.tm=setInterval(()=>tick(),25);return true}
function disarm(msg){const t=JT();if(!t)return;clearInterval(t.LP.tm);t.LP.tm=0;AL.armed=false;AL.rec=false;t.MIC.capChunks=null;t.LP.state=t.LP.layers.length?(t.LP.srcs.length?'play':'stopped'):'idle';if(msg)t.LP.msg=msg;t.draw(true)}
/* one look at the microphone: learn the room's level, then wait for a note, then record one loop length */
function tick(nowArg){const t=JT();if(!t)return;const LP=t.LP,C=t.MIC.capChunks,now=nowArg!=null?nowArg:alNow();
 if(!C){AL.armed=false;AL.rec=false;return} /* the Looper was stopped */
 if(AL.armed){const sr=(t.G.a&&t.G.a.sampleRate)||48000;
  for(;AL.ix<C.length;AL.ix++){const c=C[AL.ix],d=dbOf(c.x);
   if(AL.floor==null){AL.fl.push(d);if(c.t-AL.t0>=AL.FLOOR_S){const s=AL.fl.slice().sort((a,b)=>a-b);AL.floor=s[s.length>>1];AL.thr=Math.max(-50,AL.floor+LVL[ALS.lvl in LVL?ALS.lvl:'normal'])}continue}
   if(d>=AL.thr){const amp=Math.pow(10,AL.thr/20)*1.2;let k=0;while(k<c.x.length&&Math.abs(c.x[k])<amp)k++;start(c.t+Math.min(k,c.x.length-1)/sr);break}}
  if(AL.armed&&now-AL.t0>AL.WAIT_S)disarm('Nothing heard for a minute, so the Looper stopped listening. Press Record to try again.');
  return}
 if(AL.rec){const p=Math.min(1,(now-(AL.win+t.lat()))/LP.len);status(`Recording layer ${LP.layers.length+1}: ${Math.round(Math.max(0,p)*100)}%`);
  if(now>=AL.win+LP.len+t.lat()+.12)finish()}}
/* the first note was heard at capture time tOn */
function start(tOn){const t=JT(),LP=t.LP,S=t.S,L=t.lat();AL.armed=false;AL.rec=true;
 const m=tOn-L-AL.PRE; /* in loop time: the moment you started, less a short lead-in */
 if(!LP.layers.length){LP.len=S.loopBars*4*60/S.bpm;LP.start=m}
 AL.win=m;LP.recFrom=m;LP.state='rec';t.draw(true)}
/* place one loop length of what was heard onto the loop's own grid */
function finish(){const t=JT(),LP=t.LP,a=t.G.a,sr=a.sampleRate,n=Math.round(LP.len*sr),x=new Float32Array(n),L=t.lat();
 const posOf=tm=>{const r=((tm-LP.start)%LP.len+LP.len)%LP.len;return Math.round(r*sr)%n};
 for(const c of t.MIC.capChunks||[]){for(let i=0;i<c.x.length;i++){const tm=c.t-L+i/sr;if(tm<AL.win||tm>=AL.win+LP.len)continue;x[posOf(tm)]=c.x[i]}}
 /* soft join where the recording starts and ends (the seam), so the loop point doesn't click */
 const s0=posOf(AL.win),f=Math.min(256,n>>3);for(let i=0;i<f;i++){const w=i/f;x[(s0+i)%n]*=w;x[(s0-1-i+n)%n]*=w}
 t.MIC.capChunks=null;clearInterval(LP.tm);LP.tm=0;AL.rec=false;
 const b=a.createBuffer(1,n,sr);b.copyToChannel?b.copyToChannel(x,0):b.getChannelData(0).set(x);LP.layers.push({buf:b,mute:false});
 t.lpPlay();LP.state='play';LP.msg=LP.layers.length===1?'Loop recorded from your first note. Press Record to add a layer.':'';t.draw(true)}
/* the Record button and pedal A arm the Looper while the option is on */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-jm="lprec"]');if(!b||!ALS.on)return;e.stopPropagation();e.preventDefault();arm()},true);
const hook=()=>{const t=JT();if(!t||t.lpRec.__al)return false;const orig=t.lpRec;t.lpRec=function(){return ALS.on?arm():orig.apply(this,arguments)};t.lpRec.__al=true;return true};
if(!hook())setTimeout(hook,0);
/* the option, shown with the hands-free looper controls */
const ui=()=>`<div class="cxhf"><label class="jmchk"><input type="checkbox" data-al="on" ${ALS.on?'checked':''}> Start recording when I play (no count-in)</label>${ALS.on?`<p class="small">Press Record (or pedal A), then play when you’re ready: the layer starts on your first note and lasts one loop. Start after a moment of quiet; headphones stop the loop itself from starting a new layer.</p><label class="jmf">How loud the first note must be<select data-al="lvl"><option value="soft"${ALS.lvl==='soft'?' selected':''}>Soft (quiet room)</option><option value="normal"${ALS.lvl==='normal'?' selected':''}>Normal</option><option value="loud"${ALS.lvl==='loud'?' selected':''}>Loud (noisy room)</option></select></label>`:''}</div>`;
const wrapUi=()=>{if(!window.SCCreate||SCCreate.hfHtml.__al)return!!(window.SCCreate);const o=SCCreate.hfHtml;SCCreate.hfHtml=function(){return o.apply(this,arguments)+ui()};SCCreate.hfHtml.__al=true;return true};
if(!wrapUi())setTimeout(wrapUi,0);
document.addEventListener('change',e=>{const el=e.target;if(!el||!el.dataset||!el.dataset.al)return;if(el.dataset.al==='on'){ALS.on=el.checked;if(!ALS.on&&AL.armed)disarm()}else if(el.dataset.al==='lvl')ALS.lvl=el.value;alSave();const t=JT();if(t)t.draw(true)});
window.SCAutoLoop={get on(){return ALS.on},set on(v){ALS.on=!!v;alSave()},arm,disarm,_t:{AL,ALS,tick,start,finish,LVL}};
})();
/* ---- end start-when-I-play looping ---- */
