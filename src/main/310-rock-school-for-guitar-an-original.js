/* ===== Rock school for guitar (Dec 2026): an original graded rock program, Rock Debut to Rock Grade 8 =====
   Modelled on how graded rock syllabuses are built (for example Rockschool, which AMEB offers in Australia): three pieces,
   technical work (scales, chords, a riff), session skills (improvising over a backing), ear tests and musicianship
   questions at every grade. Not an official syllabus. Every piece, riff, exercise and question here was written for
   Strings Coach; nothing is taken from any exam book.
   Music is written as sounding pitch (guitar sounds an octave below written): E2 = open 6th string, E4 = open 1st string.
   Tokens: pitch+length (E2q), chord by name in braces ({E5}e, {Am}h) or pitches joined with + (E2+B2q), rest r (rq).
   Lengths w h q e s, a dot adds half. ! after a token = palm-muted / short. ( before a note starts a slur (hammer-on,
   pull-off or slide), ) after a note ends it. | is a bar line and every bar is checked. */
{
const RK_G=['rk0','rk1','rk2','rk3','rk4','rk5','rk6','rk7','rk8'];
Object.assign(GRADES,{rk0:{n:'Rock Debut',lv:'beginner',pass:80},rk1:{n:'Rock Grade 1',lv:'beginner',pass:80},rk2:{n:'Rock Grade 2',lv:'intermediate',pass:80},
 rk3:{n:'Rock Grade 3',lv:'intermediate',pass:85},rk4:{n:'Rock Grade 4',lv:'intermediate',pass:85}});
Object.assign(SC,{blues:{n:'blues scale',iv:[0,3,5,6,7,10],lt:[0,2,3,4,4,6],par:9},
 m7arp:{n:'minor 7th arpeggio',iv:[0,3,7,10],lt:[0,2,4,6],par:9},maj7arp:{n:'major 7th arpeggio',iv:[0,4,7,11],lt:[0,2,4,6],par:0}});
/* chord voicings, sounding MIDI, low string first */
const RK_CH={E5:[40,47],A5:[45,52],D5:[50,57],G5:[43,50],C5:[48,55],B5:[47,54],
 'E5+':[40,47,52],'G5+':[43,50,55],'A5+':[45,52,57],'C5+':[48,55,60],'D5+':[50,57,62],'B5+':[47,54,59],'F5+':[41,48,53],'F#5+':[42,49,54],
 Em:[40,47,52,55,59,64],G:[43,47,50,55,59,67],C:[48,52,55,60,64],D:[50,57,62,66],A:[45,52,57,61,64],Am:[45,52,57,60,64],E:[40,47,52,56,59,64],Dm:[50,57,62,65],
 Am7:[45,52,55,60,64],Em7:[40,47,52,55,62,64],Dm7:[50,57,60,65],A7:[45,52,55,61,64],D7:[50,57,60,66],E7:[40,47,50,56,59,64],
 Cmaj7:[48,52,55,59,64],Fmaj7:[53,57,60,64],G7:[43,47,50,55,59,65],Bm7:[47,54,57,62,66],
 'F-b':[41,48,53,57,60,65],'G-b':[43,50,55,59,62,67],'Am-b':[45,52,57,60,64,69],'Bm-b':[47,54,59,62,66],'C-b':[48,55,60,64,67],'D-b':[50,57,62,66,69]};
const RK_NAT={C:0,D:2,E:4,F:5,G:7,A:9,B:11},RK_LEN={w:4,h:2,q:1,e:.5,s:.25};
const rkBase=n=>String(n).replace(/-b$/,'').replace(/\+$/,'');
/* chord symbol -> root pitch class and the intervals a backing band plays */
function rkChordInfo(name){const m=/^([A-G])([#b]?)(.*)$/.exec(rkBase(name));if(!m)return null;
 const pc=(RK_NAT[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)+12)%12,q=m[3];
 const iv={'5':[0,7],'5+':[0,7],m:[0,3,7],m7:[0,3,7,10],'7':[0,4,7,10],maj7:[0,4,7,11],sus4:[0,5,7],sus2:[0,2,7],'9':[0,4,7,10,14],add9:[0,4,7,14],madd9:[0,3,7,14],m7b5:[0,3,6,10],'6':[0,4,7,9],'7#9':[0,4,7,10,15],dim7:[0,3,6,9]}[q]||[0,4,7];return{pc,iv}}
/* parse one section: returns events {q,qd,ms,nm,stac,sl,sle} relative to the section start */
function rkParse(src,barQ,fifths,tag){const ev=[],err=[];let q=0,bars=0;
 src.split('|').map(s=>s.trim()).forEach((bar,bi,all)=>{if(!bar){if(bi!==all.length-1)err.push(`${tag}: empty bar ${bi+1}`);return}let bq=0;
  for(let tok of bar.split(/\s+/)){let sl=0,sle=0,stac=0;
   if(tok[0]==='('){sl=1;tok=tok.slice(1)}if(tok.endsWith(')')){sle=1;tok=tok.slice(0,-1)}if(tok.endsWith('!')){stac=1;tok=tok.slice(0,-1)}
   const dm=/([whqes])(\.?)$/.exec(tok);if(!dm){err.push(`${tag}: bad token ${tok}`);continue}
   const len=RK_LEN[dm[1]]*(dm[2]?1.5:1),body=tok.slice(0,dm.index);let ms=[],nm=[];
   if(body==='r'){bq+=len;continue}
   if(body[0]==='{'){const c=RK_CH[body.slice(1,-1)];if(!c){err.push(`${tag}: unknown chord ${body}`);continue}ms=c.slice();nm=c.map(m=>spell(m,fifths));ev.push({q:q+bq,qd:len,ms,nm,stac,sl,sle,ch:body.slice(1,-1)});bq+=len;continue}
   for(const p of body.split('+')){const pm=/^([A-G])(#|b)?(\d)$/.exec(p);if(!pm){err.push(`${tag}: bad pitch ${p}`);continue}
    const alt=pm[2]==='#'?1:pm[2]==='b'?-1:0;ms.push(12*(+pm[3]+1)+RK_NAT[pm[1]]+alt);nm.push({step:pm[1],alt})}
   if(ms.length)ev.push({q:q+bq,qd:len,ms,nm,stac,sl,sle});bq+=len}
  if(Math.abs(bq-barQ)>1e-6)err.push(`${tag}: bar ${bi+1} has ${bq} beats, not ${barQ}`);q+=barQ;bars++});
 return{ev,err,bars,len:q}}
/* drum and bass grooves: positions in quarter notes inside one bar */
const RK_GROOVE={
 rock:{len:4,k:[0,2,2.5],s:[1,3],h:[0,.5,1,1.5,2,2.5,3,3.5],b:[[0,0,.45],[.5,0,.45],[1,0,.45],[1.5,0,.45],[2,0,.45],[2.5,0,.45],[3,0,.45],[3.5,0,.45]],pad:'stab'},
 punk:{len:4,k:[0,1.5,2,3.5],s:[1,3],h:[0,.5,1,1.5,2,2.5,3,3.5],b:[[0,0,.45],[.5,0,.45],[1,0,.45],[1.5,0,.45],[2,0,.45],[2.5,0,.45],[3,0,.45],[3.5,0,.45]],pad:'none'},
 half:{len:4,k:[0,1.5],s:[2],h:[0,.5,1,1.5,2,2.5,3,3.5],b:[[0,0,1.4],[1.5,0,.45],[2,0,1.9]],pad:'stab'},
 ballad:{len:4,k:[0,2.5],s:[2],h:[0,1,2,3],b:[[0,0,1.9],[2,7,1.9]],pad:'hold'},
 shuffle:{len:6,k:[0,3],s:[1.5,4.5],h:[0,1,1.5,2.5,3,4,4.5,5.5],b:[[0,0,.95],[1,0,.45],[1.5,7,.95],[2.5,7,.45],[3,9,.95],[4,9,.45],[4.5,7,.95],[5.5,7,.45]],pad:'none'},
 funk:{len:4,k:[0,.75,2.5],s:[1,3],g:[1.75,3.75],h:[0,.25,.5,.75,1,1.25,1.5,1.75,2,2.25,2.5,2.75,3,3.25,3.5,3.75],b:[[0,0,.2],[.75,12,.2],[1.5,0,.2],[2.5,10,.4],[3.25,12,.2]],pad:'none'},
 gallop:{len:4,k:[0,.5,.75,1,1.5,1.75,2,2.5,2.75,3,3.5,3.75],s:[1,3],h:[0,1,2,3],b:[[0,0,.45],[.5,0,.2],[.75,0,.2],[1,0,.45],[1.5,0,.2],[1.75,0,.2],[2,0,.45],[2.5,0,.2],[2.75,0,.2],[3,0,.45],[3.5,0,.2],[3.75,0,.2]],pad:'none'}};
/* ---------- the pieces (all original) ---------- */
const RK_PIECES=[
/* Rock Debut: 4/4, minims and crotchets, open position, the low strings and first open chords */
{id:'rd-a',g:'rk0',t:'Low Road',style:'Rock riff',bpm:76,ts:[4,4],fifths:1,key:'E minor',groove:'rock',form:['A','A','B','A2'],formName:'A A B A',
 f:'A riff on the 6th and 5th strings: let each crotchet ring for its full beat, and mute the other strings with the side of your picking hand.',
 th:['A riff is a short repeated pattern that the whole song is built on.','Most notes (E, G, A, B and D) come from the E minor pentatonic scale; section B adds C.','The last A section ends on E, the key note, so it sounds finished.'],
 S:{A:'E2q E2q G2q E2q | A2q A2q G2h | E2q E2q G2q A2q | B2h A2h |',B:'A2q A2q C3q A2q | D3q C3q A2h | E2q G2q A2q B2q | E2w |',A2:'E2q E2q G2q E2q | A2q A2q G2h | E2q G2q A2q G2q | E2w |'},
 C:{A:['E5','A5 G5','E5','B5 A5'],B:['A5','D5 C5','E5','E5'],A2:['E5','A5 G5','E5','E5']}},
{id:'rd-b',g:'rk0',t:'Open Highway',style:'Pop rock (strummed chords)',bpm:72,ts:[4,4],fifths:1,key:'E minor',groove:'rock',form:['A','A','B'],formName:'A A B',
 f:'Strum down on every minim and crotchet. Change chord on the last half of the beat before, so the new chord lands on time.',
 th:['Each chord box shows where your fingers go; the chord symbol above the music names the chord.','Em, C, G and D share notes, which is why they sound good one after another.','The song finishes on Em, the home chord.'],
 S:{A:'{Em}h {Em}h | {C}h {C}h | {G}h {G}h | {D}q {D}q {D}h |',B:'{Am}h {Am}q {Am}q | {C}h {C}h | {Em}h {D}h | {Em}w |'}},
{id:'rd-c',g:'rk0',t:'Three Note Stomp',style:'Blues rock melody',bpm:72,ts:[4,4],fifths:0,key:'A minor',groove:'half',form:['A','B','A','B'],formName:'A B A B',
 f:'A melody on the D and G strings from the A minor pentatonic scale. One finger per fret: 2nd finger for fret 2, 3rd finger for fret 3.',
 th:['The A minor pentatonic scale has five notes: A, C, D, E and G.','Every phrase is four bars long, and the B section answers the A section.','The tune ends on A, the key note.'],
 S:{A:'A3q A3q G3q E3q | G3h A3h | C4q A3q G3q E3q | D3w |',B:'E3q G3q A3q G3q | E3h D3h | E3q G3q A3q C4q | A3w |'},
 C:{A:['Am','Am C','Am','Dm'],B:['C','Em Dm','C','Am']}},
/* Rock Grade 1: quavers, two-note power chords, natural minor and major pentatonic */
{id:'r1-a',g:'rk1',t:'Garage Door',style:'Garage rock (power chords)',bpm:80,ts:[4,4],fifths:1,key:'E minor',groove:'punk',form:['A','A','B','A2'],formName:'A A B A',
 f:'Two-note power chords: 1st finger on the root, 3rd finger two frets up on the next string. Down-strokes on every quaver keep the drive even.',
 th:['A power chord is the root and the 5th only, so it is neither major nor minor.','The shape moves without changing: E5, G5 and A5 all use the same fingers.','Quavers are half a beat: count “1 and 2 and”.'],
 S:{A:'{E5}e {E5}e {E5}e {E5}e {G5}q {A5}q | {E5}e {E5}e {E5}e {E5}e {D5}h | {E5}e {E5}e {E5}e {E5}e {G5}q {A5}q | {C5}q {C5}q {B5}h |',
  B:'{A5}e {A5}e {A5}e {A5}e {C5}q {D5}q | {A5}e {A5}e {A5}q {G5}h | {A5}e {A5}e {A5}e {A5}e {C5}q {D5}q | {B5}w |',
  A2:'{E5}e {E5}e {E5}e {E5}e {G5}q {A5}q | {E5}e {E5}e {E5}e {E5}e {D5}h | {E5}e {E5}e {E5}e {E5}e {G5}q {A5}q | {E5}w |'}},
{id:'r1-b',g:'rk1',t:'Saturday Riff',style:'Classic rock riff',bpm:84,ts:[4,4],fifths:0,key:'A minor',groove:'rock',form:['A','A','B','A'],formName:'A A B A',
 f:'A quaver riff that keeps returning to the open A string. Alternate down and up strokes, and keep the open A short and tight.',
 th:['The riff uses the A natural minor scale: A, B, C, D, E, F, G.','Returning to one note between the others is called a pedal note.','Section B moves the same idea up to start on D.'],
 S:{A:'A2e A2e C3e A2e D3e A2e C3e A2e | G2e G2e A2e G2e C3q A2q | A2e A2e C3e A2e D3e A2e C3e A2e | E3e D3e C3e A2e G2q A2q |',
  B:'D3e D3e F3e D3e G3e D3e F3e D3e | C3e C3e E3e C3e G3q E3q | A2e A2e C3e A2e D3e A2e C3e A2e | E3q D3q A2h |'},
 C:{A:['Am','G','Am','Am'],B:['Dm','C','Am','Em Am']}},
{id:'r1-c',g:'rk1',t:'Northern Lights',style:'Rock ballad (picked chords)',bpm:72,ts:[4,4],fifths:0,key:'A minor',groove:'ballad',form:['A','A','B','E'],formName:'A A B, then an ending',
 f:'Hold each chord shape down for the whole bar and pick the notes one at a time, letting them ring into each other.',
 th:['Picking the notes of a chord one by one is called an arpeggio.','The E major chord in section B has G♯, which pulls strongly back to A minor.','The ending slows the harmony to one chord: Am.'],
 S:{A:'A2e E3e A3e C4e E4e C4e A3e E3e | C3e E3e G3e C4e E4e C4e G3e E3e | G2e D3e G3e B3e D4e B3e G3e D3e | E2e B2e E3e G3e B3e G3e E3e B2e |',
  B:'D3e A3e D4e F4e D4e A3e D4e A3e | A2e E3e A3e C4e E4e C4e A3e E3e | D3e A3e D4e F4e D4e A3e D4e A3e | E2e B2e E3e G#3e B3e G#3e E3e B2e |',
  E:'D3e A3e D4e F4e D4e A3e D4e A3e | E2e B2e E3e G#3e B3e G#3e E3e B2e | A2e E3e A3e C4e E4e C4e A3e E3e | {Am}w |'},
 C:{A:['Am','C','G','Em'],B:['Dm','Am','Dm','E'],E:['Dm','E','Am','Am']}},
/* Rock Grade 2: three-note power chords up the neck, palm muting, rests and syncopation */
{id:'r2-a',g:'rk2',t:'Chugging Along',style:'Hard rock (palm-muted)',bpm:90,ts:[4,4],fifths:1,key:'E minor',groove:'rock',form:['A','A','B','A2'],formName:'A A B A',
 f:'Rest the side of your picking hand on the strings by the bridge for the low E chug (the short notes), then lift it for the big chords.',
 th:['Palm muting (P.M. in TAB) makes notes short and thick: here the staccato notes are the muted ones.','Three-note power chords add the octave of the root on top.','Bar 4 puts chords on the “and” between beats: this is syncopation.'],
 S:{A:'E2e! E2e! E2e! E2e! {G5+}q {A5+}q | E2e! E2e! E2e! E2e! {D5+}q. {C5+}e | E2e! E2e! E2e! E2e! {G5+}q {A5+}q | E2e! E2e! {G5+}e {G5+}e re {A5+}e re {A5+}e |',
  B:'{C5+}h {D5+}h | {E5+}q. {E5+}e re {D5+}e {C5+}q | {C5+}h {D5+}h | {B5+}w |',
  A2:'E2e! E2e! E2e! E2e! {G5+}q {A5+}q | E2e! E2e! E2e! E2e! {D5+}q. {C5+}e | E2e! E2e! E2e! E2e! {G5+}q {A5+}q | {E5+}w |'},
 C:{A:['E5','E5 D5','E5','E5 A5'],A2:['E5','E5 D5','E5','E5']}},
{id:'r2-b',g:'rk2',t:'Sunburst',style:'Pop rock melody',bpm:92,ts:[4,4],fifths:0,key:'C major',groove:'rock',form:['A','A2','B','A2'],formName:'A A B A',
 f:'A bright melody from the C major pentatonic scale. Feel the rests: the note after a rest lands on the “and”.',
 th:['The C major pentatonic scale has five notes: C, D, E, G and A.','A dotted crotchet lasts one and a half beats; the quaver after it lands on the “and” of beat 2.','The B section starts on the F chord (chord IV), which gives the song a lift.'],
 S:{A:'C4q D4e E4e re G4e E4q | D4e C4e D4q A3h | C4q D4e E4e re G4e A4q | G4e E4e D4e C4e D4h |',
  A2:'C4q D4e E4e re G4e E4q | D4e C4e D4q A3h | C4q D4e E4e re G4e A4q | G4e E4e D4e D4e C4h |',
  B:'A4q. G4e E4q D4q | E4q. D4e C4h | A3q. C4e D4q E4q | G4q. E4e D4h |'},
 C:{A:['C','Am','C','G'],A2:['C','Am','C','G C'],B:['F','C','Am','G']}},
{id:'r2-c',g:'rk2',t:'Night Drive',style:'Minor rock riff',bpm:88,ts:[4,4],fifths:-2,key:'G minor',groove:'half',form:['A','A','B','A2'],formName:'A A B A',
 f:'A riff from the G minor pentatonic scale. The TAB shows one fingering; also try it in the box at the 3rd fret, first finger on fret 3, keeping your hand in one place.',
 th:['A pentatonic “box” is one hand shape that covers the whole scale in one place on the neck.','Move the box up two frets and the same riff is in A minor.','The dotted-crotchet-and-quaver rhythm gives the riff its push.'],
 S:{A:'G2q. Bb2e C3q Bb2e G2e | Bb2e C3e D3q. C3e Bb2q | G2q. Bb2e C3q Bb2e G2e | F3e D3e C3e Bb2e G2h |',
  B:'C3q. D3e F3q D3e C3e | Bb2e C3e D3q. C3e Bb2q | G3q. F3e D3q C3e Bb2e | Bb2e C3e D3h. |',
  A2:'G2q. Bb2e C3q Bb2e G2e | Bb2e C3e D3q. C3e Bb2q | G2q. Bb2e C3q Bb2e G2e | {G5+}w |'},
 C:{A:['Gm','Gm','Gm','Gm F'],B:['Cm','Gm','Cm','D5'],A2:['Gm','Gm','Gm','Gm']}},
/* Rock Grade 3: 12/8 shuffle, dominant 7ths, barre chords, blues scale, hammer-ons and pull-offs */
{id:'r3-a',g:'rk3',t:'Shuffle Down',style:'Blues shuffle (12-bar)',bpm:117,ts:[12,8],fifths:3,key:'A (blues)',groove:'shuffle',form:['X','Y','Z1','X','Y','Z2'],formName:'12-bar blues, played twice',
 f:'Feel four long beats in every bar, each split long-short. Keep the root note down with your 1st finger and reach the 2nd note with your 3rd finger.',
 th:['12/8: four dotted-crotchet beats in a bar, each made of three quavers. A crotchet then a quaver gives the shuffle’s long-short swing.','The 12-bar blues: A7 for four bars, D7 for two, A7 for two, then E7, D7, A7 and a turnaround.','Bar 4 has a hammer-on from C to C♯: moving from the minor 3rd up to the major 3rd is a classic blues sound.'],
 S:{X:'A2q E3e A2q E3e A2q F#3e A2q F#3e | A2q E3e A2q E3e A2q F#3e A2q F#3e | A2q E3e A2q E3e A2q F#3e A2q F#3e | A2q E3e A2q E3e (C3e C#3e) E3e G3q. |',
  Y:'D3q A3e D3q A3e D3q B3e D3q B3e | D3q A3e D3q A3e D3q B3e D3q B3e | A2q E3e A2q E3e A2q F#3e A2q F#3e | A2q E3e A2q E3e A2q F#3e A2q F#3e |',
  Z1:'E2q B2e E2q B2e E2q C#3e E2q C#3e | D3q A3e D3q A3e D3q B3e D3q B3e | A2q E3e A2q E3e A2q F#3e A2q F#3e | E2q B2e E2q B2e {E7}q. rq. |',
  Z2:'E2q B2e E2q B2e E2q C#3e E2q C#3e | D3q A3e D3q A3e D3q B3e D3q B3e | A2q E3e A2q E3e A2q F#3e A2q F#3e | {A7}h. rh. |'},
 C:{X:['A7','A7','A7','A7'],Y:['D7','D7','A7','A7'],Z1:['E7','D7','A7','E7'],Z2:['E7','D7','A7','A7']}},
{id:'r3-b',g:'rk3',t:'Barre Room',style:'Indie rock (barre chords)',bpm:100,ts:[4,4],fifths:0,key:'A minor',groove:'rock',form:['A','A','B','A','B','A2'],formName:'A A B A B A',
 f:'Barre chords: lay the 1st finger flat across the strings, with the thumb low behind the neck. Release the pressure on the rests so the chords stop cleanly.',
 th:['An E-shape barre chord has its root on the 6th string; an A-shape barre chord has its root on the 5th string.','Sliding one barre shape along the neck gives every major or minor chord.','D major in an A minor song borrows from the Dorian mode, a common rock sound.'],
 S:{A:'{Am-b}q {Am-b}e {Am-b}e re {Am-b}e {Am-b}q | {F-b}q {F-b}e {F-b}e re {F-b}e {F-b}q | {C-b}q {C-b}e {C-b}e re {C-b}e {C-b}q | {G-b}q {G-b}e {G-b}e re {G-b}e {G-b}q |',
  B:'{D-b}h {C-b}h | {Bm-b}q. {Bm-b}e {Bm-b}h | {F-b}h {G-b}h | {Am-b}q {Am-b}q {G-b}q {G-b}q |',
  A2:'{Am-b}q {Am-b}e {Am-b}e re {Am-b}e {Am-b}q | {F-b}q {F-b}e {F-b}e re {F-b}e {F-b}q | {C-b}q {C-b}e {C-b}e re {C-b}e {G-b}q | {Am-b}w |'}},
{id:'r3-c',g:'rk3',t:'Quick Fingers',style:'Blues rock lead',bpm:92,ts:[4,4],fifths:0,key:'A minor',groove:'rock',form:['A','B','A','B2'],formName:'A B A B',
 f:'A lead line from the A blues scale with hammer-ons and pull-offs: pick only the first note of each slur. The TAB shows it in open position; try it in the box at the 5th fret too.',
 th:['A hammer-on (h in TAB) sounds a higher note by tapping a finger down; a pull-off (p) sounds a lower note by flicking a finger off.','E♭ is the “blue note” (the flattened 5th) of the A blues scale.','Section B starts high on E and works its way back down to A.'],
 S:{A:'(A3e C4e) A3q (G3e A3e) G3e E3e | (D3e Eb3e E3e) G3e A3h | (C4e D4e) C4e A3e (C4e D4e) E4q | D4e C4e (A3e C4e) A3h |',
  B:'E4q. D4e C4e A3e (G3e A3e) | C4e A3e G3e E3e (D3e Eb3e) E3q | E4q. D4e C4e A3e (G3e A3e) | C4e A3e (G3e A3e) E3h |',
  B2:'E4q. D4e C4e A3e (G3e A3e) | C4e A3e G3e E3e (D3e Eb3e) E3q | E4q. D4e C4e A3e (G3e A3e) | C4e A3e (G3e A3e) A3h |'},
 C:{A:['Am','Am','Am','Dm Am'],B:['Dm','Am','Dm','E7'],B2:['Dm','Am','Dm','Am']}},
/* Rock Grade 4: semiquavers, 7th chords, two fingerings, longer forms */
{id:'r4-a',g:'rk4',t:'Funk Street',style:'Funk rock',bpm:96,ts:[4,4],fifths:2,key:'E (Dorian)',groove:'funk',form:['A','A','B','A','B','A2'],formName:'A A B A B A',
 f:'Keep your picking hand moving down-up in semiquavers all the time, even through the rests: just miss the strings on the rests.',
 th:['Semiquavers are a quarter of a beat: count “1 e and a”.','Em7 and A7 together suggest the Dorian mode: a minor scale with a raised 6th (C♯ in E).','In funk the rests matter as much as the notes: they make the groove.'],
 S:{A:'E2s rs E3s rs E2s rs D3s E3s rs E2s G3s A3s G3s E3s D3s rs | E2s rs E3s rs E2s rs D3s E3s re (G3s A3s) B3e A3e | E2s rs E3s rs E2s rs D3s E3s rs E2s G3s A3s G3s E3s D3s rs | A2s rs A3s rs A2s rs G3s A3s B2s rs B3s rs B2s rs A3s B3s |',
  B:'{Em7}s rs re {Em7}s rs {Em7}s rs rq {A7}e. {A7}s | {Em7}s rs re {Em7}s rs {Em7}s rs rq {A7}e {A7}e | {Em7}s rs re {Em7}s rs {Em7}s rs rq {A7}e. {A7}s | {Bm7}e. {Bm7}s rq {A7}e. {A7}s rq |',
  A2:'E2s rs E3s rs E2s rs D3s E3s rs E2s G3s A3s G3s E3s D3s rs | E2s rs E3s rs E2s rs D3s E3s re (G3s A3s) B3e A3e | E2s rs E3s rs E2s rs D3s E3s rs E2s G3s A3s G3s E3s D3s rs | E2s rs E3s rs E2s rs D3s E3s {Em7}h |'},
 C:{A:['Em7','Em7','Em7','A7 B7'],A2:['Em7','Em7','Em7','Em7']}},
{id:'r4-b',g:'rk4',t:'Long Way Up',style:'Rock ballad with a solo',bpm:76,ts:[4,4],fifths:0,key:'C major',groove:'ballad',form:['A','A','B','A2'],formName:'Verse, verse, solo, last verse',
 f:'Picked 7th chords, then a solo with slides. In the solo, play the slid-to note without picking it again.',
 th:['A major 7th chord (Cmaj7) adds the 7th note of the major scale; a minor 7th (Am7) and a dominant 7th (G7) add the flattened 7th.','The solo moves to Fmaj7 (chord IV) and E7, which leads strongly to Am.','Here slides are shown with a slur; printed TAB marks them with / or \\.'],
 S:{A:'C3e G3e B3e E4e B3e G3e E3e G3e | A2e E3e G3e C4e E4e C4e G3e E3e | D3e A3e C4e F4e C4e A3e D3e A3e | G2e D3e G3e B3e F4e B3e G3e D3e |',
  B:'A4q. G4e (E4e G4e) A4q | G4q. F4e D4h | E4q. D4e (C4e D4e) E4q | F4e E4e D4e C4e D4h | A4q. G4e (E4e G4e) C5q | B4q. A4e G#4h | A4q G4e E4e (D4e E4e) C4q | D4h. rq |',
  A2:'C3e G3e B3e E4e B3e G3e E3e G3e | A2e E3e G3e C4e E4e C4e G3e E3e | D3e A3e C4e F4e G2e D3e G3e B3e | {Cmaj7}w |'},
 C:{A:['Cmaj7','Am7','Dm7','G7'],B:['Fmaj7','G7','Am7','Dm7 G7','Fmaj7','E7','Am7','Dm7 G7'],A2:['Cmaj7','Am7','Dm7 G7','Cmaj7']}},
{id:'r4-c',g:'rk4',t:'Overdrive',style:'Metal (gallop rhythm)',bpm:108,ts:[4,4],fifths:1,key:'E minor',groove:'gallop',form:['A','A','B','A','B','A2'],formName:'A A B A B A',
 f:'The gallop is one quaver and two semiquavers: down, down-up. Palm-mute the low E, then let the power chords ring.',
 th:['The gallop rhythm (quaver, semiquaver, semiquaver) is a classic metal pattern.','F5 is a semitone above E5: that half-step gives the riff its dark, Phrygian sound.','Section B is an E natural minor run in semiquavers, played in one position.'],
 S:{A:'E2e! E2s! E2s! E2e! E2s! E2s! {G5+}q {F#5+}q | E2e! E2s! E2s! E2e! E2s! E2s! {A5+}e {G5+}e {F5+}q | E2e! E2s! E2s! E2e! E2s! E2s! {G5+}q {F#5+}q | E2e! E2s! E2s! {D5+}e {C5+}e {B5+}h |',
  B:'E3s F#3s G3s A3s B3e A3e G3e F#3e E3q | D3s E3s F#3s G3s A3e G3e F#3e E3e D3q | G3s A3s B3s C4s D4e C4e B3e A3e B3q | {C5+}h {D5+}h |',
  A2:'E2e! E2s! E2s! E2e! E2s! E2s! {G5+}q {F#5+}q | E2e! E2s! E2s! E2e! E2s! E2s! {A5+}e {G5+}e {F5+}q | E2e! E2s! E2s! E2e! E2s! E2s! {G5+}q {F#5+}q | {E5+}w |'},
 C:{A:['E5','E5','E5','E5 B5'],B:['Em','D','G','C5 D5'],A2:['E5','E5','E5','E5']}}];
/* technical work: scales (from the scale builder) and short chord and riff exercises in the same notation as the pieces */
const RS=(t,o)=>Object.assign({k:'scale',sec:'rscale'},o,{t});
const RT=(t,o)=>Object.assign({k:'rock',sec:'rtech',ts:[4,4],fifths:0,groove:null},o,{t,S:{A:o.m},form:['A']});
const RK_TECH={
 rk0:[RS('E minor pentatonic scale, 1 octave',{f:'Open 6th string up to the open 4th: frets 0 and 3 only.',pc:4,type:'pentm',oct:1,root:40,bpm:70,id:'em-pent1'}),
  RS('A minor pentatonic scale, 1 octave',{f:'From the open 5th string; 2nd finger on fret 2, 3rd finger on fret 3.',pc:9,type:'pentm',oct:1,root:45,bpm:70,id:'am-pent1'}),
  RS('C major scale, 1 octave',{f:'Across four strings in first position.',pc:0,type:'major',oct:1,root:48,bpm:70,id:'c-maj1'}),
  RT('Chord changes: Em, C, G, D, Am',{f:'Move all the fingers of a chord together, and look ahead to the next shape.',bpm:66,fifths:1,id:'open-ch',m:'{Em}h {C}h | {G}h {D}h | {Am}h {C}h | {Em}w |'}),
  RT('Riff study: the low strings',{f:'Crotchets on the 6th and 5th strings with even down-strokes.',bpm:72,fifths:1,id:'riff0',groove:'rock',m:'E2q G2q A2q G2q | E2q E2q D3h | E2q G2q A2q B2q | A2q G2q E2h |'})],
 rk1:[RS('A natural minor scale, 1 octave',{f:'From the open 5th string; low 1st finger for C and F.',pc:9,type:'natural',oct:1,root:45,bpm:76,id:'a-nat1'}),
  RS('G major pentatonic scale, 2 octaves',{f:'From fret 3 on the 6th string to fret 3 on the 1st.',pc:7,type:'pentM',oct:2,root:43,bpm:76,id:'g-pentM2'}),
  RS('E minor pentatonic scale, 2 octaves',{f:'All six strings in first position.',pc:4,type:'pentm',oct:2,root:40,bpm:76,id:'em-pent2'}),
  RT('Power chords: E5, A5, D5, G5',{f:'One two-note shape on every chord: 1st finger on the root, 3rd finger on the 5th.',bpm:76,fifths:1,id:'pc2',groove:'punk',m:'{E5}e {E5}e {E5}e {E5}e {A5}e {A5}e {A5}e {A5}e | {D5}e {D5}e {D5}e {D5}e {G5}e {G5}e {G5}e {G5}e | {E5}e {E5}e {A5}e {A5}e {D5}e {D5}e {G5}e {G5}e | {E5}w |'}),
  RT('Chord changes: E, Am, Dm',{f:'E and Am share a shape: move it across one string.',bpm:70,id:'open-ch1',m:'{E}h {Am}h | {Dm}h {E}h | {Am}q {Am}q {Dm}q {Dm}q | {E}w |'}),
  RT('Riff study: quavers on the 6th string',{f:'Alternate down and up strokes on every quaver.',bpm:80,fifths:1,id:'riff1',groove:'rock',m:'E2e E2e G2e E2e A2e E2e G2e A2e | E2e E2e G2e E2e D3q B2q | E2e E2e G2e E2e A2e E2e G2e A2e | B2e A2e G2e A2e E2h |'})],
 rk2:[RS('C major scale, 2 octaves',{f:'Two octaves with one shift; choose where to move before you start.',pc:0,type:'major',oct:2,root:48,bpm:80,id:'c-maj2'}),
  RS('E natural minor scale, 2 octaves',{f:'Open 6th string to the 1st string.',pc:4,type:'natural',oct:2,root:40,bpm:80,id:'e-nat2'}),
  RS('G minor pentatonic scale, 2 octaves',{f:'Learn it as written, then try the box at the 3rd fret.',pc:7,type:'pentm',oct:2,root:43,bpm:80,id:'g-pent2'}),
  RS('C major pentatonic scale, 2 octaves',{f:'From fret 3 on the 5th string.',pc:0,type:'pentM',oct:2,root:48,bpm:80,id:'c-pentM2'}),
  RT('Three-note power chords up the neck',{f:'Root on the 6th or 5th string; the octave on top with the 4th finger.',bpm:84,fifths:1,id:'pc3',groove:'rock',m:'{G5+}q {G5+}q {A5+}q {A5+}q | {C5+}q {C5+}q {D5+}h | {E5+}e! {E5+}e! {G5+}e! {G5+}e! {A5+}e! {A5+}e! {C5+}e! {C5+}e! | {D5+}w |'}),
  RT('Minor 7th chords: Am7, Dm7, Em7',{f:'Each minor 7th chord is a minor chord with one finger lifted or moved to add the 7th.',bpm:72,id:'m7ch',m:'{Am7}h {Dm7}h | {Em7}h {Am7}h | {Dm7}q {Dm7}q {Em7}q {Em7}q | {Am7}w |'}),
  RT('Riff study: palm muting',{f:'Muted quavers on the low E, open notes between them.',bpm:88,fifths:1,id:'riff2',groove:'rock',m:'E2e! E2e! G2e E2e! E2e! A2e E2e! G2e | E2e! E2e! B2e E2e! E2e! A2e G2q | E2e! E2e! G2e E2e! E2e! A2e E2e! G2e | D3e B2e A2e G2e E2h |'})],
 rk3:[RS('A minor pentatonic scale, 2 octaves',{f:'Learn it as written, then try the box at the 5th fret.',pc:9,type:'pentm',oct:2,root:45,bpm:90,id:'a-pent2'}),
  RS('A blues scale, 2 octaves',{f:'The minor pentatonic box plus the blue note (E♭).',pc:9,type:'blues',oct:2,root:45,bpm:90,id:'a-blues2'}),
  RS('G major scale, 2 octaves',{f:'From fret 3 on the 6th string.',pc:7,type:'major',oct:2,root:43,bpm:90,id:'g-maj2'}),
  RS('A major arpeggio, 1 octave',{f:'A, C♯, E, A.',pc:9,type:'arpM',oct:1,root:45,bpm:80,id:'a-arpM'}),
  RS('B minor arpeggio, 1 octave',{f:'B, D, F♯, B from the 5th string.',pc:11,type:'arpm',oct:1,root:47,bpm:80,id:'b-arpm'}),
  RT('Dominant 7th chords: A7, D7, E7',{f:'Strum, then pick each chord from the lowest string up.',bpm:76,fifths:3,id:'d7ch',m:'{A7}h {D7}h | {A7}h {E7}h | {D7}q {D7}q {A7}q {A7}q | {E7}w |'}),
  RT('Barre chords: E shape and A shape',{f:'F, G and Am have their roots on the 6th string; C, D and Bm on the 5th.',bpm:72,id:'barre',m:'{F-b}h {G-b}h | {Am-b}h {G-b}h | {C-b}h {D-b}h | {Bm-b}w |'}),
  RT('Riff study: hammer-ons and pull-offs',{f:'Pick the first note of each slur only; the hammer or pull sounds the second.',bpm:84,id:'riff3',groove:'rock',m:'(A3e C4e) A3e (G3e A3e) G3e E3e D3e | (E3e G3e) E3e D3e E3h | (A3e C4e) A3e (G3e A3e) (C4e D4e) C4e | A3e G3e E3e D3e E3h |'})],
 rk4:[RS('D major scale, 2 octaves',{f:'Two fingerings: try it from the 5th string, then from the 6th string at fret 10.',pc:2,type:'major',oct:2,root:50,bpm:84,id:'d-maj2'}),
  RS('B natural minor scale, 2 octaves',{f:'From fret 2 on the 5th string.',pc:11,type:'natural',oct:2,root:47,bpm:84,id:'b-nat2'}),
  RS('D minor pentatonic scale, 2 octaves',{f:'Learn it as written, then try the box at the 10th fret.',pc:2,type:'pentm',oct:2,root:50,bpm:84,id:'d-pent2'}),
  RS('A minor 7th arpeggio, 1 octave',{f:'A, C, E, G.',pc:9,type:'m7arp',oct:1,root:45,bpm:80,id:'a-m7arp'}),
  RS('C major 7th arpeggio, 1 octave',{f:'C, E, G, B.',pc:0,type:'maj7arp',oct:1,root:48,bpm:80,id:'c-maj7arp'}),
  RS('D dominant 7th arpeggio, 1 octave',{f:'D, F♯, A, C.',pc:2,type:'dom7',oct:1,root:50,bpm:80,id:'d-dom7arp'}),
  RT('7th chords: Cmaj7, Am7, Dm7, G7, Bm7',{f:'Strum each chord, then pick it string by string to check every note sounds.',bpm:72,id:'7ch',m:'{Cmaj7}h {Am7}h | {Dm7}h {G7}h | {Cmaj7}h {Bm7}h | {Am7}w |'}),
  RT('Riff study: semiquavers',{f:'Constant down-up strokes; the rests are missed strokes, not stops.',bpm:88,fifths:2,id:'riff4',groove:'funk',m:'E2s rs E3s rs E2s rs D3s E3s rs E2s G3s A3s G3s E3s D3s rs | E2s rs E3s rs E2s rs D3s E3s re (G3s A3s) B3e A3e | E2s rs E3s rs E2s rs D3s E3s rs E2s G3s A3s G3s E3s D3s rs | E2s rs E3s rs E2s rs D3s E3s E2h |'})]};
/* what each grade introduces */
const RK_INFO={
 rk0:{read:'4/4 time; minims, crotchets and semibreves; open position; the 6th, 5th and 4th strings and first open chords; pieces of 12–16 bars at about 70–76 bpm.',
  focus:['Holding the pick and the guitar; down-strokes','Open-position notes on the low strings','Open chords Em, C, G, D and Am, with clean changes','Minor pentatonic scales in E and A']},
 rk1:{read:'Quavers; two-note power chords; the natural minor and major pentatonic scales; arpeggiated (picked) chords; pieces of 16 bars at 72–84 bpm.',
  focus:['Two-note power chords that move along the neck','Alternate picking (down-up) on quavers','Picking chord notes one at a time (arpeggios)','Open chords E, Am and Dm']},
 rk2:{read:'Three-note power chords up the neck; palm muting; rests and syncopation; dotted rhythms; minor 7th chords; the first pentatonic box away from the nut; pieces of 16 bars at 88–92 bpm.',
  focus:['Palm muting and releasing it','Syncopation: notes and chords on the “and”','Three-note power chords and moving shapes','The minor pentatonic box at the 3rd fret']},
 rk3:{read:'12/8 shuffle; barre chords (E and A shapes); dominant 7th chords; the blues scale; hammer-ons and pull-offs; two-octave scales; pieces of 16–24 bars at 92–100 bpm (the shuffle at ♩. = 78).',
  focus:['Barre chords with the root on the 6th or 5th string','Shuffle feel and the 12-bar blues','Hammer-ons and pull-offs','The blues scale and the blue note']},
 rk4:{read:'Semiquavers; 7th chords (major 7th, minor 7th, dominant 7th); funk muting; metal gallops; slides in a solo; scales in two fingerings; pieces of 20–24 bars at 76–108 bpm.',
  focus:['Constant semiquaver strumming and picking','Major 7th, minor 7th and dominant 7th chords','Gallop rhythms and palm muting at speed','Playing a short solo with slides']}};
/* session skills: a backing band to improvise over, the scale to use, and a task for each grade */
const RK_JAM={
 rk0:{prog:['Em','Em','D','D'],groove:'rock',bpm:70,scale:{pc:4,type:'pentm',name:'E minor pentatonic'},
  tasks:['Play only E on beat 1 of each bar while the band plays.','Now play E over Em and D over D, in crotchets.','Make up a 2-bar riff with E, G and A and repeat it four times.']},
 rk1:{prog:['Am','G','F','G'],groove:'rock',bpm:80,scale:{pc:9,type:'pentm',name:'A minor pentatonic'},
  tasks:['Play the root of each chord in quavers (A, G, F, G).','Improvise a 4-bar answer using A, C, D, E and G, ending on A.','Play two-note power chords on each chord, then mix in single notes.']},
 rk2:{prog:['C','Am','F','G'],groove:'rock',bpm:90,scale:{pc:0,type:'pentM',name:'C major pentatonic'},
  tasks:['Make a melody that starts on the “and” of beat 1 (syncopated).','Play the chord rhythm palm-muted, then open for the last two bars.','Improvise eight bars and land on a chord note (C, E or G) on the last chord.']},
 rk3:{prog:['A7','A7','A7','A7','D7','D7','A7','A7','E7','D7','A7','E7'],groove:'shuffle',bpm:110,scale:{pc:9,type:'blues',name:'A blues'},
  tasks:['Play the shuffle riff from Shuffle Down for one chorus, then improvise the next.','Use a hammer-on from C to C♯ when the chord is A7.','Answer your own phrase: two bars ask, two bars answer.']},
 rk4:{prog:['Em7','Em7','A7','A7'],groove:'funk',bpm:96,scale:{pc:4,type:'dorian',name:'E Dorian'},
  tasks:['Play muted semiquaver strums with accents on beats 2 and 4.','Improvise with E Dorian: the C♯ gives the bright minor sound over A7.','Play eight bars of rhythm, then eight bars of lead, with a clear change between them.']}};
/* musicianship: things to know at each grade, and a quiz (questions written for Strings Coach) */
const RK_KNOW={
 rk0:{learn:['Parts of the guitar: headstock, tuning pegs (machine heads), nut, neck, frets, body, bridge; on an electric guitar, the pickups.','Open strings from lowest to highest: E, A, D, G, B, E.','TAB: six lines for the six strings, the top line is the highest string, numbers are frets, 0 is an open string.','Guitar music on the stave is written in treble clef and sounds an octave lower.','Note values in 4/4: semibreve 4 beats, minim 2, crotchet 1.'],
  quiz:[['In TAB, what does a 0 mean?',['play the open string','fret 10','rest','mute the string'],0],['Which line of TAB is the highest-sounding string?',['the top line','the bottom line','the middle line','it changes'],0],['Name the open strings from lowest to highest.',['E A D G B E','E B G D A E','A D G C E A','E A D G C E'],0],['How many crotchet beats does a minim last?',['1','2','3','4'],1],['Which part holds the tuning pegs?',['the headstock','the bridge','the body','the nut'],0],['What does the chord symbol Em mean?',['E minor','E major','E with a 7th','E power chord'],0]]},
 rk1:{learn:['Quavers: two in each crotchet beat, counted “1 and 2 and”. Crotchet and quaver rests.','A major chord and a minor chord differ by one note: the 3rd (major 3rd or minor 3rd).','A power chord (E5) is the root and the 5th only, so it is neither major nor minor.','Amp controls: volume (how loud), gain (how much drive or distortion), and tone or EQ (bass, middle, treble).','The pickup selector: the neck pickup sounds warmer, the bridge pickup brighter.'],
  quiz:[['How many quavers fill one crotchet beat?',['1','2','3','4'],1],['A power chord contains…',['root and 5th','root and 3rd','root, 3rd and 5th','root and 7th'],0],['Which amp control adds drive or distortion?',['gain','volume','treble','reverb'],0],['Which note makes a chord major or minor?',['the 3rd','the 5th','the root','the octave'],0],['Which pickup usually sounds brightest?',['bridge','neck','middle','they sound the same'],0],['In 4/4, what does the top 4 tell you?',['four beats in each bar','four bars in the piece','play four times','four quavers in a bar'],0]]},
 rk2:{learn:['Palm muting, marked P.M. in TAB: the side of the picking hand rests on the strings near the bridge.','Syncopation: accenting or starting notes on the “and” between beats.','The dotted crotchet lasts one and a half beats.','Chords I, IV and V: in C major they are C, F and G; in A they are A, D and E.','A minor 7th chord is root, minor 3rd, 5th and minor (flattened) 7th: Am7 is A, C, E, G.','Parts of an electric guitar: scratch plate, jack socket (output), volume and tone knobs.'],
  quiz:[['What does P.M. mean in TAB?',['palm mute','pick more','play melody','pull-off'],0],['How long is a dotted crotchet?',['1 beat','1½ beats','2 beats','½ beat'],1],['In C major, chords I, IV and V are…',['C, F, G','C, D, E','C, E, G','C, G, Am'],0],['Which notes make Am7?',['A, C, E, G','A, C♯, E, G','A, C, E, F','A, D, E, G'],0],['A note that starts on the “and” between beats is…',['syncopated','staccato','tied','a triplet'],0],['Where does the guitar lead plug in?',['the jack socket','the bridge','the pickup selector','the nut'],0]]},
 rk3:{learn:['Barre chords: an E-shape barre chord has its root on the 6th string, an A-shape on the 5th string. The fret of the root names the chord.','12/8 has four dotted-crotchet beats per bar; the shuffle plays each beat long-short.','The 12-bar blues: I I I I, IV IV I I, V IV I I (or V for a turnaround).','A dominant 7th chord is a major chord plus a minor 7th: A7 is A, C♯, E, G.','The blues scale is the minor pentatonic plus the flattened 5th (the blue note).','TAB symbols: h hammer-on, p pull-off, / slide up, \\ slide down.','Amp: gain sets the drive, master volume sets how loud the result is.'],
  quiz:[['An A-shape barre chord has its root on which string?',['the 5th','the 6th','the 4th','the 1st'],0],['How many dotted-crotchet beats are in a bar of 12/8?',['4','3','6','12'],0],['Which notes make A7?',['A, C♯, E, G','A, C, E, G','A, C♯, E, G♯','A, D, E, G'],0],['In the 12-bar blues, bars 5 and 6 use which chord?',['IV','I','V','vi'],0],['In TAB, what does h mean?',['hammer-on','harmonic','hold','half time'],0],['The blue note in the A blues scale is…',['E♭','F♯','B','G♯'],0]]},
 rk4:{learn:['Major 7th (root, major 3rd, 5th, major 7th), minor 7th (root, minor 3rd, 5th, minor 7th), dominant 7th (root, major 3rd, 5th, minor 7th).','Semiquavers: four to a beat, counted “1 e and a”; quaver triplets: three in a beat.','Road map signs: D.C. (from the start), D.S. (from the sign), Coda, Fine.','Effects: overdrive and distortion (drive), delay (echoes), reverb (space), chorus (a shimmering doubled sound), wah (a vowel-like sweep).','Keeping the guitar in shape: changing strings, and tuning by ear, with harmonics or with a tuner.','Chord sequences using I, IV, V and vi; hearing which chord comes next.'],
  quiz:[['Which notes make Cmaj7?',['C, E, G, B','C, E, G, B♭','C, E♭, G, B♭','C, F, G, B'],0],['How many semiquavers are in one crotchet beat?',['4','2','3','8'],0],['What does D.S. tell you to do?',['go back to the sign','go back to the start','go to the coda','stop'],0],['Which effect adds repeating echoes?',['delay','chorus','overdrive','compressor'],0],['G7 contains which 7th?',['F (a minor 7th)','F♯ (a major 7th)','E (a 6th)','G (an octave)'],0],['In C major, chord vi is…',['A minor','E minor','D minor','G major'],0]]}};
/* ear tests: what each grade asks for */
const RK_EAR={rk0:{mel:'hl',rhy:['X-','X---'],bpm:80},rk1:{mel:'contour',rhy:['X-','XX','..','X---'],bpm:85},
 rk2:{mel:'phrase',n:4,dir:1,root:57,rhy:['X-','XX','..','X.','.X','X---'],bpm:85},rk3:{mel:'phrase',n:5,dir:1,root:55,rhy:['X-','XX','..','X.','.X','X--X'],bpm:90},
 rk4:{mel:'phrase',n:5,dir:-1,root:59,rhy:['X-','XX','..','X.','.X','X--X'],harm:1,bpm:90}};
/* ---------- build every piece and exercise ---------- */
/* ---- Rock Grades 5 to 8 (Dec 2026): original pieces, technical work, session skills, ear tests and quizzes for Strings Coach.
   Graded rock syllabuses informed the level only (keys, tempos, techniques); nothing is copied from any exam book. ---- */
Object.assign(GRADES,{rk5:{n:'Rock Grade 5',lv:'advanced',pass:85},rk6:{n:'Rock Grade 6',lv:'advanced',pass:85},
 rk7:{n:'Rock Grade 7',lv:'advanced',pass:90},rk8:{n:'Rock Grade 8',lv:'pro',pass:90}});
/* more voicings (sounding MIDI, low string first) */
Object.assign(RK_CH,{Asus4:[45,52,57,62,64],Dsus2:[50,57,62,64],Cadd9:[48,52,55,62,64],Emadd9:[40,47,52,55,59,66],
 E9:[52,56,62,66],A9:[57,61,67,71],D9:[50,54,60,64],B9:[47,51,57,61],'E7#9':[40,52,56,62,67],Bm7b5:[47,53,57,62],
 'F#m':[42,49,54,57,61,66],'F#m7':[42,49,52,57,61,66],'C#m7':[49,56,59,64,68],Amaj7:[45,52,56,61,64],Dmaj7:[50,57,61,66],
 Gmaj7:[43,47,50,55,59,66],B7:[47,51,57,59,66],B:[47,54,59,63,66],Bm:[47,54,59,62,66],'F#':[42,49,54,58,61,66],
 Bb:[46,53,58,62,65],'C#5+':[49,56,61],'Bb5+':[46,53,58]});
/* grooves for odd metres and double-kick metal (positions in crotchets) */
Object.assign(RK_GROOVE,{
 seven:{len:3.5,k:[0,2],s:[1,2.5],h:[0,.5,1,1.5,2,2.5,3],b:[[0,0,.45],[1,0,.45],[2,0,.45],[2.5,7,.9]],pad:'stab'},
 five:{len:5,k:[0,2.5,3],s:[1,4],h:[0,.5,1,1.5,2,2.5,3,3.5,4,4.5],b:[[0,0,.9],[1.5,0,.45],[2.5,0,.9],[3.5,0,.45],[4,0,.9]],pad:'stab'},
 double:{len:4,k:[0,.5,1,1.5,2,2.5,3,3.5],s:[1,3],h:[0,1,2,3],b:[[0,0,.45],[.5,0,.45],[1,0,.45],[1.5,0,.45],[2,0,.45],[2.5,0,.45],[3,0,.45],[3.5,0,.45]],pad:'none'}});
RK_PIECES.push(
/* Rock Grade 5: string skipping, 7/8, minor blues soloing, sus and add9 chords */
{id:'r5-a',g:'rk5',t:'Skipping Stones',style:'Hard rock (string skipping)',bpm:104,ts:[4,4],fifths:0,key:'A minor',groove:'rock',form:['A','A','B','A','C','C','B','A2'],formName:'Riff, riff, chorus, riff, solo, solo, chorus, last riff',
 f:"The riff jumps over a string on almost every note: keep the picking hand close to the strings and mute the string you skip.",
 th:["String skipping makes wide intervals (octaves and 5ths) sound clean and fast.","The chords fall step by step from Am to E: a minor-key descent heard in many rock songs.","The solo outlines each chord (Am, G, F, E) before the chorus returns."],
 S:{A:'A2e A3e E3e A3e C4e A3e E3e A3e | G2e G3e D3e G3e B3e G3e D3e G3e | F2e F3e C3e F3e A3e F3e C3e F3e | E2e E3e B2e E3e G#3e E3e {E5+}q |',
  B:'{A5+}e! {A5+}e! {C5+}q {A5+}e! {A5+}e! {D5+}q | {A5+}e! {A5+}e! {C5+}q {D5+}e {C5+}e {G5+}q | {F5+}q. {G5+}e {A5+}h | {G5+}e {F5+}e {E5+}e! {E5+}e! {E5+}h |',
  C:'A4e C5e E5e C5e A4e E4e C4e E4e | G4e B4e D5e B4e G4e D4e B3e D4e | F4e A4e C5e A4e F4e C4e A3e C4e | E4q G#4q B4q E5q |',
  A2:'A2e A3e E3e A3e C4e A3e E3e A3e | G2e G3e D3e G3e B3e G3e D3e G3e | F2e F3e C3e F3e A3e F3e C3e F3e | E2e E3e B2e E3e {A5+}h |'},
 C:{A:['Am','G','F','E'],B:['A5','A5','F5 A5','E5'],C:['Am','G','F','E'],A2:['Am','G','F','E A5']}},
{id:'r5-b',g:'rk5',t:'Seven Lanterns',style:'Progressive rock in 7/8',bpm:116,ts:[7,8],fifths:0,key:'D Dorian',groove:'seven',form:['A','A','B','C','B','C','A','Co'],formName:'Riff, riff, chords, tune, chords, tune, riff, coda',
 f:"Count 7/8 as 1-2, 1-2, 1-2-3: two short beats and one long one. Feel the long beat at the end of every bar.",
 th:["7/8 has seven quavers in a bar, grouped here 2+2+3.","D Dorian is a minor scale with a raised 6th (B natural): the G major chord gives it away.","Dsus2 replaces the 3rd of the chord with the 2nd, so it is neither major nor minor."],
 S:{A:'D3e D3e A3e D3e C4e A3e G3e | D3e D3e A3e D3e F4e E4e C4e | D3e D3e A3e D3e C4e A3e G3e | C3e C3e G3e C3e E4q. |',
  B:'{Dm7}q {Dm7}q {G}q. | {Am7}q {Am7}q {C}q. | {Dm7}q {Dm7}q {G}q. | {Fmaj7}q {C}q {Dsus2}q. |',
  C:'A4q G4q F4e E4e D4e | C4q D4q E4e F4e G4e | A4q C5q B4e A4e G4e | A4h. re |',
  Co:'D3e D3e A3e D3e C4e A3e G3e | {Dm7}q {G}q {Dsus2}q. | {Dsus2}h. re |'},
 C:{A:['Dm','Dm','Dm','C'],C:['Dm7','Am7','G','Dm7'],Co:['Dm','Dm7','Dsus2']}},
{id:'r5-c',g:'rk5',t:'Midnight Minor Blues',style:'Slow minor blues solo',bpm:78,ts:[12,8],fifths:0,key:'A minor (blues)',groove:'shuffle',form:['X','Y'],formName:'Two choruses of a 12-bar minor blues',
 f:"A slow 12/8: let long notes ring and leave space between phrases. The second chorus climbs higher, so build the tone with it.",
 th:["The minor blues uses minor chords on I and IV (Am7, Dm7) and a dominant 7th on V (E7).","Bar 9 moves to F7, a semitone above E7, before the turnaround.","G♯ (the 3rd of E7) and E♭ (the blue note) both appear: listen to how each one leans."],
 S:{X:'A4q. C5e B4e A4e G4q. E4q. | G4e A4e G4e E4e D4e C4e A3h. | A3e C4e D4e E4e G4e A4e C5q. A4q. | G4e E4e D4e (C4e D4e) C4e A3h. | D4q. F4e E4e D4e A4q. F4q. | E4e F4e E4e D4e C4e A3e D4h. | E4q. G4e A4e C5e E5q. C5q. | A4e G4e E4e G4e A4e E4e A4h. | F4q. A4e C5e Eb5e C5q. A4q. | G#4q. B4e D5e E5e D5q. B4q. | C5e B4e A4e E4e C4e E4e A4h. | B3e C4e D4e E4e G#4e B4e E5h. |',
  Y:'E5q. G5e E5e C5e A4q. C5q. | (A4e C5e) A4e G4e E4e G4e A4h. | E5e D5e C5e A4e C5e D5e E5q. G5q. | A5h. G5e E5e D5e C5e A4e G4e | F5q. D5e A4e D5e A5q. F5q. | E5e F5e E5e D5e C5e A4e D5h. | C5q. E5e D5e C5e A4q. G4q. | A4e C5e D5e E5e G5e E5e A5h. | F5q. Eb5e C5e A4e F5q. Eb5q. | E5q. D5e B4e G#4e E5h. | A5q. G5e E5e C5e A4q. E4q. | A4w. |'},
 C:{X:['Am7','Am7','Am7','Am7','Dm7','Dm7','Am7','Am7','F7','E7','Am7','E7'],Y:['Am7','Am7','Am7','Am7','Dm7','Dm7','Am7','Am7','F7','E7','Am7','Am7']}},
/* Rock Grade 6: legato, twin-guitar harmony, sweep arpeggios, harmonic minor */
{id:'r6-a',g:'rk6',t:'Glass Hammers',style:'Legato rock instrumental',bpm:100,ts:[4,4],fifths:1,key:'E minor',groove:'rock',form:['A','A','B','C','A','B','C','Co'],formName:'Theme, theme, chords, legato run, theme, chords, legato run, coda',
 f:"Pick only the first note under each slur; the left hand sounds the rest with hammer-ons and pull-offs. Aim for every note at the same volume.",
 th:["Legato playing joins notes with the fretting hand, which gives a smooth, flowing line.","Cadd9 and Dsus2 keep the open G and E strings ringing through the changes.","B7 is chord V in E minor: its D♯ pulls up to E."],
 S:{A:'(E4s F#4s G4s) F#4s (E4s D4s) B3s D4s (E4s F#4s G4s) A4s (B4s A4s) G4s F#4s | (G4s A4s B4s) A4s (G4s F#4s) D4s F#4s G4e E4e B3q | (C5s B4s A4s) B4s (A4s G4s) E4s G4s (A4s B4s C5s) D5s (E5s D5s) C5s B4s | (A4s B4s A4s) G4s F#4s E4s D#4s F#4s B4h |',
  B:'{Cadd9}e {Cadd9}e rs {Cadd9}s {Cadd9}e {G}q {G}e {G}e | {Dsus2}e {Dsus2}e rs {Dsus2}s {Dsus2}e {Em}h | {Cadd9}e {Cadd9}e rs {Cadd9}s {Cadd9}e {G}q {D}q | {Asus4}h {B7}h |',
  C:'(B4s A4s G4s) A4s (B4s C5s D5s) E5s (F#5s E5s D5s) E5s (B4s A4s G4s) A4s | (B4s C5s B4s) A4s G4s F#4s E4s D4s E4h | (C5s D5s E5s) D5s (C5s B4s A4s) B4s (C5s D5s E5s) F#5s (G5s F#5s E5s) D5s | (E5s F#5s E5s) D5s B4s A4s G4s F#4s E4h |',
  Co:'(E4s F#4s G4s) F#4s (E4s D4s) B3s D4s E4h | {Emadd9}w |'},
 C:{A:['Em','G','C','B7'],B:['Cadd9 G','Dsus2 Em','Cadd9 G','Asus4 B7'],C:['Em','Em','Cadd9','Em'],Co:['Em','Emadd9']}},
{id:'r6-b',g:'rk6',t:'Harmony Lines',style:'Melodic rock with twin-guitar harmony',bpm:92,ts:[4,4],fifths:2,key:'D major',groove:'rock',form:['A','B','C','D','A','B'],formName:'Melody, harmony in 3rds, solo, harmony in 6ths, melody, harmony in 3rds',
 f:"Play the harmony as two-note shapes: thirds on neighbouring strings, sixths with one string between. Keep both notes equally loud.",
 th:["Rock bands often double a melody a 3rd or a 6th above to make a twin-guitar sound.","Every harmony note stays in D major, so some thirds are major and some minor.","The solo uses slides to move between positions without a gap."],
 S:{A:'F#4q A4q B4e A4e F#4q | E4q. D4e E4h | F#4q A4q D5e C#5e B4e A4e | B4h. rq |',
  B:'D4+F#4q F#4+A4q G4+B4e F#4+A4e D4+F#4q | C#4+E4q. B3+D4e C#4+E4h | D4+F#4q F#4+A4q A4+C#5e G4+B4e F#4+A4e E4+G4e | D4+F#4w |',
  C:'B4e (C#5e D5q) F#5q E5e D5e | (E5e F#5e) E5e D5e B4h | G4e A4e B4e D5e (E5e F#5e) A5q | F#5h. rq |',
  D:'F#4+D5q A4+F#5q G4+E5e F#4+D5e A4+F#5q | G4+E5h A4+F#5h | B4+G5q A4+F#5q G4+E5q F#4+D5q | E4+C#5h. rq |'},
 C:{A:['D','A','Bm','G'],B:['D','A','Bm G','D'],C:['Bm','G','D','A'],D:['D','G A','G D','A']}},
{id:'r6-c',g:'rk6',t:'Sweep Street',style:'Neo-classical metal',bpm:96,ts:[4,4],fifths:0,key:'A minor',groove:'double',form:['C','A','B','C','A','B','Co'],formName:'Riff, arpeggios, scale run, riff, arpeggios, scale run, coda',
 f:"Sweep each arpeggio with one smooth pick stroke across the strings, lifting each finger as the next note sounds so the notes don't ring together.",
 th:["A harmonic minor raises G to G♯, which makes chord V a major chord (E) and gives a classical sound.","The arpeggios outline Am, E, Dm and the diminished chord on G♯.","Section B uses three notes on each string, then broken thirds."],
 S:{A:'A3s C4s E4s A4s C5s A4s E4s C4s A3s C4s E4s A4s C5s A4s E4s C4s | G#3s B3s E4s G#4s B4s G#4s E4s B3s G#3s B3s E4s G#4s B4s G#4s E4s B3s | A3s D4s F4s A4s D5s A4s F4s D4s G#3s B3s D4s F4s B4s F4s D4s B3s | A3s C4s E4s A4s C5s B4s A4s G#4s A4h |',
  B:'A3s B3s C4s B3s C4s D4s C4s D4s E4s D4s E4s F4s E4s F4s G#4s A4s | B4s A4s G#4s A4s G#4s F4s G#4s F4s E4s F4s E4s D4s C4s B3s A3s G#3s | A3s C4s B3s D4s C4s E4s D4s F4s E4s G#4s F4s A4s G#4s B4s A4s C5s | B4q E4q A4h |',
  C:'A2s! A2s! A2s! A2s! {C5+}e {A5+}e A2s! A2s! A2s! A2s! {D5+}e {C5+}e | A2s! A2s! A2s! A2s! {F5+}e {E5+}e {E5+}h | A2s! A2s! A2s! A2s! {C5+}e {A5+}e A2s! A2s! A2s! A2s! {D5+}e {C5+}e | {F5+}q {G5+}q {E5+}h |',
  Co:'A3s C4s E4s A4s C5s E5s A5s E5s C5s A4s E4s C4s A3q | {A5+}w |'},
 C:{A:['Am','E','Dm E','Am'],B:['Am','E','Am Dm','E Am'],C:['A5','A5 E5','A5','F5 E5'],Co:['Am','A5']}},
/* Rock Grade 7: 5/4, Phrygian, 9th chords, Lydian melody */
{id:'r7-a',g:'rk7',t:'Five Alarm',style:'Metal riff in 5/4',bpm:112,ts:[5,4],fifths:0,key:'E Phrygian',groove:'five',form:['A','A','B','A','C','C','A','B'],formName:'Riff, riff, tune, riff, solo, solo, riff, tune',
 f:"Count 5/4 as 1 2 3 4 5 with the riff's accents on 1 and the low F. Palm-mute the open E and let the chords ring.",
 th:["E Phrygian is the E minor scale with a flattened 2nd (F): the E to F semitone gives the dark sound.","5/4 has five crotchet beats; the drums split it 3+2.","The solo runs in semiquavers up and down two octaves of E Phrygian."],
 S:{A:'E2e! E2e! F2e E2e! E2e! G2e E2e! A2e G2e F2e | E2e! E2e! F2e E2e! E2e! G2e {F5+}q {E5+}q | E2e! E2e! F2e E2e! E2e! G2e E2e! A2e G2e F2e | E2e! E2e! F2e E2e! E2e! G2e {C5+}q {D5+}q |',
  B:'B3q C4q E4q F4h | E4q. D4e C4q B3h | B3q C4q E4q G4q F4q | E4w rq |',
  C:'E4s F4s G4s A4s B4s A4s G4s F4s E4s F4s G4s A4s B4s C5s D5s E5s F5s E5s D5s C5s | B4q C5q B4e A4e G4q E4q | E5s D5s C5s B4s A4s B4s C5s D5s E5s F5s G5s F5s E5s D5s C5s B4s A4s G4s F4s E4s | F4h E4h. |'},
 C:{A:['E5','E5 F5','E5','C5 D5'],B:['Em','F','Am','Em'],C:['Em','F','Em','F Em']}},
{id:'r7-b',g:'rk7',t:'Ninth Street Funk',style:'Funk rock with 9th chords',bpm:100,ts:[4,4],fifths:3,key:'E (Mixolydian)',groove:'funk',form:['A','A','B','A','C','B','C','A'],formName:'Stabs, stabs, line, stabs, lead, line, lead, stabs',
 f:"Short 9th-chord stabs: squeeze the chord, strum, then relax the left hand at once to cut the sound. Keep the strumming hand moving in semiquavers.",
 th:["A 9th chord is a dominant 7th with the 9th added (E9: E, G♯, D, F♯; the 5th is left out here).","E Mixolydian is E major with a flattened 7th (D): it fits E9 and A9.","E7♯9 adds a sharpened 9th (G) on top of a major 3rd (G♯): a tense, bluesy sound."],
 S:{A:'{E9}s rs {E9}s {E9}s rs {E9}s re {E9}s rs re {A9}e {A9}s rs | {E9}s rs {E9}s {E9}s rs {E9}s re {E9}s rs re {A9}e {A9}s rs | {E9}s rs {E9}s {E9}s rs {E9}s re {D9}s rs re {D9}e {D9}s rs | {B9}e. {B9}s rq {A9}e. {A9}s rq |',
  B:'E3s rs G3s G#3s B3s rs E3s rs D4s rs C#4s rs B3e A3e | E3s rs G3s G#3s B3s rs E3s rs D4e B3e G3s G#3s B3s rs | A3s rs C4s C#4s E4s rs A3s rs G4s rs F#4s rs E4e D4e | B3e. B3s rq {E7#9}h |',
  C:'(G4e G#4e) B4e E5e D5e B4e G#4q | A4+C#5e A4+C#5e rq B4+D5e A4+C#5e rq | (D5e E5e) G5e E5e D5e B4e A4q | G#4+B4h E4+G#4h |'},
 C:{A:['E9','E9','E9 D9','B9 A9'],B:['E9','E9','A9','B9 E7#9'],C:['E9','A9','E9','B9 E9']}},
{id:'r7-c',g:'rk7',t:'Skyline in Lydian',style:'Melodic rock instrumental',bpm:88,ts:[4,4],fifths:0,key:'F Lydian',groove:'ballad',form:['A','B','A','C','A','B','C','A'],formName:'Theme, bridge, theme, legato climb, theme, bridge, legato climb, theme',
 f:"Sing the melody with your tone: slow vibrato on long notes, and slides between positions. The B natural is the special note, so let it be heard.",
 th:["F Lydian is F major with a raised 4th (B natural instead of B♭).","The G major chord (chord II in Lydian) brings out the raised 4th.","Section C climbs two octaves in legato groups of three."],
 S:{A:'F4q A4q B4q C5q | E5h. D5q | C5q A4q B4e C5e D5e E5e | C5w |',
  B:'A4q G4q F4q E4q | D4h. E4q | F4q G4q A4q B4q | C5h G4h |',
  C:'(F4s G4s A4s) B4s (C5s D5s E5s) F5s (G5s F5s E5s) D5s (C5s B4s A4s) G4s | (A4s B4s C5s) D5s E5s F5s G5s A5s G5h | (F5s E5s D5s) C5s (B4s A4s G4s) F4s (E4s F4s G4s) A4s (B4s C5s D5s) E5s | F5w |'},
 C:{A:['F','G','F','Fmaj7'],B:['Fmaj7','G','Dm7','Cmaj7'],C:['Fmaj7','G','Fmaj7','F']}},
/* Rock Grade 8: two-hand legato, a long solo that changes key, a metal overture */
{id:'r8-a',g:'rk8',t:'Tapestry',style:'Two-hand legato (tapping)',bpm:92,ts:[4,4],fifths:1,key:'E minor',groove:'rock',form:['B','A','C','B','A','C','A'],formName:'Riff, tapping, sweep run, riff, tapping, sweep run, tapping',
 f:"In the slurred groups of four, tap the first (highest) note with a picking-hand finger, pull off to the low note and hammer the middle note with the fretting hand. The coach shows a left-hand fingering for every note; follow it when you practise slowly without tapping.",
 th:["Tapping adds the picking hand to the fingerboard, so wide arpeggios can sound legato on one string.","Each tapped group spells a chord: Em, Am, D, B7.","The run in section C sweeps E minor through three octaves."],
 S:{A:'(E5s G4s B4s G4s) (E5s G4s B4s G4s) (D5s G4s B4s G4s) (D5s G4s B4s G4s) | (C5s F#4s A4s F#4s) (C5s F#4s A4s F#4s) (B4s F#4s A4s F#4s) (B4s D#4s F#4s D#4s) | (E5s G4s B4s G4s) (E5s G4s B4s G4s) (F#5s A4s C5s A4s) (F#5s A4s C5s A4s) | (F#5s B4s D#5s B4s) (F#5s A4s D#5s A4s) (G5s B4s E5s B4s) E5q |',
  B:'E3e! E3e! G3+B3e E3e! E3e! A3+C4e B3+D4q | E3e! E3e! G3+B3e E3e! E3e! F#3+A3e G3+B3q | C3e! C3e! E3+G3e C3e! D3e! D3e! F#3+A3e D3e! | {B5+}q {B5+}e {B5+}e {B5+}h |',
  C:'E2s G2s B2s E3s G3s B3s E4s G4s B4s E5s G5s B5s G5s E5s B4s G4s | E4s B3s G3s E3s B2s G2s E2s G2s B2s E3s G3s B3s E4q | C3s E3s G3s C4s E4s G4s C5s E5s G5s E5s C5s G4s E4s C4s G3s E3s | B2s D#3s F#3s B3s D#4s F#4s B4s D#5s F#5h |'},
 C:{A:['Em','Am B7','Em D','B7 Em'],B:['Em','Em','C D','B5'],C:['Em','Em','C','B']}},
{id:'r8-b',g:'rk8',t:'The Long Road',style:'Extended solo that changes key',bpm:84,ts:[4,4],fifths:0,key:'A minor, ending in B minor',groove:'ballad',form:['A','B','A','C','D','E'],formName:'Theme, answer, theme, fast solo, key change, solo in B minor',
 f:"Shape the whole solo: a calm theme, a faster middle and the key change as the high point. Practise the semiquaver bars slowly with a metronome first.",
 th:["F♯7 is the pivot: it is chord V of B minor, so it leads the music into the new key.","In A minor the solo uses G♯ (harmonic minor) over E7; in B minor it uses A♯ over F♯7.","Ending in a different key from the start is called a progressive tonal plan."],
 S:{A:'E4h C5q B4q | A4q. G4e E4h | F4q A4q C5q E5q | D5h. rq |',
  B:'E5q. D5e C5q B4q | A4q B4q C5q D5q | E5e F5e E5e D5e C5q A4q | B4h G#4h |',
  C:'A4s C5s E5s A5s G5s E5s C5s E5s A4s C5s E5s A5s G5s E5s D5s C5s | (B4s C5s D5s) C5s B4s A4s G4s A4s F4h | D5s F5s A5s F5s D5s A4s F4s A4s E5s G#5s B5s G#5s E5s B4s G#4s B4s | A4w |',
  D:'F#4q. E4e C#4q A#3q | B3q D4q F#4q B4q | G4q. F#4e E4q D4q | C#4h F#4h |',
  E:'B4s C#5s D5s E5s F#5s E5s D5s C#5s B4s A#4s B4s C#5s D5s E5s F#5s G5s | A5q F#5q D5q A4q | G5s F#5s E5s D5s C#5s B4s A#4s C#5s E5q A#4q | B4w |'},
 C:{A:['Am','F','Dm7','G'],B:['C','Fmaj7','Dm7','E7'],C:['Am','G F','Dm E','Am'],D:['F#7','Bm','Em7','F#7'],E:['Bm','D','Em7 F#7','Bm']}},
{id:'r8-c',g:'rk8',t:'Metal Overture',style:'Metal (tremolo picking and gallops)',bpm:120,ts:[4,4],fifths:3,key:'F♯ minor',groove:'double',form:['A','A','B','C','D','A','B','Co'],formName:'Riff, riff, tremolo tune, gallops, solo, riff, tremolo tune, coda',
 f:"Tremolo picking: very fast, even down-up strokes from the wrist, four to each beat. Keep the pick shallow on the string so it doesn't catch.",
 th:["The riff circles F♯ with G and A above it: the G natural gives a Phrygian edge.","E♯ is the leading note of F♯ harmonic minor; it pulls up to F♯.","Section D is a harmonic minor scale run, then arpeggios of F♯m, D and C♯."],
 S:{A:'F#2s! F#2s! F#2s! F#2s! G2s F#2s! F#2s! F#2s! A2s F#2s! F#2s! F#2s! G2s F#2s! E2s F#2s! | F#2s! F#2s! F#2s! F#2s! {A5+}e {G5+}e {F#5+}q {F#5+}q | F#2s! F#2s! F#2s! F#2s! G2s F#2s! F#2s! F#2s! A2s F#2s! F#2s! F#2s! G2s F#2s! E2s F#2s! | F#2s! F#2s! F#2s! F#2s! {D5+}e {E5+}e {F#5+}h |',
  B:'C#4s C#4s C#4s C#4s D4s D4s D4s D4s E4s E4s E4s E4s D4s D4s D4s D4s | C#4s C#4s C#4s C#4s B3s B3s B3s B3s A3s A3s A3s A3s B3s B3s B3s B3s | F#4s F#4s F#4s F#4s E4s E4s E4s E4s D4s D4s D4s D4s E4s E4s E4s E4s | C#4s C#4s C#4s C#4s E#4s E#4s E#4s E#4s F#4h |',
  C:'F#2e! F#2s! F#2s! F#2e! F#2s! F#2s! {B5+}q {C5+}q | F#2e! F#2s! F#2s! F#2e! F#2s! F#2s! {D5+}q {C#5+}q | F#2e! F#2s! F#2s! F#2e! F#2s! F#2s! {B5+}q {C5+}q | {D5+}e {D5+}e {E5+}e {E5+}e {F#5+}h |',
  D:'F#4s G#4s A4s B4s C#5s D5s E#5s F#5s E#5s D5s C#5s B4s A4s G#4s F#4s E#4s | F#4s A4s C#5s F#5s A5s F#5s C#5s A4s F#4s A4s C#5s F#5s A5q | D5s F#5s A5s F#5s D5s A4s F#4s A4s C#5s E#5s G#5s E#5s C#5s G#4s E#4s G#4s | F#5w |',
  Co:'{F#5+}e! {F#5+}e! rq {F#5+}h | {F#5+}w |'},
 C:{A:['F#5','F#5','F#5','E5 F#5'],B:['F#m','D E','Bm','C# F#m'],C:['F#5','F#5','F#5','D5 F#5'],D:['F#m','F#m','D C#','F#m'],Co:['F#5','F#5']}});
Object.assign(RK_TECH,{
 rk5:[RS('A harmonic minor scale, 2 octaves',{f:'The raised 7th (G♯) is a wide step from F: keep the hand open.',pc:9,type:'harmonic',oct:2,root:45,bpm:96,id:'a-harm2'}),
  RS('D Dorian mode, 2 octaves',{f:'D minor with a B natural: three notes on each string.',pc:2,type:'dorian',oct:2,root:50,bpm:96,id:'d-dor2'}),
  RS('G major scale, 3 octaves',{f:'From fret 3 on the 6th string to fret 15 on the 1st: plan two shifts.',pc:7,type:'major',oct:3,root:43,bpm:88,id:'g-maj3'}),
  RS('E blues scale, 2 octaves',{f:'The minor pentatonic in E plus the blue note (B♭).',pc:4,type:'blues',oct:2,root:40,bpm:96,id:'e-blues2'}),
  RS('A minor 7th arpeggio, 2 octaves',{f:'A, C, E, G: one note on most strings.',pc:9,type:'m7arp',oct:2,root:45,bpm:84,id:'a-m7arp2'}),
  RT('Sus and add9 chords',{f:'Sus chords replace the 3rd; add9 chords keep the 3rd and add the 9th on top.',bpm:72,id:'susch',m:'{Asus4}h {A}h | {Dsus2}h {D}h | {Cadd9}h {G}h | {Emadd9}w |'}),
  RT('String skipping',{f:'Skip a string on every other note; mute the string you jump over.',bpm:96,id:'skip5',groove:'rock',m:'A2e A3e E3e A3e C4e A3e E3e A3e | G2e G3e D3e G3e B3e G3e D3e G3e | F2e F3e C3e F3e A3e F3e C3e F3e | E2e E3e B2e E3e G#3e B3e E4q |'}),
  RT('Riff study: 7/8',{f:'Count 2+2+3 quavers and accent the start of each group.',bpm:108,ts:[7,8],id:'riff7',groove:'seven',m:'D3e D3e A3e D3e C4e A3e G3e | D3e D3e A3e D3e F4e E4e C4e | D3e D3e A3e D3e C4e A3e G3e | C3e C3e G3e C3e E4q. |'})],
 rk6:[RS('E harmonic minor scale, 3 octaves',{f:'Open 6th string to fret 12 on the 1st string, three notes on most strings.',pc:4,type:'harmonic',oct:3,root:40,bpm:92,id:'e-harm3'}),
  RS('A Mixolydian mode, 2 octaves',{f:'A major with a G natural: the sound of a dominant 7th chord.',pc:9,type:'mixolydian',oct:2,root:45,bpm:96,id:'a-mix2'}),
  RS('F Lydian mode, 2 octaves',{f:'F major with a B natural: the raised 4th.',pc:5,type:'lydian',oct:2,root:41,bpm:96,id:'f-lyd2'}),
  RS('E minor arpeggio, 3 octaves',{f:'E, G, B up three octaves: plan where each shift goes.',pc:4,type:'arpm',oct:3,root:40,bpm:84,id:'e-arpm3'}),
  RS('A major 7th arpeggio, 2 octaves',{f:'A, C♯, E, G♯.',pc:9,type:'maj7arp',oct:2,root:45,bpm:84,id:'a-maj7arp2'}),
  RT('Legato in semiquavers',{f:'Pick only the first note under each slur; keep the hammer-ons as loud as the picked notes.',bpm:84,fifths:1,id:'legato6',groove:'rock',m:'(G4s A4s B4s) A4s (G4s F#4s E4s) F#4s (G4s A4s B4s) C5s (B4s A4s G4s) A4s | (E4s F#4s G4s) F#4s (E4s D4s B3s) D4s E4h | (A4s B4s C5s) B4s (A4s G4s F#4s) G4s (A4s B4s C5s) D5s (C5s B4s A4s) B4s | (G4s A4s G4s) F#4s E4s D4s B3s D4s E4h |'}),
  RT('Sweep arpeggios: three strings',{f:'One pick stroke across three strings, then back; lift each finger as the next note sounds.',bpm:72,id:'sweep3',groove:'rock',m:'A4s C5s E5s C5s A4s C5s E5s C5s G#4s B4s E5s B4s G#4s B4s E5s B4s | A4s D5s F5s D5s A4s D5s F5s D5s G#4s B4s E5s B4s G#4s B4s E5s B4s | C5s E5s G5s E5s C5s E5s G5s E5s B4s D5s G5s D5s B4s D5s G5s D5s | A4w |'}),
  RT('Harmony in 3rds and 6ths',{f:'Two-note shapes that move along the neck: thirds on neighbouring strings, sixths with a string between.',bpm:80,fifths:2,id:'harm6',m:'D4+F#4q E4+G4q F#4+A4q G4+B4q | A4+C#5q B4+D5q A4+C#5h | F#4+D5q G4+E5q A4+F#5q B4+G5q | A4+F#5h D4+D5h |'})],
 rk7:[RS('E Phrygian mode, 2 octaves',{f:'E minor with an F natural: start on the open 6th string.',pc:4,type:'phrygian',oct:2,root:40,bpm:100,id:'e-phr2'}),
  RS('C melodic minor scale, 2 octaves',{f:'A and B natural going up, A♭ and B♭ coming down.',pc:0,type:'melodic',oct:2,root:48,bpm:96,id:'c-mel2'}),
  RS('A major scale, 3 octaves',{f:'From the open 5th string to fret 17 on the 1st string.',pc:9,type:'major',oct:3,root:45,bpm:92,id:'a-maj3'}),
  RS('B diminished 7th arpeggio, 2 octaves',{f:'B, D, F, A♭: four equal minor 3rds.',pc:11,type:'dim7',oct:2,root:47,bpm:84,id:'b-dim7'}),
  RS('E dominant 7th arpeggio, 2 octaves',{f:'E, G♯, B, D.',pc:4,type:'dom7',oct:2,root:40,bpm:84,id:'e-dom7arp'}),
  RT('9th and 7♯9 chords',{f:'Mute the open strings with the edges of the fretting fingers.',bpm:80,fifths:3,id:'9ch',m:'{E9}h {A9}h | {D9}h {B9}h | {E9}q {E9}q {A9}q {A9}q | {E7#9}w |'}),
  RT('Riff study: 5/4',{f:'Count five crotchets; the drums group them 3+2.',bpm:104,ts:[5,4],fifths:1,id:'riff5',groove:'five',m:'E2e! E2e! G2e E2e! E2e! A2e E2e! B2e A2e G2e | E2e! E2e! G2e E2e! E2e! A2e {G5+}q {A5+}q | E2e! E2e! G2e E2e! E2e! A2e E2e! B2e A2e G2e | E2e! E2e! G2e E2e! E2e! D3e {E5+}h |'}),
  RT('Odd groupings in semiquavers',{f:'Five-note groups across a four-note beat: accent the first of each five.',bpm:76,id:'odd7',groove:'rock',m:'A3s B3s C4s D4s E4s B3s C4s D4s E4s F4s C4s D4s E4s F4s G4s D4s | E4s F4s G4s A4s E4s F4s G4s A4s B4s F4s G4s A4s B4s C5s D5s E5s | D5s C5s B4s A4s G4s C5s B4s A4s G4s F4s B4s A4s G4s F4s E4s A4s | G4s F4s E4s D4s C4s B3s C4s D4s A3h |'})],
 rk8:[RS('A harmonic minor scale, 3 octaves',{f:'From the open 5th string to fret 17 on the 1st string.',pc:9,type:'harmonic',oct:3,root:45,bpm:100,id:'a-harm3'}),
  RS('F♯ Dorian mode, 3 octaves',{f:'F♯ minor with a D♯: three notes on each string.',pc:6,type:'dorian',oct:3,root:42,bpm:100,id:'fs-dor3'}),
  RS('G Lydian mode, 3 octaves',{f:'G major with a C♯.',pc:7,type:'lydian',oct:3,root:43,bpm:100,id:'g-lyd3'}),
  RS('E minor pentatonic scale, 3 octaves',{f:'Join the five box shapes along the neck.',pc:4,type:'pentm',oct:3,root:40,bpm:104,id:'em-pent3'}),
  RS('A whole-tone scale, 2 octaves',{f:'Six notes, all a tone apart.',pc:9,type:'whole',oct:2,root:45,bpm:96,id:'a-whole2'}),
  RS('G major arpeggio, 3 octaves',{f:'G, B, D up three octaves.',pc:7,type:'arpM',oct:3,root:43,bpm:88,id:'g-arpM3'}),
  RT('Two-hand legato (tapping)',{f:'Tap the first note of each group of four, pull off to the lowest and hammer the middle note.',bpm:72,fifths:1,id:'tap8',groove:'rock',m:'(B4s E4s G4s E4s) (B4s E4s G4s E4s) (C5s E4s G4s E4s) (C5s E4s G4s E4s) | (A4s D4s F#4s D4s) (A4s D4s F#4s D4s) (B4s D#4s F#4s D#4s) (B4s D#4s F#4s D#4s) | (E5s G4s B4s G4s) (D5s G4s B4s G4s) (C5s E4s A4s E4s) (B4s D#4s F#4s D#4s) | E4w |'}),
  RT('Sweep arpeggios: five strings',{f:'Sweep down across five strings in one motion and back up; keep each note separate.',bpm:66,id:'sweep5',groove:'rock',m:'A2s E3s A3s C4s E4s C4s A3s E3s A2s E3s A3s C4s E4s C4s A3s E3s | D3s A3s D4s F4s A4s F4s D4s A3s D3s A3s D4s F4s A4s F4s D4s A3s | E2s B2s E3s G#3s B3s G#3s E3s B2s E2s B2s E3s G#3s B3s G#3s E3s B2s | A2s E3s A3s C4s E4s A4s C5s E5s A5h |'}),
  RT('Riff study: mixed metal techniques',{f:'Tremolo, gallops and palm muting in one riff.',bpm:112,fifths:3,id:'metal8',groove:'double',m:'F#2s! F#2s! F#2s! F#2s! G2s F#2s! F#2s! F#2s! A2s F#2s! F#2s! F#2s! B2s A2s G2s F#2s! | F#2e! F#2s! F#2s! F#2e! F#2s! F#2s! {D5+}q {E5+}q | C#4s C#4s C#4s C#4s D4s D4s D4s D4s E4s E4s E4s E4s E#4s E#4s E#4s E#4s | {F#5+}w |'})]});
Object.assign(RK_INFO,{
 rk5:{read:'Pieces of 24–32 bars at 78–116 bpm; 7/8; string skipping; a slow 12/8 minor blues; sus and add9 chords; harmonic minor and Dorian; scales over three octaves.',
  focus:['String skipping at speed','Odd metre: 7/8 grouped 2+2+3','Soloing over a minor blues','Sus and add9 chords; the Dorian mode']},
 rk6:{read:'Pieces of 24–30 bars at 92–100 bpm; legato semiquavers; harmony in 3rds and 6ths; three-string sweep arpeggios; harmonic minor runs; Mixolydian and Lydian modes.',
  focus:['Legato: hammer-ons and pull-offs in semiquavers','Twin-guitar harmony in 3rds and 6ths','Sweep arpeggios across three strings','Harmonic minor scale and its arpeggios']},
 rk7:{read:'Pieces of 32 bars at 88–112 bpm; 5/4; the Phrygian and Lydian modes; 9th and 7♯9 chords; odd groupings in semiquavers; melodic minor.',
  focus:['Odd metre: 5/4','Funk 9th-chord stabs and muting','Phrygian and Lydian colours','Five-note groups across the beat']},
 rk8:{read:'Pieces of 24–30 bars at 84–120 bpm; two-hand legato (tapping); five-string sweeps; a long solo that changes key; tremolo picking; three-octave modes and arpeggios.',
  focus:['Two-hand legato (tapping)','Sweep arpeggios across five strings','Shaping a long solo through a key change','Tremolo picking and gallops at speed']}});
Object.assign(RK_JAM,{
 rk5:{prog:['Dm7','G','Dm7','G'],groove:'rock',bpm:100,scale:{pc:2,type:'dorian',name:'D Dorian'},
  tasks:['Play a phrase that ends on B natural over the G chord, then one that ends on F over Dm7.','Skip strings: make a riff from D, A and C on three different strings.','Improvise eight bars, then repeat your best two bars exactly.']},
 rk6:{prog:['Em','Cadd9','G','Dsus2'],groove:'rock',bpm:100,scale:{pc:4,type:'natural',name:'E natural minor'},
  tasks:['Play a legato phrase (three notes under one pick stroke) on every chord.','Play a short melody, then the same melody a 3rd higher.','Build a solo that rises over four choruses and ends on a long E.']},
 rk7:{prog:['E9','E9','A9','A9'],groove:'funk',bpm:100,scale:{pc:4,type:'mixolydian',name:'E Mixolydian'},
  tasks:['Play muted 9th-chord stabs for eight bars, then single-note lines for eight.','Land on G♯ over E9 and on C♯ over A9.','Answer each two-bar phrase of your own with a different rhythm.']},
 rk8:{prog:['Am','F','Dm7','E7'],groove:'ballad',bpm:80,scale:{pc:9,type:'harmonic',name:'A harmonic minor'},
  tasks:['Solo for three choruses: calm, busier, then the high point.','Use G♯ over E7 and resolve it to A on the next Am.','Mix a tapped arpeggio, a sweep and a bent-sounding slide into one solo.']}});
Object.assign(RK_KNOW,{
 rk5:{learn:['7/8 time: seven quavers in a bar, grouped as 2+2+3, 3+2+2 or 2+3+2.','Modes of the major scale: Ionian, Dorian, Phrygian, Lydian, Mixolydian, Aeolian, Locrian.','Dorian is a minor mode with a raised 6th; it fits minor 7th chords that move to the chord a 4th above (Dm7 to G).','Sus chords replace the 3rd with the 2nd (sus2) or the 4th (sus4).','The minor blues: Im7, IVm7 and a dominant V7.','Pickups: single-coils are bright and clear; humbuckers are thicker and quieter.'],
  quiz:[['How many quavers are in a bar of 7/8?',['7','8','6','14'],0],['Dorian is a minor scale with which note raised?',['the 6th','the 7th','the 3rd','the 2nd'],0],['A sus4 chord replaces the 3rd with…',['the 4th','the 2nd','the 6th','the 7th'],0],['In a minor blues in A, chord IV is…',['Dm7','D7','Dmaj7','E7'],0],['Which pickup type uses two coils to cancel hum?',['humbucker','single-coil','piezo','P-90'],0],['Which mode starts on the 5th note of the major scale?',['Mixolydian','Lydian','Dorian','Aeolian'],0]]},
 rk6:{learn:['Legato: notes joined with hammer-ons and pull-offs, with as few pick strokes as possible.','Harmony in 3rds and 6ths: a 6th is a 3rd turned upside down.','Sweep picking: one pick stroke moves across several strings in the same direction.','The harmonic minor scale has a raised 7th, so chord V becomes major (E in A minor).','Lydian is a major mode with a raised 4th; Mixolydian is a major mode with a lowered 7th.','Setting up a guitar: string height (action), intonation at the 12th fret, and neck relief.'],
  quiz:[['A 6th turned upside down becomes…',['a 3rd','a 4th','a 5th','a 2nd'],0],['In A harmonic minor, chord V is…',['E major','E minor','G major','E diminished'],0],['Sweep picking moves the pick…',['across strings in one direction','up and down on one string','only on down-strokes','with the fingers'],0],['Lydian is a major mode with which note raised?',['the 4th','the 5th','the 7th','the 2nd'],0],['What is the action of a guitar?',['the height of the strings','the pickup output','the neck shape','the string gauge'],0],['How is intonation checked?',['the 12th-fret note against the 12th-fret harmonic','the open strings against each other','with the volume knob','by the pickup height'],0]]},
 rk7:{learn:['5/4 time: five crotchet beats, often felt as 3+2 or 2+3.','The Phrygian mode is a minor mode with a lowered 2nd.','A 9th chord is a dominant 7th with the 9th added; 7♯9 adds a raised 9th.','Five-note groups over four-note beats make the accents move across the bar.','The melodic minor scale raises the 6th and 7th going up.','Effects order: tuner, wah and compressor, then drive, then modulation, then delay and reverb.'],
  quiz:[['How many crotchet beats are in a bar of 5/4?',['5','4','10','3'],0],['Phrygian is a minor mode with a lowered…',['2nd','4th','6th','7th'],0],['Which notes make E9 (with the 5th left out)?',['E, G♯, D, F♯','E, G, D, F♯','E, G♯, D♯, F♯','E, G♯, B, D'],0],['E7♯9 has both a major 3rd and…',['a raised 9th','a minor 7th only','a raised 5th','a major 7th'],0],['In the usual effects order, delay comes…',['after drive','before the tuner','before the wah','first'],0],['Melodic minor going up raises which notes?',['the 6th and 7th','the 3rd and 6th','the 7th only','the 2nd and 6th'],0]]},
 rk8:{learn:['Tapping: a picking-hand finger frets a note, then pulls off to a fretted note.','A pivot chord belongs to both keys and leads into the new one (F♯7 into B minor).','Planning a solo: start simply, build range and rhythm, place the high point, then resolve.','Tremolo picking: very fast, even alternate picking on one note.','Whole-tone scale: six notes a tone apart; it has no perfect 5th.','Recording guitar: close and room microphones, or a direct signal through an amp model; double-tracking for a wider sound.'],
  quiz:[['In tapping, which hand frets the highest note?',['the picking hand','the fretting hand','both hands together','neither'],0],['F♯7 leads most strongly to…',['B minor','F♯ minor','E major','A minor'],0],['How many notes are in a whole-tone scale?',['6','7','5','8'],0],['Tremolo picking is…',['fast alternate picking on one note','a whammy-bar effect','a slow vibrato','strumming muted strings'],0],['Double-tracking means…',['recording the same part twice','using two amplifiers live','playing in octaves','doubling the tempo'],0],['A solo usually places its high point…',['near the end, before it resolves','in the first bar','nowhere: it stays level','only in the last note'],0]]}});
Object.assign(RK_EAR,{rk5:{mel:'phrase',n:6,dir:1,root:57,rhy:['X-','XX','..','X.','.X','X--X','XXXX'],harm:1,bpm:92},
 rk6:{mel:'phrase',n:6,dir:-1,root:59,rhy:['X-','XX','..','X.','.X','X--X','XXXX'],harm:1,bpm:92},
 rk7:{mel:'phrase',n:7,dir:1,root:55,rhy:['X-','XX','..','X.','.X','X--X','XXXX','.XX.'],harm:1,bpm:96},
 rk8:{mel:'phrase',n:7,dir:-1,root:57,rhy:['X-','XX','..','X.','.X','X--X','XXXX','.XX.'],harm:1,bpm:96}});

const RK_ERR=[];
function rkPrep(pz){const barQ=pz.ts[0]*4/pz.ts[1],ev=[],chg=[];let q=0,bars=0;
 for(const s of pz.form){const src=pz.S[s];if(!src){RK_ERR.push(`${pz.id}: no section ${s}`);continue}
  const P=rkParse(src,barQ,pz.fifths,pz.id+' '+s);RK_ERR.push(...P.err);P.ev.forEach(e=>ev.push(Object.assign({},e,{q:e.q+q})));
  const C=pz.C&&pz.C[s];
  if(C){if(C.length!==P.bars)RK_ERR.push(`${pz.id} ${s}: ${C.length} chord bars for ${P.bars} bars`);
   C.forEach((b,bi)=>{const L=b.split(' ');L.forEach((c,k)=>chg.push({q:q+bi*barQ+k*barQ/L.length,c}))})}
  else P.ev.forEach(e=>{if(e.ch)chg.push({q:e.q+q,c:e.ch})});
  q+=P.len;bars+=P.bars}
 for(const e of ev)for(const m of e.ms)if(m<40||m>83)RK_ERR.push(`${pz.id}: pitch ${m} out of range`);
 pz.P={ev,chg:chg.filter((x,i)=>!i||rkBase(chg[i-1].c)!==rkBase(x.c)),endQ:q,bars,barQ}}
for(const pz of RK_PIECES)rkPrep(pz);
for(const g of RK_G)for(const st of RK_TECH[g])if(st.k==='rock'){st.g=g;st.id=st.id||st.t;rkPrep(st)}
if(!GINFO.guitar)GINFO.guitar={};
for(const g of RK_G){
 PATHS.guitar[g]=[...RK_PIECES.filter(p=>p.g===g).map(pz=>({k:'rock',sec:'rpiece',t:pz.t+' (original)',f:pz.f,bpm:pz.bpm,oid:'rk:'+pz.id,pz})),
  ...RK_TECH[g].map(st=>Object.assign(st,{oid:'rk:'+g+':'+st.id},st.k==='rock'?{pz:st}:{}))];
 GINFO.guitar[g]={focus:RK_INFO[g].focus,books:[]}}
if(RK_ERR.length)console.warn('Rock school:',RK_ERR);
/* ---------- the backing band: drums, bass and a light keyboard, synthesised ---------- */
const RB={on:true,vol:.7,ev:null,song:null,i:0,was:false,bus:null,noise:null,lastT:0};
function rkBus(){const A=audio();if(!A)return null;if(!RB.bus){RB.bus=A.createGain();RB.bus.connect(master);
  const n=A.createBuffer(1,A.sampleRate,A.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;RB.noise=n}
 RB.bus.gain.value=RB.vol;return RB.bus}
function rkNoise(at,dur,type,freq,gain){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=RB.noise;f.type=type;f.frequency.value=freq;
 s.connect(f);f.connect(g);g.connect(RB.bus);g.gain.setValueAtTime(gain,at);g.gain.exponentialRampToValueAtTime(.0001,at+dur);s.start(at,Math.random()*.5);s.stop(at+dur+.02)}
function rkKick(at,v){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(130,at);o.frequency.exponentialRampToValueAtTime(42,at+.12);o.connect(g);g.connect(RB.bus);
 g.gain.setValueAtTime(.9*v,at);g.gain.exponentialRampToValueAtTime(.0001,at+.28);o.start(at);o.stop(at+.3)}
function rkSnare(at,v){rkNoise(at,.16,'bandpass',1900,.55*v);const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=190;o.connect(g);g.connect(RB.bus);
 g.gain.setValueAtTime(.35*v,at);g.gain.exponentialRampToValueAtTime(.0001,at+.09);o.start(at);o.stop(at+.1)}
function rkHat(at,v){rkNoise(at,.045,'highpass',7500,.16*v)}
function rkBass(m,at,d){const f=440*Math.pow(2,(m-69)/12),o=ac.createOscillator(),o2=ac.createOscillator(),lp=ac.createBiquadFilter(),g=ac.createGain();
 o.type='sawtooth';o2.type='square';o.frequency.value=f;o2.frequency.value=f/2;lp.type='lowpass';lp.frequency.value=520;o.connect(lp);o2.connect(lp);lp.connect(g);g.connect(RB.bus);
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.32,at+.012);g.gain.exponentialRampToValueAtTime(.16,at+Math.max(.05,d));g.gain.exponentialRampToValueAtTime(.0001,at+d+.06);
 for(const x of[o,o2]){x.start(at);x.stop(at+d+.08)}}
function rkPad(ms,at,d){for(const m of ms){const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=440*Math.pow(2,(m-69)/12);o.connect(g);g.connect(RB.bus);
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.05,at+.03);g.gain.setValueAtTime(.05,at+Math.max(.05,d-.08));g.gain.exponentialRampToValueAtTime(.0001,at+d);o.start(at);o.stop(at+d+.02)}}
function rkHit(e,at,r){if(e.k==='k')rkKick(at,e.v||1);else if(e.k==='s')rkSnare(at,e.v||1);else if(e.k==='h')rkHat(at,e.v||1);else if(e.k==='b')rkBass(e.m,at,e.d/r);else if(e.k==='p')rkPad(e.ms,at,e.d/r)}
/* the band's part for one bar of a groove over a chord; q0 = where the bar starts (quarters), spq = seconds per quarter */
function rkBarEvents(G,q0,chordAt,spq,barQ,out){const reps=Math.max(1,Math.round(barQ/G.len));
 for(let r=0;r<reps;r++){const b=q0+r*G.len;
  G.k.forEach(x=>out.push({q:b+x,k:'k'}));G.s.forEach(x=>out.push({q:b+x,k:'s'}));(G.g||[]).forEach(x=>out.push({q:b+x,k:'s',v:.3}));G.h.forEach(x=>out.push({q:b+x,k:'h',v:x%1?.7:1}));
  G.b.forEach(([x,iv,d])=>{const ci=rkChordInfo(chordAt(b+x));if(!ci)return;let iv2=iv;if(iv===7&&ci.iv.length===2)iv2=7;else if(iv===9&&ci.iv.includes(3))iv2=8;else if(iv===10&&!ci.iv.includes(10))iv2=12;
   const root=28+((ci.pc-4+12)%12);out.push({q:b+x,k:'b',m:root+iv2,d:d*spq})});
  if(G.pad!=='none'){const ch=[],step=G.pad==='hold'?G.len:G.len/2;for(let x=0;x<G.len;x+=step){const ci=rkChordInfo(chordAt(b+x));if(!ci)continue;
   const root=52+((ci.pc-4+12)%12);out.push({q:b+x,k:'p',ms:ci.iv.slice(0,4).map(v=>root+v),d:(G.pad==='hold'?step*.98:.35)*spq})}}}
 return out}
function rkBackFor(pz){const G=RK_GROOVE[pz.groove];if(!G||!pz.P.chg.length)return null;const spq=60/pz.bpm,C=pz.P.chg,out=[];
 const chordAt=q=>{let c=C[0].c;for(const x of C){if(x.q<=q+1e-6)c=x.c;else break}return c};
 for(let q=0;q<pz.P.endQ-1e-6;q+=pz.P.barQ)rkBarEvents(G,q,chordAt,spq,pz.P.barQ,out);
 return out.filter(e=>e.q<pz.P.endQ-1e-6).map(e=>Object.assign(e,{t:e.q*spq})).sort((a,b)=>a.t-b.t)}
setInterval(()=>{try{
 const go=RB.on&&RB.ev&&song&&song===RB.song&&playing&&ac&&sndOn();if(!go){RB.was=false;return}
 const t=songT();if(!RB.was||t<RB.lastT-.05){RB.was=true;RB.i=RB.ev.findIndex(e=>e.t>=t-1e-3);if(RB.i<0)RB.i=RB.ev.length}RB.lastT=t;
 if(!rkBus())return;while(RB.i<RB.ev.length&&RB.ev[RB.i].t<t+.2){const e=RB.ev[RB.i++],at=t0+(e.t-off)/rate();if(at>=ac.currentTime-.02)rkHit(e,Math.max(at,ac.currentTime),rate())}
}catch(_){}},25);
/* ---------- loading a rock piece or exercise ---------- */
function rkNotes(pz){const spq=60/pz.bpm,notes=[];
 for(const e of pz.P.ev)e.ms.forEach((m,j)=>{const n=Object.assign({t:e.q*spq,d:e.qd*spq*(e.stac?.5:.95),q:e.q,qd:e.qd,m},e.nm[j]);if(e.stac)n.stac=1;if(e.sl)n.sl=1;if(e.sle)n.sle=1;notes.push(n)});
 return notes}
/* TAB from the fingering the coach chose: one line per string, highest string on top */
function rkTab(){try{if(!events.length||!sol.length||!song||!song.measures)return '';const S=inst.str.length,M=song.measures,lines=[];
 let row=null,cnt=0;const flush=()=>{if(row){lines.push(row.map((l,s)=>(s===0?'e':inst.str[s].toUpperCase()===inst.str[s]&&s<S-1?inst.str[s]:inst.str[s])+'|'+l).join('\n'))}row=null;cnt=0};
 M.forEach((mm,bi)=>{if(!row)row=Array.from({length:S},()=>'');const col=Array.from({length:S},()=>'');
  events.forEach((e,i)=>{if(e.q<mm.q-1e-6||e.q>=mm.q+mm.len-1e-6)return;const x=sol[i];const c=Array.from({length:S},()=>'-');
   if(x)x.ss.forEach((s,k)=>{c[s]=String(x.os[k])});const w=Math.max(...c.map(v=>v.length))+1;c.forEach((v,s)=>{col[s]+=v.padEnd(w,'-')})});
  const w=Math.max(4,...col.map(v=>v.length));col.forEach((v,s)=>{row[s]+='-'+v.padEnd(w,'-')+'|'});cnt++;if(cnt===4||bi===M.length-1)flush()});
 return lines.join('\n\n')}catch(_){return ''}}
const rkDescr=(st,pz)=>pz.style?`${pz.style} in ${pz.key}, ${pz.ts[0]}/${pz.ts[1]}, ${pz.P.bars} bars`:`${pz.P.bars} bars`;
function rkLoad(g,i){presFade(false);const st=PATHS[inst.id][g][i],pz=st.pz;stop();if(PR.running)prStop(true);rkJamStop();
 PATH.step={g,i};$('plevel').value=GRADES[g].lv;
 setSong({title:st.t,parts:[{name:st.t+' (guitar)',notes:rkNotes(pz)}],measures:buildMeasures(Math.ceil(pz.P.endQ/pz.P.barQ-1e-6)*pz.P.barQ,[{q:0,beats:pz.ts[0],bt:pz.ts[1]}],[{q:0,fifths:pz.fifths}])});
 setRate(1);$('oct').value='0';rebuild();
 RB.ev=rkBackFor(pz);RB.song=song;RB.was=false;
 $('pmode').value='mark';$('pmode').dispatchEvent(new Event('change'));
 const tab=rkTab();
 prMsg(`<b>${esc(st.t)}</b> · ${esc(rkDescr(st,pz))}. ${esc(st.f)}<br>${RB.ev?`A backing band (drums and bass) plays along when you press Play${RB.on?'':' (switched off in the Rock school settings)'}; in Marked play-through it plays only with “Hear the music while marked” ticked, so wear headphones. `:''}Learn it with <b>Wait for me</b>, then pass it in <b>Marked play-through</b>: ${GRADES[g].pass}% of notes green at ♩ = ${pz.bpm}, ${GRADES[g].lv} level.`
  +(tab?`<details class="rktab"><summary>TAB for this ${st.sec==='rpiece'?'piece':'exercise'}</summary><pre>${esc(tab)}</pre><p class="small">Frets as the coach fingered them; the 3D guitar shows the same. Staccato notes in the music are the palm-muted ones; slurs are hammer-ons, pull-offs or slides.</p></details>`:''));
 drawPath();setDrawer(false)}
const rkLoadStep0=loadStep;
loadStep=function(g,i){const st=((PATHS[inst.id]||{})[g]||[])[i];if(st&&st.k==='rock')return rkLoad(g,i);rkJamStop();return rkLoadStep0(g,i)};
/* ===== Alto saxophone, trumpet and the electric guitar model (Dec 2026) =====
   Winds: one note at a time, shown as a fingering chart in the note card and (trumpet) lit valves on the 3D model; there is no 3D
   hand for wind instruments. Written pitch everywhere the player reads (score, note names, keys); the sound is concert pitch.
   Fingerings checked against the Woodwind Fingering Guide (alto sax) and standard B♭ trumpet valve charts.
   3D models (CC BY 4.0, from Sketchfab, converted for the coach in strings-coach-instruments/):
     "Alto Saxophone" by Tesseract (@Jonivan.Carter) · "Trumpet" by Charlie Tinley (@Tnkii) ·
     "Classic Electric Guitar - Game Ready / Low Poly" by Renend Studio.
   Sounds: alto sax and trumpet recordings from tonejs-instruments (Nicholas Brosowsky and contributors, CC BY 3.0), prepared like
   the string recordings (lead-in trimmed, levels matched, tuning measured, crossfaded loops). */
var W_KEY=0,WM={},W_VL='';
/* alto sax keys pressed for each written note (MIDI); 74–85 add the octave key to the fingering an octave lower */
const SAXB={58:'L1 L2 L3 Bb R1 R2 R3 C',59:'L1 L2 L3 B R1 R2 R3 C',60:'L1 L2 L3 R1 R2 R3 C',61:'L1 L2 L3 Cs R1 R2 R3 C',62:'L1 L2 L3 R1 R2 R3',63:'L1 L2 L3 R1 R2 R3 Eb',
 64:'L1 L2 L3 R1 R2',65:'L1 L2 L3 R1',66:'L1 L2 L3 R2',67:'L1 L2 L3',68:'L1 L2 L3 Gs',69:'L1 L2',70:'L1 bis',71:'L1',72:'L2',73:'',
 86:'oct pD',87:'oct pD pEb',88:'oct pD pEb sE',89:'oct pD pEb sE pF'};
function saxKeys(w){if(SAXB[w]!=null)return SAXB[w].split(' ').filter(Boolean);if(w>=74&&w<=85){const k=saxKeys(w-12);return k&&['oct'].concat(k)}return null}
/* B♭ trumpet valves for each written note, and the harmonic each open note sits on */
const TPV={54:'123',55:'13',56:'23',57:'12',58:'1',59:'2',60:'0',61:'123',62:'13',63:'23',64:'12',65:'1',66:'2',67:'0',68:'23',69:'12',70:'1',71:'2',72:'0',
 73:'12',74:'1',75:'2',76:'0',77:'1',78:'2',79:'0',80:'23',81:'12',82:'1',83:'2',84:'0'};
const TPL={'0':0,'2':1,'1':2,'12':3,'23':4,'13':5,'123':6},TPP={60:2,67:3,72:4,76:5,79:6,84:8};
function windFing(w){if(inst.id==='trumpet'){const v=TPV[w];return v==null?null:{v,partial:TPP[w+TPL[v]]}}const k=saxKeys(w);return k?{keys:k}:null}
function windCand(m){const w=m+inst.tr,f=windFing(w);if(!f)return null;
 return{ms:[m],ss:[0],os:[0],fs:[inst.id==='trumpet'?f.v:''],fr:{p:0,kind:'wind',f:{}},allOpen:true,c:0,why:[],wind:f}}
function windSolve(evs){return evs.map(e=>{const ms=[...new Set(e.ms)].sort((a,b)=>b-a);e.drop=ms.length-1;return windCand(ms[0])})}
/* written spelling: the notated letter moves with the transposition (a 6th for alto sax, a 2nd for trumpet) unless that would
   need a key beyond seven sharps or flats, when the note is spelt in the folded written key */
function KF(f){if(!inst.wind)return f;let x=f+inst.kf;if(x>7)x-=12;if(x<-7)x+=12;return x}
function wSpell(m,step,f){const wm=m+inst.tr,k=f+inst.kf;if(step&&k<=7&&k>=-7){const d=degName(wm,LET.indexOf(step)+inst.ls);if(Math.abs(d.alt)<=2)return d}return spell(wm,KF(f))}
function wWritten(n,f){const wm=n.m+inst.tr,s=wSpell(n.m,n.step,f==null?keyF():f);return noteName(s)+(Math.floor((wm-(s.alt||0))/12)-1)}
function wpW(n){const s=wSpell(n.m,n.step,W_KEY),wm=n.m+inst.tr,alt=s.alt||0;return{step:s.step,alt,oct:Math.floor((wm-alt)/12)-1,wm,m:n.m}}
function concertName(n){const s=n.step?n:spell(n.m,keyF());return noteName(s)+(Math.floor((n.m-(s.alt||0))/12)-1)}
const WKN={oct:'octave key',L1:'left 1',L2:'left 2',L3:'left 3',bis:'bis key',pD:'palm D',pEb:'palm E♭',pF:'palm F',sE:'side E',Gs:'G♯ key',Cs:'low C♯ key',B:'low B key',Bb:'low B♭ key',
 R1:'right 1',R2:'right 2',R3:'right 3',Eb:'low E♭ key',C:'low C key'};
function windWords(f){
 if(f.v!=null)return f.v==='0'?'Open: no valves':'Valves '+f.v.split('').join(' + ');
 if(!f.keys.length)return 'No keys: all fingers off (C♯)';
 const L=f.keys.filter(k=>/^L\d/.test(k)).map(k=>k[1]),R=f.keys.filter(k=>/^R\d/.test(k)).map(k=>k[1]),X=f.keys.filter(k=>!/^[LR]\d/.test(k)).map(k=>WKN[k]);
 return [L.length?'Left hand '+L.join(' '):'',R.length?'right hand '+R.join(' '):'',X.join(', ')].filter(Boolean).join(' · ').replace(/^./,c=>c.toUpperCase())}
/* each finger has its own colour, left hand in cool colours and right hand in warm ones; the trumpet's valves use the right hand's */
const WFG={LT:['Left thumb','#6a4c9c'],LP:['Left palm','#3f6e96'],L1:['Left 1','#1f5fbf'],L2:['Left 2','#0f7f80'],L3:['Left 3','#2e7d32'],L4:['Left little finger','#7a6512'],
 R1:['Right 1','#c0392b'],R2:['Right 2','#c25100'],R3:['Right 3','#9a6b00'],R4:['Right little finger','#a0306e'],RS:['Right side of hand','#8e4a3a']};
const WKF={oct:'LT',pD:'LP',pEb:'LP',pF:'LP',L1:'L1',bis:'L1',L2:'L2',L3:'L3',Gs:'L4',Cs:'L4',B:'L4',Bb:'L4',sE:'RS',R1:'R1',R2:'R2',R3:'R3',Eb:'R4',C:'R4'};
const WFO=['LT','LP','L1','L2','L3','L4','R1','R2','R3','R4','RS'],wfCol=k=>WFG[k][1],wfHex=k=>parseInt(WFG[k][1].slice(1),16);
function wfLegend(fs){fs=WFO.filter(k=>fs.includes(k));return fs.length?`<div class="wleg">${fs.map(k=>`<span style="--c:${wfCol(k)}"><i></i>${WFG[k][0]}</span>`).join('')}</div>`:''}
function windChart(f){
 if(f.v!=null){const on=k=>f.v.includes(k);
  return `<svg class="wchart tp" viewBox="0 0 132 64" width="132" height="64" role="img" aria-label="${esc(windWords(f))}">`+[1,2,3].map((k,i)=>{const p=on(String(k)),c=wfCol('R'+k);
   return `<circle cx="${24+i*42}" cy="28" r="16" class="wk${p?' on':''}" style="${p?`fill:${c};stroke:${c}`:''}"><title>valve ${k}: right ${k}</title></circle><text x="${24+i*42}" y="33" text-anchor="middle" class="wt${p?' on':''}">${k}</text>`}).join('')
   +`<text x="66" y="60" text-anchor="middle" class="ws">valves</text></svg>`+wfLegend(f.v.split('').filter(k=>k!=='0').map(k=>'R'+k))}
 const has=k=>f.keys.includes(k),st=k=>has(k)?` style="fill:${wfCol(WKF[k])};stroke:${wfCol(WKF[k])}"`:'',
  c=(k,x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" class="wk${has(k)?' on':''}"${st(k)}><title>${WKN[k]}</title></circle>`+(r>=10&&has(k)?`<text x="${x}" y="${y+4.5}" text-anchor="middle" class="wt on wd">${k[1]}</text>`:''),
  rr=(k,x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" class="wk${has(k)?' on':''}"${st(k)}><title>${WKN[k]}</title></rect>`;
 return `<svg class="wchart sx" viewBox="0 0 120 240" width="112" height="224" role="img" aria-label="${esc(windWords(f))}">`
  +`<ellipse cx="16" cy="30" rx="6" ry="10" class="wk${has('oct')?' on':''}"${st('oct')}><title>octave key</title></ellipse><text x="16" y="52" text-anchor="middle" class="ws">8ve</text>`
  +rr('pD',80,6,13,8)+rr('pEb',96,14,13,8)+rr('pF',80,22,13,8)+`<text x="96" y="40" text-anchor="middle" class="ws">palm</text>`
  +c('L1',52,26,10)+c('bis',52,42,3.5)+c('L2',52,58,10)+c('L3',52,90,10)+rr('Gs',76,92,14,8)
  +rr('Cs',74,106,13,8)+rr('B',90,102,13,8)+rr('Bb',90,114,13,8)
  +`<text x="14" y="96" class="ws">left</text><line x1="30" y1="122" x2="74" y2="122" class="wl"/><text x="14" y="176" class="ws">right</text>`
  +rr('sE',18,136,8,18)+c('R1',52,144,10)+c('R2',52,176,10)+c('R3',52,208,10)+rr('Eb',74,210,14,8)+rr('C',74,224,14,8)
  +`</svg>`+wfLegend(f.keys.map(k=>WKF[k]).filter(Boolean))}
function windTips(f,w){const t=[];
 if(f.v!=null){if(f.partial)t.push(`Harmonic ${f.partial} of this valve combination`);
  if(f.v==='13'||f.v==='123')t.push('Push the 3rd-valve slide out a little: this combination runs sharp.');
  if(f.partial===5)t.push('This note sits on the 5th harmonic, which runs flat: lift it with a little more air.');
  if(w<=57)t.push('Low notes: relax the lips and slow the air, keeping the corners of the mouth firm.');
  if(w>=79)t.push('High notes: faster air from the body, not more pressure on the lips.');}
 else{if(w>=86)t.push('Palm keys: the side of the left hand for D, E♭ and F, the right-hand side key for E. Keep the throat open.');
  else if(w>=74)t.push('The octave key with the left thumb, and the same fingers as an octave lower.');
  if(w<=61)t.push('Low notes: drop the jaw a little, more air, and keep the little finger firmly on its key.');
  if(w%12===10)t.push('Other B♭ fingerings: the first finger of each hand, or 1 with the side B♭ key. Choose the smoothest for the notes around it.');
  if(w===72||w===84)t.push('Side C (left 1 with the right-hand side key) can be smoother between B and C.');}
 return t.map(x=>`<div class="row">${esc(x)}</div>`).join('')}
const WRANGE={altosax:'written B♭3 to F6',trumpet:'written F♯3 to C6'};
function windNow(e,c,el){
 if(!c){el.innerHTML=`<div class="nm">${esc(e.ns.map(n=>wWritten(n)).join(' '))}</div><div class="warn">Outside the ${esc(inst.name.toLowerCase())}’s range in the coach (${WRANGE[inst.id]}).</div>`;return}
 const n=e.ns.find(x=>x.m===c.ms[0])||{m:c.ms[0]},w=c.ms[0]+inst.tr;let x='';
 if(e.ns.some(q=>q.moved))x+='<div class="warn">Moved by an octave to fit the instrument</div>';
 if(e.drop)x+=`<div class="warn">Top note only: the ${esc(inst.name.toLowerCase())} plays one note at a time</div>`;
 el.innerHTML=`<div class="nm">${esc(wWritten(n))}</div><div class="pos">Sounds ${esc(concertName(n))} (concert pitch)</div><div class="wfing">${windChart(c.wind)}<div class="wwords">${esc(windWords(c.wind))}</div></div>${windTips(c.wind,w)}${x}`}
function windLive(m){PR.liveM=m;PR.liveSet=null;const c=windCand(m),n={m};
 if(!c){$('now').innerHTML=`<div class="nm">${esc(wWritten(n))}</div><div class="warn">Outside the ${esc(inst.name.toLowerCase())}’s range here.</div>`;return}
 liveOv={c,e:{t:0,d:1,q:0,ns:[Object.assign({m},spell(m,keyF()))],ms:[m]}};
 $('now').innerHTML=`<div class="nm">${esc(wWritten(n))}</div><div class="wfing">${windChart(c.wind)}<div class="wwords">${esc(windWords(c.wind))}</div></div>`;drawMarks()}
/* the trumpet's three tuning notes and the sax's, as references in the tuner */
function windRefs(){const R=inst.id==='trumpet'?[[70,'Concert B♭ (your C)'],[65,'Concert F (your G)']]:[[69,'Concert A (your F♯)'],[70,'Concert B♭ (your G)']];
 $('refs').innerHTML='<span class="small">Reference: </span>'+R.map(([m,t])=>`<button type="button" data-ref="${m}">${esc(t)}</button>`).join('')}
/* practice feedback words for winds (the analysis is the same; tips about strings, frets and plucks are swapped) */
const WFB=[[/Tune each string with the tuner before you start/g,'Tune with the tuner before you start ('+'move the mouthpiece on the sax, the main tuning slide on the trumpet)'],
 [/Use the tuner \(Practice mode: Tune strings\) before you start/g,'Use the tuner (Practice mode: Tune strings) before you start'],
 [/Play slowly with even finger pressure, right behind each fret\./g,'Play slowly with a steady stream of air, listening to each note against the drone.'],
 [/Keep the fretting finger down until the next note is played\./g,'Keep the air moving right to the end of the note, and breathe only where the music has a gap.'],
 [/Cleaner plucks/g,'Cleaner note starts'],[/Every pluck started cleanly\./g,'Every note started cleanly.'],
 [/A buzz or click at the start usually comes from the fretting finger landing late or too far from the fret\./g,'A rough start usually means the tongue and the air aren’t starting together.'],
 [/Place the fretting finger first, then pluck, and check each note rings clearly\./g,'Set the fingers first, then start the note with the tongue and the air together.'],
 [/A thin sound on guitar usually comes from plucking too close to the neck or too lightly\./g,'A thin sound usually means too little air support or a pinched mouth.'],
 [/Pluck a little firmer and nearer the bridge, following through into the next string\./g,'Take a fuller breath, support it from the body and keep the throat open.'],
 [/Exaggerate the contrast: pluck firmer and nearer the bridge for loud, lighter for soft\./g,'Exaggerate the contrast: more air for loud, less air (but still supported) for soft.'],
 [/check the guitar’s tuning against the tuner/g,'check your tuning against the tuner'],
 [/check the tuning first, then press just behind the fret with lighter pressure, and keep the string from being pushed sideways/g,'check the tuning first, then listen for the note against the drone and adjust with the air and the mouth'],
 [/Check the open string with the tuner\./g,'Check your tuning note with the tuner.'],
 [/finger, string, position and bow patterns/g,'patterns']];
function windFB(t,x){const I=INST[t&&t.inst];if(!I||!I.wind||x==null)return x;
 const fix=v=>typeof v==='string'?WFB.reduce((s,[a,b])=>s.replace(a,b),v):Array.isArray(v)?v.map(fix):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,y])=>[k,fix(y)])):v;
 return fix(x)}
/* ---------- 3D: wind models, trumpet valves, electric guitar ---------- */
function egAvail(){try{return inst.id==='guitar'&&(effTone()==='electric'||effTone()==='drive')&&!(WM.electric&&WM.electric.failed)}catch(_){return false}}
function egWhole(){return VIEW==='whole'&&egAvail()}
/* electric guitar model → the coach's guitar frame (x along the string from the nut, y up from the board, z across) */
const EG={zc:.77,nut:27.52,br:-33.2,yA:31.45,zA:1.93,yB:-12.29,zB:2.86,xA:[-2.85,-2.05,-1.25,-.45,.25,1.05],xB:[-2.55,-1.75,-.95,-.15,.65,1.35]};
function egMx(){const k=inst.L/(EG.nut-EG.br),M=new THREE.Matrix4().set(0,-k,0,k*EG.nut,0,0,k,-k*1.7,-k,0,0,-k*EG.zc,0,0,0,1);
 if($('flip').checked)M.premultiply(new THREE.Matrix4().makeScale(1,1,-1));return M}
function egP(s,x,lift){const k=inst.L/(EG.nut-EG.br),ym=EG.nut-x/k,j=5-s,t=(ym-EG.yA)/(EG.yB-EG.yA);
 const p=new THREE.Vector3(EG.xA[j]+(EG.xB[j]-EG.xA[j])*t,ym,EG.zA+(EG.zB-EG.zA)*t).applyMatrix4(egMx());p.y+=lift;return p}
/* the electric's strings and board as the coach's geometry functions read them (unflipped; Z applies the flip) */
let EGMD=null;
function egMD(){if(EGMD&&EGMD.L===inst.L)return EGMD;const k=inst.L/(EG.nut-EG.br),M=egMx0(),pt=(s,x)=>{const ym=EG.nut-x/k,j=5-s,t=(ym-EG.yA)/(EG.yB-EG.yA);
  return new THREE.Vector3(EG.xA[j]+(EG.xB[j]-EG.xA[j])*t,ym,EG.zA+(EG.zB-EG.zA)*t).applyMatrix4(M).toArray().map(v=>+v.toFixed(3))};
 const strings=[0,1,2,3,4,5].map(s=>({nut:pt(s,0),br:pt(s,inst.L)})),xe=(EG.nut-(-12.3))*k;
 /* board width: the model's own neck edges (measured from its mesh: 4.95 at the nut, about 5.7 at the 15th fret) */
 return EGMD={L:inst.L,strings,xEnd:+xe.toFixed(2),wNut:4.95,wEnd:6.2}}
function egMx0(){const k=inst.L/(EG.nut-EG.br);return new THREE.Matrix4().set(0,-k,0,k*EG.nut,0,0,k,-k*1.7,-k,0,0,-k*EG.zc,0,0,0,1)}
function wMx(id){return id==='electric'?egMx():id==='altosax'?new THREE.Matrix4().makeRotationY(Math.PI/2):new THREE.Matrix4()}
/* The sax model is almost all bare metal. With no reflections to show, three.js draws bare metal close to black, so the sax and trumpet gets a mostly non-metal finish in the same brass colours, a little self-light, and lighter dark parts (Dec 14). */
function liteSax(mm){for(const m of Array.isArray(mm)?mm:[mm]){if(!m||!m.isMeshStandardMaterial)continue;
 if(m.metalness>.3||m.metalnessMap){m.metalness=.25;if(!m.roughnessMap)m.roughness=Math.max(m.roughness,.42);if(!m.map)m.color.lerp(new THREE.Color(1,.93,.75),.15)}
 else if(m.color.r<.12&&m.color.g<.12&&m.color.b<.12)m.color.setRGB(.2,.19,.18);
 m.emissive.copy(m.color).multiplyScalar(.14);if(m.map)m.emissiveMap=m.map;m.userData.lite=1;m.needsUpdate=true}}
function xModel(id,parent){
 const place=sc=>{const g=new THREE.Group();g.matrixAutoUpdate=false;g.matrix.copy(wMx(id));g.add(sc);parent.add(g);dirty=true};
 parent.userData.wm=id;const r=WM[id];
 if(r&&r.scene){place(r.scene);return}if(r&&(r.failed||r.loading))return;
 WM[id]={loading:true};msg('Loading the 3D '+(id==='electric'?'electric guitar':inst.name.toLowerCase())+'…');
 new THREE.GLTFLoader().load('models/'+id+'.json',gl=>{const sc=gl.scene;sc.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(o.material){o.material.side=THREE.DoubleSide;if(id==='altosax'||id==='trumpet')liteSax(o.material)}}});
   WM[id]={scene:sc};msg('');if(board&&board.userData.wm===id){const g=new THREE.Group();g.matrixAutoUpdate=false;g.matrix.copy(wMx(id));g.add(sc);board.add(g)}dirty=true},undefined,
  ()=>{WM[id]={failed:true};msg('The 3D '+(id==='electric'?'electric guitar':inst.name.toLowerCase())+' could not load.'+(id==='electric'?' The close-up board is shown instead.':' The fingering chart still works.'),1);
   if(id==='electric'&&inst.id==='guitar'){vsegSync();buildBoard();drawMarks()}})}
/* buildBoard hook: winds and the electric guitar's whole view have their own picture and no 3D hand */
function windBoard(){whHide();const eg=egWhole();board.userData.eg=eg;
 if(!inst.wind&&!eg){if(hand)hand.root.visible=$('hand').checked;return false}
 strMeshes=[];marks=new THREE.Group();rig.add(marks);
 if(hand){hand.root.visible=eg&&$('hand').checked;hand.cur=null}if(rhand)rhand.root.visible=false;
 if(!hand)makeHand();xModel(inst.wind?inst.id:'electric',board);resetView();return true}
function windResetView(){const md=inst.wind?'w':egWhole()?'eg':'';if(md!==W_VL){camKeep=null;W_VL=md}if(!md)return false;
 if(camKeep&&camKeep.inst===inst.id){cam.position.copy(camKeep.p);ctl.target.copy(camKeep.t);ctl.update();dirty=true;return true}
 rig.rotation.y=md==='eg'?Math.PI:0;rig.updateMatrixWorld(true);
 const sax=inst.id==='altosax',ctr=md==='eg'?new THREE.Vector3(29.5,0,0):new THREE.Vector3(0,0,0),w=md==='eg'?108:52,h=md==='eg'?44:sax?70:46,
  dir=(md==='eg'?new THREE.Vector3(0,.9,.42):sax?new THREE.Vector3(0,.18,.98):new THREE.Vector3(.6,.5,-.6)).normalize();
 const tw=rig.localToWorld(ctr.clone()),asp=Math.max(.45,cam.aspect||1.6),t=Math.tan(17*Math.PI/180),d=Math.max((h*1.06/2)/t,(w*1.06/2)/(t*asp));
 cam.position.copy(tw).addScaledVector(dir,d);ctl.target.copy(tw);
 if(sun){sun.target.position.copy(tw);sun.position.copy(tw).add(new THREE.Vector3(30,80,25))}
 ctl.update();dirty=true;return true}
/* ---------- Wind hands (Dec 2026): both hands on the 3D alto sax and trumpet ----------
   The strings' rigged hands (left and right glTF hands, WebXR "generic-hand", MIT) with the same joint limits (limbIK),
   placed on the wind model in the model's own space (cm). Each hand stays where a player holds the instrument; each
   finger goes to its key or valve when the note needs it and rests just above it otherwise. Pressed keys light up in
   that finger's colour, the same colours as the fingering chart. Hand placements were fitted offline against the model's
   own surfaces (whand/fit.js) so no part of either hand goes into the instrument in any fingering of the chart.
   Sax: left hand on top (thumb on the thumb rest, rolling up onto the octave key; 1 2 3 on the top pearls and bis; little
   finger on the G♯/C♯/B/B♭ table; palm keys by the side of the index), right hand below (thumb under the thumb hook,
   1 2 3 on the lower pearls, little finger on E♭/C, side key by the side of the hand). Trumpet: left hand round the valve
   casings, thumb by the first valve, ring finger in the third-slide ring; right hand fingertips on the valve caps, thumb
   under the leadpipe between the first and second valves, little finger resting on top of the finger hook. */
/* key surfaces: [x,y,z, outward normal] (cast onto the models; sax pinky table and trumpet ring placed by hand). On this sax model the rods run over the lower keys, so those touch points sit on top of the rods: the fingers rest over the mechanism, not through it */
const WHKEY={altosax:{L1:[-.78,8.16,1.91,-.58,.01,.81],bis:[-.67,6.24,1.88,-.58,.01,.81],L2:[-.62,4.34,2.18,-.58,.01,.81],L3:[.42,2.64,2.95,-.58,.01,.81],
  rest:[.25,10,-3.05,.38,.17,-.91],oct:[-.85,10.65,-3.35,.33,.15,-.93],pEb:[1.4,9.98,2.32,.55,-.09,.83],pD:[1.99,8.46,1.59,.82,.01,.57],pF:[.93,7.15,2.67,.51,.05,.86],
  Gs:[1.46,-.32,2.61,.35,0,.94],Cs:[.88,-1.46,2.87,.35,0,.94],B:[2.07,-1.46,2.43,.35,0,.94],Bb:[1.9,-2.48,2.47,.19,.47,.86],
  R1:[-2.56,-15.98,.88,-.76,-.02,.65],R2:[-2.53,-19.11,1.19,-.76,-.02,.65],R3:[-2.8,-22.07,1,-.76,-.02,.65],Eb:[-3.73,-23.2,-.95,-1,0,0],C:[-3.75,-24.6,-.95,-1,0,0],
  sE:[-3.21,-17,-1,-.96,-.01,-.28],hook:[.7,-18.2,-2.99,.26,.02,-.97]},
 trumpet:{v1:[-4.84,6.1,2,0,1,0],v2:[-2.83,6.1,2,0,1,0],v3:[-.85,6.1,2,0,1,0],
  lt:[-5.8,-1.6,1.8,-1,0,0],li:[.11,-.2,1.7,1,0,-.13],lm:[.11,-1.5,1.7,1,0,-.13],ring:[3.03,-1.29,-.21,0,0,-1],lp:[3.6,-3.4,-1.04,0,0,-1],
  rt:[-3.85,-.58,4.6,0,-1,.16],hk:[.9,.77,4.6,0,1,.15]}};
/* which key each finger plays (the first pressed one in the list wins), and where it rests when up */
/* lists: keys in the order the finger takes them, the last being where it rests; a list of one repeated key = a holding finger */
const WHMAP={altosax:{L:{T:['oct','rest'],'1':['bis','L1'],'2':['L2'],'3':['L3'],'4':['Bb','B','Cs','Gs'],shift:{bis:[.2,-.7,-.15],pD:[-.15,0,0],pEb:[-.1,.1,-.05],pF:[-.1,-.1,-.05],Bb:[0,-.75,0],Cs:[0,-.6,0],B:[0,-.35,0],oct:[-.85,.4,-.05]}},
  R:{T:['hook','hook'],'1':['R1'],'2':['R2'],'3':['R3'],'4':['C','Eb'],shift:{sE:[.2,0,.05],C:[0,-.4,0]}}},
 trumpet:{L:{T:['lt','lt'],'1':['li','li'],'2':['lm','lm'],'3':['ring','ring'],'4':['lp','lp']},
  R:{T:['rt','rt'],'1':['v1'],'2':['v2'],'3':['v3'],'4':['hk','hk']}}};
/* hand placements (filled in by whand/fit.js): a = across the knuckles index→little finger, f = wrist→fingers, K = middle-finger knuckle */
const WHPL={altosax:{L:{a:[.4114,-.9094,.0129],f:[-.8504,.0535,.4898],K:[4.752,6.722,2.851]},R:{a:[-.4967,-.8631,.033],f:[-.3993,.0256,.8645],K:[-6.636,-18.777,-4.468]}},
 trumpet:{L:{a:[.5203,-.7465,-.4149],f:[.8528,.4358,.2852],K:[-.611,-.231,-5.963]},R:{a:[.9792,-.0052,.2024],f:[.194,.3005,-.931],K:[-2.493,7.768,5.558]}}};
const WHG={pad:.75,lift:{L:.7,R:.6},mid:8.2,cup:{'1':-.05,'2':.03,'3':.12,'4':.22}};
const WH={L:null,R:null,grp:null,ld:0,id:null,tw:null,dots:null};
/* trumpet valves: the model has casings but no buttons, so each valve is drawn as a stem and a finger button.
   up = button top when the valve is up, dn = when it is pushed down (the finger pushes it the whole way) */
const WHV={up:6.1,dn:5.0,top:4.6};
function whValve(k,p,col){const g=new THREE.Group();g.name='wv'+k;g.userData.p=p;
 const st=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,WHV.up-WHV.top,12),mat(0xc8c8c4,{metalness:.55,roughness:.35}));st.position.y=(WHV.up+WHV.top)/2-.17;g.add(st);
 const b=new THREE.Mesh(new THREE.CylinderGeometry(.66,.62,.34,24),p?mat(col,{emissive:col,emissiveIntensity:.45}):mat(0xeee8da,{roughness:.35}));b.position.y=WHV.up-.17;g.add(b);
 if(!p){const r=new THREE.Mesh(new THREE.TorusGeometry(.6,.07,8,28),mat(col,{emissive:col,emissiveIntensity:.25}));r.rotation.x=Math.PI/2;r.position.y=WHV.up;g.add(r)} /* a ring in the finger's colour while up */
 return g}
/* the right hand's fingertips carry the buttons: each button sits under its finger, between up and down */
function whValves(h){if(inst.id!=='trumpet'||!marks||!h||!h.cur)return;for(const f of['1','2','3']){const g=marks.getObjectByName('wv'+f),t=h.cur.tips[f];if(!g||!t)continue;
 g.position.y=Math.min(0,Math.max(WHV.dn-WHV.up,t.y-WHG.pad-WHV.up))}}
function whEnsure(){if(WH.ld||!window.THREE||!THREE.GLTFLoader)return;WH.ld=1;
 loadHand(HAND_GLB,h=>{if(!h)return;WH.L=h;h.root.visible=false;whGrp().add(h.root);if(inst.wind)drawMarks()},1);
 loadHand(HAND_R_GLB,h=>{if(!h)return;WH.R=h;h.root.visible=false;whGrp().add(h.root);if(inst.wind)drawMarks()},-1)}
function whGrp(){if(!WH.grp){WH.grp=new THREE.Group();WH.grp.matrixAutoUpdate=false;WH.grp.name='windHands'}if(WH.grp.parent!==board)board.add(WH.grp);return WH.grp}
function whHide(){for(const h of[WH.L,WH.R])if(h)h.root.visible=false;if(WH.dots&&WH.dots.parent)WH.dots.parent.remove(WH.dots);WH.dots=null}
const whV=a=>new V3(a[0],a[1],a[2]);
/* the hand's orientation from its across and along directions (the palm follows: left a×f, right −(a×f)) */
function whQ(h,P){const a=whV(P.a).normalize(),f=whV(P.f);f.addScaledVector(a,-f.dot(a)).normalize();const n=new V3().crossVectors(a,f);
 const B0=new THREE.Matrix4().makeBasis(h.a0,h.f0,h.n0),B1=new THREE.Matrix4().makeBasis(a,f,n);return new THREE.Quaternion().setFromRotationMatrix(B1.multiply(B0.transpose()))}
/* what each finger of one hand does for this fingering: {tips, hov, on:[pressed keys], shift} */
function whTargets(id,side,on){
 const K=WHKEY[id],M=WHMAP[id][side],tips={},hov={},lit=[],sh=new V3(),pad=WHG.pad;
 const at=(k,d)=>{const q=K[k],n=new V3(q[3],q[4],q[5]).normalize();return new V3(q[0],q[1],q[2]).addScaledVector(n,d)};
 for(const f of['T','1','2','3','4']){const L=M[f];
  if(id==='trumpet'&&side==='R'&&f!=='T'&&f!=='4'){const k=L[0],p=on.has(k);tips[f]=at(k,pad-(p?WHV.up-WHV.dn:0));if(p)lit.push(k);continue} /* fingertips stay on the buttons and push a valve all the way down */
  if(L.length>1&&L[0]===L[1]){tips[f]=at(L[0],pad);continue} /* a holding finger: always in place */
  const hit=L.filter(k=>on.has(k)&&!(f==='T'&&k===L[L.length-1]));
  if(hit.length){tips[f]=hit.reduce((a,k)=>a.add(at(k,pad)),new V3()).divideScalar(hit.length);lit.push(...hit)} /* two keys under one finger (B♭ with the bis key): the pad covers both */
  else if(f==='T')tips[f]=at(L[L.length-1],pad); /* the thumb rests on its rest */
  else{tips[f]=at(L[L.length-1],pad+WHG.lift[side]);hov[f]=1}} /* lifted fingers rest just above their key (the right ones a little closer) */
 for(const k in M.shift||{})if(on.has(k)){sh.add(whV(M.shift[k]));lit.push(k)}
 return{tips,hov,lit:[...new Set(lit)],sh}}
function whKeysOn(c){const w=c&&c.wind;if(!w)return new Set();if(inst.id==='trumpet')return new Set((w.v||'').replace('0','').split('').filter(Boolean).map(d=>'v'+d));return new Set(w.keys||[])}
function whPose(c){
 if(!inst.wind||!WHKEY[inst.id]){whHide();return}
 whEnsure();const id=inst.id,show=$('hand').checked;
 const g=whGrp();g.matrix.copy(wMx(id));g.matrixWorldNeedsUpdate=true;
 if(WH.dots&&WH.dots.parent)WH.dots.parent.remove(WH.dots);WH.dots=new THREE.Group();g.add(WH.dots);
 const on=whKeysOn(c);
 for(const side of['L','R']){const h=WH[side];if(!h)continue;h.root.visible=show;if(!show)continue;
  const P=WHPL[id][side],T=whTargets(id,side,on),sc=WHG.mid/h.midLen,G=whQ(h,P),K=whV(P.K).add(T.sh);
  /* sax keys light up in the finger's colour where they are pressed (the trumpet's caps already do) */
  if(id==='altosax')for(const k of T.lit){const q=WHKEY[id][k],col=wfHex(WKF[k]),d=new THREE.Mesh(new THREE.SphereGeometry(.42,14,10),mat(col,{emissive:col,emissiveIntensity:.5}));d.position.set(q[0]+q[3]*.2,q[1]+q[4]*.2,q[2]+q[5]*.2);WH.dots.add(d)}
  const goal={hov:T.hov,cup:WHG.cup,curl:.3,tup:(P.tup||P.f).slice(),fore:P.f.map(v=>-v),foreLen:1.2},key=id+side;
  const prev=h.cur&&h.cur.key===key?h.cur:null,snap=!prev||!$('anim').checked||matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ph=(h.goal&&h.goal.hov)||{},whU=(k,u)=>T.hov[k]&&!ph[k]?Math.min(1,u/.6):!T.hov[k]&&ph[k]?Math.max(0,(u-.4)/.6):u;h.goal=goal;
  if(snap){h.cur={G,K,tips:T.tips,sc,mir:false,Wb:8,key};poseHandFor(h);if(side==='R')whValves(h);continue}
  const from={K:prev.K.clone(),tips:Object.fromEntries(Object.entries(prev.tips).map(([k,v])=>[k,v.clone()]))};
  h.cur={G,K:K.clone(),tips:Object.fromEntries(Object.entries(T.tips).map(([k,v])=>[k,v.clone()])),sc,mir:false,Wb:8,key};
  const tw={h,from,to:{K,tips:T.tips},t0:performance.now(),T:Math.round(1000*(playing&&events[cur+1]?Math.max(.07,Math.min(.22,(events[cur+1].t-events[cur].t)/rate()*.5)):.24))};h.tw=tw;
  const step=()=>{if(h.tw!==tw)return;const u=Math.min(1,(performance.now()-tw.t0)/tw.T),s=u*u*(3-2*u);
   h.cur.K.copy(from.K).lerp(K,s);for(const k in T.tips){const a=from.tips[k]||T.tips[k],b=T.tips[k],d=a.distanceTo(b);const uk=whU(k,u),sk=uk*uk*(3-2*uk);h.cur.tips[k].copy(a).lerp(b,sk);
    if(d>.2&&!(id==='trumpet'&&side==='R')){const n=b.clone().sub(K).normalize();h.cur.tips[k].addScaledVector(n,-.35*Math.sin(Math.PI*uk))}} /* a finger moving to another key lifts a little on the way */
   poseHandFor(h);if(side==='R')whValves(h);dirty=true;if(u<1)requestAnimationFrame(step);else h.tw=null};
  step();if(h.tw)requestAnimationFrame(step)}
 dirty=true}
window.SCWindHands={WH,WHKEY,WHMAP,WHPL,WHG,WHV,whPose,whTargets,whHide,whValves};

/* drawMarks hook */
function windMarks(){
 if(!inst.wind&&board&&!!board.userData.eg!==egWhole()){buildBoard();vsegSync()}
 if(!inst.wind&&!egWhole())return false;
 while(marks.children.length)marks.remove(marks.children[0]);vibs=[];
 const c=liveOv?liveOv.c:sol[cur];
 if(inst.id==='trumpet'){const M=wMx('trumpet'),vx=[-4.84,-2.83,-.85],on=c&&c.wind?c.wind.v:'';
  vx.forEach((x,i)=>{const k=String(i+1),p=on.includes(k),col=wfHex('R'+k);
   const cap=whValve(k,p,col);cap.position.copy(new THREE.Vector3(x,p?WHV.dn-WHV.up:0,2.0).applyMatrix4(M));marks.add(cap);
   const sp=label(k,p?'#fff':cssCol('--mute'),p?'#'+col.toString(16).padStart(6,'0'):null);sp.position.copy(new THREE.Vector3(x,WHV.up+1.4,2.0).applyMatrix4(M));sp.scale.set(1.9,1.9,1);marks.add(sp)})}
 else if(!inst.wind&&c&&c.ss){
  c.ss.forEach((s,i)=>{const o=c.os[i],f=c.fs[i];
   if(o>0){const x=stopX(o),col=FC[String(f)]||0x2f6fa7,dot=new THREE.Mesh(new THREE.SphereGeometry(.5,16,12),mat(col,{emissive:col,emissiveIntensity:.35}));dot.position.copy(egP(s,x,.3));marks.add(dot);
    const sp=label(String(f),'#fff','#'+col.toString(16).padStart(6,'0'));sp.position.copy(egP(s,x,1.9));sp.scale.set(1.6,1.6,1);marks.add(sp)}
   else{const r=new THREE.Mesh(new THREE.TorusGeometry(.5,.09,8,24),new THREE.MeshBasicMaterial({color:cssCol('--acc')}));r.rotation.x=-Math.PI/2;r.position.copy(egP(s,-1.4,.3));marks.add(r)}})}
 if(inst.wind)whPose(c);else{whHide();setHandGoal(c,liveOv?.2:playing&&events[cur+1]?(events[cur+1].t-events[cur].t)/rate()*.7:.22)}
 dirty=true;return true}

window.windCand=windCand;window.windSolve=windSolve;

/* ---------- jam room ---------- */
const J={on:false,g:null,bpm:0,next:0,bar:0,ev:[],tm:null,start:0,acc:0};
function rkJamStart(g){const A=audio();if(!A||!rkBus())return;rkJamStop();stop();const C=RK_JAM[g],G=RK_GROOVE[C.groove];
 Object.assign(J,{on:true,g,bpm:J.g===g&&J.bpm?J.bpm:C.bpm,bar:-1,starts:[],next:A.currentTime+.15,start:A.currentTime});
 J.tm=setInterval(()=>{if(!J.on)return;const spq=60/J.bpm,barQ=G.len;
  while(J.next<ac.currentTime+.35){if(J.bar<0){for(let b=0;b<4&&b<barQ;b++)rkHat(J.next+b*spq*(barQ/4),1);}
   else{const out=[],c=C.prog[J.bar%C.prog.length];rkBarEvents(G,0,()=>c,spq,barQ,out);out.forEach(e=>rkHit(e,J.next+e.q*spq,1))}
   J.starts.push({at:J.next,bar:J.bar});if(J.starts.length>8)J.starts.shift();J.next+=barQ*spq;J.bar++}
  const el=document.getElementById('rkjamnow');if(el){let cur=null;for(const x of J.starts)if(x.at<=ac.currentTime)cur=x.bar;
   el.textContent=cur===null||cur<0?'Count-in…':`Bar ${cur%C.prog.length+1} of ${C.prog.length}: ${C.prog[cur%C.prog.length]}`}},40);rkDrawJamBtn()}
function rkJamStop(){if(!J.on)return;J.on=false;clearInterval(J.tm);
 if(J.g&&ac){const S=store.get('sc-rock',{}),secs=Math.max(0,ac.currentTime-J.start);S.jam=S.jam||{};S.jam[J.g]=(S.jam[J.g]||0)+secs;store.set('sc-rock',S)}rkDrawJamBtn()}
function rkDrawJamBtn(){const b=document.querySelector('[data-rk="jam"]');if(b)b.textContent=J.on?'■ Stop the band':'▶ Start the band';const n=document.getElementById('rkjamnow');if(n&&!J.on)n.textContent='Band stopped.'}
/* note name for a scale: flats in flat keys */
function rkNm(m,pc,type){const kn=KN[((m%12)+12)%12].split('/');if(kn.length<2)return kn[0];const f=MAJF[((pc-SC[type].par)%12+12)%12];return kn[f<0?1:0]}
/* fretboard map of a scale: dots on frets 0–15, roots filled */
function rkFretSvg(pc,type){const iv=SC[type].iv,W=640,H=150,fx=f=>f===0?14:30+f*(W-40)/15.5,sy=s=>18+s*22;let h=`<svg viewBox="0 0 ${W} ${H}" class="rkfb" role="img" aria-label="Fretboard map">`;
 for(let s=0;s<6;s++)h+=`<line x1="22" x2="${W-6}" y1="${sy(s)}" y2="${sy(s)}" stroke="currentColor" stroke-opacity=".45" stroke-width="${1+s*.3}"/>`;
 for(let f=0;f<=15;f++){const x=f===0?22:30+(f+.5)*(W-40)/15.5;h+=`<line x1="${x}" x2="${x}" y1="${sy(0)}" y2="${sy(5)}" stroke="currentColor" stroke-opacity="${f===0?.9:.25}" stroke-width="${f===0?3:1}"/>`;
  if([3,5,7,9,12,15].includes(f))h+=`<text x="${fx(f)}" y="${H-6}" text-anchor="middle" font-size="11" fill="currentColor" opacity=".6">${f}</text>`}
 INST.guitar.open.forEach((o,s)=>{for(let f=0;f<=15;f++){const d=((o+f-pc)%12+12)%12;if(!iv.includes(d))continue;const r=d===0;
  h+=`<circle cx="${fx(f)}" cy="${sy(s)}" r="7.5" fill="${r?'#c0392b':'var(--bg,#fff)'}" stroke="${r?'#c0392b':'currentColor'}" stroke-width="1.5"/>`;
  h+=`<text x="${fx(f)}" y="${sy(s)+3.5}" text-anchor="middle" font-size="9" fill="${r?'#fff':'currentColor'}">${rkNm(o+f,pc,type)}</text>`}});
 return h+'</svg>'}
/* ---------- ear tests ---------- */
const E={q:null,g:null};
function rkTone(m,at,d){voice(m,at,d)}
const rkRnd=a=>a[Math.floor(Math.random()*a.length)],rkShuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function rkRhythm(cells,bars){const out=[];let n=0;while(n<bars*4){const c=rkRnd(cells),w=c.length/2;if(n%4+w>4)continue;if(c==='..'&&out.length&&out[out.length-1]==='..')continue;out.push(c);n+=w}
 if(!out.join('').includes('X'))out[0]='X-';return out}
const rkRhyStr=r=>r.join('');
function rkRhyGrid(s){const L=s.split(''),beats=['1','&','2','&','3','&','4','&'];let top='',bot='';L.forEach((c,i)=>{top+=(beats[i%8]).padEnd(2,' ');bot+=(c==='X'?'●':c==='-'?'─':'·').padEnd(2,c==='-'?'─':' ')});return top+'\n'+bot}
function rkEarNew(g,kind){const C=RK_EAR[g];let q;
 if(kind==='mel'){
  if(C.mel==='hl'){const pool=[52,55,57,59,62,64];const a=rkRnd(pool);let b=rkRnd(pool);while(b===a)b=rkRnd(pool);q={kind,prompt:'Is the second note higher or lower than the first?',seq:[[a,1],[b,1]],opts:['Higher','Lower'],a:b>a?0:1}}
  else if(C.mel==='contour'){const pool=[52,55,57,59,60,62,64];const s=[rkRnd(pool)];for(let k=0;k<2;k++){let x=rkRnd(pool);while(x===s[k])x=rkRnd(pool);s.push(x)}
   const O=['up, then up','up, then down','down, then up','down, then down'],key=(s[1]>s[0]?0:2)+(s[2]>s[1]?0:1);q={kind,prompt:'Three notes: which way does the tune move?',seq:s.map(m=>[m,1]),opts:O,a:key}}
  else{const sc=[0,3,5,7,10,12,15],r=C.root,i0=C.dir<0?5:0,idx=[i0];let i=i0;for(let k=1;k<C.n;k++){let st;do{st=rkRnd([-2,-1,1,2])}while(i+st<0||i+st>=sc.length||(k===1&&Math.sign(st)!==C.dir));i+=st;idx.push(i)}
   const nm=x=>rkNm(r+sc[x],r%12,'pentm'),right=idx.map(nm).join(' – ');const opts=[right];let guard=0;
   while(opts.length<3&&guard++<50){const alt=idx.slice();const k=1+Math.floor(Math.random()*(alt.length-1));alt[k]=Math.max(0,Math.min(sc.length-1,alt[k]+rkRnd([-1,1])));const s2=alt.map(nm).join(' – ');if(!opts.includes(s2))opts.push(s2)}
   rkShuffle(opts);const rt=[1,.5,.5,1,1,2].slice(0,C.n);q={kind,prompt:`A ${C.n}-note phrase from the ${KN[r%12].split('/').pop()} minor pentatonic scale, starting on ${nm(i0)}. Which notes did you hear?`,seq:idx.map((x,j)=>[r+sc[x],rt[j]||1]),opts,a:opts.indexOf(right)}}}
 else if(kind==='rhy'){const bars=2,r=rkRhythm(C.rhy,bars),right=rkRhyStr(r),opts=[right];let guard=0;
  while(opts.length<3&&guard++<60){const k=Math.floor(Math.random()*r.length),c=rkRnd(C.rhy.filter(x=>x.length===r[k].length&&x!==r[k]));let alt=r.slice();if(c)alt[k]=c;else alt=rkRhythm(C.rhy,bars);if(!alt.join('').includes('X'))continue;const s2=rkRhyStr(alt);if(!opts.includes(s2))opts.push(s2)}
  rkShuffle(opts);const seq=[];let pos=0,cur=null;right.split('').forEach(c=>{if(c==='X'){cur={q:pos*.5,d:.5};seq.push(cur)}else if(c==='-'&&cur)cur.d+=.5;else cur=null;pos++});
  q={kind,prompt:'Which rhythm did you hear? (● a note starts, ─ it is held, · rest)',rseq:seq,opts,a:opts.indexOf(right),grid:1}}
 else{const P=[['I','IV','V','I'],['I','V','IV','I'],['I','IV','I','V'],['I','vi','IV','V'],['I','V','vi','IV'],['I','IV','vi','V']],pick=rkShuffle(P.slice()).slice(0,4),right=pick[0];
  const CH={I:[48,52,55,60],IV:[53,57,60,65],V:[55,59,62,67],vi:[57,60,64,69]};q={kind,prompt:'Four chords in C major. Which sequence did you hear?',chords:right.map(x=>CH[x]),opts:rkShuffle(pick.map(p=>p.join(' – '))),right:right.join(' – ')};q.a=q.opts.indexOf(q.right)}
 E.q=q;E.g=g;rkEarPlay();return q}
function rkEarPlay(){const q=E.q;if(!q)return;const A=audio();if(!A)return;rkBus();const C=RK_EAR[E.g],spq=60/C.bpm;let at=A.currentTime+.1;
 for(let b=0;b<4;b++)rkHat(at+b*spq,b?.7:1);at+=4*spq;
 if(q.seq){let x=at;q.seq.forEach(([m,d])=>{rkTone(m,x,d*spq*.95);x+=d*spq})}
 else if(q.rseq)q.rseq.forEach(n=>rkTone(40,at+n.q*spq,n.d*spq*.9));
 else if(q.chords)q.chords.forEach((c,k)=>{rkPad(c,at+k*4*spq,4*spq*.95);rkBass(c[0]-24,at+k*4*spq,2*spq);rkBass(c[0]-24,at+k*4*spq+2*spq,2*spq)})}
function rkEarHtml(g){const S=store.get('sc-rock',{}),r=(S.ear||{})[g]||{ok:0,n:0},C=RK_EAR[g],q=E.g===g?E.q:null;
 return `<p class="small">The coach plays a one-bar count-in, then the test. Listen, then choose. You can hear it again as often as you need while you practise.</p>
 <div class="bar rkeb"><button type="button" data-rk="ear" data-kind="mel">Melody test</button><button type="button" data-rk="ear" data-kind="rhy">Rhythm test</button>${C.harm?'<button type="button" data-rk="ear" data-kind="harm">Chord test</button>':''}${q?'<button type="button" data-rk="earplay">↻ Hear it again</button>':''}</div>
 ${q?`<div class="rkq"><p><b>${esc(q.prompt)}</b></p>${q.opts.map((o,i)=>`<button type="button" class="rkopt" data-rk="earans" data-i="${i}">${q.grid?`<pre>${esc(rkRhyGrid(o))}</pre>`:esc(o)}</button>`).join('')}<p class="small" id="rkearres" aria-live="polite"></p></div>`:''}
 <p class="small">Your score at ${esc(GRADES[g].n)}: ${r.ok} right out of ${r.n}${r.n?` (${Math.round(r.ok/r.n*100)}%)`:''}.</p>`}
/* ---------- drawing the rock track in the Learning path ---------- */
const rkTrack=()=>inst.id==='guitar'&&store.get('sc-rock-track','classical')==='rock';
let RK_OPEN={};
function rkCard(st,i,g){const P=prog(),r=P[stepId(g,i)],cur=PATH.step&&PATH.step.g===g&&PATH.step.i===i,t=stTitle(st);
 const sub=st.sec==='rpiece'?`${st.pz.style} · ${st.pz.key} · ${st.pz.P.bars} bars. ${st.f}`:st.f;
 return `<li class="${r&&r.pass?'done':''} ${cur?'cur':''}"><button type="button" data-step="${i}" aria-label="${esc(t)}"><span class="sn">${r&&r.pass?'✓':st.sec==='rpiece'?'♪':i+1}</span><span class="st"><b>${esc(t)}</b><small>${esc(sub)}</small></span><span class="sb">${r&&r.best?r.best+'%':'♩ = '+st.bpm}</span></button></li>`}
function rkDraw(){const g=PATH.grade,L=PATHS.guitar[g]||[],P=prog(),S=store.get('sc-rock',{}),box=$('psteps');
 $('pgrades').innerHTML=RK_G.map(k=>{const all=PATHS.guitar[k].every((_,j)=>{const r=P[stepId(k,j)];return r&&r.pass});return `<button type="button" data-grade="${k}" aria-pressed="${k===g}">${all?'✓ ':''}${esc(GRADES[k].n)}</button>`}).join('');
 const its=k=>L.map((st,i)=>({st,i})).filter(x=>x.st.sec===k),pass=k=>its(k).filter(x=>{const r=P[stepId(g,x.i)];return r&&r.pass}).length;
 const ear=(S.ear||{})[g]||{ok:0,n:0},qz=(S.quiz||{})[g],jm=Math.round(((S.jam||{})[g]||0)/60);
 const det=(id,sum,body)=>`<details class="rkbox" data-rkd="${id}" ${RK_OPEN[id]?'open':''}><summary>${sum}</summary>${body}</details>`;
 const J0=RK_JAM[g],K=RK_KNOW[g];
 box.innerHTML=`<div class="focus"><b>${esc(GRADES[g].n)} in the rock program</b><ul><li>${esc(RK_INFO[g].read)}</li>${RK_INFO[g].focus.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
 <div class="rkgrade"><b>Your ${esc(GRADES[g].n)}</b><div class="rkcheck">
  <span class="${pass('rpiece')===its('rpiece').length?'ok':''}">Pieces: ${pass('rpiece')} of ${its('rpiece').length} passed</span>
  <span class="${pass('rscale')+pass('rtech')===its('rscale').length+its('rtech').length?'ok':''}">Technical work: ${pass('rscale')+pass('rtech')} of ${its('rscale').length+its('rtech').length} passed</span>
  <span class="${jm>=10?'ok':''}">Session skills: ${jm} min jammed</span>
  <span class="${ear.n>=10&&ear.ok/ear.n>=.8?'ok':''}">Ear tests: ${ear.n?`${Math.round(ear.ok/ear.n*100)}% of ${ear.n}`:'not tried yet'}</span>
  <span class="${qz&&+qz.split('/')[0]>=+qz.split('/')[1]-1?'ok':''}">Musicianship: ${qz?`best ${qz}`:'not tried yet'}</span></div>
  <p class="small">The same five areas as a graded rock exam. A grade is ready for a mock run-through when every area is green: all pieces and technical work passed, 10 minutes of jamming, at least 80% over 10 or more ear tests, and the musicianship quiz with no more than one wrong. This is a guide, not an exam result.</p>
  <label class="chk"><input type="checkbox" data-rk="band" ${RB.on?'checked':''}> Backing band on pieces</label> <label class="small">Band volume <input type="range" min="0" max="1" step=".05" value="${RB.vol}" data-rk="vol" aria-label="Backing band volume"></label></div>
 <h4>Pieces (original, with backing band)</h4><ol class="steps">${its('rpiece').map(x=>rkCard(x.st,x.i,g)).join('')}</ol>
 <h4>Technical work: scales</h4><ol class="steps">${its('rscale').map(x=>rkCard(x.st,x.i,g)).join('')}</ol>
 <h4>Technical work: chords and riffs</h4><ol class="steps">${its('rtech').map(x=>rkCard(x.st,x.i,g)).join('')}</ol>
 ${det('jam','Session skills: jam and improvise',`<p class="small">A backing band loops ${J0.prog.length} bars (${esc([...new Set(J0.prog)].join(', '))}). Improvise with the <b>${esc(J0.scale.name)}</b> scale shown below; the red dots are the key note.</p>
  <div class="bar"><button type="button" data-rk="jam">${J.on?'■ Stop the band':'▶ Start the band'}</button><label class="small">Tempo <input type="range" min="${Math.round(J0.bpm*.6)}" max="${Math.round(J0.bpm*1.3)}" value="${J.g===g&&J.bpm?J.bpm:J0.bpm}" data-rk="jambpm" aria-label="Band tempo"> <span id="rkjambpm">♩ = ${J.g===g&&J.bpm?J.bpm:J0.bpm}</span></label><span class="small" id="rkjamnow" aria-live="off">${J.on?'':'Band stopped.'}</span></div>
  ${rkFretSvg(J0.scale.pc,J0.scale.type)}<ol class="rktasks">${J0.tasks.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>
  <p class="small">Tip: record yourself jamming and listen back. Wear headphones if you want to use the coach’s note detection while the band plays.</p>`)}
 ${det('ear','Ear tests',rkEarHtml(g))}
 ${det('know','Musicianship: theory and gear',`<ul>${K.learn.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>${its('rpiece').map(x=>`<p class="small"><b>${esc(x.st.pz.t)}:</b> ${x.st.pz.th.map(esc).join(' ')}</p>`).join('')}
  <form class="rkquiz" data-g="${g}">${K.quiz.map(([q,o],n)=>`<fieldset><legend>${n+1}. ${esc(q)}</legend>${rkOrder(o,n,g).map(j=>`<label><input type="radio" name="rq${n}" value="${j}"> ${esc(o[j])}</label>`).join('')}</fieldset>`).join('')}
  <button type="submit">Check answers</button> <span class="small" id="rkqres" aria-live="polite"></span></form>`)}
 <p class="small">An original course modelled on how graded rock guitar syllabuses are built (Rockschool, offered in Australia through AMEB, among them). It is not an official syllabus, and no exam piece, riff or question is copied. Progress is saved on this computer only.</p>`;
 const done=L.filter((_,i)=>P[stepId(g,i)]&&P[stepId(g,i)].pass).length;$('pcount').textContent=`${done} of ${L.length} passed in ${GRADES[g].n}`}
/* answer options in a fixed shuffled order per question, so the right answer isn't always first */
function rkOrder(o,n,g){const idx=o.map((_,j)=>j),k=(n*7+g.length*3+o[0].length)%o.length;return idx.slice(k).concat(idx.slice(0,k))}
/* course switch (guitar only): Classical and general / Rock school */
$('pgrades').closest('.bar').insertAdjacentHTML('beforebegin',`<div class="bar rktrackbar" id="rktrack" hidden><div class="seg" role="group" aria-label="Course"><button type="button" data-rktrack="classical">Classical and general</button><button type="button" data-rktrack="rock">Rock school</button></div><span class="small">Guitar has two courses: pick one.</span></div>`);
$('rktrack').addEventListener('click',e=>{const b=e.target.closest('[data-rktrack]');if(!b)return;const t=b.dataset.rktrack;store.set('sc-rock-track',t);
 if(t==='rock'){if(!RK_G.includes(PATH.grade))PATH.grade=store.get('sc-rock-grade','rk0')}else{rkJamStop();if(RK_G.includes(PATH.grade))PATH.grade='prelim'}drawPath()});
const rkDrawPath0=drawPath;
drawPath=function(){const gt=inst.id==='guitar';$('rktrack').hidden=!gt;
 if(!gt&&RK_G.includes(PATH.grade))PATH.grade='prelim';
 if(gt&&rkTrack()&&!RK_G.includes(PATH.grade))PATH.grade=store.get('sc-rock-grade','rk0');
 if(gt&&!rkTrack()&&RK_G.includes(PATH.grade))store.set('sc-rock-track','rock');
 const rock=gt&&RK_G.includes(PATH.grade);
 $('rktrack').querySelectorAll('[data-rktrack]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.rktrack==='rock')===rock)));
 if(!rock)return rkDrawPath0();
 store.set('sc-rock-grade',PATH.grade);
 try{rkDrawPath0()}catch(_){} /* keeps the repertoire checklist and anything else other parts add */
 rkDraw();try{drawRep()}catch(_){}};
$('psteps').addEventListener('toggle',e=>{const d=e.target;if(d&&d.dataset&&d.dataset.rkd)RK_OPEN[d.dataset.rkd]=d.open},true);
$('psteps').addEventListener('click',e=>{const b=e.target.closest('[data-rk]');if(!b||!RK_G.includes(PATH.grade))return;const a=b.dataset.rk,g=PATH.grade;
 if(a==='jam'){if(J.on)rkJamStop();else rkJamStart(g)}
 else if(a==='ear'){rkEarNew(g,b.dataset.kind);RK_OPEN.ear=true;drawPath()}
 else if(a==='earplay')rkEarPlay();
 else if(a==='earans'){const q=E.q;if(!q||q.done)return;q.done=1;const i=+b.dataset.i,ok=i===q.a,S=store.get('sc-rock',{});S.ear=S.ear||{};const r=S.ear[g]||{ok:0,n:0};r.n++;if(ok)r.ok++;S.ear[g]=r;store.set('sc-rock',S);
  b.parentNode.querySelectorAll('.rkopt').forEach((x,j)=>{x.classList.toggle('ok',j===q.a);x.classList.toggle('no',j===i&&!ok);x.disabled=true});
  const res=document.getElementById('rkearres');if(res)res.textContent=ok?'Right! Try another.':`Not this time: the answer is highlighted. Press “Hear it again” to compare.`}});
$('psteps').addEventListener('input',e=>{const t=e.target;if(!t.dataset||!t.dataset.rk)return;
 if(t.dataset.rk==='vol'){RB.vol=+t.value;if(RB.bus)RB.bus.gain.value=RB.vol;store.set('sc-rock-vol',RB.vol)}
 else if(t.dataset.rk==='jambpm'){J.bpm=+t.value;J.g=PATH.grade;const s=document.getElementById('rkjambpm');if(s)s.textContent='♩ = '+t.value}
 else if(t.dataset.rk==='band'){RB.on=t.checked;store.set('sc-rock-band',RB.on)}});
$('psteps').addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.rk==='band'){RB.on=t.checked;store.set('sc-rock-band',RB.on)}});
$('psteps').addEventListener('submit',e=>{const f=e.target.closest('.rkquiz');if(!f)return;e.preventDefault();e.stopImmediatePropagation();const g=f.dataset.g,Q=RK_KNOW[g].quiz;let ok=0;
 Q.forEach(([q,o,a],n)=>{const fs=f.querySelectorAll('fieldset')[n],v=f.querySelector(`input[name="rq${n}"]:checked`),right=v&&+v.value===a;if(right)ok++;
  fs.classList.toggle('ok',!!right);fs.classList.toggle('no',!right);const old=fs.querySelector('.sqans');if(old)old.remove();if(!right)fs.insertAdjacentHTML('beforeend',`<p class="small sqans">Answer: ${esc(o[a])}</p>`)});
 const S=store.get('sc-rock',{});S.quiz=S.quiz||{};const sc=`${ok}/${Q.length}`;if(!S.quiz[g]||ok>+S.quiz[g].split('/')[0])S.quiz[g]=sc;store.set('sc-rock',S);
 f.querySelector('#rkqres').textContent=`${ok} of ${Q.length} right.`},true);
RB.on=store.get('sc-rock-band',true);RB.vol=store.get('sc-rock-vol',.7);
document.head.insertAdjacentHTML('beforeend',`<style>.rktrackbar{margin-bottom:6px}.rkgrade{border:1px solid var(--line);border-radius:10px;padding:8px 14px;margin:8px 0}
.rkquiz fieldset{border:1px solid var(--line);border-radius:8px;margin:8px 0;padding:6px 10px}.rkquiz legend{font-weight:600;padding:0 4px}.rkquiz label{display:block;margin:2px 0}.rkquiz fieldset.ok{border-color:#2f7d4f}.rkquiz fieldset.no{border-color:#b2362a}
.rkcheck{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.rkcheck span{border:1px solid var(--line);border-radius:999px;padding:2px 10px;font-size:.85em}.rkcheck span.ok{border-color:#2f7d4f;color:#2f7d4f}
.rkbox{border:1px solid var(--line);border-radius:10px;padding:8px 14px;margin:8px 0;background:var(--bg)}.rkbox summary{font-weight:600;cursor:pointer}.rkfb{width:100%;max-width:680px;height:auto;margin:6px 0;color:inherit}
.rkq{margin:6px 0}.rkopt{display:block;margin:4px 0;text-align:left;width:100%}.rkopt pre,.rktab pre{margin:0;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12px;line-height:1.25;white-space:pre;overflow-x:auto}
.rkopt.ok{outline:2px solid #2f7d4f}.rkopt.no{outline:2px solid #b2362a}.rktab{margin-top:6px}.rktab pre{padding:6px;border:1px solid var(--line);border-radius:6px;max-height:40vh;overflow:auto}.rkeb{flex-wrap:wrap;gap:6px}.rktasks{margin:4px 0;padding-left:20px}</style>`);
window.__RK={RK_G,RK_PIECES,RK_TECH,RK_KNOW,RK_ERR,RB,J,E,rkBackFor,rkTab,rkEarNew,rkDraw,rkOrder,rkJamStart,rkJamStop};
}
/* Fingering rules (Dec 2026): the Settings choice, and which Learning path steps keep open strings in Auto */
window.SCKeepOpen=()=>{try{const st=PATH.step;if(!st)return false;if(GRADES[st.g]&&GRADES[st.g].lv==='beginner')return true;const s=PATHS[inst.id]&&PATHS[inst.id][st.g]&&PATHS[inst.id][st.g][st.i];return!!(s&&s.k==='scale')}catch(_){return false}};
(()=>{const s=$('fstyle');if(!s)return;s.value=FR.style();
  s.addEventListener('change',()=>{try{localStorage.setItem('sc-fstyle',s.value)}catch(_){}FR._c=null;
    if(events&&events.length){applyFixes();sol=solve(inst,events);if(inst.bowed){bowPlan=planBow()}renderScore();setCur(Math.max(0,cur),true)}})})();
fnBuild();syncRole();setTimeout(resumeNote,1500);
