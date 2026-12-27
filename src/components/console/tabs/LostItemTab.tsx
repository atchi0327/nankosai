import React from 'react';
import { LostItemCategory } from '../../../types';
import { PackageSearch, CheckCircle2 } from 'lucide-react';
import { decorEmoji } from '../../../utils/themeColors';

interface LostItemTabProps {
  lostSuccess: any;
  handleRegisterLostItem: (e: React.FormEvent) => void;
  lostTitle: any;
  setLostTitle: any;
  lostCategory: any;
  setLostCategory: any;
  showEmoji: boolean;
  lostLocation: any;
  setLostLocation: any;
  lostTime: any;
  setLostTime: any;
  lostStorage: any;
  setLostStorage: any;
  lostItems: any;
  onUpdateLostItemStatus: any;
}

export const LostItemTab: React.FC<LostItemTabProps> = ({
  lostSuccess,
  handleRegisterLostItem,
  lostTitle,
  setLostTitle,
  lostCategory,
  setLostCategory,
  showEmoji,
  lostLocation,
  setLostLocation,
  lostTime,
  setLostTime,
  lostStorage,
  setLostStorage,
  lostItems,
  onUpdateLostItemStatus
}) => (
  <div className="space-y-4 text-xs">
              {lostSuccess && (
                <div className="p-3 bg-emerald-50 rounded-xl font-black text-emerald-800 flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{lostSuccess}</span>
                </div>
              )}

              <form onSubmit={handleRegisterLostItem} className="p-4 bg-slate-50 rounded-2xl space-y-3">
                <div className="font-black text-slate-800 text-xs sm:text-sm flex items-center gap-1.5">
                  <PackageSearch className="w-4 h-4 text-theme" />
                  <span>忘れ物・落とし物 新規登録</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    required
                    placeholder="品名（例: 黒色折りたたみ傘）"
                    value={lostTitle}
                    onChange={(e) => setLostTitle(e.target.value)}
                    className="p-2.5 bg-white rounded-xl font-bold"
                  />
                  <select
                    value={lostCategory}
                    onChange={(e) => setLostCategory(e.target.value as LostItemCategory)}
                    className="p-2.5 bg-white rounded-xl font-bold"
                  >
                    <option value="umbrella">
                      {decorEmoji('☔ ', showEmoji)}傘・レイングッズ
                    </option>
                    <option value="electronics">
                      {decorEmoji('📱 ', showEmoji)}電子機器・スマホ・充電器
                    </option>
                    <option value="wallet_card">
                      {decorEmoji('👛 ', showEmoji)}財布・定期・カード
                    </option>
                    <option value="stationery">
                      {decorEmoji('✏️ ', showEmoji)}文房具・ノート・筆箱
                    </option>
                    <option value="clothing">
                      {decorEmoji('👕 ', showEmoji)}衣類・タオル・帽子
                    </option>
                    <option value="keys_accessory">
                      {decorEmoji('🔑 ', showEmoji)}鍵・アクセサリー・装飾品
                    </option>
                    <option value="other">
                      {decorEmoji('📦 ', showEmoji)}その他
                    </option>
                  </select>
                  <input
                    placeholder="拾得場所（例: 体育館前通路）"
                    value={lostLocation}
                    onChange={(e) => setLostLocation(e.target.value)}
                    className="p-2.5 bg-white rounded-xl font-bold"
                  />
                  <input
                    placeholder="拾得時間（例: 13:20頃）"
                    value={lostTime}
                    onChange={(e) => setLostTime(e.target.value)}
                    className="p-2.5 bg-white rounded-xl font-bold"
                  />
                  <div className="sm:col-span-2">
                    <input
                      placeholder="保管場所（例: 本部総合案内所 本館1F）"
                      value={lostStorage}
                      onChange={(e) => setLostStorage(e.target.value)}
                      className="w-full p-2.5 bg-white rounded-xl font-bold"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2 bg-theme hover:bg-theme-dark text-white font-black rounded-xl cursor-pointer"
                  >
                    落とし物を登録する
                  </button>
                </div>
              </form>

              <div className="space-y-1.5">
                <h4 className="font-black text-slate-800">登録済み忘れ物一覧（返却対応）</h4>
                {lostItems.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 bg-slate-50 rounded-xl flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-black text-slate-800 flex items-center gap-2">
                        <span>{item.title}</span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                            item.status === 'stored'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {item.status === 'stored' ? '保管中' : '返却済'}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 font-medium">
                        場所: {item.foundLocation} | 保管: {item.storageLocation}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateLostItemStatus(
                          item.id,
                          item.status === 'stored' ? 'returned' : 'stored'
                        )
                      }
                      className="px-2.5 py-1 bg-white hover:bg-slate-100 rounded-lg font-bold text-slate-700 shrink-0 cursor-pointer"
                    >
                      {item.status === 'stored' ? '返却済みにする' : '保管中に戻す'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
);
