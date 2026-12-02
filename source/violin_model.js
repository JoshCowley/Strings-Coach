/* ---------- Violin: an original model built in code ----------
   Proportions follow a full-size violin: string length 32.5 cm, fingerboard 27 cm, body 35.5 cm long
   (upper bout about 16.8 cm, waist 11 cm, lower bout 20.6 cm), bridge level with the f-hole notches.
   Board space as for the other instruments: origin at the nut centre, +x to the bridge, +y out of the fingerboard. */
MD.violin={proc:true,unit:1,xEnd:27,wNut:2.35,wEnd:4.2,bmin:[-12,-6,-11],bmax:[49,2,11],
 strings:[{nut:[0,.1,-.8],br:[32.5,.95,-1.7]},{nut:[0,.1,-.27],br:[32.5,1.0,-.57]},{nut:[0,.1,.27],br:[32.5,1.0,.57]},{nut:[0,.1,.8],br:[32.5,.95,1.7]}]};
function violinModel(){
 const g=new THREE.Group(),f=$('flip').checked?-1:1;
 const varnish=new THREE.MeshPhysicalMaterial({color:0x8e3f14,roughness:.32,clearcoat:.6,clearcoatRoughness:.25}),
  ebony=mat(0x15110e,{roughness:.35}),maple=mat(0xd9b77e,{roughness:.6}),dark=new THREE.MeshBasicMaterial({color:0x140a05});
 /* body outline: half-width along the body (t = 0 at the neck end) */
 const pts=[[0,3.2],[.03,6.2],[.1,8.1],[.19,8.4],[.29,7.6],[.38,5.9],[.47,5.5],[.56,6.2],[.66,9.0],[.77,10.3],[.88,9.7],[.96,7.2],[1,3.0]];
 const curve=new THREE.SplineCurve(pts.map(([t,w])=>new THREE.Vector2(t,w))),BL=35.5,x0=13,topY=-2.1,depth=3.0;
 const side=curve.getPoints(60),sh=new THREE.Shape();
 sh.moveTo(x0,0);side.forEach(p=>sh.lineTo(x0+p.x*BL,p.y));sh.lineTo(x0+BL,0);side.slice().reverse().forEach(p=>sh.lineTo(x0+p.x*BL,-p.y));sh.closePath();
 const bodyG=new THREE.ExtrudeGeometry(sh,{depth,bevelEnabled:true,bevelThickness:.45,bevelSize:.35,bevelSegments:4,curveSegments:48});
 bodyG.rotateX(-Math.PI/2);bodyG.translate(0,topY-depth-.45,0);
 const body=new THREE.Mesh(bodyG,varnish);body.castShadow=body.receiveShadow=true;g.add(body);
 /* f-holes: S-curves with round eyes, either side of the bridge */
 for(const s of [-1,1]){
  const c=new THREE.CatmullRomCurve3([[28.3,3.3],[29.6,4.2],[31.4,4.4],[33.4,3.9],[35.2,4.1],[36.3,4.8]].map(([x,z])=>new THREE.Vector3(x,topY+.02,s*z)));
  const fh=new THREE.Mesh(new THREE.TubeGeometry(c,40,.17,6,false),dark);fh.scale.y=.15;fh.position.y=topY*.85;g.add(fh);
  for(const [x,z,r] of [[28.3,3.3,.32],[36.3,4.8,.36]]){const e=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.06,16),dark);e.position.set(x,topY+.03,s*z);g.add(e)}
 }
 /* fingerboard and neck (from the shared board shapes), nut */
 const fb=new THREE.Mesh(boardGeom(),ebony);fb.castShadow=fb.receiveShadow=true;g.add(fb);
 const nk=new THREE.Mesh(neckGeom(),varnish);nk.castShadow=true;g.add(nk);
 const nut=new THREE.Mesh(new THREE.BoxGeometry(.5,.6,2.5),ebony);nut.position.set(-.25,-.15,0);g.add(nut);
 /* bridge: maple, curved top under the strings */
 const br=new THREE.Mesh(new THREE.BoxGeometry(.4,3.1,4.1),maple);br.position.set(32.5,topY+1.55-.05,0);br.castShadow=true;g.add(br);
 /* tailpiece (wide end at the bridge), saddle, end button, chinrest on the G-string side */
 const tp=new THREE.Shape();tp.moveTo(0,-2.1);tp.lineTo(11,-1.0);tp.lineTo(11,1.0);tp.lineTo(0,2.1);tp.closePath();
 const tpG=new THREE.ExtrudeGeometry(tp,{depth:.55,bevelEnabled:true,bevelThickness:.12,bevelSize:.12,bevelSegments:2});tpG.rotateX(-Math.PI/2);tpG.translate(36,topY+.9,0);
 const tail=new THREE.Mesh(tpG,ebony);tail.castShadow=true;g.add(tail);
 const btn=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,1,14),ebony);btn.rotation.z=Math.PI/2;btn.position.set(x0+BL+.3,topY-1.4,0);g.add(btn);
 const chin=new THREE.Mesh(new THREE.CylinderGeometry(3.4,3.6,.9,32),ebony);chin.scale.set(1,1,.75);chin.position.set(44,topY+.35,f*4.6);chin.castShadow=true;g.add(chin);
 /* strings beyond the bridge to the tailpiece */
 MD.violin.strings.forEach(s=>{const a=new V3(...s.br),b=new V3(37,topY+1.5,s.br[2]*.62);a.z*=f;b.z*=f;g.add(cyl(a,b,.05,mat(0xbfb7a6,{metalness:.7,roughness:.3})))});
 /* pegbox, pegs and scroll */
 const pb=new THREE.Mesh(new THREE.BoxGeometry(7.2,2.3,2.4),varnish);pb.position.set(-4.4,-1.4,0);pb.castShadow=true;g.add(pb);
 const pbo=new THREE.Mesh(new THREE.BoxGeometry(6.2,.1,1.5),dark);pbo.position.set(-4.4,-.24,0);g.add(pbo);
 [-1.6,-3.2,-4.8,-6.4].forEach((x,i)=>{const s=i%2?1:-1;
  const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.22,.3,4.4,10),ebony);shaft.rotation.x=Math.PI/2;shaft.position.set(x,-1.3,s*.6);g.add(shaft);
  const head=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),ebony);head.scale.set(.9,1.05,.32);head.position.set(x,-1.3,s*3.1);g.add(head)});
 for(const [r,t] of [[1.55,.5],[.95,.42],[.45,.35]]){const sc=new THREE.Mesh(new THREE.TorusGeometry(r,t,10,28),varnish);sc.scale.z=2.6;sc.position.set(-9.6,-1.3,0);sc.castShadow=true;g.add(sc)}
 const sd=new THREE.Mesh(new THREE.CylinderGeometry(1.7,1.7,1.4,24),varnish);sd.rotation.x=Math.PI/2;sd.position.set(-9.6,-1.3,0);g.add(sd);
 return g;
}
