import React from 'react';
import { Menu, Bell, ShieldCheck, Store, Lock, KeyRound } from 'lucide-react';
import { UserSession } from '../types';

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
      : '南高祭ポータル');

  const mobileHeaderThemeMap: Record<string, string> = {
    coral: 'bg-[#FF6B6B] border-[#4ECDC4]',
    indigo: 'bg-indigo-600 border-sky-400',
    emerald: 'bg-emerald-600 border-amber-300',
    amber: 'bg-amber-600 border-orange-300',
    rose: 'bg-pink-600 border-purple-300'
  };
  const headerThemeClass =
    mobileHeaderThemeMap[settings?.themeColor || 'coral'] ||
    mobileHeaderThemeMap.coral;

  return (
    <header
      className={`lg:hidden sticky top-0 z-20 ${headerThemeClass} text-white shadow-md border-b-4`}
    >
      <div className="px-3 sm:px-4 h-14 flex items-center justify-between gap-2">
        {/* Left: Hamburger menu (タブレット幅のみ表示・スマホ幅は上下ナビのため非表示) + Logo */}
        <div className="flex items-center gap-2 min-w-0">
          <button
            id="mobile-menu-toggle-btn"
            onClick={handleToggleMenu}
            className="hidden md:flex p-2 -ml-1 rounded-xl bg-white/20 hover:bg-white/30 text-white items-center gap-1.5 active:scale-95 transition-all"
            aria-label="メニューを開く"
          >
            <Menu className="w-5 h-5 text-white" />
            <span className="text-xs font-black">メニュー</span>
          </button>

          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-full bg-white text-[#FF6B6B] font-black flex items-center justify-center text-sm shadow-xs shrink-0 overflow-hidden">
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
              <span className="text-[10px] text-white/90 font-bold block -mt-0.5 truncate">
                {displayTabTitle}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Notifications & Auth icons */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Notification Bell */}
          <button
            id="mobile-notifications-btn"
            onClick={onOpenNotifications}
            className="relative p-2 rounded-xl bg-white/20 hover:bg-white/30 text-white active:scale-95 transition-all"
            aria-label="お知らせ"
          >
            <Bell className="w-5 h-5" />
            {totalUnread > 0 && (
              <span className="absolute -top-1 -right-1 px-1.5 py-0.5 bg-[#FFE66D] text-[#8B4513] text-[10px] font-black rounded-full shadow-xs border border-[#8B4513]/20">
                {totalUnread}
              </span>
            )}
          </button>

          {/* Auth indicator */}
          {currentUser ? (
            <>
              {/* 関係者ツールを開く */}
              <button
                onClick={handleAuthAction}
                className="p-2 rounded-xl bg-emerald-500 text-white font-black text-xs flex items-center gap-1 shadow-xs active:scale-95"
                title={currentUser.name || '関係者ツール'}
              >
                {currentUser.role === 'admin' ? (
                  <ShieldCheck className="w-4 h-4 text-[#FFE66D]" />
                ) : (
                  <Store className="w-4 h-4 text-white" />
                )}
                <span className="text-[10px] max-w-[60px] truncate">
                  {currentUser.role === 'admin' ? '運営' : '担当'}
                </span>
              </button>

              {/* アカウント追加・パスワード変更 */}
              <button
                onClick={onOpenLogin}
                className="p-2 rounded-xl bg-white/20 hover:bg-white/30 text-white active:scale-95 transition-all"
                title={
                  currentUser.role === 'admin'
                    ? 'アカウント追加・パスワード変更'
                    : 'パスワード変更'
                }
                aria-label="アカウント管理・パスワード変更"
              >
                <KeyRound className="w-4 h-4 text-[#FFE66D]" />
              </button>
            </>
          ) : (
            <button
              onClick={onOpenLogin}
              className="p-2 rounded-xl bg-white/20 hover:bg-white/30 text-white active:scale-95 transition-all"
              title="関係者ログイン"
            >
              <Lock className="w-4 h-4 text-[#FFE66D]" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
