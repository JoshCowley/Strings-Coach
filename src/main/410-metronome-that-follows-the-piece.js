/* ===================== Metronome that follows the piece (Dec 2026) =====================
   The toolbar metronome now takes its time signature and tempo from the piece in the main window, at the place you are in it:
   - while the music plays it clicks on the written beats of each bar (as before), with beat 1 highest and, in 6/8, 9/8 and 12/8,
     the start of each group of three a little higher; fast compound bars click only the main beats;
   - when the music is stopped (or in Wait for me) it keeps time with the bar the cursor is in: that bar's time signature and the
     tempo the piece has there (tempo changes inside the piece are followed), times your speed setting;
   - the metronome button on the bottom ribbon shows the time signature it is following, and flashes on each beat.
   Runs inside the main script (replaces buildBeats, click and metroTick in place). */
{
const MT$=id=>document.getElementById(id);
const mtMeas=()=>song&&song.measures&&song.measures.length?song.measures:null;
function mtMI(q){const M=mtMeas();if(!M)return -1;let i=0;while(i+1<M.length&&M[i+1].q<=q+1e-6)i++;return i}
/* tempo of the piece (quarter notes a minute) at a place in it, from the timing of the notes around it */
function mtBpmAt(q){
 const ev=events;if(!ev||ev.length<2)return baseBpm();
 let i=0;while(i+1<ev.length&&ev[i+1].q<=q+1e-6)i++;
 let j=i+1;while(j<ev.length&&ev[j].q<=ev[i].q+1e-6)j++;
 let v;
 if(j<ev.length)v=60*(ev[j].q-ev[i].q)/(ev[j].t-ev[i].t);
 else{let k=i-1;while(k>=0&&ev[k].q>=ev[i].q-1e-6)k--;v=k>=0?60*(ev[i].q-ev[k].q)/(ev[i].t-ev[k].t):baseBpm()}
 return isFinite(v)&&v>0?Math.round(v*10)/10:baseBpm();
}
/* which beats are louder: 2 = beat 1, 1 = start of a group inside the bar, 0 = other beats */
function mtLv(M){const B=Math.max(1,M.beats|0),bt=M.bt|0,L=Array(B).fill(0);L[0]=2;
 if(bt>=8&&B>3&&B%3===0)for(let b=3;b<B;b+=3)L[b]=1;
 else if(bt>=8&&B===5)L[3]=1;
 else if(bt>=8&&B===7){L[2]=1;L[4]=1}
 return L}
const mtComp=M=>(M.bt|0)>=8&&(M.beats|0)>3&&(M.beats|0)%3===0;
/* where the metronome is following: the playhead while playing, otherwise the selected note */
function mtQ(){if(!events.length)return 0;let i=cur<0?0:cur;if(playing){try{i=findEv(songT())}catch(_){}}const e=events[Math.max(0,Math.min(events.length-1,i))];return e?e.q:0}
function mtNow(){
 const M=mtMeas(),q=mtQ();
 if(!M||!events.length){const b=Math.max(20,+$('bpm').value||60);return{beats:4,bt:4,qbpm:b,bpm:b,per:60/b,L:[2,0,0,0],cmp:false,key:'4/4',none:true}}
 const m=M[Math.max(0,mtMI(q))],qb=mtBpmAt(q),bpm=qb*RATE,per=60/bpm*4/(m.bt||4);
 return{beats:m.beats||4,bt:m.bt||4,qbpm:qb,bpm,per,L:mtLv(m),cmp:mtComp(m),key:(m.beats||4)+'/'+(m.bt||4)};
}
/* how a musician would write the beat: ♩ = 96, ♩. = 60, ♪ = 160, half note = 48 */
function mtBeatTxt(F){const r=x=>Math.round(x);
 if(F.cmp)return{s:'♩. = '+r(F.bpm/1.5),w:'dotted crotchet (dotted quarter note) = '+r(F.bpm/1.5)};
 if(F.bt===8)return{s:'♪ = '+r(F.bpm*2),w:'quaver (eighth note) = '+r(F.bpm*2)};
 if(F.bt===2)return{s:'𝅗𝅥 = '+r(F.bpm/2),w:'minim (half note) = '+r(F.bpm/2)};
 if(F.bt===16)return{s:'♬ = '+r(F.bpm*4),w:'semiquaver (sixteenth note) = '+r(F.bpm*4)};
 return{s:'♩ = '+r(F.bpm),w:'crotchet (quarter note) = '+r(F.bpm)}}

/* beats while playing: the written beats of every bar, with louder beats marked */
buildBeats=function(){
 metroBeats=[];if(!song||!song.measures||!events.length)return;
 const ev=events,qt=q=>{let i=0;while(i+1<ev.length&&ev[i+1].q<=q)i++;const a=ev[i],b=ev[i+1];if(!b||b.q===a.q){const sp=60/baseBpm();return a.t+(q-a.q)*sp}return a.t+(q-a.q)*(b.t-a.t)/(b.q-a.q)};
 for(const M of song.measures){const step=4/(M.bt||4),L=mtLv(M),cp=mtComp(M);
  for(let b=0;b<(M.beats||4);b++){const q=M.q+b*step,t=qt(q);if(t<=dur+.01)metroBeats.push({t,acc:b===0,lvl:L[b]||0,dt:Math.max(.01,qt(q+step)-t),cmp:cp})}}
};
/* the click: three pitches (beat 1, group start, other beats); flashes the ribbon button on time */
click=function(at,acc){
 const lv=acc===true?2:acc===false||acc==null?0:Math.max(0,Math.min(2,acc|0));
 const o=ac.createOscillator(),g=ac.createGain(),vol=Math.max(.0002,(+$('mvol').value||.5)*[.8,.9,1][lv]);
 o.frequency.value=[1050,1300,1600][lv];o.connect(g);g.connect(ac.destination);
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+.002);g.gain.exponentialRampToValueAtTime(.0001,at+.05);o.start(at);o.stop(at+.06);
 mtFlash(at,lv);
};
function mtFlash(at,lv){const b=document.querySelector('#scrail [data-rk="metro"],#scrailtp [data-rk="metro"]');if(!b||!ac)return;
 setTimeout(()=>{b.classList.add(lv===2?'mtfl2':'mtfl');setTimeout(()=>b.classList.remove('mtfl','mtfl2'),110)},Math.max(0,(at-ac.currentTime)*1000))}
metroTick=function(){
 if(!$('metro').checked||!ac)return;
 if(playing){
  while(mIdx<metroBeats.length&&metroBeats[mIdx].t<songT()+.2){const b=metroBeats[mIdx++];const at=t0+(b.t-off)/rate();
   if(b.cmp&&!b.lvl&&b.dt/rate()<.3)continue; /* fast 6/8, 9/8, 12/8: main beats only */
   if(at>ac.currentTime-.01)click(Math.max(at,ac.currentTime),b.lvl!=null?b.lvl:b.acc)}
  return}
 mFree=null; /* the tick box never runs a click of its own: clicks only come from the playback's beats */
};
/* the ribbon's metronome button says what it follows */
document.head.insertAdjacentHTML('beforeend',`<style id="mtcss">
#scrail [data-rk="metro"] .mtsig,#scrailtp [data-rk="metro"] .mtsig{font:600 12px/1 Inter,system-ui,sans-serif;margin-left:6px;padding:2px 5px;border-radius:5px;background:var(--line);color:var(--ink)}
#scrail [data-rk="metro"].mtfl,#scrailtp [data-rk="metro"].mtfl{background:color-mix(in srgb,var(--acc) 22%,var(--bg))}
#scrail [data-rk="metro"].mtfl2,#scrailtp [data-rk="metro"].mtfl2{background:color-mix(in srgb,var(--acc) 45%,var(--bg))}
#scrail.cmp [data-rk="metro"] .mtsig{margin-left:3px}
#scrail [data-rk="metro"] .mtbox,#scrailtp [data-rk="metro"] .mtbox{display:inline-block;box-sizing:border-box;width:15px;height:15px;margin-right:6px;vertical-align:-2px;border:2px solid currentColor;border-radius:4px;position:relative;opacity:.75}
#scrail [data-rk="metro"][aria-checked="true"] .mtbox,#scrailtp [data-rk="metro"][aria-checked="true"] .mtbox{background:var(--acc);border-color:var(--acc);opacity:1}
#scrail [data-rk="metro"][aria-checked="true"] .mtbox::after,#scrailtp [data-rk="metro"][aria-checked="true"] .mtbox::after{content:"";position:absolute;left:3.5px;top:0;width:4px;height:8px;border:solid #fff;border-width:0 2px 2px 0;transform:rotate(45deg)}
#scrail.cmp [data-rk="metro"] .mtbox{margin-right:3px}
</style>`);
let mtLast='';
function mtLabel(){
 const b=document.querySelector('#scrail [data-rk="metro"],#scrailtp [data-rk="metro"]');if(!b)return;
 const F=mtNow(),T=mtBeatTxt(F),sig=F.none?'':F.key,on=!!(MT$('metro')||{}).checked,key=sig+'|'+T.s+'|'+on;if(b.getAttribute('aria-checked')!==String(on))b.setAttribute('aria-checked',String(on));if(key===mtLast&&b.querySelector('.mtsig'))return;mtLast=key;
 b.setAttribute('role','checkbox');
 b.innerHTML='<span class="mtbox" aria-hidden="true"></span>Metronome'+(sig?` <span class="mtsig">${sig}</span>`:'');
 const t=(on?'Metronome ticked: one bar of count-in, then a click in time with the music all through the piece':'Metronome not ticked: one bar of count-in, then just the music')+(F.none?'.':`. It follows the piece here, ${F.key} time at ${T.w} a minute. Beat 1 is the highest click.`);
 b.title=t;b.setAttribute('aria-label',t);
 const m=MT$('metro');if(m){const l=m.closest('label');if(l)l.title=t}
}
setInterval(()=>{try{mtLabel()}catch(_){}},300);
/* Metronome tick box (Dec 18, v2): the tick box never runs a click of its own. Clicks only come from the playback's own beat
   positions (metroBeats), so they stay in time with the music, tempo changes included. Every play-through starts with one bar
   of count-in on that same beat grid: ticked, the click carries on through the piece; unticked, you hear just the music.
   The count-in for Marked play-through and the Looper uses the same grid. */
function mtPlan(pos){
 if(!metroBeats.length)buildBeats();const B=metroBeats;if(!B.length||!ac)return null;
 let k=B.findIndex(b=>b.t>=pos-1e-6);if(k<0)k=B.length-1;
 let j0=k;while(j0>0&&B[j0].lvl!==2)j0--;let j1=j0+1;while(j1<B.length&&B[j1].lvl!==2)j1++;
 const n=Math.max(1,j1-j0),dt=B[k].dt,r=rate(),list=[];
 for(let j=n;j>=1;j--){const t=B[k].t-j*dt,p=j0+(((k-j-j0)%n)+n)%n,lvl=B[p]?B[p].lvl||0:0;list.push({t,lvl,skip:!!(B[k].cmp&&!lvl&&dt/r<.3)})}
 const T0=ac.currentTime+.12+(pos-list[0].t)/r;
 for(const c of list)c.at=T0+(c.t-pos)/r;
 return{T0,list,n:list.filter(c=>!c.skip).length};
}
function mtRunPlan(P,each,done){let i=0;const tm=setInterval(()=>{
  if(each&&each()===false){clearInterval(tm);return}
  while(i<P.list.length&&P.list[i].at<ac.currentTime+.12){const c=P.list[i++];if(!c.skip)click(Math.max(c.at,ac.currentTime),c.lvl)}
  if(i>=P.list.length&&ac.currentTime>=P.T0-.06){clearInterval(tm);done()}},20);return tm}
let mtCI=null;
function mtCIStop(){if(!mtCI)return;clearInterval(mtCI.tm);mtCI=null;try{syncPlay()}catch(_){}}
async function mtGo(){
 if(!events.length)return;
 if(off>=dur-.05){off=0;setCur(0);off=0}
 if($('snd').checked){audio();const b=banks[inst.id]||{};if(b.state==='loading'){$('play').textContent='Loading…';await b.p}}
 audio();const P=ac?mtPlan(off):null;if(!P){await play();return}
 if(typeof presFade==='function')presFade(true);
 const me={tm:0};mtCI=me;$('play').textContent='Count-in…';
 me.tm=mtRunPlan(P,()=>mtCI===me,()=>{mtCI=null;play().then(()=>{if(playing&&ac)t0=Math.max(ac.currentTime,P.T0)})});
}
/* Marked play-through and the Looper: same count-in (the page's countIn() hands over to this, so its recording wrapper stays), on the playback's beat grid, from the position they start at (off) */
function mtCountIn(){return new Promise(res=>{
 audio();const P=ac?mtPlan(off):null;if(!P){res(ac?ac.currentTime:0);return}
 try{prMsg(`Count-in: ${P.n} beats…`)}catch(_){}
 mtRunPlan(P,()=>{if(typeof PR!=='undefined'&&!PR.running){res(P.T0);return false}},()=>res(P.T0));
})}
const mtStop0=stop;stop=function(){mtCIStop();return mtStop0.apply(this,arguments)};
document.addEventListener('click',e=>{
 const p=$('play');if(!p||!e.target||!(e.target===p||p.contains(e.target)))return;
 if(practising())return;
 if(mtCI){e.stopImmediatePropagation();e.preventDefault();mtCIStop();return}
 if(playing||!events.length)return;
 e.stopImmediatePropagation();e.preventDefault();mtGo();
},true);
document.addEventListener('keydown',e=>{
 if(e.key!==' '||e.repeat||e.defaultPrevented)return;
 const tg=e.target;if(tg&&tg.closest&&(tg.closest('select,input:not([type=checkbox]):not([type=range]),textarea,button,[contenteditable="true"]')))return;
 const ms=document.getElementById('mspanel');if(ms&&!ms.hidden)return;
 if(mtCI){e.preventDefault();e.stopImmediatePropagation();mtCIStop();return}
 if(playing||!events.length||practising())return;
 e.preventDefault();e.stopImmediatePropagation();mtGo();
},true);
window.SCMetro={now:mtNow,bpmAt:mtBpmAt,levels:mtLv,beatText:mtBeatTxt,label:mtLabel,measureAt:mtMI,q:mtQ,go:mtGo,counting:()=>!!mtCI,plan:mtPlan,countIn:mtCountIn};
}

