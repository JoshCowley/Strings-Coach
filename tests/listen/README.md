# Listen engine test program

Simulated students on violin, cello, double bass and guitar, after Scale Practice's test program.
Each student makes known mistakes; the audio is synthesised and run through the same `listen.js`
and `chord_check.js` the page uses. A take passes only if every note gets exactly the expected mark.

```
node sim.js          # standard: ±12 cent vibrato, -54 dB noise
node sim.js hard     # ±30 cent vibrato, quiet player, -40 dB noise
SR=44100 node sim.js # at a 44.1 kHz audio rate
```

Passages: two-octave major scales, repeated notes (re-bowed / re-plucked), and double stops or chords.
Students (single notes): accurate, out of tune, wrong notes, rushing and dragging, missed notes, mixed.
Students (chords): accurate, note missing, one note wrong, out of tune, late and early, missed chord.
The last block measures Find my note's blind chord recognition.

Results on 3 Dec 2026 (synthetic audio only, not real players): standard 56/56, hard 56/56,
44.1 kHz 56/56; blind recognition 68/68.
