import React, { useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  ChevronUp,
  ChevronDown,
  Save,
  X,
  Eye,
  EyeOff,
  HelpCircle,
  AlertCircle
} from 'lucide-react';
import { FaqItem } from '../../types';

interface FaqManagerPanelProps {
  items: FaqItem[];
  onSave: (item: FaqItem) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onReorder: (reordered: FaqItem[]) => Promise<void>;
}

const DEFAULT_CATEGORIES = ['会場・入場', 'ブース・飲食', 'ステージ', '持ち物・設備', 'その他'];

const generateFaqId = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `faq-${crypto.randomUUID()}`;
  }
  return `faq-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
};

export const FaqManagerPanel: React.FC<FaqManagerPanelProps> = ({
  items,
  onSave,
  onDelete,
  onReorder
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [category, setCategory] = useState<string>(DEFAULT_CATEGORIES[0]);
  const [question, setQuestion] = useState<string>('');
  const [answer, setAnswer] = useState<string>('');
  const [isPublished, setIsPublished] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const sortedItems = [...items].sort((a, b) => a.sortOrder - b.sortOrder);

  const existingCategories = Array.from(
    new Set([...DEFAULT_CATEGORIES, ...sortedItems.map((i) => i.category).filter(Boolean)])
  );

  const resetForm = () => {
    setEditingId(null);
    setCategory(DEFAULT_CATEGORIES[0]);
    setQuestion('');
    setAnswer('');
    setIsPublished(true);
    setErrorMessage(null);
  };

  const handleStartEdit = (item: FaqItem) => {
    setEditingId(item.id);
    setCategory(item.category);
    setQuestion(item.question);
    setAnswer(item.answer);
    setIsPublished(item.isPublished);
    setErrorMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !answer.trim()) {
      setErrorMessage('質問と回答の両方を入力してください。');
      return;
    }

    setIsSaving(true);
    setErrorMessage(null);

    try {
      const targetExisting = editingId ? sortedItems.find((i) => i.id === editingId) : undefined;
      const nextItem: FaqItem = {
        id: editingId || generateFaqId(),
        category: category.trim() || 'その他',
        question: question.trim(),
        answer: answer.trim(),
        sortOrder: targetExisting ? targetExisting.sortOrder : sortedItems.length,
        isPublished
      };

      await onSave(nextItem);
      resetForm();
    } catch (err) {
      console.error('FAQ save failed:', err);
      setErrorMessage('保存に失敗しました。権限や通信状態を確認してください。');
    } finally {
      setIsSaving(false);
    }
  };

  const handleTogglePublish = async (item: FaqItem) => {
    setErrorMessage(null);
    try {
      await onSave({ ...item, isPublished: !item.isPublished });
    } catch (err) {
      console.error('FAQ toggle failed:', err);
      setErrorMessage('公開状態の切り替えに失敗しました。');
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= sortedItems.length) return;

    const next = [...sortedItems];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    const reordered = next.map((item, idx) => ({ ...item, sortOrder: idx }));

    setErrorMessage(null);
    try {
      await onReorder(reordered);
    } catch (err) {
      console.error('FAQ reorder failed:', err);
      setErrorMessage('並び替えの保存に失敗しました。');
    }
  };

  const handleDelete = async (item: FaqItem) => {
    if (!window.confirm(`「${item.question}」を削除しますか？`)) return;
    setErrorMessage(null);
    try {
      await onDelete(item.id);
      if (editingId === item.id) resetForm();
    } catch (err) {
      console.error('FAQ delete failed:', err);
      setErrorMessage('削除に失敗しました。');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4 text-theme" />
            <span>よくある質問（FAQ）の管理</span>
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            公開中の項目が来場者向けにリアルタイム反映されます（登録: {sortedItems.length}件）
          </p>
        </div>
      </div>

      {errorMessage && (
        <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* 追加・編集フォーム */}
      <form
        onSubmit={handleSubmit}
        className="p-4 rounded-2xl bg-theme-soft space-y-3"
      >
        <div className="flex items-center justify-between">
          <div className="text-xs font-black text-slate-900 flex items-center gap-1.5">
            {editingId ? <Pencil className="w-3.5 h-3.5 text-theme" /> : <Plus className="w-3.5 h-3.5 text-theme" />}
            <span>{editingId ? '質問を編集' : '新しい質問を追加'}</span>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-[11px] font-bold text-slate-500 hover:text-slate-800 inline-flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>キャンセル</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="text-[11px] font-bold text-slate-600 block mb-1">カテゴリ</label>
            <input
              type="text"
              list="faq-category-options"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="例: 会場・入場"
              className="w-full px-3 py-2 rounded-xl bg-white text-xs font-bold text-slate-900 outline-none shadow-2xs"
            />
            <datalist id="faq-category-options">
              {existingCategories.map((cat) => (
                <option key={cat} value={cat} />
              ))}
            </datalist>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={() => setIsPublished((p) => !p)}
              className={`w-full py-2 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                isPublished
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-300 text-slate-700'
              }`}
            >
              {isPublished ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>{isPublished ? '公開中' : '非公開（下書き）'}</span>
            </button>
          </div>
        </div>

        <div>
          <label className="text-[11px] font-bold text-slate-600 block mb-1">質問（Q）</label>
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="例: 上履きは必要ですか？"
            className="w-full px-3 py-2 rounded-xl bg-white text-xs font-bold text-slate-900 outline-none shadow-2xs"
          />
        </div>

        <div>
          <label className="text-[11px] font-bold text-slate-600 block mb-1">回答（A）</label>
          <textarea
            rows={3}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="改行はそのまま表示されます。"
            className="w-full px-3 py-2 rounded-xl bg-white text-xs font-medium text-slate-900 outline-none shadow-2xs leading-relaxed resize-y"
          />
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-theme text-white text-xs font-black inline-flex items-center justify-center gap-1.5 shadow-xs hover:opacity-90 disabled:opacity-50 cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          <span>{isSaving ? '保存中...' : editingId ? '変更を保存' : '追加する'}</span>
        </button>
      </form>

      {/* 登録済み一覧 */}
      <div className="space-y-2">
        {sortedItems.length === 0 ? (
          <div className="p-6 rounded-2xl bg-slate-50 text-center text-xs font-bold text-slate-400">
            まだ質問が登録されていません
          </div>
        ) : (
          sortedItems.map((item, idx) => (
            <div
              key={item.id}
              className={`p-3.5 rounded-2xl bg-white shadow-2xs border flex flex-col sm:flex-row sm:items-start gap-3 ${
                editingId === item.id ? 'border-theme' : 'border-slate-100'
              } ${!item.isPublished ? 'opacity-70' : ''}`}
            >
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold">
                    {item.category}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                      item.isPublished
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {item.isPublished ? '公開中' : '非公開'}
                  </span>
                </div>
                <div className="text-xs sm:text-sm font-black text-slate-900">
                  Q. {item.question}
                </div>
                <div className="text-[11px] text-slate-600 whitespace-pre-line line-clamp-2">
                  A. {item.answer}
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0 self-end sm:self-start">
                <button
                  type="button"
                  onClick={() => handleMove(idx, -1)}
                  disabled={idx === 0}
                  aria-label="上へ移動"
                  className="p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 disabled:opacity-30 cursor-pointer"
                >
                  <ChevronUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(idx, 1)}
                  disabled={idx === sortedItems.length - 1}
                  aria-label="下へ移動"
                  className="p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 disabled:opacity-30 cursor-pointer"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleTogglePublish(item)}
                  aria-label={item.isPublished ? '非公開にする' : '公開する'}
                  className="p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer"
                >
                  {item.isPublished ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => handleStartEdit(item)}
                  aria-label="編集"
                  className="p-1.5 rounded-lg bg-sky-50 text-sky-700 hover:bg-sky-100 cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  aria-label="削除"
                  className="p-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
