import React, { useState } from 'react';
import {
  Flame,
  MapPin,
  Clock,
  PackageSearch,
  MessageSquare,
  Award,
  Bell,
  Edit3,
  Menu,
  X,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import { soundManager } from '../utils/soundEffects';

export type NavTabId = 'booths' | 'map' | 'schedule' | 'lost' | 'bulletin' | 'stamps';

interface NavbarProps {
  activeTab: NavTabId;
  setActiveTab: (tab: NavTabId) => void;
  onOpenBoothManager: () => void;
  onOpenNotifications: () => void;
  unreadNotificationsCount: number;
  stampCollectedCount: number;
  totalStampCount: number;
  storedLostItemsCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenBoothManager,
  onOpenNotifications,
  unreadNotificationsCount,
  stampCollectedCount,
  totalStampCount,
  storedLostItemsCount
}) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const tabs: {
    id: NavTabId;
    label: string;
    shortLabel: string;
    description: string;
    icon: React.FC<{ className?: string }>;
    badge?: string;
    badgeColor?: string;
  }[] = [
    {
      id: 'booths',
      label: 'ブース混雑状況',
      shortLabel: '混雑状況',
      description: '各ブースの待ち時間・リアルタイム状況',
      icon: Flame
    },
    {
      id: 'map',
      label: '校内マップ',
      shortLabel: '校内マップ',
      description: '校舎・模擬店・施設の位置と混雑ピン',
      icon: MapPin
    },
    {
      id: 'schedule',
      label: 'タイムスケジュール',
      shortLabel: 'ステージ',
      description: '体育館・野外ステージ・演劇の公演日程',
      icon: Clock
    },
    {
      id: 'lost',
      label: '忘れ物一覧',
      shortLabel: '忘れ物',
      description: '落とし物センター・保管状況の確認',
      icon: PackageSearch,
      badge: storedLostItemsCount > 0 ? `${storedLostItemsCount}件` : undefined,
      badgeColor: 'bg-[#FF6B6B] text-white'
    },
    {
      id: 'bulletin',
      label: '掲示板',
      shortLabel: '掲示板',
      description: '実行委員会・ブースからの公式連絡＆速報',
      icon: MessageSquare
    },
    {
      id: 'stamps',
      label: 'スタンプラリー',
      shortLabel: 'スタンプ',
      description: '校内6箇所のスポット巡り・景品引き換え',
      icon: Award,
      badge: `${stampCollectedCount}/${totalStampCount}`,
      badgeColor: 'bg-[#FFE66D] text-[#8B4513]'
    }
  ];

  const handleSelectTab = (tabId: NavTabId) => {
    setActiveTab(tabId);
    setIsDrawerOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#FF6B6B] text-white shadow-md border-b-4 border-[#4ECDC4]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6">
          {/* Main Top Header */}
          <div className="flex items-center justify-between h-14 sm:h-16 gap-2">
            {/* Left: Hamburger & Logo */}
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <button
                id="header-drawer-toggle-btn"
                onClick={() => setIsDrawerOpen(true)}
                className="p-2 -ml-1 rounded-xl bg-white/15 hover:bg-white/25 active:bg-white/30 text-white transition-colors flex items-center gap-1 sm:hidden"
                aria-label="メニューを開く"
              >
                <Menu className="w-5 h-5" />
                <span className="text-xs font-bold">メニュー</span>
              </button>

              <button
                onClick={() => handleSelectTab('booths')}
                className="flex items-center gap-2 sm:gap-2.5 text-left min-w-0 group"
              >
                <div className="bg-white text-[#FF6B6B] font-black rounded-full w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center text-base sm:text-xl shadow-md border-2 border-white shrink-0 group-hover:scale-105 transition-transform">
                  祝
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h1 className="font-black text-sm sm:text-lg text-white tracking-tight truncate">
                      祭Navi <span className="text-[#FFE66D] font-extrabold text-[11px] sm:text-xs bg-black/15 px-1.5 py-0.5 rounded-full">学校祭</span>
                    </h1>
                  </div>
                  <p className="text-[10px] sm:text-[11px] text-white/90 font-medium hidden xs:block truncate">
                    2026年度 学校祭『彩光』公式ナビ
                  </p>
                </div>
              </button>
            </div>

            {/* Right: Quick Actions */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Menu button for tablet/desktop */}
              <button
                onClick={() => setIsDrawerOpen(true)}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition-all border border-white/20"
              >
                <Menu className="w-4 h-4" />
                <span>メニュー一覧</span>
              </button>

              {/* Congestion Update Button for Staff */}
              <button
                id="header-open-manager-btn"
                onClick={onOpenBoothManager}
                className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 bg-[#FFE66D] hover:bg-[#fff085] text-[#8B4513] rounded-xl text-xs sm:text-sm font-black shadow-xs flex items-center gap-1 sm:gap-1.5 transition-all active:scale-95 border border-[#8B4513]/10"
                title="混雑度を変更する"
              >
                <Edit3 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#8B4513]" />
                <span>混雑更新</span>
              </button>

              {/* Notification Bell */}
              <button
                id="header-notification-btn"
                onClick={onOpenNotifications}
                className="relative p-2 sm:p-2.5 rounded-xl bg-white/20 hover:bg-white/30 text-white transition-colors"
                title="お知らせ"
              >
                <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
                {unreadNotificationsCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#FFE66D] text-[#8B4513] text-[10px] sm:text-xs font-black flex items-center justify-center border-2 border-[#FF6B6B] animate-bounce">
                    {unreadNotificationsCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Horizontal Scrollable Tabs */}
          <nav className="flex items-center gap-1.5 overflow-x-auto pb-2 pt-0.5 scrollbar-none -mx-1 px-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  id={`nav-tab-${tab.id}`}
                  onClick={() => handleSelectTab(tab.id)}
                  className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 whitespace-nowrap transition-all shrink-0 ${
                    isActive
                      ? 'bg-[#4ECDC4] text-white shadow-sm scale-102 border-2 border-white'
                      : 'bg-white/15 hover:bg-white/25 text-white'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isActive ? 'text-[#FFE66D]' : 'text-white/80'}`} />
                  <span>{tab.label}</span>
                  {tab.badge && (
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                        tab.badgeColor || 'bg-white/30 text-white'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Slide-out Vertical Side Menu Drawer (上下縦並びメニュー一覧) */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex animate-in fade-in duration-200">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsDrawerOpen(false)}
          />

          {/* Drawer Panel */}
          <div className="relative w-full max-w-xs bg-white text-[#2F2F2F] shadow-2xl flex flex-col h-full z-10 animate-in slide-in-from-left duration-200">
            {/* Drawer Header */}
            <div className="p-4 bg-[#FF6B6B] text-white flex items-center justify-between border-b-4 border-[#4ECDC4]">
              <div className="flex items-center gap-2">
                <div className="bg-white text-[#FF6B6B] font-black rounded-full w-8 h-8 flex items-center justify-center text-sm shadow-sm">
                  祝
                </div>
                <div>
                  <h2 className="font-black text-sm text-white leading-tight">メニュー一覧</h2>
                  <p className="text-[10px] text-white/90">2026年度 学校祭『彩光』</p>
                </div>
              </div>

              <button
                onClick={() => setIsDrawerOpen(false)}
                className="p-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-white transition-colors"
                aria-label="閉じる"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Vertical Menu List (上下に並んだ全機能一覧) */}
            <div className="p-3 overflow-y-auto flex-1 space-y-1.5">
              <div className="px-2 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                機能・ページ切り替え
              </div>

              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;

                return (
                  <button
                    key={tab.id}
                    id={`drawer-tab-${tab.id}`}
                    onClick={() => handleSelectTab(tab.id)}
                    className={`w-full p-3 rounded-2xl text-left flex items-center justify-between gap-3 transition-all ${
                      isActive
                        ? 'bg-[#4ECDC4] text-white shadow-md font-bold'
                        : 'bg-slate-50 hover:bg-slate-100 text-[#2F2F2F]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : 'bg-white border border-slate-200 text-[#FF6B6B] shadow-xs'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold truncate flex items-center gap-1.5">
                          <span>{tab.label}</span>
                        </div>
                        <div
                          className={`text-xs truncate ${
                            isActive ? 'text-white/90' : 'text-slate-500'
                          }`}
                        >
                          {tab.description}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {tab.badge && (
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                            tab.badgeColor || (isActive ? 'bg-white/30 text-white' : 'bg-slate-200 text-slate-700')
                          }`}
                        >
                          {tab.badge}
                        </span>
                      )}
                      <ChevronRight
                        className={`w-4 h-4 ${
                          isActive ? 'text-white' : 'text-slate-400'
                        }`}
                      />
                    </div>
                  </button>
                );
              })}

              {/* Staff Tools Section in Drawer */}
              <div className="pt-4 mt-3 border-t border-slate-100 space-y-2">
                <div className="px-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
                  <span>関係者・係用ツール</span>
                </div>

                <button
                  onClick={() => {
                    setIsDrawerOpen(false);
                    onOpenBoothManager();
                  }}
                  className="w-full p-3 rounded-2xl bg-[#FFE66D]/30 hover:bg-[#FFE66D]/50 border border-[#FFE66D] text-[#2F2F2F] text-left flex items-center gap-3 transition-colors"
                >
                  <div className="w-9 h-9 rounded-xl bg-[#FFE66D] text-[#8B4513] flex items-center justify-center shrink-0 shadow-xs">
                    <Edit3 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold">混雑度・待ち時間 更新パネル</div>
                    <div className="text-[11px] text-slate-500">ブース担当者・実行委員用</div>
                  </div>
                </button>
              </div>
            </div>

            {/* Drawer Footer */}
            <div className="p-3 bg-slate-50 border-t border-slate-200 text-center text-[11px] text-slate-400">
              2026年度 学校祭『彩光』公式Web
            </div>
          </div>
        </div>
      )}
    </>
  );
};

