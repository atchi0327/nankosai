import React, { useState, useMemo } from 'react';
import {
  PackageSearch,
  Search,
  Plus,
  MapPin,
  Clock,
  CheckCircle2,
  AlertCircle,
  Building,
  X,
  Lock,
  Umbrella,
  Smartphone,
  CreditCard,
  Key,
  Shirt,
  BookOpen,
  Package
} from 'lucide-react';
import {
  LostItem,
  LostItemCategory,
  LostItemStatus,
  UserSession,
  FestivalSettings
} from '../types';
import { getThemePalette, decorEmoji } from '../utils/themeColors';

interface LostAndFoundProps {
  lostItems: LostItem[];
  currentUser: UserSession | null;
  themeColor?: string;
  settings?: FestivalSettings;
  onOpenLogin: () => void;
  onAddLostItem: (item: Omit<LostItem, 'id' | 'registeredAt'>) => void;
  onUpdateStatus: (itemId: string, status: LostItemStatus) => void;
  onViewLocationOnMap?: (locationName: string) => void;
}

const CATEGORY_MAP: Record<LostItemCategory, { label: string; icon: string }> = {
  umbrella: { label: '傘・雨具', icon: '☂️' },
  electronics: { label: '電子機器・充電器', icon: '📱' },
  wallet_card: { label: '財布・カード・定期', icon: '🪪' },
  keys_accessory: { label: '鍵・アクセサリー', icon: '🔑' },
  clothing: { label: '衣類・タオル', icon: '🧥' },
  stationery: { label: '文房具・本', icon: '✏️' },
  other: { label: 'その他', icon: '📦' }
};

const renderCategoryLucideIcon = (category: LostItemCategory) => {
  const iconClass = 'w-4 h-4 text-slate-600';
  switch (category) {
    case 'umbrella':
      return <Umbrella className={iconClass} />;
    case 'electronics':
      return <Smartphone className={iconClass} />;
    case 'wallet_card':
      return <CreditCard className={iconClass} />;
    case 'keys_accessory':
      return <Key className={iconClass} />;
    case 'clothing':
      return <Shirt className={iconClass} />;
    case 'stationery':
      return <BookOpen className={iconClass} />;
    default:
      return <Package className={iconClass} />;
  }
};

export const LostAndFound: React.FC<LostAndFoundProps> = ({
  lostItems,
  currentUser,
  themeColor,
  settings,
  onOpenLogin,
  onAddLostItem,
  onUpdateStatus
}) => {
  const theme = getThemePalette(themeColor);
  const showEmoji = Boolean(settings?.showDecorativeEmojis);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<LostItemCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'stored' | 'returned'>('stored');
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);

  // Registration modal state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<LostItemCategory>('umbrella');
  const [description, setDescription] = useState('');
  const [foundLocation, setFoundLocation] = useState('');
  const [foundTime, setFoundTime] = useState('');
  const [storageLocation, setStorageLocation] = useState('本部総合案内所（本館1F正面エントランス）');
  const [reportedBy, setReportedBy] = useState('');
  const [photoEmoji, setPhotoEmoji] = useState('☂️');
  const [formError, setFormError] = useState('');

  const filteredItems = useMemo(() => {
    return lostItems.filter((item) => {
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const matchesQuery =
          item.title.toLowerCase().includes(query) ||
          item.description.toLowerCase().includes(query) ||
          item.foundLocation.toLowerCase().includes(query) ||
          item.storageLocation.toLowerCase().includes(query) ||
          CATEGORY_MAP[item.category]?.label.toLowerCase().includes(query);
        if (!matchesQuery) return false;
      }

      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }

      if (statusFilter !== 'all' && item.status !== statusFilter) {
        return false;
      }

      return true;
    });
  }, [lostItems, searchTerm, selectedCategory, statusFilter]);

  const storedCount = lostItems.filter((i) => i.status === 'stored').length;
  const returnedCount = lostItems.filter((i) => i.status === 'returned').length;

  const handleOpenRegisterModal = () => {
    if (!currentUser) {
      onOpenLogin();
      return;
    }
    setFormError('');
    setReportedBy(currentUser.displayName || '関係者スタッフ');
    setIsRegisterModalOpen(true);
  };

  const handleSubmitRegistration = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!title.trim() || !foundLocation.trim()) {
      setFormError('品名と拾得場所を入力してください');
      return;
    }

    onAddLostItem({
      title: title.trim(),
      category,
      description: description.trim() || '特記事項なし',
      foundLocation: foundLocation.trim(),
      foundTime: foundTime.trim() || '本日',
      storageLocation: storageLocation.trim() || '本部総合案内所（本館1Fエントランス）',
      status: 'stored',
      reportedBy: reportedBy.trim() || currentUser?.displayName || '関係者スタッフ',
      photoEmoji: photoEmoji || CATEGORY_MAP[category].icon
    });

    setTitle('');
    setDescription('');
    setFoundLocation('');
    setFoundTime('');
    setReportedBy('');
    setIsRegisterModalOpen(false);
  };

  return (
    <div id="lost-and-found-section" className="space-y-4 sm:space-y-5">
      {/* Header Card */}
      <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2 flex-wrap">
              <PackageSearch className="w-6 h-6 text-theme" />
              <span>忘れ物・落とし物センター</span>
              <span className="text-xs font-black bg-theme-soft text-theme px-3 py-0.5 rounded-full">
                保管中: {storedCount}件
              </span>
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              拾得物はすべて<strong>本部総合案内所（本館1Fエントランス）</strong>にて安全に保管しています。心当たりのある方は受付までお越しください。
            </p>
          </div>

          {currentUser && (
            <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
              <button
                onClick={handleOpenRegisterModal}
                className={`px-4 py-2.5 ${theme.primaryBg} ${theme.primaryHoverBg} text-white rounded-2xl text-xs sm:text-sm font-black shadow-xs flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer`}
              >
                <Plus className="w-4 h-4" />
                <span>拾得物を登録する</span>
              </button>
            </div>
          )}
        </div>

        {/* Info Callout */}
        <div className="p-3.5 bg-slate-50 rounded-2xl flex items-start gap-2.5 text-xs text-slate-700">
          <Building className="w-4 h-4 text-theme shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong className="text-slate-900">受取窓口:</strong> 本館1F 正面エントランス『本部総合案内所』にて受け付けています（身元確認のため、学生証や本人確認書類をお持ちください）。
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="space-y-3 pt-1">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            {/* Search Input */}
            <div className="sm:col-span-6 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="lost-item-search-input"
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="忘れ物を検索（例: 傘, バッテリー, 鍵...）"
                className="w-full pl-10 pr-9 py-2.5 bg-slate-100/80 rounded-xl text-xs sm:text-sm placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-theme focus:outline-hidden transition-all font-medium"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Category Dropdown */}
            <div className="sm:col-span-3">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as any)}
                className="w-full px-3 py-2.5 bg-slate-100/80 rounded-xl text-xs sm:text-sm font-bold text-slate-800 focus:bg-white focus:ring-2 focus:ring-theme focus:outline-hidden transition-colors"
              >
                <option value="all">
                  {decorEmoji('📦', showEmoji)}全カテゴリー ({lostItems.length})
                </option>
                {(Object.keys(CATEGORY_MAP) as LostItemCategory[]).map((cat) => (
                  <option key={cat} value={cat}>
                    {decorEmoji(CATEGORY_MAP[cat].icon, showEmoji)}
                    {CATEGORY_MAP[cat].label}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Dropdown */}
            <div className="sm:col-span-3">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="w-full px-3 py-2.5 bg-slate-100/80 rounded-xl text-xs sm:text-sm font-bold text-slate-800 focus:bg-white focus:ring-2 focus:ring-theme focus:outline-hidden transition-colors"
              >
                <option value="stored">
                  {decorEmoji('🟢', showEmoji)}本部保管中のみ ({storedCount})
                </option>
                <option value="all">
                  {decorEmoji('📁', showEmoji)}すべて表示（返却済み含む: {lostItems.length}）
                </option>
                <option value="returned">
                  {decorEmoji('✅', showEmoji)}返却済みのみ ({returnedCount})
                </option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Lost Items Grid */}
      {filteredItems.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center shadow-xs space-y-2">
          <PackageSearch className="w-10 h-10 text-slate-300 mx-auto" />
          <h4 className="font-bold text-slate-800 text-base">該当する落とし物・忘れ物は見つかりませんでした</h4>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            お探しの物品が未届出の場合もあります。お気軽に『本部総合案内所』へ直接お問い合わせください。
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
          {filteredItems.map((item) => {
            const isStored = item.status === 'stored';
            const catInfo = CATEGORY_MAP[item.category] || { label: 'その他', icon: '📦' };

            return (
              <div
                key={item.id}
                id={`lost-item-card-${item.id}`}
                className={`rounded-3xl p-4 sm:p-5 transition-all flex flex-col justify-between space-y-3.5 ${
                  isStored
                    ? 'bg-white shadow-xs hover:shadow-md'
                    : 'bg-slate-50/80 opacity-75 shadow-2xs'
                }`}
              >
                <div className="space-y-3">
                  {/* Card Top: Status badge, Category, Found Time */}
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      {showEmoji ? (
                        <span className="text-2xl">{item.photoEmoji || catInfo.icon}</span>
                      ) : (
                        <span className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
                          {renderCategoryLucideIcon(item.category)}
                        </span>
                      )}
                      <span
                        className={`text-xs font-black px-2.5 py-1 rounded-full flex items-center gap-1.5 ${
                          isStored
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-200/80 text-slate-600'
                        }`}
                      >
                        {isStored ? (
                          <>
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            本部にて保管中
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-slate-500" />
                            本人返却済み
                          </>
                        )}
                      </span>
                    </div>

                    <div className="text-[11px] font-mono font-bold text-slate-500 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{item.foundTime}</span>
                    </div>
                  </div>

                  {/* Title & Description */}
                  <div>
                    <h3 className="font-black text-sm sm:text-base text-slate-900">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  {/* Location Details */}
                  <div className="space-y-1.5 bg-slate-50 p-3 rounded-2xl text-xs">
                    <div className="flex items-center gap-2 text-slate-700">
                      <MapPin className="w-3.5 h-3.5 text-theme shrink-0" />
                      <span>
                        <strong className="text-slate-900">拾得場所:</strong> {item.foundLocation}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-700">
                      <Building className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span>
                        <strong className="text-slate-900">保管場所:</strong> {item.storageLocation}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer Action */}
                <div className="pt-1 flex items-center justify-between text-xs">
                  <span className="text-slate-400 text-[11px]">届出: {item.reportedBy}</span>
                  {isStored && (
                    <button
                      onClick={() => {
                        if (!currentUser) {
                          onOpenLogin();
                          return;
                        }
                        onUpdateStatus(item.id, 'returned');
                      }}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-theme-soft text-slate-700 hover:text-theme rounded-xl font-bold text-xs transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>返却済みにする</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Staff Registration Modal */}
      {isRegisterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95">
            <div className="p-4 sm:p-5 bg-slate-900 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
                  <Lock className="w-5 h-5 text-theme" />
                </div>
                <div>
                  <h3 className="font-black text-sm sm:text-base">【関係者専用】拾得物の届出・登録</h3>
                  <p className="text-xs text-white/75">登録者: {currentUser?.displayName || '関係者'}</p>
                </div>
              </div>
              <button
                onClick={() => setIsRegisterModalOpen(false)}
                className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitRegistration} className="p-4 sm:p-6 overflow-y-auto space-y-4">
              {formError && (
                <div className="p-3 bg-red-50 text-red-700 rounded-xl text-xs font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Category & Emoji */}
              <div className={showEmoji ? 'grid grid-cols-2 gap-3' : 'space-y-1.5'}>
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">カテゴリー</label>
                  <select
                    value={category}
                    onChange={(e) => {
                      const newCat = e.target.value as LostItemCategory;
                      setCategory(newCat);
                      setPhotoEmoji(CATEGORY_MAP[newCat].icon);
                    }}
                    className="w-full px-3 py-2.5 bg-slate-100/80 rounded-xl text-xs sm:text-sm font-bold text-slate-800 focus:bg-white focus:ring-2 focus:ring-theme focus:outline-hidden"
                  >
                    {(Object.keys(CATEGORY_MAP) as LostItemCategory[]).map((catKey) => (
                      <option key={catKey} value={catKey}>
                        {decorEmoji(CATEGORY_MAP[catKey].icon, showEmoji)}
                        {CATEGORY_MAP[catKey].label}
                      </option>
                    ))}
                  </select>
                </div>

                {showEmoji && (
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">アイコン絵文字</label>
                    <input
                      type="text"
                      value={photoEmoji}
                      onChange={(e) => setPhotoEmoji(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-100/80 rounded-xl text-center text-lg focus:bg-white focus:ring-2 focus:ring-theme focus:outline-hidden"
                    />
                  </div>
                )}
              </div>

              {/* Title */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">物品名・品目（必須）</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="例: 紺色の折りたたみ傘（ワンタッチ式）"
                  required
                  className="w-full px-3.5 py-2.5 bg-slate-100/80 rounded-xl text-xs sm:text-sm font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-theme focus:outline-hidden"
                />
              </div>

              {/* Found Location & Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">拾得場所（必須）</label>
                  <input
                    type="text"
                    value={foundLocation}
                    onChange={(e) => setFoundLocation(e.target.value)}
                    placeholder="例: 本館1F 傘立て付近"
                    required
                    className="w-full px-3.5 py-2.5 bg-slate-100/80 rounded-xl text-xs sm:text-sm font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-theme focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">拾得日時</label>
                  <input
                    type="text"
                    value={foundTime}
                    onChange={(e) => setFoundTime(e.target.value)}
                    placeholder="例: 14:30頃"
                    className="w-full px-3.5 py-2.5 bg-slate-100/80 rounded-xl text-xs sm:text-sm font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-theme focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">特徴・詳細</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  placeholder="例: 持ち手に星のチャームが付いています。ケース付き。"
                  className="w-full px-3.5 py-2 bg-slate-100/80 rounded-xl text-xs sm:text-sm font-medium text-slate-800 focus:bg-white focus:ring-2 focus:ring-theme focus:outline-hidden"
                />
              </div>

              {/* Storage Location */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">保管場所</label>
                <input
                  type="text"
                  value={storageLocation}
                  onChange={(e) => setStorageLocation(e.target.value)}
                  placeholder="本部総合案内所（本館1Fエントランス）"
                  className="w-full px-3.5 py-2 bg-slate-100/80 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-theme focus:outline-hidden"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsRegisterModalOpen(false)}
                  className="w-1/3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs cursor-pointer"
                >
                  キャンセル
                </button>
                <button
                  type="submit"
                  className="w-2/3 py-2.5 bg-theme hover:bg-theme-dark text-white font-black rounded-xl text-xs shadow-xs transition-all active:scale-98 cursor-pointer"
                >
                  拾得物を登録する
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
