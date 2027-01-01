/* ===================== Motif lab challenges (creative round 13) =====================
   In the Jam room's Motif lab, section 4 (Your turn): a challenge run of five asks at three levels (Starter, Explorer, Composer), each a way
   of developing the motif in musical words. The student answers on their instrument (the lab's own microphone capture) or types the notes.
   The lab's classify() names what they did; this block decides whether it meets the ask and adds a closer look: the variation the coach
   expected from the student's first note, compared note by note, with the first different note named and the reason in musical words.
   localStorage sc-mchal {best:{1,2,3}} only. window.SCMChal. Hooks: checkAnswer calls onAnswer, dMotif draws html('ask') and html('look'). */
(()=>{ /* its own function scope: in a plain block, function declarations also land on window (sloppy mode), and overwrote page functions such as spell and micOn */
const MC$=id=>document.getElementById(id),MCE=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const MCK='sc-mchal';const MS=(()=>{try{const o=JSON.parse(localStorage.getItem(MCK)||'{}');return{best:Object.assign({},o&&o.best)}}catch(_){return{best:{}}}})();
const mcSave=()=>{try{localStorage.setItem(MCK,JSON.stringify({best:MS.best}))}catch(_){}};
const MJ=()=>window.SCJam&&SCJam._t;
const has=(c,...ids)=>!!c&&c.labels.some(l=>ids.includes(l.id));
const LV=[[1,'Starter'],[2,'Explorer'],[3,'Composer']];
/* pitch maps: P motif notes, b the answer's first scale degree; each returns the expected notes (null for a free one) */
const SH='shift',INV='inv',REV='rev',RI='ri';
const CH=[
 {id:'repeat',lv:1,t:'Echo it: play the motif again, exactly the same.',w:['Repetition','Playing an idea again unchanged, so the listener remembers it.'],need:c=>has(c,'repeat'),map:'same'},
 {id:'seq',lv:1,t:'Sequence: play the same shape and rhythm, starting on a different note of the scale.',w:['Sequence','The same idea repeated straight away at a higher or lower pitch.'],need:c=>has(c,'step','real'),map:SH},
 {id:'head',lv:1,t:'Fragment: play just the first two or three notes.',w:['Fragment','A small piece of a motif, used on its own.'],need:c=>has(c,'head'),map:SH,part:'head'},
 {id:'aug',lv:1,t:'Slow motion: the same notes, every one twice as long.',w:['Augmentation','Every note value doubled: the same tune, stretched out.'],need:c=>has(c,'augment'),map:SH,dur:2},
 {id:'inv',lv:2,t:'Inversion: turn the motif upside down. Where it goes up, go down by the same number of scale steps.',w:['Inversion','A melody turned upside down, like its reflection in water.'],need:c=>has(c,'invert'),map:INV},
 {id:'retro',lv:2,t:'Retrograde: play the motif backwards, from its last note to its first.',w:['Retrograde','A melody played backwards.'],need:c=>has(c,'retro'),map:REV},
 {id:'dim',lv:2,t:'Diminution: the same notes, every one twice as fast.',w:['Diminution','Every note value halved: busier and more urgent.'],need:c=>has(c,'diminish'),map:SH,dur:.5},
 {id:'tail',lv:2,t:'Fragment: play just the last two or three notes.',w:['Fragment','A small piece of a motif, used on its own.'],need:c=>has(c,'tail'),map:SH,part:'tail'},
 {id:'ext',lv:2,t:'Extension: play the motif, then keep going for a few more notes.',w:['Extension','Carrying an idea further than it first went, so the phrase grows.'],need:c=>has(c,'extend','seq2'),map:SH,part:'start'},
 {id:'invaug',lv:3,t:'Inversion in slow motion: upside down and twice as slow.',w:['Inversion and augmentation','Two changes at once: mirrored, and every note value doubled.'],need:c=>has(c,'invert')&&has(c,'augment'),map:INV,dur:2},
 {id:'ri',lv:3,t:'Retrograde inversion: backwards and upside down at the same time.',w:['Retrograde inversion','A melody played backwards and upside down. Bach hid it in fugues.'],need:c=>has(c,'retroInv'),map:RI},
 {id:'seq2',lv:3,t:'Motif, then a sequence of it straight after: the same shape again, starting on another note.',w:['Sequence','The same idea repeated straight away at a higher or lower pitch.'],need:c=>has(c,'seq2'),map:'seq2'},
 {id:'seqdim',lv:3,t:'A sequence twice as fast: the same shape from another note, every note half as long.',w:['Sequence and diminution','Two changes at once: moved to another pitch, and every note value halved.'],need:c=>has(c,'step','real')&&has(c,'diminish'),map:SH,dur:.5},
 {id:'retaug',lv:3,t:'Backwards and twice as slow.',w:['Retrograde and augmentation','Two changes at once: played backwards, and every note value doubled.'],need:c=>has(c,'retro')&&has(c,'augment'),map:REV,dur:2}];
const CHM=Object.fromEntries(CH.map(c=>[c.id,c]));
/* the variation the coach expects, built from the motif and the answer's first note */
function expect(ch,M,A,k){const J=MJ();if(!J||!ch)return null;const JC=J.JC,P=M.filter(x=>x.m!=null),Q=A.filter(x=>x.m!=null);if(P.length<2||!Q.length)return null;
 const dg=m=>JC.toDeg(m,k).d,fr=d=>JC.fromDeg(d,0,k),b=dg(Q[0].m),f=ch.dur||1;
 const shift=(L,d0)=>L.map(x=>({m:fr(dg(x.m)+d0),d:x.d*f}));
 let E;
 if(ch.map==='same')E=P.map(x=>({m:Math.round(x.m),d:x.d*f}));
 else if(ch.map===SH){let L=P;if(ch.part==='head')L=P.slice(0,Math.max(2,Math.min(P.length-1,Q.length)));else if(ch.part==='tail')L=P.slice(P.length-Math.max(2,Math.min(P.length-1,Q.length)));E=shift(L,b-dg(L[0].m))}
 else if(ch.map===INV){const p0=dg(P[0].m);E=P.map(x=>({m:fr(b-(dg(x.m)-p0)),d:x.d*f}))}
 else if(ch.map===REV){const R=P.slice().reverse();E=shift(R,b-dg(R[0].m))}
 else if(ch.map===RI){const R=P.slice().reverse(),r0=dg(R[0].m);E=R.map(x=>({m:fr(b-(dg(x.m)-r0)),d:x.d*f}))}
 else if(ch.map==='seq2'){const a=shift(P,b-dg(P[0].m)),q2=Q[P.length];E=a.concat(q2?shift(P,dg(q2.m)-dg(P[0].m)):[])}
 return E||null}
const NV={4:'a semibreve',3:'a dotted minim',2:'a minim',1.5:'a dotted crotchet',1:'a crotchet',.75:'a dotted quaver',.5:'a quaver',.25:'a semiquaver',.125:'a demisemiquaver'};
const nv=d=>{let best=null,bd=9;for(const k in NV){const e=Math.abs(+k-d);if(e<bd){bd=e;best=NV[k]}}return best};
const STEPW=['the same note','a step','a third','a fourth','a fifth','a sixth','a seventh','an octave'];
const moveW=d=>d===0?'stays on the same note':`goes ${d>0?'up':'down'} ${STEPW[Math.min(7,Math.abs(d))]}`;
/* compares the answer with the expected notes: {n, ok, first:{i,want,got,why}|null, rhythm:{i,want,got}|null, len} */
function compare(ch,M,A,k){const J=MJ(),E=expect(ch,M,A,k);if(!E)return null;const JC=J.JC,Q=A.filter(x=>x.m!=null),P=M.filter(x=>x.m!=null),n=Math.min(E.length,Q.length);
 let ok=0,first=null,rhythm=null;const dg=m=>JC.toDeg(m,k).d;
 for(let i=0;i<n;i++){const good=Math.round(Q[i].m)===Math.round(E[i].m);if(good)ok++;else if(!first){
   let why='';if(i>0){const md=dg(E[i].m)-dg(E[i-1].m);
    if(ch.map===INV||ch.map===RI)why=`The motif ${moveW(-md)} here, so the ${ch.map===RI?'retrograde inversion':'inversion'} ${moveW(md)}.`;
    else if(ch.map===REV)why=`Played backwards, this is the motif’s note ${P.length-i}: it ${moveW(md)} from the note before.`;
    else why=`The motif ${moveW(md)} here.`}
   first={i,want:JC.nm(E[i].m),got:JC.nm(Q[i].m),why}}
  if(!rhythm&&i<n-1&&Math.abs(Q[i].d-E[i].d)>.13*E[i].d+.01)rhythm={i,want:nv(E[i].d),got:nv(Q[i].d),longer:Q[i].d>E[i].d}}
 return{n,ok,first,rhythm,len:{got:Q.length,want:E.length},E}}
function lookHtml(ch,res){if(!res)return'';const out=[];
 out.push(`<p><b>Closer look:</b> ${res.ok} of ${res.n} notes as expected${res.len.got!==res.len.want&&ch.map!==SH?`; you played ${res.len.got} notes and this needs ${res.len.want}`:''}.</p>`);
 if(res.first)out.push(`<p>Note ${res.first.i+1}: I expected ${MCE(res.first.want)}, you played ${MCE(res.first.got)}. ${MCE(res.first.why)}</p>`);
 if(res.rhythm)out.push(`<p>Rhythm: note ${res.rhythm.i+1} was ${res.rhythm.longer?'longer':'shorter'} than I expected (${MCE(res.rhythm.want)} here${ch.dur===2?', twice the motif’s note':ch.dur===.5?', half the motif’s note':''}; I heard ${MCE(res.rhythm.got)}).</p>`);
 if(!res.first&&!res.rhythm&&res.ok===res.n)out.push('<p>Every note and rhythm I compared is what the ask needs.</p>');
 return out.join('')}
/* ---- the run ---- */
const R={on:false,lv:1,list:[],i:0,stars:0,res:[],last:null,look:null,typed:''};
function shuffle(a){const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
function start(lv){const J=MJ();R.lv=lv;R.list=shuffle(CH.filter(c=>c.lv===lv)).slice(0,5).map(c=>c.id);Object.assign(R,{on:true,i:0,stars:0,res:[],last:null,look:null});
 if(J){J.MO.target=null;J.MO.cls=null;J.MO.ans=null}redraw()}
function stop(){R.on=false;R.last=null;R.look=null;redraw()}
function next(){const J=MJ();if(R.last==null&&R.on)R.res[R.i]=false;R.i++;R.last=null;R.look=null;if(J){J.MO.cls=null;J.MO.ans=null}
 if(R.i>=R.list.length&&R.stars>(MS.best[R.lv]||0)){MS.best[R.lv]=R.stars;mcSave()}redraw()}
function cur(){return R.on&&R.i<R.list.length?CHM[R.list[R.i]]:null}
function onAnswer(A,cls){const J=MJ(),ch=cur();R.look=null;if(!J)return;let M;try{M=J.motif()}catch(_){return}const k=J.K();
 if(ch){if(R.last==null){const ok=!!ch.need(cls);R.last={ok};R.res[R.i]=ok;if(ok)R.stars++}else R.last={ok:!!ch.need(cls),again:true};
  R.look={ch,res:compare(ch,M,A,k)};return}
 /* a free answer: a closer look only when the best match is close but not exact */
 /* classify scores an exact match 0.94–1 and a match with one note different 0.8 or less */
 const best=cls&&cls.labels.slice().sort((a,b)=>b.s-a.s)[0];if(!best||best.s>.81)return;
 const pick={repeat:'repeat',real:'seq',step:'seq',invert:'inv',retro:'retro',retroInv:'ri'}[best.id];
 if(pick)R.look={ch:CHM[pick],res:compare(CHM[pick],M,A,k),near:best.n}}
function html(where){const J=MJ();if(!J)return'';
 if(where==='look'){if(!R.look||!J.MO.cls)return'';return`<div class="mclook">${R.look.near?`<p class="small">Nearly ${MCE(R.look.near.toLowerCase())}: one note differs.</p>`:''}${lookHtml(R.look.ch,R.look.res)}</div>`}
 if(!R.on)return`<div class="mcrun"><p><b>Challenge run:</b> five asks in a row, each a different way to develop the motif. Answer on your instrument or type the notes.</p><div class="jmrow">${LV.map(([v,n])=>`<button type="button" data-mc="start" data-lv="${v}">${n}${MS.best[v]?` · best ${MS.best[v]} of 5`:''}</button>`).join('')}</div></div>`;
 if(R.i>=R.list.length)return`<div class="mcrun"><p class="jmbig2">Challenge run, ${MCE(LV[R.lv-1][1])}: ${R.stars} of ${R.list.length}${R.stars===R.list.length?': every one!':'.'}</p><p class="mcstars" aria-hidden="true">${R.res.map(r=>r?'★':'☆').join(' ')}</p><p class="small">${R.stars>=R.list.length-1?(R.lv<3?'Ready for the next level.':'You can develop a motif the way composers do. Try one of these in your own piece.'):'Try the run again: the asks come in a new order.'}</p><div class="jmrow">${R.lv<3&&R.stars>=R.list.length-1?`<button type="button" class="primary" data-mc="start" data-lv="${R.lv+1}">Next level: ${LV[R.lv][1]}</button>`:''}<button type="button" data-mc="start" data-lv="${R.lv}">Play again</button><button type="button" data-mc="stop">Done</button></div></div>`;
 const ch=cur();
 return`<div class="mcrun"><p class="small">Challenge ${R.i+1} of ${R.list.length} · ${MCE(LV[R.lv-1][1])} · ${R.stars} found</p><p class="jmbig2">${MCE(ch.t)}</p><p class="mcw"><b>${MCE(ch.w[0])}:</b> ${MCE(ch.w[1])}</p>
 ${R.last?`<p class="mcv ${R.last.ok?'ok':'no'}">${R.last.ok?'✓ That’s it.':'Not quite yet.'}${R.last.again?' (Only your first answer counts for the star.)':''}</p>`:''}
 <div class="jmrow"><button type="button" data-jm="playm">▶ Hear the motif</button><button type="button" class="primary" data-jm="capans">🎙 Play my answer</button>${R.last?`<button type="button" class="primary" data-mc="next">${R.i+1<R.list.length?'Next challenge':'See how I did'}</button>`:'<button type="button" data-mc="skip">Skip this one</button>'}<button type="button" data-mc="stop">Stop the run</button></div>
 <details class="mctype"><summary>Type my answer instead</summary><div class="jmrow"><label class="jmf jmgrow">Notes, like the motif box <input type="text" data-mc-typed value="${MCE(R.typed)}" spellcheck="false" placeholder="E4 q, D4 e, C4 e, G4 h"></label><button type="button" data-mc="typed">Check my answer</button></div></details></div>`}
function redraw(){const J=MJ();try{J&&J.draw&&J.draw(true)}catch(_){}}
document.head.insertAdjacentHTML('beforeend',`<style id="mcstyle">
.mcrun,.mclook{border:1px solid var(--line);border-left:4px solid #e0662a;border-radius:10px;padding:8px 12px;margin:8px 0;background:var(--card);max-width:72ch}
.mclook{border-left-color:#1f8f84}.mcw{border-left:3px solid var(--line);padding:2px 10px;margin:6px 0}.mcstars{font-size:24px;letter-spacing:4px;color:#e6a817;margin:4px 0}
.mcv{font-weight:600}.mcv.ok{color:light-dark(#1d7a3a,#5fd38a)}.mcv.no{color:light-dark(#a3521a,#f0a060)}.mctype summary{cursor:pointer;min-height:36px;display:flex;align-items:center;font-size:14px;color:var(--mute)}
</style>`);
const JP=MC$('jmpanel');
if(JP){JP.addEventListener('click',e=>{const b=e.target.closest('[data-mc]');if(!b)return;const a=b.dataset.mc;
  if(a==='start')start(+b.dataset.lv||1);else if(a==='stop')stop();else if(a==='next')next();else if(a==='skip'){R.res[R.i]=false;R.last=null;next()}
  else if(a==='typed'){const J=MJ(),i=JP.querySelector('[data-mc-typed]'),t=i?i.value:'';R.typed=t;const r=J&&J.JC.parse(t),N=r&&(Array.isArray(r)?r:r.notes);if(!r||r.error||!N||N.length<2){J.MO.msg=r&&r.error?r.error+'. Use the same way of writing as the motif box.':'Type at least two notes.';redraw();return}J.MO.msg='';J.checkAnswer(N)}});
 JP.addEventListener('input',e=>{if(e.target.matches&&e.target.matches('[data-mc-typed]'))R.typed=e.target.value})}
window.SCMChal={html,onAnswer,start,stop,_t:{R,MS,CH,CHM,expect,compare,lookHtml,next,cur}};
})();
/* ---- end Motif lab challenges ---- */
