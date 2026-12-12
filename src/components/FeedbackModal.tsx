import React, { useState, useEffect } from 'react';
import { MessageSquarePlus, X, ExternalLink } from 'lucide-react';

// ▼ ここにGoogleフォームのURLを貼り付けてください（通常の共有URLでも埋め込み用URLでもOK）
const GOOGLE_FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSdQV1rZpLgAzrZrJ7ZBlyXnw4Q5NR1LYNS_9h7LTotBgtv_6A/viewform?usp=dialog';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** propsでURLを動的に渡す場合にも対応 */
  formUrl?: string;
}

const toEmbedUrl = (rawUrl: string): string => {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (trimmed.includes('embedded=true')) return trimmed;
  return trimmed.includes('?') ? `${trimmed}&embedded=true` : `${trimmed}?embedded=true`;
};

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  isOpen,
  onClose,
  formUrl
}) => {
  const [isLoading, setIsLoading] = useState(true);

  const targetUrl = formUrl || GOOGLE_FORM_URL;
  const embedUrl = toEmbedUrl(targetUrl);

  useEffect(() => {
    if (isOpen) {
      setIsLoading(true);
    }
  }, [isOpen, embedUrl]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-2 sm:p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl h-[88dvh] sm:h-[85vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ヘッダー */}
        <div className="px-4 py-3 sm:px-5 sm:py-3.5 border-b border-slate-100 flex items-center justify-between shrink-0 bg-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-theme-soft text-theme flex items-center justify-center shrink-0">
              <MessageSquarePlus className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-black text-slate-900 truncate">
                ご意見・不具合報告フォーム
              </h2>
              <p className="text-[11px] text-slate-500 truncate">
                アプリの感想・要望・表示崩れなどをお知らせください
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
            aria-label="閉じる"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Googleフォーム埋め込みエリア */}
        <div className="relative flex-1 bg-slate-50 overflow-hidden">
          {isLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-slate-50 z-10 pointer-events-none">
              <div className="w-7 h-7 border-3 border-slate-300 border-t-theme rounded-full animate-spin" />
              <span className="text-xs font-bold text-slate-500">
                フォームを読み込んでいます...
              </span>
            </div>
          )}

          <iframe
            src={embedUrl}
            title="ご意見・不具合報告フォーム"
            className="w-full h-full border-0"
            onLoad={() => setIsLoading(false)}
          >
            読み込んでいます…
          </iframe>
        </div>

        {/* フッター（iPhone等でログイン制限フォームがブロックされた場合の逃げ道） */}
        <div className="px-4 py-2.5 border-t border-slate-100 bg-white flex items-center justify-between gap-2 text-[11px] text-slate-500 shrink-0">
          <span>送信後は右上の「×」で画面に戻れます</span>
          <a
            href={targetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-theme font-bold hover:underline shrink-0"
          >
            <span>表示されない場合は別タブで開く</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
};
