import React from 'react';
import { Play, Square, Volume2, VolumeX, Info, Sparkles, Music, ArrowLeftRight } from 'lucide-react';
import { AppTab, TemperamentMode } from '../types';

interface HeaderProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  a4Frequency: number;
  onA4FrequencyChange: (freq: number) => void;
  masterVolume: number;
  onMasterVolumeChange: (vol: number) => void;
  temperament: TemperamentMode;
  onTemperamentChange: (mode: TemperamentMode) => void;
  onOpenGuide: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onTabChange,
  isPlaying,
  onTogglePlay,
  a4Frequency,
  onA4FrequencyChange,
  masterVolume,
  onMasterVolumeChange,
  temperament,
  onTemperamentChange,
  onOpenGuide,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-slate-950/95 backdrop-blur-md border-b border-slate-800/80 px-2 py-2 sm:px-4 lg:px-6 shadow-lg">
      <div className="max-w-xl lg:max-w-6xl mx-auto flex flex-col items-center gap-1.5">
        {/* Top Row: App Title & Tab Selector & Guide Button */}
        <div className="flex items-center justify-between w-full px-1 flex-wrap gap-1.5">
          <h1 className="text-sm sm:text-base font-extrabold text-white tracking-tight flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            純正律ハーモニーチューナー
          </h1>

          <div className="flex items-center gap-1.5">
            {/* Page/Tab Switcher */}
            <div className="flex items-center bg-slate-900 p-0.5 rounded-xl border border-slate-800">
              <button
                onClick={() => onTabChange('tuner')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                  activeTab === 'tuner'
                    ? 'bg-emerald-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Music className="w-3 h-3" />
                <span>和音</span>
              </button>
              <button
                onClick={() => onTabChange('transposer')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                  activeTab === 'transposer'
                    ? 'bg-violet-500 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <ArrowLeftRight className="w-3 h-3" />
                <span>移調</span>
              </button>
            </div>

            {/* Guide Button */}
            <button
              onClick={onOpenGuide}
              className="flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 px-2 py-1 rounded-lg transition-colors"
              title="純正律の解説・純正和音ガイド"
            >
              <Info className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">解説</span>
            </button>
          </div>
        </div>

        {/* Compact Centered Toolbar (Smartphone Optimized) */}
        <div className="w-full flex flex-wrap items-center justify-center gap-1 sm:gap-1.5">
          {/* Controls specific to Harmony Tuner tab */}
          {activeTab === 'tuner' && (
            <>
              {/* Play / Stop Button */}
              <button
                onClick={onTogglePlay}
                id="play-stop-button"
                className={`px-3 py-1.5 rounded-xl font-extrabold text-xs flex items-center gap-1 shadow-md active:scale-95 transition-all shrink-0 ${
                  isPlaying
                    ? 'bg-rose-600 hover:bg-rose-500 text-white ring-2 ring-rose-400/40'
                    : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 ring-2 ring-emerald-300/40'
                }`}
                title={isPlaying ? '停止 (Space)' : '再生 (Space)'}
              >
                {isPlaying ? (
                  <>
                    <Square className="w-3.5 h-3.5 fill-current" />
                    <span>停止</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>再生</span>
                  </>
                )}
              </button>

              {/* Temperament Mode Switcher */}
              <div className="flex items-center bg-slate-900 p-0.5 rounded-xl border border-slate-800 shrink-0">
                <button
                  onClick={() => onTemperamentChange('just')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-0.5 ${
                    temperament === 'just'
                      ? 'bg-emerald-500 text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Sparkles className="w-3 h-3" />
                  <span>純正律</span>
                </button>
                <button
                  onClick={() => onTemperamentChange('equal')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                    temperament === 'equal'
                      ? 'bg-sky-500 text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  平均律
                </button>
              </div>
            </>
          )}

          {/* A4 Pitch Controller (shared) */}
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl px-2 py-1 gap-1 text-xs shrink-0">
            <span className="text-[11px] text-slate-400">A4:</span>
            <button
              onClick={() => onA4FrequencyChange(Math.max(438, +(a4Frequency - 1).toFixed(1)))}
              className="w-4 h-4 flex items-center justify-center text-slate-300 hover:text-white hover:bg-slate-800 rounded font-mono font-bold"
              title="1Hz下げる"
            >
              -
            </button>
            <span className="font-mono font-bold text-emerald-400 text-xs min-w-[38px] text-center">
              {a4Frequency.toFixed(0)}Hz
            </span>
            <button
              onClick={() => onA4FrequencyChange(Math.min(446, +(a4Frequency + 1).toFixed(1)))}
              className="w-4 h-4 flex items-center justify-center text-slate-300 hover:text-white hover:bg-slate-800 rounded font-mono font-bold"
              title="1Hz上げる"
            >
              +
            </button>
            <button
              onClick={() => onA4FrequencyChange(a4Frequency === 442 ? 440 : 442)}
              className={`ml-0.5 px-1.5 py-0.5 text-[10px] font-mono font-bold rounded ${
                a4Frequency === 442
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-slate-800 text-slate-400'
              }`}
              title="442Hz / 440Hz 切替"
            >
              {a4Frequency === 442 ? '442' : '440'}
            </button>
          </div>

          {/* Master Volume Controller (shared with Cookie persistence) */}
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl px-2 py-1 gap-1.5 text-xs shrink-0">
            <button
              onClick={() => onMasterVolumeChange(masterVolume > 0 ? 0 : 0.3)}
              className="text-slate-400 hover:text-emerald-400 transition-colors"
              title={masterVolume > 0 ? '消音' : '音量復帰'}
            >
              {masterVolume === 0 ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={masterVolume}
              onChange={(e) => onMasterVolumeChange(parseFloat(e.target.value))}
              className="w-14 sm:w-16 accent-emerald-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
              title={`全体音量: ${Math.round(masterVolume * 100)}% (Cookie保存)`}
            />
            <span className="text-[10px] font-mono text-slate-300 w-6 text-right font-bold">
              {Math.round(masterVolume * 100)}%
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
