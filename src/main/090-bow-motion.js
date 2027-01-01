/* ---------- Bow motion (Jan 2027, hand motion thread) ----------
   Josh: "Continue to improve the smoothness of hand and bow movements". The bow used to jump to each new note: its tilt to
   the new string level, its place along its length, and its contact point all changed in one frame, and in playback it
   reversed direction instantly. Now:
   - string crossings: the bow rolls to the new string level (about 0.1 s in playback, less for quick notes; 0.25 s when
     stepping through notes). At every moment of the roll the hair sits on the highest string at that tilt (the same
     rule as the bow hair fix), so it never passes through a string;
   - bow changes: the stroke slows into the change and speeds up out of it, instead of reversing in one frame; notes
     slurred in one bow keep an even speed through them;
   - retakes (the bow has to start somewhere else): the bow lifts a little off the string and travels there;
   - a change of contact point (nearer the bridge for high notes) and of where on the bow the note starts glide too.
   Smooth moves off, or reduced motion, still jumps. */
let BMS=null; /* what the bow shows now: tilt, contact point, place along the bow, lift */
const bmE=u=>{u=u<0?0:u>1?1:u;return u*u*(3-2*u)};
/* place along the stroke for a share u of the note: slows to a stop at a bow change, steady through a slur */
function bmStroke(u,r1,r2){u=u<0?0:u>1?1:u;const A=1-r1/2-r2/2;
 if(r1&&u<r1)return u*u/(2*r1)/A;if(r2&&u>1-r2)return(A-(1-u)*(1-u)/(2*r2))/A;return(u-r1/2)/A}
function bmRamps(i,o){const pl=bowPlan[i];if(!pl)return[0,0];const d=Math.max(.05,o.d/rate()),r=Math.min(.25,.07/d);
 const pv=bowPlan[i-1],nx=bowPlan[i+1],dir=Math.sign(pl.b-pl.a);
 const joinP=pv&&Math.sign(pv.b-pv.a)===dir&&Math.abs(pv.b-pl.a)<.02,joinN=nx&&Math.sign(nx.b-nx.a)===dir&&Math.abs(nx.a-pl.b)<.02; /* carries straight on from / into its neighbour */
 return[joinP?0:r,joinN?0:r]}
function bmStart(o,c,xb,BF,hx,hy){
 const still=!$('anim').checked||matchMedia('(prefers-reduced-motion: reduce)').matches,key=inst.id+'|'+($('flip').checked?1:0)+'|'+VIEW;
 const fast=playing||!!liveOv,d=Math.max(.05,o.d/rate());
 o.c=c;o.xb=xb;o.hx=hx;o.hy=hy;o.ang=BF.ang;o.C=BF.C?BF.C.clone():null;o.r=bmRamps(cur,o);o.angN=null;
 /* in playback the arm starts rolling towards the next string just before the change, as players do */
 if(fast&&sol[cur+1]&&bows[cur+1]&&!liveOv){try{const N=bowFit(sol[cur+1],(xEnd()+inst.L)*.5,hx,hy);if(Math.abs(N.ang-BF.ang)>1e-3){o.angN=N.ang;o.xbN=N.xb}}catch(_){}}
 if(still||!BMS||BMS.key!==key||!BMS.C){o.mv=null;BMS={key,ang:BF.ang,xb,p:o.a,C:o.C,lift:0};return}
 const dp=Math.abs(BMS.p-o.a),retake=dp>(fast?.06:.35)&&!(bowPlan[cur-1]&&Math.abs(bowPlan[cur-1].b-o.a)<.02);
 const Tc=fast?Math.max(.05,Math.min(.14,.35*d)):.25,Tr=retake?(fast?Math.max(.05,Math.min(.16,.35*d)):.3):0;
 o.ts=retake&&playing?o.t+Tr*rate():o.t;
 o.mv={t:0,Tc,Tr,ang0:BMS.ang,xb0:BMS.xb,p0:BMS.p,C0:BMS.C?BMS.C.clone():o.C,lift0:BMS.lift||0,retake,lift:retake?.9*MS():0,sameP:!fast};
 if(Math.abs(BMS.ang-BF.ang)<1e-4&&Math.abs(BMS.xb-xb)<1e-3&&dp<1e-3&&!BMS.lift)o.mv=null}
/* pose the bow for place p along it (0 frog, 1 tip) and the crossing's progress */
function bmApply(p,t){const o=bowObj;if(!o)return;const m=o.mv;let ang=o.ang,xb=o.xb,lift=0,base=o.base,axis=o.axis,pre=0;
 if(o.angN!=null&&t!=null&&playing){const d=o.d/rate(),Tp=Math.min(.12,.3*d),left=(o.t+o.d-t)/rate();if(left<Tp)pre=.45*bmE(1-left/Tp)} /* up to about halfway to the next string's level, so the hair rests on both strings at the change */
 if(m){const s=bmE(m.t/Math.max(1e-3,m.Tc));
  if(s<1||m.xb0!==o.xb||pre){ang=m.ang0+(o.ang-m.ang0)*s;xb=m.xb0+(o.xb-m.xb0)*s;if(pre){ang+=(o.angN-ang)*pre;xb+=(o.xbN-xb)*pre}
   const F=bowFit1(o.c,xb,o.hx,o.hy,ang);axis=new V3(0,0,1).applyAxisAngle(new V3(1,0,0),ang);base=F.base.clone();
   if(F.C&&m.C0&&o.C){const zc=m.C0.clone().lerp(o.C,s);base.addScaledVector(axis,zc.clone().sub(F.C).dot(axis))}} /* the contact slides across with the roll, not in one step */
  if(m.Tr){const u=Math.min(1,m.t/m.Tr),e=bmE(u);p=m.p0+(p-m.p0)*e;lift=m.lift*(1-Math.cos(2*Math.PI*u))/2+m.lift0*(1-e)}
  else if(m.sameP){const e=bmE(m.t/Math.max(1e-3,m.Tc));p=m.p0+(p-m.p0)*e;lift=m.lift0*(1-e)}
  else if(m.lift0)lift=m.lift0*(1-bmE(m.t/Math.max(1e-3,m.Tc)))}
 if(!m&&pre){ang=o.ang+(o.angN-o.ang)*pre;xb=o.xb+(o.xbN-o.xb)*pre;const F=bowFit1(o.c,xb,o.hx,o.hy,ang);axis=new V3(0,0,1).applyAxisAngle(new V3(1,0,0),ang);base=F.base.clone();if(F.C&&o.C)base.addScaledVector(axis,o.C.clone().sub(F.C).dot(axis))}
 o.g.rotation.set(ang,0,0);o.g.position.copy(base).addScaledVector(axis,o.fe*o.BL*.9*(2*p-1));
 if(lift)o.g.position.add(new V3(0,Math.cos(ang),Math.sin(ang)).multiplyScalar(lift)); /* off the string: always upwards, away from every string */
 BMS.ang=ang;BMS.xb=xb;BMS.p=p;BMS.lift=lift;if(o.C&&m){const s=bmE(m.t/Math.max(1e-3,m.Tc));BMS.C=m.C0.clone().lerp(o.C,s)}else BMS.C=o.C;
 o.pNow=p;dirty=true}
function bmP(t){const o=bowObj;if(!playing&&!liveOv)return o.a;const t0=o.ts??o.t,u=(t-t0)/Math.max(.02,o.d-(t0-o.t));return o.a+(o.b-o.a)*bmStroke(u,o.r[0],o.r[1])} /* after a retake the stroke starts once the bow is back on the string */
function stepBow(dt){const o=bowObj;if(!o||!o.mv)return false;o.mv.t+=dt;const m=o.mv;
 if(!playing)bmApply(bmP(0));
 if(m.t>=Math.max(m.Tc,m.Tr)){o.mv=null;if(!playing)bmApply(bmP(0))}
 return true}
/*@@END-BOWMOT@@*/
function applyTheme(){if(!scene)return;scene.background=new THREE.Color(cssCol('--stage'));buildBoard();drawMarks()}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',applyTheme);
new MutationObserver(applyTheme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});

