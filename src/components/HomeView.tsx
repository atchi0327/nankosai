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
      <section className="relative isolate pt-2 pb-6 sm:pt-6 sm:pb-10 overflow-hidden">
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
          <span className="text-[4.2rem] sm:text-[7.5rem] lg:text-[9.5rem] font-black tracking-tighter leading-none bg-gradient-to-r from-indigo-900/[0.08] via-slate-900/[0.07] to-cyan-900/[0.08] bg-clip-text text-transparent whitespace-nowrap">
            NANKOSAI
          </span>
        </div>

        <div className="space-y-5 sm:space-y-7">
          {/* 上部メタラベル */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm">
            <span className="inline-flex items-center gap-2 font-mono font-bold tracking-widest uppercase text-indigo-600">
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
            <h1 className="text-3xl sm:text-5xl lg:text-6xl　tracking-tight text-slate-900 leading-[1.12]">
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
                当日は「上靴」と「外靴を入れる靴袋」をご持参されることをおすすめします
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
      {isBoothListVisible && (() => {
        const getCategoryIcon = (category?: string, customIcon?: string): string => {
          if (customIcon && customIcon !== '🎪') return customIcon;
          const normalizeMap: Record<string, string> = {
            food: '飲食店',
            rest: '飲食店',
            attraction: 'アトラクション',
            exhibition: 'クラブ',
            stage: 'クラブ'
          };
          const normalized = (category && normalizeMap[category]) || category || '有志団体';
          const iconMap: Record<string, string> = {
            '屋台': '🍳',
            'クラブ': '🎨',
            '有志団体': '✨',
            '飲食店': '☕',
            'お化け屋敷': '👻',
            '縁日': '🎯',
            'アトラクション': '🎪',
            'カジノ': '♠️',
            '脱出ゲーム': '🧪'
          };
          return iconMap[normalized] || '🎪';
        };

        return (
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
                  <div className="flex items-center justify-between gap-2 mb-2 min-h-[36px]">
                    {booth.logoUrl ? (
                      <div className="h-9 max-w-[175px] rounded-lg bg-white border border-slate-200/80 px-2 py-1 flex items-center justify-center overflow-hidden">
                        <img
                          src={booth.logoUrl}
                          alt={`${booth.name} ロゴ`}
                          className="h-full w-auto max-w-full object-contain"
                        />
                      </div>
                    ) : (
                      <div className="w-9 h-9 rounded-lg bg-white border border-slate-200/80 flex items-center justify-center text-lg shrink-0">
                        {getCategoryIcon(booth.category, booth.logoIcon)}
                      </div>
                    )}
                    <span className="text-[11px] font-bold text-rose-600 bg-rose-100/70 px-2 py-0.5 rounded-full shrink-0">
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
                        ? '完売 / 終了'
                        : booth.congestion === 'vacant'
                        ? '空いている'
                        : booth.congestion === 'moderate'
                        ? 'やや混雑'
                        : booth.congestion === 'crowded'
                        ? '混雑中'
                        : '大行列'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* ABOUT MINAMI：南高の魅力紹介（フレームレス・Web特設サイト風） */}
      <section className="py-5 sm:py-8 border-t border-slate-200/80 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs font-mono font-bold tracking-widest uppercase text-indigo-600">
              ABOUT OUR SCHOOL
            </p>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 mt-1">
              南高ってどんな学校？
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            中学生・受験生の皆さまへ、南高の日常と魅力をご紹介します
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-1">
          <div className="group space-y-2 border-l-2 border-indigo-500 pl-4 py-1">
            <div className="text-xs font-mono font-black text-indigo-600">
              01 / SCHOOL SPIRIT
            </div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
              生徒が主役の自由で熱い校風
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              学校祭や体育大会など、企画から運営まで生徒自身がアイデアを出し合って作り上げます。「やってみたい」を全力で応援する空気があります。
            </p>
          </div>

          <div className="group space-y-2 border-l-2 border-cyan-500 pl-4 py-1">
            <div className="text-xs font-mono font-black text-cyan-600">
              02 / CLUB & STUDY
            </div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
              勉強も部活も本気で打ち込む文武両道
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              日々の授業や進路実現への高い意識を持ちながら、運動部・文化部ともに放課後遅くまで仲間と切磋琢磨し、多くの部が全道・全国レベルで活躍しています。
            </p>
          </div>

          <div className="group space-y-2 border-l-2 border-rose-500 pl-4 py-1">
            <div className="text-xs font-mono font-black text-rose-500">
              03 / FESTIVAL
            </div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
              伝統と新しい挑戦が詰まった南高祭
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              クラス展示やブース、迫力のステージ発表まで、全校生徒が一丸となって準備してきました。ぜひ各フロアを巡って南高生のエネルギーを感じてください！
            </p>
          </div>
        </div>
      </section>

      {/* 実行委員会 公式Instagram バナー */}
      <section className="rounded-3xl bg-gradient-to-r from-amber-500 via-pink-500 to-purple-600 p-[1.5px] shadow-md">
        <div className="bg-white rounded-[22.5px] p-5 sm:p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 text-white flex items-center justify-center shadow-md shrink-0">
              <svg
                className="w-7 h-7"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-black tracking-wider uppercase bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                  OFFICIAL INSTAGRAM
                </span>
                <span className="text-[11px] font-bold bg-pink-50 text-pink-700 px-2 py-0.5 rounded-full border border-pink-200">
                  準備風景・最新情報発信中
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 mt-0.5">
                南高祭実行委員会 公式Instagram
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                準備の裏側、当日のハイライトをリアルタイムで更新しています！
              </p>
            </div>
          </div>

          <a
            href="https://www.instagram.com/sapporomnm_seitokai/"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-extrabold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all active:scale-95 shrink-0"
          >
            <span>Instagramで最新投稿を見る</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </section>

      {/* 4.5. OFFICIAL FESTIVAL GUIDE & RULES（タップ開閉式アコーディオン） */}
      {(() => {
        const guide = settings.officialGuide || FESTIVAL_OFFICIAL_GUIDE;
        return (
          <div className="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden">
            <button
              type="button"
              onClick={() => setIsGuideOpen((prev) => !prev)}
              className="w-full p-4 sm:p-5 flex items-center justify-between text-left hover:bg-slate-50/80 transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-rose-500 shrink-0" />
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-slate-900">
                    ご来場・観覧時の注意事項＆ルール案内
                  </h2>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    ステージ観覧・飲食ルール・ゴミ分別・避難要領はこちらをタップ
                  </p>
                </div>
              </div>
              <ChevronDown
                className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                  isGuideOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isGuideOpen && (
              <div className="p-4 sm:p-6 pt-2 border-t border-slate-100 space-y-5 animate-fade-in">
                {/* ステージ観覧時の注意点 */}
                <div className="space-y-2.5">
                  <h3 className="text-xs sm:text-sm font-extrabold text-indigo-900 flex items-center gap-1.5">
                    <span>🎭 ステージ発表を観覧する際の注意点</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                    {guide.stageRules.map((r, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-xl bg-indigo-50/60 border border-indigo-100"
                      >
                        <div className="font-extrabold text-indigo-950 mb-1">
                          {r.title}
                        </div>
                        <div className="text-indigo-800 leading-relaxed">
                          {r.desc}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ブース・飲食ルール */}
                <div className="space-y-2.5">
                  <h3 className="text-xs sm:text-sm font-extrabold text-amber-900 flex items-center gap-1.5">
                    <span>🍔 ブース・飲食ルール・土足厳禁エリア</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                    {guide.foodRules.map((r, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-xl bg-amber-50/60 border border-amber-100"
                      >
                        <div className="font-extrabold text-amber-950 mb-1">
                          {r.title}
                        </div>
                        <div className="text-amber-800 leading-relaxed">
                          {r.desc}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ゴミ分別・エコステーション */}
                <div className="space-y-2.5">
                  <h3 className="text-xs sm:text-sm font-extrabold text-emerald-900 flex items-center gap-1.5">
                    <span>🌱 ゴミ分別・エコステーション案内</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                    {guide.wasteRules.map((r, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-100"
                      >
                        <div className="font-extrabold text-emerald-950 mb-1">
                          {r.title}
                        </div>
                        <div className="text-emerald-800 leading-relaxed">
                          {r.desc}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 避難要領 */}
                <div className="p-3.5 rounded-xl bg-red-50/70 border border-red-200 space-y-2 text-xs">
                  <div className="font-extrabold text-red-900 flex items-center gap-2 flex-wrap">
                    <span>🚨 {guide.evacuationGuide.title}</span>
                    <span className="bg-red-200 text-red-900 px-2 py-0.5 rounded text-[11px]">
                      指定避難場所: {guide.evacuationGuide.assemblyPoint}
                    </span>
                  </div>
                  <ul className="list-disc list-inside space-y-1 text-red-800 leading-relaxed">
                    {guide.evacuationGuide.instructions.map((inst, idx) => (
                      <li key={idx}>{inst}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* 5. GREETINGS & MESSAGES */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-xs border border-slate-200 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <MessageSquareQuote className="w-5 h-5 text-indigo-600" />
            ご挨拶・各部署からのメッセージ
          </h2>
          <span className="text-xs text-slate-400 font-medium">
            南高祭運営委員会
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(settings.greetings || []).map((greet) => {
            const g = greet as any;
            const roleLabel = g.roleTitle || g.authorRole || '';
            const isTeacherRole = /校長|教頭|先生|教諭|教員|顧問|事務/.test(roleLabel);
            const resolvedIcon =
              g.avatarIcon === 'none'
                ? null
                : g.avatarIcon || (roleLabel ? (isTeacherRole ? '👨‍🏫' : '🧑‍🎓') : '🎓');

            return (
              <div
                key={greet.id}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2"
              >
                <div className="flex items-center gap-3">
                  {resolvedIcon && (
                    <span className="text-2xl p-2 bg-white rounded-xl shadow-xs border border-slate-200 shrink-0">
                      {resolvedIcon}
                    </span>
                  )}
                  <div className="min-w-0">
                    {roleLabel && (
                      <div className="text-xs font-bold text-indigo-600">
                        {roleLabel}
                      </div>
                    )}
                    <div className="text-sm font-extrabold text-slate-900">
                      {greet.authorName}
                    </div>
                  </div>
                </div>
                {g.title && (
                  <div className="text-xs font-extrabold text-slate-800 pt-0.5">
                    {g.title}
                  </div>
                )}
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-0.5">
                  {greet.message}
                </p>
              </div>
            );
          })}
        </div>
        import React, { useState, useEffect, useMemo } from 'react';
import { Train, Bus, TramFront, Clock, ExternalLink } from 'lucide-react';

type TransitType = 'tram' | 'subway' | 'bus';

interface DirectionSchedule {
  directionLabel: string; // 例: "すすきの・西4丁目方面"
  destination: string;    // 行先表示: "すすきの"
  badgeColor: string;     // LEDの色
  weekday: string[];      // 平日ダイヤ ("HH:MM" 形式)
  weekend: string[];      // 土日祝ダイヤ ("HH:MM" 形式)
}

interface TransitStation {
  id: TransitType;
  name: string;
  walkMinutes: string;
  directions: DirectionSchedule[];
  officialUrl: string;
}

// ▼ 時刻表データ（実際の時刻表に合わせて "HH:MM" を書き換えてください）
const TRANSIT_DATA: TransitStation[] = [
  {
    id: 'tram',
    name: '市電「静修学園前」',
    walkMinutes: '徒歩約3分',
    officialUrl: 'https://www.city.sapporo.jp/st/shiden/',
    directions: [
      {
        directionLabel: '内回り（すすきの・西4丁目方面）',
        destination: 'すすきの',
        badgeColor: 'text-amber-400',
        weekday: ['09:05', '09:13', '09:21', '09:29', '10:05', '10:15', '12:00', '13:30', '14:10', '14:22', '15:05', '15:15', '15:25', '15:35', '16:00'],
        weekend: ['09:08', '09:18', '09:28', '10:08', '10:18', '12:08', '13:38', '14:15', '14:27', '15:08', '15:18', '15:28', '15:38', '16:08'],
      },
      {
        directionLabel: '外回り（電車事業所前・中央図書館方面）',
        destination: '中央図書館前',
        badgeColor: 'text-emerald-400',
        weekday: ['09:02', '09:10', '09:18', '10:02', '12:05', '13:35', '14:12', '15:02', '15:12', '15:22', '15:32', '16:02'],
        weekend: ['09:05', '09:15', '09:25', '10:05', '12:05', '13:35', '14:15', '15:05', '15:15', '15:25', '15:35', '16:05'],
      },
    ],
  },
  {
    id: 'subway',
    name: '地下鉄南北線「幌平橋駅」',
    walkMinutes: '徒歩約7分',
    officialUrl: 'https://www.city.sapporo.jp/st/subway/',
    directions: [
      {
        directionLabel: '1番ホーム（大通・さっぽろ・麻生方面）',
        destination: '麻生',
        badgeColor: 'text-emerald-400',
        weekday: ['09:04', '09:11', '09:18', '10:04', '12:04', '13:34', '14:11', '15:04', '15:11', '15:18', '15:25', '16:04'],
        weekend: ['09:06', '09:14', '09:22', '10:06', '12:06', '13:36', '14:14', '15:06', '15:14', '15:22', '15:30', '16:06'],
      },
      {
        directionLabel: '2番ホーム（平岸・澄川・真駒内方面）',
        destination: '真駒内',
        badgeColor: 'text-amber-400',
        weekday: ['09:02', '09:09', '09:16', '10:02', '12:02', '13:32', '14:09', '15:02', '15:09', '15:16', '15:23', '16:02'],
        weekend: ['09:03', '09:11', '09:19', '10:03', '12:03', '13:33', '14:11', '15:03', '15:11', '15:19', '15:27', '16:03'],
      },
    ],
  },
  {
    id: 'bus',
    name: 'バス停「南18条西6丁目」',
    walkMinutes: '徒歩約2分',
    officialUrl: 'https://www.jotetsu.co.jp/bus/',
    directions: [
      {
        directionLabel: '札幌駅前・大通方面',
        destination: '札幌駅前',
        badgeColor: 'text-amber-400',
        weekday: ['09:15', '09:45', '10:15', '12:15', '13:45', '14:15', '15:15', '15:45', '16:15'],
        weekend: ['09:20', '10:20', '12:20', '13:50', '14:20', '15:20', '15:50', '16:20'],
      },
      {
        directionLabel: '藻岩山麓・真駒内方面',
        destination: '真駒内駅',
        badgeColor: 'text-emerald-400',
        weekday: ['09:30', '10:30', '12:30', '14:00', '15:00', '15:30', '16:30'],
        weekend: ['09:35', '10:35', '12:35', '14:05', '15:05', '15:35', '16:35'],
      },
    ],
  },
];

export const TransitBoard: React.FC = () => {
  const [selectedId, setSelectedId] = useState<TransitType>('tram');
  const [now, setNow] = useState<Date>(() => new Date());

  // 1秒ごとに現在時刻を更新
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const isWeekend = now.getDay() === 0 || now.getDay() === 6;
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const currentStation = useMemo(
    () => TRANSIT_DATA.find((s) => s.id === selectedId) || TRANSIT_DATA[0],
    [selectedId]
  );

  // 指定方向の「先発」「次発」を2本計算
  const getUpcomingDepartures = (dir: DirectionSchedule) => {
    const list = isWeekend ? dir.weekend : dir.weekday;
    return list
      .map((timeStr) => {
        const [h, m] = timeStr.split(':').map(Number);
        const totalMin = h * 60 + m;
        return {
          timeStr,
          diffMin: totalMin - currentMinutes,
        };
      })
      .filter((item) => item.diffMin >= 0)
      .slice(0, 2);
  };

  const formatClock = (date: Date) => {
    const hh = String(date.getHours()).padStart(2, '0');
    const mm = String(date.getMinutes()).padStart(2, '0');
    const ss = String(date.getSeconds()).padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  };

  return (
    <div className="bg-slate-900 text-white rounded-2xl p-4 sm:p-5 shadow-md border border-slate-700 space-y-4">
      {/* ヘッダー：タイトルとデジタル時計 */}
      <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-700/80 pb-3">
        <div>
          <div className="text-[11px] font-bold text-slate-400 tracking-wider">
            REALTIME DEPARTURE BOARD / アクセス発車案内
          </div>
          <div className="text-sm sm:text-base font-black text-white flex items-center gap-2 mt-0.5">
            <span>{currentStation.name}</span>
            <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-slate-800 text-slate-300">
              {currentStation.walkMinutes}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-black/60 px-3 py-1.5 rounded-xl border border-slate-700">
          <span
            className={`text-[10px] font-black px-1.5 py-0.5 rounded ${
              isWeekend ? 'bg-rose-500/20 text-rose-300' : 'bg-sky-500/20 text-sky-300'
            }`}
          >
            {isWeekend ? '土日祝ダイヤ' : '平日ダイヤ'}
          </span>
          <div className="font-mono text-sm sm:text-base font-black text-emerald-400 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            <span>{formatClock(now)}</span>
          </div>
        </div>
      </div>

      {/* 交通機関切り替えタブ */}
      <div className="grid grid-cols-3 gap-1.5 bg-slate-800/90 p-1 rounded-xl">
        <button
          type="button"
          onClick={() => setSelectedId('tram')}
          className={`py-2 px-2 rounded-lg text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            selectedId === 'tram'
              ? 'bg-amber-500 text-slate-950 shadow-xs'
              : 'text-slate-300 hover:bg-slate-700/60'
          }`}
        >
          <TramFront className="w-4 h-4 shrink-0" />
          <span>市電</span>
        </button>
        <button
          type="button"
          onClick={() => setSelectedId('subway')}
          className={`py-2 px-2 rounded-lg text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            selectedId === 'subway'
              ? 'bg-emerald-500 text-slate-950 shadow-xs'
              : 'text-slate-300 hover:bg-slate-700/60'
          }`}
        >
          <Train className="w-4 h-4 shrink-0" />
          <span>地下鉄</span>
        </button>
        <button
          type="button"
          onClick={() => setSelectedId('bus')}
          className={`py-2 px-2 rounded-lg text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            selectedId === 'bus'
              ? 'bg-sky-500 text-slate-950 shadow-xs'
              : 'text-slate-300 hover:bg-slate-700/60'
          }`}
        >
          <Bus className="w-4 h-4 shrink-0" />
          <span>バス</span>
        </button>
      </div>

      {/* 電光掲示板本体（方面別） */}
      <div className="space-y-3">
        {currentStation.directions.map((dir, idx) => {
          const departures = getUpcomingDepartures(dir);

          return (
            <div
              key={idx}
              className="bg-black rounded-xl p-3.5 border border-slate-800 space-y-2.5"
            >
              <div className="text-xs font-bold text-slate-400 flex items-center justify-between">
                <span>{dir.directionLabel}</span>
                <span className="text-[10px] text-slate-500">定刻目安</span>
              </div>

              {departures.length === 0 ? (
                <div className="py-2 text-center font-mono text-xs sm:text-sm font-bold text-amber-400/80">
                  本日の運行は終了しました
                </div>
              ) : (
                <div className="space-y-2 font-mono">
                  {departures.map((dep, depIdx) => {
                    const isSoon = dep.diffMin <= 3;
                    return (
                      <div
                        key={dep.timeStr}
                        className="flex items-center justify-between bg-slate-950/90 px-3 py-2 rounded-lg border border-slate-800/80"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                            {depIdx === 0 ? '先発' : '次発'}
                          </span>
                          <span className="text-base sm:text-lg font-black text-amber-400 tracking-wider">
                            {dep.timeStr}
                          </span>
                          <span className={`text-xs sm:text-sm font-bold ${dir.badgeColor}`}>
                            {dir.destination} 行
                          </span>
                        </div>

                        <div className="text-right">
                          {dep.diffMin === 0 ? (
                            <span className="text-xs sm:text-sm font-black text-red-400 animate-pulse">
                              まもなく発車
                            </span>
                          ) : (
                            <span
                              className={`text-xs sm:text-sm font-black ${
                                isSoon ? 'text-amber-300 animate-pulse' : 'text-emerald-400'
                              }`}
                            >
                              あと {dep.diffMin} 分
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* フッター注釈＆公式リンク */}
      <div className="flex items-center justify-between flex-wrap gap-2 text-[11px] text-slate-400 pt-1">
        <span>※標準時刻表に基づく目安です（天候・交通状況により前後します）</span>
        <a
          href={currentStation.officialUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sky-400 hover:underline font-bold"
        >
          <span>公式運行情報</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
};
      </div>
    </div>
  );
};
