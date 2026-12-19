import React, { useState, useMemo } from 'react';
import { HelpCircle, ChevronDown, Search, X } from 'lucide-react';
import { FaqItem } from '../types';

interface FaqViewProps {
  items: FaqItem[];
  compact?: boolean;
}

export const FaqView: React.FC<FaqViewProps> = ({ items, compact = false }) => {
  const [keyword, setKeyword] = useState<string>('');
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set());

  const publishedItems = useMemo(
    () =>
      items
        .filter((i) => i.isPublished)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [items]
  );

  const filteredItems = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return publishedItems;
    return publishedItems.filter(
      (item) =>
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }, [publishedItems, keyword]);

  const toggleItem = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className={compact ? 'space-y-3' : 'max-w-3xl mx-auto space-y-4'}>
      <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-theme-soft text-theme flex items-center justify-center shrink-0">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <h2 className={`${compact ? 'text-base' : 'text-xl'} font-black text-slate-900`}>
              よくある質問
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-500">
              キーワードで検索・タップすると回答が開きます
            </p>
          </div>
        </div>

        {/* 検索バー（常に表示） */}
        {publishedItems.length > 0 && (
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="キーワードで検索（例: 持ち物、日時、一般公開）"
              className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-100 text-xs sm:text-sm font-bold text-slate-900 outline-none focus:ring-2 focus:ring-theme/30"
            />
            {keyword && (
              <button
                type="button"
                onClick={() => setKeyword('')}
                aria-label="検索をクリア"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {/* アコーディオン一覧 */}
        {filteredItems.length === 0 ? (
          <div className="py-8 text-center text-xs font-bold text-slate-400">
            {publishedItems.length === 0
              ? '現在、よくある質問を準備中です。'
              : `「${keyword}」に一致する質問が見つかりませんでした。`}
          </div>
        ) : (
          <div className="space-y-2">
            {filteredItems.map((item) => {
              const isOpen = openIds.has(item.id);
              return (
                <div
                  key={item.id}
                  className="rounded-2xl bg-slate-50 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    aria-expanded={isOpen}
                    className="w-full p-3.5 sm:p-4 text-left flex items-start justify-between gap-3 cursor-pointer hover:bg-slate-100/80 transition-colors"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span className="w-6 h-6 rounded-lg bg-theme text-white text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                        Q
                      </span>
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold text-slate-400 block">
                          {item.category}
                        </span>
                        <span className="text-xs sm:text-sm font-black text-slate-900 leading-snug">
                          {item.question}
                        </span>
                      </div>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 mt-1 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-theme' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-3.5 sm:px-4 pb-4 pt-1 flex items-start gap-2.5 border-t border-slate-200/60 bg-white">
                      <span className="w-6 h-6 rounded-lg bg-slate-900 text-white text-xs font-black flex items-center justify-center shrink-0 mt-1">
                        A
                      </span>
                      <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line pt-1">
                        {item.answer}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
