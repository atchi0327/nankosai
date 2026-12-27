import React from 'react';
import { Sliders, Upload, Clock, Image as ImageIcon, Settings } from 'lucide-react';
import { decorEmoji } from '../../../utils/themeColors';

interface BasicSettingsTabProps {
  settings: any;
  showEmoji: boolean;
  onUpdateSettings: any;
  siteLogoUrl: any;
  siteLogoText: any;
  setSiteLogoText: any;
  siteLogoInputRef: any;
  setSiteLogoUrl: any;
  themeColor: any;
  setThemeColor: any;
  setShowDecorativeEmojis: any;
  showDecorativeEmojis: any;
  siteTitle: any;
  setSiteTitle: any;
  editionNumber: any;
  setEditionNumber: any;
  subTitle: any;
  setSubTitle: any;
  academicYear: any;
  setAcademicYear: any;
  openHoursDay1: any;
  setOpenHoursDay1: any;
  openHoursDay2: any;
  setOpenHoursDay2: any;
  gymCustomName: any;
  setGymCustomName: any;
  hallCustomName: any;
  setHallCustomName: any;
  gymOperationMode: any;
  setGymOperationMode: any;
  hallOperationMode: any;
  setHallOperationMode: any;
  footerTitle: any;
  setFooterTitle: any;
  footerSubtitle: any;
  setFooterSubtitle: any;
  votingFormUrl: any;
  setVotingFormUrl: any;
  votingButtonLabel: any;
  setVotingButtonLabel: any;
  countdownsList: any;
  activeCountdownId: any;
  setActiveCountdownId: any;
  setCountdownsList: any;
  setSettingsSuccess: any;
}

export const BasicSettingsTab: React.FC<BasicSettingsTabProps> = ({
  settings,
  showEmoji,
  onUpdateSettings,
  siteLogoUrl,
  siteLogoText,
  setSiteLogoText,
  siteLogoInputRef,
  setSiteLogoUrl,
  themeColor,
  setThemeColor,
  setShowDecorativeEmojis,
  showDecorativeEmojis,
  siteTitle,
  setSiteTitle,
  editionNumber,
  setEditionNumber,
  subTitle,
  setSubTitle,
  academicYear,
  setAcademicYear,
  openHoursDay1,
  setOpenHoursDay1,
  openHoursDay2,
  setOpenHoursDay2,
  gymCustomName,
  setGymCustomName,
  hallCustomName,
  setHallCustomName,
  gymOperationMode,
  setGymOperationMode,
  hallOperationMode,
  setHallOperationMode,
  footerTitle,
  setFooterTitle,
  footerSubtitle,
  setFooterSubtitle,
  votingFormUrl,
  setVotingFormUrl,
  votingButtonLabel,
  setVotingButtonLabel,
  countdownsList,
  activeCountdownId,
  setActiveCountdownId,
  setCountdownsList,
  setSettingsSuccess
}) => (
  <div className="space-y-5">
                  {/* 1. Module Visibility */}
                  <div className="p-4 bg-theme-soft rounded-2xl space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="font-black text-slate-900 text-xs sm:text-sm flex items-center gap-1.5">
                        <Sliders className="w-4 h-4 text-theme" />
                        <span>各機能の公開 / 公開準備中 切り替え</span>
                      </div>
                      <span className="text-[10px] bg-white text-theme px-2 py-0.5 rounded font-black">
                        即時反映
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-700 font-medium">
                      準備中の機能は、一般来場者のメニューから「準備中画面」が表示されます（管理者は準備中でもプレビュー・確認できます）。
                    </p>
          
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
                      {(
                        [
                          {
                            key: 'congestionList',
                            label: 'ブース一覧',
                            desc: '全ブースの一覧と混雑度'
                          },
                          { key: 'map', label: '校内マップ', desc: 'フロア別配置図' },
                          {
                            key: 'timelineSchedule',
                            label: 'タイムスケジュール',
                            desc: 'ステージ・公演の進行表'
                          },
                          {
                            key: 'bulletinBoard',
                            label: '来場者・公式掲示板',
                            desc: '写真・コメント投稿'
                          },
                          {
                            key: 'stampRally',
                            label: '校内スタンプラリー',
                            desc: 'QR/コード読取ラリー'
                          },
                          {
                            key: 'lostAndFound',
                            label: '落とし物・忘れ物情報',
                            desc: '拾得物の登録・検索'
                          },
                          {
                            key: 'geoGuessr',
                            label: '校内ジオゲッサー',
                            desc: '写真から校内の場所当て'
                          },
                          {
                            key: 'faq',
                            label: 'よくある質問',
                            desc: '来場者向けQ&A'
                          }
                        ] as const
                      ).map((mod) => {
                        const isVisible = settings?.moduleVisibility?.[mod.key] ?? true;
                        return (
                          <div
                            key={mod.key}
                            className={`p-3 rounded-xl flex items-center justify-between transition-all ${
                              isVisible ? 'bg-white shadow-2xs' : 'bg-white/60 opacity-75'
                            }`}
                          >
                            <div className="min-w-0 pr-2">
                              <div className="font-black text-slate-800 flex items-center gap-1.5">
                                <span>{mod.label}</span>
                                <span
                                  className={`text-[9px] font-black px-1.5 py-0.5 rounded ${
                                    isVisible
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-amber-100 text-amber-800'
                                  }`}
                                >
                                  {isVisible ? '公開中' : `準備中${decorEmoji(' 🚧', showEmoji)}`}
                                </span>
                              </div>
                              <div className="text-[10px] text-slate-500 font-medium truncate">
                                {mod.desc}
                              </div>
                            </div>
          
                            <button
                              type="button"
                              onClick={() => {
                                if (!onUpdateSettings || !settings) return;
                                const updatedVisibility = {
                                  ...settings.moduleVisibility,
                                  [mod.key]: !isVisible
                                };
                                onUpdateSettings({ moduleVisibility: updatedVisibility });
                              }}
                              className={`px-2.5 py-1.5 rounded-lg font-black text-[11px] shrink-0 cursor-pointer transition-all ${
                                isVisible
                                  ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                  : 'bg-amber-500 text-white hover:bg-amber-600'
                              }`}
                            >
                              {isVisible ? '公開中' : '準備中に設定'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
          
                  {/* 2. Global Portal Settings Form */}
                  <form
                    noValidate
                    onSubmit={(e) => e.preventDefault()}
                    className="p-4 bg-slate-50 rounded-2xl space-y-4"
                  >
                    <div className="font-black text-slate-800 text-xs sm:text-sm flex items-center gap-1.5">
                      <Settings className="w-4 h-4 text-theme" />
                      <span>サイト基本情報・ヘッダー・開催時間・テーマ編集</span>
                    </div>
          
                    {/* Site Logo Setting */}
                    <div className="p-3 bg-white rounded-xl space-y-2">
                      <label className="font-black text-slate-700 flex items-center gap-1.5">
                        <ImageIcon className="w-4 h-4 text-theme" />
                        <span>ポータルロゴ（文字アイコン または 画像アップロード）</span>
                      </label>
                      <div className="flex flex-wrap items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-theme text-white font-black text-lg flex items-center justify-center shadow-xs shrink-0 overflow-hidden">
                          {siteLogoUrl ? (
                            <img
                              src={siteLogoUrl}
                              alt="Site Logo"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span>{siteLogoText || '祭'}</span>
                          )}
                        </div>
          
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="text"
                            maxLength={2}
                            value={siteLogoText}
                            onChange={(e) => setSiteLogoText(e.target.value)}
                            placeholder="祭"
                            className="w-16 p-2 bg-slate-100 rounded-lg font-black text-center text-sm"
                            title="ロゴ文字（1〜2文字）"
                          />
          
                          <input
                            type="file"
                            ref={siteLogoInputRef}
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const reader = new FileReader();
                              reader.onload = (ev) => {
                                if (typeof ev.target?.result === 'string') {
                                  setSiteLogoUrl(ev.target.result);
                                }
                              };
                              reader.readAsDataURL(file);
                              e.target.value = '';
                            }}
                            className="hidden"
                          />
          
                          <button
                            type="button"
                            onClick={() => siteLogoInputRef.current?.click()}
                            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>ロゴ画像を選択</span>
                          </button>
          
                          {siteLogoUrl && (
                            <button
                              type="button"
                              onClick={() => setSiteLogoUrl(undefined)}
                              className="px-2.5 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg font-bold cursor-pointer"
                            >
                              画像を解除
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
          
                    {/* Theme Color & Visual Style Setting */}
                    <div className="p-4 bg-white rounded-2xl shadow-2xs space-y-4">
                      <div className="space-y-2">
                        <label className="font-black text-slate-800 flex items-center justify-between">
                          <span>ポータル全体のメインカラー（自由指定）</span>
                          <span className="text-[11px] font-mono text-slate-500 uppercase">
                            {themeColor}
                          </span>
                        </label>
                        <p className="text-[11px] text-slate-500">
                          パンフレットやポスターのテーマカラーに合わせて自由に選択できます（単色＋モノトーン構成が最も洗練されます）。
                        </p>
          
                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          <label className="flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer transition-colors">
                            <input
                              type="color"
                              value={(themeColor || '').startsWith('#') ? themeColor : '#1E293B'}
                              onChange={(e) => setThemeColor(e.target.value)}
                              className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent p-0"
                            />
                            <span className="text-xs font-bold text-slate-800">色を選ぶ</span>
                          </label>
          
                          <input
                            type="text"
                            value={themeColor}
                            onChange={(e) => setThemeColor(e.target.value)}
                            placeholder="#1E293B"
                            maxLength={7}
                            className="w-28 px-3 py-2 bg-slate-100 rounded-xl font-mono text-xs font-bold text-slate-800 uppercase focus:outline-hidden focus:ring-2 focus:ring-slate-400"
                          />
          
                          <div className="flex items-center gap-1.5">
                            {[
                              { hex: '#18181B', name: 'モノトーン黒' },
                              { hex: '#1D4ED8', name: 'ロイヤルブルー' },
                              { hex: '#0F766E', name: 'ディープティール' },
                              { hex: '#B91C1C', name: 'クリムゾンレッド' },
                              { hex: '#4338CA', name: 'インディゴ' }
                            ].map((swatch) => (
                              <button
                                key={swatch.hex}
                                type="button"
                                title={swatch.name}
                                onClick={() => setThemeColor(swatch.hex)}
                                style={{ backgroundColor: swatch.hex }}
                                className={`w-7 h-7 rounded-full transition-transform cursor-pointer ${
                                  (themeColor || '').toUpperCase() === swatch.hex
                                    ? 'scale-110 ring-2 ring-offset-2 ring-slate-800'
                                    : 'opacity-80 hover:opacity-100'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
          
                      {/* 装飾絵文字の表示ON/OFFスイッチ */}
                      <div className="pt-3 flex items-center justify-between gap-3 bg-slate-50 p-3 rounded-xl">
                        <div>
                          <div className="font-black text-slate-800 text-xs">
                            装飾用の絵文字表示（カテゴリ・混雑度など）
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            OFFにすると絵文字を非表示にし、シンプルなドットと文字だけのデザインになります
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowDecorativeEmojis((prev) => !prev)}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer shrink-0 ${
                            showDecorativeEmojis
                              ? 'bg-slate-800 text-white'
                              : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                          }`}
                        >
                          {showDecorativeEmojis ? 'ON（表示する）' : 'OFF（シンプル表示）'}
                        </button>
                      </div>
                    </div>
          
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="font-black text-slate-700">サイトタイトル</label>
                        <input
                          value={siteTitle}
                          onChange={(e) => setSiteTitle(e.target.value)}
                          className="w-full p-2.5 bg-white rounded-xl font-bold mt-1"
                        />
                      </div>
          
                      <div>
                        <label className="font-black text-slate-700">回数（数字）</label>
                        <input
                          type="number"
                          value={editionNumber}
                          onChange={(e) => setEditionNumber(Number(e.target.value))}
                          className="w-full p-2.5 bg-white rounded-xl font-bold mt-1"
                        />
                      </div>
          
                      <div>
                        <label className="font-black text-slate-700">
                          サブタイトル / スローガン・テーマ
                        </label>
                        <input
                          value={subTitle}
                          onChange={(e) => setSubTitle(e.target.value)}
                          className="w-full p-2.5 bg-white rounded-xl font-bold mt-1"
                        />
                      </div>
          
                      <div>
                        <label className="font-black text-slate-700">開催年度表記</label>
                        <input
                          value={academicYear}
                          onChange={(e) => setAcademicYear(e.target.value)}
                          className="w-full p-2.5 bg-white rounded-xl font-bold mt-1"
                        />
                      </div>
          
                      <div>
                        <label className="font-black text-slate-700">1日目 開催時間（一般公開）</label>
                        <input
                          value={openHoursDay1}
                          onChange={(e) => setOpenHoursDay1(e.target.value)}
                          placeholder="例: 7/11(土) 9:00 - 16:00"
                          className="w-full p-2.5 bg-white rounded-xl font-bold mt-1"
                        />
                      </div>
          
                      <div>
                        <label className="font-black text-slate-700">2日目 開催時間（一般公開）</label>
                        <input
                          value={openHoursDay2}
                          onChange={(e) => setOpenHoursDay2(e.target.value)}
                          placeholder="例: 7/12(日) 9:00 - 15:30"
                          className="w-full p-2.5 bg-white rounded-xl font-bold mt-1"
                        />
                      </div>
          
                      <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3 bg-white rounded-xl">
                        <div>
                          <label className="font-black text-slate-700 text-[11px]">
                            {decorEmoji('🏟️ ', showEmoji)}体育館の名称
                          </label>
                          <input
                            value={gymCustomName}
                            onChange={(e) => setGymCustomName(e.target.value)}
                            placeholder="第1体育館"
                            className="w-full p-2 bg-slate-100 rounded-lg font-bold mt-1"
                          />
                        </div>
          
                        <div>
                          <label className="font-black text-slate-700 text-[11px]">
                            {decorEmoji('🎬 ', showEmoji)}ホールの名称
                          </label>
                          <input
                            value={hallCustomName}
                            onChange={(e) => setHallCustomName(e.target.value)}
                            placeholder="ホール"
                            className="w-full p-2 bg-slate-100 rounded-lg font-bold mt-1"
                          />
                        </div>
                      </div>
          
                      <div>
                        <label className="font-black text-slate-700">第1体育館標準運用モード</label>
                        <select
                          value={gymOperationMode}
                          onChange={(e) =>
                            setGymOperationMode(
                              e.target.value as 'auto_schedule' | 'manual' | 'paused'
                            )
                          }
                          className="w-full p-2.5 bg-white rounded-xl font-bold mt-1"
                        >
                          <option value="auto_schedule">
                            {decorEmoji('⏱️ ', showEmoji)}定刻自動進行（基本無人のため）
                          </option>
                          <option value="manual">
                            {decorEmoji('🖐️ ', showEmoji)}手動操作モード（ステージ同様）
                          </option>
                          <option value="paused">
                            {decorEmoji('⚠️ ', showEmoji)}緊急一時停止
                          </option>
                        </select>
                      </div>
          
                      <div>
                        <label className="font-black text-slate-700">ホール標準運用モード</label>
                        <select
                          value={hallOperationMode}
                          onChange={(e) =>
                            setHallOperationMode(
                              e.target.value as 'auto_schedule' | 'manual' | 'paused'
                            )
                          }
                          className="w-full p-2.5 bg-white rounded-xl font-bold mt-1"
                        >
                          <option value="auto_schedule">
                            {decorEmoji('⏱️ ', showEmoji)}定刻自動進行（基本無人のため）
                          </option>
                          <option value="manual">
                            {decorEmoji('🖐️ ', showEmoji)}手動操作モード（ステージ同様）
                          </option>
                          <option value="paused">
                            {decorEmoji('⚠️ ', showEmoji)}緊急一時停止
                          </option>
                        </select>
                      </div>
          
                      <div>
                        <label className="font-black text-slate-700">
                          フッタータイトル（主催者表記）
                        </label>
                        <input
                          value={footerTitle}
                          onChange={(e) => setFooterTitle(e.target.value)}
                          className="w-full p-2.5 bg-white rounded-xl font-bold mt-1"
                        />
                      </div>
          
                      <div>
                        <label className="font-black text-slate-700">フッターサブタイトル</label>
                        <input
                          value={footerSubtitle}
                          onChange={(e) => setFooterSubtitle(e.target.value)}
                          className="w-full p-2.5 bg-white rounded-xl font-bold mt-1"
                        />
                      </div>
          
                      <div>
                        <label className="font-black text-slate-700">
                          投票フォームURL（Googleフォーム等）
                        </label>
                        <input
                          value={votingFormUrl}
                          onChange={(e) => setVotingFormUrl(e.target.value)}
                          placeholder="https://forms.gle/..."
                          className="w-full p-2.5 bg-white rounded-xl font-bold mt-1 font-mono"
                        />
                      </div>
          
                      <div>
                        <label className="font-black text-slate-700">投票ボタンのラベル名</label>
                        <input
                          value={votingButtonLabel}
                          onChange={(e) => setVotingButtonLabel(e.target.value)}
                          className="w-full p-2.5 bg-white rounded-xl font-bold mt-1"
                        />
                      </div>
                    </div>
          
                    {/* 3 Configurable Countdowns */}
                    <div className="p-4 bg-white rounded-2xl space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="font-black text-slate-900 text-xs sm:text-sm flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-theme" />
                          <span>カウントダウン設定（最大3件保持・ホーム表示を1件選択）</span>
                        </div>
                        <span className="text-[10px] text-theme bg-theme-soft px-2 py-0.5 rounded font-black">
                          終了後も勝手に切替わりません
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600">
                        ホーム画面に表示したいカウントダウンのラジオボタンを選択してください。3つの目標日時・タイトルを自由に保持できます。
                      </p>
          
                      <div className="space-y-2.5 pt-1">
                        {countdownsList.map((cd, index) => {
                          const isSelected = activeCountdownId === cd.id;
                          return (
                            <div
                              key={cd.id}
                              className={`p-3 rounded-xl transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                                isSelected ? 'bg-theme-soft ring-2 ring-theme shadow-2xs' : 'bg-slate-50'
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <label className="flex items-center gap-2 cursor-pointer">
                                  <input
                                    type="radio"
                                    name="activeCountdownGroup"
                                    checked={isSelected}
                                    onChange={() => setActiveCountdownId(cd.id)}
                                    className="w-4 h-4 cursor-pointer"
                                  />
                                  <span
                                    className={`text-xs font-black ${
                                      isSelected ? 'text-theme' : 'text-slate-700'
                                    }`}
                                  >
                                    スロット {index + 1} {isSelected && '(ホーム表示中)'}
                                  </span>
                                </label>
                              </div>
          
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1 max-w-xl">
                                <input
                                  type="text"
                                  placeholder="カウントダウン名（例: 南高祭 開催まで）"
                                  value={cd.title}
                                  onChange={(e) => {
                                    const updated = countdownsList.map((item) =>
                                      item.id === cd.id ? { ...item, title: e.target.value } : item
                                    );
                                    setCountdownsList(updated);
                                  }}
                                  className="w-full p-2 bg-white rounded-lg text-xs font-bold text-slate-800"
                                />
                                <input
                                  type="datetime-local"
                                  value={(cd.targetTime || '').slice(0, 16)}
                                  onChange={(e) => {
                                    const updated = countdownsList.map((item) =>
                                      item.id === cd.id ? { ...item, targetTime: e.target.value } : item
                                    );
                                    setCountdownsList(updated);
                                  }}
                                  className="w-full p-2 bg-white rounded-lg text-xs font-bold text-slate-800"
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
          
                    <div className="flex justify-end pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (!onUpdateSettings) return;
                          const activeSlot =
                            countdownsList.find((c) => c.id === activeCountdownId) || countdownsList[0];
          
                          onUpdateSettings({
                            siteTitle: siteTitle.trim() || '南高祭 公式ポータル',
                            logoText: siteLogoText.trim() || '祭',
                            logoUrl: siteLogoUrl,
                            themeColor,
                            showDecorativeEmojis,
                            editionNumber: Number(editionNumber) || 74,
                            subTitle,
                            academicYear,
                            footerTitle,
                            footerSubtitle,
                            votingFormUrl,
                            votingButtonLabel,
                            openHoursDay1,
                            openHoursDay2,
                            publicHours: `${openHoursDay1} / ${openHoursDay2}`,
                            gymCustomName,
                            hallCustomName,
                            gymOperationMode,
                            hallOperationMode,
                            activeCountdownId,
                            countdownLabel: activeSlot?.title || '南高祭 開催まで',
                            countdownTargetDate: activeSlot?.targetTime || '2026-07-11T09:00:00',
                            countdowns: countdownsList
                          });
                          setSettingsSuccess(
                            '基本設定・開催時間・カウントダウンを保存・更新しました！'
                          );
                          setTimeout(() => setSettingsSuccess(''), 3000);
                        }}
                        className="px-6 py-2.5 bg-theme hover:bg-theme-dark text-white font-black rounded-xl shadow-xs transition-all cursor-pointer"
                      >
                        基本設定・開催時間・カウントダウンを保存
                      </button>
                    </div>
                  </form>
                </div>
);
