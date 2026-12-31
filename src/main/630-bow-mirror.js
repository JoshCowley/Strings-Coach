/* ===================== Bow mirror (creative thread, round 2, 22 Dec 2026) =====================
   A camera mirror with guide lines. The student drags two dots onto the ends of the bridge; the coach draws the bridge line and
   the three contact-point lanes, and (experimental) estimates the bow's angle from movement: frames are shrunk to 96x72,
   differenced, and the moving pixels near the bridge give a principal direction (weighted PCA). A straight bow moves parallel
   to the bridge. Posture lines (centre and level) work for every instrument. The picture never leaves the device: nothing is
   recorded or saved, and the camera stops when the panel closes. Panel #bmpanel; Tools and Practice menu id cx-bow;
   window.SCBowMirror {open, close, analyse}. localStorage sc-bowmirror (dot positions, lane width, sides, posture lines, best game score).
   Round 3: the contact-point game. Six rounds ask for a sound (forte and bright, mezzo-forte and warm, piano and veiled); the student bows
   in the matching lane (bridge, middle, fingerboard) with a fairly straight bow until the hold bar fills. No sound is measured: the lane
   comes from the camera only.
   Round 4: the sound check. The microphone listens during each round (one open string all game keeps it fair); while the bow is in the lane,
   loudness (RMS dB) and brightness (spectral centroid, 80 Hz–8 kHz) are collected, and each round is compared with the one before: towards
   the bridge should sound brighter or stronger, towards the fingerboard softer or more veiled. The lane still decides the star; the sound
   check adds a ♪ and a sentence. If the microphone isn't allowed, the game carries on with the camera alone. Nothing is recorded. */
(()=>{ /* its own function scope: in a plain block, function declarations also land on window (sloppy mode), and overwrote page functions such as spell and micOn */
const B$=id=>document.getElementById(id);
const BMD={p1:[.36,.58],p2:[.64,.58],flip:false,grid:true,lane:1,glane:1,gp1:[.72,.46],gp2:[.72,.62],gflip:false,best:0,v:2};
/* lane = bridge-to-fingerboard distance in bridge widths (about 1 on violin, viola and cello); v:1 saves had a lane far too narrow */
const BS=(()=>{try{const o=Object.assign({},BMD,JSON.parse(localStorage.getItem('sc-bowmirror')||'{}'));if(o.v!==2){o.lane=BMD.lane;o.v=2}return o}catch(_){return Object.assign({},BMD)}})();
const bmSave=()=>{try{localStorage.setItem('sc-bowmirror',JSON.stringify({p1:BS.p1,p2:BS.p2,flip:BS.flip,grid:BS.grid,lane:BS.lane,best:BS.best||0,fu:BS.fu,tu:BS.tu,dd:BS.dd||{},tab:BS.tab||'bow',glane:BS.glane||1,gp1:BS.gp1,gp2:BS.gp2,gflip:!!BS.gflip,gbest:BS.gbest||0,v:2}))}catch(_){}};
const AW=96,AH=72,STRAIGHT=6,CLOSE=12;
const BM={on:false,stream:null,prev:null,tm:0,raf:0,drag:null,frozen:false,ang:null,sang:null,off:null,moving:false,hist:[],msg:'',tot:0,ok:0};
const bowedNow=()=>{try{return !!inst.bowed}catch(_){return true}};
const guitarNow=()=>{try{return !inst.bowed&&!inst.wind}catch(_){return false}},dotsNow=()=>bowedNow()||guitarNow();
/* the bow from two frames: prev and cur are grey Uint8Arrays (w×h, already mirrored like the screen); g = {p1,p2,lane} in 0–1 screen units.
   Returns null when too little moves near the bridge, else {ang (0–90° from the bridge line), off (signed distance of the bow line from the
   bridge centre, in bridge lengths; + = towards the fingerboard side), n (moving pixels)}. */
function analyse(prev,cur,w,h,g){if(!prev||!cur)return null;
 const ax=g.p1[0]*w,ay=g.p1[1]*h,bx=g.p2[0]*w,by=g.p2[1]*h,L=Math.hypot(bx-ax,by-ay);if(L<4)return null;
 const ux=(bx-ax)/L,uy=(by-ay)/L,vx=-uy*(g.flip?-1:1),vy=ux*(g.flip?-1:1),cx=(ax+bx)/2,cy=(ay+by)/2;
 let W=0,sx=0,sy=0,n=0;const pts=[];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,d=Math.abs(cur[i]-prev[i]);if(d<18)continue;
  const rx=x-cx,ry=y-cy,u=rx*ux+ry*uy,v=rx*vx+ry*vy;if(Math.abs(u)>L*2.6||Math.abs(v)>L*Math.max(.9,(g.lane||1)*1.4))continue;
  const wt=d-12;pts.push(x,y,wt);W+=wt;sx+=wt*x;sy+=wt*y;n++}
 if(n<Math.max(24,w*h*.004))return null;
 const mx=sx/W,my=sy/W;let sxx=0,syy=0,sxy=0;for(let k=0;k<pts.length;k+=3){const dx=pts[k]-mx,dy=pts[k+1]-my,wt=pts[k+2];sxx+=wt*dx*dx;syy+=wt*dy*dy;sxy+=wt*dx*dy}
 const th=.5*Math.atan2(2*sxy,sxx-syy),px=Math.cos(th),py=Math.sin(th);
 const l1=(sxx+syy)/2+Math.sqrt(((sxx-syy)/2)**2+sxy*sxy),l2=(sxx+syy)/2-Math.sqrt(((sxx-syy)/2)**2+sxy*sxy);
 if(l1<=0||l2/l1>.5)return {ang:null,off:null,n}; /* a blob, not a line: no clear direction */
 /* signed angle from the bridge line to the bow line (lines have no direction, so fold into ±90°) */
 let sang=Math.atan2(ux*py-uy*px,ux*px+uy*py)*180/Math.PI;if(sang>90)sang-=180;if(sang<-90)sang+=180;
 /* where the bow line crosses the bridge centre's perpendicular (c + s·v = m + t·p), in bridge lengths from the bridge */
 const cr=(ax2,ay2,bx2,by2)=>ax2*by2-ay2*bx2,dn=cr(vx,vy,px,py);const off=Math.abs(dn)>.2?cr(mx-cx,my-cy,px,py)/dn/L:null;
 return{ang:Math.abs(sang),sang,off,n}}
function laneOf(off){if(off==null)return null;const k=BS.lane;return off<k*.33?'near the bridge':off<k*.8?'in the middle lane':off<k*1.15?'near the fingerboard':'over the fingerboard'}
/* ---- the contact-point game ---- */
const LANES={bridge:[-.15,.33],middle:[.33,.8],board:[.8,1.15]}; /* in lane widths from the bridge */
const ASKS=[
 {k:'bridge',t:'Forte, bright and ringing',how:'Bow near the bridge, with more weight and a slower bow.'},
 {k:'board',t:'Piano, soft and veiled',how:'Bow near the fingerboard (sul tasto), lightly, with a faster bow.'},
 {k:'middle',t:'Mezzo-forte, warm and easy',how:'Bow halfway between the bridge and the fingerboard.'},
 {k:'bridge',t:'A big, singing climax',how:'Lean into the string near the bridge and keep the bow slow.'},
 {k:'board',t:'An echo, far away',how:'Float the bow over the end of the fingerboard, very light.'},
 {k:'middle',t:'A calm, even melody',how:'Settle the bow in the middle lane and keep it there.'},
 {k:'board',t:'Pianissimo, like a whisper',how:'Light and fast, near the fingerboard.'},
 {k:'bridge',t:'Fortissimo, bold and strong',how:'Close to the bridge, plenty of weight, slow bow.'}];
const GM={on:false,i:0,list:[],hold:0,t0:0,last:0,stars:0,res:[],msg:'',msgT:0,snd:[],cur:[],notes:0,checks:0};
/* ---- the sound check ---- */
const SND={on:false,stream:null,ctx:null,an:null,fb:null,tb:null,msg:''};
const RANK={board:0,middle:1,bridge:2},SC={minDb:-55,cent:.05,db:2,min:5};
/* loudness and brightness of one moment: td = time-domain samples, fd = magnitude spectrum in dB (analyser bins), sr = sample rate */
function soundStats(td,fd,sr){let e=0;for(let i=0;i<td.length;i++)e+=td[i]*td[i];const db=10*Math.log10(e/Math.max(1,td.length)+1e-12);if(db<SC.minDb)return null;
 const bin=sr/(2*fd.length);let w=0,f=0;for(let k=Math.max(1,Math.floor(80/bin));k<fd.length&&k*bin<=8000;k++){const p=Math.pow(10,fd[k]/10);w+=p;f+=p*k*bin}return w>0?{db,cent:f/w}:null}
const med=a=>{const b=a.slice().sort((x,y)=>x-y);return b[b.length>>1]};
/* compare this round's sound with the round before: dir +1 = should be brighter or stronger, −1 = softer or more veiled */
function soundVerdict(prevK,prev,k,cur){if(!prev||!cur)return null;const dir=Math.sign(RANK[k]-RANK[prevK]);if(!dir)return null;
 const r=cur.cent/prev.cent-1,d=cur.db-prev.db,up=dir*r>=SC.cent||dir*d>=SC.db,wrong=dir*r<=-SC.cent&&dir*d<=-SC.db;return{dir,ok:up&&!wrong,r,d}}
async function sndOn(){if(SND.on)return true;try{SND.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false},video:false});
  const AC=window.AudioContext||window.webkitAudioContext;SND.ctx=new AC();try{await SND.ctx.resume()}catch(_){}const src=SND.ctx.createMediaStreamSource(SND.stream);SND.an=SND.ctx.createAnalyser();SND.an.fftSize=2048;SND.an.smoothingTimeConstant=0;src.connect(SND.an);
  SND.fb=new Float32Array(SND.an.frequencyBinCount);SND.tb=new Float32Array(SND.an.fftSize);SND.on=true;SND.msg='';return true}
 catch(e){SND.msg=e&&e.name==='NotAllowedError'?'The microphone wasn’t allowed, so the game checks the bow with the camera only.':'The microphone couldn’t start, so the game checks the bow with the camera only.';return false}}
function sndOff(){if(SND.stream)SND.stream.getTracks().forEach(t=>t.stop());try{SND.ctx&&SND.ctx.close()}catch(_){}Object.assign(SND,{on:false,stream:null,ctx:null,an:null})}
function sndRead(){if(!SND.on||!SND.an)return null;try{SND.an.getFloatTimeDomainData(SND.tb);SND.an.getFloatFrequencyData(SND.fb);return soundStats(SND.tb,SND.fb,SND.ctx.sampleRate)}catch(_){return null}}
const HOLD=2000,ROUND=20000,GN=6;
function inLane(off,k){if(off==null)return false;const r=LANES[k],v=off/BS.lane;return v>=r[0]&&v<r[1]}
function gameStart(){if(DM.on)distStop();if(PL.on)planStop();BS.tab='contact';bmSave();applyTab();const pool=ASKS.slice();const L=[];while(L.length<GN){const c=pool.splice(Math.floor(Math.random()*pool.length),1)[0];if(L.length&&L[L.length-1].k===c.k&&pool.some(x=>x.k!==c.k)){pool.push(c);continue}L.push(c)}
 Object.assign(GM,{on:true,i:0,list:L,hold:0,t0:performance.now(),last:performance.now(),stars:0,res:[],msg:'',snd:[],cur:[],notes:0,checks:0});if(!BM.on)camOn();sndOn().then(()=>drawGame());drawPanel()}
function gameStop(){GM.on=false;GM.msg='';sndOff();drawPanel()}
/* called with each camera reading; dt from the last reading */
function gameTick(now){if(!GM.on||GM.i>=GM.list.length)return;const a=GM.list[GM.i],dt=Math.min(250,now-GM.last);GM.last=now;
 const good=BM.moving&&BM.ang!=null&&BM.ang<=CLOSE&&inLane(BM.off,a.k);if(good){GM.hold+=dt;const st=GM.inject?GM.inject():sndRead();if(st)GM.cur.push(st)}
 if(GM.hold>=HOLD){GM.res.push(true);GM.stars++;GM.msg='Got it!'+soundNote(a);GM.msgT=now;next(now)}
 else if(now-GM.t0>ROUND){GM.res.push(false);GM.snd[GM.i]=null;GM.msg='Let’s try another one.';GM.msgT=now;next(now)}}
/* the round's sound (median of the moments in the lane) and a sentence about it */
function soundNote(a){const cur=GM.cur.length>=SC.min?{db:med(GM.cur.map(x=>x.db)),cent:med(GM.cur.map(x=>x.cent))}:null;GM.snd[GM.i]=cur?Object.assign({k:a.k},cur):null;
 if(!SND.on&&!GM.inject)return'';if(!cur)return' (The microphone didn’t hear enough of this one.)';
 let p=null;for(let j=GM.i-1;j>=0;j--)if(GM.snd[j]){p=GM.snd[j];break}
 if(!p)return' Sound saved: the next rounds are compared with it.';const v=soundVerdict(p.k,p,a.k,cur);if(!v)return'';GM.checks++;if(v.ok)GM.notes++;GM.resS=GM.resS||[];GM.resS[GM.i]=v.ok;
 return v.ok?(v.dir>0?' ♪ It sounded brighter and stronger than the last one.':' ♪ It sounded softer and more veiled than the last one.'):(v.dir>0?' The sound didn’t get brighter yet: add weight and slow the bow a little.':' The sound didn’t get softer yet: lighten the bow and move it a little faster.')}
function next(now){GM.i++;GM.hold=0;GM.t0=now;GM.cur=[];if(GM.i>=GM.list.length){if(GM.stars>(BS.best||0)){BS.best=GM.stars;bmSave()}}drawGame()}
function gameHint(){const a=GM.list[GM.i];if(!a)return'';if(!BM.moving||BM.off==null)return'Start a long, slow bow.';if(BM.ang>CLOSE)return'Straighten the bow first: keep it parallel to the bridge.';
 const v=BM.off/BS.lane,r=LANES[a.k];return v<r[0]?'Move the bow a little towards the fingerboard.':v>=r[1]?'Move the bow a little towards the bridge.':'That’s the spot: hold it there…'}
function drawGame(){const G=B$('bmgame'),G2=B$('bmgame2');if(!G||!G2)return;G2.innerHTML='';if(!bowedNow()){if(guitarNow())drawGG();else G.innerHTML='';return}
 if(!GM.on){G.innerHTML='';G2.innerHTML=`<h3>Contact-point game</h3><p class="small">The coach asks for a sound; you find it by bowing in the right lane: near the bridge for a bright, strong sound, near the fingerboard for a soft, veiled one, the middle for a warm one. The microphone checks that the sound really changes, so play one open string all the way through. ${GN} rounds.${BS.best?` Your best: ${BS.best} of ${GN}.`:''}</p><button type="button" class="primary" data-bm="game">Play the contact-point game</button>`;return}
 if(GM.i>=GM.list.length){G.innerHTML=`<h3>Contact-point game</h3><p class="bmread">${GM.stars} of ${GN} sounds found${GM.stars===GN?': every one!':'.'}</p><p class="bmstars" aria-hidden="true">${GM.res.map((r,j)=>(r?'★':'☆')+(GM.resS&&GM.resS[j]?'♪':'')).join(' ')}</p>${GM.checks?`<p>The sound changed the right way ${GM.notes} of ${GM.checks} times.</p>`:''}${GM.msg?`<p class="small">Last round: ${CXE2(GM.msg)}</p>`:''}<p class="small">${GM.stars>=GN-1?'Your bow knows where the sound lives. Try it in a piece: choose a lane for each phrase.':'The lanes take practice. Watch the teal band while you bow, and move slowly between lanes.'}</p><div class="bmctl"><button type="button" class="primary" data-bm="game">Play again</button><button type="button" data-bm="gameoff">Done</button></div>`;return}
 const a=GM.list[GM.i],p=Math.min(1,GM.hold/HOLD),tl=Math.max(0,Math.ceil((ROUND-(performance.now()-GM.t0))/1000));
 G.innerHTML=`<h3>Contact-point game · ${GM.i+1} of ${GN}</h3><p class="bmask">${CXE2(a.t)}</p><p>${CXE2(a.how)}</p>
 <div class="bmhold" role="progressbar" aria-label="Hold" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(p*100)}"><i style="width:${Math.round(p*100)}%"></i></div>
 <p class="bmhint" aria-live="polite">${CXE2(GM.msg&&performance.now()-GM.msgT<3000?GM.msg:gameHint())}</p><p class="small">${GM.stars} found · ${tl} s left for this one${SND.on?' · listening':''}</p>${SND.msg?`<p class="small">${CXE2(SND.msg)}</p>`:''}<div class="bmctl"><button type="button" data-bm="skip">Skip this one</button><button type="button" data-bm="gameoff">Stop the game</button></div>`}
/* ---- bow distribution (creative round 5): follows the bow hand along the bow ----
   handPos looks for movement beside the bridge along the bridge direction (the bow travels parallel to the bridge), away from the strings,
   and returns the moving area's centre in bridge lengths from the bridge centre (u, + towards p2). The biggest moving thing there is the bow
   hand and forearm, so its centre follows the hand from frog to tip. Experimental: body sway and a busy background confuse it. */
function handPos(prev,cur,w,h,g){if(!prev||!cur)return null;
 const ax=g.p1[0]*w,ay=g.p1[1]*h,bx=g.p2[0]*w,by=g.p2[1]*h,L=Math.hypot(bx-ax,by-ay);if(L<4)return null;
 const ux=(bx-ax)/L,uy=(by-ay)/L,cx=(ax+bx)/2,cy=(ay+by)/2;let W=0,su=0,n=0,wp=0,wn=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,d=Math.abs(cur[i]-prev[i]);if(d<18)continue;
  const rx=x-cx,ry=y-cy,u=rx*ux+ry*uy,v=-rx*uy+ry*ux;if(Math.abs(u)<L*1.2||Math.abs(v)>L*2.5)continue;
  const wt=d-12;if(u>0)wp+=wt;else wn+=wt;W+=wt;su+=wt*u;n++}
 if(n<Math.max(20,w*h*.003))return null;
 /* keep only the side with most movement (the bow arm's side) */
 const side=wp>=wn?1:-1;let W2=0,s2=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,d=Math.abs(cur[i]-prev[i]);if(d<18)continue;
  const rx=x-cx,ry=y-cy,u=rx*ux+ry*uy,v=-rx*uy+ry*ux;if(u*side<L*1.2||Math.abs(v)>L*2.5)continue;const wt=d-12;W2+=wt;s2+=wt*u}
 void W;void su;return W2>0?{u:s2/W2/L,n}:null}
const DRILLS=[
 {id:'whole',t:'Whole bows',how:'Use the whole bow, frog to tip, on one open string: about four slow beats each way.',z:[0,1],l:[.8,1.2]},
 {id:'lower',t:'Lower half',how:'Stay between the frog and the middle of the bow: the strong part, for accents and firm notes.',z:[0,.55],l:[.3,.6]},
 {id:'upper',t:'Upper half',how:'Stay between the middle and the tip: lighter and singing, good for soft phrases.',z:[.45,1],l:[.3,.6]},
 {id:'middle',t:'Middle of the bow',how:'Short strokes around the middle, the balance point: the home of détaché.',z:[.25,.75],l:[.15,.5]},
 {id:'tip',t:'Quarter bows at the tip',how:'Small, light strokes near the tip: for quiet, quick notes.',z:[.65,1],l:[.1,.38]},
 {id:'frog',t:'Quarter bows at the frog',how:'Small, firm strokes near the frog: for heavy, chordal playing.',z:[0,.35],l:[.1,.38]},
 {id:'even',t:'Even bow speed',how:'Whole bows at an even speed: reach the middle of the bow halfway through each note, so the end of the note has bow left.',z:[0,1],l:[.7,1.2],even:true}];
const DN=4,DTOL=.06,DCAL=8000;
const DM={on:false,cal:false,calS:[],calT:0,d:null,s:null,dir:0,st:null,ext:null,extT:0,smp:[],strokes:[],good:0,msg:'',last:0,raw:null};
const lenW=l=>l<.2?'a small amount of bow':l<.37?'about a quarter of the bow':l<.62?'about half the bow':l<.85?'about three quarters of the bow':'the whole bow';
const whereW=c=>c<.3?'near the frog':c<.45?'in the lower half':c<.55?'around the middle':c<.7?'in the upper half':'near the tip';
function distStart(id){gameStop();if(PL.on)planStop();BS.tab='dist';bmSave();applyTab();const d=DRILLS.find(x=>x.id===id)||DRILLS[0];Object.assign(DM,{on:true,d,s:null,dir:0,st:null,ext:null,smp:[],strokes:[],good:0,msg:'',last:performance.now()});
 DM.cal=!(BS.fu!=null&&BS.tu!=null&&Math.abs(BS.tu-BS.fu)>=1.5);DM.calS=[];DM.calT=0;if(!BM.on)camOn();drawDist();
 /* back to the top of the panel: the drill sits beside the camera picture (phones put the picture first) */
 const P=B$('bmpanel');if(P){P.scrollTop=0;const c=P.querySelector('.cpin');if(c)c.scrollTop=0}}
function distStop(){DM.on=false;DM.cal=false;DM.msg='';drawDist()}
function distRecal(){BS.fu=null;BS.tu=null;bmSave();DM.cal=true;DM.calS=[];DM.calT=0;DM.s=null;DM.dir=0;DM.st=null;DM.msg='';drawDist()}
/* where on the bow, 0 = frog, 1 = tip, from the hand's distance from the bridge */
const bowFrac=u=>(Math.abs(u)-BS.fu)/(BS.tu-BS.fu);
/* one camera reading: h = handPos(...) or null when nothing moved */
function distFeed(h,now){if(!DM.on)return;now=now==null?performance.now():now;const dt=Math.min(250,now-DM.last);DM.last=now;
 if(DM.cal){if(calStep(DM,h,dt,now)){DM.cal=false;DM.msg='Bow measured. Now the drill.'}return}
 if(!h){if(DM.dir&&now-DM.extT>700)closeStroke(now);return}
 DM.raw=DM.raw==null?Math.abs(h.u):DM.raw*.65+Math.abs(h.u)*.35;const f=Math.max(-.15,Math.min(1.15,(DM.raw-BS.fu)/(BS.tu-BS.fu)));DM.s=f;
 if(!DM.st){DM.st={v:f,t:now};DM.ext=f;DM.extT=now;DM.smp=[[now,f]];return}
 DM.smp.push([now,f]);
 if(!DM.dir){if(Math.abs(f-DM.st.v)>DTOL){DM.dir=Math.sign(f-DM.st.v);DM.ext=f;DM.extT=now}else if(now-DM.st.t>1000){DM.st={v:f,t:now};DM.smp=[[now,f]]}return}
 if(DM.dir*(f-DM.ext)>=0){DM.ext=f;DM.extT=now;return}
 if(DM.dir*(DM.ext-f)>DTOL)closeStroke(now)}
function closeStroke(now){const a=DM.st.v,b=DM.ext,dir=DM.dir,ta=DM.st.t,tb=DM.extT,smp=DM.smp.filter(s=>s[0]<=tb);
 /* the next stroke starts at this one's turning point */
 DM.st={v:b,t:tb};DM.dir=0;DM.ext=b;DM.extT=tb;DM.smp=DM.smp.filter(s=>s[0]>=tb);
 const lo=Math.max(0,Math.min(a,b)),hi=Math.min(1,Math.max(a,b)),len=hi-lo;if(len<.08)return;
 let half=null;const mid=(a+b)/2;for(const s of smp)if(dir*(s[1]-mid)>=0){half=(s[0]-ta)/Math.max(1,tb-ta);break}
 const st={a,b,lo,hi,len,dir,dur:tb-ta,half};DM.strokes.push(st);const v=strokeVerdict(DM.d,st);st.ok=v.ok;if(v.ok)DM.good++;DM.msg=v.t;DM.msgT=now;drawDist()}
/* musical-language verdict for one stroke in a drill */
function strokeVerdict(d,s){const nm=s.dir>0?'Down bow':'Up bow',said=`${nm}: ${lenW(s.len)}, ${whereW((s.lo+s.hi)/2)}.`,z=d.z;let fix='';
 if(s.len<d.l[0])fix=d.id==='whole'||d.id==='even'?(s.lo>.12&&s.hi<.88?'Use more bow: from the frog all the way to the tip.':s.lo>.12?'Use more bow: reach right back to the frog.':'Use more bow: carry on to the tip.'):'Use a little more bow.';
 else if(s.lo<z[0]-DTOL)fix=`You went too far towards the frog: stay ${d.id==='upper'?'above the middle':'nearer the tip'}.`;
 else if(s.hi>z[1]+DTOL)fix=`You went too far towards the tip: stay ${d.id==='lower'?'below the middle':'nearer the frog'}.`;
 else if(s.len>d.l[1])fix='Use a little less bow.';
 else if(d.even&&s.half!=null&&(s.half<.38||s.half>.62))fix=s.half<.38?'You used most of the bow early: start slower and save bow for the end of the note.':'You saved too much bow: move a little faster at the start so the note doesn’t squeeze at the end.';
 return{ok:!fix,t:fix?`${said} ${fix}`:`${said} ✓`}}
function distNext(){const i=DRILLS.indexOf(DM.d);return DRILLS[(i+1)%DRILLS.length]}
function drawDist(){const G=B$('bmdist'),G2=B$('bmdist2');if(!G||!G2)return;G.innerHTML='';G2.innerHTML='';if(!bowedNow())return;
 if(!DM.on){G2.innerHTML=`<h3>Bow distribution</h3><p class="small">Plan how much bow each note gets. The camera follows your bow hand from the frog to the tip and says how much bow each stroke used and where. Prop the device back far enough to see your whole bow arm.${BS.dd&&Object.keys(BS.dd).length?` Drills done: ${Object.keys(BS.dd).length} of ${DRILLS.length}.`:''}</p><div class="bmctl">${DRILLS.map(d=>`<button type="button" data-bm="dist" data-d="${d.id}">${CXE2(d.t)}${BS.dd&&BS.dd[d.id]?' ✓':''}</button>`).join('')}</div>`;return}
 if(DM.cal){G.innerHTML=`<h3>Bow distribution · measuring your bow</h3><p class="bmask">Play slow whole bows</p><p>Frog to tip and back, on one open string, until the bar fills. This tells the coach where your frog and tip are.</p><div class="bmhold" role="progressbar" aria-label="Measuring" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(Math.min(1,DM.calT/DCAL)*100)}"><i style="width:${Math.round(Math.min(1,DM.calT/DCAL)*100)}%"></i></div><p class="bmhint" aria-live="polite">${CXE2(DM.msg)}</p><div class="bmctl"><button type="button" data-bm="distoff">Stop</button></div>`;return}
 const d=DM.d,done=DM.good>=DN;if(done){BS.dd=BS.dd||{};if(!BS.dd[d.id]){BS.dd[d.id]=1;bmSave()}}
 const pc=x=>Math.round(Math.max(0,Math.min(1,x))*100),last=DM.strokes[DM.strokes.length-1];
 const strip=`<div class="bmbow" aria-hidden="true"><span class="bmz" style="left:${pc(d.z[0])}%;width:${pc(d.z[1])-pc(d.z[0])}%"></span>${last?`<span class="bml ${last.ok?'ok':''}" style="left:${pc(last.lo)}%;width:${Math.max(1,pc(last.hi)-pc(last.lo))}%"></span>`:''}${DM.s!=null?`<span class="bmp" style="left:${pc(DM.s)}%"></span>`:''}<b>frog</b><b>middle</b><b>tip</b></div>`;
 G.innerHTML=`<h3>Bow distribution · ${CXE2(d.t)}</h3>${done?`<p class="bmread">${DN} good strokes: drill done.</p>`:`<p class="bmask">${CXE2(d.t)}</p><p>${CXE2(d.how)}</p>`}${strip}
 <p class="bmhint" aria-live="polite">${CXE2(DM.msg||'Start bowing: each stroke gets a line here.')}</p><p class="small">${Math.min(DM.good,DN)} of ${DN} good strokes${DM.strokes.length?` · ${DM.strokes.length} played`:''}</p>
 <div class="bmctl">${done?`<button type="button" class="primary" data-bm="dist" data-d="${distNext().id}">Next: ${CXE2(distNext().t)}</button><button type="button" data-bm="dist" data-d="${d.id}">Again</button>`:''}<button type="button" data-bm="distoff">${done?'Done':'Stop the drill'}</button><button type="button" data-bm="distcal">Measure my bow again</button></div>`}

/* ---- bow plan in pieces (creative round 6): compares each bow stroke the student plays with the coach's own plan (planBow,
   the same plan the note card describes, e.g. "half the bow in the middle"). Strokes follow the coach's cursor (cur), so it works
   with Play, Wait for me and Marked play-through. Uses the bow measurement from the drills (BS.fu, BS.tu). */
const PL={focus:[],armed:false,armCur:-1,on:false,cal:false,calS:[],calT:0,raw:null,s:null,sk:-1,smp:[],res:[],msg:'',msgT:0,last:0,hits:0};
const plArr=()=>{try{return bowPlan||[]}catch(_){return[]}},plCur=()=>{if(PL.curOv!=null)return PL.curOv;try{return cur}catch(_){return -1}},plPlaying=()=>{try{return !!playing}catch(_){return false}},plBar=i=>{try{return barOf(i)}catch(_){return i+1}};
const plWords=p=>{try{return bowWords(p)}catch(_){const l=Math.abs(p.b-p.a);return lenW(l)+' '+whereW((p.a+p.b)/2)}};
/* shared bow measurement: S holds calS, calT, msg, msgT, raw; returns true once the frog and tip are known */
function calStep(S,h,dt,now){if(h){S.raw=S.raw==null?Math.abs(h.u):S.raw*.65+Math.abs(h.u)*.35;S.calS.push(S.raw);S.calT+=dt}
 if(S.calT<DCAL)return false;const a=S.calS.slice().sort((x,y)=>x-y),p=q=>a[Math.min(a.length-1,Math.floor(q*a.length))],fu=p(.05),tu=p(.95);
 if(tu-fu>=1.5){BS.fu=fu;BS.tu=tu;bmSave();S.msg='Bow measured.';S.msgT=now;return true}
 S.calS=[];S.calT=0;S.msg='I couldn’t see the whole bow. Move the device back so your bow arm stays in the picture, then play whole bows again.';S.msgT=now;return false}
function planStart(){gameStop();if(DM.on)distStop();BS.tab='plan';bmSave();applyTab();Object.assign(PL,{on:true,raw:null,s:null,sk:-1,smp:[],res:[],msg:'',last:performance.now(),hits:0,armed:false,armCur:plCur()});
 PL.cal=!(BS.fu!=null&&BS.tu!=null&&Math.abs(BS.tu-BS.fu)>=1.5);PL.calS=[];PL.calT=0;if(!BM.on)camOn();drawPlan();
 const P=B$('bmpanel');if(P){P.scrollTop=0;const c=P.querySelector('.cpin');if(c)c.scrollTop=0}}
function planStop(){if(PL.on&&!PL.cal)planClose();PL.on=false;PL.cal=false;drawPlan();drawDist()}
function planReset(){PL.res=[];PL.sk=-1;PL.smp=[];PL.msg='';PL.armed=false;PL.armCur=plCur();drawPlan()}
/* one camera reading (h = handPos(...) or null) */
function planFeed(h,now){if(!PL.on)return;now=now==null?performance.now():now;const dt=Math.min(250,now-PL.last);PL.last=now;
 if(PL.cal){if(calStep(PL,h,dt,now)){PL.cal=false;PL.raw=null;PL.armed=false;PL.armCur=plCur()}return}
 if(h){PL.raw=PL.raw==null?Math.abs(h.u):PL.raw*.4+Math.abs(h.u)*.6; /* lighter smoothing than the drills: short notes need the hand's full travel */
 PL.s=Math.max(-.15,Math.min(1.15,(PL.raw-BS.fu)/(BS.tu-BS.fu)))}
 const P=plArr(),i=plCur(),pl=P[i];const k=pl&&pl.ix?pl.ix[0]:-1;
 /* start checking once the piece is under way (playback running or the cursor has moved), so warming-up bows aren't counted */
 if(!PL.armed){if(plPlaying()||i!==PL.armCur){PL.armed=true;PL.sk=-1;PL.smp=[]}else return}
 if(k!==PL.sk){planClose();PL.sk=k;PL.smp=[]}
 if(k>=0&&h)PL.smp.push(PL.s)}
/* the stroke that just ended: compare the bow used with the plan */
function planClose(){const k=PL.sk,P=plArr(),pl=P[k],smp=PL.smp;PL.sk=-1;PL.smp=[];if(k<0||!pl||!pl.ix)return;
 const last=P[pl.ix[pl.ix.length-1]]||pl,plan={a:pl.a,b:last.b};const v=planVerdict(plan,smp);if(!v)return;
 v.k=k;v.bar=plBar(k);PL.res=PL.res.filter(r=>r.k!==k);PL.res.push(v);PL.msg=`Bar ${v.bar}: ${v.t}`;PL.msgT=performance.now()}
function planVerdict(plan,smp){if(!smp||smp.length<3)return null;const m2=a=>(a[0]+a[1])/2,f0=m2(smp.slice(0,2)),f1=m2(smp.slice(-2)),mn=Math.min(...smp),mx=Math.max(...smp);
 /* the stroke's travel: from its lowest to highest reading, in the direction it moved overall */
 const up=f1>=f0,pa=Math.abs(f1-f0)<.04?f0:up?mn:mx,pb=Math.abs(f1-f0)<.04?f1:up?mx:mn;
 const amtP=Math.abs(plan.b-plan.a),amtS=Math.abs(pb-pa),dirP=Math.sign(plan.b-plan.a),dirS=Math.sign(pb-pa),midP=(plan.a+plan.b)/2,midS=(pa+pb)/2;
 const want=plWords(plan),got=amtS<.08?'hardly any bow':`${lenW(amtS)}, ${whereW(midS)}`,dn=dirP>0?'down bow':'up bow';
 if(amtS<.08&&amtP>=.15)return{ok:false,kind:'less',t:`you used hardly any bow; the plan is a ${dn} with ${want}.`,plan,pa,pb};
 if(amtS>=.08&&dirS!==dirP)return{ok:false,kind:'dir',t:`that was ${dirS>0?'a down bow':'an up bow'}; the plan has ${dirP>0?'a down bow':'an up bow'} here.`,plan,pa,pb};
 if(amtS>Math.max(amtP+.2,amtP*1.4))return{ok:false,kind:'more',t:`you used ${got}; the plan is ${want}. Save bow here.`,plan,pa,pb};
 if(amtS<Math.min(amtP-.2,amtP*.65))return{ok:false,kind:'less',t:`you used ${got}; the plan is ${want}. Let the note have more bow.`,plan,pa,pb};
 if(Math.abs(midS-midP)>.25)return{ok:false,kind:'place',t:`the right amount, but ${whereW(midS)}; the plan puts it ${whereW(midP)}.`,plan,pa,pb};
 return{ok:true,kind:'ok',t:`${dn}, ${want}, as planned ✓`,plan,pa,pb}}
const PKIND={more:'Too much bow in {b}: save bow, above all on the shorter notes, so the long ones have enough.',less:'Not enough bow in {b}: let the long notes use the bow the plan gives them.',dir:'The bow direction differs from the plan in {b}: check the ⊓ and V marks above the notes.',place:'The right amount but the wrong part of the bow in {b}: watch where each stroke starts.'};
function planSummary(){const R=PL.res;if(!R.length)return[];const out=[],by={};R.filter(r=>!r.ok).forEach(r=>{(by[r.kind]=by[r.kind]||new Set()).add(r.bar)});
 Object.keys(by).sort((a,b)=>by[b].size-by[a].size).forEach(kd=>{const bs=[...by[kd]].sort((a,b)=>a-b);out.push(PKIND[kd].replace('{b}',(bs.length>1?'bars ':'bar ')+bs.slice(0,5).join(', ')+(bs.length>5?' and more':'')))});return out}
function drawPlan(){const G=B$('bmplan'),G2=B$('bmplan2');if(!G)return;if(G2)G2.innerHTML=bowedNow()&&!PL.on?`<h3>Bow plan in your piece</h3>${PL.focus&&PL.focus.length?`<p class="bmfocus">From your last take: the long notes faded in ${CXE2(barsTxt(PL.focus))}. Watch how much bow those notes get.</p>`:''}<p class="small">The coach plans how much bow each note gets (the note card says it, e.g. “half the bow in the middle”). Play your piece with the camera on, using Play or Wait for me, and after each stroke it compares the bow you used with the plan.</p><div class="bmctl"><button type="button" data-bm="plan">Check my bow plan</button></div>`:'';if(!bowedNow()||!PL.on){G.innerHTML='';return}
 if(PL.cal){G.innerHTML=`<h3>Bow plan · measuring your bow</h3><p class="bmask">Play slow whole bows</p><p>Frog to tip and back, on one open string, until the bar fills. Then play your piece.</p><div class="bmhold" role="progressbar" aria-label="Measuring" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(Math.min(1,PL.calT/DCAL)*100)}"><i style="width:${Math.round(Math.min(1,PL.calT/DCAL)*100)}%"></i></div><p class="bmhint" aria-live="polite">${CXE2(PL.msg)}</p><div class="bmctl"><button type="button" data-bm="planoff">Stop</button></div>`;return}
 const P=plArr(),i=plCur(),pl=P[i],pc=x=>Math.round(Math.max(0,Math.min(1,x))*100),R=PL.res,ok=R.filter(r=>r.ok).length,lr=R[R.length-1];
 const st=pl&&pl.ix?{a:pl.a,b:(P[pl.ix[pl.ix.length-1]]||pl).b}:null;
 const strip=`<div class="bmbow" aria-hidden="true">${st?`<span class="bmz" style="left:${pc(Math.min(st.a,st.b))}%;width:${Math.max(1,pc(Math.max(st.a,st.b))-pc(Math.min(st.a,st.b)))}%"></span><span class="bmar" style="left:${pc((st.a+st.b)/2)}%">${st.b>st.a?'→':'←'}</span>`:''}${lr?`<span class="bml ${lr.ok?'ok':''}" style="left:${pc(Math.min(lr.pa,lr.pb))}%;width:${Math.max(1,pc(Math.max(lr.pa,lr.pb))-pc(Math.min(lr.pa,lr.pb)))}%"></span>`:''}${PL.s!=null?`<span class="bmp" style="left:${pc(PL.s)}%"></span>`:''}<b>frog</b><b>middle</b><b>tip</b></div>`;
 const sum=planSummary();
 G.innerHTML=`<h3>Bow plan${(()=>{try{return song&&song.title?' · '+CXE2(song.title):''}catch(_){return''}})()}</h3>${!P.length?'<p>Open a piece for a bowed instrument: the plan comes from its bowing marks.</p>':st?`<p class="bmask">Bar ${plBar(i)}: ${CXE2(st.b>st.a?'down bow':'up bow')}, ${CXE2(plWords(st))}</p>`:'<p>Press Play, or use Wait for me, and play along: after each stroke the coach compares your bow with the plan.</p>'}${strip}
 <p class="bmhint" aria-live="polite">${CXE2(PL.msg||'The amber part of the bow is the plan for this stroke; the bar shows the bow you used.')}</p>${PL.focus&&PL.focus.length?`<p class="bmfocus">Watch ${CXE2(barsTxt(PL.focus))}${(()=>{const fr=R.filter(r=>PL.focus.includes(r.bar));return fr.length?`: ${fr.filter(r=>r.ok).length} of ${fr.length} strokes there matched the plan`:''})()}.</p>`:''}<p class="small">${R.length?`${ok} of ${R.length} strokes matched the plan`:'No strokes checked yet'}</p>${sum.length?`<ul class="bmsum">${sum.map(x=>`<li>${CXE2(x)}</li>`).join('')}</ul>`:''}
 <div class="bmctl"><button type="button" data-bm="planoff">Stop checking</button>${R.length?'<button type="button" data-bm="planreset">Start again</button>':''}<button type="button" data-bm="plancal">Measure my bow again</button></div>`}

const CXE2=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function frame(){const v=B$('bmvid');if(!v||!v.videoWidth||BM.frozen)return;const c=BM.cv||(BM.cv=Object.assign(document.createElement('canvas'),{width:AW,height:AH}));const x=c.getContext('2d',{willReadFrequently:true});if(!x)return;
 try{const vw=v.videoWidth,vh=v.videoHeight;let sx=0,sy=0,sw=vw,sh=vh;if(vw/vh>4/3){sw=vh*4/3;sx=(vw-sw)/2}else{sh=vw*3/4;sy=(vh-sh)/2} /* the same crop as object-fit: cover on the 4:3 stage */
  x.save();x.translate(AW,0);x.scale(-1,1);x.drawImage(v,sx,sy,sw,sh,0,0,AW,AH);x.restore();const d=x.getImageData(0,0,AW,AH).data,g=new Uint8Array(AW*AH);for(let i=0;i<g.length;i++)g[i]=(d[4*i]*3+d[4*i+1]*6+d[4*i+2])/10;
  const r=bowedNow()?analyse(BM.prev,g,AW,AH,BS):null,hp=(DM.on||PL.on)&&bowedNow()?handPos(BM.prev,g,AW,AH,BS):null,gp=guitarNow()?pickPos(BM.prev,g,AW,AH,gGeom()):null;BM.prev=g;if(guitarNow())gpFeed(gp);feed(r);if(DM.on){distFeed(hp);drawDist()}if(PL.on){planFeed(hp);drawPlan()}}catch(_){}}
function feed(r){const now=performance.now();BM.moving=!!(r&&r.ang!=null);
 if(BM.moving){BM.sang=BM.sang==null?r.sang:BM.sang*.6+r.sang*.4;BM.ang=Math.abs(BM.sang);if(r.off!=null)BM.off=BM.off==null?r.off:BM.off*.7+r.off*.3;BM.tot++;if(BM.ang<=STRAIGHT)BM.ok++;BM.hist.push([now,BM.ang])}
 BM.hist=BM.hist.filter(h=>now-h[0]<4000);readout();if(GM.on){gameTick(now);drawGame()}}
function readout(){const el=B$('bmread');if(!el)return;let t;
 if(!BM.on)t='Turn the camera on to start.';else if(guitarNow())t=pickRead();else if(!bowedNow())t='Mirror with posture lines. The straight-bow check works on violin, viola, cello and double bass.';
 else if(!BM.moving||BM.ang==null)t='Play a long, slow note: the check follows the bow while it moves.';
 else{const a=Math.round(BM.ang);t=a<=STRAIGHT?'Straight bow: parallel to the bridge.':a<=CLOSE?`Nearly straight: the bow is about ${a}° off the bridge line.`:`The bow is crooked: about ${a}° off the bridge line. Keep it parallel to the bridge.`;
  const ln=laneOf(BM.off);if(ln)t+=` Contact point: ${ln}.`}
 el.textContent=t;const s=B$('bmscore');if(s)s.textContent=guitarNow()?pickShare():BM.tot>=10?`Straight for ${Math.round(BM.ok/BM.tot*100)}% of the time the bow was moving this session.`:''}
function draw(){BM.raf=0;const c=B$('bmcv'),st=B$('bmstage');if(!c||!st||B$('bmpanel').hidden)return;const W=st.clientWidth||320,H=st.clientHeight||240;if(c.width!==W||c.height!==H){c.width=W;c.height=H}
 const x=c.getContext('2d');if(!x)return;x.clearRect(0,0,W,H);
 const css=getComputedStyle(document.documentElement),acc='#e0662a'; void css; /* a fixed orange: the page's --acc can be a light-dark() value that a canvas can't read */
 if(BS.grid){x.strokeStyle='rgba(255,255,255,.55)';x.setLineDash([6,6]);x.lineWidth=1;x.beginPath();x.moveTo(W/2,0);x.lineTo(W/2,H);x.moveTo(0,H*.42);x.lineTo(W,H*.42);x.stroke();x.setLineDash([])}
 if(bowedNow()){const a=[BS.p1[0]*W,BS.p1[1]*H],b=[BS.p2[0]*W,BS.p2[1]*H],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=[(b[0]-a[0])/L,(b[1]-a[1])/L],s=BS.flip?-1:1,v=[-u[1]*s,u[0]*s],cx=(a[0]+b[0])/2,cy=(a[1]+b[1])/2;
  const line=(off,ext,col,wd,dash)=>{x.strokeStyle=col;x.lineWidth=wd;x.setLineDash(dash||[]);x.beginPath();x.moveTo(cx+v[0]*off*L-u[0]*ext*L,cy+v[1]*off*L-u[1]*ext*L);x.lineTo(cx+v[0]*off*L+u[0]*ext*L,cy+v[1]*off*L+u[1]*ext*L);x.stroke();x.setLineDash([])};
  /* contact-point lanes: bridge → fingerboard */
  const k=BS.lane;x.fillStyle='rgba(31,179,166,.14)';x.beginPath();const q=(o,e)=>[cx+v[0]*o*L+u[0]*e*L,cy+v[1]*o*L+u[1]*e*L];const pa=[q(0,-2.4),q(0,2.4),q(k,2.4),q(k,-2.4)];x.moveTo(...pa[0]);pa.slice(1).forEach(p=>x.lineTo(...p));x.closePath();x.fill();
  if(GM.on&&GM.list[GM.i]){const r=LANES[GM.list[GM.i].k];x.fillStyle='rgba(255,176,32,.32)';x.beginPath();const pb=[q(r[0]*k,-2.4),q(r[0]*k,2.4),q(r[1]*k,2.4),q(r[1]*k,-2.4)];x.moveTo(...pb[0]);pb.slice(1).forEach(p=>x.lineTo(...p));x.closePath();x.fill()}
  line(k*.33,2.4,'rgba(31,179,166,.6)',1,[4,5]);line(k*.8,2.4,'rgba(31,179,166,.6)',1,[4,5]);line(k,2.4,'rgba(31,179,166,.9)',1.5);
  line(0,1.2,'#ffffff',3);line(0,1.2,acc,1.5);
  x.font='600 12px Inter,system-ui,sans-serif';x.textAlign='center';const lbl=(t,o)=>{const p=q(o,0);const w=x.measureText(t).width+10;x.fillStyle='rgba(0,0,0,.55)';x.fillRect(p[0]-w/2,p[1]-20,w,16);x.fillStyle='#fff';x.fillText(t,p[0],p[1]-8)};lbl('bridge',0);lbl('fingerboard end',k);x.textAlign='start';
  /* the bow as seen */
  if(BM.on&&BM.moving&&BM.ang!=null){const ok=BM.ang<=STRAIGHT,cl=BM.ang<=CLOSE,col=ok?'#2fbf5b':cl?'#e6a817':'#e5484d',o=BM.off==null?k*.5:Math.max(-.3,Math.min(k+.3,BM.off));
   const t=BM.sang*Math.PI/180,cu=[u[0]*Math.cos(t)-u[1]*Math.sin(t),u[0]*Math.sin(t)+u[1]*Math.cos(t)];
   const pc=[cx+v[0]*o*L,cy+v[1]*o*L];x.strokeStyle=col;x.lineWidth=4;x.beginPath();x.moveTo(pc[0]-cu[0]*2.2*L,pc[1]-cu[1]*2.2*L);x.lineTo(pc[0]+cu[0]*2.2*L,pc[1]+cu[1]*2.2*L);x.stroke()}
  for(const p of [a,b]){x.fillStyle=acc;x.strokeStyle='#fff';x.lineWidth=2;x.beginPath();x.arc(p[0],p[1],9,0,Math.PI*2);x.fill();x.stroke()}}
 else if(guitarNow())drawPick(x,W,H);
 if(BM.on)BM.raf=requestAnimationFrame(draw)}
const sched=()=>{if(!BM.raf)BM.raf=requestAnimationFrame(draw)};
async function camOn(){if(BM.on)return;if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){BM.msg='This browser won’t give the page a camera.';drawPanel();return}
 try{BM.stream=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:640},height:{ideal:480},facingMode:'user'},audio:false})}
 catch(e){BM.msg=e&&e.name==='NotAllowedError'?'Camera access was declined. Allow it in the browser’s address bar or settings, then try again.':'The camera couldn’t be opened.';drawPanel();return}
 BM.on=true;BM.msg='';BM.prev=null;BM.ang=null;BM.sang=null;BM.off=null;BM.tot=0;BM.ok=0;drawPanel();const v=B$('bmvid');if(v){v.srcObject=BM.stream;try{await v.play()}catch(_){}}
 clearInterval(BM.tm);BM.tm=setInterval(frame,66);sched()}
function camOff(){clearInterval(BM.tm);BM.tm=0;if(BM.stream)BM.stream.getTracks().forEach(t=>t.stop());BM.stream=null;BM.on=false;BM.prev=null;BM.frozen=false;const v=B$('bmvid');if(v)v.srcObject=null;cancelAnimationFrame(BM.raf);BM.raf=0;drawPanel()}
function drawPanel(){const P=B$('bmpanel');if(!P||P.hidden)return;const bw=bowedNow();
 B$('bmctl').innerHTML=`<button type="button" class="primary" data-bm="${BM.on?'off':'on'}">${BM.on?'■ Turn the camera off':'Turn the camera on'}</button>
 ${BM.on?`<button type="button" data-bm="freeze" aria-pressed="${BM.frozen}">${BM.frozen?'▶ Carry on':'❚❚ Freeze the picture'}</button>`:''}
 <details class="bmadj"${BM.adj?' open':''}><summary>Adjust the guides</summary><div class="bmctl"><label class="jmchk"><input type="checkbox" id="bmgrid" ${BS.grid?'checked':''}> Posture lines</label>
 ${bw?`<button type="button" data-bm="flip">Swap the fingerboard side</button><label class="jmf">Lane width<input type="range" id="bmlane" min="40" max="160" value="${Math.round(BS.lane*100)}"></label><button type="button" data-bm="reset">Reset the dots</button>`:guitarNow()?`<button type="button" data-bm="flip">Swap the fingerboard side</button><label class="jmf">Lane size<input type="range" id="bmglane" min="50" max="170" value="${Math.round((BS.glane||1)*100)}"></label><button type="button" data-bm="reset">Reset the dots</button>`:''}</div></details>
 <details class="bmadj bmsetup"${BM.setup?' open':''}><summary>How to set up the camera</summary><p class="small" id="bmlong"></p></details>`;
 {const d=B$('bmctl').querySelector('.bmadj');if(d)d.addEventListener('toggle',()=>{BM.adj=d.open});const e=B$('bmctl').querySelector('.bmsetup');if(e)e.addEventListener('toggle',()=>{BM.setup=e.open})}
const LONG=bw?'Prop your device where the camera can see your instrument and bow arm. Drag the two orange dots onto the two ends of the bridge. The teal band shows where the bow can sound, from the bridge to the end of the fingerboard: set its width with Lane width so its far edge sits on the end of the fingerboard. Play long, slow bows and watch the bow line: green is straight, amber nearly, red crooked.':guitarNow()?'Prop your device where the camera can see the guitar’s body and your picking hand. Drag the two orange dots onto the two ends of the bridge saddle, where the strings leave the bridge. Set Lane size so the solid teal line sits on the end of the fingerboard. The three bands are three places to pick: sul ponticello near the bridge, normal position towards the soundhole, sul tasto over the end of the fingerboard. Play a few notes and watch the dot follow your hand.':'Prop your device where the camera can see you. Use the posture lines to check you sit or stand tall and level.';
 B$('bmlong').textContent=LONG;const gt=guitarNow();B$('bmhow').textContent=bw?(BM.on?TABHOW[curTab()]:TABINTRO[curTab()]+' Turn the camera on to start.'):gt?(BM.on?'Drag the orange dots onto the ends of the bridge saddle, then play: the dot shows where your picking hand plays.':'Shows where your picking hand plays along the strings, and the tone colour that gives. Turn the camera on to start.'):(BM.on?'Use the posture lines to check you sit or stand tall and level.':LONG);B$('bmctl').querySelector('.bmsetup').hidden=!dotsNow();applyTab();
 {const h=B$('bmpanel').querySelector('.cphead h2'),nm=bw?'Bow mirror':gt?'Picking mirror':'Posture mirror';if(h&&h.textContent!==nm)h.textContent=nm;B$('bmpanel').setAttribute('aria-label',nm)}
 const m=B$('bmmsg');m.textContent=BM.msg;m.hidden=!BM.msg;readout();drawGame();drawDist();drawPlan();sched()}
/* ---- picking mirror for guitar (creative round 12) ----
   The same two dots go on the ends of the guitar's bridge saddle. pickPos follows the picking hand along the strings: moving pixels over the
   strings (|u| ≤ 1.3 bridge lengths) between the bridge and a little past the end of the fingerboard, weighted median of their distance from the
   bridge (v, in bridge lengths, + = towards the fingerboard). Three zones in "fingerboard-end" units F (F = 2.8 bridge lengths × Lane size; the
   far edge of the normal zone is about where a classical guitar's soundhole starts): sul ponticello, normal, sul tasto. */
const FEnd=()=>2.8*(BS.glane||1);
/* the guitar keeps its own dots: a guitar held across the body shows its saddle upright and the strings running sideways */
const gGeom=()=>({p1:BS.gp1||BMD.gp1,p2:BS.gp2||BMD.gp2,flip:!!BS.gflip,glane:BS.glane||1});
const PZ={bright:{r:[-.25,.29],n:'sul ponticello',w:'near the bridge',tone:'a bright, twangy tone'},normal:{r:[.29,.82],n:'normal position',w:'between the bridge and the soundhole',tone:'a full, clear tone'},warm:{r:[.82,1.4],n:'sul tasto',w:'over the end of the fingerboard',tone:'a warm, round, soft tone (dolce)'}};
const PZK=['bright','normal','warm'],SNDK={bright:'bridge',normal:'middle',warm:'board'};
function zoneOf(pos){if(pos==null)return null;const f=pos/FEnd();for(const k of PZK){const r=PZ[k].r;if(f>=r[0]&&f<r[1])return k}return f<PZ.bright.r[0]?'bright':null}
function pickPos(prev,cur,w,h,g){if(!prev||!cur)return null;
 const ax=g.p1[0]*w,ay=g.p1[1]*h,bx=g.p2[0]*w,by=g.p2[1]*h,L=Math.hypot(bx-ax,by-ay);if(L<4)return null;
 const ux=(bx-ax)/L,uy=(by-ay)/L,s=g.flip?-1:1,vx=-uy*s,vy=ux*s,cx=(ax+bx)/2,cy=(ay+by)/2,top=2.8*(g.glane||1)*1.4;const pts=[];let W=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,d=Math.abs(cur[i]-prev[i]);if(d<18)continue;
  const rx=x-cx,ry=y-cy,u=rx*ux+ry*uy,v=(rx*vx+ry*vy)/L;if(Math.abs(u)>L*1.3||v<-.6||v>top)continue;const wt=d-12;pts.push([v,wt]);W+=wt}
 if(pts.length<Math.max(16,w*h*.0025))return null;pts.sort((a,b)=>a[0]-b[0]);let acc=0;for(const p of pts){acc+=p[1];if(acc>=W/2)return{v:p[0],n:pts.length}}return null}
const GP={pos:null,moving:false,lastT:0,last:0,t:{bright:0,normal:0,warm:0}};
function gpFeed(hp,now){now=now==null?performance.now():now;const dt=Math.min(250,now-(GP.last||now));GP.last=now;
 if(hp){GP.pos=GP.pos==null?hp.v:GP.pos*.6+hp.v*.4;GP.moving=true;GP.lastT=now;const z=zoneOf(GP.pos);if(z)GP.t[z]+=dt}else if(now-GP.lastT>400)GP.moving=false;
 readout();if(GG.on){ggTick(now);drawGG()}}
function pickRead(){if(!GP.moving||GP.pos==null)return'Pluck or pick a few notes: the check follows your picking hand while it plays.';const z=zoneOf(GP.pos);
 if(!z)return'Your picking hand is beyond the end of the fingerboard. Move it back towards the soundhole.';const p=PZ[z];return`Picking ${p.w} (${p.n}): ${p.tone}.`}
function pickShare(){const T=PZK.reduce((a,k)=>a+GP.t[k],0);if(T<3000)return'';return'This session: '+PZK.filter(k=>GP.t[k]>0).map(k=>`${Math.round(GP.t[k]/T*100)}% ${PZ[k].n}`).join(', ')+'.'}
const GASKS=[
 {k:'bright',t:'Bright and twangy, like a banjo',how:'Pick close to the bridge (sul ponticello).'},
 {k:'warm',t:'Dolce: sweet and soft',how:'Pluck over the end of the fingerboard (sul tasto), with more of the fingertip’s flesh.'},
 {k:'normal',t:'A full, clear melody',how:'Pick between the bridge and the soundhole.'},
 {k:'bright',t:'Metallico: hard and glassy',how:'Right by the bridge, with a firm stroke.'},
 {k:'warm',t:'Round and gentle, like a harp',how:'Over the fingerboard, with light strokes.'},
 {k:'normal',t:'Your everyday tone, even and strong',how:'Settle your hand just on the bridge side of the soundhole.'}];
const GG={on:false,i:0,list:[],hold:0,t0:0,last:0,stars:0,res:[],msg:'',msgT:0,snd:[],cur:[],notes:0,checks:0,resS:[]};
function ggStart(){if(!guitarNow())return;const pool=GASKS.slice(),L=[];while(L.length<GN&&pool.length){const c=pool.splice(Math.floor(Math.random()*pool.length),1)[0];if(L.length&&L[L.length-1].k===c.k&&pool.some(x=>x.k!==c.k)){pool.push(c);continue}L.push(c)}
 Object.assign(GG,{on:true,i:0,list:L,hold:0,t0:performance.now(),last:performance.now(),stars:0,res:[],msg:'',snd:[],cur:[],notes:0,checks:0,resS:[]});if(!BM.on)camOn();
 sndOn().then(ok=>{if(!ok)SND.msg=SND.msg.replace('checks the bow','checks your picking hand');drawGG()});drawPanel()}
function ggStop(){GG.on=false;GG.msg='';sndOff();drawPanel()}
function ggTick(now){if(!GG.on||GG.i>=GG.list.length)return;const a=GG.list[GG.i],dt=Math.min(250,now-GG.last);GG.last=now;
 if(GP.moving&&zoneOf(GP.pos)===a.k){GG.hold+=dt;const st=GG.inject?GG.inject():sndRead();if(st)GG.cur.push(st)}
 if(GG.hold>=HOLD){GG.res.push(true);GG.stars++;GG.msg='Got it!'+ggSound(a);GG.msgT=now;ggNext(now)}
 else if(now-GG.t0>ROUND){GG.res.push(false);GG.snd[GG.i]=null;GG.msg='Let’s try another one.';GG.msgT=now;ggNext(now)}}
function ggSound(a){const cur=GG.cur.length>=SC.min?{db:med(GG.cur.map(x=>x.db)),cent:med(GG.cur.map(x=>x.cent))}:null;GG.snd[GG.i]=cur?Object.assign({k:a.k},cur):null;
 if(!SND.on&&!GG.inject)return'';if(!cur)return' (The microphone didn’t hear enough of this one.)';let p=null;for(let j=GG.i-1;j>=0;j--)if(GG.snd[j]){p=GG.snd[j];break}
 if(!p)return' Sound saved: the next rounds are compared with it.';const v=soundVerdict(SNDK[p.k],p,SNDK[a.k],cur);if(!v)return'';GG.checks++;if(v.ok)GG.notes++;GG.resS[GG.i]=v.ok;
 return v.ok?(v.dir>0?' ♪ It sounded brighter than the last one.':' ♪ It sounded warmer and softer than the last one.'):(v.dir>0?' The tone didn’t get brighter yet: move nearer the bridge and pick a little firmer.':' The tone didn’t get warmer yet: move over the fingerboard and use more flesh, less nail or pick.')}
function ggNext(now){GG.i++;GG.hold=0;GG.t0=now;GG.cur=[];if(GG.i>=GG.list.length&&GG.stars>(BS.gbest||0)){BS.gbest=GG.stars;bmSave()}drawGG()}
function ggHint(){const a=GG.list[GG.i];if(!a)return'';if(!GP.moving||GP.pos==null)return'Start playing: an open string or a scale is fine.';const z=zoneOf(GP.pos);
 if(z===a.k)return'That’s the spot: keep playing there…';const want=PZK.indexOf(a.k),have=z?PZK.indexOf(z):3;return have<want?'Move your picking hand towards the fingerboard.':'Move your picking hand towards the bridge.'}
function drawGG(){const G=B$('bmgame'),G2=B$('bmgame2');if(!G||!G2||!guitarNow())return;G2.innerHTML='';
 if(!GG.on){G.innerHTML='';G2.innerHTML=`<h3>Tone colour game</h3><p class="small">Guitarists change tone colour by where they pick: near the bridge for a bright, twangy sound, over the end of the fingerboard for a warm, soft one, in between for a full, clear one. The coach asks for a colour; you find it. The microphone checks that the tone really changes. ${GN} rounds.${BS.gbest?` Your best: ${BS.gbest} of ${GN}.`:''}</p><button type="button" class="primary" data-bm="gg">Play the tone colour game</button>`;return}
 if(GG.i>=GG.list.length){G.innerHTML=`<h3>Tone colour game</h3><p class="bmread">${GG.stars} of ${GN} tone colours found${GG.stars===GN?': every one!':'.'}</p><p class="bmstars" aria-hidden="true">${GG.res.map((r,j)=>(r?'★':'☆')+(GG.resS[j]?'♪':'')).join(' ')}</p>${GG.checks?`<p>The tone changed the right way ${GG.notes} of ${GG.checks} times.</p>`:''}${GG.msg?`<p class="small">Last round: ${CXE2(GG.msg)}</p>`:''}<p class="small">${GG.stars>=GN-1?'Now use it in a piece: pick a tone colour for each phrase, the way classical guitarists mark sul tasto and ponticello.':'Watch the bands while you play, and move your hand slowly between them.'}</p><div class="bmctl"><button type="button" class="primary" data-bm="gg">Play again</button><button type="button" data-bm="ggoff">Done</button></div>`;return}
 const a=GG.list[GG.i],p=Math.min(1,GG.hold/HOLD),tl=Math.max(0,Math.ceil((ROUND-(performance.now()-GG.t0))/1000));
 G.innerHTML=`<h3>Tone colour game · ${GG.i+1} of ${GN}</h3><p class="bmask">${CXE2(a.t)}</p><p>${CXE2(a.how)}</p>
 <div class="bmhold" role="progressbar" aria-label="Hold" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(p*100)}"><i style="width:${Math.round(p*100)}%"></i></div>
 <p class="bmhint" aria-live="polite">${CXE2(GG.msg&&performance.now()-GG.msgT<3000?GG.msg:ggHint())}</p><p class="small">${GG.stars} found · ${tl} s left for this one${SND.on?' · listening':''}</p>${SND.msg?`<p class="small">${CXE2(SND.msg)}</p>`:''}<div class="bmctl"><button type="button" data-bm="ggskip">Skip this one</button><button type="button" data-bm="ggoff">Stop the game</button></div>`}
function drawPick(x,W,H){const G=gGeom(),a=[G.p1[0]*W,G.p1[1]*H],b=[G.p2[0]*W,G.p2[1]*H],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=[(b[0]-a[0])/L,(b[1]-a[1])/L],s=G.flip?-1:1,v=[-u[1]*s,u[0]*s],cx=(a[0]+b[0])/2,cy=(a[1]+b[1])/2,F=FEnd();
 const q=(o,e)=>[cx+v[0]*o*L+u[0]*e*L,cy+v[1]*o*L+u[1]*e*L],band=(o0,o1,col)=>{x.fillStyle=col;x.beginPath();const p=[q(o0,-1.3),q(o0,1.3),q(o1,1.3),q(o1,-1.3)];x.moveTo(...p[0]);p.slice(1).forEach(z=>x.lineTo(...z));x.closePath();x.fill()};
 const line=(o,col,wd,dash)=>{x.strokeStyle=col;x.lineWidth=wd;x.setLineDash(dash||[]);x.beginPath();x.moveTo(...q(o,-1.3));x.lineTo(...q(o,1.3));x.stroke();x.setLineDash([])};
 const COL={bright:'rgba(230,168,23,.16)',normal:'rgba(31,179,166,.16)',warm:'rgba(140,110,200,.18)'};
 for(const k of PZK){const r=PZ[k].r;band(Math.max(0,r[0])*F,r[1]*F,COL[k])}
 if(GG.on&&GG.list[GG.i]){const r=PZ[GG.list[GG.i].k].r;band(Math.max(0,r[0])*F,r[1]*F,'rgba(255,176,32,.32)')}
 line(PZ.normal.r[0]*F,'rgba(255,255,255,.7)',1,[4,5]);line(PZ.warm.r[0]*F,'rgba(255,255,255,.7)',1,[4,5]);line(F,'rgba(31,179,166,.9)',1.5);line(0,'#ffffff',3);line(0,'#e0662a',1.5);
 x.font='600 12px Inter,system-ui,sans-serif';x.textAlign='center';const lbl=(t,o)=>{const p=q(o,-1.15);const w=x.measureText(t).width+10;x.fillStyle='rgba(0,0,0,.55)';x.fillRect(p[0]-w/2,p[1]-8,w,16);x.fillStyle='#fff';x.fillText(t,p[0],p[1]+4)};
 lbl('ponticello',PZ.bright.r[1]*F/2);lbl('normal',(PZ.normal.r[0]+PZ.normal.r[1])/2*F);lbl('tasto',(PZ.warm.r[0]+PZ.warm.r[1])/2*F);x.textAlign='start';
 if(BM.on&&GP.moving&&GP.pos!=null){const p=q(Math.max(-.4,Math.min(1.45*F,GP.pos)),0);const z=zoneOf(GP.pos),col=z==='bright'?'#e6a817':z==='warm'?'#9b7fe0':'#2fbf5b';x.fillStyle=col;x.strokeStyle='#fff';x.lineWidth=3;x.beginPath();x.arc(p[0],p[1],12,0,Math.PI*2);x.fill();x.stroke()}
 for(const p of [a,b]){x.fillStyle='#e0662a';x.strokeStyle='#fff';x.lineWidth=2;x.beginPath();x.arc(p[0],p[1],9,0,Math.PI*2);x.fill();x.stroke()}}
/* ---- tabs (creative round 7): one tool at a time ---- */
const TABS=[['bow','Straight bow'],['contact','Contact point'],['dist','Distribution'],['plan','Bow plan']];
const TABINTRO={bow:'Checks that your bow stays parallel to the bridge.',contact:'Find the bright, warm and soft sounds by moving the bow between the bridge and the fingerboard.',dist:'Drills for how much bow each note uses: whole bows, halves, quarters and even speed.',plan:'Checks the bow you use in a piece against the coach’s bowing plan.'};
const TABHOW={bow:'Drag the orange dots onto the ends of the bridge, then play long, slow bows. The bow line turns green when it is parallel to the bridge.',contact:'The teal band runs from the bridge to the end of the fingerboard. Watch which lane you play in, or play the game.',dist:'Prop the device back far enough to see your whole bow arm, then choose a drill.',plan:'Open your piece, press Check my bow plan, then play along with Play or Wait for me.'};
const curTab=()=>bowedNow()&&TABS.some(t=>t[0]===BS.tab)?BS.tab:'bow';
function applyTab(){const w=B$('bmpanel')&&B$('bmpanel').querySelector('.bmwrap'),bar=B$('bmtabs');if(!w||!bar)return;const t=curTab();w.dataset.tab=guitarNow()?'pick':t;bar.hidden=!bowedNow();
 bar.querySelectorAll('[role=tab]').forEach(b=>{const on=b.dataset.tab===t;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1})}
/* switching tabs stops whatever runs in the other tabs; the camera stays on */
function setTab(t){if(!TABS.some(x=>x[0]===t))return;if(GM.on&&t!=='contact')gameStop();if(DM.on&&t!=='dist')distStop();if(PL.on&&t!=='plan')planStop();BS.tab=t;bmSave();drawPanel()}
document.head.insertAdjacentHTML('beforeend',`<style id="bmstyle">#bmpanel{z-index:58}.bmctl{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:flex-end;margin:8px 0}#bmpanel button{min-height:40px}#bmpanel button.primary{background:var(--ink);color:var(--card)}
.bmstage{position:relative;width:100%;max-width:min(720px,calc(40dvh*4/3));margin:0 auto;aspect-ratio:4/3;background:#111;border-radius:12px;overflow:hidden;touch-action:none}
.bmstage video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:scaleX(-1)}.bmstage canvas{position:absolute;inset:0;width:100%;height:100%;cursor:grab}
.bmread{font:600 17px/1.35 Inter,system-ui,sans-serif;margin:10px 0 2px}.bmwrap{display:flex;flex-direction:column}.bmwrap>*{flex:none}
#bmpanel .bmtabs{display:flex;gap:4px;overflow-x:auto;border-bottom:1px solid var(--line);margin:0 0 8px;scrollbar-width:none}#bmpanel .bmtabs[hidden]{display:none}
#bmpanel .bmtabs button{flex:1 1 auto;border:0;border-bottom:3px solid transparent;border-radius:0;background:none;padding:8px 6px;font:600 14px Inter,system-ui,sans-serif;color:var(--mute);min-height:44px;white-space:nowrap}#bmpanel .bmtabs button[aria-selected=true]{color:var(--ink);border-bottom-color:#e0662a}
.bmwrap[data-tab=bow] :is(#bmgame,#bmgame2,#bmdist,#bmdist2,#bmplan,#bmplan2),.bmwrap[data-tab=contact] :is(#bmdist,#bmdist2,#bmplan,#bmplan2,#bmscore),.bmwrap[data-tab=dist] :is(#bmgame,#bmgame2,#bmplan,#bmplan2,#bmread,#bmscore),.bmwrap[data-tab=plan] :is(#bmgame,#bmgame2,#bmdist,#bmdist2,#bmread,#bmscore){display:none!important}

.bmwrap[data-tab=pick] :is(#bmdist,#bmdist2,#bmplan,#bmplan2){display:none!important}
@media (max-width:520px){#bmpanel .bmtabs{display:grid;grid-template-columns:1fr 1fr;gap:0}}
@media (max-width:600px){#bmtabs{order:-4}#bmstage{order:-3}#bmgame,#bmdist,#bmplan{order:-2}#bmread{order:-1}#bmhow{font-size:14px;margin-top:6px}}
.bmgame:not(:empty),.bmgame2:not(:empty){border-top:1px solid var(--line);margin:8px 0}.bmgame h3,.bmgame2 h3{margin:8px 0 2px;font-size:15px}.bmadj summary{cursor:pointer;min-height:36px;display:flex;align-items:center;font-size:14px;color:var(--mute)}.bmask{font:600 clamp(19px,2.6vw,24px)/1.25 Spectral,Georgia,serif;margin:6px 0}.bmhold{height:12px;border-radius:7px;background:var(--line);overflow:hidden;max-width:420px}.bmhold i{display:block;height:100%;background:#e6a817;transition:width .1s}.bmhint{font-weight:600;min-height:1.4em}.bmstars{font-size:26px;letter-spacing:4px;color:#e6a817;margin:4px 0}.bmbow{position:relative;height:34px;max-width:520px;margin:8px 0 2px;border-radius:6px;background:linear-gradient(90deg,#6b4a2b,#a07a4f 8%,#cdb38a 50%,#a07a4f 92%,#6b4a2b);overflow:hidden}.bmbow b{position:absolute;bottom:1px;font:600 10px Inter,system-ui,sans-serif;color:#fff;text-shadow:0 0 2px #000}.bmbow b:nth-of-type(1){left:4px}.bmbow b:nth-of-type(2){left:50%;transform:translateX(-50%)}.bmbow b:nth-of-type(3){right:4px}.bmz{position:absolute;top:0;bottom:0;background:rgba(255,176,32,.45);outline:2px solid #e6a817}.bml{position:absolute;top:7px;height:8px;border-radius:4px;background:#e5484d}.bml.ok{background:#2fbf5b}.bmar{position:absolute;top:-3px;transform:translateX(-50%);font:800 20px Inter,system-ui,sans-serif;color:#fff;text-shadow:0 0 3px #000,0 0 2px #000}.bmfocus{border-left:3px solid #e6a817;padding:2px 0 2px 8px;margin:6px 0;font-weight:600}.bmsum{margin:4px 0 6px 18px;padding:0}.bmsum li{margin:2px 0}.bmp{position:absolute;top:0;bottom:0;width:4px;margin-left:-2px;background:#fff;box-shadow:0 0 3px #000}
.bmoff{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#ddd;font:500 15px Inter,system-ui,sans-serif;text-align:center;padding:20px}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<aside class="cpanel" id="bmpanel" hidden aria-label="Bow mirror"><div class="cphead"><h2 style="margin:0">Bow mirror</h2><button type="button" id="bmX" aria-label="Close the bow mirror">✕</button></div><div class="cpin bmwrap" data-tab="bow"><div class="bmtabs" id="bmtabs" role="tablist" aria-label="Bow mirror tools">${TABS.map(t=>`<button type="button" role="tab" data-tab="${t[0]}" aria-selected="false" tabindex="-1">${t[1]}</button>`).join('')}</div>
<p class="jmlead" id="bmhow"></p><div class="bmctl" id="bmctl"></div><p class="jmwarn" id="bmmsg" hidden></p>
<div class="bmgame" id="bmgame"></div><div class="bmgame" id="bmdist"></div><div class="bmgame" id="bmplan"></div><div class="bmstage" id="bmstage"><video id="bmvid" muted playsinline autoplay></video><canvas id="bmcv" aria-label="Camera picture with the bridge line and contact-point lanes"></canvas></div>
<p class="bmread" id="bmread" aria-live="polite"></p><p class="small" id="bmscore"></p><div class="bmgame2" id="bmgame2"></div><div class="bmgame2" id="bmdist2"></div><div class="bmgame2" id="bmplan2"></div>
<details class="jmdet"><summary>About the camera checks</summary><p class="small">The check is experimental and a guide only: it follows whatever moves near the bridge (mostly the bow and your bow arm) and compares its direction with the bridge line you set. Good light and a plain background help. Use a real mirror and your teacher’s eye too.</p><p class="small">The camera picture stays on this device. Nothing is recorded or saved, and the camera turns off when you close the bow mirror.</p></details></div></aside>`);
/* ---- links from the coach's feedback (creative round 8): data-fbtool="bm:<tab>[:<drill>][@<bars>]" ---- */
function parseTok(tok){const m=/^bm:(bow|contact|dist|plan)(?::([a-z]+))?(?:@([\d,]+))?$/.exec(String(tok||''));if(!m)return null;return{tab:m[1],drill:m[2]||null,bars:m[3]?m[3].split(',').map(Number).filter(n=>n>0).slice(0,5):[]}}
const barsTxt=b=>b.length>1?'bars '+b.slice(0,-1).join(', ')+' and '+b[b.length-1]:'bar '+b[0];
/* other practice tools named from the feedback: the Workshop's bowing, picking and articulation items (ws:bow:<item>) and the drone */
const wsItems=()=>{try{const C=window.SCWorkshop&&SCWorkshop._t&&SCWorkshop._t.WC;return C?[].concat(C.STROKES||[],C.PICKING||[],C.WIND||[]):[]}catch(_){return[]}};
const WSN={alt:'alternate picking',pima:'fingerstyle (p-i-m-a)',tongue:'tonguing',long:'long tones'};
function otherName(tok){const t=String(tok||'');if(t==='tool:drone')return 'Tune against the drone';if(t==='cx-ltc')return window.SCLongTone?'Open the long-tone coach':null;if(t==='cx-phrase')return window.SCPhrase?'Shape a phrase with the coach':null;if(t==='cx-dyn')return window.SCPhrase?'See the dynamics and climax':null;if(t==='cx-tunekey')return window.SCTuneKey?'Tune each degree against a drone':null;if(t==='cx-rhythm')return window.SCRhythm?'Practise the rhythm with the coach':null;
 const m=/^ws:bow:([a-z]+)$/.exec(t);if(!m)return null;const it=wsItems().find(x=>x.id===m[1]);const nm=WSN[m[1]]||(it&&it.n?it.n.toLowerCase():null);return nm?`Practise ${nm} in the Workshop`:null}
function openWs(tok){const m=/^ws:bow:([a-z]+)$/.exec(String(tok||''));if(!m||!window.SCWorkshop)return false;
 try{const W=SCWorkshop._t&&SCWorkshop._t.WS,fam=inst.wind?'wind':inst.bowed?'bowed':'plucked';if(W){W.bowItem=W.bowItem||{};W.bowItem[fam]=m[1]}}catch(_){}
 SCWorkshop.open('bow');return true}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-fbtool^="ws:bow:"]');if(!b)return;e.stopPropagation();e.preventDefault();openWs(b.dataset.fbtool)},true);
function toolName(tok){const o=parseTok(tok);if(!o)return otherName(tok);
 if(o.tab==='bow')return 'Check your bow in the bow mirror';if(o.tab==='contact')return 'Play the contact-point game';
 if(o.tab==='dist'){const d=DRILLS.find(x=>x.id===o.drill);return d?`Try the ${d.t.toLowerCase()} drill`:'Open the bow distribution drills'}
 return o.bars.length?`Check your bow plan in ${barsTxt(o.bars)}`:'Check your bow plan'}
function openAt(tok){const o=parseTok(tok);if(!o)return false;open();if(!bowedNow())return true;
 if(o.tab==='contact'){gameStart();return true}
 if(o.tab==='dist'){setTab('dist');if(o.drill&&DRILLS.some(x=>x.id===o.drill))distStart(o.drill);return true}
 if(o.tab==='plan'){PL.focus=o.bars;setTab('plan');return true}
 setTab('bow');return true}
/* capture phase, so the feedback's general tool handler doesn't also try to run it as a menu item */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-fbtool^="bm:"]');if(!b)return;e.stopPropagation();e.preventDefault();openAt(b.dataset.fbtool)},true);
const BB={back:null};
function open(){const P=B$('bmpanel');if(P.hidden)BB.back=document.activeElement;P.hidden=false;drawPanel();B$('bmX').focus()}
function close(){GM.on=false;GG.on=false;DM.on=false;DM.cal=false;PL.on=false;PL.cal=false;sndOff();camOff();B$('bmpanel').hidden=true;const b=BB.back;BB.back=null;if(b&&b.isConnected&&b.focus)b.focus()}
B$('bmX').addEventListener('click',close);
B$('bmpanel').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}});
B$('bmtabs').addEventListener('click',e=>{const b=e.target.closest('[role=tab]');if(b)setTab(b.dataset.tab)});
B$('bmtabs').addEventListener('keydown',e=>{if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;const i=TABS.findIndex(t=>t[0]===curTab()),n=TABS[(i+(e.key==='ArrowRight'?1:TABS.length-1))%TABS.length][0];e.preventDefault();setTab(n);const nb=B$('bmtabs').querySelector(`[data-tab="${n}"]`);if(nb)nb.focus()});
B$('bmpanel').addEventListener('click',e=>{const b=e.target.closest('[data-bm]');if(!b)return;const a=b.dataset.bm;
 if(a==='on')camOn();else if(a==='off')camOff();else if(a==='freeze'){BM.frozen=!BM.frozen;const v=B$('bmvid');try{BM.frozen?v.pause():v.play()}catch(_){}drawPanel()}
 else if(a==='game')gameStart();else if(a==='dist')distStart(b.dataset.d);else if(a==='distoff')distStop();else if(a==='distcal')distRecal();else if(a==='plan')planStart();else if(a==='planoff')planStop();else if(a==='planreset')planReset();else if(a==='plancal'){BS.fu=null;BS.tu=null;bmSave();planStart()}else if(a==='gameoff')gameStop();else if(a==='gg')ggStart();else if(a==='ggoff')ggStop();else if(a==='ggskip'&&GG.on){GG.res.push(false);GG.msg='';ggNext(performance.now())}else if(a==='skip'&&GM.on){GM.res.push(false);GM.msg='';next(performance.now())}
 else if(a==='flip'){if(guitarNow())BS.gflip=!BS.gflip;else BS.flip=!BS.flip;bmSave();sched()}else if(a==='reset'){if(guitarNow()){BS.gp1=BMD.gp1.slice();BS.gp2=BMD.gp2.slice()}else{BS.p1=BMD.p1.slice();BS.p2=BMD.p2.slice()}bmSave();sched()}});
B$('bmpanel').addEventListener('change',e=>{if(e.target.id==='bmgrid'){BS.grid=e.target.checked;bmSave();sched()}});
B$('bmpanel').addEventListener('input',e=>{if(e.target.id==='bmlane'){BS.lane=+e.target.value/100;bmSave();sched()}else if(e.target.id==='bmglane'){BS.glane=+e.target.value/100;bmSave();sched()}});
/* drag the two dots (pointer events work for mouse, pen and touch) */
{const cv=B$('bmcv'),pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/(r.width||1),(e.clientY-r.top)/(r.height||1)]};
 cv.addEventListener('pointerdown',e=>{if(!dotsNow())return;const p=pos(e),r=cv.getBoundingClientRect(),d=q=>Math.hypot((q[0]-p[0])*r.width,(q[1]-p[1])*r.height);const K=guitarNow()?['gp1','gp2']:['p1','p2'];if(!BS[K[0]])BS[K[0]]=BMD[K[0]].slice();if(!BS[K[1]])BS[K[1]]=BMD[K[1]].slice();const k=d(BS[K[0]])<=d(BS[K[1]])?K[0]:K[1];if(d(BS[k])>32)return;BM.drag=k;try{cv.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
 cv.addEventListener('pointermove',e=>{if(!BM.drag)return;const p=pos(e);BS[BM.drag]=[Math.max(0,Math.min(1,p[0])),Math.max(0,Math.min(1,p[1]))];sched()});
 const up=()=>{if(BM.drag){BM.drag=null;bmSave()}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up)}
const menu=o=>(window.SCMenuQueue=window.SCMenuQueue||[]).push(['add',o]);
menu({menu:'Tools',id:'cx-bowgame',label:'Contact-point game (bow mirror)…',run:()=>{open();gameStart()},group:'Practice tools',order:59,keywords:'contact point sounding point bridge fingerboard sul tasto ponticello tone game camera bow'});
menu({menu:'Tools',id:'cx-bowdist',label:'Bow distribution drills (bow mirror)…',run:()=>{open();setTab('dist')},group:'Practice tools',order:60,keywords:'bow distribution whole bow half bow frog tip middle bow speed save bow camera'});
menu({menu:'Tools',id:'cx-bowplan',label:'Bow plan check: follow the piece’s bowing (bow mirror)…',run:()=>{open();planStart()},group:'Practice tools',order:61,keywords:'bow plan bowing distribution how much bow piece camera'});
menu({menu:'Tools',id:'cx-pick',label:'Picking mirror: where you pick on the guitar (camera)…',run:()=>open(),group:'Practice tools',order:62,keywords:'guitar picking hand pluck position tone colour sul tasto ponticello soundhole bridge camera mirror classical electric'});
menu({menu:'Tools',id:'cx-bow',label:'Bow mirror: camera check for a straight bow…',run:()=>{open();if(bowedNow())setTab('bow')},group:'Practice tools',order:58,keywords:'camera mirror bow straight parallel bridge contact point sounding point posture video'});
window.SCBowMirror={open,close,analyse,laneOf,game:gameStart,toolName,openAt,_t:{BM,BS,GM,SND,feed,camOn,camOff,gameTick,inLane,LANES,ASKS,soundStats,soundVerdict,sndOn,sndOff,DM,DRILLS,handPos,distFeed,distStart,distStop,strokeVerdict,closeStroke,PL,plArr,setTab,curTab,TABS,parseTok,otherName,openWs,planStart,planStop,planFeed,planVerdict,planSummary,planClose,calStep,GP,GG,PZ,GASKS,pickPos,gpFeed,zoneOf,pickRead,pickShare,ggStart,ggStop,ggTick,FEnd,guitarNow,gGeom}};
})();
