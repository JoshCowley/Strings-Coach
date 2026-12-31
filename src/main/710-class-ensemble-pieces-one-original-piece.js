/* ===== Class ensemble pieces (Dec 23 curriculum round 14): one original piece with a part for every instrument, pitched at about
   ABODA Level 1 (ABODA publishes no level descriptors, so the level is an estimate from festival and publisher guides). It sounds in
   B♭ major: the first key in ABRSM's Grade 1 trumpet and alto sax scales and the double bass's Grade 1 list, and a Grade 2 key for violin,
   viola and cello. Each instrument gets one step in its Learning path (Grade 1 for winds and double bass, Grade 2 for the rest),
   added last in the grade so saved ticks keep their places. The step loads every part; the student's own part is chosen, and the
   coach plays the other parts quietly with Play (and in Marked play-through when Play along is on). ===== */
(()=>{try{
 const E={"id": "ens-1", "t": "Gathering Song", "style": "Class march", "term": "Moderato", "mode": "maj", "ts": [4, 4], "bpm": 100, "form": ["A", "B", "A2"], "level": "about ABODA Level 1", "key": "B♭", "th": ["One piece in four parts: the tune starts in Part 1, moves down to Part 3 (cellos and double basses) in the middle section, and comes back to Part 1 at the end.", "When the tune is in another part, play softly so it comes through: listen across the room for it.", "The piece sounds in B♭ major (two flats, B♭ and E♭). Trumpet reads it as C major and alto sax as G major, because they are transposing instruments."], "parts": [{"n": "Part 1 · tune (violin, trumpet)", "base": 58, "S": {"A": "@mf 1q 2q 3q 1q | 4h 6q rq | 5q 4q 3q 2q | 3h 1q rq | 1q 2e 3e 5h | 6q 5q 4q rq | 2q 3q 4q 2q | 1h. rq |", "B": "@p 3w | 4h. rq | 5w | 5h. rq | 6w | 6h. rq | 5w | 5h 4q rq |", "A2": "@f 1q 2q 3q 1q | 4h 6q rq | 5q 4q 3q 2q | 3h 1q rq | 1q 2e 3e 5h | 6q 5q 4q rq | 5q 6q 7q 2'q | 1'h. rq |"}}, {"n": "Part 2 · harmony (viola, alto sax)", "base": 58, "S": {"A": "@mf 5,w | 6,h 4q rq | 2h 7,h | 5,h 5,q rq | 5,h 1h | 1h. rq | 7,h 7,h | 5,h. rq |", "B": "@p 1h 6,h | 2h 6,q rq | 7,w | 1h. rq | 1h 6,h | 4h. rq | 2h 7,h | 7,h. rq |", "A2": "@f 5,w | 6,h 4q rq | 2h 7,h | 5,h 5,q rq | 5,h 1h | 1h. rq | 7,h 2h | 3h. rq |"}}, {"n": "Part 3 · bass line, tune in the middle (cello, double bass)", "base": 46, "S": {"A": "@mf 1h 5,h | 4h 1h | 5,h 2h | 1h 5,q rq | 1h 3h | 4h 6,h | 5,h 2h | 1h. rq |", "B": "@mf 6,q 7,q 1q 6,q | 2h 4h | 5q 4q 3q 2q | 3h 1q rq | 6,q 7,q 1q 3q | 4q 3q 2q 1q | 7,h 2h | 5h 7,h |", "A2": "@f 1h 5,h | 4h 1h | 5,h 2h | 1h 5,q rq | 1h 3h | 4h 6,h | 5,h 2h | 1h. rq |"}}, {"n": "Part 4 · guitar (broken chords)", "base": 46, "S": {"A": "@mf 1q 5q 3q 5q | 4q 6q 1'q 6q | 5,q 2q 7,q 2q | 1q 5q 3q 5q | 1q 5q 3q 5q | 4q 6q 1'q 4q | 5,q 2q 7,q 5,q | 1h. rq |", "B": "@p 6,q 3q 1q 3q | 2q 6q 4q 6q | 5,q 2q 7,q 2q | 1q 5q 3q 5q | 6,q 3q 1q 3q | 4q 6q 1'q 6q | 5,q 2q 7,q 2q | 5,h 7,h |", "A2": "@f 1q 5q 3q 5q | 4q 6q 1'q 6q | 5,q 2q 7,q 2q | 1q 5q 3q 5q | 1q 5q 3q 5q | 4q 6q 1'q 4q | 5,q 2q 5,q 7,q | 1h. rq |"}}], "who": {"violin": [0, "g2", 0], "trumpet": [0, "g1", 0], "viola": [1, "g2", 0], "altosax": [1, "g1", 0], "cello": [2, "g2", 0], "bass": [2, "g1", -1], "guitar": [3, "g2", 0]}, "tips": {"0": "You play Part 1, the tune. In the middle section the tune moves to the cellos and basses, so play your long notes softly there and listen for them.", "1": "You play Part 2, the harmony under the tune. Your notes are mostly a 3rd or 4th below Part 1: listen and match its rhythm and loudness.", "2": "You play Part 3: the bass line at the start and end, and the tune in the middle section. Play the tune out (mf) while the top parts play softly.", "3": "You play Part 4: the chords, one note at a time, on every beat. Keep the beat steady for everyone, and play softly in the middle section."}};
 const pl0=Object.assign({pc:10,nd:true},sqKeyName(10,'maj'));
 E.parts.forEach((p,j)=>{p.pz={id:E.id+'-p'+(j+1),g:'g1',slot:'E',mode:E.mode,ts:E.ts,bpm:E.bpm,form:E.form,S:p.S,t:E.t,style:E.style,term:E.term,th:E.th};
  p.pz.P=sqParse(p.pz);if(p.pz.P.err.length)console.warn('Class ensemble:',p.pz.P.err)});
 for(const id in E.who){const [pi,g,oc]=E.who[id];if(!PATHS[id]||!PATHS[id][g])continue;const p=E.parts[pi];
  const pz=Object.assign({},p.pz,{g,f:E.tips[pi]+' The other parts are in the part list beside the instrument picker, if you want to learn one of them too.'});
  const pl=Object.assign({},pl0,{tonic:p.base+12*oc});
  PATHS[id][g].push({k:'piece',sec:'piece',t:'Class ensemble: '+E.t+' (original)',f:pz.f,bpm:E.bpm,oid:'pc:'+E.id,pz,pl,ens:{E,pi,oc}})}
 const S={on:true,key:'',L:[],i:0,was:false,lt:0,bus:null};
 try{const o=JSON.parse(localStorage.getItem('sc-ens')||'{}');if(o.acc===false)S.on=false}catch(_){}
 function ensLoad(g,i){presFade(false);const st=PATHS[inst.id][g][i],x=st.ens,pl=windPl(st.pz,st.pl);stop();if(PR.running)prStop(true);
  PATH.step={g,i};$('plevel').value=GRADES[g].lv;
  const parts=x.E.parts.map((p,j)=>({name:p.n,notes:sqBuild(p.pz,p.pz.P,Object.assign({},x.pl0||pl0,{tonic:p.base+(j===x.pi?12*x.oc:0)})),dyn:p.pz.P.dyn.map(d=>Object.assign({},d))}));
  const P=st.pz.P,endQ=Math.ceil(P.endQ/P.barQ-1e-6)*P.barQ;
  setSong({title:st.t,ens:x.E.id,parts,measures:buildMeasures(endQ,[{q:0,beats:x.E.ts[0],bt:x.E.ts[1]}],[{q:0,fifths:st.pl.fifths}])});
  $('part').value=String(x.pi);setRate(1);$('oct').value='0';rebuild();
  $('pmode').value='mark';$('pmode').dispatchEvent(new Event('change'));
  prMsg(`<b>${esc(st.t)}</b> · ${esc(x.E.style)} for the whole class in ${esc(pl.name)}, ${x.E.ts[0]}/${x.E.ts[1]}, ${P.bars} bars, ${esc(x.E.level)}. ${esc(st.f)}<br>`
   +`Press <b>Play</b> to hear all four parts together: the coach plays the others quietly while it plays yours. In <b>Marked play-through</b> they play only with Play along on, so wear headphones. `
   +`<button type="button" class="small" data-ensacc aria-pressed="${S.on}">${S.on?'Other parts: on':'Other parts: off'}</button><br>`
   +`Pass it in <b>Marked play-through</b>: ${GRADES[g].pass}% of notes green at ♩ = ${x.E.bpm}, ${GRADES[g].lv} level.`);
  drawPath();setDrawer(false)}
 const L0=loadStep;
 loadStep=function(g,i){const st=((PATHS[inst.id]||{})[g]||[])[i];if(st&&st.ens)return ensLoad(g,i);return L0(g,i)};
 document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('[data-ensacc]');if(!b)return;S.on=!S.on;
  try{localStorage.setItem('sc-ens',JSON.stringify({acc:S.on}))}catch(_){}b.setAttribute('aria-pressed',String(S.on));b.textContent=S.on?'Other parts: on':'Other parts: off';
  if(S.on)S.was=false});
 /* the other parts: every note of every part but the one chosen, on the same clock as the music */
 function acc(){if(!song||!song.ens||!song.parts)return[];const pi=+$('part').value||0,k=song.ens+'|'+pi+'|'+song.parts.length;
  if(S.key!==k||S.song!==song){S.key=k;S.song=song;S.L=song.parts.flatMap((p,j)=>j===pi?[]:p.notes.map(n=>({t:n.t,d:n.d,m:n.m}))).sort((a,b)=>a.t-b.t);S.i=0;S.was=false}
  return S.L}
 function accTick(){const L=acc();if(!L.length||!S.on||!playing){S.was=false;return}
  const t=songT();if(!S.was||t<S.lt-.05||t>S.lt+1){S.i=L.findIndex(n=>n.t>=t-1e-6);if(S.i<0)S.i=L.length}
  S.was=true;S.lt=t;
  if(!(ac&&sndOn())){while(S.i<L.length&&L[S.i].t<t+.25)S.i++;return}
  const b0=ibus;if(!b0)return;if(!S.bus||S.bus.context!==ac||S.b0!==b0){S.bus=ac.createGain();S.bus.gain.value=.42;S.bus.connect(b0);S.b0=b0}
  const lo=Math.min(...inst.open)-5,hi=Math.max(...inst.open)+(inst.maxOff||24)+5;
  ibus=S.bus;try{while(S.i<L.length&&L[S.i].t<t+.25){const n=L[S.i++],w=t0+(n.t-off)/rate(),d=n.d/rate();if(n.m>=lo&&n.m<=hi)voice(n.m,w,d);else synth(n.m,w,d)}}finally{ibus=b0}}
 const T0=tick;tick=function(){try{accTick()}catch(_){}return T0.apply(this,arguments)};
 window.SCEns={E,S,acc,load:ensLoad};
}catch(err){try{console.warn('Class ensemble:',err&&err.message)}catch(_){}}})();
