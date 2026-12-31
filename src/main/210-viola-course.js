/* ---------- Viola course ----------
   The viola's strings (C G D A) sit exactly an octave above the cello's, so each cello exercise moved up an octave keeps the same
   strings, keys and spellings. Positions are named as on the violin, and viola players don't use thumb position, so the wording
   changes to match. window.SCViolaFrom(g) rebuilds a grade from the cello's (for grades added later). */
function vlaWords(x){if(!x)return x;const P=[[/Extensions on the D string/g,'Finger patterns on the D string'],
 [/Forward extension: 1 and 2 a whole tone apart, the thumb moves with the hand\./g,'Low and high 2nd finger: a semitone or a tone above the 1st; the thumb stays soft under the neck.'],
 [/a forward extension for the/g,'a high finger for the'],[/forward extension/gi,'high finger'],[/backward extension/gi,'low 1st finger'],[/\bextensions\b/g,'finger patterns'],[/\bExtensions\b/g,'Finger patterns'],
 [/1st to 4th position/g,'1st to 3rd position'],[/1st–2nd–3rd–4th/g,'1st–2nd–3rd'],[/4th–7th positions/g,'3rd–5th positions'],[/Fourth position on every string/g,'Third position on every string'],
 [/Second and fourth positions/g,'Second and third positions'],[/shift to 4th position/g,'shift to 3rd position'],[/in 4th position/g,'in 3rd position'],
 [/The thumb sits under the neck at the heel; the hand stays square\./g,'The thumb stays under the neck and the hand stays square; the palm comes near the viola’s shoulder.'],
 [/Into thumb position/g,'Into the high positions'],[/The thumb lies across the string at the harmonic; fingers 1-2-3 above it\./gi,'Shift up to the octave harmonic; keep the hand frame the same shape.'],
 [/Thumb on the harmonic, then on the [^.]*\./gi,'The thumb moves under the neck towards the body; fingers keep their spacing.'],
 [/Thumb across two strings; the hand frame moves as one\./g,'The thumb moves under the neck towards the body; the hand frame moves as one across both strings.'],
 [/Thumb position frames/g,'High positions'],[/Thumb position/g,'High positions'],[/thumb position/g,'the high positions'],[/tenor clef/gi,'treble clef'],[/bass clef/gi,'alto clef'],[/\bcello\b/g,'viola'],[/\bCello\b/g,'Viola']];
 for(const[a,b]of P)x=x.replace(a,b);return x}
function violaStep(st){const o=Object.assign({},st,{t:vlaWords(st.t),f:vlaWords(st.f||'')});if(o.oid)delete o.oid;
 if(st.root!=null)o.root=st.root+12;
 /* a three-octave scale that would run past the viola's top (about A5) becomes two octaves */
 if(o.k==='scale'&&o.root!=null&&o.oct===3&&o.root+36>91)o.oct=2;
 if(st.seq){o.seq=st.seq.map(([m,b,sp,x])=>[m+12,b,sp?Object.assign({},sp,sp.oct!=null?{oct:sp.oct+1}:{}):sp,x]);
  if(Math.max(...o.seq.map(q=>q[0]))>89)o.seq=o.seq.map(([m,b,sp,x])=>[m-12,b,sp&&sp.oct!=null?Object.assign({},sp,{oct:sp.oct-1}):sp,x])}
 return o}
PATHS.viola={};for(const g of GRADE_KEYS)if(PATHS.cello[g])PATHS.viola[g]=PATHS.cello[g].filter(st=>st.k!=='piece'&&st.k!=='sqtech').map(violaStep).map(shiftTo3);
window.SCViolaFrom=g=>{if(PATHS.cello[g])PATHS.viola[g]=PATHS.cello[g].filter(st=>st.k!=='piece'&&st.k!=='sqtech').map(violaStep).map(shiftTo3);return PATHS.viola[g]};
const GINFO={cello:{prelim:{focus:['Holding the cello and bow; open strings','First-position finger patterns on each string','One-octave scales in D, G and C'],books:[]},g1:{focus:['First position on all four strings with extensions','Two-octave C major; first minor scales','Simple slurs and string crossings'],books:['Sebastian Lee: 40 Easy Studies, Op. 101 (first studies)']}},
 bass:{prelim:{focus:['Holding the bass and bow; open strings','Simandl first position (1-2-4)','One-octave G and F major'],books:[]},g1:{focus:['Half and first positions on all strings','Minor scales; first arpeggios','Even pizzicato and arco'],books:['Franz Simandl: New Method, Part 1 (first exercises)']}},
 violin:{prelim:{focus:['Holding the violin and bow; open strings with straight bows','First-position finger patterns: 0-1-2-3 with a high 2nd finger','One-octave scales in A, D and G'],books:[]},g1:{focus:['First position on all four strings: high and low 2nd finger','Two-octave G major; first minor scales','Simple slurs and string crossings'],books:['Franz Wohlfahrt: 60 Studies, Op. 45, Book 1 (first studies)']}},
 guitar:{prelim:{focus:['Posture; rest stroke with i and m','Thumb (p) on the bass strings','First-position notes on the top three strings'],books:[]},g1:{focus:['First position on all six strings','Two-octave G major and E minor','p-i-m arpeggios'],books:['Fernando Sor: Op. 60 (first lessons)']}}};
for(const id in GR)for(const g in GR[id])GINFO[id][g]={focus:GR[id][g].focus,books:GR[id][g].books};
/* viola: the cello's focus points in viola words; no method books are listed (none checked for the viola yet) */
GINFO.viola=new Proxy({},{get:(t,g)=>t[g]||(GINFO.cello[g]?(t[g]={focus:GINFO.cello[g].focus.map(vlaWords),books:[]}):undefined)});
Object.assign(GINFO.violin,{
 g2:{focus:['Low and high finger patterns on every string; 4th finger in place of the open string','Third position introduced; first shifts with a guide finger','Slurs of two to four notes; détaché','Dynamics with bow speed and weight'],books:['Franz Wohlfahrt: 60 Studies, Op. 45, Book 1']},
 g3:{focus:['Third position on all strings; shifts between 1st, 2nd and 3rd','Two-octave scales with one shift','Spiccato preparation; martelé','Vibrato introduced'],books:['Franz Wohlfahrt: Op. 45','Hans Sitt: 100 Studies, Op. 32, Book 1']},
 g4:{focus:['Positions up to 5th','Three-octave G major','Double stops with an open string, then stopped thirds and sixths','Spiccato and sautillé'],books:['Heinrich Ernst Kayser: 36 Studies, Op. 20','Hans Sitt: Op. 32, Books 2–3']},
 g5:{focus:['Positions up to 7th; fluent shifts','Three-octave scales in several keys; broken thirds','Chords and double stops','Vibrato width and speed; tone colour'],books:['Heinrich Ernst Kayser: Op. 20','Jacques-Féréol Mazas: Études spéciales, Op. 36, Book 1']},
 g6:{focus:['Three-octave scales and arpeggios in all reachable keys','Thirds, sixths and octaves','Spiccato, sautillé, ricochet and collé','Expressive shifting and dynamic shaping'],books:['Jacques-Féréol Mazas: Op. 36','Rodolphe Kreutzer: 42 Studies (early studies)']},
 g7:{focus:['Three-octave scales and arpeggios in most keys; dominant and diminished 7ths','Positions up to 8th and above; fingered octaves introduced','Double stops in sixths and octaves; three-note chords','Up-bow staccato, bariolage and long, slow bows for tone'],books:['Rodolphe Kreutzer: 42 Studies','Federigo Fiorillo: 36 Études (selected)','Jakob Dont: Études and Caprices, Op. 35 (selected)']},
 g8:{focus:['Three-octave scales and arpeggios from G up to D; two octaves in the higher keys; double-stop scales in thirds, sixths and octaves','The whole fingerboard, up to 10th position','Double stops at speed; chords across three and four strings','Flying spiccato, ricochet, martelé and left-hand pizzicato'],books:['Rodolphe Kreutzer: 42 Studies (later studies)','Pierre Rode: 24 Caprices (selected)','Jakob Dont: Op. 35']}});

$('mic').addEventListener('click',()=>PR.on?micOff():micOn());
