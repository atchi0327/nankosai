import React from 'react';
import { CheckCircle2, Plus, Trash2, ArrowUp, ArrowDown, Edit3 } from 'lucide-react';
import { decorEmoji } from '../../../utils/themeColors';
import { LEGACY_GREETING_ICON_MAP, GREETING_ICON_OPTIONS, resolveGreetingIconKey, renderGreetingIcon } from './shared';

interface GuideSettingsTabProps {
  showEmoji: boolean;
  setEditableGuide: any;
  editableGuide: any;
  settingsSuccess: any;
  onUpdateSettings: any;
  setSettingsSuccess: any;
  isAddingGreeting: any;
  editingGreetingId: any;
  setIsAddingGreeting: any;
  setEditingGreetingId: any;
  setNewGreetingTitle: any;
  setNewGreetingRole: any;
  setNewGreetingName: any;
  setNewGreetingIcon: any;
  setNewGreetingMessage: any;
  setConfirmingDeleteGreetingId: any;
  greetingFormRef: any;
  newGreetingMessage: any;
  settings: any;
  newGreetingTitle: any;
  newGreetingRole: any;
  newGreetingName: any;
  newGreetingIcon: any;
  confirmingDeleteGreetingId: any;
}

export const GuideSettingsTab: React.FC<GuideSettingsTabProps> = ({
  showEmoji,
  setEditableGuide,
  editableGuide,
  settingsSuccess,
  onUpdateSettings,
  setSettingsSuccess,
  isAddingGreeting,
  editingGreetingId,
  setIsAddingGreeting,
  setEditingGreetingId,
  setNewGreetingTitle,
  setNewGreetingRole,
  setNewGreetingName,
  setNewGreetingIcon,
  setNewGreetingMessage,
  setConfirmingDeleteGreetingId,
  greetingFormRef,
  newGreetingMessage,
  settings,
  newGreetingTitle,
  newGreetingRole,
  newGreetingName,
  newGreetingIcon,
  confirmingDeleteGreetingId
}) => (
  <div className="space-y-5">
                  {/* Official Rules & Guidelines Dynamic Editor */}
                  <div className="p-4 bg-slate-50 rounded-2xl space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-black text-slate-800">
                        {decorEmoji('📋 ', showEmoji)}
                        観覧時の注意・飲食・ゴミ・避難ルールの内容編集（ホーム＆ブース一覧に即時反映）
                      </h4>
                    </div>
          
                    {(['stageRules', 'foodRules', 'wasteRules'] as const).map((sectionKey) => {
                      const sectionLabel =
                        sectionKey === 'stageRules'
                          ? `${decorEmoji('🎭 ', showEmoji)}ステージ発表を観覧する際の注意点`
                          : sectionKey === 'foodRules'
                          ? `${decorEmoji('🍔 ', showEmoji)}ブース・飲食ルール`
                          : `${decorEmoji('🌱 ', showEmoji)}ゴミ分別・エコステーション`;
          
                      return (
                        <div key={sectionKey} className="p-3.5 bg-white rounded-xl space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-black text-slate-700">{sectionLabel}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setEditableGuide((prev) => ({
                                  ...prev,
                                  [sectionKey]: [...prev[sectionKey], { title: '新しい項目', desc: '' }]
                                }))
                              }
                              className="px-2.5 py-1 bg-slate-800 text-white rounded-lg text-[11px] font-bold cursor-pointer"
                            >
                              + 項目を追加
                            </button>
                          </div>
          
                          {editableGuide[sectionKey].map((item, idx) => (
                            <div key={idx} className="p-2.5 bg-slate-50 rounded-lg space-y-1.5">
                              <div className="flex items-center gap-2">
                                <input
                                  value={item.title}
                                  onChange={(e) => {
                                    const next = [...editableGuide[sectionKey]];
                                    next[idx] = { ...next[idx], title: e.target.value };
                                    setEditableGuide((prev) => ({ ...prev, [sectionKey]: next }));
                                  }}
                                  placeholder="見出し"
                                  className="flex-1 px-2.5 py-1.5 bg-white rounded-lg text-xs font-bold"
                                />
                                  {[-1, 1].map((step) => (
                                  <button
                                    key={step}
                                    type="button"
                                    disabled={idx + step < 0 || idx + step >= editableGuide[sectionKey].length}
                                    onClick={() => {
                                      const next = [...editableGuide[sectionKey]];
                                      [next[idx], next[idx + step]] = [next[idx + step], next[idx]];
                                      setEditableGuide((prev) => ({ ...prev, [sectionKey]: next }));
                                    }}
                                    aria-label={step < 0 ? '上へ移動' : '下へ移動'}
                                    className="px-2.5 py-1 bg-white border border-slate-200 rounded text-xs font-bold disabled:opacity-30 cursor-pointer"
                                  >
                                    {step < 0 ? '↑' : '↓'}
                                  </button>
                                ))}
                                <button
                                  type="button"
                                  onClick={() => {
                                    const next = editableGuide[sectionKey].filter((_, i) => i !== idx);
                                    setEditableGuide((prev) => ({ ...prev, [sectionKey]: next }));
                                  }}
                                  className="px-2 py-1 text-red-600 hover:bg-red-50 rounded text-xs font-bold cursor-pointer"
                                >
                                  削除
                                </button>
                              </div>
                              <textarea
                                rows={2}
                                value={item.desc}
                                onChange={(e) => {
                                  const next = [...editableGuide[sectionKey]];
                                  next[idx] = { ...next[idx], desc: e.target.value };
                                  setEditableGuide((prev) => ({ ...prev, [sectionKey]: next }));
                                }}
                                placeholder="説明文"
                                className="w-full px-2.5 py-1.5 bg-white rounded-lg text-xs"
                              />
                            </div>
                          ))}
                        </div>
                      );
                    })}
          
                    {/* Evacuation Guide Editor */}
                    <div className="p-3.5 bg-red-50/70 rounded-xl space-y-2.5">
                      <div className="text-xs font-black text-red-800">
                        {decorEmoji('🚨 ', showEmoji)}避難要領・指定避難場所
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          value={editableGuide.evacuationGuide.title}
                          onChange={(e) =>
                            setEditableGuide((prev) => ({
                              ...prev,
                              evacuationGuide: { ...prev.evacuationGuide, title: e.target.value }
                            }))
                          }
                          placeholder="タイトル"
                          className="px-2.5 py-1.5 bg-white rounded-lg text-xs font-bold"
                        />
                        <input
                          value={editableGuide.evacuationGuide.assemblyPoint}
                          onChange={(e) =>
                            setEditableGuide((prev) => ({
                              ...prev,
                              evacuationGuide: {
                                ...prev.evacuationGuide,
                                assemblyPoint: e.target.value
                              }
                            }))
                          }
                          placeholder="指定避難場所（例: 陸上グラウンド）"
                          className="px-2.5 py-1.5 bg-white rounded-lg text-xs font-bold"
                        />
                      </div>
                      <textarea
                        rows={4}
                        value={editableGuide.evacuationGuide.instructions.join('\n')}
                        onChange={(e) =>
                          setEditableGuide((prev) => ({
                            ...prev,
                            evacuationGuide: {
                              ...prev.evacuationGuide,
                              instructions: e.target.value.split('\n')
                            }
                          }))
                        }
                        placeholder="1行につき1項目で入力してください"
                        className="w-full px-2.5 py-1.5 bg-white rounded-lg text-xs leading-relaxed"
                      />
                    </div>
          
                    {/* ルール編集エリア直下の保存ボタン */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2">
                      {settingsSuccess ? (
                        <span className="text-xs font-black text-emerald-700 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>{settingsSuccess}</span>
                        </span>
                      ) : (
                        <span className="text-[11px] font-bold text-slate-500">
                          ※編集後はこのボタンからそのまま保存できます
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          if (!onUpdateSettings) return;
                          const sanitizedGuide = {
                            ...editableGuide,
                            evacuationGuide: {
                              ...editableGuide.evacuationGuide,
                              instructions: editableGuide.evacuationGuide.instructions
                                .map((line) => line.trim())
                                .filter(Boolean)
                            }
                          };
                          onUpdateSettings({ officialGuide: sanitizedGuide });
                          setSettingsSuccess('観覧マナー・飲食・ゴミ・避難ルールを保存しました！');
                          setTimeout(() => setSettingsSuccess(''), 3000);
                        }}
                        className="px-6 py-2.5 bg-theme hover:bg-theme-dark text-white text-xs sm:text-sm font-black rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer self-end sm:self-auto shrink-0"
                      >
                        ルール・観覧マナーを保存
                      </button>
                    </div>
                  </div>
          
                  {/* 3. Greetings */}
                  <div className="p-4 bg-slate-50 rounded-2xl space-y-3">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="font-black text-slate-800 text-xs sm:text-sm flex items-center gap-1.5">
                        <Edit3 className="w-4 h-4 text-theme" />
                        <span>ご挨拶・各部署からのメッセージ管理</span>
                      </div>
                      {onUpdateSettings && (
                        <button
                          type="button"
                          onClick={() => {
                            if (isAddingGreeting && editingGreetingId === null) {
                              setIsAddingGreeting(false);
                              return;
                            }
                            setEditingGreetingId(null);
                            setNewGreetingTitle('');
                            setNewGreetingRole('');
                            setNewGreetingName('');
                            setNewGreetingIcon('auto');
                            setNewGreetingMessage('');
                            setConfirmingDeleteGreetingId(null);
                            setIsAddingGreeting(true);
                            setTimeout(() => {
                              greetingFormRef.current?.scrollIntoView({
                                behavior: 'smooth',
                                block: 'nearest'
                              });
                            }, 0);
                          }}
                          className="px-2.5 py-1 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg font-bold text-xs flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>メッセージを追加</span>
                        </button>
                      )}
                    </div>
          
                    {isAddingGreeting && (
                      <form
                        ref={greetingFormRef}
                        onSubmit={(e) => {
                          e.preventDefault();
                          const messageText = newGreetingMessage.trim();
                          if (!messageText || !onUpdateSettings || !settings) return;
          
                          const titleText = newGreetingTitle.trim();
                          const roleText = newGreetingRole.trim();
                          const nameText = newGreetingName.trim();
                          const currentList = settings.greetings || [];
          
                          // 'auto' はそのまま保存し、見出し・役職の変更時にアイコンも追従させる
                          const savedIcon = newGreetingIcon || 'auto';
          
                          if (editingGreetingId !== null) {
                            onUpdateSettings({
                              greetings: currentList.map((existing) =>
                                existing.id === editingGreetingId
                                  ? ({
                                      ...existing,
                                      title: titleText,
                                      roleTitle: roleText,
                                      authorRole: roleText,
                                      authorName: nameText,
                                      avatarIcon: savedIcon,
                                      message: messageText
                                    } as any)
                                  : existing
                              )
                            });
                          } else {
                            const newGreeting: any = {
                              id: `greeting-${Date.now()}`,
                              title: titleText,
                              roleTitle: roleText,
                              authorRole: roleText,
                              authorName: nameText,
                              avatarIcon: savedIcon,
                              message: messageText
                            };
                            onUpdateSettings({
                              greetings: [...currentList, newGreeting]
                            });
                          }
          
                          setIsAddingGreeting(false);
                          setEditingGreetingId(null);
                          setNewGreetingTitle('');
                          setNewGreetingRole('');
                          setNewGreetingName('');
                          setNewGreetingIcon('auto');
                          setNewGreetingMessage('');
                        }}
                        className="p-3.5 bg-white rounded-xl border border-slate-200/80 space-y-3 animate-in fade-in"
                      >
                        <div className="text-xs font-black text-slate-700">
                          {editingGreetingId !== null ? 'メッセージを編集' : '新規メッセージを追加'}
                        </div>
          
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label className="block text-[11px] font-bold text-slate-600 mb-1">
                              見出し・部署名（任意）
                            </label>
                            <input
                              placeholder="例：環境保全部より / 開催にあたって"
                              value={newGreetingTitle}
                              onChange={(e) => setNewGreetingTitle(e.target.value)}
                              className="w-full p-2 bg-slate-100 rounded-lg font-bold text-xs text-slate-800"
                            />
                          </div>
          
                          <div>
                            <label className="block text-[11px] font-bold text-slate-600 mb-1">
                              アイコン
                            </label>
                            <div className="flex items-center gap-2">
                              <span className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200/80 text-slate-700 flex items-center justify-center shrink-0">
                                {(() => {
                                  const previewKey = resolveGreetingIconKey(
                                    newGreetingIcon,
                                    newGreetingTitle,
                                    newGreetingRole,
                                    newGreetingName
                                  );
                                  return previewKey === 'none' ? (
                                    <span className="text-[10px] font-bold text-slate-400">無</span>
                                  ) : (
                                    renderGreetingIcon(previewKey, 'w-4 h-4')
                                  );
                                })()}
                              </span>
                              <select
                                value={newGreetingIcon}
                                onChange={(e) => setNewGreetingIcon(e.target.value)}
                                className="flex-1 min-w-0 p-2 bg-slate-100 rounded-lg font-bold text-xs text-slate-800"
                              >
                                {GREETING_ICON_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
          
                          <div>
                            <label className="block text-[11px] font-bold text-slate-600 mb-1">
                              役職・所属補足（任意）
                            </label>
                            <input
                              placeholder="空欄OK（例：校長 / 実行委員長）"
                              value={newGreetingRole}
                              onChange={(e) => setNewGreetingRole(e.target.value)}
                              className="w-full p-2 bg-slate-100 rounded-lg font-bold text-xs text-slate-800"
                            />
                          </div>
          
                          <div>
                            <label className="block text-[11px] font-bold text-slate-600 mb-1">
                              氏名（任意）
                            </label>
                            <input
                              placeholder="空欄OK（例：南高 太郎）"
                              value={newGreetingName}
                              onChange={(e) => setNewGreetingName(e.target.value)}
                              className="w-full p-2 bg-slate-100 rounded-lg font-bold text-xs text-slate-800"
                            />
                          </div>
                        </div>
          
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            メッセージ本文（必須）
                          </label>
                          <textarea
                            required
                            placeholder="メッセージ本文を入力（改行も反映されます）"
                            value={newGreetingMessage}
                            onChange={(e) => setNewGreetingMessage(e.target.value)}
                            rows={3}
                            className="w-full p-2 bg-slate-100 rounded-lg font-medium text-xs text-slate-800"
                          />
                        </div>
          
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setIsAddingGreeting(false);
                              setEditingGreetingId(null);
                              setNewGreetingTitle('');
                              setNewGreetingRole('');
                              setNewGreetingName('');
                              setNewGreetingIcon('auto');
                              setNewGreetingMessage('');
                            }}
                            className="px-3 py-1.5 bg-slate-200 text-slate-600 rounded-lg text-xs font-bold cursor-pointer"
                          >
                            キャンセル
                          </button>
                          <button
                            type="submit"
                            className="px-4 py-1.5 bg-theme text-white font-bold rounded-lg text-xs cursor-pointer"
                          >
                            {editingGreetingId !== null ? '変更を保存する' : '追加する'}
                          </button>
                        </div>
                      </form>
                    )}
          
                    <div className="space-y-2">
                      {(settings?.greetings || []).length === 0 ? (
                        <div className="p-4 text-center bg-white rounded-xl border border-slate-200/70 text-[11px] font-bold text-slate-400">
                          まだメッセージがありません。「メッセージを追加」から作成してください。
                        </div>
                      ) : (
                        (settings?.greetings || []).map((g, index, arr) => {
                          const item = g as any;
                          const titleText = (item.title || '').trim();
                          const roleText = (item.roleTitle || item.authorRole || '').trim();
                          const authorName = (item.authorName || '').trim();
                          const authorLabel = [roleText, authorName].filter(Boolean).join(' ');
          
                          const iconKey = resolveGreetingIconKey(
                            item.avatarIcon,
                            titleText,
                            roleText,
                            authorName
                          );
                          const iconNode = renderGreetingIcon(iconKey, 'w-4 h-4');
                          const isEditingThis = editingGreetingId === g.id;
          
                          const moveGreeting = (direction: -1 | 1) => {
                            if (!onUpdateSettings) return;
                            const targetIndex = index + direction;
                            if (targetIndex < 0 || targetIndex >= arr.length) return;
                            const copied = [...arr];
                            const [moved] = copied.splice(index, 1);
                            copied.splice(targetIndex, 0, moved);
                            onUpdateSettings({ greetings: copied });
                          };
          
                          const startEditGreeting = () => {
                            const rawIcon = item.avatarIcon || 'auto';
                            const mappedIcon = LEGACY_GREETING_ICON_MAP[rawIcon] || rawIcon;
                            const safeIcon = GREETING_ICON_OPTIONS.some(
                              (opt) => opt.value === mappedIcon
                            )
                              ? mappedIcon
                              : 'auto';
          
                            setEditingGreetingId(g.id);
                            setNewGreetingTitle(titleText);
                            setNewGreetingRole(roleText);
                            setNewGreetingName(authorName);
                            setNewGreetingIcon(safeIcon);
                            setNewGreetingMessage(g.message || '');
                            setConfirmingDeleteGreetingId(null);
                            setIsAddingGreeting(true);
                            setTimeout(() => {
                              greetingFormRef.current?.scrollIntoView({
                                behavior: 'smooth',
                                block: 'nearest'
                              });
                            }, 0);
                          };
          
                          return (
                            <div
                              key={g.id}
                              className={`p-3 rounded-xl border flex items-start justify-between gap-3 transition-colors ${
                                isEditingThis
                                  ? 'bg-amber-50/50 border-amber-400 ring-1 ring-amber-300'
                                  : 'bg-white border-slate-200/70'
                              }`}
                            >
                              <div className="min-w-0 flex items-start gap-2.5 flex-1">
                                {iconNode && (
                                  <span className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                                    {iconNode}
                                  </span>
                                )}
                                <div className="min-w-0 flex-1 space-y-1">
                                  {(titleText || authorLabel) && (
                                    <div className="font-black text-slate-800 text-xs flex items-center gap-2 flex-wrap">
                                      <span>{titleText || authorLabel}</span>
                                      {titleText && authorLabel && (
                                        <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-bold">
                                          {authorLabel}
                                        </span>
                                      )}
                                    </div>
                                  )}
                                  <p className="text-[11px] text-slate-600 font-medium line-clamp-2 whitespace-pre-wrap">
                                    {g.message}
                                  </p>
                                </div>
                              </div>
          
                              {onUpdateSettings && (
                                <div className="shrink-0 flex items-center gap-1">
                                  {confirmingDeleteGreetingId === g.id ? (
                                    <div className="flex items-center gap-1 bg-red-50 rounded p-1">
                                      <span className="text-[10px] text-red-700 font-bold">削除？</span>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          onUpdateSettings({
                                            greetings: arr.filter((x) => x.id !== g.id)
                                          });
                                          setConfirmingDeleteGreetingId(null);
                                          if (editingGreetingId === g.id) {
                                            setEditingGreetingId(null);
                                            setIsAddingGreeting(false);
                                            setNewGreetingTitle('');
                                            setNewGreetingRole('');
                                            setNewGreetingName('');
                                            setNewGreetingIcon('auto');
                                            setNewGreetingMessage('');
                                          }
                                        }}
                                        className="px-2 py-0.5 bg-red-600 hover:bg-red-700 text-white rounded text-[10px] font-black cursor-pointer"
                                      >
                                        はい
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmingDeleteGreetingId(null)}
                                        className="px-1.5 py-0.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded text-[10px] font-bold cursor-pointer"
                                      >
                                        ✕
                                      </button>
                                    </div>
                                  ) : (
                                    <>
                                      <button
                                        type="button"
                                        disabled={index === 0}
                                        onClick={() => moveGreeting(-1)}
                                        className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded disabled:opacity-30 cursor-pointer"
                                        title="上へ移動"
                                      >
                                        <ArrowUp className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        disabled={index === arr.length - 1}
                                        onClick={() => moveGreeting(1)}
                                        className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded disabled:opacity-30 cursor-pointer"
                                        title="下へ移動"
                                      >
                                        <ArrowDown className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={startEditGreeting}
                                        className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded cursor-pointer"
                                        title="メッセージを編集"
                                      >
                                        <Edit3 className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmingDeleteGreetingId(g.id)}
                                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded cursor-pointer"
                                        title="メッセージを削除"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
);
