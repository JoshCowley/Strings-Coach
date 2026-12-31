/* ---------- Engraving rules (Dec 2026, engraving thread) ----------
   How the notation is spelt and laid out, following standard practice (Elaine Gould, "Behind Bars"):
   rhythms split so the beats and the middle of a 4/4 or 12/8 bar show; rests grouped by beat; quavers
   and semiquavers beamed by beat (dotted crotchet in compound time, the half bar in 4/4, the whole bar
   in 2/4, 3/4 and 3/8 when it is all quavers); stems follow the note furthest from the middle line and
   reach the middle line from ledger lines; staccato and accents on the notehead side; dynamics and
   hairpins on one line under each line of music, below every note, stem, beam, tie and mark. Units are
   semiquavers. */
const ENG=(()=>{
 const VAL={16:'w',12:'hd',8:'h',6:'qd',4:'q',3:'8d',2:'8',1:'16'},VALS=[16,12,8,6,4,3,2,1];
 /* irregular x/8 bars: choose the 2s-and-3s grouping that best fits where the notes start, once per piece */
 const parts=n=>{const out=[];const rec=(left,acc)=>{if(!left){out.push(acc.slice());return}for(const g of [2,3])if(g<=left){acc.push(g);rec(left-g,acc);acc.pop()}};rec(n,[]);return out};
 const PREF={5:[3,2],7:[2,2,3],8:[3,3,2],10:[3,3,2,2],11:[3,3,3,2],13:[3,3,3,2,2]};
 let grpKey=null,grpMemo={};
 function irregular(m,ctx){
  const key=m.beats+'/'+m.bt;if(ctx&&ctx.song!==grpKey){grpKey=ctx&&ctx.song;grpMemo={}}
  if(grpMemo[key])return grpMemo[key];
  const u=16/m.bt,cands=parts(m.beats),pref=(PREF[m.beats]||[]).join(),ons=[];
  if(ctx&&ctx.measures&&ctx.events){const M=ctx.measures;let k=0;
   for(const e of ctx.events){while(k+1<M.length&&M[k+1].q<=e.q+1e-6)k++;const mm=M[k];if(mm&&mm.beats===m.beats&&mm.bt===m.bt)ons.push({p:Math.round((e.q-mm.q)*4),u:Math.round(e.qd*4)})}}
  let best=null,bs=-1e9;
  for(const c of cands){const st=[];let x=0;for(const g of c){st.push(x);x+=g*u}
   let s=c.join()===pref?.5:0;
   for(const o of ons){if(st.includes(o.p))s+=1+Math.min(o.u,u*3)/(u*3);for(const b of st)if(b>o.p&&b<o.p+o.u)s-=.6}
   if(s>bs){bs=s;best=c}}
  return grpMemo[key]=best||PREF[m.beats]||[m.beats];
 }
 function meter(m,ctx){
  const L=Math.round(m.len*4),u=16/m.bt;
  let B=[],comp=false,mid=null,bl=0,merge=[];
  if(m.bt>=8&&m.beats%3===0&&m.beats>3){comp=true;bl=3*u;for(let x=0;x<=L;x+=bl)B.push(x);if(m.beats===12)mid=L/2}
  else if(m.bt>=8&&m.beats===3){bl=u;for(let x=0;x<=L;x+=u)B.push(x);merge=[[0,L,1]]}
  else if(m.bt>=8&&m.beats>3&&m.beats%3){const gs=irregular(m,ctx);let x=0;B=[0];for(const g of gs){x+=g*u;B.push(x)}}
  else{bl=u;for(let x=0;x<=L;x+=u)B.push(x);
   if(m.beats===4&&m.bt===4){mid=L/2;merge=[[0,8],[8,16]]}
   else if(m.beats===2&&m.bt===4)merge=[[0,8]];
   else if(m.beats===3&&m.bt===4)merge=[[0,12]]}
  if(B[B.length-1]!==L)B.push(L);
  return{L,B,comp,mid,bl,merge,qhq:m.beats===4&&m.bt===4};
 }
 const isB=(t,x)=>t.B.includes(x),nextB=(t,x)=>{for(const b of t.B)if(b>x)return b;return t.L},prevB=(t,x)=>{let p=0;for(const b of t.B)if(b<=x)p=b;return p};
 function noteSeg(t,x,y,first){
  const r=y-x,nb=nextB(t,x);
  if(isB(t,x)){
   for(const v of VALS){if(v>r)continue;const e=x+v;
    if(t.mid!=null&&x<t.mid&&e>t.mid&&x!==0&&!(first&&t.qhq&&x===4&&v===8))continue; /* the middle of the bar must show (crotchet-minim-crotchet allowed) */
    if(isB(t,e)||e===t.L||e<=nb)return v;                                      /* ends on a beat, or stays inside the beat */
    if(!t.comp&&v%3===0&&isB(t,x+v/3*2))return v;                               /* dotted note whose main part ends on a beat */
   }
   return 1}
  if(!t.comp&&t.bl&&x-prevB(t,x)===t.bl/2&&r===t.bl){const e=x+t.bl;if(e<=t.L&&!(t.mid!=null&&x<t.mid&&e>t.mid))return t.bl} /* quaver-crotchet-quaver syncopation */
  const lim=Math.min(r,nb-x);for(const v of VALS)if(v<=lim)return v;return 1}
 function restSeg(t,x,y){
  const r=y-x;if(x===0&&r===t.L)return'W';
  const nb=nextB(t,x);
  if(isB(t,x)){
   if(t.mid!=null&&(x===0||x===t.mid)&&r>=t.mid&&VAL[t.mid])return t.mid;     /* minim rest for a half bar of 4/4 (dotted minim in 12/8) */
   if(nb-x<=r&&VAL[nb-x]&&!(t.bl&&t.bl<4&&nb-x>t.bl))return nb-x;              /* one rest per beat */
  }
  const bs=prevB(t,x),lim=Math.min(r,nb-x);
  for(const v of VALS){if(v>lim||v%3===0)continue;if((x-bs)%v===0)return v}return 1}
 /* split one note (or rest) from x to y (semiquavers from the start of the bar) into notated values */
 function split(m,x,y,rest,ctx){
  const t=meter(m,ctx),out=[];let g=0;
  x=Math.max(0,x);y=Math.min(t.L,y);
  while(x<y&&g++<64){const v=rest?restSeg(t,x,y):noteSeg(t,x,y,!out.length);
   if(v==='W'){out.push({d:'w',p:x,u:y-x,whole:1});break}
   out.push({d:VAL[v],p:x,u:v});x+=v}
  return out}
 /* beam groups for one bar: items carry p (start) and u (length); returns lists of item indexes */
 function beams(m,items,ctx){
  const t=meter(m,ctx),spans=[];
  for(let k=0;k+1<t.B.length;k++)spans.push([t.B[k],t.B[k+1]]);
  const isQ=it=>!it.r&&it.u===2;
  let use=spans;
  if(t.merge.length){use=[];let k=0;
   for(const[a,b,any]of t.merge){
    const inn=items.filter(it=>it.p>=a&&it.p<b),full=inn.reduce((s,it)=>s+it.u,0)===b-a;
    const ok=full&&inn.length>1&&(any?inn.every(it=>!it.r&&it.u<4):inn.every(isQ));
    if(ok)use.push([a,b]);else for(const s of spans)if(s[0]>=a&&s[1]<=b)use.push(s)}
   for(const s of spans)if(!use.some(u=>s[0]>=u[0]&&s[1]<=u[1]))use.push(s);
   use.sort((p,q)=>p[0]-q[0])}
  const groups=[];
  for(const[a,b]of use){let run=[];
   const flush=()=>{if(run.length>1)groups.push(run);run=[]};
   items.forEach((it,k)=>{if(it.p<a||it.p>=b)return;if(!it.r&&it.u<4&&it.p+it.u<=b)run.push(k);else flush()});flush()}
  return groups}
 /* stem direction for a beamed group: the note furthest from the middle line decides; a tie goes to the majority, then down */
 function groupDir(lines){let lo=1e9,hi=-1e9,s=0;for(const l of lines){lo=Math.min(lo,l);hi=Math.max(hi,l);s+=l-3}
  const du=3-lo,dd=hi-3;return du>dd+1e-6?1:dd>du+1e-6?-1:s<0?1:-1}
 /* extra stem length so stems from notes on ledger lines reach the middle line */
 function stemLen(lines,dir){if(!lines.length)return null;const lo=Math.min(...lines),hi=Math.max(...lines);
  if(dir<0&&lo-3.5>3)return(lo-3)*10;if(dir>0&&hi+3.5<3)return(3-hi)*10;return null}
 /* dynamics glyphs (SMuFL) */
 const DG={p:'dynamicPiano',m:'dynamicMezzo',f:'dynamicForte',s:'dynamicSforzando',z:'dynamicZ',r:'dynamicRinforzando',n:'dynamicNiente'},DPT=36;
 function dynGlyphs(VF,txt){const gs=[];let w=0;
  for(const ch of String(txt)){const c=DG[ch];if(!c)return null;const g=new VF.Glyph(c,DPT);const mw=g.getMetrics().width;gs.push({g,x:w});w+=mw}
  return{gs,w,asc:/f/.test(txt)?17:11.5,desc:/[pf]/.test(txt)?5.5:1}}
 return{VAL,meter,split,beams,groupDir,stemLen,dynGlyphs,DPT};
})();
function renderScore(){return engRender()}
function engRender(){
 try{kcPatch()}catch(_){}
 const box=$('score');box.innerHTML='';noteEls=events.map(()=>[]);
 const VF=window.Vex&&Vex.Flow;
 if(!VF){box.innerHTML='<p class="pad">The notation could not load. Check your internet connection and reload the page.</p>';return}
 const M=song.measures,G=.25,ectx={song,measures:M,events};
 const sp=events.map((e,i)=>{const nq=i+1<events.length?events[i+1].q:Infinity;let a=Math.round(e.q/G)*G,b=Math.round(Math.min(e.q+e.qd,nq)/G)*G;if(b<=a)b=a+G;return{a,b}});
 for(let i=1;i<sp.length;i++){const p=sp[i-1];if(sp[i].a<p.b){p.b=sp[i].a;if(p.b<=p.a)p.skip=true}}
 /* lay events into bars as notes and rests, spelt by the beat (ENG.split) */
 const items=M.map(()=>[]);let ptr=0;
 M.forEach((m,mi)=>{
  const a=m.q,b=m.q+m.len,u0=Math.round(a/G);let c=a,j=ptr;
  const rest=(x,y)=>{for(const s of ENG.split(m,Math.round(x/G)-u0,Math.round(y/G)-u0,true,ectx))items[mi].push(s.whole?{r:1,d:'w',whole:1,p:s.p,u:s.u}:{r:1,d:s.d,p:s.p,u:s.u})};
  while(j<events.length&&sp[j].a<b-1e-6){
   const s=sp[j];
   if(!s.skip&&s.b>a+1e-6){const x=Math.max(s.a,a),y=Math.min(s.b,b);if(x>c)rest(c,x);
    ENG.split(m,Math.round(x/G)-u0,Math.round(y/G)-u0,false,ectx).forEach((q,k)=>items[mi].push({i:j,d:q.d,p:q.p,u:q.u,cont:k>0||s.a<a-1e-6}));c=y}
   j++;
  }
  if(!items[mi].length)items[mi].push({r:1,d:'w',whole:1,p:0,u:Math.round(m.len*4)});else rest(c,b);
  ptr=Math.max(0,j-1);while(ptr<events.length&&sp[ptr].b<=b+1e-6)ptr++;
 });
 const keysOf=it=>{const e=events[it.i],c=sol[it.i],ms=c?c.ms:e.ms;return ms.map(mm=>wp(noteOf(e,mm))).sort((x,y)=>x.wm-y.wm)};
 /* widths */
 let clef=null,prevKey=null,prevTs=null;const plan=M.map((m,mi)=>{
  const ps=items[mi].filter(it=>!it.r).flatMap(it=>(sol[it.i]?sol[it.i].ms:events[it.i].ms).map(x=>x+inst.wshift));
  const c=pickClef(ps,clef),sc=c!==clef,sk=m.fifths!==prevKey,st=`${m.beats}/${m.bt}`!==prevTs;
  clef=c;prevKey=m.fifths;prevTs=`${m.beats}/${m.bt}`;
  const w=Math.max(96,34+items[mi].length*34+(sc?38:0)+(sk?10*Math.abs(m.fifths)+8:0)+(st?28:0));
  /* how far the notes reach above and below the staff, to space the lines of music (staff lines 1 to 5) */
  let lo=1,hi=5,hh=5;
  for(const it of items[mi]){if(it.r)continue;let ls;try{ls=keysOf(it).map(p=>VF.keyProperties(p.step.toLowerCase()+'/'+p.oct,c).line)}catch(_){continue}
   const mn=Math.min(...ls),mx=Math.max(...ls);lo=Math.min(lo,mn-.5);hi=Math.max(hi,mx+.5);hh=Math.max(hh,mx);
   if(it.d!=='w'){const dn=(mn+mx)/2>=3;if(dn)lo=Math.min(lo,Math.min(mn,3)-3.5);else hi=Math.max(hi,Math.max(mx,3)+3.5)}}
  return{c,sc,sk,st,w,base:34+items[mi].length*34,lo,hi,hh};
 });
 const part=song.parts[+$('part').value||0],dynList=(part&&part.dyn)||[];
 /* wrap bars into lines that fit the score panel; every line restates clef and key signature */
 const LW=(window.SCLayout&&SCLayout.lineWidth)?SCLayout.lineWidth():0,avail=LW>0?LW:1e9,ROWH=172+(LW>0?waveH():0); /* one long line in the ribbon, or wrapped lines in page view (SCLayout.lineWidth); room under each for the marking worm */let row=0,x0=10;
 plan.forEach((P,mi)=>{const m=M[mi];
  if(x0>10&&x0+P.w>avail){row++;x0=10;P.sc=true;P.sk=!!m.fifths;P.w=Math.max(96,P.base+38+(m.fifths?10*Math.abs(m.fifths)+8:0)+(P.st?28:0))}
  P.row=row;P.x=x0;x0+=P.w;});
 /* stretch each line to the full width */
 for(let r=0;r<=row;r++){const L=plan.filter(p=>p.row===r),used=L.reduce((a,p)=>a+p.w,0),k=r<row||used>avail*.6?avail/used:1;let x=10;L.forEach(p=>{p.w*=k;p.x=x;x+=p.w})}
 /* line spacing: room above for bowings and finger numbers, below for dynamics and the marking worm (ENG keeps the measured need per piece) */
 const sig=`${song.title}|${events.length}|${avail}|${row}|${inst.id}`,need=(engRender.memo&&engRender.memo.sig===sig)?engRender.memo.need:{};
 const dynRow=new Set(dynList.map(d=>{let k=0;for(let mi=0;mi<M.length;mi++)if(M[mi].q<=d.q+1e-6)k=mi;return plan[k]&&plan[k].row}));
 const ex=[...Array(row+1)].map((_,r)=>{const L=plan.filter(p=>p.row===r),lo=Math.min(1,...L.map(p=>p.lo)),hh=Math.max(5,...L.map(p=>p.hh));
  const hasDyn=dynRow.has(r),below=(1-lo)*10+4,dynB=hasDyn?Math.max(26,below+5+17)+6:below,worm=Math.max(34,dynB+18),
   above=50+Math.max(0,(hh-5.5)*10);
  const nb=need[r]!=null?Math.max(worm,need[r]):worm;
  return{a:Math.max(0,above-50),b:Math.max(0,nb-34),worm:nb}});
 const rowY=[];for(let r=0;r<=row;r++)rowY[r]=r?rowY[r-1]+ROWH+ex[r-1].b+ex[r].a:34+ex[0].a;
 const H=rowY[row]-34+176+waveH()+ex[row].b,total=LW>0?avail+24:x0+24; /* one line: finger numbers and bowings above, the worm below */ /* room for the worm under the last line */
 const R=new VF.Renderer(box,VF.Renderer.Backends.SVG);R.resize(total,H);const ctx=R.getContext();
 const ties=[],last={},firstSn={},snRow={},fingL=[],bowL=[],allSn=[],beamsAll=[],curves=[],staves=[];
 /* from Grade 3 on, learning-path pieces are read without finger numbers in the notation (the 3D board still shows them) */
 const noFing=(()=>{try{return !!PATH.step&&GRADE_KEYS.indexOf(PATH.step.g)>=3}catch(_){return false}})();
 const UP=VF.Stem.UP,DOWN=VF.Stem.DOWN,ART={stac:'a.',acc:'a>',ten:'a-',marc:'a^',stac2:'av'};
 M.forEach((m,mi)=>{
  const P=plan[mi],stv=new VF.Stave(P.x,rowY[P.row],P.w);
  const rowStart=mi===0||plan[mi-1].row!==P.row,nx=plan[mi+1];
  if(P.sc&&rowStart)stv.addClef(P.c,'default',inst.id==='guitar'?'8vb':undefined);
  if(nx&&nx.c!==P.c)stv.addEndClef(nx.c,'small'); /* a change of clef goes, smaller, just before the barline */
  W_KEY=m.fifths;if(P.sk&&KF(m.fifths))stv.addKeySignature(KEYN[KF(m.fifths)]);
  if(P.st)stv.addTimeSignature(`${m.beats}/${m.bt}`);
  if(mi===M.length-1)stv.setEndBarType(VF.Barline.type.END);
  stv.setContext(ctx).draw();staves.push({stv,row:P.row});
  const ka=keyAlts(KF(m.fifths)),state={},notes=[],kcW={},info=[];
  for(const it of items[mi]){
   let sn;
   if(it.r){sn=new VF.StaveNote({clef:P.c,keys:[P.c==='treble'?'b/4':P.c==='alto'?'c/4':P.c==='tenor'?'f/3':'d/3'],duration:it.d+'r',align_center:!!it.whole})}
   else{
    const e=events[it.i],c=sol[it.i];
    const ps=keysOf(it);
    sn=new VF.StaveNote({clef:P.c,keys:ps.map(p=>p.step.toLowerCase()+'/'+p.oct),duration:it.d,auto_stem:true});
    ps.forEach((p,k)=>{const kk=p.step+p.oct,cur=kk in state?state[kk]:(ka[p.step]||0);
     if(!it.cont&&p.alt!==cur){sn.addModifier(new VF.Accidental(ACC[p.alt]),k);kcW[kk]=1}state[kk]=p.alt;
     if(ka[p.step]&&p.alt===ka[p.step]&&!kcW[kk])kcPaint(sn,k,kcFor(p.step,KF(m.fifths)))});
    if(!it.cont&&c&&!noFing)fingL.push({sn,i:it.i,row:P.row,stv,fs:ps.map(p=>{const f=c.fs[c.ms.indexOf(p.m)];return f==='T'?'T':String(f)})});
    sn.setAttribute('id','e'+it.i+'_'+noteEls[it.i].length);noteEls[it.i].push('vf-e'+it.i+'_'+noteEls[it.i].length);
    if(it.cont&&last[it.i])ties.push([last[it.i],sn,ps.length]);last[it.i]=sn;if(!it.cont){firstSn[it.i]=sn;snRow[it.i]=P.row}
   }
   if(it.d.includes('d'))VF.Dot.buildAndAttach([sn],{all:true});
   notes.push(sn);info.push(it);allSn.push({sn,row:P.row,it});
  }
  /* beams by the beat; stems of a beamed group follow its note furthest from the middle line */
  const inBeam=new Set(),bms=[];
  for(const g of ENG.beams(m,info,ectx)){const gn=g.map(k=>notes[k]);
   const dir=ENG.groupDir(gn.flatMap(n=>n.getKeyProps().map(k=>k.line)));
   gn.forEach(n=>{n.setStemDirection(dir>0?UP:DOWN);inBeam.add(n)});
   try{bms.push(new VF.Beam(gn,false))}catch(_){}}
  notes.forEach((n,k)=>{const it=info[k];if(it.r||it.d==='w')return;
   if(!inBeam.has(n)){const L=ENG.stemLen(n.getKeyProps().map(x=>x.line),n.getStemDirection());if(L)try{n.setStemLength(L)}catch(_){}}
   if(it.cont)return;
   /* staccato and accents sit on the notehead side; the bow mark goes outside them, above the staff */
   const ns=events[it.i].ns,marks=new Set();for(const x of ns){if(x.stac)marks.add('stac');for(const a of x.ar||[])if(ART[a])marks.add(a)}
   const hs=n.getStemDirection()===UP?VF.Modifier.Position.BELOW:VF.Modifier.Position.ABOVE;
   for(const a of ['stac','stac2','ten','acc','marc'])if(marks.has(a))n.addModifier(new VF.Articulation(ART[a]).setPosition(hs),0);
   if(bows[it.i]&&(!bowPlan[it.i]||bowPlan[it.i].ix[0]===it.i))bowL.push({sn:n,i:it.i,row:P.row,stv})});
  const v=new VF.Voice({num_beats:m.beats,beat_value:m.bt}).setMode(VF.Voice.Mode.SOFT);v.addTickables(notes);
  new VF.Formatter().joinVoices([v]).format([v],Math.max(40,stv.getNoteEndX()-stv.getNoteStartX()-14));
  v.draw(ctx,stv);
  /* beam slope by the interval from the first to the last note: a quarter space for a step, up to one space for a fourth or more */
  for(const b of bms){try{const ns=b.getNotes(),f=ns[0],l=ns[ns.length-1],up=f.getStemDirection()===UP,ln=n=>{const k=n.getKeyProps().map(x=>x.line);return up?Math.max(...k):Math.min(...k)};
   const W=Math.max(8,l.getStemX()-f.getStemX()),dl=Math.abs(ln(l)-ln(f)),sp=dl===0?0:dl<=.5?2.5:dl<=1?5:dl<=1.5?7.5:10,ms=Math.max(.0005,sp/W);
   b.render_options.max_slope=ms;b.render_options.min_slope=-ms}catch(_){}}
  bms.forEach(b=>{b.setContext(ctx).draw();beamsAll.push({b,row:P.row})});
 });
 for(const[a,b,n]of ties){const ix=[...Array(n).keys()];try{const t=new VF.StaveTie({first_note:a,last_note:b,first_indices:ix,last_indices:ix});t.setContext(ctx).draw();curves.push(t)}catch(_){}}
 const inSlur=new Set();{let st=null;events.forEach((e,i)=>{if(e.ns.some(n=>n.sl)&&st==null)st=i;if(st!=null)inSlur.add(i);if(e.ns.some(n=>n.sle)&&st!=null&&i>st)st=null})}
 /* slurs: one curve per slurred group (split where a slur runs onto the next line); on the notehead side when the stems agree, otherwise above */
 {let st=null;events.forEach((e,i)=>{const sl=e.ns.some(n=>n.sl),se=e.ns.some(n=>n.sle);
  if(sl&&st==null)st=i;
  if(se&&st!=null&&i>st){let a=st;for(let k=st+1;k<=i;k++){if(snRow[k]!==snRow[a]||k===i){const z=snRow[k]===snRow[a]?k:k-1;
     if(z>a&&firstSn[a]&&firstSn[z])try{
      const grp=[];for(let q=a;q<=z;q++)if(firstSn[q])grp.push(firstSn[q]);
      const el=engSlur(VF,ctx,box,grp);if(el)curves.push(el)}catch(e){console.error('Slur',e)};a=k}}st=null}});}
 /* finger numbers: drawn last, on their own level above the note, its bow mark and any slur, so nothing covers them */
 let bowTop={};try{bowTop=engBows({VF,ctx,box,bowL,allSn,beamsAll,curves})}catch(e){console.error('Bowings',e)}
 ctx.save();ctx.setFont('Inter, Arial, sans-serif',11,'bold');
 for(const L of fingL){let top=Math.min(L.stv.getYForLine(0)-6,...L.sn.getYs())-12;
  try{if(L.sn.hasStem()&&L.sn.getStemDirection()===UP)top=Math.min(top,L.sn.getStemExtents().topY-4)}catch(_){}
  if(inSlur.has(L.i))top-=14;if(bowTop[L.i]!=null)top=Math.min(top,bowTop[L.i]-4);L.top=top}
 const rowTop={};for(const L of fingL)rowTop[L.row]=Math.min(rowTop[L.row]??1e9,L.top); /* one tidy level per line of music */
 ctx.openGroup('scfing');for(const L of fingL){const x=L.sn.getAbsoluteX()+(L.sn.getGlyphWidth?L.sn.getGlyphWidth()/2:5)-3;
  L.fs.slice().reverse().forEach((f,k)=>ctx.fillText(f,x,rowTop[L.row]-k*12));}ctx.closeGroup();
 ctx.restore();
 /* dynamics and hairpins: one line under each line of music, clear of everything drawn below the staff */
 const rows={};M.forEach((m,mi)=>{const P=plan[mi];rows[P.row]=rows[P.row]||{x0:P.x,x1:0};rows[P.row].x1=Math.max(rows[P.row].x1,P.x+P.w)});
 const wormY={};let measured={};
 try{measured=engDyn({VF,ctx,box,rows,rowY,staves,allSn,beamsAll,curves,firstSn,snRow,dyn:dynList,wormY})}catch(e){console.error('Dynamics',e)}
 /* where each note sits, for the marking worm under the staff */
 SCG={x:events.map((_,i)=>firstSn[i]?firstSn[i].getAbsoluteX()+(firstSn[i].getGlyphWidth?firstSn[i].getGlyphWidth()/2:5):null),row:events.map((_,i)=>snRow[i]),
  rows,base:r=>wormY[r]!=null?wormY[r]:(rowY[r]!=null?rowY[r]:34+r*ROWH)+80+34,svg:box.querySelector('svg'),dynDone:true};
 /* if the dynamics needed more room under a line than planned, space the lines again once */
 const grow=Object.keys(measured).some(r=>measured[r]>ex[r].worm+3);
 engRender.memo={sig,need:Object.assign({},need,measured)};
 if(grow&&!engRender.again){engRender.again=true;try{try{if(Array.isArray(IXSTV))IXSTV.length=0}catch(_){}return engRender()}finally{engRender.again=false}}
 for(const k in PAINT)paintNote(+k,PAINT[k]); /* the score re-draws when the panel changes size: keep the marks */
 drawWorm();
}
/* a slur drawn as a tapered curve: under the noteheads when every stem points up, otherwise above;
   ends half a space off the notehead (or at the stem end), arched high enough to clear every note, stem and mark it spans */
function engSlur(VF,ctx,box,grp){
 if(grp.length<2)return null;const UP=VF.Stem.UP,f=grp[0],l=grp[grp.length-1];
 const below=grp.every(n=>!n.hasStem()||n.getStemDirection()===UP),s=below?1:-1;
 const hx=n=>{try{return{a:n.getNoteHeadBeginX(),b:n.getNoteHeadEndX()}}catch(_){const x=n.getAbsoluteX();return{a:x,b:x+10}}};
 const ext=n=>{const ys=n.getYs();let y=below?Math.max(...ys)+5:Math.min(...ys)-5;
  try{if(n.hasStem()){const e=n.getStemExtents(),d=n.getStemDirection();if(below&&d!==UP)y=Math.max(y,e.topY,e.baseY);if(!below&&d===UP)y=Math.min(y,e.topY,e.baseY)}}catch(_){}
  /* marks on the slur side (staccato, accents) stay inside the slur */
  try{const g=document.getElementById('vf-'+n.getAttribute('id'));if(g)for(const a of g.querySelectorAll('.vf-articulation')){const b=a.getBBox();y=below?Math.max(y,b.y+b.height):Math.min(y,b.y)}}catch(_){}
  return y};
 const end=(n,first)=>{const h=hx(n),c=(h.a+h.b)/2,ys=n.getYs();let x=c,y=below?Math.max(...ys)+7:Math.min(...ys)-7;
  try{if(n.hasStem()){const d=n.getStemDirection(),e=n.getStemExtents();if(!below&&d===UP){y=Math.min(...[e.topY,e.baseY])-4;x=first?h.b+1:c+2}}}catch(_){}
  return{x:first?x+1:x-1,y}};
 const A=end(f,true),B=end(l,false);if(B.x-A.x<6)B.x=A.x+6;
 const L=B.x-A.x;let h=Math.max(7,Math.min(22,L*.1+4));
 const yAt=(t,hh)=>{const c1=(A.y+(B.y-A.y)*.25)+s*hh*1.333,c2=(A.y+(B.y-A.y)*.75)+s*hh*1.333,u=1-t;return u*u*u*A.y+3*u*u*t*c1+3*u*t*t*c2+t*t*t*B.y};
 for(let k=1;k<grp.length-1;k++){const n=grp[k],h2=hx(n),t=Math.max(.05,Math.min(.95,((h2.a+h2.b)/2-A.x)/L)),y=ext(n);
  for(let g=0;g<40;g++){const cy=yAt(t,h);if(below?cy>=y+4:cy<=y-4)break;h+=1.5}}
 h=Math.min(h,60);
 const th=Math.min(2.6,1.9+L/400),c1x=A.x+L*.25,c2x=A.x+L*.75,cy1=A.y+(B.y-A.y)*.25,cy2=A.y+(B.y-A.y)*.75,o=h*1.333,i=(h-th)*1.333;
 const gEl=ctx.openGroup('curve');ctx.beginPath();ctx.moveTo(A.x,A.y);ctx.bezierCurveTo(c1x,cy1+s*o,c2x,cy2+s*o,B.x,B.y);ctx.bezierCurveTo(c2x,cy2+s*i,c1x,cy1+s*i,A.x,A.y);ctx.closePath();ctx.fill();
 ctx.closeGroup();
 return{from:f,el:gEl,__svg:true};
}
/* bow marks above the staff: on one level a little above the top line, raised only where a stem, beam, slur or mark is in the way */
function engBox(VF,el){try{if(el&&el.getBBox){const b=el.getBBox();if(b&&(b.width||b.height))return b}}catch(_){}return null}
function engBows(o){
 const{VF,ctx,bowL,allSn,beamsAll,curves}=o,top={};if(!bowL.length)return top;
 const svgOf=x=>{try{return document.getElementById('vf-'+x.getAttribute('id'))}catch(_){return null}};
 const obs={},add=(r,x0,x1,y)=>{if(isFinite(y))(obs[r]=obs[r]||[]).push({x0,x1,y})};
 for(const{sn,row,it}of allSn){const b=engBox(VF,svgOf(sn));if(b){add(row,b.x,b.x+b.width,b.y);continue}
  try{const x=sn.getAbsoluteX(),w=sn.getGlyphWidth?sn.getGlyphWidth():10;let y=Math.min(...sn.getYs())-5;
   if(!it.r&&sn.hasStem()&&sn.getStemDirection()===VF.Stem.UP)y=Math.min(y,sn.getStemExtents().topY);add(row,x-2,x+w+8,y)}catch(_){}}
 for(const{b,row}of beamsAll){const e=engBox(VF,svgOf(b));if(e)add(row,e.x,e.x+e.width,e.y)}
 for(const c of curves){let r=null;try{const n=c.from||c.notes&&c.notes.first_note;for(const s of allSn)if(s.sn===n){r=s.row;break}}catch(_){}
  const e=engBox(VF,c.el||svgOf(c));if(e&&r!=null)add(r,e.x,e.x+e.width,e.y)}
 const PT=34;
 for(const L of bowL){const code=bows[L.i]==='down'?'stringsDownBow':'stringsUpBow';let g,w=10,h=11;
  try{g=new VF.Glyph(code,PT);const m=g.getMetrics();w=m.width;h=m.height||11}catch(_){g=null}
  let cx;try{cx=(L.sn.getNoteHeadBeginX()+L.sn.getNoteHeadEndX())/2}catch(_){cx=L.sn.getAbsoluteX()+5}
  const x0=cx-w/2,x1=cx+w/2;let y=L.stv.getYForLine(0)-7;   /* bottom of the mark */
  for(const q of obs[L.row]||[])if(q.x1>x0-1&&q.x0<x1+1)y=Math.min(y,q.y-4);
  ctx.openGroup('scbow');if(g)g.render(ctx,x0,y);else{ctx.save();ctx.setFont('Arial',12,'bold');ctx.fillText(bows[L.i]==='down'?'⊓':'V',x0,y);ctx.restore()}ctx.closeGroup();
  top[L.i]=y-h}
 return top;
}
/* place written dynamics and hairpins (part.dyn) under the staff; returns the worm offset each line needs */
function engDyn(o){
 const{VF,ctx,box,rows,rowY,staves,allSn,beamsAll,curves,firstSn,snRow,dyn,wormY}=o,svg=box.querySelector('svg');
 const bb=el=>{try{if(el&&el.getBBox){const b=el.getBBox();if(b&&(b.width||b.height))return b}}catch(_){}return null};
 const svgOf=x=>{try{return document.getElementById('vf-'+x.getAttribute('id'))}catch(_){return null}};
 /* obstacles below the staff, per line of music: {x0,x1,y} with y = lowest point */
 const obs={};const add=(r,x0,x1,y)=>{if(!isFinite(y))return;(obs[r]=obs[r]||[]).push({x0,x1,y})};
 for(const{sn,row,it}of allSn){const b=bb(svgOf(sn));
  if(b){add(row,b.x,b.x+b.width,b.y+b.height);continue}
  try{const ys=sn.getYs(),x=sn.getAbsoluteX(),w=sn.getGlyphWidth?sn.getGlyphWidth():10;let y=Math.max(...ys)+5;
   if(!it.r&&sn.hasStem()&&sn.getStemDirection()===VF.Stem.DOWN)y=Math.max(y,sn.getStemExtents().baseY,sn.getStemExtents().topY);add(row,x-4,x+w+4,y)}catch(_){}}
 for(const{b,row}of beamsAll){const e=bb(svgOf(b));if(e)add(row,e.x,e.x+e.width,e.y+e.height)}
 for(const c of curves){let r=null;try{const n=c.from||c.notes&&c.notes.first_note;for(const s of allSn)if(s.sn===n){r=s.row;break}}catch(_){}
  const e=bb(c.el||svgOf(c));if(e&&r!=null)add(r,e.x,e.x+e.width,e.y+e.height)}
 const staffB={};for(const{stv,row}of staves)staffB[row]=stv.getYForLine(4);
 const xq=q=>{let k=-1;for(let i=0;i<events.length;i++)if(events[i].q>=q-1e-6){k=i;break}return k};
 const head=i=>{const n=firstSn[i];if(!n)return null;let a,b;try{a=n.getNoteHeadBeginX();b=n.getNoteHeadEndX()}catch(_){a=n.getAbsoluteX();b=a+(n.getGlyphWidth?n.getGlyphWidth():10)}return{a,b,c:(a+b)/2}};
 const rowFirst={},rowLast={};for(const{sn,row,it}of allSn){if(it.r)continue;try{const x=sn.getNoteHeadBeginX();rowFirst[row]=Math.min(rowFirst[row]??1e9,x);rowLast[row]=Math.max(rowLast[row]??-1e9,x)}catch(_){}}
 /* texts first: centred under the notehead, never overlapping the one before */
 const texts=[],pins=[];
 for(const d of dyn.filter(x=>x.k==='dyn').sort((p,q)=>p.q-q.q)){const i=xq(d.q);if(i<0||snRow[i]==null)continue;const h=head(i);if(!h)continue;
  const G=ENG.dynGlyphs(VF,d.v);const w=G?G.w:9*String(d.v).length;let x=h.c-w/2;
  const prev=texts[texts.length-1];if(prev&&prev.row===snRow[i]&&x<prev.x1+6)x=prev.x1+6;
  texts.push({i,row:snRow[i],x0:x,x1:x+w,G,v:d.v,asc:G?G.asc:12,desc:G?G.desc:4})}
 const textAt=(i,row)=>texts.find(t=>t.i===i&&t.row===row);
 for(const d of dyn.filter(x=>x.k==='wedge').sort((p,q)=>p.q-q.q)){const i=xq(d.q);if(i<0||snRow[i]==null)continue;
  let j=xq(d.q1!=null?d.q1:d.q+1);const r0=snRow[i],t0=textAt(i,r0),h0=head(i);if(!h0)continue;
  let xs=t0?t0.x1+5:h0.a,re,xe;
  if(j<0){re=Math.max(...Object.keys(rows).map(Number));xe=rows[re].x1-8}
  else{re=snRow[j]??r0;const tj=textAt(j,re),hj=head(j);
   if(tj)xe=tj.x0-5;else if(hj)xe=Math.abs(events[j].q-(d.q1??0))<.06&&j!==i?hj.b:hj.a-8;else xe=rows[re].x1-8;
   if(re===r0&&xe<xs+14){xe=Math.max(xe,xs+14)}}
  for(let r=r0;r<=re;r++){if(!rows[r])continue;const a=r===r0?xs:(rowFirst[r]??rows[r].x0+60)-8,b=r===re?xe:rows[r].x1-6;
   if(b-a<10)continue;pins.push({row:r,x0:a,x1:b,v:d.v,open:r===r0,close:r===re})}}
 /* one baseline per line of music, below every obstacle under the marks */
 const low=(r,a,b)=>{let y=staffB[r]??0;for(const q of obs[r]||[])if(q.x1>a-2&&q.x0<b+2)y=Math.max(y,q.y);return y};
 const base={},HP=5;
 for(const r in rows){const R=+r;if(staffB[R]==null)continue;let y=staffB[R]+26;
  for(const t of texts)if(t.row===R)y=Math.max(y,low(R,t.x0,t.x1)+5+t.asc);
  for(const p of pins)if(p.row===R)y=Math.max(y,low(R,p.x0,p.x1)+5+6+HP);
  base[R]=y}
 for(const t of texts){const y=base[t.row];ctx.openGroup('scdyn');
  if(t.G)for(const x of t.G.gs)x.g.render(ctx,t.x0+x.x,y);
  else{ctx.save();ctx.setFont('Georgia, serif',15,'bold italic');ctx.fillText(String(t.v),t.x0,y);ctx.restore()}ctx.closeGroup()}
 for(const p of pins){const y=base[p.row]-6,cr=p.v==='cresc';ctx.openGroup('scpin');
  /* a hairpin that runs on to the next line opens (or closes) part-way: show the continuing width */
  const w0=cr?(p.open?0:3):(p.open?HP:3),w1=cr?(p.close?HP:3):(p.close?0:3);
  ctx.beginPath();ctx.moveTo(p.x1,y-w1);ctx.lineTo(p.x0,y-w0);if(w0===0){ctx.lineTo(p.x1,y+w1)}else{ctx.moveTo(p.x0,y+w0);ctx.lineTo(p.x1,y+w1)}
  ctx.setLineWidth(1.1);ctx.stroke();ctx.closeGroup()}
 const need={};
 for(const r in base){const R=+r,hasMark=texts.some(t=>t.row===R)||pins.some(p=>p.row===R);
  const lowAll=low(R,-1e9,1e9),bottom=hasMark?Math.max(base[R]+6,lowAll):lowAll;
  wormY[R]=Math.max(staffB[R]+34,bottom+20);need[R]=wormY[R]-staffB[R]}
 return need;
}
/*@@END-ENGRAVING@@*/
let PAINT={};
/* Marked play-through worm, under the notes: height = timing (above the dotted line rushing, below it dragging),
   colour = tuning (red sharp, green in tune, blue flat), drawn from the analysis frames of each played note */
let SCG=null;
function drawWorm(){
 if(!SCG||!SCG.svg)return;const old=SCG.svg.querySelector('#worm');if(old)old.remove();
 if(!PR.worm||!PR.res.length)return;
 const NS='http://www.w3.org/2000/svg',g=document.createElementNS(NS,'g');g.setAttribute('id','worm');g.setAttribute('aria-hidden','true');
 const L=LV[$('plevel').value],A=16,MS=300,TBS=window.SCTB/*TB8*/,GB=TBS?TBS.green(L.c):L.c,col=c=>TBS?TBS.tc(c,GB):c==null?'#8a8478':c>GB?'#c0392b':c<-GB?'#2f6fb3':'#2e8b57';
 const yOf=(r,dt)=>SCG.base(r)+Math.max(-1,Math.min(1,(dt||0)/MS))*A; /* early (negative) goes up */
 const line=(x1,y1,x2,y2,c,w,dash)=>{const l=document.createElementNS(NS,'line');l.setAttribute('x1',x1);l.setAttribute('y1',y1);l.setAttribute('x2',x2);l.setAttribute('y2',y2);l.setAttribute('style',`stroke:${c};stroke-width:${w}px;stroke-linecap:round;fill:none${dash?';stroke-dasharray:'+dash:''}`);g.appendChild(l)};
 /* the on-time line, faint, under each row that has marked notes */
 const done=new Set();PR.res.forEach((r,i)=>{if(r&&SCG.row[i]!=null)done.add(SCG.row[i])});
 done.forEach(r=>{const R=SCG.rows[r];if(R)line(R.x0+4,SCG.base(r),R.x1-4,SCG.base(r),'#b9b2a4',1,'2 4')});
 let prevY=null,prevRow=null;
 PR.res.forEach((r,i)=>{
  const x=SCG.x[i],row=SCG.row[i];if(!r||x==null||row==null){prevY=null;return}
  if(r.st==='missed'){prevY=null;return}
  const nx=i+1<events.length&&SCG.row[i+1]===row&&SCG.x[i+1]!=null?SCG.x[i+1]:SCG.rows[row].x1-6,y=yOf(row,r.dt),y0=prevY!=null&&prevRow===row?prevY:y;
  /* tuning along the note: frames of the played note (single notes) or the chord checks (chords), mapped across the note's width */
  const T=PR.tg[i],samp=[];
  if(T&&T.chord){for(const f of PR.cfr)if(f.k===i){let w=null;for(const y2 of f.res)if(y2.ct!=null&&y2.st!=='no'&&(w==null||Math.abs(y2.ct)>Math.abs(w)))w=y2.ct;samp.push({t:f.t,c:w})}}
  else if(r.start!=null){const target=events[i].ms[0];for(const f of PR.frames){const t=f.time-(PR.io||0);if(t<r.start||t>r.end)continue;if(f.voiced)samp.push({t,c:(f.m-target)*100})}}
  const N=Math.max(2,Math.round((nx-x)/4)),t0s=samp.length?samp[0].t:0,t1s=samp.length?samp[samp.length-1].t:1;
  for(let k=0;k<N;k++){
   const u0=k/N,u1=(k+1)/N,ease=u=>u<.25?y0+(y-y0)*(.5-.5*Math.cos(Math.PI*u/.25)):y;
   let c=r.ct!=null?r.ct:null;
   if(samp.length>1){const ta=t0s+(t1s-t0s)*u0,tb=t0s+(t1s-t0s)*u1,in_=samp.filter(s=>s.t>=ta&&s.t<=tb&&s.c!=null);
    if(in_.length){const v=in_.map(s=>s.c).sort((p,q)=>p-q);c=v[v.length>>1]}}
   if(r.st==='wrong'&&!(T&&T.chord))c=r.ct;
   line(x+(nx-x)*u0,ease(u0),x+(nx-x)*u1,ease(u1),col(c),5);
   if(TBS&&TBS.cvd()&&c!=null&&c>GB)/*TB9*/line(x+(nx-x)*u0,ease(u0),x+(nx-x)*u1,ease(u1),'var(--card)',1.8); /* colour-blind mode: a hollow worm where sharp */
  }
  prevY=y;prevRow=row;
 });
 SCG.svg.appendChild(g);
}
function markScore(i){
 const box=$('score');box.querySelectorAll('g.cur').forEach(g=>g.classList.remove('cur'));
 const ids=noteEls[i]||[];let first=null;
 for(const id of ids){const g=document.getElementById(id);if(g){g.classList.add('cur');first=first||g}}
 if(first&&!(window.SCLayout&&SCLayout.held&&SCLayout.held())){const bb=first.getBBox(),z=(window.SCLayout&&SCLayout.zf)||1,x=bb.x*z,y=bb.y*z,o={behavior:'smooth'};if(x<box.scrollLeft+40||x>box.scrollLeft+box.clientWidth*.8)o.left=Math.max(0,x-box.clientWidth*.2);if(window.SCLayout&&SCLayout.wrapped&&SCLayout.wrapped()&&(y<box.scrollTop+24||y+bb.height*z>box.scrollTop+box.clientHeight-24))o.top=Math.max(0,y-80);if('left' in o||'top' in o)box.scrollTo(o)} /* round 12: the music moves only when the current note nears an edge (one smooth move, a fifth of the way in, so more of what's coming shows); in page view it moves down a line; after the student scrolls by hand it waits (SCLayout.held) */
}
function setCur(i,force){
 if(i===cur&&!force)return;cur=i;
 const e=events[i],c=sol[i],now=$('now');
 if(!e){now.innerHTML='<div class="nm">No notes</div>';drawMarks();return}
 if(inst.wind)windNow(e,c,now);
 else if(!c){now.innerHTML=`<div class="nm">${esc(e.ns.map(written).join(' '))}</div><div class="warn">Can’t be played on ${esc(inst.name.toLowerCase())} as written.</div>`}
 else{
  const rows=c.ms.map((m,k)=>{const f=c.fs[k],n=e.ns.find(x=>x.m===m)||{m};
   return `<div class="row"><i class="badge b${f===0?'0':f}">${f===0?'0':f}</i>${esc(written(n))} · ${esc(inst.str[c.ss[k]])} string · ${f===0?'open':f==='T'?'thumb':'finger '+f}</div>`}).join('');
  let w='';
  if(isShift(i)){const a=sol[i-1],gi=a.fs.findIndex(f=>f!==0&&f!=='T'),nf=c.fs.find(f=>f!==0&&f!=='T');
   const gtxt=gi<0?' · from the open string, so no guide finger':` · guide finger ${a.fs[gi]} slides on the ${esc(inst.str[a.ss[gi]])} string`+(String(nf)===String(a.fs[gi])?' (same-finger shift)':`, then finger ${nf==null?'':nf} drops`);
   w+=`<div class="warn">Shift ${c.fr.p>a.fr.p||c.fr.kind==='thumb'?'up':'down'} from ${esc(posLabel(inst,a).split(' ·')[0])}${gtxt}</div>`}
  if(sol[i+1]&&isShift(i+1)){const b=sol[i+1],gi=c.fs.findIndex(f=>f!==0&&f!=='T');
   w+=`<div class="warn">Get ready to shift ${b.fr.p>c.fr.p||b.fr.kind==='thumb'?'up':'down'} to ${esc(posLabel(inst,b).split(' ·')[0])}${gi<0?'':`: finger ${c.fs[gi]} will guide on the ${esc(inst.str[c.ss[gi]])} string (red arrow)`}</div>`}
  if(e.ns.some(n=>n.moved))w+='<div class="warn">Moved by an octave to fit the instrument</div>';
  if(bows[i])w=`<div class="row"><b class="bowg">${bows[i]==='down'?'⊓':'V'}</b>${bows[i]==='down'?'Down-bow':'Up-bow'}${bowPlan[i]?' · '+esc(bowWords(bowPlan[i])):''}</div>`+w;
  if(e.drop)w+=`<div class="warn">Chord trimmed: lowest ${e.drop>1?e.drop+' notes':'note'} left out</div>`;
  if(c.why&&c.why.length)w+=`<div class="why"><b>Why this fingering</b>${c.why.map(x=>`<span>${esc(x)}</span>`).join('')}</div>`;
  now.innerHTML=`<div class="nm">${esc(c.ms.map(m=>written(e.ns.find(x=>x.m===m)||{m})).join(' '))}</div>${rows}<div class="pos">${esc(posLabel(inst,c))}</div>${w}`;
 }
 markScore(i);
 if(!playing){off=e.t;$('seek').value=e.t;showTime(e.t)}
 drawMarks();
}
function findEv(t){let lo=0,hi=events.length-1,r=0;while(lo<=hi){const m=(lo+hi)>>1;if(events[m].t<=t+1e-6){r=m;lo=m+1}else hi=m-1}return r}
const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
function showTime(t){$('time').textContent=fmt(t)+' / '+fmt(dur)}

