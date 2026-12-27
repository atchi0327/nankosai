import React from 'react';
import { Announcement } from '../../../types';
import { Megaphone, CheckCircle2, Trash2, Edit3 } from 'lucide-react';
import { decorEmoji } from '../../../utils/themeColors';

interface EmergencyTabProps {
  annFormRef: any;
  handleSubmitEmergency: (e: React.FormEvent) => void;
  editingAnnId: any;
  annSuccess: any;
  annTitle: any;
  setAnnTitle: any;
  annContent: any;
  setAnnContent: any;
  annUrgency: any;
  setAnnUrgency: any;
  showEmoji: boolean;
  annCategory: any;
  setAnnCategory: any;
  resetAnnouncementForm: () => void;
  announcements: any[];
  onUpdateAnnouncement: any;
  handleStartEditAnnouncement: (ann: Announcement) => void;
  onDeleteAnnouncement: any;
}

export const EmergencyTab: React.FC<EmergencyTabProps> = ({
  annFormRef,
  handleSubmitEmergency,
  editingAnnId,
  annSuccess,
  annTitle,
  setAnnTitle,
  annContent,
  setAnnContent,
  annUrgency,
  setAnnUrgency,
  showEmoji,
  annCategory,
  setAnnCategory,
  resetAnnouncementForm,
  announcements,
  onUpdateAnnouncement,
  handleStartEditAnnouncement,
  onDeleteAnnouncement
}) => (
  <div className="space-y-4 text-xs">
              <form
                ref={annFormRef}
                onSubmit={handleSubmitEmergency}
                className={`space-y-3 p-4 rounded-2xl transition-colors ${
                  editingAnnId !== null
                    ? 'bg-amber-50/90 ring-1 ring-amber-300'
                    : 'bg-red-50/80'
                }`}
              >
                <div
                  className={`font-black text-xs sm:text-sm flex items-center justify-between gap-2 ${
                    editingAnnId !== null ? 'text-amber-900' : 'text-red-900'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    {editingAnnId !== null ? (
                      <Edit3 className="w-4 h-4 text-amber-600" />
                    ) : (
                      <Megaphone className="w-4 h-4 text-red-600" />
                    )}
                    <span>
                      {editingAnnId !== null
                        ? 'アナウンス内容の編集'
                        : '全端末への緊急アナウンス発信'}
                    </span>
                  </div>
                  {editingAnnId !== null && (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-amber-200/80 text-amber-900 font-black">
                      編集中
                    </span>
                  )}
                </div>
                <p
                  className={`text-[11px] font-medium ${
                    editingAnnId !== null ? 'text-amber-800' : 'text-red-800'
                  }`}
                >
                  {editingAnnId !== null
                    ? '変更を保存すると、来場者画面の上部バナーおよび通知センターの内容が更新されます。'
                    : '発信すると、すべての来場者画面の上部バナーおよび通知センターに即時通知されます。'}
                </p>

                {annSuccess && (
                  <div className="p-2.5 bg-white rounded-xl font-black text-emerald-800 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>{annSuccess}</span>
                  </div>
                )}

                <div className="space-y-2">
                  <input
                    required
                    placeholder="アナウンス件名（例: 【注意】ステージ一時中断のお知らせ）"
                    value={annTitle}
                    onChange={(e) => setAnnTitle(e.target.value)}
                    className="w-full p-2.5 bg-white rounded-xl font-bold"
                  />
                  <textarea
                    required
                    rows={3}
                    placeholder="詳細内容（例: 雨天のためステージを体育館へ変更します）"
                    value={annContent}
                    onChange={(e) => setAnnContent(e.target.value)}
                    className="w-full p-2.5 bg-white rounded-xl font-medium"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={annUrgency}
                      onChange={(e) =>
                        setAnnUrgency(e.target.value as 'normal' | 'important' | 'emergency')
                      }
                      className="p-2.5 bg-white rounded-xl font-bold"
                    >
                      <option value="important">
                        {decorEmoji('⚠️ ', showEmoji)}重要なお知らせ
                      </option>
                      <option value="emergency">
                        {decorEmoji('🚨 ', showEmoji)}緊急避難・安全連絡
                      </option>
                      <option value="normal">
                        {decorEmoji('📢 ', showEmoji)}通常アナウンス
                      </option>
                    </select>
                    <select
                      value={annCategory}
                      onChange={(e) =>
                        setAnnCategory(
                          e.target.value as
                            | 'safety'
                            | 'schedule_change'
                            | 'lost_item'
                            | 'general'
                        )
                      }
                      className="p-2.5 bg-white rounded-xl font-bold"
                    >
                      <option value="safety">安全・天候・避難</option>
                      <option value="schedule_change">ステージ日程変更</option>
                      <option value="lost_item">呼び出し・迷子</option>
                      <option value="general">全般連絡</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  {editingAnnId !== null && (
                    <button
                      type="button"
                      onClick={resetAnnouncementForm}
                      className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 font-bold rounded-xl cursor-pointer transition-colors"
                    >
                      キャンセル
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={!annTitle.trim() || !annContent.trim()}
                    className={`px-6 py-2 text-white font-black rounded-xl shadow-xs transition-all disabled:opacity-50 cursor-pointer ${
                      editingAnnId !== null
                        ? 'bg-amber-600 hover:bg-amber-700'
                        : 'bg-red-600 hover:bg-red-700'
                    }`}
                  >
                    {editingAnnId !== null ? '変更を保存' : 'アナウンスを発信'}
                  </button>
                </div>
              </form>

              <div className="space-y-2 pt-2">
                <h4 className="font-black text-slate-800">
                  発信済みお知らせ・緊急通知の編集・削除管理（{announcements.length}件）
                </h4>
                <div className="space-y-1.5">
                  {announcements.map((ann) => {
                    const isEditingThis = editingAnnId === ann.id;
                    return (
                      <div
                        key={ann.id}
                        className={`p-3 rounded-xl flex items-start justify-between gap-3 transition-colors ${
                          isEditingThis
                            ? 'bg-amber-50/70 ring-1 ring-amber-400'
                            : 'bg-slate-50'
                        }`}
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`text-[10px] font-black px-2 py-0.5 rounded ${
                                ann.urgency === 'emergency'
                                  ? 'bg-red-600 text-white'
                                  : ann.urgency === 'important'
                                  ? 'bg-amber-500 text-white'
                                  : 'bg-slate-200 text-slate-700'
                              }`}
                            >
                              {ann.urgency === 'emergency'
                                ? '緊急'
                                : ann.urgency === 'important'
                                ? '重要'
                                : '通常'}
                            </span>
                            <span className="font-black text-slate-900">{ann.title}</span>
                            <span className="text-[10px] text-slate-400 font-medium">
                              {ann.timestamp}
                            </span>
                          </div>
                          <p className="text-slate-600 text-[11px] font-medium line-clamp-2">
                            {ann.content}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {onUpdateAnnouncement && (
                            <button
                              type="button"
                              onClick={() => handleStartEditAnnouncement(ann)}
                              className="p-1.5 text-slate-400 hover:text-slate-800 hover:bg-white rounded-lg cursor-pointer"
                              title="お知らせを編集"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                          )}
                          {onDeleteAnnouncement && (
                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm(`お知らせ「${ann.title}」を削除しますか？`)) {
                                  if (editingAnnId === ann.id) {
                                    resetAnnouncementForm();
                                  }
                                  onDeleteAnnouncement(ann.id);
                                }
                              }}
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                              title="お知らせを削除"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
);
