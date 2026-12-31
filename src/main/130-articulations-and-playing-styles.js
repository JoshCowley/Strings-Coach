/* ---------- Articulations and playing styles (sound sets, Dec 2026) ----------
   Playback picks each note's sound from the notation: slurs (legato, hammer-ons and pull-offs), staccato, spiccato,
   martelé, portato, accents, tenuto, dynamics and hairpins, pizzicato, tremolo, harmonics, sul ponticello, sul tasto,
   con sordino, col legno, glissando and slides, trills and mordents, guitar bends, palm muting, dead notes and let ring,
   wind scoops, falls, doits, growl, flutter tongue and mutes.
   Extra recordings: VSCO 2 Community Edition by Versilian Studios (Sam Gossner, Simon Dalzell), CC0 public domain,
   http://vis.versilstudios.net/vsco-community.html — sustained viola (section, main viola set since Jan 2027); pizzicato, spiccato and tremolo for violin, viola (section),
   cello (section) and double bass; trumpet staccato and straight mute. Prepared like the main set (source in
   strings-coach-artic/): tuning measured, levels matched, tremolo and mute loops crossfaded. They load only when a piece
   needs them. Everything else is shaped from the main recordings or synthesised.
   Notes carry marks in n.ar (a list of words, below); n.stac, n.sl/n.sle and part dynamics are read as before. */
const ART_SM={
'violin-pizz':[['G3',-8.1],['A3',-1.3],['C4',-10.7],['E4',-9.0],['G4',-8.8],['A4',-2.4],['C5',-10.6],['E5',6.7],['G5',3.4],['A5',-7.5],['A6',-22.8]],
 'violin-spic':[['G3',1.1],['A3',-0.6],['C4',3.8],['E4',-0.1],['G4',1.1],['A4',0.2],['C5',2.5],['E5',-2.6],['G5',0.4],['A5',3.6],['C6',0.3],['E6',0.7],['G6',0.9],['A6',-2.1],['C7',0.9]],
 'violin-trem':[['G3',-5.3,0.01,1.1964,3.1],['A3',-3.4,0.01,1.4399,3.1],['C4',-2.2,0.02,1.2766,3.1],['E4',-0.6,0.03,1.5189,3.1],['G4',0.0,0.03,1.5755,3.1],['A4',-0.1,0.02,1.6125,3.1],['C5',0.5,0.02,1.3219,3.1],['E5',0.6,0.04,1.1514,3.1],['G5',0.1,0.02,1.3168,3.1],['A5',1.6,0.02,1.6173,3.1],['C6',1.5,0.01,1.0864,3.1],['E6',2.1,0.03,1.5472,3.1],['G6',3.8,0.03,1.3295,3.1],['C7',-0.2,0.02,1.5882,3.1]],
 'viola-pizz':[['C3',2.2],['E3',5.7],['G3',13.2],['B3',7.3],['D4',-2.5],['F4',4.5],['A4',-8.3],['C5',4.0],['E5',1.5],['G5',11.0],['B5',-8.1]],
 'viola-spic':[['C3',10.5],['E3',-8.3],['G3',8.6],['B3',-2.6],['D4',1.4],['F4',2.4],['A4',-1.4],['C5',-3.0],['E5',0.7],['G5',1.2],['B5',0.9],['D6',-2.7]],
 'viola-trem':[['C3',-4.3,0.05,1.6917,3.1],['E3',0.2,0.14,1.4318,3.1],['G3',-1.1,0.06,1.6111,3.1],['B3',-0.1,0.1,1.4862,3.1],['D4',-1.1,0.09,1.1224,3.1],['F4',1.4,0.06,1.2744,3.1],['A4',1.9,0.14,1.2537,3.1],['C5',-0.8,0.08,1.4075,3.1],['E5',0.8,0.11,1.6633,3.1],['G5',1.6,0.09,1.3027,3.1],['B5',0.2,0.09,1.434,3.1],['D6',-5.0,0.06,1.5933,3.1]],
 'cello-pizz':[['C2',1.2],['E2',9.8],['G2',3.9],['B2',3.8],['D3',4.9],['F3',16.8],['A3',9.4],['C4',3.6],['E4',3.8],['G4',5.0],['B4',12.0]],
 'cello-spic':[['C2',16.3],['E2',15.7],['G2',3.7],['B2',10.7],['D3',8.0],['F3',4.6],['A3',6.9],['C4',8.1],['E4',7.7],['G4',-2.7],['B4',4.5],['D5',0.7],['F5',8.0]],
 'cello-trem':[['C2',-10.3,0.02,1.6257,3.1],['E2',-5.8,0.02,1.1202,3.1],['G2',0.1,0.06,1.1253,3.1],['D3',-4.2,0.04,1.2294,3.1],['F3',-4.8,0.06,1.2337,3.1],['A3',0.0,0.02,1.6586,3.1],['C4',-0.6,0.05,1.4738,3.1],['E4',-0.8,0.03,1.2181,3.1],['G4',-2.8,0.04,1.2602,3.1],['B4',-2.2,0.05,1.1942,3.1],['D5',-2.2,0.05,1.1971,3.1],['F5',-1.2,0.02,1.5947,3.1]],
 'bass-pizz':[['E1',-6.6],['Fs1',0.7],['G1',-7.8],['As1',13.7],['C2',17.3],['D2',11.1],['E2',-4.9],['Fs2',-1.2],['Gs2',12.3],['E3',9.7],['Gs3',19.1],['B3',8.6]],
 'bass-spic':[['E1',-0.6],['Fs1',1.2],['G1',4.3],['As1',12.3],['C2',20.3],['D2',5.6],['E2',1.7],['Fs2',9.5],['Gs2',12.5],['A2',-3.2],['Cs3',5.9],['E3',1.0],['Gs3',-5.8],['B3',5.1]],
 'bass-trem':[['C2',-10.1,0.05,1.5067,3.1],['E2',-19.1,0.07,1.2602,3.1],['Gs2',-17.6,0.04,1.4005,3.1],['E3',-15.2,0.01,1.3381,3.1],['Gs3',-25.9,0.08,1.6198,3.1],['B3',7.1,0.04,1.4794,3.1]],
 'trumpet-stac':[['F3',7.5],['A3',-1.7],['C4',2.4],['Ds4',-1.8],['F4',0.3],['G4',1.1],['As4',9.8],['D5',2.3],['F5',1.0],['A5',3.8],['C6',1.1]],
 'trumpet-mute':[['As3',1.7,0.02,1.3505,3.3],['C4',-1.5,0.02,1.6408,3.3],['D4',-1.6,0.02,1.5856,3.3],['G4',-1.3,0.05,1.4039,3.3],['As4',-0.8,0.03,1.3596,3.3],['D5',-1.0,0.04,1.6285,3.3],['F5',-1.0,0.02,1.3397,3.3],['A5',0.3,0.04,1.1713,3.3]]
};
Object.assign(SMAN,ART_SM);
const ART_LOOP={trem:1,mute:1},ART_KIND={pizz:1,snap:1,spic:1,trem:1,stac:1,mute:1};
function artBank(kind){const d=inst.id+'-'+kind;if(!SMAN[d])return null;if(!BK[d]){loadDir(d);BK[d].bowed=!!ART_LOOP[kind]}return BK[d]}
const artReady=b=>b&&b.state==='ready'&&b.list.length;
/* dynamics: mf is the level the coach always played at */
const DYN_V={pppp:.3,ppp:.36,pp:.46,p:.6,mp:.8,mf:1,f:1.18,ff:1.32,fff:1.42,ffff:1.5},DYN_SF={sf:1,sfz:1,sffz:1,fz:1,rfz:1,rf:1,sfp:1,fp:1,sfpp:1};
function dynFn(dl){
 const L=(dl||[]).filter(x=>x.k==='dyn').sort((a,b)=>a.q-b.q),W=(dl||[]).filter(x=>x.k==='wedge');
 if(!L.length&&!W.length)return null;
 const at=q=>{let v=1;for(const x of L){if(x.q>q+1e-6)break;if(DYN_V[x.v])v=DYN_V[x.v];else if(x.v==='fp'||x.v==='sfp')v=DYN_V.p}return v};
 return q=>{let v=at(q);for(const w of W){const q1=w.q1!=null?w.q1:w.q+4;if(q>=w.q-1e-6&&q<=q1+1e-6){const a=at(w.q),nx=L.find(x=>x.q>=q1-.25&&DYN_V[x.v]),b=nx?DYN_V[nx.v]:a*(w.v==='cresc'?1.3:.75);v=a+(b-a)*Math.min(1,(q-w.q)/Math.max(.25,q1-w.q))}}return v};
}
function upperIv(n){ /* the diatonic step above a note, for trills */
 try{if(n.step){const LT='CDEFGAB',NT=[0,2,4,5,7,9,11],i=LT.indexOf(n.step),u=LT[(i+1)%7],ka=keyAlts(keyAt(song.measures,n.q)),a0=n.alt||0,a1=ka[u]||0;let d=(NT[(i+1)%7]+a1-NT[i]-a0+12)%12;return d||2}}catch(_){}return 2}
/* the marks a note's sound is chosen from */
function artMarks(n){const s=new Set(n.ar||[]);if(n.stac)s.add('stac');return s}
let AX=new Map();
/* work out each scheduled note's articulation once per rebuild */
function artPlan(){
 AX=new Map();if(!playNotes||!playNotes.length)return;
 const fam=inst.wind?'w':inst.id==='guitar'?'g':'s',pt=song&&song.parts?song.parts[+$('part').value||0]:null,dv=dynFn(pt&&pt.dyn);
 let st=null;try{st=PATH.step&&((PATHS[inst.id]||{})[PATH.step.g]||[])[PATH.step.i]}catch(_){}
 const title=(st&&st.t)||'',rock=fam==='g'&&rockStep();
 const stroke=/martel/i.test(title)?'marte':/coll[eé]/i.test(title)?'colle':/ricochet|flying spiccato/i.test(title)?'ricochet':/spiccato|sautill/i.test(title)?'spic':/up-bow staccato/i.test(title)?'upstac':/portato|lour/i.test(title)?'loure':'';
 const grade=st&&st.g||(PATH.step&&PATH.step.g)||'',early=/^(prelim|g1|g2)$/.test(grade);
 const sfq=new Set(((pt&&pt.dyn)||[]).filter(x=>x.k==='dyn'&&DYN_SF[x.v]).map(x=>Math.round(x.q*96)));
 const midi=playNotes.some(n=>n.vel!=null)&&!playNotes.some(n=>n.sl||n.sle);
 /* group notes that start together (chords, double stops) */
 const G=[];for(const n of playNotes){const g=G[G.length-1];if(g&&Math.abs(g[0].t-n.t)<.004)g.push(n);else G.push([n])}
 let open=0;const need=new Set();
 G.forEach((g,gi)=>{
  const was=open>0,sl=g.some(n=>n.sl),se=g.some(n=>n.sle),nx=G[gi+1];
  let li=was,lo;if(sl&&!was)li=false;
  if(sl)open+=Math.max(...g.map(n=>n.sl||0))||1;if(se)open=Math.max(0,open-1);lo=open>0&&!!nx;
  if(midi&&nx&&g.length===1&&nx.length===1&&nx[0].t<g[0].t+g[0].d-.01)lo=true;
  if(midi&&gi>0&&g.length===1&&G[gi-1].length===1&&g[0].t<G[gi-1][0].t+G[gi-1][0].d-.01)li=true;
  g.forEach((n,j)=>{
   const M=artMarks(n),o={};
   if(fam==='g'&&g.length>=3&&!M.has('arp'))o.sp=g.slice().sort((a,b)=>a.m-b.m).indexOf(n)*.011;
   o.li=li&&!M.has('detache');o.lo=lo;
   if(rock&&M.has('stac')){M.delete('stac');M.add('pm')}
   if(stroke&&fam==='s'&&(M.has('stac')||stroke==='loure'&&o.li)){M.delete('stac');M.add(stroke==='upstac'?'upstac':stroke)}
   if(sfq.has(Math.round((n.q||0)*96)))M.add('sfz');
   let v=dv?dv(n.q||0):1;if(n.vel!=null&&!dv)v=Math.max(.32,Math.min(1.45,Math.pow(n.vel/90,1.2)));o.v=v;
   const slot=nx?nx[0].t-n.t:n.d;o.slot=slot;
   if(M.has('stac')&&fam==='s'&&!M.has('pizz')){ /* fast staccato comes off the string; slurred staccato is portato or up-bow staccato */
    if(o.li||o.lo){M.delete('stac');M.add(slot>=.3?'loure':'upstac')}
    else if(!early&&slot<.27){M.delete('stac');M.add('spic')}}
   if((M.has('gliss')||M.has('slide')||M.has('port'))&&nx)o.gto=nx[0].m;
   Object.assign(o,artClass(M,n));
   if(o.k&&ART_KIND[o.k])need.add(o.k==='snap'?'pizz':o.k);if(o.k==='trem'&&fam==='s')need.add('trem');
   AX.set(n,o);
  });
 });
 for(const k of need)artBank(k);
}
/* marks → how the note is played; also used for single sounds (Workshop, the sounds panel) */
function artClass(M,n){
 const fam=inst.wind?'w':inst.id==='guitar'?'g':'s',o={};const h=x=>M.has(x);
 o.k=h('harm')?'harm':h('legno')?'legno':h('dead')?'dead':h('snap')?'snap':h('pizz')&&fam==='s'?'pizz':h('trem')||h('tp')?'trem':
  h('ricochet')||h('sautille')||h('spic')?'spic':h('colle')?'colle':h('marte')?'marte':h('upstac')?'upstac':h('loure')?'loure':
  h('stacc2')?'stac2':h('stac')?'stac':h('pm')&&fam==='g'?'pm':'';
 if(h('ricochet'))o.rico=1;
 o.acc=h('sfz')||h('marc')?1.55:h('acc')?1.32:h('stress')?1.15:1;
 if(h('ten'))o.ten=1;if(h('ghost'))o.v0=.4;
 if(h('pont'))o.tone='pont';else if(h('tasto'))o.tone='tasto';else if(h('sord')||h('mute'))o.tone=fam==='w'&&inst.id==='trumpet'?'mute':fam==='g'?'':'sord';
 if(h('harmon'))o.tone='harmon';if(h('cup'))o.tone='cup';if((h('sord')||h('mute'))&&fam==='g')o.k=o.k||'pm';
 if(o.tone==='mute'&&!o.k)o.k='mute';
 if(h('vib'))o.vib=1;if(h('ring'))o.ring=1;
 if(h('bend'))o.bend=n&&n.bnd||((fam==='w')?-1:1);if(h('bendr'))o.bendr=n&&n.bnd||1;if(h('prebend'))o.pre=n&&n.bnd||1;
 for(const k of['fall','doit','scoop','plop','growl','flz'])if(h(k))o[k]=1;
 if(h('trill'))o.trill=n?upperIv(n):2;if(h('mord'))o.mord=-2;if(h('imord'))o.mord=n?upperIv(n):2;if(h('turn'))o.turn=1;
 if(n&&n.trn>1)o.trn=n.trn;
 if(h('ho')||h('po'))o.li=true;
 return o;
}
/* ---- sound building blocks ---- */
function artOut(o){return inst.id==='guitar'&&effTone()==='drive'?driveIn():ibus}
function artChain(src,g,o,when,end){ /* tone colour filters between the source and its gain */
 let x=src;const add=(type,f,q,gn)=>{const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;if(q!=null)b.Q.value=q;if(gn!=null)b.gain.value=gn;x.connect(b);x=b;return b};
 const t=o.tone;
 if(t==='pont'){add('highpass',700,.7);add('peaking',3600,1,9)}
 else if(t==='tasto'){add('lowpass',1500,.5);add('peaking',400,1,3)}
 else if(t==='sord'){add('lowpass',2300,.6);add('peaking',1100,1.2,-5)}
 else if(t==='harmon'){add('highpass',650,.7);add('bandpass',1750,2.2)}
 else if(t==='cup'){add('lowpass',1900,.8);add('peaking',850,1,4)}
 if(o.k==='pm'){const f=add('lowpass',1400,1.1);f.frequency.setValueAtTime(1400,when);f.frequency.setTargetAtTime(500,when+.01,.05)}
 if(o.v<.9&&!o.k){add('lowpass',Math.max(1100,9000*Math.pow(Math.max(.3,o.v),2.2)),.5)} /* soft notes are darker */
 if(o.growl){const ws=ac.createWaveShaper(),n=1024,cu=new Float32Array(n);for(let i=0;i<n;i++){const z=i/(n-1)*2-1;cu[i]=Math.tanh(3*z)}ws.curve=cu;x.connect(ws);x=ws}
 x.connect(g);
 if(o.growl||o.flz){const lf=ac.createOscillator(),lg=ac.createGain();lf.type=o.flz?'square':'sine';lf.frequency.value=o.flz?24:31;lg.gain.value=o.flz?.45:.25;lf.connect(lg);lg.connect(g.gain);lf.start(when);lf.stop(end+.3)}
}
function pitchFx(src,rate,when,d,o,m){ /* bends, slides, scoops, falls and vibrato on the playback rate */
 const p=src.playbackRate,R=s=>rate*Math.pow(2,s/12),end=when+d;
 if(o.scoop){p.setValueAtTime(R(-2),when);p.linearRampToValueAtTime(rate,when+Math.min(.12,d*.4))}
 else if(o.plop){p.setValueAtTime(R(3),when);p.linearRampToValueAtTime(rate,when+Math.min(.14,d*.4))}
 else if(o.pre||o.bendr){p.setValueAtTime(R(o.pre||o.bendr),when);if(o.bendr)p.setValueAtTime(R(o.bendr),when+d*.35),p.linearRampToValueAtTime(rate,when+d*.75)}
 else if(o.bend){p.setValueAtTime(rate,when+.03);p.linearRampToValueAtTime(R(o.bend),when+Math.min(.22,d*.4));if(inst.wind)p.linearRampToValueAtTime(rate,when+Math.min(.5,d*.8))}
 if(o.gto!=null&&o.gto!==m){const a=end-Math.min(inst.id==='guitar'?.09:.16,d*.45);p.setValueAtTime(p.value||rate,a);p.exponentialRampToValueAtTime(R(o.gto-m),end)}
 if(o.fall||o.doit){const a=end-Math.min(.3,d*.5);p.setValueAtTime(rate,a);p.exponentialRampToValueAtTime(R(o.fall?-6:5),end+.05)}
 if(o.vib){const lf=ac.createOscillator(),lg=ac.createGain(),c=(inst.id==='trumpet'?18:inst.id==='guitar'?35:26)/1200;
  lf.frequency.value=inst.id==='trumpet'?5.6:5.2;lg.gain.setValueAtTime(0,when);lg.gain.linearRampToValueAtTime(rate*c,when+Math.min(.35,d*.5));
  lf.connect(lg);lg.connect(p);lf.start(when);lf.stop(end+.4)}
}
function noiseBurst(when,f,q,len,gain,type){
 const n=Math.floor(ac.sampleRate*len),b=ac.createBuffer(1,n,ac.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*Math.exp(-i/n*4);
 const s=ac.createBufferSource(),bp=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;bp.type=type||'bandpass';bp.frequency.value=f;bp.Q.value=q;g.gain.value=gain;
 s.connect(bp);bp.connect(g);g.connect(artOut({}));s.start(when);track(s,g,playing);
}
function toneSynth(m,when,d,o,kind){ /* harmonics, col legno and a plucked fallback */
 const f=440*Math.pow(2,(m-69)/12),g=ac.createGain(),v=(o.v||1)*(o.acc||1);g.connect(artOut(o));
 const os=[[1,1],[2,kind==='harm'?.12:.3],[3,kind==='harm'?.04:.15]].map(([k,a])=>{const x=ac.createOscillator(),xg=ac.createGain();x.type='sine';x.frequency.value=f*k;xg.gain.value=a;x.connect(xg);xg.connect(g);return x});
 let end;
 if(kind==='harm'&&inst.bowed){end=when+Math.max(.15,d);g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(.16*v,when+.05);g.gain.setValueAtTime(.16*v,end);g.gain.setTargetAtTime(0,end,.06);
  const lf=ac.createOscillator(),lg=ac.createGain();lf.frequency.value=5;lg.gain.value=f*.003;lf.connect(lg);os.forEach(x=>lg.connect(x.frequency));lf.start(when);lf.stop(end+.4)}
 else{const dec=kind==='legno'?.07:kind==='harm'?1.1:.35;end=when+Math.min(2.5,dec*4);g.gain.setValueAtTime(.0001,when);g.gain.exponentialRampToValueAtTime((kind==='legno'?.22:.2)*v,when+.004);g.gain.setTargetAtTime(0,when+.005,dec)}
 os.forEach(x=>{x.start(when);x.stop(end+.5)});track(os[0],g,playing);
 if(kind==='legno')noiseBurst(when,Math.min(4000,f*3),3,.03,.35*v);
}
/* one recording, shaped */
function artSample(b,m,when,d,o){
 let s=b.list[0];for(const x of b.list)if(Math.abs(x.m-m)<Math.abs(s.m-m))s=x;
 const src=ac.createBufferSource(),g=ac.createGain(),rate=Math.pow(2,(m-s.m-s.c/100)/12);
 src.buffer=s.buf;src.playbackRate.value=rate;
 const k=o.k,vv=(1+(Math.random()-.5)*.06)*(o.v||1)*(o.v0||1),A=o.acc||1,gt=inst.id==='guitar'?effTone():'';
 const sl=(o.slot||d)/(typeof RATE==='number'&&RATE>0?RATE:1);
 let pk=(b.bowed?.8:gt==='electric'||gt==='drive'?.85:.75)*vv,end,off=0,stopAt;
 if(b.bowed){
  const short={stac:1,stac2:1,marte:1,colle:1,upstac:1,spic:1}[k];
  /* legato skips the new bow or tongue attack; short strokes skip part of a slow attack */
  if(o.li||k==='loure')off=Math.min(s.a+.03,.22);else if((d<.45||short)&&s.a>.06)off=Math.min(s.a*.55,.16);
  let len=Math.max(.1,d);
  if(k==='stac')len=Math.min(len,Math.max(.09,sl*.5),.32);else if(k==='stac2')len=Math.min(len,.1);
  else if(k==='marte')len=Math.min(len*.72,Math.max(.12,sl*.62));else if(k==='colle')len=Math.min(len,.08);
  else if(k==='upstac')len=Math.min(len*.6,.16);else if(k==='spic')len=Math.min(len,.12);
  else if(o.ten)len=Math.max(len,sl-.01);
  end=when+len+(o.lo&&!short?.045:0);
  if(s.le>s.ls&&off+(end-when+.3)*rate>s.le-.05){src.loop=true;src.loopStart=s.ls;src.loopEnd=s.le}
  const atk=o.li?.035:k==='loure'?.06:off?.012:.03;
  g.gain.setValueAtTime(0,when);
  if(k==='loure'){g.gain.linearRampToValueAtTime(pk*.95,when+atk);g.gain.setTargetAtTime(pk*.62,end-.06,.03)}
  else if(k==='marte'||k==='colle'||A>1.01){g.gain.linearRampToValueAtTime(pk*Math.max(A,k==='marte'?1.4:k==='colle'?1.3:1),when+.008);g.gain.setTargetAtTime(pk,when+.02,.06)}
  else g.gain.linearRampToValueAtTime(pk,when+atk);
  if(k!=='loure')g.gain.setValueAtTime(pk,end);
  const rel=o.lo?.03:short?.018:Math.min(.08,.035+d*.04);g.gain.setTargetAtTime(0,end,rel);
  stopAt=end+.5;
  if((k==='marte'||k==='colle')&&inst.bowed)noiseBurst(when,2500,1.2,.035,.06*vv);
 }else{
  const len=s.buf.duration/rate,ring=o.ring?len:(k==='pizz'||k==='snap')?Math.min(len,(inst.id==='bass'?2.2:inst.id==='cello'?1.6:1.1)):null;
  if(o.li&&inst.id==='guitar'){off=.012;pk*=.72}
  end=ring!=null?when+ring:k==='pm'?when+Math.min(d,.35):(k==='stac'||k==='stac2')?when+Math.min(d,.14):when+Math.min(len,d+(gt==='nylon'?.5:.4));
  if(o.lo&&inst.id==='guitar'&&ring==null)end=Math.min(end,when+d+.015);
  g.gain.setValueAtTime(o.li?0:pk*A,when);if(o.li)g.gain.linearRampToValueAtTime(pk,when+.006);else if(A>1.01)g.gain.setTargetAtTime(pk,when+.02,.08);
  if(k==='pm')g.gain.setTargetAtTime(pk*.25,when+.03,.09);
  g.gain.setValueAtTime(k==='pm'?pk*.25:pk,end);g.gain.setTargetAtTime(0,end,(k==='stac'||k==='pm'||o.lo)?.02:.06);
  stopAt=Math.min(when+len,end+.45);
 }
 artChain(src,g,o,when,end);g.connect(artOut(o));
 pitchFx(src,rate,when,end-when,o,m);
 src.start(when,off);src.stop(stopAt);track(src,g,playing);
 if(k==='snap')noiseBurst(when,3000,.8,.012,.5*vv,'highpass');
 return true;
}
/* play one note with its articulation; returns false to leave it to the plain voice */
function artVoice(m,when,d,o){
 if(!ac)return false;
 const fam=inst.wind?'w':inst.id==='guitar'?'g':'s',main=banks[inst.id];
 when+=o.sp||0;
 const one=(mm,t,dd,ex)=>artVoice(mm,t,dd,Object.assign({},o,{trill:0,trn:0,mord:0,turn:0,sp:0,gto:null},ex||{}));
 if(o.trill){const step=fam==='s'?.07:.075,end=when+d;let t=when,up=false,i=0;while(t<end-.02){const dd=Math.min(step,end-t);one(up?m+o.trill:m,t,dd,{li:i>0||o.li,lo:t+dd<end-.02||o.lo,acc:i?1:o.acc});t+=step;up=!up;i++}return true}
 if(o.mord||o.turn){const q=Math.min(.065,d/4),seq=o.turn?[m+upperIv({}),m,m-2]:[m,m+o.mord];let t=when;seq.forEach((x,i)=>{one(x,t,q,{li:i>0||o.li,lo:true,acc:i?1:o.acc});t+=q});one(m,t,d-(t-when),{li:true});return true}
 if(o.trn>1){const q=d/o.trn;for(let i=0;i<o.trn;i++)one(m,when+i*q,q*.9,{k:fam==='s'&&q<.2?'spic':'',li:false,lo:false,trn:0});return true}
 const k=o.k;
 if(k==='harm'||k==='legno'){toneSynth(m,when,d,o,k);return true}
 if(k==='dead'){noiseBurst(when,1300,1,.05,.4*(o.v||1));return true}
 if(fam==='s'&&ART_KIND[k]){const b=artBank(k==='snap'?'pizz':k);if(artReady(b))return artSample(b,m,when,d,o);
  if(k==='pizz'||k==='snap'){toneSynth(m,when,d,o,'pluck');return true}
  if(k==='trem'){const q=.075;let t=when;while(t<when+d-.02){one(m,t,q*.85,{k:'stac2',li:false,lo:false});t+=q}return true}}
 if(fam==='g'&&k==='trem'){const q=.07;let t=when;while(t<when+d-.02){one(m,t,q,{k:'stac',li:false,lo:false});t+=q}return true}
 if(inst.id==='trumpet'&&(k==='stac'||k==='stac2'||k==='mute')&&!o.li){const b=artBank(k==='mute'?'mute':'stac');if(artReady(b))return artSample(b,m,when,d,Object.assign({},o,{tone:k==='mute'?'':o.tone}))}
 if(!artReady(main))return false;
 return artSample(main,m,when,d,o);
}
/* hook into playback: the scheduler passes the note; other callers (tools, jam) keep the plain voice */
{const v0=voice;voice=function(m,when,d,n){const o=n&&AX.get(n);if(o&&ac){try{if(artVoice(m,when,d,o))return}catch(e){}}return v0(m,when,d)}}
{const rb0=rebuild;rebuild=function(k){const r=rb0(k);try{artPlan()}catch(_){}return r}}
{const pl0=play;play=async function(){try{if($('snd').checked){audio();const ps=[];for(const o of AX.values())if(o.k){const b=BK[inst.id+'-'+(o.k==='snap'?'pizz':o.k)];if(b&&b.state==='loading')ps.push(b.p)}
  if(ps.length){$('play').textContent='Loading…';await Promise.race([Promise.all(ps),new Promise(r=>setTimeout(r,4000))])}}}catch(_){}return pl0()}}
/* phones and Safari only let sound start inside a tap: wake the sound engine on any tap or key, in case it was made while waiting for recordings */
['pointerup','touchend','click','keydown'].forEach(e=>document.addEventListener(e,()=>{try{if(ac&&ac.state!=='running'&&ac.state!=='closed')ac.resume().catch(()=>{})}catch(_){}},true));
/* single sounds with marks, for the Workshop and the sounds panel: SCSound.art(midi, when, seconds, ['pizz'], {li,lo,slot,v}) */
SCSound.art=function(m,when,d,marks,ex){audio();const M=new Set(marks||[]),o=Object.assign({li:false,lo:false,slot:d,v:1},artClass(M,null),ex||{});
 if(o.li==null)o.li=false;if(ART_KIND[o.k]&&inst.bowed)artBank(o.k==='snap'?'pizz':o.k);if(inst.id==='trumpet'&&(o.k==='stac'||o.k==='mute'))artBank(o.k);
 try{if(artVoice(m,when==null?ac.currentTime+.03:when,d,o))return true}catch(_){}voice(m,when==null?ac.currentTime+.03:when,d);return false};
SCSound.artLoad=kinds=>Promise.all((kinds||['pizz','spic','trem','stac','mute']).map(k=>{const b=artBank(k);return b?b.p:null}).filter(Boolean));
SCSound.artPlan=()=>{const o={};AX.forEach((v,n)=>{o[n.t.toFixed(3)+':'+n.m]=v});return o};
SCSound.artSets=()=>Object.keys(ART_SM);


const rate=()=>RATE;
const sndOn=()=>$('snd').checked&&!(typeof PR!=='undefined'&&PR.running&&$('pmode').value==='mark'&&!$('pback').checked);
let prep=-1;
function animVib(now){let on=false;for(const v of vibs){if(!playing||!$('snd').checked){v.m.material.opacity=0;continue}const e=(now-v.t0)/1000,env=v.bowed?(now-v.t0<v.d?1:0):Math.exp(-e*2.2);const w=env*(.55+.45*Math.sin(now*.09));v.m.material.opacity=.32*env;v.m.scale.x=v.m.scale.z=.7+.6*Math.abs(w);if(env>.02)on=true}return on}
function songT(){return playing?off+((ac?ac.currentTime:performance.now()/1000)-t0)*rate():off}
async function play(){
 if(!events.length)return;
 if($('snd').checked){audio();const b=banks[inst.id]||{};if(b.state==='loading'){$('play').textContent='Loading…';await b.p}}
 if(off>=dur-.05)off=0;
 audio();t0=ac?ac.currentTime+.05:performance.now()/1000;
 sched=playNotes.findIndex(n=>n.t>=off-1e-6);if(sched<0)sched=playNotes.length;
 mIdx=metroBeats.findIndex(b=>b.t>=off-1e-6);if(mIdx<0)mIdx=metroBeats.length;
 playing=true;syncPlay();
}
function stop(){if(playing){off=songT();playing=false;if(window.SCSound)SCSound.hush()}syncPlay()}
/* one button: Play/Pause when watching; Start/Stop for Wait for me and Marked play-through */
const practising=()=>['wait','mark'].includes($('pmode').value);
function syncPlay(){const b=$('play');if(practising())b.textContent=PR.running?'■ Stop':'▶ Start';else b.textContent=playing?'❚❚ Pause':'▶ Play'}
function tick(){
 const t=songT();
 if(ac&&sndOn())while(sched<playNotes.length&&playNotes[sched].t<t+.25){const n=playNotes[sched++];voice(n.m,t0+(n.t-off)/rate(),n.d/rate(),n)}
 else while(sched<playNotes.length&&playNotes[sched].t<t+.25)sched++;
 metroTick();
 if(t>=dur){stop();off=dur;}
 $('seek').value=Math.min(t,dur);showTime(Math.min(t,dur));
 const i=findEv(t);if(i!==cur)setCur(i);slideBow(t);
 /* prepare the next fingering just before it sounds */
 const nx=events[cur+1];if(nx&&sol[cur+1]&&nx.t-t<Math.max(.07,Math.min(.32,(nx.t-events[cur].t)/rate()*.45))*rate()&&prep!==cur+1){prep=cur+1;setHandGoal(sol[cur+1],Math.max(.05,(nx.t-t)/rate()))}
}

