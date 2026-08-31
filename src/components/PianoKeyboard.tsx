import React from 'react';
import { ITALIAN_PITCHES, getPitchInfoForItalianIndex } from '../utils/musicTheory';
import { TranspositionKey } from '../types';

interface PianoKeyboardProps {
  fromKey: TranspositionKey;
  selectedItalianIndex: number; // 0 = ド, 1 = ド#, ... 11 = シ
  onSelectPitch: (italianIndex: number) => void;
}

export const PianoKeyboard: React.FC<PianoKeyboardProps> = ({
  fromKey,
  selectedItalianIndex,
  onSelectPitch,
}) => {
  // Italian pitches (0: ド, 1: ド#, 2: レ, 3: ミb, 4: ミ, 5: ファ, 6: ファ#, 7: ソ, 8: ラb, 9: ラ, 10: シb, 11: シ)
  // White keys: 0 (ド), 2 (レ), 4 (ミ), 5 (ファ), 7 (ソ), 9 (ラ), 11 (シ)
  // Black keys: 1 (ド#), 3 (ミb), 6 (ファ#), 8 (ラb), 10 (シb)
  const whiteKeyIndices = [0, 2, 4, 5, 7, 9, 11];

  return (
    <div className="w-full select-none">
      {/* Keyboard Container */}
      <div className="relative bg-slate-950/90 border border-slate-700/80 rounded-2xl p-2 sm:p-3 shadow-inner">
        <div className="relative flex justify-center w-full h-32 sm:h-36 mx-auto">
          {/* White Keys */}
          {whiteKeyIndices.map((italianIdx) => {
            const isSelected = italianIdx === selectedItalianIndex;
            const pitchInfo = getPitchInfoForItalianIndex(italianIdx, fromKey);

            return (
              <button
                key={`white-${italianIdx}`}
                onClick={() => onSelectPitch(italianIdx)}
                className={`relative flex-1 max-w-[52px] h-full rounded-b-lg border-r last:border-r-0 border-slate-300/40 transition-all flex flex-col justify-end items-center pb-2 active:scale-[0.98] ${
                  isSelected
                    ? 'bg-gradient-to-b from-emerald-300 via-emerald-400 to-emerald-500 text-slate-950 shadow-lg ring-2 ring-emerald-300'
                    : 'bg-gradient-to-b from-white via-slate-100 to-slate-200 hover:to-slate-300 text-slate-800'
                }`}
                title={`${pitchInfo.english} (${pitchInfo.ja})`}
              >
                {/* Note Label on White Key */}
                <div className="flex flex-col items-center pointer-events-none leading-tight">
                  <span className="text-xs sm:text-sm font-black font-mono">{pitchInfo.english}</span>
                  <span
                    className={`text-[10px] sm:text-xs font-extrabold ${
                      isSelected ? 'text-slate-950' : 'text-slate-700'
                    }`}
                  >
                    {pitchInfo.ja}
                  </span>
                </div>

                {isSelected && (
                  <span className="absolute top-1.5 w-2 h-2 rounded-full bg-emerald-700 animate-pulse" />
                )}
              </button>
            );
          })}

          {/* Black Keys Layer */}
          <div className="absolute inset-0 flex pointer-events-none">
            {whiteKeyIndices.map((whiteIdx, idx) => {
              // Indices that have a black key to the right: 0 (ド->ド#), 2 (レ->ミb), 5 (ファ->ファ#), 7 (ソ->ラb), 9 (ラ->シb)
              const hasBlackKey = [0, 2, 5, 7, 9].includes(whiteIdx);

              if (!hasBlackKey) {
                return (
                  <div
                    key={`spacer-${whiteIdx}`}
                    className="flex-1 max-w-[52px] h-full pointer-events-none"
                  />
                );
              }

              const blackIdx = whiteIdx + 1;
              const isSelected = blackIdx === selectedItalianIndex;
              const pitchInfo = getPitchInfoForItalianIndex(blackIdx, fromKey);

              return (
                <div
                  key={`container-${blackIdx}`}
                  className="flex-1 max-w-[52px] h-full relative"
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectPitch(blackIdx);
                    }}
                    className={`absolute z-10 -right-[34%] top-0 w-[68%] h-[62%] rounded-b-lg border border-slate-950 pointer-events-auto transition-all flex flex-col justify-end items-center pb-1.5 active:scale-[0.98] shadow-xl ${
                      isSelected
                        ? 'bg-gradient-to-b from-emerald-400 to-emerald-600 text-slate-950 ring-2 ring-emerald-300'
                        : 'bg-slate-900 hover:bg-slate-800 text-slate-200'
                    }`}
                    title={`${pitchInfo.english} (${pitchInfo.ja})`}
                  >
                    <span className="text-[10px] sm:text-xs font-black font-mono leading-tight">
                      {pitchInfo.english}
                    </span>
                    <span
                      className={`text-[9px] font-extrabold ${
                        isSelected ? 'text-slate-950' : 'text-slate-400'
                      }`}
                    >
                      {pitchInfo.ja}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
