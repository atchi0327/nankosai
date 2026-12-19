import React, { useState, useRef } from 'react';
import {
  Home,
  Flame,
  MapPin,
  Clock,
  PackageSearch,
  MessageSquare,
  Award,
  Bell,
  Lock,
  LogOut,
  LogIn,
  ShieldCheck,
  X,
  Sliders,
  PanelLeftClose,
  PanelLeft,
  MessageSquarePlus,
  Camera
} from 'lucide-react';
import { UserSession, FestivalSettings } from '../types';
import { StaffConsoleTab } from './StaffConsoleModal';
import { resolveThemeHex } from '../utils/themeColors';
import { FeedbackModal } from './FeedbackModal';

export type NavTabId =
  | 'home'
  | 'booths'
  | 'map'
  | 'schedule'
  | 'lost'
  | 'bulletin'
  | 'stamps'
  | 'geoguessr';

interface SidebarProps {
  activeTab: NavTabId;
  setActiveTab: (tab: NavTabId) => void;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
  isCollapsedDesktop?: boolean;
  onToggleCollapseDesktop?: () => void;
  currentUser: UserSession | null;
  settings: FestivalSettings;
  onOpenLogin?: () => void;
  onLogout?: () => void;
  onOpenStaffConsole?: (tab?: StaffConsoleTab) => void;
  onOpenNotifications?: () => void;
  unreadNotificationsCount?: number;
  storedLostItemsCount?: number;
  stampCollectedCount?: number;
  totalStampCount?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  isOpenMobile = false,
  onCloseMobile = () => {},
  isCollapsedDesktop = false,
  onToggleCollapseDesktop = () => {},
  currentUser,
  settings,
  onOpenLogin = () => {},
  onLogout = () => {},
  onOpenStaffConsole = () => {},
  onOpenNotifications = () => {},
  unreadNotificationsCount = 0,
  storedLostItemsCount = 0,
  stampCollectedCount = 0,
  totalStampCount = 0
}) => {
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (!isOpenMobile) return;
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!isOpenMobile || touchStartXRef.current === null || touchStartYRef.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
    const deltaY = e.changedTouches[0].clientY - touchStartYRef.current;

    if (deltaX < -50 && Math.abs(deltaX) > Math.abs(deltaY)) {
      onCloseMobile();
    }

    touchStartXRef.current = null;
    touchStartYRef.current = null;
  };

  const vis = (settings.moduleVisibility || {}) as any;
  const themeHex = resolveThemeHex(settings.themeColor);

  const menuItems: {
    id: NavTabId;
    label: string;
    description: string;
    icon: React.FC<{ className?: string }>;
    badge?: string;
    badgeStyle?: React.CSSProperties;
    badgeColor?: string;
    isLocked?: boolean;
  }[] = [
    {
      id: 'home',
      label: 'ホーム',
      description: '総合案内・ルール・豆知識',
      icon: Home
    },
    {
      id: 'booths',
      label: 'ブース混雑状況',
      description: 'リアルタイム待ち時間',
      icon: Flame,
      isLocked: vis.boothList === false || vis.congestionList === false
    },
    {
      id: 'map',
      label: '校内マップ',
      description: '施設・ブースの地図',
      icon: MapPin,
      isLocked: vis.campusMap === false || vis.map === false
    },
    {
      id: 'schedule',
      label: 'タイムスケジュール',
      description: 'ステージ発表団体の日程',
      icon: Clock,
      isLocked: vis.timeline === false || vis.timelineSchedule === false || vis.timetable === false
    },
    {
      id: 'lost',
      label: '忘れ物一覧',
      description: '落とし物・保管状況',
      icon: PackageSearch,
      badge: storedLostItemsCount > 0 ? `${storedLostItemsCount}件` : undefined,
      badgeStyle: { backgroundColor: themeHex, color: '#ffffff' },
      isLocked: vis.lostAndFound === false
    },
    {
      id: 'bulletin',
      label: '掲示板',
      description: '公式・ブース情報速報',
      icon: MessageSquare,
      isLocked: vis.bulletin === false || vis.bulletinBoard === false
    },
    {
      id: 'stamps',
      label: 'スタンプラリー',
      description: 'QRスポット巡り',
      icon: Award,
      badge: totalStampCount > 0 ? `${stampCollectedCount}/${totalStampCount}` : undefined,
      badgeColor:
        stampCollectedCount === totalStampCount && totalStampCount > 0
          ? 'bg-emerald-500 text-white'
          : 'bg-amber-400 text-slate-900',
      isLocked: vis.stampRally === false
    },
    {
      id: 'geoguessr',
      label: '校内ジオゲッサー',
      description: '写真から場所を当てよう',
      icon: Camera,
      isLocked: vis.geoGuessr === false
    }
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div
          onClick={onCloseMobile}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-xs transition-opacity"
        />
      )}

      {/* Sidebar Container */}
      <aside
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className={`fixed top-0 bottom-0 left-0 z-50 lg:static lg:z-auto bg-[#262626] text-white flex flex-col transition-all duration-300 ease-in-out shrink-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${
          isCollapsedDesktop ? 'lg:w-20' : 'w-72 lg:w-72'
        } shadow-2xl lg:shadow-none h-full overflow-hidden`}
      >
        {/* Brand Header */}
        <div className="p-4 sm:p-5 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div
              style={{ backgroundColor: themeHex }}
              className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-xl shadow-sm text-white shrink-0 overflow-hidden"
            >
              {settings.logoUrl ? (
                <img src={settings.logoUrl} alt="Logo" className="w-full h-full object-cover" />
              ) : (
                <span>{settings.logoText || '祭'}</span>
              )}
            </div>
            {!isCollapsedDesktop && (
              <div className="min-w-0 transition-opacity duration-200">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-black px-2 py-0.5 rounded bg-white/10 text-white">
                    第{settings.editionNumber}回
                  </span>
                  <span className="text-[10px] text-slate-400 font-bold">{settings.academicYear}</span>
                </div>
                <h1 className="font-extrabold text-base tracking-tight text-white line-clamp-1 mt-0.5">
                  {settings.siteTitle}
                </h1>
                <div className="text-[11px] text-slate-400 font-medium truncate">
                  テーマ：{settings.subTitle}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1">
            {/* Desktop Collapse Toggle Button */}
            <button
              onClick={onToggleCollapseDesktop}
              className="hidden lg:flex p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
              title={isCollapsedDesktop ? 'メニューを展開' : 'メニューを折りたたむ'}
            >
              {isCollapsedDesktop ? <PanelLeft className="w-5 h-5" /> : <PanelLeftClose className="w-5 h-5" />}
            </button>

            {/* Mobile Close Button */}
            <button
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 overflow-y-auto px-2 sm:px-3 py-1 space-y-1 scrollbar-thin">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  onCloseMobile();
                }}
                style={isActive ? { backgroundColor: themeHex } : undefined}
                title={isCollapsedDesktop ? `${item.label} (${item.description})` : undefined}
                className={`w-full flex items-center ${
                  isCollapsedDesktop ? 'justify-center px-2 py-3' : 'justify-between px-3.5 py-3'
                } rounded-xl text-left transition-all ${
                  isActive
                    ? 'text-white font-bold shadow-sm'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  {!isCollapsedDesktop && (
                    <div className="truncate">
                      <div className="text-sm font-bold flex items-center gap-1.5">
                        <span>{item.label}</span>
                        {item.isLocked && (
                          <span className="text-[10px] bg-black/40 text-amber-300 px-1.5 py-0.5 rounded font-medium flex items-center gap-0.5">
                            <Lock className="w-2.5 h-2.5" /> 準備中
                          </span>
                        )}
                      </div>
                      <div
                        className={`text-[11px] truncate ${
                          isActive ? 'text-white/85' : 'text-slate-400'
                        }`}
                      >
                        {item.description}
                      </div>
                    </div>
                  )}
                </div>
                {!isCollapsedDesktop && item.badge && (
                  <span
                    style={item.badgeStyle}
                    className={`ml-2 px-2 py-0.5 text-xs font-extrabold rounded-full shrink-0 ${
                      item.badgeColor || ''
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Feedback, Notifications & Login Quick Access */}
        <div className="p-2 sm:p-3 space-y-2 border-t border-white/10">
          {/* Feedback Button */}
          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              setIsFeedbackOpen(true);
            }}
            title={isCollapsedDesktop ? 'ご意見・不具合報告' : undefined}
            className={`w-full flex items-center ${
              isCollapsedDesktop ? 'justify-center p-2.5' : 'justify-between px-3.5 py-2.5'
            } rounded-xl bg-white/10 hover:bg-white/15 active:scale-[0.99] text-slate-200 text-xs font-bold transition-all cursor-pointer`}
          >
            <div className="flex items-center gap-2">
              <MessageSquarePlus className="w-4 h-4 text-sky-400 shrink-0" />
              {!isCollapsedDesktop && <span>ご意見・不具合報告</span>}
            </div>
          </button>

          {/* Notifications Button */}
          <button
            type="button"
            onClick={() => {
              onOpenNotifications();
              onCloseMobile();
            }}
            title={isCollapsedDesktop ? '緊急・運営お知らせ' : undefined}
            className={`w-full flex items-center ${
              isCollapsedDesktop ? 'justify-center p-2.5' : 'justify-between px-3.5 py-2.5'
            } rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-bold transition-all relative cursor-pointer`}
          >
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-amber-400 shrink-0" />
              {!isCollapsedDesktop && <span>緊急・運営お知らせ</span>}
            </div>
            {unreadNotificationsCount > 0 && (
              <span
                className={`${
                  isCollapsedDesktop ? 'absolute -top-1 -right-1' : 'ml-2'
                } px-1.5 py-0.5 rounded-full bg-red-500 text-white text-[10px] font-black`}
              >
                {unreadNotificationsCount}
              </span>
            )}
          </button>

          {/* Staff Login / Console Bar */}
          {currentUser ? (
            <div className={`rounded-xl bg-white/10 ${isCollapsedDesktop ? 'p-2 space-y-2 text-center' : 'p-3 space-y-2'}`}>
              {!isCollapsedDesktop ? (
                <>
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                      <ShieldCheck className="w-4 h-4" />
                      <span>
                        {currentUser.role === 'admin'
                          ? '南高祭運営委員会'
                          : currentUser.role === 'booth_staff'
                          ? 'ブース担当者'
                          : 'ステージ担当者'}
                      </span>
                    </div>
                    <button
                      onClick={onLogout}
                      title="ログアウト"
                      className="text-slate-400 hover:text-rose-400 p-1 rounded"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="text-[11px] text-slate-300 font-medium truncate">
                    ログイン中: {currentUser.name}
                  </div>
                  <button
                    onClick={() => {
                      onOpenStaffConsole();
                      onCloseMobile();
                    }}
                    className="w-full py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <Sliders className="w-3.5 h-3.5" />
                    <span>関係者ツールを開く</span>
                  </button>
                  <button
                    onClick={() => {
                      onOpenLogin();
                      onCloseMobile();
                    }}
                    className="w-full py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Lock className="w-3 h-3 text-amber-400" />
                    <span>
                      {currentUser.role === 'admin' ? 'アカウント追加・パスワード変更' : 'パスワード変更'}
                    </span>
                  </button>
                </>
              ) : (
                <div className="space-y-1">
                  <button
                    onClick={() => {
                      onOpenStaffConsole();
                      onCloseMobile();
                    }}
                    title="関係者ツールを開く"
                    className="w-full p-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center"
                  >
                    <Sliders className="w-4 h-4" />
                  </button>
                  <button
                    onClick={onLogout}
                    title="ログアウト"
                    className="w-full p-1.5 text-slate-400 hover:text-rose-400 flex items-center justify-center"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => {
                onOpenLogin();
                onCloseMobile();
              }}
              title={isCollapsedDesktop ? '関係者ログイン' : undefined}
              className={`w-full flex items-center justify-center gap-2 ${
                isCollapsedDesktop ? 'p-2.5' : 'py-2.5 px-3'
              } rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all`}
            >
              <LogIn className="w-4 h-4 text-emerald-400 shrink-0" />
              {!isCollapsedDesktop && <span>関係者ログイン</span>}
            </button>
          )}
        </div>

        {/* Footer Info */}
        {!isCollapsedDesktop && (
          <div className="p-3 bg-black/20 text-center">
            <p className="text-[10px] text-slate-400 font-medium">
              {settings.footerTitle || '北海道札幌南高等学校 第74回南高祭運営委員会'}
            </p>
          </div>
        )}
      </aside>

      {/* Googleフォーム埋め込みモーダル（asideの外側に配置） */}
      <FeedbackModal
        isOpen={isFeedbackOpen}
        onClose={() => setIsFeedbackOpen(false)}
      />
    </>
  );
};
