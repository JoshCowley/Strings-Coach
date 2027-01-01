/* ---------- Fingering choices ----------
   For the current note or chord: every playable way to finger it, best first by the app's own cost. Choosing one pins it,
   and the rest of the piece is re-fingered around it. Saved on this computer for this piece, instrument and part. */
const fixKey=()=>'sc-fix|'+inst.id+'|'+(song&&song.title||'')+'|'+($('part').value||0)+'|'+$('oct').value+'|'+$('line').value;
const fixes=()=>store.get(fixKey(),{});
function fingLabel(c){return c.ms.map((m,k)=>{const f=c.fs[k];return (f===0?'open':f==='T'?'thumb':'finger '+f)+' · '+inst.str[c.ss[k]]+' string'}).join(' + ')}
/* a fingering built by hand in the editor: the hand frame is the instrument's usual one for that finger, moved so the
   finger lands where it was asked to (so a 4th finger on D♯ in first position, or a low 1 on the next string, both work) */
function customCand(ms,ss,fs){
 const k=ms.length,os=ms.map((m,i)=>m-inst.open[ss[i]]);
 if(os.some(o=>o<0||o>inst.maxOff))return null;
 if(fs.some((f,i)=>(f===0)!==(os[i]===0)))return null;
 const allOpen=os.every(o=>o===0),j=fs.findIndex(f=>f!==0);
 let fr;
 if(allOpen)fr=Object.assign({},inst.frames[0],{p:1,v:'custom',c:0});
 else{const f0=fs[j],o0=os[j];let best=null,bd=1e9;
  for(const t of inst.frames){if(t.f[f0]==null)continue;if((f0==='T')!==(t.kind==='thumb'))continue;const d=Math.abs(t.p+t.f[f0]-o0);if(d<bd){bd=d;best=t}}
  if(!best)best=inst.frames.find(t=>t.f[f0]!=null)||inst.frames[0];
  const p=o0-(best.f[f0]||0),f=Object.assign({},best.f);fs.forEach((x,i)=>{if(x!==0)f[x]=os[i]-p});
  fr=Object.assign({},best,{p,f,v:'custom',c:0})}
 return{fr,ss:ss.slice(),os,fs:fs.slice(),allOpen,c:0,k,ms:ms.slice()};
}
function applyFixes(){const F=fixes();events.forEach((e,i)=>{e.fix=null;e.fixc=null;const x=F[i];if(!x)return;
 if(typeof x==='string')e.fix=x;else{const ms=[...new Set(e.ms)].sort((a,b)=>b-a);if(x.ms&&x.ms.join()===ms.join())e.fixc=customCand(ms,x.ss,x.fs)}});stepFix()}
function stepFix(){try{const ps=PATH&&PATH.step,L=ps&&PATHS[inst.id]&&PATHS[inst.id][ps.g],st=L&&L[ps.i];
 if(!st||!st.fx||!st.seq||events.length!==st.seq.length||events.some((e,i)=>e.ms.length!==1||e.ms[0]!==st.seq[i][0]))return;
 events.forEach((e,i)=>{if(!e.fix&&!e.fixc&&st.fx[i])e.fix=st.fx[i]})}catch(_){}}
/* the editor: for the current note or chord, choose the string and the finger for each note; ◀ ▶ step through the piece */
const ED={ss:[],fs:[]};
function fingOpen(o){const p=$('fingPop');if(!o||inst.wind){p.hidden=true;$('fingBtn').setAttribute('aria-expanded','false');if(o&&inst.wind)msg('Sax and trumpet fingerings come from the chart in the note card, so there is nothing to edit.');return}
 const e=events[cur];if(!e)return;
 const ms=[...new Set(e.ms)].sort((a,b)=>b-a),c=sol[cur];
 ED.ms=ms;ED.ss=ms.map((m,i)=>{const k=c?c.ms.indexOf(m):-1;return k>=0?c.ss[k]:inst.open.findIndex(op=>m-op>=0&&m-op<=inst.maxOff)});
 ED.fs=ms.map((m,i)=>{const k=c?c.ms.indexOf(m):-1;return k>=0?c.fs[k]:'1'});
 drawEditor();p.hidden=false;$('fingBtn').setAttribute('aria-expanded','true');const f=p.querySelector('button');if(f)f.focus();
}
function drawEditor(){
 const p=$('fingPop'),e=events[cur],F=fixes(),fingers=['0','1','2','3','4'].concat(inst.id==='cello'||inst.id==='bass'?['T']:[]);
 const seen=new Set(),sug=cands(inst,ED.ms).sort((a,b)=>a.c-b.c).filter(c=>{const k=fkey(c);if(seen.has(k))return false;seen.add(k);return true}).slice(0,5);
 const rows=ED.ms.map((m,i)=>{
  const strs=inst.open.map((op,s)=>({s,o:m-op})).filter(x=>x.o>=0&&x.o<=inst.maxOff);
  return `<div class="erow"><div class="enote">${esc(wName(m))}</div>
   <div class="eopt" role="group" aria-label="String for ${esc(wName(m))}">${strs.map(x=>`<button type="button" data-es="${i}:${x.s}" aria-pressed="${ED.ss[i]===x.s}">${esc(inst.str[x.s])}</button>`).join('')}</div>
   <div class="eopt" role="group" aria-label="Finger for ${esc(wName(m))}">${fingers.map(f=>{const o=m-inst.open[ED.ss[i]],dis=(f==='0')!==(o===0);return `<button type="button" class="fb" data-ef="${i}:${f}" aria-pressed="${String(ED.fs[i])===f}" ${dis?'disabled':''}><i class="badge b${f}">${f}</i></button>`}).join('')}</div></div>`}).join('');
 const cc=customCand(ED.ms,ED.ss,ED.fs.map(f=>f==='0'?0:f));
 p.innerHTML=`<div class="ehead"><button type="button" data-enav="-1" aria-label="Previous note">◀</button><h4>${esc(e.ns.map(n=>wName(n.m)).join(' + '))}${F[cur]?' <span class="tag">edited</span>':''}</h4><button type="button" data-enav="1" aria-label="Next note">▶</button><button type="button" data-eclose aria-label="Close editor">✕</button></div>
 ${rows}<p class="small">${cc?esc(posLabel(inst,cc)):'That finger can’t play this note on that string.'}</p>
 <div class="eact"><button type="button" class="primary" data-eapply ${cc?'':'disabled'}>Use this fingering</button><button type="button" data-eauto ${F[cur]?'':'disabled'}>Back to automatic</button></div>
 <details class="esug"><summary>Suggestions</summary>${sug.map(c=>`<button type="button" data-fk="${esc(fkey(c))}"><i class="badge b${c.fs[0]===0?'0':c.fs[0]}">${c.fs[0]===0?'0':c.fs[0]}</i>${esc(fingLabel(c))}<span class="sub">${esc(posLabel(inst,c))}</span></button>`).join('')}</details>`;
}
function saveFix(v){const F=fixes(),i=cur;if(v)F[i]=v;else delete F[i];store.set(fixKey(),F);
 applyFixes();sol=solve(inst,events);if(inst.bowed){bowPlan=planBow()}renderScore();setCur(i,true);fingOpen(true)}
$('fingBtn').addEventListener('click',()=>fingOpen($('fingPop').hidden));
$('fingPop').addEventListener('click',ev=>{const t=ev.target.closest('button');if(!t||t.disabled)return;const d=t.dataset;
 if(d.es){const [i,s]=d.es.split(':').map(Number);ED.ss[i]=s;const o=ED.ms[i]-inst.open[s];if(o===0)ED.fs[i]='0';else if(ED.fs[i]==='0'||ED.fs[i]===0)ED.fs[i]='1';drawEditor()}
 else if(d.ef){const [i,f]=d.ef.split(':');ED.fs[+i]=f;drawEditor()}
 else if(d.enav){const k=cur+(+d.enav);if(k>=0&&k<events.length){stop();setCur(k);fingOpen(true)}}
 else if(d.eclose!=null)fingOpen(false);
 else if(d.eapply!=null){saveFix({ms:ED.ms,ss:ED.ss,fs:ED.fs.map(f=>f==='0'?0:f)});msg('Fingering changed: the rest of the piece follows on from it.')}
 else if(d.eauto!=null){saveFix(null);msg('Back to the app’s fingering for this note.')}
 else if(d.fk!=null){saveFix(d.fk)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('fingPop').hidden)fingOpen(false)});
document.addEventListener('click',e=>{if(!$('fingPop').hidden&&document.contains(e.target)&&!e.target.closest('.fgw')&&!e.target.closest('#score'))fingOpen(false)});
$('score').addEventListener('click',()=>{if(!$('fingPop').hidden)setTimeout(()=>fingOpen(true),0)}); /* with the editor open, clicking a note edits that note */
/* fold / unfold the note card and the instructions box (remembered on this computer) */
for(const id of ['now','pres']){const el=$(id),k='sc-col-'+id;el.tabIndex=0;
 const set=c=>{el.classList.toggle('col',c);el.setAttribute('aria-expanded',String(!c));el.title=c?'Show more':'Fold to one line'};set(!!store.get(k,false));
 const tog=()=>{const c=!el.classList.contains('col');set(c);store.set(k,c)};
 el.addEventListener('click',e=>{if(e.target.closest('button,a,input,select,label'))return;tog()});
 el.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target===el){e.preventDefault();tog()}})}
/* the Menu panel on the left */
function menuOpen(o){$('side').hidden=!o;$('menuBtn').setAttribute('aria-expanded',String(o));if(o)$('menuX').focus();else $('menuBtn').focus();if(!drawer.hidden)placeDrawer()}
$('menuBtn').addEventListener('click',()=>menuOpen($('side').hidden));$('menuX').addEventListener('click',()=>menuOpen(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('side').hidden&&drawer.hidden)menuOpen(false)});
/* drawer and quick tuner */
const drawer=$('drawer');
function placeDrawer(){const sd=$('side'),r=sd.hidden?{right:0}:sd.getBoundingClientRect(),left=Math.min(r.right+8,innerWidth-340),top=8;
 drawer.style.top=top+'px';drawer.style.left='8px';drawer.style.width=Math.min(560,innerWidth-16)+'px';drawer.style.maxHeight=(innerHeight-top-12)+'px'}
addEventListener('resize',()=>{if(!drawer.hidden)placeDrawer()});
function setDrawer(o){if(o&&!$('side').hidden){$('side').hidden=true;$('menuBtn').setAttribute('aria-expanded','false')} /* Open replaces the menu panel, so it is never hidden behind it */
 if(o)placeDrawer();drawer.hidden=!o;$('learnBtn').setAttribute('aria-expanded',o);$('learnBtn').textContent=o?'Open ▴':'Open ▾';if(o){drawPath();$('drawerX').focus()}}
$('learnBtn').addEventListener('click',()=>setDrawer(drawer.hidden));$('drawerX').addEventListener('click',()=>{setDrawer(false);$('learnBtn').focus()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!drawer.hidden)setDrawer(false);document.querySelectorAll('details.menu[open]').forEach(d=>d.open=false)}});
document.addEventListener('click',e=>{document.querySelectorAll('details.menu[open]').forEach(d=>{if(!d.contains(e.target))d.open=false})});
$('tunerBtn').addEventListener('click',()=>{const on=$('pmode').value==='tuner';$('pmode').value=on?'watch':'tuner';$('pmode').dispatchEvent(new Event('change'));$('tunerBtn').setAttribute('aria-pressed',!on)});
$('pstart').addEventListener('click',()=>setTimeout(()=>presFade(PR.running),0));$('pstart').addEventListener('click',()=>PR.running?prStop():prStart());
$('pmode').addEventListener('change',()=>{if(PR.running)prStop(true);PR.liveM=null;if(liveOv){liveOv=null;setCur(cur,true)}
 const m=$('pmode').value;$('pstart').disabled=m==='watch'||m==='live'||m==='tuner';syncPlay();$('refs').hidden=m!=='tuner';if(m==='tuner')refRow();
 prMsg({watch:'Watch the fingering and listen. Nothing is marked.',live:'Play any note: the board, hand and tuner follow you.',tuner:'Play an open string. The tuner names the nearest string and says whether to tune up or down. The reference buttons play each string’s pitch.',wait:'Press <b>Start</b>. The music waits until you play each note.',mark:'Press <b>Start</b>: after a count-in the music plays in time and every note is marked.'}[m]);
 if((m==='live'||m==='tuner')&&!PR.on)micOn();});
$('pgate').addEventListener('change',()=>{if(PR.on)engineSetup()});
$('sload').addEventListener('click',()=>setTimeout(learnDone,0));$('sload').addEventListener('click',()=>{PATH.step=null;makeScale()});
$('pres').addEventListener('click',ev=>{const b=ev.target.closest('[data-go]');if(b){stop();setCur(+b.dataset.go)}});
$('pstart').disabled=true;drawPath();

