import { ChordTypeDefinition, ChordToneDefinition, TranspositionKey, InstrumentKey } from '../types';

export interface ItalianPitchInfo {
  index: number;
  ja: string;
  solfege: string;
}

export const PITCH_NAMES = [
  { pitchClass: 0, english: 'C', ja: 'ド', solfege: 'Do' },
  { pitchClass: 1, english: 'C#', ja: 'ド♯', solfege: 'Do#' },
  { pitchClass: 2, english: 'D', ja: 'レ', solfege: 'Re' },
  { pitchClass: 3, english: 'E♭', ja: 'ミ♭', solfege: 'Mi♭' },
  { pitchClass: 4, english: 'E', ja: 'ミ', solfege: 'Mi' },
  { pitchClass: 5, english: 'F', ja: 'ファ', solfege: 'Fa' },
  { pitchClass: 6, english: 'F#', ja: 'ファ♯', solfege: 'Fa#' },
  { pitchClass: 7, english: 'G', ja: 'ソ', solfege: 'Sol' },
  { pitchClass: 8, english: 'A♭', ja: 'ラ♭', solfege: 'La♭' },
  { pitchClass: 9, english: 'A', ja: 'ラ', solfege: 'La' },
  { pitchClass: 10, english: 'B♭', ja: 'シ♭', solfege: 'Si♭' },
  { pitchClass: 11, english: 'B', ja: 'シ', solfege: 'Si' },
];

export const ITALIAN_PITCHES: ItalianPitchInfo[] = [
  { index: 0, ja: 'ド', solfege: 'Do' },
  { index: 1, ja: 'ド♯', solfege: 'Do#' },
  { index: 2, ja: 'レ', solfege: 'Re' },
  { index: 3, ja: 'ミ♭', solfege: 'Mi♭' },
  { index: 4, ja: 'ミ', solfege: 'Mi' },
  { index: 5, ja: 'ファ', solfege: 'Fa' },
  { index: 6, ja: 'ファ♯', solfege: 'Fa#' },
  { index: 7, ja: 'ソ', solfege: 'Sol' },
  { index: 8, ja: 'ラ♭', solfege: 'La♭' },
  { index: 9, ja: 'ラ', solfege: 'La' },
  { index: 10, ja: 'シ♭', solfege: 'Si♭' },
  { index: 11, ja: 'シ', solfege: 'Si' },
];

/**
 * Gets the Concert (Sounding) Pitch and English note name for a given Italian index (0=ド, 1=ド#...)
 * based on the instrument's transposition key.
 */
export function getPitchInfoForItalianIndex(italianIndex: number, transposition: TranspositionKey) {
  const soundingOffset = TRANSPOSITION_SETTINGS[transposition].soundingOffset; // C:0, Bb:-2, Eb:+3, F:-7
  const concertPc = (((italianIndex + soundingOffset) % 12) + 12) % 12;
  const italianItem = ITALIAN_PITCHES[italianIndex];

  return {
    italianIndex,
    ja: italianItem.ja,
    solfege: italianItem.solfege,
    concertPitchClass: concertPc,
    english: PITCH_NAMES[concertPc].english,
  };
}

/**
 * Given a concert pitch class (0..11), calculates what written Italian note (ド〜シ)
 * and written note name should be played on the specified transposition instrument.
 */
export function getWrittenNoteForInstrument(concertPc: number, instrumentKey: TranspositionKey) {
  const soundingOffset = TRANSPOSITION_SETTINGS[instrumentKey].soundingOffset;
  // written Italian index = concertPc - soundingOffset
  const writtenIndex = (((concertPc - soundingOffset) % 12) + 12) % 12;
  const italianItem = ITALIAN_PITCHES[writtenIndex];
  return {
    writtenIndex,
    ja: italianItem.ja,
    solfege: italianItem.solfege,
    english: PITCH_NAMES[writtenIndex].english,
  };
}

export const TRANSPOSITION_SETTINGS: Record<
  TranspositionKey,
  { label: string; soundingOffset: number } // soundingOffset: semitones to add to written pitch to get concert pitch (e.g. Bb instrument written C gives concert Bb -> -2)
> = {
  C: { label: '実音 (C)', soundingOffset: 0 },
  Bb: { label: 'B♭管', soundingOffset: -2 },
  Eb: { label: 'E♭管', soundingOffset: +3 }, // or -9
  F: { label: 'F管', soundingOffset: -7 },
};

export interface InstrumentKeyInfo {
  key: InstrumentKey;
  name: string;
  shortLabel: string;
  soundingOffset: number; // Semitones offset to add to written pitch to get sounding pitch
  octaveAdjust?: number;
  description: string;
  examples: string;
}

export const ALL_INSTRUMENT_KEYS: Record<InstrumentKey, InstrumentKeyInfo> = {
  C: {
    key: 'C',
    name: '実音 (in C)',
    shortLabel: 'in C (実音)',
    soundingOffset: 0,
    description: 'ドを吹くと「ド」が鳴る',
    examples: 'フルート, オーボエ, バスーン, トロンボーン, ユーフォ(ヘ音), チューバ, ピアノ',
  },
  Bb: {
    key: 'Bb',
    name: 'B♭管 (in B♭)',
    shortLabel: 'in B♭',
    soundingOffset: -2,
    description: 'ドを吹くと「シ♭」が鳴る (長2度下)',
    examples: 'トランペット, B♭クラリネット, テナーサックス, ソプラノサックス, コルネット',
  },
  Eb: {
    key: 'Eb',
    name: 'E♭管 (in E♭)',
    shortLabel: 'in E♭',
    soundingOffset: +3, // sounding note is +3 semitones mod 12 (or -9 semitones)
    description: 'ドを吹くと「ミ♭」が鳴る (長6度下/短3度上)',
    examples: 'アルトサックス, バリトンサックス, E♭クラリネット',
  },
  F: {
    key: 'F',
    name: 'F管 (in F)',
    shortLabel: 'in F',
    soundingOffset: -7, // or +5 mod 12
    description: 'ドを吹くと「ファ」が鳴る (完全5度下)',
    examples: 'ホルン, イングリッシュホルン(コールアングレ)',
  },
  A: {
    key: 'A',
    name: 'A管 (in A)',
    shortLabel: 'in A',
    soundingOffset: -3,
    description: 'ドを吹くと「ラ」が鳴る (短3度下)',
    examples: 'A管クラリネット, オーボエ・ダモーレ',
  },
  G: {
    key: 'G',
    name: 'G管 (in G)',
    shortLabel: 'in G',
    soundingOffset: -5,
    description: 'ドを吹くと「ソ」が鳴る (完全4度下)',
    examples: 'アルトフルート',
  },
  D: {
    key: 'D',
    name: 'D管 (in D)',
    shortLabel: 'in D',
    soundingOffset: +2,
    description: 'ドを吹くと「レ」が鳴る (長2度上)',
    examples: 'D管トランペット',
  },
};

/**
 * Calculates transposition from one instrument key to another
 */
export function calculateTransposition({
  fromKey,
  toKey,
  writtenPitchClass,
  writtenOctave = 4,
  a4Frequency = 442,
}: {
  fromKey: InstrumentKey;
  toKey: InstrumentKey;
  writtenPitchClass: number;
  writtenOctave?: number;
  a4Frequency?: number;
}) {
  const fromInfo = ALL_INSTRUMENT_KEYS[fromKey];
  const toInfo = ALL_INSTRUMENT_KEYS[toKey];

  const sourceMidi = getMidiNumber(writtenPitchClass, writtenOctave);

  // Sounding pitch calculation: source written MIDI + fromKey offset
  const soundingMidi = sourceMidi + fromInfo.soundingOffset;
  const soundingPc = ((soundingMidi % 12) + 12) % 12;
  const soundingOct = Math.floor(soundingMidi / 12) - 1;
  const soundingFreq = getMidiFrequencyET(soundingMidi, a4Frequency);

  // Target written pitch calculation: sounding MIDI - toKey offset
  const targetMidi = soundingMidi - toInfo.soundingOffset;
  const targetPc = ((targetMidi % 12) + 12) % 12;
  const targetOct = Math.floor(targetMidi / 12) - 1;
  const targetFreq = getMidiFrequencyET(targetMidi, a4Frequency);

  // Semitone difference between source and target written pitch
  let semitoneDiff = targetMidi - sourceMidi;
  while (semitoneDiff > 6) semitoneDiff -= 12;
  while (semitoneDiff < -6) semitoneDiff += 12;

  const intervalDescriptions: Record<number, string> = {
    0: '同音 (同じ高さ)',
    1: '短2度上 (半音上)',
    2: '長2度上 (1全音上)',
    3: '短3度上 (1全音半上)',
    4: '長3度上 (2全音上)',
    5: '完全4度上 (5半音上)',
    6: '増4度 / 減5度 (6半音差)',
    '-1': '短2度下 (半音下)',
    '-2': '長2度下 (1全音下)',
    '-3': '短3度下 (1全音半下)',
    '-4': '長3度下 (2全音下)',
    '-5': '完全4度下 (5半音下)',
    '-6': '増4度 / 減5度 (6半音差)',
  };

  const intervalName = intervalDescriptions[semitoneDiff] || `${Math.abs(semitoneDiff)}半音差`;

  return {
    source: {
      pitchClass: writtenPitchClass,
      octave: writtenOctave,
      midi: sourceMidi,
      noteName: `${PITCH_NAMES[writtenPitchClass].english}${writtenOctave}`,
      noteJa: PITCH_NAMES[writtenPitchClass].ja,
      english: PITCH_NAMES[writtenPitchClass].english,
    },
    sounding: {
      pitchClass: soundingPc,
      octave: soundingOct,
      midi: soundingMidi,
      noteName: `${PITCH_NAMES[soundingPc].english}${soundingOct}`,
      noteJa: PITCH_NAMES[soundingPc].ja,
      english: PITCH_NAMES[soundingPc].english,
      frequency: soundingFreq,
    },
    target: {
      pitchClass: targetPc,
      octave: targetOct,
      midi: targetMidi,
      noteName: `${PITCH_NAMES[targetPc].english}${targetOct}`,
      noteJa: PITCH_NAMES[targetPc].ja,
      english: PITCH_NAMES[targetPc].english,
      frequency: targetFreq,
    },
    semitoneDiff,
    intervalName,
  };
}

// Reusable Tone Definitions with Role Names and Wind Band Balance Recommendations
const TONE_ROOT: ChordToneDefinition = {
  id: 'root',
  roleName: '根音',
  semitones: 0,
  ratioNumerator: 1,
  ratioDenominator: 1,
  centOffset: 0.0,
  recommendedVolume: 1.0, // 100%
};

const TONE_MAJ3: ChordToneDefinition = {
  id: 'maj3',
  roleName: '第3音',
  semitones: 4,
  ratioNumerator: 5,
  ratioDenominator: 4,
  centOffset: -13.7,
  recommendedVolume: 0.5, // 50%
};

const TONE_MIN3: ChordToneDefinition = {
  id: 'min3',
  roleName: '第3音',
  semitones: 3,
  ratioNumerator: 6,
  ratioDenominator: 5,
  centOffset: +15.6,
  recommendedVolume: 0.5, // 50%
};

const TONE_PERF5: ChordToneDefinition = {
  id: 'perf5',
  roleName: '第5音',
  semitones: 7,
  ratioNumerator: 3,
  ratioDenominator: 2,
  centOffset: +2.0,
  recommendedVolume: 0.75, // 75%
};

const TONE_PERF4: ChordToneDefinition = {
  id: 'perf4',
  roleName: '第4音',
  semitones: 5,
  ratioNumerator: 4,
  ratioDenominator: 3,
  centOffset: -2.0,
  recommendedVolume: 0.6,
};

const TONE_MAJ2: ChordToneDefinition = {
  id: 'maj2',
  roleName: '第2音',
  semitones: 2,
  ratioNumerator: 9,
  ratioDenominator: 8,
  centOffset: +3.9,
  recommendedVolume: 0.5,
};

const TONE_DIM5: ChordToneDefinition = {
  id: 'dim5',
  roleName: '第5音',
  semitones: 6,
  ratioNumerator: 7,
  ratioDenominator: 5,
  centOffset: -17.5,
  recommendedVolume: 0.6,
};

const TONE_AUG5: ChordToneDefinition = {
  id: 'aug5',
  roleName: '第5音',
  semitones: 8,
  ratioNumerator: 25,
  ratioDenominator: 16,
  centOffset: -27.4,
  recommendedVolume: 0.6,
};

const TONE_MAJ6: ChordToneDefinition = {
  id: 'maj6',
  roleName: '第6音',
  semitones: 9,
  ratioNumerator: 5,
  ratioDenominator: 3,
  centOffset: -15.6,
  recommendedVolume: 0.5,
};

const TONE_MIN6: ChordToneDefinition = {
  id: 'min6',
  roleName: '第6音',
  semitones: 8,
  ratioNumerator: 8,
  ratioDenominator: 5,
  centOffset: +13.7,
  recommendedVolume: 0.5,
};

const TONE_DOM7: ChordToneDefinition = {
  id: 'dom7',
  roleName: '第7音',
  semitones: 10,
  ratioNumerator: 7,
  ratioDenominator: 4,
  centOffset: -31.2,
  recommendedVolume: 0.45,
};

const TONE_MIN7: ChordToneDefinition = {
  id: 'min7',
  roleName: '第7音',
  semitones: 10,
  ratioNumerator: 9,
  ratioDenominator: 5,
  centOffset: +17.6,
  recommendedVolume: 0.45,
};

const TONE_MAJ7: ChordToneDefinition = {
  id: 'maj7',
  roleName: '第7音',
  semitones: 11,
  ratioNumerator: 15,
  ratioDenominator: 8,
  centOffset: -11.7,
  recommendedVolume: 0.45,
};

const TONE_DIM7: ChordToneDefinition = {
  id: 'dim7',
  roleName: '第7音',
  semitones: 9,
  ratioNumerator: 128,
  ratioDenominator: 75,
  centOffset: -19.6,
  recommendedVolume: 0.45,
};

const TONE_9TH: ChordToneDefinition = {
  id: 'ninth',
  roleName: '第9音',
  semitones: 14,
  ratioNumerator: 9,
  ratioDenominator: 4,
  centOffset: +3.9,
  recommendedVolume: 0.4,
  defaultOctaveOffset: 1,
};

// All Supported Chord Types - concise symbol representations
export const CHORD_TYPES: ChordTypeDefinition[] = [
  { id: 'major', suffix: '', tones: [TONE_ROOT, TONE_MAJ3, TONE_PERF5] },
  { id: 'minor', suffix: 'm', tones: [TONE_ROOT, TONE_MIN3, TONE_PERF5] },
  { id: 'dominant7', suffix: '7', tones: [TONE_ROOT, TONE_MAJ3, TONE_PERF5, TONE_DOM7] },
  { id: 'major7', suffix: 'M7', tones: [TONE_ROOT, TONE_MAJ3, TONE_PERF5, TONE_MAJ7] },
  { id: 'minor7', suffix: 'm7', tones: [TONE_ROOT, TONE_MIN3, TONE_PERF5, TONE_MIN7] },
  { id: 'sus4', suffix: 'sus4', tones: [TONE_ROOT, TONE_PERF4, TONE_PERF5] },
  { id: 'sus2', suffix: 'sus2', tones: [TONE_ROOT, TONE_MAJ2, TONE_PERF5] },
  { id: 'diminished', suffix: 'dim', tones: [TONE_ROOT, TONE_MIN3, TONE_DIM5] },
  { id: 'augmented', suffix: 'aug', tones: [TONE_ROOT, TONE_MAJ3, TONE_AUG5] },
  { id: '7sus4', suffix: '7sus4', tones: [TONE_ROOT, TONE_PERF4, TONE_PERF5, TONE_DOM7] },
  { id: 'minor_major7', suffix: 'mM7', tones: [TONE_ROOT, TONE_MIN3, TONE_PERF5, TONE_MAJ7] },
  { id: 'diminished7', suffix: 'dim7', tones: [TONE_ROOT, TONE_MIN3, TONE_DIM5, TONE_DIM7] },
  { id: 'half_diminished7', suffix: 'm7(♭5)', tones: [TONE_ROOT, TONE_MIN3, TONE_DIM5, TONE_MIN7] },
  { id: 'augmented7', suffix: '7(♯5)', tones: [TONE_ROOT, TONE_MAJ3, TONE_AUG5, TONE_DOM7] },
  { id: 'major6', suffix: '6', tones: [TONE_ROOT, TONE_MAJ3, TONE_PERF5, TONE_MAJ6] },
  { id: 'minor6', suffix: 'm6', tones: [TONE_ROOT, TONE_MIN3, TONE_PERF5, TONE_MIN6] },
  { id: 'add9', suffix: 'add9', tones: [TONE_ROOT, TONE_MAJ3, TONE_PERF5, TONE_9TH] },
  { id: 'dominant9', suffix: '9', tones: [TONE_ROOT, TONE_MAJ3, TONE_PERF5, TONE_DOM7, TONE_9TH] },
  { id: 'major9', suffix: 'M9', tones: [TONE_ROOT, TONE_MAJ3, TONE_PERF5, TONE_MAJ7, TONE_9TH] },
  { id: 'minor9', suffix: 'm9', tones: [TONE_ROOT, TONE_MIN3, TONE_PERF5, TONE_MIN7, TONE_9TH] },
  {
    id: 'power_chord',
    suffix: '5',
    tones: [
      TONE_ROOT,
      TONE_PERF5,
      {
        id: 'octave',
        roleName: '根音(高)',
        semitones: 12,
        ratioNumerator: 2,
        ratioDenominator: 1,
        centOffset: 0.0,
        recommendedVolume: 0.7,
        defaultOctaveOffset: 1,
      },
    ],
  },
  { id: 'unison', suffix: '(単音)', tones: [TONE_ROOT] },
];

/**
 * Calculates MIDI note number for a given pitchClass and octave.
 */
export function getMidiNumber(pitchClass: number, octave: number): number {
  return (octave + 1) * 12 + pitchClass;
}

/**
 * Calculates fundamental frequency for Equal Temperament given A4 frequency (e.g. 442.0 Hz) and MIDI number.
 */
export function getMidiFrequencyET(midiNumber: number, a4Frequency: number = 442): number {
  return a4Frequency * Math.pow(2, (midiNumber - 69) / 12);
}

/**
 * Calculates the exact frequency for a chord tone, incorporating
 * - transposition offset to sounding pitch
 * - temperament (just intonation ratio or equal temperament)
 * - individual tone octave offset
 * - custom cent micro-tuning
 */
export function calculateToneFrequency({
  writtenRootMidi,
  transposition,
  tone,
  temperament,
  a4Frequency,
  toneOctaveOffset = 0,
  customCentOffset = 0,
}: {
  writtenRootMidi: number;
  transposition: TranspositionKey;
  tone: ChordToneDefinition;
  temperament: 'just' | 'equal';
  a4Frequency: number;
  toneOctaveOffset?: number;
  customCentOffset?: number;
}): {
  frequency: number;
  writtenNoteName: string;
  soundingNoteName: string;
  italianName: string;
  centOffset: number;
} {
  // Convert written pitch to concert (sounding) pitch
  const soundingOffset = TRANSPOSITION_SETTINGS[transposition].soundingOffset;
  const soundingRootMidi = writtenRootMidi + soundingOffset;
  const rootFreqET = getMidiFrequencyET(soundingRootMidi, a4Frequency);

  // Tone MIDI with octaves
  const writtenToneMidi = writtenRootMidi + tone.semitones + toneOctaveOffset * 12;
  const soundingToneMidi = writtenToneMidi + soundingOffset;

  // Note names
  const writtenPc = (((writtenToneMidi % 12) + 12) % 12);
  const writtenOct = Math.floor(writtenToneMidi / 12) - 1;
  const writtenItalian = ITALIAN_PITCHES[writtenPc].ja;

  const soundingPc = (((soundingToneMidi % 12) + 12) % 12);
  const soundingOct = Math.floor(soundingToneMidi / 12) - 1;
  const soundingNoteName = `${PITCH_NAMES[soundingPc].english}${soundingOct}`;
  const writtenNoteName = `${soundingNoteName} (${writtenItalian})`;

  let baseFreq: number;
  let theoreticalCentOffset: number;

  if (temperament === 'equal') {
    baseFreq = getMidiFrequencyET(soundingToneMidi, a4Frequency);
    theoreticalCentOffset = 0.0;
  } else {
    // Just Intonation ratio based on sounding root
    const justBaseFreq = rootFreqET * (tone.ratioNumerator / tone.ratioDenominator);
    // Adjust for any additional tone octave offset
    baseFreq = justBaseFreq * Math.pow(2, toneOctaveOffset);
    theoreticalCentOffset = tone.centOffset;
  }

  // Apply user micro cent tuning (cent = 1200 * log2(f1/f0))
  const finalFreq = baseFreq * Math.pow(2, customCentOffset / 1200);

  return {
    frequency: finalFreq,
    writtenNoteName,
    soundingNoteName,
    italianName: writtenItalian,
    centOffset: theoreticalCentOffset + customCentOffset,
  };
}
