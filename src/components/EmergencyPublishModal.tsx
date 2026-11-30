import React, { useState } from 'react';
import { Megaphone, AlertTriangle, Bell, X, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { Announcement } from '../types';

interface EmergencyPublishModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddAnnouncement: (announcement: Omit<Announcement, 'id' | 'timestamp' | 'read'>) => void;
}

export const EmergencyPublishModal: React.FC<EmergencyPublishModalProps> = ({
  isOpen,
  onClose,
  onAddAnnouncement
}) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [urgency, setUrgency] = useState<'normal' | 'important' | 'emergency'>('important');
  const [category, setCategory] = useState<'general' | 'lost_item' | 'schedule_change' | 'safety' | 'booth_news'>('safety');
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    onAddAnnouncement({
      title: title.trim(),
      content: content.trim(),
      urgency,
      category
    });

    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
      setTitle('');
      setContent('');
      onClose();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={onClose} />

      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border-4 border-[#FF6B6B] overflow-hidden z-10 animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-[#FF6B6B] text-white flex items-center justify-between border-b-4 border-[#4ECDC4]">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center">
              <Megaphone className="w-5 h-5 text-[#FFE66D]" />
            </div>
            <div>
              <h3 className="font-black text-base sm:text-lg">【実行委員会】全体アナウンス発信</h3>
              <p className="text-xs text-white/90">全来場者の端末に即時プッシュ通知されます</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Form */}
        <div className="p-5 sm:p-6">
          {success ? (
            <div className="py-8 text-center space-y-2">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto animate-bounce" />
              <h4 className="font-black text-base text-slate-800">アナウンスを発信しました</h4>
              <p className="text-xs text-slate-500">来場者画面の上部バナーおよび通知センターに即時反映されます。</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Urgency */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">緊急度レベル</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setUrgency('normal')}
                    className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-all border ${
                      urgency === 'normal'
                        ? 'bg-[#E8F8F5] border-[#4ECDC4] text-[#00796B] shadow-xs'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    📢 通常お知らせ
                  </button>
                  <button
                    type="button"
                    onClick={() => setUrgency('important')}
                    className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-all border ${
                      urgency === 'important'
                        ? 'bg-[#FFFDE7] border-[#FFE66D] text-[#8B4513] shadow-xs'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    ⚠️ 重要連絡
                  </button>
                  <button
                    type="button"
                    onClick={() => setUrgency('emergency')}
                    className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-all border ${
                      urgency === 'emergency'
                        ? 'bg-[#FFF0F0] border-[#FF6B6B] text-[#FF6B6B] shadow-xs animate-pulse'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    🚨 緊急速報
                  </button>
                </div>
              </div>

              {/* Category */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">カテゴリー</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full px-3.5 py-2 bg-[#F7FFF7] border-2 border-[#4ECDC4]/50 rounded-xl text-xs font-bold text-[#2F2F2F] focus:outline-none focus:border-[#4ECDC4]"
                >
                  <option value="safety">安全・天候・避難連絡</option>
                  <option value="schedule_change">タイムテーブル・日程変更</option>
                  <option value="lost_item">緊急の落とし物案内</option>
                  <option value="booth_news">ブース・ブース速報</option>
                  <option value="general">一般連絡・イベント告知</option>
                </select>
              </div>

              {/* Title */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">タイトル</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="例: 【重要】野外ステージ雨天時の会場変更について"
                  className="w-full px-3.5 py-2.5 bg-[#F7FFF7] border-2 border-[#4ECDC4]/50 rounded-xl text-xs sm:text-sm font-bold text-[#2F2F2F] focus:outline-none focus:border-[#4ECDC4]"
                  required
                />
              </div>

              {/* Content */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">本文・詳細</label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={3}
                  placeholder="具体的な連絡内容を入力してください..."
                  className="w-full px-3.5 py-2 bg-[#F7FFF7] border-2 border-[#4ECDC4]/50 rounded-xl text-xs sm:text-sm font-medium text-[#2F2F2F] focus:outline-none focus:border-[#4ECDC4]"
                  required
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-1/3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs"
                >
                  キャンセル
                </button>
                <button
                  type="submit"
                  className="w-2/3 py-2.5 bg-[#FF6B6B] hover:bg-[#ff5252] text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md active:scale-98"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>全体に発信する</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
