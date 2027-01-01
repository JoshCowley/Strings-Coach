# Strings Coach modules

Made by tools/split.js from live-0150.html (sha256 f5182337ee21…). Order = build order.

| File | Size | First section header |
| --- | --- | --- |
| html/010-head.html | 1 KB |  |
| css/010-style.css | 3 KB |  |
| html/020-before-style-2.html | 0 KB |  |
| css/020-style-2.css | 32 KB | layout: the 3D instrument fills the screen, notation scrolls in a ribbon along the bottom, everything else is  |
| html/030-before-audio-setup.html | 0 KB |  |
| scripts/010-audio-setup.js | 22 KB | Audio setup (window.SCAudio). Source: strings-coach-audio/src/audio.js |
| html/040-before-menu-registry.html | 0 KB |  |
| scripts/020-menu-registry.js | 4 KB | Menu registry (window.SCMenu). Source: strings-coach-ui/registry.js. How to use: strings-coach-ui/README.md |
| html/050-before-hand-model-data.html | 28 KB |  |
| core/010-hand-model-data.js | 246 KB |  |
| core/020-core-instruments-fingering-engine.js | 5 KB | Core: instruments, fingering engine, parsers (no DOM except DOMParser in parseXml) |
| core/030-fingering-rules.js | 21 KB | Fingering rules (Dec 2026) |
| core/040-midi.js | 3 KB | MIDI |
| core/050-musicxml.js | 12 KB | MusicXML |
| core/060-demo-pieces.js | 1 KB | Demo pieces (generated, public-domain melody) |
| html/060-before-chord-and-double-stop-check.html | 0 KB |  |
| listen/010-chord-and-double-stop-check.js | 5 KB | Chord and double-stop check (score-informed polyphonic detection) |
| listen/020-listen-strings-coach-s-pitch-engine.js | 15 KB | Listen: Strings Coach's pitch engine |
| listen/030-tonecheck-tone-and-phrasing-measures.js | 11 KB | ToneCheck: tone and phrasing measures from a recorded take |
| listen/040-coachfb-musical-feedback-from-a-marked.js | 37 KB | CoachFB: musical feedback from a marked take (Dec 2026, round 2: musical language) |
| html/070-before-shared-state.html | 0 KB |  |
| main/010-shared-state.js | 0 KB |  |
| main/020-3d.js | 0 KB | 3D |
| main/030-whole-instrument-models.js | 4 KB | Whole-instrument models (CC BY 4.0: cello "Cello" by VM-Models; double bass "Old Double Bass Low Poly Decimate |
| main/040-fingerboard-shape.js | 18 KB | Fingerboard shape |
| main/050-left-hand-rigged-gltf-hand.js | 39 KB | Left hand: rigged glTF hand (WebXR Input Profiles "generic-hand", MIT licence) |
| main/060-hand-motion.js | 36 KB | Hand motion (Jan 2027, hand motion thread) |
| main/070-bow-on-the-strings.js | 4 KB | Bow on the strings (Dec 2026, bow hair thread) |
| main/080-bow.js | 8 KB | Bow |
| main/090-bow-motion.js | 6 KB | Bow motion (Jan 2027, hand motion thread) |
| main/100-music.js | 1 KB | Music |
| main/110-notation.js | 1 KB | Notation (VexFlow, MIT) |
| main/120-engraving-rules.js | 34 KB | Engraving rules (Dec 2026, engraving thread) |
| main/130-sound-and-playback.js | 13 KB | Sound and playback (sound upgrade, Dec 2026) |
| main/140-articulations-and-playing-styles.js | 22 KB | Articulations and playing styles (sound sets, Dec 2026) |
| main/150-loading.js | 2 KB | Loading |
| main/160-practice-strings-coach-listens.js | 27 KB | Practice: Strings Coach listens |
| main/170-learning-path.js | 15 KB | Learning path |
| main/180-grades-1-6.js | 25 KB | Grades 1–6 |
| main/190-christmas-songs.js | 6 KB | Christmas songs (traditional carols, public domain) |
| main/200-bowing-technique.js | 7 KB | Bowing technique (cello and double bass) |
| main/210-violin-course.js | 3 KB | Violin course |
| main/220-viola-course.js | 7 KB | Viola course |
| main/230-fingering-choices.js | 10 KB | Fingering choices |
| main/240-events.js | 3 KB | Events |
| main/250-coach-recordings-tone-and-phrasing.js | 39 KB | Coach (Dec 2026): recordings, tone and phrasing, analysis, takes |
| main/260-practice-routine-goals-notes-technique.js | 30 KB | Practice (Dec 2026): routine, goals, notes, technique, summary; teacher space |
| main/270-menu-every-function-in-one-list.js | 9 KB | Menu: every function in one list; a tick pins it to the ribbon |
| main/280-practice-log-what-was-practised-how-long.js | 25 KB | Practice log (Dec 2026): what was practised, how long, how, how it went, and the student's reflection; |
| main/290-weekly-practice-plan.js | 14 KB | Weekly practice plan (Dec 2026) |
| main/300-learning-sequence-preliminary-to-grade-4.js | 170 KB | Learning sequence, Preliminary to Grade 4: original pieces and a theory strand |
| main/310-rock-school-for-guitar-an-original.js | 125 KB | Rock school for guitar (Dec 2026): an original graded rock program, Rock Debut to Rock Grade 8 |
| main/320-learning-tools.js | 115 KB | Learning tools (Dec 2026) |
| main/330-jam-room-mic-effects-looper-recordings.js | 75 KB | Jam room (window.SCJam): mic, effects, looper, recordings, motif lab. Source: strings-coach-jam/ |
| main/340-menu-bar-and-shell-menu-bar-toolbar.js | 47 KB | Menu bar and shell (Dec 2026): menu bar, toolbar, instrument picker, preferences, lesson panel, status bar. So |
| main/350-start-screen-and-finding-things-home.js | 29 KB | Start screen and finding things (Dec 2026): Home start screen with the next step, tiles by job, phone tab bar, |
| main/360-music-files-save-musicxml-and-midi-part.js | 42 KB | Music files (window.SCFiles): save MusicXML and MIDI, part chooser, repeats, files kept on this device. Source |
| main/370-auto-arranger-simplifies-a-part-for-a.js | 60 KB | Auto arranger (window.SCArrange): simplifies a part for a grade. Source: strings-coach-arranger/ |
| main/380-interactive-practice.js | 58 KB | Interactive practice (Dec 2026) |
| main/390-granular-lab.js | 21 KB | Granular lab (Dec 2026) |
| main/400-transport-on-the-bottom-ribbon-and.js | 22 KB | Transport on the bottom ribbon and intonation display (Dec 2026, round 3) |
| main/410-key-signature-highlights-each-sharp-or.js | 6 KB | Key signature highlights (keycol thread): each sharp or flat in the key signature gets its own colour, |
| main/420-metronome-that-follows-the-piece.js | 11 KB | Metronome that follows the piece (Dec 2026) |
| main/430-metronome-studio.js | 48 KB | Metronome studio (Dec 2026) |
| main/440-help-developer-page-hover-help-note.js | 30 KB | Help: developer page, hover help, note fingering pop-ups, help mode and tour (help thread, Dec 18) |
| main/450-creative-tools-round-2.js | 23 KB | Creative tools round 2 (creative thread, 22 Dec 2026) |
| main/460-layout-dorico-style-zones-round-the.js | 85 KB | Layout (interface thread, 22 Dec 2026): Dorico-style zones round the music |
| main/470-vibrato-coach.js | 25 KB | Vibrato coach (creative round 39; take feedback round 40) |
| main/480-bow-speed-coach.js | 18 KB | Bow speed coach (creative round 39; in your piece round 46) |
| main/490-articulation-coach.js | 16 KB | Articulation coach (creative round 52) |
| main/500-string-crossing-coach.js | 17 KB | String crossing coach (creative round 33) |
| main/510-shifting-coach.js | 30 KB | Shifting coach (creative round 32) |
| main/520-about-this-note.js | 18 KB | About this note (creative round 24) |
| main/530-class-tasks-for-the-coaches.js | 99 KB | Class tasks for the coaches (creative round 22; class summary, round 25) |
| main/540-progress-over-takes.js | 28 KB | Progress over takes (creative round 21; sharing with a teacher, round 22b) |
| main/550-practice-plan-from-a-take.js | 19 KB | Practice plan from a take (creative round 20) |
| main/560-tuning-in-the-key.js | 22 KB | Tuning in the key (creative round 18) |
| main/570-rhythm-feel-coach.js | 23 KB | Rhythm feel coach (creative round 17) |
| main/580-phrase-shaping-coach.js | 53 KB | Phrase shaping coach (creative round 16) |
| main/590-long-tone-coach.js | 17 KB | Long-tone coach (creative round 15) |
| main/600-guided-technique-lessons.js | 17 KB | Guided technique lessons (creative round 14) |
| main/610-motif-lab-challenges.js | 14 KB | Motif lab challenges (creative round 13) |
| main/620-class-motif-cards.js | 21 KB | Class motif cards (creative round 11) |
| main/630-start-when-i-play-looping.js | 7 KB | Start-when-I-play looping (creative round 10) |
| main/640-bow-mirror.js | 66 KB | Bow mirror (creative thread, round 2, 22 Dec 2026) |
| main/650-fingerboard-explorer-and-interleaved.js | 31 KB | Fingerboard explorer + Interleaved practice (Dec 2026, interactive thread) |
| main/660-harmony-view.js | 21 KB | Harmony view (Dec 2026, interactive thread) |
| main/670-rhythm-circle.js | 18 KB | Rhythm circle (Dec 2026, interactive thread) |
| main/680-backing-that-follows-you.js | 13 KB | Backing that follows you (Dec 2026, interactive thread) |
| main/690-green-tuning-band-and-colour-blind.js | 24 KB | Green tuning band + colour-blind option (Jan 2027, tuning band thread) |
| main/700-simple-student-view.js | 12 KB | Simple student view (Jan 2027, simple-view thread; Josh's list item 11) |
| main/710-shared-lesson-and-jam-session-recorder.js | 50 KB | Shared lesson + jam session recorder (Dec 2026) |
| main/720-class-ensemble-pieces-one-original-piece.js | 8 KB | Class ensemble pieces (Dec 23 curriculum round 14): one original piece with a part for every instrument, pitch |
| main/730-class-ensemble-second-piece-lamplight.js | 5 KB | Class ensemble, second piece (Dec 23 curriculum round 17): Lamplight Waltz, about ABODA Level 2 (an estimate:  |
| main/740-trial-calibration.js | 22 KB | Trial calibration (Jan 2027, prep thread; Josh's list item 5) |
| main/750-startup.js | 0 KB |  |
| html/080-before-technique-guides.html | 0 KB |  |
| scripts/030-technique-guides.js | 86 KB | Technique guides (Dec 2026) |
| html/090-before-remote-lessons.html | 0 KB |  |
| remote/010-remote-lessons.js | 2 KB | Remote lessons (Dec 2026) |
| remote/020-pure-helpers.js | 3 KB | pure helpers (tested in Node) |
| remote/030-audio.js | 3 KB | audio |
| remote/040-the-panel.js | 8 KB | the panel |
| remote/050-lag-check.js | 6 KB | lag check |
| remote/060-lesson-clock.js | 7 KB | lesson clock |
| remote/070-record-and-send.js | 6 KB | record and send (on this device) |
| remote/080-open-close-events.js | 4 KB | open / close / events |
| html/100-before-technique-diagrams.html | 0 KB |  |
| scripts/040-technique-diagrams.js | 224 KB |  |
| html/110-before-script.html | 0 KB |  |
| scripts/050-script.js | 217 KB |  |
| html/120-before-backup.html | 2 KB |  |
| scripts/060-backup.js | 13 KB | the browser's stores |
| html/130-end.html | 0 KB |  |
