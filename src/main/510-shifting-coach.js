/* ===================== Shifting coach (creative round 32) =====================
   Tools › Shifting coach, for the bowed strings and guitar. Lists every shift the coach's fingering puts in the open piece (the note
   before, the note after, the positions, the string and the guide finger), explains how to shift it in plain words, plays it slowly
   with the slide and then in time, and listens: the student plays the two notes and the coach finds the landing note and says how
   in tune it arrived and whether it was corrected afterwards. Three good landings in a row mark the shift done.
   Reads the main script's sol, events, isShift, posLabel, nName, barOf, inst, fbTol. Own mic analyser and pitch tracker; nothing is
   recorded. Round 36 adds a Quiz tab (Tools › Positions quiz): up to 8 bars, name the position, checked against the map. localStorage sc-shift {done:{pieceKey:[i…]},qbest:{pieceKey:{f,n}}}. window.SCShift (S.inject/S.now test hooks). */
(()=>{ /* its own function scope: in a plain block, function declarations also land on window (sloppy mode) */
const SH$=id=>document.getElementById(id),SHE=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const SKEY='sc-shift',SV=(()=>{try{const o=JSON.parse(localStorage.getItem(SKEY)||'{}');return{done:o&&o.done&&typeof o.done==='object'?o.done:{},qbest:o&&o.qbest&&typeof o.qbest==='object'?o.qbest:{}}}catch(_){return{done:{},qbest:{}}}})();
const svSave=()=>{try{localStorage.setItem(SKEY,JSON.stringify(SV))}catch(_){}};
const S={view:'shifts',pick:false,on:false,tm:0,k:0,fr:[],t0:0,lastOn:0,res:null,streak:0,msg:'',live:'',inject:null,now:null};
const MIC={on:false,stream:null,ctx:null,an:null,tb:null,msg:''};
const fam=()=>{try{return inst.wind?'wind':inst.bowed?'bowed':'plucked'}catch(_){return'bowed'}};
const pk=()=>{try{return pieceKey()}catch(_){return''}};
const posW=c=>{try{return posLabel(inst,c).split(' ·')[0]}catch(_){return''}};
const strW=s=>{try{return inst.str[s]||''}catch(_){return''}};
const fW=f=>f===0?'open':f==='T'?'thumb':`finger ${f}`;
/* ---- the shifts in the open piece ---- */
function shifts(){const out=[];try{if(!events||!sol)return out;for(let i=1;i<events.length;i++){if(!isShift(i))continue;const a=sol[i-1],b=sol[i];if(!a||!b||a.ms.length!==1||b.ms.length!==1)continue;
  const gi=a.fs.findIndex(f=>f!==0&&f!=='T'),g=gi<0?null:a.fs[gi],nf=b.fs.find(f=>f!==0&&f!=='T'),up=b.fr.p>a.fr.p||b.fr.kind==='thumb';
  out.push({i,from:i-1,bar:barOf(i),m0:a.ms[0],m1:b.ms[0],n0:nName(i-1),n1:nName(i),p0:posW(a),p1:posW(b),f0:a.fs[0],f1:b.fs[0],s0:a.ss[0],s1:b.ss[0],up,guide:g,gs:gi<0?null:a.ss[gi],same:g!=null&&String(nf)===String(g),cross:a.ss[0]!==b.ss[0],d0:events[i-1].d||.5,d1:events[i].d||.5})}}catch(_){}return out}
function howWords(x){const F=fam(),dir=x.up?'up':'down',L=[];
 if(x.p0===x.p1&&x.guide!=null)L.push(`A small move inside ${x.p0}: the hand eases ${dir} a half step so ${fW(x.f1)} can reach ${x.n1}.`);
 else if(x.guide==null)L.push(`The note before is an open string, so there’s no guide finger: move the hand ${dir} to ${x.p1} while the open string sounds, and place ${fW(x.f1)} without sliding.`);
 else if(x.same)L.push(`A same-finger shift: ${fW(x.guide)} slides ${dir} the ${strW(x.gs)} string from ${x.n0} to ${x.n1}, keeping light contact with the string the whole way.`);
 else L.push(`${fW(x.guide)[0].toUpperCase()+fW(x.guide).slice(1)} is the guide: it slides ${dir} the ${strW(x.gs)} string from ${x.p0} to ${x.p1}, then ${fW(x.f1)} drops onto ${x.n1}${x.cross?` on the ${strW(x.s1)} string`:''}.`);
 if(F==='bowed')L.push(x.up?'Lighten the finger as it travels and keep the bow moving slowly through the shift, so the slide is barely heard.':'Going down, the thumb leads a little; lighten the finger and keep the bow slow through the shift.');
 else L.push('Release the pressure as you move, keep the finger touching the string, and press again only when you arrive.');
 L.push('Practise it slowly with the slide on purpose, then shorten the slide until it’s only a quick, light connection.');return L}
/* ---- shifts from the last take (round 33): the shifts whose landing note came out of tune or late in the shown take ---- */
function takeNow(){const L=window.__scFBTake;const t=L&&L.t;return t&&t.res&&t.piece===pk()?t:null}
function missed(t){t=t||takeNow();if(!t||!t.res||t.piece!==pk())return[];const T=tol(),out=[];shifts().forEach((x,j)=>{const r=t.res[x.i];if(!r)return;
  const off=r.ct!=null&&Math.abs(r.ct)>T&&r.st!=='missed',bad=r.st==='tune'||r.st==='wrong'||off;if(bad||r.st==='late'||r.st==='missed')out.push({j,x,ct:r.ct,st:r.st,kind:r.st==='missed'?'missed':bad?'tune':'late'})});
 return out.sort((a,b)=>(b.kind==='tune')-(a.kind==='tune')||Math.abs(b.ct||0)-Math.abs(a.ct||0))}
function missW(m){return m.kind==='missed'?'not heard in your take':m.kind==='late'?'late in your take':`${Math.abs(Math.round(m.ct||0))} c ${(m.ct||0)>0?'sharp':'flat'} in your take`}
function fbButton(t){try{if(fam()==='wind')return'';const n=missed(t).length;return n?`<p class="cofbact"><button type="button" data-fbtool="cx-shift">Practise the ${n} ${n===1?'shift':'shifts'} that landed out of tune</button></p>`:''}catch(_){return''}}
/* ---- positions map (round 33): which position each bar sits in, on a fingerboard and bar by bar ---- */
function barMap(){const out=[];try{const by=new Map();for(let i=0;i<events.length;i++){const c=sol[i];if(!c||c.allOpen||!c.fr||c.fr.kind==='wind')continue;const b=barOf(i);if(b==null)continue;
  const e=by.get(b)||{bar:b,i0:i,ps:{},sh:false};const lab=posW(c),p=c.fr.kind==='thumb'?99:c.fr.p;e.ps[lab]=e.ps[lab]||{n:0,p};e.ps[lab].n++;if(isShift(i))e.sh=true;by.set(b,e)}
  for(const e of [...by.values()].sort((a,b)=>a.bar-b.bar)){const top=Object.entries(e.ps).sort((a,b)=>b[1].n-a[1].n)[0];out.push({bar:e.bar,i0:e.i0,lab:top[0],p:top[1].p,all:Object.keys(e.ps),sh:e.sh})}}catch(_){}return out}
function mapSvg(M){if(!M.length)return'';const lv=[...new Map(M.map(x=>[x.lab,x.p])).entries()].sort((a,b)=>a[1]-b[1]),Y={};const H=Math.max(90,30+lv.length*26),bw=Math.max(18,Math.min(40,520/M.length)),W=96+bw*M.length+12;
 lv.forEach(([l],k)=>Y[l]=H-22-k*((H-40)/Math.max(1,lv.length-1||1)));
 let g=lv.map(([l])=>`<line x1="92" x2="${W-8}" y1="${Y[l].toFixed(1)}" y2="${Y[l].toFixed(1)}" class="shgrid"/><text x="88" y="${(Y[l]+4).toFixed(1)}" class="shtx" text-anchor="end">${SHE(l.replace(' position',''))}</text>`).join('');
 let path='';M.forEach((x,j)=>{const x0=96+j*bw,y=Y[x.lab];path+=`${j?'L':'M'}${x0.toFixed(1)} ${y.toFixed(1)}L${(x0+bw-2).toFixed(1)} ${y.toFixed(1)}`});
 const cb=(()=>{try{return barOf(cur0())}catch(_){return null}})();
 const cells=M.map((x,j)=>{const x0=96+j*bw;return`<g class="shbar${x.bar===cb?' on':''}" data-sh="bar:${x.bar}" role="button" tabindex="0" aria-label="Bar ${x.bar}: ${SHE(x.lab)}${x.sh?', with a shift':''}"><rect x="${x0}" y="4" width="${bw-2}" height="${H-8}" rx="3" class="shcell"/>${x.sh?`<circle cx="${(x0+1).toFixed(1)}" cy="${Y[x.lab].toFixed(1)}" r="4" class="shdot"/>`:''}${(j===0||x.bar%4===1||M.length<=16)?`<text x="${(x0+bw/2-1).toFixed(1)}" y="${H-4}" class="shtx" text-anchor="middle">${x.bar}</text>`:''}</g>`}).join('');
 return`<div class="shmapw"><svg class="shmap" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Positions bar by bar">${g}${cells}<path d="${path}" class="shpos" fill="none"/></svg></div>`}
const cur0=()=>{try{return cur}catch(_){return 0}};
function mapHtml(){const M=barMap();if(!M.length)return'<p class="jmlead">This piece uses open strings only, so there are no positions to map.</p>';
 const labs=[...new Set(M.map(x=>x.lab))],nSh=M.filter(x=>x.sh).length;
 return`<p class="small">This piece uses ${labs.length===1?SHE(labs[0]):`${labs.length} positions: ${SHE(labs.join(', '))}`}${nSh?`, with shifts in ${nSh} ${nSh===1?'bar':'bars'} (dots)`:''}. Tap a bar to go to it in the music; the Fingerboard explorer shows where each position sits on the strings.</p>
 ${mapSvg(M)}<p class="small shkey">The line shows the position bar by bar; a dot marks a bar with a shift.${(()=>{const c=M.find(x=>x.bar===barOf(cur0()));return c?` The bar you’re on (${c.bar}) is in ${SHE(c.lab)}.`:''})()}</p>
 <div class="cxact">${nSh?'<button type="button" data-sh="view:shifts">Practise the shifts</button>':''}${labs.length>1?'<button type="button" data-sh="view:quiz">Take the positions quiz</button>':''}${window.SCFingerboard?'<button type="button" data-sh="fbx">See it on the Fingerboard explorer</button>':''}</div>`}
/* ---- positions quiz (round 36): which position is this bar in? checked against the map ---- */
const QZ={qs:[],k:0,first:0,ans:null,tries:0,end:false,msg:'',rand:null,N:8};
const rnd=()=>QZ.rand?QZ.rand():Math.random();
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
/* up to 8 bars, spread over the positions the piece uses, shift bars first in each position */
function quizMake(){const M=barMap(),labs=[...new Set(M.map(x=>x.lab))];Object.assign(QZ,{qs:[],k:0,first:0,ans:null,tries:0,end:false,msg:''});
 if(labs.length<2){QZ.msg=labs.length?`This piece stays in ${labs[0]}, so there is nothing to tell apart. Try a piece with shifts, such as a two-octave scale.`:'This piece uses open strings only, so there are no positions to name.';return}
 const by=labs.map(l=>shuffle(M.filter(x=>x.lab===l)).sort((a,b)=>b.sh-a.sh)),pick=[];
 for(let r=0;pick.length<QZ.N&&by.some(g=>g.length);r++)for(const g of shuffle(by))if(g.length&&pick.length<QZ.N)pick.push(g.shift());
 const order=shuffle(pick);for(let j=1;j<order.length;j++)if(order[j].lab===order[j-1].lab){const k=order.findIndex((x,m)=>m>j&&x.lab!==order[j].lab);if(k>0)[order[j],order[k]]=[order[k],order[j]]}
 QZ.qs=order.map(x=>({x,choices:choicesFor(x,M)}));showQ()}
function choicesFor(x,M){const lv=[...new Map(M.map(q=>[q.lab,q.p])).entries()].sort((a,b)=>a[1]-b[1]).map(e=>e[0]);if(lv.length<=4)return lv;
 const k=lv.indexOf(x.lab);let lo=Math.max(0,k-2),hi=lo+4;if(hi>lv.length){hi=lv.length;lo=hi-4}return lv.slice(lo,hi)}
function showQ(){const q=QZ.qs[QZ.k];if(q)try{setCur(q.x.i0)}catch(_){}}
/* the note that sets the position: the bar's first stopped note in that position */
function why(x){try{for(let i=x.i0;i<events.length&&barOf(i)===x.bar;i++){const c=sol[i];if(!c||c.allOpen||!c.fr||c.ms.length!==1)continue;if(posW(c)!==x.lab)continue;const f=c.fs.find(v=>v!==0&&v!=='T')??c.fs[0];
   return`The ${nName(i)} is played with ${fW(f)} on the ${strW(c.ss[0])} string, which puts the hand in ${x.lab}.`}}catch(_){}return''}
function notesOf(x){const L=[];try{for(let i=x.i0;i<events.length&&barOf(i)===x.bar;i++)L.push(nName(i))}catch(_){}return L}
function answer(lab){const q=QZ.qs[QZ.k];if(!q||QZ.ans&&QZ.ans.ok)return;QZ.tries++;const ok=lab===q.x.lab;if(ok&&QZ.tries===1)QZ.first++;QZ.ans={lab,ok}}
function nextQ(){QZ.k++;QZ.ans=null;QZ.tries=0;if(QZ.k>=QZ.qs.length){QZ.end=true;const k=pk(),n=QZ.qs.length,b=SV.qbest[k];if(!b||QZ.first/n>b.f/b.n)SV.qbest[k]={f:QZ.first,n};svSave();let tt='';try{tt=pieceName()}catch(_){}ccDone({tool:'posquiz',piece:k,title:tt,first:QZ.first,n,ok:QZ.first>=Math.ceil(n*.75)})}else showQ()}
function quizHtml(){if(QZ.msg)return`<p class="jmlead">${SHE(QZ.msg)}</p>`;if(!QZ.qs.length)return'';
 const n=QZ.qs.length,best=SV.qbest[pk()];
 if(QZ.end)return`<div class="phres ${QZ.first===n?'ok':''}"><p class="phbig">${QZ.first===n?'✓ ':''}${QZ.first} of ${n} right first time.</p><p>${QZ.first===n?'You know where your hand sits all through this piece.':QZ.first>=Math.ceil(n*.75)?'Nearly all of them: look again at the ones you missed on the map.':'Look at the map, then try again: each new quiz picks different bars.'}</p></div>
  ${best?`<p class="small">Your best on this piece: ${best.f} of ${best.n}.</p>`:''}<div class="cxact"><button type="button" class="primary" data-sh="qz:again">Try again</button><button type="button" data-sh="view:map">See the positions map</button></div>`;
 const q=QZ.qs[QZ.k],x=q.x,A=QZ.ans,nm=notesOf(x);
 return`<p class="small">Question ${QZ.k+1} of ${n} · ${QZ.first} right first time${best?` · best ${best.f} of ${best.n}`:''}</p>
 <p class="phbig">Which position is bar ${x.bar} in?</p><p class="small">Bar ${x.bar} is selected in the music. Its notes: ${SHE(nm.join(', '))}.${x.all.length>1?' It touches more than one position: name the one most of its notes use.':''}</p>
 <div class="shlist" role="group" aria-label="Positions">${q.choices.map(l=>`<button type="button" data-sh="qa:${SHE(l)}" aria-pressed="${!!(A&&A.lab===l)}"${A&&A.ok?' disabled':''}>${A&&A.ok&&l===x.lab?'✓ ':''}${SHE(l)}</button>`).join('')}</div>
 ${A?`<div class="phres ${A.ok?'ok':''}"><p>${A.ok?`${A.shown?'Bar':'✓ Yes: bar'} ${x.bar} is in ${SHE(x.lab)}.`:`Not ${SHE(A.lab)}. Have another look at the fingers in bar ${x.bar}.`} ${A.ok?SHE(why(x)):''}${A.ok&&x.sh?' This bar has a shift, so the hand moves within it.':''}</p></div>`:''}
 <div class="cxact">${A&&A.ok?`<button type="button" class="primary" data-sh="qz:next">${QZ.k+1<n?'Next bar':'See my score'}</button>`:`<button type="button" data-sh="qz:show">Show me</button>`}${window.SCFingerboard?'<button type="button" data-sh="fbx">Fingerboard explorer</button>':''}</div>`}
/* ---- listening ---- */
async function micOn(){if(MIC.on||S.inject)return true;try{MIC.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false},video:false});
  const AC=window.AudioContext||window.webkitAudioContext;MIC.ctx=new AC();try{await MIC.ctx.resume()}catch(_){}const src=MIC.ctx.createMediaStreamSource(MIC.stream);MIC.an=MIC.ctx.createAnalyser();MIC.an.fftSize=4096;src.connect(MIC.an);MIC.tb=new Float32Array(MIC.an.fftSize);MIC.on=true;MIC.msg='';return true}
 catch(_){MIC.msg='The coach couldn’t use the microphone. Allow it in the browser, then press Play the shift again.';return false}}
function micOff(){try{if(MIC.stream)MIC.stream.getTracks().forEach(t=>t.stop());if(MIC.ctx)MIC.ctx.close()}catch(_){}Object.assign(MIC,{on:false,stream:null,ctx:null,an:null})}
const DF={d:null};
function pitchOf(x,sr){const N=Math.min(x.length,4096),tMin=Math.floor(sr/1100),tMax=Math.min(Math.floor(sr/40),N>>1),W=N-tMax;if(W<256)return null;
 const d=DF.d&&DF.d.length>=tMax+2?DF.d:(DF.d=new Float64Array(tMax+2));let run=0;d[0]=1;
 for(let t=1;t<=tMax;t++){let s=0;for(let j=0;j<W;j+=2){const v=x[j]-x[j+t];s+=v*v}run+=s;d[t]=run>0?s*t/run:1}
 let best=-1;for(let t=tMin;t<=tMax;t++)if(d[t]<.15){while(t+1<=tMax&&d[t+1]<d[t])t++;best=t;break}if(best<0)return null;
 const a=d[best-1],b=d[best],c=d[best+1]||b,den=a-2*b+c,sh=den>0?(a-c)/(2*den):0;return sr/(best+sh)}
function frame(){if(S.inject)return S.inject();if(!MIC.on||!MIC.an)return null;try{MIC.an.getFloatTimeDomainData(MIC.tb);let e=0;for(let i=0;i<MIC.tb.length;i++)e+=MIC.tb[i]*MIC.tb[i];const db=10*Math.log10(e/MIC.tb.length+1e-12);
  return{db,f:db>-50?pitchOf(MIC.tb,MIC.ctx.sampleRate):null}}catch(_){return null}}
const now=()=>S.now?S.now():performance.now();
const toM=f=>69+12*Math.log2(f/440);
/* cents from a written note, folded to the nearest octave (the guitar sounds an octave below its written notes) */
const cFold=(m,t)=>{let c=(m-t)*100;c=((c%1200)+1800)%1200-600;return c};
function tol(){const k=(()=>{try{return window.SCStrict?SCStrict.k():1}catch(_){return 1}})();try{return Math.max(6,Math.round(fbTol().c*.5*k))}catch(_){return Math.round(15*k)}}
async function listen(){const x=curSh();if(!x)return;if(!(await micOn())){draw();return}Object.assign(S,{on:true,fr:[],t0:0,lastOn:0,res:null,msg:'',live:''});clearInterval(S.tm);S.tm=setInterval(tick,25);draw()}
function stop(){S.on=false;clearInterval(S.tm);S.tm=0;micOff();draw()}
function tick(){if(!S.on)return;const t=now(),F=frame();if(!F)return;if(!S.t0){if(F.db>=-45){S.t0=t;S.lastOn=t}else return}
 if(F.db>=-52)S.lastOn=t;S.fr.push({t:(t-S.t0)/1000,db:F.db,m:F.f?toM(F.f):null});
 const el=SH$('shlive');if(el)el.textContent=`Listening… ${((t-S.t0)/1000).toFixed(1)} s`;
 if(t-S.lastOn>600||t-S.t0>8000)finish()}
/* the landing: the first time the pitch comes within 60 cents of the target and stays there for 250 ms */
function judge(x,fr,T){const P=fr.filter(f=>f.m!=null);if(P.length<6)return null;const near=f=>Math.abs(cFold(f.m,x.m1))<=60;
 let a=-1;for(let j=0;j<P.length;j++){if(!near(P[j]))continue;let k=j;while(k+1<P.length&&near(P[k+1])&&P[k+1].t-P[k].t<.1)k++;if(P[k].t-P[j].t>=.25){a=j;break}j=k}
 if(a<0){const before=P.filter(f=>Math.abs(cFold(f.m,x.m0))<=60).length;return{found:false,heardFrom:before>=4}}
 let e=a;while(e+1<P.length&&near(P[e+1])&&P[e+1].t-P[e].t<.1)e++;
 const seg=P.slice(a,e+1),med=v=>{const s=[...v].sort((p,q)=>p-q);return s.length?s[s.length>>1]:0};
 const land=med(seg.filter(f=>f.t<=seg[0].t+.15).map(f=>cFold(f.m,x.m1))),rest=seg.filter(f=>f.t>seg[0].t+.25),settled=rest.length>=3?med(rest.map(f=>cFold(f.m,x.m1))):land;
 const fromOk=P.slice(0,a).filter(f=>Math.abs(cFold(f.m,x.m0))<=60).length>=4;
 const landOk=Math.abs(land)<=T,fixed=!landOk&&Math.abs(settled)<=T;return{found:true,land,settled,landOk,fixed,ok:landOk&&Math.abs(settled)<=T*1.5,fromOk,T}}
function finish(){S.on=false;clearInterval(S.tm);S.tm=0;micOff();const x=curSh();if(!x){draw();return}
 if(!S.fr.length||(S.lastOn-S.t0)/1000<.4){S.msg='That was too short to follow. Play the note before the shift, shift, and hold the new note for a moment.';draw();return}
 const v=judge(x,S.fr,tol());S.res=v;if(v&&v.ok){S.streak++;if(S.streak>=3){const L=SV.done[pk()]||(SV.done[pk()]=[]);if(!L.includes(x.i))L.push(x.i);svSave();ccDone({tool:'shift',bar:x.bar,i:x.i})}}else S.streak=0;draw()}
function ccDone(d){try{document.dispatchEvent(new CustomEvent('sc-coach-done',{detail:d}))}catch(_){}}
const cW=c=>{const a=Math.abs(Math.round(c));return a<=3?'right in tune':`${a<=12?'a shade':a<=25?'a little':'quite'} ${c>0?'sharp':'flat'} (${a} c)`};
function words(x,v){if(!v)return'The coach couldn’t hear a clear pitch. Play a little louder, nearer the microphone.';
 if(!v.found)return v.heardFrom?`The coach heard the ${x.n0} but not a clear ${x.n1} after it. Hold the new note for a moment after you land.`:`The coach didn’t hear ${x.n0} going to ${x.n1}. Play both notes: the one before the shift, then the landing note.`;
 if(v.ok)return`✓ Landed ${cW(v.land)} on the ${x.n1}.${S.streak>=3?' Three good landings in a row: this shift is done.':` ${3-S.streak} more good ${3-S.streak===1?'landing':'landings'} in a row to finish it.`}`;
 if(v.fixed)return`You landed ${cW(v.land)}, then fixed it. That’s a good ear; now aim the slide ${v.land>0?'a little shorter':'a little further'} so you arrive in tune.`;
 return`The ${x.n1} landed ${cW(v.land)}${Math.abs(v.settled-v.land)>8?` and stayed ${cW(v.settled)}`:''}. ${v.land>0?(x.up?'You went a little too far: shorten the slide.':'You didn’t come down far enough: slide a little further.'):(x.up?'You didn’t go far enough: let the guide finger travel a little further.':'You went too far down: shorten the slide.')}`}
/* ---- hearing it ---- */
let AC=null;
function hear(slow){const x=curSh();if(!x)return 0;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume&&AC.resume()}catch(_){return 0}
 let bpm=80;try{bpm=+document.querySelector('.tempo input,#bpm').value||80}catch(_){}const spb=60/bpm*(slow?2:1),hz=m=>440*Math.pow(2,(m-69)/12);
 const t0=AC.currentTime+.1,d0=Math.max(.35,x.d0*spb),d1=Math.max(.5,x.d1*spb),o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.connect(g);g.connect(AC.destination);
 o.frequency.setValueAtTime(hz(x.m0),t0);const sl=slow?.32:.06;o.frequency.setValueAtTime(hz(x.m0),t0+d0-sl);o.frequency.exponentialRampToValueAtTime(hz(x.m1),t0+d0);
 g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(.12,t0+.04);g.gain.setValueAtTime(.12,t0+d0-sl);g.gain.linearRampToValueAtTime(slow?.07:.1,t0+d0-sl/2);g.gain.linearRampToValueAtTime(.12,t0+d0+.03);
 g.gain.setValueAtTime(.12,t0+d0+d1-.1);g.gain.exponentialRampToValueAtTime(.0001,t0+d0+d1);o.start(t0);o.stop(t0+d0+d1+.02);return d0+d1}
/* ---- drawing ---- */
const curSh=()=>{const L=shifts();if(!L.length)return null;if(S.k>=L.length)S.k=0;return L[S.k]};
function chart(x){const fr=S.fr.filter(f=>f.m!=null);if(!fr.length)return'';const W=560,H=120,T=Math.max(1,fr[fr.length-1].t),X=t=>24+t/T*(W-48);
 const lo=Math.min(x.m0,x.m1)-1.5,hi=Math.max(x.m0,x.m1)+1.5,Y=m=>{const c=x.m1+cFold(m,x.m1)/100;const v=Math.max(lo,Math.min(hi,Math.abs(c-m)<.01?m:c));return H-14-(v-lo)/(hi-lo)*(H-28)};
 const yT=m=>H-14-(m-lo)/(hi-lo)*(H-28),path=fr.map((f,j)=>`${j?'L':'M'}${X(f.t).toFixed(1)} ${yT(x.m1+cFold(f.m,x.m1)/100).toFixed(1)}`).join('');
 return`<svg class="shsvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Your pitch through the shift, with the two written notes"><line x1="24" x2="${W-24}" y1="${yT(x.m0).toFixed(1)}" y2="${yT(x.m0).toFixed(1)}" class="shref" stroke-dasharray="5 5"/><line x1="24" x2="${W-24}" y1="${yT(x.m1).toFixed(1)}" y2="${yT(x.m1).toFixed(1)}" class="shref"/>
 <text x="${W-22}" y="${(yT(x.m0)-4).toFixed(1)}" class="shtx" text-anchor="end">${SHE(x.n0)}</text><text x="${W-22}" y="${(yT(x.m1)-4).toFixed(1)}" class="shtx" text-anchor="end">${SHE(x.n1)}</text><path d="${path}" class="shln" fill="none"/></svg>
 <p class="small shkey"><span class="kd at"></span>your pitch · lines: the note before (dashed) and the landing note</p>`}
function draw(){const B=SH$('shbody');if(!B||SH$('shpanel').hidden)return;const F=fam();
 if(F==='wind'){B.innerHTML='<p class="jmlead">Shifting is for the string instruments. On sax and trumpet, the Long-tone coach and Tuning in the key help with moving cleanly between registers.</p><div class="cxact"><button type="button" data-sh="ltc">Open the Long-tone coach</button></div>';return}
 const tabs=`<div class="phtabs" role="tablist"><button type="button" role="tab" data-sh="view:shifts" aria-selected="${S.view==='shifts'}">Shifts</button><button type="button" role="tab" data-sh="view:map" aria-selected="${S.view==='map'}">Positions map</button><button type="button" role="tab" data-sh="view:quiz" aria-selected="${S.view==='quiz'}">Quiz</button></div>`;
 if(S.view==='map'){B.innerHTML=tabs+mapHtml();return}
 if(S.view==='quiz'){if(!QZ.qs.length&&!QZ.msg)quizMake();B.innerHTML=tabs+quizHtml();return}
 const L=shifts();if(!L.length){B.innerHTML=tabs+'<p class="jmlead">The coach’s fingering has no shifts in this piece: it stays in one position. Open a piece from about Grade 3 up, or one with high notes, to practise shifting.</p><div class="cxact"><button type="button" data-guide="shifting">Shifting guide</button></div>';return}
 const x=curSh(),done=SV.done[pk()]||[],v=S.res,MS=missed(),mx=MS.find(m=>m.x.i===x.i);
 B.innerHTML=`${tabs}${MS.length?`<p class="shtake"><b>From your last take:</b> ${MS.length} of ${L.length} ${L.length===1?'shift':'shifts'} landed out of tune or late. They’re marked below; start with the first.</p>`:''}<p class="small">${L.length} ${L.length===1?'shift':'shifts'} in this piece${done.length?`, ${done.filter(i=>L.some(s=>s.i===i)).length} done`:''}. Pick one, read how it goes, hear it, then play it: the coach listens for the landing note.</p>
 <div class="shlist" role="group" aria-label="Shifts in this piece">${L.map((s,j)=>`<button type="button" data-sh="k:${j}" aria-pressed="${j===S.k}">${done.includes(s.i)?'✓ ':''}Bar ${s.bar}: ${SHE(s.n0)} ${s.up?'↗':'↘'} ${SHE(s.n1)}${(()=>{const m=MS.find(q=>q.x.i===s.i);return m?` <span class="phmiss">· ${SHE(missW(m))}</span>`:''})()}</button>`).join('')}</div>
 <div class="shcard"><h3 class="phh">Bar ${x.bar}: ${SHE(x.n0)} to ${SHE(x.n1)}, ${x.p0===x.p1?'a small move':`shift ${x.up?'up':'down'}`}</h3>
 <p class="small">${SHE(x.n0)}: ${SHE(fW(x.f0))}, ${SHE(strW(x.s0))} string, ${SHE(x.p0)} → ${SHE(x.n1)}: ${SHE(fW(x.f1))}, ${SHE(strW(x.s1))} string, ${SHE(x.p1)}</p>
 ${mx?`<p class="shtake">In your take, the ${SHE(x.n1)} ${mx.kind==='missed'?'wasn’t heard':mx.kind==='late'?'came late':`landed ${Math.abs(Math.round(mx.ct||0))} c ${(mx.ct||0)>0?'sharp':'flat'}`}.</p>`:''}
 <ul class="shhow">${howWords(x).map(w=>`<li>${SHE(w)}</li>`).join('')}</ul>
 <div class="cxact"><button type="button" data-sh="slow">▶ Hear it slowly, with the slide</button><button type="button" data-sh="fast">▶ Hear it in time</button><button type="button" class="primary" data-sh="${S.on?'stop':'listen'}">${S.on?'■ Stop':'🎙 Play the shift'}</button><button type="button" data-sh="show">Show it in the music</button></div>
 <p class="phlive" id="shlive" aria-live="polite">${S.on?`Listening: play ${SHE(x.n0)}, shift, and hold ${SHE(x.n1)}.`:''}</p>${MIC.msg?`<p class="jmwarn">${SHE(MIC.msg)}</p>`:''}${S.msg?`<p>${SHE(S.msg)}</p>`:''}
 ${v!==undefined&&(v||S.res===null&&S.fr.length)?`${chart(x)}<div class="phres ${v&&v.ok?'ok':''}"><p class="phbig">${SHE(words(x,v))}</p></div>`:''}
 <p class="small">Landing counts as in tune within ${tol()} cents (half your level’s tuning window${window.SCStrict&&SCStrict.name()!=='Normal'?`, set to ${SHE(SCStrict.name())} by your teacher`:''}).</p>
 <div class="cxact"><button type="button" data-guide="shifting">Shifting guide</button></div></div>`}
document.head.insertAdjacentHTML('beforeend',`<style id="shstyle">#shpanel{z-index:58}#shpanel button{min-height:40px}#shpanel button.primary{background:var(--ink);color:var(--card)}.shlist{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.shlist [aria-pressed=true]{background:var(--ink);color:var(--card)}
.shcard{border-top:1px solid var(--line);margin-top:8px;padding-top:4px}.shhow{margin:6px 0;padding-left:18px}.shhow li{margin:3px 0}.shsvg{width:100%;max-width:640px;height:auto;border:1px solid var(--line);border-radius:10px;background:var(--card);margin-top:6px}.shref{stroke:var(--mute);stroke-width:1.5}.shln{stroke:#1f8f84;stroke-width:2.5}.shtx{font:12px Inter,system-ui,sans-serif;fill:var(--mute)}.shtake{border-left:4px solid #e0662a;padding:4px 8px;margin:6px 0;background:var(--card)}.shmapw{overflow-x:auto;max-width:100%;border:1px solid var(--line);border-radius:10px;background:var(--card);margin-top:6px}.shmap{display:block}.shgrid{stroke:var(--line);stroke-width:1}.shpos{stroke:#1f8f84;stroke-width:3}.shcell{fill:transparent}.shbar{cursor:pointer}.shbar:hover .shcell,.shbar:focus .shcell{fill:rgba(31,143,132,.08)}.shbar.on .shcell{fill:rgba(230,168,23,.22)}.shdot{fill:#e0662a}</style>`);
document.body.insertAdjacentHTML('beforeend',`<aside class="cpanel" id="shpanel" hidden aria-label="Shifting coach"><div class="cphead"><h2 style="margin:0">Shifting coach</h2><button type="button" id="shX" aria-label="Close the shifting coach">✕</button></div><div class="cpin" id="shbody"></div></aside>`);
const SB={back:null};
function open(){const P=SH$('shpanel');if(P.hidden){SB.back=document.activeElement;if(!S.pick){const MS=missed();if(MS.length){S.k=MS[0].j;S.res=undefined;S.fr=[];S.streak=0;S.view='shifts'}}}S.pick=false;P.hidden=false;draw();SH$('shX').focus()}
function close(){stop();SH$('shpanel').hidden=true;const b=SB.back;SB.back=null;if(b&&b.isConnected&&b.focus)b.focus()}
function openAt(i){S.pick=true;S.view='shifts';const L=shifts(),j=L.findIndex(s=>s.i===i);S.k=j>=0?j:0;S.res=undefined;S.fr=[];S.streak=0;S.msg=j<0&&L.length?'That note doesn’t come after a shift. Here are the shifts in this piece.':'';open();return j}
function openBar(bar){S.pick=true;S.view='shifts';const L=shifts(),j=L.findIndex(s=>s.bar===bar);S.k=j>=0?j:0;S.res=undefined;S.fr=[];S.streak=0;S.msg=j<0&&L.length?`No shift starts in bar ${bar}. Here are the shifts in this piece.`:'';open();return j}
SH$('shX').addEventListener('click',close);
SH$('shpanel').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}else if((e.key==='Enter'||e.key===' ')&&e.target.closest&&e.target.closest('g[data-sh]')){e.preventDefault();e.target.closest('g[data-sh]').dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
SH$('shpanel').addEventListener('click',e=>{const b=e.target.closest('[data-sh]');if(!b)return;const a=b.dataset.sh;
 if(a.startsWith('view:')){stop();const v=a.slice(5);if(v==='quiz'&&S.view!=='quiz')quizMake();S.view=v;draw()}
 else if(a.startsWith('qa:')){answer(b.dataset.sh.slice(3));draw();try{const r=SH$('shbody').querySelector('.phres');if(r&&r.scrollIntoView)r.scrollIntoView({block:'nearest'})}catch(_){}}
 else if(a==='qz:next'){nextQ();draw()}else if(a==='qz:again'){quizMake();draw()}
 else if(a==='qz:show'){const q=QZ.qs[QZ.k];if(q){if(QZ.tries===0)QZ.tries=1;QZ.ans={lab:q.x.lab,ok:true,shown:true}}draw()}
 else if(a.startsWith('bar:')){const M=barMap(),x=M.find(q=>q.bar===+a.slice(4));if(x)try{setCur(x.i0)}catch(_){}setTimeout(draw,30)}
 else if(a.startsWith('k:')){stop();S.k=+a.slice(2);S.res=undefined;S.fr=[];S.streak=0;S.msg='';draw()}
 else if(a==='slow')hear(true);else if(a==='fast')hear(false);else if(a==='listen')listen();else if(a==='stop')stop();
 else if(a==='show'){const x=curSh();if(x)try{setCur(x.from)}catch(_){}}
 else if(a==='ltc'){try{SCLongTone.open()}catch(_){}}
 else if(a==='fbx'){try{SCFingerboard.open()}catch(_){}}});
S.res=undefined;
const menu=o=>(window.SCMenuQueue=window.SCMenuQueue||[]).push(['add',o]);
menu({menu:'Tools',id:'cx-posmap',label:'Positions map: which position each bar is in…',run:()=>openMap(),group:'Practice tools',order:62.5,keywords:'positions map fingerboard position shifts hand high position thumb neck'});
menu({menu:'Tools',id:'cx-shift',label:'Shifting coach: practise the shifts in this piece…',run:()=>open(),group:'Practice tools',order:62,keywords:'shift shifting position change guide finger slide landing intonation high position thumb'});
function openMap(){S.pick=true;S.view='map';open()}
function openQuiz(){S.pick=true;quizMake();S.view='quiz';open()}
menu({menu:'Tools',id:'cx-posquiz',label:'Positions quiz: which position is this bar in?…',run:()=>openQuiz(),group:'Practice tools',order:62.6,keywords:'positions quiz game test position fingerboard hand which position bar'});
window.SCShift={open,close,openBar,openAt,openMap,openQuiz,missed,fbButton,howWords,_t:{QZ,quizMake,answer,nextQ,why,barMap,mapHtml,S,SV,shifts,howWords,judge,words,hear,listen,finish,tick,cFold,tol,cur:curSh}};
})();
/* ---- end shifting coach ---- */
