/* ===================== Shared lesson + jam session recorder (Dec 2026) =====================
   Shared lesson: a teacher and one or more students in an online lesson see the same coach screen. The teacher's
   piece, tempo, play/stop, practice mode and the buttons and menus they press show on every student's screen; the
   teacher can let one student, or everyone, drive too. Off until someone starts or joins with a code.
   Jam session recorder: a small layered recorder (up to 8 layers). Each person records on their own device while it
   plays the other layers locally, so there is no call lag between parts; a finished layer is sent to everyone in the
   shared lesson. Without a shared lesson, the jam is saved as a file and sent by the person (as with takes).
   No names anywhere: people show as Teacher and Student 1, 2… by the order they joined. Nothing is stored online.
   Layers live in memory on the devices in the lesson until someone saves the jam file.
   Connections are swappable (NETS): 'local' = two tabs or windows on one computer (BroadcastChannel);
   'p2p' = device to device over WebRTC (Trystero, loaded on demand from jsDelivr; public relays only see an encrypted
   handshake). A cloud back end can be added later as another NETS entry with the same join() shape.
   Runs inside the main script, before the window.SCMain anchor (reads inst, song, events, PATH, RATE, playing, off…).
   window.SCSession {open, close, state, start, join, leave, nets, _t}; window.SCJamRec {open, close, state, _t}.
   localStorage sc-session (settings only: connection kind, last code typed). */
{
const S$=id=>document.getElementById(id);
const SLS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(_){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}}};
const sEsc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rid=()=>{try{const a=new Uint8Array(8);crypto.getRandomValues(a);return Array.from(a,b=>b.toString(16).padStart(2,'0')).join('')}catch(_){return Math.random().toString(16).slice(2)+Date.now().toString(16)}};
const nowMs=()=>(performance.timeOrigin||0)+performance.now();
const CODECH='ABCDEFGHJKMNPQRSTUVWXYZ23456789'; /* no 0/O, 1/I/L */
function newCode(){let s='';try{const a=new Uint8Array(6);crypto.getRandomValues(a);for(const b of a)s+=CODECH[b%CODECH.length]}catch(_){for(let i=0;i<6;i++)s+=CODECH[Math.floor(Math.random()*CODECH.length)]}return s}
const cleanCode=c=>String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/[01ILO]/g,'').slice(0,6);
const showCode=c=>c?c.slice(0,3)+'-'+c.slice(3):'';

/* ---------- connections (swappable) ---------- */
const NETS={
 local:{label:'This computer only (two tabs or windows, for trying it out)',
  async join(code,me,onMsg){if(typeof BroadcastChannel!=='function')throw new Error('This browser can’t link tabs.');
   const bc=new BroadcastChannel('sc-session-'+code);bc.onmessage=e=>{const d=e.data;if(d&&d.m&&d.m.from!==me&&(!d.m.to||d.m.to===me))onMsg(d.m,d.b||null)};
   return{send(m,b){try{bc.postMessage(b?{m,b}:{m})}catch(_){}},leave(){try{bc.close()}catch(_){}}}}},
 p2p:{label:'Online, device to device (for real lessons)',
  urls:['lib/trystero-0.27.0.mjs','https://cdn.jsdelivr.net/npm/trystero@0.27.0/+esm'], /* the copy beside the page first (GitHub Pages), then jsDelivr */
  async join(code,me,onMsg,onNote){let T=window.__scTrystero||null;
   for(const u of NETS.p2p.urls){if(T)break;try{T=await import(new URL(u,location.href).href)}catch(_){}}
   if(!T)throw new Error('The online link couldn’t load. Open the coach from its GitHub Pages copy, and check the internet connection.');
   /* identity 'none': nothing about the device is kept between lessons; the code doubles as the handshake password */
   const room=T.joinRoom({appId:'strings-coach-lesson-v1',password:'sc-'+code,identity:'none',maxReceiveBytes:64e6},'lesson-'+code);
   try{room.onError(e=>{const c=e&&e.code;if(onNote)onNote(c==='relay-failed'?'Couldn’t reach the online meeting points. The network here may block them; try another network or a phone hotspot.':c==='peer-connect-failed'?'A screen couldn’t link up. Strict school or office networks can block device-to-device links; a home network or phone hotspot usually works.':c==='decrypt-failed'?'Someone tried to join with a different code.':'')})}catch(_){}
   const M=room.makeAction('m'),Bn=room.makeAction('b');
   M.onMessage(d=>{if(d&&d.from!==me&&(!d.to||d.to===me))onMsg(d,null)});
   Bn.onMessage(async(buf,ctx)=>{const m=ctx&&ctx.metadata;if(!m||m.from===me||(m.to&&m.to!==me))return;
    if(buf instanceof Blob)buf=await buf.arrayBuffer();else if(ArrayBuffer.isView(buf))buf=buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength); /* arrives as bytes: hand on a plain buffer */
    onMsg(m,buf)});
   return{send(m,b){try{(b?Bn.send(b,{metadata:m}):M.send(m)).catch(()=>{})}catch(_){}},leave(){try{room.leave()}catch(_){}}}}}
};

/* ---------- session state ---------- */
const SS=Object.assign({net:'local',lastCode:''},SLS.get('sc-session',{}),{on:false,code:null,me:rid(),host:false,hostId:null,
 order:[],peers:new Map(),ctl:'lead',link:null,status:'',joinedAt:0,lastSent:null,quietUntil:0,lastHb:0,warned:0,clk:0,clkN:0});
if(!NETS[SS.net])SS.net='local';
if(!SLS.get('sc-session',null)&&!/claude|localhost|127\.0\.0\.1/.test(location.hostname))SS.net='p2p'; /* on the real site, default to the online link */
const saveS=()=>SLS.set('sc-session',{net:SS.net,lastCode:SS.lastCode});
const labelOf=id=>{if(id===SS.hostId)return 'Teacher';const n=SS.order.indexOf(id);return n>=0?'Student '+(n+1):'Joining…'};
const meLabel=()=>labelOf(SS.me);
const canDrive=id=>id===SS.hostId||SS.ctl==='all'||SS.ctl===id;
const iDrive=()=>SS.on&&canDrive(SS.me);
function send(m,b){if(!SS.link)return;m.from=SS.me;m.at=nowMs();SS.link.send(m,b)}

async function start(){return connect(newCode(),true)}
async function join(code){code=cleanCode(code);if(code.length!==6){SS.status='The code has 6 letters and numbers, like K7P-Q2M.';draw();return false}return connect(code,false)}
async function connect(code,host){if(SS.on)leave(true);
 try{audio()}catch(_){} /* this tap is the one chance to wake the sound engine, so the teacher's Play can sound here later */
 SS.status=host?'Starting…':'Looking for the teacher…';draw();
 let link;try{link=await NETS[SS.net].join(code,SS.me,onMsg,t=>{if(t){SS.status=t;draw()}})}catch(e){SS.status=(e&&e.message)||'Couldn’t connect.';draw();return false}
 Object.assign(SS,{on:true,code,host,hostId:host?SS.me:null,order:[],ctl:'lead',link,joinedAt:nowMs(),lastSent:null,quietUntil:0,clk:0,clkN:0});SS.peers.clear();
 SS.lastCode=host?'':code;saveS();
 SS.status=host?'Share the code with your students. They choose Join and type it.':'Waiting for the teacher…';
 send({t:'hello',host});if(host)sendRoster();
 timer();draw();chip();JR.sessionChanged();return true}
function leave(quiet){if(!SS.on)return;try{send({t:'bye',end:SS.host})}catch(_){}try{SS.link.leave()}catch(_){}
 Object.assign(SS,{on:false,code:null,host:false,hostId:null,order:[],link:null,ctl:'lead'});SS.peers.clear();
 SS.status=quiet?'':'You left the shared lesson. Your screen is your own again.';clearInterval(SS.tm);SS.tm=null;draw();chip();JR.sessionChanged()}
function sendRoster(){if(!SS.host)return;send({t:'roster',order:SS.order,ctl:SS.ctl})}
function setCtl(v){if(!SS.host)return;SS.ctl=v;sendRoster();SS.lastSent=null;draw();chip()}

/* ---------- messages ---------- */
function onMsg(m,b){const p=SS.peers.get(m.from)||{};p.last=nowMs();SS.peers.set(m.from,p);
 switch(m.t){
 case 'hello':if(SS.host){if(m.from!==SS.me&&!SS.order.includes(m.from))SS.order.push(m.from);sendRoster();SS.lastSent=null;pushState(true);JR.sendAll(m.from);draw();chip()}
  else if(m.host&&!SS.hostId){SS.hostId=m.from}
  if(!SS.host&&SS.hostId)send({t:'here'});break;
 case 'here':if(SS.host&&!SS.order.includes(m.from)&&m.from!==SS.me){SS.order.push(m.from);sendRoster();draw();chip()}break;
 case 'roster':if(!SS.host){const first=!SS.hostId||!SS.order.includes(SS.me);SS.hostId=m.from;SS.order=m.order||[];SS.ctl=m.ctl||'lead';
   if(first&&SS.order.includes(SS.me))SS.status='You’re in as '+meLabel()+'. Your screen follows the teacher.';draw();chip()}break;
 case 'bye':SS.peers.delete(m.from);if(m.end&&m.from===SS.hostId){leave(true);SS.status='The teacher ended the shared lesson. Your screen is your own again.';draw()}
  else if(SS.host){SS.order=SS.order.filter(x=>x!==m.from);if(SS.ctl===m.from)SS.ctl='lead';sendRoster()}draw();break;
 case 'ping':send({t:'pong',to:m.from,a:m.at});break;
 case 'pong':{const rtt=nowMs()-m.a;if(rtt<2000){const est=m.at-(m.a+rtt/2);SS.clk=SS.clkN?SS.clk*.8+est*.2:est;SS.clkN++}}break;
 case 'st':if(canDrive(m.from))applyState(m.s,m.at);break;
 case 'song':if(canDrive(m.from))applySong(m);break;
 case 'menu':if(canDrive(m.from))applyMenu(m);break;
 case 'click':if(canDrive(m.from))applyClick(m);break;
 case 'val':if(canDrive(m.from))applyVal(m);break;
 default:if(m.t&&m.t[0]==='j')JR.onMsg(m,b,canDrive(m.from))}}

/* ---------- state: instrument, step, song, tempo, mode, transport ---------- */
const songKey=()=>{try{return song?[song.title,song.parts.length,events.length,events.length?events[events.length-1].m:0].join('|'):''}catch(_){return ''}};
function snap(){let step=null;try{step=PATH.step?[PATH.step.g,PATH.step.i]:null}catch(_){}
 return{inst:inst.id,step,sk:songKey(),rate:+RATE.toFixed(4),playing,pos:+songT().toFixed(3),pr:!!(PR&&PR.running),pm:$('pmode').value,lv:$('plevel').value,part:$('part').value,ci:!!(window.SCMetro&&SCMetro.counting&&SCMetro.counting())}}
function pushState(force){if(!iDrive())return;const s=snap(),L=SS.lastSent,t=nowMs();
 let ch=force||!L;
 if(!ch)for(const k of ['inst','sk','rate','playing','pr','pm','lv','part','ci'])if(s[k]!==L.s[k]){ch=true;break}
 if(!ch&&String(s.step)!==String(L.s.step))ch=true;
 if(!ch){const exp=L.s.playing?L.s.pos+(t-L.t)/1000*L.s.rate:L.s.pos;if(Math.abs(s.pos-exp)>(s.playing?.35:.02))ch=true}
 if(!ch&&SS.host&&SS.ctl==='lead'&&t-SS.lastHb>3000)ch=true; /* heartbeat: late joiners and drifting screens catch up */
 if(!ch)return;
 if(L&&s.sk!==L.s.sk&&!s.step&&song)send({t:'song',s:song,part:s.part});
 send({t:'st',s});SS.lastSent={s,t};SS.lastHb=t}
function guard(ms){SS.quietUntil=Math.max(SS.quietUntil,nowMs()+(ms||450))}
function applyState(s,at){if(!s)return;guard();
 try{
  if(s.inst&&s.inst!==inst.id){const b=document.querySelector(`.seg.inst [data-inst="${s.inst}"]`);if(b)b.click()}
  if(s.step){const st=PATHS[inst.id]&&PATHS[inst.id][s.step[0]]&&PATHS[inst.id][s.step[0]][s.step[1]];
   const cur=PATH.step;if(st&&(!cur||cur.g!==s.step[0]||cur.i!==s.step[1]))loadStep(s.step[0],s.step[1])}
  if(s.lv&&$('plevel').value!==s.lv){$('plevel').value=s.lv;$('plevel').dispatchEvent(new Event('change',{bubbles:true}))}
  if(s.pm&&$('pmode').value!==s.pm){$('pmode').value=s.pm;$('pmode').dispatchEvent(new Event('change',{bubbles:true}))}
  if(s.part!=null&&$('part').value!==s.part&&[...$('part').options].some(o=>o.value===s.part)){$('part').value=s.part;$('part').dispatchEvent(new Event('change',{bubbles:true}))}
  if(typeof s.rate==='number'&&Math.abs(RATE-s.rate)>1e-3)setRate(s.rate);
  if(practising()){if(!!s.pr!==!!PR.running)$('play').click()}
  else{const lag=Math.max(0,(nowMs()+SS.clk-(at||nowMs()))/1000),target=Math.max(0,Math.min(dur||0,s.playing?s.pos+lag*s.rate:s.pos));
   const M=window.SCMetro,counting=!!(M&&M.counting&&M.counting());
   if(s.ci&&!s.playing){if(!playing&&!counting&&M&&M.go){off=s.pos;M.go()}} /* the teacher's count-in: count in here too */
   else if(s.playing){if(counting){}else if(!playing){off=target;play()}else if(Math.abs(songT()-target)>.25){stop();off=target;play()}}
   else{if(playing)stop();if(Math.abs(off-target)>.02){off=target;try{setCur(findEv(target));off=target;$('seek').value=target;showTime(target)}catch(_){}}}}
 }catch(e){console.warn('shared lesson: state',e)}
 setTimeout(()=>{SS.lastSent={s:snap(),t:nowMs()}},60)}
function applySong(m){guard(700);try{if(m.s&&m.s.parts){setSong(m.s);if(m.part!=null&&[...$('part').options].some(o=>o.value===m.part)){$('part').value=m.part;$('part').dispatchEvent(new Event('change',{bubbles:true}))}}}catch(e){console.warn('shared lesson: song',e)}}

/* ---------- buttons, menus and controls ---------- */
const SKIP='#sspanel,#jrpanel,#scpal,#play,#scrail,.scmb,#scmenus,#scburger,#scpick,#scip,.seg.inst,#ssChip,[data-nosync],input[type=file],#seek,#lysplit,#lygrip,#lybar';
function selOf(el){if(el.id)return '#'+CSS.escape(el.id);
 let a=el.parentElement;while(a&&a!==document.body&&!a.id)a=a.parentElement;const anc=a&&a.id?'#'+CSS.escape(a.id):'';
 for(const at of el.attributes){if(!/^data-/.test(at.name)||/^data-(help|l|for|k|ks|b0|b1|x)$/.test(at.name))continue;
  const q=`${anc} ${el.tagName.toLowerCase()}[${at.name}="${CSS.escape(at.value)}"]`.trim();try{if(document.querySelectorAll(q).length===1)return q}catch(_){}}
 const parts=[];let n=el;while(n&&n!==document.body&&!n.id){const p=n.parentElement;if(!p)break;const same=[...p.children].filter(c=>c.tagName===n.tagName);parts.unshift(n.tagName.toLowerCase()+(same.length>1?`:nth-of-type(${same.indexOf(n)+1})`:''));n=p}
 if(n&&n.id)parts.unshift('#'+CSS.escape(n.id));return parts.join('>')}
const txtOf=el=>(el.textContent||el.value||'').replace(/\s+/g,' ').trim().slice(0,60);
function notAllowed(){const t=nowMs();if(t-SS.warned>45000){SS.warned=t;try{msg('Only the teacher’s changes are shared right now. Your screen will follow the teacher again.')}catch(_){}}}
document.addEventListener('click',e=>{if(!SS.on||!e.isTrusted||nowMs()<SS.quietUntil)return;
 const el=e.target.closest&&e.target.closest('button,[role=tab],[role=menuitem],[role=checkbox],a[href^="#"],summary,input[type=checkbox],input[type=radio]');if(!el)return;
 const mi=el.closest('#scdd,#scdd2,#scdrawer');
 if(mi){if(el.getAttribute('aria-haspopup')==='menu'||el.classList.contains('sub'))return;if(!iDrive())return notAllowed();
  const l=(el.querySelector('.lb')||el).textContent.trim();
  if(mi.id==='scdrawer'){if(el.dataset.dm)send({t:'menu',m:el.dataset.dm,i:+el.dataset.i,j:el.dataset.j!=null?+el.dataset.j:null,l})}
  else send({t:'menu',m:S$('scdd').getAttribute('aria-label'),p:mi.id==='scdd2'?S$('scdd2').getAttribute('aria-label'):null,l});return}
 if(el.closest(SKIP))return;if(!iDrive())return notAllowed();
 send({t:'click',sel:selOf(el),tx:txtOf(el)})},true);
let valT=0;
function valEv(e){if(!SS.on||!e.isTrusted||nowMs()<SS.quietUntil)return;const el=e.target;if(!el||!el.matches||!el.matches('select,input[type=range],input[type=number]')||el.closest(SKIP)||el.closest('#scpal'))return;
 if(!iDrive())return;if(e.type==='input'){const t=nowMs();if(t-valT<120)return;valT=t}
 if(el.id==='pmode'||el.id==='plevel'||el.id==='part')return; /* sent with the state */
 send({t:'val',sel:selOf(el),v:el.value,ev:e.type})}
document.addEventListener('input',valEv,true);document.addEventListener('change',valEv,true);
function findEl(sel,tx){let el=null;try{el=document.querySelector(sel)}catch(_){}
 if(el&&(!tx||txtOf(el)===tx))return el;
 const anc=(sel.match(/^#[^\s>]+/)||[])[0];if(tx){const root=anc?document.querySelector(anc):document;if(root){const c=[...root.querySelectorAll('button,[role=tab],a,summary')].find(x=>txtOf(x)===tx);if(c)return c}}
 return el}
function applyClick(m){const el=findEl(m.sel,m.tx);if(!el)return;guard();try{el.click()}catch(_){}}
function applyVal(m){let el=null;try{el=document.querySelector(m.sel)}catch(_){}if(!el)return;guard();el.value=m.v;el.dispatchEvent(new Event(m.ev==='input'?'input':'change',{bubbles:true}));if(m.ev==='change')el.dispatchEvent(new Event('input',{bubbles:true}))}
function applyMenu(m){if(!window.SCUI||!SCUI.items)return;let items=[];try{items=SCUI.items(m.m)||[]}catch(_){return}
 const find=(arr,l)=>arr.find(x=>x&&!x.sep&&!x.head&&String(x.label).trim()===l);
 let x=null;if(m.p){const par=find(items,m.p);if(par&&par.sub)x=find(par.sub.filter(Boolean),m.l)}else x=find(items,m.l);
 if(!x&&m.l){for(const y of items.filter(Boolean)){if(y.sep||y.head)continue;if(String(y.label).trim()===m.l&&y.run){x=y;break}if(y.sub){const z=find(y.sub.filter(Boolean),m.l);if(z){x=z;break}}}} /* round 13: menus in categories, so look for the pick by its words */
 if(!x&&m.i!=null){const a=items.filter(Boolean);const y=a[m.i];x=m.j!=null&&y&&y.sub?y.sub.filter(Boolean)[m.j]:y}
 if(x&&x.run){guard(600);try{x.run()}catch(e){console.warn('shared lesson: menu',e)}}}

/* ---------- loop: send changes, presence, clock ---------- */
function timer(){clearInterval(SS.tm);let n=0;SS.tm=setInterval(()=>{if(!SS.on)return;n++;
 if(nowMs()>=SS.quietUntil)pushState(false);
 if(n%13===0)send({t:'here'});
 if(!SS.host&&SS.hostId&&(SS.clkN<5?n%7===0:n%67===0))send({t:'ping',to:SS.hostId});
 if(n%20===0){const t=nowMs();let gone=false;for(const [id,p] of SS.peers)if(t-p.last>9000){SS.peers.delete(id);gone=true;
   if(SS.host&&SS.order.includes(id)){SS.order=SS.order.filter(x=>x!==id);if(SS.ctl===id)SS.ctl='lead';sendRoster()}
   if(!SS.host&&id===SS.hostId)SS.status='The teacher’s screen isn’t answering. It may have closed or lost its connection.'}
  if(gone){draw();chip()}}},150)}

/* ---------- panel ---------- */
const CSS0=`#sspanel .ssrow,#jrpanel .jrrow{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}
#sspanel .ssrow button,#jrpanel .jrrow button{width:auto;min-height:40px;padding:0 14px}
#sspanel .sscode{font:700 30px/1.1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.08em;padding:6px 12px;border-radius:10px;background:var(--bg);border:1px solid var(--line,#ccc)}
#sspanel input.sscodein{font:600 22px/1.2 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.12em;text-transform:uppercase;width:9.5ch;padding:6px 10px}
#sspanel ul.sspeople{list-style:none;margin:6px 0;padding:0}#sspanel ul.sspeople li{display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid var(--line,#ddd)}
#sspanel ul.sspeople li .ssw{flex:1}#sspanel .ssdot{width:10px;height:10px;border-radius:50%;background:#1fb3a6;flex:none}
#sspanel .ssnote{font-size:13px;opacity:.8}#sspanel .ssstat{font-weight:600;margin:8px 0}
#ssChip{display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:0 12px;border-radius:17px;border:1px solid #1fb3a6;background:var(--panel,#fff);color:inherit;font-weight:600;cursor:pointer}
#ssChip::before{content:'';width:9px;height:9px;border-radius:50%;background:#1fb3a6}`;
document.head.insertAdjacentHTML('beforeend',`<style id="sscss">${CSS0}</style>`);
document.body.insertAdjacentHTML('beforeend',`<aside class="cpanel" id="sspanel" hidden aria-label="Shared lesson"><div class="cphead"><h2 style="margin:0;font-size:18px">Shared lesson</h2><button type="button" id="ssx" aria-label="Close the shared lesson panel">✕</button></div><div class="cpin" id="ssbody"></div></aside>`);
let ssBack=null;
function open(){const P=S$('sspanel');if(P.hidden){ssBack=document.activeElement}P.hidden=false;draw();const f=S$('ssbody').querySelector('button');(f||S$('ssx')).focus()}
function close(){const P=S$('sspanel');if(P.hidden)return;P.hidden=true;try{ssBack&&ssBack.focus()}catch(_){}}
S$('ssx').addEventListener('click',close);
function ctlText(){if(SS.ctl==='lead')return 'Teacher leads';if(SS.ctl==='all')return 'Everyone can change things';return labelOf(SS.ctl)+' is driving with the teacher'}
function draw(){const B=S$('ssbody');if(!B||S$('sspanel').hidden)return;
 if(!SS.on){B.innerHTML=`<p>Share this screen in an online lesson. While it’s on, the piece, tempo, Play and Stop, practice mode, and the tools and menus the teacher uses show on every student’s screen.</p>
 <div class="ssrow"><button type="button" class="primary" data-ss="start">Start a shared lesson (teacher)</button></div>
 <p style="margin-bottom:4px"><b>Student:</b> type the code from your teacher.</p>
 <div class="ssrow"><input class="sscodein" id="sscodein" maxlength="7" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="K7P-Q2M" aria-label="Code from your teacher" value="${sEsc(showCode(SS.lastCode))}"><button type="button" data-ss="join">Join</button></div>
 <label class="ssrow" style="display:block">Connection <select id="ssnet">${Object.entries(NETS).map(([k,n])=>`<option value="${k}"${k===SS.net?' selected':''}>${sEsc(n.label)}</option>`).join('')}</select></label>
 ${SS.status?`<p class="ssstat" role="status">${sEsc(SS.status)}</p>`:''}
 ${/claude/.test(location.hostname)?'<p class="ssstat">This copy of the coach can’t link to other screens or use the microphone. For real lessons, open the coach from its GitHub Pages copy.</p>':''}
 <p class="ssnote">No names are used: people show as Teacher and Student 1, 2… in the order they join. Nothing is stored online. Device to device, the screens link straight to each other; a public relay only passes a scrambled handshake. Some school networks block this kind of link.</p>
 <div class="ssrow"><button type="button" data-ss="jam">Open the jam session recorder</button></div>`;return}
 const people=[SS.hostId,...SS.order].filter(Boolean);
 B.innerHTML=`<p class="ssstat" role="status">${sEsc(SS.status)}</p>
 <div class="ssrow"><span class="sscode" aria-label="Lesson code">${sEsc(showCode(SS.code))}</span>${SS.host?`<button type="button" data-ss="copy">Copy the code</button>`:''}</div>
 <p style="margin:4px 0"><b>Here now</b> (${people.length})</p>
 <ul class="sspeople">${people.map(id=>`<li><span class="ssdot"></span><span class="ssw">${sEsc(labelOf(id))}${id===SS.me?' (you)':''}${canDrive(id)&&id!==SS.hostId?' · can change things':''}</span>${SS.host&&id!==SS.hostId?`<button type="button" data-ss="drive" data-id="${sEsc(id)}" aria-pressed="${SS.ctl===id}">${SS.ctl===id?'Take control back':'Let them drive'}</button>`:''}</li>`).join('')}</ul>
 ${SS.host?`<div class="ssrow" role="radiogroup" aria-label="Who controls"><button type="button" data-ss="ctl" data-v="lead" aria-pressed="${SS.ctl==='lead'}">Teacher leads</button><button type="button" data-ss="ctl" data-v="all" aria-pressed="${SS.ctl==='all'}">Everyone can change things</button></div>`
  :`<p>${iDrive()?'You can change things: everyone in the lesson sees your changes.':'Your screen follows the teacher. You can still look around; the next change the teacher makes brings you back.'}</p>`}
 <p class="ssnote">${sEsc(ctlText())}. Each screen plays its own sound, so turn the coach’s sound down on one side if the call carries it twice. Microphones and cameras always stay on their own device.</p>
 <div class="ssrow"><button type="button" data-ss="jam">Open the jam session recorder</button><button type="button" data-ss="leave">${SS.host?'End the shared lesson':'Leave'}</button></div>`}
S$('sspanel').addEventListener('click',e=>{const b=e.target.closest('[data-ss]');if(!b)return;const k=b.dataset.ss;
 if(k==='start')start();
 else if(k==='join')join(S$('sscodein').value);
 else if(k==='leave')leave(false);
 else if(k==='copy'){try{navigator.clipboard.writeText(showCode(SS.code)).then(()=>{b.textContent='Copied'},()=>{b.textContent='Copy didn’t work: read it out'})}catch(_){b.textContent='Copy didn’t work: read it out'}}
 else if(k==='ctl')setCtl(b.dataset.v);
 else if(k==='drive')setCtl(SS.ctl===b.dataset.id?'lead':b.dataset.id);
 else if(k==='jam')JR.open()});
S$('sspanel').addEventListener('change',e=>{if(e.target.id==='ssnet'){SS.net=e.target.value;saveS()}});
S$('sspanel').addEventListener('keydown',e=>{if(e.target.id==='sscodein'&&e.key==='Enter'){e.preventDefault();join(e.target.value)}});
S$('sspanel').addEventListener('input',e=>{if(e.target.id==='sscodein'){const c=cleanCode(e.target.value);const v=c.length>3?showCode(c):c;if(e.target.value!==v)e.target.value=v}});
function chip(){let c=S$('ssChip');if(!SS.on){if(c)c.remove();return}
 if(!c){c=document.createElement('button');c.type='button';c.id='ssChip';c.addEventListener('click',open);(S$('lytray')||S$('stage')||document.body).appendChild(c)}
 const n=[SS.hostId,...SS.order].filter(Boolean).length;c.textContent=`Shared lesson · ${n} here`;c.title=`${meLabel()} · ${ctlText()}`;c.setAttribute('aria-label',`Shared lesson, ${n} here. ${ctlText()}. Open the shared lesson panel.`)}

/* the jam recorder lives in its own file (jamrec.js), joined to this block by the build */
/* ---------- Jam session recorder (inside the shared lesson block; uses send/SS/iDrive/meLabel from it) ---------- */
const JR_SR=32000,JR_MAX=8,JR_COLS=['#1fb3a6','#e07b39','#5b7fde','#c2569b','#7aa83b','#d4a72c','#8a63c9','#d1584f'];
const JR={layers:[],pos:0,playing:false,rec:null,bpm:90,beats:4,click:true,countIn:1,lat:null,stream:null,cap:null,src:null,sink:null,nodes:[],T0:0,P0:0,
 tm:null,raf:0,status:'',undo:null,remoteRec:null,seq:0,meter:0,capOk:false,
 sessionChanged(){draw2()},open:jOpen,close:jClose,onMsg:jMsg,sendAll:jSendAll};
Object.assign(JR,SLS.get('sc-jamrec',{}),{layers:[],rec:null,playing:false});
const jSave=()=>SLS.set('sc-jamrec',{bpm:JR.bpm,beats:JR.beats,click:JR.click,countIn:JR.countIn,lat:JR.lat});
const JCAP=`class SCJRCap extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(2048);this.n=0;this.t=0}
process(inp){const c=inp[0]&&inp[0][0];if(!c)return true;for(let i=0;i<c.length;i++){if(this.n===0)this.t=(currentFrame+i)/sampleRate;this.b[this.n++]=c[i];
if(this.n===2048){this.port.postMessage({x:this.b,t:this.t},[this.b.buffer]);this.b=new Float32Array(2048);this.n=0}}return true}}
registerProcessor('sc-jrcap',SCJRCap);`;

/* ---------- pure helpers ---------- */
function resample(x,from,to){if(from===to)return Float32Array.from(x);const r=from/to,n=Math.floor(x.length/r),y=new Float32Array(n);
 if(r>1){for(let i=0;i<n;i++){const a=i*r,b=Math.min(x.length,(i+1)*r);let s=0,c=0;for(let j=Math.floor(a);j<b;j++){s+=x[j];c++}y[i]=c?s/c:0}}
 else for(let i=0;i<n;i++){const p=i*r,j=Math.floor(p),f=p-j;y[i]=(x[j]||0)*(1-f)+(x[j+1]||0)*f}return y}
const toI16=x=>{const y=new Int16Array(x.length);for(let i=0;i<x.length;i++){const v=Math.max(-1,Math.min(1,x[i]));y[i]=v<0?v*32768:v*32767}return y};
const fromI16=y=>{const x=new Float32Array(y.length);for(let i=0;i<y.length;i++)x[i]=y[i]/32768;return x};
function b64e(buf){const u=new Uint8Array(buf);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)}
function b64d(s){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer}
function wavOf(chs,sr){const n=chs[0].length,c=chs.length,buf=new ArrayBuffer(44+n*c*2),v=new DataView(buf);let p=0;const s=t=>{for(const ch of t)v.setUint8(p++,ch.charCodeAt(0))},u32=x=>{v.setUint32(p,x,true);p+=4},u16=x=>{v.setUint16(p,x,true);p+=2};
 s('RIFF');u32(36+n*c*2);s('WAVE');s('fmt ');u32(16);u16(1);u16(c);u32(sr);u32(sr*c*2);u16(c*2);u16(16);s('data');u32(n*c*2);
 for(let i=0;i<n;i++)for(let k=0;k<c;k++){const x=Math.max(-1,Math.min(1,chs[k][i]));v.setInt16(p,x<0?x*32768:x*32767,true);p+=2}return new Blob([buf],{type:'audio/wav'})}
/* place captured chunks on the timeline: a sample heard at context time τ was played at τ−lat; position = P0 + (τ−lat−T0) */
function placeTake(chunks,sr,T0,lat,from,to){const n=Math.max(0,Math.round((to-from)*sr)),x=new Float32Array(n);
 for(const c of chunks){const o=Math.round((c.t-lat-T0-from)*sr);for(let i=0;i<c.x.length;i++){const j=o+i;if(j>=0&&j<n)x[j]=c.x[i]}}
 const f=Math.min(256,n>>3);for(let i=0;i<f;i++){x[i]*=i/f;x[n-1-i]*=i/f}return x}
function mixDown(layers,sr){const audible=layers.filter(l=>!l.mute&&(!layers.some(k=>k.solo)||l.solo));let end=0;for(const l of layers)end=Math.max(end,l.start+l.x.length/l.sr);
 const n=Math.ceil(end*sr),L=new Float32Array(n),R=new Float32Array(n);
 audible.forEach((l,k)=>{const y=resample(l.x,l.sr,sr),o=Math.round(l.start*sr),pan=audible.length>1?(k/(audible.length-1)-.5)*.5:0,gl=l.gain*Math.cos((pan+.5)*Math.PI/2)*Math.SQRT2,gr=l.gain*Math.sin((pan+.5)*Math.PI/2)*Math.SQRT2;
  for(let i=0;i<y.length;i++){const j=o+i;if(j>=0&&j<n){L[j]+=y[i]*gl;R[j]+=y[i]*gr}}});
 let pk=0;for(let i=0;i<n;i++)pk=Math.max(pk,Math.abs(L[i]),Math.abs(R[i]));if(pk>.98){const g=.98/pk;for(let i=0;i<n;i++){L[i]*=g;R[i]*=g}}return[L,R]}
const jEnd=()=>JR.layers.reduce((e,l)=>Math.max(e,l.start+l.x.length/l.sr),0);
const fmtT=s=>{s=Math.max(0,s);const m=Math.floor(s/60),r=s-m*60;return m+':'+(r<10?'0':'')+r.toFixed(1)};
function jLat(){if(typeof JR.lat==='number')return JR.lat/1000;const r=SLS.get('sc-remote',{});if(r&&typeof r.dev==='number'&&r.dev>0&&r.dev<600)return r.dev/1000;
 const a=ac||{};return Math.min(.3,(a.outputLatency||0)+(a.baseLatency||0)+.03)}
const whoMe=()=>SS.on?meLabel():(SLS.get('sc-role','student')==='teacher'?'Teacher':'Student');
const jLabel=(l,i)=>`${i+1} · ${l.who}`;

/* ---------- layers ---------- */
function addLayer(o,quiet){if(JR.layers.some(l=>l.id===o.id))return null;if(JR.layers.length>=JR_MAX){JR.status='The jam is full (8 layers). Delete a layer to add another.';draw2();return null}
 const used=new Set(JR.layers.map(l=>l.col));const col=o.col||JR_COLS.find(c=>!used.has(c))||JR_COLS[JR.layers.length%8];
 const l={id:o.id,who:o.who||'Someone',x:o.x,sr:o.sr||JR_SR,start:Math.max(0,o.start||0),gain:o.gain==null?1:o.gain,mute:!!o.mute,solo:false,col,ab:null,pk:null,made:o.made||Date.now()};
 JR.layers.push(l);JR.layers.sort((a,b)=>a.made-b.made);if(!quiet)draw2();return l}
function abOf(l){if(l.ab)return l.ab;const a=audio();if(!a)return null;const b=a.createBuffer(1,Math.max(1,l.x.length),l.sr);b.copyToChannel?b.copyToChannel(l.x,0):b.getChannelData(0).set(l.x);return l.ab=b}
function peaks(l,W){if(l.pk&&l.pk.W===W)return l.pk;const n=l.x.length,per=Math.max(1,Math.floor(n/W)),p=new Float32Array(W);for(let i=0;i<W;i++){let m=0;const a=i*per,b=Math.min(n,a+per);for(let j=a;j<b;j++){const v=Math.abs(l.x[j]);if(v>m)m=v}p[i]=m}p.W=W;return l.pk=p}
function layerMsg(l){return{t:'jl',id:l.id,who:l.who,start:l.start,sr:l.sr,gain:l.gain,made:l.made}}
function shareLayer(l,to){if(!SS.on)return;const m=layerMsg(l);if(to)m.to=to;send(m,toI16(l.x).buffer)}
function jSendAll(to){if(!SS.on)return;for(const l of JR.layers)shareLayer(l,to);if(iDrive())send({t:'jset',to,bpm:JR.bpm,beats:JR.beats})}

/* ---------- playback ---------- */
function jStopNodes(){for(const n of JR.nodes)try{n.stop()}catch(_){}JR.nodes=[];clearInterval(JR.tm);JR.tm=null}
function jSched(from,T,withClick,until){const a=audio();if(!a)return;const solo=JR.layers.some(l=>l.solo);
 for(const l of JR.layers){if(l.mute||(solo&&!l.solo)||(JR.rec&&JR.rec.skip===l.id))continue;const b=abOf(l);if(!b)continue;const d=b.duration,o=from-l.start;if(o>=d)continue;
  const s=a.createBufferSource(),g=a.createGain();s.buffer=b;g.gain.value=l.gain;s.connect(g);g.connect(a.destination);if(o>=0)s.start(T,o);else s.start(T-o,0);JR.nodes.push(s)}
 const spb=60/JR.bpm;let k=Math.ceil(from/spb-1e-6);
 JR.tm=setInterval(()=>{const now=a.currentTime;if(!withClick&&!JR.rec)return;
  while(true){const pos=k*spb,at=T+(pos-from);if(at>now+.2)break;if(until!=null&&pos>until)break;if(at>=now-.01&&(withClick||JR.rec&&JR.click))jClick(at,k%JR.beats===0);k++}},25)}
function jClick(at,acc){const a=ac;if(!a)return;const o=a.createOscillator(),g=a.createGain();o.frequency.value=acc?1500:1000;o.connect(g);g.connect(a.destination);
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.35,at+.002);g.gain.exponentialRampToValueAtTime(.0001,at+.05);o.start(at);o.stop(at+.06);JR.nodes.push(o)}
function jNow(){if(!JR.playing&&!JR.rec)return JR.pos;const a=ac;return a?JR.P0+(a.currentTime-JR.T0):JR.pos}
function jPlay(from,at,remote){if(JR.rec)return;const a=audio();if(!a)return;jStopNodes();if(from==null)from=JR.pos;const end=jEnd();if(from>=end-.05)from=0;
 const T=at!=null?at:a.currentTime+.08;JR.P0=from;JR.T0=T;JR.playing=true;jSched(from,T,JR.click,null);
 if(!remote&&SS.on&&iDrive())send({t:'jt',a:'play',pos:from});loop();draw2()}
function jStop(remote){if(JR.rec){jRecStop();return}if(JR.playing)JR.pos=Math.max(0,jNow());JR.playing=false;jStopNodes();if(!remote&&SS.on&&iDrive())send({t:'jt',a:'stop',pos:JR.pos});draw2()}
function jSeek(p,remote){const was=JR.playing;if(was){JR.playing=false;jStopNodes()}JR.pos=Math.max(0,p);if(was)jPlay(JR.pos,null,true);else draw2();if(!remote&&SS.on&&iDrive())send({t:'jt',a:was?'play':'stop',pos:JR.pos})}
function loop(){cancelAnimationFrame(JR.raf);const f=()=>{if(!JR.playing&&!JR.rec){draw2t();return}
 const p=jNow();if(JR.playing&&!JR.rec&&p>=jEnd()+.05){JR.playing=false;jStopNodes();JR.pos=0;draw2();return}
 if(JR.rec){const st=ac&&ac.currentTime<JR.T0?'count':'rec';if(st!==JR.rec.state){JR.rec.state=st;draw2();return}}
 draw2t();JR.raf=requestAnimationFrame(f)};JR.raf=requestAnimationFrame(f)}

/* ---------- recording ---------- */
async function micOn(){if(JR.stream&&JR.stream.active)return true;const a=audio();if(!a){JR.status='This browser can’t play or record sound from the page.';draw2();return false}
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){JR.status='This browser won’t give the page a microphone. Try Chrome, Edge, Firefox or Safari, from the GitHub Pages copy of the coach.';draw2();return false}
 try{JR.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:1}})}
 catch(e){JR.status=e&&e.name==='NotAllowedError'?'Microphone access was declined. Allow it in the address bar, then press Record again.':e&&e.name==='NotFoundError'?'No microphone was found. Plug one in or choose one in Audio setup.':'The microphone couldn’t be opened here. Open the coach from its GitHub Pages copy to record.';draw2();return false}
 JR.src=a.createMediaStreamSource(JR.stream);JR.sink=a.createGain();JR.sink.gain.value=0;JR.sink.connect(a.destination);
 const feed=(x,t)=>{let m=0;for(let i=0;i<x.length;i+=8){const v=Math.abs(x[i]);if(v>m)m=v}JR.meter=Math.max(m,JR.meter*.9);if(JR.rec&&JR.rec.chunks)JR.rec.chunks.push({x,t})};
 try{if(!a.audioWorklet)throw 0;if(!JR.capOk){const u=URL.createObjectURL(new Blob([JCAP],{type:'application/javascript'}));try{await a.audioWorklet.addModule(u)}finally{URL.revokeObjectURL(u)}JR.capOk=true}
  JR.cap=new AudioWorkletNode(a,'sc-jrcap',{numberOfInputs:1,numberOfOutputs:1,channelCount:1,channelCountMode:'explicit'});JR.cap.port.onmessage=ev=>feed(ev.data.x,ev.data.t)}
 catch(_){const sp=a.createScriptProcessor(2048,1,1);sp.onaudioprocess=ev=>{const c=ev.inputBuffer.getChannelData(0);feed(new Float32Array(c),ev.playbackTime-c.length/a.sampleRate)};JR.cap=sp}
 JR.src.connect(JR.cap);JR.cap.connect(JR.sink);return true}
function micOffJ(){try{JR.src&&JR.src.disconnect();JR.cap&&JR.cap.disconnect();JR.sink&&JR.sink.disconnect()}catch(_){}if(JR.cap&&JR.cap.port)JR.cap.port.onmessage=null;
 if(JR.stream)JR.stream.getTracks().forEach(t=>t.stop());JR.stream=JR.src=JR.cap=JR.sink=null}
async function jRec(){if(JR.rec)return jRecStop();if(JR.layers.length>=JR_MAX){JR.status='The jam is full (8 layers). Delete a layer to add another.';draw2();return}
 const a=audio();if(!a)return;try{await a.resume()}catch(_){}
 if(!await micOn())return;
 if(JR.playing){JR.pos=jNow();JR.playing=false;jStopNodes()}
 const spb=60/JR.bpm,ci=JR.countIn*JR.beats*spb,T=a.currentTime+.15+ci;JR.P0=JR.pos;JR.T0=T;
 JR.rec={chunks:[],state:ci>0?'count':'rec',from:JR.pos,lat:jLat()};JR.status='';
 jStopNodes();jSched(JR.pos,T,JR.click,null);
 if(ci>0){let k=0;for(let t=T-ci;t<T-1e-6;t+=spb){jClick(t,k%JR.beats===0);k++}}
 if(SS.on)send({t:'jr',on:true,who:meLabel()});loop();draw2()}
function jRecStop(){const R=JR.rec;if(!R)return;const a=ac,stopAt=a.currentTime;JR.rec=null;jStopNodes();
 if(SS.on)send({t:'jr',on:false,who:meLabel()});
 const len=stopAt-R.lat-JR.T0;if(len<.4){JR.status='That take was too short to keep. Press Record, wait for the count-in, then play.';JR.pos=R.from;draw2();return}
 /* drain: the last chunk arrives a few ms after stop */
 setTimeout(()=>{const x0=placeTake(R.chunks,a.sampleRate,JR.T0,R.lat,0,len),x=resample(x0,a.sampleRate,JR_SR);
  let pk=0;for(let i=0;i<x.length;i++)pk=Math.max(pk,Math.abs(x[i]));
  const l=addLayer({id:SS.me+'-'+(++JR.seq)+'-'+Date.now().toString(36),who:whoMe(),x,sr:JR_SR,start:R.from});
  if(l){JR.status=pk<.01?'The new layer is nearly silent. Check the microphone in Audio setup.':`Layer ${JR.layers.indexOf(l)+1} added${SS.on?' and sent to everyone in the lesson':''}.`;shareLayer(l)}
  JR.pos=R.from;draw2()},120)}

/* ---------- shared lesson messages ---------- */
function jMsg(m,b,fromDriver){
 if(m.t==='jl'&&b){const l=addLayer({id:m.id,who:m.who,x:fromI16(new Int16Array(b)),sr:m.sr,start:m.start,gain:m.gain,made:m.made});if(l){JR.status=`${m.who} added layer ${JR.layers.indexOf(l)+1}.`;draw2()}}
 else if(m.t==='jd'){const i=JR.layers.findIndex(l=>l.id===m.id);if(i>=0){JR.layers.splice(i,1);draw2()}}
 else if(m.t==='jm'){const l=JR.layers.find(l=>l.id===m.id);if(l){l.start=Math.max(0,m.start);draw2()}}
 else if(m.t==='jr'){JR.remoteRec=m.on?m.who:null;draw2()}
 else if(m.t==='jset'&&fromDriver){JR.bpm=m.bpm||JR.bpm;JR.beats=m.beats||JR.beats;draw2()}
 else if(m.t==='jt'&&fromDriver&&!JR.rec){const lag=Math.max(0,(nowMs()+SS.clk-(m.at||nowMs()))/1000);if(m.a==='play'){if(S$('jrpanel').hidden)jOpen();jPlay(m.pos+lag,null,true)}else{JR.playing=false;jStopNodes();JR.pos=m.pos;draw2()}}}

/* ---------- files ---------- */
async function jSaveFile(name,data,type){let dl=null;try{if(window.claude&&window.claude.use)dl=await window.claude.use('downloads')}catch(_){}
 if(dl){try{await dl.save({filename:name,data});JR.status='Saved '+name+'.'}catch(e){JR.status=e&&e.code==='declined'?'Not saved.':'This file couldn’t be saved here.'}draw2();return}
 const u=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type:type||'application/json'})),el=document.createElement('a');el.href=u;el.download=name;document.body.appendChild(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);JR.status='Saved '+name+'.';draw2()}
const stamp=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`};
function jamJson(){return JSON.stringify({kind:'sc-jam',v:1,bpm:JR.bpm,beats:JR.beats,layers:JR.layers.map(l=>({who:l.who,start:+l.start.toFixed(4),gain:l.gain,mute:l.mute,sr:l.sr,made:l.made,pcm:b64e(toI16(l.x).buffer)}))})}
function jOpenText(txt){let d;try{d=JSON.parse(txt)}catch(_){JR.status='That file isn’t a jam file.';draw2();return}
 if(!d||d.kind!=='sc-jam'||!Array.isArray(d.layers)){JR.status='That file isn’t a jam file.';draw2();return}
 jStop(true);const keep=JR.layers.length&&!confirmReplace();if(!keep)JR.layers=[];
 if(d.bpm>=30&&d.bpm<=250)JR.bpm=Math.round(d.bpm);if(d.beats>=1&&d.beats<=12)JR.beats=Math.round(d.beats);
 let n=0;for(const L of d.layers.slice(0,JR_MAX)){try{const l=addLayer({id:'f-'+rid(),who:String(L.who||'Someone').replace(/[^\w ]/g,'').slice(0,20)||'Someone',x:fromI16(new Int16Array(b64d(L.pcm))),sr:L.sr>=8000&&L.sr<=96000?L.sr:JR_SR,start:+L.start||0,gain:L.gain>=0&&L.gain<=2?L.gain:1,mute:L.mute,made:L.made||Date.now()+n},true);if(l){n++;shareLayer(l)}}catch(_){}}
 JR.pos=0;JR.status=n?`Opened ${n} layer${n>1?'s':''}. Record yours over the top, then save the jam and send it back.`:'No layers could be read from that file.';draw2()}
const confirmReplace=()=>!JR.replaceKeep; /* the panel's "Add to this jam" tick sets replaceKeep */

/* ---------- panel ---------- */
document.head.insertAdjacentHTML('beforeend',`<style id="jrcss">
#jrpanel .jrtop{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:6px 0 10px}
#jrpanel .jrrec{width:64px!important;height:64px;min-height:64px;border-radius:50%!important;padding:0!important;font-weight:700;border:3px solid #d1584f;background:#fff0ee;color:#a5332b}
#jrpanel .jrrec[aria-pressed=true]{background:#d1584f;color:#fff}
#jrpanel .jrtime{font:600 22px/1 ui-monospace,Menlo,Consolas,monospace;min-width:6ch}
#jrpanel .jrlist{display:flex;flex-direction:column;gap:6px}
#jrpanel .jrlay{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:6px 8px;align-items:center;padding:6px;border-radius:10px;background:var(--bg);border-left:6px solid var(--c)}
#jrpanel .jrlay canvas{width:100%;height:40px;display:block;cursor:pointer}
#jrpanel .jrlay .jrn{font-weight:600;font-size:14px;white-space:nowrap}
#jrpanel .jrlay .jrctl{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px;align-items:center}
#jrpanel .jrlay .jrctl button{width:auto;min-height:34px;padding:0 10px;font-size:13px}
#jrpanel .jrlay .jrctl button[aria-pressed=true]{background:var(--ink,#222);color:var(--bg,#fff)}
#jrpanel .jrlay .jrctl input[type=range]{width:90px}#jrpanel .jrlay .jrctl label{display:inline-flex;align-items:center;gap:4px;font-size:13px}
#jrpanel .jrempty{padding:16px;border-radius:10px;background:var(--bg);text-align:center}
#jrpanel .jrmeter{height:6px;border-radius:3px;background:linear-gradient(90deg,#1fb3a6,#d4a72c 80%,#d1584f);width:0;transition:width .08s}
#jrpanel .jrnote{font-size:13px;opacity:.8}#jrpanel details{margin:8px 0}
#jrpanel .jrset label{display:inline-flex;align-items:center;gap:6px;margin-right:10px}#jrpanel .jrset input[type=number]{width:5.5em}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<aside class="cpanel" id="jrpanel" hidden aria-label="Jam session"><div class="cphead"><h2 style="margin:0;font-size:18px">Jam session</h2><button type="button" id="jrx" aria-label="Close the jam session recorder">✕</button></div><div class="cpin" id="jrbody"></div></aside>`);
let jrBack=null;
function jOpen(){const P=S$('jrpanel');if(P.hidden)jrBack=document.activeElement;P.hidden=false;draw2()}
function jClose(){const P=S$('jrpanel');if(P.hidden)return;if(JR.rec)jRecStop();if(JR.playing)jStop(true);micOffJ();P.hidden=true;try{jrBack&&jrBack.focus()}catch(_){}}
S$('jrx').addEventListener('click',jClose);
function draw2(){const B=S$('jrbody');if(!B||S$('jrpanel').hidden)return;const R=JR.rec,n=JR.layers.length;
 const recLab=R?(R.state==='count'?'Count-in…':'Stop'):'Record';
 B.innerHTML=`<div class="jrtop">
  <button type="button" class="jrrec" data-jr="rec" aria-pressed="${!!R}" aria-label="${R?'Stop recording':'Record a new layer'}">${recLab}</button>
  <button type="button" data-jr="play" aria-label="${JR.playing?'Stop':'Play all layers'}"${R?' disabled':''}>${JR.playing?'■ Stop':'▶ Play'}</button>
  <button type="button" data-jr="home" aria-label="Back to the start"${R?' disabled':''}>⏮</button>
  <span class="jrtime" id="jrtime">${fmtT(jNow())}</span>
 </div>
 <div class="jrmeter" id="jrmeter" aria-hidden="true"></div>
 <p role="status" style="min-height:1.4em;margin:6px 0">${sEsc(R?(R.state==='count'?`Count-in: ${JR.countIn} bar${JR.countIn>1?'s':''}. Start playing on the next 1.`:'Recording. The other layers play along. Press Stop when you finish.'):JR.remoteRec?`${JR.remoteRec} is recording a layer…`:JR.status)}</p>
 <div class="jrlist">${n?JR.layers.map((l,i)=>`<div class="jrlay" style="--c:${l.col}" data-id="${sEsc(l.id)}">
   <span class="jrn">${sEsc(jLabel(l,i))}</span><canvas width="600" height="40" data-jr="seek" aria-label="Layer ${i+1} sound, starts at ${fmtT(l.start)}. Click to move the playhead"></canvas><span class="jrnote">${fmtT(l.x.length/l.sr)}</span>
   <div class="jrctl"><button type="button" data-jr="mute" aria-pressed="${l.mute}">Mute</button><button type="button" data-jr="solo" aria-pressed="${l.solo}">Solo</button>
   <label>Volume <input type="range" min="0" max="1.5" step="0.05" value="${l.gain}" data-jr="gain" aria-label="Layer ${i+1} volume"></label>
   <button type="button" data-jr="early" aria-label="Move layer ${i+1} 10 ms earlier" title="10 ms earlier">◂</button><button type="button" data-jr="late" aria-label="Move layer ${i+1} 10 ms later" title="10 ms later">▸</button>
   <button type="button" data-jr="del" aria-label="Delete layer ${i+1}">Delete</button></div></div>`).join('')
  :`<div class="jrempty"><b>Record the first layer.</b><br>Press Record, listen to the count-in, then play. Each new layer plays the others back while you record, so you can play over the top.</div>`}</div>
 ${JR.undo?`<div class="jrrow"><button type="button" data-jr="undo">Bring back the deleted layer</button></div>`:''}
 <details class="jrset"${n?'':' open'}><summary>Click track and count-in</summary>
  <div class="jrrow"><label>Tempo <input type="number" min="30" max="250" value="${JR.bpm}" data-jr="bpm" aria-label="Tempo, beats per minute"> bpm</label>
  <label>Beats in a bar <input type="number" min="1" max="12" value="${JR.beats}" data-jr="beats"></label></div>
  <div class="jrrow"><label><input type="checkbox" data-jr="click"${JR.click?' checked':''}> Click while playing and recording</label>
  <label>Count-in <select data-jr="ci">${[0,1,2].map(v=>`<option value="${v}"${v===JR.countIn?' selected':''}>${v?v+' bar'+(v>1?'s':''):'None'}</option>`).join('')}</select></label></div></details>
 <details><summary>Line-up: ${Math.round(jLat()*1000)} ms</summary><p class="jrnote">Sound reaches the page a little late through speakers, headphones and the microphone. The recorder takes this off so layers line up. If new layers sound late, raise it; if early, lower it. ${typeof JR.lat==='number'?'You set this.':SLS.get('sc-remote',{}).dev?'From the Remote lessons lag check.':'An estimate. The lag check in Remote lessons measures it.'}</p>
  <div class="jrrow"><input type="range" min="0" max="400" step="5" value="${Math.round(jLat()*1000)}" data-jr="lat" aria-label="Line-up delay in milliseconds"><button type="button" data-jr="latauto">Use the estimate</button></div></details>
 <div class="jrrow"><button type="button" data-jr="mix"${n?'':' disabled'}>Save the mix (WAV)</button><button type="button" data-jr="save"${n?'':' disabled'}>Save the jam to send</button><button type="button" data-jr="open">Open a jam file…</button><input type="file" id="jrfile" accept=".json,.scjam,application/json" hidden>
 ${n?`<label class="jrnote"><input type="checkbox" data-jr="keep"${JR.replaceKeep?' checked':''}> Add opened layers to this jam</label>`:''}</div>
 <p class="jrnote">${SS.on?'In the shared lesson, each finished layer goes to everyone here. Mute, Solo and Volume only change what you hear.':'Not in a shared lesson: save the jam and send the file, and the other person opens it here and adds a layer.'} Layers stay on this device until the page closes; nothing is stored online. Phones and tablets record best with headphones on.</p>`;
 draw2t()}
function draw2t(){const t=S$('jrtime');if(!t)return;const p=jNow();t.textContent=fmtT(p);const mt=S$('jrmeter');if(mt)mt.style.width=JR.stream?Math.min(100,JR.meter*140)+'%':'0';
 const end=Math.max(jEnd(),p,4);
 for(const c of document.querySelectorAll('#jrpanel .jrlay canvas')){const l=JR.layers.find(x=>x.id===c.parentNode.dataset.id);if(!l)continue;const g=c.getContext('2d'),W=c.width,H=c.height;g.clearRect(0,0,W,H);
  const x0=l.start/end*W,w=Math.max(1,(l.x.length/l.sr)/end*W),pk=peaks(l,Math.max(1,Math.round(w)));g.fillStyle=l.col;g.globalAlpha=l.mute?.3:.9;
  for(let i=0;i<pk.length;i++){const h=Math.max(1,pk[i]*H*.95);g.fillRect(x0+i,(H-h)/2,1,h)}g.globalAlpha=1;g.fillStyle=getComputedStyle(c).color||'#000';g.fillRect(Math.min(W-2,p/end*W),0,2,H)}}
S$('jrpanel').addEventListener('click',e=>{const b=e.target.closest('[data-jr]');if(!b)return;const k=b.dataset.jr,row=b.closest('.jrlay'),l=row&&JR.layers.find(x=>x.id===row.dataset.id);
 if(k==='rec')jRec();
 else if(k==='play')JR.playing?jStop():jPlay();
 else if(k==='home')jSeek(0);
 else if(k==='seek'&&l){const r=b.getBoundingClientRect(),end=Math.max(jEnd(),jNow(),4);jSeek((e.clientX-r.left)/r.width*end)}
 else if(k==='mute'&&l){l.mute=!l.mute;if(JR.playing)jSeek(jNow(),true);else draw2()}
 else if(k==='solo'&&l){l.solo=!l.solo;if(JR.playing)jSeek(jNow(),true);else draw2()}
 else if((k==='early'||k==='late')&&l){l.start=Math.max(0,l.start+(k==='early'?-.01:.01));if(SS.on)send({t:'jm',id:l.id,start:l.start});draw2()}
 else if(k==='del'&&l){const i=JR.layers.indexOf(l);JR.layers.splice(i,1);JR.undo=l;if(SS.on)send({t:'jd',id:l.id});JR.status=`Layer ${i+1} deleted.`;if(JR.playing)jSeek(jNow(),true);else draw2()}
 else if(k==='undo'&&JR.undo){const u=JR.undo;JR.undo=null;u.ab=null;const l2=addLayer(u);if(l2)shareLayer(l2)}
 else if(k==='latauto'){JR.lat=null;jSave();draw2()}
 else if(k==='mix'){const [L,R]=mixDown(JR.layers,44100);jSaveFile(`jam-${stamp()}.wav`,wavOf([L,R],44100),'audio/wav')}
 else if(k==='save')jSaveFile(`jam-${stamp()}.scjam.json`,jamJson(),'application/json');
 else if(k==='open')S$('jrfile').click()});
S$('jrpanel').addEventListener('input',e=>{const t=e.target,k=t.dataset&&t.dataset.jr;if(!k)return;const row=t.closest('.jrlay'),l=row&&JR.layers.find(x=>x.id===row.dataset.id);
 if(k==='gain'&&l){l.gain=+t.value;if(JR.playing)jSeek(jNow(),true)}
 else if(k==='lat'){JR.lat=+t.value;jSave();const s=t.closest('details').querySelector('summary');if(s)s.textContent='Line-up: '+t.value+' ms'}});
S$('jrpanel').addEventListener('change',e=>{const t=e.target,k=t.dataset&&t.dataset.jr;
 if(t.id==='jrfile'){const f=t.files&&t.files[0];if(f){if(f.size>80e6){JR.status='That file is too big to be a jam file.';draw2()}else f.text().then(jOpenText)}t.value='';return}
 if(k==='bpm'){JR.bpm=Math.max(30,Math.min(250,Math.round(+t.value||90)));jSave();if(SS.on&&iDrive())send({t:'jset',bpm:JR.bpm,beats:JR.beats})}
 else if(k==='beats'){JR.beats=Math.max(1,Math.min(12,Math.round(+t.value||4)));jSave();if(SS.on&&iDrive())send({t:'jset',bpm:JR.bpm,beats:JR.beats})}
 else if(k==='click'){JR.click=t.checked;jSave()}
 else if(k==='ci'){JR.countIn=+t.value;jSave()}
 else if(k==='keep'){JR.replaceKeep=t.checked}});
window.SCJamRec={open:jOpen,close:jClose,state:JR,_t:{resample,toI16,fromI16,placeTake,mixDown,wavOf,jamJson,jOpenText,addLayer,jPlay,jStop,jRec,jRecStop,jNow,jLat,b64e,b64d}};


(window.SCMenuQueue=window.SCMenuQueue||[]).push(['add',{menu:'File',id:'ss-open',label:'Shared lesson: share this screen with online students…',run:open,group:'Share',order:90,keywords:'remote online distance education video call zoom teams share screen sync together follow teacher control students portal session'}]);
(window.SCMenuQueue=window.SCMenuQueue||[]).push(['add',{menu:'Jam',id:'jr-open',label:'Jam session recorder: layer parts back and forth…',run:()=>JR.open(),order:55,keywords:'multitrack recorder layers overdub record over the top soundtrap audacity async jam back and forth tracks'}]);
window.SCSession={open,close,start,join,leave,state:SS,nets:NETS,_t:{snap,pushState,applyState,selOf,findEl,cleanCode,showCode,newCode,labelOf,canDrive,onMsg,send}};
}

/*@@END-SHARED-LESSON@@*/
{const g={};for(const[k,f]of Object.entries({audio:()=>audio,master:()=>master,inst:()=>inst,voice:()=>voice,loadDir:()=>loadDir,BK:()=>BK,spell:()=>spell,setSong:()=>setSong,rebuild:()=>rebuild,setRate:()=>setRate,'$':()=>$,msg:()=>msg,PR:()=>PR,TAP_SRC:()=>TAP_SRC,micOff:()=>micOff,PATH:()=>PATH,song:()=>song,events:()=>events}))Object.defineProperty(g,k,{get:f,enumerable:true});window.SCMain=g}
