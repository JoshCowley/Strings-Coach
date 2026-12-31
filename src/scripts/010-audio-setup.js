
/* ---------- Audio setup (window.SCAudio). Source: strings-coach-audio/src/audio.js ----------
   Loaded first in <head>, so every part of the coach follows the choices without changes of its own:
   - getUserMedia audio requests get the chosen microphone/interface, channel, boost and processing switches;
   - every AudioContext made by the page plays through the chosen output where the browser allows it;
   - <audio>/<video> elements follow the chosen output too.
   Settings live in localStorage sc-audio on this device only. Nothing leaves the device. */
(()=>{if(window.SCAudio)return;
const KEY='sc-audio',md=navigator.mediaDevices;
const DEF={inId:'',inLabel:'',outId:'',outLabel:'',ch:0,boost:0,ec:false,ns:false,agc:false,lat:'interactive'};
let S=Object.assign({},DEF);try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(_){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(_){}};
const NAC=window.AudioContext||window.webkitAudioContext||null;
const ctxs=[],live=new Set(); /* contexts the page made; mic tracks handed to the page */
let devs=[],missIn=false,missOut=false,sinkErr='',ui=null,lastMsg='';
const canSink=!!(NAC&&NAC.prototype&&'setSinkId' in NAC.prototype);
const canElSink=typeof HTMLMediaElement!=='undefined'&&'setSinkId' in HTMLMediaElement.prototype;
const canPick=!!(md&&md.selectAudioOutput);
function note(m){lastMsg=m;if(ui)ui.draw();try{const el=document.getElementById('msg');if(el&&m)el.textContent=m}catch(_){}}

/* ---------- devices ---------- */
async function refresh(){if(!md||!md.enumerateDevices)return devs=[];try{devs=await md.enumerateDevices()}catch(_){devs=[]}
 const ins=devs.filter(d=>d.kind==='audioinput'),outs=devs.filter(d=>d.kind==='audiooutput');
 missIn=!!S.inId&&ins.length>0&&labelsKnown()&&!findIn();missOut=!!S.outId&&outs.length>0&&!findOut();
 return devs}
const labelsKnown=()=>devs.some(d=>d.kind==='audioinput'&&d.label);
const findIn=()=>{const ins=devs.filter(d=>d.kind==='audioinput');return ins.find(d=>d.deviceId===S.inId)||(S.inLabel?ins.find(d=>d.label===S.inLabel):null)||null};
const findOut=()=>{const os=devs.filter(d=>d.kind==='audiooutput');return os.find(d=>d.deviceId===S.outId)||(S.outLabel?os.find(d=>d.label===S.outLabel):null)||null};
function inIdNow(){if(!S.inId)return'';const d=findIn();if(d&&d.deviceId!==S.inId){S.inId=d.deviceId;save()}return d?d.deviceId:S.inId}
function outIdNow(){if(!S.outId)return'';const d=findOut();if(d&&d.deviceId!==S.outId){S.outId=d.deviceId;save()}return d?d.deviceId:(devs.some(x=>x.kind==='audiooutput')?'':S.outId)}

/* ---------- output: every AudioContext and media element ---------- */
function sinkCtx(c){if(!canSink||!c||c.state==='closed'||!c.setSinkId)return Promise.resolve();const id=outIdNow();
 const cur=typeof c.sinkId==='string'?c.sinkId:'';if(cur===id)return Promise.resolve();
 return c.setSinkId(id).then(()=>{sinkErr=''},e=>{sinkErr=(e&&e.name)||'error';if(id)note('The coach couldn’t switch to the chosen speaker, so it is using your usual output.')})}
function sinkEl(el){if(!canElSink||!el||!el.setSinkId)return;const id=outIdNow();if((el.sinkId||'')===id)return;el.setSinkId(id).catch(()=>{})}
function prune(){for(let i=ctxs.length-1;i>=0;i--)if(ctxs[i].state==='closed')ctxs.splice(i,1)}
function applyOut(){prune();ctxs.forEach(sinkCtx);document.querySelectorAll('audio,video').forEach(sinkEl)}
if(NAC){try{
 const opt=o=>{o=Object.assign({},o||{});if(!('latencyHint' in o)&&S.lat&&S.lat!=='interactive')o.latencyHint=S.lat;return o};
 class SCAC extends NAC{constructor(o){super(opt(o));prune();ctxs.push(this);sinkCtx(this)}}
 if(window.AudioContext)window.AudioContext=SCAC;if(window.webkitAudioContext)window.webkitAudioContext=SCAC;
}catch(_){}}
document.addEventListener('play',e=>sinkEl(e.target),true);
document.addEventListener('loadedmetadata',e=>sinkEl(e.target),true);

/* ---------- input: wrap getUserMedia ---------- */
const gum0=md&&md.getUserMedia?md.getUserMedia.bind(md):null;
function audioCons(a,useId){const c=(a&&typeof a==='object')?Object.assign({},a):{};delete c.deviceId;
 if(useId){const id=inIdNow();if(id)c.deviceId={exact:id}}
 c.echoCancellation=!!S.ec;c.noiseSuppression=!!S.ns;c.autoGainControl=!!S.agc;
 if(S.ch>0)c.channelCount={ideal:2};return c}
/* input 1 or 2 only, or a boost: route through a small graph and hand the page a mono stream */
function shape(st){const at=st&&st.getAudioTracks?st.getAudioTracks()[0]:null;if(!at||(!(S.ch>0)&&!S.boost)||!NAC)return st;
 try{const c=new NAC(),src=c.createMediaStreamSource(new MediaStream([at])),dst=c.createMediaStreamDestination(),g=c.createGain();
  g.gain.value=Math.pow(10,(+S.boost||0)/20);dst.channelCount=1;dst.channelCountMode='explicit';
  const n=(at.getSettings&&at.getSettings().channelCount)||1;
  if(S.ch>0&&n>1){const sp=c.createChannelSplitter(Math.max(2,n));src.connect(sp);sp.connect(g,Math.min(S.ch,n)-1)}else src.connect(g);
  g.connect(dst);if(c.state==='suspended')c.resume().catch(()=>{});
  const out=new MediaStream([...dst.stream.getAudioTracks(),...st.getVideoTracks()]),t=out.getAudioTracks()[0];
  const stop0=t.stop.bind(t);t.stop=()=>{stop0();at.stop();c.close().catch(()=>{});live.delete(t)};
  t.__scSrc=at;at.addEventListener('ended',()=>{try{t.dispatchEvent(new Event('ended'))}catch(_){}});return out}
 catch(_){return st}}
function keep(st,mine){if(mine||!st||!st.getAudioTracks)return st;st.getAudioTracks().forEach(t=>{live.add(t);t.addEventListener('ended',()=>live.delete(t));const s=t.stop.bind(t);t.stop=()=>{live.delete(t);s()}});return st}
async function gum(c,mine){if(!gum0)throw new Error('nomic');if(!c||!c.audio)return gum0(c);
 if(S.inId&&!labelsKnown())await refresh();
 const want=Object.assign({},c,{audio:audioCons(c.audio,true)});let st;
 try{st=await gum0(want);missIn=false}
 catch(e){if(!S.inId||!e||!/Overconstrained|NotFound|NotReadable|Abort/.test(e.name))throw e;
  missIn=true;st=await gum0(Object.assign({},c,{audio:audioCons(c.audio,false)}));
  note('Your chosen microphone ('+(S.inLabel||'saved choice')+') isn’t available, so the coach is using the usual one.')}
 if(!labelsKnown())refresh().then(()=>ui&&ui.draw());
 return keep(shape(st),mine)}
if(gum0){try{md.getUserMedia=c=>gum(c,false)}catch(_){}}
if(md&&md.addEventListener)md.addEventListener('devicechange',()=>{refresh().then(()=>{applyOut();if(ui)ui.draw()})});

/* ---------- apply an input change to the main Listen right away (others switch when they next start) ---------- */
const PRx=()=>{try{const M=window.SCMain;return M&&M.PR||null}catch(_){return null}};
function restartListen(){const P=PRx();if(!P||!P.on||P.running)return false;try{const M=window.SCMain;M.micOff();
 setTimeout(()=>{if(typeof window.micOn==='function')window.micOn();else{const b=document.getElementById('mic');if(b&&b.getAttribute('aria-pressed')!=='true')b.click()}},60);return true}catch(_){return false}}
function others(){let n=0;live.forEach(t=>{if(t.readyState==='live')n++});const P=PRx();try{if(P&&P.on&&P.stream)n-=P.stream.getAudioTracks().filter(t=>live.has(t)&&t.readyState==='live').length}catch(_){}return Math.max(0,n)}
function set(p){const inCh=['inId','ch','boost','ec','ns','agc'].some(k=>k in p&&p[k]!==S[k]),outCh='outId' in p&&p.outId!==S.outId;
 Object.assign(S,p);if('inId' in p){const d=devs.find(x=>x.kind==='audioinput'&&x.deviceId===p.inId);S.inLabel=d?d.label:'';missIn=false}
 if('outId' in p){const d=devs.find(x=>x.kind==='audiooutput'&&x.deviceId===p.outId);S.outLabel=d?d.label:'';missOut=false}
 save();if(outCh)applyOut();let r=false;if(inCh){r=restartListen();if(ui&&ui.meterOn())ui.meterRestart()}return r}

/* ---------- test tone: A, C sharp, E, left then right, on the coach's own sound engine ---------- */
let toneCtx=null;
function testTone(){let c=null;try{c=typeof audio==='function'?audio():null}catch(_){}
 if(!c){if(!toneCtx&&window.AudioContext)toneCtx=new window.AudioContext();c=toneCtx}if(!c)return;if(c.state==='suspended')c.resume().catch(()=>{});
 const t0=c.currentTime+.05;[[440,-1],[554.37,-1],[659.25,-1],[440,1],[554.37,1],[659.25,1]].forEach(([f,p],i)=>{const o=c.createOscillator(),g=c.createGain();o.type='triangle';o.frequency.value=f;
  const t=t0+i*.28+(p>0?.25:0);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.18,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.26);
  let n=g;if(c.createStereoPanner){const sp=c.createStereoPanner();sp.pan.value=p*.9;g.connect(sp);n=sp}o.connect(g);n.connect(c.destination);o.start(t);o.stop(t+.3)});
 return {left:t0,right:t0+1.09}}

/* ---------- delay figures ---------- */
function delays(){let c=null;try{c=typeof ac!=='undefined'&&ac&&typeof ac.sampleRate==='number'?ac:null}catch(_){}c=c||ctxs.find(x=>x.state!=='closed')||null;
 const r={rate:c?c.sampleRate:0,base:c&&c.baseLatency||0,out:c&&c.outputLatency||0,inp:0};
 live.forEach(t=>{const s=t.readyState==='live'&&t.getSettings?t.getSettings():null;if(s&&s.latency)r.inp=Math.max(r.inp,s.latency)});
 if(ui&&ui.meterSet&&ui.meterSet.latency)r.inp=Math.max(r.inp,ui.meterSet.latency);return r}

/* ---------- the Audio pane in Preferences ---------- */
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CSS=`#scaud{display:block;font-size:14px}#scaud[hidden]{display:none}
#scaud h3{font-size:12px;color:var(--mute);font-weight:600;margin:14px 0 6px;text-transform:none}
#scaud .aurow{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;margin:6px 0}
#scaud .aurow>label{flex:1 1 220px;display:flex;flex-direction:column;gap:4px;min-width:0}
#scaud select{width:100%;min-height:36px;font:inherit;padding:4px 6px;border:1px solid var(--line);border-radius:8px;background:var(--card);color:inherit}
#scaud .auchk{display:flex;gap:10px;align-items:center;min-height:36px}
#scaud .auhint{color:var(--mute);font-size:12.5px;margin:2px 0 6px;line-height:1.35}
#scaud .aunote{border:1px solid var(--line);border-radius:10px;padding:8px 10px;margin:8px 0;background:color-mix(in srgb,var(--card) 92%,#e9b949)}
#scaud .aunote.warn{background:color-mix(in srgb,var(--card) 88%,#d9534f)}
#scaud button{min-height:36px}
#scaud .aumeter{position:relative;flex:1 1 220px;height:16px;border-radius:8px;background:var(--line);overflow:hidden;min-width:140px}
#scaud .aumeter i{position:absolute;inset:0 auto 0 0;width:0;background:#4caf50;transition:width .05s linear}
#scaud .aumeter i.hot{background:#e0a020}#scaud .aumeter i.clip{background:#d9534f}
#scaud .aumeter b{position:absolute;top:0;bottom:0;width:2px;background:currentColor;opacity:.6;left:0}
#scaud .aumeter s{position:absolute;top:0;bottom:0;left:60%;right:10%;border-left:1px dashed rgba(0,0,0,.25);border-right:1px dashed rgba(0,0,0,.25);text-decoration:none}
#scaud .audb{min-width:7ch;font-variant-numeric:tabular-nums;color:var(--mute);font-size:12.5px}
#scaud table{width:100%}#scaud input[type=range]{flex:1 1 160px}
@media (max-width:600px){#scaud .aurow>label{flex-basis:100%}}`;
function makeUI(){const tabs=document.querySelector('.sctabs [data-pt="sound"][role=tab]');if(!tabs)return null;
 const bar=tabs.parentNode,box=bar.parentNode;if(box.querySelector('#scaud'))return ui;
 const st=document.createElement('style');st.id='scaudcss';st.textContent=CSS;document.head.appendChild(st);
 const tb=document.createElement('button');tb.type='button';tb.setAttribute('role','tab');tb.dataset.pt='audio';tb.setAttribute('aria-selected','false');tb.textContent='Audio';bar.appendChild(tb);
 const pane=document.createElement('div');pane.id='scaud';pane.dataset.pt='audio';pane.hidden=true;pane.setAttribute('role','tabpanel');pane.setAttribute('aria-label','Audio setup');box.appendChild(pane);
 const others0=()=>[...box.children].filter(n=>n!==pane&&n.dataset&&n.dataset.pt&&n.getAttribute('role')!=='tab');
 function show(on){pane.hidden=!on;tb.setAttribute('aria-selected',String(on));if(on){others0().forEach(n=>n.hidden=true);bar.querySelectorAll('[role=tab]').forEach(b=>{if(b!==tb)b.setAttribute('aria-selected','false')});refresh().then(draw)}else meterStop()}
 box.addEventListener('click',e=>{const b=e.target.closest('[role=tab][data-pt]');if(!b)return;show(b===tb)});
 new MutationObserver(()=>{if(!pane.hidden&&others0().some(n=>!n.hidden))show(false)}).observe(box,{subtree:true,attributes:true,attributeFilter:['hidden']});
 /* stop the meter when Preferences closes */
 const dl=document.getElementById('scdlg');if(dl)new MutationObserver(()=>{if(dl.hidden||!dl.contains(pane))meterStop()}).observe(dl,{attributes:true,attributeFilter:['hidden'],childList:true,subtree:false});
 /* meter */
 let mS=null,mC=null,mA=null,mRaf=0,peak=-90,peakT=0,mSet=null,mCaps=null;
 async function meterStart(){meterStop();try{mS=await gum({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:1}},true)}catch(e){mErr(e);return}
  const t=mS.getAudioTracks()[0];const raw=t&&t.__scSrc||t;try{mSet=raw.getSettings?raw.getSettings():null;mCaps=raw.getCapabilities?raw.getCapabilities():null}catch(_){}
  await refresh();mC=new NAC();mA=mC.createAnalyser();mA.fftSize=2048;mC.createMediaStreamSource(mS).connect(mA);if(mC.state==='suspended')mC.resume().catch(()=>{});
  const buf=new Float32Array(mA.fftSize);const tick=()=>{if(!mA)return;mA.getFloatTimeDomainData(buf);let s=0,p=0;for(const x of buf){s+=x*x;const a=Math.abs(x);if(a>p)p=a}
   const rms=Math.sqrt(s/buf.length),db=rms>0?20*Math.log10(rms):-90,pk=p>0?20*Math.log10(p):-90,now=performance.now();if(pk>peak||now-peakT>1500){peak=pk;peakT=now}
   const bar=pane.querySelector('.aumeter i'),mk=pane.querySelector('.aumeter b'),lab=pane.querySelector('.audb'),tip=pane.querySelector('.aumtip');
   const w=x=>Math.max(0,Math.min(100,(x+60)/60*100));
   if(bar){bar.style.width=w(db)+'%';bar.className=peak>-1?'clip':peak>-6?'hot':''}if(mk)mk.style.left=w(peak)+'%';if(lab)lab.textContent=db<-80?'silent':Math.round(db)+' dB';
   if(tip)tip.textContent=peak>-1?'Too loud: it is clipping. Turn the gain down on your interface or lower the boost.':db<-50&&peak<-30?'Very quiet. Play a note. If the bar barely moves, move closer or turn the gain or boost up.':'Good. Loud notes should stay out of the red.';
   mRaf=requestAnimationFrame(tick)};tick();draw()}
 function meterStop(){cancelAnimationFrame(mRaf);mRaf=0;if(mS)mS.getTracks().forEach(t=>t.stop());mS=null;if(mC)mC.close().catch(()=>{});mC=null;mA=null;peak=-90;if(ui&&pane.querySelector('[data-a=meter]'))pane.querySelector('[data-a=meter]').textContent='🎙 Test microphone'}
 function mErr(e){note(e&&e.name==='NotAllowedError'?'Microphone access was declined. Allow it in the address bar, then try again.':e&&e.name==='NotFoundError'?'No microphone was found. Plug one in, then try again.':'The microphone couldn’t start. Close other apps using it, then try again.')}
 async function names(){try{const s=await gum0({audio:true});s.getTracks().forEach(t=>t.stop())}catch(e){mErr(e)}await refresh();draw()}
 function opt(list,sel,dflt){return `<option value="">${esc(dflt)}</option>`+list.map((d,i)=>`<option value="${esc(d.deviceId)}"${d.deviceId===sel?' selected':''}>${esc(d.label||('Device '+(i+1)))}</option>`).join('')}
 function draw(){if(pane.hidden)return;const ins=devs.filter(d=>d.kind==='audioinput'&&d.deviceId!=='default'&&d.deviceId!=='communications'),outs=devs.filter(d=>d.kind==='audiooutput'&&d.deviceId!=='default'&&d.deviceId!=='communications');
  const known=labelsKnown(),selIn=(findIn()||{}).deviceId||'',selOut=(findOut()||{}).deviceId||'',d=delays(),ms=x=>x?Math.round(x*1000)+' ms':'not reported';
  const multi=mCaps&&mCaps.channelCount&&mCaps.channelCount.max>1,mt=!!mS,oth=others();
  const outBlock=canSink?(outs.length?`<div class="aurow"><label>Speakers or headphones<select data-a="out">${opt(outs,selOut,'Usual output (system default)')}</select></label></div>`
     :`<p class="auhint">${known?'No other outputs are listed by this browser.':'Output names show after you let the coach use the microphone.'}${canPick?' Use Choose a speaker to pick one.':''}</p>`)
   :`<div class="aunote">This browser can’t choose the speaker from inside a page, so the coach plays through your usual output. Change it in your computer’s sound settings, or on iPhone and iPad from Control Centre (the AirPlay button).</div>`;
  pane.innerHTML=`<p class="auhint">Choose which microphone, audio interface and speakers the coach uses. Every tool that listens or plays follows these choices. They are kept on this device only.</p>
  ${lastMsg?`<div class="aunote" role="status">${esc(lastMsg)}</div>`:''}
  ${!known?`<div class="aunote">To see your microphones and interfaces by name, let the coach use the microphone once. <button type="button" data-a="names">Show names</button></div>`:''}
  ${missIn?`<div class="aunote warn">Your chosen microphone (${esc(S.inLabel||'saved choice')}) isn’t plugged in. The coach uses the usual one until it’s back.</div>`:''}
  ${missOut&&canSink?`<div class="aunote warn">Your chosen speaker (${esc(S.outLabel||'saved choice')}) isn’t connected. The coach plays through the usual output until it’s back.</div>`:''}
  <h3>Input</h3>
  <div class="aurow"><label>Microphone or audio interface<select data-a="in">${opt(ins,selIn,'Usual microphone (system default)')}</select></label></div>
  <div class="aurow"><label>Input channel<select data-a="ch"><option value="0"${S.ch==0?' selected':''}>All inputs mixed</option><option value="1"${S.ch==1?' selected':''}>Input 1 only (left)</option><option value="2"${S.ch==2?' selected':''}>Input 2 only (right)</option></select></label>
   <label>Input boost: <span data-a="bv">${S.boost>0?'+':''}${S.boost} dB</span><input type="range" min="-12" max="24" step="1" value="${S.boost}" data-a="boost" aria-label="Input boost in decibels"></label></div>
  <p class="auhint">${multi?'This device has '+mCaps.channelCount.max+' inputs. ':''}For an interface with two inputs, pick the one your instrument or mic is plugged into. Leave boost at 0 unless the meter stays very low.</p>
  <div class="aurow"><button type="button" data-a="meter">${mt?'■ Stop test':'🎙 Test microphone'}</button><div class="aumeter" role="meter" aria-label="Microphone level" aria-valuemin="-60" aria-valuemax="0"><s></s><i></i><b></b></div><span class="audb">${mt?'':'off'}</span></div>
  <p class="auhint aumtip" aria-live="polite">${mt?'':'Press Test microphone and play a loud note.'}</p>
  <h3>Sound clean-up (leave off for instruments)</h3>
  <label class="auchk"><input type="checkbox" data-a="ec"${S.ec?' checked':''}> Echo cancellation</label>
  <label class="auchk"><input type="checkbox" data-a="ns"${S.ns?' checked':''}> Noise suppression</label>
  <label class="auchk"><input type="checkbox" data-a="agc"${S.agc?' checked':''}> Automatic volume</label>
  <p class="auhint">These are made for speech and can cut quiet notes, bend the tone and confuse the tuner. Turn echo cancellation on only if you play with speakers on and hear echoes in a call.</p>
  <h3>Output</h3>${outBlock}
  <div class="aurow"><button type="button" data-a="tone">🔊 Play test sound</button>${canSink&&canPick?'<button type="button" data-a="pick">Choose a speaker…</button>':''}</div>
  <p class="auhint">The test plays three notes on the left, then three on the right.</p>
  <div class="aurow"><label>Playback buffer<select data-a="lat"><option value="interactive"${S.lat==='interactive'?' selected':''}>Shortest delay (best for playing along)</option><option value="balanced"${S.lat==='balanced'?' selected':''}>Balanced</option><option value="playback"${S.lat==='playback'?' selected':''}>Steadiest (choose if you hear crackles)</option></select></label></div>
  <p class="auhint" data-a="relh">${S.lat!==(ui&&ui.lat0)?'Reload the coach to use the new buffer. <button type="button" data-a="reload">Reload now</button>':'Changes to the buffer apply after the coach reloads.'}</p>
  <h3>Delay</h3>
  <table><tr><td>Sound engine rate</td><td>${d.rate?Math.round(d.rate)+' Hz':'starts with the first sound'}</td></tr><tr><td>Output delay</td><td>${ms(d.out||d.base)}</td></tr><tr><td>Input delay</td><td>${ms(d.inp)}</td></tr>${d.inp&&(d.out||d.base)?`<tr><td>Estimated total</td><td>${ms(d.inp+(d.out||d.base))}</td></tr>`:''}</table>
  <p class="auhint">Browsers don’t always report these. ${window.SCRemote?'<button type="button" data-a="lag">Measure the full delay…</button> plays beeps and listens for them.':''}</p>
  ${oth?`<div class="aunote">${oth} tool${oth>1?'s are':' is'} still listening on the old input. Stop and start ${oth>1?'them':'it'} to switch. Start listening switches by itself.</div>`:''}`}
 pane.addEventListener('change',e=>{const a=e.target.dataset.a;if(!a)return;lastMsg='';
  if(a==='in')set({inId:e.target.value});else if(a==='out')set({outId:e.target.value});else if(a==='ch')set({ch:+e.target.value});
  else if(a==='boost')set({boost:+e.target.value});else if(a==='ec'||a==='ns'||a==='agc')set({[a]:e.target.checked});else if(a==='lat'){S.lat=e.target.value;save()}
  draw()});
 pane.addEventListener('input',e=>{if(e.target.dataset.a==='boost'){const v=+e.target.value,l=pane.querySelector('[data-a=bv]');if(l)l.textContent=(v>0?'+':'')+v+' dB'}});
 pane.addEventListener('click',e=>{const b=e.target.closest('button[data-a]');if(!b)return;const a=b.dataset.a;
  if(a==='names')names();else if(a==='meter'){mS?(meterStop(),draw()):meterStart()}else if(a==='tone')testTone();else if(a==='reload')location.reload();
  else if(a==='lag'){try{window.SCRemote.open('lag')}catch(_){}}
  else if(a==='pick'){md.selectAudioOutput().then(d=>{set({outId:d.deviceId});return refresh()}).then(draw).catch(()=>{})}});
 ui={draw,show,pane,tab:tb,lat0:S.lat,meterOn:()=>!!mS,meterRestart:()=>meterStart(),get meterSet(){return mSet}};return ui}
function open(){const go=()=>{if(!makeUI())return false;if(window.SCUI&&SCUI.prefs)SCUI.prefs();ui.tab.click();return true};if(!go())note('Audio setup opens once the coach has loaded.')}
function init(){if(makeUI()){const add=o=>{try{window.SCMenu?SCMenu.add(o):(window.SCMenuQueue=window.SCMenuQueue||[]).push(['add',o])}catch(_){}};
  const kw='microphone mic audio interface input output speaker speakers headphones sound card device latency delay gain channel bluetooth';
  add({menu:'Edit',id:'au-setup',label:'Audio setup: microphone and speakers…',group:'Setup',order:90,run:open,keywords:kw});
  add({menu:'Tools',id:'au-setup-t',label:'Audio setup…',group:'Setup',order:95,run:open,keywords:kw});
  refresh();return true}return false}
let tries=0;const boot=()=>{if(!init()&&tries++<60)setTimeout(boot,250)};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.SCAudio={open,state:()=>Object.assign({},S),set,refresh,devices:()=>devs.slice(),testTone,delays,canSink,canElSink,applyOut,
 _t:{ctxs,live,gum,shape,audioCons,findIn,findOut,missing:()=>({in:missIn,out:missOut}),others,restartListen,reset:()=>{S=Object.assign({},DEF);save()}}};
})();
