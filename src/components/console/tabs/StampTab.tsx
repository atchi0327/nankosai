import React from 'react';
import { CheckCircle2, Plus, Trash2, Award, ArrowUp, ArrowDown } from 'lucide-react';
import { decorEmoji } from '../../../utils/themeColors';

interface StampTabProps {
  stampSaveSuccess: any;
  statPrizesRemaining: any;
  statPrizeAlertThreshold: any;
  showEmoji: boolean;
  handleAdjustPrizesRemaining: (delta: number) => void;
  setStatPrizesRemaining: any;
  parseNonNegativeInt: (raw: string, fallback: number) => number;
  handleUpdateDirectPrizesRemaining: (newCount: number) => void;
  statTotalPrizes: any;
  setStatTotalPrizes: any;
  handleUpdateTotalPrizes: (total: number) => void;
  setStatPrizeAlertThreshold: any;
  handleUpdatePrizeAlertThreshold: (threshold: number) => void;
  statParticipants: any;
  statCompletions: any;
  stampSpots: any[];
  setIsCreatingStampSpot: any;
  isCreatingStampSpot: any;
  handleCreateStampSpot: (e: React.FormEvent) => void;
  newSpotTitle: any;
  setNewSpotTitle: any;
  newSpotLocation: any;
  setNewSpotLocation: any;
  newSpotHint: any;
  setNewSpotHint: any;
  newSpotCode: any;
  setNewSpotCode: any;
  onReorderStampSpots: any;
  onUpdateStampSpot: any;
  confirmingDeleteSpotId: any;
  handleDeleteStampSpot: (spotId: string) => void;
  setConfirmingDeleteSpotId: any;
}

export const StampTab: React.FC<StampTabProps> = ({
  stampSaveSuccess,
  statPrizesRemaining,
  statPrizeAlertThreshold,
  showEmoji,
  handleAdjustPrizesRemaining,
  setStatPrizesRemaining,
  parseNonNegativeInt,
  handleUpdateDirectPrizesRemaining,
  statTotalPrizes,
  setStatTotalPrizes,
  handleUpdateTotalPrizes,
  setStatPrizeAlertThreshold,
  handleUpdatePrizeAlertThreshold,
  statParticipants,
  statCompletions,
  stampSpots,
  setIsCreatingStampSpot,
  isCreatingStampSpot,
  handleCreateStampSpot,
  newSpotTitle,
  setNewSpotTitle,
  newSpotLocation,
  setNewSpotLocation,
  newSpotHint,
  setNewSpotHint,
  newSpotCode,
  setNewSpotCode,
  onReorderStampSpots,
  onUpdateStampSpot,
  confirmingDeleteSpotId,
  handleDeleteStampSpot,
  setConfirmingDeleteSpotId
}) => (
  <div className="space-y-4 text-xs">
              {stampSaveSuccess && (
                <div className="p-3 bg-emerald-50 rounded-xl font-black text-emerald-800 flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{stampSaveSuccess}</span>
                </div>
              )}

              <div className="p-4 bg-slate-50 rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <div className="font-black text-slate-800 text-xs sm:text-sm flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-theme" />
                    <span>スタンプラリー景品残数・自動集計状況</span>
                  </div>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 font-black px-2 py-0.5 rounded-full flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    自動同期中
                  </span>
                </div>

                <div
                  className={`p-4 rounded-2xl transition-all ${
                    statPrizesRemaining === 0
                      ? 'bg-slate-200/70'
                      : statPrizesRemaining <= statPrizeAlertThreshold
                      ? 'bg-amber-50 shadow-xs'
                      : 'bg-white shadow-2xs'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-slate-800 text-sm">
                          {decorEmoji('🎁', showEmoji)}スタッフ手動カウント：景品残数
                        </span>
                        {statPrizesRemaining === 0 ? (
                          <span className="px-2 py-0.5 bg-slate-700 text-white rounded text-[10px] font-black">
                            配布終了（完売）
                          </span>
                        ) : statPrizesRemaining <= statPrizeAlertThreshold ? (
                          <span className="px-2 py-0.5 bg-amber-500 text-white rounded text-[10px] font-black animate-pulse">
                            {decorEmoji('⚠️', showEmoji)}残りわずか！
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded text-[10px] font-bold">
                            在庫あり
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                        景品を1つ渡すごとに「-1」を押して残数を更新してください。一般画面にリアルタイムで反映されます。
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                        <button
                          type="button"
                          onClick={() => handleAdjustPrizesRemaining(-5)}
                          className="px-2.5 py-2 bg-white hover:bg-slate-200 text-slate-700 font-black rounded-lg cursor-pointer shadow-2xs active:scale-95"
                          title="5個減らす"
                        >
                          -5
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdjustPrizesRemaining(-1)}
                          className="px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white font-black text-sm rounded-lg cursor-pointer shadow-2xs active:scale-95"
                          title="1個減らす（景品お渡し）"
                        >
                          -1
                        </button>

                        <div className="px-2 text-center min-w-[70px]">
                          <input
                            type="number"
                            min="0"
                            value={statPrizesRemaining}
                            onChange={(e) =>
                              setStatPrizesRemaining(parseNonNegativeInt(e.target.value, 0))
                            }
                            onBlur={(e) =>
                              handleUpdateDirectPrizesRemaining(
                                parseNonNegativeInt(e.target.value, 0)
                              )
                            }
                            className="w-16 text-center text-xl font-black font-mono text-slate-900 bg-white rounded-lg p-1 focus:ring-2 focus:ring-theme focus:outline-hidden"
                          />
                          <div className="text-[9px] font-bold text-slate-400 mt-0.5">
                            / {statTotalPrizes} 個
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleAdjustPrizesRemaining(1)}
                          className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm rounded-lg cursor-pointer shadow-2xs active:scale-95"
                          title="1個増やす（在庫戻し）"
                        >
                          +1
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdjustPrizesRemaining(5)}
                          className="px-2.5 py-2 bg-white hover:bg-slate-200 text-slate-700 font-black rounded-lg cursor-pointer shadow-2xs active:scale-95"
                          title="5個増やす"
                        >
                          +5
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  <div className="p-3 bg-white rounded-xl space-y-1">
                    <label className="font-bold text-slate-700 text-[11px] block">
                      景品総準備数（設定）
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={statTotalPrizes}
                      onChange={(e) =>
                        setStatTotalPrizes(Math.max(1, parseNonNegativeInt(e.target.value, 1)))
                      }
                      onBlur={(e) =>
                        handleUpdateTotalPrizes(
                          Math.max(1, parseNonNegativeInt(e.target.value, statTotalPrizes || 1))
                        )
                      }
                      className="w-full p-2 bg-slate-100 rounded-lg font-bold font-mono"
                    />
                    <span className="text-[10px] text-slate-400">全体で用意した景品の総数</span>
                  </div>

                  <div className="p-3 bg-white rounded-xl space-y-1">
                    <label className="font-bold text-slate-700 text-[11px] block">
                      残りわずか警告の閾値
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={statPrizeAlertThreshold}
                      onChange={(e) =>
                        setStatPrizeAlertThreshold(parseNonNegativeInt(e.target.value, 0))
                      }
                      onBlur={(e) =>
                        handleUpdatePrizeAlertThreshold(parseNonNegativeInt(e.target.value, 0))
                      }
                      className="w-full p-2 bg-slate-100 rounded-lg font-bold font-mono"
                    />
                    <span className="text-[10px] text-slate-400">この個数以下で黄色強調表示</span>
                  </div>

                  <div className="p-3 bg-theme-soft rounded-xl space-y-1">
                    <span className="font-bold text-theme text-[11px] block">
                      {decorEmoji('👥', showEmoji)}現在の総参加者数
                    </span>
                    <div className="text-xl font-black text-slate-900 font-mono">
                      {statParticipants.toLocaleString()}{' '}
                      <span className="text-xs font-bold text-slate-600">人</span>
                    </div>
                    <span className="text-[10px] text-slate-600">
                      スタンプを1個以上取得した人数
                    </span>
                  </div>

                  <div className="p-3 bg-emerald-50 rounded-xl space-y-1">
                    <span className="font-bold text-emerald-900 text-[11px] block">
                      {decorEmoji('🏆', showEmoji)}完全制覇者数
                    </span>
                    <div className="text-xl font-black text-emerald-800 font-mono">
                      {statCompletions.toLocaleString()}{' '}
                      <span className="text-xs font-bold text-slate-600">人</span>
                    </div>
                    <span className="text-[10px] text-emerald-700">全スポット達成した人数</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-black text-slate-800">
                    スタンプ設置場所一覧（{stampSpots.length}箇所）
                  </h4>
                  <button
                    type="button"
                    onClick={() => setIsCreatingStampSpot((p) => !p)}
                    className="px-2.5 py-1 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>スポット追加</span>
                  </button>
                </div>

                {isCreatingStampSpot && (
                  <form
                    onSubmit={handleCreateStampSpot}
                    className="p-3.5 bg-slate-50 rounded-xl space-y-2 animate-in fade-in"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        required
                        placeholder="スポット名（本館1F 総合案内所 など）"
                        value={newSpotTitle}
                        onChange={(e) => setNewSpotTitle(e.target.value)}
                        className="p-2 bg-white rounded-lg font-bold"
                      />
                      <input
                        required
                        placeholder="設置場所（本館 1F など）"
                        value={newSpotLocation}
                        onChange={(e) => setNewSpotLocation(e.target.value)}
                        className="p-2 bg-white rounded-lg font-bold"
                      />
                      <input
                        placeholder="ヒント（入口看板のすぐ横！ など）"
                        value={newSpotHint}
                        onChange={(e) => setNewSpotHint(e.target.value)}
                        className="p-2 bg-white rounded-lg font-bold"
                      />
                      <input
                        required
                        placeholder="シークレットコード"
                        value={newSpotCode}
                        onChange={(e) => setNewSpotCode(e.target.value)}
                        className="p-2 bg-white rounded-lg font-bold font-mono"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setIsCreatingStampSpot(false)}
                        className="px-3 py-1 bg-slate-200 text-slate-600 rounded-lg cursor-pointer"
                      >
                        キャンセル
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1 bg-theme text-white font-bold rounded-lg cursor-pointer"
                      >
                        追加する
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-2">
                  {stampSpots.map((spot, index) => (
                    <div
                      key={spot.id}
                      className="p-3 bg-slate-50 rounded-xl flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2">
                        <div className="flex flex-col gap-0.5">
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={() => onReorderStampSpots?.(index, index - 1)}
                            className="p-1 rounded bg-white hover:bg-slate-200 text-slate-600 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                            title="上に移動"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            disabled={index === stampSpots.length - 1}
                            onClick={() => onReorderStampSpots?.(index, index + 1)}
                            className="p-1 rounded bg-white hover:bg-slate-200 text-slate-600 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                            title="下に移動"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            const newIcon = window.prompt(
                              `「${spot.title}」のスタンプロゴ・絵文字を入力してください（空にすると消去）:`,
                              spot.icon || '🏆'
                            );
                            if (newIcon !== null) {
                              onUpdateStampSpot?.(spot.id, { icon: newIcon.trim() || undefined });
                            }
                          }}
                          className="w-8 h-8 rounded-lg bg-white hover:bg-slate-100 flex items-center justify-center text-base cursor-pointer shadow-2xs"
                          title="スタンプロゴ・絵文字を編集/消去"
                        >
                          {spot.icon ? (
                            spot.icon
                          ) : (
                            <span className="text-[10px] text-slate-400 font-bold">なし</span>
                          )}
                        </button>

                        <div className="min-w-0">
                          <div className="font-black text-slate-800 flex items-center gap-1.5">
                            <span>
                              {index + 1}. {spot.title}
                            </span>
                            <span className="text-[10px] text-slate-500 font-medium">
                              ({spot.location})
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 font-mono">
                            認証コード:{' '}
                            <span className="font-bold text-slate-800">{spot.secretCode}</span> |
                            ヒント: {spot.hint}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {confirmingDeleteSpotId === spot.id ? (
                          <div className="flex items-center gap-1 bg-red-50 rounded p-1">
                            <span className="text-[10px] text-red-700 font-bold">削除？</span>
                            <button
                              type="button"
                              onClick={() => handleDeleteStampSpot(spot.id)}
                              className="px-2 py-0.5 bg-red-600 hover:bg-red-700 text-white rounded text-[10px] font-black cursor-pointer"
                            >
                              はい
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmingDeleteSpotId(null)}
                              className="px-1.5 py-0.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded text-[10px] font-bold cursor-pointer"
                            >
                              ✕
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmingDeleteSpotId(spot.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer hover:bg-red-50 rounded"
                            title="スポットを削除"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
);
