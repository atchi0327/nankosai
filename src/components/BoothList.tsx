import React, { useState } from 'react';
import { Booth, Building, CongestionLevel, UserSession, BoothCategory } from '../types';
import { FESTIVAL_OFFICIAL_GUIDE } from '../data/initialData';
import { CongestionBadge } from './CongestionBadge';
import { matchFuzzyText } from '../utils/searchFuzzy';
import {
  Search,
  MapPin,
  Heart,
  Sparkles,
  Utensils,
  HelpCircle,
  Clock,
  ArrowUpDown,
  Filter,
  Users,
  Sliders,
  Info,
  ChevronDown,
  ChevronUp,
  Globe,
  ExternalLink,
  Award,
  BookOpen,
  Trash2
} from 'lucide-react';
import { soundManager } from '../utils/soundEffects';

interface BoothListProps {
  booths: Booth[];
  buildings?: Building[];
  favorites: string[];
  currentUser?: UserSession | null;
  onToggleFavorite: (boothId: string) => void;
  onViewOnMap?: (boothId: string) => void;
  onViewBoothOnMap?: (boothId: string) => void;
  onOpenBoothDetail?: (booth: Booth) => void;
  onSelectBoothForDetail?: (booth: Booth) => void;
  onOpenStaffConsole?: (tab: 'booth' | 'schedule' | 'lost_item' | 'bulletin' | 'emergency' | 'stamp' | 'settings', boothId?: string) => void;
}

export const BoothList: React.FC<BoothListProps> = ({
  booths,
  buildings = FESTIVAL_OFFICIAL_GUIDE ? [] : [],
  favorites = [],
  currentUser,
  onToggleFavorite,
  onViewOnMap,
  onViewBoothOnMap,
  onOpenBoothDetail,
  onSelectBoothForDetail,
  onOpenStaffConsole
}) => {
  const handleViewMap = (boothId: string) => {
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
  const [excludedAllergens, setExcludedAllergens] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'recommended' | 'waitTimeAsc' | 'favorites' | 'name'>('recommended');

  const allergenOptions = ['卵', '乳', '小麦', 'そば', '落花生', 'えび', 'かに', 'くるみ', '大豆'];

  const toggleExcludedAllergen = (allergen: string) => {
    setExcludedAllergens((prev) =>
      prev.includes(allergen) ? prev.filter((a) => a !== allergen) : [...prev, allergen]
    );
  };

  // Accordion state for official rules
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [openGuideSection, setOpenGuideSection] = useState<'waste' | 'food' | 'stage' | 'evac'>('waste');

  const categories: { id: string; label: string; icon?: string }[] = [
    { id: 'all', label: '全カテゴリー' },
    { id: '屋台', label: '🍳 屋台' },
    { id: 'クラブ', label: '🎺 クラブ' },
    { id: '有志団体', label: '✨ 有志団体' },
    { id: '飲食店', label: '☕ 飲食店' },
    { id: 'お化け屋敷', label: '👻 お化け屋敷' },
    { id: '縁日', label: '🎯 縁日' },
    { id: 'アトラクション', label: '🎪 アトラクション' },
    { id: 'カジノ', label: '♠️ カジノ' },
    { id: '脱出ゲーム', label: '🧪 脱出ゲーム' }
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
        ...(booth.menuItems || []).map((m) => `${m.name} ${m.description || ''} ${m.allergens.join(' ')}`)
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

  // Smart Recommended Score Calculation:
  // Vacancy (+100) > Moderate (+60) > Crowded (+20) > Very Crowded (0) > Sold out (-50)
  // + Favorite count weighting + wait time penalty
  const calculateRecommendedScore = (b: Booth) => {
    let score = 0;
    if (b.congestion === 'vacant') score += 100;
    else if (b.congestion === 'moderate') score += 60;
    else if (b.congestion === 'crowded') score += 20;
    else if (b.congestion === 'very_crowded') score += 5;
    else if (b.congestion === 'sold_out') score -= 50;

    // Favorites weight
    score += (b.favoriteCount || 0) * 0.5;
    // Wait time penalty
    score -= (b.waitTimeMinutes || 0) * 1.5;

    return score;
  };

  const congestionPriority: Record<string, number> = {
    vacant: 1,
    moderate: 2,
    crowded: 3,
    very_crowded: 4,
    sold_out: 5,
  };

  // Sorting
  const sortedBooths = [...filteredBooths].sort((a, b) => {
    if (sortBy === 'recommended') {
      const pA = congestionPriority[a.congestion] ?? 99;
      const pB = congestionPriority[b.congestion] ?? 99;
      if (pA !== pB) {
        return pA - pB;
      }
      return calculateRecommendedScore(b) - calculateRecommendedScore(a);
    }
    if (sortBy === 'waitTimeAsc') {
      return a.waitTimeMinutes - b.waitTimeMinutes;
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
      {/* 1. OFFICIAL FESTIVAL GUIDELINES ACCORDION */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <button
          onClick={() => setIsGuideOpen(!isGuideOpen)}
          className="w-full px-5 py-4 flex items-center justify-between bg-gradient-to-r from-slate-50 to-rose-50/40 hover:bg-slate-100 transition-colors text-left"
        >
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-[#FF6B6B]" />
            <div>
              <div className="text-sm font-extrabold text-slate-800">
                南高祭 公式ガイド＆マナー案内（ゴミ分別・模擬店・ステージ）
              </div>
              <div className="text-xs text-slate-500">
                タップしてエコステーション分別方法・飲食ルール・避難手順を確認
              </div>
            </div>
          </div>
          <div className="p-1 rounded-lg bg-white border border-slate-200 text-slate-500">
            {isGuideOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        {isGuideOpen && (
          <div className="p-5 border-t border-slate-200 bg-white space-y-4">
            {/* Guide Section Tabs */}
            <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-3">
              <button
                onClick={() => setOpenGuideSection('waste')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  openGuideSection === 'waste'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                🌱 ゴミ分別・エコステーション
              </button>
              <button
                onClick={() => setOpenGuideSection('food')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  openGuideSection === 'food'
                    ? 'bg-amber-500 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                🍔 模擬店・飲食ルール
              </button>
              <button
                onClick={() => setOpenGuideSection('stage')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  openGuideSection === 'stage'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                🎭 ステージ観覧の注意点
              </button>
              <button
                onClick={() => setOpenGuideSection('evac')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  openGuideSection === 'evac'
                    ? 'bg-red-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                🚨 避難手順・救護室
              </button>
            </div>

            {/* Guide Content Bodies */}
            {openGuideSection === 'waste' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {FESTIVAL_OFFICIAL_GUIDE.wasteRules.map((r, i) => (
                  <div key={i} className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-100">
                    <div className="font-extrabold text-emerald-900 mb-1">{r.title}</div>
                    <div className="text-emerald-700 leading-relaxed">{r.desc}</div>
                  </div>
                ))}
              </div>
            )}

            {openGuideSection === 'food' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                {FESTIVAL_OFFICIAL_GUIDE.foodRules.map((r, i) => (
                  <div key={i} className="p-3 rounded-xl bg-amber-50/60 border border-amber-100">
                    <div className="font-extrabold text-amber-900 mb-1">{r.title}</div>
                    <div className="text-amber-700 leading-relaxed">{r.desc}</div>
                  </div>
                ))}
              </div>
            )}

            {openGuideSection === 'stage' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                {FESTIVAL_OFFICIAL_GUIDE.stageRules.map((r, i) => (
                  <div key={i} className="p-3 rounded-xl bg-indigo-50/60 border border-indigo-100">
                    <div className="font-extrabold text-indigo-900 mb-1">{r.title}</div>
                    <div className="text-indigo-700 leading-relaxed">{r.desc}</div>
                  </div>
                ))}
              </div>
            )}

            {openGuideSection === 'evac' && (
              <div className="p-3.5 rounded-xl bg-red-50/70 border border-red-100 space-y-2 text-xs">
                <div className="font-extrabold text-red-900 flex items-center gap-1.5">
                  <span>{FESTIVAL_OFFICIAL_GUIDE.evacuationGuide.title}</span>
                  <span className="bg-red-200 text-red-800 px-2 py-0.5 rounded text-[10px]">
                    指定避難場所: {FESTIVAL_OFFICIAL_GUIDE.evacuationGuide.assemblyPoint}
                  </span>
                </div>
                <ul className="list-disc list-inside space-y-1 text-red-800">
                  {FESTIVAL_OFFICIAL_GUIDE.evacuationGuide.instructions.map((inst, idx) => (
                    <li key={idx}>{inst}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 2. SEARCH & FILTER CONTROLS */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-4">
        {/* Search Bar with AI-Like Japanese Matching */}
        <div className="relative">
          <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="ブース名・団体・メニュー・アレルギー・カテゴリ（例: ぷりん, アイス, 焼きそば, ホラー）"
            className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-[#FF6B6B] focus:border-transparent"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-600 bg-slate-200 px-2 py-0.5 rounded-md"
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
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedCategory === cat.id
                  ? 'bg-[#FF6B6B] text-white shadow-xs scale-105'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Filters and Sort Dropdowns */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            {/* Building Filter */}
            <select
              value={selectedBuilding}
              onChange={(e) => setSelectedBuilding(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-slate-100 border-none text-xs font-bold text-slate-700 focus:ring-2 focus:ring-[#FF6B6B]"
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
              className="px-3 py-1.5 rounded-lg bg-slate-100 border-none text-xs font-bold text-slate-700 focus:ring-2 focus:ring-[#FF6B6B]"
            >
              <option value="all">全混雑状況</option>
              <option value="vacant">🟢 すぐ体験・購入可</option>
              <option value="moderate">🔵 やや混雑（〜15分）</option>
              <option value="crowded">🟡 混雑（15〜30分）</option>
              <option value="very_crowded">🔴 大混雑（30分以上）</option>
              <option value="sold_out">⚫ 完売・本日分終了</option>
            </select>

            {/* Toggle Favorites Only */}
            <button
              onClick={() => setOnlyFavorites(!onlyFavorites)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                onlyFavorites
                  ? 'bg-rose-100 text-rose-700 border border-rose-300'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-rose-600 text-rose-600' : ''}`} />
              <span>お気に入り ({favorites.length})</span>
            </button>

{/* Toggle Stamp Spots Only */}
            <button
              onClick={() => setOnlyStamps(!onlyStamps)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                onlyStamps
                  ? 'bg-amber-100 text-amber-800 border border-amber-300'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Award className="w-3.5 h-3.5 text-amber-600" />
              <span>スタンプ対象のみ</span>
            </button>
          </div>
        </div>

        {/* Allergen Exclusion Filter */}
        <div className="pt-2.5 border-t border-slate-100 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Utensils className="w-3.5 h-3.5 text-amber-600" />
              アレルギー除外絞り込み（選択したアレルゲンを含まないメニューがあるブースを表示）
            </span>
            {excludedAllergens.length > 0 && (
              <button
                type="button"
                onClick={() => setExcludedAllergens([])}
                className="text-[11px] font-bold text-rose-600 hover:text-rose-700"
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
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {isSelected ? `✓ ${allergen} 除外` : allergen}
                </button>
              );
            })}
          </div>
        </div>

{/* Sort Control */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
              <ArrowUpDown className="w-3.5 h-3.5" /> 並び替え:
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-1.5 rounded-lg bg-slate-100 border-none text-xs font-bold text-slate-800 focus:ring-2 focus:ring-[#FF6B6B]"
            >
              <option value="recommended">✨ おすすめ順（空き状況・人気度）</option>
              <option value="waitTimeAsc">⏱️ 待ち時間が短い順</option>
              <option value="favorites">★ お気に入り数が多い順</option>
              <option value="name">🔤 50音順</option>
            </select>
          </div>
        </div>

        {/* Allergen Exclusion Filter */}
        <div className="pt-2.5 border-t border-slate-100 space-y-2">
          <div className="flex items-center justify-between">
{/* Sort Control */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
              <ArrowUpDown className="w-3.5 h-3.5" /> 並び替え:
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-1.5 rounded-lg bg-slate-100 border-none text-xs font-bold text-slate-800 focus:ring-2 focus:ring-[#FF6B6B]"
            >
              <option value="recommended">✨ おすすめ順（空き状況・人気度）</option>
              <option value="waitTimeAsc">⏱️ 待ち時間が短い順</option>
              <option value="favorites">★ お気に入り数が多い順</option>
              <option value="name">🔤 50音順</option>
            </select>
          </div>
        </div>

        {/* Allergen Exclusion Filter */}
        <div className="pt-2.5 border-t border-slate-100 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Utensils className="w-3.5 h-3.5 text-amber-600" />
              アレルギー除外絞り込み（選択したアレルゲンを含まないメニューがあるブースを表示）
            </span>
            {excludedAllergens.length > 0 && (
              <button
                type="button"
                onClick={() => setExcludedAllergens([])}
                className="text-[11px] font-bold text-rose-600 hover:text-rose-700"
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
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {isSelected ? `✓ ${allergen} 除外` : allergen}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. BOOTH COUNT & RECOMMENDED INFO */}
      <div className="flex items-center justify-between text-xs text-slate-500 px-1">
        <div>
          表示中: <span className="font-extrabold text-slate-800">{sortedBooths.length}</span> 件 / 全 {booths.length} 件
          {sortBy === 'recommended' && (
            <span className="ml-2 text-[11px] text-[#FF6B6B] font-bold">
              ※ 空き状況・お気に入り数・待ち時間から自動スコア化
            </span>
          )}
        </div>
      </div>

      {/* 4. BOOTH GRID CARDS */}
      {sortedBooths.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-3">
          <Utensils className="w-10 h-10 text-slate-300 mx-auto" />
          <div className="text-base font-bold text-slate-700">該当するブースが見つかりませんでした</div>
          <p className="text-xs text-slate-400">検索キーワードやフィルター条件を変更してお試しください。</p>
          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedCategory('all');
              setSelectedBuilding('all');
              setSelectedCongestionFilter('all');
              setOnlyFavorites(false);
              setOnlyStamps(false);
              setExcludedAllergens([]);
            }}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
          >
            フィルターをリセット
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sortedBooths.map((booth) => {
            const isFav = favorites.includes(booth.id);
            const canStaffEdit =
              currentUser &&
              (currentUser.role === 'admin' ||
                (currentUser.role === 'booth_staff' && currentUser.assignedBoothId === booth.id));

            return (
              <div
                key={booth.id}
                onClick={() => handleOpenDetail(booth)}
                className="bg-white rounded-2xl border border-slate-200 hover:border-[#FF6B6B]/60 shadow-xs hover:shadow-md transition-all cursor-pointer overflow-hidden flex flex-col justify-between group"
              >
                <div className="p-4 sm:p-5 space-y-3">
                  {/* Top Bar: Icon, Name, Category, Favorites & SNS */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200 flex items-center justify-center text-2xl shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                        {booth.logoIcon || '🎪'}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                            {booth.category}
                          </span>
                          <span className="text-[11px] font-bold text-slate-400">
                            {booth.organization}
                          </span>
                          {booth.hasStamp && (
                            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 flex items-center gap-0.5">
                              <Award className="w-3 h-3 text-amber-600" /> スタンプ
                            </span>
                          )}
                        </div>
                        <h3 className="font-extrabold text-base text-slate-900 group-hover:text-[#FF6B6B] transition-colors line-clamp-1 mt-0.5">
                          {booth.name}
                        </h3>
                      </div>
                    </div>

                    {/* Top Right Action: Favorite & SNS Icons */}
                    <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                      {/* SNS Buttons if configured */}
                      {booth.sns?.instagram && (
                        <a
                          href={booth.sns.instagram}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="公式Instagram"
                          className="w-8 h-8 rounded-full bg-pink-50 hover:bg-pink-100 text-pink-600 flex items-center justify-center transition-colors border border-pink-200/60"
                        >
                          <span className="text-xs font-black font-mono">IG</span>
                        </a>
                      )}
                      {booth.sns?.twitter && (
                        <a
                          href={booth.sns.twitter}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="公式X (Twitter)"
                          className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center justify-center transition-colors border border-slate-200"
                        >
                          <span className="text-xs font-black font-mono">X</span>
                        </a>
                      )}

                      {/* Favorite Button with Total Favorite Count */}
                      <button
                        onClick={() => onToggleFavorite(booth.id)}
                        className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1 border transition-all ${
                          isFav
                            ? 'bg-rose-50 text-rose-600 border-rose-200 shadow-xs'
                            : 'bg-slate-50 hover:bg-slate-100 text-slate-500 border-slate-200'
                        }`}
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            isFav ? 'fill-rose-500 text-rose-500 animate-pulse' : 'text-slate-400'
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

                  {/* Highlights / Menu Preview Tags */}
                  {booth.menuOrHighlights && booth.menuOrHighlights.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {booth.menuOrHighlights.slice(0, 3).map((item, idx) => (
                        <span
                          key={idx}
                          className="text-[11px] font-bold px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-600"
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

                  {/* Congestion Status & Wait Time Badge */}
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                    <CongestionBadge
                      level={booth.congestion}
                      waitTimeMinutes={booth.waitTimeMinutes}
                      size="sm"
                    />
                    <div className="text-[11px] text-slate-500 font-medium">
                      更新: {booth.lastUpdated}
                    </div>
                  </div>

                  {booth.statusMessage && (
                    <div className="text-xs font-bold text-slate-700 bg-amber-50/80 border border-amber-200/70 p-2 rounded-xl flex items-center gap-1.5">
                      <span className="text-amber-600">💬</span>
                      <span className="line-clamp-1">{booth.statusMessage}</span>
                    </div>
                  )}
                </div>

                {/* Card Footer: Location & Action Buttons */}
                <div
                  className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={() => handleViewMap(booth.id)}
                    className="flex items-center gap-1.5 font-bold text-slate-700 hover:text-[#FF6B6B] transition-colors"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#FF6B6B]" />
                    <span className="line-clamp-1">{booth.locationName}</span>
                  </button>

                  <div className="flex items-center gap-2">
                    {canStaffEdit && onOpenStaffConsole && (
                      <button
                        onClick={() => onOpenStaffConsole('booth', booth.id)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] flex items-center gap-1 shadow-xs"
                      >
                        <Sliders className="w-3 h-3" />
                        <span>混雑編集</span>
                      </button>
                    )}
                    <button
                      onClick={() => handleOpenDetail(booth)}
                      className="px-3 py-1 rounded-lg bg-slate-900 hover:bg-[#FF6B6B] text-white font-bold text-[11px] transition-colors"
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
