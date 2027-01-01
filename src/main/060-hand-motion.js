/* ---------- Hand motion (Jan 2027, hand motion thread) ----------
   Josh: the hand jumped between notes "like a new screenshot". Now every change of note is a timed move:
   - the wrist leads: in a shift the wrist (and forearm) sets off first and the knuckles follow, so the hand tilts
     towards the new position on the way and straightens as it arrives; smaller hand moves get a smaller lead;
   - fingers travel: a finger leaving its note lifts as the new one lands, the landing finger rises a little and comes
     down on its note just as it sounds, hovering fingers ride along with the hand, and in a shift the guide finger slides
     on its string with the hand before the new finger drops;
   - reaches and extensions: the reaching finger sets off first, the palm opens and the hand leans towards it, then
     closes into the new shape; the hand's own shape (cup of the palm, forearm angle) changes gradually too;
   - timing follows the music: when stepping through notes a change takes about 0.3 s (a shift about 0.55 s); in playback
     the next fingering starts before its note (up to about 0.3 s, less for quick notes) and lands as it sounds.
   The pose for a fingering is costly to work out, so each one is kept once worked out and the next few are worked out
   ahead, between frames, so the screen keeps moving on iPad and phone. Smooth moves off, or reduced motion, still jumps. */
const HGC=new Map(),HGW=new WeakMap();let HGK='';
/* the same fingering (same strings, stops, fingers and position) always gets the same pose, so it is kept by what it is,
   not by which note it belongs to: a piece in one key needs only a handful worked out */
const hgEnv=()=>ICF.key+'|'+inst.id+'|'+VIEW+'|'+handSide()+'|'+(geoM()?1:0)+'|'+(egWhole()?1:0);
function hgKey(c){let k=HGW.get(c);if(!k){k=JSON.stringify([c.fr,c.fs,c.ss,c.os,c.k,!!c.allOpen,c.barre||null]);HGW.set(c,k)}return k}
function handGoal(c){
 if(!c||!hand)return null;ICF.sync();
 const ek=hgEnv();if(ek!==HGK){HGK=ek;HGC.clear()}
 const k=hgKey(c);if(HGC.has(k))return HGC.get(k);
 const g=handGoal0(c);if(g){HGC.set(k,g);if(HGC.size>400)HGC.delete(HGC.keys().next().value)}return g}
/* work out the next fingerings' poses ahead of time, one per task so frames still get drawn in between */
let HMA=0;
function hmAhead(){clearTimeout(HMA);let j=cur+1;const end=()=>cur+(playing?5:10),run=()=>{if(!hand||inst.wind)return;
 while(j<=end()&&j<sol.length){const c=sol[j];if(!c||(HGK===hgEnv()&&HGC.has(hgKey(c)))){j++;continue}
  /* not while the hand is on its way (it would stall the move), unless it is the very next note in playback */
  if(hand.cur&&hand.cur.tr&&!(playing&&j===cur+1)){HMA=setTimeout(run,60);return}
  j++;try{handGoal(c)}catch(_){}HMA=setTimeout(run,playing?0:40);return}};HMA=setTimeout(run,playing?0:80)}
/* Frame pacing on phones and tablets: while the hand moves, if frames come slower than about 40 a second the 3D view
   draws at a lower resolution (a step at a time, down to 1 pixel per point) so the move stays smooth; once the hand has
   been still for 2.5 s (1.5 s after playback stops) it goes back to full sharpness. Changing the resolution costs a frame,
   so it changes as seldom as it can: a later move starts straight at the resolution that kept the last one smooth. */
const HMQ={ts:[],last:0,calm:0,low:0,on:false};
function hmPace(moving){if(!renderer||!renderer.getPixelRatio)return;const now=performance.now(),full=Math.min(2,devicePixelRatio||1),pr=renderer.getPixelRatio();
 if(moving){if(!HMQ.on){HMQ.on=true;HMQ.ts.length=0;HMQ.last=0;if(HMQ.low&&HMQ.low<pr-.01){renderer.setPixelRatio(HMQ.low);dirty=true}} /* start the move at the resolution that kept the last one smooth */
  if(HMQ.last&&now-HMQ.last<250)HMQ.ts.push(now-HMQ.last);if(HMQ.ts.length>8)HMQ.ts.shift();HMQ.last=now;HMQ.calm=0;
  if(HMQ.ts.length>=4){const p2=renderer.getPixelRatio(),m=[...HMQ.ts].sort((a,b)=>a-b)[Math.floor(HMQ.ts.length/2)];
   if(m>24&&p2>1.01){HMQ.low=Math.max(1,Math.min(p2-.25,Math.round(p2*Math.sqrt(18/m)*20)/20)); /* drawing time goes with the number of pixels, so one step to about 55 frames a second */renderer.setPixelRatio(HMQ.low);HMQ.ts.length=0;dirty=true}
   else if(m<13&&HMQ.low&&HMQ.ts.length>=8){HMQ.low=Math.min(full,HMQ.low+.2);if(HMQ.low>=full-.01)HMQ.low=0;HMQ.ts.length=0}}} /* smooth with room to spare: next move may be sharper */
 else{HMQ.on=false;HMQ.last=0;HMQ.ts.length=0;if(pr<full-.01){if(!HMQ.calm)HMQ.calm=now;else if(now-HMQ.calm>(playing?1500:2500)){renderer.setPixelRatio(full);HMQ.calm=0;dirty=true}}else HMQ.calm=0}}
const hmE=x=>{x=x<0?0:x>1?1:x;return x*x*x*(x*(x*6-15)+10)}; /* smooth start and stop */
const hmEo=x=>{x=x<0?0:x>1?1:x;return 1-(1-x)*(1-x)*(1-x)}; /* already moving: carry on without stopping first */
function hmShape(g){return{cup:Object.assign({},g.cup||{'1':-.08,'2':.03,'3':.18,'4':.32}),arch:g.arch,cpr:g.cpr,cp:g.cp,curl:g.curl,fore:(g.fore||[0,0,-1]).slice(),foreLen:g.foreLen}}
function hmMix(a,b,u){const o=Object.assign({},b);if(!a)return o;o.cup={};for(const k of['1','2','3','4'])o.cup[k]=(a.cup[k]??b.cup[k])+((b.cup[k]??0)-(a.cup[k]??b.cup[k]))*u;
 if(typeof a.arch==='number'&&typeof b.arch==='number')o.arch=a.arch+(b.arch-a.arch)*u;if(typeof a.cpr==='number'&&typeof b.cpr==='number')o.cpr=a.cpr+(b.cpr-a.cpr)*u;
 if(a.fore&&b.fore){const v=new V3(...a.fore).normalize().lerp(new V3(...b.fore).normalize(),u);o.fore=v.toArray()}return o}
function setHandGoal(cand,maxT){
 if(!hand)return;if(inst.wind){hand.root.visible=false;return}const g=handGoal(cand);if(!g){hand.root.visible=false;return}
 hand.root.visible=$('hand').checked;
 const pg=hand.goal,same=pg===g&&!!hand.cur&&hand.cur.mir===g.mir;
 const prev=hand.lastCand;hand.goal=g;hand.lastCand=cand;
 const snap=!hand.cur||hand.cur.mir!==g.mir||!$('anim').checked||matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(snap){hand.guide=null;hand.cur={G:g.G.clone(),Gb:g.G.clone(),K:g.K.clone(),tips:Object.fromEntries(FK.map(k=>[k,g.tips[k].clone()])),arcs:{},sc:g.sc,mir:g.mir,Wb:g.Wb,sh:hmShape(g)};poseHand();hmAhead();return}
 hmAhead();
 if(same)return; /* this fingering is already on its way (it was started just before its note) or in place */
 hand.eyScan=null;
 const c=hand.cur,W=g.Wb,fast=playing||!!liveOv,K0=c.K.clone(),Kg=g.K,dK=K0.distanceTo(Kg),shift=(!!prev&&!!prev.fr&&!!cand.fr&&(prev.fr.p!==cand.fr.p||prev.fr.kind!==cand.fr.kind)&&dK>.04*W)||dK>.3*W; /* a change of position (or a big move of the whole hand) */
 const T=fast?Math.max(.06,Math.min(maxT||.2,shift?.45:.3)):(shift?.55:.32),lam=shift?.3:Math.min(.18,.6*dK/W);
 const moving=!!(c.tr&&c.tr.t<c.tr.T),hold=new Set((cand.hold||[]).map(x=>String(x.f)));
 const tr={t:0,T,lam,K0,Kg:Kg.clone(),G0:(c.Gb||c.G).clone(),Gg:g.G.clone(),q0:c.Gb?c.G.clone().multiply(c.Gb.clone().invert()):new THREE.Quaternion(),
  sc0:c.sc,sc1:g.sc,W0:c.Wb,W1:g.Wb,sh0:c.sh||hmShape(pg||g),sh1:hmShape(g),moving,reach:null,arcs:{}};
 const gd=shift?guideOf(prev,cand,g):null;hand.guide=gd;
 const zs=c.mir?-1:1,on=(s,x)=>new V3(x,yS(s,x),zs*Z(s,x));
 const pressedAt=k=>!!pg&&!pg.hov[k]&&k!=='T'; /* was this finger on the string when the move began */
 const newF=String(cand.fs.find(f=>f!==0&&f!=='T')||'');
 for(const k of FK){
  const a=c.tips[k].clone(),b=g.tips[k].clone(),lands=k!=='T'&&!g.hov[k],was=pressedAt(k);
  if(a.distanceTo(b)<.01*W&&!(gd&&gd.f===k))continue; /* stays where it is (a finger kept down on its note) */
  const A={a,b,ride:!was,t0:0,t1:T,lift:0,rel:true};
  if(gd&&k===gd.f){ /* the guide finger slides on its string with the hand, light but in contact */
   const p0=on(gd.s,gd.xa);A.str={s:gd.s,xa:gd.xa,xb:gd.xb,dy:a.y-p0.y,dz:a.z-p0.z};A.rel=false;A.t0=.6*lam*T;A.t1=.82*T;
   if(!(newF===k&&on(gd.s,gd.xb).add(new V3(0,A.str.dy,A.str.dz)).distanceTo(b)<.02*W))A.next={b,t0:.82*T,t1:T,lift:.02*W}; /* then lifts away, or moves on to its own string */
  }else if(k==='T'){const w=thumbWay(a,b,g);if(w){A.rel=false;A.t0=.1*T;A.t1=.55*T;A.b=w;A.next={b,t0:.55*T,t1:T,lift:0,world:true}}else{A.t0=.5*lam*T}}
  else if(shift){if(lands){A.t0=(k===newF?.6:.35)*T;A.lift=.025*W}else if(was){A.t1=.55*T;A.lift=hold.has(k)?0:.012*W}else{A.t0=.1*T;A.t1=.9*T;A.lift=.012*W}}
  else{if(lands){A.t0=.3*T;A.lift=hold.has(k)?0:.05*W}else if(was){A.t0=.45*T;A.lift=hold.has(k)?0:.03*W}else{A.t0=.1*T;A.t1=.9*T;A.lift=.012*W}}
  if(shift&&!A.str&&!hold.has(k))A.ride=true; /* in a shift every finger but the guide eases off its note and travels with the hand */
  tr.arcs[k]=A}
 /* a reach: a finger landing well away from where it sat in the hand (an extension, or across to a far string) */
 if(!shift){const pf=prev&&prev.fr&&prev.fr.f||{},cf=cand.fr&&cand.fr.f||{};let ext=false;for(const k of['1','2','3','4'])if(pf[k]!=null&&cf[k]!=null&&Math.abs(cf[k]-pf[k])>=.5)ext=true; /* the hand frame opens or closes (an extension) */
  let best=null,bd=(ext?.05:.2)*W;const lead=String(cand.fs.find(f=>f!==0&&f!=='T')||''),ord=['1','2','3','4'].sort((x,y)=>(y===lead)-(x===lead));for(const k of ord){const A=tr.arcs[k];if(!A||g.hov[k]||!A.rel)continue;const d=A.b.clone().sub(Kg).sub(A.a.clone().sub(K0));if(d.length()>(best&&best.f===lead?bd*1.6:bd)){bd=d.length();best={f:k,d:d.normalize(),amt:Math.max(ext?.65:0,Math.min(1,.35+(bd/W-.15)*1.6))}}}
  if(best){tr.reach=best;tr.ext=ext;const A=tr.arcs[best.f];A.t0=0;A.t1=.85*T;A.lift=Math.max(A.lift,.035*W);for(const k in tr.arcs)if(k!==best.f&&tr.arcs[k].t0<.12*T)tr.arcs[k].t0=.12*T}}
 c.tr=tr;c.arcs={};
}
function stepHand(dt){
 if(!hand||!hand.goal||!hand.cur)return false;
 if(ICF.sync()&&hand.lastCand)setHandGoal(hand.lastCand);
 const g=hand.goal,c=hand.cur,tr=c.tr;hmPace(!!tr);if(!tr)return false;
 tr.t+=dt;const T=tr.T,t=Math.min(tr.t,T),l=tr.lam,sp=T*(1-l),ease=tr.moving?(x=>.5*hmE(x)+.5*hmEo(x)):hmE;
 const uw=ease(t/sp),uk=ease((t-l*T)/sp),ur=ease((t-.5*l*T)/sp);
 /* knuckles, and the hand's turn, on their way */
 const K=tr.K0.clone().lerp(tr.Kg,uk),Gb=tr.G0.clone().slerp(tr.Gg,ur);
 c.K.copy(K);c.Gb=Gb;c.sc=tr.sc0+(tr.sc1-tr.sc0)*ur;c.Wb=tr.W0+(tr.W1-tr.W0)*ur;
 /* the wrist leads: it is already further along than the knuckles, so the hand tilts round the knuckles towards the move */
 const rm=hand.rw['middle-finger-phalanx-proximal'].p,wo=hand.rw.wrist.p.clone().sub(rm).applyQuaternion(Gb).multiplyScalar(c.sc),wl=wo.length();
 let q=new THREE.Quaternion();
 if(wl>1e-6){const Lv=tr.Kg.clone().sub(tr.K0).multiplyScalar(uw-uk),wn=wo.clone().divideScalar(wl);Lv.addScaledVector(wn,-Lv.dot(wn));
  const mx=Math.tan(.33)*wl;if(Lv.length()>mx)Lv.setLength(mx);if(Lv.lengthSq()>1e-10)q.setFromUnitVectors(wn,wo.clone().add(Lv).normalize())}
 /* a reach: the hand leans towards the reaching finger on the way, and the palm opens a little */
 const bell=Math.sin(Math.PI*Math.min(1,t/T));
 if(tr.reach){const fW=hand.f0.clone().applyQuaternion(Gb).normalize(),d=tr.reach.d.clone();d.addScaledVector(fW,-d.dot(fW));
  if(d.lengthSq()>1e-8){d.normalize();const qr=new THREE.Quaternion().setFromUnitVectors(fW,fW.clone().addScaledVector(d,.16*tr.reach.amt*bell).normalize());q=qr.multiply(q)}}
 const qo=tr.q0.clone().slerp(new THREE.Quaternion(),uk); /* a tilt still left from a move that was cut short fades away */
 c.G=q.clone().multiply(qo).multiply(Gb);c.fq=q.clone().multiply(qo);
 c.sh=hmMix(tr.sh0,tr.sh1,ur);if(tr.reach)for(const k of['1','2','3','4'])c.sh.cup[k]*=1-.5*tr.reach.amt*bell;
 /* fingers */
 const zs=c.mir?-1:1;
 for(const k in tr.arcs){const A=tr.arcs[k],tip=c.tips[k];
  if(t<A.t0){if(A.ride)tip.copy(A.a).sub(tr.K0).add(K);continue} /* waiting: a finger in the air rides along with the hand; one on the string stays on its note */
  if(!A.go){if(A.ride)tip.copy(A.a).sub(tr.K0).add(K);A.go=1;A.a=tip.clone();A.ar=tip.clone().sub(K);A.br=A.b.clone().sub(tr.Kg)} /* sets off from wherever it is now */
  const u=Math.min(1,(t-A.t0)/Math.max(1e-3,A.t1-A.t0)),s=hmE(u);
  if(A.str){const x=A.str.xa+(A.str.xb-A.str.xa)*s;tip.set(x,yS(A.str.s,x)+A.str.dy,zs*Z(A.str.s,x)+A.str.dz)}
  else if(A.rel)tip.copy(A.ar).lerp(A.br,s).add(K);
  else tip.copy(A.a).lerp(A.b,s);
  tip.y+=A.lift*(1-Math.cos(2*Math.PI*u))/2; /* rises and lands without a kick at either end */
  if(u>=1&&A.next){tr.arcs[k]={a:tip.clone(),b:A.next.b,t0:A.next.t0,t1:A.next.t1,lift:A.next.lift,rel:!A.next.world,ride:false}}
 }
 if(tr.t>=T){for(const k of FK)c.tips[k].copy(g.tips[k]);c.K.copy(g.K);c.G=g.G.clone();c.Gb=g.G.clone();c.fq=null;c.sc=g.sc;c.Wb=g.Wb;c.sh=hmShape(g);c.tr=null;hand.guide=null}
 poseHand();return true;
}
/*@@END-HMOT@@*/
/* string physics helpers: where a stopped string meets the board (or the fret on guitar) */
const strR=s=>.06+.05*s/(inst.open.length-1)*(inst.bowed?1.6:1);
function pressPt(s,o){const x=inst.id==='guitar'?X(o):stopX(o),z=Z(s,x);return new THREE.Vector3(x,(inst.id==='guitar'?.19:hTop(x,z))+strR(s),z)}
let vibs=[];
const _M=window.THREE?new THREE.Matrix4():null,_L=window.THREE?new THREE.Matrix4():null,_S=V3?new V3():null,ONE=V3?new V3(1,1,1):null;
function poseHand(){poseHandFor(hand)}
/* Follow the hand: when the view is zoomed in on the left hand, the camera rides along as the hand shifts up or down the neck */
let lastAnchor=null;
function followHand(){
 if(!hand||!hand.cur||!hand.root.visible||!cam){lastAnchor=null;return}
 const a=rig.localToWorld(hand.cur.K.clone());
 if(lastAnchor){
  const d=a.clone().sub(lastAnchor),near=30*MS();
  if(d.lengthSq()>1e-8&&ctl.target.distanceTo(lastAnchor)<near&&cam.position.distanceTo(ctl.target)<3*near){cam.position.add(d);ctl.target.add(d);dirty=true}
 }
 lastAnchor=a;
}
/* Real joint limits (Dec 2026). A finger bends only where a finger can: the base knuckle (MCP) bends towards the palm up
   to about 90 degrees and back about 20, and spreads sideways only a little (less and less as it bends); the middle joint
   (PIP) bends 0 to about 105 degrees and never backwards; the tip joint (DIP) bends 0 to about 80 degrees, follows the middle
   joint (about 0.7 of it when the finger is free) and gives a little backwards only under the pressure of a string. Both
   finger joints are hinges, so the finger can only twist a few degrees about its own length. Thumb: base joint (CMC) moves
   within about 45 degrees, MCP 0 to 55 (back 10), IP 0 to 80 (back 15). Sources: standard clinical range-of-motion tables
   and studies of PIP-DIP coupling (DIP moves about 0.7 degrees per degree of PIP). */
const JL={mcp:[-.35,1.57],pip:[0,1.83],dip:[-.17,1.4],tw:.26,
 abd:{'1':[-.4,.17],'2':[-.26,.26],'3':[-.21,.3],'4':[-.17,.5]},
 thumb:{cmc:[-.79,.79],mcp:[-.17,.96],ip:[-.26,1.4]}};
/* plane IK for a 3-bone chain with joint limits: target (X,Y) in the finger's plane, X along the bone before the first
   joint, Y towards the palm. Joint 3 follows joint 2 by a ratio c (tried over a few values, the preferred one first). */
function solve2(X,Y,L,o){
 const r=Math.hypot(X,Y),pT=Math.atan2(Y,X),cl=(v,a)=>Math.min(a[1],Math.max(a[0],v));
 let best=null;
 for(const c of o.cs){
  let lo=o.t2[0],hi=o.t2[1];
  if(c>0)hi=Math.min(hi,o.t3[1]/c);else if(c<0)hi=Math.min(hi,o.t3[0]/c);
  if(c>0&&o.t3[0]>0)lo=Math.max(lo,o.t3[0]/c);
  if(hi<lo)continue;
  const E=t=>[L[0]+L[1]*Math.cos(t)+L[2]*Math.cos((1+c)*t),L[1]*Math.sin(t)+L[2]*Math.sin((1+c)*t)];
  const err=t=>{const e=E(t),t1=cl(pT-Math.atan2(e[1],e[0]),o.t1),cs=Math.cos(t1),sn=Math.sin(t1);return{t1,t2:t,e:Math.hypot(cs*e[0]-sn*e[1]-X,sn*e[0]+cs*e[1]-Y)}};
  let a=lo,b=hi;const nE=t=>Math.hypot(...E(t));
  let t2;if(r>=nE(lo))t2=lo;else if(r<=nE(hi))t2=hi;else{for(let i=0;i<28;i++){const m=(a+b)/2;if(nE(m)>r)a=m;else b=m}t2=(a+b)/2}
  let s=err(t2);
  if(s.e>1e-4*r){let bt=t2,be=s.e;for(let i=0;i<=24;i++){const t=lo+(hi-lo)*i/24,q=err(t);if(q.e<be){be=q.e;bt=t}}
   let st=(hi-lo)/24;for(let k=0;k<12;k++){for(const t of[bt-st,bt+st]){if(t<lo||t>hi)continue;const q=err(t);if(q.e<be){be=q.e;bt=t}}st/=2}s=err(bt)}
  const sc=s.e+o.w*Math.abs(c-o.cs[0]);
  if(!best||sc<best.sc)best={sc,e:s.e,t1:s.t1,t2:s.t2,t3:c*s.t2,c};
  if(c===o.cs[0]&&s.e<=1e-4*r)break; /* the preferred tip-joint bend reaches exactly: done */
 }
 return best;
}
/* place a finger (or the thumb) on its target within the limits above; returns the joint points like chain() did */
function limbIK(F){const p=limbIK1(F,null);return F.k==='T'||!F._cl?p:limbIK1(F,F.ja[0])} /* when the spread was held back, solve again with the knuckle's real bend */
function limbIK1(F,b1){
 const v=F.T.clone().sub(F.K),L=F.L,isT=F.k==='T';let x,y;
 if(!isT){
  const m=F.m,pl=F.pl,lt=F.lt,vm=v.dot(m),vl=v.dot(lt),vp=v.dot(pl);
  /* sideways spread at the base knuckle, smaller as the knuckle bends (estimate the bend from where the tip is) */
  const fl=Math.max(0,Math.min(1,b1!=null?b1/1.57:Math.atan2(vp,Math.max(1e-6,Math.abs(vm)))/1.57)),A=JL.abd[F.k]||[-.25,.25],k=1-.65*fl;
  let al=vm>=0?Math.atan2(vl,vm):Math.atan2(-vl,-vm);const a0=al+(F.dab||0);al=Math.min(A[1]*k,Math.max(A[0]*k,a0));F._cl=al!==a0;
  const ma=m.clone().multiplyScalar(Math.cos(al)).addScaledVector(lt,Math.sin(al)),na=lt.clone().multiplyScalar(Math.cos(al)).addScaledVector(m,-Math.sin(al));
  /* what spread can't cover, a small twist of the finger about its own length may (a few degrees, plus any twist asked for to clear a neighbour) */
  const vn=v.dot(na);let rh=vp>=0?Math.atan2(vn,vp):Math.atan2(-vn,-vp);rh=Math.max(-JL.tw,Math.min(JL.tw,rh+(F.tw||0)));
  x=ma;y=pl.clone().multiplyScalar(Math.cos(rh)).addScaledVector(na,Math.sin(rh)).normalize();
  F.al=al;F.rh=rh;
 }else{
  /* thumb: bends in the plane through its tip and the given 'up' direction, joints bulging away from the palm */
  const dn=v.clone().normalize();let e=F.up.clone().addScaledVector(dn,-F.up.dot(dn));if(e.lengthSq()<1e-6)e.set(1,0,0);e.normalize();
  /* the thumb's base joint (CMC) is a saddle joint: besides bending, it swings the whole thumb sideways, so the plane the
     thumb bends in turns to pass through its target, up to about 45 degrees from the line of its metacarpal */
  const nP=new V3().crossVectors(dn,e).normalize(),ab=F.m?F.m.dot(nP):1;
  if(F.m&&Math.abs(ab)<=.71){x=F.m.clone().addScaledVector(nP,-ab).normalize();y=new V3().crossVectors(nP,x);if(y.dot(e)>0)y.negate()}
  else{y=e.clone().negate();x=F.m?F.m.clone().addScaledVector(y,-F.m.dot(y)):dn.clone();if(x.lengthSq()<1e-6)x=dn.clone();x.normalize();
  if(F.m&&F.m.dot(x)<.5)x=dn.clone().addScaledVector(y,-dn.dot(y)).normalize()}
 }
 const X=v.dot(x),Y=v.dot(y),Lt=L[0]+L[1]+L[2];
 let o;
 if(isT)o={t1:JL.thumb.cmc,t2:JL.thumb.mcp,t3:JL.thumb.ip,cs:[1.2,.6,1.8,.2],w:.01*Lt};
 else{const t2lo=F.mc!=null?F.mc:F.hv?.35:.12,pref=F.cpr!=null?F.cpr:.7,mc1=F.k==='4'?[JL.mcp[0],1.66]:JL.mcp;
  o={t1:mc1,t2:[Math.min(t2lo,1.2),JL.pip[1]],t3:[F.hv||F.free?0:JL.dip[0],JL.dip[1]],cs:F.hv||F.free?[.7,.55,.85]:[pref,.7,.45,.25,.9,.1],w:.012*Lt}}
 const s=solve2(X,Y,L,o);
 const pts=[F.K.clone()];let px=0,py=0,a=0;
 for(const t of[s.t1,s.t2,s.t3]){a+=t;}
 a=0;[s.t1,s.t2,s.t3].forEach((t,i)=>{a+=t;px+=L[i]*Math.cos(a);py+=L[i]*Math.sin(a);pts.push(F.K.clone().addScaledVector(x,px).addScaledVector(y,py))});
 pts.pn=new V3().crossVectors(x,y).negate().normalize();
 F.ja=[s.t1,s.t2,s.t3];F.miss=pts[3].distanceTo(F.T);if(window.__dbg)F.dbg={X:+(X/Lt).toFixed(2),Y:+(Y/Lt).toFixed(2),out:+(v.dot(new V3().crossVectors(x,y))/Lt).toFixed(2),ja:F.ja.map(t=>Math.round(t*57.3)),al:F.al&&Math.round(F.al*57.3),rh:F.rh&&Math.round(F.rh*57.3),c:s.c};
 return pts;
}
/* the finger frames for a hand placed at knuckle K with orientation G (the same cupped palm poseHandFor builds) */
function fingerFrames(h,G,K,sc,CUP){
 const rm=h.rw['middle-finger-phalanx-proximal'].p,rigid=n=>K.clone().add(h.rw[n].p.clone().sub(rm).applyQuaternion(G).multiplyScalar(sc));
 const fW=h.f0.clone().applyQuaternion(G).normalize(),nW=h.n0.clone().multiplyScalar(h.pal).applyQuaternion(G).normalize(),Wp=rigid('wrist'),a0=h.a0.clone().applyQuaternion(G),o={};
 for(const k of['1','2','3','4']){let q=new THREE.Quaternion().setFromAxisAngle(fW,CUP[k]);const v=rigid(JN[k]+'-phalanx-proximal').sub(Wp);
  if(v.clone().applyQuaternion(q).dot(nW)<v.dot(nW)===(CUP[k]>0))q=new THREE.Quaternion().setFromAxisAngle(fW,-CUP[k]);
  const cp=p=>p.clone().sub(Wp).applyQuaternion(q).add(Wp),Kk=cp(rigid(JN[k]+'-phalanx-proximal')),m=Kk.clone().sub(cp(rigid(JN[k]+'-metacarpal'))).normalize();
  const pl=nW.clone().applyQuaternion(q);pl.addScaledVector(m,-pl.dot(m)).normalize();const lt=new V3().crossVectors(pl,m);if(lt.dot(a0)<0)lt.negate();
  o[k]={K:Kk,q,m,pl,lt,L:h.len(k).map(v=>v*sc)}}
 {const tK=rigid('thumb-metacarpal');o.T={K:tK,m:rigid('thumb-phalanx-proximal').sub(tK).normalize(),L:h.len('T').map(v=>v*sc)}}
 o.W=Wp;o.G=G;o.K0=K;return o;
}
/* Fit the whole hand to the notes: real fingers can only reach so far sideways and curl so much, so the hand (knuckles and
   wrist angle) moves and turns, a little at a time, until every pressing fingertip lands on its note within the joint
   limits, staying as close as it can to the natural placement it started from. The fingers that only hover count for less. */
function fitHand(g,P,top){
 const h=hand,sc=g.sc,Hs=g.Wb,CUP=g.cup||{'1':-.08,'2':.03,'3':.18,'4':.32},G0=g.G.clone(),K0=g.K.clone();
 const ks=['1','2','3','4'].filter(k=>g.tips[k]);
 const cost=(r,dK,det)=>{
  const ang=Math.hypot(r[0],r[1],r[2]),q=ang>1e-9?new THREE.Quaternion().setFromAxisAngle(new V3(r[0]/ang,r[1]/ang,r[2]/ang),ang):new THREE.Quaternion();
  const G=q.multiply(G0),K=K0.clone().add(dK),fr=fingerFrames(h,G,K,sc,CUP),PT={},pts=PT;let E=.02*(r[0]*r[0]+r[1]*r[1]+r[2]*r[2])+.02*dK.lengthSq()/(Hs*Hs),mx=0;
  for(const k of ks){const f=fr[k],fl=g.flat&&g.flat[k],F={k,K:f.K,T:g.tips[k],L:f.L,m:f.m,pl:f.pl,lt:f.lt,hv:!!g.hov[k],free:!!g.hov[k],mc:fl?.02:g.curl,cpr:fl?.1:g.cpr};
   const pts=PT[k]=limbIK(F),xr=!g.hov[k]&&g.xr&&g.xr[k];let ms=F.miss;
   /* a guitar fingertip may land anywhere in its fret space, so it counts as on its note anywhere in there */
   if(xr){const t=pts[3],cx=Math.min(xr[1],Math.max(xr[0],t.x)),cz=Math.min(xr[3],Math.max(xr[2],t.z));ms=Math.hypot(t.x-cx,t.y-F.T.y,t.z-cz);if(det)det[k]=[cx,cz]}
   const w=g.hov[k]?.15:1,e=ms/Hs;E+=w*e*e;if(!g.hov[k])mx=Math.max(mx,ms);
   /* a gentle pull towards the middle of each joint's range: a relaxed hand, not one at its limits */
   const ja=F.ja;E+=.002*((ja[0]-.6)**2+(ja[1]-1)**2);
   /* knuckles stay clear of the neck */
   const kz=Math.abs(f.K.z);if(kz<top.hw&&f.K.y<top.y)E+=4*((top.y-f.K.y)/Hs)**2}
  /* the thumb has to reach its place within its own joint limits too: on the strings in thumb position (as much as a
     finger), behind or beside the neck otherwise (less, the fingers come first) */
  let tP=null;if(g.tips.T){const f=fr.T,F={k:'T',K:f.K,T:g.tips.T,L:f.L,m:f.m,up:thumbUp(g,G,h)};tP=limbIK(F);const ms=F.miss;E+=(g.tp?1:.3)*(ms/Hs)**2;if(g.tp)mx=Math.max(mx,ms);if(det)det.T_=ms}
  /* no part of the hand goes into the wood: palm, wrist, thumb and fingers all stay outside the neck, fingerboard and body */
  if(ICF.f){const C=handPen(h,G,K,sc,fr,{},inst.id==='guitar'?tP:null,g.hov);E+=40*C.s/(Hs*Hs);if(det)det.C_=C.mx}
  if(det)return{G,K,mx,det};return E};
 const search=(r,dK)=>{let best=cost(r,dK),sR=.12,sK=.12*Hs;
  for(let it=0;it<60&&(sR>.004);it++){let imp=false;
   for(let d=0;d<6;d++)for(const s of[1,-1]){const r2=r.slice(),k2=dK.clone();if(d<3)r2[d]+=s*sR;else k2.setComponent(d-3,k2.getComponent(d-3)+s*sK);
    if(Math.hypot(...r2)>.5||k2.length()>.8*Hs)continue;const e=cost(r2,k2);if(e<best-1e-9){best=e;r=r2;dK=k2;imp=true}}
   if(!imp){sR/=2;sK/=2}}
  return{r,dK,best}};
 let S=search([0,0,0],new V3());
 /* a crowded shape that still misses: try a few other starting turns of the hand and keep the best */
 if(cost(S.r,S.dK,{}).mx>.04*Hs)for(const r0 of[[0,.25,0],[0,-.25,0],[.25,0,0],[-.25,0,0],[0,0,.25],[0,0,-.25]]){const T=search(r0,new V3());if(T.best<S.best)S=T}
 const r=S.r,dK=S.dK;
 const o=cost(r,dK,{});g.G=o.G;g.K=o.K;g.fitMiss=o.mx;g.fitT=o.det.T_;g.fitC=o.det.C_;delete o.det.T_;delete o.det.C_;for(const k in o.det){g.tips[k].x=o.det[k][0];g.tips[k].z=o.det[k][1]}return g;
}
/* Fingers never pass through each other. Each finger is treated as three capsules (about the thickness of the model's
   finger bones; the first third of each base bone is left out because the knuckles sit side by side). Where two overlap:
   a finger in the air (resting, or moving to its next note) moves aside and up; two fingers that are both pressing keep
   their tips on the notes and bow apart sideways at the middle joints, the one on top arching over the other, as a real
   hand does in a cramped chord. */
const FRAD={'1':[9.4,7.8,7],'2':[9,8.2,7.3],'3':[8,7.7,6.8],'4':[7.4,6.6,6]};
function segPts(p1,q1,p2,q2){
 const d1=q1.clone().sub(p1),d2=q2.clone().sub(p2),r=p1.clone().sub(p2),a=d1.dot(d1),e=d2.dot(d2),f=d2.dot(r),c=d1.dot(r),b=d1.dot(d2),dn=a*e-b*b;
 let s=dn>1e-12?Math.min(1,Math.max(0,(b*f-c*e)/dn)):0,t=e>1e-12?(b*s+f)/e:0;
 if(t<0){t=0;s=a>1e-12?Math.min(1,Math.max(0,-c/a)):0}else if(t>1){t=1;s=a>1e-12?Math.min(1,Math.max(0,(b-c)/a)):0}
 const pa=p1.clone().addScaledVector(d1,s),pb=p2.clone().addScaledVector(d2,t);return{pa,pb,d:pa.distanceTo(pb)};
}
function fingerSegs(F){const p=F.pts;return[[p[0].clone().lerp(p[1],.35),p[1]],[p[1],p[2]],[p[2],p[3]]]}
function sepFingers(FF,sc,xr){
 const ks=['1','2','3','4'],gap=.0012*sc,re=F=>{F.pts=limbIK(F)};
 let clean=true,res=0,pr=null;
 for(let it=0;it<30;it++){let any=false;res=0;
  for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){
   const A=FF[ks[i]],B=FF[ks[j]],sa=fingerSegs(A),sb=fingerSegs(B);let best=null;
   for(let a=0;a<3;a++)for(let b=0;b<3;b++){const r=segPts(sa[a][0],sa[a][1],sb[b][0],sb[b][1]),pen=(FRAD[A.k][a]+FRAD[B.k][b])*.001*sc+gap-r.d;if(pen>0&&(!best||pen>best.pen))best={pen,pa:r.pa,pb:r.pb,a,b}}
   if(!best)continue;any=true;if(best.pen>res){res=best.pen;pr=[A.k,B.k]}
   const n=best.pa.clone().sub(best.pb);if(n.lengthSq()<1e-12)n.set(0,0,1);n.normalize(); /* from B towards A */
   const push=(F,dir,d)=>{const v=dir.clone();if(v.y<0)v.y=0;if(v.lengthSq()<1e-9)v.set(0,1,0);v.normalize();v.y+=1;v.normalize(); /* a finger in the air goes up and over, never through */F.T.addScaledVector(v,d);F.T.y+=.2*d;if(F.T.y<F.T0.y)F.T.y=F.T0.y;re(F)};
   const sway=(F,dir,d)=>{if(!F.lt||F.sw>.45)return;const Lt=F.L[0]+F.L[1]+F.L[2],an=Math.min(.12,d/(.28*Lt)),sg=dir.dot(F.lt)>=0?1:-1;F.sw+=an;F.dab=Math.max(-.3,Math.min(.3,(F.dab||0)+sg*an));re(F)}; /* the finger leans aside at the base knuckle, within what that knuckle can spread, the tip staying put */
   const slide=(F,dir,d)=>{const r=xr&&xr[F.k];if(!r)return;const v=new V3(dir.x,0,dir.z);if(v.lengthSq()<1e-6)return;v.normalize();const x=Math.min(r[1],Math.max(r[0],F.T.x+v.x*d)),z=Math.min(r[3],Math.max(r[2],F.T.z+v.z*d));if(x!==F.T.x||z!==F.T.z){F.T.x=x;F.T.z=z;re(F)}};
   const d=best.pen*1.15;
   if(A.free&&B.free){push(A,n,d*.5);push(B,n.clone().negate(),d*.5);if(!best.a&&!best.b){sway(A,n,d*.4);sway(B,n.clone().negate(),d*.4)}}
   else if(A.free){push(A,n,d);if(!best.a)sway(A,n,d*.5)}
   else if(B.free){push(B,n.clone().negate(),d);if(!best.b)sway(B,n.clone().negate(),d*.5)}
   else{const aTop=best.pa.y>=best.pb.y;sway(aTop?A:B,aTop?n:n.clone().negate(),d*.65);sway(aTop?B:A,aTop?n.clone().negate():n,d*.45);
    if(it>1){slide(A,n,d*.5);slide(B,n.clone().negate(),d*.5)}}
  }
  if(it===0&&any)clean=false;if(!any){res=0;break}}
 return{res,clean,pr};
}
function poseHandFor(h){
 const c=h.cur,g=c.sh?Object.assign(Object.create(h.goal),c.sh):h.goal,sc=c.sc;let G=c.G;
 h.root.scale.set(sc,sc,c.mir?-sc:sc);
 if(h===hand)clearPalm(h,c,g);
 const rm=h.rw['middle-finger-phalanx-proximal'].p;
 const rigid=n=>c.K.clone().add(h.rw[n].p.clone().sub(rm).applyQuaternion(G).multiplyScalar(sc));
 const set=(n,pos,q)=>{const o=h.J[n];_M.compose(pos.clone().divideScalar(sc),q,ONE);_L.multiplyMatrices(h.armInv,_M);_L.decompose(o.position,o.quaternion,o.scale)};
 const gq=n=>G.clone().multiply(h.rw[n].q);
 const CUP=g.cup||{'1':-.08,'2':.03,'3':.18,'4':.32},mvg=!!g.K&&c.K.distanceTo(g.K)>.03*c.Wb; /* while the hand is still travelling (or the wrist still turning), fingers other than a guide finger are light on the string and can give way */
 const hold=new Set(((h.lastCand&&h.lastCand.hold)||[]).map(x=>String(x.f))); /* fingers the fingering keeps down through the change stay pressed */
 let fW,nW,Wp,cq,cup,up,upF,FF,lift=null;
 const build=()=>{
 /* cupped palm: the ring and little-finger rays roll in towards the palm (and the index slightly), arching the palm like holding a ball */
  fW=h.f0.clone().applyQuaternion(G).normalize(),nW=h.n0.clone().multiplyScalar(h.pal).applyQuaternion(G).normalize();Wp=rigid('wrist');cq={};
 for(const k of['1','2','3','4']){let q=new THREE.Quaternion().setFromAxisAngle(fW,CUP[k]);const v=rigid(JN[k]+'-phalanx-proximal').sub(Wp);
  if(v.clone().applyQuaternion(q).dot(nW)<v.dot(nW)===(CUP[k]>0))q=new THREE.Quaternion().setFromAxisAngle(fW,-CUP[k]);cq[k]=q}
  cup=(k,p)=>p.clone().sub(Wp).applyQuaternion(cq[k]).add(Wp);
 up=h.n0.clone().multiplyScalar(h.pal).applyQuaternion(G).negate();
 /* wrapped round a neck the palm faces where the fingers reach, so the back of the hand alone can't say which way a finger arches:
    add 'straight up off the board' so each finger bends across the neck and arches up and over, never along the neck */
 upF=g.arch?up.clone().add(new V3(0,g.arch,0)).normalize():up; /* board space: +y is straight up off the fingerboard */
 FF={};
 for(const k of FK){
  const ch=CH(k),L=h.len(k).map(v=>v*sc),K=k==='T'?rigid(ch[0]):cup(k,rigid(ch[0])),fl=g.flat&&g.flat[k],a=c.arcs&&c.arcs[k];
  const F=FF[k]={k,ch,L,K,T:c.tips[k].clone(),T0:c.tips[k].clone(),up:(k==='T'?(g.tup?new V3(...g.tup):g.hov.T?new V3(-1,0,0):up):upF).clone(),hv:g.hov[k],mc:fl?.02:g.curl,cp:k==='T'?null:fl?[1,.45,.1]:g.cp,sw:0,
   free:k!=='T'&&(!!g.hov[k]||!!(a&&a.t<a.T*.8)||((mvg||h.eyT!=null)&&!(h.guide&&h.guide.f===k)&&!hold.has(k))||lift===k)};
  /* the finger's own frame: along its hand bone (metacarpal), towards the palm, and across towards the little finger */
  if(k==='T')F.m=h.rw[ch[1]].p.clone().sub(h.rw[ch[0]].p).applyQuaternion(G).normalize();
  else{const mp=cup(k,rigid(JN[k]+'-metacarpal'));F.m=K.clone().sub(mp).normalize();
   F.pl=h.n0.clone().multiplyScalar(h.pal).applyQuaternion(G).applyQuaternion(cq[k]);F.pl.addScaledVector(F.m,-F.pl.dot(F.m)).normalize();
   F.lt=new V3().crossVectors(F.pl,F.m);if(F.lt.dot(h.a0.clone().applyQuaternion(G))<0)F.lt.negate();
   F.cpr=fl?.1:g.cpr!=null?g.cpr:.7}
  F.pts=limbIK(F);
 }
 /* a pressing fingertip's pad rests on the board, not in it (lifted first, so the fingers are then kept apart as they really sit) */
 if(h===hand&&ICF.f)for(const k of['1','2','3','4'])if(!g.hov[k])clearOut(FF[k],sc,!g.tips[k]||FF[k].T.distanceTo(g.tips[k])<.005*sc); /* a finger still on its way to its note is kept out of the wood along its whole length */
 let r0=h===hand?sepFingers(FF,sc,g.xr):{res:0,clean:true}; /* left hand only: fingers never pass through each other */
 if(h===hand&&ICF.f){let mv=false;for(const k of FK){if(k!=='T'&&!g.hov[k])continue;const F=FF[k],t0=F.T.clone();clearOut(F,sc,k==='T'?!!g.tp:false);if(k!=='T'&&F.T.distanceToSquared(t0)>1e-8)mv=true} /* and nothing else goes into the instrument */
  if(mv)sepFingers(FF,sc,g.xr)} /* a finger moved out of the wood is kept clear of its neighbours again */
 let ms=0;for(const k of['1','2','3','4'])if(!g.hov[k]&&FF[k].miss>.0015*sc)ms+=FF[k].miss-.0015*sc; /* how far pressing fingertips fall short of their notes */
 if(g.tp&&FF.T.miss>.0015*sc)ms+=FF.T.miss-.0015*sc; /* thumb position: the thumb lies on the strings too, so turning the wrist must not lift it off */
 r0.ms=ms;r0.bad=r0.res+ms;return r0;
 };
 /* If two fingers that are both pressing still crowd each other (three fingers in one fret on the guitar, say), the wrist
    turns a little further round, a few degrees at a time, until they fit; once the chord fits comfortably it eases back. */
 let sr;
 if(h===hand){const yq=a=>new THREE.Quaternion().setFromAxisAngle(new V3(0,1,0),a).multiply(c.G),at=a=>{G=yq(a);return build()},ok=x=>Math.abs(x)<=.5&&Math.abs(x+(g.yw||0))<=.8; /* the whole wrist turn, chord shape plus this, stays within about 45 degrees (the wrist bends sideways about 20 degrees one way and 35 the other; the elbow does the rest) */
  h.ey=h.ey||0;
  if(h.eyT!=null){h.ey+=Math.max(-.08,Math.min(.08,h.eyT-h.ey));if(Math.abs(h.eyT-h.ey)<1e-3)h.eyT=null}
  sr=at(h.ey);
  if(h.eyT==null){
   if(sr.clean&&h.ey){const r2=at(h.ey*.9);if(r2.bad>sr.bad+1e-6)sr=at(h.ey);else{h.ey*=.9;sr=r2}}
   else if(sr.res>0){let d=h.eyd||Math.sign(g.yw||1)||1,e=h.ey,best=sr.bad,flips=0;
    for(let t=0;t<8&&best>0;t++){const e2=e+d*.06;if(!ok(e2)){if(flips++)break;d=-d;continue}const r2=at(e2);if(r2.bad<best-1e-6){e=e2;best=r2.bad}else{if(flips++)break;d=-d}}
    /* still stuck: look once for this chord (and once more when the hand has arrived) across the whole range the wrist can turn, and head for the best spot */
    const sk=mvg?'m':'s';if(best>0&&(h.eyScan!==h.goal||h.eyScanK!==sk)){h.eyScan=h.goal;h.eyScanK=sk;let bt=e,br=best;for(let x=-.5;x<.51;x+=.1){if(!ok(x))continue;const r2=at(x);if(r2.bad<br-1e-6||(r2.bad<1e-9&&br<1e-9&&Math.abs(x-h.ey)<Math.abs(bt-h.ey))){bt=x;br=r2.bad}}if(bt!==e)h.eyT=bt}
    h.eyd=d;h.ey=e;sr=at(e)}}}
 else sr=build();
 /* last resort, while a chord lands: if two pressing fingers still can't share the space, the higher one waits a moment in the air */
 if(h===hand&&sr.res>0&&sr.pr){const [a,b]=sr.pr,fl=g.flat||{},pick=[b,a].find(k=>k!=='T'&&!fl[k]&&!hold.has(k)&&!(h.guide&&h.guide.f===k));if(pick){lift=pick;sr=build()}}
 /* a thumb that still can't get out of the wood within its own joint limits (in the middle of a quick shift, the hand still catching up), or the palm or wrist touching it, takes the whole hand with it, out by the shortest way (a finger in the air has already lifted, and a pressing finger keeps its note) */
 if(h===hand&&ICF.f)for(let it=0;it<4;it++){const acc={s:0,mx:0,o:null,x:1};chainPen(FF.T.pts,CR.T,sc,acc,false,3);palmPen(fingerFrames(h,G,c.K,sc,g.cup||{'1':-.08,'2':.03,'3':.18,'4':.32}),sc,acc);
  if(acc.mx<.001*sc||!acc.o)break;c.K.addScaledVector(acc.o,acc.mx*1.1);sr=build()}
 h._fr={G:G.clone()};for(const k of FK)if(FF[k].pl)h._fr[k]={m:FF[k].m.clone(),pl:FF[k].pl.clone(),lt:FF[k].lt.clone(),miss:FF[k].miss,dbg:FF[k].dbg};h._fr.Tmiss=FF.T.miss;if(window.__dbg){const W=c.Wb,r=v=>v.clone().sub(c.K).divideScalar(W).toArray().map(x=>+x.toFixed(2));h._fr.Tdbg={tk:r(FF.T.K),tt:r(FF.T.T),tp:r(FF.T.pts[3]),m:FF.T.m.toArray().map(x=>+x.toFixed(2)),ja:FF.T.ja.map(t=>Math.round(t*57.3)),fitT:g.fitT!=null?+(g.fitT/sc*1000).toFixed(1):null,fit:+(g.fitMiss/sc*1000).toFixed(1),ey:+(h.ey||0).toFixed(2),dK:+(c.K.distanceTo(g.K)/c.Wb).toFixed(3),dG:+c.G.angleTo(g.G).toFixed(3)}}
 set('wrist',rigid('wrist'),gq('wrist'));
 for(const k of['1','2','3','4'])set(JN[k]+'-metacarpal',cup(k,rigid(JN[k]+'-metacarpal')),cq[k].clone().multiply(gq(JN[k]+'-metacarpal')));
 for(const k of FK){
  const {ch,pts}=FF[k];
  let q=null;
  for(let i=0;i<3;i++){
   const nd=pts[i+1].clone().sub(pts[i]).normalize();
   if(k==='T'){const rd=h.rw[ch[i+1]].p.clone().sub(h.rw[ch[i]].p).applyQuaternion(G).normalize();q=new THREE.Quaternion().setFromUnitVectors(rd,nd).multiply(gq(ch[i]))}
   else{
    /* full frame (bone direction + nail-side direction) so the finger never twists about its own length */
    const d0=h.rw[ch[i+1]].p.clone().sub(h.rw[ch[i]].p).normalize(),u0=h.n0.clone().multiplyScalar(-h.pal);u0.addScaledVector(d0,-u0.dot(d0)).normalize();
    const u1=new V3().crossVectors(pts.pn,nd).normalize();
    const B0=new THREE.Matrix4().makeBasis(d0,u0,new V3().crossVectors(d0,u0)),B1=new THREE.Matrix4().makeBasis(nd,u1,new V3().crossVectors(nd,u1));
    q=new THREE.Quaternion().setFromRotationMatrix(B1.multiply(B0.transpose())).multiply(h.rw[ch[i]].q.clone());
   }
   set(ch[i],pts[i],q);
  }
  set(ch[3],pts[3],q);
 }
 /* forearm from the wrist, out and away from the board */
 const fl=h.f0.clone().applyQuaternion(G).negate().normalize(),p4=rigid('pinky-finger-phalanx-proximal'),l4=p4.clone().sub(c.tips['4']).normalize();
 const dir=(g.fore?new V3(...g.fore):fl).normalize().applyQuaternion(h===hand&&c.fq?new THREE.Quaternion().slerp(c.fq,.6):new THREE.Quaternion()),wr=rigid('wrist').addScaledVector(dir,-.012*sc),end=wr.clone().addScaledVector(dir,(g.foreLen||1.25)*c.Wb);
 const v=end.clone().sub(wr),r=.024*sc;h.fore.position.copy(wr).addScaledVector(v,.5).divideScalar(sc);
 h.fore.scale.set(r/sc,v.length()/sc,r/sc);h.fore.quaternion.setFromUnitVectors(Y1,v.normalize());
 if(h===hand&&typeof HPP!=="undefined"&&HPP&&!c.mir)calibSkin(h,c,g,FF);
 dirty=true;
}
