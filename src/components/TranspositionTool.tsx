import React, { useState, useCallback } from 'react';
import {
  TRANSPOSITION_SETTINGS,
  getPitchInfoForItalianIndex,
  getWrittenNoteForInstrument,
  getMidiNumber,
  getMidiFrequencyET,
} from '../utils/musicTheory';
import { TranspositionKey } from '../types';
import { PianoKeyboard } from './PianoKeyboard';
import { audioEngine } from '../utils/audioEngine';
import { Volume2, Music, Check } from 'lucide-react';

interface TranspositionToolProps {
  a4Frequency?: number;
}

interface InstrumentRowDef {
  key: TranspositionKey;
  name: string;
  instruments: string;
  badgeBg: string;
  badgeText: string;
}

const INSTRUMENT_ROWS: InstrumentRowDef[] = [
  {
    key: 'C',
    name: 'in C (実音)',
    instruments: 'フルート, オーボエ, バスーン, トロンボーン, ユーフォ(ヘ音), チューバ, ピアノ',
    badgeBg: 'bg-emerald-500/15 border-emerald-500/40',
    badgeText: 'text-emerald-300',
  },
  {
    key: 'Bb',
    name: 'in B♭',
    instruments: 'トランペット, B♭クラリネット, テナーサックス, ソプラノサックス, コルネット',
    badgeBg: 'bg-sky-500/15 border-sky-500/40',
    badgeText: 'text-sky-300',
  },
  {
    key: 'Eb',
    name: 'in E♭',
    instruments: 'アルトサックス, バリトンサックス, E♭クラリネット, アルトホルン',
    badgeBg: 'bg-amber-500/15 border-amber-500/40',
    badgeText: 'text-amber-300',
  },
  {
    key: 'F',
    name: 'in F',
    instruments: 'ホルン, イングリッシュホルン (コールアングレ)',
    badgeBg: 'bg-violet-500/15 border-violet-500/40',
    badgeText: 'text-violet-300',
  },
];

export const TranspositionTool: React.FC<TranspositionToolProps> = ({ a4Frequency = 442 }) => {
  // Source instrument key
  const [fromKey, setFromKey] = useState<TranspositionKey>('Bb');
  // Selected Italian pitch index on the source instrument (0 = ド, 1 = ド#, ... 11 = シ)
  const [selectedItalianIndex, setSelectedItalianIndex] = useState<number>(0); // Default: ド

  // Calculate Concert Pitch (実音)
  const sourcePitchInfo = getPitchInfoForItalianIndex(selectedItalianIndex, fromKey);
  const concertPc = sourcePitchInfo.concertPitchClass;

  // Sound playback helper
  const handlePlayTone = useCallback(
    (pc: number, oct = 4) => {
      const midi = getMidiNumber(pc, oct);
      const freq = getMidiFrequencyET(midi, a4Frequency);
      audioEngine.playTonePreview(freq, 650);
    },
    [a4Frequency]
  );

  // Handle note selection from Keyboard
  const handleSelectPitch = useCallback(
    (italianIdx: number) => {
      setSelectedItalianIndex(italianIdx);
      const info = getPitchInfoForItalianIndex(italianIdx, fromKey);
      handlePlayTone(info.concertPitchClass, 4);
    },
    [fromKey, handlePlayTone]
  );

  return (
    <div className="space-y-3 lg:space-y-0 lg:grid lg:grid-cols-12 lg:gap-4 items-start">
      {/* Left Column on Desktop: Source Key Selection & Piano Keyboard */}
      <div className="space-y-2.5 sm:space-y-3 lg:col-span-6">
        {/* 1. Source Instrument Key Selection */}
        <div className="sleek-panel rounded-2xl p-3 sm:p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-xs sm:text-sm font-extrabold text-slate-200 flex items-center gap-1.5">
              <Music className="w-4 h-4 text-emerald-400" />
              移調元の管を選択:
            </label>
            <span className="text-[11px] text-emerald-400 font-bold font-mono">
              現在: {TRANSPOSITION_SETTINGS[fromKey].label}
            </span>
          </div>

          {/* 4 Major Instrument Keys Selection Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2">
            {INSTRUMENT_ROWS.map((inst) => {
              const isSelected = fromKey === inst.key;
              return (
                <button
                  key={inst.key}
                  onClick={() => setFromKey(inst.key)}
                  className={`py-2 px-2 rounded-xl border text-center font-extrabold text-xs transition-all flex flex-col items-center justify-center gap-0.5 ${
                    isSelected
                      ? 'bg-emerald-500 border-emerald-400 text-slate-950 shadow-md ring-1 ring-emerald-300'
                      : 'bg-slate-900/90 border-slate-700/80 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span className="font-mono text-xs sm:text-sm leading-none">{inst.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Piano Keyboard Input */}
        <div className="sleek-panel rounded-2xl p-3 sm:p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300">
              {TRANSPOSITION_SETTINGS[fromKey].label} の音を入力（鍵盤をタップ）:
            </span>
            <span className="text-xs font-mono font-black text-emerald-400">
              選択音: {sourcePitchInfo.english} ({sourcePitchInfo.ja})
            </span>
          </div>

          <PianoKeyboard
            fromKey={fromKey}
            selectedItalianIndex={selectedItalianIndex}
            onSelectPitch={handleSelectPitch}
          />
        </div>
      </div>

      {/* Right Column on Desktop: Four Major Instrument Keys Transposition Results List */}
      <div className="lg:col-span-6">
        <div className="sleek-panel rounded-2xl p-3 sm:p-4 space-y-2.5">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
            <span className="text-xs sm:text-sm font-extrabold text-slate-200">
              各管での演奏音（同じ高さで鳴らす音）
            </span>
            <button
              onClick={() => handlePlayTone(concertPc, 4)}
              className="flex items-center gap-1 text-[11px] font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 px-2.5 py-1 rounded-xl transition-all active:scale-95 shadow"
              title="音を再生"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>試聴</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2">
            {INSTRUMENT_ROWS.map((inst) => {
              const isSource = inst.key === fromKey;
              const written = getWrittenNoteForInstrument(concertPc, inst.key);
              const pitchDetails = getPitchInfoForItalianIndex(written.writtenIndex, inst.key);

              return (
                <div
                  key={inst.key}
                  className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-2.5 ${
                    isSource
                      ? 'bg-slate-900/95 border-emerald-500/60 shadow-md ring-1 ring-emerald-500/30'
                      : 'bg-slate-900/70 border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  {/* Left: Instrument Name & Description */}
                  <div className="flex flex-col min-w-0 pr-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs sm:text-sm font-black font-mono text-slate-100">
                        {inst.name}
                      </span>
                      {isSource && (
                        <span className="text-[10px] font-bold bg-emerald-500 text-slate-950 px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
                          <Check className="w-3 h-3" />
                          元の管
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] sm:text-[11px] text-slate-400 truncate mt-0.5">
                      {inst.instruments}
                    </span>
                  </div>

                  {/* Right: Sound Note & Play button */}
                  <div className="flex items-center gap-2 shrink-0">
                    <div
                      className={`px-3 py-1.5 rounded-xl border text-center font-mono ${inst.badgeBg} ${inst.badgeText}`}
                    >
                      <div className="flex items-baseline justify-center gap-1">
                        <span className="text-base sm:text-lg font-black">{pitchDetails.english}</span>
                        <span className="text-xs sm:text-sm font-bold font-sans">({written.ja})</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handlePlayTone(concertPc, 4)}
                      className="p-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/80 active:scale-95 transition-all shadow-sm"
                      title={`${inst.name} の音を試聴`}
                    >
                      <Volume2 className="w-4 h-4 text-emerald-400" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
