/* ══════════════════════════════════════════════════════════════════
   note-pong-pitch.js — pitch detection for Note Pong.

   Time-domain detection (McLeod Pitch Method / NSDF), NOT FFT
   peak-picking. FFT peak-picking reports the loudest partial, which on
   a clarinet, a brass instrument or a bowed string is very often not
   the fundamental — that is the classic octave error. MPM measures how
   well the waveform repeats against itself, so a strong upper partial
   does not create a competing "peak" the way it does in a spectrum.

   The FFT in this file is used only to compute the autocorrelation
   quickly (Wiener–Khinchin). It is not used to pick the pitch.

   Loads as a plain <script> in the browser (window.NotePongPitch) and
   as a CommonJS module in Node (for the test harness), so the detection
   maths that ships is the same maths that is tested.

   Public API
   ──────────
     NotePongPitch.createDetector(opts) -> detector
       detector.process(Float32Array frame) -> reading | null
       detector.reset()
       detector.config                      (live, mutable)

     NotePongPitch.detectPitch(samples, sampleRate, opts) -> raw result
       one-shot, no smoothing/gating — what the tests measure

     Helpers: hzToMidi, midiToHz, centsBetween, hzToCents,
              INSTRUMENTS, noteNameFromMidi

   A reading looks like:
     { hz, clarity, rms, dbfs, midi, cents, smoothedHz, smoothedMidi,
       voiced, judgeable, octaveFix }

   `voiced`    — above the noise gate and clear enough to trust
   `judgeable` — voiced AND past the onset guard, i.e. safe to score.
                 The first few tens of ms of a note are chaotic
                 (reed speaking, bow catching, breath attack); judging
                 there punishes normal playing.
   ══════════════════════════════════════════════════════════════════ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.NotePongPitch = factory();
}(typeof self !== 'undefined' ? self : this, function () {
'use strict';

/* ──────────────────────────────────────────────────────────────────
   0 · Defaults. Every one of these is meant to be tuned by ear.
   ────────────────────────────────────────────────────────────────── */
var DEFAULTS = {
  sampleRate:        44100,

  /* Analysis window in samples. The lowest detectable pitch needs
     roughly two periods inside the window, so the floor is about
     sampleRate / (windowSize / 2):
        2048 @ 44.1k -> ~43 Hz  (F1)   latency ~46 ms
        4096 @ 44.1k -> ~22 Hz  (F0)   latency ~93 ms
     2048 is the default because latency is the feel of the game.
     Switch to 4096 only for genuinely low instruments. */
  windowSize:        2048,

  /* Hop between analyses. 512 @ 44.1k = 11.6 ms = ~86 readings/sec,
     which is enough for the bat to feel attached to the sound. */
  hopSize:           512,

  /* Search bounds, in Hz. Clamped to what the window can support. */
  minHz:             55,     /* A1 */
  maxHz:             2100,   /* ~C7 */

  /* MPM peak-picking threshold. The chosen peak is the FIRST key
     maximum reaching clarityThreshold * (highest key maximum).
     Taking the first (lowest-lag) such peak is the primary defence
     against octave-DOWN errors. 0.8–0.9 is the usual range. */
  peakThreshold:     0.85,

  /* Minimum NSDF value at the chosen peak for the reading to count as
     voiced. Noisy/breathy/unpitched input sits well below this. */
  clarityThreshold:  0.80,

  /* Amplitude noise gate, dBFS on window RMS. This runs in classrooms:
     air-conditioning, chatter and another student two metres away all
     have to fall below this. -50 dBFS is a starting point; raise it
     (towards -40) in a loud room. */
  noiseGateDb:       -50,

  /* Onset guard. Pitch is detected but NOT judged for this long after
     the note starts sounding. */
  onsetGuardMs:      60,

  /* Smoothing on the bat position, applied in CENTS (log space), which
     is where pitch actually lives — smoothing in Hz makes the bat lazy
     low and twitchy high.
       0   = no smoothing, bat jitters
       1   = frozen, bat never moves
     ~0.35 is a starting point. THIS IS THE FEEL OF THE GAME. */
  smoothing:         0.35,

  /* Median-of-3 on raw readings before smoothing. Kills isolated
     single-frame outliers without adding the lag that heavier
     smoothing would. */
  medianFilter:      true,

  /* Tuning reference. */
  a4:                440,

  /* Octave-error repair (see §4). */
  subharmonicCheck:  true,
  subharmonicRatio:  0.90,
  rangeClamp:        true,
  rangeMinHz:        null,   /* set from the chosen instrument */
  rangeMaxHz:        null
};

/* ──────────────────────────────────────────────────────────────────
   1 · Pitch maths
   ────────────────────────────────────────────────────────────────── */
var NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

function hzToMidi(hz, a4) { return 69 + 12 * Math.log2(hz / (a4 || 440)); }
function midiToHz(m, a4)  { return (a4 || 440) * Math.pow(2, (m - 69) / 12); }
function centsBetween(hz, refHz) { return 1200 * Math.log2(hz / refHz); }
function hzToCents(hz, a4) { return hzToMidi(hz, a4) * 100; }

function noteNameFromMidi(m) {
  var r = Math.round(m);
  return NOTE_NAMES[((r % 12) + 12) % 12] + (Math.floor(r / 12) - 1);
}

/* ──────────────────────────────────────────────────────────────────
   2 · Minimal radix-2 FFT (in-place, real/imag pair of arrays).
       Used only to compute the autocorrelation in O(n log n).
   ────────────────────────────────────────────────────────────────── */
function fft(re, im, inverse) {
  var n = re.length, i, j, k, m, step, ang, wr, wi, ur, ui, tr, ti;
  for (i = 1, j = 0; i < n; i++) {
    var bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      tr = re[i]; re[i] = re[j]; re[j] = tr;
      ti = im[i]; im[i] = im[j]; im[j] = ti;
    }
  }
  for (step = 2; step <= n; step <<= 1) {
    ang = (inverse ? 2 : -2) * Math.PI / step;
    wr = Math.cos(ang); wi = Math.sin(ang);
    for (i = 0; i < n; i += step) {
      ur = 1; ui = 0;
      for (k = 0; k < step / 2; k++) {
        m = i + k;
        var vr = re[m + step / 2] * ur - im[m + step / 2] * ui;
        var vi = re[m + step / 2] * ui + im[m + step / 2] * ur;
        re[m + step / 2] = re[m] - vr;
        im[m + step / 2] = im[m] - vi;
        re[m] += vr; im[m] += vi;
        tr = ur * wr - ui * wi; ui = ur * wi + ui * wr; ur = tr;
      }
    }
  }
  if (inverse) for (i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
}

function nextPow2(x) { var p = 1; while (p < x) p <<= 1; return p; }

/* ──────────────────────────────────────────────────────────────────
   3 · NSDF — the normalised square difference function (McLeod).

       n(τ) = 2·r(τ) / m(τ)

       r(τ) = Σ x[j]·x[j+τ]                      (autocorrelation)
       m(τ) = Σ (x[j]² + x[j+τ]²)                (energy in the overlap)

       Dividing by the overlap energy is what stops the function decaying
       as τ grows, which is exactly the bias that makes plain
       autocorrelation pick a too-low octave.
   ────────────────────────────────────────────────────────────────── */
function computeNSDF(x, maxLag) {
  var N = x.length;
  var size = nextPow2(2 * N);
  var re = new Float64Array(size), im = new Float64Array(size);
  var i;
  for (i = 0; i < N; i++) re[i] = x[i];

  fft(re, im, false);
  for (i = 0; i < size; i++) {              /* power spectrum */
    var a = re[i], b = im[i];
    re[i] = a * a + b * b;
    im[i] = 0;
  }
  fft(re, im, true);                        /* -> linear autocorrelation */

  /* Cumulative energy, so m(τ) is O(1) per lag. */
  var E = new Float64Array(N + 1);
  for (i = 0; i < N; i++) E[i + 1] = E[i] + x[i] * x[i];

  var nsdf = new Float64Array(maxLag + 1);
  for (var tau = 0; tau <= maxLag; tau++) {
    var m = E[N - tau] + (E[N] - E[tau]);
    nsdf[tau] = m > 0 ? (2 * re[tau]) / m : 0;
  }
  return nsdf;
}

/* Key maxima: the highest point in each positively-sloped region
   between a positive-going and the next negative-going zero crossing. */
function keyMaxima(nsdf, minLag, maxLag) {
  var peaks = [], tau = minLag;

  /* Skip the initial descent from n(0)=1 down through zero. */
  while (tau < maxLag && nsdf[tau] > 0) tau++;
  while (tau < maxLag && nsdf[tau] <= 0) tau++;

  var bestTau = -1, bestVal = -Infinity;
  for (; tau < maxLag; tau++) {
    if (nsdf[tau] > bestVal) { bestVal = nsdf[tau]; bestTau = tau; }
    if (nsdf[tau] > 0 && nsdf[tau + 1] <= 0) {      /* region closed */
      if (bestTau > 0) peaks.push({ tau: bestTau, val: bestVal });
      bestTau = -1; bestVal = -Infinity;
      while (tau < maxLag && nsdf[tau + 1] <= 0) tau++;
    }
  }
  if (bestTau > 0) peaks.push({ tau: bestTau, val: bestVal });
  return peaks;
}

/* Parabolic interpolation around an integer lag. Without this the
   resolution at A4 with a 2048 window is roughly 20 cents, which is
   useless at level 5 where the tolerance is ±15–20 cents. With it,
   resolution is well under a cent (see the test report). */
function refine(nsdf, tau) {
  if (tau <= 0 || tau >= nsdf.length - 1) return { tau: tau, val: nsdf[tau] };
  var a = nsdf[tau - 1], b = nsdf[tau], c = nsdf[tau + 1];
  var denom = 2 * (2 * b - a - c);
  if (denom === 0) return { tau: tau, val: b };
  var shift = (c - a) / denom;
  if (!isFinite(shift) || Math.abs(shift) > 1) return { tau: tau, val: b };
  return { tau: tau + shift, val: b - (a - c) * shift / 4 };
}

/* ──────────────────────────────────────────────────────────────────
   4 · One-shot detection, including the octave-error repairs.

   Three named defences, in the order they fire. Each sets
   `octaveFix` so the test harness can report which one did the work:

     'mpm-first-peak'  MPM's own rule — take the first key maximum that
                       reaches peakThreshold × the highest one, not the
                       highest one itself. Guards octave-DOWN.
     'subharmonic'     After choosing τ, look at τ/2. If the waveform
                       repeats nearly as well at half the period, the
                       true fundamental is the octave above and the
                       chosen peak was a period doubling. Guards the
                       octave-DOWN case MPM's rule misses on very
                       symmetrical timbres (clarinet, stopped pipes).
     'range-clamp'     If the result sits outside the selected
                       instrument's range but an octave transposition
                       of it sits inside, take that. Cheap, and it is
                       the defence that matters most in a band room —
                       nobody's trombone is playing C7.
   ────────────────────────────────────────────────────────────────── */
function detectPitch(samples, sampleRate, opts) {
  var cfg = Object.assign({}, DEFAULTS, { sampleRate: sampleRate }, opts || {});
  var N = samples.length;

  /* RMS / gate */
  var sumSq = 0;
  for (var i = 0; i < N; i++) sumSq += samples[i] * samples[i];
  var rms = Math.sqrt(sumSq / N);
  var dbfs = rms > 0 ? 20 * Math.log10(rms) : -Infinity;
  if (dbfs < cfg.noiseGateDb) {
    return { hz: null, clarity: 0, rms: rms, dbfs: dbfs, voiced: false, reason: 'gate', octaveFix: null };
  }

  /* Remove DC — a mic with any offset biases the autocorrelation. */
  var mean = 0;
  for (i = 0; i < N; i++) mean += samples[i];
  mean /= N;
  var x = new Float64Array(N);
  for (i = 0; i < N; i++) x[i] = samples[i] - mean;

  var minLag = Math.max(2, Math.floor(cfg.sampleRate / cfg.maxHz));
  var maxLag = Math.min(N - 2, Math.ceil(cfg.sampleRate / cfg.minHz));
  if (maxLag <= minLag) {
    return { hz: null, clarity: 0, rms: rms, dbfs: dbfs, voiced: false, reason: 'window-too-short', octaveFix: null };
  }

  var nsdf = computeNSDF(x, maxLag);
  var peaks = keyMaxima(nsdf, minLag, maxLag);
  if (!peaks.length) {
    return { hz: null, clarity: 0, rms: rms, dbfs: dbfs, voiced: false, reason: 'no-peak', octaveFix: null };
  }

  var highest = peaks.reduce(function (a, p) { return p.val > a ? p.val : a; }, -Infinity);
  var cut = cfg.peakThreshold * highest;

  var chosen = null;
  for (i = 0; i < peaks.length; i++) {
    if (peaks[i].val >= cut) { chosen = peaks[i]; break; }   /* FIRST, not highest */
  }
  if (!chosen) chosen = peaks[0];
  var fix = 'mpm-first-peak';

  /* Defence 2 — subharmonic / period-doubling check. */
  if (cfg.subharmonicCheck) {
    var half = chosen.tau / 2;
    if (half >= minLag) {
      var hi = Math.round(half);
      var vHalf = Math.max(nsdf[hi - 1] || -1, nsdf[hi] || -1, nsdf[hi + 1] || -1);
      if (vHalf >= cfg.subharmonicRatio * chosen.val) {
        var hiTau = hi;
        if ((nsdf[hi - 1] || -1) > nsdf[hiTau]) hiTau = hi - 1;
        if ((nsdf[hi + 1] || -1) > nsdf[hiTau]) hiTau = hi + 1;
        chosen = { tau: hiTau, val: nsdf[hiTau] };
        fix = 'subharmonic';
      }
    }
  }

  var r = refine(nsdf, Math.round(chosen.tau));
  var hz = cfg.sampleRate / r.tau;
  var clarity = Math.max(0, Math.min(1, r.val));

  /* Defence 3 — instrument range clamp. */
  if (cfg.rangeClamp && cfg.rangeMinHz && cfg.rangeMaxHz) {
    var guard = 0;
    while (hz < cfg.rangeMinHz && hz * 2 <= cfg.rangeMaxHz && guard++ < 4) { hz *= 2; fix = 'range-clamp'; }
    guard = 0;
    while (hz > cfg.rangeMaxHz && hz / 2 >= cfg.rangeMinHz && guard++ < 4) { hz /= 2; fix = 'range-clamp'; }
  }

  return {
    hz: hz,
    clarity: clarity,
    rms: rms,
    dbfs: dbfs,
    voiced: clarity >= cfg.clarityThreshold,
    reason: clarity >= cfg.clarityThreshold ? null : 'unclear',
    octaveFix: fix,
    midi: hzToMidi(hz, cfg.a4)
  };
}

/* ──────────────────────────────────────────────────────────────────
   5 · Stateful detector — gating, onset guard, median, smoothing.
   ────────────────────────────────────────────────────────────────── */
function createDetector(opts) {
  var cfg = Object.assign({}, DEFAULTS, opts || {});
  var history = [];          /* last 3 raw cents values, for the median */
  var smoothedCents = null;
  var voicedSince = null;    /* ms timestamp the current note started */
  var lastVoiced = false;

  function reset() {
    history = []; smoothedCents = null; voicedSince = null; lastVoiced = false;
  }

  function process(frame, nowMs) {
    var now = (typeof nowMs === 'number') ? nowMs
            : (typeof performance !== 'undefined' ? performance.now() : Date.now());
    var raw = detectPitch(frame, cfg.sampleRate, cfg);

    if (!raw.voiced) {
      /* Note released. Smoothing state is kept so a brief gap (a bow
         change, a tongued articulation) does not reset the bat — the
         game layer decides, via its own grace period, when a gap has
         become a dropped note. */
      lastVoiced = false;
      voicedSince = null;
      history.length = 0;
      return {
        hz: null, clarity: raw.clarity, rms: raw.rms, dbfs: raw.dbfs,
        midi: null, cents: null,
        smoothedHz: smoothedCents == null ? null : midiToHz(smoothedCents / 100, cfg.a4),
        smoothedMidi: smoothedCents == null ? null : smoothedCents / 100,
        voiced: false, judgeable: false, reason: raw.reason, octaveFix: null
      };
    }

    if (!lastVoiced) { voicedSince = now; lastVoiced = true; smoothedCents = null; history.length = 0; }

    var cents = hzToCents(raw.hz, cfg.a4);

    var use = cents;
    if (cfg.medianFilter) {
      history.push(cents);
      if (history.length > 3) history.shift();
      if (history.length === 3) {
        var s = history.slice().sort(function (a, b) { return a - b; });
        use = s[1];
      }
    }

    if (smoothedCents == null) smoothedCents = use;
    else smoothedCents += (1 - cfg.smoothing) * (use - smoothedCents);

    var judgeable = (now - voicedSince) >= cfg.onsetGuardMs;

    return {
      hz: raw.hz,
      clarity: raw.clarity,
      rms: raw.rms,
      dbfs: raw.dbfs,
      midi: raw.midi,
      cents: cents,
      smoothedHz: midiToHz(smoothedCents / 100, cfg.a4),
      smoothedMidi: smoothedCents / 100,
      voiced: true,
      judgeable: judgeable,
      reason: null,
      octaveFix: raw.octaveFix
    };
  }

  return {
    config: cfg,
    process: process,
    reset: reset,
    set: function (k, v) { cfg[k] = v; }
  };
}

/* ──────────────────────────────────────────────────────────────────
   6 · Instruments — transposition, clef, working range.

   `transpose` is the number of semitones ADDED to sounding pitch to get
   written pitch. A B♭ trumpet's written C4 sounds B♭3, a major 2nd
   lower, so written = sounding + 2.

   The ranges are deliberately CONSERVATIVE school-player working ranges,
   not professional ranges, and they are a starting point to edit rather
   than an authority — they are here to stop the octave clamp doing
   something silly, and to keep targets playable. Both ends are editable
   in the settings panel.
   ────────────────────────────────────────────────────────────────── */
var INSTRUMENTS = {
  'concert-treble': { label: 'Concert pitch — treble',  transpose: 0,  clef: 'treble', lowMidi: 60, highMidi: 84 },
  'concert-bass':   { label: 'Concert pitch — bass',    transpose: 0,  clef: 'bass',   lowMidi: 40, highMidi: 64 },
  'bb-treble':      { label: 'B♭ — trumpet, clarinet',  transpose: 2,  clef: 'treble', lowMidi: 55, highMidi: 79 },
  'bb-tenor':       { label: 'B♭ — tenor sax',          transpose: 14, clef: 'treble', lowMidi: 44, highMidi: 68 },
  'eb-alto':        { label: 'E♭ — alto sax',           transpose: 9,  clef: 'treble', lowMidi: 49, highMidi: 77 },
  'eb-bari':        { label: 'E♭ — baritone sax',       transpose: 21, clef: 'treble', lowMidi: 37, highMidi: 65 },
  'f-horn':         { label: 'F — horn',                transpose: 7,  clef: 'treble', lowMidi: 48, highMidi: 72 },
  'trombone':       { label: 'Concert — trombone',      transpose: 0,  clef: 'bass',   lowMidi: 40, highMidi: 65 },
  'viola':          { label: 'Concert — viola',         transpose: 0,  clef: 'alto',   lowMidi: 48, highMidi: 76 },
  'voice-treble':   { label: 'Voice — treble',          transpose: 0,  clef: 'treble', lowMidi: 55, highMidi: 79 }
};

return {
  DEFAULTS: DEFAULTS,
  INSTRUMENTS: INSTRUMENTS,
  createDetector: createDetector,
  detectPitch: detectPitch,
  computeNSDF: computeNSDF,
  hzToMidi: hzToMidi,
  midiToHz: midiToHz,
  hzToCents: hzToCents,
  centsBetween: centsBetween,
  noteNameFromMidi: noteNameFromMidi
};
}));
