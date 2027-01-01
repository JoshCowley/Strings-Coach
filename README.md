# Strings Coach

3D fingering lab and practice coach for violin, viola, cello, double bass, guitar, alto saxophone and trumpet, with practice modes that listen through the microphone.

- Live site: https://joshcowley.github.io/Strings-Coach/
- `index.html` plus `lib/`, `models/`, `snd/` and `ws/` is the complete site. To run it locally, use a web server (for example `python3 -m http.server` in this folder, then http://localhost:8000), not a double-click: browsers block the 3D models and microphone on `file://` pages.
- `src/` is the source of `index.html`, split into modules by feature (`src/MODULES.md` lists them, `src/build.json` gives the order). `node tools/build.js src index.html` joins them back into the page byte for byte; `node tools/split.js index.html src` splits a newer page again. Both need Node and `acorn`. The modules are slices of the page's scripts, styles and markup, not files the browser loads.
- `source/` is the older 6 December split, kept for reference; it no longer matches `index.html`.
- Practice modes: Tuner, Find my note, Wait for me, Marked play-through.
- Marked play-throughs are recorded (in the browser only). The score shows the waveform under the timing worm, coloured by dynamics, note shape, articulation or tone, with flags for a noisy start, an unsteady sustain or a thin sound; tapping a note explains its flags. The Analysis panel shows the take as an annotated waveform with comments and playback. Takes can be saved, exported, imported and compared with a teacher's reference take.
- Practice tools: a routine that resumes where it stopped and warns before leaving unfinished, weekly and long-term goals, session notes, technique tracking, and a 7-day summary for the teacher (email draft, text or data file). Teacher tab: imported student files, feedback and routine files, and a mock-up of a teacher community. All data stays in the browser; nothing is sent to a server.
- The Menu lists every function by category; a tick pins it to the ribbon under the music.
- The tone and phrasing thresholds were set on synthetic test tones (`tests/tone/`) and still need checking against real student recordings.
- Scale builder: major; harmonic, melodic and natural minor; chromatic; whole-tone; major and minor pentatonic; all seven modes; major, minor, augmented, dominant 7th and diminished 7th arpeggios; 1–3 octaves, straight or broken thirds. Notes are spelled by scale degree.
- Graded course for each instrument, Preliminary to Grade 8: each grade lists the technique it introduces and sets technical studies, scales and arpeggios, and original études playable in the app, plus public-domain étude books for the teacher to choose from. Steps pass at a set score and tempo; a grade opens when the previous one is complete. Not an official exam syllabus. Progress and a teacher-filled repertoire checklist are saved in the browser.
- Tempo box with ±5% / ±10% steps (changes mid-play without a jump) and a metronome that follows the music's beats while playing. Marking levels: Beginner ±49 cents / ±350 ms, Intermediate ±35 / ±210, Advanced ±21 / ±126, Pro ±15 / ±90.
- Tested only with synthesised bowed-string audio through a simulated microphone in headless Chrome. Not yet tried with a real instrument, a real microphone, or Safari/Firefox.

## Added 12–13 December 2026

- Musical feedback on each analysed take, written as advice, not just numbers.
- Technique guides for each instrument: bow hold, posture, intonation, shifting and tone.
- Weekly practice plan and a practice log with feedback.
- Learning path redone for Preliminary to Grade 4: 20 original pieces (16 to 36 bars), with a theory panel and quizzes for each grade. Grades 5 and 6 are not redone yet. Informed by AMEB and ABRSM progressions; not an official syllabus.
- Learning tools menu group.
- Rock school for guitar: an original graded rock program (informed by, not copied from, existing rock syllabuses).
- New instrument sounds (`snd/`), with a guitar sound picker in Settings: steel, nylon, electric clean or electric overdriven.
- Remote lessons for teaching over video calls: music settings for Zoom, Teams and Meet; a lag check using beeps across the call; a play-along clock shared by start code, with the teacher's click shifted by the lag; recording on the device, saved as a sound file for the student to send through the school's usual app.
- All of these keep data in the browser. They were tested in a simulated browser only, not yet with real instruments, real calls or real students.

## Added later on 13 December 2026

- Fingering rules that know when to follow the standard choice and when to break it for a smoother move: cheaper shifts, guide and pivot fingers held down through shifts and chords, no one finger hopping across strings, and guitar barres only where no open string sits under them. Settings → Practice → Fingering style offers Auto, Smooth and Standard (the earlier choices), and the Now panel explains "Why this fingering".
- A more natural hand model: fingers no longer pass through each other in chords or double stops, resting fingers lift slightly off the strings, the wrist rolls and turns to fit each shape, and guitar barre chords use a flat first finger with a lower thumb. Held fingers stay down and slide between notes.

These were tested in a simulated browser only. Two fast guitar chord changes still show a brief brush between fingers on the way, and the look on screen has not yet been checked.

## Added 13–15 December 2026

- New instruments: viola (alto clef), alto saxophone and trumpet (written-pitch notation, fingering charts with colour-coded keys and valves, both 3D hands on the keys or valves, breathing and mouth-shape guides), and an electric guitar model for Rock school with the fretting hand on the neck.
- Hand model fixes: joint limits for every finger, cello and bass thumb position, and fingers kept out of the neck, fingerboard and body.
- Learning path to Grade 8 for all seven instruments, with original pieces and studies for every grade, and Rock school extended to Rock 8.
- Menu bar (File, Edit, View, Learn, Practice, Workshop, Jam, Tools, Help), toolbar, Preferences, Find (Ctrl K) with everyday words, a start screen with the next step, and a tab bar on phones.
- Open and save MusicXML and MIDI files, kept on the device.
- Workshop (`ws/workshop.js`): jazz improvisation units with a backing band, ensemble playing, a bowing side-view diagram and extras such as vibrato and harmonics.
- Jam room: live effects, backing band, looper, motif lab and a granular lab whose settings follow movement seen by the camera (all on the device).
- Auto arranger: simplifies one part or a whole ensemble to a chosen grade and instrument.
- Learning tools round 2 (Learning hub, Echo, Long notes, Fingering quiz) and interactive practice: live pitch line, Wait for me hints, a mistake looper, Play it games and Grow the piece.
- Sound sets: pizzicato, spiccato and tremolo for the bowed strings, trumpet staccato and straight mute, and articulations, dynamics and ornaments read from MusicXML and MIDI. Saved files don't write articulations back yet.

These were tested in a simulated browser only. None of them has been checked on screen, by ear, or with a real instrument, microphone, camera or student yet. Microphone, camera and file access all stay in the browser; nothing is sent to a server.

## Added 15 December 2026

- A transport strip along the top of the bottom ribbon (back to start, previous, play/pause, next, tempo and metronome), always shown and kept above open panels. The matching buttons in the top toolbar are hidden so there is one set.
- A small intonation display that is always in the bottom-right corner of the display (about 184 by 64 pixels): note name, cents off in green, amber or red, and a short pitch trace with a green band for the chosen level, measured against the written note while practising, the open string in tuner mode, or the nearest note. It stays idle until Listen is pressed and uses the coach's existing pitch listener on the device. The – button, or View › "Intonation display: small", shrinks it to a dot and the cents.
- A fix for playback that had stopped making any sound.

- The transport strip and the intonation display now both sit in the bottom ribbon, above the notation, and never cover menus or panels.
- Screen sizes: on iPad and iPhone the score strip is shorter, labels drop out and panels use the full width; on a phone turned sideways the status bar hides.
- A practice loop after each take, set by the teacher under Teacher › Practice loop settings.

These were tested in a simulated browser only. They have not been checked on screen, by ear, or with a real microphone yet.

## Added 17 December 2026

- While a practice loop runs, the looped bars are highlighted with a light amber band behind the notes.
- Key signature highlights: each sharp or flat in the key signature has its own colour (blue, orange, magenta, teal, violet, ochre, slate, in key signature order). Every note it changes gets a soft watercolour brush stroke of that colour behind its note head, and each sharp or flat in the key signature gets a matching dab; the notes themselves stay black. A written accidental in a bar leaves that pitch unhighlighted for the rest of the bar. Marking colours, the playing cursor and the looped-bar band still show over it. Turn it off under View › "Highlight notes changed by the key signature".

These were tested in a simulated browser only. They have not been checked on screen yet.

## Added 18 December 2026

- Intonation display: the green band is now narrower (40% of the marking level, for example ±14 cents at Intermediate), the card says how many cents sharp or flat you are, and the line settles at the start of each note before drawing, which smooths the jumps at note starts.
- Metronome: the ribbon's metronome button now follows the open piece's time signature and tempo at the cursor, and shows the time signature (for example "3/4"). Tools › Metronome studio is a stand-alone practice metronome with tap tempo, beat groupings, a rhythm mixer, original drum patterns, count-in, a timing check, a reference tone, memories, a practice chain and a practice timer. Its sounds and patterns are original.
- Audio setup (Edit › Audio setup, Tools › Audio setup, or the Audio tab in Preferences): choose the microphone or audio interface, which input to use on an interface, a boost level, and the speakers; check a level meter and a left-then-right test sound; and switch off the voice clean-up (echo cancellation, noise suppression, auto gain) that dulls an instrument's sound. Every part of the coach that listens, and all playback, follow the choice. It is remembered on each device and updates when devices are plugged in or out. Safari and iPhone/iPad don't let a web page choose the speaker, so there the menu points to Control Centre.

These were tested in a simulated browser only. They have not been checked on screen, by ear, or with a real microphone, interface or speakers yet.

## Added later on 18 December 2026

- Developer page (Help › Developer page, also linked from About): everything about how the coach is built and tested, what it stores on the device, and the credits and licences now sit on one page, so the learning pages keep only learning and curriculum content.
- Help pop-ups: hovering over a part of the coach (or pressing and holding it on a touch screen) shows a short note on what it does, with its keyboard shortcut. Hovering over or tapping a note in the score shows its finger position: string, finger, position and shift for the strings, fret for guitar, and the fingering for sax and trumpet. Help mode (the ? button or F1) explains anything you click instead of using it, and a short guided tour shows the main parts. The pop-ups and the note help can each be switched off in the Help menu.
- Looped bars are now highlighted with a translucent turquoise watercolour stroke (they had been showing as a solid black block).
- The practice Looper (formerly the mistake looper) moves on after its set number of repeats instead of replaying the same bars. Students can skip a loop, and skips are listed in the summary for the teacher.
- The metronome button on the bottom ribbon is now a tick box. Pressing Play gives one bar of count-in in the piece's time signature and speed; ticked, the click then carries on through the whole piece, and unticked you hear just the music. Pressing Play again during the count-in cancels it.
- The metronome only clicks while the music plays, on the playback's own beats, so it stays in time through speed and tempo changes. Every count-in (Play, Marked play-through and the Looper) uses that same beat, and a count-in from the middle of a bar keeps the bar's pattern.
- The Looper's close button reads Skip ✕ while a loop is waiting or running. Pressing it (or Esc) skips the loop, closes the Looper and lists the skip in the summary for the teacher.

These were tested in a simulated browser only. They have not been checked on screen, by touch, or by ear yet.

## Changed 21 December 2026

- The help pop-ups no longer appear by themselves. Hover and press-and-hold help, the note fingering cards and the automatic tour offer now start switched off, also on devices that had saved them as on. Help mode (the ? button or F1), Help › Take the tour and the developer page still work when asked for, and the Help menu can switch the pop-ups back on.

This was tested in a simulated browser only. It has not been checked on screen yet.

## Changed 23 December 2026

- Shared lesson (File › Shared lesson), for distance lessons over a video call. The teacher starts a lesson and reads out a 6-character code; students join and show as Student 1, 2 and so on, with no names. The teacher's piece, tempo, Play and Stop, menus and panels show on every student's screen, and the teacher can let one student or everyone take control. Devices link to each other directly (WebRTC, through the Trystero library in `lib/`); nothing is stored online.
- Jam session (Jam › Jam session): a small layered recorder. Each person records over the other layers on their own device, so call delay doesn't matter, and in a shared lesson each finished layer goes to everyone. Outside a lesson, save the jam file and send it.
- Interface: menus, side panels and layout reworked for phone, tablet and desktop, with a start screen, settings as side panels, better search, and Esc or swipe to close panels.
- Learning path and Learning tools checked against ABRSM keys and scale lists for all seven instruments, a thumb bass in the Grade 1–5 guitar pieces, new double bass pieces and a Preliminary wind piece.
- New tools: motif cards for a class set, Motif lab challenges, a picking mirror for guitar, guided technique lessons, a long-tone coach for sax and trumpet, a phrase shaping coach, and an option for the Looper to start recording when you play.
- Pitch detection accuracy improved.

Shared lessons and jam sessions need this GitHub Pages copy; they don't link or record inside claude.ai. All of this was tested in simulated browsers only (including a device-to-device link through a local relay). It has not been tried on real devices, microphones, iPad or school networks yet, and strict school networks may block the direct link.

## Changed later on 23 December 2026

- Fixed: changing the microphone in Audio setup could switch on the shared lesson's microphone instead of the one Listen uses.
- Fixed: alto sax and trumpet graded pieces loaded higher than their written key (some went outside the instrument's range).
- New class ensemble pieces: Gathering Song (4 parts, about ABODA Level 1) and Lamplight Waltz (about ABODA Level 2). The coach plays the other parts on Play.
- Sight-reading for violin, viola, cello and double bass follows ABRSM's 2024 sight-reading levels. New alto sax pieces for Preliminary and Grade 1.
- New tools: Rhythm feel coach, Tuning in the key, a whole-piece view in the Phrase shaping coach, and a Practice plan built from a take.

These were tested in a simulated browser only.

## Added in the evening of 23 December 2026

- Notation engraving follows standard practice: notes and rests grouped by the beat (threes in 6/8, two groups of four in 4/4, the middle of a 4/4 bar shown), stems by the standard rules and reaching the middle line from ledger lines, beam slopes kept gentle, staccato and accents shown, slurs and bow marks clear of the notes, small clef changes before the barline, and dynamics and hairpins on one line under each line of music, clear of every stem, beam and notehead.
- Music strip: stays on one steady line unless two lines fit, pauses its own scrolling after you scroll by hand, and the menus fold beside an open panel. The instrument's viewing angle is kept when you change task, piece, panel or mode.
- Wind pieces: breaths added to the ensemble wind parts and the Grade 1 sax study; Willow Song kept in natural minor.
- Progress over takes, Class tasks for the coaches (a teacher's set for a class), student progress files to send to a teacher (no names), and "About this note": after a take, click a note you slipped on to see what to fix and a tip.

These were tested in simulated browsers only, not yet on real screens, devices or with real takes.

## Added later in the evening of 23 December 2026

- Technique guides now show original drawings beside the written tips: bow holds (violin, cello, French double bass bow) and the guitar right hand, playing positions for violin, cello, double bass, classical guitar, alto sax and trumpet, and side cut-away and front views of the sax and trumpet mouth shapes. Each drawing names the teaching sources it was checked against, and the guide lists them under "Sources for the diagrams". Viola uses the violin drawings; the German bass bow hold isn't drawn yet.
- The guitar sitting position text now puts the head of the guitar at about eye level, matching the source.
- Class tasks: a teacher can see a summary of the answers a class sends back (who has finished each task, notes by task), copy it as text or save it as a page to print. Students are shown as Student 1, 2 and so on.

These were tested in simulated browsers only. No teacher has checked the drawings yet.

## Added late on 23 December 2026

- The 3D bow now rests on top of the strings: it tilts to each string's level (as a player's arm does), rests on both strings for double stops, and moves nearer the bridge for high notes. Before, the hair passed through a neighbouring string on many notes.
- Phrase coach: a Dynamics and climax view (the written dynamics against the take), practise the run-up to the climax, practise any hairpin, and soft and loud contrast.
- Shifting coach, String crossing coach and a positions map of the piece; shifts you missed in a take open from the feedback.
- Class tasks: hairpin, dynamics-level, shift and string-crossing tasks, a teacher-set strictness (Gentle, Normal, Strict), the next class set built from the summary, a note back to one student and a note to the whole class (saved as files with no names).
- Fingerboard explorer (touch the board to hear and name notes, see fingers and positions, scale and arpeggio shapes, Find the note) and Interleaved practice (2 to 4 passages in timed blocks, with a cold play-through the next day).
- Grade 2 violin and viola "First shift" now slides on the 1st finger from 1st to 3rd position, as the text says.

These were tested in simulated browsers only, not yet on real screens, devices or with real takes.

## Added early on 24 December 2026

- Practice plan from a take: now also picks the shift and the string crossing that most need work, and keeps to about 10 minutes; smaller findings wait under "For next time".
- Positions quiz (Tools › Positions quiz, or the Shifting coach's Quiz tab): name the position of up to 8 bars, with the reason shown and a best score kept on the device. Teachers can add it to a class set; it ticks at 6 of 8 right first time (5 for Gentle, 7 for Strict), and best scores show in the class summary as Student 1, 2… with no names.
- Harmony view (Learn menu): the key, notes coloured by scale degree, chord numbers for each bar, cadences, and the chords played on a soft piano.
- Rhythm circle (Practice menu): a bar shown as a circle with its groups marked, for 5/4, 7/8, compound time and swing; tap or play along and see early or late notes.
- Backing that follows (Practice menu): soft piano chords that follow the player's speed and can wait for the next note.

These were tested in simulated browsers only, not yet on real screens, devices or with real takes. Chord numbers in the Harmony view are worked out from one part's notes.

## Added on 24 and 25 December 2026

- Class sets: teachers can set the practice plan length (5, 10 or 15 minutes). Answers files now carry what each student's latest take found about string crossings, shifts, tuning, rhythm, dynamics and vibrato. The class summary lists the problems most of the class shared, the next set can add them as tasks, and it says which shared problems the class fixed since the last set. A one-page class report (Class summary › Save a one-page report) prints on one A4 page with whole-class numbers only.
- Practice plan from a take: now also picks a string crossing, the long note whose vibrato most needs work, and the long note whose sound faded or swelled most (not where a written hairpin asks for it).
- Vibrato coach (Tools menu): tune, beat and free stages, plus feedback on the vibrato of the long notes in a take.
- Bow speed coach (Tools menu): whole-bow drill with a click, and an "In your piece" tab listing each long note with its planned bow and speed.

- Later on 25 December: bow speed in class sets (long notes that faded, as tasks); a term report from the class summaries kept on the device, with the teacher's own term dates; students can see their own term so far, save it as a page or clear it; phrasing from students' takes in class sets.

- Also on 25 December: students can choose to add their term summary (numbers only) to the answers file they send; articulation from students' takes in class sets (staccato notes that weren't short, slurred notes that weren't joined).

- On 26 December: Articulation coach (Tools menu) for the bowed strings and winds: lists the bars with staccato notes or slurs, plays the bar as written, listens, and names each note held too long or each slur that broke. The class set's articulation task opens it and ticks when the bar comes through.

Students show as Student 1, 2… with no names, and no recordings leave the device. These were tested in simulated browsers only, not yet on real screens, devices, takes or with a real class.

## Added 30 December 2026 and 1 January 2027

- Long menus open to a few categories, and menus respond to taps on iPad and iPhone (30 December).
- On iPhone and iPad, a short tap on any button, list heading or tab that Safari sends no click for still presses it after half a second, so menus no longer get stuck after opening a piece (1 January).
- The 3D, notation and font files now sit in `lib/` instead of loading from outside sites, so a school filter that blocks those sites no longer leaves an empty screen. If a library still doesn't arrive, the page says so.
- Save or restore everything (File menu and start screen): one file with the progress, practice log, goals, settings, music files and, if ticked, recordings on this device. Restoring replaces what is there, after a check and a confirmation, and puts the old data back if there isn't room. The microphone and speaker choice stays with each device.
- Home Screen version (`manifest.webmanifest`, `icons/`) and a saved copy for poor internet (`sw.js`). The page itself is always fetched fresh when the site answers within 6 seconds. Sounds and models are saved as they are used, so an instrument not opened before still needs the internet. On iPhone and iPad the Home Screen version starts empty: save everything in Safari first, then restore it there.

Tested in desktop Chrome with simulated screens only: outside sites blocked, a save and restore between two clean browsers, damaged files, a full device, and offline opening. Not yet tried on a real iPad or iPhone, in Safari, or on a school network.

## Added later on 1 January 2027

- Menus and the start screen on phones and iPads: the start screen closes when a tap opens a list, panel or menu item, so nothing opens hidden behind it. The phone's Menu list sits above the start screen. The panel tabs no longer redraw themselves every frame while a panel is open, which kept phones busy. Choosing a grade scrolls the music list to the grade buttons.
- Saved MusicXML files now write naturals and courtesy accidentals bar by bar, plus articulations, ornaments and playing techniques such as pizz. and con sord.
- The viola has its own bowed sound (`snd/viola`) instead of borrowing the cello and violin. The bass bow hold guide draws the German bow. Nine more pieces for alto sax and trumpet, and two longer Grade 8 wind studies.
- Teachers can set a green tuning band for marking (Practice or Teacher menu), shared by code or file. View › Colour-blind friendly colours and symbols.
- The 3D hand moves between notes over a short time instead of jumping: the wrist leads shifts, fingers travel, and reaches open the hand.
- A simple view for beginners: students see a few items in each menu until they pass a step above Grade 2, teachers see everything, and a switch at the top changes it.

Tested in desktop Chrome with simulated screens only. Not yet tried on a real iPad or iPhone, in Safari, or with a class.

## Changed 1 January 2027 (source files)

- The page's code is now kept as source modules in `src/`, one per feature, with `tools/build.js` and `tools/split.js` to join and split them. Built from `src/`, the page is identical to `index.html`, so the coach itself is unchanged.

## Added on 1 January 2027 (afternoon)

- On phones and upright iPads, the panel below the music shows its information one page at a time instead of scrolling. Swipe, tap ‹ and ›, use the mouse wheel or Page Up / Page Down to turn. Lines are never cut across two pages. Window › Pages in the bottom panel switches back to scrolling; side panels still scroll.
- Technique guides have "See it move" cards: 15 looping drawings that show the movement (bow hold, tone, articulation, phrasing, shifting, vibrato, left hand, breathing, hand position).
- Teacher › Trial calibration… saves a class trial's numbers and marks to a file for setting the marking thresholds. It keeps no recordings or names.
- On slower phones the 3D picture drops its resolution only while the hand is moving, and goes back to sharp once it stops, so the hand moves smoothly.
- `src/` is updated to match, and still builds to `index.html` byte for byte.

Tested in desktop Chrome with simulated screens only. Not yet tried on a real iPad or iPhone, in Safari, or with a class.

## Changed in the evening of 1 January 2027

- The bow rolls across to a new string instead of snapping to it, and in playback it starts rolling just before the change. At every moment of the roll the hair rests on the highest string, so it never passes through a string (checked on every note of the Learning path for violin, viola, cello and bass).
- The bow slows into each change of direction and speeds up out of it; notes slurred in one bow keep an even speed. When the bow has to start somewhere else, it lifts slightly and glides there.
- Left hand: fingers keep up with the hand as they set off for a new note and lift without a kick; in a shift every finger but the guide finger travels with the hand.
- `src/` is updated to match, and still builds to `index.html` byte for byte.

Tested with simulated playback in desktop Chrome only. Not yet tried on a real iPad or iPhone.

## Credits and licences

- 3D instruments (CC BY 4.0): “Cello” by VM-Models and “Old Double Bass Low Poly Decimated” by Musicmastermatt, on Sketchfab. Textures resized, strings replaced, scaled to real string lengths.
- Instrument samples (`snd/`): from the tonejs-instruments collection (CC BY 3.0), full-length copies from the npm tonejs-instrument-*-mp3 packages, retuned, level-matched and looped. Original sources: violin and double bass from Versilian Studios (VSCO), cello and nylon guitar from Freesound, electric guitar from Karoryfer, steel acoustic guitar from the University of Iowa Musical Instrument Samples.
- 3D alto saxophone, trumpet and electric guitar (CC BY 4.0, Sketchfab): “Alto Saxophone” by Tesseract (https://sketchfab.com/3d-models/alto-saxophone-05fdf0f392af413189afb260821fcc22), “Trumpet” by Charlie Tinley and “Classic Electric Guitar - Game Ready / Low Poly” by Renend Studio. Converted for the web, textures resized, placed and scaled. The viola uses the violin model, scaled.
- Alto sax and trumpet samples (`snd/altosax`, `snd/trumpet`): tonejs-instruments collection (CC BY 3.0).
- Viola bowed samples (`snd/viola`) and articulation samples (`snd/*-pizz`, `snd/*-spic`, `snd/*-trem`, `snd/trumpet-stac`, `snd/trumpet-mute`): VSCO 2 Community Edition by Versilian Studios (Sam Gossner) and Ivy Audio (Simon Dalzell), public domain (CC0).
- Hands: WebXR Input Profiles generic hand (MIT).
- Libraries kept in `lib/`: three.js r128 with OrbitControls and GLTFLoader (MIT), VexFlow 4.2.3 (MIT). Fonts in `lib/fonts/`: Inter and Spectral (SIL Open Font License 1.1). Licence texts sit beside them.
- Shared lesson link: Trystero 0.27.0 by Dan Motzenbecker (MIT), with @noble/secp256k1 by Paul Miller (MIT), bundled in `lib/trystero-0.27.0.mjs`.
- Pitch detection: Note Pong detector (McLeod Pitch Method), from Music Theory Tools.
