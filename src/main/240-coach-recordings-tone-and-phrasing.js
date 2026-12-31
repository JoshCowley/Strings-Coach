/* ===================== Coach (Dec 2026): recordings, tone and phrasing, analysis, takes =====================
   A marked play-through records the student's audio (the engine's half-rate stream, on the audio clock), then ToneCheck
   measures every note: loudness, shape, articulation and three tone flags. The score shows the waveform under the worm,
   coloured by the chosen phrasing attribute, with a small flag mark on notes worth a listen; tapping a note explains it.
   The Analysis panel is the separate, after-the-performance view: a large annotated waveform, comments, playback.
   Takes are kept in this browser (IndexedDB) and can be compared with a teacher's reference take of the same passage.
   Nothing leaves the device unless the person exports a file. */
const CO={rec:null,take:null,lane:store.get('sc-lane','dyn'),wave:store.get('sc-wave',true),recOn:store.get('sc-recon',true),sel:null,src:null};
const LANES={dyn:'Dynamics',shape:'Shape',art:'Articulation',tone:'Tone'};
const FLAG={noisy:{l:'N',n:'Noisy start',c:'#b46a12'},unsteady:{l:'U',n:'Unsteady sustain',c:'#8a4fa0'},thin:{l:'T',n:'Thin sound',c:'#2f6fa7'}};
const flagTip=(f)=>{const b=inst.bowed;return{
 noisy:b?'The first moment was scratchy, or the note took a while to speak. Let the bow grip the string before it moves, then add speed.':'There was a buzz or click at the start. Press just behind the fret and pluck through the string.',
 unsteady:b?'The loudness wavered through the note. Keep bow speed and weight even; plan how much bow the note needs.':'The sound wavered as it rang. Keep the fretting finger pressure steady.',
 thin:b?'Fewer overtones than your other notes, or an airy, surface sound. Try a little more weight, or a contact point closer to the bridge.':'Fewer overtones than your other notes. Pluck a little firmer, or move the plucking point.'}[f]};
const LCOL={dyn:['#5b2a20','#8c3b2e','#c06a55','#e2a998'],shape:{swell:'#3c8c5a',fade:'#8a4fa0',arch:'#d29a2a',even:'#8a8478'},art:{legato:'#2f6fa7',detached:'#d29a2a',short:'#b2362a'}};
const SHAPE_N={swell:'grows (swell)',fade:'dies away (fade)',arch:'grows then fades (arch)',even:'even'},ART_N={legato:'connected (legato)',detached:'detached',short:'short'};
function pieceKey(){return [inst.id,song&&song.title||'',$('part').value||0,$('line').value,$('oct').value].join('|')}
function pieceName(){const p=song&&song.parts[+$('part').value||0];return (song&&song.title&&song.title!=='Demo'?song.title+' · ':'')+(p?p.name:'')}
function barOf(i){const M=song&&song.measures||[],q=events[i]?events[i].q:0;let b=0;for(let k=0;k<M.length;k++)if(M[k].q<=q+1e-6)b=k;return b+1}
const nName=i=>events[i]?events[i].ns.map(n=>wName(n.m)).join(' + '):'';
const today=()=>new Date().toLocaleDateString('en-CA');
const fmtD=iso=>{try{return new Date(iso).toLocaleString('en-AU',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}catch(_){return iso}};
/* ---- recording ---- */
function recFeed(x,t){const R=CO.rec;if(!R)return;if(R.t0==null)R.t0=t;R.ch.push(new Float32Array(x));R.n+=x.length;if(R.n>R.sr*600)CO.rec=null} /* 10-minute cap */
function recStart(){CO.rec=ac?{ch:[],n:0,t0:null,sr:ac.sampleRate/2}:null}
function recStop(){const R=CO.rec;CO.rec=null;if(!R||!R.n)return null;const x=new Float32Array(R.n);let o=0;for(const c of R.ch){x.set(c,o);o+=c.length}return{x,sr:R.sr,t0:R.t0}}
/* the windows of each written note, in seconds from the first recorded sample */
function noteWins(rec){
 const io=PR.io||0,st=i=>{const r=PR.res[i],T=PR.tg[i];return r&&r.start!=null?r.start:T?T.onset:null};
 return PR.tg.map((T,i)=>{const s=st(i);let nx=null;for(let k=i+1;k<PR.tg.length&&nx==null;k++)nx=st(k);
  const r=PR.res[i],e=r&&r.end!=null?r.end:T.onset+T.dur,slot=(nx!=null&&nx>s?nx:T.onset+T.dur)-s;
  const ev=events[i];return{i,f0:ev&&new Set(ev.ms).size===1?Listen.hz(ev.ms[0]):null,att:Math.min(s,T.onset)-.03+io-rec.t0,start:s+io-rec.t0,end:Math.max(s,e)+io-rec.t0,slot:Math.max(.05,slot)}});
}
function analyse(rec){
 const wins=noteWins(rec),A=ToneCheck.take(rec.x,rec.sr,wins),p=song.parts[+$('part').value||0];
 const dyn=ToneCheck.dynamics(A.notes,p&&p.dyn,i=>events[i]?events[i].q:0);
 const res=PR.res.map(r=>r?{st:r.st,ct:r.ct==null?null:Math.round(r.ct),dt:r.dt==null?null:Math.round(r.dt),heard:r.heard==null?null:r.heard}:null);
 return{id:null,date:new Date().toISOString(),inst:inst.id,piece:pieceKey(),title:pieceName(),bpm:+$('bpm').value,role:store.get('sc-role','student'),
  label:'',fg:fgOf(),tol:fbTol(),sr:rec.sr,x:rec.x,dur:rec.x.length/rec.sr,wins,res,ana:A,dyn,comments:{},names:events.map((_,i)=>nName(i)),bars:events.map((_,i)=>barOf(i))};
}
function runRecord(t){ /* a light summary of every marked play-through, kept for progress and the teacher summary */
 const c=s=>t.res.filter(r=>r&&r.st===s).length,R=store.get('sc-runs',[]);
 R.push({d:t.date,piece:t.piece,title:t.title,inst:t.inst,n:t.res.length,ok:c('ok'),tune:c('tune'),late:c('late'),early:c('early'),wrong:c('wrong'),missed:c('missed'),
  flags:t.ana?t.ana.sum.flags:null,fb:(()=>{const F=t.ana&&t.fg?fbOf(t):null;return F?F.focus.map(f=>f.title):null})(),range:t.ana&&t.ana.sum.range!=null?Math.round(t.ana.sum.range*10)/10:null,bpm:t.bpm});
 store.set('sc-runs',R.slice(-300));
}
{const _ci=countIn;countIn=function(){if($('pmode').value==='mark'&&CO.recOn)recStart();else CO.rec=null;return _ci()}}
{const _ps=prStop;prStop=function(q){CO.rec=null;return _ps(q)}}
{const _pd=prDone;prDone=function(){const mark=$('pmode').value==='mark';_pd();
 if(!mark)return;const rec=recStop();let t=null;
 if(rec&&rec.x.length>rec.sr*.5){try{t=analyse(rec);CO.take=t;CO.sel=null}catch(e){console.error(e)}}
 if(t)runRecord(t);else runRecord({date:new Date().toISOString(),piece:pieceKey(),title:pieceName(),inst:inst.id,bpm:+$('bpm').value,res:PR.res.map(r=>r&&{st:r.st}),ana:null});
 if(t){renderScore();const f=t.ana.sum.flags,nf=f.noisy+f.unsteady+f.thin;
  $('pres').insertAdjacentHTML('beforeend',`<p class="cofin">Recorded. ${nf?`<b>${nf}</b> tone flag${nf>1?'s':''} (${f.noisy} noisy start, ${f.unsteady} unsteady, ${f.thin} thin). Tap a flagged note for details.`:'No tone flags.'} <button type="button" data-co="analysis">Open the analysis</button> <button type="button" data-co="save">Save this take</button></p>`);fbAfterRun(t)}
 hook('run')}}
{const _rb=rebuild;rebuild=function(k){if(CO.take&&CO.take.piece!==pieceKey()&&!CO.take.keep)CO.take=null;return _rb(k)}}
function waveH(){return CO.take&&CO.wave&&CO.take.piece===pieceKey()?74:0}
/* ---- the waveform lane and dynamics marks in the score ---- */
function laneCol(n,lane){if(!n||n.silent)return '#b9b2a4';
 if(lane==='dyn'){const r=n.rel;return LCOL.dyn[r>=-3?0:r>=-8?1:r>=-14?2:3]}
 if(lane==='shape')return LCOL.shape[n.shape]||'#8a8478';
 if(lane==='art')return LCOL.art[n.art]||'#8a8478';
 return n.flags.length?FLAG[n.flags[0]].c:'#2e8b57'}
function laneKey(lane){
 if(lane==='dyn')return [['loudest',LCOL.dyn[0]],['',LCOL.dyn[1]],['',LCOL.dyn[2]],['softest (in this take)',LCOL.dyn[3]]];
 if(lane==='shape')return Object.entries(LCOL.shape).map(([k,c])=>[SHAPE_N[k],c]);
 if(lane==='art')return Object.entries(LCOL.art).map(([k,c])=>[ART_N[k],c]);
 return [['no flag','#2e8b57']].concat(Object.values(FLAG).map(f=>[f.n,f.c]))}
const keyHtml=lane=>laneKey(lane).map(([t,c])=>`<span><i style="background:${c}"></i>${esc(t)}</span>`).join('');
function peaks(x,sr,a,b,cols){const out=new Float32Array(cols),i0=Math.max(0,Math.floor(a*sr)),i1=Math.min(x.length,Math.floor(b*sr)),st=(i1-i0)/cols;
 for(let c=0;c<cols;c++){let m=0;const s=Math.floor(i0+c*st),e=Math.floor(i0+(c+1)*st);for(let k=s;k<e;k++){const v=Math.abs(x[k]);if(v>m)m=v}out[c]=m}return out}
function wavePath(pk,x0,w,cy,A,norm){let top='',bot='';const n=pk.length;for(let c=0;c<n;c++){const a=Math.sqrt(Math.min(1,pk[c]/norm))*A,xx=(x0+w*c/n).toFixed(1);top+=(c?'L':'M')+xx+' '+(cy-a).toFixed(1);bot=`L${xx} ${(cy+a).toFixed(1)}`+bot}
 return top+bot+'Z'}
const svgEl=(NS,t,a,txt)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(txt!=null)e.textContent=txt;return e};
function drawLane(){
 if(!SCG||!SCG.svg)return;const old=SCG.svg.querySelector('#colane');if(old)old.remove();
 const NS='http://www.w3.org/2000/svg',g=svgEl(NS,'g',{id:'colane'});
 /* written dynamics and hairpins, under the staff */
 const p=song&&song.parts[+$('part').value||0],xq=q=>{let k=events.findIndex(e=>e.q>=q-1e-6);if(k<0)k=events.length-1;return k};
 if(p&&p.dyn&&!SCG.dynDone)for(const d of p.dyn){const i=xq(d.q),x=SCG.x[i],r=SCG.row[i];if(x==null||r==null)continue;const y=SCG.base(r)-24;
  if(d.k==='dyn')g.appendChild(svgEl(NS,'text',{x:x-4,y,'font-family':'Spectral,Georgia,serif','font-style':'italic','font-weight':'700','font-size':15,fill:'var(--ink)',stroke:'none'},d.v));
  else{const j=xq(d.q1||d.q),x1=SCG.x[j]!=null&&SCG.row[j]===r?SCG.x[j]:x+60,a=d.v==='cresc'?[x,x1]:[x1,x];
   g.appendChild(svgEl(NS,'path',{d:`M${a[1]} ${y-9}L${a[0]} ${y-4}L${a[1]} ${y+1}`,fill:'none',style:'stroke:var(--ink);stroke-width:1.2px;fill:none'}))}}
 const t=CO.take;
 if(t&&CO.wave&&t.piece===pieceKey()&&t.x){
  const cy=SCG.base(0)+50,A=19,norm=Math.max(1e-4,...t.ana.notes.filter(n=>!n.silent).map(n=>Math.pow(10,n.peak/20)*1.6));
  t.wins.forEach((w,i)=>{const x=SCG.x[i],r=SCG.row[i];if(x==null||r==null)return;let nx=null;for(let k=i+1;k<events.length&&nx==null;k++)if(SCG.row[k]===r)nx=SCG.x[k];if(nx==null)nx=SCG.rows[r].x1-6;
   const n=t.ana.notes[i],cols=Math.max(4,Math.round((nx-x)/2)),pk=peaks(t.x,t.sr,w.start,w.start+w.slot,cols);
   const pa=svgEl(NS,'path',{d:wavePath(pk,x,nx-x-1,SCG.base(r)+50,A,norm),style:`fill:${laneCol(n,CO.lane)};stroke:none;opacity:.85`,'data-note':i});g.appendChild(pa);
   if(n&&n.flags.length)n.flags.forEach((f,k)=>{const cx=x+5+k*13,cyf=SCG.base(r)+50-A-7;g.appendChild(svgEl(NS,'circle',{cx,cy:cyf,r:5.5,style:`fill:${FLAG[f].c};stroke:var(--card);stroke-width:1px`}));
    g.appendChild(svgEl(NS,'text',{x:cx,y:cyf+3.5,'text-anchor':'middle','font-family':'Inter,Arial,sans-serif','font-weight':'700','font-size':8,style:'fill:#fff;stroke:none'},FLAG[f].l))})});
  for(const r in SCG.rows){const R=SCG.rows[r];g.appendChild(svgEl(NS,'text',{x:R.x0+2,y:SCG.base(+r)+50+A+12,'font-family':'IBM Plex Mono,monospace','font-size':9.5,style:'fill:var(--mute);stroke:none'},'waveform · '+LANES[CO.lane].toLowerCase()))}
 }
 SCG.svg.appendChild(g);
 const h=184+waveH();if($('score').style.height!==h+'px'){$('score').style.height=h+'px';setTimeout(()=>{resize();if(typeof ribbonFit==='function')ribbonFit()},0)}
}
{const _dw=drawWorm;drawWorm=function(){_dw();try{drawLane()}catch(e){console.error(e)}}}
$('score').addEventListener('click',e=>{const p=e.target.closest('[data-note]');if(p){stop();setCur(+p.dataset.note,true)}});
/* the note card: tone and phrasing for the tapped note */
{const _sc=setCur;setCur=function(i,f){_sc(i,f);try{noteCard(i)}catch(e){}}}
function noteCard(i){
 const t=CO.take,now=$('now');if(!t||t.piece!==pieceKey()||!t.ana)return;const n=t.ana.notes[i];if(!n||now.querySelector('.cotone'))return;
 let h=`<div class="cotone">`;
 if(n.silent)h+='<div class="row">Not heard in the recording.</div>';
 else{h+=`<div class="row">Loudness ${n.rel>-.5?'among your loudest':Math.round(-n.rel)+' dB under your loudest'} · ${esc(SHAPE_N[n.shape])} · ${esc(ART_N[n.art])}</div>`;
  h+=n.flags.length?n.flags.map(f=>`<div class="row cof"><i style="background:${FLAG[f].c}">${FLAG[f].l}</i><span><b>${FLAG[f].n}.</b> ${esc(flagTip(f))} <button type="button" data-guide="tone">Tone guide</button></span></div>`).join(''):'<div class="row">No tone flags on this note.</div>'}
 {const tx=n.silent?null:fbNote(t,i);if(tx)h+=`<div class="row">${esc(tx)}</div>`}h+='<div class="row small">A guide from the microphone, not a mark: listen back to check.</div></div>';now.insertAdjacentHTML('beforeend',h)}
/* ---- takes: IndexedDB (meta and audio kept apart, so lists stay quick) ---- */
const IDB={p:null,open(){return this.p||(this.p=new Promise((res,rej)=>{const r=indexedDB.open('strings-coach',1);r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore('takes',{keyPath:'id'});d.createObjectStore('audio')};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}))},
 async run(st,mode,fn){const d=await this.open();return new Promise((res,rej)=>{const tx=d.transaction(st,mode),q=fn(tx.objectStore(st));tx.oncomplete=()=>res(q&&q.result);tx.onerror=()=>rej(tx.error)})},
 all(){return this.run('takes','readonly',s=>s.getAll())},put(v){return this.run('takes','readwrite',s=>s.put(v))},del(id){return Promise.all([this.run('takes','readwrite',s=>s.delete(id)),this.run('audio','readwrite',s=>s.delete(id))])},
 audio(id){return this.run('audio','readonly',s=>s.get(id))},putAudio(id,b){return this.run('audio','readwrite',s=>s.put(b,id))}};
const toI16=x=>{const o=new Int16Array(x.length);for(let i=0;i<x.length;i++)o[i]=Math.max(-32768,Math.min(32767,Math.round(x[i]*32767)));return o};
const toF32=b=>{const a=new Int16Array(b),o=new Float32Array(a.length);for(let i=0;i<a.length;i++)o[i]=a[i]/32767;return o};
const meta=t=>{const m=Object.assign({},t);delete m.x;return m};
async function saveTake(t,label){t.id=t.id||('t'+Date.now().toString(36)+Math.random().toString(36).slice(2,6));if(label!=null)t.label=label;t.keep=true;
 await IDB.put(meta(t));if(t.x)await IDB.putAudio(t.id,toI16(t.x).buffer);return t}
async function loadTake(id){const all=await IDB.all(),m=all.find(t=>t.id===id);if(!m)return null;const b=await IDB.audio(id);return Object.assign(m,{x:b?toF32(b):null})}
function playSeg(t,a,b){if(!t||!t.x)return;audio();try{if(CO.src)CO.src.stop()}catch(_){}
 const s=Math.max(0,Math.floor((a||0)*t.sr)),e=Math.min(t.x.length,Math.floor((b==null?t.dur:b)*t.sr));if(e<=s)return;
 const buf=ac.createBuffer(1,e-s,t.sr);buf.copyToChannel(t.x.subarray(s,e),0);const src=ac.createBufferSource();src.buffer=buf;src.connect(ac.destination);src.start();CO.src=src;return src}
function stopSeg(){try{if(CO.src)CO.src.stop()}catch(_){}CO.src=null}
/* ---- the Coach panel: Analysis, Takes and compare, Practice, Teacher ---- */
document.body.insertAdjacentHTML('beforeend',`<aside class="cpanel" id="cpanel" hidden aria-label="Coach"><div class="cphead"><div class="seg" role="tablist" aria-label="Coach sections" id="cptabs">
<button type="button" data-tab="analysis" aria-pressed="true">Analysis</button><button type="button" data-tab="takes" aria-pressed="false">Takes &amp; compare</button><button type="button" data-tab="practice" aria-pressed="false">Practice</button><button type="button" data-tab="teacher" aria-pressed="false">Teacher</button></div>
<button type="button" id="cpX" aria-label="Close">✕</button></div><div id="cpbody"></div></aside>`);
const CP={tab:'analysis',sub:null};
function openPanel(tab,sub){CP.tab=tab||CP.tab;CP.sub=sub||null;if(!$('side').hidden)menuOpen(false);if(!drawer.hidden)setDrawer(false);$('cpanel').hidden=false;drawPanel();$('cpX').focus()}
function closePanel(){$('cpanel').hidden=true;stopSeg()}
$('cpX').addEventListener('click',closePanel);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('cpanel').hidden)closePanel()});
$('cptabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(b){CP.tab=b.dataset.tab;CP.sub=null;drawPanel()}});
function drawPanel(){document.querySelectorAll('#cptabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===CP.tab));
 const B=$('cpbody');if(CP.tab==='analysis')drawAnalysis(B);else if(CP.tab==='takes')drawTakes(B);else if(CP.tab==='practice')drawPractice(B);else drawTeacher(B)}
/* -- Analysis -- */
function annotations(t){
 const out=[],A=t.ana,bow=inst.bowed;if(!A)return out;
 A.notes.forEach((n,i)=>{if(!n||n.silent)return;n.flags.forEach(f=>out.push({i,k:f,c:FLAG[f].c,txt:`${FLAG[f].n}. ${flagTip(f)}`}))});
 t.res.forEach((r,i)=>{if(!r)return;{const k=r.st==='late'||r.st==='early'?'time':r.st,tx=['time','tune','wrong','missed'].includes(k)?fbNote(t,i):null;if(tx){out.push({i,k,c:k==='time'?'#b46a12':'#b2362a',txt:tx});return}}if(r.st==='late'||r.st==='early')out.push({i,k:'time',c:'#b46a12',txt:`${r.st==='late'?'Late':'Early'} by ${Math.abs(r.dt)} ms.`});
  else if(r.st==='tune')out.push({i,k:'tune',c:'#b2362a',txt:`Out of tune: ${Math.abs(r.ct)} cents ${r.ct>0?'sharp':'flat'}.`});else if(r.st==='wrong')out.push({i,k:'wrong',c:'#b2362a',txt:'A different note was heard.'});else if(r.st==='missed')out.push({i,k:'missed',c:'#b2362a',txt:'Not heard.'})});
 for(const d of t.dyn||[]){if(d.ok)continue;const dd=(d.dd>=0?'+':'−')+Math.abs(d.dd).toFixed(1)+' dB';
  out.push({i:d.i,k:'dyn',c:'#5b2a20',txt:d.k==='level'?`Marked ${d.from} → ${d.to}, but the change in loudness was only ${dd}. Make the contrast clearer.`:`${d.k==='cresc'?'Crescendo':'Diminuendo'} marked here; the loudness changed by ${dd}. ${d.k==='cresc'?'Let it grow':'Let it fall away'} through to the end of the hairpin.`})}
 /* rubato: bars whose notes came noticeably faster or slower than written (from the played start times) */
 const st=t.res.map((r,i)=>t.wins[i]?t.wins[i].start:null),bars={};
 for(let i=1;i<t.res.length;i++){const a=t.res[i-1],b=t.res[i];if(!a||!b||a.dt==null||b.dt==null||!events[i]||!events[i-1])continue;
  const wr=(events[i].t-events[i-1].t)/RATE;if(wr<.08)continue;const pl=wr+(b.dt-a.dt)/1000;(bars[t.bars[i]]=bars[t.bars[i]]||[]).push({i,r:pl/wr})}
 for(const b in bars){const L=bars[b];if(L.length<2)continue;const r=L.reduce((s,x)=>s+x.r,0)/L.length;if(Math.abs(r-1)>=.12)out.push({i:L[0].i,k:'rubato',c:'#2f6fa7',txt:`Bar ${b} ${r>1?'slowed':'hurried'} by about ${Math.round(Math.abs(r-1)*100)}%. If it was rubato, does it shape the phrase? If not, keep the pulse steady.`})}
 return out.sort((a,b)=>a.i-b.i);
}
function sumText(t){const S=t.ana.sum,c=s=>t.res.filter(r=>r&&r.st===s).length,n=t.res.length;
 return `${c('ok')} of ${n} notes right · ${c('tune')} out of tune · ${c('late')+c('early')} early or late. Loudness range ${S.range!=null?S.range.toFixed(1)+' dB':'–'} between soft and loud notes. Shapes: ${S.shape.swell} swell, ${S.shape.fade} fade, ${S.shape.arch} arch, ${S.shape.even} even. Articulation: ${S.art.legato} connected, ${S.art.detached} detached, ${S.art.short} short. Tone flags: ${S.flags.noisy} noisy start, ${S.flags.unsteady} unsteady, ${S.flags.thin} thin.`}
async function drawAnalysis(B){
 const list=(await IDB.all().catch(()=>[])).sort((a,b)=>b.date.localeCompare(a.date));
 const t=CO.take;
 if(!t){B.innerHTML=`<div class="cpin"><h2>Analysis</h2><p>No take to analyse yet. Choose <b>Marked play-through</b> as the practice mode, press <b>Start</b> and play: the recording and its analysis appear here afterwards.</p>${list.length?`<p>Or open a saved take:</p>${takeRows(list,true)}`:''}</div>`;return}
 const ann=annotations(t),pxs=150,W=Math.max(700,Math.ceil(t.dur*pxs)+40),H=210,cy=112,A=46,NS='http://www.w3.org/2000/svg';
 const norm=Math.max(1e-4,...t.ana.notes.filter(n=>!n.silent).map(n=>Math.pow(10,n.peak/20)*1.4));
 let sv=`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="cowave" role="img" aria-label="Waveform of the take, one coloured segment per note">`;
 let lastBar=0;t.wins.forEach((w,i)=>{const x=20+w.start*pxs;if(t.bars[i]!==lastBar){lastBar=t.bars[i];sv+=`<line x1="${x-2}" y1="22" x2="${x-2}" y2="${H-28}" class="bl"/><text x="${x}" y="16" class="bn">bar ${lastBar}</text>`}});
 t.wins.forEach((w,i)=>{const n=t.ana.notes[i],x=20+w.start*pxs,wd=Math.max(2,w.slot*pxs),pk=peaks(t.x,t.sr,w.start,w.start+w.slot,Math.max(4,Math.round(wd/2)));
  sv+=`<g class="cseg${CO.sel===i?' sel':''}" data-ai="${i}"><rect x="${x}" y="26" width="${wd}" height="${H-56}" class="hit"/><path d="${wavePath(pk,x,wd-1,cy,A,norm)}" fill="${laneCol(n,CO.lane)}"/>`+
   `<text x="${x+2}" y="${H-12}" class="nn">${esc(t.names[i]||'')}</text>`+(n&&n.flags?n.flags.map((f,k)=>`<circle cx="${x+7+k*14}" cy="${cy-A-6}" r="6" fill="${FLAG[f].c}"/><text x="${x+7+k*14}" y="${cy-A-2}" class="fl">${FLAG[f].l}</text>`).join(''):'')+
   (t.comments[i]?`<text x="${x+wd-10}" y="${cy+A+12}" class="cm">✎</text>`:'')+'</g>'});
 sv+='</svg>';
 const sel=CO.sel!=null?CO.sel:null,sn=sel!=null?t.ana.notes[sel]:null,sr=sel!=null?t.res[sel]:null;
 B.innerHTML=`<div class="cpin"><div class="cotop"><div><p class="eyebrow">Analysis${t.id?'':' · not saved yet'}</p><h2>${esc(t.title||'Take')}</h2><p class="small">${esc(fmtD(t.date))} · ♩ = ${t.bpm} · ${t.role==='teacher'?'teacher’s reference':'student take'}${t.label?' · '+esc(t.label):''}</p></div>
 <div class="bar"><button type="button" data-a="play">▶ Play take</button><button type="button" data-a="stop">■</button>${t.id?'':'<button type="button" class="primary" data-a="save">Save take</button>'}<button type="button" data-a="export">Export file</button>
 <label class="fld"><span>Colour by</span><select data-a="lane">${Object.entries(LANES).map(([k,v])=>`<option value="${k}"${k===CO.lane?' selected':''}>${v}</option>`).join('')}</select></label></div></div>
 ${fbHtml(t)}<details class="conum"><summary>The numbers</summary><p class="cosum">${esc(sumText(t))}</p></details><div class="cokey">${keyHtml(CO.lane)}</div>
 <div class="cowrap">${sv}</div><p class="small">Select a note in the waveform to hear it and comment on it. Measures are a guide from the microphone.</p>
 <div class="cocols"><section><h3>${sel!=null?`Bar ${t.bars[sel]} · ${esc(t.names[sel])}`:'Notes to look at'}</h3>
 ${sel!=null?`<div class="codet">${sn&&!sn.silent?`<p>Loudness ${sn.rel>-.5?'among the loudest':Math.round(-sn.rel)+' dB under the loudest'} · ${esc(SHAPE_N[sn.shape])} · ${esc(ART_N[sn.art])}${sn.H!=null?` · harmonic share ${Math.round(sn.H*100)}%`:''}</p>`:'<p>Not heard.</p>'}
 ${sr?`<p>${sr.st==='ok'?'Right, in tune and in time.':sr.st==='tune'?`Out of tune (${sr.ct>0?'+':''}${sr.ct} c).`:sr.st==='late'||sr.st==='early'?`${sr.st==='late'?'Late':'Early'} (${sr.dt} ms).`:sr.st==='wrong'?'Wrong note.':sr.st==='missed'?'Missed.':esc(sr.st)}</p>`:''}
 ${ann.filter(a=>a.i===sel).map(a=>`<p class="coann"><i style="background:${a.c}"></i>${esc(a.txt)}</p>`).join('')}
 <button type="button" data-a="note">▶ Hear this note</button> <button type="button" data-a="clear">Back to the list</button>
 <label class="fld cocm"><span>Comment (${store.get('sc-role','student')==='teacher'?'teacher':'student'})</span><textarea data-a="cm" rows="3" maxlength="600" placeholder="What to try next time on this note">${esc(t.comments[sel]?t.comments[sel].text:'')}</textarea></label>${t.comments[sel]?`<p class="small">Last edited by the ${esc(t.comments[sel].by)}, ${esc(fmtD(t.comments[sel].d))}</p>`:''}</div>`
 :(ann.length?`<ul class="coanns">${ann.slice(0,60).map(a=>`<li><button type="button" data-go="${a.i}"><i style="background:${a.c}"></i><b>Bar ${t.bars[a.i]} · ${esc(t.names[a.i])}</b> ${esc(a.txt)}</button></li>`).join('')}</ul>`:'<p>Nothing stood out. Listen back, and compare with a reference take.</p>')}
 </section><section><h3>Comments on this take</h3>${Object.keys(t.comments).length?`<ul class="coanns">${Object.entries(t.comments).map(([i,c])=>`<li><button type="button" data-go="${i}"><b>Bar ${t.bars[i]} · ${esc(t.names[i])}</b> ${esc(c.text)} <span class="small">(${esc(c.by)})</span></button></li>`).join('')}</ul>`:'<p class="small">None yet. Select a note to add one.</p>'}
 ${list.length?`<h3>Other saved takes</h3>${takeRows(list.slice(0,6),true)}`:''}</section></div></div>`;
 const w=B.querySelector('.cowrap');if(sel!=null&&w)w.scrollLeft=Math.max(0,20+t.wins[sel].start*pxs-w.clientWidth/3);
}
function takeRows(list,open){return `<ul class="tlist">${list.map(t=>`<li><button type="button" data-open="${t.id}"><b>${esc(t.title||'Take')}</b> <span class="small">${esc(fmtD(t.date))} · ${t.role==='teacher'?'teacher’s reference':'student'}${t.label?' · '+esc(t.label):''}</span></button></li>`).join('')}</ul>`}
$('cpanel').addEventListener('click',async e=>{
 const b=e.target.closest('button,[data-ai]');if(!b)return;const t=CO.take,d=b.dataset;
 if(d.ai!=null){CO.sel=+d.ai;const w=t.wins[CO.sel];playSeg(t,w.start,w.start+w.slot);drawPanel();return}
 if(d.go!=null){CO.sel=+d.go;CP.tab='analysis';drawPanel();return}
 if(d.open){const x=await loadTake(d.open);if(x){CO.take=x;CO.sel=null;CP.tab='analysis';drawPanel();if(x.piece===pieceKey())renderScore()}return}
 if(d.a==='play')playSeg(t,0);else if(d.a==='stop')stopSeg();
 else if(d.a==='note'&&CO.sel!=null){const w=t.wins[CO.sel];playSeg(t,w.start,w.start+w.slot)}
 else if(d.a==='clear'){CO.sel=null;drawPanel()}
 else if(d.a==='save'){await saveTake(t,'');msg('Take saved on this device.');drawPanel()}
 else if(d.a==='export')exportTake(t);
});
$('cpanel').addEventListener('change',async e=>{const d=e.target.dataset;
 if(d.a==='lane'){CO.lane=e.target.value;store.set('sc-lane',CO.lane);syncLaneCtl();drawPanel();if(CO.take&&CO.take.piece===pieceKey())drawLane()}
 if(d.a==='cm'&&CO.sel!=null&&CO.take){const v=e.target.value.trim(),t=CO.take;if(v)t.comments[CO.sel]={text:v,by:store.get('sc-role','student'),d:new Date().toISOString()};else delete t.comments[CO.sel];
  if(t.id)await IDB.put(meta(t));drawPanel()}});
$('pres').addEventListener('click',async e=>{const b=e.target.closest('[data-co]');if(!b)return;if(b.dataset.co==='analysis')openPanel('analysis');else if(CO.take){await saveTake(CO.take,'');b.disabled=true;b.textContent='Saved';msg('Take saved on this device.')}});
/* ---- Coach feedback (Dec 2026): musical feedback from the take's measurements. The rules are CoachFB, in the engine script. ---- */
function fgOf(){ /* each note's fingering, bowing and written timing, kept with the take so its feedback still works when it is reopened */
 const o0=PR.tg.length?PR.tg[0].onset:0;
 return events.map((e,i)=>{const c=sol[i],T=PR.tg[i];if(!c)return null;const pl=c.allOpen?'':posLabel(inst,c).split(' ·')[0];
  return{ms:c.ms.slice(),ss:c.ss.slice(),fs:c.fs.slice(),pos:pl,hi:!!pl&&!/^(Half|1st|Position I$)/.test(pl),sh:!!isShift(i),bow:bows[i]||null,d:T?T.dur:e.d,w:T?T.onset-o0:e.t}})}
const fbTol=()=>{const L=LV[$('plevel').value]||LV.intermediate;return{c:L.c,ms:L.ms}};
function fbCtx(t){const I=INST[t.inst]||inst,same=t.piece===pieceKey(),tol=t.tol||fbTol(),NM=['C','C♯','D','E♭','E','F','F♯','G','G♯','A','B♭','B'];
 const prev=store.get('sc-runs',[]).filter(r=>r.piece===t.piece&&r.d<t.date).pop();
 return{inst:t.inst||I.id,bowed:I.bowed,wind:!!I.wind,strName:s=>I.str[s]||'',nameOf:m=>same?wName(m):NM[((m%12)+12)%12]+(Math.floor(m/12)-1),tolC:tol.c,tolMs:tol.ms,bpm:t.bpm||100,
  prev:prev&&prev.n===t.res.length?{n:prev.n,ok:prev.ok}:null,chord:i=>same&&events[i]?new Set(events[i].ms).size>1:false}}
function fbOf(t){if(!t||!t.res)return null;if(t._fb)return t._fb;try{const f=windFB(t,CoachFB.build(t,fbCtx(t)));Object.defineProperty(t,'_fb',{value:f,enumerable:false,writable:true});return f}catch(e){console.error(e);return null}}
function fbNote(t,i){try{return windFB(t,CoachFB.noteText(t,fbCtx(t),i))}catch(e){return null}}
function fbHtml(t){const F=fbOf(t);if(!F)return '';try{window.__scFBTake={t,c:fbCtx(t)}}catch(_){}const bw=i=>t.bars?t.bars[i]:'',num=window.SCCreate?SCCreate.fbNumOn():false;
 const TOOLN={'ms-open':'Open the Metronome studio','cx-bow':'Open the bow mirror','cx-bowgame':'Play the contact-point game'},GN=window.SCGuides&&SCGuides.names||{};
 const acts=f=>{const b=[];if(f.guide&&GN[f.guide])b.push(`<button type="button" data-guide="${f.guide}">Open the ${esc(GN[f.guide].toLowerCase())} guide</button>`);{const tn=f.tool&&(TOOLN[f.tool]||(window.SCBowMirror&&SCBowMirror.toolName&&SCBowMirror.toolName(f.tool)));if(tn)b.push(`<button type="button" data-fbtool="${esc(f.tool)}">${esc(tn)}</button>`)};return b.length?`<p class="cofbact">${b.join('')}</p>`:''};
 const item=f=>`<li><p class="cofbt"><b>${esc(f.title)}.</b> ${esc(f.heard)}${f.num?` <span class="cofbn">(${esc(f.num)})</span>`:''}</p><p class="small">${esc(f.why)}</p><p><i>Try this:</i> ${esc(f.try)}</p>${acts(f)}${f.is&&f.is.length?`<p class="cofbg">${[...new Set(f.is)].slice(0,4).map(i=>`<button type="button" data-go="${i}">Bar ${esc(bw(i))} · ${esc(t.names[i]||'')}</button>`).join('')}</p>`:''}</li>`;
 return `<section class="cofb${num?' shownum':''}" aria-label="Coach’s feedback"><p class="cofbh">${esc(F.headline)}</p><p class="cofbtog"><label><input type="checkbox" data-fbnum ${num?'checked':''}> Show the measurements</label></p>
 ${F.wins.length?`<h3>What went well</h3><ul class="cofbw">${F.wins.map(w=>`<li>${esc(w)}</li>`).join('')}</ul>`:''}
 ${F.focus.length?`<h3>Work on next</h3><ol class="cofbl">${F.focus.map(item).join('')}</ol>`:''}${window.SCTakePlan&&F.focus.length?'<p class="cofbact"><button type="button" data-fbtool="cx-plan">Make a 10-minute practice plan from this take</button></p>':''}${window.SCShift?SCShift.fbButton(t):''}${window.SCCross&&SCCross.fbButton?SCCross.fbButton(t):''}${window.SCVibrato&&SCVibrato.fbHtml?SCVibrato.fbHtml(t):''}
 ${F.more.length?`<details class="cofbm"><summary>Also noticed (${F.more.length})</summary><ol class="cofbl">${F.more.map(item).join('')}</ol></details>`:''}
 <details class="cofbm"><summary>What the microphone can’t judge</summary><ul>${F.limits.map(l=>`<li>${esc(l)}</li>`).join('')}</ul></details></section>`}
function fbAfterRun(t){const F=fbOf(t);if(!F)return;const f=F.focus[0];
 $('pres').insertAdjacentHTML('beforeend',`<p class="cofin"><b>Coach:</b> ${esc(F.headline.replace(/ The main thing.*$/,''))}${f?` First, <b>${esc(f.title.charAt(0).toLowerCase()+f.title.slice(1))}</b>: ${esc(f.heard)}`:''} The analysis has the full feedback and what to practise.</p>`)}
/* -- files: a take (with its audio) can be exported, and imported on another device -- */
function b64(buf){let s='';const u=new Uint8Array(buf);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)}
function unb64(s){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer}
/* inside Claude the artifact viewer saves files through its downloads capability; elsewhere (GitHub Pages, a local copy) a plain download link */
async function download(name,text,type){
 let dl=null;try{if(window.claude&&window.claude.use)dl=await window.claude.use('downloads')}catch(_){}
 if(dl){try{await dl.save({filename:name,data:text});msg('Saved '+name+'.')}catch(e){msg(e&&e.code==='declined'?'Not saved.':'This file couldn’t be saved here ('+(e&&e.code||'error')+').',e&&e.code!=='declined')}return}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:type||'application/json'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
const fileSafe=s=>String(s||'take').replace(/[^\w\- ]+/g,'').trim().slice(0,40).replace(/ +/g,'-')||'take';
function exportTake(t){download(`${fileSafe(t.title)}-${t.role}-${t.date.slice(0,10)}.sctake.json`,JSON.stringify({kind:'sc-take',v:1,meta:meta(t),pcm:t.x?b64(toI16(t.x).buffer):null}))}
/* -- Takes and compare -- */
const CMP={a:null,b:null};
async function drawTakes(B){
 const list=(await IDB.all().catch(()=>[])).sort((a,b)=>b.date.localeCompare(a.date)),mine=list.filter(t=>t.piece===pieceKey());
 const opt=(sel,want)=>list.filter(t=>!want||t.role===want||true).map(t=>`<option value="${t.id}"${t.id===sel?' selected':''}>${esc((t.title||'Take').slice(0,40))} · ${esc(fmtD(t.date))} · ${t.role==='teacher'?'teacher':'student'}${t.label?' · '+esc(t.label):''}</option>`).join('');
 if(!CMP.a&&mine.length)CMP.a=(mine.find(t=>t.role!=='teacher')||mine[0]).id;if(!CMP.b&&mine.length)CMP.b=(mine.find(t=>t.role==='teacher'&&t.id!==CMP.a)||{}).id||null;
 B.innerHTML=`<div class="cpin"><p class="eyebrow">Recordings</p><h2>Takes and compare</h2>
 <p class="small">Takes are saved in this browser only. Record a teacher’s reference by switching the role to Teacher (Teacher tab) before the marked play-through, or import a reference file the teacher exported.</p>
 <div class="bar">${CO.take&&!CO.take.id?'<button type="button" class="primary" data-t="savecur">Save the latest take</button>':''}<label class="btn" for="coimp">Import a file…</label><input type="file" id="coimp" accept=".json,application/json"></div>
 ${list.length?`<table class="ctab"><thead><tr><th>Take</th><th>Date</th><th>Role</th><th>Right</th><th>Flags</th><th></th></tr></thead><tbody>${list.map(t=>{const c=t.res.filter(r=>r&&r.st==='ok').length,f=t.ana?t.ana.sum.flags:{noisy:0,unsteady:0,thin:0};
  return `<tr><td>${esc(t.title||'Take')}${t.label?'<br><span class="small">'+esc(t.label)+'</span>':''}</td><td>${esc(fmtD(t.date))}</td><td>${t.role==='teacher'?'Teacher':'Student'}</td><td>${c}/${t.res.length}</td><td>${f.noisy+f.unsteady+f.thin}</td>
  <td class="acts"><button type="button" data-open="${t.id}">Analyse</button><button type="button" data-t="role" data-id="${t.id}">${t.role==='teacher'?'Mark as student':'Mark as reference'}</button><button type="button" data-t="exp" data-id="${t.id}">Export</button><button type="button" data-t="del" data-id="${t.id}" aria-label="Delete this take">Delete</button></td></tr>`}).join('')}</tbody></table>`:'<p>No saved takes yet.</p>'}
 <h3>Compare two takes</h3>${list.length>=2?`<div class="bar"><label class="fld"><span>Take A (student)</span><select data-t="ca">${opt(CMP.a)}</select></label><label class="fld"><span>Take B (reference)</span><select data-t="cb"><option value="">Choose…</option>${opt(CMP.b)}</select></label></div><div id="cmpout"></div>`:'<p class="small">Save at least two takes of the same passage to compare them.</p>'}</div>`;
 if(list.length>=2)drawCompare();
}
async function drawCompare(){const box=$('cmpout');if(!box)return;if(!CMP.a||!CMP.b){box.innerHTML='<p class="small">Choose both takes.</p>';return}
 const A=await loadTake(CMP.a),Bt=await loadTake(CMP.b);if(!A||!Bt)return;CMP.A=A;CMP.B=Bt;
 if(A.piece!==Bt.piece)box.innerHTML='<p class="warn">These takes are of different music or settings, so notes can’t be matched one by one. The overall measures still compare.</p>';
 const m=t=>{const S=t.ana?t.ana.sum:null,r=t.res.filter(Boolean),c=s=>r.filter(x=>x.st===s).length,dts=r.filter(x=>x.dt!=null).map(x=>x.dt),sd=dts.length?Math.sqrt(dts.reduce((s,v)=>s+v*v,0)/dts.length):null;
  return[['Notes right',`${c('ok')} / ${t.res.length}`],['In tune (of notes heard)',(()=>{const h=r.filter(x=>x.ct!=null&&x.st!=='wrong');return h.length?Math.round(100*h.filter(x=>x.st!=='tune').length/h.length)+'%':'–'})()],
   ['Timing spread',sd!=null?Math.round(sd)+' ms':'–'],['Loudness range',S&&S.range!=null?S.range.toFixed(1)+' dB':'–'],['Harmonic share (tone clarity)',S&&S.H!=null?Math.round(S.H*100)+'%':'–'],
   ['Upper harmonics (richness)',S&&S.R!=null?S.R.toFixed(1)+' dB':'–'],['Steadiness (wobble)',S&&S.wobble!=null?S.wobble.toFixed(2)+' dB':'–'],
   ['Tone flags',S?`${S.flags.noisy} N · ${S.flags.unsteady} U · ${S.flags.thin} T`:'–'],['Shapes',S?`${S.shape.swell} swell · ${S.shape.fade} fade · ${S.shape.arch} arch · ${S.shape.even} even`:'–'],
   ['Articulation',S?`${S.art.legato} connected · ${S.art.detached} detached · ${S.art.short} short`:'–']]};
 const ma=m(A),mb=m(Bt);let h=`<table class="ctab cmp"><thead><tr><th>Measure</th><th>A · ${esc(A.role==='teacher'?'teacher':'student')} ${esc(fmtD(A.date))} <button type="button" data-t="pa">▶</button></th><th>B · ${esc(Bt.role==='teacher'?'teacher':'student')} ${esc(fmtD(Bt.date))} <button type="button" data-t="pb">▶</button></th></tr></thead><tbody>${ma.map((r,k)=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${mb[k][1]}</td></tr>`).join('')}</tbody></table>`;
 if(A.piece===Bt.piece&&A.ana&&Bt.ana){
  const n=Math.min(A.ana.notes.length,Bt.ana.notes.length),W=Math.max(600,n*26),H=150,y=v=>v==null?null:75-Math.max(-1,Math.min(1,v/12))*55;
  const mid=t=>{const v=t.ana.notes.filter(x=>x&&!x.silent).map(x=>x.rel).sort((a,b)=>a-b);return v.length?v[v.length>>1]:0},ca=mid(A),cb=mid(Bt),lv=(t,x)=>x.rel-(t===A?ca:cb); /* each take against its own typical level, so a louder or softer take overall doesn't swamp the shape */
  const line=(t,c)=>{let p='';t.ana.notes.slice(0,n).forEach((x,i)=>{const yy=x&&!x.silent?y(lv(t,x)):null;if(yy!=null)p+=(p?'L':'M')+(14+i*26)+' '+yy.toFixed(1)});return `<path d="${p}" style="fill:none;stroke:${c};stroke-width:2.5px"/>`};
  h+=`<h4>Dynamic shape note by note (each take against its own typical level; higher = louder)</h4><div class="cowrap"><svg width="${W}" height="${H}" class="cowave">${[12,6,0,-6,-12].map(d=>`<line x1="0" x2="${W}" y1="${y(d)}" y2="${y(d)}" class="bl"/><text x="2" y="${y(d)-2}" class="bn">${d>0?'+':d<0?'−':''}${Math.abs(d)} dB</text>`).join('')}${line(A,'#8c3b2e')}${line(Bt,'#2f6fa7')}</svg></div><div class="cokey"><span><i style="background:#8c3b2e"></i>A</span><span><i style="background:#2f6fa7"></i>B</span></div>`;
  const rows=[];for(let i=0;i<n;i++){const a=A.ana.notes[i],b=Bt.ana.notes[i];if(!a||!b)continue;const diff=[];
   if(!a.silent&&!b.silent){const da=lv(A,a)-lv(Bt,b);if(Math.abs(da)>=5)diff.push(`${da>0?'louder':'softer'} than B, compared with each take’s typical level (${Math.round(Math.abs(da))} dB)`);if(a.shape!==b.shape)diff.push(`shape: ${SHAPE_N[a.shape]} (B: ${SHAPE_N[b.shape]})`);if(a.art!==b.art)diff.push(`${ART_N[a.art]} (B: ${ART_N[b.art]})`);
    const fa=a.flags.filter(f=>!b.flags.includes(f));if(fa.length)diff.push('flag: '+fa.map(f=>FLAG[f].n.toLowerCase()).join(', '))}else if(a.silent!==b.silent)diff.push(a.silent?'not heard in A':'not heard in B');
   if(diff.length)rows.push(`<tr><td>Bar ${A.bars[i]}</td><td>${esc(A.names[i])}</td><td>${esc(diff.join(' · '))}</td><td><button type="button" data-t="pn" data-i="${i}">▶ A then B</button></td></tr>`)}
  h+=`<h4>Where A differs from B</h4>${rows.length?`<table class="ctab"><tbody>${rows.slice(0,80).join('')}</tbody></table>`:'<p class="small">No note differs by much.</p>'}`}
 box.innerHTML=h}
$('cpanel').addEventListener('click',async e=>{const b=e.target.closest('[data-t]');if(!b||b.tagName==='SELECT')return;const d=b.dataset;
 if(d.t==='savecur'&&CO.take){await saveTake(CO.take,'');drawPanel()}
 else if(d.t==='del'){if(confirmDel(b)){await IDB.del(d.id);if(CO.take&&CO.take.id===d.id)CO.take.id=null;drawPanel()}}
 else if(d.t==='role'){const all=await IDB.all(),t=all.find(x=>x.id===d.id);if(t){t.role=t.role==='teacher'?'student':'teacher';await IDB.put(t);drawPanel()}}
 else if(d.t==='exp'){const t=await loadTake(d.id);if(t)exportTake(t)}
 else if(d.t==='pa')playSeg(CMP.A,0);else if(d.t==='pb')playSeg(CMP.B,0);
 else if(d.t==='pn'){const i=+d.i,wa=CMP.A.wins[i],wb=CMP.B.wins[i];const s=playSeg(CMP.A,wa.start,wa.start+wa.slot);if(s)s.onended=()=>playSeg(CMP.B,wb.start,wb.start+wb.slot)}});
/* deleting asks twice on the same button: the first press arms it (no browser dialog) */
function confirmDel(b){if(b.dataset.armed){return true}b.dataset.armed=1;b.textContent='Delete for good?';b.classList.add('warnb');setTimeout(()=>{if(b.isConnected){delete b.dataset.armed;b.textContent='Delete';b.classList.remove('warnb')}},4000);return false}
$('cpanel').addEventListener('change',e=>{const d=e.target.dataset;if(d.t==='ca'){CMP.a=e.target.value;drawCompare()}else if(d.t==='cb'){CMP.b=e.target.value||null;drawCompare()}
 else if(e.target.id==='coimp'){importFile(e.target.files[0]);e.target.value=''}});
async function importFile(f){if(!f)return;let j;try{j=JSON.parse(await f.text())}catch(_){msg('That file couldn’t be read.',true);return}
 if(j.kind==='sc-take'&&j.meta){const t=Object.assign(j.meta,{x:j.pcm?toF32(unb64(j.pcm)):null});t.id=null;await saveTake(t,t.label||'imported');msg('Take imported.');drawPanel();return}
 if(typeof importPractice==='function'&&importPractice(j)){drawPanel();return}
 msg('This isn’t a Strings Coach file.',true)}
/* ---- small hooks other features can listen to ---- */
const HOOKS={};function hook(n,v){(HOOKS[n]||[]).forEach(f=>{try{f(v)}catch(e){console.error(e)}})}function onHook(n,f){(HOOKS[n]=HOOKS[n]||[]).push(f)}
function syncLaneCtl(){const s=$('colane');if(s)s.value=CO.lane}
