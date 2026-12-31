/* ===================== Creative tools round 2 (creative thread, 22 Dec 2026) =====================
   1. Motif cards (Jam › Motif cards): a deck of original composing and improvising challenges built on the Jam room's motif.
      Each card names one musical idea in plain words (sequence, inversion, ostinato, cadence…), and where it can, plays an example
      made from the student's own motif. Panel #cxpanel; window.SCCreate.open().
   2. Hands-free looping: a Bluetooth page-turner pedal or two keys run the Jam room's looper (record/add a layer, stop/play,
      hold to undo). Off by default; only takes its keys while the Jam room is open or a loop is running, and never while typing.
   3. Feedback helpers: "Show the measurements" switch and the tool buttons in the coach's feedback.
   localStorage sc-create (settings and which cards are done; no sound, no names). No network. */
(()=>{ /* its own function scope: in a plain block, function declarations also land on window (sloppy mode) */
const CX$=id=>document.getElementById(id),CXE=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const CXD={lvl:1,cat:'all',done:[],cur:null,recent:[],hf:false,keyA:'PageDown',keyB:'PageUp'};
const CX=(()=>{try{return Object.assign({},CXD,JSON.parse(localStorage.getItem('sc-create')||'{}'))}catch(_){return Object.assign({},CXD)}})();
const cxSave=()=>{try{localStorage.setItem('sc-create',JSON.stringify({lvl:CX.lvl,cat:CX.cat,done:CX.done.slice(-80),cur:CX.cur,recent:CX.recent.slice(-8),hf:CX.hf,keyA:CX.keyA,keyB:CX.keyB}))}catch(_){}};
const LVL=[[1,'Starter'],[2,'Explorer'],[3,'Composer']];
const CATS=[['change','Change it'],['mood','Character'],['build','Build a phrase'],['listen','Listen and think'],['together','Play along']];
/* the deck: t title, p prompt, w [musical word, what it means], mv a Motif lab move for the example, ex another example maker, go where "Try it" goes */
const CARDS=[
 {id:'climb',cat:'change',lvl:1,t:'Climb the stairs',p:'Play your motif, then play it again starting one note higher in the scale. Keep the rhythm exactly the same. Can you go one step higher again?',w:['Sequence','The same idea repeated straight away at a higher or lower pitch.'],mv:'stepUp'},
 {id:'walkdown',cat:'change',lvl:1,t:'Walk back down',p:'Play your motif, then again one note lower, then lower again, so the music relaxes as it goes down.',w:['Falling sequence','A sequence that steps down: it usually sounds like the music is calming or coming home.'],mv:'stepDown'},
 {id:'slowmo',cat:'change',lvl:1,t:'Slow motion',p:'Play your motif with every note twice as long. Make it sound grand and calm, not just slow.',w:['Augmentation','Every note value doubled: the same tune, stretched out.'],mv:'augment'},
 {id:'firstbit',cat:'change',lvl:1,t:'Just the beginning',p:'Take only the first two or three notes of your motif. Play that small piece three times, each time a step higher.',w:['Fragment','A small piece of a motif, used on its own to build energy.'],mv:'head'},
 {id:'home',cat:'change',lvl:1,t:'Come home',p:'Keep the rhythm of your motif but change the last note so it lands on the home note of the key. Does it sound finished now?',w:['Tonic','The home note of the key: the note that sounds most at rest.'],mv:'answer'},
 {id:'upside',cat:'change',lvl:2,t:'Upside down',p:'Play your motif upside down: every step up becomes a step down, every leap up becomes a leap down by the same amount.',w:['Inversion','A melody turned upside down, like its reflection in water.'],mv:'invert'},
 {id:'backwards',cat:'change',lvl:2,t:'Backwards',p:'Play your motif from its last note to its first. Does it still sound like the same idea?',w:['Retrograde','A melody played backwards.'],mv:'retro'},
 {id:'fastfwd',cat:'change',lvl:2,t:'Fast forward',p:'Play your motif with every note half as long. Play it twice in a row so it fills the same time as before.',w:['Diminution','Every note value halved: busier and more urgent.'],mv:'diminish'},
 {id:'decorate',cat:'change',lvl:2,t:'Add a neighbour',p:'On each long note, step quickly to the note above and back before moving on.',w:['Neighbour note','A note just above or below a main note, which decorates it and returns.'],mv:'decorate'},
 {id:'wider',cat:'change',lvl:3,t:'Stretch the leaps',p:'Make every leap in your motif one note wider, but keep the steps as steps. What happens to its mood?',w:['Interval','The distance between two notes. Wider intervals usually sound bolder.'],mv:'expand'},
 {id:'mirrorback',cat:'change',lvl:3,t:'Backwards in the mirror',p:'Play your motif backwards and upside down at the same time. Composers have hidden this trick in fugues for centuries.',w:['Retrograde inversion','A melody played backwards and upside down.'],mv:'retroInv'},
 {id:'newkey',cat:'change',lvl:3,t:'A new key',p:'Play your motif exactly a tone higher, even if that means notes outside the key. Listen for the moment it sounds like a new key.',w:['Transposition','Moving every note by the same interval, so the tune is the same in a new key.'],mv:'real'},
 {id:'lullaby',cat:'mood',lvl:1,t:'Lullaby',p:'Play your motif as if singing a baby to sleep: slow, very smooth and soft, with the notes joined together.',w:['Legato and piano','Legato means smoothly joined; piano (p) means soft.'],ex:'slow'},
 {id:'march',cat:'mood',lvl:1,t:'March',p:'Play your motif as a march: loud, short and crisp on the beat, at a steady walking pace.',w:['Staccato and forte','Staccato means short and detached; forte (f) means loud.'],ex:'fast'},
 {id:'echo',cat:'mood',lvl:1,t:'Echo',p:'Play your motif loudly, then straight away very softly, like an echo across a valley.',w:['Dynamics','How loud or soft the music is. Big contrasts make an echo.']},
 {id:'storm',cat:'mood',lvl:2,t:'Storm',p:'Play your motif fast and repeat it, getting louder each time, as a storm builds. Strings can use quick repeated bows (tremolo); winds can use fast repeated tonguing.',w:['Crescendo','Getting gradually louder.'],ex:'fast'},
 {id:'minor',cat:'mood',lvl:2,t:'Minor mood',p:'Play your motif in the minor: lower the 3rd note of the scale (and the 6th, if your motif uses it) by a semitone. How does the mood change?',w:['Minor key','A scale with a lowered 3rd. It often sounds darker or more serious.'],ex:'minor'},
 {id:'swing',cat:'mood',lvl:2,t:'Swing it',p:'Play pairs of quick notes long-short, long-short, as in jazz. Keep the beat steady underneath.',w:['Swing quavers','Pairs of quavers played unevenly, the first longer than the second.'],ex:'swing'},
 {id:'waltz',cat:'mood',lvl:2,t:'Dance in three',p:'Fit your motif into a dance with three beats in each bar, leaning on the first beat: ONE two three.',w:['Triple time','Music with three beats in a bar, like a waltz (3/4).']},
 {id:'mystery',cat:'mood',lvl:3,t:'Mystery',p:'Play your motif very softly and slower, with a long pause on the last note. Strings: play nearer the fingerboard for a veiled sound.',w:['Fermata','A pause sign: hold the note longer than its written value.'],ex:'slow'},
 {id:'hero',cat:'mood',lvl:3,t:'Hero',p:'Start your motif with a bold leap up an octave, then play the rest loudly with an accent on each long note.',w:['Accent','A note played with extra emphasis at its start (>).']},
 {id:'qa',cat:'build',lvl:1,t:'Question and answer',p:'Play your motif ending on a note that isn’t home, so it sounds like a question. Then play it again ending on the home note: the answer.',w:['Question and answer phrases','Two matching phrases: the first sounds unfinished, the second finishes it.'],go:'jam:motif'},
 {id:'sentence',cat:'build',lvl:2,t:'Make a sentence',p:'Idea, idea again a step higher, then two short pieces of it that hurry towards an ending on the home note. Try the Sentence plan in the Motif lab.',w:['Sentence','A classical phrase shape: an idea, its repeat, then a drive to the cadence.'],go:'jam:motif'},
 {id:'peak',cat:'build',lvl:2,t:'Find the peak',p:'Make a four-bar phrase from your motif where the highest note arrives in bar 3. Grow towards it and relax after it.',w:['Climax','The high point of a phrase, where the energy peaks.']},
 {id:'cadence',cat:'build',lvl:2,t:'Three endings',p:'Play your motif three times, ending on three different notes. Which ending sounds most finished? Which sounds like it wants to carry on?',w:['Cadence','The ending of a phrase. A perfect cadence sounds finished; an imperfect cadence sounds like a comma.']},
 {id:'pedal',cat:'build',lvl:3,t:'Pedal note',p:'Between the notes of your motif, keep coming back to one low note (an open string, or your lowest comfortable note). Let the motif move over the still note.',w:['Pedal note','A note that stays the same while the music moves around it.']},
 {id:'shape',cat:'listen',lvl:1,t:'Shape detective',p:'Sing your motif and draw its shape in the air with your hand. Does it climb, fall, arch or wave? Now invent a new motif with the opposite shape.',w:['Contour','The shape of a melody as it rises and falls.']},
 {id:'rhythm',cat:'listen',lvl:1,t:'Rhythm only',p:'Clap or tap only the rhythm of your motif. Then play that rhythm on one note, then on two notes.',w:['Rhythm','The pattern of long and short sounds, separate from the pitch.']},
 {id:'homefind',cat:'listen',lvl:1,t:'Which note is home?',p:'Play your motif slowly. Which note feels most at rest? Hold it, and check it against the drone of the key note.',w:['Tonic','The home note of the key.'],go:'tool:drone'},
 {id:'leap',cat:'listen',lvl:2,t:'Interval hunt',p:'Find the biggest leap in your motif. Is it a third, a fourth, a fifth or an octave? Make a new motif that uses that leap twice.',w:['Interval','The distance between two notes, counted by letter names (C to E is a third).']},
 {id:'ostinato',cat:'together',lvl:1,t:'Ostinato',p:'Record your motif in the Looper as a repeating pattern. Then play long notes or a new tune over the top.',w:['Ostinato','A short pattern repeated over and over, often in the bass.'],go:'jam:loop'},
 {id:'callresp',cat:'together',lvl:2,t:'Call and response',p:'Loop your motif with a bar of silence after it. Fill each silence with an answer, different every time.',w:['Call and response','One musical idea answered by another, as in folk songs and the blues.'],go:'jam:loop'},
 {id:'round',cat:'together',lvl:3,t:'Make a round',p:'Record your motif in the Looper, then join in with the same motif one bar later, as in a round. Does it still fit? Try changing one note so it does.',w:['Canon','A piece where one part copies another, starting later.'],go:'jam:loop'},
 {id:'clash',cat:'together',lvl:3,t:'Clash and resolve',p:'Play over the drone. Start your motif on a note that clashes with the drone, hold it, then step to a note that fits. Feel the tension let go.',w:['Dissonance and resolution','A clash that creates tension, followed by a move to a note that releases it.'],go:'tool:drone'}
];
const CMAP=Object.fromEntries(CARDS.map(c=>[c.id,c]));
const J=()=>window.SCJam&&SCJam._t;
function myMotif(){const t=J();try{return t?t.motif():null}catch(_){return null}}
function keyOf(){const t=J();try{return{pc:t.S.pc!=null?t.S.pc:0,mode:t.S.mode||'major'}}catch(_){return{pc:0,mode:'major'}}}
function motifText(M){const t=J();try{return M.map(x=>x.m==null?'rest':t.JC.nm(x.m)).join(' ')}catch(_){return''}}
/* an example made from the student's own motif */
function example(c){const M=myMotif(),t=J();if(!M||!t)return null;
 try{if(c.mv&&t.JC.MOVE[c.mv]){const r=t.JC.MOVE[c.mv].f(M,t.K());return{notes:t.JC.fitRange(r,...rngOf()),bpm:null}}}catch(_){}
 if(c.ex==='slow')return{notes:M,bpm:Math.max(40,Math.round(bpmOf()*.6))};
 if(c.ex==='fast')return{notes:M,bpm:Math.min(200,Math.round(bpmOf()*1.3))};
 if(c.ex==='swing')return{notes:swing(M),bpm:null};
 if(c.ex==='minor')return{notes:minor(M),bpm:null};
 return null}
const bpmOf=()=>{try{return J().S.bpm||90}catch(_){return 90}};
const rngOf=()=>{try{return J().rng()}catch(_){return[48,84]}};
/* pairs of equal short notes become long-short (2:1) */
function swing(M){const out=[];for(let i=0;i<M.length;i++){const a=M[i],b=M[i+1];if(b&&Math.abs(a.d-b.d)<1e-6&&a.d<=.5+1e-6){out.push({m:a.m,d:a.d*4/3},{m:b.m,d:b.d*2/3});i++}else out.push(Object.assign({},a))}return out}
/* the 3rd and 6th of a major key lowered a semitone (a minor key's motif is left as it is) */
function minor(M){const k=keyOf();if(k.mode!=='major'&&k.mode!=='ionian')return M.map(x=>Object.assign({},x));return M.map(x=>{if(x.m==null)return Object.assign({},x);const d=((x.m-k.pc)%12+12)%12;return{m:d===4||d===9?x.m-1:x.m,d:x.d}})}
function pool(){return CARDS.filter(c=>c.lvl<=CX.lvl&&(CX.cat==='all'||c.cat===CX.cat))}
function draw1(){const P=pool();if(!P.length)return;const fresh=P.filter(c=>!CX.recent.includes(c.id)&&!CX.done.includes(c.id)),from=fresh.length?fresh:P.filter(c=>!CX.recent.includes(c.id)).length?P.filter(c=>!CX.recent.includes(c.id)):P;
 const c=from[Math.floor(Math.random()*from.length)];CX.cur=c.id;CX.recent.push(c.id);CX.recent=CX.recent.slice(-Math.min(8,Math.max(1,P.length-1)));cxSave();cxDraw()}
function cardHtml(c){const ex=example(c),done=CX.done.includes(c.id),M=myMotif();
 return `<article class="cxcard" data-cat="${c.cat}" aria-live="polite"><p class="cxtag">${CXE((CATS.find(x=>x[0]===c.cat)||[])[1])} · ${CXE(LVL[c.lvl-1][1])}${done?' · done before':''}</p>
 <h3 class="cxt">${CXE(c.t)}</h3><p class="cxp">${CXE(c.p)}</p>
 <p class="cxw"><b>${CXE(c.w[0])}:</b> ${CXE(c.w[1])}</p>
 ${M?`<p class="small">Your motif: ${CXE(motifText(M))}</p>`:''}
 <div class="cxact"><button type="button" data-cx="hearm">▶ Hear my motif</button>${ex?'<button type="button" data-cx="hearx">▶ Hear an example</button><button type="button" data-cx="score">Put the example in the score</button>':''}
 ${c.go?`<button type="button" data-cx="go">${c.go==='jam:loop'?'Open the Looper':c.go==='jam:motif'?'Open the Motif lab':'Open the drone'}</button>`:''}
 <button type="button" class="primary" data-cx="done">${done?'Done again: next card':'I did it: next card'}</button></div></article>`}
function cxDraw(){const B=CX$('cxbody');if(!B||CX$('cxpanel').hidden)return;const c=CMAP[CX.cur],P=pool(),dn=CARDS.filter(x=>CX.done.includes(x.id)).length;
 B.innerHTML=`<p class="jmlead">Draw a card and try its idea on your instrument, using the motif from the Jam room’s Motif lab (or make one up). There are no wrong answers: the card tells you the musical word for what you’re doing.</p>
 <div class="cxrow"><div class="seg" role="group" aria-label="Level">${LVL.map(([v,n])=>`<button type="button" data-cxl="${v}" aria-pressed="${CX.lvl===v}">${n}</button>`).join('')}</div>
 <label class="jmf">Kind of card<select id="cxcat"><option value="all"${CX.cat==='all'?' selected':''}>Any card</option>${CATS.map(([k,n])=>`<option value="${k}"${CX.cat===k?' selected':''}>${n}</option>`).join('')}</select></label>
 <button type="button" class="primary" data-cx="draw">${c?'Draw another card':'Draw a card'}</button></div>
 ${c?cardHtml(c):'<p class="cxempty">Press Draw a card to start.</p>'}
 <p class="small">${dn} of ${CARDS.length} cards done · ${P.length} cards at this level</p>
 <details class="jmdet"><summary>Choose a card yourself (for teachers)</summary>${CATS.map(([k,n])=>`<h4>${n}</h4><div class="cxlist">${CARDS.filter(x=>x.cat===k).map(x=>`<button type="button" data-cxpick="${x.id}" aria-pressed="${CX.cur===x.id}">${CXE(x.t)}<span class="small"> · ${CXE(x.w[0])}</span></button>`).join('')}</div>`).join('')}</details>`;if(window.SCClass)try{SCClass.inject(B)}catch(_){}}
function play(M,bpm){const t=J();if(!t||!M)return;try{(t.playNotes||(()=>{}))(M,bpm||undefined)}catch(_){}}
document.head.insertAdjacentHTML('beforeend',`<style id="cxstyle">
#cxpanel{z-index:58}.cxrow{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:flex-end;margin:10px 0}
.cxcard{border:1px solid var(--line);border-radius:14px;padding:14px 18px;margin:12px 0;background:var(--card);max-width:72ch;border-top:6px solid var(--acc)}
.cxcard[data-cat=mood]{border-top-color:light-dark(#a5408e,#d48ac3)}.cxcard[data-cat=build]{border-top-color:light-dark(#00806f,#4fd8ca)}.cxcard[data-cat=listen]{border-top-color:light-dark(#1468b8,#7fb6ea)}.cxcard[data-cat=together]{border-top-color:light-dark(#8a6a1c,#e0c070)}
.cxtag{font:500 12px 'IBM Plex Mono',ui-monospace,monospace;letter-spacing:.05em;text-transform:uppercase;color:var(--mute);margin:0}
.cxt{font:600 clamp(20px,3vw,26px)/1.2 Spectral,Georgia,serif;margin:4px 0 6px}.cxp{font-size:16px;line-height:1.5;margin:0 0 8px}.cxw{border-left:3px solid var(--line);padding:4px 10px;margin:8px 0}
.cxact{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}#cxpanel button{min-height:40px}#cxpanel button.primary{background:var(--ink);color:var(--card)}#cxpanel button[aria-pressed=true]{box-shadow:0 0 0 2px var(--acc)}
.cxlist{display:flex;flex-wrap:wrap;gap:6px}.cxempty{font-style:italic;color:var(--mute)}
.cxhf kbd,.cofb kbd{font:500 12px 'IBM Plex Mono',ui-monospace,monospace;border:1px solid var(--line);border-radius:4px;padding:0 4px}
.cofb:not(.shownum) .cofbn{display:none}.cofbn{color:var(--mute);font-size:.88em}.cofbtog{display:flex;justify-content:flex-end;margin:-4px 0 4px;font-size:13px}.cofbtog label{display:flex;gap:6px;align-items:center;min-height:32px;cursor:pointer}
.cofbact{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<aside class="cpanel" id="cxpanel" hidden aria-label="Motif cards"><div class="cphead"><h2 style="margin:0">Motif cards</h2><button type="button" id="cxX" aria-label="Close the motif cards">✕</button></div><div class="cpin" id="cxbody"></div></aside>`);
const CXB={back:null};
function cxOpen(id){const P=CX$('cxpanel');if(id&&CMAP[id])CX.cur=id;if(P.hidden)CXB.back=document.activeElement;P.hidden=false;cxDraw();P.scrollTop=0;CX$('cxX').focus()}
function cxClose(){CX$('cxpanel').hidden=true;const b=CXB.back;CXB.back=null;if(b&&b.isConnected&&b.focus)b.focus()}
function goTo(g){try{if(g.startsWith('jam:'))window.SCJam&&SCJam.open(g.slice(4));else if(g.startsWith('tool:'))window.SCTools&&SCTools.open(g.slice(5));else if(g.startsWith('ws:'))window.SCWorkshop&&SCWorkshop.open(g.slice(3));else window.SCMenu&&SCMenu.run(g)}catch(_){}}
CX$('cxX').addEventListener('click',cxClose);
CX$('cxpanel').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();cxClose()}});
CX$('cxpanel').addEventListener('click',e=>{const b=e.target.closest('[data-cx],[data-cxl],[data-cxpick]');if(!b)return;const c=CMAP[CX.cur];
 if(b.dataset.cxl){CX.lvl=+b.dataset.cxl;cxSave();cxDraw();return}
 if(b.dataset.cxpick){CX.cur=b.dataset.cxpick;cxSave();cxDraw();CX$('cxbody').querySelector('.cxcard').scrollIntoView&&CX$('cxbody').querySelector('.cxcard').scrollIntoView({block:'nearest'});return}
 const a=b.dataset.cx;
 if(a==='draw')draw1();
 else if(a==='hearm')play(myMotif());
 else if(a==='hearx'&&c){const x=example(c);if(x)play(x.notes,x.bpm)}
 else if(a==='score'&&c){const x=example(c),t=J();if(x&&t&&t.loadScore)t.loadScore(x.notes,'Motif card: '+c.t)}
 else if(a==='go'&&c){cxClose();goTo(c.go)}
 else if(a==='done'&&c){if(!CX.done.includes(c.id))CX.done.push(c.id);cxSave();if(window.SCClass&&SCClass.onDone(c.id))return;draw1()}});
CX$('cxpanel').addEventListener('change',e=>{if(e.target.id==='cxcat'){CX.cat=e.target.value;cxSave();cxDraw()}});

/* ---- hands-free looping ---- */
const HF={learn:null,downB:0,heldT:0};
const keyName=k=>({' ':'Space',PageDown:'Page Down',PageUp:'Page Up',ArrowRight:'→',ArrowLeft:'←',ArrowUp:'↑',ArrowDown:'↓'}[k]||k);
function hfHtml(){return `<div class="cxhf"><label class="jmchk"><input type="checkbox" data-cxhf="on" ${CX.hf?'checked':''}> Hands-free: run the looper with a pedal or two keys</label>
 ${CX.hf?`<p class="small">Pedal A (<kbd>${CXE(keyName(CX.keyA))}</kbd>) records a loop or adds a layer. Pedal B (<kbd>${CXE(keyName(CX.keyB))}</kbd>) stops or plays; hold it down for a second to undo the last layer. Most Bluetooth page-turner pedals send Page Down and Page Up. ${HF.learn?`<b>Press the pedal or key for ${HF.learn==='A'?'pedal A':'pedal B'} now…</b>`:`<button type="button" class="jmlink" data-cxhf="setA">Set pedal A</button> <button type="button" class="jmlink" data-cxhf="setB">Set pedal B</button>`}</p>`:''}</div>`}
const typing=el=>el&&(el.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)&&!(el.tagName==='INPUT'&&/^(checkbox|radio|button|range)$/.test(el.type)));
function hfActive(){const t=J();if(!CX.hf||!t)return false;const P=CX$('jmpanel');return(P&&!P.hidden)||(t.LP&&t.LP.state!=='idle')}
function jdraw(){const t=J();try{t.draw&&t.draw(true)}catch(_){}}
function hfA(){const t=J();if(!t)return;if(t.LP.state==='rec'||t.LP.state==='count')return;const P=CX$('jmpanel');if(P&&!P.hidden&&t.S.tab!=='loop')SCJam.open('loop');t.lpRec()}
function hfB(){const t=J();if(!t)return;if(t.LP.state==='play'){t.lpStop&&t.lpStop()}else if(t.LP.layers.length){t.lpPlay&&t.lpPlay();jdraw()}}
function hfUndo(){const t=J();if(!t||!t.LP.layers.length)return;t.LP.layers.pop();if(t.LP.state==='play'&&t.lpPlay)t.lpPlay();if(!t.LP.layers.length&&t.lpStop)t.lpStop();t.LP.msg='Last layer undone.';jdraw()}
window.addEventListener('keydown',e=>{
 if(HF.learn){if(e.key==='Escape'){HF.learn=null;jdraw();return}e.preventDefault();e.stopPropagation();if(e.key==='Shift'||e.key==='Control'||e.key==='Alt'||e.key==='Meta')return;CX['key'+HF.learn]=e.key;HF.learn=null;cxSave();jdraw();return}
 if(!hfActive()||typing(e.target)||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key===CX.keyA){e.preventDefault();e.stopPropagation();if(!e.repeat)hfA()}
 else if(e.key===CX.keyB){e.preventDefault();e.stopPropagation();if(!e.repeat){HF.downB=performance.now();clearTimeout(HF.heldT);HF.heldT=setTimeout(()=>{if(HF.downB){HF.downB=0;hfUndo()}},900)}}},true);
window.addEventListener('keyup',e=>{if(!hfActive()||e.key!==CX.keyB||!HF.downB)return;e.preventDefault();e.stopPropagation();clearTimeout(HF.heldT);HF.downB=0;hfB()},true);
document.addEventListener('change',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.cxhf==='on'){CX.hf=t.checked;HF.learn=null;cxSave();jdraw()}});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-cxhf="setA"],[data-cxhf="setB"]');if(!b)return;HF.learn=b.dataset.cxhf.slice(3);jdraw()});

/* ---- feedback: measurements switch and tool buttons ---- */
const fbNumOn=()=>{try{return localStorage.getItem('sc-fbnum')==='1'}catch(_){return false}};
document.addEventListener('change',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.fbnum!=null){try{localStorage.setItem('sc-fbnum',t.checked?'1':'0')}catch(_){}document.querySelectorAll('.cofb').forEach(s=>s.classList.toggle('shownum',t.checked));document.querySelectorAll('[data-fbnum]').forEach(x=>{x.checked=t.checked})}});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-fbtool]');if(b)goTo(b.dataset.fbtool)});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-cxopen]');if(b)cxOpen()});

(window.SCMenuQueue=window.SCMenuQueue||[]).push(['add',{menu:'Jam',id:'cx-cards',label:'Motif cards: composing challenges…',run:()=>cxOpen(),group:'Create',order:35,keywords:'composing compose creative challenge card game motif sequence inversion improvise ideas'}]);
window.SCCreate={open:cxOpen,close:cxClose,draw:draw1,redraw:cxDraw,hfHtml,fbNumOn,cards:CARDS,_t:{CX,HF,example,swing,minor,hfA,hfB,hfUndo,hfActive,goTo}};
})();
