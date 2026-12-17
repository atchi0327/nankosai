import React, { useState, useRef, useMemo, useEffect } from 'react';
import { TriviaCard, FestivalSettings } from '../types';
import { Sparkles, ChevronLeft, ChevronRight, Lightbulb } from 'lucide-react';
import { getThemePalette, decorEmoji } from '../utils/themeColors';

interface TriviaCardSliderProps {
  cards: TriviaCard[];
  settings?: FestivalSettings;
}

type FilterMode = 'all' | 'satsunan' | 'highschool';

export const TriviaCardSlider: React.FC<TriviaCardSliderProps> = ({
  cards,
  settings
}) => {
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const showEmoji = Boolean(settings?.showDecorativeEmojis);
  const theme = getThemePalette(settings?.themeColor);

  const sortedCards = useMemo(
    () => [...cards].sort((a, b) => a.sortOrder - b.sortOrder),
    [cards]
  );

  const filteredCards = useMemo(() => {
    if (filterMode === 'satsunan') return sortedCards.filter((c) => c.isSatsunanOnly);
    if (filterMode === 'highschool') return sortedCards.filter((c) => !c.isSatsunanOnly);
    return sortedCards;
  }, [sortedCards, filterMode]);

  useEffect(() => {
    setActiveIndex(0);
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
  }, [filterMode, filteredCards.length]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const firstCard = el.querySelector<HTMLElement>('[data-trivia-card]');
    if (!firstCard) return;
    const gap = 12; // gap-3
    const step = firstCard.offsetWidth + gap;
    const nextIdx = Math.round(el.scrollLeft / step);
    setActiveIndex(Math.max(0, Math.min(filteredCards.length - 1, nextIdx)));
  };

  const scrollToIndex = (index: number) => {
    const el = scrollRef.current;
    if (!el) return;
    const cardEls = el.querySelectorAll<HTMLElement>('[data-trivia-card]');
    const safeIdx = Math.max(0, Math.min(cardEls.length - 1, index));
    const target = cardEls[safeIdx];
    if (target) {
      el.scrollTo({ left: target.offsetLeft, behavior: 'smooth' });
      setActiveIndex(safeIdx);
    }
  };

  if (sortedCards.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-6 text-center shadow-xs space-y-1.5">
        <Lightbulb className="w-7 h-7 text-slate-300 mx-auto" />
        <p className="text-xs font-bold text-slate-500">
          南高の豆知識カードはまだ登録されていません
        </p>
      </div>
    );
  }

  return (
    <section className="space-y-3">
      {/* ヘッダー・フィルター */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Lightbulb className="w-4 h-4 text-theme" />
          <h3 className="text-sm sm:text-base font-black text-slate-900">
            {decorEmoji('💡', showEmoji)}南高の豆知識
          </h3>
          {filteredCards.length > 0 && (
            <span className="text-[11px] font-bold text-slate-400 ml-1">
              {activeIndex + 1} / {filteredCards.length}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 overflow-x-auto scrollbar-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {[
            { id: 'all' as FilterMode, label: 'すべて' },
            { id: 'satsunan' as FilterMode, label: 'This is Satsunan!' },
            { id: 'highschool' as FilterMode, label: '高校との違い' }
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilterMode(item.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                filterMode === item.id
                  ? item.id === 'satsunan'
                    ? 'bg-amber-500 text-white shadow-xs'
                    : `${theme.primaryBg} text-white shadow-xs`
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* 横スワイプトラック */}
      {filteredCards.length === 0 ? (
        <div className="bg-white rounded-2xl p-5 text-center text-xs font-bold text-slate-500 shadow-xs">
          該当する豆知識カードはありません
        </div>
      ) : (
        <div className="relative">
          <div
            ref={scrollRef}
            onScroll={handleScroll}
            className="relative flex gap-3 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-2 scrollbar-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {filteredCards.map((card) => (
              <article
                key={card.id}
                data-trivia-card
                className={`w-[88%] sm:w-[70%] md:w-[48%] shrink-0 snap-start rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col justify-between gap-3 ${
                  card.isSatsunanOnly
                    ? 'bg-gradient-to-br from-amber-50/90 via-white to-white ring-1 ring-amber-300/80'
                    : 'bg-white ring-1 ring-slate-200/80'
                }`}
              >
                <div className="space-y-2">
                  {/* バッジ（This is Satsunan! ON/OFF） */}
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    {card.isSatsunanOnly ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500 text-white text-[11px] font-black shadow-2xs">
                        <Sparkles className="w-3 h-3" />
                        <span>This is Satsunan!</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-bold">
                        <span>中学との違い・高校の特色</span>
                      </span>
                    )}

                    <span className="text-[10px] font-bold text-slate-400">
                      {card.isSatsunanOnly ? '南高ならではの特色' : '高校全般'}
                    </span>
                  </div>

                  {/* ① タイトル */}
                  <h4 className="text-sm sm:text-base font-black text-slate-900 leading-snug">
                    {card.title}
                  </h4>

                  {/* ② 内容 */}
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                    {card.content}
                  </p>
                </div>
              </article>
            ))}
          </div>

          {/* 操作ナビ（ドット + 左右ボタン） */}
          {filteredCards.length > 1 && (
            <div className="flex items-center justify-between pt-1">
              <p className="text-[11px] font-bold text-slate-400">
                ← 横にスワイプできます →
              </p>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  {filteredCards.map((card, idx) => (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => scrollToIndex(idx)}
                      aria-label={`${idx + 1}枚目の豆知識を表示`}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        idx === activeIndex
                          ? `w-5 ${card.isSatsunanOnly ? 'bg-amber-500' : theme.primaryBg}`
                          : 'w-1.5 bg-slate-300 hover:bg-slate-400'
                      }`}
                    />
                  ))}
                </div>

                <div className="hidden sm:flex items-center gap-1">
                  <button
                    type="button"
                    disabled={activeIndex <= 0}
                    onClick={() => scrollToIndex(activeIndex - 1)}
                    aria-label="前のカード"
                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5 text-slate-700" />
                  </button>
                  <button
                    type="button"
                    disabled={activeIndex >= filteredCards.length - 1}
                    onClick={() => scrollToIndex(activeIndex + 1)}
                    aria-label="次のカード"
                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-slate-700" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
