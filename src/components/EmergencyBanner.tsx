import React, { useState } from 'react';
import { Announcement } from '../types';
import { AlertTriangle, Bell, ChevronRight, X, Volume2, ShieldAlert, Megaphone } from 'lucide-react';
import { soundManager } from '../utils/soundEffects';

interface EmergencyBannerProps {
  announcements: Announcement[];
  onOpenNotifications: () => void;
}

export const EmergencyBanner: React.FC<EmergencyBannerProps> = ({
  announcements,
  onOpenNotifications
}) => {
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);

  // Find the most recent active emergency or important announcement that is UNREAD and not dismissed
  const activeAlert = announcements.find(
    (a) => (a.urgency === 'emergency' || a.urgency === 'important') && !a.read && !dismissedIds.includes(a.id)
  );

  if (!activeAlert) return null;

  const isEmergency = activeAlert.urgency === 'emergency';

  return (
    <div
      id="emergency-alert-banner"
      className={`w-full transition-all duration-300 relative z-30 border-b-4 ${
        isEmergency
          ? 'bg-[#FF6B6B] text-white border-[#FFE66D] shadow-lg animate-pulse-slow'
          : 'bg-[#FFE66D] text-[#8B4513] border-[#FF6B6B] shadow-md'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 py-2.5 sm:py-3.5 flex items-center justify-between gap-3 text-sm">
        <div className="flex items-center gap-2.5 flex-1 min-w-0">
          <div className={`p-1.5 rounded-full shrink-0 shadow-xs ${isEmergency ? 'bg-white text-[#FF6B6B]' : 'bg-[#FF6B6B] text-white'}`}>
            {isEmergency ? (
              <ShieldAlert className="w-4 h-4 animate-bounce" />
            ) : (
              <Megaphone className="w-4 h-4 animate-bounce" />
            )}
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-2 min-w-0">
            <span className={`font-black uppercase tracking-wide text-xs px-2.5 py-0.5 rounded-full self-start sm:self-auto shrink-0 shadow-xs ${
              isEmergency ? 'bg-[#FFE66D] text-[#8B4513]' : 'bg-[#FF6B6B] text-white'
            }`}>
              {isEmergency ? '【緊急連絡】' : '【重要アナウンス】'}
            </span>
            <span className="font-extrabold truncate text-xs sm:text-sm">
              {activeAlert.title}
            </span>
            <span className="hidden md:inline text-xs font-medium opacity-90 truncate max-w-md">
              — {activeAlert.content}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            id="emergency-play-sound-btn"
            onClick={() => soundManager.playEmergencyAlert()}
            title="通知音をテスト再生"
            className="p-1.5 rounded-xl hover:bg-black/10 transition-colors text-xs flex items-center gap-1 font-bold opacity-90 hover:opacity-100"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">通知音</span>
          </button>

          <button
            id="emergency-view-details-btn"
            onClick={onOpenNotifications}
            className={`text-xs font-black px-3 py-1.5 rounded-full transition-all flex items-center gap-1 shadow-xs active:scale-95 ${
              isEmergency
                ? 'bg-[#FFE66D] text-[#8B4513] hover:bg-white'
                : 'bg-[#FF6B6B] text-white hover:bg-[#ff5252]'
            }`}
          >
            <span>詳細を見る</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          <button
            id="emergency-dismiss-btn"
            onClick={() => setDismissedIds((prev) => [...prev, activeAlert.id])}
            className="p-1 rounded-full hover:bg-black/15 text-current opacity-75 hover:opacity-100 transition-opacity"
            title="閉じる"
            aria-label="バナーを閉じる"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
