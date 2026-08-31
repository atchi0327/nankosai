import React from 'react';
import { X, BookOpen, Volume2, Music2, CheckCircle2 } from 'lucide-react';

interface HarmonyGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HarmonyGuideModal: React.FC<HarmonyGuideModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="sleek-panel rounded-3xl max-w-xl w-full max-h-[85vh] overflow-y-auto shadow-2xl text-slate-200 flex flex-col border border-slate-700/80"
        role="dialog"
        aria-modal="true"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-800 sticky top-0 bg-slate-900/90 backdrop-blur-xl z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shadow-inner">
              <BookOpen className="w-4 h-4" />
            </div>
            <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
              純正律ハーモニーガイド
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="閉じる"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-4 sm:p-5 space-y-4 text-xs sm:text-sm">
          {/* Section 1: Overview */}
          <div className="bg-slate-800/40 border border-slate-700/60 rounded-2xl p-3.5 sm:p-4 space-y-1.5">
            <h3 className="font-bold text-emerald-400 flex items-center gap-1.5 text-xs sm:text-sm">
              <Music2 className="w-4 h-4" />
              純正律（Just Intonation）とは？
            </h3>
            <p className="text-slate-300 leading-relaxed text-xs">
              ピアノなどの平均律では和音に「うなり（周期的な音の震え）」が生じますが、純正律では音の周波数が美しく整数比で共鳴し、うなりが消えて透明に溶け合う響きが生まれます。
            </p>
          </div>

          {/* Section 2: Tuning Table in Cents */}
          <div className="space-y-2">
            <h3 className="font-bold text-white text-xs sm:text-sm">
              各音程のピッチ補正値（平均律との差）
            </h3>
            <div className="overflow-x-auto border border-slate-800/80 rounded-xl">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-800/80 text-slate-300 border-b border-slate-700/80">
                    <th className="p-2 font-bold">パート</th>
                    <th className="p-2 font-bold text-emerald-400">平均律からの補正値</th>
                    <th className="p-2 font-bold">吹奏楽でのポイント</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  <tr className="hover:bg-slate-800/30">
                    <td className="p-2 font-bold text-white">根音</td>
                    <td className="p-2 font-mono font-bold text-slate-400">±0.0 セント</td>
                    <td className="p-2 text-slate-300">和音の土台。しっかり芯のある音で安定させます。</td>
                  </tr>
                  <tr className="bg-emerald-950/20 hover:bg-emerald-950/30">
                    <td className="p-2 font-bold text-emerald-400">第3音 (長3度)</td>
                    <td className="p-2 font-mono font-bold text-emerald-400">-13.7 セント (低く)</td>
                    <td className="p-2 text-slate-300">約14セント低めに。音量は控えめに包み込みます。</td>
                  </tr>
                  <tr className="bg-cyan-950/20 hover:bg-cyan-950/30">
                    <td className="p-2 font-bold text-cyan-400">第3音 (短3度)</td>
                    <td className="p-2 font-mono font-bold text-cyan-400">+15.6 セント (高く)</td>
                    <td className="p-2 text-slate-300">短和音の第3音は約16セント高めに取ります。</td>
                  </tr>
                  <tr className="hover:bg-slate-800/30">
                    <td className="p-2 font-bold text-white">第5音 (完全5度)</td>
                    <td className="p-2 font-mono font-bold text-emerald-400">+2.0 セント (わずかに高く)</td>
                    <td className="p-2 text-slate-300">平均律とほぼ同等ですが、わずかに高めでよく共鳴します。</td>
                  </tr>
                  <tr className="bg-purple-950/20 hover:bg-purple-950/30">
                    <td className="p-2 font-bold text-purple-400">第7音 (属七の短7度)</td>
                    <td className="p-2 font-mono font-bold text-purple-400">-31.2 セント (かなり低く)</td>
                    <td className="p-2 text-slate-300">ドミナント7thの第7音は約31セント低く取ると溶け合います。</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Section 3: Pyramid Balance */}
          <div className="space-y-2">
            <h3 className="font-bold text-white text-xs sm:text-sm flex items-center gap-1.5">
              <Volume2 className="w-4 h-4 text-emerald-400" />
              吹奏楽のピラミッドバランス
            </h3>
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-slate-800/40 p-2.5 rounded-xl border border-slate-700/60 text-center">
                <span className="text-[11px] font-bold text-emerald-400 block">根音</span>
                <span className="text-xl font-black text-white block my-0.5">100%</span>
                <p className="text-[10px] text-slate-400">低音と土台を最も太く支える</p>
              </div>
              <div className="bg-slate-800/40 p-2.5 rounded-xl border border-slate-700/60 text-center">
                <span className="text-[11px] font-bold text-emerald-400 block">第5音</span>
                <span className="text-xl font-black text-slate-200 block my-0.5">75%</span>
                <p className="text-[10px] text-slate-400">響きの枠組みを構築</p>
              </div>
              <div className="bg-slate-800/40 p-2.5 rounded-xl border border-slate-700/60 text-center">
                <span className="text-[11px] font-bold text-emerald-400 block">第3音</span>
                <span className="text-xl font-black text-slate-300 block my-0.5">50%</span>
                <p className="text-[10px] text-slate-400">大きすぎると濁るため控えめに</p>
              </div>
            </div>
          </div>

          {/* Practice Tips */}
          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3 space-y-1.5">
            <h4 className="font-bold text-emerald-300 text-xs flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              合奏・パート練習での使い方
            </h4>
            <ul className="text-xs text-slate-300 space-y-1 list-disc list-inside">
              <li>まず「純正律」で発音し、澄んだ響きを耳で覚えます。</li>
              <li>「平均律」に切り替えて、うなり（周期的な濁り）の存在を体感します。</li>
              <li>微調整スライダーで少しずつピッチを動かし、うなりが完全に消えるポイントを確認します。</li>
            </ul>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-3 sm:p-4 border-t border-slate-800 flex justify-end bg-slate-900/90 sticky bottom-0">
          <button
            onClick={onClose}
            className="px-5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-all"
          >
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
};
