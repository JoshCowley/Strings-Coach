/* ===== Learning sequence, Preliminary to Grade 4: original pieces and a theory strand ===== */
{
/* Original pieces for the Learning path. Melodies are written in scale degrees so each instrument gets the piece in a key and
   octave that suit it at that grade: 1–7 are degrees of the scale (in the piece's mode), ' raises an octave and , lowers one,
   # and b raise or lower a degree. Lengths: w h q e s (semibreve to semiquaver), a dot adds half. ! staccato, ( ) slur.
   @p @mf @f … dynamics, @< @> hairpins, @= ends a hairpin. | marks a bar line (checked). A form label ending in ^ plays the
   section an octave higher. All music here was written for Strings Coach; none of it is taken from any exam list or method book. */
const SQ_PIECES=[
/* ---------- Preliminary: 4/4, semibreves to crotchets, within an octave ---------- */
{id:'pr-a',g:'prelim',slot:'A',t:'Lantern Song',style:'Song',term:'Andante',mode:'maj',ts:[4,4],bpm:72,form:['A','A2','B','A2'],formName:'A A B A',
 f:'Long, even notes: one smooth bow (or a full, round stroke) for every minim.',
 th:['Four crotchet beats in every bar: count “1 2 3 4” out loud as you play the minims.','The tune finishes on the key note (tonic), which is why the last bar sounds finished.','The B section climbs higher and is marked f; the last A comes back quieter.','The rests at the ends of phrases are breaths: count them, then start the next phrase together.'],
 S:{A:'@mf 1q 2q 3h | 5q 4q 3h | 2q 3q 4q 2q | 5,h rh |',A2:'1q 2q 3h | 5q 4q 3q 2q | 3q 2q 7,q 2q | 1w |',B:'@f 5q 6q 5h | 4q 5q 4h | 3q 4q 5q 6q | 5h rh | @mp'}},
{id:'pr-b',g:'prelim',slot:'B',t:'Stepping Stones',style:'March',term:'Moderato',mode:'maj',ts:[4,4],bpm:80,form:['A','A2','B','A2'],formName:'A A B A',
 f:'Skips of a third: hear each note before you play it, keep the crotchets exactly even, and use the rests to reset the bow (or take a breath).',
 th:['Each phrase opens with the tonic triad: degrees 1, 3 and 5 of the scale.','The first phrase ends on the 2nd degree and sounds unfinished (a question); the second ends on the key note (the answer).','Section B is a sequence: the same rising shape starts one note higher in each bar, building to f.'],
 S:{A:'@mf 1q 3q 5h | 3q 5q 1\'h | 6q 5q 4q 3q | 2h rh |',A2:'@mf 1q 3q 5h | 3q 5q 1\'h | 6q 4q 3q 2q | 1h rh |',B:'@f 2q 4q 6h | 3q 5q 7h | @< 4q 6q 1\'q 6q | @= 5h rh |'}},
{id:'pr-c',g:'prelim',slot:'C',t:'Night Owl',style:'Folk-style song in a minor key',term:'Andante',mode:'min',ts:[4,4],bpm:72,form:['A','B','C','A2'],formName:'A B C A',
 f:'A minor key: listen for the darker 3rd, and for the raised 7th in the last line that leads home.',
 th:['A minor key shares its key signature with the major key a minor 3rd above (its relative major).','In the last line the 7th note is raised (an accidental): this is the harmonic minor, and it pulls strongly to the tonic.','The owl’s call opens each A section: two repeated notes, then a leap up a 5th.'],
 S:{A:'@mp 1q 1q 5h | 4q 3q 2h | 3q 4q 5q 3q | 2h rh |',B:'1q 1q 5h | 6q 5q 4h | 3q 2q 1q #7,q | 1h rh |',C:'@mf 3q 4q 5q 6q | 5h 3h | 4q 3q 2q 4q | 3h 2h |',A2:'@p 1q 1q 5h | 4q 3q 2h | 3q 2q #7,q 2q | 1w |'}},
/* ---------- Grade 1: 3/4 arrives, quavers, dotted minims ---------- */
{id:'g1-a',g:'g1',slot:'A',t:'Rainy Day Waltz',style:'Waltz',term:'Tempo di valse',mode:'maj',ts:[3,4],bpm:104,form:['A','B','A2'],formName:'A B A (ternary)',
 f:'Three beats in a bar with a gentle lean on beat 1; the dotted minims last all three beats.',
 th:['3/4: three crotchet beats in a bar. A dotted minim fills the whole bar.','The B section ends on the dominant (5th degree), so it sounds unfinished and leads back to A.','The piece is in ternary form: A, a contrasting B, then A again.','Two quavers fill one beat, like falling raindrops; a slurred pair is played in one bow.'],
 S:{A:'@mp 1q( 2q) 3q | 5h 3q | 4e( 3e) 2q 3q | 2h. | 2q( 3q) 4q | 6h 4q | 5e( 4e) 3q 2q | 5h. |',
    B:'@< 6q( 5q) 6q | 1\'h 6q | 5q( 4q) 5q | 6h. @mf | 4q( 3q) 4q | 6h 4q | 3e( 2e) 3q 4q | 5h. |',
    A2:'@p 1q( 2q) 3q | 5h 3q | 4e( 3e) 2q 3q | 2h. | 2q( 3q) 4q | 5h 3q | 2e( 1e) 7,q 2q | 1h. |'}},
{id:'g1-b',g:'g1',slot:'B',t:'Market Day',style:'Dance',term:'Allegretto',mode:'maj',ts:[4,4],bpm:96,form:['A','B','A'],formName:'A B A (ternary)',
 f:'Pairs of quavers are twice as fast as crotchets: count “1 and 2 and”, and keep the quavers light and even.',
 th:['Quavers are half a beat; two of them fill one crotchet beat.','The A section is a question (ending on the 2nd degree) and an answer (ending on the key note).','In B the same phrase comes twice: the second time quietly, like an echo, before it grows back to f.'],
 S:{A:'@f 1e 2e 3q 5q 3q | 4e 5e 6q 5h | 3e 4e 5q 1\'q 5q | 4q 3q 2h | 1e 2e 3q 5q 3q | 4e 5e 6q 1\'q 6q | 5e 4e 3e 2e 1q 3q | 2q 7,q 1h |',
    B:'@mf 5q 5e 6e 7q 5q | 1\'q 7e 6e 5h | 6q 6e 7e 1\'q 6q | 5q 4e 3e 2h | @p 5q 5e 6e 7q 5q | 1\'q 7e 6e 5h | @< 6e 5e 4e 3e 2q 4q | @f 3q 2q 5,h |'}},
{id:'g1-c',g:'g1',slot:'C',for:'strings',t:'Low Road Ballad',style:'Folk ballad',term:'Andante',mode:'min',ts:[4,4],bpm:76,form:['A','B','A'],formName:'A B A (ternary)',
 f:'Sing the phrase in your head first; shape each four-bar phrase so it rises and falls.',
 th:['The 7th degree is raised in bars 7 and 23 (harmonic minor) to lead back to the tonic.','The B section ends on the raised 7th: an open, unfinished sound.','The B section climbs step by step to its high point in bar 14, then falls away.'],
 S:{A:'@mp 1q 3q 5h | 4q( 3q) 2h | 3q 5q 4q 3q | 2h. rq | 1q 3q 5h | 6q 5q 4q 3q | 2q #7,q 1q 2q | 1w |',B:'@mf 5h 6q( 5q) | 4q 3q 2h | 4h 5q( 4q) | 3h. rq | @< 3q 4q 5q 6q | 6h. 5q @= | 4q( 3q) 2q 1q | #7,w |'}},
{id:'g1-cg',g:'g1',slot:'C',for:'guitar',t:'First Blues',style:'Blues',term:'Moderato',mode:'mix',ts:[4,4],bpm:84,form:['A','A2'],formName:'12-bar blues, played twice',pref:{guitar:['A','E','D']},
 f:'A boogie line on the bass strings: alternate i and m (or p) and keep every quaver even.',
 th:['The 12-bar blues uses chords I, IV and V in a set order: I I I I | IV IV I I | V IV I V.','Each bar outlines its chord: root, 3rd, 5th, 6th and the flattened 7th, then back down.','The flattened 7th is part of the blues sound; it is written into the key signature here (Mixolydian mode).'],
 S:{A:'@mf 1e 3e 5e 6e 7e 6e 5e 3e | 1e 3e 5e 6e 7e 6e 5e 3e | 1e 3e 5e 6e 7e 6e 5e 3e | 1e 3e 5e 6e 7e 6e 5e 3e | 4e 6e 1\'e 2\'e b3\'e 2\'e 1\'e 6e | 4e 6e 1\'e 2\'e b3\'e 2\'e 1\'e 6e | 1e 3e 5e 6e 7e 6e 5e 3e | 1e 3e 5e 6e 7e 6e 5e 3e | 5e #7e 2\'e 3\'e 4\'e 3\'e 2\'e #7e | 4e 6e 1\'e 2\'e b3\'e 2\'e 1\'e 6e | 1e 3e 5e 6e 7e 6e 5e 3e | 5e #7e 2\'e #7e 5h |',
    A2:'1e 3e 5e 6e 7e 6e 5e 3e | 1e 3e 5e 6e 7e 6e 5e 3e | 1e 3e 5e 6e 7e 6e 5e 3e | 1e 3e 5e 6e 7e 6e 5e 3e | 4e 6e 1\'e 2\'e b3\'e 2\'e 1\'e 6e | 4e 6e 1\'e 2\'e b3\'e 2\'e 1\'e 6e | 1e 3e 5e 6e 7e 6e 5e 3e | 1e 3e 5e 6e 7e 6e 5e 3e | 5e #7e 2\'e 3\'e 4\'e 3\'e 2\'e #7e | 4e 6e 1\'e 2\'e b3\'e 2\'e 1\'e 6e | 1e 3e 5e 3e 1q 5q | 1w |'}},
/* ---------- Grade 2: 2/4, slurs, dotted crotchets, hairpins ---------- */
{id:'g2-a',g:'g2',slot:'A',t:'Song Without Words',style:'Lyrical piece',term:'Andante cantabile',mode:'maj',ts:[4,4],bpm:72,form:['A','B','A2'],formName:'A B A (ternary)',
 f:'Slurs: several notes in one bow (or one pluck, then left-hand fingers). Grow and fade with the hairpins.',
 th:['A dotted crotchet lasts one and a half beats; the quaver after it completes the second beat.','A slur joins different notes; a tie joins two notes of the same pitch.','Bar 15 has a sharpened 4th: it leans up to the dominant, like a short visit to the dominant key.'],
 S:{A:'@p 1h( 3q 2q) | 1q.( 2e 3h) | 5h( 4q 3q) | 2w | 3h( 5q 4q) | 3q.( 4e 5h) | 6q( 5q 4q 3q) | 2w |',
    B:'@< 6h( 5q 6q) | 7q.( 6e 5h) | @mf 1\'h( 7q 6q) | 5w | @> 4h( 5q 6q) | 5q.( 4e 3h) | 2q( 3q 4q #4q) | @p 5w |',
    A2:'@p 1h( 3q 2q) | 1q.( 2e 3h) | 5h( 4q 3q) | 2w | 3h( 5q 4q) | 3q.( 2e 1h) | 2q( 3q 2q 7,q) | 1w |'}},
{id:'g2-b',g:'g2',slot:'B',t:'Polka',style:'Polka',term:'Allegro',mode:'maj',ts:[2,4],bpm:104,form:['A','A2','B','B2','A','A2'],formName:'A A B B A A',
 f:'2/4: two beats in a bar. Short, bouncy quavers in the middle of the bow where they are marked staccato; smooth slurred quavers in the B section.',
 th:['2/4 has two crotchet beats in a bar; polkas are always in two, with a lift on the second beat.','The B section borrows a flattened 7th (an accidental) to lean towards the subdominant chord, IV.','The opening returns at the end, like a da capo, so the piece finishes where it began.'],
 S:{A:'@f 1e! 3e! 5e! 3e! | 1\'q 5q | 6e( 5e) 4e! 6e! | 5q 3q | 4e! 4e! 2e! 4e! | 3e! 3e! 1e! 3e! | 2e( 3e) 4e! 2e! | 5,q rq |',A2:'@f 1e! 3e! 5e! 3e! | 1\'q 5q | 6e( 5e) 4e! 6e! | 5q 3q | 4e! 4e! 2e! 4e! | 3e! 3e! 1e! 3e! | 2e( 3e) 4e! 7,e! | 1q rq |',
    B:'@mp 5e( 6e 5e 4e) | 3q 1q | 5e( 6e 5e b7e) | 6q 4q | @< 4e( 5e 6e 4e) | 3e( 4e 5e 3e) | @> 2e( 3e 4e 2e) | @= 1q rq |',B2:'@mp 5e( 6e 5e 4e) | 3q 1q | 5e( 6e 5e b7e) | 6q 4q | @< 4e( 5e 6e 4e) | 3e( 4e 5e 3e) | @f 2e! 3e! 4e! 2e! | 7,q 5,q |'}},
{id:'g2-c',g:'g2',slot:'C',for:'strings',t:'Harbour Hornpipe',style:'Hornpipe (folk fiddle style)',term:'Allegro moderato',mode:'maj',ts:[4,4],bpm:88,form:['A','B','A'],formName:'A B A',pref:{violin:['D','G','A'],cello:['G','D','C'],bass:['G','D','A']},
 f:'Fiddle style: string crossings in quavers with small, relaxed movements; the dotted crotchets give a lilt.',
 th:['Hornpipes are sailors’ dances in 4/4; fiddle players often learn them by ear and add their own ornaments.','Count the quaver runs in 8s: each bar is eight quavers long.','The B section starts quietly, grows, and is loud by bar 12; some quaver pairs are slurred into one bow.'],
 S:{A:'@mf 5,e 1e 2e( 3e) 4e 3e 2e( 1e) | 5q. 4e 3q 1q | 2e 3e 4e( 5e) 6e 5e 4e( 3e) | 2q. 1e 7,q 5,q | 5,e 1e 2e( 3e) 4e 3e 2e( 1e) | 5q. 6e 5q 1\'q | 7e( 6e) 5e( 4e) 3e( 2e) 1e( 7,e) | 1h rh |',
    B:'@p 3e( 4e) 5e( 6e) 5q 3q | 4e( 5e) 6e( 7e) 6q 4q | @< 5e 6e 5e( 4e) 3e 4e 3e( 2e) | @f 1q. 2e 3q 5q | 6e 5e 4e( 3e) 4e 3e 2e( 1e) | 5q. 4e 3q 1q | 2e 3e 4e( 2e) 3e 4e 5e( 3e) | 2h 5,h |'}},
{id:'g2-cg',g:'g2',slot:'C',for:'guitar',t:'Low-String Riff',style:'Rock',term:'Moderato',mode:'min',ts:[4,4],bpm:100,form:['R','R','B','R','B','R2'],formName:'Riff and bridge (rock song form)',pref:{guitar:['A','E']},
 f:'A rock riff on the bass strings with the thumb (or a pick): rest the side of the hand lightly near the bridge to mute.',
 th:['A riff is a short pattern repeated over and over; this one uses the minor pentatonic scale (degrees 1, 3, 4, 5 and 7 of the natural minor).','The bridge moves to chords iv and v, then the riff returns.','Power chords in rock are just the root and 5th: try strumming them while a friend plays the riff.'],
 S:{R:'@f 1,e 1,e 3,e 4,e 5,q 4,e 3,e | 1,e 1,e 3,e 1,e 7,,q 1,q | 1,e 1,e 3,e 4,e 5,q 4,e 3,e | 4,e 4,e 3,e 4,e 5,h |',
    B:'4,e 4,e 6,e 4,e 7,e 6,e 4,q | 5,e 5,e 7,e 5,e 1e 7,e 5,q | 4,e 4,e 6,e 4,e 7,e 6,e 4,q | 5,q 5,q 5,h |',
    R2:'1,e 1,e 3,e 4,e 5,q 4,e 3,e | 1,e 1,e 3,e 1,e 7,,q 1,q | 1,e 1,e 3,e 4,e 5,q 4,e 3,e | 4,e 3,e 1,e 7,,e 1,h |'}},
/* ---------- Grade 3: 6/8, semiquavers, staccato, anacrusis ---------- */
{id:'g3-a',g:'g3',slot:'A',t:'Barcarolle',style:'Barcarolle (boat song)',term:'Andantino',mode:'maj',ts:[6,8],bpm:84,form:['A','A2','B','A2'],formName:'A A B A',
 f:'6/8 counted in two dotted-crotchet beats, like a boat rocking. Keep the long-short rhythm smooth, not jerky.',
 th:['6/8 is compound time: two dotted-crotchet beats, each split into three quavers.','A barcarolle is a boat song: compound time gives its rocking motion.','Bar 23 uses a sharpened 4th leading to the dominant.'],
 S:{A:'@p 3q. 2q 3e | 5q. 4q. | 3q 2e 1q 2e | 3q. 2q. | 3q. 4q 5e | 6q. 5q. | 4q 3e 2q 3e | 2q. rq. |',
    A2:'3q. 2q 3e | 5q. 4q. | 3q 2e 1q 2e | 3q. 5q. | 1\'q. 7q 6e | 5q 4e 3q 2e | 4q 3e 2q 7,e | 1q. rq. |',
    B:'@mf 5q 6e 5q 4e | 3q. 1\'q. | 7q 6e 5q 4e | 3q. 2q. | @< 3q 4e 5q 6e | 7q 1\'e 2\'q 1\'e | @> 6q 5e #4q 5e | @p 5q. rq. |'}},
{id:'g3-b',g:'g3',slot:'B',t:'Gavotte',style:'Baroque dance',term:'Allegretto',mode:'maj',ts:[4,4],pick:2,bpm:96,form:['A','A','B','A'],formName:'A A B A',
 f:'A gavotte starts half-way through the bar (an anacrusis). Detached crotchets with clear staccato where marked.',
 th:['The piece starts with a two-beat anacrusis (upbeat), so the last bar is only two beats long to balance it.','A gavotte is a French court dance in 4/4 that always begins on the half bar.','The B section uses a sharpened 4th to visit the dominant key.'],
 S:{A:'@f 5q! 6q! | 5q 1\'q 7q! 6q! | 5h 3q! 4q! | 5q 4q 3q 2q | 3h 5q! 6q! | 5q 1\'q 7q! 6q! | 5q 4q 3q 2q | 1q 3q 2q 7,q | 1h',
    B:'@mp 3q! 4q! | 5q 3q 6q 5q | 4h 2q! 3q! | 4q 2q 5q 4q | 3h 5q! 6q! | 7q 5q 1\'q 7q | 6q 5q #4q 6q | 5q #4q 6q #4q | 5h'}},
{id:'g3-c',g:'g3',slot:'C',for:'strings',t:'Morning Reel',style:'Reel (fiddle tune)',term:'Allegro',mode:'maj',ts:[4,4],bpm:92,form:['A','A','B','B'],formName:'A A B B (fiddle-tune form)',pref:{violin:['D','A','G'],cello:['D','G','C'],bass:['G','D','A']},
 f:'Even quavers with small bows near the middle; cross strings with the arm level, not big movements.',
 th:['Fiddle tunes usually have two eight-bar parts, each played twice: A A B B.','Bar 7 is a sequence in falling thirds (7-5, 6-4, 5-3) that winds down to the cadence.','The B part climbs to the high 3rd and leans on the subdominant chord (IV) in bar 19 before the dominant.'],
 S:{A:'@f 1e 3e 5e 3e 6e 5e 3e 5e | 1\'e 5e 3e 5e 4e 3e 2e 7,e | 1e 3e 5e 3e 6e 5e 3e 1e | 2e 3e 4e 5e 6e 4e 2e 7,e | 1e 3e 5e 3e 6e 5e 3e 5e | 1\'e 5e 6e 7e 1\'e 2\'e 3\'e 1\'e | 7e 5e 6e 4e 5e 3e 2e 7,e | 1q 5,q 1h |',
    B:'@mf 5e 1\'e 2\'e 1\'e 3\'e 1\'e 2\'e 1\'e | 7e 5e 6e 7e 1\'e 2\'e 3\'e 1\'e | 4e 6e 1\'e 6e 2\'e 6e 1\'e 6e | 5e 4e 3e 4e 5e 6e 7e 5e | 5e 1\'e 2\'e 1\'e 3\'e 1\'e 2\'e 1\'e | 6e 4e 6e 1\'e 7e 5e 7e 2\'e | 1\'e 7e 6e 5e 4e 3e 2e 7,e | 1q 5,q 1h |'}},
{id:'g3-cg',g:'g3',slot:'C',for:'guitar',t:'Twelve-Bar Shuffle',style:'Blues shuffle',term:'Medium swing',mode:'mix',ts:[4,4],bpm:96,form:['A','B','A2'],formName:'12-bar blues, three choruses',pref:{guitar:['A','E']},
 f:'Swing the quavers (long-short, like triplets) once you know the notes. Chorus 2 is a melody: let it sing over the beat.',
 th:['Swing quavers are written as even quavers but played long-short.','In chorus 1 each bar outlines a dominant 7th chord (I7, IV7, V7).','Blues melodies bend between the minor and major 3rd: bar 15 has both.'],
 S:{A:'@mf 1e 3e 5e 6e 7e 6e 5e 3e | 1e 3e 5e 6e 7e 6e 5e 3e | 1e 3e 5e 6e 7e 6e 5e 3e | 1e 3e 5e 6e 7e 6e 5e 3e | 4e 6e 1\'e 2\'e b3\'e 2\'e 1\'e 6e | 4e 6e 1\'e 2\'e b3\'e 2\'e 1\'e 6e | 1e 3e 5e 6e 7e 6e 5e 3e | 1e 3e 5e 6e 7e 6e 5e 3e | 5e #7e 2\'e 3\'e 4\'e 3\'e 2\'e #7e | 4e 6e 1\'e 2\'e b3\'e 2\'e 1\'e 6e | 1e 3e 5e 6e 7e 6e 5e 3e | 5e #7e 2\'e 3\'e 4\'e 3\'e 2\'e #7e |',
    B:'@f 1\'q 7e 5e 3e 5e 7q | 1\'h rh | 1\'q 7e 5e b3e 3e 1q | 1h rh | 4\'q 3\'e 1\'e 7e 1\'e 6q | 6h rh | 5q 7e 1\'e 7e 5e 3q | 1h rh | 2\'q #7e 5e #7e 2\'e 4\'q | 1\'q 6e 4e 6e 1\'e b3\'q | 1\'q 7e 5e b3e 3e 5q | 5h rh |',
    A2:'@mf 1e 3e 5e 6e 7e 6e 5e 3e | 1e 3e 5e 6e 7e 6e 5e 3e | 1e 3e 5e 6e 7e 6e 5e 3e | 1e 3e 5e 6e 7e 6e 5e 3e | 4e 6e 1\'e 2\'e b3\'e 2\'e 1\'e 6e | 4e 6e 1\'e 2\'e b3\'e 2\'e 1\'e 6e | 1e 3e 5e 6e 7e 6e 5e 3e | 1e 3e 5e 6e 7e 6e 5e 3e | 5e #7e 2\'e 3\'e 4\'e 3\'e 2\'e #7e | 4e 6e 1\'e 2\'e b3\'e 2\'e 1\'e 6e | 1e 3e 5e 3e 1q 5,q | 1w |'}},
{id:'g3-cb',g:'g3',slot:'C',for:'bass',t:'Walking the Blues',style:'Walking bass (jazz)',term:'Medium swing',mode:'mix',ts:[4,4],bpm:108,form:['A','B','A2'],formName:'12-bar blues, three choruses',pref:{bass:['F','G','A']},
 f:'One note per beat, every crotchet the same length, with the root on beat 1 of each new chord.',
 th:['A walking bass plays the chord root on the first beat and moves by step or chord note to the next root.','The note on beat 4 often sits a semitone away from the next root: an approach note.','The 12-bar blues uses chords I, IV and V; the last bar (the turnaround) leads back to the top.'],
 S:{A:'@mf 1q 2q 3q 5q | 6q 5q 3q 2q | 1q 3q 5q 6q | 7q 6q 5q 3q | 4,q 6,q 1q 2q | b3q 2q 1q 7,q | 1q 3q 5q 3q | 1q 7,q 6,q #4,q | 5,q #7,q 2q 4q | 4,q 6,q 1q b3q | 1q 3q 5q 3q | 5,q 6,q 7,q #7,q |',
    B:'1q 3q 5q 3q | 1q 7,q 6,q 5,q | 1q 2q 3q 5q | 6q 5q 4q 3q | 4,q 5,q 6,q 7,q | 4,q 6,q 7,q #7,q | 1q 3q 5q 6q | 1q 7,q 6,q #4,q | 5,q #7,q 2q 5q | 4q 2q 1q 6,q | 1q 5,q 6,q 7,q | 5,q 6,q 7,q #7,q |',
    A2:'1q 2q 3q 5q | 6q 5q 3q 2q | 1q 3q 5q 6q | 7q 6q 5q 3q | 4,q 6,q 1q 2q | b3q 2q 1q 7,q | 1q 3q 5q 3q | 1q 7,q 6,q #4,q | 5,q #7,q 2q 4q | 4,q 6,q 1q b3q | 1q 3q 5q 3q | 1q 5,q 1h |'}},
/* ---------- Grade 4: chromatic notes, wider range, 6/8 jig, swing ---------- */
{id:'g4-a',g:'g4',slot:'A',t:'Nocturne',style:'Nocturne (night piece)',term:'Lento',mode:'min',ts:[4,4],bpm:63,form:['A','B','A2','Coda'],formName:'A B A and coda',
 f:'A singing line over a wide range: play each slur as one breath, plan the shifts so they are slow and quiet, and lean into the long notes that fall a step (bar 4).',
 th:['Bar 4 is a sigh: the 3rd falls to the 2nd over the dominant chord (an appoggiatura).','The B section climbs to its highest note at its loudest point (the climax, bar 12), then falls away.','In the last A the 4th is sharpened on the way up (bar 21), then the line falls chromatically: 5, sharpened 4, 4, 3 (bars 22–23).','A coda is an ending section added after the main form.'],
 S:{A:'@p 5,q( 1q 2q 3q) | 5h.( 4e 3e) | 2q( #7,q 1q 2q) | 3h( 2h) | 3q( 4q 5q 6q) | 1\'h( 7e 6e 5q) | 4q( 3q 2e 3e 4q) | #7,w |',
    B:'@mp @< 3q( 5q 1\'q. #7e) | 1\'h( 2\'e 1\'e 7q) | 6q( 7q 1\'q 2\'q) | @f 3\'h.( 2\'q) | @> 1\'q( 7q 6e 5e 4q) | 3q( 4q 2e 1e 2q) | 4q( 2q #7,q 2q) | @p 1w |',
    A2:'5,q( 1q 2q 3q) | 5h.( 4e 3e) | 2q( #7,q 1q 2q) | 3h( 2h) | 3q( #4q 5q 6q) | 5h( #4q 4q) | 3e.( 2s 1q) 2q( #7,q) | 1w |',
    Coda:'1\'h( 6q 4q) | 3h( 2q #7,q) | 1h( 3q 5q) | 1\'w | 6q( 5q 4q 3q) | 4q( 2q #7,q 2q) | 1h 5,h | @pp 1w |'}},
{id:'g4-b',g:'g4',slot:'B',t:'Hilltop Jig',style:'Jig',term:'Allegro',mode:'maj',ts:[6,8],bpm:114,form:['A','A2','B','B2'],formName:'A A B B (fiddle-tune form)',
 f:'Jig rhythm: three quavers to each dotted-crotchet beat, lightly accented on beats 1 and 2. Slur the pairs where marked and keep the bow light, near the string.',
 th:['A jig is in 6/8: two dotted-crotchet beats in a bar, usually filled with running quavers.','First and second time: A ends on the 2nd degree (unfinished), A2 on the tonic (finished).','The B part starts on the high key note and climbs to its highest note in bar 23 before falling to the cadence.'],
 S:{A:'@f 5,e 1e 3e 5e 3e 1e | 6e 5e 3e 5q 3e | 4e 6e 1\'e 6e 5e 4e | 3e 2e 1e 2q 7,e | 5,e 1e 3e 5e 3e 1e | 6e 5e 3e 1\'q 5e | 4e( 3e) 2e 1e 2e 3e | 2q. 5,q. |',
    A2:'5,e 1e 3e 5e 3e 1e | 6e 5e 3e 5q 3e | 4e 6e 1\'e 6e 5e 4e | 3e 2e 1e 2q 7,e | 5,e 1e 3e 5e 3e 1e | 6e 5e 3e 1\'q 5e | 4e( 3e) 2e 3e 2e 7,e | 1q. rq. |',
    B:'@mf 1\'e 2\'e 1\'e 7e 6e 5e | 6e 7e 1\'e 2\'q 1\'e | 7e 6e 5e 6e 5e 4e | 3e 4e 5e 6q 5e | 1\'e 2\'e 1\'e 7e 6e 5e | 4e 5e 6e 7e 1\'e 2\'e | 3\'e 2\'e 1\'e 7e 6e 7e | 1\'q. 5q. |',
    B2:'1\'e 2\'e 1\'e 7e 6e 5e | 6e 7e 1\'e 2\'q 1\'e | 7e 6e 5e 6e 5e 4e | 3e 4e 5e 6q 5e | 1\'e 2\'e 1\'e 7e 6e 5e | 4e 5e 6e 7e 1\'e 2\'e | 3\'e 2\'e 1\'e 5e 4e 2e | 1q. rq. |'}},
{id:'g4-c',g:'g4',slot:'C',for:'strings',t:'Swing Street',style:'Swing (jazz)',term:'Medium swing',mode:'maj',ts:[4,4],bpm:116,form:['A','A','B','A'],formName:'A A B A (32-bar song form)',
 f:'Play the quavers swung (long-short). Chromatic approach notes lean into the note that follows.',
 th:['The 32-bar A A B A song form is used in many jazz standards: the B section is called the bridge.','The major 7th (bar 1) gives a jazz colour to the tonic chord.','Sharpened notes like the sharpened 4th are chromatic approach notes, not a change of key.'],
 S:{A:'@mf 1e 3e 5e 6e 7q 6q | 5h. rq | 6e 5e 4e 3e 4q 2q | 3h. rq | 1e 3e 5e 6e 7q 6q | 5q 3q 5q 1\'q | 7e 6e 5e 4e 3q 2q | 1h. rq |',
    B:'@f 4e 6e 1\'e 2\'e 3\'q 2\'q | 1\'h. rq | 7e 6e 5e #4e 5q 3q | 2h. rq | 3e #4e 5e 6e 7q 6q | 5q #4q 5q 6q | 2\'q 1\'q 7q 6q | 5h. rq |'}},
{id:'g4-cg',g:'g4',slot:'C',for:'guitar',t:'Pentatonic Rock Solo',style:'Rock',term:'Moderato',mode:'min',ts:[4,4],bpm:96,form:['R','R','B','R','R','C'],formName:'Riff, solo, riff, solo',pref:{guitar:['A','E']},
 f:'Slurs are hammer-ons and pull-offs: pick only the first note. Let the long notes ring.',
 th:['The solo uses only the minor pentatonic scale (1, 3, 4, 5, 7 of the natural minor).','On guitar the pentatonic scale sits in “boxes”: one shape you can move up and down the neck.','In TAB a hammer-on is often marked h and a pull-off p.'],
 S:{R:'@f 1,e 1,e 3,e 1,e 4,e( 5,e) 3,q | 1,e 1,e 3,e 1,e 7,,q 1,q | 1,e 1,e 3,e 1,e 4,e( 5,e) 7,q | 5,e 4,e 3,e 4,e 1,h |',
    B:'@mf 5q( 7q) 1\'h | 7e 5e 4e 3e 1h | 3q( 4q) 5q 7q | 5h. rq | 1\'e 7e 5e 4e 5q 7q | 1\'q 7e 5e 4h | 3e 4e 3e 1e 7,q 1q | 1h rh |',
    C:'@f 1\'q 7q 1\'q 7q | 5q 7q 5q 4q | 3q 4q 5q 7q | 1\'h 7q 5q | 4e 5e 4e 3e 1q 3q | 4q 5q 7q 5q | 4e 3e 1e 7,e 1q 7,q | 1w |'}},
/* ---------- Grade 5: binary dances, syncopation, modulation; pieces of 40 bars ---------- */
{id:'g5-a',g:'g5',slot:'A',t:'Lamplighter’s Bourrée',style:'Baroque dance (bourrée)',term:'Allegro',mode:'maj',ts:[4,4],pick:1,bpm:96,form:['A','A','B','B'],formName:'Binary form (A A B B)',
 f:'A bright dance that starts on the last beat of the bar: lean on beat 1, keep the quavers light and even.',
 th:['The piece begins with a one-beat upbeat, and the last bar is one beat short to balance it.','The A section ends in the dominant key: the sharpened 4th in bar 7 is the sign of the modulation.','Binary form: two halves, each repeated, as in most Baroque dances.'],
 S:{A:'@f 5,q | 1q 3e 4e 5q 3q | 4q 2q 5,q 7,q | 1q 5e 4e 3e 4e 5e 6e | 7,q 5,q 5,h | 3q 5e 6e 7q 5q | 1\'q 6e 7e 1\'q 3q | 2q 4e 3e 2e 1e #4e 5e | 5h 5q',
    B:'@mf 5q | 1\'q 2\'e 1\'e 7q 5q | 6q 7e 1\'e 2\'q 5q | 1\'q 6q 4q 2q | 5,q 7,q 2q 5q | 3q 2e 1e 7,e 1e 2e 3e | 4q 6q 2\'q 7q | 1\'q 5q 3q 1q | 6,q 1q 4q 6q | 5q 4e 3e 2e 3e 4e 2e | 3q 1q @< 6q 4q | 2q 5,e 6,e 7,e 1e 2e 7,e @= | 1h 1q'}},
{id:'g5-b',g:'g5',slot:'B',t:'Song at Dusk',style:'Romantic song without words',term:'Cantabile',mode:'min',ts:[3,4],bpm:76,form:['A','B','A2'],formName:'A B A (ternary)',
 f:'Sing every phrase: long bows (or a full, warm tone), with the slurred notes joined smoothly and the climax in bar 26.',
 th:['Bar 9 climbs with the raised 6th and 7th (melodic minor); coming down in bar 11 the natural notes return.','The B section moves to the relative major, the key that shares this minor key’s signature.','The raised 7th (leading note) appears at each cadence back in the minor key.','Ternary form: A, a contrasting B, then a shorter, decorated return of A with a two-bar echo to close.'],
 S:{A:'@p 5,q( 1e. 2s 3q) | 4h( 3e 2e) | 3q.( 2e 1q) | 2h 5,q( | @mp 1q 3e. 4s 5q) | 6h( 5e 4e) | 4q.( 3e 2q) | 3h. | @< 5q( #6q #7q) | 1\'h. @= | @> 2\'q( 1\'q 7q) | 6q( 5q 4q) | 3q.( 4e 5q) | 2h( 1e #7,e) | 3q( 2q #7,q) | 1h. @= |',
    B:'@mf 3q( 5e 7e 1\'e 7e) | 5h( 3q) | 4q( 6e 1\'e 2\'e 1\'e) | 7h. | 2\'q.( 1\'e 7e 6e) | 6h( 5q) | 4q( 5e 6e 7e 4e) | 3h. | @f 5q( 1\'q 3\'q) | 3\'h( 2\'e 1\'e) | 2\'q.( 1\'e 7q) | 6h( 5e 4e) | @> 3q( 4q #4q) | 5h. | @p #7,q( 2q 4q) | 3h( 2q) @= |',
    A2:'@p 5,q( 1e. 2s 3q) | 4e( 5e 4e 3e 2e 3e) | 3q.( 2e 1q) | 2h 5,q( | 1q 3e. 4s 5q) | @< 6h( 1\'q) | 2\'h. @= | @> 1\'q( 6q 4q) | 2q( 4q #7,q) | 1h. @= | @p 5,q( 1q 3q | 1h.) |'}},
{id:'g5-c',g:'g5',slot:'C',for:'strings',t:'Midnight Tango',style:'Tango',term:'Tempo di tango',mode:'min',ts:[4,4],bpm:63,form:['A','B','A2'],formName:'A B A (ternary)',
 f:'The habanera rhythm drives the A sections: short, accented staccato notes, then a long, singing B section.',
 th:['The habanera rhythm: dotted quaver, semiquaver, then two quavers.','The B section is legato and lyrical, a strong contrast to the sharp rhythms of A.','The raised 7th leads back to the tonic at the end of each phrase.'],
 S:{A:'@f 1e.! 1s 5,e! 1e! 3q 2e 1e | #7,e. 1s 2e 3e 4h | 4e.! 4s 2e! 4e! 6q 5e 4e | 3e. 4s 5e 3e 2h | 2e.! 2s #7,e! 2e! 4q 3e 2e | 1e. 2s 3e 5e 1\'h | 7e. 6s 5e 4e 3e 2e 1e #7,e | 1h rh | @p 1e.! 1s 5,e! 1e! 3q 2e 1e | #7,e. 1s 2e 3e 4h | 4e.! 4s 2e! 4e! 6q 5e 4e | 3e. 4s 5e 3e 2h | @< 6e. 5s 4e 3e 2q #7,q | 1e. 2s 3e 4e 5h | @f 6e 5e 4e 3e 2e 1e 2e #7,e | 1h rh |',
    B:'@mp 3h( 5q 7q) | 1\'h. 7q | 6q( 5q 4q 3q) | 5w | 2h( 4q 6q) | 7h. 6q | 5q( 4q 3q 2q) | 3w | @mf 3\'h 2\'q 1\'q | 7q 6q 5h | 6q 1\'q 7q 6q | 5h 3h | @< 4q 6q 1\'q 3\'q | 2\'h. 1\'q | @> #7q( 6q 5q) 4q | 5,h #7,h @= |',
    A2:'@f 1e.! 1s 5,e! 1e! 3q 2e 1e | #7,e. 1s 2e 3e 4h | 4e.! 4s 2e! 4e! 6q 5e 4e | 3e. 4s 5e 3e 2h | 2e.! 2s #7,e! 2e! 4q 3e 2e | 1e. 2s 3e 5e 1\'h | 7e. 6s 5e 4e 3e 2e 1e #7,e | 1q! 5,q! 1q! rq |'}},
{id:'g5-cg',g:'g5',slot:'C',for:'guitar',t:'Blue Window Bossa',style:'Bossa nova',term:'Moderato',mode:'maj',ts:[4,4],bpm:112,form:['A','A','B','A'],formName:'A A B A (32-bar song form, extended)',
 f:'Syncopation: the notes that fall between the beats are held across the beat. Count quavers and keep a relaxed, steady thumb.',
 th:['Syncopation: a note starts on the “and” and is held over the next beat.','The B section visits the subdominant (IV) and borrows a flattened 7th.','A chromatic note (raised 2nd) slides up to the 3rd in bar 7.'],
 S:{A:'@mf 3e 3q 2e 3q 5q | 4e 3q 2e 1h | 6,e 1q 3e 5q 4q | 3h. rq | 2e 2q 1e 2q 4q | 3e 2q 1e 7,h | 6,e 7,q 1e 2q #2q | 3h. rq | 6e 5q 4e 3q 2q | 1h. rq |',
    B:'@f 4e 6q 1\'e 3\'q 2\'q | 1\'e 7q 6e 5h | b7e 6q 5e 4q 3q | 4h. rq | 2e 4q 6e 1\'q 7q | 6e 5q #4e 5h | 3e 5q 1\'e 3\'q 2\'q | 1\'h 7h | @mp 6e 5q 4e 3q 2q | 5,h. rq |'}},
{id:'g5-cb',g:'g5',slot:'C',for:'bass',t:'Evening Walk',style:'Walking bass (jazz standard style)',term:'Moderato',mode:'maj',ts:[4,4],bpm:116,form:['A','A','B','A','Co'],formName:'A A B A (32-bar song form) with a coda',
 f:'A walking line: four even crotchets in every bar, the chord root on beat 1 and a note that leads into the next chord on beat 4.',
 th:['The A sections circle round I, vi, ii and V; the bridge (B) moves through III7, VI7, II7 and V7.','Chromatic approach notes (sharps) lead into the next chord’s root.','32-bar song form: A A B A, here with an 8-bar coda.'],
 S:{A:'@mf 1q 2q 3q 5q | 6q 5q 3q 1q | 2q 4q 6q 4q | 5q 4q 2q 7,q | 1q 3q 5q 6q | 6,q 1q 2q 3q | 4q 6q 2q 4q | 5q 5,q 1h |',
    B:'@f 3q #5q 7q #5q | 3q 2q #1q 7,q | 6,q #1q 3q 5q | 6q 5q 3q #1q | 2q #4q 6q 1\'q | 2\'q 1\'q 6q #4q | 5q 7q 2\'q 4\'q | 5q 4q 2q 7,q |',
    Co:'@mp 1q 3q 5q 3q | 4q 6q 1\'q 6q | #4q 6q 1\'q 6q | 5q 3q 2q #1q | 2q 4q 6q 5q | 5q 4q 2q 7,q | 1q 5,q 6,q 7,q | 1w |'}},
/* ---------- Grade 6: compound triple time, modes, sonatina and variation forms; double stops and chords appear ---------- */
{id:'g6-a',g:'g6',slot:'A',t:'Sonatina in Miniature',style:'Classical sonatina movement',term:'Allegro',mode:'maj',ts:[4,4],bpm:104,form:['P','T','S','Cd','P','T','S','Cd','D','P2','T2','S2'],formName:'Sonatina form (exposition repeated, development, recapitulation)',
 f:'Classical poise: crisp, even quavers, clear dynamics and clean double stops at the cadences.',
 th:['The exposition (first subject, transition, second subject in the dominant, codetta) is played twice, as in Classical sonatinas; the recapitulation brings both subjects back in the tonic.','The development borrows the flattened 7th and passes through other keys before returning.','Two notes on one stem are a double stop: here they mark the cadences.'],
 S:{P:'@f 1q 3q 5q 1\'q | 7e 6e 5e 4e 3q 1q | 2q 4q 6q 2\'q | 1\'e 7e 6e 5e 4q 2q | 3q 5q 1\'q 3\'q | 2\'e 1\'e 7e 6e 5q 4q | 3e 4e 5e 3e 2e 3e 4e 2e | 3+1\'h rh |',
    T:'@mf 6e( 5e 6e 1\'e) 6e( 5e 4e 6e) | #4e( 5e 6e 7e) 1\'e( 2\'e 1\'e 6e) | 7e( 1\'e 2\'e 1\'e) 7e( 6e 5e #4e) | 5q! 2\'q! 5h |',
    S:'@p 2\'h( 1\'q 7q) | 5h. 6q | 7q( 1\'q 2\'q 3\'q) | 2\'h 1\'h | 2\'h( 1\'q 7q) | 6q 5q #4q 5q | 6q 1\'q 7q 6q | 5w |',
    Cd:'@f 5e! 7e! 2\'e! 7e! 5e! 7e! 2\'e! 7e! | 6e( 1\'e #4e 6e) 5q! 2\'q! | 7e( 2\'e 5e 7e) 2\'e( 1\'e 7e 6e) | 2+7h 7,+5h |',
    D:'@mp 1q( 3q 5q b7q) | 6e( 5e 4e 3e) 4q( 6q) | @< 3q( #5q 7q 2\'q) | 1\'e( 7e 6e #5e) 6q( 3q) | 4q( 6q 1\'q 3\'q) | 2\'e( 1\'e 7e 6e) 5q( 7q) | @f 2\'e( 1\'e 7e 1\'e) 2\'e( 1\'e 7e 6e) | 4+7h 2+7h |',
    P2:'@f 1q 3q 5q 1\'q | 7e 6e 5e 4e 3q 1q | 2q 4q 6q 2\'q | 1\'e 7e 6e 5e 4q 2q | 3q 5q 1\'q 3\'q | 2\'e 1\'e 7e 6e 5q 4q | 3e 4e 5e 3e 2e 3e 4e 2e | 1h rh |',
    T2:'@mf 6e( 5e 6e 1\'e) 6e( 5e 4e 6e) | 4e( 5e 6e 7e) 1\'e( 2\'e 1\'e 6e) | 7e( 1\'e 2\'e 1\'e) 7e( 6e 5e 4e) | 5q! 2q! 5h |',
    S2:'@p 5h( 4q 3q) | 1h. 2q | 3q( 4q 5q 6q) | 5h 4h | 5h( 4q 3q) | 2q 1q 7,q 1q | 2q 4q 3q 2q | @f 5,+3h 1+1\'h |'}},
{id:'g6-b',g:'g6',slot:'B',t:'Variations on a Cradle Song',style:'Theme and variations',term:'Andante',mode:'maj',ts:[4,4],bpm:72,form:['T','V1','V2','V3','V4','Co'],formName:'Theme and variations',
 noDbl:['bass'],
 f:'One gentle theme, five ways: decorated in quavers, in the minor, in running semiquavers, in double stops, then a quiet coda.',
 th:['The theme rocks in dotted rhythms, like a lullaby; Variation 1 turns it into flowing slurred quavers.','Variation 2 changes the mode: the 3rd and 6th are flattened, so the theme turns minor.','Variation 3 breaks each chord of the theme into semiquavers (arpeggio figuration).','Variation 4 harmonises the theme in 3rds and 6ths.'],
 gen:{V3:{prog:'1 1 5 5 4 2 5 5 1 1 4 4 2 5 1 1',pat:[0,1,2,1,0,1,2,1],dyn:'@mf'}},
 S:{T:'@mp 5,q.( 1e 3q. 2e) | 2h( 7,q 5,q) | 6,q.( 1e 4q. 3e) | 2h. 5,q( | 1q.) 3e( 5q. 4e) | 6q.( 5e 4q 6q) | 4q.( 3e 2q 7,q) | 1h. rq |',
    V1:'@mf 5,e( 7,e 1e 2e) 3e( 4e 3e 2e) | 2e( 1e 7,e 1e) 7,e( 6,e 5,e 6,e) | 6,e( 7,e 1e 2e) 4e( 5e 4e 3e) | 2e( 3e 2e 1e 7,q) 5,q | 1e( 2e 3e 4e) 5e( 6e 5e 4e) | 6e( 5e 4e 5e) 6e( 1\'e 6e 4e) | 4e( 3e 2e 3e) 2e( 7,e 5,e 7,e) | 1q 5,q 1h |',
    V2:'@p 5,q.( 1e b3q. 2e) | 2h( 7,q 5,q) | b6,q.( 1e 4q. b3e) | 2h. 5,q( | 1q.) b3e( 5q. 4e) | b6q.( 5e 4q b6q) | 4q.( b3e 2q 7,q) | 1w |',
    V4:'@f 3+5q.( 3+1\'e 1\'+3\'q. 7+2\'e) | 7+2\'h( 5+7q 7,+5q) | 4+6q.( 6+1\'e 2\'+4\'q. 1\'+3\'e) | 7+2\'h. 7,+5q( | 3+1\'q.) 1\'+3\'e( 3\'+5\'q. 2\'+4\'e) | 1\'+4\'q.( 1\'+3\'e 6+1\'q 4+6q) | 2\'+4\'q.( 1\'+3\'e 7+2\'q 5+7q) | 3+1\'w |',
    Co:'@p 1\'h 7q 6q | 5h 4q 3q | 4q 6q 2q 4q | 3h 2h | 1h 3q 5q | 1\'w | @> 5,h 2h | 1+3w @= |'}},
{id:'g6-c',g:'g6',slot:'C',t:'Long Field Slip Jig',style:'Slip jig (folk fiddle style)',term:'Vivace',mode:'dor',ts:[9,8],bpm:112,form:['A','A','B','B','C','C'],formName:'A A B B C C (three-part tune)',
 f:'Three beats of three quavers: lift the second and third quaver of each group. The C part adds drones and fifths across two strings.',
 th:['9/8 is compound triple time: three dotted-crotchet beats, each of three quavers.','The tune is in the Dorian mode: a minor scale with a raised 6th.','Drones (a second note held or played with the tune) are part of folk fiddle style.','Slurring two or three quavers in one bow, as fiddlers do, gives the tune its lift and swing.'],
 S:{A:'@mf 1q 1e 3e( 2e 1e) 5q 3e | 4e( 3e 2e) 1q 3e 2q 7,e | 1q 1e 3e( 4e 5e) 6q 5e | 4e( 3e 2e) 3q 1e 2q. | 1q 1e 3e( 2e 1e) 5q 6e | 7q 6e 5e( 4e 3e) 4q 6e | 5e( 4e 3e) 4q 2e 3e( 2e 7,e) | 1q. 1q 5,e 1q. |',
    B:'@f 5q 5e 1\'e( 7e 6e) 5q 3e | 4q 6e 5e( 4e 3e) 2q 4e | 5q 5e 1\'e( 2\'e 3\'e) 2\'q 1\'e | 7e( 6e 5e) 6q 4e 5q. | 5q 5e 1\'e( 7e 6e) 5q 3e | 4q 6e 5e( 4e 3e) 2q 7,e | 1e( 2e 3e) 4q 6e 5e( 4e 2e) | 1q. 1q 5,e 1q. |',
    C:'@f 1+5q. 3q 4e 5q. | 4+6q 5e 6q 4e 2q. | 1+5q. 3e 4e 5e 6e 5e 4e | 5,+2q. 2q 1e 7,q. | 1+5q. 3q 4e 5q. | 7,+4q 5e 6q 4e 2q. | 3e 2e 1e 7,e 1e 2e 3q 2e | 1+5q. 1q 5,e 1+5q. |'}},
/* ---------- Technical studies in double stops (not for double bass) ---------- */
{id:'g5-t',g:'g5',slot:'T',only:['violin','viola','cello','guitar'],t:'Double stops: thirds and sixths',style:'Technical study',term:'Lento',mode:'maj',ts:[4,4],bpm:60,form:['A'],formName:'Study',
 f:'Two notes at once: tune the lower note first, then match the upper one to it. Even weight on both strings.',th:[],
 S:{A:'@mf 1+3h 2+4h | 3+5h 4+6h | 5+7h 4+6h | 3+5h 1+3h | 3,+1h 4,+2h | 5,+3h 6,+4h | 5,+3h 4,+2h | 3,+1w |'}},
{id:'g6-t',g:'g6',slot:'T',only:['violin','viola','cello','guitar'],t:'Double stops: thirds, sixths and octaves',style:'Technical study',term:'Moderato',mode:'maj',ts:[4,4],bpm:66,form:['A'],formName:'Study',
 f:'Thirds, then sixths, then octaves: keep the hand frame still and move it as one block when you shift.',th:[],
 S:{A:'@mf 1+3q 2+4q 3+5q 4+6q | 5+7q 6+1\'q 5+7q 4+6q | 3+5q 2+4q 1+3q 7,+2q | 1+3w | 3,+1q 4,+2q 5,+3q 6,+4q | 7,+5q 1+6q 7,+5q 6,+4q | 5,+3q 4,+2q 3,+1q 2,+7,q | 3,+1w | 1+1\'h 2+2\'h | 3+3\'h 4+4\'h | 5+5\'h 3+3\'h | 1+1\'w |'}},
/* ---------- Grade 7: Romantic concert piece, perpetual motion, dance in 7/8; pieces of 56 bars ---------- */
{id:'g7-a',g:'g7',slot:'A',t:'Nocturne on a Quiet Street',style:'Romantic nocturne',term:'Lento espressivo',mode:'min',ts:[4,4],bpm:63,form:['A','B','A','Co'],formName:'A B A with a coda',
 f:'A long singing line: plan each shift so it sounds like part of the phrase, and let the double stops at the climax ring.',
 th:['The B section moves to the relative major, and its climax is written in sixths.','Wide leaps (a 6th or more) are the Romantic way of making a melody sound urgent.','The coda slows the harmony down: two chords a bar, then one.'],
 S:{A:"@p 5,h( 1q 3q) | 5h. 4e 3e | 2q( 3q 4q 6q) | 5w | 5h( 1'q 7q) | 6q 5q 4q 3q | 2q 4q #7,q 2q | 1w | @mp 3h( 5q 1'q) | 3'h. 2'e 1'e | 7q( 6q 5q #4q) | 5w | @< 6q 1'q 3'q 2'q | 1'h #7q 6q | @> 5q 4q 2q #7,q | 1w @= |",
    B:"@mf 3q( 5q 7q 3'q) | 2'h 1'q 7q | 6h( 5q 4q) | 5w | 4q( 6q 1'q 4'q) | 3'h 2'q 1'q | 7q 6q 5q 4q | 3w | @f 3+1'h 4+2'h | 5+3'h. 4+2'e 3+1'e | 2+7h #7,+5h | 3+1'w | @p 1'h( 7q 6q) | 5h #4h | @< 4q 6q 1'q 3'q | @> 2'h #7h @= |",
    Co:"@p 1'h( 6q 4q) | 3h( 2q #7,q) | 1h( 4q 6q) | 5w | @pp 1'h 5h | 3h 2h | 1h #7,h | 3,+1w |"}},
{id:'g7-b',g:'g7',slot:'B',t:'Perpetuum in Silver',style:'Perpetual-motion study',term:'Presto',mode:'maj',ts:[4,4],bpm:80,form:['A','B','D','A2','Co','E'],formName:'A B, development, A with a coda (perpetual motion)',
 f:'Unbroken semiquavers from start to finish: keep the bow (or the right hand) in one small, even stroke and let the left hand lead the shifts.',
 th:['Section D (the development) runs down a circle of fifths, vi–ii–V–I–IV–vii–iii, quietly, before the opening returns.','A perpetual motion (moto perpetuo) never stops: every bar is filled with notes of the same length.','Each half bar outlines one chord, so you can hear the harmony in the single line.','The B section moves through the relative minor before the opening returns.'],
 gen:{A:{prog:'1 1 4 4 5 5 1 1 6 6 2 2 5 5 1 1 1 1 4 4 2 2 5 5 3 3 6 6 2 5 1 1',pat:[0,1,2,3,4,3,2,1],dyn:'@f'},
      B:{prog:'6 6 3 3 4 4 1 1 2 2 6 6 5 5 5 5 4 4 1 1 2 2 5 5 3 3 6 6 2 2 5 5',pat:[3,2,1,0,1,2,3,2],dyn:'@mp'},
      A2:{prog:'1 1 4 4 5 5 1 1 6 6 2 2 5 5 1 1 1 1 4 4 2 2 5 5 3 3 6 6 2 5 1 1',pat:[0,2,4,2,1,3,2,1],dyn:'@f'},
      D:{prog:'6 6 2 2 5 5 1 1 4 4 7 7 3 3 3 3 6 6 2 2 5 5 1 1 4 4 2 2 5 5 5 5',pat:[4,3,2,1,2,3,4,3],dyn:'@p'},
      Co:{prog:'4 4 5 5 3 3 6 6 2 2 5 5 5 5',pat:[0,1,2,3,2,1,0,1],dyn:'@ff'}},
 S:{E:"1w |"}},
{id:'g7-c',g:'g7',slot:'C',t:'Seven-Step Dance',style:'Balkan-style dance in 7/8',term:'Allegro vivace',mode:'min',ts:[7,8],bpm:120,form:['A','A','B','B','C','C','D','D2','Tr','A','A','B','Co'],formName:'A A B B C C, slow dance, then A A B and a coda',
 f:'Count 1-2, 1-2, 1-2-3 in every bar: the long third beat gives the dance its limp. Accent the start of each group.',
 th:['The slow middle dance (D) sings over the same 2 + 2 + 3 limp, then comes back in thirds and sixths before a transition drives back to the opening.','7/8 has seven quavers in a bar, grouped here as 2 + 2 + 3: two short beats and one long one.','The raised 4th and raised 7th give the minor key an eastern European colour.','Drones and fifths on the accents imitate a folk band.'],
 S:{A:"@f 1q! 3q! 5q. | 4e 3e 2e 1e #7,e 1e 2e | 3q! 5q! 1'q. | 7e 6e 5e 4e 3e 2e 1e | 2q! 4q! 6q. | 5e 4e 3e 2e #7,q. | 1e 2e 3e #4e 5q. | 1q 5,q 1q. |",
    B:"@mf 5q 6q 5e 4e 3e | 4q 5q 4e 3e 2e | 3q 4q #4e 5e 6e | 5q. 3q 1q | 6q 1'q 7e 6e 5e | 4q 6q 5e 4e 3e | 2e 3e 4e 2e #7,q. | 1q 1q 1q. |",
    C:"@f 1+5q! 1+5q! 1+5q. | 3e 4e 5e 6e 5e 4e 3e | 1+5q! 1+5q! 1+5q. | 2e 3e 4e 5e 4e 3e 2e | 5,+3q! 5,+3q! 5,+3q. | 4e 3e 2e 1e #7,e 6,e #7,e | 1e 2e 3e 4e 5q. | 1+5q 5,q 1+5q. |",
    D:"@p 1'q( 7q) 6q. | 5q #4q 5q. | 6q( 5e 4e) 3q. | 2q 3q #4q. | 5q( 6q) 7q. | 1'q( 7e 6e) 5q. | 4e 3e 2e 3e #7,q. | 1q 5,q 1q. |",
    D2:"@mf 3+1'q( 2+7q) 1+6q. | 2+5q 2+#4q 2+5q. | 1+6q( 7,+5e 6,+4e) 5,+3q. | 7,+2q 1+3q 2+#4q. | 3+5q( 4+6q) 5+7q. | 6+1'q( 5+7e 4+6e) 3+5q. | 4e 3e 2e 3e #7,q. | 1+3q 5,q 1q. |",
    Tr:"@mp 1e 2e 1e 2e 3e 2e 1e | 1e 2e 1e 2e 3e 4e 5e | @< 5e 6e 5e 6e 7e 6e 5e | 5e 6e 5e 6e 7e 1'e 2'e | 3'q! 2'q! 1'q. | 7q! 6q! 5q. | 4e 3e 2e 1e #7,e 1e 2e | @f #7,q 5,q #7,q. |",
    Co:"@ff 1'q! 7q! 6q. | 5e 4e 3e 2e 1e 2e 3e | 4q! 3q! 2q. | 1e #7,e 6,e #7,e 1q. | @< 3q 5q 1'q. | 7e 6e 5e 4e 3e 2e #7,e | 1q 5,q 1q. @= | 5,q! 5,q! 5,+1q. |"}},
/* ---------- Grade 8: sonata form, a virtuoso caprice and a modern piece; pieces of 64 to 68 bars ---------- */
{id:'g8-a',g:'g8',slot:'A',t:'Sonata in the Old Style: first movement',style:'Classical sonata form',term:'Allegro moderato',mode:'maj',ts:[4,4],bpm:116,form:['P','T','S','Cd','P','T','S','Cd','D2','D','P','T2','S2','Co'],formName:'Sonata form (exposition, development, recapitulation, coda)',
 f:'Two contrasting themes: a bold first subject and a gentle second one. Make the difference clear in tone, bow speed and dynamics.',
 th:['The exposition is played twice, as in most Classical first movements; the development then takes the first subject’s opening through a sequence on vi, ii and vii.','In the exposition the second subject is in the dominant key; in the recapitulation it returns in the tonic.','The transition uses a sharpened 4th to move to the dominant; the recapitulation’s transition leaves it out so the music stays home.','The development borrows the flattened 7th and passes through the relative minor.'],
 S:{P:"@f 1h 3q. 4e | 5q 1'q 7e 6e 5e 4e | 3q 5q 1'q 3'q | 2'h 5q rq | 4q. 3e 2q 6q | 5q. 4e 3q 1'q | 7e 6e 5e 4e 3e 2e 1e 7,e | 2h rh |",
    T:"@mf 1q 3q 5q #4q | 5q 6q 7q 1'q | 2'q 7q #4q 6q | 5h rh |",
    S:"@p 2'h( 1'q 7q) | 6h. #4q | 5q( 6q 7q 1'q) | 2'h 7h | 3'h( 2'q 1'q) | 7q 6q 5q #4q | 3q 6q 5q #4q | 5w |",
    Cd:"@f 5q 7q 2'q 7q | 1'q 6q #4q 6q | 5q 2'q 7q 5q | 1+#4h 7,+5h |",
    D:"@mp 5q b7q 6q 5q | 4q 6q 1'q 6q | b7q 6q 5q 4q | 3q 5q 1'q 3'q | @< 2'q 1'q 7q 6q | #5q 7q 2'q 7q | 1'q 7q 6q #5q | 6h 3h | @mf 6q 1'q 3'q 1'q | 2'q 7q #5q 7q | 6q 4q 2q 4q | 3q 1q 6,q 1q | @< 2q 4q 6q 1'q | 7q 2'q 4'q 2'q | 1'q 7q 6q 5q | @f 4+7h 2+7h @= |",
    D2:"@p 6,h 1q. 2e | 3q 6q 5e 4e 3e 2e | 2h 4q. 5e | 6q 2'q 1'e 7e 6e 5e | @< 7,h 2q. 3e | 4q 7q 6e 5e 4e 3e | @mf 5q 1'q 7q 6q | 5h 3h @= |",
    T2:"@mf 1q 3q 5q 4q | 3q 4q 5q 6q | 7q 5q 4q 2q | 5,h rh |",
    S2:"@p 5h( 4q 3q) | 2h. 7,q | 1q( 2q 3q 4q) | 5h 3h | 6h( 5q 4q) | 3q 2q 1q 7,q | 6,q 2q 1q 7,q | 1w |",
    Co:"@f 1q 3q 5q 1'q | 7q 5q 2q 7,q | 1q 4q 6q 1'q | 2'q 7q 5q 4q | 3+1'h 4+2'h | 5+3'h 2+7h | 3+1'h 7,+5h | 3,+1w |"}},
{id:'g8-b',g:'g8',slot:'B',t:'Caprice of the Hundred Stairs',style:'Virtuoso caprice',term:'Vivace',mode:'maj',ts:[4,4],bpm:92,form:['I','A','B','A2','Cz','Co'],formName:'Introduction, A B A, cadenza and coda',
 f:'A showpiece: clean string crossings in the running sections, then a middle section in thirds, sixths and octaves. Keep the pulse steady when it gets hard.',
 th:['Before the coda a short cadenza runs up two octaves, climbs chromatically to the top and falls through broken chords.','The running sections are built from chord tones, so each beat outlines a harmony.','The middle section moves in parallel 3rds, then 6ths, then octaves.','A caprice is a free, lively piece written to show off technique.'],
 gen:{A:{prog:'1 1 6 6 2 2 5 5 1 1 4 4 7 7 3 3 6 6 2 2 5 5 1 1 4 4 2 2 5 5 5 5',pat:[0,2,4,2,1,3,2,1],dyn:'@f'},
      A2:{prog:'1 1 6 6 2 2 5 5 1 1 4 4 7 7 3 3 6 6 2 2 5 5 1 1 4 4 2 2 5 5 5 5',pat:[0,1,2,3,4,3,2,1],dyn:'@f'}},
 S:{I:"@f 1q. 5,e 1q 3q | 5q. 3e 5q 1'q | 3'h 2'e 1'e 7e 6e | 5w |",
    B:"@mf 3+5q 4+6q 5+7q 6+1'q | 5+7h 3+5h | 2+4q 3+5q 4+6q 5+7q | 3+5h 1+3h | 1+6q 2+7q 3+1'q 4+2'q | 5+3'h 3+1'h | 4+2'q 3+1'q 2+7q 7,+5q | 1+3w | @f 1+1'q 2+2'q 3+3'q 4+4'q | 5+5'h 3+3'h | 4+4'q 3+3'q 2+2'q 1+1'q | 7,+7h 5,+3h | @< 6,+4q 7,+5q 1+6q 2+7q | 3+1'q 4+2'q 5+3'q 6+4'q | @> 5+3'h 4+2'h | 3+1'h 2+7h @= |",
    Cz:"@mp 1s 2s 3s 4s 5s 6s 7s 1's 2's 3's 4's 5's 4's 3's 2's 1's | 7s 6s 5s 4s 3s 2s 1s 7,s 6,s 7,s 1s 2s 3s 4s 5s 6s | @< 5s #5s 6s #6s 7s 1's #1's 2's #2's 3's 4's #4's 5'q | @f 5'h rh | 3's 1's 5s 3s 1s 5,s 3,s 5,s 1s 3s 5s 1's 3's 5's 3's 1's | 4's 2's 7s 5s 2s 7,s 5,s 7,s 2s 5s 7s 2's 4's 2's 7s 5s | 3+1'q 2+7q 1+6q 7,+5q | 1+3h 5,+5h @= |",
    Co:"@f 1q 3q 5q 1'q | 3'q 1'q 5q 3q | 4q 6q 1'q 4'q | 2'q 7q 5q 2q | 3e 4e 5e 6e 7e 1'e 2'e 3'e | 4'q 2'q 7q 5q | 1'e 7e 6e 5e 4e 3e 2e 1e | 7,e 1e 2e 3e 4e 5e 6e 7e | 1'h 5h | 3+1'h 2+7h | 3+1'h 7,+5h | 3,+1w |"}},
{id:'g8-c',g:'g8',slot:'C',for:'strings',t:'Glass Mosaic',style:'Modern piece (whole-tone, Lydian and Phrygian colours)',term:'Moderato',mode:'maj',ts:[5,4],bpm:112,form:['A','B','C','A','Co'],formName:'A B C A and coda (arch form)',
 f:'Five beats in a bar, felt as 3 + 2. Each section uses a different scale colour: listen for it and tune each new interval carefully.',
 th:['The coda brings each colour back in turn: whole-tone, Lydian, Phrygian, then whole-tone to finish.','Section A uses the whole-tone scale: six notes, every step a tone, so there is no leading note.','Section B is Lydian (a major scale with a raised 4th); section C is Phrygian (a minor scale with a flattened 2nd).','5/4 has five crotchet beats, grouped here as 3 + 2.'],
 S:{A:"@p 1q 2q 3q #4h | #5q #6q 1'q #6h | #5q #4q 3q 2h | 1w rq | 3q #4q #5q #6h | 1'q 2'q 3'q 2'h | 1'q #6q #5q #4q 3q | 2w rq | @mp 1e 2e 3e #4e #5q #6q 1'q | 2'h. #6h | #5e #4e 3e 2e 1q 2q 3q | #4w rq | @< 1q 3q #5q 1'q 3'q | 2'h. 1'q #6q | @> #5q #4q 3q 2q 1q | 1w rq @= |",
    B:"@mf 1q 3q #4q 5h | 6q 5q #4q 3h | 2q #4q 6q 1'h | 7h. 5h | 1q 3q #4q 5q 7q | 1'h 7q #4q 5q | 3q 2q 1q 7,q 1q | 2w rq | @f 5q 7q 2'q #4'h | 3'q 2'q 1'q 7h | 6q 1'q 3'q 5'h | #4'h. 3'h | @> 2'q 1'q 7q 6q 5q | #4q 3q 2q 1h | 7,q 2q #4q 5h | 1w rq @= |",
    C:"@mp 1h b2q b3q 1q | b7,h 1q b2q b3q | 4h b3q b2q 1q | 1w rq | @mf 5h b6q 5q 4q | b3h 4q b3q b2q | 1q b2q b3q 4q 5q | b6w rq | @f 1+5h b2+b6q b3+b7q 4+1'q | 5+b3'h. 4+1'h | b3+b7h b2+b6q 1+5q b7,+4q | 1+5w rq | @< 1q b3q 5q b7q 1'q | b2'h. 1'h | @> b7q b6q 5q 4q b3q | b2h 1h rq @= |",
    Co:"@mp 1q 2q 3q #4h | #5h. #6h | 1'q 7q #4q 5h | 3h. 2h | @p b2q b3q 4q 5h | b6h. 5h | @pp 1'q #6q #5q #4q 3q | 1w rq |"}},
{id:'g8-cg',g:'g8',slot:'C',for:'guitar',t:'Choro for the Late Tram',style:'Choro (Brazilian)',term:'Allegretto',mode:'maj',ts:[2,4],bpm:76,form:['A1','Ae','B1','Be','A1','Ae','C1','Ce','A1','Ae'],formName:'Rondo (A B A C A), as in a choro',
 f:'Light, even semiquavers with a lilt: the bass note on each beat a little stronger, and the short syncopated endings crisp.',
 th:['A choro is a rondo: the A section keeps coming back between new sections.','Section B moves to the relative minor; section C moves to the subdominant (IV).','The endings use syncopation: a note on the off-beat held across the beat.'],
 gen:{A1:{prog:'1 1 6 6 2 2 5 5 1 1 4 4 3 3 6 6 2 2 5 5 1 1 2 2 5 5 5 5',pat:[2,1,0,1],dyn:'@mf'},
      B1:{prog:'6 6 3 3 6 6 2 2 3 3 6 6 2 2 3 3 6 6 2 2 4 4 3 3 6 6 3 3',pat:[0,2,3,2],dyn:'@mp'},
      C1:{prog:'4 4 1 1 2 2 5 5 4 4 1 1 6 6 2 2 4 4 1 1 2 2 5 5 1 1 5 5',pat:[3,2,1,2],dyn:'@f'}},
 S:{Ae:"1e 3q 1e | 1q! rq |",Be:"6e 1'q 6e | 6q! rq |",Ce:"5e 7q 2'e | 5q! rq |"}},
{id:'g8-cb',g:'g8',slot:'C',for:'bass',t:'Basement Blues',style:'Jazz blues (12-bar)',term:'Moderato',mode:'mix',ts:[4,4],bpm:132,form:['In','H','H','W','W','H2'],formName:'Introduction, 12-bar blues head, walking choruses, head',
 f:'Two jobs in one piece: play the head as a melody, then walk four even crotchets through the 12-bar changes. Lean on beat 1 of each chord.',
 th:['The 12-bar blues: four bars of I, two of IV, two of I, then V, IV, I and V.','The flattened 3rd and flattened 7th are the blue notes.','In the walking choruses the note before each new chord leads into it by step or semitone.'],
 S:{In:"@mf 1q 1q b3q 3q | 5q 6q 7q 6q | 5q 3q 1q 5,q | 1h rh |",
    H:"@f 1q 3q 5q 6q | 7q 6q 5q 3q | 1q 3q 5q 6q | 7h 6q 5q | 4q 6q 1'q 2'q | b3'q 2'q 1'q 6q | 5q 3q 1q 3q | 5h 7,h | 5q #7q 2'q 4'q | 4q 6q 1'q b3'q | 2'q 1'q 6q 5q | #7,q 2q 5q 5,q |",
    W:"@mf 1q 2q 3q 5q | 6q 5q 3q 2q | 1q 3q 5q 7q | 1'q 7q 6q 5q | 4q 5q 6q 1'q | b3'q 1'q 6q 4q | 1q 3q 5q 6q | 7q 6q #4q 5q | 5q #7q 2'q 4'q | 4q 6q 1'q 6q | 1q 3q 5q 3q | 5q 4q 2q #7,q |",
    H2:"@f 1q 3q 5q 6q | 7q 6q 5q 3q | 1q 3q 5q 6q | 7h 6q 5q | 4q 6q 1'q 2'q | b3'q 2'q 1'q 6q | 5q 3q 1q 3q | 5h 7,h | 5q #7q 2'q 4'q | 4q 6q 1'q b3'q | 2'q 1'q 6q 5q | 1w |"}},
/* ---------- Technical studies in double stops, Grades 7 and 8 (not for double bass) ---------- */
{id:'g7-t',g:'g7',slot:'T',only:['violin','viola','cello','guitar'],t:'Double stops: sixths and octaves in the upper positions',style:'Technical study',term:'Moderato',mode:'maj',ts:[4,4],bpm:72,form:['A'],formName:'Study',
 f:'Sixths, then octaves, then sixths high on the instrument: set the hand frame before each pair and move it as one block.',th:[],
 S:{A:"@mf 3,+1q 4,+2q 5,+3q 6,+4q | 7,+5q 1+6q 2+7q 3+1'q | 4+2'q 5+3'q 4+2'q 3+1'q | 2+7q 1+6q 7,+5q 6,+4q | 5,+3w | 1+1'q 2+2'q 3+3'q 4+4'q | 5+5'q 4+4'q 3+3'q 2+2'q | 1+1'w | 5+3'q 6+4'q 7+5'q 6+4'q | 5+3'h 3+1'h | 4+2'h 2+7h | 3+1'w |"}},
{id:'g8-t',g:'g8',slot:'T',only:['violin','viola','cello','guitar'],t:'Double stops: scales in thirds, sixths and octaves',style:'Technical study',term:'Moderato',mode:'maj',ts:[4,4],bpm:66,form:['A'],formName:'Study',
 f:'Scales in thirds, sixths and octaves, then intervals over a held note. Tune the lower note first and keep both strings sounding evenly.',th:[],
 S:{A:"@mf 1+3e 2+4e 3+5e 4+6e 5+7e 6+1'e 7+2'e 1'+3'e | 7+2'e 6+1'e 5+7e 4+6e 3+5e 2+4e 1+3e 7,+2e | 1+3w | 3,+1e 4,+2e 5,+3e 6,+4e 7,+5e 1+6e 2+7e 3+1'e | 2+7e 1+6e 7,+5e 6,+4e 5,+3e 4,+2e 3,+1e 2,+7,e | 3,+1w | 1+1'q 2+2'q 3+3'q 4+4'q | 5+5'q 4+4'q 3+3'q 2+2'q | 1+1'w | 1+3q 1+4q 1+5q 1+6q | 1+1'h 7,+5h | 6,+4q 5,+3q 4,+2q 3,+1q | 4,+2h 5,+7,h | @> 1+3h 7,+5h | 6,+4h 7,+2h | 1+3w @= |"}},
];

/* ---- parse and place the pieces ---- */
const SQ_MODE={maj:{iv:[0,2,4,5,7,9,11],par:0,lo:0,n:'major'},min:{iv:[0,2,3,5,7,8,10],par:9,lo:5,n:'minor'},dor:{iv:[0,2,3,5,7,9,10],par:2,lo:1,n:'Dorian'},
 mix:{iv:[0,2,4,5,7,9,10],par:7,lo:4,n:'Mixolydian'},phr:{iv:[0,1,3,5,7,8,10],par:4,lo:2,n:'Phrygian'}};
const SQ_DUR={w:4,h:2,q:1,e:.5,s:.25};
const SQ_FIFNAME=['C♭','G♭','D♭','A♭','E♭','B♭','F','C','G','D','A','E','B','F♯','C♯'];
/* chord tones for generated sections: root, 3rd, 5th, octave, 10th, 12th, 15th (in scale steps) */
function sqGen(o,mode){const out=[];if(o.dyn)out.push(o.dyn);
 o.prog.trim().split(/\s+/).forEach((r,ci)=>{const R=+r-1;o.pat.forEach(ix=>{const d=R+[0,2,4,7,9,11,14][ix],deg=((d%7)+7)%7,oc=Math.floor(d/7);
  const sh=mode==='min'&&R===4&&deg===6?'#':'';out.push(sh+(deg+1)+(oc>0?"'".repeat(oc):','.repeat(-oc))+'s')});if(ci%2===1)out.push('|')});
 return out.join(' ')}
/* text → events in scale steps; reports any bar that doesn't add up */
function sqParse(pz){
 const M=SQ_MODE[pz.mode],barQ=pz.ts[0]*4/pz.ts[1],start=pz.pick?barQ-pz.pick:0,ev=[],dyn=[],err=[],dbl=[];let q=start,wedge=null;
 const txt=lab=>{const sh=/\^$/.test(lab)?1:0,k=lab.replace(/\^$/,'');let s=pz.S&&pz.S[k];if(s==null&&pz.gen&&pz.gen[k])s=sqGen(pz.gen[k],pz.mode);if(s==null){err.push('no section '+k);s=''}return{s,sh}};
 pz.form.forEach(lab=>{const{s,sh}=txt(lab);
  for(let tok of s.trim().split(/\s+/)){if(!tok)continue;let xs=[];
   if(tok.includes('+')){const c=/^(.*?)([whqes])(\.?)([!()]*)$/.exec(tok),ps=c?c[1].split('+'):[];if(!c||ps.some(p=>!/^[#b]?[1-7][',]*$/.test(p))){err.push(`${pz.id} ${lab}: can't read “${tok}”`);continue}
    xs=ps.slice(0,-1);tok=ps[ps.length-1]+c[2]+c[3]+c[4]} /* double stop or chord: lower notes first */
   if(tok==='|'){const r=(q%barQ+barQ)%barQ;if(r>1e-6&&barQ-r>1e-6)err.push(`${pz.id} ${lab}: bar line at beat ${q.toFixed(2)} is not on a bar`);continue}
   if(tok[0]==='@'){const v=tok.slice(1);if(v==='<'||v==='>'){wedge={q,v:v==='<'?'cresc':'dim'}}else if(v==='='){if(wedge){dyn.push({k:'wedge',q:wedge.q,q1:q-.1,v:wedge.v});wedge=null}}
    else{if(wedge){dyn.push({k:'wedge',q:wedge.q,q1:q-.1,v:wedge.v});wedge=null}dyn.push({k:'dyn',q,v})}continue}
   let m=/^r([whqes])(\.?)$/.exec(tok);if(m){q+=SQ_DUR[m[1]]*(m[2]?1.5:1);continue}
   m=/^([#b]?)([1-7])([',]*)([whqes])(\.?)([!()]*)$/.exec(tok);if(!m){err.push(`${pz.id} ${lab}: can't read “${tok}”`);continue}
   const deg=+m[2]-1,oc=(m[3].match(/'/g)||[]).length-(m[3].match(/,/g)||[]).length+sh,acc=m[1]==='#'?1:m[1]==='b'?-1:0,d=SQ_DUR[m[4]]*(m[5]?1.5:1);
   const b0=Math.floor(q/barQ+1e-9),b1=Math.floor((q+d)/barQ-1e-9);if(b1>b0)err.push(`${pz.id} ${lab}: “${tok}” crosses a bar line`);
   ev.push({q,qd:d,semi:M.iv[deg]+acc+12*oc,li:deg+7*oc,deg,acc,stac:m[6].includes('!'),sl:m[6].includes('('),sle:m[6].includes(')')});
   xs.forEach(x=>{const n=/^([#b]?)([1-7])([',]*)$/.exec(x),dg=+n[2]-1,o2=(n[3].match(/'/g)||[]).length-(n[3].match(/,/g)||[]).length+sh,a2=n[1]==='#'?1:n[1]==='b'?-1:0;
    dbl.push({q,qd:d,semi:M.iv[dg]+a2+12*o2,li:dg+7*o2,deg:dg,acc:a2,dbl:1,stac:m[6].includes('!')})});q+=d}});
 if(wedge)dyn.push({k:'wedge',q:wedge.q,q1:q-.1,v:wedge.v});
 const tot=q-start;if(Math.abs(tot/barQ-Math.round(tot/barQ))>1e-6)err.push(`${pz.id}: ends part-way through a bar`);
 const all=ev.concat(dbl);return{ev,dbl,dyn,err,endQ:q,barQ,start,bars:Math.round(tot/barQ),lo:Math.min(...all.map(e=>e.semi)),hi:Math.max(...all.map(e=>e.semi)),mlo:Math.min(...ev.map(e=>e.semi)),mhi:Math.max(...ev.map(e=>e.semi))}}
/* keys, ranges and the centre of the comfortable range for each instrument and grade (sounding pitch). Keys follow the order in
   which the published syllabuses bring them in; ranges follow their technical work and sight-reading ranges for each grade. */
const SQ_KEYS={
 violin:{prelim:['D A G','E A'],g1:['G D A C','E A D'],g2:['D G A C F B♭','G D B E A'],g3:['A D B♭ E♭ E G','D A G C'],g4:['A♭ B C E B♭ E♭ A','G B C D F♯']},
 cello:{prelim:['D G C','A D'],g1:['G D C F','A D'],g2:['F A B♭ C G D','G D E'],g3:['A C D F G B♭ E♭','A C D G'],g4:['E♭ F A B♭ E A♭','E F B C']},
 bass:{prelim:['D A G','E A'],g1:['G D F A','E A'],g2:['F G B♭ D C','A B E'],g3:['E A C D G','E G D'],g4:['E F G A B♭','F♯ B C']},
 guitar:{prelim:['C G','A E'],g1:['G C F','A E'],g2:['D C G A','A D E'],g3:['A G D E','E B F♯'],g4:['B♭ F E A','C G D']}};
const SQ_RANGE={violin:{prelim:[55,81],g1:[55,83],g2:[55,83],g3:[55,86],g4:[55,88]},
 cello:{prelim:[36,62],g1:[36,62],g2:[36,64],g3:[36,67],g4:[36,69]},
 bass:{prelim:[28,45],g1:[28,47],g2:[28,47],g3:[28,50],g4:[28,50]},
 guitar:{prelim:[48,67],g1:[40,69],g2:[40,69],g3:[40,69],g4:[40,71]}};
const sqPc=n=>PCN[n.replace('♯','#').replace('♭','b')];
function sqKeyName(pc,mode){const M=SQ_MODE[mode],par=((pc-M.par)%12+12)%12,f=MAJF[par],pn=SQ_FIFNAME[f+7],li=(LET.indexOf(pn[0])+M.lo)%7,t=degName(pc+60,li);
 return{fifths:f,li,name:t.step+(t.alt>0?'♯'.repeat(t.alt):'♭'.repeat(-t.alt))+' '+M.n}}
/* where in each grade's range a piece is centred: from Grade 5 the bowed strings sit higher, so pieces use the positions the grade teaches
   (benchmarked against ABRSM's three-octave scales at Grades 5–8; Dec 22 curriculum round) */
const SQ_CTR={violin:{g5:.5,g6:.55,g7:.6,g8:.64},viola:{g5:.5,g6:.55,g7:.6,g8:.64},cello:{g5:.5,g6:.55,g7:.6,g8:.64},bass:{g6:.48,g7:.52,g8:.56}};
/* ABRSM bowed-strings syllabus from 2024: the keys its scales and arpeggios bring in at each grade ([majors, minors], Initial to Grade 8).
   Pieces are placed in a key the syllabus has reached by that grade whenever one fits; others stay only as a fallback (Dec 22 curriculum round 6) */
const SQ_AB={violin:[['D A','E'],['G',''],['C F G A B♭','G D'],['A♭ E♭ E B♭ D','A D'],['A♭ B C E','G B C'],['D♭ E♭ F G A','B C♯ E G A'],['C E♭ F♯ G B♭','C E♭ F♯ G B♭'],['F F♯ A B D','F F♯ A B D'],['A♭ C D♭ E♭ E','G♯ C C♯ E♭ E']],
 viola:[['G D','A'],['C',''],['F B♭ C D E♭','C G'],['D♭ A♭ A E♭ G','D G'],['D♭ E F A','C E F'],['F A B♭ C','D E F♯ A C'],['D♭ F♯ A♭ C D','C♯ F♯ G♯ C D'],['F G B♭ D E♭','F G B♭ D E♭'],['A B D♭ E♭ E','A B C♯ E♭ E']],
 cello:[['G D','A'],['C',''],['F A♭ B♭ C G','G D'],['A D F G','C A D'],['E♭ F A B♭','C D G'],['E♭ E A♭ A C','E G A'],['F B C D','F B C D'],['D♭ E♭ E F','C♯ E♭ E F'],['F♯ G A♭ A B♭','F♯ G G♯ A B♭']],
 bass:[['D A','E'],['C D G F B♭','A'],['F G B♭ D','A B'],['E A C D','E G D'],['E F G A','E G A'],['E♭ G F B♭ C','F B♭ C'],['E F G A','E F G A'],['F♯ A♭ B♭ C','F♯ G♯ B♭ C'],['B D♭ D E♭ E G','B C♯ D E♭ E G']]};
/* classical guitar: the keys the ABRSM guitar syllabus (from 2019) brings in with its scales and arpeggios at each grade ([majors, minors]).
   The Prep Test sets no scales, so Preliminary keeps the coach's own order (Dec 22 curriculum round 9) */
SQ_AB.guitar=[['',''],['G F','A E'],['D C','D A'],['A G','B E'],['B♭ F','B F♯'],['D E','A G'],['E♭ E','C C♯'],['A♭ B F','D G♯ F'],['D♭ G F♯','B♭ E♭ E']];
/* alto sax and trumpet: the keys ABRSM's scales and arpeggios bring in at each grade (Woodwind syllabus from 2022, Brass from 2023), turned from
   written into concert pitch because the coach places wind pieces in concert keys. ABRSM has no Initial grade for winds, so Preliminary uses Grade 1's
   keys; the saxophone Grade 8 list was not read, so Grade 8 adds nothing beyond Grade 7 (Dec 23 curriculum round 12) */
SQ_AB.altosax=[['A♭ B♭','F'],['A♭ B♭','F'],['E♭ F A♭','C F'],['D♭ B♭ E♭ F','D B♭ F'],['C G B♭ F G♭','A G A♭ E♭'],['B C D♭ G♭ G','A♭ A D E G'],['B C D F A♭','B C D F A♭'],['A B♭ E♭ G♭ G','A B♭ E♭ F♯ G'],['','']];
SQ_AB.trumpet=[['B♭','G'],['B♭','G'],['A♭ C','G C'],['D♭ D','B♭ D'],['E♭ G♭ A♭ D','E♭ G A'],['A B♭ B F','A♭ B E♭ F'],['C D♭ F G♭','C D♭ F F♯'],['B D G A♭','B D G A♭'],['E♭ E A B♭ G♭','E♭ E A B♭ F']];
const SQ_ABG=['prelim','g1','g2','g3','g4','g5','g6','g7','g8'];
function sqAbOk(id,g,pc,mode){const T=SQ_AB[id],i=SQ_ABG.indexOf(g);if(!T||i<0||pc==null)return true;const M=new Set(),m=new Set();
 for(let k=0;k<=i;k++){T[k][0].split(' ').forEach(n=>n&&M.add(sqPc(n)));T[k][1].split(' ').forEach(n=>n&&m.add(sqPc(n)))}
 if(mode==='maj')return M.has(pc);if(mode==='min')return m.has(pc);const P=((pc-SQ_MODE[mode].par)%12+12)%12;return M.has(P)||m.has((P+9)%12)}
/* choose the key and octave for one instrument: the first key in the grade's list (or the piece's own preference) that fits */
function sqPlace(pz,P,id,rot){
 const [lo,hi]=SQ_RANGE[id][pz.g],ctr=lo+(hi-lo)*((SQ_CTR[id]||{})[pz.g]||.42),K=SQ_KEYS[id][pz.g],M=SQ_MODE[pz.mode],nd=!(P.dbl&&P.dbl.length)||(pz.noDbl||['bass']).includes(id)||!!(INST[id]&&INST[id].wind);
 P=nd?Object.assign({},P,{lo:P.mlo!=null?P.mlo:P.lo,hi:P.mhi!=null?P.mhi:P.hi}):P;
 const majL=K[0].split(' '),minL=K[1].split(' ');
 let list=pz.mode==='maj'?majL:pz.mode==='min'?minL:majL.map(n=>{const pc=(sqPc(n)+M.par)%12;return KN[pc].split('/')[0]});
 list=list.slice(rot%list.length).concat(list.slice(0,rot%list.length));
 {const ok=n=>sqAbOk(id,pz.g,sqPc(n.replace(/\/.*/,'')),pz.mode);list=list.filter(ok).concat(list.filter(n=>!ok(n)))}
 {const pk=INST[id]&&INST[id].wind?'':id==='viola'?'cello':id;if(pz.pref&&pz.pref[pk])list=pz.pref[pk].concat(list)}
 for(const n of list){const pc=sqPc(n.replace(/\/.*/,''));if(pc==null)continue;let best=null;
  for(let k=1;k<9;k++){const t=pc+12*k;if(t+P.lo<lo||t+P.hi>hi)continue;const s=Math.abs(t+(P.lo+P.hi)/2-ctr);if(!best||s<best.s)best={t,s}}
  if(best)return{tonic:best.t,pc,nd,...sqKeyName(pc,pz.mode)}}
 return null}
/* compile a piece for an instrument into the coach's note list */
function sqBuild(pz,P,pl){
 const spq=60/pz.bpm,notes=(pl.nd?P.ev:P.ev.concat(P.dbl||[])).map(e=>{const m=pl.tonic+e.semi,n=Object.assign({t:(e.q-P.start)*spq,d:e.qd*spq*(e.stac?.55:.95),q:e.q,qd:e.qd,m},degName(m,pl.li+e.li));
  if(e.stac)n.stac=1;if(e.sl)n.sl=1;if(e.sle)n.sle=1;return n});
 return notes}
/* every piece, for every instrument */
const SQ_LIST={},SQ_ERR=[];
for(const pz of SQ_PIECES){pz.P=sqParse(pz);SQ_ERR.push(...pz.P.err)}
function sqFor(id,g){const L=SQ_PIECES.filter(p=>p.g===g),pick=slot=>{const c=L.filter(p=>p.slot===slot);
  if(INST[id]&&INST[id].wind)return c.find(p=>!p.for)||c.find(p=>p.for==='strings')||c[0];
  return c.find(p=>p.for===id)||c.find(p=>p.for==='strings'&&id!=='guitar')||c.find(p=>!p.for)};
 return['A','B','C'].map(pick).filter(Boolean)}
/* ---- theory strand: what to learn at each grade, tied to the pieces and to each instrument and style ---- */
const SQ_THEORY={
 prelim:{core:['Note values: semibreve (4 beats), minim (2), crotchet (1), and the rests that match them.','The stave, bar lines and 4/4 time: four crotchet beats in every bar.','The key note (tonic) and the key signature at the start of each line.','Tones and semitones: the finger pattern on a string is a pattern of tones and semitones.','Dynamics: p (soft), mp, mf, f (loud).'],
  inst:{violin:['Treble clef: where the open strings G, D, A and E sit on the stave.'],cello:['Bass clef: where the open strings C, G, D and A sit on the stave.'],bass:['Bass clef, and why the double bass sounds an octave lower than it is written.'],guitar:['Guitar music is written in treble clef and sounds an octave lower.','Reading TAB: six lines for the six strings, numbers for the frets.']},
  quiz:[['How many crotchet beats does a minim last?',['1','2','3','4'],1],['What does f mean?',['soft','loud','slow','fast'],1]]},
 g1:{core:['3/4 time: three crotchet beats in a bar; the dotted minim lasts the whole bar.','Quavers: two quavers fill one crotchet beat.','The major scale pattern: tone, tone, semitone, tone, tone, tone, semitone.','Tonic triad: notes 1, 3 and 5 of the scale (the arpeggio you practise).','Relative minor: a minor key shares its key signature with the major key a minor 3rd above.','Italian terms: Andante, Moderato, Allegretto, Allegro, crescendo, diminuendo.'],
  inst:{violin:['Low and high 2nd finger: how the finger pattern changes from key to key.'],cello:['Extensions: reaching a tone between 1st and 2nd finger.'],bass:['Half position and first position: which notes each gives on every string.'],guitar:['Chord symbols (C, G, Am, Em) and their first-position shapes.','The 12-bar blues: chords I, IV and V in a fixed 12-bar order.']},
  quiz:[['In 3/4, how many crotchet beats are in a bar?',['2','3','4','6'],1],['Which notes of the scale make the tonic triad?',['1, 2, 3','1, 3, 5','1, 4, 5','1, 5, 8'],1]]},
 g2:{core:['2/4 time, and the dotted crotchet followed by a quaver.','Slurs (different notes joined) and ties (the same note held on).','Intervals by number: 2nd, 3rd, 4th, 5th, 6th, 7th, octave.','Primary chords: I, IV and V in major keys.','Phrases and cadences: endings that sound finished (on the tonic) or unfinished (on the dominant).','Harmonic minor: the raised 7th.','Hairpins: crescendo and diminuendo shown as wedges.'],
  inst:{violin:['First shift to 3rd position: the same finger pattern with new note names.'],cello:['Shifting to 4th position and back.'],bass:['Shifting from half position to 3rd position.'],guitar:['Power chords: root and 5th.','The minor pentatonic scale as the source of rock riffs.']},
  quiz:[['What does a tie do?',['joins two different notes','holds one note for both lengths','makes notes short','repeats a bar'],1],['A cadence on the dominant sounds…',['finished','unfinished','louder','faster'],1]]},
 g3:{core:['Compound time: 6/8 has two dotted-crotchet beats, each of three quavers.','Semiquavers: four to a crotchet beat.','Staccato (short) and accents.','Intervals with quality: major, minor and perfect.','Keys up to four sharps and four flats.','The anacrusis (upbeat), and why the last bar is shortened to balance it.','Dance forms: the gavotte begins half-way through the bar.'],
  inst:{violin:['Third position across all strings; reading leger lines above the stave.'],cello:['4th position on every string; reading higher in bass clef.'],bass:['Walking bass: chord root on beat 1, approach notes on beat 4.'],guitar:['Swing quavers: written even, played long-short.','Dominant 7th chords (I7, IV7, V7) and the boogie pattern 1-3-5-6-flattened 7.'],strings:['Fiddle tunes: two eight-bar parts, each played twice (A A B B), usually learned by ear.']},
  quiz:[['How many dotted-crotchet beats are in a bar of 6/8?',['2','3','6','8'],0],['What is the interval C up to E?',['minor 3rd','major 3rd','perfect 4th','major 2nd'],1]]},
 g4:{core:['Technical names: tonic, supertonic, mediant, subdominant, dominant, submediant, leading note.','Chromatic notes and how they are spelled (sharps going up, flats or naturals coming down).','Melodic minor: raised 6th and 7th going up, natural going down.','Perfect and imperfect cadences.','Keys up to four or five sharps and flats; the circle of fifths.','Ornaments you will meet in repertoire: trill, turn, appoggiatura, mordent.','Alto clef (used by the viola) appears in the theory syllabuses at about this level.'],
  inst:{violin:['Positions 1 to 5 and choosing where to shift.'],cello:['Tenor clef begins: reading the higher notes of the cello.','The first thumb-position frame at the octave harmonic.'],bass:['Thumb position at the octave harmonic of each string.'],guitar:['Pentatonic “boxes” moved along the neck.','TAB symbols: h (hammer-on), p (pull-off), / (slide).'],strings:['Swing and the 32-bar A A B A song form; chromatic approach notes.']},
  quiz:[['What is the technical name for the 5th degree of the scale?',['subdominant','dominant','mediant','leading note'],1],['A perfect cadence moves from…',['I to V','V to I','IV to I','I to IV'],1]]}};
const SQ_TERMS={Andante:'at a walking pace',Moderato:'at a moderate speed',Allegro:'fast and lively',Allegretto:'fairly fast',Adagio:'slow',Lento:'slow',Vivo:'lively',Andantino:'a little faster than andante'};
/* questions about a piece, worked out from the music itself (so they match the key and notes the student sees) */
function sqQuiz(pz,pl,id){
 const P=pz.P,gi=GRADE_KEYS.indexOf(pz.g),Q=[],nm=x=>x.step+(x.alt>0?'♯'.repeat(x.alt):x.alt<0?'♭'.repeat(-x.alt):''),mc=(q,right,wrong)=>{
  const o=[right,...[...new Set(wrong.filter(w=>w!==right))].slice(0,3)];const k=(pz.id.length+Q.length)%o.length;[o[0],o[k]]=[o[k],o[0]];Q.push({q,o,a:k})};
 const kn=pl.name,M=SQ_MODE[pz.mode];
 if(pz.mode==='maj'||pz.mode==='min'){const rel=pz.mode==='maj'?sqKeyName((pl.pc+9)%12,'min').name:sqKeyName((pl.pc+3)%12,'maj').name;
  mc('What key is this piece in?',kn,[rel,sqKeyName((pl.pc+7)%12,pz.mode).name,sqKeyName((pl.pc+5)%12,pz.mode).name])}
 else mc('This piece is in a mode. Which one?',kn,[sqKeyName(pl.pc,'maj').name,sqKeyName(pl.pc,'min').name,kn.split(' ')[0]+' '+(pz.mode==='dor'?'Mixolydian':pz.mode==='mix'?'Dorian':'Lydian')]);
 const comp=pz.ts[1]===8&&pz.ts[0]%3===0&&pz.ts[0]>3;
 if(comp)mc(`${pz.ts[0]}/8: how many dotted-crotchet beats are in each bar?`,String(pz.ts[0]/3),['2','3','4','6','9'].filter(x=>x!==String(pz.ts[0]/3)));
 else if(pz.ts[1]===8)mc(`${pz.ts[0]}/8: how many quavers are in each bar?`,String(pz.ts[0]),['5','6','7','8','9']);
 else mc(`${pz.ts[0]}/${pz.ts[1]}: how many crotchet beats are in each bar?`,String(pz.ts[0]),['2','3','4','5','6']);
 mc('How many bars long is the piece?',String(P.bars),[String(P.bars-8),String(P.bars+8),String(P.bars/2|0),String(P.bars+4)]);
 const top=P.ev.reduce((a,e)=>e.semi>a.semi?e:a),dn=e=>nm(degName(pl.tonic+e.semi,pl.li+e.li));
 mc('What is the letter name of the highest note?',dn(top),[...new Set(P.ev.map(dn))]);
 const last=P.ev[P.ev.length-1],TN=['tonic','supertonic','mediant','subdominant','dominant','submediant',pz.mode==='maj'||last.acc>0?'leading note':'subtonic'],
  OR=['1st','2nd','3rd','4th','5th','6th','7th'],dl=d=>gi>=4?TN[d]:OR[d]+(d===0?' (the key note)':'');
 mc('The last note is which degree of the scale?',dl(last.deg),[0,4,2,1,3].map(dl));
 const i2=P.ev.findIndex((e,i)=>i>0&&e.semi!==P.ev[0].semi);
 if(i2>0){const a=P.ev[0],b=P.ev[i2],num=Math.abs(b.li-a.li)+1,sem=Math.abs(b.semi-a.semi),ON=['','unison','2nd','3rd','4th','5th','6th','7th','octave','9th','10th','11th','12th'];
  let ans=ON[num]||num+'th';if(gi>=3&&num<=8){const base={1:0,2:2,3:4,4:5,5:7,6:9,7:11,8:12}[num],dd=sem-base,perf=[1,4,5,8].includes(num);
   const ql=perf?{0:'perfect',1:'augmented','-1':'diminished'}[dd]:{0:'major','-1':'minor',1:'augmented','-2':'diminished'}[dd];if(ql)ans=ql+' '+ON[num]}
  const alt=gi>=3?['major 2nd','minor 3rd','major 3rd','perfect 4th','perfect 5th','major 6th','minor 6th','octave']:['2nd','3rd','4th','5th','6th','octave'];
  mc(`What is the interval between the first two different notes (${dn(a)} to ${dn(b)})?`,ans,alt)}
 const t0=pz.term.split(/[ ,]/)[0];if(SQ_TERMS[t0])mc(`What does ${t0} mean?`,SQ_TERMS[t0],Object.values(SQ_TERMS).filter(v=>v!==SQ_TERMS[t0]).sort((x,y)=>x.length-y.length));
 mc('What is the form of this piece?',pz.formName,['A B (binary)','A B A (ternary)','A A B B (fiddle-tune form)','12-bar blues, played twice','A A B A (32-bar song form)','Theme and variations']);
 return Q}

/* ---- Grades 5 and 6: keys, ranges (sounding pitch), theory. Keys and ranges follow the order in which published graded
   syllabuses bring them in; the wording, pieces and questions are written for Strings Coach. ---- */
Object.assign(SQ_KEYS.violin,{g5:['B♭ E♭ A♭ E B D C','G C F♯ B D'],g6:['D♭ F♯ A♭ E B E♭ A','F C B♭ E G♯ C♯']});
Object.assign(SQ_KEYS.cello,{g5:['A♭ D♭ E B G D','F♯ G B C♯ D'],g6:['D♭ B♭ E♭ A E F','C F B♭ E F♯']});
Object.assign(SQ_KEYS.bass,{g5:['A♭ B♭ E♭ D E','C G F♯ B'],g6:['D♭ A♭ B E F','F C♯ C B♭']});
Object.assign(SQ_KEYS.guitar,{g5:['E A D G B','B F♯ C♯ D'],g6:['F B♭ E♭ C A','G C F♯ E']});
Object.assign(SQ_RANGE.violin,{g5:[55,91],g6:[55,93]});Object.assign(SQ_RANGE.cello,{g5:[36,72],g6:[36,74]});
Object.assign(SQ_RANGE.bass,{g5:[28,52],g6:[28,55]});Object.assign(SQ_RANGE.guitar,{g5:[40,74],g6:[40,76]});
Object.assign(SQ_TERMS,{Cantabile:'in a singing style',Vivace:'lively and quick',Lento:'slow'});
Object.assign(SQ_THEORY,{
 g5:{core:['Keys up to five and six sharps and flats, each with its relative minor.','Chord inversions: root position, first inversion (3rd in the bass) and second inversion (5th in the bass).','Cadences: perfect (V–I), imperfect (ending on V), plagal (IV–I) and interrupted (V–vi).','Modulation: moving to a new key, most often the dominant or the relative major or minor. A sharpened 4th often signals a move to the dominant.','Binary form (A A B B) in Baroque dances; ternary form (A B A) in songs.','Ornaments: trill, mordent, turn and appoggiatura, and how each is written.','Syncopation: notes that start off the beat and are held across it.'],
  inst:{violin:['Positions 1 to 7; reading up to three leger lines above the stave, and 8va.','The tango: the habanera rhythm (dotted quaver, semiquaver, two quavers) and sharp, accented staccato.'],cello:['Tenor clef in regular use; thumb-position frames above the octave harmonic.','The tango: the habanera rhythm (dotted quaver, semiquaver, two quavers) and sharp, accented staccato.'],bass:['Thumb-position notes on the G and D strings; reading tenor clef for the upper register.','Walking bass in a 32-bar song: chord roots on beat 1, chromatic approach notes on beat 4.'],guitar:['Positions up to IX; position marks (Roman numerals) and string numbers in circles.','Bossa nova: syncopated melody over a steady thumb.']},
  quiz:[['Which cadence moves from IV to I?',['perfect','plagal','imperfect','interrupted'],1],['In a first-inversion chord, which note is in the bass?',['the root','the 3rd','the 5th','the 7th'],1],['A sharpened 4th in a major key usually signals a move to…',['the subdominant','the dominant','the relative minor','the tonic minor'],1]]},
 g6:{core:['Keys up to six and seven sharps and flats; enharmonic keys (F♯ major and G♭ major sound the same).','Compound triple time: 9/8 has three dotted-crotchet beats, each of three quavers.','Modes: Dorian (a minor scale with a raised 6th) and Mixolydian (a major scale with a flattened 7th) in folk and jazz.','Sonatina form: an exposition (first subject in the tonic, second in the dominant), a development, and a recapitulation with both subjects in the tonic.','Theme and variations: one tune changed in rhythm, mode, figuration and texture.','Double stops and chords: two or more notes on one stem; 3rds, 6ths and octaves.','Dominant 7th and diminished 7th chords, and where they resolve.','The Classical style: balanced four-bar phrases, clear cadences and a light accompaniment.'],
  inst:{violin:['Thirds, sixths and octaves: the finger shapes, and how to tune one note against the other.'],cello:['Double stops in thumb position; tuning a 6th or a 3rd from the lower note.'],bass:['Thumb position across two strings; harmonics as a tuning check.'],guitar:['Dyads in 3rds and 6ths up the neck; slurred ornaments (hammer-on and pull-off trills).']},
  quiz:[['How many dotted-crotchet beats are in a bar of 9/8?',['2','3','6','9'],1],['In a major-key sonatina, the second subject of the exposition is usually in…',['the tonic','the dominant','the subdominant','the relative minor'],1],['The Dorian mode is like a minor scale with…',['a raised 6th','a raised 7th','a flattened 2nd','a flattened 5th'],0]]}});
/* ---- Grades 7 and 8: keys, ranges (sounding pitch), theory. Keys and ranges follow the order in which published graded
   syllabuses bring them in; the wording, pieces and questions are written for Strings Coach. ---- */
Object.assign(SQ_KEYS.violin,{g7:['E♭ A♭ D♭ B F♯ D A E','C♯ G♯ B♭ E♭ F C G'],g8:['G♭ D♭ A♭ E♭ B♭ F C G D A E B F♯','E♭ B♭ F C G D A E B F♯ C♯ G♯']});
Object.assign(SQ_KEYS.cello,{g7:['D♭ G♭ B♭ E A F♯ E♭','F♯ C♯ G♯ B♭ E♭ D'],g8:['G♭ D♭ A♭ E♭ B♭ F C G D A E B F♯','E♭ B♭ F C G D A E B F♯ C♯ G♯']});
Object.assign(SQ_KEYS.bass,{g7:['G♭ D♭ A♭ E♭ B♭ F G D A E','B F♯ C♯ G♯ C F B♭'],g8:['G♭ D♭ A♭ E♭ B♭ F C G D A E B','E♭ B♭ F C G D A E B F♯ C♯ G♯']});
Object.assign(SQ_KEYS.guitar,{g7:['B F♯ D♭ A♭ E♭ E A D','G♯ C♯ F E♭ B E A'],g8:['G♭ D♭ A♭ E♭ B♭ F C G D A E B','E♭ B♭ F C G D A E B F♯ C♯ G♯']});
Object.assign(SQ_RANGE.violin,{g7:[55,96],g8:[55,100]});Object.assign(SQ_RANGE.cello,{g7:[36,77],g8:[36,81]});
Object.assign(SQ_RANGE.bass,{g7:[28,57],g8:[28,62]});Object.assign(SQ_RANGE.guitar,{g7:[40,79],g8:[40,81]});
window.__SCSQ={SQ_KEYS,SQ_RANGE,SQ_AB,SQ_ABG};
Object.assign(SQ_TERMS,{Presto:'very fast',Allegretto:'fairly quick (a little slower than allegro)'});
Object.assign(SQ_THEORY,{
 g7:{core:['All major and minor keys, including those with seven sharps or flats; enharmonic equivalents.','Irregular metres: 5/8 and 7/8 group their quavers in 2s and 3s (for example 2 + 2 + 3).','Chromatic harmony: secondary dominants (V of V), the Neapolitan 6th and the augmented 6th.','Romantic style: long, flexible phrases, rubato, wide leaps and rich chromatic harmony.','Perpetual motion: a texture of unbroken equal notes in which the harmony is heard through the line.','Modulation to distant keys through a pivot chord.','Ornaments in context: when a trill starts on the upper note and when on the main note.'],
  inst:{violin:['Positions up to 8th and above on the E string; fingered octaves introduced.','Up-bow staccato and bariolage.'],cello:['Thumb position as a working position; chords of three notes.','Up-bow staccato and bariolage across two strings.'],bass:['Thumb position up to the second octave on the G string.','Solo tuning (a tone higher) is used for some solo repertoire; the music is written a tone lower.'],guitar:['Positions up to XV; campanella fingerings that let notes ring across strings.','Tremolo p-a-m-i and harmonics.']},
  quiz:[['In 7/8 grouped 2 + 2 + 3, which beat is the long one?',['the first','the second','the third','none'],2],['What is a secondary dominant?',['the dominant of a chord other than the tonic','a second dominant 7th','a dominant in the bass','a dominant without its 3rd'],0],['Which style is known for long flexible phrases, rubato and rich chromatic harmony?',['Baroque','Classical','Romantic','Minimalist'],2]]},
 g8:{core:['Sonata form in full: exposition (first and second subjects, transition, codetta), development and recapitulation, often with a coda.','Twentieth-century scales: whole-tone, Lydian, Phrygian and octatonic colours.','Changing and irregular metres; additive rhythms such as 3 + 3 + 2.','The 12-bar blues and its blue notes (flattened 3rd and 7th).','Extended chords (9ths, 11ths, 13ths) and their use in jazz and popular styles.','Analysis: naming keys, cadences and form in a piece you are preparing.','Stylistic awareness: what changes in performance between Baroque, Classical, Romantic and modern music.'],
  inst:{violin:['The whole fingerboard, up to 10th position; fingered octaves and tenths.','Flying spiccato, ricochet and left-hand pizzicato.'],cello:['Extended thumb position across two strings; thirds, sixths and octaves at speed.','Ricochet across four strings; flying spiccato.'],bass:['Thumb position across the D and G strings; jazz walking lines and the 12-bar blues.','Harmonics as a colour and as a tuning check.'],guitar:['Fast scales with i-m and a-m alternation; rasgueado and tremolo in concert pieces.','The choro: a Brazilian rondo with syncopated semiquaver lines.']},
  quiz:[['In sonata form, where does the second subject return in the tonic key?',['the exposition','the development','the recapitulation','the codetta'],2],['How many different notes are in a whole-tone scale?',['5','6','7','8'],1],['The Phrygian mode is like a minor scale with…',['a flattened 2nd','a raised 4th','a raised 7th','a flattened 5th'],0]]}});
const SQ_G=['prelim','g1','g2','g3','g4','g5','g6','g7','g8'];
/* viola pieces: the cello's keys, an octave higher (same strings), the top kept to about F6 */
/* viola: its own keys from the ABRSM viola syllabus (this grade's new keys first, then earlier grades'), and from Grade 5 its own range:
   the top sits just under the grade's three-octave scale (C6, D6, E♭6, E6), and the centre matches where a violinist's hand sits, a 5th lower */
SQ_KEYS.viola={};SQ_ABG.forEach((g,i)=>{const pick=j=>{const out=[],seen=new Set();for(let k=i;k>=0;k--)SQ_AB.viola[k][j].split(' ').forEach(n=>{if(n&&!seen.has(sqPc(n))){seen.add(sqPc(n));out.push(n)}});return out.join(' ')};SQ_KEYS.viola[g]=[pick(0),pick(1)]});
SQ_RANGE.viola=new Proxy({},{get:(t,g)=>{if(t[g])return t[g];const r=SQ_RANGE.cello[g];return r&&[r[0]+12,Math.min(89,r[1]+12)]}});
Object.assign(SQ_RANGE.viola,{g5:[48,82],g6:[48,84],g7:[48,85],g8:[48,86]});SQ_CTR.viola={g5:.53,g6:.58,g7:.66,g8:.76};
/* guitar: tunes sit on the top strings where ABRSM's grades place the hand: 1st position to Grade 2, 2nd position at Grade 3, up to
   5th position by Grade 5 and higher from Grade 6, instead of low on the bass strings (Dec 22 curriculum round 9) */
SQ_CTR.guitar={prelim:.58,g1:.69,g2:.69,g3:.69,g4:.71,g5:.68,g6:.69,g7:.67,g8:.66};
for(const g in SQ_THEORY){const T=SQ_THEORY[g];if(T&&T.inst&&!T.inst.viola)T.inst.viola={prelim:['Alto clef: middle C sits on the middle line. Where the open strings C, G, D and A sit on the stave.'],
 g1:['Low and high 2nd finger: how the finger pattern changes from key to key.'],g2:['First shift to 3rd position: the same finger pattern with new note names.'],
 g3:['Third position across all strings; reading leger lines above the alto stave.'],g4:['Reading treble clef for the highest notes, and moving between alto and treble clef.'],
 g5:['Positions 1 to 5 and choosing where to shift; treble clef in regular use.'],g6:['Double stops: the finger shapes for thirds and sixths, and tuning one note against the other.']}[g]||[]}
/* ===== Alto saxophone and trumpet: graded course, Preliminary to Grade 8 (Dec 2026) =====
   The player reads written pitch: the alto sax (in E♭) sounds a major 6th lower than written, the trumpet (in B♭) a major 2nd lower.
   Steps keep sounding MIDI like every other instrument; titles, keys and ranges below are in written pitch.
   Graded wind syllabuses informed the level of each grade (keys, ranges, techniques) only; every exercise here is original. */
const WIND_W={altosax:{prelim:[60,77],g1:[60,77],g2:[60,79],g3:[58,81],g4:[58,84],g5:[58,86],g6:[58,88],g7:[58,89],g8:[58,89]},
 trumpet:{prelim:[55,72],g1:[55,74],g2:[55,76],g3:[54,77],g4:[54,79],g5:[54,81],g6:[54,82],g7:[54,84],g8:[54,84]}};
/* written keys per grade: [majors, minors]; each grade adds keys, earlier ones stay in the student's hands */
const WIND_K={prelim:['C G F','A'],g1:['C G F D B♭','A E D'],g2:['C G F D B♭ E♭','A E D G'],g3:['G D A F B♭ E♭','E B D G C'],
 g4:['A E B♭ E♭ A♭ D','F♯ B C F G'],g5:['E B A♭ D♭ A E♭','C♯ F♯ F B♭ C'],g6:['B F♯ D♭ G♭ E A♭','G♯ C♯ B♭ E♭ F'],
 g7:['F♯ D♭ B E A♭ A E♭ D','C♯ G♯ B♭ E♭ F♯ B'],g8:['C♯ G♭ C♭ F♯ B D♭','D♯ A♯ G♯ E♭ B♭ C♯']};
if(window.__SCSQ){window.__SCSQ.WIND_K=WIND_K;window.__SCSQ.WIND_W=WIND_W}
function windPieceF(id,f){ /* pieces written for strings keep their notes, but string advice is swapped for wind advice */
 if(!(INST[id]&&INST[id].wind)||!/\b(bow|bows|bowing|string|strings|finger|fingers|shift|shifts|position|positions|pizz|arco|fret|frets|thumb)\b/i.test(f||''))return f;
 return 'Mark the breaths at the ends of the phrases first, then keep the air steady through each phrase and shape it with the dynamics.'}
function windPl(pz,pl){ /* a piece's key as the wind player reads it */
 if(!inst.wind||!pl)return pl;const pc=(pl.pc+inst.tr)%12,k=sqKeyName(pc,pz.mode);return Object.assign({},pl,{pc,tonic:pl.tonic+inst.tr,li:k.li,name:k.name,fifths:k.fifths})}
{
const GK=['prelim','g1','g2','g3','g4','g5','g6','g7','g8'],BPM=[60,66,72,80,88,96,104,112,120];
const LP={C:0,D:2,E:4,F:5,G:7,A:9,B:11},pcN=n=>(LP[n[0]]+(n.includes('♯')?1:n.includes('♭')?-1:0)+12)%12;
const MAJN={0:'C',1:'D♭',2:'D',3:'E♭',4:'E',5:'F',6:'G♭',7:'G',8:'A♭',9:'A',10:'B♭',11:'B'},MINN={0:'C',1:'C♯',2:'D',3:'E♭',4:'E',5:'F',6:'F♯',7:'G',8:'G♯',9:'A',10:'B♭',11:'B'};
const WINDS={altosax:{tr:9,kf:3},trumpet:{tr:2,kf:2}};
const fold=f=>f>7?f-12:f<-7?f+12:f;
for(const id in WINDS){const W=WINDS[id],tr=W.tr,P={};
 const cf=wf=>fold(wf-W.kf);                                   /* concert key signature for a written one */
 const sd=seq=>seq.map(([w,b,x])=>x?[w-tr,b,undefined,x]:[w-tr,b]); /* written to sounding */
 GK.forEach((g,gi)=>{const [lo,hi]=WIND_W[id][g],bpm=BPM[gi],L=[],sx=id==='altosax';
  const N1=(t,o,seq)=>L.push(N(t,Object.assign({},o,{seq:sd(seq)})));
  const CM=[0,2,4,5,7,9,11],inC=w=>CM.includes(((w%12)+12)%12);
  /* ---- tone and breathing ---- */
  {const mid=sx?(gi<2?67:72):(gi<2?64:67),dn=[];for(let w=mid;w>=Math.max(lo,sx?58:55);w--)if(gi>=3||inC(w))dn.push(w);
   N1(gi<3?'Long notes, '+noteName(spell(mid,0))+' down to the bottom':'Long notes, chromatic down to the lowest note',{sec:'bow',fifths:cf(0),bpm:60,chrom:gi>=3,
    f:'Breathe in over two beats, then hold each note for four with an even sound. Let the note swell a little in the middle and taper at the end.'},dn.map(w=>[w,4]));
   if(gi>=2){const up=[];for(let w=mid;w<=hi-(gi>=6?0:2);w++)if(gi>=4||inC(w))up.push(w);
    N1(gi>=4?'Long notes, chromatic up to the top':'Long notes, upwards',{sec:'bow',fifths:cf(0),bpm:60,chrom:gi>=4,
     f:sx?'Keep the same mouth shape as the notes rise; let the air get faster, not the lips tighter.':'Faster air for the higher notes, not more mouthpiece pressure. Rest a moment after each one.'},up.map(w=>[w,4]))}}
  if(!sx){ /* lip slurs: harmonics on one valve combination at a time, no tonguing */
   const parts=[60,67,72,76,79,84].filter(w=>w<=hi),nP=Math.min(parts.length,gi<1?2:gi<3?3:gi<5?4:gi<7?5:6),combos=[[0,'open'],[1,'valve 2'],[2,'valve 1'],[3,'valves 1 and 2'],[4,'valves 2 and 3'],[5,'valves 1 and 3'],[6,'all three valves']].slice(0,gi<1?1:gi<2?3:gi<3?4:7);
   const seq=[],b=gi<4?2:gi<6?1:.5;combos.forEach(([v])=>{const ns=parts.slice(0,nP).map(w=>w-v).filter(w=>w>=54);ns.concat(ns.slice(0,-1).reverse()).forEach((w,i,a)=>seq.push([w,i===a.length-1?b*2:b,i===0?{sl:1}:i===a.length-1?{sle:1}:null]))});
   N1('Lip slurs on '+(combos.length>1?combos.length+' valve combinations':'open notes'),{sec:'bow',fifths:cf(0),bpm:gi<4?60:72,chrom:true,
    f:'Change notes with the air and the shape inside the mouth (“oh” for low, “ee” for high), not by pressing harder. Keep the slur smooth.'},seq.map(([w,bb,x])=>x?[w,bb,x]:[w,bb]))}
  else{ /* octave key: the same fingers an octave apart */
   const base=[62,64,65,67,69].concat(gi>=3?[60,59,58]:[]).filter(w=>w+12<=hi&&w>=lo),seq=[];base.forEach(w=>{seq.push([w,2,{sl:1}],[w+12,2,{sle:1}])});
   N1('Octave key: the same fingers an octave apart',{sec:'bow',fifths:cf(0),bpm:66,chrom:true,
    f:'Press the octave key with the left thumb and keep everything else the same; the air stays steady, the jaw doesn’t bite.'},seq);}
  /* ---- technical work ---- */
  {const sc=[60,62,64,65,67].filter(w=>w>=lo&&w<=hi),seq=[];const q=gi<1?1:.5;sc.forEach(w=>{for(let k=0;k<(q<1?4:2);k++)seq.push([w,q,gi>=3&&k%2?{stac:1}:null])});
   seq.push([60,2]);
   N1(gi<1?'Tonguing: repeated crotchets':gi<3?'Tonguing: repeated quavers':'Tonguing: legato and staccato quavers',{sec:'tech',fifths:cf(0),bpm:gi<3?66+gi*6:80+gi*4,
    f:sx?'Start each note with the tip of the tongue touching the tip of the reed, like saying “too”; the air keeps flowing between notes.':'Start each note with “too” behind the top teeth; the air keeps flowing between notes.'},seq.map(([w,b,x])=>x?[w,b,x]:[w,b]))}
  if(gi>=3&&sx){const ns=[64,62,61,60,59,58].filter(w=>w>=lo);N1('Low notes and the little-finger keys',{sec:'tech',fifths:cf(0),bpm:66,chrom:true,
    f:'Slide the little fingers between the low C♯, B and B♭ keys without lifting the other fingers; drop the jaw a little and use more air.'},ns.concat(ns.slice(0,-1).reverse()).map((w,i,a)=>[w,i===a.length-1?4:2]))}
  if(gi>=4&&sx){const ns=[83,84,85,86,87,88,89].filter(w=>w<=hi);N1('Palm keys: the top of the range',{sec:'tech',fifths:cf(0),bpm:66,chrom:true,
    f:'High D, E♭ and F are palm keys under the side of the left hand, high E the right-hand side key. Keep the throat open and don’t pinch.'},ns.concat(ns.slice(0,-1).reverse()).map((w,i,a)=>[w,i===a.length-1?4:2]))}
  if(gi>=4&&!sx){const ns=[];for(let w=72;w<=hi;w++)if(inC(w)||gi>=6)ns.push(w);N1('Building the upper range',{sec:'tech',fifths:cf(0),bpm:66,chrom:gi>=6,
    f:'Slur up step by step and back. Stop before the sound gets thin or the lips tire; range grows with rest days, not force.'},ns.concat(ns.slice(0,-1).reverse()).map((w,i,a)=>[w,i===a.length-1?4:1,i===0?{sl:1}:i===a.length-1?{sle:1}:null]).map(([w,b,x])=>x?[w,b,x]:[w,b]))}
  if(gi>=5){const sc=[60,62,64,65,67,69,71,72].filter(w=>w>=lo&&w<=hi),seq=[];sc.forEach(w=>{seq.push([w,.5,{sl:1}],[w+2<=hi?w+2:w,.5,{sle:1}],[w,.5],[w,.5])});seq.push([60,2]);
   N1('Articulation: two slurred, two tongued',{sec:'tech',fifths:cf(0),bpm:76+gi*4,f:'Keep the tongued notes as long as the slurred ones; only the start of the note changes.'},seq.map(([w,b,x])=>x?[w,b,x]:[w,b]))}
  if(gi>=6){const seq=[];[60,62,64,65,67].filter(w=>w<=hi).forEach(w=>{for(let k=0;k<8;k++)seq.push([w,.25])});seq.push([60,2]);
   N1('Double tonguing',{sec:'tech',fifths:cf(0),bpm:60+gi*6,f:'Alternate “tu” and “ku” (or “da” and “ga”). Practise the “ku” alone until it is as clear as the “tu”.'},seq)}
  if(gi>=6&&sx){const seq=[];[[69,74],[71,76],[72,77],[74,79],[76,81]].filter(p=>p[1]<=hi).forEach(([a,b])=>seq.push([a,1,{sl:1}],[b,1,{sle:1}]));seq.push([69,2]);
   N1('Intervals across the octave break',{sec:'tech',fifths:cf(0),bpm:72,f:'Slur from the middle register over the break without a bump: keep the air steady and let the octave key do the work.'},seq)}
  if(gi>=7){const ns=[];for(let w=lo;w<=hi;w+=2)ns.push(w);N1('The whole range in tones',{sec:'tech',fifths:cf(0),bpm:84,chrom:true,
    f:'One breath per bar where you can; aim for the same tone colour at the bottom, in the middle and at the top.'},ns.concat(ns.slice(0,-1).reverse()).map((w,i,a)=>[w,i===a.length-1?2:.5]))}
  /* ---- scales and arpeggios ---- */
  const [maj,min]=WIND_K[g].map(s=>s.split(' '));
  const place=(wpc,want)=>{let r=lo+((wpc-lo%12)+12)%12;let o=want;while(o>1&&r+12*o>hi)o--;return{r,o}};
  const sS=(wname,type,want,extra={})=>{const wpc=pcN(wname),{r,o}=place(wpc,want),pc=((wpc-tr)%12+12)%12;
   L.push(S(null,Object.assign({sec:'scale',pc,type,oct:o,root:r-tr,bpm,wn:wname},extra)));const st=L[L.length-1];
   st.t=`${wname} ${SC[type].n}, ${o} octave${o>1?'s':''}${extra.pat==='thirds'?', broken thirds':''}`;
   st.f=`Concert ${(type==='major'||type==='arpM'?MAJN:MINN)[pc]}. `+(type==='chromatic'?'Keep the fingers close to the keys and the air even.':type.startsWith('arp')?'Keep the leaps smooth: the air carries over the gaps.':'Even notes, one breath if you can, and a steady tone from bottom to top.')};
  const want=gi<3?1:2;
  maj.forEach(k=>sS(k,'major',want));
  min.forEach((k,i)=>{sS(k,'harmonic',want);if(gi>=2&&i<3)sS(k,'melodic',want)});
  maj.slice(0,2).forEach(k=>sS(k,'arpM',want));min.slice(0,2).forEach(k=>sS(k,'arpm',want));
  if(gi>=2){const st=S(null,{sec:'scale',pc:((lo-tr)%12+12)%12,type:'chromatic',oct:gi>=5?2:1,root:lo-tr,bpm});
   const nm=noteName(spell(lo,0));st.t=`Chromatic scale starting on ${nm}, ${st.oct} octave${st.oct>1?'s':''}`;st.f='Sharps going up, flats coming down. Learn the smoothest fingering for each step.';L.push(st)}
  if(gi>=4){maj.slice(0,2).forEach(k=>{const dw=(pcN(k)+7)%12,{r,o}=place(dw,1),pc=((dw-tr)%12+12)%12;const st=S(null,{sec:'scale',pc,type:'dom7',oct:o,root:r-tr,bpm});
   st.t=`Dominant 7th in ${k}, ${o} octave${o>1?'s':''}`;st.f='Starts on the dominant (the 5th note of the key) and outlines its 7th chord.';L.push(st)})}
  if(gi>=6){const k=min[0],{r,o}=place(pcN(k),gi>=7?2:1),pc=((pcN(k)-tr)%12+12)%12;const st=S(null,{sec:'scale',pc,type:'dim7',oct:o,root:r-tr,bpm});st.t=`Diminished 7th starting on ${k}, ${o} octave${o>1?'s':''}`;st.f='Minor 3rds all the way: listen for the same interval every time.';L.push(st)}
  if(gi>=5)sS(maj[0],'major',want,{pat:'thirds'});
  P[g]=L});
 PATHS[id]=P;
 /* where the pieces may sit: the same written ranges, in sounding pitch, and the grade's keys named in concert pitch */
 SQ_RANGE[id]={};SQ_KEYS[id]={};
 for(const g of GK){SQ_RANGE[id][g]=WIND_W[id][g].map(w=>w-tr);
  SQ_KEYS[id][g]=WIND_K[g].map((s,mi)=>s.split(' ').map(n=>(mi?MINN:MAJN)[((pcN(n)-tr)%12+12)%12]).join(' '))}
}
/* what each grade introduces */
GINFO.altosax={prelim:{focus:['Putting the saxophone together: reed, mouthpiece, neck and sling','Embouchure: top teeth on the mouthpiece, lower lip over the bottom teeth; a steady stream of air','Written B, A and G with the left hand, then C to F with the right'],books:[]},
 g1:{focus:['The octave key: the same fingers an octave higher','Tonguing: the tip of the tongue on the tip of the reed','Middle C, F and B♭ (the bis key)'],books:[]},
 g2:{focus:['Other B♭ fingerings: bis, first finger of each hand, and the side key','Slurring across the octave break','Even tone down to low C'],books:[]},
 g3:{focus:['The little-finger keys: low C♯, B and B♭','Staccato and accents','Four-bar phrases in one breath'],books:[]},
 g4:{focus:['Palm keys: high D, E♭, E and F','Chromatic fingerings for smooth runs','Dynamics from pp to ff while staying in tune'],books:[]},
 g5:{focus:['The full written range, low B♭ to high F','Mixed articulation: slurred and tongued patterns','Vibrato from the jaw, slow and even'],books:[]},
 g6:{focus:['Tuning tendencies across the range and how to adjust with the air and the mouth','First double tonguing','Classical and jazz phrasing: straight and swung quavers'],books:[]},
 g7:{focus:['Agility across the whole range in all keys','Soft low notes and full high notes','Jazz articulation: ghost notes and off-beat accents'],books:[]},
 g8:{focus:['A full, even tone across the whole range','Double tonguing at speed','Classical saxophone style and jazz phrasing side by side'],books:[]}};
GINFO.trumpet={prelim:{focus:['Buzzing on the mouthpiece; the mouthpiece in the middle of the lips','Breathing: a full, relaxed breath and a steady stream of air','Open C and G, then the first valve combinations'],books:[]},
 g1:{focus:['All seven valve combinations','Tonguing with “too” and steady air','Written low G up to D in the stave'],books:[]},
 g2:{focus:['Lip slurs between the notes of one valve combination','The 3rd-valve slide for low D and C♯','Up to E at the top of the stave'],books:[]},
 g3:{focus:['Staccato and accents','Low F♯ with the 3rd-valve slide out','Four-bar phrases in one breath'],books:[]},
 g4:{focus:['Up to G above the stave','Faster lip slurs','Dynamics from pp to ff without forcing'],books:[]},
 g5:{focus:['Up to A above the stave','The 5th harmonic (D, E♭, E) runs flat: lifting it with the air','Mixed articulation: slurred and tongued patterns'],books:[]},
 g6:{focus:['Double tonguing (“tu-ku”)','Endurance: resting as much as you play','Classical and jazz phrasing: straight and swung quavers'],books:[]},
 g7:{focus:['Up to C above the stave','Flexibility across the whole range in all keys','Reading parts written for trumpet in C'],books:[]},
 g8:{focus:['A full, even tone and endurance across the whole range','Double tonguing at speed','Baroque, Romantic and jazz trumpet styles'],books:[]}};
/* theory lines for each instrument */
{const T={altosax:{prelim:['The alto saxophone is in E♭: a written C sounds the E♭ a major 6th lower.'],
  g1:['Written and concert pitch: to find the sounding note, go down a major 6th.'],g2:['Leger lines above the stave for the notes with the octave key.'],
  g3:['The alto sax part has three more sharps (or three fewer flats) than the concert key.'],g4:['Reading up to high F above the stave (the palm-key notes).'],
  g5:['Swing quavers: written evenly, played long-short in jazz.'],g6:['Chord symbols in concert pitch and in alto sax pitch.'],
  g7:['Transposing a concert part at sight: up a major 6th.'],g8:['Notes above high F (altissimo) extend the range beyond this course.']},
 trumpet:{prelim:['The trumpet is in B♭: a written C sounds the B♭ a tone lower.'],
  g1:['Each valve lowers the pitch: valve 2 by a semitone, valve 1 by a tone, valve 3 by a tone and a half.'],g2:['The harmonic series: the notes you can play on one valve combination.'],
  g3:['The trumpet part has two more sharps (or two fewer flats) than the concert key.'],g4:['Reading leger lines above the stave, up to G.'],
  g5:['Swing quavers: written evenly, played long-short in jazz.'],g6:['Chord symbols in concert pitch and in B♭ trumpet pitch.'],
  g7:['Parts for trumpet in C: play them a tone higher than written.'],g8:['Trumpets in other keys (D, E♭, piccolo) and how their parts are written.']}};
 for(const g in SQ_THEORY){const X=SQ_THEORY[g];if(X&&X.inst)for(const id in T)if(!X.inst[id])X.inst[id]=T[id][g]||[]}}
}

/* saved progress is keyed by each step's position when it was first added, so new steps never take over old ticks */
for(const id in PATHS)for(const g of GRADE_KEYS)(PATHS[id][g]||[]).forEach((st,i)=>{if(!st.oid)st.oid=g+':'+i});
stepId=function(g,i){const st=((PATHS[inst.id]||{})[g]||[])[i];return st&&st.oid||g+':'+i};
/* ===== Learning sequence, round 2 (Dec 2026): a fourth piece at every grade for every instrument, pieces written for the
   alto sax and trumpet, short studies at Grades 1 to 4, and keys at the top grades that sit well on each instrument.
   Published graded courses informed the level of each grade only; every piece here is original to Strings Coach. ---- */
SQ_PIECES.push(
{id:'pr-d',g:'prelim',slot:'D',t:'Robot Parade',style:'Cartoon march (short, detached notes)',term:'Moderato',mode:'maj',ts:[4,4],bpm:84,form:['A','B','A','C'],formName:'A B A C',
 f:'Play the dotted notes short and light, and count the rests out loud the first few times: the silences are part of the tune.',
 th:['A dot above or below a note (staccato) means short and detached.','A rest is a silent beat. It is counted just like a note.','Sections A and B are four bars each; A comes back, and C ends the piece on the key note.'],
 S:{A:'@mf 1q! 1q! 5q! rq | 3q! 3q! 1q! rq | 2q! 3q! 4q! 5q! | 5h rh |',B:'@p 5q! 4q! 3q! rq | 4q! 3q! 2q! rq | @< 3q! 4q! 5q! 6q! | @f 5h rh |',C:'@mf 1q! 1q! 5q! rq | 3q! 3q! 1q! rq | 2q 4q 3q 2q | 1h rh |'}},
{id:'g1-d',g:'g1',slot:'D',t:'Island Calypso',style:'Calypso (Caribbean)',term:'Allegretto',mode:'maj',ts:[4,4],bpm:100,form:['A','B','A'],formName:'A B A (ternary)',
 f:'The quaver–crotchet–quaver pattern is a syncopation: the crotchet starts half-way through a beat. Clap it first, then play it with a bounce.',
 th:['Syncopation puts the stress between the beats. Here the crotchet starts on the “and” of beat 1.','Calypso comes from Trinidad and Tobago; its bouncy off-beat rhythms are heard in steel bands.','The form is A B A (ternary): the opening tune comes back after a contrasting middle.'],
 S:{A:"@mf 1e 3q 5e rq 5q | 6e 5q 3e rq 1q | 2e 4q 6e rq 5q | 5e 4q 2e rq 7,q | 1e 3q 5e rq 5q | 6e 5q 3e rq 1'q | 7e 6q 5e 4q 2q | 1h rh |",
    B:"@p 4q 6q 4e 6q 4e | 5h 3h | 2q 4q 2e 4q 2e | 3h 1h | @< 4q 6q 4e 6q 4e | 5q 1'q 7q 6q | @f 5e 4q 2e 7,q 2q | 1h rh |"}},
{id:'g2-d',g:'g2',slot:'D',t:'Starlight Theme',style:'Film theme',term:'Andante',mode:'maj',ts:[4,4],bpm:76,form:['A','B','A2'],formName:'A B A (ternary)',
 f:'Think of a film score: long, singing notes, and the wide leaps (a 6th, an octave) placed with care. Follow every hairpin.',
 th:['Film themes often open with a wide leap, here a 5th, then a 6th, then an octave, to sound big and hopeful.','The first A section ends on the 5th (an imperfect cadence, unfinished); the last ends on the key note (a perfect cadence).','Hairpins: < means grow louder, > means grow softer.'],
 S:{A:"@mp 1h( 5h) | 6q( 5q 3h) | 4h( 1'h) | 7w | 6h( 5h) | 4q( 3q 1h) | 2q( 3q 4q 6q) | 5w |",
    B:"@< 1'h( 7q 6q) | @f 2'h 1'h | 7q( 6q 5q 4q) | @> 3h 5h | @mp 1'h( 5h) | 6q( 5q 4q 3q) | 2q( 4q 7,q 2q) | 1w |",
    A2:"@mp 1h( 5h) | 6q( 5q 3h) | 4h( 1'h) | 7w | 6h( 5h) | 4q( 3q 1h) | 2q( 3q 4q 7,q) | 1w |"}},
{id:'g3-d',g:'g3',slot:'D',t:'Clockwork Rag',style:'Ragtime',term:'Not too fast',mode:'maj',ts:[2,4],bpm:76,form:['A','A','B','A'],formName:'A A B A',pref:{violin:['G','D','A'],cello:['C','D','G'],bass:['D','G','A'],guitar:['G','C','D']},
 f:'Keep a steady “oom-pah” beat in your head. The groups of four semiquavers are chromatic: learn them slowly and evenly before the tempo goes up.',
 th:['Semiquavers: four to a crotchet beat.','Ragtime (around 1900, USA) sets a syncopated tune over a steady march-like beat.','Chromatic notes: the sharps in bar 1 fill the gaps between scale notes, a semitone at a time.'],
 S:{A:"@mf 3s 4s #4s 5s 6e! 5e! | 1'e 6q 5e | 3s 4s #4s 5s 6e! 5e! | 4e 2q 7,e | 2s #2s 3s 4s 5e! 4e! | 7e 5q 4e | 3e! 1e! 5e! 3e! | 1q rq |",
    B:"@f 4e! 6e! 1'e! 6e! | 5s 6s 5s #4s 5q | 4e! 6e! 1'e! 6e! | 5h | 2e! 4e! 6e! 4e! | 3s 4s 3s #2s 3q | 2s 3s 4s 5s 6e 7e | 1'q rq |"}},
{id:'g4-d',g:'g4',slot:'D',t:'Pulse Machine',style:'Minimalism',term:'Steady and even',mode:'dor',ts:[4,4],bpm:100,form:['A','B','C','D'],formName:'Four sections over a steady pulse',pref:{violin:['D','A','G','E'],cello:['D','G','A','C'],bass:['E','A','D'],guitar:['E','A','D']},
 f:'Minimalist music repeats small patterns and changes them a little at a time. Count the repeats, keep every note exactly even, and let the dynamics do the shaping.',
 th:['Minimalism (from the 1960s) builds music from short repeated patterns that change slowly.','The Dorian mode is a minor scale with a raised 6th; you hear it in bars 5 and 6.','Section C sets long notes against the pulse you have been playing, so you must keep counting it in your head.'],
 S:{A:"@p 1e 5e 3e 5e 1e 5e 3e 5e | 1e 5e 3e 5e 1e 5e 3e 5e | 1e 5e 4e 5e 1e 5e 4e 5e | 1e 5e 4e 5e 1e 5e 4e 5e | 1e 6e 4e 6e 1e 6e 4e 6e | 1e 6e 4e 6e 1e 6e 4e 6e | 7,e 5e 2e 5e 7,e 5e 2e 5e | 7,e 5e 2e 5e 7,e 5e 2e 5e |",
    B:"@< 1s 3s 5s 3s 1s 3s 5s 3s 1s 3s 5s 3s 1s 3s 5s 3s | 1s 3s 5s 3s 1s 3s 5s 3s 1s 3s 5s 3s 1s 3s 5s 3s | 1s 4s 6s 4s 1s 4s 6s 4s 1s 4s 6s 4s 1s 4s 6s 4s | 1s 4s 6s 4s 1s 4s 6s 4s 1s 4s 6s 4s 1s 4s 6s 4s | 7,s 2s 4s 2s 7,s 2s 4s 2s 7,s 2s 4s 2s 7,s 2s 4s 2s | 7,s 2s 5s 2s 7,s 2s 5s 2s 7,s 2s 5s 2s 7,s 2s 5s 2s | 1s 3s 5s 1's 1s 3s 5s 1's 1s 3s 5s 1's 1s 3s 5s 1's | @mf 1s 3s 5s 1's 1s 3s 5s 1's 1s 3s 5s 1's 1s 3s 5s 1's |",
    C:"@f 5h 1'h | 7h 5h | 4h 6h | 5w | 3h 5h | 4h 2h | 7,h 2h | 1w |",
    D:"@mf 1e 5e 3e 5e 1e 5e 3e 5e | 1e 5e 4e 5e 1e 5e 4e 5e | 1e 6e 4e 6e 1e 6e 4e 6e | 7,e 5e 2e 5e 7,e 5e 2e 5e | @> 1e 5e 3e 5e 1e 5e 3e 5e | 1e 5e 3e 5e 1e 5e 3e 5e | 1e 5e 3e 5e 1h | @pp 1w |"}},
{id:'g5-d',g:'g5',slot:'D',t:'Wedding Freylekhs',style:'Klezmer (Eastern European Jewish dance music)',term:'Allegro',mode:'phr',ts:[4,4],bpm:112,form:['A','A','B','B','A'],formName:'A A B B A',pref:{violin:['E','A','D'],cello:['D','A','G'],bass:['E','A','D'],guitar:['E','A','B']},
 f:'The long–long–short rhythm (3 + 3 + 2 quavers) drives the dance. Make the semiquaver turns quick and light, like a laugh in the sound.',
 th:['This scale is the Phrygian mode with a raised 3rd (sometimes called freygish): a flattened 2nd and a major 3rd give it its colour.','The bulgar rhythm groups the eight quavers of a 4/4 bar as 3 + 3 + 2.','Klezmer is the dance music of Jewish weddings in Eastern Europe; melodies are decorated with quick turns and slides.'],
 S:{A:"@f 1q. #3q. 5q | 4e #3e 2e #3e 1h | 5q. 6q. 5q | 4s 5s 4s #3s 2e 1e #3h | 1q. #3q. 5q | 6e 5e 4e #3e 4q 5q | 4e( #3e 2e) 1e #3e 2e 1e 7,e | 1h rh |",
    B:"@mf 4q. 6q. 1'q | 2'e 1'e 7e 6e 5h | 4q. 6q. 1'q | 7s 1's 7s 6s 5e 4e #3h | @< 4e 5e 6e 7e 1'e 7e 6e 5e | @f 4e 5e 6e 5e 4e #3e 2e #3e | 1e 2e #3e 4e 5e 4e #3e 2e | 1h rh |"}},
{id:'g6-d',g:'g6',slot:'D',t:'Second-Line Funk',style:'Funk',term:'Funky, in time',mode:'mix',ts:[4,4],bpm:96,form:['A','B','A','C','B','A'],formName:'Riff, horn hits and break',pref:{violin:['D','A','G'],cello:['G','C','D'],bass:['E','A','G'],guitar:['E','A','D']},
 f:'Funk lives on the semiquaver grid: feel all four semiquavers in every beat, even in the rests. Short notes stay short; the silences are the groove.',
 th:['A dotted quaver and a semiquaver fill one beat; the semiquaver pushes into the next note.','Funk (from the late 1960s) layers short, syncopated riffs over a steady semiquaver pulse.','The Mixolydian mode (a major scale with a flattened 7th) gives the bluesy sound of the riff.'],
 S:{A:"@mf 1e.! 1s 7,e! 1e rs 3s 4s 5s re 1'e! | 7e! 5e rs 4s 3e 1q rq | 1e.! 1s 7,e! 1e rs 3s 4s 5s re 1'e! | 7e! 5e rs 4s 3e 5q rq | 4e.! 4s 3e! 4e rs 6s 7s 1's re 2'e! | 1'e! 6e rs 4s 3e 4q rq | 1e.! 1s 7,e! 1e rs 3s 4s 5s re 1'e! | 7e! 5e rs 3s 2e 1q rq |",
    B:"@f 5e! rs 5s 7e! 1'e! rh | 4e! rs 4s 6e! 7e! rh | 5e! rs 5s 7e! 1'e! re 1'e 7e 5e | 4h. rq | 5e! rs 5s 7e! 1'e! rh | 4e! rs 4s 6e! 7e! rh | 2's 1's 7s 5s 4s 3s 2s 1s 7,e 1e rq | 1h rh |",
    C:"@mp 1s( 3s 5s 7s) 1's( 7s 5s 3s) 4s( 6s 1's 6s) 5q | 4s( 6s 1's 2's) 1's( 6s 4s 6s) 5h | @< 1s( 3s 5s 7s) 1's( 7s 5s 3s) 4s( 6s 1's 6s) 5q | 4e 5e 6e 7e @f 1'h | @mf 2'e! 1'e! 7e! 5e! 4e! 5e! 7e! 1'e! | 2'e! 1'e! 7e! 5e! 4q rq | 3s 4s 5s 7s 1's 2's 1's 7s 5e 4e 3e 2e | 1h rh |"}},
{id:'g7-d',g:'g7',slot:'D',t:'Late-Night Jazz Waltz',style:'Jazz waltz',term:'Medium swing in 3',mode:'min',ts:[3,4],bpm:120,form:['A','B','A','S1','S2','B','A','C'],formName:'A B A, two solo choruses, B A and coda',pref:{violin:['D','G','A','E'],cello:['D','G','A','C'],bass:['E','A','D','G'],guitar:['A','E','D','B']},
 f:'Swing the quavers and feel one strong pulse per bar. The chromatic notes lean into the note after them: give that next note the weight.',
 th:['The middle choruses (bars 49–80) are a written-out solo over the same chords, the way a jazz player would improvise.','A jazz waltz is swing in 3/4: one big beat to the bar, with the quavers played long–short.','Chromatic approach notes, such as the raised 4th in bar 10, lead a semitone into a chord note.','Section B moves to the relative major and back; the coda fades on the tonic chord.'],
 S:{A:"@mp 5,q 1q 3q | 5h 4e 3e | 2q 4q 6q | 5h. | 4q 6q 1'q | 3'h 2'e 1'e | 6q #7q 2'q | 1'h. | 1'e( 7e) 6e( 5e) 4q | 3e( 4e) #4e( 5e) 6q | 2'q. 1'e 7q | 6h. | 5e( 6e) 7e( 1'e) 2'q | 3'q. 2'e 1'q | 2q #7,q 2q | 1h. |",
    B:"@mf 3q 5q 7q | 2'h 1'e 7e | 6q 1'q 3'q | 2'h. | 4q 6q 1'q | 3'q. 2'e 1'q | 7e( 6e) 5e( 4e) 3q | 2h. | @< 3e 4e 5e 6e 7e 1'e | 2'q 1'q 7q | 6e 7e 1'e 2'e 3'e 2'e | @f 1'h. | @mp 7q. 6e 5q | 4q 3q 2q | #7,q 2q 4q | 5h. |",
    S1:"@mf 1e( 2e) 3e( #4e) 5q | 1'q. 7e 6q | 4e( 5e) 6e( #6e) 7q | 2'h 1'e 7e | 6q 1'e( 7e) 6e( 5e) | 4q 6q 1'q | 7e( 1'e) 2'e( 1'e) 7e( 6e) | 5h. | 4e( 3e) 4e( 5e) 6q | 1'q. 6e 4q | 3e( 4e) 5e( #5e) 6q | 1'h 7q | 6e( 5e) 4e( 3e) 2q | #7,q 2q 4q | 3e( 2e) 1e( #7,e) 2q | 1h. |",
    S2:"@f 5e( 1'e) 3'e( 2'e) 1'q | rq 7e( 1'e) 2'q | 3'e( 2'e) 1'e( 7e) 6e( 5e) | #4q 5h | 6e( 7e) 1'e( 2'e) 3'q | rq 2'e( 1'e) 7q | 6e( 5e) 4e( 3e) 2e( 3e) | 4h. | @mp 3e( 4e) 5e( 6e) 7q | 1'q. 7e 6q | 5e( #4e) 5e( 6e) 5e( 4e) | 3h. | @< 4e( 5e) 6e( 7e) 1'q | 2'q #7q 2'q | @> 1'e( 7e) 6e( 5e) 4e( 2e) | 1h. @= |",
    C:"@> 5q 3'q 2'q | 1'q 6q 4q | 3q 1q #7,q | 1h. | @p 5,q 1q 3q | 5h. | #7,h. | @pp 1h. |"}},
{id:'g8-d',g:'g8',slot:'D',t:'Passacaglia on a Falling Line',style:'Baroque passacaglia (variations over a ground)',term:'Largo, moving on',mode:'min',ts:[3,4],bpm:72,form:['V0','V1','V2','V3','V4','V5','V6','V7','V8'],formName:'Theme and eight variations over a ground',pref:{violin:['G','D','C'],cello:['C','D','G'],bass:['E','G','D'],guitar:['A','E','D']},
 f:'Every variation keeps the same eight-bar harmony. Plan the whole arc: each variation a little busier, the legato variation as the calm before the finale.',
 th:['A passacaglia repeats a bass line (a ground) while the music above it changes.','The ground falls step by step: 1, 7, 6, 5, then 4, 6, 5 and home to 1.','Variation 4 uses the melodic minor going up (raised 6th and 7th); the double stops in variation 6 are chords of the ground.'],
 S:{V0:"@mf 1h. | 7,h. | 6,h. | 5,h. | 4,h. | 6,h. | 5,h. | 1h. |",
    V1:"@mp 1q 3q 5q | 7,q 2q 4q | 6,q 1q 3q | 5,q #7,q 2q | 4,q 6,q 1q | 6,q 1q 3q | 5,q #7,q 2q | 1h. |",
    V2:"1e 3e 5e 3e 1'e 5e | 7,e 2e 4e 2e 7e 4e | 6,e 1e 3e 1e 6e 3e | 5,e #7,e 2e #7,e 5e 2e | 4,e 6,e 1e 6,e 4e 1e | 6,e 1e 3e 1e 6e 3e | 5,e #7,e 2e 4e 3e 2e | 1h. |",
    V3:"@mf 5q. 4e 3q | 4q. 3e 2q | 3q. 2e 1q | 2q. 1e #7,q | 1q. 7,e 6,q | 1q. 2e 3q | 2q. 1e #7,q | 1h. |",
    V4:"1s 2s 3s 4s 5s 6s 5s 4s 3s 2s 1s 3s | 7,s 1s 2s 3s 4s 5s 4s 3s 2s 1s 7,s 2s | 6,s 7,s 1s 2s 3s 4s 3s 2s 1s 7,s 6,s 1s | 5,s 6,s #7,s 1s 2s 3s 2s 1s #7,s 6,s 5,s #7,s | 4,s 5,s 6,s 7,s 1s 2s 1s 7,s 6,s 5,s 4,s 6,s | 6,s 7,s 1s 2s 3s 4s 3s 2s 1s 7,s 6,s 1s | 5,s #6,s #7,s 1s 2s 3s 4s 3s 2s 1s #7,s 2s | 1h. |",
    V5:"@f 1s 3s 5s 1's 3's 1's 5s 3s 1s 3s 5s 1's | 7,s 2s 4s 7s 2's 7s 4s 2s 7,s 2s 4s 7s | 6,s 1s 3s 6s 1's 6s 3s 1s 6,s 1s 3s 6s | 5,s #7,s 2s 5s #7s 5s 2s #7,s 5,s #7,s 2s 5s | 4,s 6,s 1s 4s 6s 4s 1s 6,s 4,s 6,s 1s 4s | 6,s 1s 3s 6s 1's 6s 3s 1s 6,s 1s 3s 6s | 5,s #7,s 2s 4s 5s 4s 2s #7,s 5,s #7,s 2s #7,s | 1h. |",
    V6:"@mf 1+3h 3+5q | 2+4h 7,+2q | 1+3h 3+6q | #7,+2h 2+5q | 1+4h 4+6q | 1+3h 3+6q | #7,+2q 2+4q #7,+2q | 1+3h. |",
    V7:"@p 5h( 1'q | 2'h 7q) | 1'h( 3'q | 2'h #7q) | 1'h( 6q | 1'h 3'q) | 2'q( 1'q #7q) | 1'h. |",
    V8:"@f 1e 5e 1'e 5e 3'e 1'e | 7,e 4e 7e 4e 2'e 7e | 6,e 3e 6e 3e 1'e 6e | 5,e 2e #7e 2e 2'e #7e | 4,e 1e 4e 6e 1'e 6e | 6,e 3e 6e 1'e 3'e 1'e | @ff 5,q #7,q 2q | 1h. |"}},
/* pieces written for the alto sax and trumpet: they take the place of the fiddle tunes, and fill the gaps at Grades 3 and 8 */
{id:'g2-cw',g:'g2',slot:'C',for:'winds',t:'Lazy River Blues',style:'Blues (12-bar)',term:'Easy swing',mode:'mix',ts:[4,4],bpm:84,form:['A','B'],formName:'12-bar blues, played twice',
 f:'Swing the quavers (long–short). Tongue the repeated notes lightly with a soft “du”, and take your breaths in the rests.',
 th:['The 12-bar blues uses chords I, IV and V in a fixed 12-bar order.','Chorus 2 is a riff: a short phrase repeated, then answered (call and response).','The flattened 3rd (b3) slides up to the major 3rd: a blue note.'],
 S:{A:"@mf 1q 3q 5q 7q | 6h 5h | 1q 3q 5q 3q | 1h rh | 4q 6q 1'q 6q | 4h rh | 1q 3q 5q 7q | 5h rh | 5q 7q 2'q 7q | 4q 6q 1'q 6q | 1q b3q 3q 5q | 5h 2q 4q |",
    B:"@f 1e 1e b3e 3e 5q rq | 1e 1e b3e 3e 5q rq | 1e 1e b3e 3e 5e 6e 7e 6e | 5h rh | 4e 4e b6e 6e 1'q rq | 4e 4e b6e 6e 1'q rq | 1e 1e b3e 3e 5q rq | 1e 1e b3e 3e 5q rq | 5e 5e 7e #7e 2'q rq | 4e 4e 6e #6e 1'q rq | 1q 3q 5q 3q | 1h rh |"}},
{id:'g3-cw',g:'g3',slot:'C',for:'winds',t:'Fanfare and Chorale',style:'Brass-band fanfare and chorale',term:'Maestoso, then legato',mode:'maj',ts:[4,4],bpm:92,form:['A','B','A','B2'],formName:'A B A B',
 f:'Fanfare: short, ringing notes with a crisp “tu”, the semiquaver tucked tight against the next note. Chorale: one breath per two bars, smooth and connected.',
 th:['A fanfare is built from the notes of the tonic and dominant chords, the notes early natural trumpets could play.','The dotted quaver and semiquaver (♪. ♬) give the fanfare its snap.','A chorale is a slow hymn-like melody; the breath marks fall at the ends of its phrases.'],
 S:{A:"@f 1e.! 1s 1e.! 1s 3q 5q | 5e.! 5s 5e.! 5s 1'h | 6e.! 6s 5e.! 4s 3q 1q | 2e.! 2s 2e.! 2s 5,h | 1e.! 1s 3e.! 5s 1'q 5q | 6e! 5e! 4e! 3e! 4q 6q | 5e.! 4s 3e.! 2s 1q 5,q | 1h rh |",
    B:"@p 3h( 4h) | 5h 3h | 4h( 2h) | 3w | @< 5h( 6h) | @mf 5h 1'h | 7h( 6h) | 5w |",
    B2:"@p 3h( 4h) | 5h 3h | 4h( 2h) | 3w | 1h( 4h) | 3h 2h | 2h( 7,h) | 1w |"}},
{id:'g6-cw',g:'g6',slot:'C',for:'winds',t:'Midnight Ballad',style:'Jazz ballad',term:'Slow, rubato',mode:'maj',ts:[4,4],bpm:63,form:['A','A2','B','A3','B','A3'],formName:'A A B A (32-bar song form) with an extra bridge and last A',
 f:'Use a warm, full tone at soft dynamics and let the long notes bloom. The semiquaver run in the bridge is a fill: free in time, landing on the beat.',
 th:['The 32-bar song form (A A B A) is the shape of many jazz standards; B is the bridge.','The major 7th (bar 4) and the 6th give the ballad its soft jazz colour.','The bridge moves to the subdominant (IV) and climbs to the highest notes of the piece.'],
 S:{A:"@mp 3h 2q 1q | 5,h. 6,q | 1q 2q 3q 5q | 7h 6h | 6q 5q 4q 3q | 2h b3e 3e 5e 7e | 6w | rq 1q 2q 3q |",
    A2:"@mp 3h 2q 1q | 5,h. 6,q | 1q 2q 3q 5q | 7h 6h | 6q 5q 4q #4q | 5q 3q 2q 1q | 1w | rw |",
    B:"@mf 4q 5q 6q 1'q | 3'h 2'h | 1'q 6q 4q 2q | 5w | @< 5q 6q 7q 2'q | 4'h 3'h | @f 2's 1's 7s 6s 5s 4s 3s 2s 1q #2q | @mp 3h 2h |",
    A3:"@mp 3h 2q 1q | 5,h. 6,q | 1q 2q 3q 5q | 7h 6h | 6q 5q 4q 3q | 2q 4q 7,q 2q | 1w | rw |"}},
{id:'g8-bw',g:'g8',slot:'B',for:'winds',t:'Concert Study: Updraft',style:'Concert study',term:'Allegro con brio',mode:'min',ts:[4,4],bpm:108,form:['A','B','A','C'],formName:'A B A and coda',
 f:'Slur two, tongue two: keep the tongued notes as light as the slurred ones. In the wide arpeggios, keep the air fast and the throat open so the top notes speak.',
 th:['The articulation pattern “slur two, tongue two” runs through section A.','The arpeggio bars (5 to 7) leap a 6th or more at a time, like lip slurs.','Section B moves to the relative major and builds back to the dominant; the coda drives home with repeated tonic arpeggios.'],
 S:{A:"@f 1s( 2s) 3s! 4s! 5s( 4s) 3s! 2s! 1s( 3s) 5s! 1's! 5q | 6s( 5s) 4s! 3s! 2s( 3s) 4s! 5s! 6s( 7s) 1's! 2's! 1'q | 3's( 2's) 1's! 7s! 6s( 5s) 4s! 3s! 2s( 4s) 6s! #7s! 1'q | #7e! 5e! 2e! #7,e! 1h | @mp 5s( 1's 5s 3s) 5s( 1's 5s 3s) 4s( 1's 4s 1s) 4s( 1's 4s 1s) | 3s( 1's 3s 1s) 3s( 1's 3s 1s) 2s( #7s 5s #7,s) 2s( #7s 5s #7,s) | 1s( 3s 5s 1's) 3's( 1's 5s 3s) 4s( 6s 1's 4's) 3's( 1's 6s 4s) | 2s( 3s 4s 5s) 6s( 5s 4s 3s) 2h | @f 1s( 2s) 3s! 4s! 5s( 4s) 3s! 2s! 1s( 3s) 5s! 1's! 5q | 6s( 5s) 4s! 3s! 2s( 3s) 4s! 5s! 6s( 7s) 1's! 2's! 1'q | @< 3'e! 1'e! 5e! 1'e! 4'e! 1'e! 6e! 1'e! | @ff 5'h #7e( 1'e 2'e #7e) | @mf 1's( 7s 6s 5s) 4s( 3s 2s 1s) #7,s( 1s 2s 3s) 4s( 5s 6s #7s) | 1's! 1's! 1's! 1's! 1'e.! 1's! 1'e! 5e! 3e! 1e! | 2s( 4s 6s #7s) 2's( #7s 6s 4s) 2q #7,q | 1h rh |",
    B:"@p 3h.( 5q | 7h 6q 5q) | 4h.( 6q | 1'h 7q 6q) | 5q( 3q 1'q 7q | 6q 4q 2'q 1'q) | 7s( 6s 5s 4s) 3s( 2s 1s 7,s) 6,s( 7,s 1s 2s) 3s( 4s 5s 6s) | 7w | @mf 3e! 5e! 7e! 5e! 2'e! 7e! 5e! 7e! | 1'e! 6e! 4e! 6e! 1'e! 3'e! 1'e! 6e! | 7e! 5e! 2e! 5e! 7e! 2'e! 7e! 5e! | 3q 2q #7,h | @< 1s( 2s 3s 4s) 5s( 6s #7s 1's) 2's( 3's 4's 5's) 4's( 3's 2's 1's) | #7s( 1's 2's 3's) 2's( 1's #7s 6s) 5s( 4s 3s 2s) 1s( #7,s 2s #7,s) | @f 5,q 5,e! 5,e! #7,q 2q | 5h rh |",
    C:"@mp 1s( 3s 5s 3s) 1s( 3s 5s 3s) 1s( 3s 5s 3s) 1s( 3s 5s 3s) | 2s( 4s 6s 4s) 2s( 4s 6s 4s) 2s( 4s 6s 4s) 2s( 4s 6s 4s) | #7,s( 2s 4s 2s) #7,s( 2s 4s 2s) #7,s( 2s 5s 2s) #7,s( 2s 5s 2s) | 1s( 3s 5s 1's) 3's( 1's 5s 3s) 1h | @< 3s( 5s 1's 5s) 3s( 5s 1's 5s) 4s( 6s 1's 6s) 4s( 6s 1's 6s) | 5s( #7s 2's #7s) 5s( #7s 2's #7s) 5s( 1's 3's 1's) 5s( 1's 3's 1's) | @f 4s( 6s 1's 4's) 2s( 4s #7s 2's) 5'q #7q | 1'h rh | @ff 1'e! 5e! 3e! 5e! 1'e! 3'e! 5'q | 4'e! 2'e! #7e! 2'e! 4'e! 2'e! #7q | 3'e! 1'e! 5e! 1'e! 3'e! 1'e! 5q | 2's( 1's #7s 6s) 5s( 4s 3s 2s) 1s( #7,s 2s 4s) 3s( 2s 1s #7,s) | @mf 1h 5,h | @> 1h 5,h | 3h 2h | @p 1w |"}},
/* short studies: one technique at a time, Grades 1 to 4, for every instrument */
{id:'g1-t',g:'g1',slot:'T',t:'Study in even quavers',style:'Technical study',term:'Moderato',mode:'maj',ts:[4,4],bpm:80,form:['A','B'],formName:'Study',
 f:'Count “1 and 2 and”. Every quaver the same length and the same weight; the rests are exact.',
 th:['Two quavers fill one crotchet beat.','Scale steps (bars 1 and 3) alternate with broken chords (bars 2 and 4).'],
 S:{A:"@mf 1e 2e 3e 4e 5e 4e 3e 2e | 1e 3e 5e 3e 1q rq | 2e 3e 4e 5e 6e 5e 4e 3e | 2e 4e 6e 4e 2q rq | 3e 4e 5e 6e 7e 6e 5e 4e | 3e 5e 1'e 5e 3q rq | 4e 3e 2e 1e 7,e 1e 2e 7,e | 1h rh |",
    B:"@p 5e 4e 3e 2e 1e 2e 3e 4e | 5e 3e 1e 3e 5q rq | 6e 5e 4e 3e 2e 3e 4e 5e | 6e 4e 2e 4e 6q rq | @< 5e 6e 7e 1'e 2'e 1'e 7e 6e | @f 5e 3e 1e 3e 5q rq | 4e 3e 2e 1e 7,e 1e 2e 7,e | 1h rh |"}},
{id:'g2-t',g:'g2',slot:'T',t:'Study in slurs and staccato',style:'Technical study',term:'Moderato',mode:'maj',ts:[4,4],bpm:84,form:['A','B'],formName:'Study',
 f:'“Slur two, separate two”: the slurred pair smooth, the separate notes short and light. Keep the beat steady when the pattern changes.',
 th:['A slur (curved line over different notes) means play them smoothly, in one movement.','Staccato dots mean short and detached.'],
 S:{A:"@mf 1e( 2e) 3e! 4e! 5e( 4e) 3e! 2e! | 1e( 3e) 5e! 3e! 1q rq | 2e( 3e) 4e! 5e! 6e( 5e) 4e! 3e! | 2e( 4e) 6e! 4e! 2q rq | 3e( 4e 5e 6e) 7e( 6e 5e 4e) | 3e( 5e) 1'e! 5e! 3q rq | 4e( 3e) 2e! 1e! 7,e( 1e) 2e! 7,e! | 1h rh |",
    B:"@p 5q( 4q) 3q! 2q! | 1e( 2e 3e 4e) 5h | 6q( 5q) 4q! 3q! | 2e( 3e 4e 5e) 6h | @< 5e! 6e! 7e! 1'e! 2'e( 1'e 7e 6e) | @f 5e( 3e) 1e! 3e! 5q rq | 4e( 3e) 2e( 1e) 7,e( 1e) 2e( 7,e) | 1h rh |"}},
{id:'g3-t',g:'g3',slot:'T',t:'Study in semiquavers',style:'Technical study',term:'Allegretto',mode:'maj',ts:[2,4],bpm:66,form:['A','B'],formName:'Study',
 f:'Count “1 e and a” for each beat. Start slowly (about 50) and raise the speed only while every semiquaver stays even.',
 th:['Four semiquavers fill one crotchet beat.','Section B mixes a quaver with two semiquavers, and two semiquavers with a quaver.'],
 S:{A:"@mf 1s 2s 3s 4s 5s 4s 3s 2s | 1s 3s 5s 3s 1q | 2s 3s 4s 5s 6s 5s 4s 3s | 2s 4s 6s 4s 2q | 3s 4s 5s 6s 7s 6s 5s 4s | 3s 5s 1's 5s 3q | 4s 3s 2s 1s 7,s 1s 2s 7,s | 1q rq |",
    B:"@p 1e 2s 3s 4e 5s 6s | 5s 6s 5e 4q | 3e 4s 5s 6e 7s 1's | 7s 1's 7e 6q | @< 5s 6s 7s 1's 2's 1's 7s 6s | @f 5e 3e 1q | 2s 3s 4s 2s 7,s 1s 2s 7,s | 1q rq |"}},
{id:'g4-t',g:'g4',slot:'T',t:'Study in dotted rhythms',style:'Technical study',term:'Allegro moderato',mode:'min',ts:[4,4],bpm:88,form:['A','B'],formName:'Study',
 f:'In the dotted quaver and semiquaver, keep the semiquaver short and late, right against the next note. The melodic minor rises with a raised 6th and 7th.',
 th:['A dotted quaver lasts three semiquavers; with its semiquaver it fills one beat.','The melodic minor scale raises the 6th and 7th going up (bar 4) and uses the natural notes coming down.'],
 S:{A:"@f 1e. 2s 3e. 4s 5q 1'q | 7e. 6s 5e. 4s 3h | 4e. 5s 6e. 7s 1'q 5q | #6e. #7s 1'e. 2's 1'h | 3'e.! 2's 1'e.! 7s 6e! 5e! 4e! 3e! | 2e. 3s 4e. 5s 6q #7q | 1'q 5q 3q 1q | #7,e( 1e 2e #7,e) 1h |",
    B:"@p 5q. 4e 3q. 2e | 1q. 2e 3h | 4q. 5e 6q. 5e | 4q. 3e 2h | @< 3e. 4s 5e. 6s #7e. 1's 2'e. 3's | @f 4'e( 3'e 2'e 1'e) #7e! 5e! 2e! #7,e! | 1e 3e 5e 3e #7,e 2e 4e 2e | 1h rh |"}});
/* ===== A Preliminary piece written for alto sax and trumpet (Dec 23 curriculum round 12): the first five notes of each instrument, in
   two-bar phrases with a breath after each. It takes Preliminary slot B for the winds. ===== */
SQ_PIECES.push({"id": "pr-bw", "g": "prelim", "slot": "B", "for": "winds", "t": "Long Notes at Sunrise", "style": "First wind piece", "term": "Moderato", "mode": "maj", "ts": [4, 4], "bpm": 80, "form": ["A", "B", "A2"], "formName": "A B A", "pref": {"": ["B♭"]}, "f": "Your first five notes: on trumpet written C, D, E, F, G; on alto sax written G, A, B, C, D. Take a full, relaxed breath in every rest and keep the sound steady to the end of each long note.", "th": ["Each phrase is two bars long and ends with a rest: that rest is where you breathe.", "The tune climbs and falls by step, so each new note is the next one up or down.", "Start each note with a soft “too” from the tongue, not with a push from the throat."], "S": {"A": "@mf 1h 2h | 3h. rq | 3h 2h | 1h. rq | 1q 2q 3q 4q | 5h. rq | 4q 3q 2q 3q | 1h. rq |", "B": "@p 5h 4h | 3h. rq | 4h 3h | 2h. rq | @< 3q 4q 5q 4q | 3h. rq @= | @> 4q 3q 2q 3q | 2h. rq @= |", "A2": "@mf 1h 2h | 3h. rq | 3h 2h | 1h. rq | 1q 2q 3q 4q | 5h. rq | 4q 3q 2q 7,q | 1w |"}});
/* ===== Double bass pieces in ABRSM bass keys (Dec 23 curriculum round 11): Preliminary slot C (E minor), the Grade 4 study (G minor) and Grade 6
   slot B (D major) had no key from the ABRSM double bass syllabus that fitted the bass's range, so the bass gets its own piece there. ===== */
SQ_PIECES.push({"id": "pr-cb", "g": "prelim", "slot": "C", "for": "bass", "t": "Deep Water", "style": "Folk-style song in a minor key", "term": "Andante", "mode": "min", "ts": [4, 4], "bpm": 84, "form": ["A", "B", "A2"], "formName": "A B A", "pref": {"bass": ["E"]}, "f": "E minor on the open E, A and D strings: let the open strings ring, and keep the bow (or the plucking finger) moving through each long note.", "th": ["E minor is the first minor key in the double bass Initial grade.", "The 7th note here is D, not D sharp: the natural minor, as in many folk songs.", "Each phrase ends with a rest, a place to lift and get ready."], "S": {"A": "@mf 1h 4h | 5q 4q 3h | 1h 4q 5q | 7h rh | 1'h 7q 5q | 4q 5q 3h | 4q 3q 2q 3q | 1h rh |", "B": "@p 4q 4q 5h | 7q 5q 4h | 3q 4q 5q 7q | 1'h rh | @< 1'q 7q 5q 7q | 1'h 3'h @= | @> 2'q 1'q 7q 5q | 4h rh @= |", "A2": "@mf 1h 4h | 5q 4q 3h | 1h 4q 5q | 7h rh | 1'h 7q 5q | 4q 3q 2q 3q | 2h 2q 3q | 1w |"}},{"id": "g4-tb", "g": "g4", "slot": "T", "for": "bass", "only": ["bass"], "t": "Shifting study in G minor", "style": "Technical study", "term": "Moderato", "mode": "min", "ts": [4, 4], "bpm": 76, "form": ["A", "B"], "formName": "Study", "pref": {"bass": ["G"]}, "f": "Shift on the slurred pairs: the finger that plays the first note slides lightly to the new position, then the next finger lands. In B the melodic minor rises with a raised 6th and 7th.", "th": ["A guide finger keeps contact with the string as the hand moves, so the shift is in tune.", "G minor is one of the three minor keys the ABRSM double bass syllabus brings in at Grade 4.", "The melodic minor raises the 6th and 7th going up and lowers them coming down."], "S": {"A": "@mf 1q( 2q) 3q( 4q) | 5h 1'h | 1'q( 2'q) 3'q( 4'q) | 5'h 1'h | 5'q( 4'q) 3'q( 2'q) | 1'h 5h | 5q( 4q) 3q( 2q) | 1w |", "B": "@mp 1q 2q 3q 4q | 5q #6q #7q 1'q | 2'q 3'q 4'q 5'q | 5'w | @< 5'q 4'q 3'q 2'q | 1'q 7q 6q 5q @= | @> 1'q 5q 3q 1q | #7,h 1h @= |"}},{"id": "g6-bb", "g": "g6", "slot": "B", "for": "bass", "t": "Sarabande and Double", "style": "Baroque dance with a variation", "term": "Lento, then Moderato", "mode": "maj", "ts": [3, 4], "bpm": 66, "form": ["S", "S2", "Dv", "Dv2", "S", "Co"], "formName": "Sarabande, its Double (a variation in running quavers), the Sarabande again and a coda", "pref": {"bass": ["D"]}, "f": "Lean on the second beat of each Sarabande bar, where the long note falls. In the Double, keep the quavers even and slur them in pairs and fours; the second Double climbs into thumb position.", "th": ["A sarabande is a slow Baroque dance in 3/4 whose weight falls on the second beat.", "A double is a Baroque variation that keeps the dance’s harmony and fills it with running notes.", "The highest notes, up to G3, are played in thumb position."], "S": {"S": "@mp 1q 3h | 5q 1'q. 7e | 6q 5h | 4q 3h | 2q 5q. 4e | 3q 1'q. 6e | 5q 4q 2q | 1h. |", "S2": "@mf 3q 5h | 1'q 3'q. 2'e | 1'q 7h | 6q 5h | @< 4q 6q. 1'e | 3'q 4'q. 3'e @= | @> 2'q 1'q 7q | 1'h. @= |", "Dv": "@mf 1e( 2e 3e 4e) 5e( 3e) | 5e( 6e 7e 1'e) 2'e( 1'e) | 6e( 5e 4e 3e) 5e( 4e) | 4e( 3e 2e 1e) 3e( 2e) | 2e( 3e 4e 5e) 6e( 4e) | 3e( 4e 5e 6e) 1'e( 6e) | 5e( 4e 3e 2e) 4e( 2e) | 1h. |", "Dv2": "@f 3'e( 2'e 1'e 7e) 1'e( 3'e) | 4'e( 3'e 2'e 1'e) 2'e( 4'e) | 3'e( 2'e 1'e 7e) 6e( 5e) | 4e( 5e 6e 7e) 1'e( 2'e) | @< 3'e( 4'e 3'e 2'e) 1'e( 7e) | 6e( 7e 1'e 2'e) 3'e( 4'e) @= | @> 3'e( 2'e 1'e 7e) 6e( 5e) | 1'h. @= |", "Co": "@p 1'q 5h | 4q 2h | 5,q 7,h | 1h. |"}});
/* ===== Guitar bass lines (Dec 22 curriculum round 10): Grade 1-5 guitar pieces get a bass note under the tune on the main beats, from the
   harmony the tune implies. Grade 1 uses open bass strings only; Grade 2 stays in 1st position; from Grade 3 the bass can change at the half bar.
   Shared pieces get a guitar-only copy (<id>-g, ticks carry over); the guitar's own pieces change in place. ===== */
{const GB_OWN={"g1-cg": {"A": "@mf 5,+1e 3e 5e 6e 7e 6e 5e 3e | 5,+1e 3e 5e 6e 7e 6e 5e 3e | 5,+1e 3e 5e 6e 7e 6e 5e 3e | 5,+1e 3e 5e 6e 7e 6e 5e 3e | 1+4e 6e 1'e 2'e b3'e 2'e 1'e 6e | 1+4e 6e 1'e 2'e b3'e 2'e 1'e 6e | 5,+1e 3e 5e 6e 7e 6e 5e 3e | 5,+1e 3e 5e 6e 7e 6e 5e 3e | 1+5e #7e 2'e 3'e 4'e 3'e 2'e #7e | 1+4e 6e 1'e 2'e b3'e 2'e 1'e 6e | 5,+1e 3e 5e 6e 7e 6e 5e 3e | 1+5e #7e 2'e #7e 5h |", "A2": "5,+1e 3e 5e 6e 7e 6e 5e 3e | 5,+1e 3e 5e 6e 7e 6e 5e 3e | 5,+1e 3e 5e 6e 7e 6e 5e 3e | 5,+1e 3e 5e 6e 7e 6e 5e 3e | 1+4e 6e 1'e 2'e b3'e 2'e 1'e 6e | 1+4e 6e 1'e 2'e b3'e 2'e 1'e 6e | 5,+1e 3e 5e 6e 7e 6e 5e 3e | 5,+1e 3e 5e 6e 7e 6e 5e 3e | 1+5e #7e 2'e 3'e 4'e 3'e 2'e #7e | 1+4e 6e 1'e 2'e b3'e 2'e 1'e 6e | 5,+1e 3e 5e 3e 1q 5q | 5,+1w |"}, "g2-cg": {"R": "@f 1,,+1,e 1,e 3,e 4,e 5,q 4,e 3,e | 1,,+1,e 1,e 3,e 1,e 7,,q 1,q | 1,,+1,e 1,e 3,e 4,e 5,q 4,e 3,e | 1,,+4,e 4,e 3,e 4,e 5,h |", "B": "4,e 4,e 6,e 4,e 7,e 6,e 4,q | 5,e 5,e 7,e 5,e 1e 7,e 5,q | 4,e 4,e 6,e 4,e 7,e 6,e 4,q | 5,q 5,q 5,h |", "R2": "1,,+1,e 1,e 3,e 4,e 5,q 4,e 3,e | 1,,+1,e 1,e 3,e 1,e 7,,q 1,q | 1,,+1,e 1,e 3,e 4,e 5,q 4,e 3,e | 1,,+4,e 3,e 1,e 7,,e 1,h |"}, "g3-cg": {"A": "@mf 1e 3e 5e 6e 5,+7e 6e 5e 3e | 1e 3e 5e 6e 5,+7e 6e 5e 3e | 1e 3e 5e 6e 5,+7e 6e 5e 3e | 1e 3e 5e 6e 5,+7e 6e 5e 3e | 4e 6e 1'e 2'e b3'e 2'e 1'e 6e | 4e 6e 1'e 2'e b3'e 2'e 1'e 6e | 1e 3e 5e 6e 5,+7e 6e 5e 3e | 1e 3e 5e 6e 7e 6e 5e 3e | 5e #7e 2'e 3'e 4'e 3'e 2'e #7e | 4e 6e 1'e 2'e b3'e 2'e 1'e 6e | 1e 3e 5e 6e 7e 6e 5e 3e | 5e #7e 2'e 3'e 4'e 3'e 2'e #7e |", "B": "@f 1+1'q 7e 5e 3e 5e 7q | 1+1'h rh | 1+1'q 7e 5e b3e 3e 1q | 1h rh | 4+4'q 3'e 1'e 7e 1'e 6q | 6h rh | 1+5q 7e 1'e 5,+7e 5e 3q | 1h rh | 5+2'q #7e 5e 7,+#7e 2'e 4'q | 4+1'q 6e 4e 6e 1'e b3'q | 1+1'q 7e 5e b3e 3e 5q | 1+5h rh |", "A2": "@mf 1e 3e 5e 6e 5,+7e 6e 5e 3e | 1e 3e 5e 6e 5,+7e 6e 5e 3e | 1e 3e 5e 6e 5,+7e 6e 5e 3e | 1e 3e 5e 6e 5,+7e 6e 5e 3e | 4e 6e 1'e 2'e b3'e 2'e 1'e 6e | 4e 6e 1'e 2'e b3'e 2'e 1'e 6e | 1e 3e 5e 6e 5,+7e 6e 5e 3e | 1e 3e 5e 6e 7e 6e 5e 3e | 5e #7e 2'e 3'e 4'e 3'e 2'e #7e | 4e 6e 1'e 2'e b3'e 2'e 1'e 6e | 1e 3e 5e 3e 1q 5,q | 1w |"}, "g4-cg": {"R": "@f 1,e 1,e 3,e 1,e 4,e( 5,e) 3,q | 1,e 1,e 3,e 1,e 7,,q 1,q | 1,e 1,e 3,e 1,e 7,,+4,e( 5,e) 7,q | 1,+5,e 4,e 3,e 4,e 1,h |", "B": "@mf 5q( 7q) 1'h | 7e 5e 4e 3e 1h | 3q( 4q) 5q 7q | 5h. rq | 1'e 7e 5e 4e 5q 7q | 1'q 7e 5e 4h | 3e 4e 3e 1e 7,q 1q | 1h rh |", "C": "@f 1,+1'q 7q 1'q 7q | 5q 7q 5q 4q | 3q 4q 5q 7q | 1'h 7q 5q | 4,+4e 5e 4e 3e 1,+1q 3q | 4,+4q 5q 3,+7q 5q | 4,+4e 3e 1e 7,e 1,+1q 7,q | 1,+1w |"}, "g5-cg": {"A": "@mf 3e 3q 2e 3q 5q | 2,+4e 3q 2e 1h | 6,e 1q 3e 1+5q 4q | 3h. rq | 5,+2e 2q 1e 2,+2q 4q | 3e 2q 1e 7,h | 6,e 7,q 1e 5,+2q #2q | 3h. rq | 4,+6e 5q 4e 3q 2q | 1h. rq |", "B": "@f 4,+4e 6q 1'e 1+3'q 2'q | 4+1'e 7q 6e 1+5h | 4+b7e 6q 5e 4q 3q | 4,+4h. rq | 2,+2e 4q 6e 1+1'q 7q | 4,+6e 5q #4e 1+5h | 3e 5q 1'e 3'q 2'q | 1+1'h 5,+7h | @mp 4,+6e 5q 4e 3q 2q | 5,h. rq |"}},GB_COPY={"g1-a": {"S": {"A": "@mp 5,+1q( 2q) 3q | 5,+5h 3q | 2,+4e( 3e) 2q 3q | 2h. | 2q( 3q) 4q | 6h 4q | 5e( 4e) 3q 2q | 5h. |", "B": "@< 6,,+6q( 5q) 6q | 6,,+1'h 6q | 5,+5q( 4q) 5q | 6,,+6h. @mf | 6,,+4q( 3q) 4q | 6h 4q | 3e( 2e) 3q 4q | 5h. |", "A2": "@p 5,+1q( 2q) 3q | 5,+5h 3q | 2,+4e( 3e) 2q 3q | 2h. | 2q( 3q) 4q | 5h 3q | 5,+2e( 1e) 7,q 2q | 5,+1h. |"}, "key": "G"}, "g1-b": {"S": {"A": "@f 1e 2e 3q 5q 3q | 4e 5e 6q 5h | 3e 4e 5q 1'q 5q | 4q 3q 2h | 1e 2e 3q 5q 3q | 4e 5e 6q 1'q 6q | 3,+5e 4e 3e 2e 1q 3q | 7,,+2q 7,q 1h |", "B": "@mf 5q 5e 6e 7q 5q | 1'q 7e 6e 5h | 6q 6e 7e 1'q 6q | 7,,+5q 4e 3e 2h | @p 5q 5e 6e 7q 5q | 1'q 7e 6e 5h | @< 6e 5e 4e 3e 2q 4q | @f 3q 2q 5,h |"}, "key": "F"}, "g1-d": {"S": {"A": "@mf 5,+1e 3q 5e rq 5q | 6e 5q 3e rq 1q | 2e 4q 6e rq 5q | 5e 4q 2e rq 7,q | 5,+1e 3q 5e rq 5q | 6,,+6e 5q 3e rq 1'q | 5,+7e 6q 5e 4q 2q | 5,+1h rh |", "B": "@p 4q 6q 4e 6q 4e | 5h 3h | 2q 4q 2e 4q 2e | 3h 1h | @< 4q 6q 4e 6q 4e | 5q 1'q 7q 6q | @f 5,+5e 4q 2e 7,q 2q | 5,+1h rh |"}, "key": "G"}, "g2-a": {"S": {"A": "@p 1h( 3q 2q) | 1q.( 2e 3h) | 1+5h( 4q 3q) | 5,+2w | 3h( 5q 4q) | 3q.( 4e 5h) | 4,+6q( 5q 4q 3q) | 5,+2w |", "B": "@< 4,+6h( 5q 6q) | 5,+7q.( 6e 5h) | @mf 1'h( 7q 6q) | 1+5w | @> 4,+4h( 5q 6q) | 5q.( 4e 3h) | 2q( 3q 4q #4q) | @p 5w |", "A2": "@p 1h( 3q 2q) | 1q.( 2e 3h) | 1+5h( 4q 3q) | 5,+2w | 3h( 5q 4q) | 3q.( 2e 1h) | 5,+2q( 3q 2q 7,q) | 1w |"}, "key": "D"}, "g2-b": {"S": {"A": "@f 1e! 3e! 5e! 3e! | 1+1'q 5q | 6e( 5e) 4e! 6e! | 5q 3q | 4e! 4e! 2e! 4e! | 3e! 3e! 1e! 3e! | 2e( 3e) 4e! 2e! | 5,q rq |", "A2": "@f 1e! 3e! 5e! 3e! | 1+1'q 5q | 6e( 5e) 4e! 6e! | 5q 3q | 4e! 4e! 2e! 4e! | 3e! 3e! 1e! 3e! | 5,+2e( 3e) 4e! 7,e! | 1q rq |", "B": "@mp 1+5e( 6e 5e 4e) | 3q 1q | 1+5e( 6e 5e b7e) | 4,+6q 4q | @< 4,+4e( 5e 6e 4e) | 3e( 4e 5e 3e) | @> 2e( 3e 4e 2e) | @= 1q rq |", "B2": "@mp 1+5e( 6e 5e 4e) | 3q 1q | 1+5e( 6e 5e b7e) | 4,+6q 4q | @< 4,+4e( 5e 6e 4e) | 3e( 4e 5e 3e) | @f 2e! 3e! 4e! 2e! | 7,q 5,q |"}, "key": "C"}, "g2-d": {"S": {"A": "@mp 1h( 5h) | 6q( 5q 3h) | 4h( 1'h) | 7w | 6h( 5h) | 4q( 3q 1h) | 2,+2q( 3q 4q 6q) | 1+5w |", "B": "@< 1'h( 7q 6q) | @f 5,+2'h 1'h | 5,+7q( 6q 5q 4q) | @> 3h 5h | @mp 1'h( 5h) | 6q( 5q 4q 3q) | 5,+2q( 4q 7,q 2q) | 1w |", "A2": "@mp 1h( 5h) | 6q( 5q 3h) | 4h( 1'h) | 7w | 6h( 5h) | 4q( 3q 1h) | 5,+2q( 3q 4q 7,q) | 1w |"}, "key": "D"}, "g3-a": {"S": {"A": "@p 3q. 2q 3e | 1+5q. 4q. | 3q 2e 1q 2e | 3q. 2q. | 3q. 4q 5e | 6q. 5q. | 4q 3e 2q 3e | 5,+2q. rq. |", "A2": "3q. 2q 3e | 1+5q. 4q. | 3q 2e 1q 2e | 3q. 5q. | 1'q. 7q 6e | 5q 4e 3q 2e | 4q 3e 2q 7,e | 1q. rq. |", "B": "@mf 1+5q 6e 5q 4e | 3q. 1'q. | 5,+7q 6e 5q 4e | 3q. 2q. | @< 3q 4e 5q 6e | 5,+7q 1'e 2'q 1'e | @> 6q 5e #4q 5e | @p 1+5q. rq. |"}, "key": "A"}, "g3-b": {"S": {"A": "@f 1+5q! 6q! | 5q 1'q 5,+7q! 6q! | 1+5h 3q! 4q! | 5q 4q 3q 2q | 3h 5q! 6q! | 5q 1'q 5,+7q! 6q! | 1+5q 4q 1,+3q 2q | 1q 3q 5,+2q 7,q | 1,+1h", "B": "@mp 1,+3q! 4q! | 5q 3q 4,+6q 5q | 4h 5,+2q! 3q! | 2,+4q 2q 5q 4q | 3h 5q! 6q! | 7q 5q 1'q 7q | 6q 5q #4q 6q | 5q #4q 6q #4q | 5h"}, "key": "G"}, "g3-d": {"S": {"A": "@mf 3s 4s #4s 5s 6e! 5e! | 1'e 6q 5e | 1,+3s 4s #4s 5s 6e! 5e! | 2,+4e 2q 7,e | 2,+2s #2s 3s 4s 5e! 4e! | 5,+7e 5q 4e | 1,+3e! 1e! 5e! 3e! | 1,+1q rq |", "B": "@f 4,+4e! 6e! 1'e! 6e! | 1+5s 6s 5s #4s 5q | 4,+4e! 6e! 1'e! 6e! | 1+5h | 2,+2e! 4e! 6e! 4e! | 1,+3s 4s 3s #2s 3q | 5,+2s 3s 4s 5s 6e 7e | 1+1'q rq |"}, "key": "G"}, "g4-a": {"S": {"A": "@p 5,q( 1q 5,+2q 3q) | 1+5h.( 4e 3e) | 5,+2q( #7,q 1q 2q) | 3h( 5,+2h) | 3q( 4q 5q 6q) | 1+1'h( 3+7e 6e 5q) | 4,+4q( 3q 2e 3e 4q) | #7,w |", "B": "@mp @< 3q( 5q 1'q. #7e) | 1+1'h( 7,+2'e 1'e 7q) | 4,+6q( 7q 1+1'q 2'q) | @f 1+3'h.( 2'q) | @> 1+1'q( 7q 4,+6e 5e 4q) | 3q( 4q 5,+2e 1e 2q) | 7,+4q( 2q #7,q 2q) | @p 1w |", "A2": "5,q( 1q 5,+2q 3q) | 1+5h.( 4e 3e) | 5,+2q( #7,q 1q 2q) | 3h( 5,+2h) | 3q( #4q 5q 6q) | 1+5h( 4,+#4q 4q) | 3e.( 2s 1q) 5,+2q( #7,q) | 1w |", "Coda": "1+1'h( 4,+6q 4q) | 3h( 5,+2q #7,q) | 1h( 3q 5q) | 1+1'w | 4,+6q( 5q 4q 3q) | 7,+4q( 2q #7,q 2q) | 1h 5,h | @pp 1w |"}, "key": "D"}, "g4-b": {"S": {"A": "@f 1,+5,e 1e 3e 5e 3e 1e | 1+6e 5e 3e 5q 3e | 4,+4e 6e 1'e 6e 5e 4e | 5,+3e 2e 1e 2q 7,e | 1,+5,e 1e 3e 5e 3e 1e | 6,+6e 5e 3e 1'q 5e | 2,+4e( 3e) 2e 1e 2e 3e | 5,+2q. 5,q. |", "A2": "1,+5,e 1e 3e 5e 3e 1e | 1+6e 5e 3e 5q 3e | 4,+4e 6e 1'e 6e 5e 4e | 5,+3e 2e 1e 2q 7,e | 1,+5,e 1e 3e 5e 3e 1e | 6,+6e 5e 3e 1'q 5e | 2,+4e( 3e) 2e 3e 2e 7,e | 1,+1q. rq. |", "B": "@mf 1+1'e 2'e 1'e 7e 6e 5e | 4,+6e 7e 1'e 2'q 1'e | 5,+7e 6e 5e 6e 5e 4e | 1,+3e 4e 5e 6q 5e | 1+1'e 2'e 1'e 7e 6e 5e | 4,+4e 5e 6e 7e 1'e 2'e | 6,+3'e 2'e 1'e 7e 6e 7e | 1+1'q. 5q. |", "B2": "1+1'e 2'e 1'e 7e 6e 5e | 4,+6e 7e 1'e 2'q 1'e | 5,+7e 6e 5e 6e 5e 4e | 1,+3e 4e 5e 6q 5e | 1+1'e 2'e 1'e 7e 6e 5e | 4,+4e 5e 6e 7e 1'e 2'e | 1+3'e 2'e 1'e 5e 4e 2e | 1,+1q. rq. |"}, "key": "F"}, "g4-d": {"S": {"A": "@p 1,+1e 5e 3e 5e 1e 5e 3e 5e | 1,+1e 5e 3e 5e 1e 5e 3e 5e | 1,+1e 5e 4e 5e 1e 5e 4e 5e | 1,+1e 5e 4e 5e 1e 5e 4e 5e | 4,+1e 6e 4e 6e 1e 6e 4e 6e | 4,+1e 6e 4e 6e 1e 6e 4e 6e | 7,e 5e 2e 5e 7,e 5e 2e 5e | 7,e 5e 2e 5e 7,e 5e 2e 5e |", "B": "@< 1,+1s 3s 5s 3s 1s 3s 5s 3s 1s 3s 5s 3s 1s 3s 5s 3s | 1,+1s 3s 5s 3s 1s 3s 5s 3s 1s 3s 5s 3s 1s 3s 5s 3s | 4,+1s 4s 6s 4s 1s 4s 6s 4s 1s 4s 6s 4s 1s 4s 6s 4s | 4,+1s 4s 6s 4s 1s 4s 6s 4s 1s 4s 6s 4s 1s 4s 6s 4s | 7,s 2s 4s 2s 7,s 2s 4s 2s 7,s 2s 4s 2s 7,s 2s 4s 2s | 7,s 2s 5s 2s 7,s 2s 5s 2s 7,s 2s 5s 2s 7,s 2s 5s 2s | 1,+1s 3s 5s 1's 1s 3s 5s 1's 1s 3s 5s 1's 1s 3s 5s 1's | @mf 1,+1s 3s 5s 1's 1s 3s 5s 1's 1s 3s 5s 1's 1s 3s 5s 1's |", "C": "@f 1+5h 1'h | 7,+7h 1+5h | 4,+4h 6h | 1+5w | 1,+3h 5h | 4,+4h 2h | 7,h 2h | 1,+1w |", "D": "@mf 1,+1e 5e 3e 5e 1e 5e 3e 5e | 1,+1e 5e 4e 5e 1e 5e 4e 5e | 4,+1e 6e 4e 6e 1e 6e 4e 6e | 7,e 5e 2e 5e 7,e 5e 2e 5e | @> 1,+1e 5e 3e 5e 1e 5e 3e 5e | 1,+1e 5e 3e 5e 1e 5e 3e 5e | 1,+1e 5e 3e 5e 1h | @pp 1,+1w |"}, "key": "E"}, "g5-a": {"S": {"A": "@f 1,+5,q | 1q 3e 4e 5q 1,+3q | 4q 5,+2q 5,q 7,q | 1q 1+5e 4e 3e 4e 5,+5e 6e | 7,q 1,+5,q 5,h | 3q 5,+5e 6e 7q 1+5q | 1'q 4,+6e 7e 1'q 1,+3q | 2q 4,+4e 3e 2e 1e 5,+#4e 5e | 5h 5q", "B": "@mf 1+5q | 1'q 5,+2'e 1'e 7q 1+5q | 6q 5,+7e 1'e 2'q 1+5q | 1'q 4,+6q 4q 5,+2q | 5,q 7,q 2q 1+5q | 3q 5,+2e 1e 7,e 1e 2,+2e 3e | 4q 6q 2'q 5,+7q | 1'q 1+5q 3q 4,+1q | 6,q 1q 4q 4,+6q | 5q 2,+4e 3e 2e 3e 2,+4e 2e | 3q 4,+1q @< 6q 2,+4q | 2q 1,+5,e 6,e 7,e 1e 5,+2e 7,e @= | 1h 1q"}, "key": "E"}, "g5-b": {"S": {"A": "@p 1,+5,q( 1e. 2s 3q) | 7,+4h( 3e 2e) | 1,+3q.( 2e 1q) | 5,+2h 5,q( | @mp 1,+1q 3e. 4s 5q) | 4,+6h( 5e 4e) | 7,+4q.( 3e 2q) | 1,+3h. | @< 5,+5q( #6q #7q) | 1+1'h. @= | @> 7,+2'q( 1'q 7q) | 4,+6q( 5q 4q) | 1,+3q.( 4e 5q) | 5,+2h( 1e #7,e) | 1,+3q( 2q #7,q) | 1,+1h. @= |", "B": "@mf 3,+3q( 5e 7e 1'e 7e) | 1+5h( 3q) | 4,+4q( 6e 1'e 2'e 1'e) | 3,+7h. | 7,+2'q.( 1'e 7e 6e) | 4,+6h( 5q) | 4,+4q( 5e 6e 7e 4e) | 1,+3h. | @f 1+5q( 1'q 3'q) | 1+3'h( 2'e 1'e) | 7,+2'q.( 1'e 7q) | 4,+6h( 5e 4e) | @> 1,+3q( 4q #4q) | 1+5h. | @p #7,q( 2q 4q) | 1,+3h( 2q) @= |", "A2": "@p 1,+5,q( 1e. 2s 3q) | 7,+4e( 5e 4e 3e 2e 3e) | 1,+3q.( 2e 1q) | 5,+2h 5,q( | 1,+1q 3e. 4s 5q) | @< 4,+6h( 1'q) | 5,+2'h. @= | @> 4,+1'q( 6q 4q) | 5,+2q( 4q #7,q) | 1,+1h. @= | @p 1,+5,q( 1q 3q | 1,+1h.) |"}, "key": "F♯"}, "g5-d": {"S": {"A": "@f 1,+1q. #3q. 5q | 2,+4e #3e 2e #3e 1,+1h | 1+5q. 6q. 5q | 2,+4s 5s 4s #3s 2e 1e 1,+#3h | 1,+1q. #3q. 5q | 2+6e 5e 4e #3e 4q 5q | 2,+4e( #3e 2e) 1e 7,+#3e 2e 1e 7,e | 1,+1h rh |", "B": "@mf 2,+4q. 6q. 1'q | 2+2'e 1'e 7e 6e 1+5h | 2,+4q. 6q. 1'q | 7,+7s 1's 7s 6s 5e 4e 1,+#3h | @< 2,+4e 5e 6e 7e 1+1'e 7e 6e 5e | @f 2,+4e 5e 6e 5e 4e #3e 2e #3e | 4,+1e 2e #3e 4e 1+5e 4e #3e 2e | 1,+1h rh |"}, "key": "E"}},GBF=' On guitar, play the bass notes with the thumb (p) and let them ring under the tune.';
 for(const id in GB_OWN){const p=SQ_PIECES.find(x=>x.id===id);if(p){Object.assign(p.S,GB_OWN[id]);p.P=null;p.f=(p.f||'')+GBF}}
 for(const id in GB_COPY){const p=SQ_PIECES.find(x=>x.id===id);if(!p)continue;const c=GB_COPY[id];
  SQ_PIECES.push(Object.assign({},p,{id:id+'-g',for:'guitar',poid:id,S:Object.assign({},p.S,c.S),P:null,pref:Object.assign({},p.pref||{},{guitar:[c.key]}),f:(p.f||'')+GBF}))}}
/* ===== Guitar pieces in two parts (Dec 22 curriculum round 9): a bass under the tune, as in ABRSM's guitar pieces; they take slot C for
   guitar at Grades 6 and 7, where guitar had been playing a fiddle jig and a dance written for bowed strings. ===== */
SQ_PIECES.push({"id": "g6-cg", "g": "g6", "slot": "C", "for": "guitar", "t": "Waltz in the Old Courtyard", "style": "Romantic guitar waltz", "term": "Tempo di valse", "mode": "min", "ts": [3, 4], "bpm": 108, "form": ["A", "A", "B", "B2", "A", "Co"], "formName": "A A B B2 A and a coda", "pref": {"guitar": ["A"]}, "f": "Play the bass and the tune together on beat 1 (thumb and finger at once), then let the bass ring under beats 2 and 3. The slurs are left-hand slurs: pluck the first note and hammer on or pull off for the second.", "th": ["A waltz has a strong first beat: here it is marked by the bass note.", "Section B moves to the relative major (III) and climbs to the 12th fret.", "Slurred pairs on the guitar are played with the left hand alone: a hammer-on going up, a pull-off coming down."], "S": {"A": "@mf 1,+5q 1'q 3'q | 1,+3'h 2'q | 4,+1'q 6e( 4e) 6q | 5,+#7h 2'q | 1,+1'q 3'q 5'q | 6,+4'h 3'q | 4,+2'q 1'e( 6e) 1'q | 5,+#7h. | 1,+5q 1'q 3'q | 1,+3'h 2'q | 4,+1'q 2'q 3'q | 4,+4'h 3'q | 5,+2'q 1'e( #7e) 1'q | 1,+1'h 5q | 5,+#7q 2'q #7q | 1,+1'h. |", "B": "@mp 3,+5'h 3'q | 7,,+4'h 2'q | 6,+1'q 3'e( 1'e) 3'q | 7,,+2'h. | 3,+5'q 4'e( 3'e) 3'q | 4,+4'q 3'e( 2'e) 1'q | 5,+2'q 4'q 2'q | 1,+1'h. |", "B2": "@mf 3,+5'h 3'q | 7,,+4'h 2'q | 6,+1'q 3'q 4'q | 2,+3'q 4'q 2'q | 5,+#7h 2'q | 5,+4'q 3'q 2'q | @< 5,+#7q 1'q 2'q | 5,+#7h rq @= |", "Co": "@p 1,+1'q 5q 3q | 4,+1'q 6q 4q | 5,+2'q 4'q #7q | 1,+1'h rq | @pp 5,+2'h #7q | 1,+1'h. |"}},{"id": "g7-cg", "g": "g7", "slot": "C", "for": "guitar", "t": "Prelude in Arpeggios", "style": "Romantic guitar prelude", "term": "Andante con moto", "mode": "min", "ts": [4, 4], "bpm": 72, "form": ["A", "A", "B", "C", "A", "Co"], "formName": "A A B, a tune in the bass, A and a coda", "pref": {"guitar": ["E"]}, "f": "The thumb plays every bass note and the fingers play the notes above it (p i m a m i m a). Let each chord ring until the bass changes, and bring out the top note of each group: that is the tune. In section C the tune moves into the thumb.", "th": ["The harmony moves round a circle: i, iv, V7, i, then VI, ii°7, V7 and i.", "Section B lifts the same chords higher up the neck, above the 5th position.", "In section C the tune is in the bass (thumb) while the fingers repeat two notes above it."], "S": {"A": "@p 1,s 5s 1's 3's 1's 5s 1's 3's 1,s 5s 1's 3's 1's 5s 1's 3's | 4,s 6s 1's 4's 1's 6s 1's 4's 4,s 6s 1's 4's 1's 6s 1's 4's | 5,s #7s 2's 4's 2's #7s 2's 4's 5,s #7s 2's 4's 2's #7s 2's 4's | 1,s 5s 1's 3's 1's 5s 1's 3's 1,s 5s 1's 3's 1's 5s 1's 3's | @< 6,s 6s 1's 3's 1's 6s 1's 3's 6,s 6s 1's 3's 1's 6s 1's 3's | 2,s 4s 6s 1's 6s 4s 6s 1's 2,s 4s 6s 1's 6s 4s 6s 1's | @> 5,s #7s 2's 4's 2's #7s 2's 4's 5,s #7s 2's 4's 2's #7s 2's 4's | 1,s 5s 1's 3's 1's 5s 1's 3's 1,h | @=", "B": "@mf 3,s 7s 3's 5's 3's 7s 3's 5's 3,s 7s 3's 5's 3's 7s 3's 5's | 7,s 2's 4's 7's 4's 2's 4's 7's 7,s 2's 4's 7's 4's 2's 4's 7's | 1,s 3's 5's 1''s 5's 3's 5's 1''s 1,s 3's 5's 1''s 5's 3's 5's 1''s | 6,s 1's 3's 6's 3's 1's 3's 6's 6,s 1's 3's 6's 3's 1's 3's 6's | @< 4,s 1's 4's 6's 4's 1's 4's 6's 4,s 1's 4's 6's 4's 1's 4's 6's | 2,s 1's 4's 6's 4's 1's 4's 6's 2,s 1's 4's 6's 4's 1's 4's 6's | @f 5,s 4's #7's 2''s #7's 4's #7's 2''s 5,s 4's #7's 2''s #7's 4's #7's 2''s | 5,s 2's 4's #7's 4's 2's 4's #7's 5,q 4'q |", "C": "@mp 1,s 5s 1's 5s 2,s 5s 1's 5s 3,s 5s 1's 5s 5,s 5s 1's 5s | 4,s 6s 1's 6s 3,s 6s 1's 6s 2,s 6s 1's 6s 6,s 6s 1's 6s | 5,s #7s 2's #7s 6,s #7s 2's #7s 7,s #7s 2's #7s 5,s #7s 2's #7s | 1s 5s 1's 5s 7,s 5s 1's 5s 6,s 6s 1's 6s 5,s 6s 1's 6s | @< 4,s 6s 1's 6s 5,s 6s 1's 6s 6,s 6s 1's 6s 7,s 7s 2's 7s | 1s 5s 1's 5s 2s 5s 1's 5s 3s 5s 1's 5s 1s 5s 1's 5s | @> 6,s 6s 1's 6s 4,s 6s 1's 6s 5,s #7s 2's #7s 5,s #7s 2's #7s | 1,s 5s 1's 5s 1,s 5s 1's 5s 1,h | @=", "Co": "@p 4,s 6s 1's 4's 1's 6s 1's 4's 4,s 6s 1's 4's 1's 6s 1's 4's | 5,s #7s 2's 4's 2's #7s 2's 4's 5,s #7s 2's 4's 2's #7s 2's 4's | @pp 1,s 5s 1's 3's 1's 5s 1's 3's 1,s 5s 1's 3's 1's 5s 1's 3's | 1,+5+1'+3'w |"}});
/* ===== Pieces written for alto sax and trumpet (Dec 22 curriculum round 8): one per grade where the winds had only string tunes
   (Grades 1, 4, 5, 7). Each takes its grade's slot for the winds; strings keep their own piece in that slot. Breaths are written in. ===== */
SQ_PIECES.push(
{id:"g1-cw",g:"g1",slot:"C",for:'winds',t:"Echo Call",style:"Call and response (brass-band style)",term:"Allegretto",mode:"maj",ts:[4, 4],bpm:96,form:["A", "B", "A2"],formName:"A B A (call and echo)",
 f:"Tongue the short notes with a light “tu”; join the slurred notes on one breath with no tongue. Breathe in every rest.",
 th:["Each loud call is answered by a quiet echo: call and response.", "Staccato notes are tongued short; slurred notes are joined, with only the first one tongued.", "The rests at the end of every second bar are your breathing places."],
 S:{A:"@f 1q! 3q! 5h | 5q! 3q! 1q rq | @p 1q! 3q! 5h | 5q! 3q! 1q rq | @mf 3q( 4q) 5q( 6q) | 5h 3q rq | 4q( 3q) 2q( 1q) | 2h rh |",
    B:"@mp 5h( 6h) | 5h 3q rq | 4h( 5h) | 4h 2q rq | @< 3h( 4h) | 5h 1'q rq @= | @> 1'q( 6q) 5q( 3q) | 2h rh @= |",
    A2:"@f 1q! 3q! 5h | 5q! 3q! 1q rq | @p 1q! 3q! 5h | 5q! 3q! 1q rq | @mf 3q( 4q) 5q( 6q) | 5h 3q rq | 2q( 3q) 4q( 2q) | 1h rh |"}},
{id:"g4-cw",g:"g4",slot:"C",for:'winds',t:"Street Parade",style:"Marching band (street parade)",term:"Tempo di marcia",mode:"maj",ts:[4, 4],bpm:108,form:["A", "B", "A", "C", "A"],formName:"March: A B A, trio, then A",
 f:"March tempo: keep the semiquaver of each dotted rhythm short and tucked in, slur the marked pairs, and breathe in the rests at the end of every fourth bar.",
 th:["Slur two, tongue two: slurred pairs set against tongued notes are a standard wind articulation pattern.", "The trio of a march moves to the subdominant (IV); the flattened 7th (b7) is the sign of the new key.", "The dotted quaver and semiquaver give the march its snap."],
 S:{A:"@f 1e.! 2s 3e.! 4s 5q 5q | 6e( 5e) 4e( 3e) 2q! 5,q! | 1e.! 2s 3e.! 4s 5q 1'q | 7e( 6e) 5e( #4e) 5q rq | 6e! 6e! 6e( 5e) 4q! 4q! | 5e! 5e! 5e( 4e) 3q! 1q! | 2e( 3e) 4e( 5e) 6q 7,q | 1h rh |",
    B:"@p 3h( 2q 1q) | 2h 5,q rq | 4h( 3q 2q) | 3h 1q rq | @< 5q( 6q 7q 1'q) | 2'h 1'q rq | @mf 7q( 6q) 5q( 4q) | 3h 2q rq |",
    C:"@mf 4q. 5e 6q 4q | b7h 6q rq | 5q. 6e b7q 5q | 1'h 6q rq | 4q. 5e 6q 1'q | 2'q( 1'q) b7q( 6q) | 5e( 6e) b7e( 5e) 4q 3q | 4h rh |"}},
{id:"g5-cw",g:"g5",slot:"C",for:'winds',t:"Bossa for a Rainy Afternoon",style:"Bossa nova (Brazilian)",term:"Medium bossa",mode:"maj",ts:[4, 4],bpm:116,form:["A", "A2", "B", "A2", "S", "A2"],formName:"Song form A A B A, a written solo chorus, then the last A",
 f:"Play softly with a warm, round tone. Lean into the notes that arrive just after the beat, keep the quavers straight (not swung), and breathe in every rest.",
 th:["Bossa nova (Brazil, late 1950s) is gentle and syncopated: many phrases start just after the beat.", "The flattened 3rd in the bridge (bar 18) is a blue note borrowed from jazz.", "Section S is a written-out solo over the chords of A, the way a jazz player would improvise."],
 S:{A:"@mp 3q. 2e 3h | rq 2e 3e 5q 6q | 5h. 3q | 2h rh | 2q. 1e 2h | rq 1e 2e 4q 6q | 5h. 4q | 3h rh |",
    A2:"@mp 3q. 2e 3h | rq 2e 3e 5q 6q | 1'h. 7q | 6h rh | 6q. 5e 4h | rq 3e 4e #4q 5q | 2h. 7,q | 1h rh |",
    B:"@mf 4q. 6e 1'h | rq 1'e 2'e b3'q 2'q | 1'h. 6q | 4h rh | @< 5q. 7e 2'h | rq 2'e 3'e 4'q 3'q @= | @> 2'h. 7q | 5h rh @= |",
    S:"@mf 1e 2e 3e 5e 6e 5e 3e 2e | 3q rq rh | 2e 3e 4e 6e 1'e 6e 4e 3e | 2q rq rh | 3e 5e 7e 2'e 1'e 7e 5e 3e | 4q 6q 1'q rq | 7e 6e 5e 4e 3e 2e 1e 7,e | 1q rq rh |"}},
{id:"g7-bw",g:"g7",slot:"B",for:'winds',t:"Canyon Song",style:"Concert piece for wind",term:"Andante con moto",mode:"maj",ts:[4, 4],bpm:76,form:["I", "A", "A2", "B", "B", "A", "A2", "C"],formName:"Call, song, tongued middle section, song and echo",
 f:"Sing each long phrase on one breath, tongue the semiquavers lightly with “tu-ku” (double tonguing), and take a full breath in the rest before the climax in bar 18.",
 th:["The opening call climbs the notes of the tonic chord; on the trumpet these belong to one harmonic series, so they can be played as lip slurs.", "Section B repeats each semiquaver: tongue the pairs “tu-ku” to keep them light and even.", "The climax in bar 18 reaches the top of the range, then the line falls back to the key note."],
 S:{I:"@f 1q. 5e 1'h | rq 5e( 1'e) 3'h | @p 1q. 5e 1'h | rq 5e( 1'e) 3'q rq |",
    A:"@mp 1'h( 7q 6q) | 5h. 3q | 4q( 5q 6q 1'q) | 7h rh | 6h( 5q 4q) | 3h. 1q | 2q( 3q 4q #4q) | 5h rh |",
    A2:"@mf 1'h( 7q 6q) | 5h. 3q | 4q( 6q 1'q 3'q) | 2'h rh | @< 1'q( 2'q 3'q 4'q) | 5'h. 4'q @= | @> 3'q( 2'q 1'q 7q) | 1'h rh @= |",
    B:"@p 5s 5s 5s 5s 6s 5s 4s 3s 2q! 5,q! | 1s 1s 1s 1s 2s 1s 7,s 6,s 5,q! rq | 4s 4s 4s 4s 5s 4s 3s 2s 1q! 4q! | 3s 3s 3s 3s 4s 3s 2s 1s #7,q! rq | @< 5s 5s 6s 6s 7s 7s 1's 1's 2's 2's 1's 7s 6q! | 5s 5s 6s 6s 7s 7s 1's 1's 2'q! rq | @f 3's 2's 1's 7s 6s 5s 4s 3s 2s 1s 7,s 6,s 5,q | 1q! 3q! 5q! rq @= |",
    C:"@p 1q. 5e 1'h | rq 5e( 1'e) 3'h | @pp 5q( 3q) 1q( 5,q) | 1h. rq |"}});
/* ===== More pieces written for alto sax and trumpet (Jan 2027, content round): every grade gets a second piece written for the
   winds, in slot A, so the winds now play two pieces of their own at each grade instead of one. Original music; breaths written in,
   so the wind-version step changes nothing. Strings keep their own slot A piece. ===== */
SQ_PIECES.push(
{id:"pr-aw",g:"prelim",slot:"A",for:'winds',t:"Hilltop Hymn",style:"Hymn tune",term:"Andante",mode:"maj",ts:[4,4],bpm:72,form:["A","A2","B","A3"],formName:"A A B A",
 f:"Play every minim for its full two beats with a steady, even sound to the very end. Breathe in each rest; they come every two bars.",
 th:["A hymn tune moves mostly by step, so it is easy to sing and to play.","Each phrase is two bars long and ends with a crotchet rest: that rest is your breath.","The last phrase falls back to the key note (the tonic), which makes the tune sound finished."],
 S:{A:"@mp 1h 2h | 3h. rq | 3h 4h | 5h. rq |",A2:"5h 4h | 3h. rq | 2h 3q 2q | 1h. rq |",B:"@mf 3h 5h | 6h. rq | 5q 4q 3q 2q | 3h. rq |",A3:"@mp 1h 2h | 3h. rq | 2q 3q 4q 2q | 1w |"}},
{id:"g1-aw",g:"g1",slot:"A",for:'winds',t:"Lighthouse Lullaby",style:"Lullaby in a minor key",term:"Andante",mode:"min",ts:[3,4],bpm:84,form:["A","B","A2"],formName:"A B A",
 f:"Slur each pair smoothly on one breath and keep the air moving through the long notes. Breathe in every rest. In the middle section the quavers can be a little brighter.",
 th:["This tune is in a minor key; the raised 7th (the leading note) pulls up to the key note in the last phrase.","The middle section moves towards the relative major, which shares the minor key's key signature.","A slur joins notes on one breath: tongue only the first note under each slur."],
 S:{A:"@p 1q( 2q) 3q | 5h 3q | 4q( 3q) 2q | 3h rq | 1q( 2q) 3q | 5h 1'q | 6q( 5q) 4q | 5h rq |",
    B:"@mf 3e 4e 5q 5q | 6e 5e 4q 3q | 2e 3e 4q 4q | 5h rq | @< 3e 4e 5q 1'q | 7e 6e 5q 6q @= | @> 1'q 7q 6q | 5h rq @= |",
    A2:"@p 1q( 2q) 3q | 5h 3q | 4q( 3q) 2q | 3h rq | 4q 3q 2q | 1q 3q 5q | #7q( 1'q) 5q | 1h rq |"}},
{id:"g2-aw",g:"g2",slot:"A",for:'winds',t:"Tugboat Hornpipe",style:"Sailor's hornpipe",term:"Allegretto",mode:"maj",ts:[2,4],bpm:88,form:["A","B","A2"],formName:"A B A",
 f:"Keep the dotted crotchet long and the quaver after it short and light. Slur the marked pairs, follow the crescendo up to the loud bar, and breathe in every rest.",
 th:["2/4 time has two crotchet beats in a bar.","A dotted crotchet lasts one and a half beats; the quaver after it fills the bar's second beat.","The crescendo (hairpin) in the middle section grows to the loudest bar of the piece."],
 S:{A:"@mf 1q. 2e | 3q 5q | 4e( 3e) 2e( 1e) | 2q rq | 3q. 4e | 5q 1'q | 7e( 6e) 5e( 4e) | 5q rq |",
    B:"@p 6q. 5e | 4q 6q | 5q. 4e | 3q 5q | @< 2e 3e 4e 5e | 6e 7e 1'e 2'e @= | @f 2'q 7q | 5q rq |",
    A2:"@mf 1q. 2e | 3q 5q | 4e( 3e) 2e( 1e) | 2q rq | 3q. 4e | 5q 1'q | 7e( 5e) 2e( 7,e) | 1q rq |"}},
{id:"g3-aw",g:"g3",slot:"A",for:'winds',t:"Saltarello in the Square",style:"Italian dance (saltarello)",term:"Allegro",mode:"maj",ts:[6,8],pick:.5,bpm:120,form:["A","B","A2","Co"],formName:"A B A and a coda",
 f:"Feel two beats in a bar. Tongue the staccato notes short and light with “tu”, keep the long-short rhythm bouncing, and breathe in the rests at the ends of phrases.",
 th:["6/8 is compound time: two dotted-crotchet beats, each split into three quavers.","Each section starts on an upbeat (a single quaver before the first full bar).","The semiquavers in section B are slurred in fours: one tongue, then the air carries the rest."],
 S:{A:"@f 5,e! | 1q 3e 5q 3e | 4q 2e 7,q 5,e | 1e! 2e! 3e! 4e! 5e! 6e! | 5q. rq 5,e! | 1q 3e 5q 3e | 4q 6e 5q 4e | 3e( 2e) 1e 2e( 7,e) 5,e | 1q. rq",
    B:"@p 3e! | 6q 6e 6e( 5e) 4e | 5q 5e 5e( 4e) 3e | 3e 4e 5e 6e 7e 1'e | 2'q. rq 3e! | 6q 6e 6e( 5e) 4e | 5q #4e 5q 6e | 7s( 6s 5s 4s) 3e 2e( 3e) 4e | 5q. rq",
    A2:"@f 5,e! | 1q 3e 5q 3e | 4q 2e 7,q 5,e | 1e! 2e! 3e! 4e! 5e! 6e! | 5q. rq 5e! | 1'q 7e 6q 5e | 4q 6e 5q 4e | 3e( 2e) 1e 2e( 7,e) 5,e | 1q. rq",
    Co:"@mf 5,e! | 1e 3e 5e 1'q 5e | 4e 6e 1'e 2'q 7e | @< 1'e! 7e! 6e! 5e! 4e! 2e! @= | @f 1q. rq"}},
{id:"g4-aw",g:"g4",slot:"A",for:'winds',t:"Tango of the Lanterns",style:"Tango",term:"Tempo di tango",mode:"min",ts:[4,4],bpm:96,form:["A","A2","B","A"],formName:"A A B A",
 f:"Lean on the dotted crotchets and keep the quaver after each one short, like a tango step. The chromatic notes (sharps outside the key) lean towards the note after them. Breathe in the rests every four bars.",
 th:["The tango comes from Buenos Aires; its dotted rhythm is like a step held, then a quick step.","Chromatic notes are notes outside the key; here they lean up or down by a semitone to the next note.","Section B moves to the relative major and is played smoothly (legato) for contrast."],
 S:{A:"@mf 5q. #4e 5q 3q | 4e( 3e) 2e( #1e) 2h | 3q. 2e 3q 6q | 5h. rq | 6q. 5e 6q 1'q | #7e( 6e) 5e( 4e) 3q 2q | 4q. 3e 2q #7,q | 1h. rq |",
    A2:"@f 1'q. #7e 1'q 5q | 6e( 5e) 4e( #3e) 4h | 5q. 4e 5q 1'q | 2'h. rq | 2'q. 1'e 2'q 3'q | 4'e( 3'e) 2'e( 1'e) #7q 6q | 5q. 4e 3q 2q | 1h. rq |",
    B:"@p 3q( 4q 5q 6q) | 7h 5h | 6q( 5q 4q 3q) | 4h rh | @< 3q( 4q 5q 7q) | 1'h 6h @= | @> 5q( 4q) 3q( 2q) | #7,h rh @= |"}},
{id:"g5-aw",g:"g5",slot:"A",for:'winds',t:"Shout Chorus",style:"Big-band swing",term:"Medium swing",mode:"maj",ts:[4,4],bpm:132,form:["A","A2","B","A","Co"],formName:"A A B A and a shout chorus",
 f:"Swing the quavers: long-short, with the off-beat a little lighter. Tongue the staccato notes short, play through the rests in time, and save the loudest sound for the shout chorus at the end.",
 th:["Swing quavers are written as straight quavers but played long-short.","The flattened 3rd and 7th in the second A (blue notes) come from the blues.","A shout chorus is the loud, riff-based last chorus of a big-band arrangement."],
 S:{A:"@f 1e! 3e 5e 6e! rq 5e( 3e) | 6e 5e 3e 1e! rh | 1e! 3e 5e 6e! rq 1'e( 6e) | 5h rh | 4e! 6e 1'e 2'e! rq 1'e( 6e) | 1'e 6e 4e 2e! rh | 3e 5e 6e 1'e 2'q 1'q | 1'h rh |",
    A2:"@f 1e! 3e 5e 6e! rq 5e( b3e) | 4e 3e 1e 6,e! rh | 1e! 3e 5e 6e! rq b7e( 6e) | 5h rh | 4e! 6e 1'e 2'e! rq 1'e( 6e) | #4e! 5e 6e 7e! rh | 2'e 1'e 6e 5e 3q 2q | 1h rh |",
    B:"@mf 4q. 5e 6q 1'q | 2'h. rq | 1'q. b7e 6q 5q | 4h. rq | @< 2q. 3e 4q #4q | 5q 6q 7q 1'q @= | @> 2'q( 1'q) 7q( 6q) | 5h. rq @= |",
    Co:"@ff 1'e! 1'e! rq 6e! 6e! rq | 5e 6e 1'e 2'e 3'q 2'q | 1'e! 1'e! rq 6e! 6e! rq | 5e 3e 2e 1e 2q rq | 3e! 5e! rq 6e! 1'e! rq | 2'e 1'e 6e 5e 6e 5e 3e 2e | 1q! 3q! 5q! 1'q! | 1'h rh |"}},
{id:"g6-aw",g:"g6",slot:"A",for:'winds',t:"Romance for a Summer Evening",style:"Romantic song without words",term:"Andante espressivo",mode:"maj",ts:[3,4],bpm:72,pref:{"":["E♭","C","D♭"]},form:["A","A2","B","B2","A3","Co"],formName:"A A B B A and a coda",
 f:"Sing each four-bar phrase on one breath and shape it: grow towards its highest note and relax after it. Take full breaths in the rests, and keep the soft coda as warm as the loud climax.",
 th:["Romantic melodies are built from long phrases that rise to a high point and fall away.","Section B turns to the relative minor; the sharpened 5th is its leading note.","The climax (bar 30) is the highest note of the piece, prepared by a crescendo."],
 S:{A:"@mp 3h( 4q) | 5h 1'q | 7q( 6q 5q) | 6h rq | 4h( 5q) | 6h 2'q | 1'q( 7q 6q) | 5h rq |",
    A2:"@mp 3h( 4q) | 5h 1'q | 7q( 6q 5q) | 3'h rq | @< 2'q( 1'q #4q) | 5q( 6q 7q) @= | @> 1'q( 5q 3q) | 2h rq @= |",
    B:"@mf 6q( 7q 1'q) | 2'h. | 1'q( 7q #5q) | 6h rq | 4q( 5q 6q) | 7h. | 1'q( 6q #4q) | 5h rq |",
    B2:"@f 6q( 7q 1'q) | 3'h. | 2'q( 1'q #5q) | 6h rq | @< 4q( 6q 1'q) | 4'h. @= | @> 3'q( 2'q 1'q) | 7h rq @= |",
    A3:"@mp 3h( 4q) | 5h 1'q | 7q( 6q 5q) | 6h rq | 4h( 5q) | 6q( 1'q 4'q) | 3'q( 2'q 7q) | 1'h rq |",
    Co:"@p 5q( 6q 7q) | 1'h. | 4q( 3q 2q) | 1h rq | @pp 5,q( 1q 3q) | 5h. | 4q( 2q 7,q) | 1h rq |"}},
{id:"g7-aw",g:"g7",slot:"A",for:'winds',t:"Mountain Scherzo",style:"Scherzo and trio",term:"Allegro vivace (one in a bar)",mode:"min",ts:[3,4],bpm:152,pref:{"":["C"]},form:["A","A","B","B","A","Co"],formName:"Scherzo, trio, scherzo and a coda",
 f:"Count one beat in each bar. Tongue the staccato quavers lightly and evenly (try “tu-ku” double tonguing at full speed); the trio is smooth and singing. Breathe in the rests at the end of every eight-bar phrase.",
 th:["A scherzo (Italian for “joke”) is a fast, light movement in three time, felt as one beat in a bar.","The trio, the contrasting middle section, moves to the relative major and is played legato.","The form is ternary: scherzo, trio, then the scherzo again, here with a coda that climbs to the top note."],
 S:{A:"@f 1e! 2e! 3e! 1e! 5q! | 4e! 3e! 2e! 1e! #7,q! | 1e! 3e! 5e! 1'e! 5q! | 4e( 3e) 2e( 1e) 2q | 3e! 4e! 5e! 3e! 6q! | 5e! 4e! 3e! 2e! 1q! | 6,e! #7,e! 1e! 2e! 3e( 2e) | 1q rh | @mf 5e! 6e! 7e! 5e! 1'q! | 2'e! 1'e! 7e! 6e! 5q! | 4e! 5e! 6e! 4e! #7q! | 1'e( 7e) 6e( 5e) 4q | 3e! 4e! 5e! 6e! #7e! 1'e! | 2'e( 1'e) #7e( 6e) 5q | @< 4e 5e 6e #7e 1'e 2'e @= | @f 3'q rh |",
    B:"@p 3h( 5q) | 1'h. | 7q( 6q 5q) | 6h rq | 4h( 6q) | 2'h. | 1'q( 7q 6q) | 5h rq | 3h( 5q) | 1'h. | 7q( 6q 5q) | 3'h rq | @< 2'q( 1'q 7q) | 6q( 5q 4q) @= | @> 3q( 2q 5,q) | 3h rq @= |",
    Co:"@f 1e! 3e! 5e! 1'e! 3'q! | 2'e! 1'e! #7e! 6e! 5q! | 4e 6e 1'e 2'e 3'e 2'e | 1'q! 5q! 3q! | @< 1q! 3q! 5q! | 1'q! #7q! 2'q! @= | @ff 1'h. | 1'q rh |"}},
{id:"g8-aw",g:"g8",slot:"A",for:'winds',t:"Rondo: Weathervane",style:"Concert rondo",term:"Allegro giocoso",mode:"maj",ts:[4,4],bpm:116,form:["A","B","A","C","A","Co"],formName:"Rondo (A B A C A) and a coda",
 f:"Keep the semiquaver runs light and even, slurring as marked and tonguing the rest. Double tongue the repeated semiquavers in the minor episode (tu-ku). Learn the runs slowly with the speed builder, and breathe in every rest.",
 th:["In a rondo the main theme (A) keeps coming back between contrasting episodes (B, C).","Episode C is in the relative minor; the repeated semiquavers are a double-tonguing study.","The coda's semiquaver scale runs up two octaves to the final climax."],
 S:{A:"@f 1e 3e 5e 1'e 7s( 6s 5s 4s) 3e( 2e) | 1q 5,q 1h | 2e 4e 6e 2'e 1's( 7s 6s 5s) 4e( 3e) | 2q 5,q 2q rq | 3e 5e 1'e 3'e 2's( 1's 7s 6s) 5e( 4e) | 3e( 4e) 5e( 6e) 7q 5q | 6e! 4e! 2e! 7,e! 1e( 3e) 5e( 1'e) | 1'h rh | @mf 5e 4e 3e 2e 1e 2e 3e 4e | 5q 1'q 5h | 6e 5e 4e 3e 2e 3e 4e #4e | 5q 2'q 5q rq | @< 1's 7s 6s 5s 4s 3s 2s 1s 2e 4e 6e 2'e @= | @f 3'q 1'q 5q 3q | 2e( 3e) 4e( 2e) 7,e( 2e) 5e( 7,e) | 1h rh |",
    B:"@p 3h( 4q #4q) | 5h. rq | 6q( 5q 4q 3q) | 2h. rq | @< 3q( 4q 5q 6q) | 7h 2'h @= | @> 1'q( 7q 6q 5q) | 5h rh @= |",
    C:"@mf 6,s 6,s 6,s 6,s 1s 1s 1s 1s 3s 3s 3s 3s 6s 6s 6s 6s | 5e( 3e) 1e( 6,e) #5,h | 6,s 6,s 6,s 6,s 2s 2s 2s 2s 4s 4s 4s 4s 6s 6s 6s 6s | #5h rh | @< 6s 6s 6s 6s 1's 1's 1's 1's 3's 3's 3's 3's 2's 2's 2's 2's @= | 1'e( 7e) 6e( 5e) 4e( 3e) 2e( 1e) | #7,e( 1e) 2e( 3e) 4q #5,q | 6,h rh |",
    Co:"@f 1e 3e 5e 1'e 3'e 1'e 5e 3e | 4e 6e 1'e 2'e 3'e 2'e 1'e 6e | 5e 7e 2'e 3'e 2'e 7e 5e 2e | 1'q 5q 1q rq | @< 1s 2s 3s 4s 5s 6s 7s 1's 2's 3's 2's 1's 7s 6s 5s 4s | 3e( 5e) 1'e( 3'e) 2'q 7q @= | @ff 1'q 5q 3q 5,q | 1h rh |"}});
/* Two longer Grade 8 studies for alto sax and trumpet (Jan 2027): about 2½ and 2 minutes, against half a minute for the Grade 8 study
   Quicksilver, which stays. They join the winds' Grade 8 technical work (slot T, winds only); xw marks them so Quicksilver keeps its saved place. */
SQ_PIECES.push(
{id:"g8-tw1",g:"g8",slot:"T",for:'winds',only:['altosax','trumpet'],xw:1,t:"Concert study: Long Lines",style:"Concert study (legato)",term:"Adagio cantabile",mode:"maj",ts:[4,4],bpm:66,form:["A","B","A2","C","A","Co"],formName:"A B A C A and a coda",
 f:"Each phrase is four bars on one breath: take a full, quick breath in every rest and spend the air evenly. Slur across the wide leaps without a bump, using faster air for the top notes rather than more pressure, and shape every phrase towards its highest note.",
 th:["A legato study trains breath control and an even sound across the registers.","Section C borrows notes from the minor key (flattened 3rd, 6th and 7th): this is called modal mixture.","The coda climbs from the lowest note of the study to its highest in a single crescendo."],
 S:{A:"@p 1h( 5h) | 3'h( 2'q 1'q) | 7h( 6q 5q) | 5h. rq | 4h( 1'h) | 6h( 5q 4q) | 3q( 5q 1'q 3'q) | 2'h. rq |",
    B:"@mf 6h( 7q 1'q) | 2'h( 4'h) | 3'q( 2'q 1'q 7q) | 6h. rq | @< 2'h( 7q 5q) | 1'h( 3'h) @= | @> 2'q( 1'q 7q #5q) | 6h. rq @= |",
    A2:"@mp 1h( 5h) | 3'h( 2'q 1'q) | 7h( 6q 5q) | 5h. rq | @< 4h( 2'h) | 4'h( 3'q 2'q) @= | @> 1'q( 6q 4q 2q) | 1h. rq @= |",
    C:"@p b3h( 2q 1q) | 7,h( 1h) | b6h( 5q #4q) | 5h. rq | @< b3h( 5h) | b7h( b6q 5q) @= | @> 4q( b3q 2q 7,q) | 1h. rq @= |",
    Co:"@pp 5,h( 1h) | 3h( 5h) | 1'h. rq | @< 2'h( 7q 5q) | 4'h( 3'q 2'q) @= | @> 1'w @= |"}},
{id:"g8-tw2",g:"g8",slot:"T",for:'winds',only:['altosax','trumpet'],xw:1,t:"Concert study: Tongue and Slur",style:"Concert study (articulation)",term:"Allegro moderato",mode:"maj",ts:[4,4],bpm:100,form:["A","B","A","C","A","Co"],formName:"A B A C A and a coda",
 f:"Slur two, tongue two in the semiquaver runs, keeping the tongued notes the same length as the slurred ones. Double tongue the repeated semiquavers (tu-ku), keep the dotted rhythms crisp, and breathe in every rest. Learn it slowly with the speed builder first.",
 th:["Mixed articulation (slurred and tongued notes in one run) is the core skill this study trains.","Section B leans on the relative minor; its sharpened 5th is the leading note of that key.","The dotted-quaver and semiquaver pairs in section C must stay dotted, not slip into triplets."],
 S:{A:"@f 1s( 2s) 3s! 4s! 5s( 6s) 7s! 1's! 2's( 1's) 7s! 6s! 5q! | 4s( 5s) 6s! 7s! 1's( 2's) 3's! 2's! 1's( 7s) 6s! 5s! 4q! | 3s( 4s) 5s! 6s! 7s( 1's) 2's! 1's! 7s( 6s) 5s! 4s! 3e! 1e! | 2e! 5,e! 7,e! 2e! 1q rq | 1s 1s 1s 1s 3s 3s 3s 3s 5s 5s 5s 5s 1'q! | 7s 7s 7s 7s 5s 5s 5s 5s 2s 2s 2s 2s 7,q! | 1e( 3e) 5e( 1'e) 3'e( 1'e) 5e( 3e) | 1h rh |",
    B:"@mp 6,e! 3e! 6e! 3e! #5,e! 3e! #5e! 3e! | 6,e! 3e! 6e! 1'e! 7e( 6e) #5e( 6e) | 4e! 2e! 4e! 6e! 2'e( 1'e) 7e( 6e) | #5q 3q 6,q rq | @< 6,s( 7,s 1s 2s) 3s( 4s #5s 6s) 7s( 1's 2's 3's) 4'q! @= | @> 3's( 2's 1's 7s) 6s( 5s 4s 3s) 2s( 1s 7,s 6,s) #5,q! @= | 6,e( 1e) 3e( 6e) #5e( 7e) 2'e( 1'e) | 6h rh |",
    C:"@mf 5e. 4s 3e. 2s 1e. 2s 3e. 4s | 5e. 6s 7e. 1's 2'q! 7q! | 1'e. 7s 6e. 5s 4e. 3s 2e. 1s | 7,q! 2q! 5q rq | @< 3s 4s 5s 3s 4s 5s 6s 4s 5s 6s 7s 5s 6s 7s 1's 6s @= | @f 7s 1's 2's 7s 1's 2's 3's 1's 2'q! 7q! | 1'e! 5e! 3e! 5e! 1'e! 3'e! 2'e! 7e! | 1'h rh |",
    Co:"@f 1s 2s 3s 4s 5s 6s 7s 1's 2's 3's 4's 3's 2's 1's 7s 6s | 5s 6s 7s 1's 2's 1's 7s 6s 5s 4s 3s 2s 1q! | rq 5,e! 7,e! 2e! 5e! 7e! 2'e! | @< 1's( 7s 1's 2's) 3's( 2's 1's 7s) 1's( 6s 4s 2s) 7,q! @= | @ff 1q! 3q! 5q! 1'q! | 1'h rh |"}});
/* ===== Wind versions (Dec 2026, curriculum round 4). Wind players need somewhere to breathe, so every piece the alto sax and
   trumpet play gets a wind version: at phrase ends the last note is shortened and a rest written in, so no stretch runs longer
   than a player can manage at that grade (about 8 s at Preliminary to 14 s at Grade 8). Slurs are kept whole where possible; a
   slur cut by a breath closes at the breath and starts again after it. Shared pieces get a copy for the winds (id ending -w,
   progress kept under the old id); pieces already written for winds are rewritten in place. Strings keep the originals. ===== */
{const WD={w:4,h:2,q:1,e:.5,s:.25},WMAX={prelim:8,g1:8,g2:9,g3:10,g4:10,g5:12,g6:12,g7:14,g8:14},
  WN=/^((?:[#b]?[1-7][',]*\+)*)([#b]?[1-7][',]*)([whqes])(\.?)([!()]*)$/,WR=/^r([whqes])(\.?)$/,
  WS={w:['h.','rq'],'h.':['h','rq'],h:['q','rq'],'q.':['q','re'],q:['e','re'],'e.':['e','rs'],e:['s','rs']},
  wd=(l,dot)=>WD[l]*(dot?1.5:1),dynOnly=b=>b.length&&b.every(t=>t[0]==='@');
 function wBreathe(bar,open){for(let i=bar.length-1;i>=0;i--){const t=bar[i];if(t[0]==='@')continue;if(WR.test(t))return[bar,1,0];
   const m=WN.exec(t);if(!m)return[bar,0,0];let[,ch,n,l,dot,art]=m,re=0;if(art.includes('(')&&!art.includes(')'))return[bar,0,0];
   if(open&&!art.includes(')')){art+=')';re=1}const s=WS[l+dot];
   if(s)return[bar.slice(0,i).concat([ch+n+s[0]+art,s[1]],bar.slice(i+1)),1,re];
   if(l==='s'&&!art.replace(/!/g,''))return[bar.slice(0,i).concat(['rs'],bar.slice(i+1)),1,0];return[bar,0,0]}return[bar,0,0]}
 function wSection(text,bpm,barq,maxs,lastOfPiece){const core=text.split(/\s+/).filter(t=>t&&t[0]!=='@').join(' ')||'|',ends=/\|\s*$/.test(core);
  let bars=[[]];for(const t of text.trim().split(/\s+/)){if(!t)continue;if(t==='|')bars.push([]);else bars[bars.length-1].push(t)}
  if(bars.length&&!bars[bars.length-1].length)bars.pop();const tail=bars.length&&dynOnly(bars[bars.length-1])?bars.pop():null;
  const bs=barq*60/bpm,p=4*bs<=maxs?4:2*bs<=maxs?2:1,n=bars.length;let since=0,st=false,made=0;
  for(let i=0;i<n;i++){const b=bars[i];
   if(b.some(t=>WR.test(t))){let q=0,lq=0;for(const t of b){const r=WR.exec(t),m=WN.exec(t);if(r){q+=wd(r[1],r[2]);lq=q}else if(m)q+=wd(m[3],m[4])}since=(q-lq)*60/bpm}else since+=bs;
   for(const t of b){const m=WN.exec(t);if(m){if(m[5].includes('('))st=true;if(m[5].includes(')'))st=false}}
   const want=(i===n-1&&!lastOfPiece)||((i+1)%p===0&&since>=.6*p*bs)||(i+1<n&&since+bs>maxs);
   if(want&&since>.01){const[nb,ok,re]=wBreathe(b,st);if(ok){bars[i]=nb;since=0;made++;
    if(re&&i+1<n){const nx=bars[i+1];for(let j=0;j<nx.length;j++){const m=WN.exec(nx[j]);if(m){if(!m[5].includes('('))nx[j]=nx[j].slice(0,nx[j].length-m[5].length)+'('+m[5];break}}st=true}
    else if(re)st=false}}}
  return[bars.map(b=>b.join(' ')).join(' | ')+(ends?' |':'')+(tail?' '+tail.join(' '):''),made]}
 const STR=['violin','viola','cello','bass','guitar'],todo=[];
 for(const g of SQ_G){const L=SQ_PIECES.filter(p=>p.g===g);for(const sl of['A','B','C','D']){const c=L.filter(p=>p.slot===sl);const pz=c.find(p=>p.for==='winds')||c.find(p=>!p.for)||c.find(p=>p.for==='strings');if(pz)todo.push(pz)}
  L.filter(p=>p.slot==='T'&&(!p.only||p.only.includes('altosax'))).forEach(p=>todo.push(p))}
 for(const pz of todo){const barq=pz.ts[0]*4/pz.ts[1],maxs=WMAX[pz.g],last=pz.form[pz.form.length-1],lastK=last.replace(/\^$/,''),once=pz.form.filter(x=>x===last).length===1,S={};let made=0;
  for(const lab of pz.form){const k=lab.replace(/\^$/,'');if(S[k]!=null)continue;const src=pz.S&&pz.S[k]!=null?pz.S[k]:pz.gen&&pz.gen[k]?sqGen(pz.gen[k],pz.mode):null;if(src==null)continue;
   const r=wSection(src,pz.bpm,barq,maxs,k===lastK&&once);S[k]=r[0];made+=r[1]}
  if(!made)continue;const f=((pz.f||'').trim()+' Breathe in the rests at the ends of phrases; they are written in for you.').trim(),
   w=Object.assign({},pz,{S,gen:undefined,P:undefined,f,windv:1});
  if(pz.for==='winds'){SQ_PIECES[SQ_PIECES.indexOf(pz)]=w}
  else{Object.assign(w,{id:pz.id+'-w',poid:pz.id,for:'winds'});if(pz.slot==='T'){w.only=['altosax','trumpet'];if(!pz.only)pz.only=STR}SQ_PIECES.push(w)}}}
/* ===== Alto sax pieces in ABRSM saxophone keys (Dec 23 curriculum round 16): Preliminary slot C (written D minor) and the Grade 1 study
   (written G major). No key from ABRSM's Grade 1 saxophone scales fitted the shared pieces in the sax's range there, so the sax gets its own. They are added after the wind versions are made, since they already have their breathing rests. ===== */
SQ_PIECES.push({"id": "pr-csx", "g": "prelim", "slot": "C", "for": "altosax", "t": "Willow Song", "style": "Folk-style song in a minor key", "term": "Andante", "mode": "min", "ts": [4, 4], "bpm": 72, "form": ["A", "B", "A2"], "formName": "A B A", "pref": {"": ["F"]}, "f": "Written D minor, the minor key in ABRSM’s Grade 1 saxophone scales: one flat (B♭). The tune stays between written D and B♭, above the low notes that need the little finger. Breathe in every rest.", "th": ["D minor shares its key signature (one flat) with F major, its relative major.", "This tune uses the natural minor, with no raised 7th: ABRSM lets you choose natural, harmonic or melodic D minor at Grade 1.", "Each phrase is two bars long and ends with a rest, so there is always time to breathe."], "S": {"A": "@mp 1h 3h | 5h. rq | 4q 3q 2q 3q | 1h. rq | 3q 4q 5q 3q | 4h. rq | 4q 3q 2q 2q | 1h. rq |", "B": "@mf 5h 6h | 5h. rq | 4q 5q 6q 5q | 3h. rq | 4h 3h | 2h. rq | 3q 4q 3q 1q | 2h. rq |", "A2": "@mp 1h 3h | 5h. rq | 4q 3q 2q 3q | 1h. rq | @< 3q 4q 5q 6q | 5h. rq @= | @> 4q 3q 3q 2q | 1w @= |"}},{"id": "g1-tsx", "g": "g1", "slot": "T", "for": "altosax", "only": ["altosax"], "t": "Study in even quavers (saxophone)", "style": "Technical study", "term": "Moderato", "mode": "maj", "ts": [4, 4], "bpm": 80, "form": ["A", "B"], "formName": "Study", "pref": {"": ["B♭"]}, "f": "Written G major, one of ABRSM’s Grade 1 saxophone keys. Count “1 and 2 and”: every quaver the same length and weight, tongued lightly, and breathe in each rest.", "th": ["Two quavers fill one crotchet beat.", "Scale steps alternate with broken chords, the notes of the G major arpeggio.", "The study stays between written D and E, the range of a Grade 1 saxophonist."], "S": {"A": "@mf 1e 2e 3e 4e 5e 4e 3e 2e | 1e 3e 5e 3e 1q rq | 2e 3e 4e 5e 6e 5e 4e 3e | 2e 4e 6e 4e 2q rq | 5,e 6,e 7,e 1e 2e 1e 7,e 6,e | 5,e 7,e 2e 7,e 5,q rq | 4e 3e 2e 1e 7,e 1e 2e 7,e | 1h rh |", "B": "@p 5e 4e 3e 2e 1e 2e 3e 4e | 5e 3e 1e 3e 5q rq | 6e 5e 4e 3e 2e 3e 4e 5e | 6e 4e 2e 4e 6q rq | @< 5e 4e 3e 2e 1e 7,e 6,e 5,e | @f 6,e 7,e 1e 2e 3e 4e 5e re | 2e 3e 4e 2e 7,e 1e 2e 7,e | 1h rh |"}});
{const t=SQ_PIECES.find(p=>p.id==='g1-t');if(t)t.only=(t.only||['violin','viola','cello','bass','guitar','altosax','trumpet']).filter(x=>x!=='altosax')} /* round 16: the sax has its own Grade 1 study */
{const t=SQ_PIECES.find(p=>p.id==='g4-t');if(t&&t.only)t.only=t.only.filter(x=>x!=='bass')} /* round 11: the bass has its own Grade 4 study */
for(const pz of SQ_PIECES)if(!pz.P){pz.P=sqParse(pz);SQ_ERR.push(...pz.P.err)}
/* which piece each instrument plays in each slot: its own first, then its family's (strings or winds), then the shared one */
sqFor=function(id,g){const L=SQ_PIECES.filter(p=>p.g===g),w=!!(INST[id]&&INST[id].wind),pick=slot=>{const c=L.filter(p=>p.slot===slot);
  if(w)return c.find(p=>p.for===id)||c.find(p=>p.for==='winds')||c.find(p=>!p.for)||c.find(p=>p.for==='strings')||null;
  return c.find(p=>p.for===id)||c.find(p=>p.for==='strings'&&id!=='guitar')||c.find(p=>!p.for)||null};
 return['A','B','C','D'].map(pick).filter(Boolean)};
/* keys at the top grades: the remote keys stay in the list, but the keys that sit best on each instrument come first */
Object.assign(SQ_KEYS.violin,{g6:['A E♭ E A♭ B D♭ F♯','E C F B♭ C♯ G♯'],g7:['D A E♭ E A♭ B D♭ F♯','G C F B♭ C♯ E♭ G♯']});
Object.assign(SQ_KEYS.cello,{g6:['A E♭ B♭ E F D♭','C F E B♭ F♯'],g7:['E A B♭ E♭ F♯ D♭ G♭','D F♯ B♭ C♯ E♭ G♯']});
Object.assign(SQ_KEYS.bass,{g6:['E F A♭ B D♭','C F B♭ C♯'],g7:['D A E G F B♭ E♭ A♭ D♭ G♭','B C F♯ F B♭ C♯ G♯']});
Object.assign(SQ_KEYS.violin,{g8:['A E♭ D B♭ E A♭ G B F C D♭ F♯','G C D F♯ B E F B♭ C♯ E♭ G♯ A']});
Object.assign(SQ_KEYS.cello,{g8:['D A C E♭ G B♭ E F A♭ B D♭ F♯','C G D A E B F B♭ F♯ C♯ E♭ G♯']});
Object.assign(SQ_KEYS.bass,{g8:['G D A E♭ F B♭ E C A♭ B D♭','E A G B D F♯ C F B♭ C♯ E♭ G♯']});
Object.assign(SQ_KEYS.guitar,{g6:['A F D B♭ C G E','E B G F♯ C D A'],g7:['E D A B F G C B♭','A C♯ E B F♯ G D'],g8:['D A E G C F B B♭ E♭','E B A F♯ C♯ D G C']});
{const WK={g7:['D A E♭ E A♭ B F♯ D♭','B F♯ C♯ G♯ B♭ E♭ E'],g8:['E A A♭ D♭ B F♯ G♭ C♯','C♯ F♯ G♯ B♭ E♭ D♯ B']};
 for(const id of ['altosax','trumpet']){if(!INST[id]||!SQ_KEYS[id])continue;const tr=INST[id].tr||0;
  for(const g in WK)SQ_KEYS[id][g]=WK[g].map(s=>s.split(' ').map(n=>KN[((sqPc(n)-tr)%12+12)%12].split('/')[0]).join(' '))}}
/* theory: what the new pieces teach */
{const add={prelim:'Staccato and rests: short notes and counted silences (Robot Parade).',g1:'Syncopation: a note that starts between the beats (Island Calypso).',
 g2:'Film music: wide leaps, long phrases and hairpin dynamics (Starlight Theme).',g3:'Ragtime: a syncopated tune over a steady beat, with chromatic semiquavers (Clockwork Rag).',
 g4:'Minimalism: short patterns repeated and changed a little at a time (Pulse Machine).',g5:'Klezmer: the Phrygian mode with a raised 3rd, and the 3 + 3 + 2 bulgar rhythm (Wedding Freylekhs).',
 g6:'Funk: syncopated riffs on a semiquaver grid; the Mixolydian mode (Second-Line Funk).',g7:'The jazz waltz: swing in 3/4 and chromatic approach notes (Late-Night Jazz Waltz).',
 g8:'The passacaglia: variations over a repeating bass line, or ground (Passacaglia on a Falling Line).'};
 for(const g in add)if(SQ_THEORY[g]&&SQ_THEORY[g].core&&!SQ_THEORY[g].core.includes(add[g]))SQ_THEORY[g].core.push(add[g])}
/* add the pieces to each instrument's grades */
for(const id of ['violin','viola','cello','bass','guitar','altosax','trumpet'])for(const g of SQ_G){if(!PATHS[id]||!PATHS[id][g])continue;
 sqFor(id,g).forEach((pz,k)=>{const pl=sqPlace(pz,pz.P,id,k);if(!pl){SQ_ERR.push(`${pz.id}: no key fits ${id} ${g}`);return}
  PATHS[id][g].push({k:'piece',sec:'piece',t:pz.t+' (original)',f:windPieceF(id,pz.f),bpm:pz.bpm,oid:'pc:'+(pz.poid||pz.id),pz,pl})})}
for(const id of ['violin','viola','cello','bass','guitar','altosax','trumpet'])for(const g of SQ_G){if(!PATHS[id]||!PATHS[id][g])continue;
 SQ_PIECES.filter(p=>p.g===g&&p.slot==='T'&&(!p.only||p.only.includes(id))).forEach((pz,k)=>{const pl=sqPlace(pz,pz.P,id,k);if(!pl){SQ_ERR.push(`${pz.id}: no key fits ${id} ${g}`);return}
  PATHS[id][g].push({k:'sqtech',sec:'tech',t:pz.t+' (original)',f:windPieceF(id,pz.f),bpm:pz.bpm,oid:'pc:'+(pz.poid||pz.id),pz,pl})})}
if(SQ_ERR.length)console.warn('Learning sequence:',SQ_ERR);
const SQ_READ={prelim:'4/4 time; semibreves, minims and crotchets; first position; one-octave scales; pieces of 16 bars.',
 g1:'3/4 time and quavers arrive; dotted minims; minor keys with the raised 7th; pieces of 24 bars.',
 g2:'2/4 time; dotted crotchet and quaver; slurs and hairpins; the first shifts; pieces of 24 bars.',
 g3:'Compound time (6/8); semiquavers; staccato; starting on an upbeat; higher positions; pieces of 32–36 bars.',
 g4:'Jig rhythms in 6/8; chromatic notes; a wider range with planned shifts; keys with three and four accidentals; pieces of 28–32 bars.'};
Object.assign(SQ_READ,{g5:'Keys with five and six sharps or flats; syncopation; ornaments; positions up to 7th (thumb position on cello and bass); pieces of 40 bars.',
 g6:'Compound triple time (9/8); modes; double stops and chords in the pieces; sonatina and variation forms; pieces of 48 bars.'});
Object.assign(SQ_READ,{g7:'All keys; 7/8 and other irregular metres; Romantic style and perpetual motion; sixths and octaves; pieces of about 3 to 4 minutes (56 to 120 bars).',
 g8:'Sonata form; whole-tone, Lydian and Phrygian colours; a virtuoso caprice in thirds, sixths and octaves; pieces of about 3 to 4 minutes (72 to 100 bars).'});
const sqNm=m=>{const x=spell(m,0);return x.step+(x.alt>0?'♯':x.alt<0?'♭':'')+(Math.floor(m/12)-1)};
const sqKeyList=(id,g)=>{const K=SQ_KEYS[id]&&SQ_KEYS[id][g];return K?`${K[0].split(' ').join(', ')} major; ${K[1].split(' ').join(', ')} minor`:''};
/* the piece loader: like loadStep, but with dynamics, slurs, staccato, rests and an upbeat */
function sqLoad(g,i){presFade(false);const st=PATHS[inst.id][g][i],pz=st.pz,P=pz.P,pl=windPl(pz,st.pl);stop();if(PR.running)prStop(true);
 PATH.step={g,i};$('plevel').value=GRADES[g].lv;
 const notes=sqBuild(pz,P,st.pl),endQ=Math.ceil(P.endQ/P.barQ-1e-6)*P.barQ;
 setSong({title:st.t,parts:[{name:st.t,notes,dyn:P.dyn.map(d=>Object.assign({},d))}],measures:buildMeasures(endQ,[{q:0,beats:pz.ts[0],bt:pz.ts[1]}],[{q:0,fifths:st.pl.fifths}])});
 setRate(1);$('oct').value='0';rebuild();
 $('pmode').value='mark';$('pmode').dispatchEvent(new Event('change'));
 prMsg(`<b>${esc(st.t)}</b> · ${esc(pz.style)} in ${esc(pl.name)}, ${pz.ts[0]}/${pz.ts[1]}, ${P.bars} bars, ${esc(pz.term)}. ${esc(pz.f)}<br>Learn it a section at a time with <b>Wait for me</b>, then pass it in <b>Marked play-through</b>: ${GRADES[g].pass}% of notes green at ♩ = ${pz.bpm}, ${GRADES[g].lv} level. The theory questions on this piece are under <b>Theory for ${esc(GRADES[g].n)}</b> in the Learning path.`);
 drawPath();setDrawer(false)}
const sqLoadStep0=loadStep;
loadStep=function(g,i){const st=((PATHS[inst.id]||{})[g]||[])[i];if(st&&st.pz)return sqLoad(g,i);return sqLoadStep0(g,i)};
/* theory: lessons for the grade, and questions worked out from each piece */
const sqTKey=()=>'sc-theory-'+inst.id;
let SQ_OPEN=null;
function sqQuestions(g,ref){if(ref==='core')return SQ_THEORY[g].quiz.map(([q,o,a])=>({q,o,a}));const st=PATHS[inst.id][g][+ref];return st&&st.pz?sqQuiz(st.pz,windPl(st.pz,st.pl),inst.id):[]}
function sqTheoryHtml(g){const T=SQ_THEORY[g];if(!T)return '';const R=store.get(sqTKey(),{}),L=PATHS[inst.id][g]||[],ex=(inst.id==='guitar'||inst.wind?[]:T.inst.strings&&!(inst.id==='bass'&&g==='g3')?T.inst.strings:[]);
 const best=k=>R[g+':'+k]!=null?` · best ${R[g+':'+k]}`:'';
 const btn=(ref,label)=>`<button type="button" data-sqq="${ref}" aria-expanded="${SQ_OPEN&&SQ_OPEN.g===g&&SQ_OPEN.ref===String(ref)}">${esc(label)}${best(ref)}</button>`;
 const pieces=L.map((st,i)=>({st,i})).filter(x=>x.st.k==='piece');
 return `<details class="sqth" ${SQ_OPEN&&SQ_OPEN.g===g?'open':''}><summary>Theory for ${esc(GRADES[g].n)}</summary>
 <p class="small">Learn these alongside the pieces and scales at this grade, then answer the questions about the music you’re playing.</p>
 <ul>${T.core.concat(T.inst[inst.id]||[],ex).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
 ${pieces.map(x=>`<p class="small"><b>${esc(x.st.pz.t)}:</b> ${x.st.pz.th.map(esc).join(' ')}</p>`).join('')}
 <div class="bar sqqb">${btn('core','Quick check')}${pieces.map(x=>btn(x.i,'Questions on '+x.st.pz.t)).join('')}</div>
 <div id="sqquiz">${SQ_OPEN&&SQ_OPEN.g===g?sqQuizHtml(g,SQ_OPEN.ref):''}</div></details>`}
function sqQuizHtml(g,ref){const Q=sqQuestions(g,ref);
 return `<form class="sqquiz" data-g="${g}" data-ref="${ref}">${Q.map((x,n)=>`<fieldset><legend>${n+1}. ${esc(x.q)}</legend>${x.o.map((o,j)=>`<label><input type="radio" name="sq${n}" value="${j}"> ${esc(o)}</label>`).join('')}</fieldset>`).join('')}
 <button type="submit">Check answers</button> <span class="small" aria-live="polite" id="sqres"></span></form>`}
const sqDrawPath0=drawPath;
drawPath=function(){sqDrawPath0();const g=PATH.grade;if(!SQ_G.includes(g))return;
 const P=prog(),L=PATHS[inst.id][g]||[],box=$('psteps');
 const card=(st,i)=>{const r=P[stepId(g,i)],cur=PATH.step&&PATH.step.g===g&&PATH.step.i===i,sub=`${st.pz.style} · ${windPl(st.pz,st.pl).name} · ${st.pz.P.bars} bars. ${st.f}`;
  return `<li class="${r&&r.pass?'done':''} ${cur?'cur':''}"><button type="button" data-step="${i}" aria-label="${esc(st.t)}"><span class="sn">${r&&r.pass?'✓':'♪'}</span><span class="st"><b>${esc(st.t)}</b><small>${esc(sub)}</small></span><span class="sb">${r&&r.best?r.best+'%':'♩ = '+st.bpm}</span></button></li>`};
 const its=L.map((st,i)=>({st,i})).filter(x=>x.st.k==='piece');
 const [lo,hi]=SQ_RANGE[inst.id][g];
 const seqBox=`<div class="focus sqseq"><b>${esc(GRADES[g].n)} in the sequence</b><ul><li>${esc(SQ_READ[g])}</li><li>Keys: ${esc(sqKeyList(inst.id,g))}.</li><li>Range in the pieces: ${sqNm(lo)} to ${sqNm(hi)} (sounding pitch).</li></ul></div>`;
 const pcs=its.length?`<h4>Pieces (original, playable here)</h4><ol class="steps">${its.map(x=>card(x.st,x.i)).join('')}</ol>`:'';
 const f=box.querySelector('.focus');if(f)f.insertAdjacentHTML('afterend',seqBox+pcs);else box.insertAdjacentHTML('afterbegin',seqBox+pcs);
 const bk=box.querySelector('.books'),th=sqTheoryHtml(g);if(bk)bk.insertAdjacentHTML('beforebegin',th);else box.insertAdjacentHTML('beforeend',th)};
$('psteps').addEventListener('click',e=>{const b=e.target.closest('[data-sqq]');if(!b)return;const g=PATH.grade,ref=b.dataset.sqq;
 SQ_OPEN=SQ_OPEN&&SQ_OPEN.g===g&&SQ_OPEN.ref===ref?null:{g,ref};drawPath();const q=$('sqquiz');if(q&&SQ_OPEN&&q.scrollIntoView)q.scrollIntoView({block:'nearest'})});
$('psteps').addEventListener('submit',e=>{const f=e.target.closest('.sqquiz');if(!f)return;e.preventDefault();const g=f.dataset.g,ref=f.dataset.ref,Q=sqQuestions(g,ref);let ok=0;
 Q.forEach((x,n)=>{const fs=f.querySelectorAll('fieldset')[n],v=f.querySelector(`input[name="sq${n}"]:checked`),right=v&&+v.value===x.a;if(right)ok++;
  fs.classList.toggle('ok',!!right);fs.classList.toggle('no',!right);const old=fs.querySelector('.sqans');if(old)old.remove();
  if(!right)fs.insertAdjacentHTML('beforeend',`<p class="small sqans">Answer: ${esc(x.o[x.a])}</p>`)});
 const R=store.get(sqTKey(),{}),k=g+':'+ref,sc=`${ok}/${Q.length}`;if(R[k]==null||ok>+String(R[k]).split('/')[0])R[k]=sc;store.set(sqTKey(),R);
 f.querySelector('#sqres').textContent=`${ok} of ${Q.length} right.`});
/* the weekly plan rotates through the course pieces when the student's own piece list for that level is empty */
const sqPlanDay0=planDay;
planDay=function(p,d){const I=sqPlanDay0(p,d);if(!I)return I;const it=I.find(x=>x.kind==='piece'&&!x.ref&&/^your current piece/.test(x.name));
 const L=((PATHS[p.inst]||{})[p.grade]||[]).map((st,i)=>({st,i})).filter(x=>x.st.k==='piece');
 if(it&&L.length){const x=L[planWeekNo(p)%L.length];it.name=x.st.t+' (marked play-through, then fix the flagged spots)';it.ref={g:p.grade,i:x.i}}return I};
document.head.insertAdjacentHTML('beforeend',`<style>.sqth{border:1px solid var(--line);border-radius:10px;padding:8px 14px;margin:8px 0;background:var(--bg)}.sqth summary{font-weight:600;cursor:pointer}.sqth ul{margin:4px 0 6px;padding-left:20px}
.sqqb{flex-wrap:wrap;gap:6px}.sqquiz fieldset{border:1px solid var(--line);border-radius:8px;margin:8px 0;padding:6px 10px}.sqquiz legend{font-weight:600;padding:0 4px}.sqquiz label{display:block;margin:2px 0}
.sqquiz fieldset.ok{border-color:#2f7d4f}.sqquiz fieldset.no{border-color:#b2362a}.sqans{color:#b2362a;margin:4px 0 0}</style>`);

}
