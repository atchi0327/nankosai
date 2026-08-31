import React from 'react';
import { ITALIAN_PITCHES, TRANSPOSITION_SETTINGS, getPitchInfoForItalianIndex } from '../utils/musicTheory';
import { TranspositionKey } from '../types';

interface RootSelectorProps {
  rootPitchClass: number; // 0 = ド, 1 = ド#, ... 11 = シ (Italian index)
  onRootPitchClassChange: (pc: number) => void;
  rootOctave: number; // 3, 4, 5
  onRootOctaveChange: (oct: number) => void;
  transposition: TranspositionKey;
  onTranspositionChange: (key: TranspositionKey) => void;
}

export const RootSelector: React.FC<RootSelectorProps> = ({
  rootPitchClass,
  onRootPitchClassChange,
  rootOctave,
  onRootOctaveChange,
  transposition,
  onTranspositionChange,
}) => {
  const currentPitch = getPitchInfoForItalianIndex(rootPitchClass, transposition);

  return (
    <div className="sleek-panel rounded-2xl p-3 sm:p-4 space-y-2.5">
      {/* Top row: Root note display, Octave (3 / 4 / 5), and Transposition Key */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        {/* Selected Root Note Display */}
        <div className="flex items-baseline gap-1.5">
          <span className="text-2xl sm:text-3xl font-black text-emerald-400 font-mono tracking-tight">
            {currentPitch.english}
            <span className="text-base text-emerald-500/80 font-bold ml-0.5">{rootOctave}</span>
          </span>
          <span className="text-xs font-semibold text-slate-300">
            ({currentPitch.ja})
          </span>
        </div>

        {/* Right Controls: Octave (3, 4, 5) & Transposition */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Octave buttons: 3 / 4 / 5 */}
          <div className="flex items-center bg-slate-950/90 p-0.5 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 px-1.5 font-medium">音域:</span>
            {[3, 4, 5].map((oct) => (
              <button
                key={oct}
                onClick={() => onRootOctaveChange(oct)}
                className={`w-7 h-6 flex items-center justify-center text-xs font-mono font-extrabold rounded-lg transition-all ${
                  rootOctave === oct
                    ? 'bg-emerald-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title={`音域 ${oct}`}
              >
                {oct}
              </button>
            ))}
          </div>

          {/* Transposition Dropdown */}
          <div className="flex items-center bg-slate-900 border border-slate-700/80 rounded-xl px-2 py-1 text-xs">
            <select
              value={transposition}
              onChange={(e) => onTranspositionChange(e.target.value as TranspositionKey)}
              className="bg-transparent font-bold text-emerald-400 focus:outline-none cursor-pointer text-xs"
              title="楽器の管の選択 (B♭管 / E♭管 / F管 / 実音)"
            >
              {(Object.keys(TRANSPOSITION_SETTINGS) as TranspositionKey[]).map((key) => (
                <option key={key} value={key} className="bg-slate-900 text-slate-100 font-medium">
                  {TRANSPOSITION_SETTINGS[key].label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 12 Root Pitch Selector Buttons (6x2 Grid sorted in Italian order: ド, ド#, レ, ミb, ミ, ファ...) */}
      <div className="grid grid-cols-6 gap-1 sm:gap-1.5">
        {ITALIAN_PITCHES.map((pitch) => {
          const info = getPitchInfoForItalianIndex(pitch.index, transposition);
          const isSelected = pitch.index === rootPitchClass;
          const isAccidental = info.english.includes('#') || info.english.includes('♭') || pitch.ja.includes('♯') || pitch.ja.includes('♭');

          return (
            <button
              key={pitch.index}
              onClick={() => onRootPitchClassChange(pitch.index)}
              className={`py-1.5 px-0.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center ${
                isSelected
                  ? 'bg-emerald-500 border-emerald-400 text-slate-950 font-extrabold shadow-md shadow-emerald-500/20 scale-[1.02]'
                  : isAccidental
                  ? 'bg-slate-800/90 border-slate-700/70 text-slate-200 hover:bg-slate-750'
                  : 'bg-slate-800/40 border-slate-700/50 text-slate-300 hover:bg-slate-700/60'
              }`}
            >
              <span className="text-xs sm:text-sm font-black font-mono leading-none">
                {info.english}
              </span>
              <span
                className={`text-[9px] mt-0.5 leading-none ${
                  isSelected ? 'text-slate-950 font-bold' : 'text-slate-400'
                }`}
              >
                {pitch.ja}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
