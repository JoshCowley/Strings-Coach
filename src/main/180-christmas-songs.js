/* ---------- Christmas songs (traditional carols, public domain) ----------
   Melodies are written in semitones above the tonic (C = 0) with lengths in crotchets.
   Grades 5 and 6 use original variations: the melody kept on the beat, with quaver or semiquaver
   figuration built from the scale around it. */
const CAROLS={
 jingle:{n:'Jingle Bells',ts:[4,4],pick:0,mel:[[4,1],[4,1],[4,2],[4,1],[4,1],[4,2],[4,1],[7,1],[0,1.5],[2,.5],[4,4],[5,1],[5,1],[5,1.5],[5,.5],[5,1],[4,1],[4,1],[4,.5],[4,.5],[4,1],[2,1],[2,1],[4,1],[2,2],[7,2],
   [4,1],[4,1],[4,2],[4,1],[4,1],[4,2],[4,1],[7,1],[0,1.5],[2,.5],[4,4],[5,1],[5,1],[5,1],[5,1],[5,1],[4,1],[4,1],[4,.5],[4,.5],[7,1],[7,1],[5,1],[2,1],[0,4]]},
 wish:{n:'We Wish You a Merry Christmas',ts:[3,4],pick:1,mel:[[-5,1],[0,1],[0,.5],[2,.5],[0,.5],[-1,.5],[-3,1],[-3,1],[-3,1],[2,1],[2,.5],[4,.5],[2,.5],[0,.5],[-1,1],[-5,1],[-5,1],[4,1],[4,.5],[5,.5],[4,.5],[2,.5],[0,1],[-3,1],[-5,.5],[-5,.5],[-3,1],[2,1],[-1,1],[0,2],
   [-5,1],[0,1],[0,1],[0,1],[-1,2],[-1,1],[0,1],[-1,1],[-3,1],[-5,2],[2,1],[4,1],[2,.5],[2,.5],[0,.5],[0,.5],[7,1],[-5,1],[-5,.5],[-5,.5],[-3,1],[2,1],[-1,1],[0,3]]},
 deck:{n:'Deck the Halls',ts:[4,4],pick:0,mel:[[7,1.5],[5,.5],[4,1],[2,1],[0,1],[2,1],[4,1],[0,1],[2,.5],[4,.5],[5,.5],[2,.5],[4,1.5],[2,.5],[0,1],[-1,1],[0,2],
   [7,1.5],[5,.5],[4,1],[2,1],[0,1],[2,1],[4,1],[0,1],[2,.5],[4,.5],[5,.5],[2,.5],[4,1.5],[2,.5],[0,1],[-1,1],[0,2],
   [2,1.5],[4,.5],[5,1],[2,1],[4,1.5],[5,.5],[7,1],[2,1],[4,.5],[6,.5],[7,1],[9,.5],[11,.5],[12,1],[11,1],[9,1],[7,2],
   [7,1.5],[5,.5],[4,1],[2,1],[0,1],[2,1],[4,1],[0,1],[9,.5],[9,.5],[9,.5],[9,.5],[7,1.5],[5,.5],[4,1],[2,1],[0,2]]},
 silent:{n:'Silent Night',ts:[6,8],pick:0,mel:[[7,1.5],[9,.5],[7,1],[4,3],[7,1.5],[9,.5],[7,1],[4,3],[14,2],[14,1],[11,3],[12,2],[12,1],[7,3],
   [9,2],[9,1],[12,1.5],[11,.5],[9,1],[7,1.5],[9,.5],[7,1],[4,3],[9,2],[9,1],[12,1.5],[11,.5],[9,1],[7,1.5],[9,.5],[7,1],[4,3],
   [14,2],[14,1],[17,1.5],[14,.5],[11,1],[12,3],[16,3],[12,1.5],[7,.5],[4,1],[7,1.5],[5,.5],[2,1],[0,3]]},
 joy:{n:'Joy to the World',ts:[4,4],pick:0,mel:[[12,1],[11,.75],[9,.25],[7,1.5],[5,.5],[4,1],[2,1],[0,1.5],[7,.5],[9,1.5],[9,.5],[11,1.5],[11,.5],[12,3],[12,.5],[12,.5],[11,.5],[9,.5],[7,.5],[7,.75],[5,.25],[4,.5],
   [12,.5],[12,.5],[11,.5],[9,.5],[7,.5],[7,.75],[5,.25],[4,.5],[4,.5],[4,.5],[4,.5],[4,.5],[4,.25],[5,.25],[7,1.5],[5,.25],[4,.25],[2,.5],[2,.5],[2,.5],[2,.25],[4,.25],[5,1.5],[4,.25],[2,.25],
   [0,.5],[12,1],[9,.5],[7,.75],[5,.25],[4,.5],[5,.5],[4,1],[2,1],[0,2]]}};
const MAJ=[0,2,4,5,7,9,11];
function scaleStep(rel,k){ /* the scale tone k steps above (or below) rel, in a major key */
 const o=Math.floor(rel/12),r=((rel%12)+12)%12;let i=MAJ.indexOf(r);if(i<0){i=MAJ.findIndex(x=>x>r);if(i<0)i=7}
 const j=i+k;return 12*(o+Math.floor(j/7))+MAJ[((j%7)+7)%7];
}
function vary(mel,kind){
 if(!kind)return mel;const out=[];
 for(const [m,b] of mel){
  if(kind==='q'){ /* quavers: note, upper neighbour, note, lower neighbour … */
   const n=Math.round(b/.5);if(n<2){out.push([m,b]);continue}const fig=[m,scaleStep(m,1),m,scaleStep(m,-1)];for(let i=0;i<n;i++)out.push([fig[i%4],.5]);
  }else{ /* semiquavers: a run up a third and back on each beat */
   const n=Math.round(b/.25);if(n<4){out.push([m,b]);continue}const fig=[m,scaleStep(m,1),scaleStep(m,2),scaleStep(m,1)];for(let i=0;i<n;i++)out.push([fig[i%4],.25]);
  }
 }
 out[out.length-1]=[mel[mel.length-1][0],mel[mel.length-1][1]];return out;
}
function CAROL(id,o){
 const c=CAROLS[id],kn=KN[o.pc].split('/'),fifths=MAJF[o.pc];
 const seq=vary(c.mel,o.v).map(([r,b])=>[o.root+r,b]);
 return{k:'notes',sec:'song',t:`${c.n}${o.v==='q'?' (variation in quavers)':o.v==='s'?' (variation in semiquavers)':''} in ${kn.length>1?kn[fifths<0?1:0]:kn[0]} major`,
  f:o.f,fifths,bpm:o.bpm,seq,ts:c.ts,pick:c.pick};
}
const XMAS={
 cello:{prelim:CAROL('jingle',{pc:2,root:50,bpm:80,f:'Two strings, first position: crisp, bouncy crotchets.'}),
  g1:CAROL('wish',{pc:7,root:55,bpm:96,f:'Three-four time with a pickup; light quavers on the D and A strings.'}),
  g2:CAROL('deck',{pc:0,root:48,bpm:84,f:'Dotted rhythms and a forward extension for the F♯.'}),
  g3:CAROL('silent',{pc:2,root:50,bpm:60,f:'Six-eight lilt; shift to 4th position for the high notes.'}),
  g4:CAROL('joy',{pc:9,root:57,bpm:72,f:'Descending scale from the top of the A string: one clean shift down.'}),
  g5:CAROL('deck',{pc:3,root:63,bpm:76,v:'q',f:'Melody on the beat with neighbour-note quavers, in thumb position.'}),
  g6:CAROL('jingle',{pc:9,root:69,bpm:84,v:'s',f:'Brilliant semiquaver runs high on the A string.'})},
 bass:{prelim:CAROL('jingle',{pc:7,root:31,bpm:80,f:'E and A strings: even, ringing crotchets.'}),
  g1:CAROL('wish',{pc:0,root:36,bpm:96,f:'Three-four with a pickup across three strings.'}),
  g2:CAROL('deck',{pc:5,root:29,bpm:84,f:'Dotted rhythms in half and first position.'}),
  g3:CAROL('silent',{pc:7,root:31,bpm:60,f:'Long phrases; shifts up the G string for the high notes.'}),
  g4:CAROL('joy',{pc:2,root:38,bpm:72,f:'A descending scale from the neck heel.'}),
  g5:CAROL('deck',{pc:9,root:45,bpm:72,v:'q',f:'Neighbour-note quavers around the tune, up to thumb position.'}),
  g6:CAROL('jingle',{pc:9,root:45,bpm:80,v:'s',f:'Semiquaver runs across the upper register.'})},
 guitar:{prelim:CAROL('jingle',{pc:0,root:60,bpm:80,f:'Top two strings, first position: i-m alternation.'}),
  g1:CAROL('wish',{pc:7,root:55,bpm:96,f:'Three-four with a pickup; rest strokes.'}),
  g2:CAROL('deck',{pc:2,root:50,bpm:84,f:'Dotted rhythms across four strings.'}),
  g3:CAROL('silent',{pc:0,root:48,bpm:60,f:'Singing six-eight melody, legato.'}),
  g4:CAROL('joy',{pc:2,root:62,bpm:72,f:'A descending scale from the upper positions down to first position.'}),
  g5:CAROL('deck',{pc:9,root:57,bpm:72,v:'q',f:'Neighbour-note quavers around the tune: even i-m, positions I to IV.'}),
  g6:CAROL('jingle',{pc:11,root:59,bpm:84,v:'s',f:'Semiquaver runs up a third and back on every beat: fast, even i-m.'})}};
for(const id in XMAS)for(const g in XMAS[id])PATHS[id][g].push(XMAS[id][g]);

