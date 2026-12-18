import React, { useRef, useState } from 'react';
import { TriviaCard } from '../types';
import {
  Plus,
  Trash2,
  Edit3,
  ArrowUp,
  ArrowDown,
  Sparkles,
  Check,
  X,
  Loader2
} from 'lucide-react';

interface TriviaConsoleSectionProps {
  cards: TriviaCard[];
  onSaveCard: (card: TriviaCard) => Promise<void>;
  onDeleteCard: (id: string) => Promise<void>;
  onReorderCards: (reordered: TriviaCard[]) => Promise<void>;
}

const generateId = () =>
  typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `trivia-${Date.now()}`;

export const TriviaConsoleSection: React.FC<TriviaConsoleSectionProps> = ({
  cards,
  onSaveCard,
  onDeleteCard,
  onReorderCards
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isSatsunanOnly, setIsSatsunanOnly] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const formRef = useRef<HTMLDivElement | null>(null);

  const sortedCards = [...cards].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

  const scrollToForm = () => {
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 0);
  };
  const showMessage = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    if (type === 'success') {
      setTimeout(() => setFeedback(null), 2500);
    }
  };

  const startNew = () => {
    setEditingId('__new__');
    setTitle('');
    setContent('');
    setIsSatsunanOnly(true);
    setFeedback(null);
    scrollToForm();
  };

  const startEdit = (card: TriviaCard) => {
    setEditingId(card.id);
    setTitle(card.title ?? '');
    setContent(card.content ?? '');
    setIsSatsunanOnly(Boolean(card.isSatsunanOnly));
    setFeedback(null);
    scrollToForm();
  };

  const cancelEdit = () => {
    setEditingId(null);
    setTitle('');
    setContent('');
    setIsSatsunanOnly(true);
  };

  const handleSave = async () => {
    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();
    if (!trimmedTitle || !trimmedContent) {
      showMessage('error', 'タイトルと内容の両方を入力してください。');
      return;
    }

    setIsSaving(true);
    try {
      let targetCard: TriviaCard;
      if (editingId === '__new__') {
        const nextOrder =
          sortedCards.length > 0
            ? Math.max(...sortedCards.map((c) => c.sortOrder)) + 1
            : 0;
        targetCard = {
          id: generateId(),
          title: trimmedTitle,
          content: trimmedContent,
          isSatsunanOnly,
          sortOrder: nextOrder
        };
      } else {
        const existing = sortedCards.find((c) => c.id === editingId);
        if (!existing) throw new Error('対象のカードが見つかりませんでした');
        targetCard = {
          ...existing,
          title: trimmedTitle,
          content: trimmedContent,
          isSatsunanOnly
        };
      }

      await onSaveCard(targetCard);
      cancelEdit();
      showMessage('success', '豆知識カードを保存・同期しました');
    } catch (err) {
      console.error('豆知識カード保存エラー:', err);
      const detail = err instanceof Error && err.message ? `（${err.message}）` : '';
      showMessage('error', `保存に失敗しました${detail}。通信状況やSupabase権限を確認してください。`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (card: TriviaCard) => {
    if (!window.confirm(`「${card.title}」を削除しますか？`)) return;
    setIsSaving(true);
    try {
      await onDeleteCard(card.id);
      if (editingId === card.id) cancelEdit();
      showMessage('success', '豆知識カードを削除しました');
    } catch {
      showMessage('error', '削除に失敗しました。');
    } finally {
      setIsSaving(false);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= sortedCards.length) return;

    const copied = [...sortedCards];
    const [moved] = copied.splice(index, 1);
    copied.splice(targetIndex, 0, moved);
    const reordered = copied.map((c, idx) => ({ ...c, sortOrder: idx }));

    setIsSaving(true);
    try {
      await onReorderCards(reordered);
      showMessage('success', '表示順を更新しました');
    } catch {
      showMessage('error', '並び順の更新に失敗しました。');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <h3 className="text-sm font-black text-slate-900">
            南高豆知識カード管理（運営委員会専用）
          </h3>
          <p className="text-[11px] font-bold text-slate-500">
            保存すると Supabase を経由して来場者画面へ即時反映されます
          </p>
        </div>

        <button
          type="button"
          onClick={startNew}
          disabled={isSaving}
          className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-black flex items-center gap-1.5 shadow-xs disabled:opacity-50 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>カードを追加</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-red-50 text-red-700'
          }`}
        >
          {feedback.type === 'success' ? (
            <Check className="w-4 h-4 shrink-0" />
          ) : (
            <X className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* 追加・編集フォーム */}
      {editingId !== null && (
        <div
          ref={formRef}
          className="p-4 rounded-2xl bg-slate-50 ring-1 ring-slate-200 space-y-3"
        >
          <div className="text-xs font-black text-slate-700">
            {editingId === '__new__' ? '新規豆知識カードを作成' : '豆知識カードを編集'}
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              ① タイトル
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="例：ここに豆知識のタイトルを入力"
              className="w-full px-3 py-2 bg-white rounded-xl text-xs sm:text-sm font-bold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-amber-400"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              ② 内容
            </label>
            <textarea
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="カードに表示する説明文を入力（改行も反映されます）"
              className="w-full px-3 py-2 bg-white rounded-xl text-xs sm:text-sm font-bold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-amber-400"
            />
          </div>

          {/* ③ "This is Satsunan!" ON/OFF */}
          <div className="p-3 bg-white rounded-xl flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-black text-slate-800 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>③ &quot;This is Satsunan!&quot;</span>
              </div>
              <p className="text-[11px] font-bold text-slate-500">
                {isSatsunanOnly
                  ? 'ON：南高ならではの特色として強調表示します'
                  : 'OFF：中学校と比べた高校全般の特色として表示します'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsSatsunanOnly((prev) => !prev)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-black shrink-0 transition-all cursor-pointer ${
                isSatsunanOnly
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
              }`}
            >
              {isSatsunanOnly ? 'ON（南高だけ）' : 'OFF（高校全般）'}
            </button>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={cancelEdit}
              disabled={isSaving}
              className="px-3.5 py-2 rounded-xl bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
            >
              キャンセル
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>保存・同期する</span>
            </button>
          </div>
        </div>
      )}

      {/* 登録済みカード一覧 */}
      <div className="space-y-2">
        {sortedCards.length === 0 ? (
          <div className="p-6 text-center bg-slate-50 rounded-2xl text-xs font-bold text-slate-400">
            まだカードがありません。「カードを追加」から作成してください。
          </div>
        ) : (
          sortedCards.map((card, index) => (
            <div
              key={card.id}
              className="p-3.5 bg-white rounded-2xl ring-1 ring-slate-200 flex items-start justify-between gap-3"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                      card.isSatsunanOnly
                        ? 'bg-amber-500 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {card.isSatsunanOnly ? 'This is Satsunan!' : '高校全般'}
                  </span>
                  <span className="text-xs font-black text-slate-900 truncate">
                    {card.title}
                  </span>
                </div>
                <p className="text-[11px] font-medium text-slate-600 line-clamp-2 whitespace-pre-wrap">
                  {card.content}
                </p>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  disabled={isSaving || index === 0}
                  onClick={() => handleMove(index, -1)}
                  title="上へ移動"
                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-30 cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5 text-slate-700" />
                </button>
                <button
                  type="button"
                  disabled={isSaving || index === sortedCards.length - 1}
                  onClick={() => handleMove(index, 1)}
                  title="下へ移動"
                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-30 cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5 text-slate-700" />
                </button>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => startEdit(card)}
                  title="編集"
                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5 text-slate-700" />
                </button>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => handleDelete(card)}
                  title="削除"
                  className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5 text-red-600" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
