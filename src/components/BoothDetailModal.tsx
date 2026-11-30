import React, { useState } from 'react';
import { Booth, MenuItem } from '../types';
import { CongestionBadge } from './CongestionBadge';
import {
  X,
  MapPin,
  Heart,
  Sparkles,
  Utensils,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Store,
  Info,
  Sliders,
  Award,
  ExternalLink,
  Instagram,
  Globe
} from 'lucide-react';
import { soundManager } from '../utils/soundEffects';

interface BoothDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  booth: Booth | null;
  isFavorite: boolean;
  onToggleFavorite: (boothId: string) => void;
  onViewOnMap: (boothId: string) => void;
  onOpenStaffTool?: (boothId: string) => void;
  canEdit?: boolean;
}

const ALLERGEN_COLOR_MAP: Record<string, { bg: string; text: string; border: string }> = {
  卵: { bg: 'bg-amber-50', text: 'text-amber-800', border: 'border-amber-300' },
  乳: { bg: 'bg-blue-50', text: 'text-blue-800', border: 'border-blue-300' },
  小麦: { bg: 'bg-orange-50', text: 'text-orange-800', border: 'border-orange-300' },
  そば: { bg: 'bg-stone-50', text: 'text-stone-800', border: 'border-stone-400' },
  落花生: { bg: 'bg-yellow-50', text: 'text-yellow-900', border: 'border-yellow-400' },
  えび: { bg: 'bg-rose-50', text: 'text-rose-800', border: 'border-rose-300' },
  かに: { bg: 'bg-red-50', text: 'text-red-800', border: 'border-red-300' },
  豚肉: { bg: 'bg-pink-50', text: 'text-pink-800', border: 'border-pink-300' },
  大豆: { bg: 'bg-emerald-50', text: 'text-emerald-800', border: 'border-emerald-300' },
  なし: { bg: 'bg-slate-50', text: 'text-slate-600', border: 'border-slate-300' }
};

export const BoothDetailModal: React.FC<BoothDetailModalProps> = ({
  isOpen,
  onClose,
  booth,
  isFavorite,
  onToggleFavorite,
  onViewOnMap,
  onOpenStaffTool,
  canEdit
}) => {
  const [selectedAllergenFilter, setSelectedAllergenFilter] = useState<string>('all');

  const getCategoryIcon = (category?: string, customIcon?: string): string => {
    if (customIcon && customIcon !== '🎪') return customIcon;
    const normalizeMap: Record<string, string> = {
      food: '飲食店',
      rest: '飲食店',
      attraction: 'アトラクション',
      exhibition: 'クラブ',
      stage: 'クラブ'
    };
    const normalized = (category && normalizeMap[category]) || category || '有志団体';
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

  if (!isOpen || !booth) return null;

  const menuItems = booth.menuItems || [];
  const availableAllergens = Array.from(
    new Set(menuItems.flatMap((m) => m.allergens).filter((a) => a !== 'なし'))
  );

  return (
    <div
      id="booth-detail-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/65 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Header with Organization Branding & Logo */}
        <div className="p-4 sm:p-6 bg-gradient-to-r from-[#FF6B6B] to-[#FFA07A] text-white shrink-0 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-black/20 hover:bg-black/40 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-start gap-4 pr-10">
            <div
              className={`${
                booth.logoUrl ? 'w-32 sm:w-40 h-16 sm:h-20' : 'w-16 h-16 sm:w-20 sm:h-20'
              } rounded-2xl bg-white text-slate-800 shadow-md flex items-center justify-center text-3xl sm:text-4xl shrink-0 overflow-hidden`}
            >
              {booth.logoUrl ? (
                <img
                  src={booth.logoUrl}
                  alt={`${booth.organization} 看板ロゴ`}
                  className="w-full h-full object-contain"
                />
              ) : (
                {booth.logoUrl ? (
                <img
                  src={booth.logoUrl}
                  alt={`${booth.organization} 看板ロゴ`}
                  className="w-full h-full object-contain"
                />
              ) : (
                <span>{getCategoryIcon(booth.category, booth.logoIcon)}</span>
              )}
              )}
            </div>

            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-white/20 text-white backdrop-blur-xs">
                  {booth.category}
                </span>
                <span className="text-xs font-bold text-white/90">
                  {booth.organization}
                </span>
                {booth.hasStamp && (
                  <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 flex items-center gap-1 shadow-xs">
                    <Award className="w-3.5 h-3.5" /> スタンプスポット
                  </span>
                )}
              </div>
              <h2 className="text-lg sm:text-2xl font-extrabold text-white leading-tight">
                {booth.name}
              </h2>
              <div className="flex items-center gap-2 flex-wrap pt-0.5">
                <div className="flex items-center gap-1 text-xs text-white/90 font-medium">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{booth.locationName}</span>
                </div>
                {booth.sns?.instagram && (
                  <a
                    href={booth.sns.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="公式Instagram"
                    aria-label="公式Instagram"
                    className="w-7 h-7 rounded-full bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 hover:opacity-90 text-white flex items-center justify-center shadow-xs transition-opacity border border-white/40"
                  >
                    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                    </svg>
                  </a>
                )}
                {booth.sns?.twitter && (
                  <a
                    href={booth.sns.twitter}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="公式X"
                    aria-label="公式X"
                    className="w-7 h-7 rounded-full bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center shadow-xs transition-colors border border-white/40"
                  >
                    <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* 1. Real-time Status Card */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold text-slate-500">リアルタイム混雑・待ち状況</div>
              <div className="text-[11px] text-slate-400 font-mono">最終更新: {booth.lastUpdated}</div>
            </div>
            <div className="flex items-center justify-between flex-wrap gap-2">
              <CongestionBadge
                level={booth.congestion}
                waitTimeMinutes={booth.waitTimeMinutes}
                size="md"
              />
              <button
                onClick={() => onToggleFavorite(booth.id)}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 border transition-all ${
                  isFavorite
                    ? 'bg-rose-50 text-rose-600 border-rose-200 shadow-xs'
                    : 'bg-white hover:bg-slate-100 text-slate-600 border-slate-200'
                }`}
              >
                <Heart
                  className={`w-4 h-4 ${
                    isFavorite ? 'fill-rose-500 text-rose-500 animate-pulse' : 'text-slate-400'
                  }`}
                />
                <span>お気に入り登録 (★ {booth.favoriteCount || 0})</span>
              </button>
            </div>
            {booth.statusMessage && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/80 text-xs font-bold text-amber-900 flex items-start gap-2">
                <span className="text-base">📢</span>
                <div className="leading-relaxed">{booth.statusMessage}</div>
              </div>
            )}
          </div>

          {/* 2. Official SNS Links */}
          {booth.sns && (booth.sns.instagram || booth.sns.twitter || booth.sns.website) && (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="text-xs font-bold text-slate-600">ブース公式SNS・WEB</div>
              <div className="flex flex-wrap gap-2">
                {booth.sns.instagram && (
                  <a
                    href={booth.sns.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-pink-50 hover:bg-pink-100 text-pink-700 text-xs font-bold border border-pink-200 transition-colors"
                  >
                    <span>📸 公式Instagram</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                  </a>
                )}
                {booth.sns.twitter && (
                  <a
                    href={booth.sns.twitter}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold border border-slate-300 transition-colors"
                  >
                    <span>🐦 公式X (Twitter)</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                  </a>
                )}
                {booth.sns.website && (
                  <a
                    href={booth.sns.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold border border-blue-200 transition-colors"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>公式サイト</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                  </a>
                )}
              </div>
            </div>
          )}

          {/* 3. Description & Highlights */}
          <div className="space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#FF6B6B]" />
              ブース紹介・見どころ
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">
              {booth.description}
            </p>
            {booth.menuOrHighlights && booth.menuOrHighlights.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {booth.menuOrHighlights.map((item, idx) => (
                  <span
                    key={idx}
                    className="text-xs font-bold px-3 py-1 rounded-xl bg-slate-100 text-slate-700 border border-slate-200"
                  >
                    ✓ {item}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* 4. Unified Menu Section (お品書き・価格・アレルギー統合) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Utensils className="w-4 h-4 text-[#FF6B6B]" />
                メニュー・お品書き一覧 ({menuItems.length}品)
              </h3>

              {/* Allergen Filter Buttons */}
              {availableAllergens.length > 0 && (
                <div className="flex items-center gap-1 text-xs">
                  <span className="text-slate-400 text-[11px]">アレルギー除外:</span>
                  <select
                    value={selectedAllergenFilter}
                    onChange={(e) => setSelectedAllergenFilter(e.target.value)}
                    className="px-2 py-1 rounded-lg bg-slate-100 text-xs font-bold text-slate-700 border-none"
                  >
                    <option value="all">すべて表示</option>
                    {availableAllergens.map((alg) => (
                      <option key={alg} value={alg}>
                        {alg}を含まない
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {menuItems.length === 0 ? (
              <div className="p-4 rounded-2xl bg-slate-50 text-center text-xs text-slate-400">
                登録されているメニューアイテムはありません。
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {menuItems
                  .filter((item) => {
                    if (selectedAllergenFilter === 'all') return true;
                    return !item.allergens.includes(selectedAllergenFilter);
                  })
                  .map((item) => (
                    <div
                      key={item.id}
                      className={`p-3.5 rounded-2xl border transition-all ${
                        item.isSoldOut
                          ? 'bg-slate-100/80 border-slate-300 opacity-60'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-extrabold text-sm text-slate-900">{item.name}</span>
                        <span className="font-black text-sm text-[#FF6B6B] shrink-0 font-mono">
                          {item.price}
                        </span>
                      </div>

                      {item.description && (
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                          {item.description}
                        </p>
                      )}

                      {/* Allergens badges & Sold-out tag */}
                      <div className="mt-2.5 flex items-center justify-between flex-wrap gap-1">
                        <div className="flex flex-wrap gap-1">
                          {item.allergens.map((alg, i) => {
                            const color = ALLERGEN_COLOR_MAP[alg] || {
                              bg: 'bg-slate-100',
                              text: 'text-slate-700',
                              border: 'border-slate-200'
                            };
                            return (
                              <span
                                key={i}
                                className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border ${color.bg} ${color.text} ${color.border}`}
                              >
                                {alg}
                              </span>
                            );
                          })}
                        </div>
                        {item.isSoldOut && (
                          <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-slate-800 text-white">
                            SOLD OUT
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>

        {/* Modal Bottom Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
          <button
            onClick={() => {
              onClose();
              onViewOnMap(booth.id);
            }}
            className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-800 font-extrabold text-xs border border-slate-200 flex items-center gap-1.5 shadow-xs transition-colors"
          >
            <MapPin className="w-4 h-4 text-[#FF6B6B]" />
            <span>マップで場所を確認</span>
          </button>

          <div className="flex items-center gap-2">
            {canEdit && onOpenStaffTool && (
              <button
                onClick={() => {
                  onClose();
                  onOpenStaffTool(booth.id);
                }}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-xs transition-colors"
              >
                <Sliders className="w-4 h-4" />
                <span>ブース情報を編集</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs transition-colors"
            >
              閉じる
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
