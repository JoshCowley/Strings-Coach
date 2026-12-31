
(function(){
'use strict';
const B=id=>document.getElementById(id),D=B('bkdlg'),MARK='sc-backup-last',PRE='sc-';
/* tied to this device, so never carried to another one: the microphone and speaker choice, and when it was last backed up */
const LOCAL=new Set([MARK,'sc-audio']);
const DBS={takes:['strings-coach',['takes','audio'],d=>{d.createObjectStore('takes',{keyPath:'id'});d.createObjectStore('audio')}],
 files:['sc-files',['files'],d=>{d.createObjectStore('files',{keyPath:'id'})}]};
let busy=false,made=null,pend=null;
const say=(t,err)=>{const s=B('bkst');s.textContent=t||'';s.classList.toggle('err',!!err)};
const el=(t,x)=>{const n=document.createElement(t);if(x!=null)n.textContent=x;return n};
const when=iso=>{const d=new Date(iso);return isNaN(d)?'an unknown date':d.toLocaleDateString('en-AU',{day:'numeric',month:'long',year:'numeric'})};
/* ---- the browser's stores ---- */
function open(k){const[n,,mk]=DBS[k];return new Promise((res,rej)=>{const r=indexedDB.open(n,1);r.onupgradeneeded=()=>mk(r.result);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function readAll(k,store){const db=await open(k);try{return await new Promise((res,rej)=>{const t=db.transaction(store),s=t.objectStore(store),a=s.getAll(),b=s.getAllKeys();t.oncomplete=()=>res(a.result.map((v,i)=>[b.result[i],v]));t.onerror=t.onabort=()=>rej(t.error)})}finally{db.close()}}
/* all of one database's stores change together or not at all */
async function writeAll(k,data){const db=await open(k);try{await new Promise((res,rej)=>{const names=Object.keys(data),t=db.transaction(names,'readwrite');
 t.oncomplete=()=>res();t.onerror=t.onabort=()=>rej(t.error||new Error('not saved'));
 for(const n of names){const s=t.objectStore(n);s.clear();for(const[key,v]of data[n])s.keyPath?s.put(v):s.put(v,key)}})}finally{db.close()}}
function settings(){const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith(PRE)&&!LOCAL.has(k))o[k]=localStorage.getItem(k)}return o}
function putSettings(o){for(const k of Object.keys(settings()))localStorage.removeItem(k);for(const k of Object.keys(o))localStorage.setItem(k,o[k])}
/* ---- sound and other binary data as text ---- */
const b64=b=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]||'');r.onerror=()=>rej(r.error);r.readAsDataURL(b instanceof Blob?b:new Blob([b]))});
const un64=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
async function pack(v){
 if(v instanceof ArrayBuffer)return{$bin:'buf',d:await b64(v)};
 if(v instanceof Blob)return{$bin:'blob',t:v.type,d:await b64(v)};
 if(ArrayBuffer.isView(v))return{$bin:v.constructor.name,d:await b64(v.buffer.slice(v.byteOffset,v.byteOffset+v.byteLength))};
 if(v instanceof Date)return{$bin:'date',d:v.toISOString()};
 if(Array.isArray(v)){const o=[];for(const x of v)o.push(await pack(x));return o}
 if(v&&typeof v==='object'){const o={};for(const k of Object.keys(v))o[k]=await pack(v[k]);return o}
 return v}
const VIEWS={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};
function unpack(v){
 if(Array.isArray(v))return v.map(unpack);
 if(v&&typeof v==='object'){
  if(typeof v.$bin==='string'&&typeof v.d==='string'){
   if(v.$bin==='date')return new Date(v.d);
   const u=un64(v.d);if(v.$bin==='buf')return u.buffer;if(v.$bin==='blob')return new Blob([u],{type:String(v.t||'')});
   if(Object.prototype.hasOwnProperty.call(VIEWS,v.$bin))return new VIEWS[v.$bin](u.buffer);throw new Error('damaged')}
  const o={};for(const k of Object.keys(v))if(k!=='__proto__')o[k]=unpack(v[k]);return o}
 return v}
/* ---- save ---- */
async function build(rec){
 const parts=[`{"kind":"sc-backup","v":1,"made":${JSON.stringify(new Date().toISOString())},"recordings":${!!rec},"settings":${JSON.stringify(settings())}`];
 const list=async(name,k,store)=>{parts.push(`,"${name}":[`);let first=true;for(const row of await readAll(k,store)){parts.push((first?'':',')+JSON.stringify(await pack(row)));first=false}parts.push(']')};
 await list('files','files','files');
 if(rec){await list('takes','takes','takes');await list('audio','takes','audio')}
 parts.push('}');return new Blob(parts,{type:'application/json'})}
const stamp=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`};
const size=n=>n<1e6?Math.max(1,Math.round(n/1e3))+' KB':(n/1e6).toFixed(1)+' MB';
const noteSaved=()=>{try{localStorage.setItem(MARK,new Date().toISOString())}catch(_){}last()};
async function save(){
 say('Gathering everything…');const blob=await build(B('bkrec').checked),name=`strings-coach-backup-${stamp()}.json`;
 let dl=null;try{if(window.claude&&window.claude.use)dl=await window.claude.use('downloads')}catch(_){}
 if(dl){try{await dl.save({filename:name,data:await blob.text()})}catch(e){say(e&&e.code==='declined'?'Not saved.':'This file couldn’t be saved here.',true);return}noteSaved();say(`Saved ${name} (${size(blob.size)}).`);return}
 try{made=new File([blob],name,{type:'application/json'})}catch(_){made=null}
 const can=!!(made&&navigator.canShare&&navigator.canShare({files:[made]})&&matchMedia('(pointer:coarse)').matches);
 D.querySelector('[data-bk=share]').hidden=!can;
 const a=el('a');a.href=URL.createObjectURL(blob);a.download=name;D.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
 noteSaved();say(`Made ${name} (${size(blob.size)}). Check that it’s in your downloads${can?', or press Save to Files or share':''}.`)}
/* ---- restore ---- */
function check(o){
 const rows=a=>Array.isArray(a)&&a.every(r=>Array.isArray(r)&&r.length===2);
 if(!o||o.kind!=='sc-backup'||!o.settings||typeof o.settings!=='object'||Array.isArray(o.settings))throw new Error('kind');
 if(o.v!==1)throw new Error('newer');
 if(!rows(o.files)||(o.recordings&&(!rows(o.takes)||!rows(o.audio))))throw new Error('damaged');
 const s={};for(const k of Object.keys(o.settings))if(k.startsWith(PRE)&&!LOCAL.has(k)&&typeof o.settings[k]==='string')s[k]=o.settings[k];
 const keyed=(a,obj)=>a.map(([k,v])=>[k,unpack(v)]).filter(([k,v])=>typeof k==='string'&&v&&(!obj||v.id===k));
 return{made:o.made,settings:s,files:keyed(o.files,true),rec:!!o.recordings,takes:o.recordings?keyed(o.takes,true):[],audio:o.recordings?keyed(o.audio):[]}}
async function pick(f){
 pend=null;B('bkask').replaceChildren();say('Reading the file…');
 try{pend=check(JSON.parse(await f.text()))}catch(e){say(e.message==='kind'?'That isn’t a Strings Coach backup file. Student, take and class files open from their own menus.':e.message==='newer'?'That file was made by a newer version of the coach. Reload the page, then try again.':'That file is damaged or incomplete, so nothing was changed.',true);return}
 say('');const n=pend.takes.length,m=pend.files.length,box=el('div');box.className='bkq';
 box.append(el('p',`Backup from ${when(pend.made)}: progress and settings, ${m} music ${m===1?'file':'files'}${pend.rec?` and ${n} ${n===1?'recording':'recordings'}`:', no recordings'}.`),
  el('p',pend.rec?'This replaces all the coach’s data on this device, including anyone else’s work here. It can’t be undone.':'This replaces the coach’s progress, settings and music files on this device, including anyone else’s work here. Recordings already here stay. It can’t be undone.'));
 const r=el('div');r.className='bkrow';const y=el('button','Replace and restore');y.type='button';y.className='pri';y.dataset.bk='restore';const c=el('button','Cancel');c.type='button';c.dataset.bk='cancel';r.append(y,c);box.append(r);B('bkask').append(box);y.scrollIntoView({block:'nearest'})}
async function restore(){
 const p=pend;if(!p)return;say('Restoring…');
 const old={settings:settings(),files:await readAll('files','files')};
 if(p.rec){old.takes=await readAll('takes','takes');old.audio=await readAll('takes','audio')}
 try{
  if(p.rec)await writeAll('takes',{takes:p.takes,audio:p.audio});
  await writeAll('files',{files:p.files});
  putSettings(p.settings);
 }catch(e){console.error(e);let ok=true;
  try{putSettings(old.settings)}catch(_){ok=false}
  try{await writeAll('files',{files:old.files})}catch(_){ok=false}
  if(p.rec)try{await writeAll('takes',{takes:old.takes,audio:old.audio})}catch(_){ok=false}
  say(ok?'There wasn’t room to restore this backup, so this device was put back as it was.':'The restore failed and some data here may be missing. Keep your backup file, free up space on the device, then restore again.',true);return}
 pend=null;B('bkask').replaceChildren();say('Restored. Reloading the coach…');
 /* the page still holds the old progress in memory: stop it writing that back before the reload */
 Storage.prototype.setItem=Storage.prototype.removeItem=function(){};
 addEventListener('beforeunload',e=>e.stopImmediatePropagation(),true);
 setTimeout(()=>location.reload(),700)}
/* ---- the panel ---- */
function last(){let v=null;try{v=localStorage.getItem(MARK)}catch(_){}B('bklast').textContent=v?`Last backup from this device: ${when(v)}.`:'No backup has been made from this device yet.'}
const installed=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const inClaude=!!window.claude||/(^|\.)claude(usercontent)?\.(ai|com)$/.test(location.hostname);
let ask=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;home()});addEventListener('appinstalled',()=>{ask=null;home()});
function home(){const H=B('bkhome');H.replaceChildren();if(inClaude)return;
 H.append(el('h3','Strings Coach on your Home Screen'));
 if(installed()){H.append(el('p','You’re using the Home Screen version.'));return}
 if(ios){H.append(el('p','On iPhone and iPad, Safari can clear a website’s data after a week of browsing without visiting it. The Home Screen version avoids that weekly clear-out. It starts empty, so take your work with you:'));
  const o=el('ol');['Press Save everything to a file, above.','In Safari, press Share, then Add to Home Screen.','Open Strings Coach from the Home Screen, come back to this panel (File menu) and restore the file.'].forEach(t=>o.append(el('li',t)));H.append(o)}
 else{H.append(el('p','Install the coach to open it like an app, even on poor internet. Backups are still worth keeping.'));
  if(ask){const b=el('button','Install Strings Coach');b.type='button';b.dataset.bk='install';H.append(b)}else H.append(el('p','Look for Install or Add to Home Screen in your browser’s menu.'))}}
function show(){last();home();say('');pend=null;B('bkask').replaceChildren();if(!D.open)D.showModal()}
const ACT={close:()=>D.close(),save,pick:()=>B('bkfile').click(),cancel:()=>{pend=null;B('bkask').replaceChildren();say('Nothing was changed.')},restore,
 share:async()=>{try{await navigator.share({files:[made]})}catch(e){if(e.name!=='AbortError')say('Sharing didn’t work here. The file should be in your downloads.',true)}},
 install:async()=>{const a=ask;ask=null;if(a){await a.prompt();home()}}};
async function run(f){if(busy)return;busy=true;try{await f()}catch(e){console.error(e);say('That didn’t work, and nothing was changed. '+(e&&e.name==='QuotaExceededError'?'The device is out of space.':'Reload the page and try again.'),true)}finally{busy=false}}
D.addEventListener('click',e=>{const b=e.target.closest('[data-bk]');if(b)run(ACT[b.dataset.bk])});
D.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
D.addEventListener('keydown',e=>e.stopPropagation()); /* the coach's own shortcuts stay quiet behind the panel */
B('bkfile').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(f)run(()=>pick(f))});
(window.SCMenuQueue=window.SCMenuQueue||[]).push(['add',{menu:'File',id:'backup',label:'Save or restore everything…',run:show,group:'Import and save',order:40,keywords:'backup back up progress restore move device transfer holidays home screen install app offline lose lost data'}]);
addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-bkopen]');if(b)show()});
window.SCBackup={open:show,_t:{build,check,restore:p=>{pend=p;return restore()}}};
/* ask the browser not to clear this data when space runs low (Firefox would show a question, so it isn't asked there) */
try{if(navigator.storage&&navigator.storage.persist&&!/Firefox/.test(navigator.userAgent))navigator.storage.persist().catch(()=>{})}catch(_){}
/* the saved copy for poor internet: the website only, not inside claude.ai */
if('serviceWorker'in navigator&&!inClaude&&window.top===window&&(location.protocol==='https:'||location.hostname==='localhost'))
 addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(e=>console.warn('No offline copy:',e.message)));
})();
