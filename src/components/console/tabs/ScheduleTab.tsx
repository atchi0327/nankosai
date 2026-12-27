import React from 'react';
import { TimelineEvent, StageStatus, FestivalSettings } from '../../../types';
import { CheckCircle2, Plus, Trash2, Radio, Edit3, Play, Square } from 'lucide-react';
import { decorEmoji } from '../../../utils/themeColors';

interface ScheduleTabProps {
  settings: any;
  currentUser: any;
  onUpdateSettings: any;
  stageSaveSuccess: any;
  setIsCreatingStageEvent: any;
  setStageOpsDayFilter: any;
  stageOpsDayFilter: any;
  showEmoji: boolean;
  setStageOpsVenueFilter: any;
  stageOpsVenueFilter: any;
  gymOperationMode: any;
  setGymOperationMode: any;
  hallOperationMode: any;
  setHallOperationMode: any;
  setStageSaveSuccess: any;
  isCreatingStageEvent: any;
  handleCreateStageEvent: (e: React.FormEvent) => void;
  newStageTitle: any;
  setNewStageTitle: any;
  newStagePerformer: any;
  setNewStagePerformer: any;
  newStageDay: any;
  setNewStageDay: any;
  newStageId: any;
  setNewStageId: any;
  setNewStageLocation: any;
  newStageStartTime: any;
  setNewStageStartTime: any;
  newStageEndTime: any;
  setNewStageEndTime: any;
  newStageCategory: any;
  setNewStageCategory: any;
  newStageDesc: any;
  setNewStageDesc: any;
  newStageHighlights: any;
  setNewStageHighlights: any;
  newStageInstagram: any;
  setNewStageInstagram: any;
  newStageTwitter: any;
  setNewStageTwitter: any;
  newStageStatusMessage: any;
  setNewStageStatusMessage: any;
  timeline: any[];
  normalizeStageVenue: (stageId?: string, stageLocation?: string, currentSettings?: FestivalSettings) => { id: "gym1" | "hall"; label: string; };
  editingStageId: any;
  setEditingStageId: any;
  handleStartEditStageDetail: (ev: TimelineEvent) => void;
  confirmingDeleteStageId: any;
  onDeleteStageEvent: any;
  setConfirmingDeleteStageId: any;
  editStageTitle: any;
  setEditStageTitle: any;
  editStagePerformer: any;
  setEditStagePerformer: any;
  editStageDay: any;
  setEditStageDay: any;
  editStageVenueId: any;
  setEditStageVenueId: any;
  editStageStartTime: any;
  setEditStageStartTime: any;
  editStageEndTime: any;
  setEditStageEndTime: any;
  editStageCategory: any;
  setEditStageCategory: any;
  editStageDesc: any;
  setEditStageDesc: any;
  editStageHighlights: any;
  setEditStageHighlights: any;
  editStageInstagram: any;
  setEditStageInstagram: any;
  editStageTwitter: any;
  setEditStageTwitter: any;
  handleSaveStageDetail: (eventId: string) => void;
  handleQuickStartStage: (event: TimelineEvent) => void;
  handleQuickEndStage: (event: TimelineEvent) => void;
  handleQuickAdjustDelay: (event: TimelineEvent, delta: number) => void;
  onUpdateStageEvent: any;
  stageMessageDrafts: any;
  setStageMessageDrafts: any;
  commitStageMessage: (event: TimelineEvent) => void;
}

export const ScheduleTab: React.FC<ScheduleTabProps> = ({
  settings,
  currentUser,
  onUpdateSettings,
  stageSaveSuccess,
  setIsCreatingStageEvent,
  setStageOpsDayFilter,
  stageOpsDayFilter,
  showEmoji,
  setStageOpsVenueFilter,
  stageOpsVenueFilter,
  gymOperationMode,
  setGymOperationMode,
  hallOperationMode,
  setHallOperationMode,
  setStageSaveSuccess,
  isCreatingStageEvent,
  handleCreateStageEvent,
  newStageTitle,
  setNewStageTitle,
  newStagePerformer,
  setNewStagePerformer,
  newStageDay,
  setNewStageDay,
  newStageId,
  setNewStageId,
  setNewStageLocation,
  newStageStartTime,
  setNewStageStartTime,
  newStageEndTime,
  setNewStageEndTime,
  newStageCategory,
  setNewStageCategory,
  newStageDesc,
  setNewStageDesc,
  newStageHighlights,
  setNewStageHighlights,
  newStageInstagram,
  setNewStageInstagram,
  newStageTwitter,
  setNewStageTwitter,
  newStageStatusMessage,
  setNewStageStatusMessage,
  timeline,
  normalizeStageVenue,
  editingStageId,
  setEditingStageId,
  handleStartEditStageDetail,
  confirmingDeleteStageId,
  onDeleteStageEvent,
  setConfirmingDeleteStageId,
  editStageTitle,
  setEditStageTitle,
  editStagePerformer,
  setEditStagePerformer,
  editStageDay,
  setEditStageDay,
  editStageVenueId,
  setEditStageVenueId,
  editStageStartTime,
  setEditStageStartTime,
  editStageEndTime,
  setEditStageEndTime,
  editStageCategory,
  setEditStageCategory,
  editStageDesc,
  setEditStageDesc,
  editStageHighlights,
  setEditStageHighlights,
  editStageInstagram,
  setEditStageInstagram,
  editStageTwitter,
  setEditStageTwitter,
  handleSaveStageDetail,
  handleQuickStartStage,
  handleQuickEndStage,
  handleQuickAdjustDelay,
  onUpdateStageEvent,
  stageMessageDrafts,
  setStageMessageDrafts,
  commitStageMessage
}) => (
  (() => {
              const parseScheduleDate = (v?: string) => {
                if (!v) return null;
                const m = v.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
                if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
                const d = new Date(v);
                return isNaN(d.getTime()) ? null : d;
              };
              const formatScheduleDate = (d: Date) => {
                const w = ['日', '月', '火', '水', '木', '金', '土'];
                return `${d.getMonth() + 1}/${d.getDate()} ${w[d.getDay()]}`;
              };
              const cdList =
                settings?.countdowns && settings.countdowns.length > 0
                  ? settings.countdowns
                  : settings?.countdownTargetDate
                  ? [{ id: 'default-cd', targetTime: settings.countdownTargetDate }]
                  : [];
              const activeCd =
                cdList.find((c) => c.id === settings?.activeCountdownId) || cdList[0];
              const cdDate = parseScheduleDate(activeCd?.targetTime);
              const scheduleDay1 = parseScheduleDate(settings?.scheduleDay1Date) || cdDate;
              const scheduleDay2 =
                parseScheduleDate(settings?.scheduleDay2Date) ||
                (scheduleDay1
                  ? new Date(
                      scheduleDay1.getFullYear(),
                      scheduleDay1.getMonth(),
                      scheduleDay1.getDate() + 1
                    )
                  : null);

              return (
                <div className="space-y-4">
                  {currentUser.role === 'admin' && onUpdateSettings && (
                    <div className="p-3.5 bg-slate-50 rounded-2xl space-y-2.5">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs font-black text-slate-800">
                          ステージスケジュール開催日設定（未設定時はカウントダウン日に自動連動）
                        </span>
                        {(settings?.scheduleDay1Date || settings?.scheduleDay2Date) && (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateSettings({
                                scheduleDay1Date: '',
                                scheduleDay2Date: ''
                              })
                            }
                            className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                          >
                            カウントダウン日に戻す
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            1日目の日付
                          </label>
                          <input
                            type="date"
                            value={settings?.scheduleDay1Date || ''}
                            onChange={(e) =>
                              onUpdateSettings({
                                scheduleDay1Date: e.target.value
                              })
                            }
                            className="w-full px-3 py-2 rounded-xl bg-white text-xs font-bold text-slate-800 shadow-2xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            2日目の日付（空欄なら1日目の翌日）
                          </label>
                          <input
                            type="date"
                            value={settings?.scheduleDay2Date || ''}
                            onChange={(e) =>
                              onUpdateSettings({
                                scheduleDay2Date: e.target.value
                              })
                            }
                            className="w-full px-3 py-2 rounded-xl bg-white text-xs font-bold text-slate-800 shadow-2xs"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {stageSaveSuccess && (
                    <div className="p-3 bg-emerald-50 rounded-xl text-xs font-black text-emerald-800 flex items-center gap-2 animate-in fade-in">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{stageSaveSuccess}</span>
                    </div>
                  )}

                  <div className="p-4 bg-slate-900 text-white rounded-2xl space-y-3 shadow-md">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-xl bg-red-500/20 text-red-400 flex items-center justify-center font-black">
                          <Radio className="w-4 h-4 animate-pulse" />
                        </div>
                        <div>
                          <h3 className="font-black text-sm text-white">
                            ステージ発表・進行管理コンソール
                          </h3>
                          <p className="text-[11px] text-slate-300">
                            1団体目終了時に「終了」、2団体目開始時に「開始」を押すだけで遅延時間を自動算出します
                          </p>
                        </div>
                      </div>

                      {currentUser.role === 'admin' && (
                        <button
                          type="button"
                          onClick={() => setIsCreatingStageEvent((p) => !p)}
                          className="px-3 py-1.5 bg-theme hover:bg-theme-dark text-white rounded-xl text-xs font-black flex items-center gap-1 cursor-pointer self-start sm:self-auto transition-all shadow-xs"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>新規公演を追加</span>
                        </button>
                      )}
                    </div>

                    {currentUser.role === 'admin' && (
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs">
                        <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-xl">
                          <button
                            type="button"
                            onClick={() => setStageOpsDayFilter(1)}
                            className={`px-3 py-1.5 rounded-lg font-black transition-all cursor-pointer ${
                              stageOpsDayFilter === 1
                                ? 'bg-theme text-white shadow-xs'
                                : 'text-slate-300 hover:text-white'
                            }`}
                          >
                            Day 1{scheduleDay1 ? ` (${formatScheduleDate(scheduleDay1)})` : ''}
                          </button>
                          <button
                            type="button"
                            onClick={() => setStageOpsDayFilter(2)}
                            className={`px-3 py-1.5 rounded-lg font-black transition-all cursor-pointer ${
                              stageOpsDayFilter === 2
                                ? 'bg-theme text-white shadow-xs'
                                : 'text-slate-300 hover:text-white'
                            }`}
                          >
                            Day 2{scheduleDay2 ? ` (${formatScheduleDate(scheduleDay2)})` : ''}
                          </button>
                        </div>

                        <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-xl overflow-x-auto">
                          {(
                            [
                              { id: 'all', label: '全会場' },
                              {
                                id: 'gym1',
                                label: `${decorEmoji('🏟️', showEmoji)}${settings?.gymCustomName || '第1体育館'}`
                              },
                              {
                                id: 'hall',
                                label: `${decorEmoji('🎤', showEmoji)}${
                                  settings?.hallCustomName || '1Fホール（ストリートパフォーマンス）'
                                }`
                              }
                            ] as const
                          ).map((v) => (
                            <button
                              key={v.id}
                              type="button"
                              onClick={() => setStageOpsVenueFilter(v.id)}
                              className={`px-2.5 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap cursor-pointer ${
                                stageOpsVenueFilter === v.id
                                  ? 'bg-white text-slate-900 font-black shadow-xs'
                                  : 'text-slate-300 hover:text-white'
                              }`}
                            >
                              {v.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {currentUser.role === 'admin' && (
                    <div className="space-y-2.5">
                      {[
                        {
                          id: 'gym1' as const,
                          icon: '🏟️',
                          name: settings?.gymCustomName || '第1体育館',
                          mode: gymOperationMode,
                          setMode: setGymOperationMode,
                          settingKey: 'gymOperationMode' as const,
                          defaultNote: 'ステージ係員による手動操作、または定刻自動進行に切替可能'
                        },
                        {
                          id: 'hall' as const,
                          icon: '🎤',
                          name: settings?.hallCustomName || '1Fホール（ストリートパフォーマンス）',
                          mode: hallOperationMode,
                          setMode: setHallOperationMode,
                          settingKey: 'hallOperationMode' as const,
                          defaultNote: '定刻スケジュール進行または手動操作・一時停止に切替可能'
                        }
                      ]
                        .filter((v) => stageOpsVenueFilter === 'all' || stageOpsVenueFilter === v.id)
                        .map((venue) => (
                          <div key={venue.id} className="p-3.5 bg-amber-50/80 rounded-2xl space-y-2">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                {showEmoji && <span className="text-lg">{venue.icon}</span>}
                                <div>
                                  <div className="text-xs font-black text-amber-950 flex items-center gap-2 flex-wrap">
                                    <span>{venue.name} 進行ステータス</span>
                                    <span
                                      className={`text-[10px] px-2 py-0.5 rounded-md font-black ${
                                        venue.mode === 'auto_schedule'
                                          ? 'bg-teal-600 text-white'
                                          : venue.mode === 'manual'
                                          ? 'bg-blue-600 text-white'
                                          : 'bg-red-600 text-white animate-pulse'
                                      }`}
                                    >
                                      {venue.mode === 'auto_schedule'
                                        ? `${decorEmoji('⏱️', showEmoji)}定刻自動進行中`
                                        : venue.mode === 'manual'
                                        ? `${decorEmoji('🖐️', showEmoji)}手動操作モード`
                                        : `${decorEmoji('⚠️', showEmoji)}一時停止中`}
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-amber-900 font-medium mt-0.5">
                                    {venue.mode === 'auto_schedule'
                                      ? venue.defaultNote
                                      : venue.mode === 'manual'
                                      ? '各公演の「開始」「終了」ボタンによる手動制御中'
                                      : '不測の事態・天候等によりプログラムが一時停止されています'}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto">
                                <button
                                  type="button"
                                  onClick={() => {
                                    venue.setMode('auto_schedule');
                                    onUpdateSettings?.({ [venue.settingKey]: 'auto_schedule' });
                                    setStageSaveSuccess(
                                      `${venue.name}を「定刻自動進行モード」に設定しました`
                                    );
                                    setTimeout(() => setStageSaveSuccess(''), 2500);
                                  }}
                                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                    venue.mode === 'auto_schedule'
                                      ? 'bg-teal-700 text-white font-black shadow-xs'
                                      : 'bg-white/90 hover:bg-white text-slate-700'
                                  }`}
                                >
                                  {decorEmoji('⏱️', showEmoji)}定刻自動
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    venue.setMode('manual');
                                    onUpdateSettings?.({ [venue.settingKey]: 'manual' });
                                    setStageSaveSuccess(
                                      `${venue.name}を「手動操作モード」に設定しました`
                                    );
                                    setTimeout(() => setStageSaveSuccess(''), 2500);
                                  }}
                                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                    venue.mode === 'manual'
                                      ? 'bg-blue-700 text-white font-black shadow-xs'
                                      : 'bg-white/90 hover:bg-white text-slate-700'
                                  }`}
                                >
                                  {decorEmoji('🖐️', showEmoji)}手動操作
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    venue.setMode('paused');
                                    onUpdateSettings?.({ [venue.settingKey]: 'paused' });
                                    setStageSaveSuccess(`${venue.name}の進行を一時停止しました`);
                                    setTimeout(() => setStageSaveSuccess(''), 2500);
                                  }}
                                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                    venue.mode === 'paused'
                                      ? 'bg-red-600 text-white font-black shadow-xs animate-pulse'
                                      : 'bg-red-100 hover:bg-red-200 text-red-800'
                                  }`}
                                >
                                  {decorEmoji('⏸️', showEmoji)}一時停止
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}

                  {isCreatingStageEvent && currentUser.role === 'admin' && (
                    <form
                      onSubmit={handleCreateStageEvent}
                      className="p-4 bg-slate-50 rounded-2xl space-y-3 animate-in fade-in"
                    >
                      <div className="font-black text-xs sm:text-sm text-slate-900 flex items-center gap-1.5">
                        <Plus className="w-4 h-4 text-theme" />
                        <span>新規ステージ公演登録（詳細情報もまとめて設定可能）</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                        <div>
                          <label className="font-bold text-slate-700 text-[11px]">
                            演目・タイトル *
                          </label>
                          <input
                            required
                            placeholder="例: 吹奏楽部スペシャルステージ"
                            value={newStageTitle}
                            onChange={(e) => setNewStageTitle(e.target.value)}
                            className="w-full p-2.5 bg-white rounded-xl font-bold mt-0.5"
                          />
                        </div>

                        <div>
                          <label className="font-bold text-slate-700 text-[11px]">
                            出演団体名 *
                          </label>
                          <input
                            required
                            placeholder="例: 吹奏楽局 / 3年A組有志"
                            value={newStagePerformer}
                            onChange={(e) => setNewStagePerformer(e.target.value)}
                            className="w-full p-2.5 bg-white rounded-xl font-bold mt-0.5"
                          />
                        </div>

                        <div>
                          <label className="font-bold text-slate-700 text-[11px]">
                            日程・会場
                          </label>
                          <div className="grid grid-cols-2 gap-1.5 mt-0.5">
                            <select
                              value={newStageDay}
                              onChange={(e) => setNewStageDay(Number(e.target.value) as 1 | 2)}
                              className="p-2.5 bg-white rounded-xl font-bold"
                            >
                              <option value={1}>
                                1日目{scheduleDay1 ? ` (${formatScheduleDate(scheduleDay1)})` : ''}
                              </option>
                              <option value={2}>
                                2日目{scheduleDay2 ? ` (${formatScheduleDate(scheduleDay2)})` : ''}
                              </option>
                            </select>

                            <select
                              value={newStageId === 'hall' ? 'hall' : 'gym1'}
                              onChange={(e) => {
                                const id = e.target.value as 'gym1' | 'hall';
                                setNewStageId(id);
                                setNewStageLocation(
                                  id === 'gym1'
                                    ? settings?.gymCustomName || '第1体育館'
                                    : settings?.hallCustomName ||
                                        '1Fホール（ストリートパフォーマンス）'
                                );
                              }}
                              className="p-2.5 bg-white rounded-xl font-bold"
                            >
                              <option value="gym1">
                                {decorEmoji('🏟️', showEmoji)}
                                {settings?.gymCustomName || '第1体育館'}
                              </option>
                              <option value="hall">
                                {decorEmoji('🎤', showEmoji)}
                                {settings?.hallCustomName || '1Fホール（ストリートパフォーマンス）'}
                              </option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="font-bold text-slate-700 text-[11px]">
                            時間・ジャンル
                          </label>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <input
                              type="time"
                              value={newStageStartTime}
                              onChange={(e) => setNewStageStartTime(e.target.value)}
                              className="p-2.5 bg-white rounded-xl font-bold font-mono"
                            />
                            <span>〜</span>
                            <input
                              type="time"
                              value={newStageEndTime}
                              onChange={(e) => setNewStageEndTime(e.target.value)}
                              className="p-2.5 bg-white rounded-xl font-bold font-mono"
                            />
                            <select
                              value={newStageCategory}
                              onChange={(e) => setNewStageCategory(e.target.value)}
                              className="flex-1 p-2.5 bg-white rounded-xl font-bold"
                            >
                              <option value="バンド">バンド</option>
                              <option value="吹奏楽">吹奏楽</option>
                              <option value="合唱">合唱</option>
                              <option value="ダンス">ダンス</option>
                              <option value="演劇">演劇</option>
                              <option value="アート">アート</option>
                              <option value="その他">その他</option>
                            </select>
                          </div>
                        </div>

                        <div className="sm:col-span-2">
                          <label className="font-bold text-slate-700 text-[11px]">
                            公演紹介文（PRメッセージ・任意）
                          </label>
                          <textarea
                            rows={2}
                            placeholder="公演の見どころや来場者へのメッセージを入力"
                            value={newStageDesc}
                            onChange={(e) => setNewStageDesc(e.target.value)}
                            className="w-full p-2.5 bg-white rounded-xl font-medium mt-0.5"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="font-bold text-slate-700 text-[11px]">
                            演奏曲目・見どころタグ（カンマ「,」区切りで複数入力・任意）
                          </label>
                          <input
                            placeholder="例: 宝島, 学園天国, アンコールあり"
                            value={newStageHighlights}
                            onChange={(e) => setNewStageHighlights(e.target.value)}
                            className="w-full p-2.5 bg-white rounded-xl font-bold mt-0.5"
                          />
                        </div>

                        <div>
                          <label className="font-bold text-slate-700 text-[11px]">
                            Instagram URL（任意）
                          </label>
                          <input
                            type="url"
                            placeholder="https://instagram.com/..."
                            value={newStageInstagram}
                            onChange={(e) => setNewStageInstagram(e.target.value)}
                            className="w-full p-2.5 bg-white rounded-xl font-medium mt-0.5"
                          />
                        </div>

                        <div>
                          <label className="font-bold text-slate-700 text-[11px]">
                            X（旧Twitter）URL（任意）
                          </label>
                          <input
                            type="url"
                            placeholder="https://x.com/..."
                            value={newStageTwitter}
                            onChange={(e) => setNewStageTwitter(e.target.value)}
                            className="w-full p-2.5 bg-white rounded-xl font-medium mt-0.5"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="font-bold text-slate-700 text-[11px]">
                            初期アナウンス・案内メッセージ（任意）
                          </label>
                          <input
                            placeholder="例: 開演5分前までにご着席ください"
                            value={newStageStatusMessage}
                            onChange={(e) => setNewStageStatusMessage(e.target.value)}
                            className="w-full p-2.5 bg-white rounded-xl font-medium mt-0.5"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setIsCreatingStageEvent(false)}
                          className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-lg cursor-pointer"
                        >
                          キャンセル
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-1.5 bg-theme hover:bg-theme-dark text-white text-xs font-black rounded-lg cursor-pointer shadow-xs"
                        >
                          公演を登録
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="space-y-3">
                    {timeline
                      .filter((ev) => {
                        if (currentUser.role === 'stage_staff') {
                          if (currentUser.assignedStageEventId) {
                            return ev.id === currentUser.assignedStageEventId;
                          }
                          return ev.performer === currentUser.displayName;
                        }
                        const matchDay = ev.day === stageOpsDayFilter;
                        const matchVenue =
                          stageOpsVenueFilter === 'all'
                            ? true
                            : normalizeStageVenue(ev.stageId, ev.stageLocation, settings).id ===
                              stageOpsVenueFilter;
                        return matchDay && matchVenue;
                      })
                      .map((ev) => {
                        const isInProgress = ev.status === 'in_progress';
                        const isEnded = ev.status === 'ended';
                        const isPreparing = !isInProgress && !isEnded;

                        return (
                          <div
                            key={ev.id}
                            id={`staff-stage-card-${ev.id}`}
                            className={`p-3.5 sm:p-4 rounded-2xl transition-all space-y-3 ${
                              isInProgress
                                ? 'bg-rose-50/90 shadow-md ring-2 ring-rose-400'
                                : isEnded
                                ? 'bg-slate-50 opacity-75'
                                : 'bg-white shadow-xs hover:shadow-md'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="px-2.5 py-1 bg-slate-800 text-white font-mono font-black text-xs rounded-lg">
                                  {ev.startTime} - {ev.endTime}
                                </span>
                                <span className="px-2 py-0.5 bg-slate-100 text-slate-700 font-bold text-[11px] rounded-md">
                                  {ev.stageLocation}
                                </span>
                                {isInProgress && (
                                  <span className="px-2.5 py-0.5 bg-red-600 text-white text-xs font-black rounded-full flex items-center gap-1.5 animate-pulse">
                                    <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                                    <span>進行中 (NOW)</span>
                                  </span>
                                )}
                                {isEnded && (
                                  <span className="px-2 py-0.5 bg-slate-200 text-slate-700 text-xs font-bold rounded-md">
                                    {decorEmoji('⚪', showEmoji)}終了
                                  </span>
                                )}
                                {isPreparing && (
                                  <span className="px-2 py-0.5 bg-theme-soft text-theme text-xs font-bold rounded-md">
                                    {decorEmoji('⏳', showEmoji)}準備中
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-1.5">
                                {(ev.delayMinutes || 0) > 0 ? (
                                  <span className="px-2.5 py-0.5 bg-amber-500 text-white font-black text-xs rounded-lg animate-bounce">
                                    {decorEmoji('⚠️', showEmoji)}+{ev.delayMinutes}分 遅延中
                                  </span>
                                ) : (
                                  <span className="text-[11px] text-slate-500 font-bold">
                                    定刻通り
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                              <div>
                                <div className="text-base font-black text-slate-900 flex items-center gap-2 flex-wrap">
                                  <span>{ev.performer}</span>
                                  <span className="text-sm font-bold text-slate-700">
                                    「{ev.title}」
                                  </span>
                                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-theme-soft text-theme">
                                    {ev.category}
                                  </span>
                                </div>
                                {ev.description && (
                                  <p className="text-xs text-slate-600 font-medium mt-1">
                                    {ev.description}
                                  </p>
                                )}
                                {ev.highlights && ev.highlights.length > 0 && (
                                  <div className="flex flex-wrap gap-1 mt-1.5">
                                    {ev.highlights.map((h, idx) => (
                                      <span
                                        key={idx}
                                        className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700"
                                      >
                                        {decorEmoji('🎵', showEmoji)}
                                        {h}
                                      </span>
                                    ))}
                                  </div>
                                )}
                                {ev.statusMessage && (
                                  <p className="text-[11px] font-bold text-theme bg-theme-soft px-2.5 py-0.5 rounded-md inline-block mt-1.5">
                                    {decorEmoji('📢', showEmoji)}アナウンス: {ev.statusMessage}
                                  </p>
                                )}
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                {(currentUser.role === 'admin' ||
                                  (currentUser.role === 'stage_staff' &&
                                    (currentUser.assignedStageEventId === ev.id ||
                                      currentUser.displayName === ev.performer))) && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      editingStageId === ev.id
                                        ? setEditingStageId(null)
                                        : handleStartEditStageDetail(ev)
                                    }
                                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                                      editingStageId === ev.id
                                        ? 'bg-slate-800 text-white'
                                        : 'bg-theme-soft hover:opacity-90 text-theme'
                                    }`}
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                    <span>
                                      {editingStageId === ev.id ? '編集を閉じる' : '公演詳細を編集'}
                                    </span>
                                  </button>
                                )}

                                {currentUser.role === 'admin' && (
                                  <div>
                                    {confirmingDeleteStageId === ev.id ? (
                                      <div className="flex items-center gap-1 bg-red-50 rounded p-1">
                                        <span className="text-[10px] text-red-700 font-bold">
                                          削除？
                                        </span>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            onDeleteStageEvent?.(ev.id);
                                            setConfirmingDeleteStageId(null);
                                            setStageSaveSuccess(`「${ev.title}」を削除しました`);
                                            setTimeout(() => setStageSaveSuccess(''), 2500);
                                          }}
                                          className="px-2 py-0.5 bg-red-600 hover:bg-red-700 text-white rounded text-[10px] font-black cursor-pointer"
                                        >
                                          はい
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setConfirmingDeleteStageId(null)}
                                          className="px-1.5 py-0.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded text-[10px] font-bold cursor-pointer"
                                        >
                                          ✕
                                        </button>
                                      </div>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => setConfirmingDeleteStageId(ev.id)}
                                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                                        title="公演を削除"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>

                            {editingStageId === ev.id && (
                              <div className="p-3.5 bg-slate-50 rounded-xl space-y-2.5 text-xs animate-in fade-in">
                                <div className="font-black text-slate-900 flex items-center gap-1.5">
                                  <Edit3 className="w-3.5 h-3.5 text-theme" />
                                  <span>公演詳細情報の編集（タイムテーブルに即時反映）</span>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  <div>
                                    <label className="font-bold text-slate-700 text-[11px]">
                                      演目・タイトル
                                    </label>
                                    <input
                                      value={editStageTitle}
                                      onChange={(e) => setEditStageTitle(e.target.value)}
                                      className="w-full p-2 bg-white rounded-lg font-bold mt-0.5"
                                    />
                                  </div>
                                  <div>
                                    <label className="font-bold text-slate-700 text-[11px]">
                                      出演団体名
                                    </label>
                                    <input
                                      value={editStagePerformer}
                                      onChange={(e) => setEditStagePerformer(e.target.value)}
                                      className="w-full p-2 bg-white rounded-lg font-bold mt-0.5"
                                    />
                                  </div>

                                  <div>
                                    <label className="font-bold text-slate-700 text-[11px]">
                                      日程・会場
                                    </label>
                                    <div className="grid grid-cols-2 gap-1.5 mt-0.5">
                                      <select
                                        value={editStageDay}
                                        onChange={(e) =>
                                          setEditStageDay(Number(e.target.value) as 1 | 2)
                                        }
                                        disabled={currentUser.role !== 'admin'}
                                        className="p-2 bg-white rounded-lg font-bold disabled:bg-slate-100"
                                      >
                                        <option value={1}>1日目</option>
                                        <option value={2}>2日目</option>
                                      </select>
                                      <select
                                        value={editStageVenueId === 'hall' ? 'hall' : 'gym1'}
                                        onChange={(e) =>
                                          setEditStageVenueId(e.target.value as 'gym1' | 'hall')
                                        }
                                        disabled={currentUser.role !== 'admin'}
                                        className="p-2 bg-white rounded-lg font-bold disabled:bg-slate-100"
                                      >
                                        <option value="gym1">
                                          {settings?.gymCustomName || '第1体育館'}
                                        </option>
                                        <option value="hall">
                                          {settings?.hallCustomName ||
                                            '1Fホール（ストリートパフォーマンス）'}
                                        </option>
                                      </select>
                                    </div>
                                  </div>

                                  <div>
                                    <label className="font-bold text-slate-700 text-[11px]">
                                      時間・ジャンル
                                    </label>
                                    <div className="flex items-center gap-1.5 mt-0.5">
                                      <input
                                        type="time"
                                        value={editStageStartTime}
                                        onChange={(e) => setEditStageStartTime(e.target.value)}
                                        disabled={currentUser.role !== 'admin'}
                                        className="p-2 bg-white rounded-lg font-mono font-bold disabled:bg-slate-100"
                                      />
                                      <span>〜</span>
                                      <input
                                        type="time"
                                        value={editStageEndTime}
                                        onChange={(e) => setEditStageEndTime(e.target.value)}
                                        disabled={currentUser.role !== 'admin'}
                                        className="p-2 bg-white rounded-lg font-mono font-bold disabled:bg-slate-100"
                                      />
                                      <select
                                        value={editStageCategory}
                                        onChange={(e) => setEditStageCategory(e.target.value)}
                                        className="flex-1 p-2 bg-white rounded-lg font-bold"
                                      >
                                        <option value="バンド">バンド</option>
                                        <option value="吹奏楽">吹奏楽</option>
                                        <option value="合唱">合唱</option>
                                        <option value="ダンス">ダンス</option>
                                        <option value="演劇">演劇</option>
                                        <option value="アート">アート</option>
                                        <option value="その他">その他</option>
                                      </select>
                                    </div>
                                  </div>

                                  <div className="sm:col-span-2">
                                    <label className="font-bold text-slate-700 text-[11px]">
                                      公演紹介文（PRメッセージ）
                                    </label>
                                    <textarea
                                      rows={2}
                                      value={editStageDesc}
                                      onChange={(e) => setEditStageDesc(e.target.value)}
                                      className="w-full p-2 bg-white rounded-lg font-medium mt-0.5"
                                    />
                                  </div>

                                  <div className="sm:col-span-2">
                                    <label className="font-bold text-slate-700 text-[11px]">
                                      演奏曲目・見どころタグ（カンマ「,」区切りで複数入力）
                                    </label>
                                    <input
                                      value={editStageHighlights}
                                      onChange={(e) => setEditStageHighlights(e.target.value)}
                                      placeholder="例: 宝島, 学園天国, アンコールあり"
                                      className="w-full p-2 bg-white rounded-lg font-bold mt-0.5"
                                    />
                                  </div>

                                  <div>
                                    <label className="font-bold text-slate-700 text-[11px]">
                                      Instagram URL（任意）
                                    </label>
                                    <input
                                      type="url"
                                      value={editStageInstagram}
                                      onChange={(e) => setEditStageInstagram(e.target.value)}
                                      placeholder="https://instagram.com/..."
                                      className="w-full p-2 bg-white rounded-lg font-medium mt-0.5"
                                    />
                                  </div>

                                  <div>
                                    <label className="font-bold text-slate-700 text-[11px]">
                                      X（旧Twitter）URL（任意）
                                    </label>
                                    <input
                                      type="url"
                                      value={editStageTwitter}
                                      onChange={(e) => setEditStageTwitter(e.target.value)}
                                      placeholder="https://x.com/..."
                                      className="w-full p-2 bg-white rounded-lg font-medium mt-0.5"
                                    />
                                  </div>
                                </div>
                                <div className="flex justify-end gap-2 pt-1">
                                  <button
                                    type="button"
                                    onClick={() => setEditingStageId(null)}
                                    className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-lg cursor-pointer"
                                  >
                                    キャンセル
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleSaveStageDetail(ev.id)}
                                    className="px-4 py-1.5 bg-theme hover:bg-theme-dark text-white font-black rounded-lg cursor-pointer shadow-xs"
                                  >
                                    詳細情報を保存
                                  </button>
                                </div>
                              </div>
                            )}

                            {currentUser.role === 'admin' ? (
                              <div className="pt-2 space-y-2.5">
                                <div className="grid grid-cols-2 gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleQuickStartStage(ev)}
                                    className={`py-2 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                                      ev.status === 'in_progress'
                                        ? 'bg-emerald-600 text-white shadow-xs'
                                        : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800'
                                    }`}
                                  >
                                    <Play className="w-3.5 h-3.5 fill-current" />
                                    <span>
                                      {ev.status === 'in_progress'
                                        ? '公演中 (開始時刻を更新)'
                                        : '公演開始 (今すぐ開始)'}
                                    </span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleQuickEndStage(ev)}
                                    className={`py-2 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                                      ev.status === 'ended'
                                        ? 'bg-slate-700 text-white'
                                        : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                                    }`}
                                  >
                                    <Square className="w-3.5 h-3.5 fill-current" />
                                    <span>{ev.status === 'ended' ? '終了済み' : '公演終了'}</span>
                                  </button>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                                  <div className="flex items-center gap-1 bg-slate-100 rounded-xl p-1">
                                    <span className="text-[11px] font-bold text-slate-600 px-1.5">
                                      遅延:
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleQuickAdjustDelay(ev, -5)}
                                      className="px-2 py-1 bg-white hover:bg-slate-50 rounded-lg text-[11px] font-black text-slate-700 cursor-pointer"
                                    >
                                      -5分
                                    </button>
                                    <span
                                      className={`px-2 py-0.5 text-xs font-black min-w-[44px] text-center ${
                                        (ev.delayMinutes || 0) > 0
                                          ? 'text-amber-700'
                                          : 'text-slate-600'
                                      }`}
                                    >
                                      {(ev.delayMinutes || 0) > 0 ? `+${ev.delayMinutes}分` : '0分'}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleQuickAdjustDelay(ev, 5)}
                                      className="px-2 py-1 bg-amber-100 hover:bg-amber-200 rounded-lg text-[11px] font-black text-amber-800 cursor-pointer"
                                    >
                                      +5分
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleQuickAdjustDelay(ev, 10)}
                                      className="px-2 py-1 bg-amber-200 hover:bg-amber-300 rounded-lg text-[11px] font-black text-amber-950 cursor-pointer"
                                    >
                                      +10分
                                    </button>
                                  </div>

                                  <div className="flex items-center gap-1.5">
                                    <select
                                      value={ev.status || 'preparing'}
                                      onChange={(e) => {
                                        const nextStatus = e.target.value as StageStatus;
                                        onUpdateStageEvent?.(ev.id, { status: nextStatus });
                                        setStageSaveSuccess(
                                          `「${ev.title}」のステータスを更新しました`
                                        );
                                        setTimeout(() => setStageSaveSuccess(''), 2000);
                                      }}
                                      className="p-1.5 bg-slate-100 rounded-lg text-xs font-bold text-slate-800 cursor-pointer"
                                    >
                                      <option value="preparing">
                                        {decorEmoji('⏳', showEmoji)}準備中
                                      </option>
                                      <option value="in_progress">
                                        {decorEmoji('🔴', showEmoji)}進行中 (NOW)
                                      </option>
                                      <option value="ended">
                                        {decorEmoji('⚪', showEmoji)}終了
                                      </option>
                                    </select>
                                  </div>
                                </div>

                                <div className="flex items-center gap-1.5 pt-1">
                                  <input
                                    type="text"
                                    value={stageMessageDrafts[ev.id] ?? ev.statusMessage ?? ''}
                                    onChange={(e) => {
                                      const nextVal = e.target.value;
                                      setStageMessageDrafts((prev) => ({
                                        ...prev,
                                        [ev.id]: nextVal
                                      }));
                                    }}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') {
                                        e.preventDefault();
                                        commitStageMessage(ev);
                                      }
                                    }}
                                    placeholder="進行・遅延メッセージを入力（例: 機材転換のため5分押しています）"
                                    className="flex-1 p-2 bg-slate-100/80 rounded-lg text-xs font-bold text-slate-800 focus:bg-white focus:ring-1 focus:ring-theme focus:outline-hidden"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => commitStageMessage(ev)}
                                    className="px-3 py-2 bg-theme hover:bg-theme-dark text-white rounded-lg text-xs font-black cursor-pointer shrink-0"
                                  >
                                    反映
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="pt-1 flex items-center justify-between text-[11px] text-slate-500 font-medium">
                                <span>
                                  ※進行状況（開始・終了・遅延）の操作は運営委員会が管理しています
                                </span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                  </div>
                </div>
              );
            })()
);
