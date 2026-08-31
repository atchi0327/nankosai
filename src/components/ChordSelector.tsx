import React from 'react';
import { CHORD_TYPES, getPitchInfoForItalianIndex } from '../utils/musicTheory';
import { ChordTypeDefinition, TranspositionKey } from '../types';

interface ChordSelectorProps {
  rootPitchClass: number;
  transposition: TranspositionKey;
  selectedChordId: string;
  onSelectChord: (chord: ChordTypeDefinition) => void;
}

export const ChordSelector: React.FC<ChordSelectorProps> = ({
  rootPitchClass,
  transposition,
  selectedChordId,
  onSelectChord,
}) => {
  const rootInfo = getPitchInfoForItalianIndex(rootPitchClass, transposition);
  const rootName = rootInfo.english;

  // Primary frequently used chords for quick buttons
  const quickChordIds = ['major', 'minor', 'dominant7', 'major7', 'minor7', 'sus4', 'diminished', 'augmented'];

  return (
    <div className="sleek-panel rounded-2xl p-3 sm:p-4 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor="chord-type-dropdown" className="text-xs font-bold text-slate-300">
          和音（コード）:
        </label>

        {/* Dropdown with all chord abbreviations based on chosen root (e.g. B♭M7, B♭sus4, CM7...) */}
        <select
          id="chord-type-dropdown"
          value={selectedChordId}
          onChange={(e) => {
            const found = CHORD_TYPES.find((c) => c.id === e.target.value);
            if (found) onSelectChord(found);
          }}
          className="bg-slate-900 border border-slate-700/80 rounded-xl px-2.5 py-1 text-xs sm:text-sm font-extrabold text-emerald-400 focus:outline-none cursor-pointer"
        >
          {CHORD_TYPES.map((chord) => {
            const chordLabel = `${rootName}${chord.suffix}`;
            return (
              <option key={chord.id} value={chord.id} className="bg-slate-900 text-slate-100 font-bold">
                {chordLabel}
              </option>
            );
          })}
        </select>
      </div>

      {/* Quick chord buttons with concise abbreviations (e.g. B♭, B♭m, B♭7, B♭M7, B♭sus4...) */}
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-1 sm:gap-1.5">
        {quickChordIds.map((cid) => {
          const chordDef = CHORD_TYPES.find((c) => c.id === cid);
          if (!chordDef) return null;
          const isSelected = selectedChordId === cid;
          const label = `${rootName}${chordDef.suffix}`;

          return (
            <button
              key={cid}
              onClick={() => onSelectChord(chordDef)}
              className={`py-1.5 px-1 rounded-xl text-xs font-mono font-extrabold text-center border transition-all truncate ${
                isSelected
                  ? 'bg-emerald-500 border-emerald-400 text-slate-950 shadow-sm'
                  : 'bg-slate-800/60 border-slate-700/60 text-slate-200 hover:border-slate-500 hover:bg-slate-800'
              }`}
              title={label}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
