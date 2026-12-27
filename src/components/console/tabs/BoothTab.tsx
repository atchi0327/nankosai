import React from 'react';
import { resolveAutoPinFromLocation } from '../../CampusFloorBlueprint';
import { Booth, CongestionLevel, BoothCategory, isCongestionHidden } from '../../../types';
import { CheckCircle2, Plus, Trash2, Upload, Store, Utensils, Image as ImageIcon, Award, Check, Ban, ToggleLeft, ToggleRight, Link2 } from 'lucide-react';
import { decorEmoji } from '../../../utils/themeColors';

interface BoothTabProps {
  boothSaveSuccess: any;
  currentUser: any;
  isDirectBoothEdit: boolean;
  setIsCreatingBooth: any;
  setIsAddingNewBoothMenu: any;
  resetMenuDraft: () => void;
  currentBooth: any;
  setSelectedBoothId: any;
  booths: any;
  currentBoothBan: { key: string; bannedUntil: any; };
  onToggleBanAuthor: any;
  isCreatingBooth: any;
  handleCreateBooth: (e: React.FormEvent) => void;
  newBoothCategory: any;
  setNewBoothCategory: any;
  setNewBoothOrg: any;
  newBoothStatusMessage: any;
  setNewBoothStatusMessage: any;
  showEmoji: boolean;
  isCreatingVending: boolean;
  newBoothName: any;
  setNewBoothName: any;
  newBoothOrg: any;
  newBoothLocation: any;
  setNewBoothLocation: any;
  setNewBoothFloor: any;
  setNewBoothPinCoords: any;
  setNewBoothCongestion: any;
  newBoothCongestion: any;
  newBoothDesc: any;
  setNewBoothDesc: any;
  newBoothHighlights: any;
  setNewBoothHighlights: any;
  renderPinPickerMap: (floor: number, onChangeFloor: (f: number) => void, coords: { x: number; y: number; }, onChangeCoords: (c: { x: number; y: number; }) => void, locationHint?: string) => any;
  newBoothFloor: any;
  newBoothPinCoords: any;
  newBoothLogoUrl: any;
  newFileInputRef: any;
  handleNewBoothLogoUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
  handlePasteNewBoothLogo: () => Promise<void>;
  setNewBoothLogoUrl: any;
  newBoothInstagramUrl: any;
  setNewBoothInstagramUrl: any;
  newBoothTwitterUrl: any;
  setNewBoothTwitterUrl: any;
  newBoothWebsiteUrl: any;
  setNewBoothWebsiteUrl: any;
  setNewBoothHasStamp: any;
  newBoothHasStamp: any;
  isAddingNewBoothMenu: any;
  newMenuName: any;
  setNewMenuName: any;
  newMenuPrice: any;
  setNewMenuPrice: any;
  newMenuDesc: any;
  setNewMenuDesc: any;
  newMenuAllergensText: any;
  setNewMenuAllergensText: any;
  handleAddNewBoothMenuItem: () => void;
  newBoothMenuItems: any;
  handleToggleNewBoothMenuSoldOut: (menuId: string) => void;
  handleDeleteNewBoothMenuItem: (menuId: string) => void;
  onCloseAllBooths: any;
  isEditingVending: boolean;
  setCongestion: any;
  setStatusMessage: any;
  setBoothSaveSuccess: any;
  editBoothCategory: any;
  setEditBoothCategory: any;
  setEditBoothOrg: any;
  editBoothName: any;
  setEditBoothName: any;
  editBoothOrg: any;
  editBoothLocation: any;
  setEditBoothLocation: any;
  setPinFloor: any;
  setPinCoords: any;
  onUpdateBooth: any;
  congestion: any;
  statusMessage: any;
  descriptionText: any;
  setDescriptionText: any;
  highlightsText: any;
  setHighlightsText: any;
  pinFloor: any;
  pinCoords: any;
  logoUrl: any;
  logoIcon: any;
  fileInputRef: any;
  handleLogoUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
  handlePasteLogo: () => Promise<void>;
  setLogoUrl: any;
  instagramUrl: any;
  setInstagramUrl: any;
  twitterUrl: any;
  setTwitterUrl: any;
  websiteUrl: any;
  setWebsiteUrl: any;
  hasStamp: any;
  setHasStamp: any;
  setIsAddingMenu: any;
  isAddingMenu: any;
  handleAddNewMenuItem: (e: React.FormEvent) => void;
  menuItems: any;
  editingMenuId: any;
  setEditingMenuId: any;
  setEditMenuName: any;
  setEditMenuPrice: any;
  setEditMenuDesc: any;
  setEditMenuAllergens: any;
  handleToggleSoldOut: (menuId: string) => void;
  handleDeleteMenuItem: (menuId: string) => void;
  editMenuName: any;
  editMenuPrice: any;
  editMenuDesc: any;
  editMenuAllergens: any;
  formatPriceWithYen: (raw: string) => string;
  setMenuItems: any;
  confirmingDeleteBooth: any;
  handleDeleteCurrentBooth: () => void;
  setConfirmingDeleteBooth: any;
  handleSaveBooth: () => void;
}

export const BoothTab: React.FC<BoothTabProps> = ({
  boothSaveSuccess,
  currentUser,
  isDirectBoothEdit,
  setIsCreatingBooth,
  setIsAddingNewBoothMenu,
  resetMenuDraft,
  currentBooth,
  setSelectedBoothId,
  booths,
  currentBoothBan,
  onToggleBanAuthor,
  isCreatingBooth,
  handleCreateBooth,
  newBoothCategory,
  setNewBoothCategory,
  setNewBoothOrg,
  newBoothStatusMessage,
  setNewBoothStatusMessage,
  showEmoji,
  isCreatingVending,
  newBoothName,
  setNewBoothName,
  newBoothOrg,
  newBoothLocation,
  setNewBoothLocation,
  setNewBoothFloor,
  setNewBoothPinCoords,
  setNewBoothCongestion,
  newBoothCongestion,
  newBoothDesc,
  setNewBoothDesc,
  newBoothHighlights,
  setNewBoothHighlights,
  renderPinPickerMap,
  newBoothFloor,
  newBoothPinCoords,
  newBoothLogoUrl,
  newFileInputRef,
  handleNewBoothLogoUpload,
  handlePasteNewBoothLogo,
  setNewBoothLogoUrl,
  newBoothInstagramUrl,
  setNewBoothInstagramUrl,
  newBoothTwitterUrl,
  setNewBoothTwitterUrl,
  newBoothWebsiteUrl,
  setNewBoothWebsiteUrl,
  setNewBoothHasStamp,
  newBoothHasStamp,
  isAddingNewBoothMenu,
  newMenuName,
  setNewMenuName,
  newMenuPrice,
  setNewMenuPrice,
  newMenuDesc,
  setNewMenuDesc,
  newMenuAllergensText,
  setNewMenuAllergensText,
  handleAddNewBoothMenuItem,
  newBoothMenuItems,
  handleToggleNewBoothMenuSoldOut,
  handleDeleteNewBoothMenuItem,
  onCloseAllBooths,
  isEditingVending,
  setCongestion,
  setStatusMessage,
  setBoothSaveSuccess,
  editBoothCategory,
  setEditBoothCategory,
  setEditBoothOrg,
  editBoothName,
  setEditBoothName,
  editBoothOrg,
  editBoothLocation,
  setEditBoothLocation,
  setPinFloor,
  setPinCoords,
  onUpdateBooth,
  congestion,
  statusMessage,
  descriptionText,
  setDescriptionText,
  highlightsText,
  setHighlightsText,
  pinFloor,
  pinCoords,
  logoUrl,
  logoIcon,
  fileInputRef,
  handleLogoUpload,
  handlePasteLogo,
  setLogoUrl,
  instagramUrl,
  setInstagramUrl,
  twitterUrl,
  setTwitterUrl,
  websiteUrl,
  setWebsiteUrl,
  hasStamp,
  setHasStamp,
  setIsAddingMenu,
  isAddingMenu,
  handleAddNewMenuItem,
  menuItems,
  editingMenuId,
  setEditingMenuId,
  setEditMenuName,
  setEditMenuPrice,
  setEditMenuDesc,
  setEditMenuAllergens,
  handleToggleSoldOut,
  handleDeleteMenuItem,
  editMenuName,
  editMenuPrice,
  editMenuDesc,
  editMenuAllergens,
  formatPriceWithYen,
  setMenuItems,
  confirmingDeleteBooth,
  handleDeleteCurrentBooth,
  setConfirmingDeleteBooth,
  handleSaveBooth
}) => (
  <div className="space-y-4">
              {boothSaveSuccess && (
                <div className="p-3 bg-emerald-50 rounded-xl text-xs font-black text-emerald-800 flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{boothSaveSuccess}</span>
                </div>
              )}

              {/* Booth Selector */}
              <div className="p-3.5 bg-slate-50 rounded-2xl space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-black text-slate-700 flex items-center gap-1.5 whitespace-nowrap">
                    <Store className="w-4 h-4 text-theme shrink-0" />
                    <span>対象ブース・施設</span>
                  </label>
                  {currentUser.role === 'admin' && !isDirectBoothEdit && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsCreatingBooth((p) => !p);
                        setIsAddingNewBoothMenu(false);
                        resetMenuDraft();
                      }}
                      className="px-2.5 py-1 bg-slate-900 text-white hover:bg-slate-800 rounded-lg text-xs font-bold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5 shrink-0" />
                      <span>新規ブース・自販機追加</span>
                    </button>
                  )}
                </div>

                {currentUser.role === 'admin' ? (
                  <select
                    value={currentBooth?.id || ''}
                    onChange={(e) => setSelectedBoothId(e.target.value)}
                    className="w-full p-2.5 bg-white rounded-xl text-xs sm:text-sm font-bold text-slate-800 shadow-2xs"
                  >
                    {booths.map((b) => {
                      const meta = [b.organization, b.locationName].filter(Boolean).join(' / ');
                      return (
                        <option key={b.id} value={b.id}>
                          {b.name}{meta ? `（${meta}）` : ''}
                        </option>
                      );
                    })}
                  </select>
                ) : (
                  <div className="px-3 py-2 bg-white rounded-xl text-xs sm:text-sm font-black text-slate-900 shadow-2xs">
                    {currentBooth?.organization ? `[${currentBooth.organization}] ` : ''}
                    {currentBooth?.name}
                    {currentBooth?.locationName ? ` (${currentBooth.locationName})` : ''}
                  </div>
                )}

                {currentBooth && (
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-2 border-t border-slate-200/70 text-xs">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-slate-600 font-bold text-[11px] whitespace-nowrap">
                        掲示板投稿ステータス:
                      </span>
                      {currentBoothBan ? (
                        <span className="text-[11px] font-black px-2.5 py-0.5 rounded-md bg-red-100 text-red-800 inline-flex items-center gap-1 whitespace-nowrap">
                          <Ban className="w-3 h-3 shrink-0" />
                          <span>
                            {currentBoothBan.bannedUntil === null
                              ? '無期限の制限中（投稿不可）'
                              : '一時制限中（投稿不可）'}
                          </span>
                        </span>
                      ) : (
                        <span className="text-[11px] font-black px-2.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 inline-flex items-center gap-1 whitespace-nowrap">
                          <Check className="w-3 h-3 shrink-0" />
                          <span>正常（投稿可能）</span>
                        </span>
                      )}
                    </div>

                    {currentUser.role === 'admin' && onToggleBanAuthor && (
                      <button
                        type="button"
                        onClick={() =>
                          onToggleBanAuthor(currentBoothBan ? currentBoothBan.key : currentBooth.id)
                        }
                        className="self-start sm:self-auto text-[11px] font-extrabold text-purple-700 hover:underline whitespace-nowrap cursor-pointer"
                      >
                        {currentBoothBan ? '制限を解除する' : 'この団体に投稿制限をかける'}
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* New Booth Form for Admin */}
              {isCreatingBooth && currentUser.role === 'admin' && (
                <form
                  onSubmit={handleCreateBooth}
                  className="p-4 sm:p-5 bg-amber-50/70 border border-amber-200/80 rounded-2xl space-y-4 animate-in fade-in"
                >
                  <div className="font-black text-xs sm:text-sm text-amber-900 flex items-center gap-1.5">
                    <Plus className="w-4 h-4" />
                    <span>新規出展団体（ブース）・施設 登録</span>
                  </div>

                  {/* 企画ジャンル */}
                  <div className="space-y-1">
                    <label className="text-xs font-black text-slate-700">
                      企画ジャンル（パンフレット表記）
                    </label>
                    <select
                      value={newBoothCategory}
                      onChange={(e) => {
                        const nextCat = e.target.value as BoothCategory;
                        setNewBoothCategory(nextCat);
                        if (isCongestionHidden({ category: nextCat } as Booth)) {
                          setNewBoothOrg('');
                          if (newBoothStatusMessage === 'オープンしました！ぜひお越しください！') {
                            setNewBoothStatusMessage('');
                          }
                        }
                      }}
                      className="w-full p-2.5 bg-white rounded-xl text-xs sm:text-sm font-bold text-slate-800 focus:ring-2 focus:ring-theme focus:outline-hidden"
                    >
                      <option value="屋台">{decorEmoji('🍳', showEmoji)}屋台</option>
                      <option value="クラブ">{decorEmoji('🎨', showEmoji)}クラブ</option>
                      <option value="有志団体">{decorEmoji('✨', showEmoji)}有志団体</option>
                      <option value="飲食店">{decorEmoji('☕', showEmoji)}飲食店</option>
                      <option value="縁日">{decorEmoji('🎯', showEmoji)}縁日</option>
                      <option value="お化け屋敷">{decorEmoji('👻', showEmoji)}お化け屋敷</option>
                      <option value="アトラクション">{decorEmoji('🎪', showEmoji)}アトラクション</option>
                      <option value="カジノ">{decorEmoji('♠️', showEmoji)}カジノ</option>
                      <option value="脱出ゲーム">{decorEmoji('🧪', showEmoji)}脱出ゲーム</option>
                      <option value="施設">{decorEmoji('🏢', showEmoji)}施設</option>
                    </select>
                  </div>

                  {/* ブース名・団体名・配置場所 */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className={isCreatingVending ? 'sm:col-span-2' : ''}>
                      <label className="text-xs font-black text-slate-700">
                        {isCreatingVending ? '名称（必須）' : 'ブース名（必須）'}
                      </label>
                      <input
                        required
                        placeholder={
                          isCreatingVending
                            ? '例: 本館1F 自動販売機（飲料） / 公衆電話'
                            : '例: 戦慄の廃校舎〜呪われた理科室〜'
                        }
                        value={newBoothName}
                        onChange={(e) => setNewBoothName(e.target.value)}
                        className="w-full p-2.5 bg-white rounded-xl text-xs sm:text-sm font-bold mt-1 focus:ring-2 focus:ring-theme focus:outline-hidden"
                      />
                    </div>
                    {!isCreatingVending && (
                      <div>
                        <label className="text-xs font-black text-slate-700">
                          団体名（クラス・部活・有志名・必須）
                        </label>
                        <input
                          required
                          placeholder="例: 3年C組"
                          value={newBoothOrg}
                          onChange={(e) => setNewBoothOrg(e.target.value)}
                          className="w-full p-2.5 bg-white rounded-xl text-xs sm:text-sm font-bold mt-1 focus:ring-2 focus:ring-theme focus:outline-hidden"
                        />
                      </div>
                    )}
                    <div className="sm:col-span-2">
                      <label className="text-xs font-black text-slate-700">
                        配置場所（例: 本館 2F 201教室）
                      </label>
                      <input
                        placeholder="例: 本館 2F 201教室"
                        value={newBoothLocation}
                        onChange={(e) => {
                          const val = e.target.value;
                          setNewBoothLocation(val);
                          const resolved = resolveAutoPinFromLocation(val);
                          if (resolved) {
                            setNewBoothFloor(resolved.floor);
                            setNewBoothPinCoords(resolved.coords);
                          }
                        }}
                        className="w-full p-2.5 bg-white rounded-xl text-xs sm:text-sm font-bold mt-1 focus:ring-2 focus:ring-theme focus:outline-hidden"
                      />
                    </div>
                  </div>

                  {/* 初期混雑状況 */}
                  {isCreatingVending ? (
                    <div className="p-2.5 bg-white/80 rounded-xl text-[11px] font-bold text-slate-600">
                      施設（自動販売機・公衆電話など）のため、団体名・混雑状況は自動で非表示になります。
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <label className="text-xs font-black text-slate-700">混雑状況（初期値）</label>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-xs font-bold">
                        {[
                          { id: 'vacant', emoji: '🟢', dot: 'bg-emerald-500', label: '空いている', color: 'text-emerald-800 bg-emerald-50' },
                          { id: 'moderate', emoji: '🟡', dot: 'bg-amber-400', label: 'やや混雑', color: 'text-amber-900 bg-amber-50' },
                          { id: 'crowded', emoji: '🟠', dot: 'bg-orange-500', label: '混雑中', color: 'text-orange-900 bg-orange-50' },
                          { id: 'very_crowded', emoji: '🔴', dot: 'bg-rose-500', label: '大行列', color: 'text-rose-900 bg-rose-50' },
                          { id: 'sold_out', emoji: '🟣', dot: 'bg-purple-500', label: '完売 / 終了', color: 'text-purple-900 bg-purple-50' }
                        ].map((level) => (
                          <button
                            key={level.id}
                            type="button"
                            onClick={() => setNewBoothCongestion(level.id as CongestionLevel)}
                            className={`p-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${level.color} ${
                              newBoothCongestion === level.id
                                ? 'ring-2 ring-slate-800 font-black shadow-xs'
                                : 'opacity-70 hover:opacity-100'
                            }`}
                          >
                            {showEmoji ? (
                              <span>{level.emoji}</span>
                            ) : (
                              <span className={`w-2 h-2 rounded-full ${level.dot}`} />
                            )}
                            <span>{level.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 来場者へのお知らせ・案内メモ */}
                  <div>
                    <label className="text-xs font-black text-slate-700">
                      {isCreatingVending
                        ? '案内メモ（任意・決済方法や利用条件など）'
                        : '来場者へのお知らせ・状況一言（任意）'}
                    </label>
                    <input
                      type="text"
                      value={newBoothStatusMessage}
                      onChange={(e) => setNewBoothStatusMessage(e.target.value)}
                      placeholder={
                        isCreatingVending
                          ? '例: 現金・交通系IC対応 / 硬貨・テレホンカード可'
                          : '例: オープンしました！ぜひお越しください！'
                      }
                      className="w-full p-2.5 bg-white rounded-xl text-xs sm:text-sm font-bold mt-1 focus:ring-2 focus:ring-theme focus:outline-hidden"
                    />
                  </div>

                  {/* 企画紹介・説明文 */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-slate-700">
                      {isCreatingVending ? '施設紹介・説明文' : '企画紹介・説明文'}
                    </label>
                    <textarea
                      rows={2}
                      value={newBoothDesc}
                      onChange={(e) => setNewBoothDesc(e.target.value)}
                      placeholder="例: ご希望の文字を葉書に筆で書いて無料でお渡しします。ぜひ1F書道教室にお越しください！"
                      className="w-full px-3 py-2 bg-white rounded-xl text-xs sm:text-sm font-bold text-slate-800 focus:ring-2 focus:ring-theme focus:outline-hidden"
                    />
                  </div>

                  {/* サービス内容・特徴タグ */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-slate-700">
                      サービス内容・特徴タグ（カンマ「,」区切りで複数入力）
                    </label>
                    <input
                      value={newBoothHighlights}
                      onChange={(e) => setNewBoothHighlights(e.target.value)}
                      placeholder="例: Meta Quest 3使用, ランキング表示, 自作ゲーム体験"
                      className="w-full px-3 py-2 bg-white rounded-xl text-xs sm:text-sm font-bold text-slate-800 focus:ring-2 focus:ring-theme focus:outline-hidden"
                    />
                  </div>

                  {renderPinPickerMap(
                    newBoothFloor,
                    setNewBoothFloor,
                    newBoothPinCoords,
                    setNewBoothPinCoords,
                    newBoothLocation
                  )}

                  {/* ブースロゴ・写真画像の設定 */}
                  <div className="p-3.5 bg-white/80 rounded-2xl space-y-2">
                    <label className="text-xs font-black text-slate-700 flex items-center gap-1.5">
                      <ImageIcon className="w-4 h-4 text-theme" />
                      <span>ブースロゴ・写真画像の設定</span>
                    </label>
                    <div className="flex items-center gap-3">
                      <div className="w-32 h-16 rounded-2xl bg-slate-50 flex items-center justify-center overflow-hidden shrink-0 shadow-2xs">
                        {newBoothLogoUrl ? (
                          <img src={newBoothLogoUrl} alt="Logo" className="w-full h-full object-contain" />
                        ) : (
                          <span className="text-2xl">{isCreatingVending ? '🏢' : '🎪'}</span>
                        )}
                      </div>
                      <div className="space-y-1.5 text-xs">
                        <input
                          type="file"
                          ref={newFileInputRef}
                          accept="image/*"
                          onChange={handleNewBoothLogoUpload}
                          className="hidden"
                        />
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => newFileInputRef.current?.click()}
                            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl font-bold text-slate-700 flex items-center gap-1.5 shadow-2xs cursor-pointer"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>画像を選択</span>
                          </button>
                          <button
                            type="button"
                            onClick={handlePasteNewBoothLogo}
                            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer"
                          >
                            <span>{decorEmoji('📋', showEmoji)}画像を貼り付け</span>
                          </button>
                        </div>
                        {newBoothLogoUrl && (
                          <button
                            type="button"
                            onClick={() => setNewBoothLogoUrl(undefined)}
                            className="text-[11px] text-red-600 font-bold hover:underline cursor-pointer block"
                          >
                            画像を削除
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* SNS・その他URL設定 */}
                  <div className="p-3.5 bg-white/80 rounded-2xl space-y-2.5">
                    <label className="text-xs font-black text-slate-700 block">
                      公式SNS・外部リンク（設定すると一覧・詳細にアイコンが表示されます）
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="text-[11px] font-bold text-pink-700 block mb-1">
                          Instagram URL
                        </label>
                        <input
                          type="url"
                          value={newBoothInstagramUrl}
                          onChange={(e) => setNewBoothInstagramUrl(e.target.value)}
                          placeholder="https://www.instagram.com/..."
                          className="w-full px-3 py-2 bg-slate-50 rounded-xl text-xs font-bold text-slate-800"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700 block mb-1">
                          X (旧Twitter) URL
                        </label>
                        <input
                          type="url"
                          value={newBoothTwitterUrl}
                          onChange={(e) => setNewBoothTwitterUrl(e.target.value)}
                          placeholder="https://x.com/..."
                          className="w-full px-3 py-2 bg-slate-50 rounded-xl text-xs font-bold text-slate-800"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1 mb-1">
                          <Link2 className="w-3.5 h-3.5 text-slate-500" />
                          <span>その他URL（公式Web・オンライン注文・予約サイトなど）</span>
                        </label>
                        <input
                          type="url"
                          value={newBoothWebsiteUrl}
                          onChange={(e) => setNewBoothWebsiteUrl(e.target.value)}
                          placeholder="https://example.com"
                          className="w-full px-3 py-2 bg-slate-50 rounded-xl text-xs font-bold text-slate-800"
                        />
                      </div>
                    </div>
                  </div>

                  {/* スタンプラリー対象施設の設定 */}
                  <div className="p-3.5 bg-white/80 rounded-2xl">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-black text-amber-900 flex items-center gap-1.5">
                        <Award className="w-4 h-4 text-amber-600" />
                        <span>スタンプラリー対象施設の設定</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setNewBoothHasStamp((prev) => !prev)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                          newBoothHasStamp
                            ? 'bg-amber-600 text-white shadow-xs'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {newBoothHasStamp ? (
                          <>
                            <ToggleRight className="w-4 h-4" />
                            <span>対象施設 ON</span>
                          </>
                        ) : (
                          <>
                            <ToggleLeft className="w-4 h-4" />
                            <span>対象外 OFF</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* メニュー・商品一覧 */}
                  <div className="space-y-2 p-3.5 bg-white/80 rounded-2xl">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-black text-slate-700 flex items-center gap-1.5">
                        <Utensils className="w-4 h-4 text-theme" />
                        <span>メニュー・商品一覧（完売設定）</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setIsAddingNewBoothMenu((p) => !p);
                          resetMenuDraft();
                        }}
                        className="px-2.5 py-1 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>メニュー追加</span>
                      </button>
                    </div>

                    {isAddingNewBoothMenu && (
                      <div className="p-3.5 bg-slate-50 rounded-xl space-y-2 text-xs animate-in fade-in">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div>
                            <label className="text-[11px] font-bold text-slate-600">商品名</label>
                            <input
                              placeholder="例: 特製たこ焼き 6個入"
                              value={newMenuName}
                              onChange={(e) => setNewMenuName(e.target.value)}
                              className="w-full p-2 bg-white rounded-lg font-bold mt-0.5"
                            />
                          </div>
                          <div>
                            <label className="text-[11px] font-bold text-slate-600">
                              価格（数字のみで自動¥付与・空欄は¥0）
                            </label>
                            <input
                              placeholder="例: 400"
                              value={newMenuPrice}
                              onChange={(e) => setNewMenuPrice(e.target.value)}
                              className="w-full p-2 bg-white rounded-lg font-bold mt-0.5"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-600">紹介文</label>
                          <input
                            placeholder="例: 焼きたて熱々！特製ソースたっぷり"
                            value={newMenuDesc}
                            onChange={(e) => setNewMenuDesc(e.target.value)}
                            className="w-full p-2 bg-white rounded-lg font-medium mt-0.5"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-600">
                            アレルギー表示（カンマ「,」区切り）
                          </label>
                          <input
                            placeholder="例: 卵, 乳, 小麦（未入力の場合は なし）"
                            value={newMenuAllergensText}
                            onChange={(e) => setNewMenuAllergensText(e.target.value)}
                            className="w-full p-2 bg-white rounded-lg font-bold mt-0.5"
                          />
                        </div>
                        <div className="flex justify-end gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setIsAddingNewBoothMenu(false);
                              resetMenuDraft();
                            }}
                            className="px-3 py-1.5 bg-slate-200 text-slate-600 rounded-lg font-bold cursor-pointer"
                          >
                            キャンセル
                          </button>
                          <button
                            type="button"
                            onClick={handleAddNewBoothMenuItem}
                            className="px-4 py-1.5 bg-theme text-white rounded-lg font-bold cursor-pointer"
                          >
                            追加
                          </button>
                        </div>
                      </div>
                    )}

                    {newBoothMenuItems.length === 0 ? (
                      <p className="text-xs text-slate-400 font-medium py-1">
                        登録されたメニューはありません。
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {newBoothMenuItems.map((item) => (
                          <div
                            key={item.id}
                            className="p-3 bg-slate-50 rounded-xl flex items-center justify-between gap-2 text-xs"
                          >
                            <div className="min-w-0">
                              <span
                                className={`font-black ${
                                  item.isSoldOut ? 'line-through text-slate-400' : 'text-slate-800'
                                }`}
                              >
                                {item.name}
                              </span>
                              <span className="ml-2 font-mono text-slate-500 font-bold">
                                {item.price}
                              </span>
                              {item.description && (
                                <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-1">
                                  {item.description}
                                </p>
                              )}
                              {item.allergens && item.allergens.length > 0 && (
                                <p className="text-[10px] text-amber-700 font-bold mt-0.5">
                                  アレルギー: {item.allergens.join(', ')}
                                </p>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleToggleNewBoothMenuSoldOut(item.id)}
                                className={`px-2.5 py-1 rounded-lg font-black text-xs cursor-pointer transition-colors ${
                                  item.isSoldOut
                                    ? 'bg-red-600 text-white'
                                    : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                                }`}
                              >
                                {item.isSoldOut ? '完売中 (解除)' : '完売にする'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteNewBoothMenuItem(item.id)}
                                className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setIsCreatingBooth(false);
                        setIsAddingNewBoothMenu(false);
                        resetMenuDraft();
                      }}
                      className="px-3.5 py-2 bg-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
                    >
                      キャンセル
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-black rounded-xl shadow-xs cursor-pointer"
                    >
                      {isCreatingVending ? '施設を登録' : 'ブースを登録'}
                    </button>
                  </div>
                </form>
              )}

              {/* Admin Bulk Close All Booths */}
              {currentUser?.role === 'admin' && onCloseAllBooths && (
                <div className="p-3.5 bg-purple-50 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-black text-purple-900">全体公開終了・一括ステータス変更</p>
                    <p className="text-[11px] font-bold text-purple-700">
                      全団体のステータスを「完売 / 終了」に一括変更します（施設は対象外）
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm('全団体のステータスを一括で「完売 / 終了」に変更しますか？（施設は除外されます）')) {
                        onCloseAllBooths();
                        if (!isEditingVending) {
                          setCongestion('sold_out');
                          setStatusMessage('');
                        }
                        setBoothSaveSuccess('全団体を一括で「完売 / 終了」に更新しました（施設は除外）');
                        setTimeout(() => setBoothSaveSuccess(''), 3000);
                      }
                    }}
                    className="px-3.5 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-black shadow-xs transition-all active:scale-95 shrink-0 cursor-pointer"
                  >
                    {decorEmoji('🟣', showEmoji)}全団体を一括で終了にする
                  </button>
                </div>
              )}

              {/* Edit Booth Basic Info */}
              <div id="staff-booth-editor" className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-black text-slate-700">
                    企画ジャンル（パンフレット表記）
                  </label>
                  <select
                    value={editBoothCategory}
                    onChange={(e) => {
                      const nextCat = e.target.value as BoothCategory;
                      setEditBoothCategory(nextCat);
                      if (isCongestionHidden({ category: nextCat } as Booth)) {
                        setEditBoothOrg('');
                      }
                    }}
                    className="w-full p-2.5 bg-slate-100/80 rounded-xl text-xs sm:text-sm font-bold text-slate-800 focus:bg-white focus:ring-2 focus:ring-theme focus:outline-hidden"
                  >
                    <option value="屋台">{decorEmoji('🍳', showEmoji)}屋台</option>
                    <option value="クラブ">{decorEmoji('🎨', showEmoji)}クラブ</option>
                    <option value="有志団体">{decorEmoji('✨', showEmoji)}有志団体</option>
                    <option value="飲食店">{decorEmoji('☕', showEmoji)}飲食店</option>
                    <option value="縁日">{decorEmoji('🎯', showEmoji)}縁日</option>
                    <option value="お化け屋敷">{decorEmoji('👻', showEmoji)}お化け屋敷</option>
                    <option value="アトラクション">{decorEmoji('🎪', showEmoji)}アトラクション</option>
                    <option value="カジノ">{decorEmoji('♠️', showEmoji)}カジノ</option>
                    <option value="脱出ゲーム">{decorEmoji('🧪', showEmoji)}脱出ゲーム</option>
                    <option value="施設">{decorEmoji('🏢', showEmoji)}施設</option>
                  </select>
                </div>

                <div className={isEditingVending ? 'sm:col-span-2' : ''}>
                  <label className="text-xs font-black text-slate-700">
                    {isEditingVending ? '名称' : 'ブース名'}
                  </label>
                  <input
                    type="text"
                    value={editBoothName}
                    onChange={(e) => setEditBoothName(e.target.value)}
                    placeholder={
                      isEditingVending
                        ? '例: 本館1F 自動販売機（飲料） / 公衆電話'
                        : '例: 戦慄の廃校舎〜呪われた理科室〜'
                    }
                    className="w-full p-2.5 bg-slate-100/80 rounded-xl text-xs sm:text-sm font-bold mt-1 focus:bg-white focus:ring-2 focus:ring-theme focus:outline-hidden"
                  />
                </div>
                {!isEditingVending && (
                  <div>
                    <label className="text-xs font-black text-slate-700">
                      団体名（クラス・部活・有志名）
                    </label>
                    <input
                      type="text"
                      value={editBoothOrg}
                      onChange={(e) => setEditBoothOrg(e.target.value)}
                      placeholder="例: 3年C組"
                      className="w-full p-2.5 bg-slate-100/80 rounded-xl text-xs sm:text-sm font-bold mt-1 focus:bg-white focus:ring-2 focus:ring-theme focus:outline-hidden"
                    />
                  </div>
                )}
                <div className="sm:col-span-2">
                  <label className="text-xs font-black text-slate-700">
                    配置場所（例: 本館 2F 201教室）
                  </label>
                  <input
                    type="text"
                    value={editBoothLocation}
                    onChange={(e) => {
                      const val = e.target.value;
                      setEditBoothLocation(val);
                      const resolved = resolveAutoPinFromLocation(val);
                      if (resolved) {
                        setPinFloor(resolved.floor);
                        setPinCoords(resolved.coords);
                      }
                    }}
                    placeholder="例: 本館 2F 201教室"
                    className="w-full p-2.5 bg-slate-100/80 rounded-xl text-xs sm:text-sm font-bold mt-1 focus:bg-white focus:ring-2 focus:ring-theme focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Congestion Level Selector */}
              {isEditingVending ? (
                <div className="p-2.5 bg-slate-100/80 rounded-xl text-[11px] font-bold text-slate-600">
                  施設（自動販売機・公衆電話など）のため、団体名・混雑状況は自動で非表示になります。
                </div>
              ) : (
                <div className="space-y-1.5">
                  <label className="text-xs font-black text-slate-700">混雑状況（リアルタイム反映）</label>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-xs font-bold">
                    {[
                      { id: 'vacant', emoji: '🟢', dot: 'bg-emerald-500', label: '空いている', color: 'text-emerald-800 bg-emerald-50' },
                      { id: 'moderate', emoji: '🟡', dot: 'bg-amber-400', label: 'やや混雑', color: 'text-amber-900 bg-amber-50' },
                      { id: 'crowded', emoji: '🟠', dot: 'bg-orange-500', label: '混雑中', color: 'text-orange-900 bg-orange-50' },
                      { id: 'very_crowded', emoji: '🔴', dot: 'bg-rose-500', label: '大行列', color: 'text-rose-900 bg-rose-50' },
                      { id: 'sold_out', emoji: '🟣', dot: 'bg-purple-500', label: '完売 / 終了', color: 'text-purple-900 bg-purple-50' }
                    ].map((level) => (
                      <button
                        key={level.id}
                        type="button"
                        onClick={() => {
                          if (!currentBooth) return;
                          const nextCongestion = level.id as CongestionLevel;
                          setCongestion(nextCongestion);
                          onUpdateBooth(currentBooth.id, { congestion: nextCongestion });
                          setBoothSaveSuccess(`混雑状況を「${level.label}」に即時反映しました`);
                          setTimeout(() => setBoothSaveSuccess(''), 2000);
                        }}
                        className={`p-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${level.color} ${
                          congestion === level.id ? 'ring-2 ring-slate-800 font-black shadow-xs' : 'opacity-70 hover:opacity-100'
                        }`}
                      >
                        {showEmoji ? (
                          <span>{level.emoji}</span>
                        ) : (
                          <span className={`w-2 h-2 rounded-full ${level.dot}`} />
                        )}
                        <span>{level.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Status Message */}
              <div>
                <label className="text-xs font-black text-slate-700">
                  {isEditingVending
                    ? '案内メモ（任意・決済方法や利用条件など）'
                    : '来場者へのお知らせ・状況一言（任意）'}
                </label>
                <input
                  type="text"
                  value={statusMessage}
                  onChange={(e) => setStatusMessage(e.target.value)}
                  placeholder={
                    isEditingVending
                      ? '例: 現金・交通系IC対応 / 硬貨・テレホンカード可'
                      : '例: 只今焼き立てをご提供中！残りわずかです'
                  }
                  className="w-full p-2.5 bg-slate-100/80 rounded-xl text-xs sm:text-sm font-bold mt-1 focus:bg-white focus:ring-2 focus:ring-theme focus:outline-hidden"
                />
              </div>

              {/* Booth Description */}
              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-700">
                  {isEditingVending ? '施設紹介・説明文' : '企画紹介・説明文'}
                </label>
                <textarea
                  rows={2}
                  value={descriptionText}
                  onChange={(e) => setDescriptionText(e.target.value)}
                  placeholder="例: ご希望の文字を葉書に筆で書いて無料でお渡しします。ぜひ1F書道教室にお越しください！"
                  className="w-full px-3 py-2 bg-slate-100/80 rounded-xl text-xs sm:text-sm font-bold text-slate-800 focus:ring-2 focus:ring-theme focus:outline-hidden"
                />
              </div>

              {/* Service / Feature Tags */}
              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-700">
                  サービス内容・特徴タグ（カンマ「,」区切りで複数入力）
                </label>
                <input
                  value={highlightsText}
                  onChange={(e) => setHighlightsText(e.target.value)}
                  placeholder="例: Meta Quest 3使用, ランキング表示, 自作ゲーム体験"
                  className="w-full px-3 py-2 bg-slate-100/80 rounded-xl text-xs sm:text-sm font-bold text-slate-800 focus:ring-2 focus:ring-theme focus:outline-hidden"
                />
                <p className="text-[11px] text-slate-500 font-medium">
                  ※詳細画面にタグバッジとして表示されます（下の「{isEditingVending ? '施設情報を保存・反映' : 'ブース情報を保存・反映'}」で反映）
                </p>
              </div>

              {/* Map Pin Location Picker */}
              {renderPinPickerMap(
                pinFloor,
                setPinFloor,
                pinCoords,
                setPinCoords,
                editBoothLocation || currentBooth?.locationName
              )}

              {/* Custom Logo Image Upload */}
              <div className="p-3.5 bg-slate-50 rounded-2xl space-y-2">
                <label className="text-xs font-black text-slate-700 flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-theme" />
                  <span>ブースロゴ・写真画像の設定</span>
                </label>
                <div className="flex items-center gap-3">
                  <div className="w-32 h-16 rounded-2xl bg-white flex items-center justify-center overflow-hidden shrink-0 shadow-2xs">
                    {logoUrl ? (
                      <img src={logoUrl} alt="Logo" className="w-full h-full object-contain" />
                    ) : (
                      <span className="text-2xl">{isEditingVending ? '🏢' : (logoIcon || '🎪')}</span>
                    )}
                  </div>
                  <div className="space-y-1.5 text-xs">
                    <input
                      type="file"
                      ref={fileInputRef}
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3 py-1.5 bg-white hover:bg-slate-100 rounded-xl font-bold text-slate-700 flex items-center gap-1.5 shadow-2xs cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>画像を選択</span>
                      </button>
                      <button
                        type="button"
                        onClick={handlePasteLogo}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>{decorEmoji('📋', showEmoji)}画像を貼り付け</span>
                      </button>
                    </div>
                    {logoUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setLogoUrl(undefined);
                          if (currentBooth) {
                            onUpdateBooth(currentBooth.id, { logoUrl: '' });
                          }
                        }}
                        className="text-[11px] text-red-600 font-bold hover:underline cursor-pointer block"
                      >
                        画像を削除
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* SNS Links Settings */}
              <div className="p-3.5 bg-slate-50 rounded-2xl space-y-2.5">
                <label className="text-xs font-black text-slate-700 block">
                  公式SNS・外部リンク（設定すると一覧・詳細にアイコンが表示されます）
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[11px] font-bold text-pink-700 block mb-1">
                      Instagram URL
                    </label>
                    <input
                      type="url"
                      value={instagramUrl}
                      onChange={(e) => setInstagramUrl(e.target.value)}
                      placeholder="https://www.instagram.com/..."
                      className="w-full px-3 py-2 bg-white rounded-xl text-xs font-bold text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">
                      X (旧Twitter) URL
                    </label>
                    <input
                      type="url"
                      value={twitterUrl}
                      onChange={(e) => setTwitterUrl(e.target.value)}
                      placeholder="https://x.com/..."
                      className="w-full px-3 py-2 bg-white rounded-xl text-xs font-bold text-slate-800"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1 mb-1">
                      <Link2 className="w-3.5 h-3.5 text-slate-500" />
                      <span>その他URL（公式Web・オンライン注文・予約サイトなど）</span>
                    </label>
                    <input
                      type="url"
                      value={websiteUrl}
                      onChange={(e) => setWebsiteUrl(e.target.value)}
                      placeholder="https://example.com"
                      className="w-full px-3 py-2 bg-white rounded-xl text-xs font-bold text-slate-800"
                    />
                  </div>
                </div>
              </div>

              {/* Stamp Rally Target Setting */}
              <div className="p-3.5 bg-amber-50/70 rounded-2xl">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-black text-amber-900 flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-amber-600" />
                    <span>スタンプラリー対象施設の設定</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const nextHasStamp = !hasStamp;
                      setHasStamp(nextHasStamp);
                      if (currentBooth) {
                        onUpdateBooth(currentBooth.id, {
                          hasStamp: nextHasStamp
                        });
                        setBoothSaveSuccess(
                          nextHasStamp
                            ? 'スタンプラリー対象施設に設定しました'
                            : 'スタンプラリー対象から解除しました'
                        );
                        setTimeout(() => setBoothSaveSuccess(''), 2000);
                      }
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                      hasStamp
                        ? 'bg-amber-600 text-white shadow-xs'
                        : 'bg-white text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {hasStamp ? (
                      <>
                        <ToggleRight className="w-4 h-4" />
                        <span>対象施設 ON</span>
                      </>
                    ) : (
                      <>
                        <ToggleLeft className="w-4 h-4" />
                        <span>対象外 OFF</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Menu Items & Sold Out Management */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black text-slate-700 flex items-center gap-1.5">
                    <Utensils className="w-4 h-4 text-theme" />
                    <span>メニュー・商品一覧（完売設定）</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddingMenu((p) => !p);
                      resetMenuDraft();
                    }}
                    className="px-2.5 py-1 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>メニュー追加</span>
                  </button>
                </div>

                {isAddingMenu && (
                  <form onSubmit={handleAddNewMenuItem} className="p-3.5 bg-slate-50 rounded-xl space-y-2 text-xs animate-in fade-in">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="text-[11px] font-bold text-slate-600">商品名</label>
                        <input
                          required
                          placeholder="例: 特製たこ焼き 6個入"
                          value={newMenuName}
                          onChange={(e) => setNewMenuName(e.target.value)}
                          className="w-full p-2 bg-white rounded-lg font-bold mt-0.5"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-600">価格（数字のみで自動¥付与・空欄は¥0）</label>
                        <input
                          placeholder="例: 400"
                          value={newMenuPrice}
                          onChange={(e) => setNewMenuPrice(e.target.value)}
                          className="w-full p-2 bg-white rounded-lg font-bold mt-0.5"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-600">紹介文</label>
                      <input
                        placeholder="例: 焼きたて熱々！特製ソースたっぷり"
                        value={newMenuDesc}
                        onChange={(e) => setNewMenuDesc(e.target.value)}
                        className="w-full p-2 bg-white rounded-lg font-medium mt-0.5"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-600">アレルギー表示（カンマ「,」区切り）</label>
                      <input
                        placeholder="例: 卵, 乳, 小麦（未入力の場合は なし）"
                        value={newMenuAllergensText}
                        onChange={(e) => setNewMenuAllergensText(e.target.value)}
                        className="w-full p-2 bg-white rounded-lg font-bold mt-0.5"
                      />
                    </div>
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setIsAddingMenu(false);
                          resetMenuDraft();
                        }}
                        className="px-3 py-1.5 bg-slate-200 text-slate-600 rounded-lg font-bold cursor-pointer"
                      >
                        キャンセル
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 bg-theme text-white rounded-lg font-bold cursor-pointer"
                      >
                        追加
                      </button>
                    </div>
                  </form>
                )}

                {menuItems.length === 0 ? (
                  <p className="text-xs text-slate-400 font-medium py-2">登録されたメニューはありません。</p>
                ) : (
                  <div className="space-y-2">
                    {menuItems.map((item) => {
                      const isEditing = editingMenuId === item.id;
                      return (
                        <div
                          key={item.id}
                          className="p-3 bg-slate-50 rounded-xl space-y-2 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <span className={`font-black ${item.isSoldOut ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                                {item.name}
                              </span>
                              <span className="ml-2 font-mono text-slate-500 font-bold">{item.price}</span>
                              {item.description && (
                                <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-1">{item.description}</p>
                              )}
                              {item.allergens && item.allergens.length > 0 && (
                                <p className="text-[10px] text-amber-700 font-bold mt-0.5">
                                  アレルギー: {item.allergens.join(', ')}
                                </p>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  if (isEditing) {
                                    setEditingMenuId(null);
                                  } else {
                                    setEditingMenuId(item.id);
                                    setEditMenuName(item.name);
                                    setEditMenuPrice(item.price);
                                    setEditMenuDesc(item.description || '');
                                    setEditMenuAllergens((item.allergens || []).join(', '));
                                  }
                                }}
                                className="px-2.5 py-1 rounded-lg font-bold text-xs bg-white text-slate-700 hover:bg-slate-100 cursor-pointer"
                              >
                                {isEditing ? '閉じる' : '編集'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleSoldOut(item.id)}
                                className={`px-2.5 py-1 rounded-lg font-black text-xs cursor-pointer transition-colors ${
                                  item.isSoldOut
                                    ? 'bg-red-600 text-white'
                                    : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                                }`}
                              >
                                {item.isSoldOut ? '完売中 (解除)' : '完売にする'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteMenuItem(item.id)}
                                className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {isEditing && (
                            <div className="pt-2 space-y-2 bg-white p-2.5 rounded-lg">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <div>
                                  <label className="text-[11px] font-bold text-slate-600">商品名</label>
                                  <input
                                    value={editMenuName}
                                    onChange={(e) => setEditMenuName(e.target.value)}
                                    className="w-full p-1.5 bg-slate-50 rounded-lg font-bold mt-0.5"
                                  />
                                </div>
                                <div>
                                  <label className="text-[11px] font-bold text-slate-600">価格</label>
                                  <input
                                    value={editMenuPrice}
                                    onChange={(e) => setEditMenuPrice(e.target.value)}
                                    className="w-full p-1.5 bg-slate-50 rounded-lg font-bold mt-0.5"
                                  />
                                </div>
                              </div>
                              <div>
                                <label className="text-[11px] font-bold text-slate-600">紹介文</label>
                                <input
                                  value={editMenuDesc}
                                  onChange={(e) => setEditMenuDesc(e.target.value)}
                                  placeholder="例: 焼きたて熱々！特製ソースたっぷり"
                                  className="w-full p-1.5 bg-slate-50 rounded-lg font-medium mt-0.5"
                                />
                              </div>
                              <div>
                                <label className="text-[11px] font-bold text-slate-600">
                                  アレルギー表示（カンマ「,」区切り）
                                </label>
                                <input
                                  value={editMenuAllergens}
                                  onChange={(e) => setEditMenuAllergens(e.target.value)}
                                  placeholder="例: 卵, 乳, 小麦（ない場合は なし）"
                                  className="w-full p-1.5 bg-slate-50 rounded-lg font-bold mt-0.5"
                                />
                              </div>
                              <div className="flex justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setEditingMenuId(null)}
                                  className="px-2.5 py-1 bg-slate-200 text-slate-700 rounded-lg font-bold cursor-pointer"
                                >
                                  キャンセル
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (!currentBooth) return;
                                    const parsedAllergens = editMenuAllergens
                                      .split(/[,、]/)
                                      .map((s) => s.trim())
                                      .filter(Boolean);
                                    const updated = menuItems.map((m) =>
                                      m.id === item.id
                                        ? {
                                            ...m,
                                            name: editMenuName.trim() || m.name,
                                            price: formatPriceWithYen(editMenuPrice),
                                            description: editMenuDesc.trim() || undefined,
                                            allergens: parsedAllergens.length > 0 ? parsedAllergens : ['なし']
                                          }
                                        : m
                                    );
                                    setMenuItems(updated);
                                    onUpdateBooth(currentBooth.id, { menuItems: updated });
                                    setEditingMenuId(null);
                                  }}
                                  className="px-3 py-1 bg-theme hover:bg-theme-dark text-white rounded-lg font-black cursor-pointer"
                                >
                                  メニューを保存
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-3">
                {currentUser.role === 'admin' ? (
                  confirmingDeleteBooth ? (
                    <div className="flex items-center gap-1.5 bg-red-50 rounded-xl p-1.5 animate-in fade-in">
                      <span className="text-xs font-bold text-red-700">本当に削除しますか？</span>
                      <button
                        type="button"
                        onClick={handleDeleteCurrentBooth}
                        className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-xs font-black rounded-lg cursor-pointer"
                      >
                        削除実行
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmingDeleteBooth(false)}
                        className="px-2.5 py-1 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-lg cursor-pointer"
                      >
                        キャンセル
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmingDeleteBooth(true)}
                      className="px-3 py-2 text-red-600 hover:bg-red-50 text-xs font-bold rounded-xl flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>{isEditingVending ? '施設を削除' : 'ブースを削除'}</span>
                    </button>
                  )
                ) : <div />}

                <button
                  type="button"
                  onClick={handleSaveBooth}
                  className="px-6 py-2.5 bg-theme hover:bg-theme-dark text-white text-xs sm:text-sm font-black rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer"
                >
                  {isEditingVending ? '施設情報を保存・反映' : 'ブース情報を保存・反映'}
                </button>
              </div>
            </div>
);
