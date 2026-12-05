import React, { useState } from 'react';
import { Booth, Building, UserSession, FestivalSettings } from '../types';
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
  Store
} from 'lucide-react';
import { soundManager } from '../utils/soundEffects';
import { getThemePalette, decorEmoji } from '../utils/themeColors';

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
  buildings = [],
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
      stage: 'クラブ'
    };
    return map[cat] || cat;
  };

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
      '脱出ゲーム': '🧪'
    };
    return iconMap[normalized] || '🎪';
  };

  const theme = getThemePalette(settings?.themeColor || themeColor);

  const handleViewMap = (boothId: string) => {
    soundManager.playPop();
    if (typeof onViewOnMap === 'function') onViewOnMap(boothId);
    else if (typeof onViewBoothOnMap === 'function') onViewBoothOnMap(boothId);
  };

  const handleOpenDetail = (booth: Booth) => {
    if (typeof onOpenBoothDetail === 'function') onOpenBoothDetail(booth);
    else if (typeof onSelectBoothForDetail === 'function') onSelectBoothForDetail(booth);
  };

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedBuilding, setSelectedBuilding] = useState<string>('all');
  const [selectedCongestionFilter, setSelectedCongestionFilter] = useState<string>('all');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [onlyStamps, setOnlyStamps] = useState(false);
  const [excludedAllergens, setExcludedAllergens] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('nankosai_excluded_allergens');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [sortBy, setSortBy] = useState<'recommended' | 'waitTimeAsc' | 'favorites' | 'name'>(
    'recommended'
  );

  const allergenOptions = ['卵', '乳', '小麦', 'そば', '落花生', 'えび', 'かに', 'くるみ', '大豆'];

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
    { id: 'all', label: '全カテゴリー' },
    { id: '屋台', label: '屋台', emoji: '🍳' },
    { id: 'クラブ', label: 'クラブ', emoji: '🎨' },
    { id: '有志団体', label: '有志団体', emoji: '✨' },
    { id: '飲食店', label: '飲食店', emoji: '☕' },
    { id: 'お化け屋敷', label: 'お化け屋敷', emoji: '👻' },
    { id: '縁日', label: '縁日', emoji: '🎯' },
    { id: 'アトラクション', label: 'アトラクション', emoji: '🎪' },
    { id: 'カジノ', label: 'カジノ', emoji: '♠️' },
    { id: '脱出ゲーム', label: '脱出ゲーム', emoji: '🧪' }
  ];

  // Filtering with Intelligent Japanese Fuzzy Search
  const filteredBooths = booths.filter((booth) => {
    if (searchTerm.trim()) {
      const query = searchTerm.trim();
      const targets = [
        booth.name,
        booth.organization,
        booth.description,
        booth.locationName,
        booth.category,
        booth.priceRange || '',
        ...booth.menuOrHighlights,
        ...(booth.menuItems || []).map(
          (m) => `${m.name} ${m.description \vert{}\vert{} ''}${m.allergens.join(' ')}`
        )
      ].join(' ');

      if (!matchFuzzyText(targets, query)) {
        return false;
      }
    }

    if (selectedCategory !== 'all' && booth.category !== selectedCategory) {
      return false;
    }

    if (selectedBuilding !== 'all' && booth.buildingId !== selectedBuilding) {
      return false;
    }

    if (selectedCongestionFilter !== 'all' && booth.congestion !== selectedCongestionFilter) {
      return false;
    }

    if (onlyFavorites && !favorites.includes(booth.id)) {
      return false;
    }

    if (onlyStamps && !booth.hasStamp) {
      return false;
    }

    if (excludedAllergens.length > 0) {
      const items = booth.menuItems || [];
      if (items.length === 0) {
        return false;
      }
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
    if (b.congestion === 'vacant') score += 100;
    else if (b.congestion === 'moderate') score += 60;
    else if (b.congestion === 'crowded') score += 20;
    else if (b.congestion === 'very_crowded') score += 5;
    else if (b.congestion === 'sold_out') score -= 50;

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

  const sortedBooths = [...filteredBooths].sort((a, b) => {
    if (sortBy === 'recommended') {
      const pA = congestionPriority[a.congestion] ?? 99;
      const pB = congestionPriority[b.congestion] ?? 99;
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
          <div className="p-1.5 rounded-lg bg-white text-slate-500 shadow-2xs">
            {isGuideOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        {isGuideOpen && (
          <div className="p-4 sm:p-5 bg-white space-y-3.5">
            <div className="flex flex-wrap gap-2 pb-1">
              <button
                onClick={() => setOpenGuideSection('food')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  openGuideSection === 'food'
                    ? `${theme.primaryBg} text-white shadow-xs`
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {decorEmoji('🍔', showEmoji)}ブース・飲食ルール
              </button>
              <button
                onClick={() => setOpenGuideSection('waste')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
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
              onClick={() => setSearchTerm('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500 hover:text-slate-700 bg-slate-200/80 px-2 py-0.5 rounded-md cursor-pointer"
            >
              クリア
            </button>
          )}
        </div>

        {/* Category Horizontal Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat.id
                  ? `${theme.primaryBg} text-white shadow-xs`
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat.emoji ? `${decorEmoji(cat.emoji, showEmoji)}${cat.label}` : cat.label}
            </button>
          ))}
        </div>

        {/* Filters and Sort Dropdowns */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            {/* Building Filter */}
            <select
              value={selectedBuilding}
              onChange={(e) => setSelectedBuilding(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-bold text-slate-700 focus:ring-2 focus:ring-theme"
            >
              <option value="all">全校舎・エリア</option>
              {buildings.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>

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
              onClick={() => setOnlyFavorites(!onlyFavorites)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${ onlyFavorites ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200' }`} > <Heart className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-rose-600 text-rose-600' : ''}`} />
              <span>お気に入り ({favorites.length})</span>
            </button>

            {/* Toggle Stamp Spots Only */}
            <button
              onClick={() => setOnlyStamps(!onlyStamps)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                onlyStamps
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Award className="w-3.5 h-3.5 text-amber-600" />
              <span>スタンプ対象のみ</span>
            </button>
          </div>

          {/* Sort Control */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
              <ArrowUpDown className="w-3.5 h-3.5" /> 並び替え:
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-theme"
            >
              <option value="recommended">{decorEmoji('✨', showEmoji)}おすすめ順（空き状況・人気度）</option>
              <option value="favorites">{decorEmoji('★', showEmoji)}お気に入り数が多い順</option>
              <option value="name">50音順</option>
            </select>
          </div>
        </div>

        {/* Allergen Exclusion Filter */}
        <div className="pt-2 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Utensils className="w-3.5 h-3.5 text-theme" />
              アレルギー除外絞り込み（選択したアレルゲンを含まないメニューがあるブースを表示）
            </span>
            {excludedAllergens.length > 0 && (
              <button
                type="button"
                onClick={clearExcludedAllergens}
                className="text-[11px] font-bold text-rose-600 hover:text-rose-700 cursor-pointer"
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
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    isSelected
                      ? `${theme.primaryBg} text-white shadow-xs`
                      :
