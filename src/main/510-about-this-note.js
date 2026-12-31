/* ===================== About this note (creative round 24) =====================
   After a marked take, clicking a note that had a slip (its notehead, its part of the pitch line under the take, or its part of the
   waveform) opens a side panel, never a pop-up: what was heard, what to fix, and a technique or tone tip for that note on this instrument
   (the finger and string, a shift or string crossing before it, the open string that rings along, trumpet low D and C♯, the sax octave
   key…), with the matching technique guide and a practice coach at that spot. Notes that went well open nothing. Previous / Next walk
   the slips. Works from the recorded take (CO.take) or, without a recording, from the marks of the last marked play-through.
   localStorage sc-notehelp {auto}. window.SCNoteHelp. */
(()=>{
const NH$=id=>document.getElementById(id),NHE=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const NHK='sc-notehelp',NS=(()=>{try{return Object.assign({auto:true},JSON.parse(localStorage.getItem(NHK)||'{}'))}catch(_){return{auto:true}}})();
const nsSave=()=>{try{localStorage.setItem(NHK,JSON.stringify({auto:NS.auto}))}catch(_){}};
const NH={i:null,back:null,lite:null,liteKey:null};
const PCN=['C','C♯','D','E♭','E','F','F♯','G','G♯','A','B♭','B'];
const ORD=['','1st','2nd','3rd','4th'];
const fingerW=f=>f===0?'open string':f==='T'?'thumb':(ORD[f]||f)+' finger';
/* the take the notes belong to: the recorded take of this piece, or the marks of the last marked play-through */
function take(){let pk='';try{pk=pieceKey()}catch(_){}
 try{const t=CO.take;if(t&&t.res&&t.piece===pk)return t}catch(_){}
 try{if(PR.worm&&PR.res&&PR.res.some(Boolean)){const key=pk+'|'+PR.res.length+'|'+PR.res.filter(Boolean).length;if(NH.lite&&NH.liteKey===key&&NH.lite.res.length===PR.res.length)return NH.lite;
   NH.lite={inst:inst.id,piece:pk,title:pieceName(),bpm:+$('bpm').value||100,tol:fbTol(),date:'',res:PR.res.map(r=>r?{st:r.st,ct:r.ct==null?null:Math.round(r.ct),dt:r.dt==null?null:Math.round(r.dt),heard:r.heard==null?null:r.heard}:null),
    fg:fgOf(),ana:null,names:events.map((_,i)=>nName(i)),bars:events.map((_,i)=>barOf(i))};NH.liteKey=key;return NH.lite}}catch(_){}
 return null}
const famOf=t=>{const I=(typeof INST!=='undefined'&&INST[t.inst])||inst;return I.wind?'wind':I.bowed?'bowed':'plucked'};
const instOf=t=>(typeof INST!=='undefined'&&INST[t.inst])||inst;
const SLIP=['tune','late','early','wrong','missed'];
function toneFlags(t,i){const n=t.ana&&t.ana.notes&&t.ana.notes[i];return n&&!n.silent&&Array.isArray(n.flags)?n.flags.filter(f=>f==='noisy'||f==='unsteady'||f==='thin'):[]}
function flagged(t,i){const r=t&&t.res&&t.res[i];return!!(r&&SLIP.includes(r.st))||toneFlags(t,i).length>0}
function slips(t){const out=[];if(!t||!t.res)return out;for(let i=0;i<t.res.length;i++)if(flagged(t,i))out.push(i);return out}
/* ---- the words for one note ---- */
function where(t,i){const f=t.fg&&t.fg[i],I=instOf(t);if(!f||!f.ms||f.ms.length!==1||I.wind||!f.fs)return'';const s=I.str[f.ss[0]]||'';return f.fs[0]===0?`open ${s} string`:`${fingerW(f.fs[0])}, ${s} string${I.id==='guitar'&&f.fs[0]!==0?`, fret ${f.ms[0]-I.open[f.ss[0]]}`:''}`}
function noteName(t,i){try{if(t.piece===pieceKey()&&events[i])return nName(i)}catch(_){}return t.names&&t.names[i]||''}
function ringsWith(t,i){const f=t.fg&&t.fg[i],I=instOf(t);if(!f||!f.ms||f.ms.length!==1||I.wind||!I.bowed||f.fs[0]===0)return null;const pc=((f.ms[0]%12)+12)%12;
 const k=I.open.findIndex((m,s)=>((m%12)+12)%12===pc&&s!==f.ss[0]);return k<0?null:I.str[k]}
function issues(t,i){const r=t.res[i],fam=famOf(t),I=instOf(t),f=t.fg&&t.fg[i],p=t.fg&&t.fg[i-1],out=[];let txt=null;
 const bar=t.bars&&t.bars[i]||null,sh=!!(f&&f.sh),cross=!!(f&&p&&f.ss&&p.ss&&f.ss.length===1&&p.ss.length===1&&f.ss[0]!==p.ss[0]),sN=s=>I.str[s]||'';
 if(r&&SLIP.includes(r.st)){try{txt=fbNote(t,i)}catch(_){}}
 if(r&&r.st==='tune'){const up=r.ct>0,tips=[];
  if(fam==='bowed'){if(f&&f.fs&&f.fs[0]===0)tips.push(`An open string can’t be moved by a finger: tune the ${sN(f.ss[0])} string with the tuner${up?', and check the bow isn’t pressing so hard that it pushes the pitch up':''}.`);
   else{if(!txt)tips.push(`Let the ${f&&f.fs?fingerW(f.fs[0]):'finger'} land a hair ${up?'nearer the scroll':'nearer the bridge'}.`);
    if(sh)tips.push('This note comes straight after a shift: slide the guide finger the whole way, check where it arrived, then put the new finger down.');
    const ring=ringsWith(t,i);if(ring)tips.push(`When it’s in tune the open ${ring} string rings along with it: listen for that.`);
    if(!sh&&!ring)tips.push('Play it slowly against the drone, move the finger until the sound settles, then play the notes either side of it.')}}
  else if(fam==='plucked')tips.push(up?'Press just behind the fret with only as much weight as the note needs: pressing hard or pushing the string sideways pulls it sharp.':'Frets fix the pitch, so a flat note usually means the string itself is flat: check it with the tuner.');
  else if(I.id==='trumpet'){const w=f&&f.ms&&f.ms.length===1?f.ms[0]+(I.tr||0):null;
   if(up&&(w===62||w===61))tips.push(`Low ${w===62?'D':'C♯'} uses valves 1 and 3${w===61?' and 2':''} and sits sharp on every trumpet: push the third-valve slide out for it.`);
   tips.push(up?'Relax the lips a little and blow warmer, slower air.':'Keep the air moving fast and supported from the body, and hear the note in your head before you play it.')}
  else tips.push(up?'Loosen the lower lip a little and let the air be warm and slow: biting pushes the pitch up.':'Firm the corners of the mouth and support the air from the body; don’t let the jaw drop.');
  out.push({k:'tune',head:up?'Sharp':'Flat',txt,tips,guide:'intonation',guide2:sh&&fam!=='wind'?'shifting':null,tool:'tune',sh:sh&&fam!=='wind'})}
 else if(r&&(r.st==='late'||r.st==='early')){const tips=[];
  if(r.st==='late'){if(sh&&fam!=='wind')tips.push('Start the shift a little earlier, taking the time from the end of the note before, not from this one.');
   if(cross&&fam==='bowed')tips.push(`It needs a string crossing from the ${sN(p.ss[0])} string: move the arm level towards the ${sN(f.ss[0])} string during the note before, so the bow arrives on time.`);
   else if(cross&&fam==='plucked')tips.push(`Get the plucking finger over the ${sN(f.ss[0])} string during the note before.`);
   if(fam==='wind')tips.push('Get the fingers down a moment before the beat, then let the tongue start the note on it.');
   if(!tips.length)tips.push(fam==='plucked'?'Put the fretting finger down first, then pluck on the beat.':'Have the finger ready during the note before, so this one starts on the beat.')}
  else tips.push('Give the note before its full length: count the small beats (1 and 2 and) through it.');
  out.push({k:'time',head:r.st==='late'?'Late':'Early',txt,tips,guide:null,tool:'rhythm',sh:sh&&fam!=='wind'})}
 else if(r&&r.st==='wrong'){const tips=[],d=r.heard!=null&&f&&f.ms&&f.ms.length===1?r.heard-f.ms[0]:null,ad=d==null?null:Math.abs(d);
  if(fam==='wind'){if(I.id==='altosax'&&d===12)tips.push('It came out an octave high: check the octave key is off for this note and relax the air.');
   else if(I.id==='altosax'&&d===-12)tips.push('It came out an octave low: press the octave key with the left thumb.');
   else if(I.id==='trumpet'&&ad!=null&&ad>=3&&ad<=12)tips.push(`That’s the same valves landing on a ${d>0?'higher':'lower'} note: hear this note in your head first, then aim with ${d>0?'slower':'faster'} air.`);
   else tips.push('Check the fingering on the chart in the note card.')}
  else{if(ad!=null&&ad<=2)tips.push(`Check the key signature and any sharps, flats or naturals earlier in the bar, then place the finger ${d>0?'a little lower':'a little higher'}.`);
   else if(ad===12)tips.push('An octave away: check which string and position the note is on.');
   const w=where(t,i);if(w)tips.push(`The coach fingers it ${w}.`)}
  out.push({k:'wrong',head:'A different note',txt,tips,guide:fam==='wind'?'hands':'intonation',tool:null})}
 else if(r&&r.st==='missed'){out.push({k:'missed',head:'Not heard',txt,tips:[fam==='bowed'?'Keep the bow moving into this note, so it sounds before the next one.':fam==='wind'?'Keep the air going through this note: don’t let it stop early.':'Pluck firmly and keep the finger down until the note has sounded.','If you did play it, check the microphone can hear you clearly.'],guide:null,tool:null})}
 toneFlags(t,i).forEach(k=>{const T={
   noisy:{head:'Noisy start',txt:fam==='wind'?'The start had a burst or crack before the note settled.':fam==='bowed'?'The first moment was scratchy, or the note took a while to speak.':'There was a buzz or click at the start.',
    tip:fam==='bowed'?'Set the bow on the string with a little weight first, then move it: weight first, speed after.':fam==='wind'?'Start with a soft “doo”, with the air already moving behind the tongue.':'Put the fretting finger right behind the fret before you pluck, and pluck through the string.',
    guide:fam==='plucked'?'left-hand':'articulation',tool:fam==='bowed'?'bm:bow':fam==='wind'?'cx-ltc':null},
   unsteady:{head:'Unsteady sound',txt:'The loudness wavered through the note.',
    tip:fam==='bowed'?'Keep the bow speed even through the note: plan how much bow it needs before you start.':fam==='wind'?'Keep the air steady from the body; don’t let it sag towards the end.':'Keep the fretting pressure steady while the note rings.',
    guide:fam==='wind'?'breathing':fam==='plucked'?'left-hand':'tone',tool:fam==='bowed'?'bm:dist:even':fam==='wind'?'cx-ltc':null},
   thin:{head:'Thin sound',txt:'Fewer overtones than your other notes: a light, surface sound.',
    tip:fam==='bowed'?'Sink a little more weight into the string, or bow a little nearer the bridge.':fam==='wind'?'Open the throat and blow a fuller column of air.':'Pluck a little firmer, nearer the middle of the string for a rounder sound.',
    guide:fam==='wind'?'embouchure':'tone',tool:fam==='bowed'?'bm:contact':fam==='wind'?'cx-ltc':null}}[k];
  out.push({k,head:T.head,txt:T.txt,tips:[T.tip],guide:T.guide,tool:T.tool})});
 return out}
/* ---- practice buttons ---- */
const GN={intonation:'Intonation guide',shifting:'Shifting guide',tone:'Tone guide',articulation:'Articulation guide',breathing:'Breathing guide',embouchure:'Mouth shape guide',hands:'Hand position guide','left-hand':'Left hand guide'};
const TN={'bm:bow':'Straight bow mirror','bm:dist:even':'Even bow speed drill','bm:contact':'Contact point game','cx-ltc':'Long-tone coach'};
function degreeOf(t,i){const old=window.__scFBTake;try{const f=t.fg[i];if(!f||!f.ms||f.ms.length!==1)return'scale';window.__scFBTake={t,c:fbCtx(t)};SCTuneKey._t.load();const K=SCTuneKey._t.Q.key;
 if(!K)return'scale';const iv=((f.ms[0]-K.pc)%12+12)%12;for(let n=1;n<=7;n++)if(SCTuneKey.degIv(n)===iv)return n;return'scale'}catch(_){return'scale'}finally{window.__scFBTake=old}}
function practise(kind,i){const t=take();if(!t)return;const bar=t.bars&&t.bars[i];
 if(kind==='rhythm'&&window.SCRhythm&&bar){window.__scFBTake={t,c:fbCtx(t)};SCRhythm.openBars(bar,bar)}
 else if(kind==='tune'&&window.SCTuneKey){const n=degreeOf(t,i),r=t.res[i];window.__scFBTake={t,c:fbCtx(t)};SCTuneKey.openDegree(n,`${noteName(t,i)||'This note'} came out ${r&&r.ct>0?'sharp':'flat'} in your take${t.bars&&t.bars[i]?` (bar ${t.bars[i]})`:''}. Hold it against the drone until it rings.`)}}
/* ---- drawing ---- */
function draw(){const B=NH$('nhbody'),Pn=NH$('nhpanel');if(!B||Pn.hidden)return;const t=take(),i=NH.i;
 if(!t||i==null||!t.res||i>=t.res.length){B.innerHTML='<p class="jmlead">Play a Marked play-through. Afterwards, click a note that came out red, orange or flagged (its notehead, its part of the line under the music, or the waveform) to see what to fix.</p>';return}
 const L=slips(t),k=L.indexOf(i),bar=t.bars&&t.bars[i],nm=noteName(t,i),w=where(t,i),I=issues(t,i),fam=famOf(t);
 const prev=L.filter(j=>j<i).pop(),next=L.find(j=>j>i);
 const hasAudio=!!(t.x&&t.wins&&t.wins[i]);
 let h=`<p class="nhwhere"><b>${bar?`Bar ${bar}`:'This note'}${nm?` · ${NHE(nm)}`:''}</b>${w?`<span class="small"> · ${NHE(w)}</span>`:''}</p>`;
 if(!I.length)h+=`<p class="nhok">✓ This note went well${t.res[i]&&t.res[i].st==='ok'?': in tune and on time':''}.</p>`;
 I.forEach(x=>{h+=`<section class="nhis nh-${x.k}"><h3>${NHE(x.head)}</h3>${x.txt?`<p class="nhtxt">${NHE(x.txt)}</p>`:''}
  <p class="nhtry"><b>Try this:</b> ${x.tips.map(NHE).join(' ')}</p>
  <div class="nhact">${x.sh&&window.SCShift?'<button type="button" data-nh="sh">Practise this shift</button>':''}${x.tool==='rhythm'&&bar&&window.SCRhythm?`<button type="button" data-nh="rh">Practise bar ${bar} with the rhythm coach</button>`:''}${x.tool==='tune'&&window.SCTuneKey&&fam!=='plucked'?'<button type="button" data-nh="tq">Tune it against a drone</button>':''}${x.tool&&TN[x.tool]&&(x.tool!=='cx-ltc'||window.SCLongTone)?`<button type="button" data-fbtool="${x.tool}">${TN[x.tool]}</button>`:''}${x.guide?`<button type="button" data-guide="${x.guide}">${GN[x.guide]||'Technique guide'}</button>`:''}${x.guide2?`<button type="button" data-guide="${x.guide2}">${GN[x.guide2]}</button>`:''}</div></section>`});
 h+=`<div class="nhnav">${hasAudio?'<button type="button" data-nh="hear">Hear what you played</button>':''}<button type="button" data-nh="prev"${prev==null?' disabled':''}>◀ Previous slip</button><button type="button" data-nh="next"${next==null?' disabled':''}>Next slip ▶</button></div>
 <p class="small">${L.length?`${k>=0?`Slip ${k+1} of ${L.length}`:`${L.length} ${L.length===1?'note':'notes'} with a slip`} in this take.`:'No slips in this take.'} A guide from the microphone, not a mark: listen back to check.</p>
 <label class="small nhauto"><input type="checkbox" data-nh="auto"${NS.auto?' checked':''}> Open this when I click a note with a slip</label>`;
 B.innerHTML=h}
document.head.insertAdjacentHTML('beforeend',`<style id="nhstyle">#nhpanel{z-index:58}#nhpanel button{min-height:40px}.nhwhere{font:15px/1.4 Inter,system-ui,sans-serif;margin:4px 0 8px}.nhok{color:#1f7a3d;font-weight:600}
.nhis{border:1px solid var(--line);border-left:5px solid #b2362a;border-radius:12px;padding:6px 12px;margin:8px 0;background:var(--card)}.nhis h3{margin:4px 0;font:650 15px/1.3 Inter,system-ui,sans-serif}.nhis p{margin:4px 0}
.nh-time{border-left-color:#b46a12}.nh-noisy{border-left-color:#b46a12}.nh-unsteady{border-left-color:#8a4fa0}.nh-thin{border-left-color:#2f6fa7}.nhtry{font:600 15px/1.4 Inter,system-ui,sans-serif}
.nhact,.nhnav{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.nhauto{display:flex;gap:8px;align-items:center;margin-top:6px}</style>`);
document.body.insertAdjacentHTML('beforeend',`<aside class="cpanel" id="nhpanel" hidden aria-label="About this note"><div class="cphead"><h2 style="margin:0">About this note</h2><button type="button" id="nhX" aria-label="Close about this note">✕</button></div><div class="cpin" id="nhbody" aria-live="polite"></div></aside>`);
function open(i){const Pn=NH$('nhpanel');if(Pn.hidden)NH.back=document.activeElement;if(i!=null)NH.i=i;else if(NH.i==null){const t=take();let c=null;try{c=cur}catch(_){}NH.i=t&&c!=null&&flagged(t,c)?c:(t?slips(t)[0]:null);if(NH.i==null&&c!=null)NH.i=c}
 const was=Pn.hidden;Pn.hidden=false;draw();if(was)NH$('nhX').focus()}
function close(){NH$('nhpanel').hidden=true;const b=NH.back;NH.back=null;if(b&&b.isConnected&&b.focus)b.focus()}
function go(j){if(j==null)return;try{stop();setCur(j,true)}catch(_){}NH.i=j;draw()}
NH$('nhX').addEventListener('click',close);
NH$('nhpanel').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}});
NH$('nhpanel').addEventListener('click',e=>{const b=e.target.closest('[data-nh]');if(!b||b.disabled)return;const a=b.dataset.nh,t=take(),L=slips(t);
 if(a==='prev')go(L.filter(j=>j<NH.i).pop());else if(a==='next')go(L.find(j=>j>NH.i));
 else if(a==='sh'){try{SCShift.openAt(NH.i)}catch(_){}}
 else if(a==='rh')practise('rhythm',NH.i);else if(a==='tq')practise('tune',NH.i);
 else if(a==='hear'&&t&&t.x&&t.wins&&t.wins[NH.i]){const w=t.wins[NH.i];try{playSeg(t,Math.max(0,w.start-.05),w.start+w.slot+.05)}catch(_){}}});
NH$('nhpanel').addEventListener('change',e=>{if(e.target.dataset.nh==='auto'){NS.auto=e.target.checked;nsSave()}});
/* which note a click under the music is about: its part of the pitch line or the waveform */
function noteAt(x,y){if(typeof SCG==='undefined'||!SCG||!SCG.rows)return null;let wave=0;try{wave=waveH()}catch(_){}
 for(const r in SCG.rows){const R=SCG.rows[r],b=SCG.base(+r);if(x<R.x0||x>R.x1||y<b-22||y>b+(wave?78:22))continue;let best=null;
  for(let i=0;i<events.length;i++)if(SCG.row[i]===+r&&SCG.x[i]!=null&&SCG.x[i]<=x+2&&(best==null||SCG.x[i]>=SCG.x[best]))best=i;if(best!=null)return best}
 return null}
function hit(e){try{const svg=SCG&&SCG.svg;if(!svg||!svg.getScreenCTM)return null;const m=svg.getScreenCTM();if(!m)return null;const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(m.inverse());return noteAt(q.x,q.y)}catch(_){return null}}
const sc=NH$('score');if(sc)sc.addEventListener('click',e=>{try{if(NH$('fingPop')&&!NH$('fingPop').hidden)return}catch(_){}
 const t=take();if(!t)return;let i=null;const g=e.target.closest('g[id^="vf-e"]');
 if(g)i=+g.id.slice(4).split('_')[0];else{const p=e.target.closest('[data-note]');if(p)i=+p.dataset.note;else{i=hit(e);if(i!=null){try{stop();setCur(i,true)}catch(_){}}}}
 if(i==null||!Number.isFinite(i))return;const Pn=NH$('nhpanel');
 if(flagged(t,i)){if(NS.auto||!Pn.hidden)open(i)}else if(!Pn.hidden){NH.i=i;draw()}});
document.addEventListener('sc-take-built',()=>{NH.lite=null;setTimeout(()=>{if(!NH$('nhpanel').hidden){const t=take();if(t&&NH.i!=null&&NH.i>=t.res.length)NH.i=null;draw()}},0)});
const menu=o=>(window.SCMenuQueue=window.SCMenuQueue||[]).push(['add',o]);
menu({menu:'Tools',id:'cx-note',label:'About this note: what to fix and a tip…',run:()=>open(),group:'Practice tools',order:61,keywords:'note slip mistake wrong sharp flat late early tip why feedback this note what to fix'});
window.SCNoteHelp={open,close,_t:{NH,NS,take,flagged,slips,issues,noteAt,draw,degreeOf}};
})();
/* ---- end about this note ---- */
