# Strings Coach

3D cello, double bass and guitar fingering lab with practice modes that listen through the microphone.

- Live site: https://joshcowley.github.io/Strings-Coach/
- `index.html` plus `models/` and `samples/` is the complete site. To run it locally, use a web server (for example `python3 -m http.server` in this folder, then http://localhost:8000), not a double-click: browsers block the 3D models and microphone on `file://` pages.
- `source/` holds the template (`page.html`), the fingering and file-reading code (`core.js`), the practice code (`prac.js`) and the Note Pong pitch detector (`note-pong-pitch.js`, unchanged from Output/Music-Theory-Tools).
- Practice modes: Tuner, Find my note, Wait for me, Marked play-through.
- Scale builder: major; harmonic, melodic and natural minor; chromatic; whole-tone; major and minor pentatonic; all seven modes; major, minor, augmented, dominant 7th and diminished 7th arpeggios; 1–3 octaves, straight or broken thirds. Notes are spelled by scale degree.
- Learning path for each instrument: a Preliminary-style and Grade 1-style sequence of open-string work, finger patterns, scales, arpeggios and original studies. Each step unlocks the next at 80% of notes green in Marked play-through at full tempo. This is a general sequence in the style of AMEB, not the official AMEB technical work list. Progress and a teacher-filled repertoire checklist are saved in the browser.
- Tempo box with ±5% / ±10% steps (changes mid-play without a jump) and a metronome that follows the music's beats while playing. Levels: Beginner ±35 cents / ±250 ms, Intermediate ±25 / ±150, Advanced ±15 / ±90.
- Tested only with synthesised bowed-string audio through a simulated microphone in headless Chrome. Not yet tried with a real instrument, a real microphone, or Safari/Firefox.

## Credits and licences

- 3D instruments (CC BY 4.0): “Cello” by VM-Models and “Old Double Bass Low Poly Decimated” by Musicmastermatt, on Sketchfab. Textures resized, strings replaced, scaled to real string lengths.
- Instrument samples: nbrosowsky/tonejs-instruments (CC BY 3.0).
- Hands: WebXR Input Profiles generic hand (MIT).
- Libraries loaded from CDNs: three.js r128 (MIT), VexFlow 4 (MIT).
- Pitch detection: Note Pong detector (McLeod Pitch Method), from Music Theory Tools.
