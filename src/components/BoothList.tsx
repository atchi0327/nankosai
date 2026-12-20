import React, { useState } from 'react';
import {
  Booth,
  Building,
  UserSession,
  FestivalSettings,
  isCongestionHidden
} from '../types';
import { FESTIVAL_OFFICIAL_GUIDE } from '../data/initialData';
import { CongestionBadge } from './CongestionBadge';
import { matchFuzzyText } from '../utils/searchFuzzy';
import {
  Search,
  MapPin,
  Heart,
  Utensils,
  ArrowUpDown,
  Sliders,
  ChevronDown,
  ChevronUp,
  Award,
  BookOpen,
  MessageCircle,
  Store,
  CheckCircle2,
  AlertTriangle,
  Info,
  Link2
} from 'lucide-react';
import { getThemePalette, decorEmoji } from '../utils/themeColors';

type SortOption = 'recommended' | 'favorites' | 'name';

const toSafeExternalUrl = (url?: string): string | null => {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-z]+:/i.test(trimmed)) return null;
  return `https://${trimmed}`;
};

const formatLastUpdated = (value?: string): string => {
  if (!value) return '-';
  if (/^\d{4}-\d{2}-\d{2}T/.test(value)) {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) {
      return date.toLocaleTimeString('ja-JP', {
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  }
  return value;
};

interface BoothListProps {
  booths: Booth[];
  buildings?: Building[];
  favorites: string[];
  currentUser?: UserSession | null;
  themeColor?: string;
  settings?: FestivalSettings;
  onToggleFavorite: (boothId: string) => void;
  onViewOnMap?: (boothId: string) => void;
  onViewBoothOnMap?: (boothId: string) => void;
  onOpenBoothDetail?: (booth: Booth) => void;
  onSelectBoothForDetail?: (booth: Booth) => void;
  onOpenStaffConsole?: (
    tab: 'booth' | 'schedule' | 'lost_item' | 'bulletin' | 'emergency' | 'stamp' | 'settings',
    boothId?: string
  ) => void;
}

export const BoothList: React.FC<BoothListProps> = ({
  booths,
  favorites = [],
  currentUser,
  themeColor,
  settings,
  onToggleFavorite,
  onViewOnMap,
  onViewBoothOnMap,
  onOpenBoothDetail,
  onSelectBoothForDetail,
  onOpenStaffConsole
}) => {
  const showEmoji = Boolean(settings?.showDecorativeEmojis);

  const normalizeBoothCategory = (cat?: string): string => {
    if (!cat) return '有志団体';
    const map: Record<string, string> = {
      food: '飲食店',
      rest: '飲食店',
      attraction: 'アトラクション',
      exhibition: 'クラブ',
      stage: 'クラブ',
      '自動販売機': '施設',
      '公衆電話': '施設'
    };
    return map[cat] || cat;
  };

  const isFacilityBooth = (booth: Booth): boolean =>
    normalizeBoothCategory(booth.category) === '施設';

  const isBoothCongestionHidden = (booth: Booth): boolean =>
    isCongestionHidden({
      category: normalizeBoothCategory(booth.category) as Booth['category']
    });
  
  const isBoothCongestionHidden = (booth: Booth): boolean =>
    isCongestionHidden({
      category: normalizeBoothCategory(booth.category) as Booth['category']
    });

  const getCategoryIcon = (category?: string, customIcon?: string): string => {
    if (customIcon && customIcon !== '🎪') return customIcon;
    const normalized = normalizeBoothCategory(category);
    const iconMap: Record<string, string> = {
      '屋台': '🍳',
      'クラブ': '🎨',
      '有志団体': '✨',
      '飲食店': '☕',
      'お化け屋敷': '👻',
      '縁日': '🎯',
      'アトラクション': '🎪',
      'カジノ': '♠️',
      '脱出ゲーム': '🧪',
      '施設': '🏢'
    };
    return iconMap[normalized] || '🎪';
  };

  const theme = getThemePalette(settings?.themeColor || themeColor);

  const handleViewMap = (boothId: string) => {
    if (typeof onViewOnMap === 'function') onViewOnMap(boothId);
    else if (typeof onViewBoothOnMap === 'function') onViewBoothOnMap(boothId);
  };

  const handleOpenDetail = (booth: Booth) => {
    if (typeof onOpenBoothDetail === 'function') onOpenBoothDetail(booth);
    else if (typeof onSelectBoothForDetail === 'function') onSelectBoothForDetail(booth);
  };

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedBuilding, setSelectedBuilding] = useState<string>('all');
  const [selectedCongestionFilter, setSelectedCongestionFilter] = useState<string>('all');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [onlyStamps, setOnlyStamps] = useState(false);
  const [includeUnregistered, setIncludeUnregistered] = useState(true);
  const [excludedAllergens, setExcludedAllergens] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('nankosai_excluded_allergens');
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [sortBy, setSortBy] = useState<SortOption>('recommended');

  const allergenOptions = ['卵', '乳', '小麦', 'そば', '落花生', 'えび', 'かに', 'くるみ', '大豆'];

  const toggleCategory = (catId: string) => {
    if (catId === 'all') {
      setSelectedCategories([]);
      return;
    }
    setSelectedCategories((prev) =>
      prev.includes(catId) ? prev.filter((c) => c !== catId) : [...prev, catId]
    );
  };

  const toggleExcludedAllergen = (allergen: string) => {
    setExcludedAllergens((prev) => {
      const next = prev.includes(allergen)
        ? prev.filter((a) => a !== allergen)
        : [...prev, allergen];
      try {
        localStorage.setItem('nankosai_excluded_allergens', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const clearExcludedAllergens = () => {
    setExcludedAllergens([]);
    try {
      localStorage.removeItem('nankosai_excluded_allergens');
    } catch {}
  };

  // Accordion state for official rules
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [openGuideSection, setOpenGuideSection] = useState<'food' | 'waste'>('food');
  const activeGuide = settings?.officialGuide || FESTIVAL_OFFICIAL_GUIDE;

  const categories: { id: string; label: string; emoji?: string }[] = [
    { id: '屋台', label: '屋台', emoji: '🍳' },
    { id: '飲食店', label: '飲食店', emoji: '☕' },
    { id: 'クラブ', label: 'クラブ', emoji: '🎨' },
    { id: '有志団体', label: '有志団体', emoji: '✨' },
    { id: 'お化け屋敷', label: 'お化け屋敷', emoji: '👻' },
    { id: '縁日', label: '縁日', emoji: '🎯' },
    { id: 'アトラクション', label: 'アトラクション', emoji: '🎪' },
    { id: 'カジノ', label: 'カジノ', emoji: '♠️' },
    { id: '脱出ゲーム', label: '脱出ゲーム', emoji: '🧪' },
    { id: '施設', label: '施設', emoji: '🏢' }
  ];

  // Filtering with Intelligent Japanese Fuzzy Search
  const filteredBooths = booths.filter((booth) => {
    if (searchTerm.trim()) {
      const query = searchTerm.trim();
      const targets = [
        booth.name,
        booth.organization || '',
        booth.description,
        booth.locationName,
        normalizeBoothCategory(booth.category),
        booth.priceRange || '',
        ...(booth.menuOrHighlights || []),
        ...(booth.menuItems || []).map(
          (m) => `${m.name} ${m.description || ''} ${(m.allergens || []).join(' ')}`
        )
      ].join(' ');

      if (!matchFuzzyText(targets, query)) {
        return false;
      }
    }

    if (
      selectedCategories.length > 0 &&
      !selectedCategories.includes(normalizeBoothCategory(booth.category))
    ) {
      return false;
    }

    if (selectedBuilding !== 'all' && booth.buildingId !== selectedBuilding) {
      return false;
    }

    if (selectedCongestionFilter !== 'all') {
      if (isBoothCongestionHidden(booth) || booth.congestion !== selectedCongestionFilter) {
        return false;
      }
    }

    if (onlyFavorites && !favorites.includes(booth.id)) {
      return false;
    }

    if (onlyStamps && !booth.hasStamp) {
      return false;
    }

    if (excludedAllergens.length > 0) {
      const items = booth.menuItems || [];

      // メニュー未登録の団体は「未登録も含める」がONならすべて表示（飲食・非飲食問わず）
      if (items.length === 0) {
        return includeUnregistered;
      }

      // 選択したアレルゲンを含まない販売中メニューが1つでもあれば表示
      const hasSafeMenu = items.some((item) => {
        if (item.isSoldOut) return false;
        const itemAllergens = item.allergens || [];
        return !excludedAllergens.some((excluded) =>
          itemAllergens.some((a) => a.includes(excluded))
        );
      });
      if (!hasSafeMenu) {
        return false;
      }
    }

    return true;
  });

  const calculateRecommendedScore = (b: Booth) => {
    let score = 0;
    if (!isBoothCongestionHidden(b)) {
      if (b.congestion === 'vacant') score += 100;
      else if (b.congestion === 'moderate') score += 60;
      else if (b.congestion === 'crowded') score += 20;
      else if (b.congestion === 'very_crowded') score += 5;
      else if (b.congestion === 'sold_out') score -= 50;
    }

    score += (b.favoriteCount || 0) * 0.5;
    return score;
  };

  const congestionPriority: Record<string, number> = {
    vacant: 1,
    moderate: 2,
    crowded: 3,
    very_crowded: 4,
    sold_out: 5
  };

  const getRecommendedPriority = (b: Booth) => {
    // 施設だけおすすめ順で一番後ろに配置（完売 / 終了より前にしたい場合は sold_out を 6、ここを 5 に変更）
    if (normalizeBoothCategory(b.category) === '施設') return 100;
    return congestionPriority[b.congestion] ?? 99;
  };

  const sortedBooths = [...filteredBooths].sort((a, b) => {
    // アレルギー絞り込み中は、対応メニュー登録済みの団体を未登録団体より先に表示
    if (excludedAllergens.length > 0) {
      const aUnregistered = (a.menuItems || []).length === 0;
      const bUnregistered = (b.menuItems || []).length === 0;
      if (aUnregistered !== bUnregistered) {
        return aUnregistered ? 1 : -1;
      }
    }

    const totalGroupCount = booths.filter((b) => !isFacilityBooth(b)).length;
    const displayedGroupCount = sortedBooths.filter((b) => !isFacilityBooth(b)).length;
    const displayedFacilityCount = sortedBooths.length - displayedGroupCount;
    
    if (sortBy === 'recommended') {
      const pA = getRecommendedPriority(a);
      const pB = getRecommendedPriority(b);
      if (pA !== pB) {
        return pA - pB;
      }
      return calculateRecommendedScore(b) - calculateRecommendedScore(a);
    }
    if (sortBy === 'favorites') {
      return (b.favoriteCount || 0) - (a.favoriteCount || 0);
    }
    if (sortBy === 'name') {
      return a.name.localeCompare(b.name, 'ja');
    }
    return 0;
  });

  return (
    <div className="space-y-5 animate-fade-in">
      {/* 1. FOOD & WASTE RULES ACCORDION */}
      <div className="bg-white rounded-2xl shadow-xs overflow-hidden">
        <button
          type="button"
          onClick={() => setIsGuideOpen(!isGuideOpen)}
          className="w-full px-5 py-3.5 flex items-center justify-between bg-slate-50/70 hover:bg-slate-100/80 transition-colors text-left cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-theme shrink-0" />
            <div>
              <div className="text-sm font-extrabold text-slate-800">
                ブース飲食ルール・ゴミ分別案内（飲食会場・エコステーション）
              </div>
              <div className="text-xs text-slate-500">
                タップして飲食可能エリア・ゴミ分別方法を確認（全体の観覧・避難要領はホーム画面に掲載）
              </div>
            </div>
          </div>
          <div className="p-1.5 rounded-lg bg-white text-slate-500 shadow-2xs shrink-0">
            {isGuideOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        {isGuideOpen && (
          <div className="p-4 sm:p-5 bg-white space-y-3.5">
            <div className="flex flex-wrap gap-2 pb-1">
              <button
                type="button"
                onClick={() => setOpenGuideSection('food')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  openGuideSection === 'food'
                    ? `${theme.primaryBg} text-white shadow-xs`
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {decorEmoji('🍔', showEmoji)}ブース・飲食ルール
              </button>
              <button
                type="button"
                onClick={() => setOpenGuideSection('waste')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  openGuideSection === 'waste'
                    ? `${theme.primaryBg} text-white shadow-xs`
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {decorEmoji('🌱', showEmoji)}ゴミ分別・エコステーション
              </button>
            </div>

            {openGuideSection === 'food' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                {activeGuide.foodRules.map((r, i) => (
                  <div key={i} className="p-3.5 rounded-xl bg-slate-50">
                    <div className="font-extrabold text-slate-900 mb-1">{r.title}</div>
                    <div className="text-slate-600 leading-relaxed">{r.desc}</div>
                  </div>
                ))}
              </div>
            )}

            {openGuideSection === 'waste' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                {activeGuide.wasteRules.map((r, i) => (
                  <div key={i} className="p-3.5 rounded-xl bg-slate-50">
                    <div className="font-extrabold text-slate-900 mb-1">{r.title}</div>
                    <div className="text-slate-600 leading-relaxed">{r.desc}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 2. SEARCH & FILTER CONTROLS */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="relative">
          <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="ブース名・団体・メニュー・アレルギー・カテゴリ（例: ぷりん, アイス, 焼きそば, ホラー）"
            className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-100/80 text-sm focus:outline-hidden focus:ring-2 focus:ring-theme focus:bg-white transition-colors"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500 hover:text-slate-700 bg-slate-200/80 px-2 py-0.5 rounded-md cursor-pointer"
            >
              クリア
            </button>
          )}
        </div>

        {/* Category Multi-Select Pills */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-slate-500 px-0.5">
            <span>カテゴリー絞り込み（複数選択可）</span>
            {selectedCategories.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedCategories([])}
                className="font-bold text-rose-600 hover:text-rose-700 cursor-pointer"
              >
                選択をすべて解除 ({selectedCategories.length}件選択中)
              </button>
            )}
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            <button
              type="button"
              onClick={() => toggleCategory('all')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                selectedCategories.length === 0
                  ? `${theme.primaryBg} text-white shadow-xs`
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              全カテゴリー
            </button>

            {categories.map((cat) => {
              const isSelected = selectedCategories.includes(cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => toggleCategory(cat.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    isSelected
                      ? `${theme.primaryBg} text-white shadow-xs`
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {isSelected ? '✓ ' : ''}
                  {cat.emoji ? `${decorEmoji(cat.emoji, showEmoji)}${cat.label}` : cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Filters and Sort Dropdowns */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            {/* Congestion Filter */}
            <select
              value={selectedCongestionFilter}
              onChange={(e) => setSelectedCongestionFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-bold text-slate-700 focus:ring-2 focus:ring-theme"
            >
              <option value="all">全混雑状況</option>
              <option value="vacant">{decorEmoji('🟢', showEmoji)}空いている</option>
              <option value="moderate">{decorEmoji('🟡', showEmoji)}やや混雑</option>
              <option value="crowded">{decorEmoji('🟠', showEmoji)}混雑中</option>
              <option value="very_crowded">{decorEmoji('🔴', showEmoji)}大行列</option>
              <option value="sold_out">{decorEmoji('🟣', showEmoji)}完売 / 終了</option>
            </select>

            {/* Toggle Favorites Only */}
            <button
              type="button"
              onClick={() => setOnlyFavorites(!onlyFavorites)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                onlyFavorites
                  ? 'bg-rose-100 text-rose-700'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Heart
                className={`w-3.5 h-3.5 shrink-0 ${onlyFavorites ? 'fill-rose-600 text-rose-600' : ''}`}
              />
              <span>お気に入り ({favorites.length})</span>
            </button>
          </div>

          {/* Sort Control */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-medium flex items-center gap-1 whitespace-nowrap">
              <ArrowUpDown className="w-3.5 h-3.5 shrink-0" /> 並び替え:
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-theme"
            >
              <option value="recommended">
                {decorEmoji('✨', showEmoji)}おすすめ順（空き状況・人気度）
              </option>
              <option value="favorites">
                {decorEmoji('★', showEmoji)}お気に入り数が多い順
              </option>
              <option value="name">50音順</option>
            </select>
          </div>
        </div>

        {/* Allergen Exclusion Filter */}
        <div className="pt-2 space-y-2">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Utensils className="w-3.5 h-3.5 text-theme shrink-0" />
              <span>アレルギー除外絞り込み（対象外メニューがあるブースを表示）</span>
            </span>
            {excludedAllergens.length > 0 && (
              <button
                type="button"
                onClick={clearExcludedAllergens}
                className="text-[11px] font-bold text-rose-600 hover:text-rose-700 whitespace-nowrap cursor-pointer"
              >
                アレルギー選択を解除
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {allergenOptions.map((allergen) => {
              const isSelected = excludedAllergens.includes(allergen);
              return (
                <button
                  key={allergen}
                  type="button"
                  onClick={() => toggleExcludedAllergen(allergen)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    isSelected
                      ? `${theme.primaryBg} text-white shadow-xs`
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {isSelected ? `✓ ${allergen} 除外` : allergen}
                </button>
              );
            })}
          </div>

          {excludedAllergens.length > 0 && (
            <label className="inline-flex items-center gap-2 pt-1 text-[11px] font-bold text-slate-600 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={includeUnregistered}
                onChange={(e) => setIncludeUnregistered(e.target.checked)}
                className="rounded text-theme focus:ring-theme"
              />
              <span>メニュー未登録の団体も表示する（飲食以外はそのまま表示・飲食店は店頭確認）</span>
            </label>
          )}
        </div>
      </div>

      {/* 3. BOOTH COUNT & RECOMMENDED INFO */}
      <div className="flex items-center justify-between text-xs text-slate-500 px-1">
        <div>
          {displayedGroupCount === 0 && displayedFacilityCount > 0 ? (
            <>
              表示中: 施設{' '}
              <span className="font-extrabold text-slate-800">{displayedFacilityCount}</span> 件
            </>
          ) : (
            <>
              表示中:{' '}
              <span className="font-extrabold text-slate-800">{displayedGroupCount}</span> 団体
              {displayedFacilityCount > 0 && (
                <span className="ml-1 text-slate-400">
                  （＋施設 {displayedFacilityCount} 件）
                </span>
              )}{' '}
              / 全 {totalGroupCount} 団体
            </>
          )}
        </div>
      </div>

      {/* 4. BOOTH GRID CARDS */}
      {sortedBooths.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl shadow-xs space-y-3">
          <Utensils className="w-10 h-10 text-slate-300 mx-auto" />
          <div className="text-base font-bold text-slate-700">該当するブースが見つかりませんでした</div>
          <p className="text-xs text-slate-400">
            検索キーワードやフィルター条件を変更してお試しください。
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchTerm('');
              setSelectedCategories([]);
              setSelectedBuilding('all');
              setSelectedCongestionFilter('all');
              setOnlyFavorites(false);
              setOnlyStamps(false);
              clearExcludedAllergens();
            }}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
          >
            フィルターをリセット
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sortedBooths.map((booth) => {
            const isFav = favorites.includes(booth.id);
            const hideCongestion = isBoothCongestionHidden(booth);
            const orgLabel = (booth.organization || '').trim();
            const canStaffEdit =
              currentUser &&
              (currentUser.role === 'admin' ||
                (currentUser.role === 'booth_staff' && currentUser.assignedBoothId === booth.id));

            const normalizedCat = normalizeBoothCategory(booth.category);
            const items = booth.menuItems || [];
            const isFoodCategory = normalizedCat === '屋台' || normalizedCat === '飲食店';
            const safeMenuItems =
              excludedAllergens.length > 0
                ? items.filter((item) => {
                    if (item.isSoldOut) return false;
                    const itemAllergens = item.allergens || [];
                    return !excludedAllergens.some((excluded) =>
                      itemAllergens.some((a) => a.includes(excluded))
                    );
                  })
                : [];
            const isUnregistered = excludedAllergens.length > 0 && items.length === 0;
            const instagramUrl = toSafeExternalUrl(booth.sns?.instagram);
            const twitterUrl = toSafeExternalUrl(booth.sns?.twitter);
            const websiteUrl = toSafeExternalUrl(booth.sns?.website);

            return (
              <div
                key={booth.id}
                onClick={() => handleOpenDetail(booth)}
                className="bg-white rounded-2xl shadow-xs hover:shadow-md transition-all cursor-pointer overflow-hidden flex flex-col justify-between group"
              >
                <div className="p-4 sm:p-5 space-y-3">
                  {/* Top Bar: Icon, Name, Category, Favorites & SNS */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-3 min-w-0">
                      {booth.logoUrl ? (
                        <div className="w-24 h-12 rounded-xl bg-slate-50 flex items-center justify-center overflow-hidden shrink-0 group-hover:scale-105 transition-transform">
                          <img
                            src={booth.logoUrl}
                            alt={`${orgLabel || booth.name} ロゴ`}
                            className="w-full h-full object-contain"
                          />
                        </div>
                      ) : showEmoji ? (
                        <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-2xl shrink-0 group-hover:scale-105 transition-transform">
                          {getCategoryIcon(booth.category, booth.logoIcon)}
                        </div>
                      ) : (
                        <div className="w-11 h-11 rounded-xl bg-theme-soft text-theme flex items-center justify-center shrink-0">
                          <Store className="w-5 h-5" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[11px] font-black px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 whitespace-nowrap">
                            {normalizedCat}
                          </span>
                          {orgLabel && (
                            <span className="text-[11px] font-bold text-slate-400">
                              {orgLabel}
                            </span>
                          )}
                          {booth.hasStamp && (
                            <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 inline-flex items-center gap-0.5 whitespace-nowrap">
                              <Award className="w-3 h-3 text-amber-600 shrink-0" /> スタンプ
                            </span>
                          )}
                        </div>
                        <h3 className="font-extrabold text-base text-slate-900 group-hover:text-theme transition-colors line-clamp-1 mt-0.5">
                          {booth.name}
                        </h3>
                      </div>
                    </div>

                    {/* Top Right Action: Favorite & SNS Icons */}
                    <div
                      className="flex items-center gap-1.5 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {instagramUrl && (
                        <a
                          href={instagramUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="公式Instagram"
                          aria-label="公式Instagram"
                          className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 hover:opacity-90 text-white flex items-center justify-center transition-opacity shadow-xs"
                        >
                          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                          </svg>
                        </a>
                      )}
                      {twitterUrl && (
                        <a
                          href={twitterUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="公式X"
                          aria-label="公式X"
                          className="w-8 h-8 rounded-full bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center transition-colors shadow-xs"
                        >
                          <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                          </svg>
                        </a>
                      )}
                      {websiteUrl && (
                        <a
                          href={websiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="公式サイト・外部リンク"
                          aria-label="公式サイト・外部リンク"
                          className="w-8 h-8 rounded-full bg-slate-600 hover:bg-slate-700 text-white flex items-center justify-center transition-colors shadow-xs"
                        >
                          <Link2 className="w-4 h-4" />
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() => onToggleFavorite(booth.id)}
                        className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1 whitespace-nowrap transition-all cursor-pointer ${
                          isFav
                            ? 'bg-rose-50 text-rose-600'
                            : 'bg-slate-100 hover:bg-slate-200/70 text-slate-500'
                        }`}
                      >
                        <Heart
                          className={`w-4 h-4 shrink-0 ${
                            isFav ? 'fill-rose-500 text-rose-500' : 'text-slate-400'
                          }`}
                        />
                        <span>{booth.favoriteCount || 0}</span>
                      </button>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {booth.description}
                  </p>

                  {/* Allergen Filter Status Banner */}
                  {excludedAllergens.length > 0 &&
                    (isUnregistered ? (
                      hideCongestion ? (
                        <div className="text-[11px] font-bold text-slate-600 bg-slate-100 px-3 py-2 rounded-xl flex items-center gap-1.5">
                          <Info className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          <span>商品・アレルゲン未登録（該当する場合は各商品の表示をご確認ください）</span>
                        </div>
                      ) : isFoodCategory ? (
                        <div className="text-[11px] font-bold text-amber-800 bg-amber-50 px-3 py-2 rounded-xl flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          <span>メニュー・アレルゲン未登録（店頭でご確認ください）</span>
                        </div>
                      ) : (
                        <div className="text-[11px] font-bold text-slate-600 bg-slate-100 px-3 py-2 rounded-xl flex items-center gap-1.5">
                          <Info className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          <span>メニュー未登録（飲食提供がある場合は店頭でご確認ください）</span>
                        </div>
                      )
                    ) : safeMenuItems.length > 0 ? (
                      <div className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-3 py-2 rounded-xl flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span className="line-clamp-2">
                          対応メニューあり: {safeMenuItems.map((m) => m.name).join('、')}
                        </span>
                      </div>
                    ) : null)}

                  {/* Highlights / Menu Preview Tags */}
                  {booth.menuOrHighlights && booth.menuOrHighlights.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {booth.menuOrHighlights.slice(0, 3).map((item, idx) => (
                        <span
                          key={idx}
                          className="text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-600"
                        >
                          {item}
                        </span>
                      ))}
                      {booth.menuOrHighlights.length > 3 && (
                        <span className="text-[10px] text-slate-400 font-bold self-center">
                          +{booth.menuOrHighlights.length - 3}品
                        </span>
                      )}
                    </div>
                  )}

                  {/* Congestion Status & Wait Time Badge (auto-hidden for facilities) */}
                  {!hideCongestion && (
                    <div className="p-3 rounded-xl bg-slate-50 flex items-center justify-between gap-2">
                      <CongestionBadge
                        level={booth.congestion}
                        waitTimeMinutes={booth.waitTimeMinutes}
                        size="sm"
                      />
                      <div className="text-[11px] text-slate-500 font-medium whitespace-nowrap">
                        更新: {formatLastUpdated(booth.lastUpdated)}
                      </div>
                    </div>
                  )}

                  {booth.statusMessage && (
                    <div className="text-xs font-bold text-slate-700 bg-slate-100/80 px-3 py-2 rounded-xl flex items-center gap-2">
                      {showEmoji ? (
                        <span className="text-sm shrink-0">💬</span>
                      ) : (
                        <MessageCircle className="w-3.5 h-3.5 text-theme shrink-0" />
                      )}
                      <span className="line-clamp-1">{booth.statusMessage}</span>
                    </div>
                  )}
                </div>

                {/* Card Footer: Location & Direct Action Buttons */}
                <div
                  className="px-4 py-3 bg-slate-50 flex items-center justify-between gap-2 text-xs"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center gap-1.5 font-bold text-slate-700 min-w-0">
                    <MapPin className="w-3.5 h-3.5 text-theme shrink-0" />
                    <span className="truncate">{booth.locationName}</span>
                  </div>

                  <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                    {canStaffEdit && onOpenStaffConsole && (
                      <button
                        type="button"
                        onClick={() => onOpenStaffConsole('booth', booth.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] flex items-center gap-1 shadow-xs whitespace-nowrap cursor-pointer"
                      >
                        <Sliders className="w-3 h-3 shrink-0" />
                        <span>{hideCongestion ? '詳細編集' : '混雑編集'}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleViewMap(booth.id)}
                      className="px-2.5 py-1.5 rounded-lg bg-theme-soft text-theme hover:opacity-85 font-extrabold text-[11px] flex items-center gap-1 whitespace-nowrap transition-all active:scale-95 cursor-pointer"
                    >
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span>マップで確認</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenDetail(booth)}
                      className={`px-3 py-1.5 rounded-lg ${theme.primaryBg} ${theme.primaryHoverBg} text-white font-bold text-[11px] whitespace-nowrap transition-colors cursor-pointer`}
                    >
                      詳細を見る
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
