import React, { useState, useMemo, useRef } from 'react';
import { TimelineEvent, FestivalSettings } from '../types';
import { matchFuzzyText } from '../utils/searchFuzzy';
import {
  Clock,
  MapPin,
  Bookmark,
  Search,
  Sliders,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Info,
  BookOpen,
  Megaphone
} from 'lucide-react';
import { getThemePalette, decorEmoji } from '../utils/themeColors';
import { FESTIVAL_OFFICIAL_GUIDE } from '../data/initialData';

type ExtendedFestivalSettings = FestivalSettings & {
  scheduleDay1Date?: string;
  scheduleDay2Date?: string;
};

interface TimelineScheduleProps {
  timeline: TimelineEvent[];
  myScheduleIds: string[];
  onToggleMySchedule: (eventId: string) => void;
  settings?: ExtendedFestivalSettings;
  currentUser?: { role: string; assignedStageEventId?: string; displayName?: string } | null;
  onEditStageEvent?: (eventId: string, subId?: string) => void;
}

const parseDateValue = (value?: string): Date | null => {
  if (!value) return null;
  const ymdMatch = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (ymdMatch) {
    return new Date(Number(ymdMatch[1]), Number(ymdMatch[2]) - 1, Number(ymdMatch[3]));
  }
  const parsed = new Date(value);
  return isNaN(parsed.getTime()) ? null : parsed;
};

const formatMonthDayWithWeekday = (date: Date): string => {
  const weekdays = ['日', '月', '火', '水', '木', '金', '土'];
  return `${date.getMonth() + 1}/${date.getDate()} ${weekdays[date.getDay()]}`;
};

export const TimelineSchedule: React.FC<TimelineScheduleProps> = ({
  timeline,
  myScheduleIds,
  onToggleMySchedule,
  settings,
  currentUser,
  onEditStageEvent
}) => {
  const [selectedDay, setSelectedDay] = useState<1 | 2>(1);
  const [selectedVenue, setSelectedVenue] = useState<'all' | 'gym1' | 'hall'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [onlyMySchedule, setOnlyMySchedule] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showRulesBanner, setShowRulesBanner] = useState<boolean>(false);

  const showEmoji = Boolean(settings?.showDecorativeEmojis);
  const theme = getThemePalette(settings?.themeColor);

  const activeEventRef = useRef<HTMLDivElement | null>(null);

  // カウントダウン設定または個別指定日から1日目・2日目の日付ラベルを算出
  const { day1DateText, day2DateText } = useMemo(() => {
    const countdownList =
      settings?.countdowns && settings.countdowns.length > 0
        ? settings.countdowns
        : settings?.countdownTargetDate
        ? [
            {
              id: 'default-cd',
              title: settings.countdownLabel || '',
              targetTime: settings.countdownTargetDate
            }
          ]
        : [];

    const activeCountdown =
      countdownList.find((c) => c.id === settings?.activeCountdownId) || countdownList[0];

    const countdownDate = parseDateValue(activeCountdown?.targetTime);
    const customDay1 = parseDateValue(settings?.scheduleDay1Date);
    const customDay2 = parseDateValue(settings?.scheduleDay2Date);

    const resolvedDay1 = customDay1 || countdownDate;
    const resolvedDay2 =
      customDay2 ||
      (resolvedDay1
        ? new Date(resolvedDay1.getFullYear(), resolvedDay1.getMonth(), resolvedDay1.getDate() + 1)
        : null);

    return {
      day1DateText: resolvedDay1
        ? formatMonthDayWithWeekday(resolvedDay1)
        : settings?.scheduleDay1Date || '9/5 土',
      day2DateText: resolvedDay2
        ? formatMonthDayWithWeekday(resolvedDay2)
        : settings?.scheduleDay2Date || '9/6 日'
    };
  }, [settings]);

  const categories: { id: string; label: string; emoji?: string }[] = [
    { id: 'all', label: '全ジャンル' },
    { id: '吹奏楽', label: '吹奏楽', emoji: '🎺' },
    { id: 'バンド', label: 'バンド', emoji: '🎸' },
    { id: 'ダンス', label: 'ダンス', emoji: '💃' },
    { id: 'ダンスと歌', label: 'ダンスと歌', emoji: '🎤' },
    { id: 'ボイパ', label: 'ボイパ', emoji: '🎙️' },
    { id: '漫才', label: '漫才', emoji: '🎭' }
  ];

  const currentInProgressEvent = useMemo(() => {
    return timeline.find((e) => e.day === selectedDay && e.status === 'in_progress');
  }, [timeline, selectedDay]);

  const getVenueDisplayName = (event: TimelineEvent) => {
    if (event.stageId === 'hall' || event.stageLocation?.includes('ホール')) {
      return settings?.hallCustomName || '1Fホール（ストリートパフォーマンス）';
    }
    return settings?.gymCustomName || '第1体育館';
  };

  const filteredEvents = useMemo(() => {
    return timeline.filter((event) => {
      if (event.day !== selectedDay) return false;
      if (selectedVenue !== 'all') {
        const isHall = event.stageId === 'hall' || event.stageLocation?.includes('ホール');
        if (selectedVenue === 'hall' && !isHall) return false;
        if (selectedVenue === 'gym1' && isHall) return false;
      }
      if (selectedCategory !== 'all' && event.category !== selectedCategory) return false;
      if (onlyMySchedule && !myScheduleIds.includes(event.id)) return false;

      if (searchQuery.trim()) {
        const query = searchQuery.trim();
        const targets = [
          event.title,
          event.performer,
          getVenueDisplayName(event),
          event.description,
          event.category,
          ...event.highlights
        ].join(' ');

        if (!matchFuzzyText(targets, query)) {
          return false;
        }
      }

      return true;
    });
  }, [timeline, selectedDay, selectedVenue, selectedCategory, onlyMySchedule, myScheduleIds, searchQuery, settings]);

  return (
    <div className="space-y-5 animate-fade-in">
      {/* 1. DAY SWITCHER & CURRENTLY IN-PROGRESS QUICK JUMP */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="inline-flex p-1 rounded-2xl bg-slate-200/70">
          <button
            onClick={() => setSelectedDay(1)}
            className={`px-5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
              selectedDay === 1
                ? `${theme.primaryBg} text-white shadow-xs`
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            1日目（{day1DateText}）
          </button>
          <button
            onClick={() => setSelectedDay(2)}
            className={`px-5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
              selectedDay === 2
                ? `${theme.primaryBg} text-white shadow-xs`
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            2日目（{day2DateText}）
          </button>
        </div>

        {/* Live Broadcast Indicator */}
        {currentInProgressEvent && (
          <div className="flex items-center gap-2 bg-red-50 px-3.5 py-1.5 rounded-xl text-xs font-black text-red-700">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-600"></span>
            </span>
            <span>現在開演中：{currentInProgressEvent.title}</span>
          </div>
        )}
      </div>

      {/* 2. RECTANGULAR VENUE SEGMENTED CONTROL */}
      <div className="w-full bg-white rounded-2xl p-1.5 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
          <button
            onClick={() => setSelectedVenue('all')}
            className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer ${
              selectedVenue === 'all'
                ? `${theme.primaryBg} text-white shadow-xs`
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            全会場
          </button>
          <button
            onClick={() => setSelectedVenue('gym1')}
            className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer ${
              selectedVenue === 'gym1'
                ? `${theme.primaryBg} text-white shadow-xs`
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {decorEmoji('🏟️', showEmoji)}
            {settings?.gymCustomName || '第1体育館'}
          </button>
          <button
            onClick={() => setSelectedVenue('hall')}
            className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer ${
              selectedVenue === 'hall'
                ? `${theme.primaryBg} text-white shadow-xs`
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {decorEmoji('🎤', showEmoji)}
            {settings?.hallCustomName || '1Fホール（ストリートパフォーマンス）'}
          </button>
        </div>
      </div>

      {/* Venue Status Banner (Paused / Auto Schedule) */}
      {(() => {
        const activeMode =
          selectedVenue === 'gym1'
            ? settings?.gymOperationMode
            : selectedVenue === 'hall'
            ? settings?.hallOperationMode
            : undefined;
        const venueTitle =
          selectedVenue === 'gym1'
            ? settings?.gymCustomName || '第1体育館'
            : settings?.hallCustomName || '1Fホール（ストリートパフォーマンス）';

        if (activeMode === 'paused') {
          return (
            <div className="p-3.5 rounded-2xl bg-red-50 text-red-900 text-xs sm:text-sm font-black flex items-center gap-2.5">
              <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
              <span>現在「{venueTitle}」のステージ進行は一時停止中です。再開まで今しばらくお待ちください。</span>
            </div>
          );
        }
        if (activeMode === 'auto_schedule') {
          return (
            <div className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold flex items-center gap-2">
              <Clock className="w-4 h-4 text-theme shrink-0" />
              <span>「{venueTitle}」は現在、定刻スケジュール通りに自動進行しています。</span>
            </div>
          );
        }
        return null;
      })()}

      {/* 3. SEARCH & CATEGORY PILLS */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
        {/* Fuzzy Search Input */}
        <div className="relative">
          <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="演目名・出演者・ジャンル・演奏曲目を検索"
            className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-100/80 text-sm focus:outline-hidden focus:ring-2 focus:ring-theme focus:bg-white transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500 hover:text-slate-700 bg-slate-200/80 px-2 py-0.5 rounded-md"
            >
              クリア
            </button>
          )}
        </div>

        {/* Category Horizontal Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat.id
                  ? `${theme.primaryBg} text-white shadow-xs`
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat.emoji ? `${decorEmoji(cat.emoji, showEmoji)}${cat.label}` : cat.label}
            </button>
          ))}
        </div>

        {/* Action Toggle (My Schedule / Rules) */}
        <div className="flex items-center justify-between pt-1 flex-wrap gap-2">
          <button
            onClick={() => setOnlyMySchedule(!onlyMySchedule)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              onlyMySchedule
                ? 'bg-amber-100 text-amber-900'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${onlyMySchedule ? 'fill-amber-500 text-amber-500' : ''}`} />
            <span>
              見たい公演のみ ({myScheduleIds.filter((id) => timeline.some((ev) => ev.id === id)).length})
            </span>
          </button>

          <button
            onClick={() => setShowRulesBanner(!showRulesBanner)}
            className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-theme" />
            <span>観覧マナー・撮影ルール</span>
            {showRulesBanner ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {showRulesBanner && (
          <div className="p-4 rounded-xl bg-slate-50 space-y-2 text-xs text-slate-800">
            <div className="font-extrabold flex items-center gap-1.5 text-slate-900">
              <Info className="w-4 h-4 text-theme" />
              <span>
                ステージ観覧マナーのお願い（第{settings?.editionNumber || 74}回南高祭運営委員会）
              </span>
            </div>
            <ul className="list-disc list-inside space-y-1 text-slate-600">
              {(settings?.officialGuide?.stageRules || FESTIVAL_OFFICIAL_GUIDE.stageRules).map((rule, idx) => (
                <li key={idx}>
                  <strong className="text-slate-800">{rule.title}:</strong> {rule.desc}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* 4. TIMELINE CARDS LIST */}
      {filteredEvents.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl shadow-xs space-y-2">
          <Clock className="w-10 h-10 text-slate-300 mx-auto" />
          <div className="text-base font-bold text-slate-700">公演が見つかりませんでした</div>
          <p className="text-xs text-slate-400">検索条件やステージ会場の絞り込みを変更してお試しください。</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredEvents.map((event) => {
            const isBookmarked = myScheduleIds.includes(event.id);
            const isInProgress = event.status === 'in_progress';
            const isEnded = event.status === 'ended';
            const canStaffEdit =
              currentUser &&
              (currentUser.role === 'admin' ||
                (currentUser.role === 'stage_staff' && currentUser.assignedStageEventId === event.id));

            return (
              <div
                key={event.id}
                ref={isInProgress ? activeEventRef : null}
                className={`bg-white rounded-2xl transition-all overflow-hidden p-4 sm:p-5 shadow-xs hover:shadow-md ${
                  isInProgress
                    ? 'ring-2 ring-red-500'
                    : isEnded
                    ? 'opacity-65 bg-slate-50/80'
                    : ''
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  {/* Time & Venue Column */}
                  <div className="shrink-0 space-y-1">
                    <div className="flex items-center gap-1.5 font-mono text-base sm:text-lg font-black text-slate-900">
                      <Clock className="w-4 h-4 text-theme" />
                      <span>{event.startTime}</span>
                      <span className="text-slate-400 text-xs">〜</span>
                      <span className="text-slate-600 text-sm">{event.endTime}</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs font-bold text-slate-600">
                      <MapPin className="w-3.5 h-3.5 text-theme" />
                      <span>{getVenueDisplayName(event)}</span>
                    </div>
                  </div>

                  {/* Status Badge & Bookmark Button */}
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`text-xs font-black px-3 py-1 rounded-full ${
                        isInProgress
                          ? 'bg-red-500 text-white'
                          : isEnded
                          ? 'bg-slate-200 text-slate-600'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {isInProgress ? '● 開演中' : isEnded ? '終演' : '開演予定'}
                    </span>

                    {currentUser &&
                      onEditStageEvent &&
                      (currentUser.role === 'admin' ||
                        (currentUser.role === 'stage_staff' &&
                          (currentUser.assignedStageEventId === event.id ||
                            currentUser.displayName?.trim() === event.performer?.trim()))) && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            onEditStageEvent(event.id);
                          }}
                          className="relative z-10 px-2.5 py-1.5 rounded-xl bg-theme-soft text-theme text-xs font-black flex items-center gap-1 shrink-0 transition-all cursor-pointer"
                          title="関係者用：この公演の詳細を編集"
                        >
                          <Sliders className="w-3 h-3" />
                          <span>詳細編集</span>
                        </button>
                      )}

                    <button
                      onClick={() => onToggleMySchedule(event.id)}
                      className={`p-2 rounded-xl transition-all shrink-0 cursor-pointer ${
                        isBookmarked
                          ? 'bg-amber-50 text-amber-600'
                          : 'bg-slate-100 hover:bg-slate-200/70 text-slate-400'
                      }`}
                      title={isBookmarked ? 'マイスケジュールから解除' : 'マイスケジュールに追加'}
                    >
                      <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-amber-500 text-amber-500' : ''}`} />
                    </button>
                  </div>
                </div>

                {/* Event Details */}
                <div className="mt-3 space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-black px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                        {event.category}
                      </span>
                      <span className="text-xs font-bold text-slate-500">
                        出演: {event.performer}
                      </span>
                    </div>

                    {/* SNSアイコン表示 */}
                    {(event.sns?.instagram || event.sns?.twitter) && (
                      <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                        {event.sns?.instagram && (
                          <a
                            href={event.sns.instagram}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="公式Instagram"
                            aria-label="公式Instagram"
                            className="w-7 h-7 rounded-full bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 hover:opacity-90 text-white flex items-center justify-center transition-opacity shadow-xs"
                          >
                            <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                            </svg>
                          </a>
                        )}
                        {event.sns?.twitter && (
                          <a
                            href={event.sns.twitter}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="公式X"
                            aria-label="公式X"
                            className="w-7 h-7 rounded-full bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center transition-colors shadow-xs"
                          >
                            <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                            </svg>
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                    {event.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {event.description}
                  </p>

                  {/* Highlights */}
                  {event.highlights && event.highlights.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {event.highlights.map((h, i) => (
                        <span
                          key={i}
                          className="text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-theme-soft text-theme"
                        >
                          {decorEmoji('🎵', showEmoji)}
                          {h}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Status Message / Delay Notice */}
                  {event.statusMessage && (
                    <div className="px-3 py-2 rounded-xl bg-amber-50/90 text-xs font-bold text-amber-900 flex items-center gap-2">
                      {showEmoji ? (
                        <span className="shrink-0">📢</span>
                      ) : (
                        <Megaphone className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      )}
                      <span>{event.statusMessage}</span>
                    </div>
                  )}
                </div>

                {/* Staff Quick Edit */}
                {canStaffEdit && onEditStageEvent && (
                  <div className="mt-4 pt-3 flex justify-end">
                    <button
                      onClick={() => onEditStageEvent('schedule', event.id)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1 shadow-xs cursor-pointer"
                    >
                      <Sliders className="w-3.5 h-3.5" />
                      <span>進行状況・遅延メッセージを編集</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
