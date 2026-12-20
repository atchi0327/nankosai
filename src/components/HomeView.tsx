import React, { useState, useEffect, useMemo } from 'react';
import { FESTIVAL_OFFICIAL_GUIDE } from '../data/initialData';
import {
  FestivalSettings,
  Booth,
  TimelineEvent,
  Announcement,
  TriviaCard,
  FaqItem,
  isFacilityBooth
} from '../types';
import {
  Clock,
  Vote,
  Sparkles,
  ChevronRight,
  Flame,
  Calendar,
  AlertTriangle,
  Building2,
  ExternalLink,
  MessageSquareQuote,
  ShieldCheck,
  Award,
  GraduationCap,
  User,
  Users,
  Leaf,
  Music,
  Megaphone,
  Info,
  HelpCircle,
  MapPin,
  Lightbulb
} from 'lucide-react';
import { NavTabId } from './Sidebar';
import { TransitBoard } from './TransitBoard';
import { TriviaCardSlider } from './TriviaCardSlider';
import { FaqModal } from './FaqModal';
import { InfoModal } from './InfoModal';

interface HomeViewProps {
  settings: FestivalSettings;
  announcements: Announcement[];
  booths: Booth[];
  timeline: TimelineEvent[];
  triviaCards?: TriviaCard[];
  bulletinPosts?: any[];
  onNavigateTab?: (tab: NavTabId) => void;
  onNavigate?: (tab: NavTabId) => void;
  onOpenBoothDetail?: (booth: Booth) => void;
  onOpenDetailModal?: (booth: Booth) => void;
  onOpenNotifications?: () => void;
  faqItems?: FaqItem[];
  isAdmin?: boolean;
}

type HomeModalId = 'faq' | 'rules' | 'greetings' | 'access' | 'trivia' | null;

const LEGACY_GREETING_ICON_MAP: Record<string, string> = {
  '👨‍🏫': 'graduation',
  '🧑‍🎓': 'users',
  '🎓': 'graduation',
  '🎤': 'music',
  '🎪': 'sparkles'
};

function resolveGreetingIconKey(
  rawIcon: string | undefined,
  title: string,
  roleText: string,
  authorName: string
): string {
  if (rawIcon === 'none') return 'none';
  if (rawIcon && rawIcon !== 'auto') {
    return LEGACY_GREETING_ICON_MAP[rawIcon] || rawIcon;
  }

  const combined = `${title} ${roleText}`;
  if (/環境|美化|ごみ|ゴミ|清掃|エコ/.test(combined)) return 'leaf';
  if (/警備|広報|接待|安全|救護|防災/.test(combined)) return 'shield';
  if (/全校企画|装飾|アーチ|アート/.test(combined)) return 'sparkles';
  if (/総務|統括|本部|運営|管理/.test(combined)) return 'building';
  if (/音楽|ピアノ|ステージ|放送|六華|ライブ/.test(combined)) return 'music';
  if (/校長|教頭|先生|教諭|教員|顧問|事務/.test(combined)) return 'graduation';
  if (/部|課|係|委員会|企画|生徒会/.test(combined)) return 'users';
  if (authorName.trim()) return 'user';
  return 'message';
}

function renderGreetingIcon(iconKey: string, className = 'w-4 h-4') {
  const props = { className, strokeWidth: 1.8 };
  switch (iconKey) {
    case 'none':
      return null;
    case 'graduation':
      return <GraduationCap {...props} />;
    case 'user':
      return <User {...props} />;
    case 'users':
      return <Users {...props} />;
    case 'building':
      return <Building2 {...props} />;
    case 'leaf':
      return <Leaf {...props} />;
    case 'sparkles':
      return <Sparkles {...props} />;
    case 'shield':
      return <ShieldCheck {...props} />;
    case 'music':
      return <Music {...props} />;
    case 'megaphone':
      return <Megaphone {...props} />;
    case 'info':
      return <Info {...props} />;
    default:
      return <MessageSquareQuote {...props} />;
  }
}

export const HomeView: React.FC<HomeViewProps> = ({
  settings,
  announcements,
  booths,
  triviaCards = [],
  onNavigateTab,
  onNavigate,
  onOpenBoothDetail,
  onOpenDetailModal,
  faqItems = [],
  isAdmin = false
}) => {
  const [openModal, setOpenModal] = useState<HomeModalId>(null);

  const isFaqPublished = settings?.moduleVisibility?.faq ?? true;
  const isFaqAdminPreview = !isFaqPublished && isAdmin;
  const canShowFaqButton = isFaqPublished || isFaqAdminPreview;
  const publishedFaqCount = useMemo(
    () => faqItems.filter((item) => item.isPublished).length,
    [faqItems]
  );

  const greetingsList = settings.greetings || [];
  const guide = settings.officialGuide || FESTIVAL_OFFICIAL_GUIDE;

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
            <h1 className="text-3xl sm:text-5xl lg:text-6xl tracking-tight text-slate-900 leading-[1.12]">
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

      {/* 3. QUICK ACCESS TILES */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3">
        <button
          type="button"
          onClick={() => handleNav('booths')}
          className="p-3 md:p-4 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 shadow-xs flex flex-row md:flex-col items-center md:text-center gap-2.5 md:gap-0 group transition-all cursor-pointer"
        >
          <div className="w-9 h-9 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center md:mb-2 shrink-0 group-hover:scale-110 transition-transform">
            <Building2 className="w-4 h-4 md:w-6 md:h-6" />
          </div>
          <div className="text-left md:text-center min-w-0">
            <span className="text-xs md:text-sm font-bold text-slate-800 block leading-tight">
              ブース一覧(混雑状況)
            </span>
            <span className="text-[10px] md:text-[11px] text-slate-400 mt-0.5 block truncate">
              全{booths.filter((b) => !isFacilityBooth(b)).length}団体 待ち時間
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleNav('schedule')}
          className="p-3 md:p-4 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 shadow-xs flex flex-row md:flex-col items-center md:text-center gap-2.5 md:gap-0 group transition-all cursor-pointer"
        >
          <div className="w-9 h-9 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center md:mb-2 shrink-0 group-hover:scale-110 transition-transform">
            <Clock className="w-4 h-4 md:w-6 md:h-6" />
          </div>
          <div className="text-left md:text-center min-w-0">
            <span className="text-xs md:text-sm font-bold text-slate-800 block leading-tight">
              タイムスケジュール
            </span>
            <span className="text-[10px] md:text-[11px] text-slate-400 mt-0.5 block truncate">
              第1体育館＆ホール
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleNav('map')}
          className="p-3 md:p-4 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 shadow-xs flex flex-row md:flex-col items-center md:text-center gap-2.5 md:gap-0 group transition-all cursor-pointer"
        >
          <div className="w-9 h-9 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center md:mb-2 shrink-0 group-hover:scale-110 transition-transform">
            <Sparkles className="w-4 h-4 md:w-6 md:h-6" />
          </div>
          <div className="text-left md:text-center min-w-0">
            <span className="text-xs md:text-sm font-bold text-slate-800 block leading-tight">
              校内マップ
            </span>
            <span className="text-[10px] md:text-[11px] text-slate-400 mt-0.5 block truncate">
              各階・トイレ・エコステ
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleNav('stamps')}
          className="p-3 md:p-4 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 shadow-xs flex flex-row md:flex-col items-center md:text-center gap-2.5 md:gap-0 group transition-all cursor-pointer"
        >
          <div className="w-9 h-9 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center md:mb-2 shrink-0 group-hover:scale-110 transition-transform">
            <Award className="w-4 h-4 md:w-6 md:h-6" />
          </div>
          <div className="text-left md:text-center min-w-0">
            <span className="text-xs md:text-sm font-bold text-slate-800 block leading-tight">
              スタンプラリー
            </span>
            <span className="text-[10px] md:text-[11px] text-slate-400 mt-0.5 block truncate">
              QRスキャンで景品GET
            </span>
          </div>
        </button>
      </div>

      {/* 3.5. ご案内・インフォメーション（すべてタップでモーダル表示） */}
      <section className="space-y-2.5">
        <h2 className="text-xs font-black tracking-wider text-slate-500 px-1">
          ご案内・インフォメーション
        </h2>
        <div
          className={`grid grid-cols-2 gap-2 sm:gap-2.5 ${
            canShowFaqButton ? 'lg:grid-cols-5' : 'lg:grid-cols-4'
          }`}
        >
          {canShowFaqButton && (
            <button
              type="button"
              onClick={() => setOpenModal('faq')}
              className="p-3 bg-white hover:bg-slate-50 border border-slate-200 rounded-2xl shadow-xs flex items-center gap-2.5 text-left transition-all active:scale-[0.98] cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-theme-soft text-theme flex items-center justify-center shrink-0">
                <HelpCircle className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-black text-slate-900 block truncate">
                  よくある質問
                </span>
                <span className="text-[10px] font-bold text-slate-500 block truncate">
                  {isFaqAdminPreview
                    ? '準備中（管理者）'
                    : publishedFaqCount > 0
                    ? `${publishedFaqCount}件`
                    : 'タップして確認'}
                </span>
              </div>
            </button>
          )}

          <button
            type="button"
            onClick={() => setOpenModal('rules')}
            className="p-3 bg-white hover:bg-slate-50 border border-slate-200 rounded-2xl shadow-xs flex items-center gap-2.5 text-left transition-all active:scale-[0.98] cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-xs font-black text-slate-900 block truncate">
                ルール・注意
              </span>
              <span className="text-[10px] font-bold text-slate-500 block truncate">
                飲食・避難要領
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setOpenModal('greetings')}
            className="p-3 bg-white hover:bg-slate-50 border border-slate-200 rounded-2xl shadow-xs flex items-center gap-2.5 text-left transition-all active:scale-[0.98] cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <MessageSquareQuote className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-xs font-black text-slate-900 block truncate">
                ご挨拶
              </span>
              <span className="text-[10px] font-bold text-slate-500 block truncate">
                {greetingsList.length > 0
                  ? `${greetingsList.length}件のメッセージ`
                  : '各部署メッセージ'}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setOpenModal('access')}
            className="p-3 bg-white hover:bg-slate-50 border border-slate-200 rounded-2xl shadow-xs flex items-center gap-2.5 text-left transition-all active:scale-[0.98] cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-xs font-black text-slate-900 block truncate">
                アクセス
              </span>
              <span className="text-[10px] font-bold text-slate-500 block truncate">
                交通・最寄り駅
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setOpenModal('trivia')}
            className={`p-3 bg-white hover:bg-slate-50 border border-slate-200 rounded-2xl shadow-xs flex items-center gap-2.5 text-left transition-all active:scale-[0.98] cursor-pointer ${
              canShowFaqButton ? 'col-span-2 lg:col-span-1' : ''
            }`}
          >
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Lightbulb className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-xs font-black text-slate-900 block truncate">
                南高の豆知識
              </span>
              <span className="text-[10px] font-bold text-slate-500 block truncate">
                {triviaCards.length > 0
                  ? `豆知識を見る（${triviaCards.length}件）`
                  : '学校の魅力紹介'}
              </span>
            </div>
          </button>
        </div>
      </section>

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
                type="button"
                onClick={() => handleNav('booths')}
                className="text-xs font-bold text-rose-600 hover:text-rose-700 flex items-center gap-0.5 cursor-pointer"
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

      {/* ================= MODALS ================= */}
      <FaqModal
        isOpen={openModal === 'faq'}
        onClose={() => setOpenModal(null)}
        items={faqItems}
        isAdminPreview={isFaqAdminPreview}
      />

      <InfoModal
        isOpen={openModal === 'rules'}
        onClose={() => setOpenModal(null)}
        title="ご来場・観覧時の注意事項＆ルール案内"
        subtitle="ステージ観覧・飲食ルール・ゴミ分別・避難要領"
        icon={<ShieldCheck className="w-5 h-5" />}
      >
        <div className="space-y-5">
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
      </InfoModal>

      <InfoModal
        isOpen={openModal === 'greetings'}
        onClose={() => setOpenModal(null)}
        title="ご挨拶・各部署からのメッセージ"
        subtitle="南高祭運営委員会"
        icon={<MessageSquareQuote className="w-5 h-5" />}
      >
        {greetingsList.length === 0 ? (
          <div className="py-8 text-center text-xs font-bold text-slate-400">
            現在、メッセージは準備中です。
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {greetingsList.map((greet) => {
              const g = greet as any;
              const titleText = (g.title || '').trim();
              const roleLabel = (g.roleTitle || g.authorRole || '').trim();
              const authorName = (g.authorName || '').trim();
              const hasAuthorInfo = Boolean(roleLabel || authorName);
              const hasHeader = Boolean(titleText || hasAuthorInfo);

              const iconKey = resolveGreetingIconKey(
                g.avatarIcon,
                titleText,
                roleLabel,
                authorName
              );
              const iconNode = renderGreetingIcon(iconKey, 'w-4 h-4');

              return (
                <div
                  key={greet.id}
                  className="p-4 sm:p-5 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col gap-3"
                >
                  {hasHeader ? (
                    <>
                      <div className="flex items-center gap-3 pb-2.5 border-b border-slate-200/70">
                        {iconNode && (
                          <span className="w-8 h-8 rounded-lg bg-white border border-slate-200/80 text-slate-700 flex items-center justify-center shrink-0">
                            {iconNode}
                          </span>
                        )}
                        <div className="min-w-0 flex-1">
                          {titleText ? (
                            <>
                              <div className="text-sm font-extrabold text-slate-900 leading-snug">
                                {titleText}
                              </div>
                              {hasAuthorInfo && (
                                <div className="text-[11px] font-bold text-slate-500 mt-0.5">
                                  {[roleLabel, authorName].filter(Boolean).join(' ')}
                                </div>
                              )}
                            </>
                          ) : (
                            <>
                              {roleLabel && (
                                <div className="text-[11px] font-bold text-slate-500 leading-tight">
                                  {roleLabel}
                                </div>
                              )}
                              {authorName && (
                                <div className="text-sm font-extrabold text-slate-900 leading-snug">
                                  {authorName}
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                        {greet.message}
                      </p>
                    </>
                  ) : (
                    <div className="flex items-start gap-3">
                      {iconNode && (
                        <span className="w-8 h-8 rounded-lg bg-white border border-slate-200/80 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                          {iconNode}
                        </span>
                      )}
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-wrap min-w-0 flex-1">
                        {greet.message}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </InfoModal>

      <InfoModal
        isOpen={openModal === 'access'}
        onClose={() => setOpenModal(null)}
        title="交通アクセス・最寄り駅発車案内"
        subtitle="ACCESS & TIMETABLE"
        icon={<MapPin className="w-5 h-5" />}
      >
        <div className="space-y-4">
          <div className="flex items-start justify-between flex-wrap gap-2 pb-3 border-b border-slate-100">
            <p className="text-xs sm:text-sm text-slate-600">
              〒064-8611 札幌市中央区南18条西6丁目1番1号
            </p>
            <p className="text-xs sm:text-sm text-slate-600">
            （駐車場はございませんので公共交通機関をご利用ください）
            </p>
            <a
              href="https://maps.google.com/?q=北海道札幌南高等学校"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-bold transition-colors shrink-0"
            >
              <span>Google マップで開く</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <TransitBoard />
        </div>
      </InfoModal>

      <InfoModal
        isOpen={openModal === 'trivia'}
        onClose={() => setOpenModal(null)}
        title="南高の豆知識"
        subtitle="学校の魅力・あるある"
        icon={<Lightbulb className="w-5 h-5" />}
      >
        {triviaCards.length > 0 ? (
          <TriviaCardSlider cards={triviaCards} settings={settings} />
        ) : (
          <div className="py-8 text-center text-xs font-bold text-slate-400">
            現在、豆知識カードを準備中です。
          </div>
        )}
      </InfoModal>
    </div>
  );
};
