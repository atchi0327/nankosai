import React from 'react';
import { ChordToneDefinition, TemperamentMode, ToneControlState, TranspositionKey } from '../types';
import { calculateToneFrequency, getMidiNumber } from '../utils/musicTheory';
import { CheckSquare, Square, RotateCcw, SlidersHorizontal, Sparkles } from 'lucide-react';

interface ToneListProps {
  tones: ChordToneDefinition[];
  toneStates: Record<string, ToneControlState>;
  onUpdateToneState: (toneId: string, partial: Partial<ToneControlState>) => void;
  onToggleAllTones: () => void;
  onApplyRecommendedBalance: () => void;
  rootPitchClass: number;
  rootOctave: number;
  temperament: TemperamentMode;
  a4Frequency: number;
  transposition: TranspositionKey;
}

export const ToneList: React.FC<ToneListProps> = ({
  tones,
  toneStates,
  onUpdateToneState,
  onToggleAllTones,
  onApplyRecommendedBalance,
  rootPitchClass,
  rootOctave,
  temperament,
  a4Frequency,
  transposition,
}) => {
  const allSelected = tones.every((t) => toneStates[t.id]?.enabled);
  const writtenRootMidi = getMidiNumber(rootPitchClass, rootOctave);

  return (
    <div className="sleek-panel rounded-2xl p-3 sm:p-4 space-y-3">
      {/* List Header Actions */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-800/80 gap-2 flex-wrap">
        <span className="text-xs font-bold text-slate-300">
          構成音 ({tones.filter((t) => toneStates[t.id]?.enabled).length}/{tones.length})
        </span>

        <div className="flex items-center gap-1.5">
          {/* Apply Recommended Balance Button */}
          <button
            onClick={onApplyRecommendedBalance}
            className="flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 transition-colors"
            title="吹奏楽のピラミッドバランス（根音100%、第5音75%、第3音50%など）を適用"
          >
            <Sparkles className="w-3 h-3 text-emerald-400" />
            <span>推奨バランス</span>
          </button>

          {/* All Select / Deselect */}
          <button
            onClick={onToggleAllTones}
            className="flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/60 text-slate-300 transition-colors"
          >
            {allSelected ? (
              <>
                <Square className="w-3 h-3" />
                <span>全解除</span>
              </>
            ) : (
              <>
                <CheckSquare className="w-3 h-3" />
                <span>全選択</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Tone Cards List */}
      <div className="space-y-2">
        {tones.map((tone) => {
          const state = toneStates[tone.id] || {
            enabled: true,
            volume: tone.recommendedVolume,
            octaveOffset: 0,
            customCentOffset: 0,
          };

          const isChecked = state.enabled;
          const toneResult = calculateToneFrequency({
            writtenRootMidi,
            transposition,
            tone,
            temperament,
            a4Frequency,
            toneOctaveOffset: state.octaveOffset,
            customCentOffset: state.customCentOffset,
          });

          const recPercent = Math.round(tone.recommendedVolume * 100);

          return (
            <div
              key={tone.id}
              className={`rounded-xl border transition-all p-2.5 sm:p-3 ${
                isChecked
                  ? 'bg-slate-900/90 border-slate-700/80 shadow-md'
                  : 'bg-slate-900/30 border-slate-800/40 opacity-50'
              }`}
            >
              {/* Row 1: Checkbox, Role Name (◯音), Note Name, Cent deviation, Frequency, and Octave Controls */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                {/* Left: Checkbox, Role Name, Note Name */}
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={(e) => onUpdateToneState(tone.id, { enabled: e.target.checked })}
                    className="w-4 h-4 rounded accent-emerald-500 cursor-pointer"
                    id={`tone-chk-${tone.id}`}
                  />
                  <label
                    htmlFor={`tone-chk-${tone.id}`}
                    className="flex items-center gap-1.5 cursor-pointer select-none"
                  >
                    <span className="font-extrabold text-xs sm:text-sm text-slate-100">
                      {tone.roleName}
                    </span>
                    <span className="font-mono text-xs sm:text-sm font-black text-emerald-400">
                      {toneResult.writtenNoteName}
                    </span>
                  </label>
                </div>

                {/* Right: Cent readout, Hz readout, Octave buttons */}
                <div className="flex items-center gap-1.5 sm:gap-2">
                  {/* Cent Difference Badge */}
                  <span
                    className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded-lg ${
                      temperament === 'equal' && state.customCentOffset === 0
                        ? 'bg-slate-800 text-slate-400'
                        : toneResult.centOffset < 0
                        ? 'bg-emerald-950/70 text-emerald-300 border border-emerald-500/30'
                        : toneResult.centOffset > 0
                        ? 'bg-cyan-950/70 text-cyan-300 border border-cyan-500/30'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {toneResult.centOffset > 0
                      ? `+${toneResult.centOffset.toFixed(1)} セント`
                      : toneResult.centOffset < 0
                      ? `${toneResult.centOffset.toFixed(1)} セント`
                      : '±0.0 セント'}
                  </span>

                  {/* Frequency */}
                  <span className="font-mono text-xs sm:text-sm font-black text-slate-200 min-w-[65px] text-right">
                    {toneResult.frequency.toFixed(1)}
                    <span className="text-[9px] text-slate-400 font-normal ml-0.5">Hz</span>
                  </span>

                  {/* Octave Controls: -1, 0, +1 */}
                  <div className="flex items-center bg-slate-950 p-0.5 rounded-lg border border-slate-800">
                    {[-1, 0, 1].map((oct) => (
                      <button
                        key={oct}
                        onClick={() => onUpdateToneState(tone.id, { octaveOffset: oct })}
                        className={`px-1.5 py-0.5 text-[10px] font-mono font-bold rounded ${
                          state.octaveOffset === oct
                            ? 'bg-emerald-500 text-slate-950'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                        title={oct === 0 ? '標準' : oct > 0 ? '+1オクターブ' : '-1オクターブ'}
                      >
                        {oct > 0 ? `+${oct}` : oct}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Row 2: Volume slider (with recommended balance) & Micro-pitch Cent Slider */}
              <div className="mt-2 pt-2 border-t border-slate-800/60 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {/* Tone Volume Slider */}
                <div className="flex items-center gap-1.5 bg-slate-950/60 px-2 py-1 rounded-xl border border-slate-800/60">
                  <span className="text-slate-400 text-[10px] w-12 shrink-0 font-medium">
                    音量:
                  </span>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={state.volume}
                    onChange={(e) =>
                      onUpdateToneState(tone.id, { volume: parseFloat(e.target.value) })
                    }
                    className="w-full accent-emerald-500 h-1 bg-slate-800 rounded-lg cursor-pointer"
                  />
                  <span className="font-mono text-slate-300 text-[11px] w-8 text-right font-bold">
                    {Math.round(state.volume * 100)}%
                  </span>
                  <span
                    className="text-[9px] text-emerald-400/90 font-medium shrink-0 cursor-pointer hover:underline"
                    onClick={() => onUpdateToneState(tone.id, { volume: tone.recommendedVolume })}
                    title="推奨音量に設定"
                  >
                    (推奨:{recPercent}%)
                  </span>
                </div>

                {/* Micro-Pitch Cent Tuning Slider */}
                <div className="flex items-center gap-1.5 bg-slate-950/60 px-2 py-1 rounded-xl border border-slate-800/60">
                  <div className="flex items-center gap-0.5 text-slate-400 text-[10px] w-16 shrink-0 font-medium">
                    <SlidersHorizontal className="w-2.5 h-2.5 text-emerald-400" />
                    <span>微調整:</span>
                  </div>
                  <input
                    type="range"
                    min="-50"
                    max="50"
                    step="0.1"
                    value={state.customCentOffset}
                    onChange={(e) =>
                      onUpdateToneState(tone.id, {
                        customCentOffset: parseFloat(e.target.value),
                      })
                    }
                    className="w-full accent-emerald-500 h-1 bg-slate-800 rounded-lg cursor-pointer"
                    title="ピッチをわずかにスライドしてうなりの変化を確認できます"
                  />
                  <span className="font-mono text-emerald-400 text-[11px] w-12 text-right font-bold">
                    {state.customCentOffset > 0
                      ? `+${state.customCentOffset.toFixed(1)}`
                      : state.customCentOffset.toFixed(1)}
                  </span>
                  {state.customCentOffset !== 0 && (
                    <button
                      onClick={() => onUpdateToneState(tone.id, { customCentOffset: 0 })}
                      className="p-0.5 text-slate-400 hover:text-emerald-400 rounded transition-colors"
                      title="微調整をリセット"
                    >
                      <RotateCcw className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
