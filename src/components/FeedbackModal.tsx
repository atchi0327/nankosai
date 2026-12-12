import React, { useState } from 'react';
import {
  MessageSquarePlus,
  X,
  Send,
  CheckCircle2,
  ExternalLink
} from 'lucide-react';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** アプリ内のDB（Firebase等）に保存する処理がある場合に渡す */
  onSubmitFeedback?: (data: {
    category: 'bug' | 'request' | 'impression';
    message: string;
    pageInfo: string;
  }) => Promise<void> | void;
  /** Googleフォーム等の外部URLを使う場合に指定 */
  externalFormUrl?: https://docs.google.com/forms/d/e/1FAIpQLSdQV1rZpLgAzrZrJ7ZBlyXnw4Q5NR1LYNS_9h7LTotBgtv_6A/viewform?usp=dialog;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  isOpen,
  onClose,
  onSubmitFeedback,
  externalFormUrl
}) => {
  const [category, setCategory] = useState<'bug' | 'request' | 'impression'>('impression');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      if (onSubmitFeedback) {
        await onSubmitFeedback({
          category,
          message: message.trim(),
          pageInfo: window.location.hash || window.location.pathname
        });
      }
      setIsSubmitted(true);
      setMessage('');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setIsSubmitted(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 animate-fade-in"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ヘッダー */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-theme-soft text-theme flex items-center justify-center">
              <MessageSquarePlus className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-black text-slate-900">
                ご意見・不具合報告
              </h2>
              <p className="text-[11px] text-slate-500">
                アプリの感想や表示崩れなどをお知らせください
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="閉じる"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 本体 */}
        <div className="p-5">
          {externalFormUrl ? (
            <div className="space-y-4 text-center py-2">
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                南高祭アプリの使い心地や改善アイデア、不具合の報告は専用フォームから受け付けています。
              </p>
              <a
                href={externalFormUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleClose}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-theme hover:bg-theme-dark text-white text-sm font-bold shadow-xs transition-all"
              >
                <span>フィードバックフォームを開く</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          ) : isSubmitted ? (
            <div className="py-6 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
              <div className="text-base font-black text-slate-900">
                送信ありがとうございました！
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                いただいたご意見は運営委員会・開発チームで確認し、今後の改善に役立てます。
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-2 px-6 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors cursor-pointer"
              >
                画面に戻る
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* 種別選択 */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  お問い合わせ種別
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'impression', label: '感想・応援' },
                    { id: 'request', label: '改善要望' },
                    { id: 'bug', label: '不具合報告' }
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setCategory(item.id as typeof category)}
                      className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        category === item.id
                          ? 'bg-theme-soft border-theme text-theme'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 本文 */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  内容
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="例：〇〇のページが見やすかったです！／スマホで△△ボタンを押したときに表示がズレます"
                  className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-theme focus:bg-white transition-colors resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  キャンセル
                </button>
                <button
                  type="submit"
                  disabled={!message.trim() || isSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-theme hover:bg-theme-dark disabled:opacity-40 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? '送信中...' : '送信する'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
