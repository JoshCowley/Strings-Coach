/* ---------- Bow ---------- */
function drawBow(c,e,dirn){
 bowObj=null;if(rhand)rhand.root.visible=false;if(!inst.bowed||!c||!dirn)return;
 const xb=(xEnd()+inst.L)*.5,zs=c.ss.map(s=>Z(s,xb)),zc=(Math.min(...zs)+Math.max(...zs))/2,Wb=geoM()?({bass:29,cello:30,violin:26,viola:27}[inst.id]||30):W(xEnd()); /* stick about 2.4 x Wb: cello and bass about 70–72 cm; violin drawn shorter (about 62 cm) at the user's request */
 const f=$('flip').checked?-1:1,sg=(dirn==='down'?1:-1)*f; /* the frog leads on a down-bow */
 const g=new THREE.Group();marks.add(g);
 const stick=new THREE.Mesh(new THREE.CylinderGeometry(.11*MS(),.14*MS(),Wb*2.4,10),mat(0x5a3b22));stick.rotation.x=Math.PI/2;stick.position.y=1.1*MS();g.add(stick);
 const hair=new THREE.Mesh(new THREE.BoxGeometry(.5*MS(),.08,Wb*2.2),mat(0xf1ead8));g.add(hair);
 /* frog (ebony, pearl eye, silver ferrule and button) and head with ivory tip plate at the opposite end */
 const fe=f,BL=Wb*1.2,m=MS(),eb=mat(0x16110d,{roughness:.35}),sv=mat(0xd9dbe0,{metalness:.85,roughness:.25});
 const frog=new THREE.Mesh(new THREE.BoxGeometry(.6*m,1.15*m,2.2*m),eb);frog.position.set(0,.55*m,fe*(BL-1.6*m));g.add(frog);
 const heel=new THREE.Mesh(new THREE.CylinderGeometry(.58*m,.58*m,.6*m,20,1,false,0,Math.PI),eb);heel.rotation.z=Math.PI/2;heel.position.set(0,.55*m,fe*(BL-2.7*m));g.add(heel);
 const eye=new THREE.Mesh(new THREE.CylinderGeometry(.18*m,.18*m,.64*m,16),mat(0xf3efe6,{roughness:.2}));eye.rotation.z=Math.PI/2;eye.position.set(0,.6*m,fe*(BL-1.6*m));g.add(eye);
 const fer=new THREE.Mesh(new THREE.BoxGeometry(.62*m,.22*m,.35*m),sv);fer.position.set(0,.08,fe*(BL-.4*m));g.add(fer);
 const btn=new THREE.Mesh(new THREE.CylinderGeometry(.16*m,.16*m,1*m,12),sv);btn.rotation.x=Math.PI/2;btn.position.set(0,1.1*m,fe*(BL+.4*m));g.add(btn);
 const bhead=new THREE.Mesh(new THREE.BoxGeometry(.32*m,1.2*m,.6*m),mat(0x5a3b22));bhead.position.set(0,.55*m,-fe*(BL-.2*m));g.add(bhead);
 const plate=new THREE.Mesh(new THREE.BoxGeometry(.34*m,1.2*m,.08*m),mat(0xf3efe6));plate.position.set(0,.55*m,-fe*(BL+.12*m));g.add(plate);
 bowUnder(g,hair,.04);const BF=bowFit(c,xb,.25*m,.04);g.position.copy(BF.base);
 g.rotation.set(BF.ang,0,0); /* square across the strings and tilted to the played string's level, the hair resting on it (bowFit) */
 const axis=new V3(0,0,1).applyEuler(g.rotation),pl=bowPlan[cur]||{a:dirn==='down'?0:1,b:dirn==='down'?1:0};
 const ac=cssCol('--acc'),TQ=0x1fb5a8,ar=new THREE.Group();g.add(ar);ar.position.set(-1.6*MS(),.6*MS(),0); /* rides on the bow, beside the stick */
 /* bowing arrow (turquoise): anchored at the tip on a down-bow and at the frog on an up-bow, it runs along the bow to
    where this note's travel stops and points the way the bow moves. When more notes follow in the same bow direction,
    small breaks mark where each of them will stop. */
 {const zl=q=>-f*BL*.9*(2*q-1),down=pl.b>pl.a,z0=zl(down?1:0),z1=zl(pl.b),dir=Math.sign(z1-z0)||1,am=new THREE.MeshBasicMaterial({color:TQ,depthTest:false,transparent:true,opacity:.95});
  const brk=(pl.ix||[]).filter(j=>j>cur&&bowPlan[j]).map(j=>zl(bowPlan[j].b)).filter(z=>(z-z0)*dir>.6*MS()&&(z1-z)*dir>.6*MS()).sort((p,q)=>(p-q)*dir);
  const pts=[z0,...brk,z1-dir*1.4*MS()],gap=.45*MS();
  for(let k=0;k+1<pts.length;k++){const za=pts[k]+(k?gap/2:0)*dir,zb=pts[k+1]-(k+1<pts.length-1?gap/2:0)*dir,L=(zb-za)*dir;if(L<=.05)continue;
   const seg=new THREE.Mesh(new THREE.CylinderGeometry(.22*MS(),.22*MS(),L,10),am);seg.rotation.x=Math.PI/2;seg.position.z=(za+zb)/2;seg.renderOrder=4;ar.add(seg)}
  const head=new THREE.Mesh(new THREE.ConeGeometry(.6*MS(),1.4*MS(),18),am);head.rotation.x=dir>0?Math.PI/2:-Math.PI/2;head.position.z=Math.abs(z1-z0)>1.4*MS()?z1-dir*.7*MS():z1;head.renderOrder=4;ar.add(head);
  ar.visible=true;} /* even when the stroke ends at the anchor end, the head still marks the stopping point */
 const dirS=(pl.b>pl.a?1:-1)*f;
 const sp=label(dirn==='down'?'⊓':'V','#fff','#1fb5a8');sp.position.copy(BF.base).add(new V3(-3.2*MS(),.35,0));sp.scale.set(2.6*MS(),2.6*MS(),1);marks.add(sp);
 bowObj={g,base:BF.base.clone(),axis,fe:f,BL,a:pl.a,b:pl.b,ar,dirS,t:e.t,d:Math.max(.12,e.d)};
 slideBow(e.t);

 poseBowHand(g,fe,m,BL);
}
/* Right hand on the bow (cello and French bass hold, after the "Cello Man" and "Bow Hold" Sketchfab references):
   the hand hangs from above the stick, knuckles about half a finger above it, fingers pointing to the floor, spread,
   curving round the far side of the stick so the tips rest on the frog; thumb bent, its tip in the corner of the frog
   and stick opposite the 2nd finger; back of the hand faces out; fingers slope towards the tip and the wrist stays straight,
   the forearm carrying on in line with the hand up towards the elbow.
   Bow-group space: z along the stick (+fe towards the frog), y from the hair out to the stick, +x towards the bridge (the floor). */
function poseBowHand(g,fe,m,BL){
 const h=rhand;if(!h)return;
 h.root.visible=false;return; /* bow hand switched off: only the left hand is shown */
 if(!$('hand').checked||!inst.bowed){h.root.visible=false;return}
 if(h.root.parent!==g)g.add(h.root);h.root.visible=true;
 const Hs=geoM()?(inst.id==='bass'?8.6:8):(hand&&hand.cur?hand.cur.Wb:W(X(3))),k=Hs/8,sc=Hs*1.06/h.midLen,ys=1.1*m;
 const build=fz=>{
  const f1=new V3(.72,-.1,-.5*fz).normalize(),d=new V3(-.05,1,-.1*fz);d.addScaledVector(f1,-d.dot(f1)).normalize();
  const a1=new V3().crossVectors(f1,d).normalize(),n1=new V3().crossVectors(a1,f1); /* right hand: index→pinky × fingers = back of hand */
  const B0=new THREE.Matrix4().makeBasis(h.a0,h.f0,h.n0),B1=new THREE.Matrix4().makeBasis(a1,f1,n1);
  return{G:new THREE.Quaternion().setFromRotationMatrix(B1.multiply(B0.transpose())),ok:a1.z*fz>0,f1};
 };
 let mir=false,fz=fe,b=build(fz);if(!b.ok){mir=true;fz=-fe;b=build(fz)}
 const z2=fz*(BL-2.3*m),zz=o=>z2+fz*o*k,ry=ys-.15*m; /* tips hook round the stick towards the hair */
 const tips={
  '1':new V3(1.0*k,ry-.45*k,zz(-2.1)),'2':new V3(.75*k,ry-.35*k,zz(0)),
  '3':new V3(.7*k,ry-.3*k,zz(1.7)),'4':new V3(.45*k,ry+.1*k,zz(3.1)),
  'T':new V3(-.35*k-.12*m,ys-.45*m,fz*(BL-2.75*m))};
 const K=new V3(-3.0*k,ys+1.3*k,zz(.4)+fz*2.4*k); /* fingers slope towards the tip, so the knuckles sit on the frog side */
 h.cur={G:b.G,K,tips,sc,mir,Wb:Hs};
 h.goal={hov:{},cup:{'1':-.05,'2':.02,'3':.1,'4':.2},curl:.55,fore:b.f1.clone().negate().toArray(),foreLen:1.3}; /* straight wrist: the forearm carries on from the back of the hand */
 poseHandFor(h);
}
/* Bow distribution: notes joined in one bow direction form a stroke; a stroke gets bow in proportion to how long it
   lasts (the longest strokes in the piece use the whole bow, the shortest at least a fifth), shared between its notes by
   length. The place on the bow carries on from stroke to stroke (0 = frog, 1 = tip), so a short down-bow followed by
   a long one runs out towards the tip, as it does on a real bow. */
function planBow(){
 const P=[];if(!bows.length)return P;
 /* a stroke is a note plus any notes slurred to it; separate notes in the same direction are separate strokes (retakes) */
 const strokes=[];let st=null,inSl=false;
 events.forEach((e,i)=>{const sl=e.ns.some(n=>n.sl),se=e.ns.some(n=>n.sle);
  if(!st||!inSl||bows[i]!==bows[st.ix[0]]){st={ix:[],T:0,dir:bows[i]};strokes.push(st)}st.ix.push(i);st.T+=Math.max(.1,e.d);
  if(sl)inSl=true;if(se&&!sl)inSl=false;});
 const Tmax=Math.max(...strokes.map(s=>s.T)),a0=Math.max(.2,Math.min(1,strokes[0].T/Tmax));
 let p=strokes[0].dir==='down'?(1-a0)/2:(1+a0)/2; /* the first stroke sits in the middle of the bow */
 for(const s of strokes){
  const amt=Math.max(.2,Math.min(1,s.T/Tmax)),dn=s.dir==='down';
  if(dn&&p+amt>1)p=Math.max(0,1-amt);if(!dn&&p-amt<0)p=Math.min(1,amt); /* not enough bow left: start where it fits */
  for(const i of s.ix){const bp=(events[i].ns.find(n=>n.bp)||{}).bp;
   if(bp){P[i]={a:bp[0],b:bp[1],ix:s.ix};p=bp[1];continue} /* the exercise says which part of the bow */
   const a=p,b=p+(dn?1:-1)*amt*Math.max(.1,events[i].d)/s.T;P[i]={a,b,ix:s.ix};p=b}
 }
 return P;
}
function bowWords(pl){if(!pl)return'';const amt=Math.abs(pl.b-pl.a),lo=Math.min(pl.a,pl.b),hi=Math.max(pl.a,pl.b),mid=(lo+hi)/2;
 const how=amt>.85?'whole bow':amt>.55?'about two-thirds of the bow':amt>.4?'half the bow':amt>.25?'a third of the bow':'a little bow';
 const where=amt>.85?'':mid<.35?' near the frog':mid>.65?' near the tip':' in the middle';return how+where}
function bowPos(p){const o=bowObj;return o.base.clone().addScaledVector(o.axis,o.fe*o.BL*.9*(2*p-1))}
function slideBow(t){if(!bowObj)return;const o=bowObj,u=Math.min(1,Math.max(0,(t-o.t)/o.d)),p=o.a+(o.b-o.a)*u;
 o.g.position.copy(bowPos(p));
 dirty=true}
function applyTheme(){if(!scene)return;scene.background=new THREE.Color(cssCol('--stage'));buildBoard();drawMarks()}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',applyTheme);
new MutationObserver(applyTheme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});

