/**
 * Original chapter soundtracks, described as data and played by the procedural
 * synth in audio.ts. Every pattern here is written for this project; nothing is
 * sampled or transcribed. Each loop is four bars of sixteen steps.
 */
export interface Soundtrack {
  name: string;
  bpm: number;
  /** One chord (MIDI notes, low to high) per bar. */
  chords: [number[], number[], number[], number[]];
  /** Sixteenth-step positions within a bar. */
  kick: number[];
  snare: number[];
  hat: number[];
  hatVol: number;
  /** Bass hits: step positions; the bass plays the chord root two octaves down (+12 on `bassUp` steps). */
  bass: number[];
  bassUp: number[];
  bassType: OscillatorType;
  bassVol: number;
  /** Arpeggio: which chord tone to play on each step (null = rest), cycled over the bar. */
  arp: Array<number | null>;
  arpType: OscillatorType;
  arpVol: number;
  /** Octave shift (semitones) applied to the arpeggio. */
  arpShift: number;
  /** Sustained chord pad at the start of each bar (0 = none). */
  padVol: number;
  padType: OscillatorType;
  /** Echo time in beats and its feedback. */
  echo: number;
  echoFeedback: number;
}

export const SOUNDTRACKS: Soundtrack[] = [
  {
    // Vancouver: cool dusk synthwave in A minor (Am – F – C – G).
    name: 'Harbour Lights',
    bpm: 104,
    chords: [
      [57, 60, 64],
      [53, 57, 60],
      [48, 52, 55],
      [55, 59, 62],
    ],
    kick: [0, 4, 8, 12],
    snare: [4, 12],
    hat: [1, 3, 5, 7, 9, 11, 13, 15],
    hatVol: 0.06,
    bass: [0, 2, 4, 6, 8, 10, 12, 14],
    bassUp: [6, 14],
    bassType: 'sawtooth',
    bassVol: 0.12,
    arp: [0, 1, 2, 1],
    arpType: 'square',
    arpVol: 0.035,
    arpShift: 12,
    padVol: 0,
    padType: 'triangle',
    echo: 0.75,
    echoFeedback: 0.32,
  },
  {
    // Toronto: slow, dark half-time night drive in F minor (Fm – Db – Ab – Eb).
    name: 'Lakeshore After Midnight',
    bpm: 72,
    chords: [
      [53, 56, 60, 63],
      [49, 53, 56, 60],
      [56, 60, 63, 67],
      [51, 55, 58, 62],
    ],
    kick: [0, 6, 10],
    snare: [8],
    hat: [0, 2, 4, 6, 8, 10, 12, 13, 14, 15],
    hatVol: 0.035,
    bass: [0, 6, 10],
    bassUp: [],
    bassType: 'sine',
    bassVol: 0.26,
    arp: [3, null, null, 2, null, null, 1, null, null, null, 2, null, null, null, null, null],
    arpType: 'triangle',
    arpVol: 0.05,
    arpShift: 12,
    padVol: 0.035,
    padType: 'sawtooth',
    echo: 1.5,
    echoFeedback: 0.42,
  },
  {
    // Long Island: warm, open, major-key cruise in G (G – Em – C – D).
    name: 'Out East',
    bpm: 96,
    chords: [
      [55, 59, 62],
      [52, 55, 59],
      [48, 52, 55],
      [50, 54, 57],
    ],
    kick: [0, 8],
    snare: [4, 12],
    hat: [2, 6, 10, 14],
    hatVol: 0.04,
    bass: [0, 4, 8, 12],
    bassUp: [4, 12],
    bassType: 'triangle',
    bassVol: 0.2,
    arp: [0, 1, 2, 1, 0, 2, 1, 2],
    arpType: 'triangle',
    arpVol: 0.07,
    arpShift: 12,
    padVol: 0.02,
    padType: 'triangle',
    echo: 0.5,
    echoFeedback: 0.22,
  },
  {
    // Boise: bright, driving big-sky anthem in D (D – A – Bm – G).
    name: 'Capitol Blvd',
    bpm: 116,
    chords: [
      [50, 54, 57],
      [57, 61, 64],
      [47, 50, 54],
      [55, 59, 62],
    ],
    kick: [0, 4, 8, 12],
    snare: [4, 12],
    hat: [0, 2, 4, 6, 8, 10, 12, 14],
    hatVol: 0.05,
    bass: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    bassUp: [3, 7, 11, 15],
    bassType: 'square',
    bassVol: 0.06,
    arp: [0, 2, 1, 2, 0, 2, 1, 2, 0, 2, 1, 2, 2, 1, 0, 1],
    arpType: 'sawtooth',
    arpVol: 0.028,
    arpShift: 24,
    padVol: 0.02,
    padType: 'sawtooth',
    echo: 0.75,
    echoFeedback: 0.25,
  },
  {
    // Seattle / Redmond: rainy, reflective electronica in C (Cmaj7 – Am7 – Fmaj7 – G6).
    name: 'Studio B',
    bpm: 90,
    chords: [
      [48, 52, 55, 59],
      [45, 48, 52, 55],
      [53, 57, 60, 64],
      [55, 59, 62, 64],
    ],
    kick: [0, 7, 10],
    snare: [4, 12],
    hat: [2, 6, 10, 14, 15],
    hatVol: 0.04,
    bass: [0, 7, 10],
    bassUp: [10],
    bassType: 'sine',
    bassVol: 0.22,
    arp: [0, 2, 3, 1, 3, 2, 0, 3],
    arpType: 'sine',
    arpVol: 0.07,
    arpShift: 24,
    padVol: 0.03,
    padType: 'triangle',
    echo: 0.75,
    echoFeedback: 0.45,
  },
];
