import React from 'react';
import { Announcement } from '../types';
import { formatTimestampDisplay } from '../lib/supabase';
import {
  Bell,
  BellRing,
  X,
  Clock,
  CheckCheck
} from 'lucide-react';
import { soundManager } from '../utils/soundEffects';

interface NotificationCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
  announcements: Announcement[];
  onMarkAllAsRead: () => void;
  onToggleRead?: (id: string) => void;
  onMarkAsRead?: (id: string) => void;
}

export const NotificationCenterModal: React.FC<NotificationCenterModalProps> = ({
  isOpen,
  onClose,
  announcements,
  onMarkAllAsRead,
  onToggleRead,
  onMarkAsRead
}) => {
  if (!isOpen) return null;

  // Sort announcements strictly by date and time descending so yesterday and today never mix up
  const sortedAnnouncements = [...announcements].sort((a, b) => {
    const timeA = new Date(a.timestamp).getTime();
    const timeB = new Date(b.timestamp).getTime();
    if (!isNaN(timeA) && !isNaN(timeB)) {
      return timeB - timeA;
    }
    return b.timestamp.localeCompare(a.timestamp);
  });

  const unreadCount = sortedAnnouncements.filter((a) => !a.read).length;

  const handleItemClick = (id: string, currentlyRead?: boolean) => {
    if (!currentlyRead) {
      if (typeof onMarkAsRead === 'function') {
        onMarkAsRead(id);
      } else if (typeof onToggleRead === 'function') {
        onToggleRead(id);
      }
    }
  };

  return (
    <div
      id="notification-center-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div className="bg-white rounded-3xl w-full max-w-xl max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-[#FF6B6B] to-[#FFA07A] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-white/20 rounded-2xl text-white backdrop-blur-xs">
              <BellRing className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold flex items-center gap-2">
                <span>南高祭 お知らせ＆緊急連絡</span>
                {unreadCount > 0 ? (
                  <span className="text-xs bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-full font-black animate-pulse">
                    未読 {unreadCount}件
                  </span>
                ) : (
                  <span className="text-xs bg-white/30 text-white px-2 py-0.5 rounded-full font-bold">
                    すべて既読
                  </span>
                )}
              </h2>
              <p className="text-xs text-white/90">南高祭運営委員会からの重要アナウンス・安全連絡</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4">
          {/* Action Bar (Mark all read) */}
          <div className="flex items-center justify-between pt-1">
            <span className="text-xs font-bold text-slate-500">
              全 {sortedAnnouncements.length} 件（新しい順）
            </span>
            {unreadCount > 0 && (
              <button
                onClick={() => {
                  soundManager.playPop();
                  onMarkAllAsRead();
                }}
                className="text-xs font-bold text-[#FF6B6B] hover:text-[#ff5252] flex items-center gap-1 cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>すべて既読にする</span>
              </button>
            )}
          </div>

          {/* Announcements List */}
          {sortedAnnouncements.length === 0 ? (
            <div className="p-10 text-center text-slate-400 space-y-2">
              <Bell className="w-10 h-10 mx-auto text-slate-300" />
              <p className="text-xs font-bold">現在、新しいお知らせはありません。</p>
            </div>
          ) : (
            <div className="space-y-3">
              {sortedAnnouncements.map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleItemClick(item.id, item.read)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                    !item.read
                      ? item.priority === 'urgent' || item.urgency === 'emergency'
                        ? 'bg-red-50/80 border-red-300 ring-2 ring-red-200'
                        : 'bg-amber-50/70 border-amber-300 ring-2 ring-amber-100'
                      : 'bg-white border-slate-200 opacity-85 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-[10px] font-black px-2 py-0.5 rounded-md ${
                          item.priority === 'urgent' || item.urgency === 'emergency'
                            ? 'bg-red-600 text-white'
                            : item.priority === 'important' || item.urgency === 'important'
                            ? 'bg-amber-500 text-white'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {item.priority === 'urgent' || item.urgency === 'emergency'
                          ? '🚨 緊急連絡'
                          : item.priority === 'important' || item.urgency === 'important'
                          ? '⚠️ 重要'
                          : 'ℹ️ 一般連絡'}
                      </span>
                      <span className="text-[11px] font-bold text-slate-500">
                        {item.author || '南高祭運営委員会'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-500 font-bold bg-slate-100 px-2 py-0.5 rounded-md">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span>{formatTimestampDisplay(item.timestamp)}</span>
                    </div>
                  </div>

                  <h3 className="font-extrabold text-sm text-slate-900 mt-1.5">
                    {item.title}
                  </h3>

                  <p className="text-xs text-slate-600 mt-1 leading-relaxed whitespace-pre-wrap">
                    {item.content}
                  </p>

                  <div className="mt-2 flex justify-end">
                    <span className="text-[10px] font-bold text-slate-400">
                      {item.read ? '✓ 既読' : '未読（タップで既読）'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs"
          >
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
};
