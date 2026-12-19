import React, { useState } from 'react';
import { Menu, Bell, ShieldCheck, Store, Lock, KeyRound, MessageSquarePlus } from 'lucide-react';
import { UserSession } from '../types';
import { resolveThemeHex } from '../utils/themeColors';
import { FeedbackModal } from './FeedbackModal';

interface HeaderMobileProps {
  onOpenMenu?: () => void;
  onOpenNotifications?: () => void;
  onOpenLogin?: () => void;
  unreadCount?: number;
  currentUser: UserSession | null;
  activeTabTitle?: string;
  // Compatibility props
  activeTab?: string;
  setActiveTab?: (tab: any) => void;
  isMobileMenuOpen?: boolean;
  setIsMobileMenuOpen?: (open: boolean) => void;
  unreadNotificationsCount?: number;
  onOpenStaffConsole?: (tab?: any) => void;
  settings?: any;
}

export const HeaderMobile: React.FC<HeaderMobileProps> = ({
  onOpenMenu,
  onOpenNotifications = () => {},
  onOpenLogin = () => {},
  unreadCount,
  currentUser,
  activeTabTitle,
  activeTab,
  isMobileMenuOpen,
  setIsMobileMenuOpen,
  unreadNotificationsCount,
  onOpenStaffConsole,
  settings
}) => {
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);

  const handleToggleMenu = () => {
    if (typeof onOpenMenu === 'function') {
      onOpenMenu();
    } else if (typeof setIsMobileMenuOpen === 'function') {
      setIsMobileMenuOpen(!isMobileMenuOpen);
    }
  };

  const handleAuthAction = () => {
    if (currentUser && typeof onOpenStaffConsole === 'function') {
      onOpenStaffConsole('booth');
    } else if (typeof onOpenLogin === 'function') {
      onOpenLogin();
    }
  };

  const totalUnread = unreadCount ?? unreadNotificationsCount ?? 0;

  const displayTabTitle =
    activeTabTitle ||
    (activeTab === 'home'
      ? '総合トップ'
      : activeTab === 'booths'
      ? 'ブース混雑'
      : activeTab === 'map'
      ? '校内マップ'
      : activeTab === 'schedule'
      ? 'タイムライン'
      : activeTab === 'bulletin'
      ? '公式掲示板'
      : activeTab === 'stamps'
      ? 'スタンプラリー'
      : activeTab === 'lost'
      ? '落とし物'
      : activeTab === 'geoguessr'
      ? '校内ジオゲッサー'
      : '南高祭ポータル');

  const themeHex = resolveThemeHex(settings?.themeColor);

  return (
    <>
      <header
        style={{ backgroundColor: themeHex, touchAction: 'manipulation' }}
        onTouchMove={(e) => {
          if (e.touches.length > 1) e.preventDefault();
        }}
        className="lg:hidden sticky top-0 z-20 text-white shadow-sm select-none"
      >
        <div className="px-3 sm:px-4 h-14 flex items-center justify-between gap-2">
          {/* Left: Hamburger menu + Logo */}
          <div className="flex items-center gap-2 min-w-0">
            <button
              id="mobile-menu-toggle-btn"
              onClick={handleToggleMenu}
              className="hidden md:flex p-2 -ml-1 rounded-xl bg-white/15 hover:bg-white/25 text-white items-center gap-1.5 active:scale-95 transition-all"
              aria-label="メニューを開く"
            >
              <Menu className="w-5 h-5 text-white" />
              <span className="text-xs font-black">メニュー</span>
            </button>

            <div className="flex items-center gap-2 min-w-0">
              <div
                style={{ color: themeHex }}
                className="w-8 h-8 rounded-full bg-white font-black flex items-center justify-center text-sm shadow-xs shrink-0 overflow-hidden"
              >
                {settings?.logoUrl ? (
                  <img
                    src={settings.logoUrl}
                    alt="Logo"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span>{settings?.logoText || '祭'}</span>
                )}
              </div>
              <div className="min-w-0">
                <span className="font-black text-sm tracking-tight text-white block truncate">
                  {settings?.siteTitle || '南高祭ポータル'}
                </span>
                <span className="text-[10px] text-white/85 font-bold block -mt-0.5 truncate">
                  {displayTabTitle}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Feedback, Notifications & Auth icons */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Feedback Button */}
            <button
              type="button"
              onClick={() => setIsFeedbackOpen(true)}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-[11px] sm:text-xs font-bold active:scale-95 transition-all cursor-pointer shrink-0"
              title="ご意見・不具合報告を送る"
              aria-label="ご意見・不具合報告"
            >
              <MessageSquarePlus className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">ご意見・不具合報告</span>
              <span className="sm:hidden">意見</span>
            </button>

            {/* Notification Bell */}
            <button
              id="mobile-notifications-btn"
              onClick={onOpenNotifications}
              className="relative p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white active:scale-95 transition-all"
              aria-label="お知らせ"
            >
              <Bell className="w-5 h-5" />
              {totalUnread > 0 && (
                <span className="absolute -top-1 -right-1 px-1.5 py-0.5 bg-amber-300 text-slate-900 text-[10px] font-black rounded-full shadow-xs">
                  {totalUnread}
                </span>
              )}
            </button>

            {/* Auth indicator */}
            {currentUser ? (
              <>
                <button
                  onClick={handleAuthAction}
                  className="p-2 rounded-xl bg-emerald-500 text-white font-black text-xs flex items-center gap-1 shadow-xs active:scale-95"
                  title={currentUser.name || '関係者ツール'}
                >
                  {currentUser.role === 'admin' ? (
                    <ShieldCheck className="w-4 h-4 text-amber-200" />
                  ) : (
                    <Store className="w-4 h-4 text-white" />
                  )}
                  <span className="text-[10px] max-w-[60px] truncate">
                    {currentUser.role === 'admin' ? '運営' : '担当'}
                  </span>
                </button>

                <button
                  onClick={onOpenLogin}
                  className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white active:scale-95 transition-all"
                  title={
                    currentUser.role === 'admin'
                      ? 'アカウント追加・パスワード変更'
                      : 'パスワード変更'
                  }
                  aria-label="アカウント管理・パスワード変更"
                >
                  <KeyRound className="w-4 h-4 text-amber-200" />
                </button>
              </>
            ) : (
              <button
                onClick={onOpenLogin}
                className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white active:scale-95 transition-all"
                title="関係者ログイン"
              >
                <Lock className="w-4 h-4 text-amber-200" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Googleフォーム埋め込みモーダル（headerの外側に配置） */}
      <FeedbackModal
        isOpen={isFeedbackOpen}
        onClose={() => setIsFeedbackOpen(false)}
      />
    </>
  );
};
