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
  Flame,
  Calendar,
  AlertTriangle,
  Info,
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
  timeline,
  onNavigateTab,
  onNavigate,
  onOpenBoothDetail,
  onOpenDetailModal,
  onOpenNotifications = () => {}
}) => {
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
  // Real-time Countdown calculation (Strictly follows selected active countdown without automatic jumping)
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
      const list = (settings.countdowns && settings.countdowns.length > 0)
        ? settings.countdowns
        : settings.countdownTargetDate
        ? [{ id: 'default-cd', title: settings.countdownLabel || '南高祭 開催まで', targetTime: settings.countdownTargetDate }]
        : [];

      if (list.length === 0) {
        setTimeLeft(null);
        return;
      }

      // Pick the explicitly selected active target, or the first configured target
      let activeItem = list.find((c) => c.id === settings.activeCountdownId) || list[0];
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
  }, [settings.countdowns, settings.activeCountdownId, settings.countdownTargetDate, settings.countdownLabel]);

  // Featured booths (high favorite or vacant)
  const congestionPriority: Record<string, number> = {
    vacant: 1,
    moderate: 2,
    crowded: 3,
    very_crowded: 4,
    sold_out: 5,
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
  const isBoothListVisible = vis.boothList !== false && vis.congestionList !== false;

  const heroGradientMap: Record<string, string> = {
    coral: 'from-rose-900 via-slate-900 to-indigo-950 border-rose-800/40',
    indigo: 'from-indigo-900 via-slate-900 to-sky-950 border-indigo-800/40',
    emerald: 'from-emerald-900 via-slate-900 to-teal-950 border-emerald-800/40',
    amber: 'from-amber-900 via-slate-900 to-orange-950 border-amber-800/40',
    rose: 'from-pink-900 via-slate-900 to-purple-950 border-pink-800/40'
  };
  const heroThemeClass = heroGradientMap[settings.themeColor || 'coral'] || heroGradientMap.coral;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 1. HERO HEADER WITH COUNTDOWN & FESTIVAL THEME (フレームレス・Web特設サイト風) */}
      <section className="relative pt-4 pb-8 sm:pt-8 sm:pb-12 overflow-hidden">
        {/* 空間に溶け込む淡い近未来オーロラ＆グリッド（四角い枠なし） */}
        <div
          className="absolute inset-0 -z-10 opacity-40 pointer-events-none [mask-image:radial-gradient(ellipse_at_top,black_40%,transparent_80%)]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(99,102,241,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(99,102,241,0.12) 1px, transparent 1px)',
            backgroundSize: '40px 40px'
          }}
        />
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 -z-10 w-[34rem] h-64 bg-gradient-to-r from-cyan-400/20 via-indigo-400/20 to-rose-400/20 blur-3xl rounded-full pointer-events-none" />

        <div className="space-y-6 sm:space-y-8">
          {/* 上部メタラベル（線とテキストだけで構成） */}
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

          {/* メインタイトル（箱に入れず大きく開放的に配置） */}
          <div className="space-y-4">
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 leading-[1.12]">
              {settings.siteTitle}
            </h1>

            {/* 開催日時（枠なし・シンプル配列） */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm font-bold text-slate-600 pt-1">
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

          {/* カウントダウン＆投票アクション（下部の細いライン上に横並び配置） */}
          <div className="pt-6 border-t border-slate-200/80 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            {/* カウントダウン（箱をなくし縦線ディバイダーで構成） */}
            {timeLeft && (
              <div>
                <div className="flex items-center gap-2 text-xs font-extrabold tracking-wider text-indigo-600 mb-3">
                  <Clock className="w-3.5 h-3.5 animate-pulse" />
                  <span>{timeLeft.targetTitle}</span>
                </div>
                <div className="inline-flex items-baseline divide-x divide-slate-200">
                  <div className="pr-4 sm:pr-6">
                    <span className="text-3xl sm:text-5xl font-black font-mono tabular-nums tracking-tighter text-slate-900">
                      {String(timeLeft.days).padStart(2, '0')}
                    </span>
                    <span className="ml-1 text-[11px] sm:text-xs font-bold text-slate-400">日</span>
                  </div>
                  <div className="px-4 sm:px-6">
                    <span className="text-3xl sm:text-5xl font-black font-mono tabular-nums tracking-tighter text-slate-900">
                      {String(timeLeft.hours).padStart(2, '0')}
                    </span>
                    <span className="ml-1 text-[11px] sm:text-xs font-bold text-slate-400">時間</span>
                  </div>
                  <div className="px-4 sm:px-6">
                    <span className="text-3xl sm:text-5xl font-black font-mono tabular-nums tracking-tighter text-slate-900">
                      {String(timeLeft.minutes).padStart(2, '0')}
                    </span>
                    <span className="ml-1 text-[11px] sm:text-xs font-bold text-slate-400">分</span>
                  </div>
                  <div className="pl-4 sm:pl-6">
                    <span className="text-3xl sm:text-5xl font-black font-mono tabular-nums tracking-tighter bg-gradient-to-r from-indigo-600 to-cyan-500 bg-clip-text text-transparent">
                      {String(timeLeft.seconds).padStart(2, '0')}
                    </span>
                    <span className="ml-1 text-[11px] sm:text-xs font-bold text-cyan-600">秒</span>
                  </div>
                </div>
              </div>
            )}

            {/* 投票フォームボタン（WebサイトのメインCTA風） */}
            {(settings.votingFormUrl || settings.voteFormUrl) && (
              <div>
                <a
                  href={settings.votingFormUrl || settings.voteFormUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative inline-flex items-center gap-3 px-7 py-4 rounded-full bg-slate-900 text-white font-bold text-sm sm:text-base tracking-wide shadow-[0_12px_30px_-8px_rgba(15,23,42,0.45)] hover:bg-indigo-600 hover:shadow-[0_14px_32px_-6px_rgba(79,70,229,0.5)] transition-all duration-300 active:scale-95"
                >
                  <Vote className="w-5 h-5 text-cyan-300 transition-transform duration-300 group-hover:rotate-12" />
                  <span>{settings.votingButtonLabel || settings.voteFormLabel || 'みなみ大賞に投票する！'}</span>
                  <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-white transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-0.5" />
                </a>
              </div>
            )}
          </div>
        </div>
      </section>
      
      {/* 2. RECENT ANNOUNCEMENTS SUMMARY */}
      {unreadAnnouncements.length > 0 && (
        <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-xs border border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              運営委員会からのお知らせ
            </h2>
            <button
              onClick={() => handleNav('bulletin')}
              className="text-xs font-bold text-rose-600 hover:text-rose-700 flex items-center gap-0.5"
            >
              掲示板へ
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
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
                  <p className="text-slate-600 text-xs mt-1 leading-relaxed">{ann.content}</p>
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
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          onClick={() => handleNav('booths')}
          className="p-4 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 shadow-xs flex flex-col items-center text-center group transition-all"
        >
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
            <Building2 className="w-6 h-6" />
          </div>
          <span className="text-sm font-bold text-slate-800">ブース混雑状況</span>
          <span className="text-[11px] text-slate-400 mt-0.5">全{booths.length}団体 待ち時間確認</span>
        </button>

        <button
          onClick={() => handleNav('schedule')}
          className="p-4 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 shadow-xs flex flex-col items-center text-center group transition-all"
        >
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
            <Clock className="w-6 h-6" />
          </div>
          <span className="text-sm font-bold text-slate-800">タイムスケジュール</span>
          <span className="text-[11px] text-slate-400 mt-0.5">第1体育館＆ホール</span>
        </button>

        <button
          onClick={() => handleNav('map')}
          className="p-4 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 shadow-xs flex flex-col items-center text-center group transition-all"
        >
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
            <Sparkles className="w-6 h-6" />
          </div>
          <span className="text-sm font-bold text-slate-800">校内マップ</span>
          <span className="text-[11px] text-slate-400 mt-0.5">各階・トイレ・エコステ</span>
        </button>

        <button
          onClick={() => handleNav('stamps')}
          className="p-4 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 shadow-xs flex flex-col items-center text-center group transition-all"
        >
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
            <Award className="w-6 h-6" />
          </div>
          <span className="text-sm font-bold text-slate-800">スタンプラリー</span>
          <span className="text-[11px] text-slate-400 mt-0.5">QRスキャンで景品GET</span>
        </button>
      </div>

{/* 4. POPULAR BOOTHS PREVIEW */}
      {isBoothListVisible && (
        <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200">
          <div className="flex items-center justify-between mb-4">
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
                <h3 className="font-bold text-slate-800 text-sm line-clamp-1">{booth.name}</h3>
                <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">{booth.organization} • {booth.locationName}</p>
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700">{booth.category}</span>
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

      {/* 4.5. OFFICIAL FESTIVAL GUIDE & RULES (All Dynamic from settings.officialGuide) */}
      {(() => {
        const guide = settings.officialGuide || FESTIVAL_OFFICIAL_GUIDE;
        return (
          <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-xs border border-slate-200 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-rose-500" />
                ご来場・観覧時の注意事項＆ルール案内
              </h2>
              <span className="text-xs text-slate-400 font-medium">公式ガイド</span>
            </div>

            {/* ステージ観覧時の注意点 */}
            <div className="space-y-2.5">
              <h3 className="text-xs sm:text-sm font-extrabold text-indigo-900 flex items-center gap-1.5">
                <span>🎭 ステージ発表を観覧する際の注意点</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                {guide.stageRules.map((r, i) => (
                  <div key={i} className="p-3 rounded-xl bg-indigo-50/60 border border-indigo-100">
                    <div className="font-extrabold text-indigo-950 mb-1">{r.title}</div>
                    <div className="text-indigo-800 leading-relaxed">{r.desc}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* 模擬店・飲食ルール */}
            <div className="space-y-2.5">
              <h3 className="text-xs sm:text-sm font-extrabold text-amber-900 flex items-center gap-1.5">
                <span>🍔 模擬店・飲食ルール・土足厳禁エリア</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                {guide.foodRules.map((r, i) => (
                  <div key={i} className="p-3 rounded-xl bg-amber-50/60 border border-amber-100">
                    <div className="font-extrabold text-amber-950 mb-1">{r.title}</div>
                    <div className="text-amber-800 leading-relaxed">{r.desc}</div>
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
                  <div key={i} className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-100">
                    <div className="font-extrabold text-emerald-950 mb-1">{r.title}</div>
                    <div className="text-emerald-800 leading-relaxed">{r.desc}</div>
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
        );
      })()}

      {/* 5. GREETINGS & MESSAGES (Principal, Chairman, Departments) */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-xs border border-slate-200 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <MessageSquareQuote className="w-5 h-5 text-indigo-600" />
            ご挨拶・各部署からのメッセージ
          </h2>
          <span className="text-xs text-slate-400 font-medium">南高祭運営委員会</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(settings.greetings || []).map((greet) => (
            <div
              key={greet.id}
              className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl p-2 bg-white rounded-xl shadow-xs border border-slate-200">
                  {greet.avatarIcon || '🎓'}
                </span>
                <div>
                  <div className="text-xs font-bold text-indigo-600">{greet.roleTitle}</div>
                  <div className="text-sm font-extrabold text-slate-900">{greet.authorName}</div>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-1">
                {greet.message}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
