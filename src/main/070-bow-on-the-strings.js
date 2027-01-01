/* ---------- Bow on the strings (Dec 2026, bow hair thread) ----------
   The hair is a flat ribbon that rests on the string being played and never sinks into any string. Across the bridge
   the strings sit on an arch, so the bow tilts to each string's level, as a player's arm does: for one string the level is
   halfway between the double-stop levels on either side (beyond the last double-stop level on the outer strings), and a
   double stop rests on both strings. Heights come from the strings as drawn: from the stopping finger (or the nut) to the
   bridge, over the ribbon's width, with each string's thickness. The hair then sits on whichever string is highest at that
   tilt, so no string can reach above it. */
function bowFit1(c,xb,hx,hy,angF){ /* angF: a tilt to use instead of working one out (the bow rolling between strings); the hair still sits on the highest string at that tilt */
 const n=inst.open.length,L=inst.L,xe=xEnd(),EPS=.002,CLR=.03;
 const ends=s=>{const i=c.ss.indexOf(s),o=i>=0?c.os[i]:0;return[o?pressPt(s,o):new V3(-.7,yS(s,-.7),Z(s,-.7)),new V3(L,yS(s,L),Z(s,xe)*1.05)]};
 const S=[];for(let s=0;s<n;s++){const[A,B]=ends(s),r=strR(s);S.push([xb-hx,xb,xb+hx].map(x=>{const t=(x-A.x)/((B.x-A.x)||1);return{y:A.y+(B.y-A.y)*t,z:A.z+(B.z-A.z)*t,r}}))}
 const top=(s,a)=>Math.max(...S[s].map(q=>q.y*Math.cos(a)+q.z*Math.sin(a)+q.r)); /* how high string s reaches along the hair's normal */
 const pairAng=(p,q)=>{const f=a=>top(p,a)-top(q,a);let lo=-1.3,hi=1.3,flo=f(lo);if(flo*f(hi)>0)return 0;
  for(let k=0;k<60;k++){const m=(lo+hi)/2,fm=f(m);if((fm<0)===(flo<0)){lo=m;flo=fm}else hi=m}return(lo+hi)/2};
 const ord=[...Array(n).keys()].sort((p,q)=>S[p][1].z-S[q][1].z),P=c.ss.filter(s=>s>=0&&s<n).sort((p,q)=>ord.indexOf(p)-ord.indexOf(q));
 let ang=angF??0,ok=true;
 if(angF!=null){}
 else if(P.length>=2){ang=pairAng(P[0],P[P.length-1]);const dP=Math.min(...P.map(s=>top(s,ang)));ok=ord.filter(s=>!P.includes(s)).every(s=>top(s,ang)<=dP-CLR)}
 else if(P.length===1){const k=ord.indexOf(P[0]),pa=j=>pairAng(ord[j],ord[j+1]);
  if(k>0&&k<n-1)ang=(pa(k-1)+pa(k))/2;
  else if(n>=3)ang=k===0?pa(0)+(pa(0)-pa(1))/2:pa(n-2)+(pa(n-2)-pa(n-3))/2;
  else ang=n>1?pa(0):0;
  /* the played string must stand clear of every other string; if the arch is uneven, turn until it does */
  const clear=a=>Math.min(...ord.filter(s=>s!==P[0]).map(s=>top(P[0],a)-top(s,a)));
  if(clear(ang)<CLR){let best=ang,bc=clear(ang);for(let a=-1.2;a<=1.2;a+=.005){const v=clear(a);if(v>=CLR&&(bc<CLR||Math.abs(a-ang)<Math.abs(best-ang))){best=a;bc=v}else if(bc<CLR&&v>bc){best=a;bc=v}}ang=best;ok=bc>=CLR}}
 const N=new V3(0,Math.cos(ang),Math.sin(ang)),d=Math.max(...S.map((_,s)=>top(s,ang)));
 const pc=P.length?P:[ord[0]],C=new V3(xb,pc.reduce((a,s)=>a+S[s][1].y,0)/pc.length,pc.reduce((a,s)=>a+S[s][1].z,0)/pc.length);
 const base=C.clone().addScaledVector(N,d+EPS+hy-(C.y*N.y+C.z*N.z));
 return{ang,base,N,ok,xb,C};
}
/* High on the fingerboard a stopped string dips below its neighbours where the bow usually plays; a player then brings the
   bow nearer the bridge, where the string sits higher. Do the same: move towards the bridge until the played string stands clear. */
function bowFit(c,xb,hx,hy){let F=bowFit1(c,xb,hx,hy);if(F.ok)return F;
 for(const f of [.85,.7,.55,.4]){const G=bowFit1(c,inst.L-(inst.L-xb)*f,hx,hy);if(G.ok)return G}return F}
/* no other part of the bow (frog, ferrule, head, tip plate) reaches below the hair's underside */
function bowUnder(g,hair,hy){g.children.forEach(m=>{if(!m.isMesh||m===hair)return;m.updateMatrix();m.geometry.computeBoundingBox();const lo=m.geometry.boundingBox.clone().applyMatrix4(m.matrix).min.y,lim=-hy+.004;if(lo<lim)m.position.y+=lim-lo})}
/*@@END-BOWFIT@@*/
