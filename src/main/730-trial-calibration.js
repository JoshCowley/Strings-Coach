/* ===================== Trial calibration (Jan 2027, prep thread; Josh's list item 5) =====================
   For resetting the listening thresholds from real playing. The teacher picks takes saved on this device (Marked
   play-throughs) or opens recording files (Jam › Looper and recordings WAVs, phone recordings), labels each one,
   marks the notes by ear, and saves one file of numbers and marks.
   - The sound never leaves the device: recordings are read here, analysed with the coach's own pitch engine (Listen)
     and tone measures (ToneCheck), and only the numbers are saved. Opened recording files stay in memory only.
   - No names: the file holds take labels made from instrument, level, a player letter, the take type and the set-up,
     never a typed label, a file name, comments or the role.
   - Saved file: calibration-<date>.json, {kind:'sc-calib',v:1,...}. Labels and marks for saved takes are kept in
     localStorage sc-calib (no sound), so the marking can continue later.
   Teacher menu › Trial calibration… (also Tools, group Setup, for teachers). window.SCCalib {open, close, frames,
   analyse, exportData, _t}. */
(()=>{
const C$=id=>document.getElementById(id);
const CK='sc-calib';
const cEsc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cLoad=()=>{try{const v=JSON.parse(localStorage.getItem(CK)||'null');return v&&v.v===1&&v.items&&typeof v.items==='object'?v:{v:1,items:{}}}catch(_){return{v:1,items:{}}}};
const CS=cLoad();
const cSave=()=>{const o={v:1,items:{}};for(const it of V.items)if(it.kind==='take'&&it.id)o.items[it.id]={lab:it.lab,marks:it.marks,pass:it.pass,use:it.use};
 for(const k in CS.items)if(!o.items[k])o.items[k]=CS.items[k];try{localStorage.setItem(CK,JSON.stringify(o))}catch(_){}};
const teacher=()=>{try{return roleOf()==='teacher'}catch(_){return document.documentElement.dataset.role==='teacher'}};

/* what each take is (from the plan Doc: what to record in the trial) */
const TYPES=[['1','Room only'],['2','Long notes'],['3','Slow scale'],['4','Piece'],['5','Faults on purpose'],['6','Busy room']];
const LEVELS=[['beg','Beginner'],['dev','Developing'],['con','Confident']];
const DEVICES=[['ipad','iPad or tablet'],['phone','Phone'],['laptop','Laptop'],['other','Other']];
const DIST=[['50cm','About 50 cm'],['1m','About 1 m'],['2m','About 2 m'],['other','Other']];
const ROOMS=[['practice','Practice room'],['class','Classroom'],['hall','Hall'],['other','Other']];
const PLAYERS='ABCDEFGH'.split('');
/* by-ear marks: one brush at a time, tap notes to add or take away that mark */
const MARKS=[['s','Sharp'],['f','Flat'],['l','Late'],['e','Early'],['x','Scratchy'],['t','Thin'],['c','Crunchy'],['w','Wrong note']];
const MARKN=Object.fromEntries(MARKS);
const defLab=inst=>({inst,level:'beg',player:'A',type:'4',device:'ipad',dist:'50cm',room:'practice',others:0});
const pick=(v,list,d)=>list.some(x=>x[0]===v)?v:d;
const cleanLab=(l,inst)=>{l=Object.assign(defLab(inst),l||{});return{inst:INST[l.inst]?l.inst:inst,level:pick(l.level,LEVELS,'beg'),player:PLAYERS.includes(l.player)?l.player:'A',type:pick(l.type,TYPES,'4'),
 device:pick(l.device,DEVICES,'other'),dist:pick(l.dist,DIST,'other'),room:pick(l.room,ROOMS,'other'),others:Math.max(0,Math.min(30,Math.round(+l.others||0)))}};
const labelOf=it=>`${it.lab.inst}-${it.lab.level}-${it.lab.player}-${it.lab.type}`;

const V={items:[],sel:-1,brush:'s',msg:'',busy:false,loaded:false};

/* ---------- 1 the coach's own listening, run over a recording ---------- */
/* every pitch frame the live coach would see, with the gate opened right down so the fitting can choose its own */
function frames(x,sr,instId){const I=INST[instId]||inst,lo=Math.min(...I.open),hi=Math.max(...I.open)+I.maxOff;
 let y=x,rate=sr;if(sr>30000){y=Listen.decimate(x);rate=sr/2} /* the live tap halves the sample rate */
 const minHz=Listen.hz(lo-1)*.97,maxHz=Listen.hz(hi+2),out=[];
 const en=Listen.engine({rate,minHz,maxHz,yinWindow:minHz<55?2048:1024,lpHz:I.id==='guitar'?900:0,gate:Math.pow(10,-100/20),spec:false},
  {frame:f=>out.push({t:f.time,db:f.rms>0?20*Math.log10(f.rms):-120,m:f.voiced?f.m:null,c:f.voiced?f.clarity:0})});
 for(let i=0;i<y.length;i+=2048)en.push(y.subarray(i,Math.min(y.length,i+2048)),i/rate);
 return out}
const r1=v=>v==null||!isFinite(v)?null:Math.round(v*10)/10,r2=v=>v==null||!isFinite(v)?null:Math.round(v*100)/100;
const median=a=>{if(!a.length)return null;const b=a.slice().sort((p,q)=>p-q);return b[b.length>>1]};
const pct=(a,p)=>{if(!a.length)return null;const b=a.slice().sort((x,y)=>x-y);return b[Math.min(b.length-1,Math.floor(p*b.length))]};
/* room and level picture: loudness in 2 dB steps from -100 to 0, and clarity in 0.05 steps for each loudness step */
function summary(F){const dbs=F.map(f=>f.db),H=new Array(50).fill(0),J=Array.from({length:50},()=>new Array(20).fill(0));
 for(const f of F){const b=Math.max(0,Math.min(49,Math.floor((f.db+100)/2)));H[b]++;J[b][Math.max(0,Math.min(19,Math.floor(f.c*20)))]++}
 const voiced=F.filter(f=>f.m!=null);
 return{frames:F.length,hopMs:F.length>1?r1((F[F.length-1].t-F[0].t)/(F.length-1)*1000):null,
  db:{p5:r1(pct(dbs,.05)),p10:r1(pct(dbs,.1)),p25:r1(pct(dbs,.25)),p50:r1(pct(dbs,.5)),p75:r1(pct(dbs,.75)),p90:r1(pct(dbs,.9)),p95:r1(pct(dbs,.95))},
  voicedShare:r2(F.length?voiced.length/F.length:0),clarity:{p10:r2(pct(voiced.map(f=>f.c),.1)),p50:r2(pct(voiced.map(f=>f.c),.5)),p90:r2(pct(voiced.map(f=>f.c),.9))},
  dbHist:H,dbClarity:J}}
/* numbers for one stretch of frames, against a written note when there is one */
function stretch(F,a,b,want){const S=F.filter(f=>f.t>=a&&f.t<b);if(!S.length)return{n:0};
 const v=S.filter(f=>f.m!=null),near=v.map(f=>f.m),mNear=near.length?Math.round(median(near)):null,ref=want!=null?want:mNear;
 const cl=v.filter(f=>f.c>.7);const cents=(cl.length?cl:v).filter(f=>ref!=null&&Math.abs(f.m-ref)<.7).map(f=>(f.m-ref)*100);
 const firstClear=cl.length?cl[0].t-a:null;
 return{n:S.length,voiced:r2(v.length/S.length),clear:r2(cl.length/S.length),heardMidi:mNear,cents:r1(median(cents)),centsSpread:r1(cents.length>3?pct(cents,.9)-pct(cents,.1):null),
  db:r1(median(S.map(f=>f.db))),clarity:r2(median(v.map(f=>f.c))),firstClearMs:firstClear==null?null:Math.round(firstClear*1000),
  otherShare:r2(want!=null&&v.length?v.filter(f=>Math.abs(f.m-want)>=.7).length/v.length:null)}}
/* notes in a recording with no score: runs of voiced frames that stay within 0.7 semitone, at least 120 ms long */
function segments(F){const out=[];let cur=null;
 const end=()=>{if(cur&&cur.b-cur.a>=.12)out.push(cur);cur=null};
 for(const f of F){if(f.m==null||f.c<.5){if(cur&&f.t-cur.last>.09)end();continue}
  if(cur&&Math.abs(f.m-cur.m)<.7){cur.b=f.t;cur.last=f.t;continue}end();cur={a:f.t,b:f.t,last:f.t,m:Math.round(f.m)}}
 end();return out.slice(0,400)}
/* one item: the frames, the room picture, and a row of numbers per note */
function analyse(it){const F=frames(it.x,it.sr,it.lab.inst);it.sum=summary(F);
 if(it.kind==='take'){const wins=it.wins||[];it.rows=wins.map((w,i)=>{const r=it.res&&it.res[i],n=it.ana&&it.ana.notes&&it.ana.notes[i];const want=it.want&&it.want[i];
   const s=w?stretch(F,w.start,Math.max(w.end,w.start+.05),want):{n:0};
   return{i,bar:it.bars?it.bars[i]:null,name:it.names?it.names[i]:'',want:want==null?null:want,...s,
    coach:r?{st:r.st,ct:r.ct,dt:r.dt}:null,
    tone:n&&!n.silent?{db:r1(n.db),rel:r1(n.rel),shape:n.shape,shapeDb:r1(n.shapeDb),wobble:r2(n.wobble),H:r2(n.H),R:r1(n.R),hfA:r1(n.hfA),hfM:r1(n.hfM),sound:r2(n.sound),art:n.art,flags:(n.flags||[]).slice(0,8)}:n&&n.silent?{silent:true}:null}})}
 else{const segs=segments(F);it.rows=segs.map((g,i)=>{const s=stretch(F,g.a,g.b+.011,null);return{i,start:r2(g.a),dur:r2(g.b-g.a),name:safeName(g.m),...s}})}
 it.done=true}
const safeName=m=>{try{return wName(m)}catch(_){return String(m)}};

/* ---------- 2 what to analyse: saved takes, and recording files opened here ---------- */
async function loadSaved(){let all=[];try{all=await IDB.all()}catch(_){}
 all=all.filter(t=>t&&t.id&&t.wins&&t.res).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
 const have=new Set(V.items.filter(x=>x.kind==='take').map(x=>x.id));
 for(const t of all){if(have.has(t.id))continue;const st=CS.items[t.id]||{};
  V.items.push({kind:'take',id:t.id,title:t.title||'',piece:t.piece||'',day:String(t.date||'').slice(0,10),dur:t.dur,inst:t.inst,bpm:t.bpm,tol:t.tol||null,
   names:t.names||[],bars:t.bars||[],wins:t.wins||[],res:t.res||[],ana:t.ana||null,want:null,
   lab:cleanLab(st.lab,t.inst||inst.id),marks:st.marks&&typeof st.marks==='object'?st.marks:{},pass:st.pass==null?null:!!st.pass,use:st.use!==false,x:null,sr:t.sr,done:false})}
 V.loaded=true}
/* the written note of each step, when the take's piece is the one open now */
function wantOf(it){try{if(it.piece&&it.piece===pieceKey()&&events.length===it.wins.length)return events.map(e=>e&&new Set(e.ms).size===1?e.ms[0]:null)}catch(_){}return null}
async function decodeFile(file){const A=window.AudioContext||window.webkitAudioContext;const ctx=ac||(A?new A():null);if(!ctx)throw new Error('no audio');
 const buf=await file.arrayBuffer();const ab=await new Promise((res,rej)=>{const p=ctx.decodeAudioData(buf,res,rej);if(p&&p.then)p.then(res,rej)});
 const n=ab.length,ch=ab.numberOfChannels,x=new Float32Array(n);for(let c=0;c<ch;c++){const d=ab.getChannelData(c);for(let i=0;i<n;i++)x[i]+=d[i]/ch}
 return{x,sr:ab.sampleRate}}
let fileN=0;
async function addFiles(list){for(const f of list){if(V.items.filter(x=>x.kind==='file').length>=60){V.msg='Up to 60 recording files at a time.';break}
  try{const d=await decodeFile(f);if(d.x.length/d.sr>600){V.msg='A recording over 10 minutes was left out.';continue}
   fileN++;V.items.push({kind:'file',id:null,title:'Recording '+fileN,piece:'',day:new Date().toISOString().slice(0,10),dur:d.x.length/d.sr,inst:inst.id,x:d.x,sr:d.sr,
    lab:Object.assign(defLab(inst.id),{type:'2'}),marks:{},pass:null,use:true,done:false})}
  catch(_){V.msg='One file couldn’t be read as sound. WAV, M4A, MP3 and WebM usually work.'}}
 draw()}

/* ---------- 3 the file that comes back: numbers and marks only ---------- */
function exportData(){const takes=[];
 for(const it of V.items){if(!it.use||!it.done)continue;
  const marks={};for(const k in it.marks){const v=String(it.marks[k]||'').split('').filter(c=>MARKN[c]).join('');if(v)marks[k]=v}
  takes.push({label:labelOf(it),source:it.kind==='take'?'marked play-through':'recording',inst:it.lab.inst,level:it.lab.level,player:it.lab.player,type:+it.lab.type,
   device:it.lab.device,distance:it.lab.dist,room:it.lab.room,othersPlaying:it.lab.others,piece:it.kind==='take'?it.piece:null,bpm:it.bpm||null,
   coachLevelTol:it.tol?{c:it.tol.c,ms:it.tol.ms}:null,seconds:r1(it.dur),sampleRate:it.sr,summary:it.sum,notes:it.rows,marks,passAtLevel:it.pass})}
 return{kind:'sc-calib',v:1,date:new Date().toISOString().slice(0,10),app:'Strings Coach',
  marksKey:Object.fromEntries(MARKS),levelKey:Object.fromEntries(LEVELS),typeKey:Object.fromEntries(TYPES),
  note:'Numbers from the coach’s own listening and the teacher’s marks by ear. No sound, no names, no file names.',takes}}
async function saveFile(){const D=exportData();if(!D.takes.length){V.msg='Analyse at least one take first.';draw();return}
 const name='calibration-'+D.date+'.json',text=JSON.stringify(D);
 let dl=null;try{if(window.claude&&window.claude.use)dl=await window.claude.use('downloads')}catch(_){}
 if(dl){try{await dl.save({filename:name,data:text});V.msg='Saved '+name+' ('+D.takes.length+' takes).'}catch(e){V.msg=e&&e.code==='declined'?'Not saved.':'This file couldn’t be saved here.'}draw();return}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);
 V.msg='Saved '+name+' ('+D.takes.length+' takes).';draw()}

/* ---------- 4 the panel ---------- */
document.body.insertAdjacentHTML('beforeend',`<aside class="cpanel ixp" id="clpanel" hidden aria-label="Trial calibration"><div class="cphead"><h2 style="margin:0;font-size:18px">Trial calibration</h2><button type="button" id="clpanelX" aria-label="Close Trial calibration">✕</button></div><div class="cpin" id="clpanelb"></div><input type="file" id="clfile" accept="audio/*,.wav,.m4a,.mp3,.webm" multiple hidden></aside>`);
document.head.insertAdjacentHTML('beforeend',`<style id="clstyle">
#clpanel .clrow{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0}
#clpanel .cllist{display:flex;flex-direction:column;gap:4px;margin:6px 0}
#clpanel .clit{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:6px 8px;border:1px solid var(--line,#ccc);border-radius:8px}
#clpanel .clit[aria-current="true"]{border-color:var(--acc,#2f6fa7);box-shadow:0 0 0 1px var(--acc,#2f6fa7)}
#clpanel .clmute{opacity:.72;font-size:13px}
#clpanel .clgrid{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0}
#clpanel .clbar{display:flex;gap:3px;align-items:center;padding:3px 5px;border:1px dashed var(--line,#ccc);border-radius:6px}
#clpanel .clbar>b{font-size:12px;opacity:.7;margin-right:2px}
#clpanel .cln{min-width:44px;min-height:40px;padding:2px 6px;border-radius:6px;font-size:13px;line-height:1.1}
#clpanel .cln i{display:block;font-style:normal;font-size:11px;font-weight:700;color:var(--bad,#b2362a)}
#clpanel .clbrush[aria-pressed="true"]{background:var(--ink,#222);color:var(--bg,#fff)}
#clpanel select{max-width:150px}
</style>`);
let clBack=null;
async function open(){const P=C$('clpanel');if(P.hidden)clBack=document.activeElement;P.hidden=false;V.msg='';if(!V.loaded)await loadSaved();draw();const b=C$('clpanelX');b&&b.focus()}
function close(){const P=C$('clpanel');if(!P||P.hidden)return;P.hidden=true;try{stopSeg()}catch(_){}try{clBack&&clBack.focus&&clBack.focus()}catch(_){}}
const opt=(list,v)=>list.map(([k,n])=>`<option value="${k}"${k===v?' selected':''}>${cEsc(n)}</option>`).join('');
function itemLine(it,k){const done=it.done?` · ${it.rows.length} ${it.kind==='take'?'notes':'notes found'}`:'';
 return `<div class="clit" aria-current="${k===V.sel}"><input type="checkbox" data-cl="use:${k}" aria-label="Include ${cEsc(labelOf(it))}"${it.use?' checked':''}>
 <button type="button" data-cl="sel:${k}"><b>${cEsc(labelOf(it))}</b></button><span class="clmute">${it.kind==='take'?cEsc(it.title||'Take')+' · '+cEsc(it.day):'Recording file (kept in memory only)'} · ${Math.round(it.dur||0)} s${done}</span></div>`}
function marksGrid(it){if(!it.done)return `<p class="clmute">Not analysed yet.</p>`;
 if(!it.rows.length)return `<p class="clmute">${it.kind==='take'?'This take has no notes.':'No notes found: that is expected for a room-only take.'}</p>`;
 const groups=new Map();for(const r of it.rows){const g=it.kind==='take'?(r.bar==null?'?':r.bar+1):Math.floor((r.start||0)/10)*10;if(!groups.has(g))groups.set(g,[]);groups.get(g).push(r)}
 let h='<div class="clgrid">';for(const [g,rs] of groups){h+=`<div class="clbar"><b>${it.kind==='take'?'Bar '+g:g+' s'}</b>`;
  for(const r of rs){const m=String(it.marks[r.i]||''),lab=m.split('').map(c=>MARKN[c]).join(', ');
   h+=`<button type="button" class="cln" data-cl="mark:${r.i}" aria-label="${cEsc((r.name||'Note')+' '+(r.i+1))}${lab?': '+cEsc(lab):''}">${cEsc(r.name||'·')}<i>${cEsc(m.toUpperCase())}</i></button>`}h+='</div>'}
 return h+'</div>'}
function draw(){const B=C$('clpanelb');if(!B)return;
 if(!teacher()){B.innerHTML=`<p>Trial calibration is for teachers. Switch to the teacher role to use it.</p>`;return}
 const it=V.items[V.sel];
 let h=`<p>Pick takes, label them, mark the notes by ear, then save one file of numbers and marks. <b>The sound stays on this device</b>; the file has no names and no sound.</p>
 <div class="clrow"><button type="button" data-cl="reload">Find saved takes</button><button type="button" data-cl="addfile">Open recording files…</button><button type="button" data-cl="all"${V.busy?' disabled':''}>Analyse ticked</button><button type="button" class="primary" data-cl="save">Save calibration file</button></div>
 <p class="clmute" aria-live="polite">${V.busy?'Analysing… ':''}${cEsc(V.msg)}</p>`;
 h+=V.items.length?`<div class="cllist">${V.items.map(itemLine).join('')}</div>`:`<p class="clmute">No marked play-throughs are saved on this device yet. Record them with Practice › Marked play-through and keep them, or open recording files.</p>`;
 if(it){const L=it.lab;
  h+=`<h3>${cEsc(labelOf(it))}</h3><div class="clrow">
  <label>Instrument <select data-clf="inst">${Object.keys(INST).map(k=>`<option value="${k}"${k===L.inst?' selected':''}>${cEsc(INST[k].name||k)}</option>`).join('')}</select></label>
  <label>Level <select data-clf="level">${opt(LEVELS,L.level)}</select></label>
  <label>Player <select data-clf="player">${PLAYERS.map(p=>`<option${p===L.player?' selected':''}>${p}</option>`).join('')}</select></label>
  <label>Take <select data-clf="type">${opt(TYPES.map(([k,n])=>[k,k+'. '+n]),L.type)}</select></label></div>
  <div class="clrow"><label>Device <select data-clf="device">${opt(DEVICES,L.device)}</select></label>
  <label>Distance <select data-clf="dist">${opt(DIST,L.dist)}</select></label>
  <label>Room <select data-clf="room">${opt(ROOMS,L.room)}</select></label>
  <label>Others playing <input type="number" min="0" max="30" data-clf="others" value="${L.others}" style="width:64px"></label></div>
  <p class="clmute">Player letters are never written next to a name.</p>
  <div class="clrow"><button type="button" data-cl="one"${V.busy?' disabled':''}>${it.done?'Analyse again':'Analyse this take'}</button>${it.done&&it.kind==='take'?'<button type="button" data-cl="stop">Stop sound</button>':''}</div>`;
  if(it.done&&it.rows.length){h+=`<h3>Your marks by ear</h3><p class="clmute">Choose a mark, then tap each note it fits. Tap again to take it off. Notes with no mark count as fine.${it.kind==='take'?' Press and hold a note to hear it.':''}</p>
   <div class="clrow" role="group" aria-label="Mark to add">${MARKS.map(([k,n])=>`<button type="button" class="clbrush" data-cl="brush:${k}" aria-pressed="${V.brush===k}">${cEsc(n)} (${k.toUpperCase()})</button>`).join('')}</div>`}
  h+=marksGrid(it);
  if(it.done)h+=`<div class="clrow">Would you pass this take at the chosen level?
   <label><input type="radio" name="clpass" value="1"${it.pass===true?' checked':''}> Yes</label><label><input type="radio" name="clpass" value="0"${it.pass===false?' checked':''}> No</label></div>`}
 h+=`<p class="clmute">Labels and marks for saved takes are kept on this device. Opened recording files are forgotten when the page closes.</p>`;
 B.innerHTML=h}
async function run(list){if(V.busy)return;V.busy=true;V.msg='';draw();let n=0;
 for(const it of list){try{if(it.kind==='take'&&!it.x){const t=await loadTake(it.id);if(!t||!t.x){V.msg='One take has no sound saved, so it was skipped.';continue}it.x=t.x;it.sr=t.sr}
  if(it.kind==='take')it.want=wantOf(it);await new Promise(r=>setTimeout(r,0));analyse(it);n++}catch(e){V.msg='One take couldn’t be analysed.'}}
 V.busy=false;if(n)V.msg=(V.msg?V.msg+' ':'')+n+(n===1?' take':' takes')+' analysed.';draw()}
document.addEventListener('click',e=>{const t=e.target&&e.target.closest?e.target:null;if(!t)return;
 if(t.closest('#clpanelX')){close();return}
 const b=t.closest('[data-cl]');if(!b||!b.closest('#clpanel'))return;const [k,a]=b.dataset.cl.split(':');
 if(k==='reload'){loadSaved().then(()=>{V.msg='Saved takes found: '+V.items.filter(x=>x.kind==='take').length+'.';draw()});return}
 if(k==='addfile'){C$('clfile').click();return}
 if(k==='sel'){V.sel=+a;draw();return}
 if(k==='all'){run(V.items.filter(x=>x.use));return}
 if(k==='one'){const it=V.items[V.sel];if(it)run([it]);return}
 if(k==='save'){saveFile();return}
 if(k==='stop'){try{stopSeg()}catch(_){}return}
 if(k==='brush'){V.brush=a;draw();return}
 if(k==='mark'){const it=V.items[V.sel];if(!it)return;const m=String(it.marks[a]||'');it.marks[a]=m.includes(V.brush)?m.replace(V.brush,''):m+V.brush;if(!it.marks[a])delete it.marks[a];cSave();draw();
  const nb=C$('clpanelb').querySelector(`[data-cl="mark:${a}"]`);nb&&nb.focus();return}});
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.closest||!t.closest('#clpanel'))return;
 if(t.id==='clfile'){const fs=[...(t.files||[])];t.value='';addFiles(fs);return}
 if(t.dataset.cl&&t.dataset.cl.startsWith('use:')){const it=V.items[+t.dataset.cl.slice(4)];if(it){it.use=t.checked;cSave()}return}
 const it=V.items[V.sel];if(!it)return;
 if(t.dataset.clf){const L=Object.assign({},it.lab,{[t.dataset.clf]:t.value});const instChanged=L.inst!==it.lab.inst;it.lab=cleanLab(L,it.lab.inst);if(instChanged&&it.done){it.done=false;it.rows=[];V.msg='Instrument changed: analyse this take again.'}cSave();draw();return}
 if(t.name==='clpass'){it.pass=t.value==='1';cSave()}});
/* press and hold a note to hear that stretch of the take (saved takes only) */
let holdT=null;
document.addEventListener('pointerdown',e=>{const b=e.target&&e.target.closest&&e.target.closest('#clpanel [data-cl^="mark:"]');if(!b)return;const it=V.items[V.sel];if(!it||it.kind!=='take'||!it.x)return;
 const i=+b.dataset.cl.split(':')[1],w=it.wins&&it.wins[i];if(!w)return;
 holdT=setTimeout(()=>{holdT='played';try{playSeg({x:it.x,sr:it.sr,dur:it.dur},Math.max(0,w.start-.05),w.end+.1)}catch(_){}},450)},true);
document.addEventListener('pointerup',()=>{if(holdT&&holdT!=='played')clearTimeout(holdT)},true);
document.addEventListener('click',e=>{if(holdT==='played'&&e.target&&e.target.closest&&e.target.closest('#clpanel [data-cl^="mark:"]')){e.stopImmediatePropagation();e.preventDefault()}if(holdT==='played')holdT=null},true);
addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented){const P=C$('clpanel');if(P&&!P.hidden){e.stopPropagation();close()}return}
 const P=C$('clpanel');if(!P||P.hidden||!e.target||!e.target.closest||!e.target.closest('#clpanel'))return;if(e.target.matches('input,select,textarea'))return;
 const k=e.key.toLowerCase();if(MARKN[k]&&!e.ctrlKey&&!e.metaKey&&!e.altKey){V.brush=k;draw();e.preventDefault()}});
try{new MutationObserver(()=>{if(!C$('clpanel').hidden)draw()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-role']})}catch(_){}

(window.SCMenuQueue=window.SCMenuQueue||[]).push(
 ['add',{menu:'Teacher',id:'cl-open',label:'Trial calibration…',run:open,group:'Practice settings',order:33,role:'teacher',keywords:'calibration calibrate thresholds trial recordings marks by ear listening settings fit export numbers'}]);
window.SCCalib={open,close,frames,analyse,exportData,_t:{V,CS,cleanLab,labelOf,segments,stretch,summary,addFiles,loadSaved,run,MARKS}};
})();
