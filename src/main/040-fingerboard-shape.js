/* ---------- Fingerboard shape ----------
   Cello and bass boards are curved across their width (cello radius about 64–70 mm per luthier set-up tables;
   the bass figure here is an estimate). The cello has a flatter "Romberg" bevel under the C string.
   Widths are exaggerated on screen, and the radius is scaled by the same factor so the curve keeps its true proportions. */
const EX=()=>inst.id==='bass'?3.2:2.6;
const BR={cello:{R:6.7,rom:[.9,2.2]},bass:{R:8.9,rom:null}};
const W=x=>{if(geoM()){const m=mdC();return m.wNut+(m.wEnd-m.wNut)*Math.min(1,Math.max(0,x)/m.xEnd)}return(inst.nw+(inst.ew-inst.nw)*Math.min(1,Math.max(0,x)/xEnd()))*EX()};
const lowSide=()=>$('flip').checked?-1:1;
function hTop(x,z){
 if(geoM()){ /* real board: follows the strings' curve, with the clearance growing from about 3 mm at the nut to 7–9 mm at the board end */
  const n=inst.open.length,zs=[],ys=[];for(let s=0;s<n;s++){zs.push(Z(s,x));ys.push(yS(s,x))}
  const o=zs.map((v,i)=>i).sort((a,b)=>zs[a]-zs[b]);let y;
  if(z<=zs[o[0]])y=ys[o[0]]-(zs[o[0]]-z)*.3;else if(z>=zs[o[n-1]])y=ys[o[n-1]]-(z-zs[o[n-1]])*.3;
  else for(let i=0;i<n-1;i++){const a=o[i],b=o[i+1];if(z>=zs[a]&&z<=zs[b]){const t=(z-zs[a])/((zs[b]-zs[a])||1);y=ys[a]+(ys[b]-ys[a])*t;break}}
  return y-(inst.id==='guitar'?.01:.3+.45*Math.min(1,Math.max(0,x)/xEnd()));
 }
 const b=BR[inst.id];if(!b)return 0;
 const R=b.R*EX(),w=W(x),arc=q=>Math.sqrt(Math.max(0,R*R-q*q))-R;
 if(b.rom){const ls=lowSide(),rw=(b.rom[0]+(b.rom[1]-b.rom[0])*Math.min(1,Math.max(0,x)/xEnd()))*EX(),z0=ls*(w/2-rw);
  if(z*ls>z0*ls){const sl=-z0/Math.sqrt(R*R-z0*z0);return arc(z0)+sl*(z-z0)}}
 return arc(z);
}
/* string height: straight line from the nut to the bridge; clearance at the board end about 6 mm (A) to 8.5 mm (C) on cello */
function yS(s,x){
 if(geoM())return MS0(s,x,1);
 const n=inst.open.length,xe=xEnd(),y0=hTop(0,Z(s,0))+.3,y1=hTop(xe,Z(s,xe))+(inst.bowed?.6+.25*s/(n-1):.45);
 return y0+(y1-y0)*(x/xe);
}
const neckEnd=()=>X(inst.id==='cello'?7:inst.id==='bass'?9:inst.id==='violin'||inst.id==='viola'?7:14);
const neckD=()=>inst.id==='bass'?3.4:inst.id==='cello'?2.6:inst.id==='violin'?1.9:inst.id==='viola'?2.1:2;
const yBot=x=>Math.min(hTop(x,-W(x)/2),hTop(x,W(x)/2))-.8;
function loft(xs,section){
 const rings=xs.map(x=>section(x)),m=rings[0].length,pos=[],idx=[];
 rings.forEach((r,i)=>r.forEach(([z,y])=>pos.push(xs[i],y,z)));
 for(let i=0;i<xs.length-1;i++)for(let j=0;j<m;j++){const a=i*m+j,b=i*m+(j+1)%m,c=(i+1)*m+j,d=(i+1)*m+(j+1)%m;idx.push(a,c,b,b,c,d)}
 const capS=pos.length/3,ce=xs.length-1;
 for(const[ri,x,flip]of[[0,xs[0],1],[ce,xs[ce],0]]){
  const cz=rings[ri].reduce((a,p)=>a+p[0],0)/m,cy=rings[ri].reduce((a,p)=>a+p[1],0)/m,c0=pos.length/3;pos.push(x,cy,cz);
  rings[ri].forEach(([z,y])=>pos.push(x,y,z));
  for(let j=0;j<m;j++){const a=c0+1+j,b=c0+1+(j+1)%m;flip?idx.push(c0,a,b):idx.push(c0,b,a)}
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
function boardGeom(){
 const xe=xEnd(),xs=[];for(let i=0;i<=48;i++)xs.push(-.4+(xe+.4)*i/48);
 return loft(xs,x=>{const w=W(x),pts=[],M=28;for(let j=0;j<=M;j++){const z=-w/2+w*j/M;pts.push([z,hTop(x,z)])}const yb=yBot(x);pts.push([w/2,yb],[-w/2,yb]);return pts.reverse()});
}
function neckGeom(){
 const xe=neckEnd(),xs=[];for(let i=0;i<=24;i++)xs.push(-.4+(xe+.4)*i/24);
 return loft(xs,x=>{const w=W(x)*.96,yb=yBot(x)+.05,d=neckD()*(1+.25*x/xe),pts=[];for(let j=0;j<=24;j++){const a=Math.PI*j/24;pts.push([-Math.cos(a)*w/2,yb-Math.sin(a)*d])}return pts});
}
const models={};
function addModel(parent){
 const id=inst.id,m=MD[id];
 const place=sc=>{const w=new THREE.Group();w.matrixAutoUpdate=false;w.matrix.fromArray(m.M);if($('flip').checked)w.matrix.premultiply(new THREE.Matrix4().makeScale(1,1,-1));w.add(sc);parent.add(w);dirty=true};
 if(models[id]&&models[id].scene){place(models[id].scene);return}
 if(models[id]&&models[id].loading){models[id].wait.push(place);return}
 models[id]={loading:true,wait:[place]};msg('Loading the 3D '+inst.name.toLowerCase()+'…');
 new THREE.GLTFLoader().load('models/'+(m.file||id)+'.json',gl=>{
  const sc=gl.scene;sc.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(o.material){o.material.side=THREE.DoubleSide}}if(/^strings/.test(o.name))o.visible=false});
  models[id].scene=sc;models[id].loading=false;const w=models[id].wait;models[id].wait=[];
  if(inst.id===id&&whole()){for(const f of w)f(sc)}msg('');resetView();
 },undefined,()=>{models[id]={failed:true};msg('The 3D '+inst.name.toLowerCase()+' could not load, so the close-up board is shown.',1);setView('neck')});
}
function across(x,col,lift){
 const w=W(x),pts=[];for(let j=0;j<=20;j++){const z=-w/2+w*j/20;pts.push(new THREE.Vector3(x,hTop(x,z)+lift,z))}
 return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.09,6,false),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.8}));
}
function init3d(){
 if(!window.THREE){msg('The 3D view could not load. Check your internet connection and reload the page.',1);return false}
 renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true});
 renderer.setPixelRatio(Math.min(2,devicePixelRatio));
 scene=new THREE.Scene();
 cam=new THREE.PerspectiveCamera(34,1,.5,2000);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 scene.add(new THREE.HemisphereLight(0xfff4e6,0x3a3026,.7));
 const dl=sun=new THREE.DirectionalLight(0xfff1e0,.85);dl.position.set(30,80,25);dl.castShadow=true;
 dl.shadow.mapSize.set(2048,2048);const sc2=dl.shadow.camera;sc2.left=-120;sc2.right=120;sc2.top=120;sc2.bottom=-120;sc2.near=1;sc2.far=250;dl.shadow.bias=-.0006;dl.target.position.set(35,0,0);scene.add(dl.target);scene.add(dl);
 const fill=new THREE.DirectionalLight(0xdfe8ff,.25);fill.position.set(-40,30,-30);scene.add(fill);
 rig=new THREE.Group();scene.add(rig);
 ctl=new THREE.OrbitControls(cam,cv);ctl.enableDamping=true;ctl.addEventListener('change',()=>dirty=true);
 /* the student's own viewing angle is kept (interface round 12, Josh 23 Dec): every turn, pan or zoom by hand is saved in camKeep, so a new piece, task, panel or layout puts the camera back where they left it; Reset view or another instrument starts again */
 {let um=0,dn=0,ut=0;const keep=()=>{try{if(cam&&ctl&&inst)camKeep={inst:inst.id,p:cam.position.clone(),t:ctl.target.clone()}}catch(_){}},calm=()=>{clearTimeout(ut);ut=setTimeout(()=>{keep();um=0},500)};ctl.addEventListener('start',()=>{um=1;dn=0;clearTimeout(ut)});ctl.addEventListener('end',()=>{keep();dn=1;calm()});ctl.addEventListener('change',()=>{if(um){keep();if(dn)calm()}});window.__scCamKeep=keep}
 /* wheel zoom heads for whatever is under the pointer (OrbitControls r128 always zooms on its target);
    caught on the stage before the canvas, so pinch-to-zoom on touch screens is left to OrbitControls */
 const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();
 stage.addEventListener('wheel',ev=>{
  if(ev.target!==cv)return;ev.preventDefault();ev.stopPropagation();
  const r=cv.getBoundingClientRect();ndc.set((ev.clientX-r.left)/r.width*2-1,-(ev.clientY-r.top)/r.height*2+1);
  ray.setFromCamera(ndc,cam);
  const hit=ray.intersectObjects(scene.children,true).find(h=>h.object.visible&&!(h.object.material&&h.object.material.transparent));
  let P;if(hit)P=hit.point;else{const n=cam.getWorldDirection(new THREE.Vector3());P=new THREE.Vector3();ray.ray.intersectPlane(new THREE.Plane().setFromNormalAndCoplanarPoint(n,ctl.target),P)||P.copy(ctl.target)}
  const dy=ev.deltaMode===1?ev.deltaY*16:ev.deltaY,f=Math.exp(Math.max(-1,Math.min(1,dy*.0015)));
  const d=cam.position.distanceTo(ctl.target)*f;if(d<4&&f<1||d>900&&f>1)return;
  cam.position.sub(P).multiplyScalar(f).add(P);ctl.target.sub(P).multiplyScalar(f).add(P);ctl.update();dirty=true;if(window.__scCamKeep)__scCamKeep();
 },{capture:true,passive:false});
 new ResizeObserver(resize).observe(stage);
 {let rt=0,lw=0;new ResizeObserver(()=>{const w=$('score').clientWidth;if(Math.abs(w-lw)<30)return;lw=w;clearTimeout(rt);rt=setTimeout(()=>{if(events.length){renderScore();markScore(cur)}},200)}).observe($('score'))}
 let lt=performance.now();const loop=()=>{requestAnimationFrame(loop);const now=performance.now(),dt=Math.min(.05,(now-lt)/1000);lt=now;if(playing)tick();if(hand&&stepHand(dt))dirty=true;if(stepBow(dt))dirty=true;followHand();if(vibs.length&&animVib(now))dirty=true;ctl.update();if(dirty){renderer.render(scene,cam);dirty=false}};loop();
 return true;
}
function resize(){if(!renderer)return;const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h,false);cam.aspect=w/h;
 /* the note card sits top-left: on wider screens the 3D picture is shifted right by half the card's width so the instrument stays clear of it */
 const off=w>700?126:0;if(off)cam.setViewOffset(w,h,-off,0,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix();if(board)resetView();dirty=true}
let camKeep=null;
function resetView(){
 if(windResetView())return;
 if(camKeep&&camKeep.inst===inst.id){cam.position.copy(camKeep.p);ctl.target.copy(camKeep.t);ctl.update();dirty=true;return}
 camKeep=null;
 const vb=inst.bowed?(xEnd()+inst.L)/2+7:inst.L;let L=vb+(inst.bowed?4:12)+(inst.id==='violin'?14:inst.id==='viola'?16:0),cx=vb*.5-(inst.bowed?2:4);const asp=Math.max(.45,cam.aspect||1.6);
 if(whole()){const m=MD[inst.id];L=(m.bmax[0]-m.bmin[0])*1.05;cx=(m.bmax[0]+m.bmin[0])/2}
 const dist=(L*1.04/2)/(Math.tan(17*Math.PI/180)*asp);
 /* guitar lies across the page with the nut on the right (as you see a player facing you); cello and bass stand upright */
 const tall=inst.bowed||asp<.9;rig.rotation.y=tall?-Math.PI/2:Math.PI;rig.updateMatrixWorld(true);
 const tw=rig.localToWorld(new THREE.Vector3(cx,0,0));
 if(tall){const dd=(L*1.02/2)/Math.tan(17*Math.PI/180),v=new THREE.Vector3(0,.93,.36).normalize();cam.position.set(tw.x+v.x*dd,v.y*dd,tw.z+v.z*dd);ctl.target.copy(tw)}
 else{const d=new THREE.Vector3(0,.9,.42).normalize();cam.position.set(tw.x+d.x*dist,d.y*dist,tw.z+d.z*dist);ctl.target.copy(tw)}
 if(sun){rig.updateMatrixWorld(true);const tg=rig.localToWorld(new THREE.Vector3(cx,0,0));sun.target.position.copy(tg);sun.position.copy(tg).add(new THREE.Vector3(30,80,25))}
 ctl.update();dirty=true;
}
const mat=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.6,metalness:0},o));
function cyl(a,b,r,m){const v=new THREE.Vector3().subVectors(b,a),g=new THREE.CylinderGeometry(r,r,v.length(),10),me=new THREE.Mesh(g,m);me.position.copy(a).addScaledVector(v,.5);me.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize());return me}
let strMeshes=[];
function buildBoard(){
 if(!scene)return;
 if(board)rig.remove(board);if(marks)rig.remove(marks);
 board=new THREE.Group();rig.add(board);
 if(windBoard())return;
 const xe=xEnd(),L=inst.L;
 if(whole()){addModel(board)}else{
 if(!stringsOnly()){
 const bm=new THREE.Mesh(boardGeom(),mat(inst.wood,{roughness:.38}));bm.receiveShadow=true;bm.castShadow=true;board.add(bm);
 const nk=new THREE.Mesh(neckGeom(),mat(inst.id==='guitar'?0x6b3a1e:0x7a4a26,{roughness:.45}));nk.receiveShadow=true;board.add(nk);
 }
 const nut=new THREE.Mesh(new THREE.BoxGeometry(.6,1,W(0)),mat(0xe8dfcc));nut.position.set(-.7,Math.max(...inst.open.map((_,s)=>yS(s,0)))-.55,0);board.add(nut);
 const yL=Math.max(...inst.open.map((_,s)=>yS(s,L))),br=new THREE.Mesh(new THREE.BoxGeometry(.5,yL+1.3,W(xe)*1.05),mat(0xc9a46a));br.position.set(L,yL-(yL+1.3)/2+.05,0);board.add(br);
 if(inst.id==='guitar'){
  const so=stringsOnly(),fm=mat(so?0x8d8473:0xc9c4b8,{metalness:so?.2:.6,roughness:.35});
  for(let n=1;n<=inst.maxOff;n++){const x=X(n),f=new THREE.Mesh(new THREE.BoxGeometry(.18,.22,W(x)*.98),fm);f.position.set(x,.08,0);board.add(f)}
  const dm=mat(so?0x8c3b2e:0xefe7d6);
  for(const n of [3,5,7,9,12,15,17,19]){const x=(X(n)+X(n-1))/2;for(const z of n===12?[-W(x)*.2,W(x)*.2]:[0]){const d=new THREE.Mesh(new THREE.CylinderGeometry(.32,.32,.04,20),dm);d.position.set(x,.02,z);board.add(d)}}
 }else if(($('guides').checked||stringsOnly())&&!whole()){
  const gm=new THREE.MeshBasicMaterial({color:0xe9e2d0,transparent:true,opacity:.75});
  for(const o of inst.tapes)board.add(across(X(o),stringsOnly()?0x8c3b2e:0xe9e2d0,.02));
  const tm=new THREE.MeshBasicMaterial({color:stringsOnly()?0x4a4740:0x8d8473});
  for(let o=1;o<=inst.maxOff;o++){const x=X(o);for(const sgn of[-1,1]){const t=new THREE.Mesh(new THREE.BoxGeometry(.08,.02,o%12===0?.7:.35),tm);const z=sgn*(W(x)/2-.25);t.position.set(x,hTop(x,z)+.01,z);board.add(t)}}
 }
 }
 strMeshes=inst.open.map((_,s)=>{
  const r=.06+.05*s/(inst.open.length-1)*(inst.bowed?1.6:1);
  const m=cyl(new THREE.Vector3(-.7,yS(s,-.7),Z(s,-.7)),new THREE.Vector3(L,yS(s,L),Z(s,xe)*1.05),r,stringsOnly()?mat(0x4a4740,{metalness:.3,roughness:.4}):mat(0xbfb7a6,{metalness:.7,roughness:.3}));m.castShadow=true;
  board.add(m);return m;
 });
 const lc=cssCol('--mute');
 inst.str.forEach((n,s)=>{const sp=label(n,lc,null);sp.position.set(-3*MS(),yS(s,0)+.5,Z(s,0)*1.15);sp.scale.set(2.2*MS(),2.2*MS(),1);board.add(sp)});
 marks=new THREE.Group();rig.add(marks);
 if(!hand)makeHand();else hand.cur=null;
 resetView();
}
const texCache={};
function label(txt,fg,bg){
 const k=txt+fg+bg;if(!texCache[k]){
  const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
  if(bg){x.fillStyle=bg;x.beginPath();x.arc(64,64,58,0,7);x.fill();x.lineWidth=6;x.strokeStyle='rgba(255,255,255,.9)';x.stroke()}
  x.fillStyle=fg;x.font=`700 ${String(txt).length>2?46:String(txt).length>1?58:70}px Inter,system-ui,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(txt,64,68);
  texCache[k]=new THREE.CanvasTexture(c);
 }
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:texCache[k],depthTest:false,transparent:true}));sp.renderOrder=5;return sp; /* labels draw over the see-through hands */
}
const MS=()=>inst.L/69;
function stopX(o){return inst.id==='guitar'?X(o)-(X(o)-X(o-1))*.22:X(o)} /* guitar: fingertip just behind the fret */
function drawMarks(){
 if(!marks)return;
 if(windMarks())return;
 while(marks.children.length)marks.remove(marks.children[0]);
 strMeshes.forEach(m=>{m.material.emissive=new THREE.Color(0);m.visible=true});vibs=[];
 const c=liveOv?liveOv.c:sol[cur],nx=liveOv?null:sol[cur+1],ev=liveOv?liveOv.e:events[cur];
 if(c)c.ss.forEach((s,i)=>{
  const o=c.os[i],L=inst.L,xe=xEnd(),r=strR(s),sm=mat(stringsOnly()?0x4a4740:0xbfb7a6,{metalness:stringsOnly()?.3:.7,roughness:.3,emissive:inst.bowed||!o?0x6a2a10:0x2a1a08});
  const nutP=new THREE.Vector3(-.7,yS(s,-.7),Z(s,-.7)),brP=new THREE.Vector3(L,yS(s,L),Z(s,xe)*1.05);let from=nutP;
  if(o){const P=pressPt(s,o);strMeshes[s].visible=false;const a=cyl(nutP,P,r,sm),b=cyl(P,brP,r,sm);a.castShadow=b.castShadow=true;marks.add(a,b);from=P}
  /* vibrating length: from the stopping point (or nut) to the bridge */
  const vb=cyl(from,brP,r*2.6,new THREE.MeshBasicMaterial({color:0xfff2d6,transparent:true,opacity:0,depthWrite:false}));marks.add(vb);
  vibs.push({m:vb,t0:performance.now(),bowed:inst.bowed,d:(ev?ev.d:1)/rate()*1000});
 });
 if(nx)nx.ss.forEach((s,i)=>{const o=nx.os[i],x=o?stopX(o):-.2;const r=new THREE.Mesh(new THREE.TorusGeometry(.75*MS(),.09*MS(),8,28),new THREE.MeshBasicMaterial({color:cssCol('--mute'),transparent:true,opacity:.6}));r.rotation.x=-Math.PI/2;r.position.set(x,yS(s,x)+.15,Z(s,x));marks.add(r)});
 if(c){
  if(!c.allOpen){
   const fr=c.fr,offs=Object.values(fr.f).map(v=>fr.p+v).filter(o=>o>0);
   const a=X(Math.min(...offs)-.5),b=X(Math.max(...offs)+.5),w=Math.max(W(a),W(b));
   const bg=new THREE.PlaneGeometry(b-a,1,1,20);bg.rotateX(-Math.PI/2);const bp=bg.attributes.position;
   for(let i=0;i<bp.count;i++){const x=bp.getX(i)+(a+b)/2,u=bp.getZ(i),z=u*W(x)*1.02;bp.setXYZ(i,x,hTop(x,z)+.04,z)}bg.computeVertexNormals();
   const band=new THREE.Mesh(bg,new THREE.MeshBasicMaterial({color:cssCol('--acc'),transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide}));marks.add(band);
  }
  const nm=o=>noteName(noteOf(ev,inst.open[c.ss[o]]+c.os[o])),showN=$('names').checked; /* note names instead of finger numbers */
  c.ss.forEach((s,i)=>{
   const o=c.os[i],f=c.fs[i],x=o?stopX(o):0;
   if(!o)strMeshes[s].material.emissive=new THREE.Color(0x6a2a10);
   if(!o){const sp=label(showN?nm(i):'0',cssCol('--ink'),cssCol('--card'));sp.position.set(-2.2*MS(),yS(s,0)+1.4,Z(s,0));sp.scale.set(2.4*MS(),2.4*MS(),1);marks.add(sp);return}
   const d=new THREE.Mesh(new THREE.CylinderGeometry(.7*MS(),.7*MS(),.3,28),mat(FC[f],{emissive:FC[f],emissiveIntensity:.35}));d.position.set(x,yS(s,x)+.05,Z(s,x));marks.add(d);
   const sp=label(showN?nm(i):f,'#fff','#'+FC[f].toString(16).padStart(6,'0'));sp.position.set(x,yS(s,x)+2.2*MS(),Z(s,x));sp.scale.set(2.6*MS(),2.6*MS(),1);marks.add(sp);
  });
  drawBow(c,ev,liveOv?'down':bows[cur]);
 }else bowObj=null;
 setHandGoal(c,liveOv?.2:playing&&events[cur+1]?(events[cur+1].t-events[cur].t)/rate()*.7:.22);
 /* the guide finger's slide, drawn on its string as a slim track with an arrowhead */
 /* solid hand; only the fingertip pads are see-through: a short piece of string shows directly under each
    fingertip that is on (or just above) a string, nowhere else on the fingers */
 if(hand&&hand.goal&&hand.root.visible&&c){
  const sm=new THREE.MeshBasicMaterial({color:0xd9d4ca,depthTest:false,transparent:true,opacity:.65});
  c.ss.forEach((si,i)=>{const o=c.os[i];if(!o)return;const x0=stopX(o),h=.35*Math.max(.9,W(x0)/4),pts=[];
   for(let k=0;k<=4;k++){const x=x0-h+2*h*k/4;pts.push(new V3(x,yS(si,x)+.02,Z(si,x)))}
   const tb=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),4,strR(si)*.9,6,false),sm);tb.renderOrder=3;marks.add(tb)});
 }
 const nxs=!liveOv&&sol[cur+1]&&sol[cur]&&isShift(cur+1)?guideOf(sol[cur],sol[cur+1],handGoal(sol[cur+1])):null; /* the shift coming up next */
 if(nxs&&$('guides').checked){
  const gd=nxs,pts=[];for(let k=0;k<=16;k++){const x=gd.xa+(gd.xb-gd.xa)*k/16;pts.push(new V3(x,yS(gd.s,x)+.18,Z(gd.s,x)))}
  const mat=new THREE.MeshBasicMaterial({color:cssCol('--acc'),depthTest:false,transparent:true,opacity:.85});
  const ln=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.18*MS(),8,false),mat);ln.renderOrder=4;marks.add(ln);
  const end=pts[pts.length-1],dir=end.clone().sub(pts[pts.length-2]).normalize(),cone=new THREE.Mesh(new THREE.ConeGeometry(.45*MS(),1.1*MS(),12),mat);
  cone.position.copy(end);cone.quaternion.setFromUnitVectors(new V3(0,1,0),dir);cone.renderOrder=4;marks.add(cone);
 }
 dirty=true;
}
