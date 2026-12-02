/* ---------- Grades 1–6 ----------
   A graded course for cello, double bass and classical guitar, modelled on the shape of a typical graded exam
   syllabus: each grade introduces technique, adds scales and arpeggios, and sets studies and études.
   All studies and études here are original (generated from chord progressions and patterns); published
   public-domain étude books are listed by name only, for the teacher to choose from. Not an official syllabus. */
const PCN={C:0,'C#':1,Db:1,D:2,'D#':3,Eb:3,E:4,F:5,'F#':6,Gb:6,G:7,'G#':8,Ab:8,A:9,'A#':10,Bb:10,B:11};
/* "C:major:2 A:harmonic:1@45 …" -> scale steps; @midi fixes the starting note, /thirds adds broken thirds */
function SCL(str,bpm,sec='scale'){return str.trim().split(/\s+/).map(w=>{const[a,pat]=w.split('/'),[k,ty,o0]=a.split(':'),[o,root]=(o0||'1').split('@');
 return{k:'scale',sec,pc:PCN[k],type:ty,oct:+o,root:root?+root:null,bpm,pat:pat==='thirds'?'thirds':'straight',
  t:null,f:{major:'Even tone and intonation through every shift.',natural:'Minor colour: listen to the 3rd and 6th.',harmonic:'The raised 7th: a wide step from the 6th.',melodic:'Raised 6th and 7th going up, natural coming down.',chromatic:'Semitones: keep fingers close together.',arpM:'Chord tones: hear each pitch before it sounds.',arpm:'Minor chord tones.',dom7:'Dominant 7th: resolving to the tonic.',dim7:'Diminished 7th: four equal minor thirds.',whole:'Whole tones only.',pentM:'Five-note scale.',pentm:'Five-note minor scale.',aug:'Augmented: three equal major thirds.'}[ty]||''}})}
/* Original étude from a chord progression: pattern indexes chord tones (0 root, 1 3rd, 2 5th, 3 octave, 4 10th…) */
const MODEIV={maj:[0,2,4,5,7,9,11],min:[0,2,3,5,7,8,11]};
function ETU(t,f,o){
 const iv=MODEIV[o.mode],fifths=MAJF[o.mode==='min'?(o.pc+3)%12:o.pc],kn=KN[o.pc].split('/'),tonic=kn.length>1?kn[fifths<0?1:0]:kn[0],tL=LET.indexOf(tonic[0]);
 const semis=d=>12*Math.floor(d/7)+iv[((d%7)+7)%7],seq=[];
 o.prog.forEach((deg,bi)=>{const pat=Array.isArray(o.pat[0])?o.pat[bi%o.pat.length]:o.pat;
  pat.forEach(ix=>{const d=deg+2*ix+(o.lift||0)*7,m=o.root+semis(d);seq.push([m,o.b,degName(m,tL+d)])})});
 const last=o.root+(o.endOct||0)*12;seq.push([last,o.endB||2,degName(last,tL)]);
 return{k:'notes',sec:'etude',t,f,fifths,bpm:o.bpm,seq};
}
/* Position / pattern study on one string: frames of finger offsets, each played up and down, joined by guide shifts */
function POS(t,f,open,starts,fing,bpm,fifths=0,sec='tech'){
 const seq=[];starts.forEach(p=>{const up=fing.map(x=>open+p+x);up.concat(up.slice(0,-1).reverse()).forEach(m=>seq.push([m,1]))});seq.push([open+starts[0],2]);
 return{k:'notes',sec,t,f,fifths,bpm,seq,chrom:fifths===0?1:0};
}
const MOT=(t,f,ms,b,bpm,fifths=0,sec='tech')=>({k:'notes',sec,t,f,fifths,bpm,seq:ms.map(m=>[m,b]).concat([[ms[0],2]])});
const P_I_V=[0,3,4,0],P_LONG=[0,5,3,4,0,3,4,0],P_MIN=[0,3,4,0,5,3,4,0];
const GR={
 cello:{
  g2:{focus:['Forward and backward extensions in first position','Second and fourth positions; first shifts with a guide finger','Slurs of two to four notes; détaché at the middle of the bow','Dynamics: p and f with bow speed and weight'],
   books:['Sebastian Lee: 40 Easy Studies, Op. 101 (early numbers)','J. J. F. Dotzauer: 113 Studies, Book 1 (first studies)'],
   items:[...SCL('C:major:2 G:major:2 D:major:2 F:major:1 A:major:1@45 Bb:major:1 A:harmonic:1@45 D:harmonic:1@50 E:harmonic:1@52 G:arpM:2 D:arpM:2 A:arpm:1@45',76),
    POS('Extensions on the D string','Forward extension: 1 and 2 a whole tone apart, the thumb moves with the hand.',50,[2,4],[0,2,3,4],66,2),
    POS('First shift: 1st to 4th position (A string)','Slide on the 1st finger, light and quick; then play the new pattern.',57,[2,7],[0,1,3],66,2),
    ETU('Étude: Pendulum in G (original)','Rocking string crossings from the elbow; even crotchets.',{pc:7,mode:'maj',root:43,prog:P_LONG,pat:[0,2,1,2],b:1,bpm:72}),
    ETU('Étude: Lament in A minor (original)','Legato arpeggios; let the bow travel evenly through each bar.',{pc:9,mode:'min',root:45,prog:P_MIN,pat:[0,1,2,1],b:1,bpm:66})]},
  g3:{focus:['Third and fourth positions; shifts between 1st, 2nd, 3rd and 4th','Two-octave scales with one shift','Spiccato preparation: short, off-string strokes at the balance point','Vibrato: first slow, even motion from the arm'],
   books:['Sebastian Lee: 40 Easy Studies, Op. 101','J. J. F. Dotzauer: 113 Studies, Book 1'],
   items:[...SCL('A:major:2@45 Bb:major:2 Eb:major:2 E:major:2 C:harmonic:2 C:melodic:2 D:melodic:2 G:harmonic:2 C:chromatic:1 G:dom7:1 D:dom7:1@50 C:arpM:2 G:arpm:2',84),
    POS('Shifting ladder on the A string: 1st–2nd–3rd–4th','One guide finger per shift; the elbow leads the hand up the neck.',57,[2,3,5,7],[0,2,3],72,0),
    POS('Fourth position on every string (D string)','The thumb sits under the neck at the heel; the hand stays square.',50,[7],[0,2,4,5],72,2),
    ETU('Étude: Running semiquavers in D (original)','Fast détaché across two strings, crossing with the arm.',{pc:2,mode:'maj',root:50,prog:P_LONG,pat:[0,1,2,3],b:.5,bpm:72,endB:2}),
    ETU('Étude: Night song in E minor (original)','Long slurred lines with a first slow vibrato.',{pc:4,mode:'min',root:52,prog:P_MIN,pat:[0,2,4,2],b:1,bpm:66})]},
  g4:{focus:['Fifth to seventh positions; thumb position introduced on the A string','Three-octave C and D major scales','Double stops: thirds and sixths with an open string, then stopped','Spiccato and sautillé; martelé at the point'],
   books:['J. J. F. Dotzauer: 113 Studies, Books 1–2','Sebastian Lee: 40 Melodic and Progressive Études, Op. 31, Book 1'],
   items:[...SCL('C:major:3 D:major:3 F:major:2 Ab:major:2 B:major:2 E:harmonic:2 E:melodic:2 F:harmonic:2 B:harmonic:2 C:chromatic:2 C:dim7:2 G:dom7:2 E:arpm:2 F:arpM:2 D:major:2/thirds',92),
    POS('Into thumb position: the octave harmonic on the A string','The thumb lies across the string at the harmonic; fingers 1-2-3 above it.',57,[12,14],[0,2,4,5],66,2),
    POS('Shifting 4th–7th positions on the D string','Guide finger slides; arrive in tune, then play.',50,[7,9,12],[0,2,4],72,2),
    ETU('Étude: Arpeggio waves in C (original)','Two-octave arpeggio shapes over a chord progression.',{pc:0,mode:'maj',root:36,prog:P_LONG,pat:[[0,1,2,3,4,5,4,3]],b:.5,bpm:72,endB:2}),
    ETU('Étude: Toccata in G minor (original)','Sautillé semiquavers in the middle of the bow.',{pc:7,mode:'min',root:43,prog:P_MIN,pat:[0,2,4,2],b:.5,bpm:80})]},
  g5:{focus:['Thumb position scales and arpeggios','Three-octave scales in several keys; broken thirds over two octaves','Fluent shifts to the upper neck with portamento control','Tone colour: sul tasto and sul ponticello; vibrato width and speed'],
   books:['J. J. F. Dotzauer: 113 Studies, Book 2','Sebastian Lee: Melodic and Progressive Études, Op. 31','J. J. F. Dotzauer: 113 Studies, Book 3 (selected)'],
   items:[...SCL('Eb:major:3 E:major:3 F:major:3 G:major:3 C:melodic:3 D:melodic:3 E:harmonic:3 C:chromatic:3 D:dim7:2 Ab:dom7:2 G:arpM:3 D:arpm:3 C:major:2/thirds G:major:2/thirds',100),
    POS('Thumb position frames on the A string','Thumb on the harmonic, then on the D and E above: fingers keep their spacing.',57,[12,14,16],[0,2,4,5],72,2),
    ETU('Étude: Perpetuum in D (original)','Even semiquavers through the upper positions.',{pc:2,mode:'maj',root:50,prog:P_LONG,pat:[[0,1,2,3,2,1,2,1]],b:.5,bpm:84,lift:1,endOct:1}),
    ETU('Étude: Recitative in C minor (original)','Expressive shifts with a controlled portamento.',{pc:0,mode:'min',root:48,prog:P_MIN,pat:[0,2,4,6],b:1,bpm:66})]},
  g6:{focus:['Three-octave scales and arpeggios in all reachable keys','Thumb position across two strings; extended thumb-position frames','Double stops in thirds and sixths; chords','Bow strokes: spiccato, sautillé, ricochet; dynamic shaping'],
   books:['J. J. F. Dotzauer: 113 Studies, Books 2–3','Sebastian Lee: Op. 31, Book 2','Friedrich Grützmacher: Daily Exercises, Op. 67 (selected)'],
   items:[...SCL('A:major:3@45 Bb:major:2 B:major:2 A:melodic:2@45 B:melodic:2 G:melodic:3 Eb:harmonic:2 C:chromatic:3 E:dim7:2 Bb:dom7:2 A:arpM:2@45 C:arpm:3 D:major:3/thirds',108),
    POS('Thumb position on the D and A strings','Thumb across two strings; the hand frame moves as one.',50,[12,14,17],[0,2,4,5],76,2),
    ETU('Étude: Brilliant arpeggios in E♭ (original)','Wide arpeggio leaps; shift on the open-string moments.',{pc:3,mode:'maj',root:39,prog:P_LONG,pat:[[0,1,2,3,4,5,4,3]],b:.5,bpm:84,endOct:0}),
    ETU('Étude: Capriccio in A minor (original)','Upper-neck agility: fast detached notes with clean shifts.',{pc:9,mode:'min',root:57,prog:P_MIN,pat:[[0,1,2,3,2,1,0,1]],b:.5,bpm:88})]}},
 bass:{
  g2:{focus:['Half, first, second and third positions (Simandl)','Shifts between half and third position with a guide finger','Pizzicato and arco; détaché and simple slurs','Using the open strings to prepare shifts'],
   books:['Franz Simandl: New Method for the Double Bass, Part 1 (early exercises)'],
   items:[...SCL('C:major:1@36 D:major:1@38 Bb:major:1 Ab:major:1 E:harmonic:1 A:harmonic:1@33 D:harmonic:1@38 G:arpM:1 D:arpM:1@38 A:arpm:1@33',72),
    POS('Half to 3rd position on the A string','1-2-4 in each position; slide on the finger that just played.',33,[1,2,3,5],[0,1,2],60,0),
    ETU('Étude: Walking in D (original)','Walking crotchets: every note the same length and weight.',{pc:2,mode:'maj',root:38,prog:P_LONG,pat:[0,1,2,1],b:1,bpm:76}),
    ETU('Étude: Ostinato in A minor (original)','Repeated bass figure; strong, even pizzicato or arco.',{pc:9,mode:'min',root:33,prog:P_MIN,pat:[0,2,3,2],b:1,bpm:72})]},
  g3:{focus:['Third to fifth positions; the neck heel','Two-octave scales starting on the E and F strings','Bowing: legato across strings; first spiccato','Intonation against open strings'],
   books:['Franz Simandl: New Method, Part 1','Franz Simandl: 30 Études (first studies)'],
   items:[...SCL('E:major:2 F:major:2 G:major:2 E:natural:2 E:harmonic:2 F:harmonic:2 G:harmonic:2 C:chromatic:1@36 E:arpM:2 G:arpm:2 C:dom7:1@36',80),
    POS('Up to the neck heel on the G string','Positions 3 to 5: the thumb stays behind the 2nd finger.',43,[3,5,7],[0,1,2],66,0),
    ETU('Étude: Crossing study in G (original)','Arpeggios across all four strings.',{pc:7,mode:'maj',root:31,prog:P_LONG,pat:[0,1,2,3],b:1,bpm:72}),
    ETU('Étude: Sarabande in E minor (original)','Long bows, weight into the string, slow vibrato.',{pc:4,mode:'min',root:28,prog:P_MIN,pat:[0,2,1,2],b:1,bpm:60})]},
  g4:{focus:['Positions up to the neck heel on all strings','Two-octave scales in most keys; chromatic over one octave','Thumb position introduced at the octave harmonic','Bow strokes: martelé, staccato, spiccato'],
   books:['Franz Simandl: 30 Études','Franz Simandl: New Method, Part 1 (later exercises)'],
   items:[...SCL('F#:major:2 Ab:major:2 A:major:2@33 E:melodic:2 F:melodic:2 G:melodic:2 A:harmonic:2@33 E:chromatic:1 E:dim7:1 A:dom7:2@33 A:arpM:2@33 F:arpm:2',88),
    POS('Thumb position at the octave harmonic (G string)','Thumb on the harmonic, fingers 1-2-3 above it.',43,[12,14],[0,2,4],60,0),
    ETU('Étude: Moto in A (original)','Even quavers in the middle of the bow.',{pc:9,mode:'maj',root:33,prog:P_LONG,pat:[0,1,2,3],b:.5,bpm:80}),
    ETU('Étude: Arioso in F minor (original)','Singing legato across the neck positions.',{pc:5,mode:'min',root:29,prog:P_MIN,pat:[0,2,4,2],b:1,bpm:66})]},
  g5:{focus:['Thumb position scales over two octaves','Shifts into and out of thumb position','Tone: bow contact point and speed in the upper register','Harmonics'],
   books:['Franz Simandl: 30 Études','Storch–Hrabe: 57 Studies, Book 1'],
   items:[...SCL('Bb:major:2 B:major:2 C:major:2@36 D:major:2@38 A:melodic:2@33 B:harmonic:2 C:harmonic:2@36 E:chromatic:2 G:dim7:2 D:dom7:2@38 D:arpM:2@38 B:arpm:2 G:major:2/thirds',96),
    POS('Thumb position frames on the G string','The thumb moves with the hand; fingers keep their spacing.',43,[12,14,16],[0,2,4,5],66,0),
    ETU('Étude: Upper register in D (original)','Melodic line across the octave harmonic.',{pc:2,mode:'maj',root:38,prog:P_LONG,pat:[0,1,2,1],b:1,bpm:72,lift:1}),
    ETU('Étude: Agitato in C minor (original)','Fast detached quavers; clean string crossings.',{pc:0,mode:'min',root:36,prog:P_MIN,pat:[0,1,2,3],b:.5,bpm:84})]},
  g6:{focus:['Three-octave scale from the E string','Thumb position across the D and G strings','Broken thirds and arpeggios in thumb position','Bow strokes: spiccato, sautillé; colour and dynamics'],
   books:['Storch–Hrabe: 57 Studies','Franz Simandl: 30 Études (later studies)'],
   items:[...SCL('E:major:3 F:major:2 G:major:2/thirds C#:harmonic:2 D:melodic:2@38 F#:melodic:2 G:chromatic:2 A:dim7:2@33 E:dom7:2 E:arpM:3 G:arpm:2',104),
    POS('Thumb position on the D and G strings','Thumb across two strings; arrive in tune before playing.',38,[12,14,17],[0,2,4,5],72,0),
    ETU('Étude: Concert study in E (original)','Two-octave arpeggio sweeps.',{pc:4,mode:'maj',root:28,prog:P_LONG,pat:[[0,1,2,3,4,3,2,1]],b:.5,bpm:80}),
    ETU('Étude: Passacaglia in G minor (original)','Long lines with expressive shifts.',{pc:7,mode:'min',root:31,prog:P_MIN,pat:[0,2,4,6],b:1,bpm:66})]}},
 guitar:{
  g2:{focus:['Rest stroke and free stroke, alternating i-m and m-a','p-i-m-a arpeggios on open-string chords','First position across all six strings; simple chord shapes','Dynamics and a steady pulse'],
   books:['Fernando Sor: Introduction to the Study of the Guitar, Op. 60 (first lessons)','Mauro Giuliani: 120 Right-Hand Studies, Op. 1 (first patterns)'],
   items:[...SCL('C:major:1@48 G:major:2 D:major:1@50 A:major:1@45 E:major:1@52 E:harmonic:2 A:harmonic:1@45 D:harmonic:1@50 E:melodic:1 C:arpM:1@48 G:arpM:2 E:arpm:2',76),
    MOT('Right-hand pattern p-i-m-a on open strings','Thumb on the 6th string, i-m-a on 3rd, 2nd and 1st.',[40,55,59,64,59,55,40,55,59,64,59,55],.5,72),
    ETU('Étude: Arpeggio in C (original)','p-i-m-i over a chord progression.',{pc:0,mode:'maj',root:48,prog:P_LONG,pat:[0,2,3,2],b:.5,bpm:72}),
    ETU('Étude: Melody in A minor (original)','Rest-stroke melody, i-m alternation.',{pc:9,mode:'min',root:57,prog:P_MIN,pat:[0,1,2,1],b:1,bpm:72})]},
  g3:{focus:['Second and fifth positions; shifting with a guide finger','Slurs: hammer-ons and pull-offs','Half barré in first position','Tone colour: sul tasto and sul ponticello'],
   books:['Fernando Sor: Op. 60','Matteo Carcassi: Method, Op. 59 (studies)','Mauro Giuliani: Op. 50'],
   items:[...SCL('A:major:2@45 F:major:2 G:major:2 E:natural:2 B:harmonic:1@47 F#:harmonic:1@54 E:chromatic:1@52 G:dom7:1 A:arpM:2@45 B:arpm:1@47',84),
    POS('Shift to 5th position on the 1st string','One finger per fret; slide on the 1st finger to position V.',64,[1,5],[0,1,2,3],72,0),
    ETU('Étude: Barcarolle in G (original)','p-i-m-a arpeggios with a singing top note.',{pc:7,mode:'maj',root:43,prog:P_LONG,pat:[0,2,3,4],b:.5,bpm:72}),
    ETU('Étude: Andante in E minor (original)','Legato melody using slurs.',{pc:4,mode:'min',root:52,prog:P_MIN,pat:[0,1,2,3],b:.5,bpm:76})]},
  g4:{focus:['Positions up to VII; full barré','Three-octave E major scale','Arpeggios p-i-m-a-m-i at speed','Natural harmonics at the 12th, 7th and 5th frets'],
   books:['Matteo Carcassi: 25 Melodic and Progressive Studies, Op. 60 (early studies)','Fernando Sor: Op. 31 (selected)'],
   items:[...SCL('E:major:3 Bb:major:2 Eb:major:2 F#:natural:2 C:melodic:2 G:harmonic:2 A:chromatic:2@45 A:dom7:2@45 E:dim7:1 F:arpM:2 C:arpm:2 C:major:1@48/thirds',92),
    POS('Positions II to VII on the 2nd string','One finger per fret; the thumb travels behind the neck.',59,[2,5,7],[0,1,2,3],72,0),
    ETU('Étude: Arpeggio study in A minor (original)','p-i-m-a-m-i; even right hand.',{pc:9,mode:'min',root:45,prog:P_MIN,pat:[[0,2,3,4,3,2]],b:.5,bpm:80}),
    ETU('Étude: Allegretto in D (original)','Melody and bass in first and second position.',{pc:2,mode:'maj',root:50,prog:P_LONG,pat:[0,1,2,3],b:.5,bpm:84})]},
  g5:{focus:['Positions up to IX; scales in broken thirds','Three-octave G major','Tremolo p-a-m-i (preparation)','Artificial harmonics'],
   books:['Matteo Carcassi: 25 Studies, Op. 60','Fernando Sor: Op. 35 and Op. 31 (selected)','Dionisio Aguado: Method studies'],
   items:[...SCL('G:major:3 F:major:3 B:major:2 C#:melodic:2 D:melodic:2 E:melodic:3 F:chromatic:2 D:dom7:2 G:dim7:2 B:arpM:2 D:arpm:2 G:major:2/thirds',100),
    POS('Up to position IX on the 1st string','Guide-finger shifts II → V → IX.',64,[2,5,9],[0,1,2,3],76,0),
    ETU('Étude: Scherzo in E (original)','Fast scale runs through the positions.',{pc:4,mode:'maj',root:52,prog:P_LONG,pat:[[0,1,2,3,4,3,2,1]],b:.5,bpm:88}),
    ETU('Étude: Elegy in D minor (original)','Singing line across the upper positions.',{pc:2,mode:'min',root:50,prog:P_MIN,pat:[0,2,4,6],b:1,bpm:66})]},
  g6:{focus:['Three-octave scales in several keys; thirds and sixths','Positions to XII','Tremolo and rasgueado','Ornaments: mordents and trills with slurs'],
   books:['Matteo Carcassi: 25 Studies, Op. 60 (later studies)','Fernando Sor: Op. 6 and Op. 29 (selected)','Mauro Giuliani: Op. 48 (selected)'],
   items:[...SCL('A:major:3@45 Ab:major:2 F#:harmonic:2 G:melodic:3 A:melodic:2@45 E:chromatic:3 C:dom7:2@48 B:dim7:2 E:arpM:3 A:arpm:2@45 E:major:2/thirds',108),
    POS('Positions V, IX and XII on the 1st and 2nd strings','Arrive in tune, then play; the thumb leads each shift.',64,[5,9,12],[0,1,2,3],80,0),
    ETU('Étude: Grand arpeggio in E (original)','Six-string arpeggio sweeps.',{pc:4,mode:'maj',root:40,prog:P_LONG,pat:[[0,1,2,3,4,5,4,3]],b:.5,bpm:84}),
    ETU('Étude: Fantasia in B minor (original)','Upper-position melody with a light, even touch.',{pc:11,mode:'min',root:59,prog:P_MIN,pat:[0,1,2,3],b:.5,bpm:84})]}}};
const GRADE_KEYS=['prelim','g1','g2','g3','g4','g5','g6'];
Object.assign(GRADES,{prelim:{n:'Preliminary',lv:'beginner',pass:80},g1:{n:'Grade 1',lv:'beginner',pass:80},g2:{n:'Grade 2',lv:'intermediate',pass:80},
 g3:{n:'Grade 3',lv:'intermediate',pass:85},g4:{n:'Grade 4',lv:'intermediate',pass:85},g5:{n:'Grade 5',lv:'advanced',pass:85},g6:{n:'Grade 6',lv:'advanced',pass:90}});
for(const id of ['cello','bass','guitar']){
 for(const g of ['prelim','g1'])PATHS[id][g].forEach(st=>{st.sec=st.k==='scale'&&!/^Study/.test(st.t)?'scale':/^Study/.test(st.t)?'etude':'tech'});
 for(const g of ['g2','g3','g4','g5','g6']){PATHS[id][g]=GR[id][g].items}
}
const GINFO={cello:{prelim:{focus:['Holding the cello and bow; open strings','First-position finger patterns on each string','One-octave scales in D, G and C'],books:[]},g1:{focus:['First position on all four strings with extensions','Two-octave C major; first minor scales','Simple slurs and string crossings'],books:['Sebastian Lee: 40 Easy Studies, Op. 101 (first studies)']}},
 bass:{prelim:{focus:['Holding the bass and bow; open strings','Simandl first position (1-2-4)','One-octave G and F major'],books:[]},g1:{focus:['Half and first positions on all strings','Minor scales; first arpeggios','Even pizzicato and arco'],books:['Franz Simandl: New Method, Part 1 (first exercises)']}},
 guitar:{prelim:{focus:['Posture; rest stroke with i and m','Thumb (p) on the bass strings','First-position notes on the top three strings'],books:[]},g1:{focus:['First position on all six strings','Two-octave G major and E minor','p-i-m arpeggios'],books:['Fernando Sor: Op. 60 (first lessons)']}}};
for(const id in GR)for(const g in GR[id])GINFO[id][g]={focus:GR[id][g].focus,books:GR[id][g].books};
