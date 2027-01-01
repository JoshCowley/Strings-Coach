/* ---------- Music files (window.SCFiles): save MusicXML and MIDI, part chooser, repeats, files kept on this device. Source: strings-coach-files/ ---------- */
(()=>{
/* ---- SCFX: pure helpers for music files (no page state). Writes MusicXML 4.0 and Standard MIDI files,
   writes out repeats and 1st/2nd endings, turns timewise MusicXML into partwise. Source: strings-coach-files/ ---- */
const SCFX=(()=>{
const D=480,GRID=20; /* MusicXML divisions per quarter; note starts and lengths snap to 1/24 of a quarter */
const SH=[['C',0],['C',1],['D',0],['D',1],['E',0],['F',0],['F',1],['G',0],['G',1],['A',0],['A',1],['B',0]];
const FL=[['C',0],['D',-1],['D',0],['E',-1],['E',0],['F',0],['G',-1],['G',0],['A',-1],['A',0],['B',-1],['B',0]];
const spell=(m,f)=>{const[st,a]=(f<0?FL:SH)[((m%12)+12)%12];return{step:st,alt:a}};
const X=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const snap=q=>Math.round(q*D/GRID)*GRID;
/* note values in divisions: [divisions, type, dots, tuplet] largest first */
const VAL=[[1920,'whole',0],[1440,'half',1],[960,'half',0],[720,'quarter',1],[640,'half',0,3],[480,'quarter',0],[360,'eighth',1],[320,'quarter',0,3],
 [240,'eighth',0],[180,'16th',1],[160,'eighth',0,3],[120,'16th',0],[90,'32nd',1],[80,'16th',0,3],[60,'32nd',0],[40,'32nd',0,3],[30,'64th',0],[20,'64th',0,3]];
function pieces(len,at,beat){ /* splits a length into written note values; a plain value starts on a matching beat boundary */
 const out=[];let pos=at,left=len,guard=0;
 while(left>0&&guard++<64){
  const rem=beat-pos%beat,r=pos%beat&&rem<left?VAL.find(x=>x[0]===rem&&!x[3]):null;
  const v=r||VAL.find(x=>x[0]<=left&&(x[3]?left%x[0]===0:pos%Math.min(x[2]?x[0]*2/3:x[0],beat)===0))||VAL.find(x=>x[0]<=left&&!x[3]);
  if(!v){out.push([left,null,0]);break}
  out.push(v);pos+=v[0];left-=v[0];
 }
 return out;
}
/* tempo map from notes' beat positions (q) and times in seconds (t) */
function tempos(parts){
 const pts=new Map();for(const p of parts)for(const n of p.notes)if(!pts.has(+n.q.toFixed(4)))pts.set(+n.q.toFixed(4),n.t);
 const a=[...pts].sort((x,y)=>x[0]-y[0]),out=[];
 for(let i=1;i<a.length;i++){const dq=a[i][0]-a[i-1][0],dt=a[i][1]-a[i-1][1];if(dq<1e-6||dt<1e-4)continue;
  const bpm=60*dq/dt,last=out[out.length-1];
  if(!last||Math.abs(bpm-last.bpm)/last.bpm>.015)out.push({q:last?a[i-1][0]:0,bpm:Math.round(bpm*100)/100})}
 if(!out.length)out.push({q:0,bpm:100});
 return out;
}
/* ---------- MusicXML ---------- */
const DYN=['pppp','ppp','pp','p','mp','mf','f','ff','fff','ffff','sf','sfz','sffz','fp','fz','rf','rfz','sfp','sfpp','pf','fzp'];
function clefFor(pt,ms){
 const id=pt.inst||'';const med=ms.length?ms.slice().sort((a,b)=>a-b)[ms.length>>1]:60;
 if(id==='guitar')return{sign:'G',line:2,oct:-1};
 if(id==='bass')return{sign:'F',line:4,oct:-1};
 if(id==='viola')return med>=72?{sign:'G',line:2}:{sign:'C',line:3};
 if(id==='cello')return med>=67?{sign:'G',line:2}:med>=59?{sign:'C',line:4}:{sign:'F',line:4};
 if(id==='violin'||pt.w)return{sign:'G',line:2};
 return med<57?{sign:'F',line:4}:{sign:'G',line:2};
}
function transposeOf(w){ /* written = sounding + w (w not a whole number of octaves) */
 const c=-(((w%12)+12)%12),o=-Math.floor(w/12),DIA=[0,1,1,2,2,3,3,4,5,5,6,6];
 return{chromatic:c,diatonic:-DIA[-c],oct:o,fifths:((((w%12)+12)%12)*7)%12};
}
function xml(B){
 /* B: {title, measures:[{q,len,beats,bt,fifths}], tempos:[{q,bpm}], parts:[{name,inst,program,w,notes:[{q,qd,m,step,alt,fing,str,thumb,bow,slS,slE,tieS}],dyn}]} */
 const M=B.measures.map(m=>({S:snap(m.q),E:snap(m.q+m.len),m}));
 const end=Math.max(...B.parts.map(p=>Math.max(0,...p.notes.map(n=>snap(n.q+n.qd)))));
 while(M.length&&M[M.length-1].E<end){const l=M[M.length-1];const len=l.m.beats*4/l.m.bt;M.push({S:l.E,E:l.E+snap(len),m:Object.assign({},l.m,{q:l.E/D,len})})}
 const date=new Date().toISOString().slice(0,10);
 let o=`<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">\n<score-partwise version="4.0">\n`;
 if(B.title)o+=` <work><work-title>${X(B.title)}</work-title></work>\n`;
 o+=` <identification><encoding><software>Strings Coach</software><encoding-date>${date}</encoding-date></encoding>${B.note?`<miscellaneous><miscellaneous-field name="comment">${X(B.note)}</miscellaneous-field></miscellaneous>`:''}</identification>\n <part-list>\n`;
 B.parts.forEach((p,i)=>{o+=`  <score-part id="P${i+1}"><part-name>${X(p.name)}</part-name><score-instrument id="P${i+1}-I1"><instrument-name>${X(p.name)}</instrument-name></score-instrument><midi-instrument id="P${i+1}-I1"><midi-channel>${chanOf(i)+1}</midi-channel><midi-program>${(p.program||0)+1}</midi-program></midi-instrument></score-part>\n`});
 o+=` </part-list>\n`;
 B.parts.forEach((p,pi)=>{o+=partXml(B,p,pi,M)});
 return o+'</score-partwise>\n';
}
/*@@XMLFIX Jan 2027: accidentals by the bar (naturals, courtesy accidentals) and the coach's articulations, ornaments and playing techniques in saved MusicXML */
/* sharps and flats of a key signature, by step */
const KSH='FCGDAEB';
const keyAlt=(step,f)=>f>0?(KSH.indexOf(step)<f?1:0):f<0?(KSH.indexOf(step)>=7+f?-1:0):0;
const ACCN={'-2':'flat-flat','-1':'flat','0':'natural','1':'sharp','2':'double-sharp'};
/* marks written on each note: n.stac and the words in n.ar (see the importer's XART) */
const XA_ART={stac:'staccato',stacc2:'staccatissimo',stac2:'staccatissimo',spic:'spiccato',acc:'accent',marc:'strong-accent',ten:'tenuto',loure:'detached-legato',
 stress:'stress',scoop:'scoop',plop:'plop',doit:'doit',fall:'falloff'};
const XA_ORN={trill:'trill-mark',mord:'mordent',imord:'inverted-mordent',turn:'turn'};
const XA_TEC={snap:'snap-pizzicato',harm:'harmonic',mute:'stopped'};
/* playing techniques that last until cancelled: written once as words where they start, cancelled where they stop */
const XA_DIR=['pizz','legno','pont','tasto','sord','harmon','cup','pm','ring','vib','growl','flz'];
const XA_ON={pizz:'pizz.',legno:'col legno',pont:'sul pont.',tasto:'sul tasto',sord:'con sord.',harmon:'harmon',cup:'cup',pm:'P.M.',ring:'let ring',vib:'vib.',growl:'growl',flz:'flz.'};
const XA_OFF={pizz:'arco',legno:'ord.',pont:'ord.',tasto:'ord.',sord:'senza sord.',harmon:'senza sord.',cup:'senza sord.',vib:'non vib.'};
const XA_CUT={'arco':['pizz','legno'],'ord.':['pont','tasto','legno','pm'],'senza sord.':['sord','harmon','cup'],'non vib.':['vib']};
const arSet=n=>{const s=new Set(n.ar||[]);if(n.stac)s.add('stac');return s};
function techWords(prev,cur){ /* direction words that take the techniques in force from prev to cur */
 const t=new Set(prev),w=[];let dashStop=false,dashStart=false,snd='';
 for(const k of prev){if(cur.has(k)||!t.has(k))continue;
  if(k==='pm'){dashStop=true;t.delete('pm');continue}
  const o=XA_OFF[k];if(!o)continue;w.push(o);for(const x of XA_CUT[o])t.delete(x);if(o==='arco')snd='<sound pizzicato="no"/>'}
 for(const k of XA_DIR)if(cur.has(k)&&!t.has(k)){w.push(XA_ON[k]);t.add(k);if(k==='pm')dashStart=true;if(k==='pizz')snd='<sound pizzicato="yes"/>'}
 if(!w.length&&!dashStop)return'';
 const dt=w.map(x=>`<direction-type><words>${X(x)}</words></direction-type>`);
 if(dashStop)dt.unshift('<direction-type><dashes type="stop" number="1"/></direction-type>');
 if(dashStart)dt.push('<direction-type><dashes type="start" number="1"/></direction-type>');
 return`   <direction placement="above">${dt.join('')}${snd}</direction>\n`;
}
function partXml(B,p,pi,M){
 const w=p.w||0,tp=w&&w%12?transposeOf(w):null;
 const ns=p.notes.map(n=>{const S=snap(n.q);let E=snap(n.q+n.qd);if(E<=S)E=S+GRID;return Object.assign({},n,{S,E})});
 /* chords: same start and end; voices: greedy, no overlaps inside a voice */
 const ch=[];const byK=new Map();
 for(const n of ns.sort((a,b)=>a.S-b.S||b.E-a.E||b.m-a.m)){const k=n.S+'_'+n.E;let c=byK.get(k);if(!c){c={S:n.S,E:n.E,ns:[]};byK.set(k,c);ch.push(c)}c.ns.push(n)}
 const voices=[];
 for(const c of ch){let v=voices.find(v=>v.end<=c.S);if(!v){v={end:0,cs:[]};voices.push(v)}v.cs.push(c);v.end=c.E}
 if(!voices.length)voices.push({end:0,cs:[]});
 const clef=clefFor(p,ns.map(n=>n.m+(w%12?w:0)));
 const tempo=(B.tempos||[]).map(t=>({S:snap(t.q),bpm:t.bpm}));
 const dyn=(p.dyn||[]);
 /* written spelling of each note, once */
 const fifthsAt=m=>Math.max(-7,Math.min(7,(m.fifths||0)+(tp?tp.fifths>6?tp.fifths-12:tp.fifths:0)));
 const keyOf=S=>{let f=fifthsAt(M[0].m);for(const mm of M){if(mm.S<=S)f=fifthsAt(mm.m);else break}return f};
 for(const n of ns){const wm=n.m+(tp?w:0),sp=tp?spell(wm,keyOf(n.S)):{step:n.step,alt:n.alt||0},alt=sp.alt||0;n.wr={step:sp.step,alt,oc:Math.floor((wm-alt)/12)-1}}
 let o=` <part id="P${pi+1}">\n`,prev=null,lastAlt=new Map(),tech=new Set();
 M.forEach((mm,mi)=>{
  const m=mm.m,len=mm.E-mm.S,full=snap(m.beats*4/m.bt),fifths=fifthsAt(m);
  const pick=M[0].E-M[0].S<snap(M[0].m.beats*4/M[0].m.bt);
  o+=`  <measure number="${mi+(pick?0:1)}"${mi===0&&pick?' implicit="yes"':''}>\n`;
  const at=[];
  if(mi===0)at.push(`<divisions>${D}</divisions>`);
  if(mi===0||!prev||prev.fifths!==m.fifths)at.push(`<key><fifths>${fifths}</fifths></key>`);
  if(mi===0||!prev||prev.beats!==m.beats||prev.bt!==m.bt)at.push(`<time><beats>${m.beats}</beats><beat-type>${m.bt}</beat-type></time>`);
  if(mi===0){at.push(`<clef><sign>${clef.sign}</sign><line>${clef.line}</line>${clef.oct?`<clef-octave-change>${clef.oct}</clef-octave-change>`:''}</clef>`);
   if(tp)at.push(`<transpose><diatonic>${tp.diatonic}</diatonic><chromatic>${tp.chromatic}</chromatic>${tp.oct?`<octave-change>${tp.oct}</octave-change>`:''}</transpose>`)}
  if(at.length)o+=`   <attributes>${at.join('')}</attributes>\n`;
  prev=m;
  /* accidentals for this bar: an accidental lasts to the barline for its own line or space; a natural cancels the key
     signature or an earlier accidental; a courtesy accidental (in brackets) follows an altered note in the bar before,
     or the same letter altered in another octave earlier in this bar. A note tied over the barline shows none. */
  const evs=[];
  voices.forEach((v,vi)=>{for(const c of v.cs){if(c.E<=mm.S||c.S>=mm.E)continue;
   const a=Math.max(c.S,mm.S);c.ns.forEach((n,j)=>evs.push({x:a,vi,n,j,c,cont:c.S<mm.S}))}});
  evs.sort((a,b)=>a.x-b.x||a.vi-b.vi||a.j-b.j);
  const cur=new Map(),seenStep=new Map(),accOf=new Map();
  for(const e of evs){const r=e.n.wr,k=r.step+r.oc,ka=keyAlt(r.step,fifths);
   if(e.cont)continue;
   const now=cur.has(k)?cur.get(k):ka;let acc='';
   if(now!==r.alt)acc=`<accidental>${ACCN[r.alt]}</accidental>`;
   else{const before=lastAlt.get(k),other=seenStep.get(r.step);
    if(!cur.has(k)&&before!=null&&before!==r.alt)acc=`<accidental cautionary="yes" parentheses="yes">${ACCN[r.alt]}</accidental>`;
    else if(!cur.has(k)&&other&&other.some(x=>x.oc!==r.oc&&x.alt!==r.alt))acc=`<accidental cautionary="yes" parentheses="yes">${ACCN[r.alt]}</accidental>`}
   cur.set(k,r.alt);if(!seenStep.has(r.step))seenStep.set(r.step,[]);seenStep.get(r.step).push(r);accOf.set(e.n,acc)}
  lastAlt=new Map([...cur].filter(([k,a])=>a!==keyAlt(k[0],fifths)));
  /* directions placed with offsets from the start of the bar */
  const dir=(S,body,snd)=>`   <direction placement="${/dynamics|wedge/.test(body)?'below':'above'}"><direction-type>${body}</direction-type>${S>mm.S?`<offset>${S-mm.S}</offset>`:''}${snd||''}</direction>\n`;
  if(pi===0)for(const t of tempo)if(t.S>=mm.S&&t.S<mm.E)o+=dir(t.S,`<metronome><beat-unit>quarter</beat-unit><per-minute>${Math.round(t.bpm)}</per-minute></metronome>`,`<sound tempo="${t.bpm}"/>`);
  for(const d of dyn){const S=snap(d.q);
   if(d.k==='dyn'&&S>=mm.S&&S<mm.E&&DYN.includes(d.v))o+=dir(S,`<dynamics><${d.v}/></dynamics>`);
   if(d.k==='wedge'){if(S>=mm.S&&S<mm.E)o+=dir(S,`<wedge type="${d.v==='cresc'?'crescendo':'diminuendo'}"/>`);
    const S1=snap(d.q1!=null?d.q1:d.q+1);if(S1>=mm.S&&S1<mm.E)o+=dir(S1,`<wedge type="stop"/>`)}}
  voices.forEach((v,vi)=>{
   if(vi)o+=`   <backup><duration>${len}</duration></backup>\n`;
   let pos=mm.S;const beat=snap(4/m.bt);
   const rest=(a,b)=>{if(b<=a)return;
    if(a===mm.S&&b===mm.E&&vi===0){o+=`   <note><rest measure="yes"/><duration>${b-a}</duration><voice>${vi+1}</voice></note>\n`;return}
    if(vi>0)return void(o+=`   <forward><duration>${b-a}</duration><voice>${vi+1}</voice></forward>\n`);
    for(const pc of pieces(b-a,a-mm.S,beat))o+=`   <note><rest/><duration>${pc[0]}</duration><voice>${vi+1}</voice>${typ(pc)}</note>\n`};
   v.cs.forEach((c,ci)=>{
    if(c.E<=mm.S||c.S>=mm.E)return;
    const a=Math.max(c.S,mm.S),b=Math.min(c.E,mm.E);
    rest(pos,a);
    const pv=v.cs[ci-1],nx=v.cs[ci+1],pvA=pv&&pv.E===c.S?arSet(pv.ns[0]):new Set(),nxA=nx&&nx.S===c.E?arSet(nx.ns[0]):new Set();
    if(vi===0&&c.S>=mm.S){const now=new Set();for(const n of c.ns)for(const k of arSet(n))if(XA_DIR.includes(k))now.add(k);
     o+=techWords(tech,now);tech=now}
    const pcs=pieces(b-a,a-mm.S,beat);let x=a;
    pcs.forEach((pc,k)=>{
     const first=x===c.S,last=x+pc[0]===c.E;
     c.ns.forEach((n,j)=>{
      const sp=n.wr,alt=sp.alt,oc=sp.oc,A=arSet(n);
      const ties=[],tied=[],no=[],tec=[],art=[],orn=[];let head='',play='';
      if(!first){ties.push('<tie type="stop"/>');tied.push('<tied type="stop"/>')}
      if(!last||n.tieS){ties.push('<tie type="start"/>');tied.push('<tied type="start"/>')}
      if(first){
       if(n.bow==='down')tec.push('<down-bow/>');if(n.bow==='up')tec.push('<up-bow/>');
       if(n.thumb)tec.push('<thumb-position/>');
       if(n.fing!=null&&n.fing!=='T')tec.push(`<fingering>${X(n.fing)}</fingering>`);
       if(n.str)tec.push(`<string>${n.str}</string>`);
       if(j===0&&n.slS)no.push('<slur type="start" number="1"/>');
       /* the note slides on to the next one; the previous note slid to this one */
       if(j===0&&(pvA.has('gliss')))no.push('<glissando type="stop" number="1"/>');
       if(j===0&&(pvA.has('slide')))no.push('<slide type="stop" number="1"/>');
       if(A.has('gliss'))no.push('<glissando type="start" number="1" line-type="wavy"/>');
       if(A.has('slide'))no.push('<slide type="start" number="1"/>');
       for(const[key,el]of Object.entries(XA_TEC))if(A.has(key))tec.push(`<${el}/>`);
       if(A.has('ho'))tec.push('<hammer-on type="stop" number="1"/>');if(A.has('po'))tec.push('<pull-off type="stop" number="1"/>');
       if(A.has('bend')||A.has('bendr')||A.has('prebend'))tec.push(`<bend><bend-alter>${n.bnd||1}</bend-alter>${A.has('prebend')?'<pre-bend/>':A.has('bendr')?'<release/>':''}</bend>`);
       const seen=new Set();for(const key of A){const el=XA_ART[key];if(el&&!seen.has(el)){seen.add(el);art.push(`<${el}${el==='strong-accent'?' type="up"':''}/>`)}}
       for(const[key,el]of Object.entries(XA_ORN))if(A.has(key))orn.push(`<${el}/>`);
       if(n.trn>1){const kk=Math.max(1,Math.min(2,Math.round(1+Math.log2(.5*n.trn/Math.max(1e-6,n.qd)))));orn.push(`<tremolo type="single">${kk}</tremolo>`)}
       else if(A.has('trem'))orn.push('<tremolo type="single">3</tremolo>');
       if(A.has('dead'))head='<notehead>x</notehead>';
       if(A.has('cup'))play='<play><mute>cup</mute></play>'}
      if(last&&j===0&&n.slE)no.push('<slur type="stop" number="1"/>');
      if(last&&(nxA.has('ho')))tec.push('<hammer-on type="start" number="1">H</hammer-on>');
      if(last&&(nxA.has('po')))tec.push('<pull-off type="start" number="1">P</pull-off>');
      const nt=tied.concat(no,orn.length?[`<ornaments>${orn.join('')}</ornaments>`]:[],tec.length?[`<technical>${tec.join('')}</technical>`]:[],art.length?[`<articulations>${art.join('')}</articulations>`]:[]);
      const acc=first?accOf.get(n)||'':'',dy=first&&n.vel>0?` dynamics="${(n.vel/.9).toFixed(2)}"`:'';
      o+=`   <note${dy}>${j?'<chord/>':''}<pitch><step>${sp.step}</step>${alt?`<alter>${alt}</alter>`:''}<octave>${oc}</octave></pitch><duration>${pc[0]}</duration>${ties.join('')}<voice>${vi+1}</voice>${typ(pc,acc)}${head}${nt.length?`<notations>${nt.join('')}</notations>`:''}${play}</note>\n`;
     });
     x+=pc[0];
    });
    pos=b;
   });
   rest(pos,mm.E);
  });
  o+=`  </measure>\n`;
 });
 return o+` </part>\n`;
}
/*@@END-XMLFIX@@*/
function typ(pc,acc){if(!pc[1])return acc||'';return`<type>${pc[1]}</type>${'<dot/>'.repeat(pc[2])}${acc||''}${pc[3]?'<time-modification><actual-notes>3</actual-notes><normal-notes>2</normal-notes></time-modification>':''}`}
const chanOf=i=>{const c=i%15;return c>=9?c+1:c};
/* ---------- Standard MIDI file (format 1, 480 ticks per quarter) ---------- */
const VEL={pppp:20,ppp:28,pp:40,p:55,mp:68,mf:80,f:96,ff:110,fff:120,ffff:126};
function midi(B){
 const P=480,trk=[];
 const vlq=n=>{n=Math.max(0,Math.round(n));const b=[n&127];while(n>>=7)b.unshift((n&127)|128);return b};
 const txt=s=>[...new TextEncoder().encode(String(s||''))].slice(0,120);
 const mk=evs=>{evs.sort((a,b)=>a.t-b.t||a.o-b.o);const out=[];let last=0;for(const e of evs){out.push(...vlq(e.t-last),...e.b);last=e.t}out.push(...vlq(0),0xFF,0x2F,0);
  return[0x4D,0x54,0x72,0x6B,(out.length>>>24)&255,(out.length>>16)&255,(out.length>>8)&255,out.length&255,...out]};
 const tk=q=>Math.round(q*P);
 const t0=[];const nm=txt(B.title);if(nm.length)t0.push({t:0,o:0,b:[0xFF,0x03,...vlq(nm.length),...nm]});
 let pv=null;for(const m of B.measures){const t=tk(m.q);
  if(!pv||pv.beats!==m.beats||pv.bt!==m.bt)t0.push({t,o:1,b:[0xFF,0x58,4,m.beats,Math.round(Math.log2(m.bt)),24,8]});
  if(!pv||pv.fifths!==m.fifths)t0.push({t,o:1,b:[0xFF,0x59,2,(Math.max(-7,Math.min(7,m.fifths||0))+256)&255,0]});pv=m}
 for(const x of (B.tempos||[{q:0,bpm:100}])){const us=Math.round(6e7/x.bpm);t0.push({t:tk(x.q),o:2,b:[0xFF,0x51,3,(us>>16)&255,(us>>8)&255,us&255]})}
 trk.push(mk(t0));
 B.parts.forEach((p,i)=>{const ch=chanOf(i),ev=[],nmp=txt(p.name);
  if(nmp.length)ev.push({t:0,o:0,b:[0xFF,0x03,...vlq(nmp.length),...nmp]});
  ev.push({t:0,o:1,b:[0xC0|ch,(p.program||0)&127]});
  const dy=(p.dyn||[]).filter(d=>d.k==='dyn'&&VEL[d.v]).sort((a,b)=>a.q-b.q);
  const vel=q=>{let v=80;for(const d of dy){if(d.q<=q+1e-6)v=VEL[d.v];else break}return v};
  for(const n of p.notes){if(n.m<0||n.m>127)continue;const a=tk(n.q),b=Math.max(a+1,tk(n.q+n.qd));
   ev.push({t:a,o:3,b:[0x90|ch,n.m,vel(n.q)]});ev.push({t:b,o:2,b:[0x80|ch,n.m,0]})}
  trk.push(mk(ev))});
 const h=[0x4D,0x54,0x68,0x64,0,0,0,6,0,1,(trk.length>>8)&255,trk.length&255,(P>>8)&255,P&255];
 const all=new Uint8Array(h.length+trk.reduce((a,t)=>a+t.length,0));let k=0;all.set(h,k);k+=h.length;for(const t of trk){all.set(t,k);k+=t.length}
 return all;
}
/* ---------- repeats: plays through repeat signs and 1st/2nd endings (D.C., D.S. and codas are not followed) ---------- */
function order(M){
 let cur=null;const ends=M.map(m=>{if(m.endS)cur=m.endS;const e=cur;if(m.endE)cur=null;return e});
 const out=[];let i=0,start=0,pass=1,jumped=false,guard=0;
 while(i<M.length&&guard++<20000&&out.length<4000){
  const m=M[i];
  if(m.fwd&&!jumped){start=i;pass=1}
  jumped=false;
  if(ends[i]&&!ends[i].includes(pass)){i++;continue}
  out.push(i);
  if(m.bwd){if(pass<m.bwd){pass++;i=start;jumped=true;continue}pass=1;start=i+1}
  else if(ends[i]&&(i+1>=M.length||!ends[i+1])){pass=1;start=i+1}
  i++;
 }
 return out;
}
function expand(s){
 const M=s.measures;if(!M||!M.some(m=>m.fwd||m.bwd||m.endS))return null;
 const ord=order(M);if(ord.length===M.length&&ord.every((x,i)=>x===i))return null;
 const hasS=M.every(m=>m.s!=null&&m.s1!=null);
 const idx=q=>{let lo=0,hi=M.length-1;while(lo<hi){const md=(lo+hi+1)>>1;if(M[md].q<=q+1e-6)lo=md;else hi=md-1}return lo};
 const nm=[],place=[];let Q=0,T=0;
 for(const i of ord){const m=M[i];nm.push({q:Q,len:m.len,beats:m.beats,bt:m.bt,fifths:m.fifths,s:T,s1:T+(hasS?m.s1-m.s:0)});place.push({i,Q,T});Q+=m.len;T+=hasS?m.s1-m.s:0}
 const byM=new Map();place.forEach(p=>{if(!byM.has(p.i))byM.set(p.i,[]);byM.get(p.i).push(p)});
 const parts=s.parts.map(p=>{
  const notes=[];for(const n of p.notes){const i=idx(n.q),m=M[i];for(const pl of byM.get(i)||[])notes.push(Object.assign({},n,{q:pl.Q+(n.q-m.q),t:pl.T+(n.t-(hasS?m.s:0))}))}
  const dyn=[];for(const d of p.dyn||[]){const i=idx(d.q),m=M[i];for(const pl of byM.get(i)||[]){const x=Object.assign({},d,{q:pl.Q+(d.q-m.q)});if(d.q1!=null)x.q1=x.q+(d.q1-d.q);dyn.push(x)}}
  notes.sort((a,b)=>a.q-b.q||a.m-b.m);
  return Object.assign({},p,{notes,dyn});
 });
 return Object.assign({},s,{parts,measures:nm,expanded:{from:M.length,to:nm.length}});
}
/* ---------- timewise MusicXML to partwise ---------- */
function toPartwise(doc){
 const root=doc.documentElement,out=doc.implementation.createDocument(null,'score-partwise',null),pw=out.documentElement;
 for(const a of root.attributes)pw.setAttribute(a.name,a.value);
 const parts=new Map();
 for(const c of [...root.children]){
  if(c.nodeName!=='measure'){pw.appendChild(out.importNode(c,true));continue}
  for(const p of c.children){if(p.nodeName!=='part')continue;const id=p.getAttribute('id');
   if(!parts.has(id)){const e=out.createElement('part');e.setAttribute('id',id);parts.set(id,e)}
   const m=out.createElement('measure');for(const a of c.attributes)m.setAttribute(a.name,a.value);
   for(const k of p.childNodes)m.appendChild(out.importNode(k,true));parts.get(id).appendChild(m)}
 }
 for(const e of parts.values())pw.appendChild(e);
 return new XMLSerializer().serializeToString(out);
}
/* ---------- zip (stored, no compression): a compressed-MusicXML container (.mxl layout) or a plain bundle ---------- */
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=u=>{let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=CRC[(c^u[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
function zip(files){
 const enc=new TextEncoder(),parts=[],cen=[];let off=0;
 const d=new Date(),dt=((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate(),tm=(d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1);
 for(const f of files){
  const name=enc.encode(f.name),data=typeof f.data==='string'?enc.encode(f.data):f.data,crc=crc32(data);
  const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x800,true);h.setUint16(8,0,true);h.setUint16(10,tm,true);h.setUint16(12,dt,true);
  h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,name.length,true);h.setUint16(28,0,true);
  parts.push(new Uint8Array(h.buffer),name,data);
  const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x800,true);c.setUint16(10,0,true);c.setUint16(12,tm,true);c.setUint16(14,dt,true);
  c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,name.length,true);c.setUint32(42,off,true);
  cen.push(new Uint8Array(c.buffer),name);off+=30+name.length+data.length;
 }
 const cl=cen.reduce((a,x)=>a+x.length,0),e=new DataView(new ArrayBuffer(22));
 e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cl,true);e.setUint32(16,off,true);
 const all=parts.concat(cen,[new Uint8Array(e.buffer)]),out=new Uint8Array(all.reduce((a,x)=>a+x.length,0));let k=0;for(const x of all){out.set(x,k);k+=x.length}
 return out;
}
function mxl(name,xmlText){return zip([{name:'mimetype',data:'application/vnd.recordare.musicxml'},
 {name:'META-INF/container.xml',data:`<?xml version="1.0" encoding="UTF-8"?>\n<container><rootfiles><rootfile full-path="${X(name)}" media-type="application/vnd.recordare.musicxml+xml"/></rootfiles></container>\n`},{name,data:xmlText}])}
return{xml,midi,expand,order,tempos,toPartwise,pieces,spell,transposeOf,zip,mxl,crc32};
})();

/* ---- Music files panel (window.SCFiles). Uses the page's own parsers (parseMidi, parseXml, unzipMxl), setSong and
   the current piece (song, events, sol, bows, bowPlan, inst). Files stay on this device: the list of opened files is kept
   in this browser (IndexedDB "sc-files"), and saved files go to the device's downloads. Nothing is uploaded. ---- */
const F$=id=>document.getElementById(id);
const FST=(()=>{const d={rep:true,keep:true,scope:'part'};try{return Object.assign(d,JSON.parse(localStorage.getItem('sc-files')||'{}'))}catch(_){return d}})();
const fSave=()=>{try{localStorage.setItem('sc-files',JSON.stringify(FST))}catch(_){}};
const FS={cur:null,status:''};
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeName=s=>String(s||'piece').replace(/[^\w\- ]+/g,'').trim().slice(0,60).replace(/ +/g,'-')||'piece';
/* -- this device's list of opened files -- */
const LIB={db:null,
 open(){if(!this.db)this.db=new Promise((res,rej)=>{if(!window.indexedDB)return rej(new Error('none'));const r=indexedDB.open('sc-files',1);
  r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('files'))r.result.createObjectStore('files',{keyPath:'id'})};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});return this.db},
 async req(mode,fn){const db=await this.open();return new Promise((res,rej)=>{const t=db.transaction('files',mode),r=fn(t.objectStore('files'));let v;if(r)r.onsuccess=()=>{v=r.result};t.oncomplete=()=>res(v);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})},
 all(){return this.req('readonly',s=>s.getAll()).then(a=>(a||[]).sort((x,y)=>y.last-x.last))},
 get(id){return this.req('readonly',s=>s.get(id))},
 put(x){return this.req('readwrite',s=>s.put(x))},
 del(id){return this.req('readwrite',s=>s.delete(id))},
 clear(){return this.req('readwrite',s=>s.clear())}};
async function keep(name,buf){
 if(!FST.keep||buf.byteLength>8e6)return;
 const id=name+'|'+buf.byteLength,old=await LIB.get(id).catch(()=>null);
 await LIB.put({id,name,size:buf.byteLength,added:old?old.added:Date.now(),last:Date.now(),bytes:buf.slice(0)});
 const all=await LIB.all();for(const x of all.slice(30))await LIB.del(x.id);
}
/* -- reading a file -- */
async function parseBuf(buf,name){
 const nm=name.toLowerCase(),h=new Uint8Array(buf,0,Math.min(4,buf.byteLength)),hs=h.join();
 if(/\.(mscz|mscx|sib|mus|musx|gp\d?|gpx|ptb|dorico|pdf|ly|abc|nwc|sng)$/.test(nm))throw new Error('That file type can’t be read here. Export it from your notation app as MusicXML (.musicxml or .mxl) or MIDI (.mid).');
 if(hs==='77,84,104,100'||hs==='82,73,70,70'||/\.(mid|midi|kar|smf)$/.test(nm))return parseMidi(buf);
 let text;
 if(hs.startsWith('80,75'))text=await unzipMxl(buf);
 else{const enc=h[0]===255&&h[1]===254?'utf-16le':h[0]===254&&h[1]===255?'utf-16be':'utf-8';text=new TextDecoder(enc).decode(buf)}
 if(/<score-timewise[\s>]/.test(text.slice(0,6000))){const d=new DOMParser().parseFromString(text,'application/xml');
  if(!d.getElementsByTagName('parsererror').length){text=SCFX.toPartwise(d);IMPW.flag('timewise')}}
 return parseXml(text);
}
const ranges=()=>{const lo=Math.min(...inst.open),hi=Math.max(...inst.open)+(inst.maxOff||24);return{lo,hi}};
async function openFile(file,o={}){
 try{PATH.step=null}catch(_){}
 if(!file)return;
 msg('Reading '+file.name+'…');IMPW.reset();
 try{
  const buf=await file.arrayBuffer(),s=await parseBuf(buf,file.name);
  if(!s.title)s.title=file.name.replace(/\.[^.]+$/,'');
  let s2=s;const hasRep=(s.measures||[]).some(m=>m.fwd||m.bwd||m.endS);
  if(hasRep&&FST.rep){const x=SCFX.expand(s);if(x)s2=x}else if(hasRep)IMPW.flag('repkept');
  FS.cur={name:file.name,size:buf.byteLength,notes:Object.assign({},IMPW.l),expanded:s2.expanded||null,title:s2.title,auto:null};
  setSong(s2);FS.cur.auto=+F$('part').value||0;
  if(!o.fromLib)keep(file.name,buf).catch(()=>{});
  if(s2.parts.length>1||Object.keys(FS.cur.notes).length||s2.expanded)open('opened');
 }catch(err){FS.cur=null;msg((err&&err.message)||'Couldn’t read that file.',1)}
}
/* -- what the coach couldn't show -- */
function noteList(c){
 const n=c.notes,L=[],pl=(k,one,many)=>n[k]>1?many.replace('#',n[k]):one;
 if(c.expanded)L.push(`Repeats and 1st and 2nd endings are written out, so the ${c.expanded.from} bars in the file play as ${c.expanded.to} bars in order.`);
 if(n.repkept)L.push('This file has repeat signs. Writing out repeats is turned off below, so each repeated section plays once.');
 if(n.jump)L.push('D.C., D.S., Fine and coda signs aren’t followed. The music plays straight through them, so play the return yourself.');
 if(n.grace)L.push(pl('grace','1 grace note is left out, so the main notes keep their timing.','# grace notes are left out, so the main notes keep their timing.'));
 if(n.cue)L.push(pl('cue','1 cue note is left out.','# cue notes are left out.'));
 if(n.unpitched)L.push(pl('unpitched','1 percussion note is left out.','# percussion notes are left out.'));
 if(n.drums)L.push(pl('drums','1 drum note (MIDI channel 10) is left out.','# drum notes (MIDI channel 10) are left out.'));
 if(n.bend)L.push('Pitch bends are ignored, so bent notes play at their written pitch.');
 if(n.staves)L.push('A part written on two staves, like piano, is shown as one line of music.');
 if(n.marks)L.push('Articulations and ornaments (staccato, accents, trills, fermatas) aren’t shown. Slurs, ties, dynamics and bow marks are.');
 if(n.harmonic)L.push('Harmonics are shown and fingered as ordinary stopped notes.');
 if(n.harmony)L.push('Chord symbols aren’t shown.');
 if(n.lyrics)L.push('Lyrics aren’t shown.');
 if(n.timewise)L.push('This file uses the timewise MusicXML layout, so it was rearranged to read it.');
 return L;
}
function partRows(){
 const {lo,hi}=ranges(),cur=+F$('part').value||0;
 return song.parts.map((p,i)=>{const ms=p.notes.map(n=>n.m),mn=Math.min(...ms),mx=Math.max(...ms);
  let fit=mn>=lo&&mx<=hi?'fits the '+inst.name.toLowerCase():mx-mn>hi-lo?'wider than the '+inst.name.toLowerCase()+', so some notes move by an octave':'needs moving by an octave';
  return`<label class="flrow"><input type="radio" name="flpart" value="${i}"${i===cur?' checked':''}> <span><b>${E(p.name)}</b> · ${p.notes.length} notes · ${E(fit)}${FS.cur&&i===FS.cur.auto?' · suggested':''}</span></label>`}).join('');
}
/* -- saving -- */
const GMP={violin:40,viola:41,cello:42,bass:43,sax:65,altosax:65,alto:65,trumpet:56,electric:27};
function progOf(id){
 if(id==='guitar'){let t='steel';try{t=effTone()}catch(_){}return{nylon:24,steel:25,electric:27,drive:29}[t]??25}
 if(GMP[id]!=null)return GMP[id];if(/sax/.test(id))return 65;if(/trump/.test(id))return 56;if(/elec/.test(id))return 29;return 0;
}
function guessInst(name){const n=String(name||'');return /viola/i.test(n)?'viola':/violin|vln|vn\b/i.test(n)?'violin':/cello|violoncell/i.test(n)?'cello':/contrabass|double bass|kontrabass/i.test(n)?'bass':
 /guitar|gtr/i.test(n)?'guitar':/sax/i.test(n)?'sax':/trumpet|tpt/i.test(n)?'trumpet':''}
function bundle(scope){
 const mk=n=>{const o={};for(const k of['stac','ar','vel','bnd','trn'])if(n&&n[k]!=null)o[k]=n[k];return o}; /* XMLFIX: marks to save */
 const title=song.title&&song.title!=='Demo'?song.title:((song.parts[+F$('part').value||0]||{}).name||'Strings Coach piece');
 const tempos=SCFX.tempos(song.parts);
 if(scope==='all')return{title,measures:song.measures,tempos,parts:song.parts.map(p=>{const id=guessInst(p.name);
  return{name:p.name,inst:id,program:progOf(id),w:0,dyn:p.dyn,notes:p.notes.map(n=>({q:n.q,qd:n.qd,m:n.m,step:n.step,alt:n.alt,bow:n.bow,slS:n.sl,slE:n.sle,...mk(n)}))}})};
 const p=song.parts[+F$('part').value||0]||{},strung=!inst.wind&&!!(inst.str&&inst.str.length&&inst.open),notes=[];
 events.forEach((e,i)=>{
  const c=sol[i],ms=c&&c.ms?c.ms:[...new Set(e.ms)],bp=bowPlan&&bowPlan[i],grp=bp&&bp.ix;
  const bow=inst.bowed&&bows[i]&&(!grp||grp[0]===i)?bows[i]:null;
  const slS=inst.bowed?!!(grp&&grp.length>1&&grp[0]===i):e.ns.some(n=>n.sl),slE=inst.bowed?!!(grp&&grp.length>1&&grp[grp.length-1]===i):e.ns.some(n=>n.sle);
  ms.forEach(m=>{const n=e.ns.find(x=>x.m===m)||Object.assign({m,q:e.q,qd:e.qd},spell(m,keyAt(song.measures,e.q)));
   const k=c&&c.ms?c.ms.indexOf(m):-1,f=strung&&k>=0&&c.fs?c.fs[k]:null;
   notes.push({q:n.q!=null?n.q:e.q,qd:n.qd||e.qd,m,step:n.step,alt:n.alt,fing:f==null||f===''?null:String(f),thumb:f==='T',str:strung&&k>=0&&c.ss?c.ss[k]+1:null,bow,slS,slE,...mk(e.ns.find(x=>x.m===m)||e.ns[0])})})});
 const w=inst.wshift&&inst.wshift%12?inst.wshift:0;
 return{title,measures:song.measures,tempos,note:strung?'Fingering, string numbers and bowing suggested by Strings Coach':'',
  parts:[{name:inst.name+(p.name&&!/^(Track|Part) \d+$/.test(p.name)&&p.name!==inst.name?' · '+p.name:''),inst:inst.id,program:progOf(inst.id),w,dyn:p.dyn,notes}]};
}
async function saveOut(name,data,ext){
 /* Inside Claude, pages may only save some file types, so the file comes inside a .zip; elsewhere it downloads as it is */
 let dl=null;try{if(window.claude&&window.claude.use)dl=await window.claude.use('downloads')}catch(_){}
 if(dl){
  const zipped=ext==='musicxml'?SCFX.mxl(name+'.musicxml',data):SCFX.zip([{name:name+'.'+ext,data}]);
  try{await dl.save({filename:name+'.zip',data:zipped});return{ok:true,zip:true,file:name+'.zip'}}
  catch(e){return{ok:false,code:e&&e.code||'error'}}
 }
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:ext==='mid'?'audio/midi':'application/vnd.recordare.musicxml+xml'}));a.download=name+'.'+ext;
 document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);return{ok:true,file:name+'.'+ext};
}
async function save(fmt,scope){
 if(!song||!events||!events.length){FS.status='Open or choose a piece first.';draw();return null}
 scope=scope||(FST.scope==='all'&&song.parts.length>1?'all':'part');
 const B=bundle(scope),name=safeName(B.title)+(scope==='part'?'-'+safeName(inst.name):'');
 const data=fmt==='midi'?SCFX.midi(B):SCFX.xml(B),r=await saveOut(name,data,fmt==='midi'?'mid':'musicxml');
 FS.status=r.ok?(r.zip?`Saved ${r.file}. Open the zip to get the ${fmt==='midi'?'MIDI':'MusicXML'} file inside${fmt==='midi'?'':', or rename the .zip to .mxl and open it in MuseScore'}.`:`Saved ${r.file}.`)
  :r.code==='declined'?'Not saved.':`This file couldn’t be saved here (${r.code}).`;
 draw();return{data,res:r};
}
/* -- panel -- */
document.head.insertAdjacentHTML('beforeend',`<style>
#flpanel{max-width:760px}#flpanel h3{margin:18px 0 6px;font-size:16px}#flpanel .flrow{display:flex;gap:8px;align-items:flex-start;padding:6px 0;line-height:1.4}
#flpanel .flrow input{margin-top:3px}#flpanel ul.fln{margin:6px 0;padding-left:20px;line-height:1.45}#flpanel .flbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}
#flpanel .flbar button{width:auto;min-height:40px;padding:0 14px}#flpanel .fllib{list-style:none;margin:6px 0;padding:0}#flpanel .fllib li{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;padding:6px 0;border-bottom:1px solid var(--line)}
#flpanel .fllib li span{flex:1 1 220px;min-width:0;overflow-wrap:anywhere}#flpanel .fllib button{width:auto;min-height:34px;padding:0 10px}#flpanel .flst{min-height:1.4em;font-weight:600}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<aside class="cpanel" id="flpanel" hidden aria-label="Music files"><div class="cphead"><h2 style="margin:0;font-size:18px">Music files</h2><button type="button" id="flX" aria-label="Close music files">✕</button></div><div class="cpin" id="flbody"></div></aside>`);
const fmtSize=b=>b>1e6?(b/1e6).toFixed(1)+' MB':Math.max(1,Math.round(b/1e3))+' KB';
const fmtDay=t=>{try{return new Date(t).toLocaleDateString(undefined,{day:'numeric',month:'short'})}catch(_){return''}};
let libCache=null;
async function draw(){
 const P=F$('flpanel');if(!P||P.hidden)return;const B=F$('flbody'),y=P.scrollTop;
 const c=FS.cur&&song&&song.title===FS.cur.title?FS.cur:null,pc=song?song.parts.length:0,bowed=inst.bowed,strung=!!(inst.str&&inst.str.length);
 let h='';
 if(c){const L=noteList(c);
  h+=`<p class="eyebrow">Opened</p><h3 style="margin-top:4px">${E(c.name)}</h3>`;
  if(pc>1)h+=`<p>This file has ${pc} parts. Choose the one you’ll play on ${E(inst.name.toLowerCase())}:</p><div id="flparts">${partRows()}</div><div class="flbar"><button type="button" class="primary" data-fl="usepart">Practise this part</button></div>`;
  h+=L.length?`<p><b>What’s different from the file</b></p><ul class="fln">${L.map(x=>`<li>${E(x)}</li>`).join('')}</ul>`:`<p>Everything the coach uses from this file was read.</p>`;
 }
 h+=`<h3>Save this piece</h3>`;
 if(song&&events.length){
  h+=`<p class="small">${E(song.title&&song.title!=='Demo'?song.title:'This piece')} on ${E(inst.name.toLowerCase())}.</p>`;
  if(pc>1)h+=`<label class="flrow"><input type="radio" name="flscope" value="part"${FST.scope!=='all'?' checked':''}> <span>This part as you’re practising it${strung?', with the coach’s fingering, string numbers'+(bowed?' and bowing':''):''}</span></label>
   <label class="flrow"><input type="radio" name="flscope" value="all"${FST.scope==='all'?' checked':''}> <span>Every part in the file, as opened (no fingering)</span></label>`;
  else if(strung)h+=`<p class="small">Saves the notes as you’re practising them, with the coach’s fingering, string numbers${bowed?' and bowing':''}.</p>`;
  h+=`<div class="flbar"><button type="button" class="primary" data-fl="savexml">Save as MusicXML</button><button type="button" data-fl="savemidi">Save as MIDI</button></div>
  <p class="small">MusicXML keeps the notes, rhythm, key, time, tempo, dynamics${strung?', fingering':''} and slurs, and opens in MuseScore, Noteflight, Sibelius, Finale and Dorico. MIDI keeps the notes, tempo and dynamics only. Inside Claude the file comes in a .zip. Files are saved to this device and never uploaded.</p>`;
 }else h+=`<p class="small">Open or choose a piece first.</p>`;
 h+=`<p class="flst" role="status" aria-live="polite">${E(FS.status)}</p>`;
 h+=`<h3>Open a file</h3><div class="flbar"><button type="button" data-fl="pick">Open a MusicXML or MIDI file…</button></div>
  <p class="small">MusicXML (.musicxml, .xml, .mxl) and MIDI (.mid) from MuseScore, Noteflight, Sibelius, Finale, Dorico or GarageBand. You can also drop a file on the instrument.</p>
  <label class="chk"><input type="checkbox" data-fo="rep"${FST.rep?' checked':''}> Write out repeats and 1st and 2nd endings</label>
  <label class="chk"><input type="checkbox" data-fo="keep"${FST.keep?' checked':''}> Keep files I open in the list below</label>`;
 h+=`<h3>On this device</h3>`;
 const lib=libCache||[];
 h+=lib.length?`<ul class="fllib">${lib.map(x=>`<li><span><b>${E(x.name)}</b> · ${fmtSize(x.size)} · opened ${E(fmtDay(x.last))}</span><button type="button" data-flo="${E(x.id)}">Open</button><button type="button" data-fld="${E(x.id)}" aria-label="Remove ${E(x.name)} from this list">Remove</button></li>`).join('')}</ul>
  <div class="flbar"><button type="button" data-fl="clear">Remove all</button></div><p class="small">This list is kept in this browser only, so it isn’t shared with other devices or people.</p>`
  :`<p class="small">${FST.keep?'Files you open appear here, so they’re one tap away next time. They stay in this browser only.':'Keeping files is turned off.'}</p>`;
 B.innerHTML=h;P.scrollTop=y;
}
async function refreshLib(){libCache=await LIB.all().catch(()=>[]);draw()}
let back=null;
function open(tab){const P=F$('flpanel');if(P.hidden){back=document.activeElement;try{if(!F$('side').hidden)menuOpen(false)}catch(_){}try{if(!drawer.hidden)setDrawer(false)}catch(_){}}
 if(tab!=='opened')FS.status='';P.hidden=false;draw();refreshLib();F$('flX').focus()}
function close(){F$('flpanel').hidden=true;try{back&&back.focus&&back.focus()}catch(_){}}
F$('flX').addEventListener('click',close);
addEventListener('keydown',e=>{if(e.key==='Escape'&&!F$('flpanel').hidden){e.stopPropagation();close()}});
F$('flpanel').addEventListener('change',e=>{const t=e.target;
 if(t.name==='flscope'){FST.scope=t.value;fSave()}
 if(t.dataset.fo){FST[t.dataset.fo]=t.checked;fSave();draw()}});
F$('flpanel').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.fl==='usepart'){const r=F$('flpanel').querySelector('input[name=flpart]:checked');if(r){F$('part').value=r.value;F$('part').dispatchEvent(new Event('change',{bubbles:true}))}close();return}
 if(d.fl==='savexml')return void save('xml');
 if(d.fl==='savemidi')return void save('midi');
 if(d.fl==='pick'){close();F$('file').click();return}
 if(d.fl==='clear'){await LIB.clear().catch(()=>{});refreshLib();return}
 if(d.fld){await LIB.del(d.fld).catch(()=>{});refreshLib();return}
 if(d.flo){const x=await LIB.get(d.flo).catch(()=>null);if(!x){refreshLib();return}x.last=Date.now();LIB.put(x).catch(()=>{});close();
  await openFile({name:x.name,arrayBuffer:async()=>x.bytes.slice(0)},{fromLib:true});return}
});
/* the page's own file input and drop target now come here */
loadFile=openFile;
/* entry in the Open drawer, beside the existing button */
(()=>{const o=document.querySelector('.drawer .ofile');if(!o)return;const b=document.createElement('button');b.type='button';b.className='btn';b.dataset.files='files';b.textContent='Save, recent files…';
 const lab=o.querySelector('label.btn');(lab&&lab.nextSibling?o.insertBefore(b,lab.nextSibling):o.appendChild(b))})();
document.addEventListener('click',e=>{const b=e.target.closest('[data-files]');if(b){e.preventDefault();open(b.dataset.files)}});
/* Ctrl/Cmd+S opens Save, Ctrl/Cmd+O opens a file, as in notation apps */
addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||e.altKey||e.shiftKey)return;const k=e.key.toLowerCase();
 if(k==='s'){e.preventDefault();open('save')}else if(k==='o'){e.preventDefault();F$('file').click()}});
/* File menu entries (the menu block owns the menus; see strings-coach-ui/README.md) */
(window.SCMenuQueue=window.SCMenuQueue||[]).push(
 ['add',{menu:'File',id:'file-import',label:'Open a MusicXML or MIDI file…',run:()=>F$('file').click(),group:'Import and save',order:10,shortcut:'Ctrl O',keywords:'import open midi musicxml xml mxl file'}],
 ['add',{menu:'File',id:'file-recent',label:'Recent files on this device…',run:()=>open('files'),group:'Import and save',order:12,keywords:'recent library my files opened'}],
 ['add',{menu:'File',id:'file-save-musicxml',label:'Save as MusicXML…',run:()=>{open('save');save('xml')},group:'Import and save',order:20,shortcut:'Ctrl S',keywords:'export save musicxml musescore noteflight sibelius'}],
 ['add',{menu:'File',id:'file-save-midi',label:'Save as MIDI…',run:()=>{open('save');save('midi')},group:'Import and save',order:22,keywords:'export save midi garageband'}],
 ['add',{menu:'File',id:'file-panel',label:'Music files: parts, repeats and saving…',run:()=>open('save'),group:'Import and save',order:30,keywords:'part track repeats endings'}]);
window.SCFiles={open,close,save,openFile,list:()=>LIB.all(),bundle,_t:{FS,FST,LIB,SCFX,noteList,draw}};

})();

