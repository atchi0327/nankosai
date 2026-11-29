import React, { useState, useEffect } from 'react';
import { FESTIVAL_OFFICIAL_GUIDE } from '../data/initialData';
import {
  FestivalSettings,
  Booth,
  TimelineEvent,
  Announcement
} from '../types';
import {
  Clock,
  Vote,
  Sparkles,
  ChevronRight,
  ChevronDown,
  Flame,
  Calendar,
  AlertTriangle,
  Building2,
  ExternalLink,
  MessageSquareQuote,
  ShieldCheck,
  Award
} from 'lucide-react';
import { NavTabId } from './Sidebar';

interface HomeViewProps {
  settings: FestivalSettings;
  announcements: Announcement[];
  booths: Booth[];
  timeline: TimelineEvent[];
  bulletinPosts?: any[];
  onNavigateTab?: (tab: NavTabId) => void;
  onNavigate?: (tab: NavTabId) => void;
  onOpenBoothDetail?: (booth: Booth) => void;
  onOpenDetailModal?: (booth: Booth) => void;
  onOpenNotifications?: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  settings,
  announcements,
  booths,
  onNavigateTab,
  onNavigate,
  onOpenBoothDetail,
  onOpenDetailModal
}) => {
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  const handleNav = (tab: NavTabId) => {
    if (typeof onNavigateTab === 'function') {
      onNavigateTab(tab);
    } else if (typeof onNavigate === 'function') {
      onNavigate(tab);
    }
  };

  const handleOpenDetail = (booth: Booth) => {
    if (typeof onOpenBoothDetail === 'function') {
      onOpenBoothDetail(booth);
    } else if (typeof onOpenDetailModal === 'function') {
      onOpenDetailModal(booth);
    }
  };

  const [timeLeft, setTimeLeft] = useState<{
    targetTitle: string;
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    isFinished: boolean;
  } | null>(null);

  useEffect(() => {
    function calculateActiveCountdown() {
      const now = Date.now();
      const list =
        settings.countdowns && settings.countdowns.length > 0
          ? settings.countdowns
          : settings.countdownTargetDate
          ? [
              {
                id: 'default-cd',
                title: settings.countdownLabel || '南高祭 開催まで',
                targetTime: settings.countdownTargetDate
              }
            ]
          : [];

      if (list.length === 0) {
        setTimeLeft(null);
        return;
      }

      const activeItem =
        list.find((c) => c.id === settings.activeCountdownId) || list[0];
      if (!activeItem || !activeItem.targetTime) {
        setTimeLeft(null);
        return;
      }

      const targetMs = new Date(activeItem.targetTime).getTime();
      if (isNaN(targetMs)) {
        setTimeLeft(null);
        return;
      }

      const diff = targetMs - now;
      if (diff <= 0) {
        setTimeLeft({
          targetTitle: activeItem.title,
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          isFinished: true
        });
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / 1000 / 60) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      setTimeLeft({
        targetTitle: activeItem.title,
        days,
        hours,
        minutes,
        seconds,
        isFinished: false
      });
    }

    calculateActiveCountdown();
    const interval = setInterval(calculateActiveCountdown, 1000);
    return () => clearInterval(interval);
  }, [
    settings.countdowns,
    settings.activeCountdownId,
    settings.countdownTargetDate,
    settings.countdownLabel
  ]);

  const congestionPriority: Record<string, number> = {
    vacant: 1,
    moderate: 2,
    crowded: 3,
    very_crowded: 4,
    sold_out: 5
  };

  const popularBooths = [...booths]
    .sort((a, b) => {
      const pA = congestionPriority[a.congestion] ?? 99;
      const pB = congestionPriority[b.congestion] ?? 99;
      if (pA !== pB) {
        return pA - pB;
      }
      return (b.favoriteCount || 0) - (a.favoriteCount || 0);
    })
    .slice(0, 3);

  const unreadAnnouncements = announcements.slice(0, 2);
  const vis = (settings.moduleVisibility || {}) as any;
  const isBoothListVisible =
    vis.boothList !== false && vis.congestionList !== false;

  const votingUrl =
    (settings as any).votingFormUrl || (settings as any).voteFormUrl;
  const votingLabel =
    (settings as any).votingButtonLabel ||
    (settings as any).voteFormLabel ||
    'みなみ大賞に投票する！';

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 1. HERO HEADER WITH COUNTDOWN & FESTIVAL THEME */}
      <section className="relative pt-2 pb-6 sm:pt-6 sm:pb-10 overflow-hidden">
        {/* 空間に溶け込む淡い近未来オーロラ＆グリッド */}
        <div
          className="absolute inset-0 -z-10 opacity-40 pointer-events-none [mask-image:radial-gradient(ellipse_at_top,black_40%,transparent_80%)]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(99,102,241,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(99,102,241,0.12) 1px, transparent 1px)',
            backgroundSize: '40px 40px'
          }}
        />
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 -z-10 w-[34rem] h-64 bg-gradient-to-r from-cyan-400/20 via-indigo-400/20 to-rose-400/20 blur-3xl rounded-full pointer-events-none" />

        {/* 背景の透かしローマ字（NANKOSAI） */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-6 sm:top-4 -z-10 pointer-events-none select-none overflow-hidden flex justify-start sm:justify-end"
        >
          <span className="text-[4.2rem] sm:text-[7.5rem] lg:text-[9.5rem] font-black tracking-tighter leading-none bg-gradient-to-r from-indigo-900/[0.06] via-slate-900/[0.05] to-cyan-900/[0.06] bg-clip-text text-transparent whitespace-nowrap">
            NANKOSAI
          </span>
        </div>

        <div className="space-y-5 sm:space-y-7">
          {/* 上部メタラベル */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm">
            <span className="inline-flex items-center gap-2 font-mono font-bold tracking-widest uppercase text-indigo-600">
              <span className="w-2 h-2 rounded-full bg-cyan-500 animate-ping" />
              <span>
                第{settings.editionNumber}回 / {settings.academicYear}
              </span>
            </span>
            <span className="text-slate-300">|</span>
            <span className="font-bold tracking-wider text-slate-600">
              THEME — <span className="text-slate-900">{settings.subTitle}</span>
            </span>
          </div>

          {/* メインタイトル＋ローマ字ルビ */}
          <div className="space-y-2">
            <p className="text-xs sm:text-sm font-mono font-extrabold tracking-[0.28em] text-indigo-500/80 uppercase pl-0.5">
              NANKOSAI
            </p>
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 leading-[1.12]">
              {settings.siteTitle}
            </h1>

            {/* 開催日時 */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5 text-xs sm:text-sm font-bold text-slate-600 pt-2">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-indigo-500 shrink-0" />
                <span className="text-slate-400 font-mono text-xs">DAY 01</span>
                <span className="text-slate-800">{settings.openHoursDay1}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-cyan-500 shrink-0" />
                <span className="text-slate-400 font-mono text-xs">DAY 02</span>
                <span className="text-slate-800">{settings.openHoursDay2}</span>
              </div>
            </div>
          </div>

          {/* カウントダウン＆投票アクション */}
          <div className="pt-5 border-t border-slate-200/80 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            {timeLeft && (
              <div>
                <div className="flex items-center gap-2 text-xs font-extrabold tracking-wider text-indigo-600 mb-2.5">
                  <Clock className="w-3.5 h-3.5 animate-pulse" />
                  <span>{timeLeft.targetTitle}</span>
                </div>
                <div className="inline-flex items-baseline divide-x divide-slate-200">
                  <div className="pr-4 sm:pr-6">
                    <span className="text-3xl sm:text-5xl font-black font-mono tabular-nums tracking-tighter text-slate-900">
                      {String(timeLeft.days).padStart(2, '0')}
                    </span>
                    <span className="ml-1 text-[11px] sm:text-xs font-bold text-slate-400">
                      日
                    </span>
                  </div>
                  <div className="px-4 sm:px-6">
                    <span className="text-3xl sm:text-5xl font-black font-mono tabular-nums tracking-tighter text-slate-900">
                      {String(timeLeft.hours).padStart(2, '0')}
                    </span>
                    <span className="ml-1 text-[11px] sm:text-xs font-bold text-slate-400">
                      時間
                    </span>
                  </div>
                  <div className="px-4 sm:px-6">
                    <span className="text-3xl sm:text-5xl font-black font-mono tabular-nums tracking-tighter text-slate-900">
                      {String(timeLeft.minutes).padStart(2, '0')}
                    </span>
                    <span className="ml-1 text-[11px] sm:text-xs font-bold text-slate-400">
                      分
                    </span>
                  </div>
                  <div className="pl-4 sm:pl-6">
                    <span className="text-3xl sm:text-5xl font-black font-mono tabular-nums tracking-tighter bg-gradient-to-r from-indigo-600 to-cyan-500 bg-clip-text text-transparent">
                      {String(timeLeft.seconds).padStart(2, '0')}
                    </span>
                    <span className="ml-1 text-[11px] sm:text-xs font-bold text-cyan-600">
                      秒
                    </span>
                  </div>
                </div>
              </div>
            )}

            {votingUrl && (
              <div>
                <a
                  href={votingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative inline-flex items-center justify-center gap-3 w-full sm:w-auto px-7 py-3.5 sm:py-4 rounded-full bg-slate-900 text-white font-bold text-sm sm:text-base tracking-wide shadow-[0_12px_30px_-8px_rgba(15,23,42,0.45)] hover:bg-indigo-600 hover:shadow-[0_14px_32px_-6px_rgba(79,70,229,0.5)] transition-all duration-300 active:scale-95"
                >
                  <Vote className="w-5 h-5 text-cyan-300 transition-transform duration-300 group-hover:rotate-12" />
                  <span>{votingLabel}</span>
                  <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-white transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-0.5" />
                </a>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 持ち物案内バナー（最優先ハイライト表示） */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 p-[2px] shadow-md">
        <div className="bg-white rounded-[14px] px-4 py-3.5 sm:px-6 sm:py-5 flex items-start sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center text-2xl shrink-0">
              👟
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-black tracking-wider uppercase text-rose-600 bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-200 mb-1">
                <span>IMPORTANT / ご来場の皆さまへ</span>
              </div>
              <h2 className="text-sm sm:text-lg font-black text-slate-900 leading-snug">
                当日は「上靴」と「外靴を入れる靴袋」を必ずご持参ください
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 font-medium mt-0.5">
                校舎内は土足厳禁です。スリッパの貸出数には限りがございますのでご協力をお願いします。
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. RECENT ANNOUNCEMENTS SUMMARY */}
      {unreadAnnouncements.length > 0 && (
        <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-xs border border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              運営委員会からのお知らせ
            </h2>
          </div>
          <div className="space-y-2">
            {unreadAnnouncements.map((ann) => (
              <div
                key={ann.id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-start justify-between gap-3 text-xs sm:text-sm"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-black ${
                        ann.urgency === 'emergency'
                          ? 'bg-red-100 text-red-700'
                          : ann.urgency === 'important'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-blue-100 text-blue-700'
                      }`}
                    >
                      {ann.urgency === 'emergency'
                        ? '緊急速報'
                        : ann.urgency === 'important'
                        ? '重要'
                        : 'お知らせ'}
                    </span>
                    <span className="font-bold text-slate-800">{ann.title}</span>
                  </div>
                  <p className="text-slate-600 text-xs mt-1 leading-relaxed">
                    {ann.content}
                  </p>
                </div>
                <span className="text-[11px] text-slate-400 font-mono shrink-0">
                  {ann.timestamp}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. QUICK ACCESS TILES (PC画面のみ表示・スマホは上下固定ナビに集約) */}
      <div className="hidden md:grid grid-cols-4 gap-3">
        <button
          onClick={() => handleNav('booths')}
          className="p-4 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 shadow-xs flex flex-col items-center text-center group transition-all"
        >
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
            <Building2 className="w-6 h-6" />
          </div>
          <span className="text-sm font-bold text-slate-800">ブース混雑状況</span>
          <span className="text-[11px] text-slate-400 mt-0.5">
            全{booths.length}団体 待ち時間確認
          </span>
        </button>

        <button
          onClick={() => handleNav('schedule')}
          className="p-4 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 shadow-xs flex flex-col items-center text-center group transition-all"
        >
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
            <Clock className="w-6 h-6" />
          </div>
          <span className="text-sm font-bold text-slate-800">タイムスケジュール</span>
          <span className="text-[11px] text-slate-400 mt-0.5">
            第1体育館＆ホール
          </span>
        </button>

        <button
          onClick={() => handleNav('map')}
          className="p-4 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 shadow-xs flex flex-col items-center text-center group transition-all"
        >
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
            <Sparkles className="w-6 h-6" />
          </div>
          <span className="text-sm font-bold text-slate-800">校内マップ</span>
          <span className="text-[11px] text-slate-400 mt-0.5">
            各階・トイレ・エコステ
          </span>
        </button>

        <button
          onClick={() => handleNav('stamps')}
          className="p-4 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 shadow-xs flex flex-col items-center text-center group transition-all"
        >
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
            <Award className="w-6 h-6" />
          </div>
          <span className="text-sm font-bold text-slate-800">スタンプラリー</span>
          <span className="text-[11px] text-slate-400 mt-0.5">
            QRスキャンで景品GET
          </span>
        </button>
      </div>

      {/* 4. POPULAR BOOTHS PREVIEW */}
      {isBoothListVisible && (
        <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-xs border border-slate-200">
          <div className="flex items-center justify-between mb-3.5">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Flame className="w-5 h-5 text-rose-500" />
              注目・人気ブース PICKUP
            </h2>
            <button
              onClick={() => handleNav('booths')}
              className="text-xs font-bold text-rose-600 hover:text-rose-700 flex items-center gap-0.5"
            >
              全ブースを見る
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {popularBooths.map((booth) => (
              <div
                key={booth.id}
                onClick={() => handleOpenDetail(booth)}
                className="p-3.5 rounded-xl bg-slate-50 hover:bg-rose-50/50 border border-slate-200/80 cursor-pointer transition-all hover:border-rose-300"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-lg">{booth.logoIcon || '🎪'}</span>
                  <span className="text-[11px] font-bold text-rose-600 bg-rose-100/70 px-2 py-0.5 rounded-full">
                    ★ {booth.favoriteCount}
                  </span>
                </div>
                <h3 className="font-bold text-slate-800 text-sm line-clamp-1">
                  {booth.name}
                </h3>
                <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                  {booth.organization} • {booth.locationName}
                </p>
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700">
                    {booth.category}
                  </span>
                  <span
                    className={`font-black ${
                      booth.congestion === 'vacant'
                        ? 'text-[#00796B]'
                        : booth.congestion === 'moderate'
                        ? 'text-[#8B4513]'
                        : booth.congestion === 'crowded'
                        ? 'text-[#E65100]'
                        : booth.congestion === 'very_crowded'
                        ? 'text-[#C62828]'
                        : 'text-[#6A1B9A]'
                    }`}
                  >
                    {booth.congestion === 'sold_out'
                      ? '整理券 / 完売'
                      : booth.congestion === 'vacant'
                      ? '空いている'
                      : `${booth.waitTimeMinutes}分待ち`}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ABOUT MINAMI：南高の魅力紹介（フレームレス・Web特設サイト風） */}
      <section className="py-5 sm:py-8 border-t
