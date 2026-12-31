/* ===================== Granular lab (Dec 2026) =====================
   Record a player (or open a sound file, or take the Jam room loop), then play it back as a cloud of tiny "grains".
   Sliders set where in the sound the grains come from, their size, how many, pitch, spread and so on; any of them
   can be moved by the camera instead: where the movement is (left-right, up-down), how much and how wide.
   Camera tracking is simple frame differencing on a 64x48 grey picture, on this device; the picture is never kept.
   Runs inside the main script (uses audio()/ac). Settings in localStorage sc-gran; no sound is stored. window.SCGran. */
{
const G$=id=>document.getElementById(id);
const gEsc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const gGet=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(_){return d}};
const gC=(e,sel)=>e.target&&e.target.closest?e.target.closest(sel):null;
/* parameters: base value, range, whether the range is logarithmic, and how to show it */
const GPAR={
 pos:{n:'Where in the sound',lo:0,hi:1,v:.3,f:v=>Math.round(v*100)+'%'},
 spray:{n:'Scatter',lo:0,hi:.5,v:.04,f:v=>Math.round(v*100)+'%'},
 size:{n:'Grain size',lo:.015,hi:.5,v:.12,log:true,f:v=>Math.round(v*1000)+' ms'},
 dens:{n:'Grains a second',lo:2,hi:80,v:18,log:true,f:v=>Math.round(v)+''},
 pitch:{n:'Pitch',lo:-12,hi:12,v:0,f:v=>(v>0?'+':'')+Math.round(v)+' semitones'},
 pj:{n:'Pitch wobble',lo:0,hi:3,v:0,f:v=>v.toFixed(1)+' semitones'},
 spread:{n:'Stereo spread',lo:0,hi:1,v:.4,f:v=>Math.round(v*100)+'%'},
 rev:{n:'Backwards grains',lo:0,hi:1,v:0,f:v=>Math.round(v*100)+'%'},
 vol:{n:'Volume',lo:0,hi:1,v:.7,f:v=>Math.round(v*100)+'%'}};
const GSRC={none:'Slider only',x:'Left–right',y:'Up–down',amt:'How much you move',w:'How wide you move',l:'Left side moving',r:'Right side moving'};
const GPRE={
 cloud:{n:'Soft cloud',P:{spray:.08,size:.22,dens:24,pitch:0,pj:.1,spread:.6,rev:0,vol:.7},map:{pos:'x',pitch:'none',dens:'amt',spread:'w'}},
 shimmer:{n:'Shimmer up high',P:{spray:.05,size:.08,dens:40,pitch:12,pj:.2,spread:.8,rev:0,vol:.55},map:{pos:'x',pitch:'y',dens:'amt'}},
 stutter:{n:'Stutter',P:{spray:.01,size:.05,dens:9,pitch:0,pj:0,spread:.2,rev:0,vol:.8},map:{pos:'x',dens:'amt',size:'y'}},
 dream:{n:'Backwards dream',P:{spray:.15,size:.35,dens:10,pitch:-5,pj:.4,spread:.7,rev:.6,vol:.7},map:{pos:'x',rev:'r',pitch:'l'}},
 freeze:{n:'Frozen note',P:{spray:.01,size:.3,dens:30,pitch:0,pj:0,spread:.5,rev:0,vol:.7},map:{pos:'none',pitch:'y',vol:'amt'}}};
const GS=gGet('sc-gran',{});
const GN={buf:null,rbuf:null,on:false,next:0,tm:0,out:null,comp:null,dest:null,mr:null,recParts:[],dots:[],grains:0,
 P:Object.assign(Object.fromEntries(Object.entries(GPAR).map(([k,p])=>[k,p.v])),GS.P||{}),
 map:Object.assign({pos:'x',spray:'none',size:'none',dens:'amt',pitch:'none',pj:'none',spread:'w',rev:'none',vol:'none'},GS.map||{}),
 freeze:false,msg:'',src:'',cap:null,
 cam:{on:false,stream:null,prev:null,tm:0,f:{x:.5,y:.5,amt:0,w:0,l:0,r:0},raw:null}};
const gSave=()=>{try{localStorage.setItem('sc-gran',JSON.stringify({P:GN.P,map:GN.map}))}catch(_){}};
const gAC=()=>{try{audio()}catch(_){}return typeof ac!=='undefined'?ac:null};
const toN=(k,v)=>{const p=GPAR[k];return p.log?Math.log(v/p.lo)/Math.log(p.hi/p.lo):(v-p.lo)/(p.hi-p.lo)};
const fromN=(k,n)=>{const p=GPAR[k];n=Math.max(0,Math.min(1,n));return p.log?p.lo*Math.pow(p.hi/p.lo,n):p.lo+n*(p.hi-p.lo)};

/* ---------- the sound to play from ---------- */
function gLoad(b,label){
 const a=gAC();if(!a||!b)return false;
 const n=b.length,ch=b.numberOfChannels||1,x=new Float32Array(n);
 for(let c=0;c<ch;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)x[i]+=d[i]/ch}
 let pk=0;for(let i=0;i<n;i++)pk=Math.max(pk,Math.abs(x[i]));if(pk>0)for(let i=0;i<n;i++)x[i]*=.9/pk;
 /* trim silence at both ends so the whole slider range has sound in it */
 const th=.02;let s=0,e=n-1;while(s<n&&Math.abs(x[s])<th)s++;while(e>s&&Math.abs(x[e])<th)e--;
 s=Math.max(0,s-Math.round(b.sampleRate*.02));e=Math.min(n-1,e+Math.round(b.sampleRate*.05));
 const len=Math.max(1,e-s+1),m=a.createBuffer(1,len,b.sampleRate),r=a.createBuffer(1,len,b.sampleRate);
 const y=x.subarray(s,s+len),ry=new Float32Array(len);for(let i=0;i<len;i++)ry[i]=y[len-1-i];
 m.getChannelData(0).set(y);r.getChannelData(0).set(ry);
 GN.buf=m;GN.rbuf=r;GN.src=label;GN.msg=`${(len/b.sampleRate).toFixed(1)} seconds of sound: ${label}.`;gDraw();gWave();return true;
}
async function gRecord(){
 if(GN.cap){gRecStop();return}
 const a=gAC();if(!a)return;
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||typeof MediaRecorder==='undefined'){GN.msg='This browser can’t record here. Open a sound file instead.';gDraw();return}
 let st;try{st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}
 catch(e){GN.msg=e&&e.name==='NotAllowedError'?'Microphone access was declined. Allow it in the address bar, then try again.':'The microphone couldn’t be opened.';gDraw();return}
 if(GN.on)gStop();
 const parts=[];let mr;try{mr=new MediaRecorder(st)}catch(_){st.getTracks().forEach(t=>t.stop());GN.msg='This browser can’t record here. Open a sound file instead.';gDraw();return}
 GN.cap={mr,st,t0:Date.now(),tm:0};mr.ondataavailable=e=>{if(e.data&&e.data.size)parts.push(e.data)};
 mr.onstop=async()=>{st.getTracks().forEach(t=>t.stop());clearInterval(GN.cap&&GN.cap.tm);GN.cap=null;
  try{const ab=await new Blob(parts,{type:mr.mimeType||'audio/webm'}).arrayBuffer();const b=await a.decodeAudioData(ab);gLoad(b,'your recording')}
  catch(_){GN.msg='That recording couldn’t be read. Try again, or open a sound file.';gDraw()}};
 mr.start(250);GN.cap.tm=setInterval(()=>{const s=(Date.now()-GN.cap.t0)/1000;if(s>=20)gRecStop();else{const b=G$('gnrec');if(b)b.textContent=`■ Stop recording (${Math.floor(s)} s)`}},250);
 GN.msg='Recording… play a few notes or a short phrase (up to 20 seconds).';gDraw();
}
function gRecStop(){if(GN.cap&&GN.cap.mr.state!=='inactive')GN.cap.mr.stop()}
async function gFile(f){const a=gAC();if(!a||!f)return;try{const b=await a.decodeAudioData(await f.arrayBuffer());gLoad(b,f.name.replace(/\.[^.]+$/,''))}catch(_){GN.msg='That file couldn’t be read as sound.';gDraw()}}
function gFromJam(){
 const J=window.SCJam&&SCJam._t,L=J&&J.LP&&J.LP.layers||[];const a=gAC();
 const bs=L.filter(l=>l&&l.buf).map(l=>l.buf);if(!bs.length||!a){GN.msg='The Jam room looper has nothing recorded yet. Record a loop there first, or record here.';gDraw();return}
 const n=Math.max(...bs.map(b=>b.length)),m=a.createBuffer(1,n,bs[0].sampleRate),d=m.getChannelData(0);
 for(const b of bs){const x=b.getChannelData(0);for(let i=0;i<x.length;i++)d[i]+=x[i]}
 gLoad(m,'the Jam room loop');
}

/* ---------- the camera: where and how much you move ---------- */
async function gCamOn(){
 if(GN.cam.on){gCamOff();return}
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){GN.msg='This browser won’t give the page a camera.';gDraw();return}
 try{GN.cam.stream=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:320},height:{ideal:240},facingMode:'user'},audio:false})}
 catch(e){GN.msg=e&&e.name==='NotAllowedError'?'Camera access was declined. Allow it in the address bar, then try again.':'The camera couldn’t be opened.';gDraw();return}
 GN.cam.on=true;gDraw();const v=G$('gnvid');if(v){v.srcObject=GN.cam.stream;try{await v.play()}catch(_){}}
 const cv=document.createElement('canvas');cv.width=64;cv.height=48;const cx=cv.getContext('2d',{willReadFrequently:true});
 GN.cam.tm=setInterval(()=>{const vv=G$('gnvid');if(!vv||!vv.videoWidth||!cx)return;try{cx.drawImage(vv,0,0,64,48);const d=cx.getImageData(0,0,64,48).data,gr=new Uint8Array(64*48);
  for(let i=0;i<gr.length;i++)gr[i]=(d[4*i]*3+d[4*i+1]*6+d[4*i+2])/10;gFeat(GN.cam.prev,gr,64,48);GN.cam.prev=gr}catch(_){}},66);
}
function gCamOff(){clearInterval(GN.cam.tm);if(GN.cam.stream)GN.cam.stream.getTracks().forEach(t=>t.stop());GN.cam.on=false;GN.cam.stream=null;GN.cam.prev=null;const v=G$('gnvid');if(v)v.srcObject=null;gDraw()}
/* features from two grey frames: share of pixels that changed, their centre (mirrored, so it matches the picture), width, and each half */
function gFeat(a,b,W,H){
 if(!a||!b||a.length!==b.length)return;const xs=[];let sx=0,sy=0,n=0,nl=0,nr=0;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(Math.abs(a[i]-b[i])>22){n++;sx+=x;sy+=y;xs.push(x);if(x<W/2)nr++;else nl++}}
 const raw={amt:Math.min(1,n/(W*H)*6),l:Math.min(1,nl/(W*H/2)*6),r:Math.min(1,nr/(W*H/2)*6)};
 if(n>=6){raw.x=1-sx/n/(W-1);raw.y=1-sy/n/(H-1);xs.sort((p,q)=>p-q);raw.w=Math.min(1,(xs[Math.floor(n*.9)]-xs[Math.floor(n*.1)])/(W*.8))}
 GN.cam.raw=raw;const F=GN.cam.f,k=.3;
 F.amt+=k*(raw.amt-F.amt);F.l+=k*(raw.l-F.l);F.r+=k*(raw.r-F.r);
 if(raw.x!=null){F.x+=k*(raw.x-F.x);F.y+=k*(raw.y-F.y);F.w+=k*(raw.w-F.w)}else F.w+=k*(0-F.w); /* with no movement, the place holds */
 gCamDraw();
}
function gCamDraw(){
 const c=G$('gnov');if(!c)return;const x=c.getContext('2d'),F=GN.cam.f;x.clearRect(0,0,c.width,c.height);if(!GN.cam.on)return;
 x.fillStyle='rgba(255,255,255,.85)';x.strokeStyle='rgba(0,0,0,.5)';x.lineWidth=3;
 const px=F.x*c.width,py=(1-F.y)*c.height,r=8+F.amt*30;x.beginPath();x.arc(px,py,r,0,7);x.fill();x.stroke();
 x.fillStyle='rgba(46,139,87,.8)';x.fillRect(0,c.height-8,F.amt*c.width,8);
}

/* ---------- the grain engine ---------- */
function gEff(){
 const E={};for(const k in GPAR){const s=GN.map[k];E[k]=GN.cam.on&&s&&s!=='none'?fromN(k,GN.cam.f[s]):GN.P[k]}
 if(GN.freeze){E.pos=GN.P.pos;E.spray=Math.min(E.spray,.01)}return E;
}
function gGrain(t,E){
 const a=ac,b=Math.random()<E.rev?GN.rbuf:GN.buf;if(!b)return;
 const rate=Math.pow(2,(E.pitch+(Math.random()*2-1)*E.pj)/12),dur=E.size,need=dur*rate,D=b.duration;
 let p=E.pos+(Math.random()*2-1)*E.spray;p=Math.max(0,Math.min(1,p));if(b===GN.rbuf)p=1-p;
 const off=Math.max(0,Math.min(D-need,p*D-need/2));if(D<need)return;
 const s=a.createBufferSource(),g=a.createGain();s.buffer=b;s.playbackRate.value=rate;
 const amp=E.vol*Math.min(1,.9/Math.sqrt(Math.max(1,E.dens*dur)));
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+dur*.4);g.gain.setValueAtTime(amp,t+dur*.6);g.gain.linearRampToValueAtTime(0,t+dur);
 s.connect(g);let tail=g;
 if(a.createStereoPanner&&E.spread>0){const pn=a.createStereoPanner();pn.pan.value=(Math.random()*2-1)*E.spread;g.connect(pn);tail=pn}
 tail.connect(GN.out);s.start(t,off,need);s.stop(t+dur+.02);GN.grains++;
 GN.dots.push({p:b===GN.rbuf?1-p:p,t,d:dur});if(GN.dots.length>160)GN.dots.splice(0,GN.dots.length-160);
}
function gTick(){
 if(!GN.on||!GN.buf)return;const a=ac;if(!a)return;const ahead=a.currentTime+.12;
 if(GN.next<a.currentTime)GN.next=a.currentTime+.01;
 let guard=0;while(GN.next<ahead&&guard++<200){const E=gEff();gGrain(GN.next,E);GN.next+=(1/E.dens)*(.75+Math.random()*.5)}
 gWave();gReadout();
}
function gStart(){
 const a=gAC();if(!a)return;if(!GN.buf){GN.msg='Record or open a sound first.';gDraw();return}
 if(!GN.out){GN.out=a.createGain();GN.out.gain.value=1;GN.comp=a.createDynamicsCompressor();try{GN.comp.threshold.value=-14;GN.comp.ratio.value=4}catch(_){}GN.out.connect(GN.comp);GN.comp.connect(a.destination)}
 GN.on=true;GN.next=a.currentTime+.05;clearInterval(GN.tm);GN.tm=setInterval(gTick,30);gTick();gDraw();
}
function gStop(){GN.on=false;clearInterval(GN.tm);if(GN.mr)gSaveStop();gDraw()}
/* save what you make: the grains' output, recorded on this device and downloaded */
function gSaveStart(){
 const a=gAC();if(!a||!GN.on||!a.createMediaStreamDestination||typeof MediaRecorder==='undefined'){GN.msg='Press Play grains first, then Save.';gDraw();return}
 GN.dest=GN.dest||a.createMediaStreamDestination();GN.comp.connect(GN.dest);GN.recParts=[];
 try{GN.mr=new MediaRecorder(GN.dest.stream)}catch(_){GN.msg='This browser can’t save sound here.';gDraw();return}
 GN.mr.ondataavailable=e=>{if(e.data&&e.data.size)GN.recParts.push(e.data)};
 GN.mr.onstop=()=>{const t=GN.mr&&GN.mr.mimeType||'audio/webm',bl=new Blob(GN.recParts,{type:t});GN.mr=null;try{GN.comp.disconnect(GN.dest)}catch(_){}
  const d=new Date(),st=`${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}-${String(d.getHours()).padStart(2,'0')}${String(d.getMinutes()).padStart(2,'0')}`;
  const u=URL.createObjectURL(bl),el=document.createElement('a');el.href=u;el.download=`granular-${st}.${/mp4/.test(t)?'m4a':/ogg/.test(t)?'ogg':'webm'}`;document.body.appendChild(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);
  GN.msg='Saved to your downloads.';gDraw()};
 GN.mr.start(500);gDraw();
}
function gSaveStop(){if(GN.mr&&GN.mr.state!=='inactive')GN.mr.stop()}

/* ---------- panel ---------- */
document.head.insertAdjacentHTML('beforeend',`<style>
#gnpanel .gnrow{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}
#gnpanel .gnrow button,#gnpanel .gnrow select{width:auto;min-height:40px;padding:0 14px}
#gnpanel canvas.gnwave{display:block;width:100%;height:110px;border-radius:8px;background:var(--bg);touch-action:none;cursor:crosshair}
#gnpanel table{width:100%;border-collapse:collapse;font-size:14px}#gnpanel td{padding:3px 4px;vertical-align:middle}
#gnpanel td input[type=range]{width:100%}#gnpanel td select{width:auto;min-height:34px;font-size:13px}
#gnpanel .gncam{position:relative;width:200px;height:150px;border-radius:8px;overflow:hidden;background:#000}
#gnpanel .gncam video,#gnpanel .gncam canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:scaleX(-1)}
#gnpanel .gncam canvas{transform:none}
#gnpanel .gnmute{color:var(--mute);font-size:14px}#gnpanel .gnlive{font-variant-numeric:tabular-nums}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<aside class="cpanel" id="gnpanel" hidden aria-label="Granular lab"><div class="cphead"><h2 style="margin:0;font-size:18px">Granular lab</h2><button type="button" id="gnx" aria-label="Close the granular lab">✕</button></div><div class="cpin" id="gnbody"></div></aside>`);
let gnBack=null;
function gOpen(){const P=G$('gnpanel');if(P.hidden){gnBack=document.activeElement;try{if(!G$('side').hidden)menuOpen(false)}catch(_){}}
 for(const id of ['ixgrowp','ixloopp','ixplayp'])if(G$(id))G$(id).hidden=true;P.hidden=false;gDraw();G$('gnx').focus()}
function gClose(){const P=G$('gnpanel');if(P.hidden)return;P.hidden=true;gStop();gCamOff();if(GN.cap)gRecStop();try{gnBack&&gnBack.focus()}catch(_){}}
G$('gnx').addEventListener('click',gClose);
addEventListener('keydown',e=>{if(e.key==='Escape'&&!G$('gnpanel').hidden){e.stopPropagation();gClose()}});
function gDraw(){
 const B=G$('gnbody');if(!B||G$('gnpanel').hidden)return;
 const rows=Object.entries(GPAR).map(([k,p])=>`<tr><td style="width:34%">${gEsc(p.n)}<br><span class="gnmute gnlive" id="gnv-${k}"></span></td>
  <td><input type="range" min="0" max="1000" value="${Math.round(toN(k,GN.P[k])*1000)}" data-gp="${k}" aria-label="${gEsc(p.n)}"></td>
  <td style="width:30%"><select data-gm="${k}" aria-label="What moves ${gEsc(p.n)}">${Object.entries(GSRC).map(([s,n])=>`<option value="${s}"${GN.map[k]===s?' selected':''}>${s==='none'?n:'Camera: '+n}</option>`).join('')}</select></td></tr>`).join('');
 B.innerHTML=`<p>Record a few notes, then play them back as a cloud of tiny sound grains. Move in front of the camera to shape the sound, or use the sliders.</p>
 <div class="gnrow"><button type="button" id="gnrec">${GN.cap?'■ Stop recording':'● Record (up to 20 s)'}</button>
  <button type="button" id="gnopen">Open a sound file…</button><input type="file" id="gnfile" accept="audio/*" hidden>
  <button type="button" id="gnjam">Use the Jam room loop</button></div>
 <p class="gnmute" aria-live="polite">${gEsc(GN.msg||'No sound yet.')}</p>
 <canvas class="gnwave" id="gnwave" width="840" height="220" role="img" aria-label="The recorded sound, with where the grains come from. Drag to move it."></canvas>
 <div class="gnrow"><button type="button" class="primary" id="gnplay"${GN.buf?'':' disabled'}>${GN.on?'■ Stop grains':'▶ Play grains'}</button>
  <button type="button" id="gnfreeze" aria-pressed="${GN.freeze}">${GN.freeze?'❄ Frozen in place':'❄ Freeze the place'}</button>
  <button type="button" id="gnsave"${GN.on?'':' disabled'}>${GN.mr?'■ Stop and save':'⏺ Save what I make'}</button>
  <select id="gnpre" aria-label="Starting points"><option value="">Starting points…</option>${Object.entries(GPRE).map(([k,v])=>`<option value="${k}">${gEsc(v.n)}</option>`).join('')}</select></div>
 <div class="gnrow" style="align-items:flex-start"><div class="gncam"${GN.cam.on?'':' hidden'}><video id="gnvid" playsinline muted></video><canvas id="gnov" width="200" height="150"></canvas></div>
  <div><button type="button" id="gncam">${GN.cam.on?'Turn the camera off':'📷 Shape it with the camera'}</button>
  <p class="gnmute" style="max-width:420px">The camera watches where you move, how much and how wide. The picture stays on this device and is never recorded. Pick below which settings it moves.</p>
  <p class="gnmute gnlive" id="gncamread"></p></div></div>
 <table>${rows}</table>
 <details><summary>What the settings do</summary><p class="gnmute">Short grains (under about 40 ms) turn any note into a buzz or a pitch of their own; long grains still sound like your instrument. More grains a second make a smoother cloud. Scatter takes grains from around the place you chose, which blurs the sound. Freeze holds one moment of your recording so you can hear a single note stretched out for as long as you like: listen for its tone colour and any wobble in pitch.</p></details>
 <p class="gnmute">Wear headphones if you record while grains are playing, so the microphone hears only you.</p>`;
 if(GN.cam.on){const v=G$('gnvid');if(v&&GN.cam.stream&&v.srcObject!==GN.cam.stream){v.srcObject=GN.cam.stream;try{v.play()}catch(_){}}}
 gWave();gReadout();
}
function gReadout(){
 const E=gEff();for(const k in GPAR){const el=G$('gnv-'+k);if(el)el.textContent=GPAR[k].f(E[k])+(GN.cam.on&&GN.map[k]!=='none'?' · camera':'')}
 const r=G$('gncamread');if(r)r.textContent=GN.cam.on?`Movement ${Math.round(GN.cam.f.amt*100)}% · across ${Math.round(GN.cam.f.x*100)}% · height ${Math.round(GN.cam.f.y*100)}%`:'';
 if(GN.cam.on)for(const k in GPAR){if(GN.map[k]==='none')continue;const s=document.querySelector(`#gnbody [data-gp="${k}"]`);if(s)s.value=Math.round(GN.cam.f[GN.map[k]]*1000)}
}
function gWave(){
 const c=G$('gnwave');if(!c||G$('gnpanel').hidden)return;const x=c.getContext('2d'),W=c.width,H=c.height;x.clearRect(0,0,W,H);
 const cs=getComputedStyle(document.documentElement),ink=cs.getPropertyValue('--ink').trim()||'#222',acc=cs.getPropertyValue('--acc').trim()||'#2f6fb3';
 if(!GN.buf){x.fillStyle=ink;x.globalAlpha=.5;x.font='22px Inter,system-ui,sans-serif';x.fillText('Record or open a sound to see it here',W/2-190,H/2);x.globalAlpha=1;return}
 const d=GN.buf.getChannelData(0),n=d.length,step=Math.max(1,Math.floor(n/W));x.fillStyle=ink;x.globalAlpha=.55;
 for(let i=0;i<W;i++){let mx=0;for(let j=i*step;j<Math.min(n,(i+1)*step);j++)mx=Math.max(mx,Math.abs(d[j]));const h=mx*(H/2-6);x.fillRect(i,H/2-h,1,2*h||1)}
 x.globalAlpha=1;const E=gEff();
 x.fillStyle=acc;x.globalAlpha=.18;x.fillRect((E.pos-E.spray)*W,0,E.spray*2*W,H);x.globalAlpha=1;
 x.fillStyle=acc;x.fillRect(E.pos*W-2,0,4,H);
 const now=ac?ac.currentTime:0;for(const g of GN.dots){const age=now-g.t;if(age<-.2||age>.6)continue;x.globalAlpha=Math.max(0,1-age/.6);x.beginPath();x.arc(g.p*W,H/2+(Math.sin(g.t*977)*H*.35),5,0,7);x.fill()}x.globalAlpha=1;
}
/* events */
G$('gnpanel').addEventListener('click',e=>{const b=gC(e,'button');if(!b)return;
 if(b.id==='gnrec')gRecord();else if(b.id==='gnopen')G$('gnfile').click();else if(b.id==='gnjam')gFromJam();
 else if(b.id==='gnplay'){GN.on?gStop():gStart()}else if(b.id==='gnfreeze'){if(!GN.freeze)GN.P.pos=gEff().pos;GN.freeze=!GN.freeze;gSave();gDraw()}
 else if(b.id==='gnsave'){GN.mr?gSaveStop():gSaveStart()}else if(b.id==='gncam')gCamOn()});
G$('gnpanel').addEventListener('change',e=>{const t=e.target;
 if(t.id==='gnfile'&&t.files&&t.files[0])gFile(t.files[0]);
 if(t.dataset&&t.dataset.gm){GN.map[t.dataset.gm]=t.value;gSave();gReadout()}
 if(t.id==='gnpre'&&GPRE[t.value]){const p=GPRE[t.value];Object.assign(GN.P,p.P);for(const k in GN.map)GN.map[k]='none';Object.assign(GN.map,p.map);gSave();gDraw()}});
G$('gnpanel').addEventListener('input',e=>{const t=e.target;if(t.dataset&&t.dataset.gp){const k=t.dataset.gp;GN.P[k]=fromN(k,t.value/1000);gSave();gReadout();gWave()}});
/* drag on the picture of the sound to choose the place */
{let drag=false;const at=e=>{const c=G$('gnwave');if(!c)return;const r=c.getBoundingClientRect();if(!r.width)return;GN.P.pos=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));gSave();gReadout();gWave()};
 G$('gnpanel').addEventListener('pointerdown',e=>{if(e.target.id==='gnwave'){drag=true;at(e)}});
 addEventListener('pointermove',e=>{if(drag)at(e)});addEventListener('pointerup',()=>{drag=false})}

(window.SCMenuQueue=window.SCMenuQueue||[]).push(['add',{menu:'Jam',id:'gn-open',label:'Granular lab: shape a recording with movement…',run:gOpen,order:60,keywords:'granular grains sampler texture camera gesture movement body sound design freeze stretch electronic'}]);
window.SCGran={open:gOpen,close:gClose,load:gLoad,start:gStart,stop:gStop,fromJam:gFromJam,camOn:gCamOn,camOff:gCamOff,state:GN,_t:{GPAR,GSRC,GPRE,gEff,gFeat,gTick,toN,fromN}};
}

