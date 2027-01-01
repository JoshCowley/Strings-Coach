/* ---------- Bowing technique (cello and double bass) ----------
   Each exercise note: [midi, beats, "options"] — d / u bow mark, s slur start, e slur end, . short (staccato),
   b0-.5 = the part of the bow used (0 frog … 1 tip). Mostly open strings, so the attention is on the bow. */
function BW(t,f,fifths,bpm,list){
 const seq=list.map(([m,b,o=''])=>{const x={};for(const w of o.split(/\s+/)){if(w==='d')x.bow='down';else if(w==='u')x.bow='up';else if(w==='s')x.sl=1;else if(w==='e')x.sle=1;else if(w==='.')x.stac=1;else if(w[0]==='b'){const [a,c]=w.slice(1).split('-').map(Number);x.bp=[a,c]}}return [m,b,null,x]});
 return{k:'notes',sec:'bow',t,f,fifths,bpm,seq};
}
const rp=(n,a)=>Array.from({length:n},()=>a).flat();
function bowStrand(S,id){ /* S: open strings low → high */
 const [s1,s2,s3,s4]=S,A=s4,D=s3,G=s2,fx=id==='bass'?1:2; /* key of D for cello, G for bass */
 const sc=id==='bass'?[43,45,47,48,50,52,54,55]:[50,52,54,55,57,59,61,62]; /* one-octave scale on the top two strings */
 return{
  prelim:[
   BW('Whole bows on open strings','Frog to tip and back: slow, straight, the same sound all the way.',0,60,[[A,4,'d b0-1'],[A,4,'u b1-0'],[D,4,'d b0-1'],[D,4,'u b1-0'],[G,4,'d b0-1'],[G,4,'u b1-0']]),
   BW('Lower half and upper half','Four notes in the lower half, then four in the upper half: keep the bow parallel to the bridge.',0,66,[...rp(2,[[A,1,'d b0-.5'],[A,1,'u b.5-0']]),...rp(2,[[A,1,'d b.5-1'],[A,1,'u b1-.5']]),[D,4,'d b0-1']])],
  g1:[
   BW('Two-note slurs','Two notes in one bow: divide the bow evenly between them.',0,66,[...rp(2,[[A,1,'d s b.2-.5'],[A,1,'e b.5-.8'],[A,1,'u s b.8-.5'],[A,1,'e b.5-.2']]),...rp(2,[[D,1,'d s b.2-.5'],[A,1,'e b.5-.8'],[A,1,'u s b.8-.5'],[D,1,'e b.5-.2']]),[D,4,'d b0-1']]),
   BW('String crossings from the arm','Change string by moving the whole arm level, in the middle of the bow.',0,66,[...rp(3,[[D,1,'d b.3-.7'],[A,1,'u b.7-.3']]),...rp(3,[[G,1,'d b.3-.7'],[D,1,'u b.7-.3']]),[G,4,'d b0-1']])],
  g2:[
   BW('Détaché in the middle of the bow','Short, even strokes; the bow stays on the string.',fx,80,[...sc.map((m,i)=>[m,.5,(i%2?'u b.6-.4':'d b.4-.6')]),...sc.slice().reverse().map((m,i)=>[m,.5,(i%2?'u b.6-.4':'d b.4-.6')]),[sc[0],2,'d b0-.8']]),
   BW('Four-note slurs','Four notes to a bow: plan the bow so each note gets a quarter.',fx,72,[...sc.map((m,i)=>[m,1,(i%4===0?(i%8?'u ':'d ')+'s':i%4===3?'e':'')]),[sc[0],4,'d b0-1']]),
   BW('Hooked bowing','Dotted rhythm in one bow: stop briefly, then the short note in the same direction.',0,72,[...rp(2,[[A,.75,'d b.3-.55'],[A,.25,'d . b.6-.68'],[A,.75,'u b.68-.43'],[A,.25,'u . b.38-.3']]),...rp(2,[[D,.75,'d b.3-.55'],[D,.25,'d . b.6-.68'],[D,.75,'u b.68-.43'],[D,.25,'u . b.38-.3']]),[D,4,'d b0-1']])],
  g3:[
   BW('Retakes: two down-bows','After the first down-bow, lift and circle back to the frog for the next one.',0,63,[...rp(3,[[A,1,'d b0-.45'],[A,1,'d b0-.45'],[A,2,'u b.9-0']]),[D,4,'d b0-1']]),
   BW('Martelé in the upper half','Bite at the start of each note, then release; stop between notes.',0,72,[...rp(4,[[A,1,'d . b.55-.8'],[A,1,'u . b.8-.55']]),[D,4,'d b0-1']]),
   BW('Spiccato preparation','Small, short strokes at the balance point, letting the bow just leave the string.',0,80,[...rp(4,[[A,.5,'d . b.36-.44'],[A,.5,'u . b.44-.36']]),...rp(4,[[D,.5,'d . b.36-.44'],[D,.5,'u . b.44-.36']]),[D,2,'d b0-.7']])],
  g4:[
   BW('Bow distribution: save the bow','A long note then two short ones: use less bow on the short notes so the next long note starts in the right place.',0,72,[...rp(3,[[A,2,'d b.1-.8'],[A,1,'u b.8-.45'],[A,1,'d b.45-.8'],[A,2,'u b.8-.1'],[A,1,'d b.1-.45'],[A,1,'u b.45-.1']]),[D,4,'d b0-1']]),
   BW('Fast détaché','Even semiquavers from the forearm in the middle of the bow (sautillé preparation).',fx,96,[...sc.flatMap(m=>[[m,.25,'d b.46-.54'],[m,.25,'u b.54-.46'],[m,.25,'d b.46-.54'],[m,.25,'u b.54-.46']]),[sc[0],2,'d b0-.8']]),
   BW('Slurred string crossings','Rock between two strings within one bow: wrist and arm level change, the bow keeps moving.',0,72,[...rp(4,[[D,.5,'d s b.3-.4'],[A,.5,'b.4-.5'],[D,.5,'b.5-.6'],[A,.5,'e b.6-.7'],[D,.5,'u s b.7-.6'],[A,.5,'b.6-.5'],[D,.5,'b.5-.4'],[A,.5,'e b.4-.3']]),[D,4,'d b0-1']])],
  g5:[
   BW('Spiccato across strings','Bounced strokes at the balance point, crossing strings from the arm.',0,92,[...rp(4,[[G,.5,'d . b.37-.45'],[D,.5,'u . b.45-.37'],[A,.5,'d . b.37-.45'],[D,.5,'u . b.45-.37']]),[G,2,'d b0-.7']]),
   BW('Portato (louré)','Several notes in one bow, each gently pulsed without stopping the bow.',fx,66,[...sc.map((m,i)=>[m,1,(i%4===0?(i%8?'u ':'d ')+'s .':i%4===3?'e .':'.')]),[sc[0],4,'d b0-1']]),
   BW('Crescendo with bow speed','Whole bows: start slow and light, then use faster bow and more weight.',0,56,[[A,4,'d b0-1'],[A,4,'u b1-0'],[D,4,'d b0-1'],[D,4,'u b1-0']])],
  g6:[
   BW('Ricochet preparation','Groups of three thrown in one down-bow in the upper half, then a straight up-bow.',0,80,[...rp(4,[[A,.5,'d s . b.6-.67'],[A,.5,'. b.67-.74'],[A,.5,'e . b.74-.81'],[A,.5,'u b.81-.6']]),[D,4,'d b0-1']]),
   BW('Collé at the frog','Tiny pinched strokes at the frog: the fingers start the note.',0,76,[...rp(8,[[A,.5,'d . b0-.06'],[A,.5,'u . b.06-0']]),[D,4,'d b0-1']]),
   BW('Mixed bowing: two slurred, two separate','Plan the bow: two notes in one bow, then two separate notes.',fx,88,[...sc.flatMap((m,i)=>[[m,.5,'d s b.35-.5'],[m,.5,'e b.5-.65'],[m,.5,'u b.65-.5'],[m,.5,'d b.5-.65']]),[sc[0],2,'u b.65-0']])],
  g7:[
   BW('Up-bow staccato','Four short notes in one up-bow, each stopped by a small pinch of the index finger; then a full down-bow back.',0,72,[...rp(4,[[A,.25,'u s . b.9-.8'],[A,.25,'. b.8-.7'],[A,.25,'. b.7-.6'],[A,.25,'e . b.6-.5'],[A,1,'d b.5-.9']]),[D,4,'d b0-1']]),
   BW('Bariolage','Fast slurred crossings between two open strings: the arm hardly moves and the wrist does the work.',0,76,[...rp(4,[[D,.25,'d s b.4-.45'],[A,.25,'b.45-.5'],[D,.25,'b.5-.55'],[A,.25,'e b.55-.6'],[D,.25,'u s b.6-.55'],[A,.25,'b.55-.5'],[D,.25,'b.5-.45'],[A,.25,'e b.45-.4']]),[D,2,'d b0-.6']]),
   BW('The slowest bow','Eight beats to each bow at a full, even sound: steady speed, weight and contact point.',0,60,[[G,8,'d b0-1'],[G,8,'u b1-0'],[D,8,'d b0-1'],[D,8,'u b1-0']])],
  g8:[
   BW('Flying spiccato','Several bounced notes in one up-bow near the balance point, then a down-bow to reset.',0,84,[...rp(4,[[D,.25,'u s . b.5-.47'],[D,.25,'. b.47-.44'],[D,.25,'. b.44-.41'],[D,.25,'e . b.41-.38'],[A,1,'d b.38-.5']]),[D,4,'d b0-1']]),
   BW('Ricochet across four strings','One thrown down-bow bounces across all four strings, then one up-bow bounces back.',0,80,[...rp(4,[[s1,.25,'d s . b.6-.63'],[G,.25,'. b.63-.66'],[D,.25,'. b.66-.69'],[A,.25,'e . b.69-.72'],[A,.25,'u s . b.72-.69'],[D,.25,'. b.69-.66'],[G,.25,'. b.66-.63'],[s1,.25,'e . b.63-.6']]),[s1,4,'d b0-1']]),
   BW('Martelé to détaché at speed','Each scale note twice: an accented martelé stroke, then a free détaché stroke.',fx,96,[...sc.flatMap(m=>[[m,.5,'d . b.4-.55'],[m,.5,'u b.55-.4']]),[sc[0],2,'d b0-1']])]};
}
const BOWS={cello:bowStrand([36,43,50,57],'cello'),bass:bowStrand([28,33,38,43],'bass')};
for(const id in BOWS)for(const g in BOWS[id])PATHS[id][g].push(...BOWS[id][g]);

