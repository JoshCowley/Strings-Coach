/* ---------- record and send (on this device) ---------- */
const RC={rec:null,chunks:[],blob:null,url:null,t0:0,tm:null,ext:'webm',busy:null,msg:'',takes:null};
function mimePick(){if(!window.MediaRecorder)return null;for(const[m,e]of[['audio/webm;codecs=opus','webm'],['audio/webm','webm'],['audio/mp4','m4a'],['audio/mp4;codecs=mp4a.40.2','m4a']])try{if(MediaRecorder.isTypeSupported(m))return{m,e}}catch(_){}return null}
async function saveFile(name,blob){let dl=null;try{if(window.claude&&window.claude.use)dl=await window.claude.use('downloads')}catch(_){}
 if(dl){try{await dl.save({filename:name,data:blob});RC.msg='Saved '+name+'.'}catch(e){RC.msg=e&&e.code==='declined'?'Not saved.':'This file couldn’t be saved here ('+(e&&e.code||'error')+').'}drawRec();return}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},800);RC.msg='Saved '+name+'.';drawRec()}
const mmss=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
function drawRec(){const s=R$('remote-rec'),mp=mimePick(),on=RC.rec&&RC.rec.state==='recording';
 s.innerHTML=`<h2>Record and send</h2>
<p>When the call lags or the sound breaks up, a recording made here is the clearest way for a teacher to hear the playing: no delay, no call noise. Save it as a sound file and send it through your school’s usual app (for example Teams or Google Classroom), the way you’d send any schoolwork.</p>
<div class="rlnote">The recording stays on this device. Nothing is uploaded unless you send the file yourself. File names hold the date only, not anyone’s name.</div>
<h3>Quick recording</h3>
${mp?`<div class="rlrow"><button type="button" data-rla="${on?'rstop':'rgo'}">${on?'■ Stop':'● Record'}</button><span id="rltime">${on?mmss((Date.now()-RC.t0)/1000):''}</span></div>
${RC.url&&!on?`<audio controls src="${RC.url}" style="width:min(480px,100%)"></audio><div class="rlrow"><button type="button" data-rla="rsave">Save the sound file</button><button type="button" data-rla="rdel">Delete it</button></div>`:''}
<p class="small">Up to 10 minutes. Use headphones if a backing track or click is playing, so only the instrument is recorded.</p>`:'<p>This browser can’t make sound recordings. Try Chrome, Edge, Firefox or Safari.</p>'}
<h3>Saved takes from the coach</h3><p class="small">Takes you kept in <b>Takes &amp; compare</b>. A sound file plays anywhere; it takes as long to make as the take lasts. (To send a take with its analysis, use Export in Takes &amp; compare: your teacher opens that file in their own coach.)</p>
<ul class="rltk">${RC.takes==null?'<li><span>Loading…</span></li>':RC.takes.length?RC.takes.map(t=>`<li><span>${escH(t.title||'Take')} · ${escH((t.date||'').slice(0,10))} · ${mmss(t.dur||0)}${t.label?' · '+escH(t.label):''}</span><button type="button" data-rla="tk" data-id="${escH(t.id)}" ${RC.busy?'disabled':''}>${RC.busy===t.id?'Making the file…':'Save as a sound file'}</button></li>`).join(''):'<li><span>No saved takes on this device yet.</span></li>'}</ul>
<p role="status" aria-live="polite">${escH(RC.msg)}</p>`;
 if(RC.takes==null)loadTakes()}
async function recGo(){const mp=mimePick();if(!mp)return;let st;try{st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:1}})}catch(e){RC.msg=micErr(e);drawRec();return}
 if(RC.url)URL.revokeObjectURL(RC.url);RC.url=null;RC.blob=null;RC.chunks=[];RC.ext=mp.e;
 const r=new MediaRecorder(st,{mimeType:mp.m,audioBitsPerSecond:128000});RC.rec=r;r.ondataavailable=e=>{if(e.data&&e.data.size)RC.chunks.push(e.data)};
 r.onstop=()=>{st.getTracks().forEach(t=>t.stop());clearInterval(RC.tm);RC.blob=new Blob(RC.chunks,{type:mp.m.split(';')[0]});RC.url=URL.createObjectURL(RC.blob);RC.msg='';drawRec()};
 r.start(1000);RC.t0=Date.now();RC.msg='Recording…';RC.tm=setInterval(()=>{const el=R$('rltime');if(el)el.textContent=mmss((Date.now()-RC.t0)/1000);if(Date.now()-RC.t0>600000)recStop()},500);drawRec()}
function recStop(){if(RC.rec&&RC.rec.state==='recording')RC.rec.stop()}
function openDB(){return new Promise((res,rej)=>{const r=indexedDB.open('strings-coach');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);r.onupgradeneeded=()=>{try{r.transaction.abort()}catch(_){}}})}
function idbGet(db,st,fn){return new Promise((res,rej)=>{let tx;try{tx=db.transaction(st,'readonly')}catch(e){rej(e);return}const q=fn(tx.objectStore(st));q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)})}
async function loadTakes(){try{const db=await openDB();const all=await idbGet(db,'takes',s=>s.getAll());db.close();RC.takes=(all||[]).filter(t=>t&&t.id).sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,30)}catch(_){RC.takes=[]}if(UI.sec==='rec'&&!R$('rlpanel').hidden)drawRec()}
async function takeToFile(id){const mp=mimePick();if(!mp){RC.msg='This browser can’t make sound files.';drawRec();return}const ac=AC();
 let t,b;try{const db=await openDB();t=await idbGet(db,'takes',s=>s.get(id));b=await idbGet(db,'audio',s=>s.get(id));db.close()}catch(_){}
 if(!t||!b){RC.msg='That take has no sound saved with it.';drawRec();return}
 const a=new Int16Array(b),sr=t.sr||ac.sampleRate,buf=ac.createBuffer(1,a.length,sr),ch=buf.getChannelData(0);for(let i=0;i<a.length;i++)ch[i]=a[i]/32767;
 const dst=ac.createMediaStreamDestination(),src=ac.createBufferSource();src.buffer=buf;src.connect(dst);
 const r=new MediaRecorder(dst.stream,{mimeType:mp.m,audioBitsPerSecond:128000}),ck=[];r.ondataavailable=e=>{if(e.data&&e.data.size)ck.push(e.data)};
 RC.busy=id;RC.msg=`Making the sound file: about ${mmss(buf.duration)}.`;drawRec();
 r.onstop=()=>{RC.busy=null;const blob=new Blob(ck,{type:mp.m.split(';')[0]});const nm=String(t.title||'take').replace(/[^\w\- ]+/g,'').trim().slice(0,40).replace(/ +/g,'-')||'take';saveFile(`${nm}-${String(t.date||'').slice(0,10)||stamp()}.${mp.e}`,blob)};
 r.start();src.onended=()=>setTimeout(()=>r.state==='recording'&&r.stop(),150);src.start()}

