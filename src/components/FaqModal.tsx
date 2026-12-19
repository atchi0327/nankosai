import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { HelpCircle, X } from 'lucide-react';
import { FaqItem } from '../types';
import { FaqView } from './FaqView';

interface FaqModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: FaqItem[];
  isAdminPreview?: boolean;
}

export const FaqModal: React.FC<FaqModalProps> = ({
  isOpen,
  onClose,
  items,
  isAdminPreview = false
}) => {
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-xs sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="faq-modal-title"
    >
      <div
        className="w-full sm:max-w-2xl max-h-[85dvh] bg-white rounded-t-3xl sm:rounded-3xl shadow-xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ヘッダー（固定） */}
        <div className="px-4 sm:px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-theme-soft text-theme flex items-center justify-center shrink-0">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2
                  id="faq-modal-title"
                  className="text-base sm:text-lg font-black text-slate-900"
                >
                  よくある質問
                </h2>
                {isAdminPreview && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-black">
                    管理者プレビュー
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500">
                キーワードで検索・タップすると回答が開きます
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="閉じる"
            className="p-2 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 本文（ここだけスクロール） */}
        <div className="p-4 sm:p-6 overflow-y-auto overscroll-contain">
          <FaqView items={items} embedded />
        </div>
      </div>
    </div>,
    document.body
  );
};
