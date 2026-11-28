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
      {/* 1. HERO HEADER WITH COUNTDOWN & FESTIVAL THEME */}
      <div className="relative overflow-hidden rounded-3xl bg-[#070B14] text-white p-6 sm:p-10 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.5)] border border-white/15">
        {/* テーマカラーのニュアンスを重ねるベースグラデーション */}
        <div className={`absolute inset-0 bg-gradient-to-br ${heroThemeClass} opacity-45 pointer-events-none`} />

        {/* 近未来Web風の微細グリッド＆オーロラ光彩 */}
        <div
          className="absolute inset-0 opacity-[0.14] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.18) 1px, transparent 1px)',
            backgroundSize: '32px 32px'
          }}
        />
        <div className="absolute -top-24 -right-20 w-80 h-80 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-20 w-80 h-80 bg-indigo-500/25 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-40 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* 上辺のネオン・ハイライトライン */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent pointer-events-none" />

        <div className="relative z-10 space-y-5">
          {/* メタバッジ */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 bg-cyan-500/15 text-cyan-200 text-xs font-bold px-3 py-1 rounded-full border border-cyan-400/30 backdrop-blur-md">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
              第{settings.editionNumber}回 {settings.academicYear}年度
            </span>
            <span className="bg-white/[0.06] text-slate-200 text-xs font-semibold px-3.5 py-1 rounded-full border border-white/15 backdrop-blur-md">
              テーマ：{settings.subTitle}
            </span>
          </div>

          {/* サイトタイトル */}
          <h1 className="text-2xl sm:text-4xl lg:text-[2.6rem] font-black tracking-tight leading-tight bg-gradient-to-r from-white via-slate-100 to-cyan-100 bg-clip-text text-transparent">
            {settings.siteTitle}
          </h1>

          {/* 開催日時（ガラスモーフィズムピル） */}
          <div className="flex flex-wrap gap-2.5 text-xs sm:text-sm text-slate-200 font-medium">
            <div className="flex items-center gap-2 bg-white/[0.05] backdrop-blur-md px-3.5 py-2 rounded-xl border border-white/10 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]">
              <Calendar className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>1日目: {settings.openHoursDay1}</span>
            </div>
            <div className="flex items-center gap-2 bg-white/[0.05] backdrop-blur-md px-3.5 py-2 rounded-xl border border-white/10 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]">
              <Calendar className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>2日目: {settings.openHoursDay2}</span>
            </div>
          </div>

          {/* ACTIVE COUNTDOWN BANNER (ガラスHUDスタイル) */}
          {timeLeft && (
            <div className="pt-4 border-t border-white/10">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-cyan-300 mb-3 tracking-wide">
                <Clock className="w-4 h-4 text-cyan-400 animate-pulse" />
                <span>{timeLeft.targetTitle}</span>
              </div>
              <div className="grid grid-cols-4 gap-2.5 sm:gap-3.5 max-w-md">
                <div className="bg-white/[0.05] backdrop-blur-md rounded-2xl p-2.5 sm:p-3.5 text-center border border-white/15 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12)]">
                  <div className="text-xl sm:text-3xl font-black text-white font-mono tabular-nums tracking-tight">
                    {String(timeLeft.days).padStart(2, '0')}
                  </div>
                  <div className="text-[10px] sm:text-xs text-slate-400 font-semibold mt-0.5">日</div>
                </div>
                <div className="bg-white/[0.05] backdrop-blur-md rounded-2xl p-2.5 sm:p-3.5 text-center border border-white/15 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12)]">
                  <div className="text-xl sm:text-3xl font-black text-white font-mono tabular-nums tracking-tight">
                    {String(timeLeft.hours).padStart(2, '0')}
                  </div>
                  <div className="text-[10px] sm:text-xs text-slate-400 font-semibold mt-0.5">時間</div>
                </div>
                <div className="bg-white/[0.05] backdrop-blur-md rounded-2xl p-2.5 sm:p-3.5 text-center border border-white/15 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12)]">
                  <div className="text-xl sm:text-3xl font-black text-white font-mono tabular-nums tracking-tight">
                    {String(timeLeft.minutes).padStart(2, '0')}
                  </div>
                  <div className="text-[10px] sm:text-xs text-slate-400 font-semibold mt-0.5">分</div>
                </div>
                <div className="bg-cyan-500/10 backdrop-blur-md rounded-2xl p-2.5 sm:p-3.5 text-center border border-cyan-400/30 shadow-[inset_0_1px_0_0_rgba(34,211,238,0.2)]">
                  <div className="text-xl sm:text-3xl font-black text-cyan-300 font-mono tabular-nums tracking-tight">
                    {String(timeLeft.seconds).padStart(2, '0')}
                  </div>
                  <div className="text-[10px] sm:text-xs text-cyan-200/80 font-semibold mt-0.5">秒</div>
                </div>
              </div>
            </div>
          )}

          {/* VOTE FORM BUTTON (Webサイト向けルミナスCTAボタン) */}
          {(settings.votingFormUrl || settings.voteFormUrl) && (
            <div className="pt-2">
              <a
                href={settings.votingFormUrl || settings.voteFormUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-400 text-slate-950 font-black text-sm sm:text-base shadow-[0_0_28px_-4px_rgba(56,189,248,0.55)] hover:shadow-[0_0_36px_-2px_rgba(56,189,248,0.8)] hover:brightness-105 transition-all duration-200 active:scale-95"
              >
                <Vote className="w-5 h-5 text-slate-900 transition-transform group-hover:rotate-6" />
                <span>{settings.votingButtonLabel || settings.voteFormLabel || 'みなみ大賞に投票する！'}</span>
                <ExternalLink className="w-4 h-4 ml-0.5 opacity-80 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </div>
          )}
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
