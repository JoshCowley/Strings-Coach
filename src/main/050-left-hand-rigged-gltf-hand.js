/* ---------- Left hand: rigged glTF hand (WebXR Input Profiles "generic-hand", MIT licence) ----------
   Fingers are solved as planar chains (MCP, PIP, DIP, the DIP bending about two-thirds as much as the PIP),
   then each joint of the skinned model is aimed along the solved chain. */
const V3=window.THREE?THREE.Vector3:null,Y1=V3?new V3(0,1,0):null,FK=['1','2','3','4','T'];
const JN={'1':'index-finger','2':'middle-finger','3':'ring-finger','4':'pinky-finger'};
const CH=k=>k==='T'?['thumb-metacarpal','thumb-phalanx-proximal','thumb-phalanx-distal','thumb-tip']:['phalanx-proximal','phalanx-intermediate','phalanx-distal','tip'].map(s=>JN[k]+'-'+s);
let hand=null,bowObj=null;
function chain(K,T,L,up,hover,minCurl,cp){
 const d=new V3().subVectors(T,K),dn=d.clone().normalize();
 let e=up.clone().addScaledVector(dn,-up.dot(dn));if(e.lengthSq()<1e-6)e.set(1,0,0);e.normalize();
 /* flexion shared out like a string player's rounded finger: base knuckle 0.7, middle joint 1, tip joint 0.55 */
 const CP=cp||[.75,1,.45],reach=t=>{let x=0,y=0,a=0;for(let i=0;i<3;i++){a-=t*CP[i];x+=L[i]*Math.cos(a);y+=L[i]*Math.sin(a)}return{x,y}};
 const D=d.length();let lo=0,hi=2.1;
 for(let it=0;it<30;it++){const mid=(lo+hi)/2,r=reach(mid);if(Math.hypot(r.x,r.y)>D)lo=mid;else hi=mid}
 const t=Math.max(minCurl!=null?minCurl:hover?.35:.12,(lo+hi)/2),r=reach(t),phi=-Math.atan2(r.y,r.x);
 const pts=[K.clone()];let x=0,y=0,a=phi;
 for(let i=0;i<3;i++){a-=t*CP[i];x+=L[i]*Math.cos(a);y+=L[i]*Math.sin(a);pts.push(K.clone().addScaledVector(dn,x).addScaledVector(e,y))}
 pts.pn=new V3().crossVectors(dn,e).normalize(); /* normal of the plane the finger bends in */
 return pts;
}
function loadHand(b64,done,pal){
 const bin=Uint8Array.from(atob(b64),c=>c.charCodeAt(0)).buffer;
 new THREE.GLTFLoader().parse(bin,'',gl=>{
  const root=new THREE.Group();root.add(gl.scene);
  const skin=new THREE.MeshPhysicalMaterial({color:0xf4f2ee,roughness:.45,metalness:0,transmission:0,clearcoat:.3,clearcoatRoughness:.4,transparent:false,opacity:1,depthWrite:true,side:THREE.DoubleSide,skinning:true}); /* white and translucent: soft enough to see the strings and finger marks behind */
  const J={};let arm=null;
  gl.scene.traverse(o=>{if(o.name)J[o.name]=o;if(o.name==='Armature')arm=o;if(o.isMesh){o.material=skin;o.castShadow=false;o.renderOrder=2;o.frustumCulled=false}});
  gl.scene.updateMatrixWorld(true);
  const rw={};for(const n in J)if(/finger|thumb|wrist/.test(n)){const o=J[n];rw[n]={p:o.getWorldPosition(new V3()),q:o.getWorldQuaternion(new THREE.Quaternion())}}
  if(typeof palmSkin==='function')palmSkin(J,rw);
  const armInv=new THREE.Matrix4().copy(arm.matrixWorld).invert();
  const fore=new THREE.Mesh(new THREE.CylinderGeometry(1.18,1,1,28),new THREE.MeshPhysicalMaterial({color:0xd6ae92,roughness:.55,metalness:0}));fore.castShadow=true;fore.visible=false;root.add(fore); /* hands only: the forearm is hidden (still posed, so it can be switched back on) */
  /* rest-pose hand basis: across the knuckles, along the fingers, palm normal */
  const a0=rw['pinky-finger-phalanx-proximal'].p.clone().sub(rw['index-finger-phalanx-proximal'].p).normalize();
  const f0=rw['middle-finger-phalanx-proximal'].p.clone().sub(rw['wrist'].p);f0.addScaledVector(a0,-f0.dot(a0)).normalize();
  const n0=new V3().crossVectors(a0,f0);
  const len=n=>{const c=CH(n);return[0,1,2].map(i=>rw[c[i]].p.distanceTo(rw[c[i+1]].p))};
  const midLen=len('2').reduce((a,b)=>a+b,0)+rw['middle-finger-phalanx-proximal'].p.distanceTo(rw['middle-finger-metacarpal'].p)*0;
  done({root,J,rw,arm,armInv,fore,a0,f0,n0,len,midLen,pal:pal||1,cur:null,goal:null});
 },()=>done(null));
}
let rhand=null;
function makeHand(){
 if(!THREE.GLTFLoader)return;
 loadHand(HAND_GLB,h=>{if(!h)return;hand=h;rig.add(h.root);h.root.visible=$('hand').checked;if(sol[cur])setHandGoal(sol[cur])});
 loadHand(HAND_R_GLB,h=>{if(!h)return;rhand=h;h.root.visible=false;if(sol[cur])drawMarks()},-1);
}
/* the left hand comes from the low-string side on cello and bass (the player's left), from under the high strings on guitar */
const handSide=()=>$('flip').checked?1:-1;
/* Hand shape per instrument (from string and guitar teaching sources):
   cello  – curved fingers, straight wrist, elbow up; thumb behind the neck opposite the 2nd finger; the hand and fingerboard form a "tunnel";
            forearm turned in slightly so the palm faces down the neck; fingers that have just played stay down on the string.
   bass   – C-shaped hand, thumb in the middle of the neck opposite the gap between 1st and 2nd fingers, straight wrist,
            4th finger square to the string and 1st finger angled; 3rd finger travels with the 4th.
   guitar – palm and knuckles parallel with the neck, thumb upright behind the 2nd finger, curved fingers landing just behind the fret. */
/* Bowed hand from reference photos: the hand grips the neck like a pipe. Knuckles sit just beside the fingerboard,
   about level with it, in a line along the neck; the fingers come round the edge and lie across the board, nearly square
   to the strings, stopping with the pad (bass) or the front of the pad (cello); thumb behind, perpendicular to the neck;
   wrist below and outside the hand, forearm angling down and away. Mirrored board space: hand on the -z side, +x towards the bridge, +y out of the board. */
/* ---- the instrument as a solid: what the hand must not pass into ----
   Built from the meshes actually on screen (the 3D model in the whole view, the coach's own board and neck otherwise),
   in rig space (x along the strings, y up off the board, z across). Each mesh is cut into thin columns along x, y and z;
   every column keeps the stretches that lie inside the wood. A point's depth inside is the shortest way out along
   those three directions, so the hand can be pushed out of the neck, fingerboard and body by the shortest way. */
const ICF={f:null,
 build(meshes){
  const V=THREE.Vector3,inv=new THREE.Matrix4().copy(rig.matrixWorld).invert(),T=[];
  let mn=new V(1e9,1e9,1e9),mx=new V(-1e9,-1e9,-1e9);
  for(const o of meshes){o.updateMatrixWorld(true);const M=new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld),g=o.geometry,pos=g.attributes.position,idx=g.index,n=idx?idx.count:pos.count;
   for(let i=0;i<n;i+=3){const a=new V().fromBufferAttribute(pos,idx?idx.getX(i):i).applyMatrix4(M),b=new V().fromBufferAttribute(pos,idx?idx.getX(i+1):i+1).applyMatrix4(M),c=new V().fromBufferAttribute(pos,idx?idx.getX(i+2):i+2).applyMatrix4(M);T.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);mn.min(a).min(b).min(c);mx.max(a).max(b).max(c)}}
  if(!T.length){this.f=null;return}
  /* only the part of the instrument the left hand can reach */
  const lo=[Math.max(mn.x,-4),Math.max(mn.y,-30),Math.max(mn.z,-25)],hi=[Math.min(mx.x,inst.L*.8+4),Math.min(mx.y,8),Math.min(mx.z,25)];
  const h=.25,N=[0,1,2].map(k=>Math.max(1,Math.ceil((hi[k]-lo[k])/h)));
  /* the model is made of separate closed parts (fingerboard, neck, body, ...), some overlapping and not all facing the
     same way, so each part is solid where a column crosses it an odd number of times, and the instrument is all the parts together */
  const nt=T.length/9,par=new Int32Array(nt*3),vid=new Map(),comp=new Int32Array(nt);
  const uf=new Int32Array(nt*3);for(let i=0;i<uf.length;i++)uf[i]=i;const fd=i=>{while(uf[i]!==i){uf[i]=uf[uf[i]];i=uf[i]}return i};
  for(let t=0;t<nt;t++)for(let j=0;j<3;j++){const o=t*9+j*3,k=Math.round(T[o]*1e3)+','+Math.round(T[o+1]*1e3)+','+Math.round(T[o+2]*1e3);let v=vid.get(k);if(v==null){vid.set(k,v=t*3+j)}const a=fd(v),b=fd(t*3);if(a!==b)uf[a]=b;const c=fd(t*3+j),d=fd(t*3);if(c!==d)uf[c]=d}
  const cid=new Map();for(let t=0;t<nt;t++){const r=fd(t*3);let c=cid.get(r);if(c==null)cid.set(r,c=cid.size);comp[t]=c}
  const maps=[];
  for(let ax=0;ax<3;ax++){const u=(ax+1)%3,v=(ax+2)%3,nu=N[u],nv=N[v],hits=new Array(nu*nv);
   for(let t=0;t<T.length;t+=9){
    const P=[[T[t],T[t+1],T[t+2]],[T[t+3],T[t+4],T[t+5]],[T[t+6],T[t+7],T[t+8]]];
    const du1=P[1][u]-P[0][u],dv1=P[1][v]-P[0][v],du2=P[2][u]-P[0][u],dv2=P[2][v]-P[0][v],den=du1*dv2-du2*dv1;if(Math.abs(den)<1e-12)continue;
    const iu0=Math.max(0,Math.ceil((Math.min(P[0][u],P[1][u],P[2][u])-lo[u])/h-.5)),iu1=Math.min(nu-1,Math.floor((Math.max(P[0][u],P[1][u],P[2][u])-lo[u])/h-.5));
    const iv0=Math.max(0,Math.ceil((Math.min(P[0][v],P[1][v],P[2][v])-lo[v])/h-.5)),iv1=Math.min(nv-1,Math.floor((Math.max(P[0][v],P[1][v],P[2][v])-lo[v])/h-.5));
    const cp=comp[t/9];
    for(let iu=iu0;iu<=iu1;iu++){const cu=lo[u]+(iu+.5)*h-P[0][u];for(let iv=iv0;iv<=iv1;iv++){const cv=lo[v]+(iv+.5)*h-P[0][v];
     const b1=(cu*dv2-du2*cv)/den,b2=(du1*cv-cu*dv1)/den;if(b1<0||b2<0||b1+b2>=1)continue; /* half-open, so a ray through a shared edge counts once */
     const w=P[0][ax]+b1*(P[1][ax]-P[0][ax])+b2*(P[2][ax]-P[0][ax]),k=iu*nv+iv;(hits[k]||(hits[k]=[])).push(w,cp)}}}
   const runs=new Array(nu*nv);let bad=0,cols=0;
   for(let k=0;k<hits.length;k++){const H=hits[k];if(!H)continue;cols++;const by=new Map();for(let i=0;i<H.length;i+=2){let L=by.get(H[i+1]);if(!L)by.set(H[i+1],L=[]);L.push(H[i])}
    let I=[],odd=[];for(const L of by.values()){L.sort((a,b)=>a-b);if(L.length%2){bad++;odd.push(L[L.length-1])}for(let i=0;i+1<L.length;i+=2)if(L[i+1]-L[i]>1e-4)I.push([L[i],L[i+1]])}
    /* a part left open where it is glued on (the neck under the fingerboard) crosses a column an odd number of times:
       up and down off the board, it is solid from its last crossing up to the next wood above it */
    if(ax===1)for(const w of odd){let t=1e9;for(const q of I)if(q[0]>w-1e-3&&q[0]<t)t=q[0];if(t<w+6)I.push([w,t])}
    if(!I.length)continue;I.sort((a,b)=>a[0]-b[0]);const R=[];let [s0,e0]=I[0];
    for(let i=1;i<I.length;i++){const [s1,e1]=I[i];if(s1<=e0+.12)e0=Math.max(e0,e1);else{R.push(s0,e0);s0=s1;e0=e1}} /* parts that touch (glue joints) are one piece of wood */
    R.push(s0,e0);runs[k]=Float32Array.from(R)}
   maps.push({u,v,nu,nv,runs,bad,cols})}
  this.f={lo,hi,h,N,maps,tri:T.length/9,parts:cid.size};
 },
 /* signed distance from p (rig space) to the wood: negative inside. Outside it is the nearest wood straight along x, y
    or z (capped at cap), which is never less than the true distance. o (optional) gets the way out of, or away from, the wood. */
 sd(x,y,z,cap,o){const f=this.f;if(!f)return cap;const c=[x,y,z];
  if(x<f.lo[0]-cap||y<f.lo[1]-cap||z<f.lo[2]-cap||x>f.hi[0]+cap||y>f.hi[1]+cap||z>f.hi[2]+cap)return cap;
  let ins=0,din=1e9,ain=-1,sin=0,dout=cap,aout=-1,sout=0;
  const eg=inst.id==='guitar'&&geoM();for(let a=eg?1:0;a<3;a++){const m=f.maps[a],iu=Math.floor((c[m.u]-f.lo[m.u])/f.h),iv=Math.floor((c[m.v]-f.lo[m.v])/f.h);if(iu<0||iv<0||iu>=m.nu||iv>=m.nv)continue;
   const R=m.runs[iu*m.nv+iv];if(!R)continue;const w=c[a];let inside=false;
   for(let i=0;i<R.length;i+=2){if(w>R[i]&&w<R[i+1]){inside=true;const d0=w-R[i],d1=R[i+1]-w;if(d0<din){din=d0;ain=a;sin=-1}if(d1<din){din=d1;ain=a;sin=1}}
    else{const d0=R[i]-w,d1=w-R[i+1];if(d0>0&&d0<dout){dout=d0;aout=a;sout=-1}if(d1>0&&d1<dout){dout=d1;aout=a;sout=1}}}
   if(inside)ins++}
  /* inside along two directions but not the third: the point is within a column's width of a surface, so it is only just in */
  if(ins>=2){if(o){o[0]=o[1]=o[2]=0;o[ain]=sin}return ins===3||eg?-din:-Math.min(din,f.h*.5)}
  if(o){o[0]=o[1]=o[2]=0;if(aout>=0)o[aout]=sout}return dout},
 /* the wood under the fingerboard's top at (x, z): the stretch of that column which holds the board, {lo, hi} */
 under(x,z,ytop){const f=this.f;if(!f)return null;const m=f.maps[1],iu=Math.floor((z-f.lo[m.u])/f.h),iv=Math.floor((x-f.lo[m.v])/f.h);
  if(iu<0||iv<0||iu>=m.nu||iv>=m.nv)return null;const R=m.runs[iu*m.nv+iv];if(!R)return null;let best=null;
  for(let i=0;i<R.length;i+=2)if(R[i+1]>ytop-1.2&&R[i]<ytop+.3&&(!best||R[i+1]>best.hi))best={lo:R[i],hi:R[i+1]};
  return best},
 key:null,
 /* (re)build when the instrument, the view or the model on screen changes */
 sync(){if(!board||!rig)return false;const ms=[];
  board.traverse(o=>{if(!o.isMesh||!o.visible)return;let p=o,ok=false,str=false,vis=true;while(p&&p!==rig){if(/^strings/.test(p.name||''))str=true;if(/RootNode|Root_Scene|^electric$/.test(p.name||''))ok=true;if(p.visible===false)vis=false;p=p.parent}
   if(str||!vis)return;if(ok||(!whole()&&!stringsOnly()&&(o===board.children[0]||o===board.children[1])))ms.push(o)});
  const k=inst.id+'|'+VIEW+'|'+ms.length+'|'+(ms[0]?ms[0].uuid:'')+'|'+($('flip').checked?1:0);if(k===this.key)return false;this.key=k;
  if(!ms.length){this.f=null;return true}rig.updateMatrixWorld(true);this.build(ms);return true}
};
/* ---- the hand stays outside the instrument (Dec 2026) ----
   The hand is checked as a chain of spheres the size of its own skin (measured from the hand model: the wrist about 3 cm
   across each way from its centre line, the palm about 1.8 cm, the thumb's base 2 cm, its two bones 1.25 and 1 cm, the finger
   bones 0.8 to 1.1 cm) against the instrument field above. The hand is placed so none of them is inside the wood, the thumb
   is put on the real surface of the neck (its pad on the back of the neck, in the crook at the heel, or along the side of the
   fingerboard higher up), and anything still touching while the hand moves is pushed back out by the shortest way. */
const CR={wr:[.028,.028,.028,.024],palm:.018,kn:.014,T:[.026,.024,.02,.016,.0125,.0125,.0098,.0105],F:{'1':[.011,.011,.0089,.0089,.0100,.0105],'2':[.0115,.0115,.0091,.0091,.0110,.0120],'3':[.011,.011,.0088,.0088,.0100,.0108],'4':[.0095,.0095,.0075,.0075,.0085,.0090]}};
const thumbUp=(g,G,h)=>g.tup?new V3(...g.tup):g.hov&&g.hov.T?new V3(-1,0,0):h.n0.clone().multiplyScalar(h.pal).applyQuaternion(G).negate();
const _o=[0,0,0];
/* how far a sphere at p of radius r is inside the wood (0 if clear), and the way out */
const _SD=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].concat([[1,1,1],[1,1,-1],[1,-1,1],[1,-1,-1],[-1,1,1],[-1,1,-1],[-1,-1,1],[-1,-1,-1]].map(v=>v.map(c=>c*.577)));
function spPen(p,r,acc){let d=ICF.sd(p.x,p.y,p.z,r+.3,_o),o=null;
 if(d<r){o=new V3(_o[0],_o[1],_o[2])}
 /* careful check (while the hand moves): points round the sphere too, so a sloping surface the straight lines miss is found */
 if(acc.x&&d>=r-1e-6){for(const q of _SD){const e=ICF.sd(p.x+q[0]*r,p.y+q[1]*r,p.z+q[2]*r,.3,_o);if(e<0&&r-e>r-d+1e-6&&r-e>0){d=e;o=new V3(-q[0],-q[1],-q[2])}}}
 if(d<r){const pen=Math.min(r-d,2*r);acc.s+=pen*pen;if(pen>acc.mx){acc.mx=pen;acc.o=o;acc.at=p.clone()}}}
/* sample spheres along a chain of joint points (thumb or finger), radii per sample */
function chainPen(pts,R,sc,acc,skipTip,from,to){const T=[[0,.33],[0,.66],[0,1],[1,.5],[1,1],[2,.5],[2,1]];
 const U=R.length===8?[[0,0],[0,.33],[0,.66],[0,1],[1,.5],[1,1],[2,.5],[2,1]]:[[0,.5],[0,1],[1,.5],[1,1],[2,.5],[2,1]];
 const v=new V3();for(let i=from||0;i<(to||U.length);i++){if(skipTip&&i===U.length-1)continue;const [s,t]=U[i];v.copy(pts[s]).lerp(pts[s+1],t);spPen(v,R[i]*sc,acc)}return acc}
/* palm and wrist: the wrist and the base of the hand along the line to the middle knuckle, then out to each knuckle */
/* the palm's own skin: points on the real hand model's surface over the wrist and the bones of the palm (and the ball of the
   thumb), measured once when the hand loads, carried with the hand and checked as points, so the flat of the palm and the
   edge of the hand are covered exactly, not only by the spheres round the bones */
let HPP=null;
function palmSkin(J,rw){try{let m=null;for(const n in J)if(J[n].isSkinnedMesh){m=J[n];break}if(!m)return;
 const B=m.skeleton.bones,pos=m.geometry.attributes.position,si=m.geometry.attributes.skinIndex,sw=m.geometry.attributes.skinWeight;
 const FN={index:'1',middle:'2',ring:'3',pinky:'4'},key=n=>n==='wrist'?'W':n==='thumb-metacarpal'?'T':(/^(index|middle|ring|pinky)-finger-metacarpal$/.test(n)?FN[n.split('-')[0]]:/^(index|middle|ring|pinky)-finger-(phalanx-distal|tip)$/.test(n)?'D'+FN[n.split('-')[0]]:null);
 const v=new V3(),cell={},idx=[],g=.004;
 for(let i=0;i<pos.count;i++){let bi=0,bw=-1;const w=[sw.getX(i),sw.getY(i),sw.getZ(i),sw.getW(i)],ix=[si.getX(i),si.getY(i),si.getZ(i),si.getW(i)];
  for(let k=0;k<4;k++)if(w[k]>bw){bw=w[k];bi=ix[k]}const k=key(B[bi].name);if(!k||bw<.6)continue;
  v.fromBufferAttribute(pos,i);const gg=k[0]==='D'?.0025:g,c=k+Math.round(v.x/gg)+','+Math.round(v.y/gg)+','+Math.round(v.z/gg);if(cell[c])continue;cell[c]=1;idx.push({i,k})}
 HPP={m,idx,pts:null}}catch(e){HPP=null}}
/* once the hand has been posed, each point is placed in the hand's own frame (as the bones are), so it can be carried with any
   hand placement the fitting tries */
function calibSkin(h,c,g,FF){let m=null;h.root.traverse(o=>{if(o.isSkinnedMesh&&!m)m=o});if(!m||m.geometry.attributes.position.count!==HPP.m.geometry.attributes.position.count)return;HPP.m=m;const fr=fingerFrames(h,c.G,c.K,c.sc,g.cup||{'1':-.08,'2':.03,'3':.18,'4':.32}),rm=h.rw['middle-finger-phalanx-proximal'].p,Gi=c.G.clone().invert(),v=new V3(),out=[];
 rig.updateMatrixWorld(true);const ri=new THREE.Matrix4().copy(rig.matrixWorld).invert();
 const dis={};
 for(const s of HPP.idx){v.fromBufferAttribute(m.geometry.attributes.position,s.i);m.boneTransform(s.i,v);v.applyMatrix4(m.matrixWorld).applyMatrix4(ri);
  if(s.k[0]==='D'){const F=FF&&FF[s.k[1]];if(!F||!F.pts||!F.pts.pn)continue;const b=dFrame(F.pts),q=v.clone().sub(F.pts[2]);(dis[s.k[1]]=dis[s.k[1]]||[]).push([q.dot(b[0])/c.sc,q.dot(b[1])/c.sc,q.dot(b[2])/c.sc]);continue}
  if(s.k!=='W'&&s.k!=='T')v.sub(fr.W).applyQuaternion(fr[s.k].q.clone().invert()).add(fr.W);
  v.sub(c.K).divideScalar(c.sc).applyQuaternion(Gi).add(rm);
  /* the ball of the thumb only: its base half */
  if(s.k==='T'){const a=h.rw['thumb-metacarpal'].p,b=h.rw['thumb-phalanx-proximal'].p,ab=b.clone().sub(a);if(v.clone().sub(a).dot(ab)/ab.lengthSq()>.6)continue}
  out.push({p:v.clone(),k:s.k,i:s.i})}
 HPP.pts=out;HPP.rm=rm.clone();if(Object.keys(dis).length)HPP.dis=Object.assign(HPP.dis||{},dis)}
/* a finger's last bone frame, as the hand is posed: along the bone, and square to it in the plane the finger bends in */
function dFrame(pts){const nd=pts[3].clone().sub(pts[2]).normalize(),u=new V3().crossVectors(pts.pn,nd).normalize();return[nd,u,new V3().crossVectors(nd,u)]}
/* how far the skin of a fingertip (its last bone, measured from the hand model) is inside the wood */
function tipPen(F,sc,acc){const D=HPP&&HPP.dis&&HPP.dis[F.k];if(!D||!F.pts.pn||(hand&&hand.cur&&hand.cur.mir))return false;const b=dFrame(F.pts),o=F.pts[2];
 for(const q of D){_pv.copy(o).addScaledVector(b[0],q[0]*sc).addScaledVector(b[1],q[1]*sc).addScaledVector(b[2],q[2]*sc);
  const d=ICF.sd(_pv.x,_pv.y,_pv.z,.3,_o);if(d<0){const pen=Math.min(-d,.03*sc);acc.s+=pen*pen;if(pen>acc.mx){acc.mx=pen;acc.o=new V3(_o[0],_o[1],_o[2]);acc.at=_pv.clone()}}}return true}
const _pv=new V3();
function skinPen(fr,sc,acc){if(!HPP||!HPP.pts||!fr.G||(hand&&hand.cur&&hand.cur.mir))return false;const r=.0015*sc;
 for(const s of HPP.pts){_pv.copy(s.p).sub(HPP.rm).applyQuaternion(fr.G).multiplyScalar(sc).add(fr.K0);
  if(s.k!=='W'&&s.k!=='T'&&fr[s.k].q)_pv.sub(fr.W).applyQuaternion(fr[s.k].q).add(fr.W);
  const d=ICF.sd(_pv.x,_pv.y,_pv.z,r+.3,_o);if(d<r){const pen=Math.min(r-d,.03*sc);acc.s+=pen*pen;if(pen>acc.mx){acc.mx=pen;acc.o=new V3(_o[0],_o[1],_o[2]);acc.at=_pv.clone()}}}return true}
/* (the spheres stand in only until the skin has been measured, or for a mirrored hand) */
function palmPen(fr,sc,acc){if(skinPen(fr,sc,acc))return acc;const Wp=fr.W,v=new V3();[-.14,0,.16,.32].forEach((t,i)=>{v.copy(Wp).lerp(fr['2'].K,t);spPen(v,CR.wr[i]*sc,acc)});
 for(const k of['1','2','3','4']){for(const t of[.5,.72,.88]){v.copy(Wp).lerp(fr[k].K,t);spPen(v,(k==='4'?.021:k==='1'?.02:CR.palm)*sc,acc)}spPen(fr[k].K,CR.kn*sc,acc)}
 /* the ball of the thumb */
 if(fr.T)[0,.33,.66].forEach((t,i)=>{v.copy(fr.T.K).addScaledVector(fr.T.m,t*fr.T.L[0]);spPen(v,CR.T[i]*sc,acc)});return acc}
/* (while fitting the hand: a pressing finger's last bone is left to the lift that puts its pad on the string, so the fit is
   not pushed away from the notes by the pad that has to touch the board) */
function handPen(h,G,K,sc,fr,pts,tP,hov){const acc={s:0,mx:0,o:null};palmPen(fr,sc,acc);if(tP)chainPen(tP,CR.T,sc,acc);
 for(const k in pts)chainPen(pts[k],CR.F[k],sc,acc,true,0,hov&&!hov[k]?4:0);return acc}
/* the neck's heel: the highest point up the string where the neck is still under the fingerboard */
const HC={key:null,heel:null};
function neckHeel(){if(HC.key===ICF.key)return HC.heel;let last=null,seen=false,pd=0;const eg=inst.id==='guitar'&&geoM(),dm=eg?1.2:1.8;
 for(let x=3;x<inst.L*.8;x+=.5){const ht=hTop(x,0),u=ICF.under(x,0,ht),d=u?ht-u.lo:0;if(eg&&seen&&d>pd+1)break;pd=d;if(d>dm&&d<12){seen=true;last=x}else if(seen)break}
 HC.key=ICF.key;HC.heel=last;return last}
/* places the thumb pad can rest on the back of the neck at x: the surface across the neck, the pad's own thickness out from it */
function neckBackSpots(x,zf,Wx,r,pref){const out=[];
 for(const t of[-.42,-.3,-.18,-.06,.06]){const z=zf(t*Wx),u=ICF.under(x,z,hTop(x,z));if(!u)continue;
  const ua=ICF.under(x,z-.3,hTop(x,z-.3)),ub=ICF.under(x,z+.3,hTop(x,z+.3)),s=ua&&ub?(ub.lo-ua.lo)/.6:0,nl=Math.hypot(s,1);
  out.push({t,pref,p:new V3(x,u.lo-r/nl,z+s/nl*r)})}
 return out}
/* where the thumb goes in a neck position: behind the neck opposite its finger, in the crook at the heel when the hand is a
   little past it, and along the side of the fingerboard (hand side) when it is further up */
function thumbSpots(tx,zf,Hs,sc,kind){const r=CR.T[7]*sc*1.05,pref={cello:-.12,bass:-.12,violin:-.32,viola:-.32,guitar:geoM()?-.3:-.1}[inst.id]||-.12;
 if(!ICF.f)return null;const hl=neckHeel();if(hl==null)return null;
 if(tx<=hl-.5*r)return neckBackSpots(tx,zf,W(tx),r,pref);
 /* along the hand-side edge of the fingerboard, its pad against the side of the board just under the top */
 const side=(x,t)=>{const ze=-W(x)/2;return{t,pref:-.5,p:new V3(x,hTop(x,zf(ze))-.55,zf(ze-r))}};
 if(tx<=hl-.5*r)return neckBackSpots(tx,zf,W(tx),r,pref).concat([side(tx,-1.2)]);
 const xc=hl-.6*r;if(tx-xc<=.45*Hs)return neckBackSpots(xc,zf,W(xc),r,pref).concat(neckBackSpots(Math.min(tx,hl-.2*r),zf,W(tx),r,pref),[side(tx,-1)]);
 return[side(tx,-.5),side(tx-.3*Hs,-.5),side(Math.max(xc,tx-.6*Hs),-.5)]}
/* of the spots, the one the thumb reaches best with the hand where it is, touching nothing it shouldn't */
function pickThumb(gl,cands){const CUP=gl.cup||{'1':-.08,'2':.03,'3':.18,'4':.32},fr=fingerFrames(hand,gl.G,gl.K,gl.sc,CUP),up=thumbUp(gl,gl.G,hand);let best=null;
 for(const c of cands){const F={k:'T',K:fr.T.K,T:c.p,L:fr.T.L,m:fr.T.m,up};const pts=limbIK(F),acc=chainPen(pts,CR.T,gl.sc,{s:0,mx:0});
  const e=(F.miss/gl.Wb)**2+40*acc.s/(gl.Wb*gl.Wb)+.05*(c.t-c.pref)**2;if(!best||e<best.e)best={e,c}}
 return best&&best.c.p}
/* while the hand moves: a finger in the air, or the thumb, that touches the wood is moved out of it and solved again */
/* a pressing fingertip is soft: its pad flattens a few millimetres against the string and board, so only more than that (about 1 mm) counts */
function clearOut(F,sc,press){F.T=F.T.clone();
 const R=F.k==='T'?CR.T:CR.F[F.k],al=press?.001*sc:0,T0=F.T.clone();
 /* a thumb still on its way that can't reach where it is heading (the hand is still catching up) aims for where it can reach */
 if(!press&&F.k==='T'&&F.miss>.006*sc&&chainPen(F.pts,R,sc,{s:0,mx:0,o:null,x:1},false,3).mx>.0004*sc){F.T.copy(F.pts[3]);T0.copy(F.T);F.pts=limbIK(F)}
 for(let it=0;it<(F.k==='T'?7:10);it++){let acc={s:0,mx:0,o:null,x:1};if(!(press&&F.k!=='T'&&tipPen(F,sc,acc)))acc=chainPen(F.pts,R,sc,acc,false,F.k==='T'?3:press?4:2);if(acc.mx-al<.0004*sc||!acc.o||(F.k!=='T'&&F.T.distanceTo(T0)>.06*sc))return; /* the ball of the thumb is the palm's to clear */
  /* a pressing finger stays on its note: only the skin of its tip may give a little against the board (the string is pressed
     down to the wood), anything more and the finger is lifted just enough */
  if(press)F.T.y+=acc.mx-al+.0002*sc;
  /* the thumb, if pushing it out isn't enough (it can't reach that far yet), draws back along its own line towards the palm side, as a thumb trails behind in a quick shift */
  else if(F.k==='T'&&it>=2)F.T.lerp(F.K,.18);
  /* a finger in the air lifts straight up, off the board (its first bone goes where the hand puts it) */
  else if(F.k!=='T')F.T.y+=acc.mx*1.2+.0002*sc;
  else F.T.addScaledVector(acc.o,acc.mx*1.2+.0002*sc);F.pts=limbIK(F)}}
/* while the hand moves: the palm and wrist never pass into the wood; the hand is moved out by the shortest way */
function clearPalm(h,c,g){if(!ICF.f)return;const CUP=g.cup||{'1':-.08,'2':.03,'3':.18,'4':.32};
 for(let it=0;it<4;it++){const acc=palmPen(fingerFrames(h,c.G,c.K,c.sc,CUP),c.sc,{s:0,mx:0,o:null,x:1});if(acc.mx<.0004*c.sc||!acc.o)return;c.K.addScaledVector(acc.o,acc.mx*1.1+.0002*c.sc)}}
/* the thumb's path between two places: if the straight path would pass through the neck or fingerboard (into or out of thumb
   position), it goes round the hand-side edge of the fingerboard instead */
function thumbWay(a,b,g){if(!ICF.f)return null;const r=CR.T[7]*g.sc,v=new V3();let hit=false;
 for(let i=1;i<10;i++){v.copy(a).lerp(b,i/10);if(ICF.sd(v.x,v.y,v.z,r+.3)<r*.9){hit=true;break}}if(!hit)return null;
 const x=(a.x+b.x)/2,zf=z=>g.mir?-z:z,ze=-W(x)/2,u=ICF.under(x,zf(ze*.9),hTop(x,zf(ze*.9))),y=u?(u.hi+u.lo)/2:hTop(x,zf(ze))-.6;
 return new V3(x,y,zf(ze-1.3*r))}
const HP={
 cello:{arch:1.6,cpr:.3,cp:[.85,1,.18],fw:[0,.8,.58],nrm:[0,-.58,.8],ky:.4,kz:.36,thumb:'2',keep:true,hov:.17,roll:.12,sc:1.08,pad:0,slant:{'1':.1,'2':.05,'3':.02,'4':0},fore:[.6,-.3,-.75]},
 violin:{arch:1.6,cpr:.6,cp:[.5,1,.6],fw:[-.28,.92,.27],nrm:[.1,-.2,.97],ky:-.18,kz:.3,thumb:'2',keep:false,hov:.17,roll:.1,sc:1.05,pad:0}, /* violin, matched to reference photos: palm and wrist below the neck, base knuckles beside the board on the E side just under string level, fingers rising and curving over onto their tips (arch about 2 cm), wrist straight with the forearm leaning back towards the body, thumb behind the neck */
 bass:{arch:1.6,cpr:.3,cp:[.85,1,.18],fw:[0,.8,.55],nrm:[0,-.55,.83],ky:.44,kz:.34,thumb:'12',keep:true,hov:.17,roll:.12,sc:1.08,pad:.07,padF:{'4':.015},cup:{'1':-.06,'2':0,'3':.04,'4':-.14},slant:{'1':.08,'2':.04,'4':0},fore:[.65,-.25,-.72]},
 guitar:{arch:1.6,cpr:.55,cp:[.85,1,.2],fw:[-.15,.8,.58],nrm:[.08,-.58,.81],ky:.36,kz:.3,thumb:'2',keep:false,hov:.17,roll:.18,barre:.28,sc:1.05}
};
HP.viola=Object.assign({},HP.violin); /* held like the violin */
/* Dec 2026 hand update: fingers that aren't playing hover a little above the strings (about 1 cm) over the string their
   neighbours are on; the wrist rolls round the neck towards the strings being played (elbow and wrist follow the string,
   as string and guitar teachers describe); guitar fingers sharing a fret step back from it in a diagonal so they fit side
   by side; a guitar barre lays the 1st finger flat and straight across the strings, just behind the fret, with the base
   knuckle beside the near edge of the neck, the wrist dropped forward and the thumb low behind the neck. Fingers are kept
   from passing through each other in poseHandFor (sepFingers). */
function handGoal0(c){
 if(!c||!hand)return null;
 ICF.sync();
 const P=HP[inst.id],fr=c.fr,side=handSide(),mir=side>0,zf=z=>mir?-z:z,o={};
 /* thumb position (cello and bass, high up the string): the hand leaves the neck and lies over the top of the fingerboard,
    palm towards the strings, the thumb flat on its side across the two highest strings like a moving nut, and the fingers
    curved down onto their tips in front of it, all on top of the board */
 const tp=fr.kind==='thumb'&&(inst.id==='cello'||inst.id==='bass');
 for(const k of['1','2','3','4'])o[k]=fr.f[k];
 if(o['1']===undefined)o['1']=fr.kind==='thumb'?1:0;
 for(const k of['2','3','4'])if(o[k]===undefined)o[k]=k==='3'&&o['4']!==undefined?o['4']-(inst.id==='bass'?.5:.45):o[String(k-1)]+1;
 o.T=fr.f.T!=null?fr.f.T:0;
 const hx=k=>{const t=fr.p+o[k];return t>.2?stopX(Math.max(1,Math.round(t)))+(t-Math.round(t))*(X(t+1)-X(t)):X(.4)};
 /* Wb: fingerboard width here; Hs: hand-size unit (the close-up board is drawn wider than life, so the hand scales with it; on the real instrument the hand is life-size) */
 const xm=(hx('1')+hx('4'))/2,Wb=W(xm),Hs=geoM()?({bass:8.6,cello:8,violin:7.2,viola:7.4}[inst.id]||8):Wb,sc=Hs*P.sc/hand.midLen;
 /* fingers on two or more strings at once (a bowed fifth or a guitar barre) */
 const byF={};c.fs.forEach((f,i)=>{if(f&&f!=='T')(byF[f]=byF[f]||[]).push(c.ss[i])});
 /* when the fingering names a barre, finger 1 lies across every string it covers, not only the ones it sounds */
 if(inst.id==='guitar'&&c.barre&&byF['1']&&String(c.barre.f||'1')==='1'){const lo=Math.min(c.barre.from,c.barre.to),hi=Math.max(c.barre.from,c.barre.to);if(hi>lo&&hi<inst.str.length){byF['1']=[];for(let s=lo;s<=hi;s++)byF['1'].push(s)}}
 const barre=inst.id==='guitar'&&byF['1']&&byF['1'].length>=2;
 /* where across the board the played strings lie: 0 the string nearest the hand, 1 the farthest */
 const zt=c.ss.length?c.ss.reduce((a,s)=>a+zf(Z(s,xm)),0)/c.ss.length:zf(Z(1,xm)),reach=Math.max(0,zt+Wb*.4);
 const across=c.ss.length&&!c.allOpen?Math.min(1,Math.max(0,(zt/Wb+.4)/.8)):.5;
 let n1,a1,f1;
 if(tp){const TV=[-.9,-.45,.5,-.2];n1=new V3(0,TV[0],TV[1]).normalize();a1=new V3(1,0,0);f1=new V3().crossVectors(n1,a1).normalize()}
 else if(P.fw){n1=new V3(...P.nrm).normalize();const fq=new V3(...P.fw).normalize();fq.addScaledVector(n1,-fq.dot(n1)).normalize();a1=new V3().crossVectors(fq,n1).normalize();f1=new V3().crossVectors(n1,a1)}
 else{n1=new V3(...P.nrm).normalize();a1=new V3(1,0,0);a1.addScaledVector(n1,-a1.dot(n1)).normalize();f1=new V3().crossVectors(n1,a1)}
 /* the hand rocks around the thumb: slanted towards the scroll when the 1st finger plays, square when the 4th plays */
 const play=c.fs.find(f=>f&&f!=='T'),th=tp?0:((P.slant||{})[play]||0);
 if(th){let q=new THREE.Quaternion().setFromAxisAngle(n1,th);if(f1.clone().applyQuaternion(q).x>0)q=new THREE.Quaternion().setFromAxisAngle(n1,-th);a1.applyQuaternion(q);f1.applyQuaternion(q)}
 /* wrist roll round the neck: the fingers lean further across for the far strings and stand more upright for the near
    ones; for a barre the wrist drops forward so the fingers lie along the fret */
 const roll=tp?.1*(across-.5)*2:(P.roll||0)*(across-.5)*2+(barre?P.barre||0:0);
 if(roll){const q=new THREE.Quaternion().setFromAxisAngle(new V3(1,0,0),roll);a1.applyQuaternion(q);f1.applyQuaternion(q);n1.applyQuaternion(q)}
 /* wrist turn for chords and double stops: when the fingertips line up across the strings (fingers on the same or
    neighbouring frets), the wrist turns so the knuckles angle along that line and the fingers come in side by side
    instead of crowding each other */
 let yw=0;{const st=[];c.fs.forEach((f,i)=>{if(f&&f!=='T'&&!(byF[f].length>1))st.push({f:+f,o:c.os[i],x:stopX(c.os[i]),z:zf(Z(c.ss[i],xm))})});
  if(st.length>1&&!barre&&!tp){st.sort((p,q)=>p.f-q.f);const a=st[0],b=st[st.length-1];if(b.f>a.f){const ang=Math.atan2(-(b.z-a.z),b.x-a.x),ym=inst.id==='guitar'&&Math.max(...st.map(s=>st.filter(t=>t.o===s.o).length))>=3?.75:.5;yw=Math.max(-ym,Math.min(ym,ym*ang)); /* three fingers on one guitar fret (the open A shape): the hand turns well round so they lie along the fret */
   const q=new THREE.Quaternion().setFromAxisAngle(new V3(0,1,0),yw);a1.applyQuaternion(q);f1.applyQuaternion(q);n1.applyQuaternion(q)}}}
 const B0=new THREE.Matrix4().makeBasis(hand.a0,hand.f0,hand.n0),B1=new THREE.Matrix4().makeBasis(a1,f1,n1);
 const G=new THREE.Quaternion().setFromRotationMatrix(B1.multiply(B0.transpose()));
 const pad=.008*sc,tips={},hov={},pressed={};
 const po=(P.pad||0)*Hs;
 c.fs.forEach((f,i)=>{if(f){const x=stopX(c.os[i]),py=(inst.id==='guitar'&&!geoM()?.19:hTop(x,Z(c.ss[i],x)))+strR(c.ss[i]);tips[f]=new V3(x,py+pad,zf(Z(c.ss[i],x))+(f==='T'?0:P.padF&&P.padF[f]!=null?P.padF[f]*Hs:po));pressed[f]=c.ss[i]}});
 /* one finger on two or more strings: a fifth on a bowed instrument (the pad lies flat across both strings) or a guitar barre
    (the finger lies flat across the strings, its tip just past the farthest one) */
 const flat={},xr={};
 for(const f in byF){const ss=byF[f];if(ss.length<2)continue;const x=tips[f].x,zs=ss.map(s=>zf(Z(s,x))),y=Math.max(...ss.map(s=>(inst.id==='guitar'&&!geoM()?.19:hTop(x,Z(s,x)))+strR(s)))+pad;
  if(inst.id==='guitar'){tips[f]=new V3(x,y,Math.max(...zs)+.35*strR(ss[0])+.04*Hs);flat[f]=1}else tips[f]=new V3(x,y-.3*strR(ss[0]),(Math.min(...zs)+Math.max(...zs))/2+po)}
 /* guitar: fingers sharing a fret can't all sit right behind it. They step back in a diagonal, the lower-numbered finger
    furthest from the fret (the order the knuckles come in), still inside the fret space so each note stays clean */
 if(inst.id==='guitar'){const byO={};c.fs.forEach((f,i)=>{if(f&&f!=='T'&&!flat[f]&&tips[f])(byO[c.os[i]]=byO[c.os[i]]||new Set()).add(f)});
  for(const ok in byO){const fs=[...byO[ok]].sort(),n=fs.length;if(n<2)continue;const o2=+ok,sp=X(o2)-X(o2-1);
   fs.forEach((f,j)=>{tips[f].x=X(o2)-sp*(.12+.6*(n-1-j)/(n-1))})}
  /* how far each fretted fingertip may slide inside its fret space if two fingers still crowd each other */
  c.fs.forEach((f,i)=>{if(f&&f!=='T'&&!flat[f]&&c.os[i]>0){const sp=X(c.os[i])-X(c.os[i]-1);xr[f]=[X(c.os[i])-sp*.9,X(c.os[i])-sp*.05,tips[f].z-.07*Wb,tips[f].z+.07*Wb]}})}
 /* keep lower fingers down on the same string (cello and bass, single notes in the neck positions) */
 const pf=Object.keys(pressed);
 if(P.keep&&fr.kind==='neck'&&c.k===1&&pf.length===1&&pf[0]!=='T'){
  const s=pressed[pf[0]];for(const k of['1','2','3','4'])if(k<pf[0]&&!tips[k]){const x=hx(k);if(x>X(.3)){tips[k]=new V3(x,hTop(x,Z(s,x))+strR(s)+pad,zf(Z(s,x))+po)}}
 }
 /* fingers that aren't playing hover just above the strings, curved and ready, over the string their nearest playing
    neighbour is on (further from it, a little higher) */
 const sMid=c.ss.length?c.ss[0]:1,down=['1','2','3','4'].filter(k=>tips[k]&&pressed[k]!=null);
 for(const k of['1','2','3','4'])if(!tips[k]){
  let ref=null,bd=9;for(const q of down){const d=Math.abs(+q-+k)+(+q>+k?.1:0);if(d<bd){bd=d;ref=q}}
  const x=hx(k),sR=ref&&!flat[ref]?pressed[ref]:sMid,n=inst.open.length;
  let yT=-1e9;for(let s=Math.max(0,sR-1);s<=Math.min(n-1,sR+1);s++)yT=Math.max(yT,yS(s,x));
  tips[k]=new V3(x,yT+P.hov*Hs*(1+.2*Math.min(2,Math.max(0,bd-1))),zf(Z(sR,x))+(inst.bowed?po:-.04*Hs));hov[k]=1}
 if(tp){/* the thumb lies across the two highest strings (or its own string when it plays a note): its side, near the nail,
   on the strings and its tip just past the farther one, pointing a little back towards the scroll */
  const ti=c.fs.indexOf('T'),tx=ti>=0?tips.T.x:hx('T'),s0=ti>=0?c.ss[ti]:0,s1=ti>=0?s0:1,zs=[zf(Z(s0,tx)),zf(Z(s1,tx)),zf(Z(Math.min(1,inst.open.length-1),tx))],zfar=Math.max(...zs.slice(0,ti>=0?1:3));
  const ty=Math.max(yS(s0,tx),yS(s1,tx))+(ti>=0?pad:pad+.02*Hs);tips.T=new V3(tx-.05*Hs,ty,zfar+.05*Hs)}
 /* the thumb behind the neck: its pad on the real back of the neck (the shape of the neck on screen), opposite its finger */
 let tSpots=null;
 if(!tips.T){const tx=P.thumb==='2'&&!barre?hx('2'):(hx('1')+hx('2'))/2;tSpots=thumbSpots(tx,zf,Hs,sc);
  if(tSpots&&tSpots.length){let b=tSpots[0];for(const q of tSpots)if(Math.abs(q.t-q.pref)<Math.abs(b.t-b.pref))b=q;tips.T=b.p.clone()}
  else{tSpots=null;tips.T=new V3(tx,yBot(tx)-neckD()*(1+.25*tx/neckEnd()+(barre?.25:0))-pad,zf(.05*Hs))}hov.T=1}
 /* the whole hand (and elbow) travels across towards lower strings rather than the fingers over-reaching */
 const rm=hand.rw['middle-finger-phalanx-proximal'].p,kOff=f=>hand.rw[JN[f]+'-phalanx-proximal'].p.clone().sub(rm).applyQuaternion(G).multiplyScalar(sc);
 const offP=hand.rw['pinky-finger-phalanx-proximal'].p.clone().sub(hand.rw['middle-finger-phalanx-proximal'].p).applyQuaternion(G).multiplyScalar(sc);
 const kx=inst.bowed?(hx('1')+hx('2')+hx('3')+hx('4'))/4-offP.x*.17:(hx('2')+hx('3'))/2; /* bowed: knuckles centred on the fingers so the hand sits level (horizontal to the floor) */
 let K=P.fw?new V3(kx,P.ky*Hs+.05*reach,-Wb*.5-P.kz*Hs+.45*reach):new V3(kx,P.ky*Wb+.12*reach,-Wb*.5-P.kz*Wb+.55*reach);
 const TV2=([0,0,.5,-.2]).slice(2);
 if(tp){/* knuckles above the board, a little to the hand's side of the strings being played, so the fingers arch down onto their tips */
  const zp=c.ss.length&&!c.allOpen?Math.min(...c.ss.map(s=>zf(Z(s,xm)))):zf(Z(1,xm));let yt=-1e9;for(let s=0;s<inst.open.length;s++)yt=Math.max(yt,yS(s,xm));
  K=new V3(kx,yt+TV2[0]*Hs,zp+TV2[1]*Hs)}
 else if(barre){
  /* barre: the 1st finger's base knuckle sits level with the strings just outside the nearest barred string, so the finger
     lies straight along the fret to just past the farthest one; the other knuckles follow in a line along the neck */
  const t1=tips['1'],L1=hand.len('1').reduce((a,b)=>a+b,0)*sc,zN=Math.min(...byF['1'].map(s=>zf(Z(s,t1.x))));
  const kz=Math.max(t1.z-.97*L1,zN-.12*Hs),dz=t1.z-kz,ky=t1.y+.004*sc+(dz<.97*L1?Math.min(.25*Hs,.5*Math.sqrt((.97*L1)**2-dz*dz)):0);
  K=new V3(t1.x-(inst.id==='guitar'&&geoM()?.2:.01)*Hs,ky,kz).sub(kOff('1'));
 }
 /* chords and double stops: each finger reaches its own string independently. If a finger would have to straighten to reach a
    far string, the hand moves across (and down) towards it, so the fingers stay curved and land on their tips */
 else if(c.k>1&&hand.len&&!tp){const yMin=Math.max(...inst.open.map((_,s)=>yS(s,xm)))+.12*Hs;
  for(let it=0;it<40;it++){const mv=new V3();let n=0;
   for(const f of['1','2','3','4']){if(hov[f])continue;const kn=K.clone().add(kOff(f)),
     L=hand.len(f).reduce((a,b)=>a+b,0)*sc,v=tips[f].clone().sub(kn);v.x=0;const d=kn.distanceTo(tips[f]),[lo,hi]=flat[f]?[.8,.95]:[.5,.8];
     if(d>hi*L){mv.addScaledVector(v.normalize(),d-hi*L);n++}else if(d<lo*L){mv.addScaledVector(v.normalize(),d-lo*L);n++}}
   if(!n||mv.length()<.002*Hs)break;mv.multiplyScalar(.5);if(mv.length()>.05*Hs)mv.setLength(.05*Hs);K.add(mv);if(K.y<yMin)K.y=yMin}}
 const gl={G,K,tips,hov,flat,xr,barre,yw,sc,mir,Wb:Hs,f1,fore:tp?[.3,-.15,-.94]:P.fore,tp,tup:tp?[-.9,.45,0]:undefined,cup:P.cup,arch:P.arch,cp:P.cp,cpr:P.cpr,curl:undefined};
 {let yt=-1e9;for(let s=0;s<inst.open.length;s++)yt=Math.max(yt,yS(s,xm));const top={y:yt+.06*Hs,hw:Wb*.5},G0=gl.G.clone(),K0=gl.K.clone(),T0=Object.fromEntries(Object.entries(gl.tips).map(([k,v])=>[k,v.clone()]));fitHand(gl,P,top);
  if(inst.id==='guitar'&&geoM()&&tSpots&&tSpots.length>1&&gl.fitC>.12){const sc0=q=>Math.max(0,gl.fitC-.08)*4+gl.fitMiss+.05*Math.abs(q.t-q.pref);let best={e:sc0({t:0,pref:0}),G:gl.G,K:gl.K,tips:gl.tips,m:gl.fitMiss,c:gl.fitC,t:gl.fitT};
   for(const q of tSpots){gl.G=G0.clone();gl.K=K0.clone();gl.tips=Object.fromEntries(Object.entries(T0).map(([k,v])=>[k,v.clone()]));gl.tips.T=q.p.clone();fitHand(gl,P,top);const e=sc0(q);if(e<best.e)best={e,G:gl.G,K:gl.K,tips:gl.tips,m:gl.fitMiss,c:gl.fitC,t:gl.fitT}}
   gl.G=best.G;gl.K=best.K;gl.tips=best.tips;gl.fitMiss=best.m;gl.fitC=best.c;gl.fitT=best.t}}
 if(tSpots){const p=pickThumb(gl,tSpots);if(p)gl.tips.T=p}
 return gl;
}
/* Hand motion: the hand rides a critically damped spring along the neck; each fingertip travels on a short arc
   (lift, move, land) instead of sliding, and the next fingering is prepared a moment before its note sounds. */
/* Guide-finger shifting (cello and bass teaching: the finger that played the last note stays on the string and slides
   lightly to its place in the new position; the new finger then drops onto its note; one shift at a time, hand relaxed).
   Returns {s, f, xa, xb} for the slide, or null when the hand doesn't change position or the last note was open. */
function guideOf(prev,cand,g){
 if(!prev||!cand)return null;
 let i=prev.fs.findIndex(f=>f!==0&&f!=='T');if(i<0)return null;
 const fo=String(prev.fs[i]),so=prev.ss[i],xa=stopX(prev.os[i]),xb=g.tips[fo]?g.tips[fo].x:null;
 if(xb==null||Math.abs(xb-xa)<.35*W(xa))return null;           /* no real change of position */
 return{s:so,f:fo,xa,xb};
}
