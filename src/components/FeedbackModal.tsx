import React from 'react';
import { MessageSquarePlus, X, ExternalLink, ImagePlus } from 'lucide-react';

// ▼ ここにGoogleフォームのURLを貼り付けてください（?embedded=true は不要です）
const GOOGLE_FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSdQV1rZpLgAzrZrJ7ZBlyXnw4Q5NR1LYNS_9h7LTotBgtv_6A/viewform?usp=dialog';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  formUrl?: string;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  isOpen,
  onClose,
  formUrl
}) => {
  if (!isOpen) return null;

  const targetUrl = (formUrl || GOOGLE_FORM_URL).replace(/[?&]embedded=true/, '');

    // iPhone/iPadのホーム画面アプリかどうか
  const isIosHomeApp = (navigator as any).standalone === true;
  const openUrl = isIosHomeApp
    ? targetUrl.replace(/^https:\/\//, 'x-safari-https://')
    : targetUrl;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ヘッダー */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-theme-soft text-theme flex items-center justify-center shrink-0">
              <MessageSquarePlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-black text-slate-900">
                ご意見・不具合報告
              </h2>
              <p className="text-[11px] text-slate-500">
                専用Googleフォームへ移動します
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="閉じる"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 本体 */}
        <div className="p-5 space-y-4">
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            南高祭アプリの感想・改善要望・不具合の報告は、専用Googleフォームから受け付けています。
          </p>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
            <ImagePlus className="w-5 h-5 text-theme shrink-0 mt-0.5" />
            <div className="text-xs text-slate-600 leading-relaxed">
              <span className="font-bold text-slate-800 block mb-0.5">
                スクリーンショット等の画像添付が可能です
              </span>
              ファイル添付機能を利用するため、回答時にGoogleアカウントへのログインが求められます。
            </div>
          </div>

                    <div className="pt-1 flex flex-col gap-2">
            {isIosHomeApp && (
              <p className="text-xs font-bold text-slate-700 text-center">
                Googleにログインしているブラウザを選んでください
              </p>
            )}

            <a
              href={openUrl}
              target={isIosHomeApp ? undefined : '_blank'}
              rel="noopener noreferrer"
              onClick={onClose}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-theme hover:bg-theme-dark text-white text-sm font-bold shadow-sm transition-all active:scale-[0.99]"
            >
              <span>{isIosHomeApp ? 'Safariで開く' : 'Googleフォームを開く'}</span>
              <ExternalLink className="w-4 h-4" />
            </a>

            {isIosHomeApp && (
              <>
                <a
                  href={targetUrl.replace(/^https:\/\//, 'googlechromes://')}
                  onClick={onClose}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-theme hover:bg-theme-dark text-white text-sm font-bold shadow-sm transition-all active:scale-[0.99]"
                >
                  <span>Chromeで開く</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
                <p className="text-[11px] text-slate-500 text-center">
                  迷ったら「Safariで開く」を押してください。Chromeで開くにはアプリが必要です。
                </p>
              </>
            )}

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              キャンセル
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
