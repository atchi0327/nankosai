import React, { useState, useEffect, useRef } from 'react';
import { FESTIVAL_OFFICIAL_GUIDE } from '../data/initialData';
import { CampusFloorBlueprint, resolveAutoPinFromLocation } from './CampusFloorBlueprint';
import { Booth, CongestionLevel, LostItemCategory, BulletinPost, MenuItem, Announcement, TimelineEvent, StageStatus, StampSpot, BoothCategory, FestivalSettings, isCongestionHidden } from '../types';
import { X, Sliders, PackageSearch, MessageSquare, Megaphone, CheckCircle2, Lock, ShieldCheck, MapPin, Calendar, Award, Globe, Ban } from 'lucide-react';
import { decorEmoji } from '../utils/themeColors';
import { TriviaConsoleSection } from './TriviaConsoleSection';
import { StaffUserConsoleSection } from './StaffUserConsoleSection';
import { FaqManagerPanel } from './console/FaqManagerPanel';
import { StaffConsoleTab, StaffConsoleModalProps, normalizeHexColor } from './console/tabs/shared';
import { EmergencyTab } from './console/tabs/EmergencyTab';
import { LostItemTab } from './console/tabs/LostItemTab';
import { ModerationTab } from './console/tabs/ModerationTab';
import { GuideSettingsTab } from './console/tabs/GuideSettingsTab';
import { BasicSettingsTab } from './console/tabs/BasicSettingsTab';
import { StampTab } from './console/tabs/StampTab';
import { BulletinTab } from './console/tabs/BulletinTab';
import { ScheduleTab } from './console/tabs/ScheduleTab';
import { BoothTab } from './console/tabs/BoothTab';
export type { StaffConsoleTab } from './console/tabs/shared';


export const StaffConsoleModal: React.FC<StaffConsoleModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'booth',
  initialSelectedBoothId,
  initialSelectedStageEventId,
  isDirectBoothEdit = false,
  currentUser,
  onOpenLogin,
  booths,
  onUpdateBooth,
  onCloseAllBooths,
  onAddNewBooth,
  onDeleteBooth,
  timeline = [],
  onUpdateStageEvent,
  onAddNewStageEvent,
  onDeleteStageEvent,
  stampSpots = [],
  stampStats,
  onAddNewStampSpot,
  onDeleteStampSpot,
  onUpdateStampSpot,
  onReorderStampSpots,
  onUpdateStampStats,
  lostItems,
  onAddLostItem,
  onUpdateLostItemStatus,
  bulletinPosts,
  onAddBulletinPost,
  onDeleteBulletinPost,
  announcements = [],
  onAddAnnouncement,
  onDeleteAnnouncement,
  onUpdateAnnouncement,
  settings,
  onUpdateSettings,
  onToggleBanAuthor,
  triviaCards = [],
  onSaveTriviaCard,
  onDeleteTriviaCard,
  onReorderTriviaCards,
  faqItems = [],
  onSaveFaqItem,
  onDeleteFaqItem,
  onReorderFaqItems
}) => {
  const showEmoji = Boolean(settings?.showDecorativeEmojis);

  const defaultTab: StaffConsoleTab = (
    currentUser
      ? currentUser.role === 'stage_staff'
        ? 'schedule'
        : currentUser.role === 'booth_staff'
        ? 'booth'
        : initialTab || 'booth'
      : initialTab || 'booth'
  ) as StaffConsoleTab;

  const [activeTab, setActiveTab] = useState<StaffConsoleTab>(defaultTab);

  // Booth Tab state
  const effectiveBoothId =
    currentUser?.role === 'booth_staff' && currentUser.assignedBoothId
      ? currentUser.assignedBoothId
      : initialSelectedBoothId || booths[0]?.id || '';

  const [selectedBoothId, setSelectedBoothId] = useState<string>(effectiveBoothId);
  const [congestion, setCongestion] = useState<CongestionLevel>('moderate');
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [descriptionText, setDescriptionText] = useState<string>('');
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [highlightsText, setHighlightsText] = useState<string>('');
  const [newBoothHighlights, setNewBoothHighlights] = useState<string>('');
  const [editingMenuId, setEditingMenuId] = useState<string | null>(null);
  const [editMenuName, setEditMenuName] = useState<string>('');
  const [editMenuPrice, setEditMenuPrice] = useState<string>('');
  const [editMenuDesc, setEditMenuDesc] = useState<string>('');
  const [editMenuAllergens, setEditMenuAllergens] = useState<string>('');
  const [logoUrl, setLogoUrl] = useState<string | undefined>(undefined);
  const [logoIcon, setLogoIcon] = useState<string>('🎪');
  const [hasStamp, setHasStamp] = useState<boolean>(false);
  const [boothSaveSuccess, setBoothSaveSuccess] = useState<string>('');

  // Edit Booth Basic Info
  const [editBoothName, setEditBoothName] = useState('');
  const [editBoothOrg, setEditBoothOrg] = useState('');
  const [editBoothLocation, setEditBoothLocation] = useState('');

  // Admin New Booth Creation
  const newFileInputRef = useRef<HTMLInputElement>(null);
  const [isCreatingBooth, setIsCreatingBooth] = useState(false);
  const [newBoothName, setNewBoothName] = useState('');
  const [newBoothOrg, setNewBoothOrg] = useState('');
  const [newBoothCategory, setNewBoothCategory] = useState<BoothCategory>('屋台');
  const [newBoothLocation, setNewBoothLocation] = useState('');
  const [newBoothCongestion, setNewBoothCongestion] = useState<CongestionLevel>('vacant');
  const [newBoothStatusMessage, setNewBoothStatusMessage] = useState('');
  const [newBoothDesc, setNewBoothDesc] = useState('');
  const [newBoothLogoUrl, setNewBoothLogoUrl] = useState<string | undefined>(undefined);
  const [newBoothInstagramUrl, setNewBoothInstagramUrl] = useState('');
  const [newBoothTwitterUrl, setNewBoothTwitterUrl] = useState('');
  const [newBoothWebsiteUrl, setNewBoothWebsiteUrl] = useState('');
  const [newBoothHasStamp, setNewBoothHasStamp] = useState(false);
  const [newBoothMenuItems, setNewBoothMenuItems] = useState<MenuItem[]>([]);
  const [isAddingNewBoothMenu, setIsAddingNewBoothMenu] = useState(false);

  // Menu Item creation inside booth
  const [instagramUrl, setInstagramUrl] = useState('');
  const [twitterUrl, setTwitterUrl] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [newMenuName, setNewMenuName] = useState('');
  const [newMenuPrice, setNewMenuPrice] = useState('');
  const [newMenuAllergensText, setNewMenuAllergensText] = useState('');
  const [newMenuDesc, setNewMenuDesc] = useState('');
  const [isAddingMenu, setIsAddingMenu] = useState(false);

  // Stage Tab state
  const effectiveStageEventId =
    currentUser?.role === 'stage_staff' && currentUser.assignedStageEventId
      ? currentUser.assignedStageEventId
      : initialSelectedStageEventId || timeline[0]?.id || '';

  const [selectedStageEventId, setSelectedStageEventId] = useState<string>(effectiveStageEventId);
  const [, setStageStatus] = useState<StageStatus>('preparing');
  const [, setStageDelayMinutes] = useState<number>(0);
  const [stageStatusMessage, setStageStatusMessage] = useState<string>('');
  const [stageSaveSuccess, setStageSaveSuccess] = useState<string>('');

  // Stage Event Detail Edit States
  const [editingStageId, setEditingStageId] = useState<string | null>(null);
  const [editStageTitle, setEditStageTitle] = useState('');
  const [editStagePerformer, setEditStagePerformer] = useState('');
  const [editStageDay, setEditStageDay] = useState<1 | 2>(1);
  const [editStageStartTime, setEditStageStartTime] = useState('');
  const [editStageEndTime, setEditStageEndTime] = useState('');
  const [editStageVenueId, setEditStageVenueId] = useState<'gym1' | 'hall'>('gym1');
  const [editStageCategory, setEditStageCategory] = useState<string>('吹奏楽');
  const [editStageDesc, setEditStageDesc] = useState('');
  const [editStageHighlights, setEditStageHighlights] = useState('');
  const [editStageInstagram, setEditStageInstagram] = useState('');
  const [editStageTwitter, setEditStageTwitter] = useState('');

  // ブース編集用ジャンルステート
  const [editBoothCategory, setEditBoothCategory] = useState<BoothCategory>('屋台');

  // Stage Operations View States
  const [stageOpsVenueFilter, setStageOpsVenueFilter] = useState<'all' | 'gym1' | 'hall'>('all');
  const [stageOpsDayFilter, setStageOpsDayFilter] = useState<1 | 2>(1);

  // Admin New Stage Event Creation
  const [isCreatingStageEvent, setIsCreatingStageEvent] = useState(false);
  const [newStageTitle, setNewStageTitle] = useState('');
  const [newStagePerformer, setNewStagePerformer] = useState('');
  const [newStageLocation, setNewStageLocation] = useState('第1体育館');
  const [newStageId, setNewStageId] = useState<'gym1' | 'hall'>('gym1');
  const [newStageDay, setNewStageDay] = useState<1 | 2>(1);
  const [newStageStartTime, setNewStageStartTime] = useState('14:00');
  const [newStageEndTime, setNewStageEndTime] = useState('14:40');
  const [newStageCategory, setNewStageCategory] = useState<string>('吹奏楽');
  const [newStageDesc, setNewStageDesc] = useState<string>('');
  const [newStageHighlights, setNewStageHighlights] = useState<string>('');
  const [newStageInstagram, setNewStageInstagram] = useState<string>('');
  const [newStageTwitter, setNewStageTwitter] = useState<string>('');
  const [newStageStatusMessage, setNewStageStatusMessage] = useState<string>('');

  // Stamp Rally Tab State
  const [isCreatingStampSpot, setIsCreatingStampSpot] = useState(false);
  const [newSpotTitle, setNewSpotTitle] = useState('');
  const [newSpotLocation, setNewSpotLocation] = useState('');
  const [newSpotHint, setNewSpotHint] = useState('');
  const [newSpotCode, setNewSpotCode] = useState('');
  const [newSpotReward] = useState('限定ステッカー');

  const [statParticipants, setStatParticipants] = useState(stampStats?.totalParticipants || 0);
  const [statCompletions, setStatCompletions] = useState(stampStats?.totalCompletions || 0);
  const [statPrizesRemaining, setStatPrizesRemaining] = useState(stampStats?.prizesRemaining || 88);
  const [statTotalPrizes, setStatTotalPrizes] = useState(stampStats?.totalPrizes || 500);
  const [statPrizeAlertThreshold, setStatPrizeAlertThreshold] = useState(stampStats?.prizeAlertThreshold || 15);
  const [stampSaveSuccess, setStampSaveSuccess] = useState('');

  useEffect(() => {
    if (stampStats) {
      if (typeof stampStats.totalParticipants === 'number') setStatParticipants(stampStats.totalParticipants);
      if (typeof stampStats.totalCompletions === 'number') setStatCompletions(stampStats.totalCompletions);
      if (typeof stampStats.prizesRemaining === 'number') setStatPrizesRemaining(stampStats.prizesRemaining);
      if (typeof stampStats.totalPrizes === 'number') setStatTotalPrizes(stampStats.totalPrizes);
      if (typeof stampStats.prizeAlertThreshold === 'number') setStatPrizeAlertThreshold(stampStats.prizeAlertThreshold);
    }
  }, [stampStats]);

  // Lost Item Tab state
  const [lostTitle, setLostTitle] = useState('');
  const [lostCategory, setLostCategory] = useState<LostItemCategory>('umbrella');
  const [lostDesc, setLostDesc] = useState('');
  const [lostLocation, setLostLocation] = useState('');
  const [lostTime, setLostTime] = useState('');
  const [lostStorage, setLostStorage] = useState('本部総合案内所（本館1F）');
  const [lostReporter] = useState('');
  const [lostSuccess, setLostSuccess] = useState('');

  // Bulletin Tab state
  const [bulletinTag, setBulletinTag] = useState<string>('');
  const [bulletinContent, setBulletinContent] = useState('');
  const [bulletinSuccess, setBulletinSuccess] = useState('');

  // Emergency Announcement Tab state
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annUrgency, setAnnUrgency] = useState<'normal' | 'important' | 'emergency'>('important');
  const [annCategory, setAnnCategory] = useState<'general' | 'lost_item' | 'schedule_change' | 'safety' | 'booth_news'>('safety');
  const [annSuccess, setAnnSuccess] = useState('');
  const [editingAnnId, setEditingAnnId] = useState<string | null>(null);
  const annFormRef = useRef<HTMLFormElement | null>(null);

  type SettingsSubTab = 'basic' | 'guide' | 'trivia' | 'faq' | 'users';
  const [settingsSubTab, setSettingsSubTab] = useState<SettingsSubTab>('basic');
  
  const SETTINGS_SUB_TABS: { id: SettingsSubTab; label: string }[] = [
    { id: 'basic', label: '基本・公開' },
    { id: 'guide', label: '挨拶・ルール' },
    { id: 'trivia', label: '豆知識' },
    { id: 'faq', label: 'よくある質問' },
    { id: 'users', label: 'ユーザー管理' }
  ];
  
  const handleSaveGlobalSettings = () => {
    if (!onUpdateSettings) return;
  
    const activeSlot =
      countdownsList.find((c) => c.id === activeCountdownId) || countdownsList[0];
    const sanitizedGuide = {
      ...editableGuide,
      evacuationGuide: {
        ...editableGuide.evacuationGuide,
        instructions: editableGuide.evacuationGuide.instructions
          .map((line) => line.trim())
          .filter(Boolean)
      }
    };
  
    onUpdateSettings({
      siteTitle: siteTitle.trim() || '南高祭 公式ポータル',
      logoText: siteLogoText.trim() || '祭',
      logoUrl: siteLogoUrl,
      themeColor,
      showDecorativeEmojis,
      editionNumber: Number(editionNumber) || 74,
      subTitle,
      academicYear,
      footerTitle,
      footerSubtitle,
      votingFormUrl,
      votingButtonLabel,
      openHoursDay1,
      openHoursDay2,
      publicHours: `${openHoursDay1} / ${openHoursDay2}`,
      gymCustomName,
      hallCustomName,
      gymOperationMode,
      hallOperationMode,
      activeCountdownId,
      countdownLabel: activeSlot?.title || '南高祭 開催まで',
      countdownTargetDate: activeSlot?.targetTime || '2026-07-11T09:00:00',
      countdowns: countdownsList,
      officialGuide: sanitizedGuide
    });
    setSettingsSuccess('全体設定（基本情報・ルール・カウントダウン）を保存しました！');
    setTimeout(() => setSettingsSuccess(''), 3000);
  };
  

  // Settings Tab State
  const [siteTitle, setSiteTitle] = useState(settings?.siteTitle || '第74回南高祭 公式ポータル');
  const [siteLogoText, setSiteLogoText] = useState(settings?.logoText || '祭');
  const [siteLogoUrl, setSiteLogoUrl] = useState<string | undefined>(settings?.logoUrl);
  const [themeColor, setThemeColor] = useState<string>(() => normalizeHexColor(settings?.themeColor));
  const [showDecorativeEmojis, setShowDecorativeEmojis] = useState<boolean>(
    settings?.showDecorativeEmojis ?? false
  );
  const siteLogoInputRef = useRef<HTMLInputElement>(null);
  const [editionNumber, setEditionNumber] = useState(settings?.editionNumber || 74);
  const [subTitle, setSubTitle] = useState(settings?.subTitle || '南じゃもんじゃ');
  const [academicYear, setAcademicYear] = useState(settings?.academicYear || '2026年度');
  const [footerTitle, setFooterTitle] = useState(settings?.footerTitle || '北海道札幌南高等学校 第74回南高祭運営委員会');
  const [footerSubtitle, setFooterSubtitle] = useState(settings?.footerSubtitle || '全校生徒と来場者の笑顔のために');
  const [votingFormUrl, setVotingFormUrl] = useState(settings?.votingFormUrl || settings?.voteFormUrl || '');
  const [votingButtonLabel, setVotingButtonLabel] = useState(settings?.votingButtonLabel || settings?.voteFormLabel || '南高大賞 投票フォーム');
  const [openHoursDay1, setOpenHoursDay1] = useState(settings?.openHoursDay1 || '7/11(土) 9:00 - 16:00');
  const [openHoursDay2, setOpenHoursDay2] = useState(settings?.openHoursDay2 || '7/12(日) 9:00 - 15:30');
  const [editableGuide, setEditableGuide] = useState(
    settings?.officialGuide || FESTIVAL_OFFICIAL_GUIDE
  );

  // Up to 3 configurable Countdowns
  const [countdownsList, setCountdownsList] = useState<Array<{ id: string; title: string; targetTime: string }>>(() => {
    if (settings?.countdowns && settings.countdowns.length > 0) {
      const arr = [...settings.countdowns];
      while (arr.length < 3) {
        arr.push({
          id: `cd-${arr.length + 1}`,
          title: `カウントダウン ${arr.length + 1}`,
          targetTime: '2026-07-11T09:00:00'
        });
      }
      return arr.slice(0, 3);
    }
    return [
      { id: 'cd-1', title: '南高祭 開催まで', targetTime: '2026-07-11T09:00:00' },
      { id: 'cd-2', title: '一般公開 終了まで', targetTime: '2026-07-11T16:00:00' },
      { id: 'cd-3', title: '後夜祭・フィナーレまで', targetTime: '2026-07-12T16:30:00' }
    ];
  });
  const [activeCountdownId, setActiveCountdownId] = useState<string>(settings?.activeCountdownId || 'cd-1');

  // Hall & Gym Operation Settings
  const [hallOperationMode, setHallOperationMode] = useState<'auto_schedule' | 'manual' | 'paused'>(
    settings?.hallOperationMode || 'auto_schedule'
  );
  const [gymOperationMode, setGymOperationMode] = useState<'auto_schedule' | 'manual' | 'paused'>(
    settings?.gymOperationMode || 'manual'
  );
  const [hallCustomName, setHallCustomName] = useState<string>(settings?.hallCustomName || 'ホール');
  const [gymCustomName, setGymCustomName] = useState<string>(settings?.gymCustomName || '第1体育館');

  const [settingsSuccess, setSettingsSuccess] = useState('');

  // Moderation state
  const [newBanAuthor, setNewBanAuthor] = useState('');
  const [moderationSuccess, setModerationSuccess] = useState('');

  // In-line confirmation states
  const [confirmingDeleteBooth, setConfirmingDeleteBooth] = useState(false);
  const [confirmingDeleteStageId, setConfirmingDeleteStageId] = useState<string | null>(null);
  const [confirmingDeletePostId, setConfirmingDeletePostId] = useState<string | null>(null);
  const [confirmingDeleteSpotId, setConfirmingDeleteSpotId] = useState<string | null>(null);
  const [confirmingDeleteGreetingId, setConfirmingDeleteGreetingId] = useState<string | null>(null);
  const [stageMessageDrafts, setStageMessageDrafts] = useState<Record<string, string>>({});

  // New greeting form states
  const [isAddingGreeting, setIsAddingGreeting] = useState(false);
  const [newGreetingTitle, setNewGreetingTitle] = useState('');
  const [newGreetingRole, setNewGreetingRole] = useState('');
  const [newGreetingName, setNewGreetingName] = useState('');
  const [newGreetingMessage, setNewGreetingMessage] = useState('');
  const [newGreetingIcon, setNewGreetingIcon] = useState<string>('auto');
  const [editingGreetingId, setEditingGreetingId] = useState<string | null>(null);
  const greetingFormRef = useRef<HTMLFormElement | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync settings when props change
  useEffect(() => {
    if (settings) {
      setSiteTitle(settings.siteTitle);
      setSiteLogoText(settings.logoText || '祭');
      setSiteLogoUrl(settings.logoUrl);
      setThemeColor(normalizeHexColor(settings.themeColor));
      setShowDecorativeEmojis(settings.showDecorativeEmojis ?? false);
      setEditionNumber(settings.editionNumber);
      setSubTitle(settings.subTitle);
      setAcademicYear(settings.academicYear);
      setFooterTitle(settings.footerTitle);
      setFooterSubtitle(settings.footerSubtitle);
      setVotingFormUrl(settings.votingFormUrl || settings.voteFormUrl || '');
      setVotingButtonLabel(settings.votingButtonLabel || settings.voteFormLabel || '南高大賞 投票フォーム');
      setOpenHoursDay1(settings.openHoursDay1 || '7/11(土) 9:00 - 16:00');
      setOpenHoursDay2(settings.openHoursDay2 || '7/12(日) 9:00 - 15:30');
      setGymOperationMode(settings.gymOperationMode || 'manual');
      setHallOperationMode(settings.hallOperationMode || 'auto_schedule');
      setHallCustomName(settings.hallCustomName || 'ホール');
      setGymCustomName(settings.gymCustomName || '第1体育館');
      setActiveCountdownId(settings.activeCountdownId || 'cd-1');

      if (settings.officialGuide) {
        setEditableGuide(settings.officialGuide);
      }

      if (settings.countdowns && settings.countdowns.length > 0) {
        const arr = [...settings.countdowns];
        while (arr.length < 3) {
          arr.push({
            id: `cd-${arr.length + 1}`,
            title: `カウントダウン ${arr.length + 1}`,
            targetTime: '2026-07-11T09:00:00'
          });
        }
        setCountdownsList(arr.slice(0, 3));
      }
    }
  }, [settings, isOpen]);

  // Sync state when booth selection changes
  const currentBooth =
    currentUser?.role === 'booth_staff'
      ? booths.find((b) => b.id === (currentUser.assignedBoothId || selectedBoothId))
      : booths.find((b) => b.id === selectedBoothId) || booths[0];

  const isEditingVending = isCongestionHidden({
    ...(currentBooth || {}),
    category: editBoothCategory
  } as Booth);
  const isCreatingVending = isCongestionHidden({
    category: newBoothCategory
  } as Booth);

  const currentStageEvent =
    currentUser?.role === 'stage_staff'
      ? timeline.find((t) => t.id === (currentUser.assignedStageEventId || selectedStageEventId))
      : timeline.find((t) => t.id === selectedStageEventId) || timeline[0];

  // モーダルが開かれるたびに、呼び出し元の指定タブ・対象団体へ切り替えて自動スクロール
  useEffect(() => {
    if (!isOpen || !currentUser) return;

    const scrollToTarget = (elementId: string, block: ScrollLogicalPosition = 'center') => {
      setTimeout(() => {
        const el = document.getElementById(elementId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block });
        }
      }, 120);
    };

    if (currentUser.role === 'booth_staff') {
      setActiveTab('booth');
      setIsCreatingBooth(false);
      if (currentUser.assignedBoothId) {
        setSelectedBoothId(currentUser.assignedBoothId);
      }
      if (isDirectBoothEdit) {
        scrollToTarget('staff-booth-editor', 'start');
      }
      return;
    }

    if (currentUser.role === 'stage_staff') {
      setActiveTab('schedule');
      setIsCreatingStageEvent(false);
      const targetStageId = initialSelectedStageEventId || currentUser.assignedStageEventId;
      if (targetStageId) {
        setSelectedStageEventId(targetStageId);
        const targetEv = timeline.find((ev) => ev.id === targetStageId);
        if (targetEv) {
          setStageOpsDayFilter(targetEv.day);
          setStageOpsVenueFilter('all');
          setEditingStageId(targetEv.id);
          setEditStageTitle(targetEv.title);
          setEditStagePerformer(targetEv.performer);
          setEditStageDay(targetEv.day);
          setEditStageStartTime(targetEv.startTime);
          setEditStageEndTime(targetEv.endTime);
          setEditStageVenueId(targetEv.stageId === 'hall' ? 'hall' : 'gym1');
          setEditStageCategory(targetEv.category || '吹奏楽');
          setEditStageDesc(targetEv.description || '');
          setEditStageHighlights((targetEv.highlights || []).join(', '));
          setEditStageInstagram(targetEv.sns?.instagram || '');
          setEditStageTwitter(targetEv.sns?.twitter || '');
          scrollToTarget(`staff-stage-card-${targetEv.id}`, 'center');
        }
      }
      return;
    }

    if (currentUser.role === 'admin') {
      const nextTab = (
        initialTab ||
        (initialSelectedBoothId
          ? 'booth'
          : initialSelectedStageEventId
          ? 'schedule'
          : 'booth')
      ) as StaffConsoleTab;

      setActiveTab(nextTab);

      if (nextTab === 'booth') {
        setIsCreatingBooth(false);
        if (initialSelectedBoothId) {
          setSelectedBoothId(initialSelectedBoothId);
          scrollToTarget('staff-booth-editor', 'start');
        } else if (!selectedBoothId && booths.length > 0) {
          setSelectedBoothId(booths[0].id);
        }
      }

      if (nextTab === 'schedule' && initialSelectedStageEventId) {
        setIsCreatingStageEvent(false);
        setSelectedStageEventId(initialSelectedStageEventId);
        const targetEv = timeline.find((ev) => ev.id === initialSelectedStageEventId);
        if (targetEv) {
          setStageOpsDayFilter(targetEv.day);
          setStageOpsVenueFilter('all');
          setEditingStageId(targetEv.id);
          setEditStageTitle(targetEv.title);
          setEditStagePerformer(targetEv.performer);
          setEditStageDay(targetEv.day);
          setEditStageStartTime(targetEv.startTime);
          setEditStageEndTime(targetEv.endTime);
          setEditStageVenueId(targetEv.stageId === 'hall' ? 'hall' : 'gym1');
          setEditStageCategory(targetEv.category || '吹奏楽');
          setEditStageDesc(targetEv.description || '');
          setEditStageHighlights((targetEv.highlights || []).join(', '));
          setEditStageInstagram(targetEv.sns?.instagram || '');
          setEditStageTwitter(targetEv.sns?.twitter || '');
          scrollToTarget(`staff-stage-card-${targetEv.id}`, 'center');
        }
      }
    }
  }, [
    isOpen,
    initialTab,
    initialSelectedBoothId,
    initialSelectedStageEventId,
    isDirectBoothEdit,
    currentUser?.role,
    currentUser?.assignedBoothId,
    currentUser?.assignedStageEventId
  ]);

  // Map Pin Picker states
  const [pinFloor, setPinFloor] = useState<number>(currentBooth?.floor || 1);
  const [pinCoords, setPinCoords] = useState<{ x: number; y: number } | undefined>(
    currentBooth?.mapCoordinates
  );

  const [newBoothFloor, setNewBoothFloor] = useState<number>(1);
  const [newBoothPinCoords, setNewBoothPinCoords] = useState<{ x: number; y: number } | undefined>(
    undefined
  );

  // Mini-map zoom & pan state
  const [pickerZoom, setPickerZoom] = useState<number>(1);
  const [pickerPan, setPickerPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const pickerDragRef = useRef<{
    startX: number;
    startY: number;
    downX: number;
    downY: number;
    moved: boolean;
  } | null>(null);

  const mapViewportRef = useRef<HTMLDivElement | null>(null);
  const pinchStartDistRef = useRef<number | null>(null);
  const pinchStartZoomRef = useRef<number>(1);
  const isPinchingRef = useRef<boolean>(false);

  // PC: Ctrl(Cmd) + ホイールでマップ内のみ拡大・縮小
  useEffect(() => {
    const el = mapViewportRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const delta = e.deltaY < 0 ? 0.25 : -0.25;
        setPickerZoom((prev) => {
          const next = Math.min(3.5, Math.max(1, Number((prev + delta).toFixed(2))));
          if (next === 1) setPickerPan({ x: 0, y: 0 });
          return next;
        });
      }
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [isOpen, activeTab, isCreatingBooth]);

  // 選択中のブースが変わったらフォーム入力欄へデータを反映
  useEffect(() => {
    if (!currentBooth) return;
    setEditBoothName(currentBooth.name || '');
    setEditBoothOrg(isCongestionHidden(currentBooth) ? '' : (currentBooth.organization || ''));
    setEditBoothLocation(currentBooth.locationName || '');
    setCongestion(currentBooth.congestion);
    setStatusMessage(currentBooth.statusMessage || '');
    setEditBoothCategory(currentBooth.category || '屋台');
    setDescriptionText(currentBooth.description || '');
    setMenuItems(currentBooth.menuItems || []);
    setHighlightsText((currentBooth.menuOrHighlights || []).join(', '));
    setEditingMenuId(null);
    setLogoUrl(currentBooth.logoUrl);
    setLogoIcon(currentBooth.logoIcon || '🎪');
    setHasStamp(Boolean(currentBooth.hasStamp));
    setInstagramUrl(currentBooth.sns?.instagram || '');
    setTwitterUrl(currentBooth.sns?.twitter || '');
    setWebsiteUrl(currentBooth.sns?.website || '');
    setPinFloor(currentBooth.floor || 1);
    setPinCoords(currentBooth.mapCoordinates);
  }, [currentBooth?.id, isOpen]);

  // 選択中のステージが変わったらフォームへ反映
  useEffect(() => {
    if (!currentStageEvent) return;
    setStageStatus(currentStageEvent.status || 'preparing');
    setStageDelayMinutes(currentStageEvent.delayMinutes || 0);
    setStageStatusMessage(currentStageEvent.statusMessage || '');
  }, [selectedStageEventId, currentStageEvent?.id, isOpen]);

  if (!isOpen) return null;

  // Not logged in gatekeeper
  if (!currentUser) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
        <div className="bg-white rounded-3xl max-w-md w-full p-6 text-center space-y-4 shadow-2xl">
          <div className="w-14 h-14 rounded-2xl bg-theme-soft flex items-center justify-center mx-auto text-theme">
            <Lock className="w-7 h-7" />
          </div>
          <h3 className="font-black text-xl text-slate-900">関係者・係員ログインが必要です</h3>
          <p className="text-xs text-slate-600 leading-relaxed font-medium">
            混雑更新、完売管理、公演進行、設定変更は関係者専用の機能です。
          </p>
          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-200 cursor-pointer"
            >
              閉じる
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenLogin();
              }}
              className="w-full py-2.5 bg-theme hover:bg-theme-dark text-white text-xs font-bold rounded-xl cursor-pointer"
            >
              ログイン画面を開く
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 担当ブース・ステージが削除済みの場合の誤編集防止ロック
  const isDeletedAssignedBooth = currentUser.role === 'booth_staff' && !currentBooth;
  const isDeletedAssignedStage = currentUser.role === 'stage_staff' && !currentStageEvent;

  if (isDeletedAssignedBooth || isDeletedAssignedStage) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
        <div className="bg-white rounded-3xl max-w-md w-full p-6 text-center space-y-4 shadow-2xl">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 flex items-center justify-center mx-auto text-amber-600">
            <Lock className="w-7 h-7" />
          </div>
          <h3 className="font-black text-lg text-slate-900">
            担当の{isDeletedAssignedBooth ? 'ブース' : 'ステージ企画'}が見つかりません
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed font-medium">
            このアカウントに紐づいていた企画データは削除されたか、まだ割り当てられていません。<br />
            他団体の誤編集を防ぐため操作をロックしています。必要な場合は運営本部までご連絡ください。
          </p>
          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 bg-slate-900 text-white text-xs font-bold rounded-xl hover:bg-slate-800 cursor-pointer"
            >
              閉じる
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- Shared helpers ---
  const resetMenuDraft = () => {
    setNewMenuName('');
    setNewMenuPrice('');
    setNewMenuAllergensText('');
    setNewMenuDesc('');
  };

  const parseNonNegativeInt = (raw: string, fallback: number) => {
    const parsed = parseInt(raw, 10);
    return Number.isNaN(parsed) ? fallback : Math.max(0, parsed);
  };

  // --- Handlers for Booth management ---
  const handleSaveBooth = () => {
    if (!currentBooth) return;
    const parsedHighlights = highlightsText
      .split(/[,、]/)
      .map((s) => s.trim())
      .filter(Boolean);

    const ig = instagramUrl.trim();
    const tw = twitterUrl.trim();
    const web = websiteUrl.trim();
    const savingVending = isCongestionHidden({
      ...currentBooth,
      category: editBoothCategory
    } as Booth);

    onUpdateBooth(currentBooth.id, {
      name: editBoothName.trim() || currentBooth.name,
      organization: savingVending ? '' : (editBoothOrg.trim() || currentBooth.organization),
      locationName: editBoothLocation.trim() || currentBooth.locationName,
      category: editBoothCategory,
      congestion: savingVending ? currentBooth.congestion : congestion,
      statusMessage: statusMessage.trim(),
      description: descriptionText.trim(),
      menuOrHighlights: parsedHighlights,
      menuItems,
      logoUrl: logoUrl || '',
      logoIcon,
      hasStamp,
      floor: pinFloor,
      mapCoordinates: pinCoords,
      sns:
        ig || tw || web
          ? {
              instagram: ig || undefined,
              twitter: tw || undefined,
              website: web || undefined
            }
          : undefined
    });

    setBoothSaveSuccess(savingVending ? '自動販売機情報を保存・反映しました' : 'ブース情報を保存・反映しました');
    setTimeout(() => setBoothSaveSuccess(''), 2500);
  };

  const handleToggleSoldOut = (menuId: string) => {
    if (!currentBooth) return;
    const updated = menuItems.map((m) =>
      m.id === menuId ? { ...m, isSoldOut: !m.isSoldOut } : m
    );
    setMenuItems(updated);
    onUpdateBooth(currentBooth.id, { menuItems: updated });
  };

  const handleDeleteMenuItem = (menuId: string) => {
    if (!currentBooth) return;
    const updated = menuItems.filter((m) => m.id !== menuId);
    setMenuItems(updated);
    onUpdateBooth(currentBooth.id, { menuItems: updated });
  };

  const formatPriceWithYen = (raw: string) => {
    const cleaned = raw.trim().replace(/^[¥￥]/, '').replace(/円$/, '').trim();
    if (!cleaned) return '¥0';
    return `¥${cleaned}`;
  };

  const handleAddNewMenuItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentBooth || !newMenuName.trim()) return;

    const parsedAllergens = newMenuAllergensText
      .split(/[,、]/)
      .map((s) => s.trim())
      .filter(Boolean);

    const newItem: MenuItem = {
      id: `menu-${Date.now()}`,
      name: newMenuName.trim(),
      price: formatPriceWithYen(newMenuPrice),
      isSoldOut: false,
      allergens: parsedAllergens.length > 0 ? parsedAllergens : ['なし'],
      description: newMenuDesc.trim() || undefined
    };

    const updated = [...menuItems, newItem];
    setMenuItems(updated);
    onUpdateBooth(currentBooth.id, { menuItems: updated });

    resetMenuDraft();
    setIsAddingMenu(false);
  };

  const handleAddNewBoothMenuItem = () => {
    if (!newMenuName.trim()) return;
    const parsedAllergens = newMenuAllergensText
      .split(/[,、]/)
      .map((s) => s.trim())
      .filter(Boolean);

    const newItem: MenuItem = {
      id: `menu-${Date.now()}`,
      name: newMenuName.trim(),
      price: formatPriceWithYen(newMenuPrice),
      isSoldOut: false,
      allergens: parsedAllergens.length > 0 ? parsedAllergens : ['なし'],
      description: newMenuDesc.trim() || undefined
    };

    setNewBoothMenuItems((prev) => [...prev, newItem]);
    resetMenuDraft();
    setIsAddingNewBoothMenu(false);
  };

  const handleToggleNewBoothMenuSoldOut = (menuId: string) => {
    setNewBoothMenuItems((prev) =>
      prev.map((m) => (m.id === menuId ? { ...m, isSoldOut: !m.isSoldOut } : m))
    );
  };

  const handleDeleteNewBoothMenuItem = (menuId: string) => {
    setNewBoothMenuItems((prev) => prev.filter((m) => m.id !== menuId));
  };

  const compressImageToDataUrl = (fileOrBlob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const objectUrl = URL.createObjectURL(fileOrBlob);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        const MAX_SIZE = 640;
        let { width, height } = img;

        if (width > MAX_SIZE || height > MAX_SIZE) {
          if (width > height) {
            height = Math.round((height * MAX_SIZE) / width);
            width = MAX_SIZE;
          } else {
            width = Math.round((width * MAX_SIZE) / height);
            height = MAX_SIZE;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        const webpDataUrl = canvas.toDataURL('image/webp', 0.82);
        if (webpDataUrl.startsWith('data:image/webp')) {
          resolve(webpDataUrl);
        } else {
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        }
      };
      img.onerror = (err) => {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      };
      img.src = objectUrl;
    });
  };

  const handlePasteLogo = async () => {
    try {
      const items = await navigator.clipboard.read();
      for (const item of items) {
        const imageType = item.types.find((t) => t.startsWith('image/'));
        if (imageType) {
          const blob = await item.getType(imageType);
          const compressedUrl = await compressImageToDataUrl(blob);
          setLogoUrl(compressedUrl);
          if (currentBooth) {
            onUpdateBooth(currentBooth.id, { logoUrl: compressedUrl });
          }
          return;
        }
      }
      alert('クリップボードに画像が見つかりませんでした。画像をコピーしてから押してください。');
    } catch {
      alert('画像の貼り付けが許可されていません。ブラウザのクリップボード権限を確認してください。');
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const compressedUrl = await compressImageToDataUrl(file);
      setLogoUrl(compressedUrl);
      if (currentBooth) {
        onUpdateBooth(currentBooth.id, { logoUrl: compressedUrl });
      }
    } catch {
      alert('画像の読み込みに失敗しました。別の画像でお試しください。');
    } finally {
      e.target.value = '';
    }
  };

  const handlePasteNewBoothLogo = async () => {
    try {
      const items = await navigator.clipboard.read();
      for (const item of items) {
        const imageType = item.types.find((t) => t.startsWith('image/'));
        if (imageType) {
          const blob = await item.getType(imageType);
          const compressedUrl = await compressImageToDataUrl(blob);
          setNewBoothLogoUrl(compressedUrl);
          return;
        }
      }
      alert('クリップボードに画像が見つかりませんでした。画像をコピーしてから押してください。');
    } catch {
      alert('画像の貼り付けが許可されていません。ブラウザのクリップボード権限を確認してください。');
    }
  };

  const handleNewBoothLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const compressedUrl = await compressImageToDataUrl(file);
      setNewBoothLogoUrl(compressedUrl);
    } catch {
      alert('画像の読み込みに失敗しました。別の画像でお試しください。');
    } finally {
      e.target.value = '';
    }
  };

  const handleCreateBooth = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBoothName.trim() || !onAddNewBooth) return;

    const ig = newBoothInstagramUrl.trim();
    const tw = newBoothTwitterUrl.trim();
    const web = newBoothWebsiteUrl.trim();
    const creatingVending = isCongestionHidden({
      category: newBoothCategory
    } as Booth);

    const newBooth: Booth = {
      id: `booth-${Date.now()}`,
      name: newBoothName.trim(),
      organization: creatingVending ? '' : (newBoothOrg.trim() || '有志団体'),
      category: newBoothCategory,
      buildingId: 'building-1',
      floor: newBoothFloor,
      locationName: newBoothLocation.trim() || `${newBoothFloor}F`,
      mapCoordinates: newBoothPinCoords,
      description: newBoothDesc.trim(),
      menuOrHighlights: newBoothHighlights
        .split(/[,、]/)
        .map((s) => s.trim())
        .filter(Boolean),
      menuItems: newBoothMenuItems,
      logoUrl: newBoothLogoUrl || undefined,
      logoIcon: creatingVending ? '🥤' : '🎪',
      congestion: creatingVending ? 'vacant' : newBoothCongestion,
      statusMessage:
        newBoothStatusMessage.trim(),
        lastUpdated: new Date().toLocaleTimeString('ja-JP', {
        hour: '2-digit',
        minute: '2-digit'
      }),
      waitTimeMinutes: 0,
      hasStamp: newBoothHasStamp,
      stampSecretCode: `ST-${Math.floor(1000 + Math.random() * 9000)}`,
      favoriteCount: 0,
      sns:
        ig || tw || web
          ? {
              instagram: ig || undefined,
              twitter: tw || undefined,
              website: web || undefined
            }
          : undefined
    };

    onAddNewBooth(newBooth);
    setSelectedBoothId(newBooth.id);
    setNewBoothName('');
    setNewBoothOrg('');
    setNewBoothCategory('屋台');
    setNewBoothFloor(1);
    setNewBoothLocation('');
    setNewBoothPinCoords(undefined);
    setNewBoothCongestion('vacant');
    setNewBoothStatusMessage('');
    setNewBoothDesc('');
    setNewBoothHighlights('');
    setNewBoothLogoUrl(undefined);
    setNewBoothInstagramUrl('');
    setNewBoothTwitterUrl('');
    setNewBoothWebsiteUrl('');
    setNewBoothHasStamp(false);
    setNewBoothMenuItems([]);
    setIsAddingNewBoothMenu(false);
    resetMenuDraft();
    setIsCreatingBooth(false);
    setBoothSaveSuccess(creatingVending ? '新規自動販売機を登録しました' : '新規ブースを登録しました');
    setTimeout(() => setBoothSaveSuccess(''), 2500);
  };

  const handleDeleteCurrentBooth = () => {
    if (!currentBooth || !onDeleteBooth) return;
    onDeleteBooth(currentBooth.id);
    const remaining = booths.filter((b) => b.id !== currentBooth.id);
    setSelectedBoothId(remaining.length > 0 ? remaining[0].id : '');
    setConfirmingDeleteBooth(false);
    setBoothSaveSuccess('ブースを削除しました');
    setTimeout(() => setBoothSaveSuccess(''), 2500);
  };

  // Mini-map schematic renderer for pin placement in Staff Console
  const renderPinPickerMap = (
    floor: number,
    onChangeFloor: (f: number) => void,
    coords: { x: number; y: number } | undefined,
    onChangeCoords: (c: { x: number; y: number } | undefined) => void,
    locationHint?: string
  ) => {
    const placePinAtClientPoint = (svgEl: SVGSVGElement, clientX: number, clientY: number) => {
      const ctm = svgEl.getScreenCTM();
      if (!ctm) return;
      const pt = svgEl.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      const svgPt = pt.matrixTransform(ctm.inverse());

      const normX = Math.min(Math.max(Math.round(((svgPt.x - 70) / 900) * 1000) / 10, 0), 100);
      const normY = Math.min(Math.max(Math.round(((svgPt.y - 50) / 560) * 1000) / 10, 0), 100);
      onChangeCoords({ x: normX, y: normY });
    };

    const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
      pickerDragRef.current = {
        startX: e.clientX - pickerPan.x,
        startY: e.clientY - pickerPan.y,
        downX: e.clientX,
        downY: e.clientY,
        moved: false
      };
    };

    const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
      if (!pickerDragRef.current) return;
      const dx = e.clientX - pickerDragRef.current.downX;
      const dy = e.clientY - pickerDragRef.current.downY;
      if (Math.hypot(dx, dy) > 5) {
        pickerDragRef.current.moved = true;
      }
      if (pickerDragRef.current.moved && pickerZoom > 1) {
        setPickerPan({
          x: e.clientX - pickerDragRef.current.startX,
          y: e.clientY - pickerDragRef.current.startY
        });
      }
    };

    const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
      if (pickerDragRef.current && !pickerDragRef.current.moved) {
        placePinAtClientPoint(e.currentTarget, e.clientX, e.clientY);
      }
      pickerDragRef.current = null;
    };

    const pinSvgX = coords ? (coords.x / 100) * 900 + 70 : 0;
    const pinSvgY = coords ? (coords.y / 100) * 560 + 50 : 0;
    const activePinHex = themeColor && themeColor.startsWith('#') ? themeColor : '#1E293B';

    return (
      <div className="p-3.5 bg-slate-50 rounded-2xl space-y-2.5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <label className="text-xs font-black text-slate-700 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-theme" />
            <span>校内マップ上のピン位置（タップで配置）</span>
          </label>
          <div className="flex items-center gap-1 bg-white p-1 rounded-xl shadow-2xs">
            {[1, 2, 3, 4, 5].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => onChangeFloor(f)}
                className={`px-2.5 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${
                  floor === f ? 'bg-theme text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {f}F
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between flex-wrap gap-2 text-[11px]">
          {coords ? (
            <span className="font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
              {decorEmoji('✅', showEmoji)}
              {floor}F にピン配置中（X: {coords.x}%, Y: {coords.y}%）
            </span>
          ) : (
            <span className="font-bold text-slate-500 bg-white px-2.5 py-1 rounded-lg">
              未指定（公開マップには表示されません）
            </span>
          )}
          <div className="flex items-center gap-2.5">
            {locationHint && (
              <button
                type="button"
                onClick={() => {
                  const resolved = resolveAutoPinFromLocation(locationHint);
                  if (resolved) {
                    onChangeFloor(resolved.floor);
                    onChangeCoords(resolved.coords);
                  } else {
                    alert(`「${locationHint}」に一致する教室が見つかりませんでした。下のマップを直接タップして配置してください。`);
                  }
                }}
                className="px-2.5 py-1 bg-theme-soft hover:opacity-90 text-theme font-black rounded-lg cursor-pointer"
              >
                {decorEmoji('✨', showEmoji)}「{locationHint}」へ自動配置
              </button>
            )}
            {coords && (
              <button
                type="button"
                onClick={() => onChangeCoords(undefined)}
                className="text-red-600 font-bold hover:underline cursor-pointer"
              >
                ピンを解除（非表示にする）
              </button>
            )}
          </div>
        </div>

        <div className="relative bg-slate-900 rounded-xl p-1.5 overflow-hidden">
          <div className="absolute top-3 right-3 z-20 flex items-center gap-1 bg-slate-800/90 backdrop-blur-xs p-1 rounded-lg text-white text-xs font-bold">
            <button
              type="button"
              onClick={() => setPickerZoom((z) => Math.min(Number((z + 0.5).toFixed(2)), 3.5))}
              disabled={pickerZoom >= 3.5}
              className="px-2 py-1 hover:bg-white/20 disabled:opacity-35 rounded cursor-pointer"
              title="拡大"
            >
              ＋
            </button>
            <span className="w-10 text-center text-[10px] font-mono">
              {Math.round(pickerZoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => {
                setPickerZoom((z) => {
                  const next = Math.max(Number((z - 0.5).toFixed(2)), 1);
                  if (next === 1) setPickerPan({ x: 0, y: 0 });
                  return next;
                });
              }}
              disabled={pickerZoom <= 1}
              className="px-2 py-1 hover:bg-white/20 disabled:opacity-35 rounded cursor-pointer"
              title="縮小"
            >
              −
            </button>
            <button
              type="button"
              onClick={() => {
                setPickerZoom(1);
                setPickerPan({ x: 0, y: 0 });
              }}
              disabled={pickerZoom <= 1 && pickerPan.x === 0 && pickerPan.y === 0}
              className="px-1.5 py-1 text-[10px] bg-white/15 hover:bg-white/25 disabled:opacity-30 disabled:hover:bg-white/15 rounded cursor-pointer"
              title="初期倍率に戻す"
            >
              リセット
            </button>
          </div>

          <div
            ref={mapViewportRef}
            onTouchStart={(e) => {
              if (e.touches.length === 2) {
                isPinchingRef.current = true;
                pickerDragRef.current = null;
                const dx = e.touches[0].clientX - e.touches[1].clientX;
                const dy = e.touches[0].clientY - e.touches[1].clientY;
                pinchStartDistRef.current = Math.hypot(dx, dy);
                pinchStartZoomRef.current = pickerZoom;
              }
            }}
            onTouchMove={(e) => {
              if (e.touches.length === 2 && pinchStartDistRef.current) {
                e.preventDefault();
                const dx = e.touches[0].clientX - e.touches[1].clientX;
                const dy = e.touches[0].clientY - e.touches[1].clientY;
                const currentDist = Math.hypot(dx, dy);
                const scale = currentDist / pinchStartDistRef.current;
                const next = Math.min(3.5, Math.max(1, Number((pinchStartZoomRef.current * scale).toFixed(2))));
                setPickerZoom(next);
                if (next === 1) setPickerPan({ x: 0, y: 0 });
              }
            }}
            onTouchEnd={(e) => {
              if (e.touches.length < 2) {
                pinchStartDistRef.current = null;
                setTimeout(() => {
                  isPinchingRef.current = false;
                }, 150);
              }
            }}
            className="w-full h-60 sm:h-72 overflow-hidden flex items-center justify-center touch-none"
          >
            <div
              style={{
                transform: `translate(${pickerPan.x}px, ${pickerPan.y}px) scale(${pickerZoom})`,
                transformOrigin: 'center center'
              }}
              className="w-full h-full flex items-center justify-center"
            >
              <svg
                viewBox="0 0 1040 680"
                onPointerDown={(e) => {
                  if (isPinchingRef.current) return;
                  handlePointerDown(e);
                }}
                onPointerMove={(e) => {
                  if (isPinchingRef.current) return;
                  handlePointerMove(e);
                }}
                onPointerUp={(e) => {
                  if (isPinchingRef.current) return;
                  handlePointerUp(e);
                }}
                className="w-full h-full bg-[#F1F5F9] rounded-lg cursor-crosshair select-none"
              >
                <text x="36" y="54" fill="#0F172A" fontSize="28" fontWeight="900">{floor}F</text>
                <text x="90" y="52" fill="#475569" fontSize="13" fontWeight="800">
                  配置したい教室・場所をタップ（Ctrl+ホイール / ピンチで拡大・ドラッグで移動）
                </text>

                <CampusFloorBlueprint floor={floor} isMini />

                {coords && (
                  <g transform={`translate(${pinSvgX}, ${pinSvgY})`}>
                    <circle r="24" fill={activePinHex} opacity="0.25" />
                    <circle r="14" fill={activePinHex} stroke="#FFFFFF" strokeWidth="3" />
                    <circle r="4" fill="#FFFFFF" />
                  </g>
                )}
              </svg>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // --- Handlers for Stage Event management ---
  const handleQuickStartStage = (event: TimelineEvent) => {
    let computedDelay = event.delayMinutes || 0;
    try {
      const parts = event.startTime.split(':');
      if (parts.length >= 2) {
        const schedH = parseInt(parts[0], 10);
        const schedM = parseInt(parts[1], 10);
        if (!Number.isNaN(schedH) && !Number.isNaN(schedM)) {
          const now = new Date();
          const currentTotal = now.getHours() * 60 + now.getMinutes();
          const schedTotal = schedH * 60 + schedM;
          computedDelay = Math.max(0, currentTotal - schedTotal);
        }
      }
    } catch {
      computedDelay = event.delayMinutes || 0;
    }

    onUpdateStageEvent?.(event.id, {
      status: 'in_progress',
      delayMinutes: computedDelay,
      statusMessage: '只今本番ステージ進行中！'
    });
    setStageSaveSuccess(`「${event.performer}」の公演を開始しました（遅延: +${computedDelay}分 自動計算）`);
    setTimeout(() => setStageSaveSuccess(''), 3000);
  };

  const handleQuickEndStage = (event: TimelineEvent) => {
    onUpdateStageEvent?.(event.id, {
      status: 'ended',
      statusMessage: '本公演は終了いたしました。ありがとうございました！'
    });
    setStageSaveSuccess(`「${event.performer}」の公演を終了に設定しました`);
    setTimeout(() => setStageSaveSuccess(''), 3000);
  };

  const handleQuickAdjustDelay = (event: TimelineEvent, delta: number) => {
    const newDelay = Math.max(0, (event.delayMinutes || 0) + delta);
    onUpdateStageEvent?.(event.id, {
      delayMinutes: newDelay
    });
    setStageSaveSuccess(`遅延時間を ${newDelay}分 に更新しました`);
    setTimeout(() => setStageSaveSuccess(''), 2500);
  };

  const normalizeStageVenue = (
    stageId?: string,
    stageLocation?: string,
    currentSettings?: FestivalSettings
  ): { id: 'gym1' | 'hall'; label: string } => {
    const gymName = currentSettings?.gymCustomName || '第1体育館';
    const hallName = currentSettings?.hallCustomName || '1Fホール（ストリートパフォーマンス）';
    if (stageId === 'hall' || (stageLocation && stageLocation.includes('ホール'))) {
      return { id: 'hall', label: hallName };
    }
    return { id: 'gym1', label: gymName };
  };

  const handleStartEditStageDetail = (ev: TimelineEvent) => {
    setEditingStageId(ev.id);
    setEditStageTitle(ev.title);
    setEditStagePerformer(ev.performer);
    setEditStageDay(ev.day);
    setEditStageStartTime(ev.startTime);
    setEditStageEndTime(ev.endTime);
    const normalized = normalizeStageVenue(ev.stageId, ev.stageLocation, settings);
    setEditStageVenueId(normalized.id);
    setEditStageCategory(ev.category || '吹奏楽');
    setEditStageDesc(ev.description || '');
    setEditStageHighlights((ev.highlights || []).join(', '));
    setEditStageInstagram(ev.sns?.instagram || '');
    setEditStageTwitter(ev.sns?.twitter || '');
  };

  const handleSaveStageDetail = (eventId: string) => {
    const parsedHighlights = editStageHighlights
      .split(/[,、]/)
      .map((s) => s.trim())
      .filter(Boolean);

    const venueInfo = normalizeStageVenue(editStageVenueId, undefined, settings);

    onUpdateStageEvent?.(eventId, {
      title: editStageTitle.trim(),
      performer: editStagePerformer.trim(),
      day: editStageDay,
      startTime: editStageStartTime.trim(),
      endTime: editStageEndTime.trim(),
      stageId: venueInfo.id,
      stageLocation: venueInfo.label,
      category: editStageCategory as TimelineEvent['category'],
      description: editStageDesc.trim(),
      highlights: parsedHighlights,
      sns:
        editStageInstagram.trim() || editStageTwitter.trim()
          ? {
              instagram: editStageInstagram.trim() || undefined,
              twitter: editStageTwitter.trim() || undefined
            }
          : undefined
    });

    setEditingStageId(null);
    setStageSaveSuccess('公演詳細（日程・時間・会場・ジャンル・紹介文）を保存しました');
    setTimeout(() => setStageSaveSuccess(''), 2500);
  };

  const handleCreateStageEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStageTitle.trim() || !onAddNewStageEvent) return;

    const venueInfo = normalizeStageVenue(newStageId, newStageLocation, settings);

    const newEv: TimelineEvent = {
      id: `stage-${Date.now()}`,
      title: newStageTitle.trim(),
      performer: newStagePerformer.trim() || '出演団体',
      day: newStageDay,
      startTime: newStageStartTime,
      endTime: newStageEndTime,
      stageId: venueInfo.id,
      stageLocation: venueInfo.label,
      category: newStageCategory as TimelineEvent['category'],
      description: newStageDesc.trim(),
      highlights: newStageHighlights
        .split(/[,、]/)
        .map((s) => s.trim())
        .filter(Boolean),
      sns:
        newStageInstagram.trim() || newStageTwitter.trim()
          ? {
              instagram: newStageInstagram.trim() || undefined,
              twitter: newStageTwitter.trim() || undefined
            }
          : undefined,
      status: 'preparing',
      delayMinutes: 0,
      statusMessage: newStageStatusMessage.trim() || undefined
    };

    onAddNewStageEvent(newEv);
    setIsCreatingStageEvent(false);
    setNewStageTitle('');
    setNewStagePerformer('');
    setNewStageCategory('吹奏楽');
    setNewStageDesc('');
    setNewStageHighlights('');
    setNewStageInstagram('');
    setNewStageTwitter('');
    setNewStageStatusMessage('');
    setStageSaveSuccess(`新規公演「${newEv.title}」を登録しました！`);
    setTimeout(() => setStageSaveSuccess(''), 3000);
  };

  const commitStageMessage = (event: TimelineEvent) => {
    const val = (stageMessageDrafts[event.id] ?? event.statusMessage ?? '').trim();
    onUpdateStageEvent?.(event.id, { statusMessage: val });
    setStageMessageDrafts((prev) => {
      const next = { ...prev };
      delete next[event.id];
      return next;
    });
    setStageSaveSuccess(`「${event.title}」の進行・遅延メッセージを更新しました`);
    setTimeout(() => setStageSaveSuccess(''), 2500);
  };

  // --- Handlers for Stamp Rally ---
  const handleAdjustPrizesRemaining = (delta: number) => {
    const nextVal = Math.max(0, (statPrizesRemaining || 0) + delta);
    setStatPrizesRemaining(nextVal);
    onUpdateStampStats?.({
      prizesRemaining: nextVal,
      totalPrizes: statTotalPrizes,
      prizeAlertThreshold: statPrizeAlertThreshold,
      lastUpdated: `${new Date().getHours()}:${String(new Date().getMinutes()).padStart(2, '0')} 更新`
    });
    setStampSaveSuccess(`景品残数を ${nextVal} 個に更新しました`);
    setTimeout(() => setStampSaveSuccess(''), 2000);
  };

  const handleUpdateDirectPrizesRemaining = (newCount: number) => {
    const nextVal = Math.max(0, newCount);
    setStatPrizesRemaining(nextVal);
    onUpdateStampStats?.({
      prizesRemaining: nextVal,
      totalPrizes: statTotalPrizes,
      prizeAlertThreshold: statPrizeAlertThreshold,
      lastUpdated: `${new Date().getHours()}:${String(new Date().getMinutes()).padStart(2, '0')} 更新`
    });
  };

  const handleUpdatePrizeAlertThreshold = (threshold: number) => {
    const nextVal = Math.max(0, threshold);
    setStatPrizeAlertThreshold(nextVal);
    onUpdateStampStats?.({
      prizeAlertThreshold: nextVal,
      prizesRemaining: statPrizesRemaining,
      totalPrizes: statTotalPrizes
    });
  };

  const handleUpdateTotalPrizes = (total: number) => {
    const nextVal = Math.max(0, total);
    setStatTotalPrizes(nextVal);
    onUpdateStampStats?.({
      totalPrizes: nextVal,
      prizesRemaining: statPrizesRemaining,
      prizeAlertThreshold: statPrizeAlertThreshold
    });
  };

  const handleCreateStampSpot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSpotTitle.trim() || !onAddNewStampSpot) return;

    const newSpot: StampSpot = {
      id: `spot-${Date.now()}`,
      title: newSpotTitle.trim(),
      location: newSpotLocation.trim() || '校内特設スポット',
      hint: newSpotHint.trim() || '看板の近くを探してみよう！',
      icon: '🎯',
      secretCode: newSpotCode.trim() || `${Math.floor(1000 + Math.random() * 9000)}`,
      collected: false,
      order: stampSpots.length + 1,
      rewardTag: newSpotReward.trim() || '景品引換'
    };

    onAddNewStampSpot(newSpot);
    setIsCreatingStampSpot(false);
    setNewSpotTitle('');
    setNewSpotLocation('');
    setNewSpotHint('');
    setNewSpotCode('');
    setStampSaveSuccess(`新規スタンプスポット「${newSpot.title}」を追加しました！`);
    setTimeout(() => setStampSaveSuccess(''), 3000);
  };

  const handleDeleteStampSpot = (spotId: string) => {
    if (!onDeleteStampSpot) return;
    onDeleteStampSpot(spotId);
    setConfirmingDeleteSpotId(null);
    setStampSaveSuccess('スタンプスポットを削除しました');
    setTimeout(() => setStampSaveSuccess(''), 2500);
  };

  // --- Handlers for Lost Item ---
  const handleRegisterLostItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lostTitle.trim()) return;

    onAddLostItem({
      title: lostTitle.trim(),
      category: lostCategory,
      description: lostDesc.trim() || '詳細なし',
      foundLocation: lostLocation.trim() || '校内',
      foundTime: lostTime.trim() || '本日',
      storageLocation: lostStorage.trim() || '本部総合案内所（本館1F）',
      status: 'stored',
      reportedBy: lostReporter.trim() || currentUser.displayName
    });

    setLostTitle('');
    setLostDesc('');
    setLostLocation('');
    setLostTime('');
    setLostSuccess('忘れ物を登録しました');
    setTimeout(() => setLostSuccess(''), 2500);
  };

  // --- Handlers for Bulletin Post ---
  const currentBulletinAuthorName =
    currentUser.role === 'admin'
      ? '南高祭運営委員会'
      : currentUser.role === 'booth_staff'
      ? currentBooth
        ? currentBooth.organization
          ? `${currentBooth.organization}「${currentBooth.name}」`
          : currentBooth.name
        : currentUser.displayName
      : currentUser.role === 'stage_staff'
      ? currentStageEvent
        ? currentStageEvent.performer
        : currentUser.displayName
      : '関係者スタッフ';

  const handleSubmitBulletin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulletinContent.trim()) return;

    if (currentUser.role !== 'admin') {
      const rawBanned = settings?.moderation?.bannedAuthors;
      const keysToCheck = [
        currentUser.assignedBoothId,
        currentUser.assignedStageEventId,
        currentUser.displayName,
        currentUser.name,
        currentUser.assignedBoothName,
        currentBooth?.id,
        currentBooth?.organization,
        currentBooth?.name,
        currentBooth?.organization
          ? `${currentBooth.organization}「${currentBooth.name}」`
          : undefined
      ].filter(Boolean) as string[];

      if (rawBanned) {
        if (Array.isArray(rawBanned)) {
          if (keysToCheck.some((k) => rawBanned.includes(k))) {
            alert('運営委員会により無期限の投稿制限が設定されています。');
            return;
          }
        } else {
          const now = Date.now();
          for (const k of keysToCheck) {
            const rec = rawBanned[k];
            if (!rec) continue;
            if (rec.bannedUntil === null || rec.bannedUntil === undefined) {
              alert('運営委員会により無期限の投稿制限が設定されています。');
              return;
            }
            if (rec.bannedUntil > now) {
              const remainingMin = Math.ceil((rec.bannedUntil - now) / (1000 * 60));
              alert(`運営委員会により投稿が一時制限されています（残り約${remainingMin}分）。`);
              return;
            }
          }
        }
      }

      const limitMins = settings?.moderation?.globalRateLimitMinutes || 0;
      if (limitMins > 0) {
        const limitMs = limitMins * 60 * 1000;
        const lastPostKey = `minami_last_post_${currentUser.username || currentUser.name}`;
        let lastPostTime = 0;
        try {
          lastPostTime = Number(localStorage.getItem(lastPostKey) || '0');
        } catch {}
        const now = Date.now();
        if (now - lastPostTime < limitMs) {
          const remainingSec = Math.ceil((limitMs - (now - lastPostTime)) / 1000);
          const mins = Math.floor(remainingSec / 60);
          const secs = remainingSec % 60;
          alert(
            `現在 ${limitMins}分の投稿間隔が設定されています。あと ${mins}分${String(secs).padStart(2, '0')}秒 お待ちください。`
          );
          return;
        }
      }
    }

    const role: 'admin' | 'booth_member' | 'stage_member' =
      currentUser.role === 'admin'
        ? 'admin'
        : currentUser.role === 'booth_staff'
        ? 'booth_member'
        : 'stage_member';

    const category =
      currentUser.role === 'admin'
        ? '運営委員会'
        : currentUser.role === 'booth_staff'
        ? 'ブース'
        : 'ステージ発表';

    const formattedTag = bulletinTag.trim()
      ? bulletinTag.trim().startsWith('#')
        ? bulletinTag.trim()
        : `#${bulletinTag.trim()}`
      : '';

    onAddBulletinPost({
      authorName: currentBulletinAuthorName,
      posterType: currentUser.role === 'admin' ? 'admin' : currentUser.role === 'booth_staff' ? 'booth' : 'stage',
      role,
      category,
      tag: formattedTag,
      content: bulletinContent.trim(),
      relatedBoothId:
        currentUser.role === 'booth_staff'
          ? currentBooth?.id || currentUser.assignedBoothId || selectedBoothId
          : undefined,
      relatedStageEventId:
        currentUser.role === 'stage_staff'
          ? currentStageEvent?.id || currentUser.assignedStageEventId || selectedStageEventId
          : undefined
    });

    try {
      const lastPostKey = `minami_last_post_${currentUser.username || currentUser.name}`;
      localStorage.setItem(lastPostKey, String(Date.now()));
    } catch {}

    setBulletinContent('');
    setBulletinTag('');
    setBulletinSuccess('掲示板に投稿しました');
    setTimeout(() => setBulletinSuccess(''), 2500);
  };

  const canDeletePost = (post: BulletinPost) => {
    if (currentUser.role === 'admin') return true;
    if (currentUser.role === 'booth_staff') {
      if (currentUser.assignedBoothId && post.relatedBoothId === currentUser.assignedBoothId) return true;
      if (post.authorName === currentUser.displayName || post.authorName === currentUser.assignedBoothName) return true;
    }
    if (currentUser.role === 'stage_staff') {
      if (currentUser.assignedStageEventId && post.relatedStageEventId === currentUser.assignedStageEventId) return true;
      if (post.authorName === currentUser.displayName) return true;
    }
    return false;
  };

  // --- Handlers for Emergency Broadcast ---
  const resetAnnouncementForm = () => {
    setEditingAnnId(null);
    setAnnTitle('');
    setAnnContent('');
    setAnnUrgency('important');
    setAnnCategory('safety');
  };
  
  const handleStartEditAnnouncement = (ann: Announcement) => {
    setEditingAnnId(ann.id);
    setAnnTitle(ann.title);
    setAnnContent(ann.content);
    setAnnUrgency(ann.urgency);
    setAnnCategory(
      (ann.category as 'safety' | 'schedule_change' | 'lost_item' | 'general') ||
        'general'
    );
    setAnnSuccess('');
    setTimeout(() => {
      annFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 0);
  };
  
  const handleSubmitEmergency = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annContent.trim()) return;
  
    const payload = {
      title: annTitle.trim(),
      content: annContent.trim(),
      urgency: annUrgency,
      category: annCategory
    };
  
    if (editingAnnId !== null) {
      if (!onUpdateAnnouncement) return;
      onUpdateAnnouncement(editingAnnId, payload);
      resetAnnouncementForm();
      setAnnSuccess('アナウンス内容を更新しました');
    } else {
      onAddAnnouncement(payload);
      setAnnTitle('');
      setAnnContent('');
      setAnnSuccess('全端末へアナウンスを発信しました');
    }
  
    setTimeout(() => setAnnSuccess(''), 2500);
  };

  const getBoothBanRecord = (booth?: Booth) => {
    if (!booth) return null;
    const rawBanned = settings?.moderation?.bannedAuthors;
    if (!rawBanned) return null;

    const candidateKeys = [
      booth.id,
      booth.organization,
      booth.name,
      booth.organization ? `${booth.organization}「${booth.name}」` : undefined
    ].filter(Boolean) as string[];

    if (Array.isArray(rawBanned)) {
      const matched = candidateKeys.find((k) => rawBanned.includes(k));
      return matched ? { key: matched, bannedUntil: null as number | null } : null;
    }

    const now = Date.now();
    for (const k of candidateKeys) {
      const rec = rawBanned[k];
      if (rec) {
        if (rec.bannedUntil === null || rec.bannedUntil === undefined || rec.bannedUntil > now) {
          return { key: k, bannedUntil: rec.bannedUntil ?? null };
        }
      }
    }
    return null;
  };

  const currentBoothBan = getBoothBanRecord(currentBooth);

  return (
    <div
      id="staff-console-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div className="bg-white rounded-3xl w-full max-w-6xl h-[90vh] sm:h-[88vh] flex flex-col shadow-2xl overflow-hidden text-slate-900">
        {/* Header */}
        <div className="px-4 sm:px-6 py-3.5 bg-slate-900 text-white flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center text-theme shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-black flex items-center gap-1.5 flex-wrap">
                <span className="whitespace-nowrap">関係者管理コンソール</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white/15 text-slate-100 whitespace-nowrap">
                  {currentUser.role === 'admin'
                    ? '南高祭運営委員会'
                    : currentUser.role === 'stage_staff'
                    ? '公演・ステージ担当'
                    : 'ブース担当'}
                </span>
              </div>
              <p className="text-[11px] text-slate-300 font-medium truncate">
                ログイン中: {currentUser.displayName}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 transition-colors shrink-0 cursor-pointer"
            aria-label="閉じる"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="bg-slate-100 px-3 sm:px-5 py-2 flex md:flex-wrap items-center gap-1.5 overflow-x-auto md:overflow-x-visible whitespace-nowrap shrink-0 text-xs font-black">
          {(currentUser.role === 'admin' || currentUser.role === 'booth_staff') && (
            <button
              type="button"
              onClick={() => setActiveTab('booth')}
              className={`shrink-0 whitespace-nowrap px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'booth'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              <Sliders className="w-4 h-4 shrink-0 text-theme" />
              <span>ブース管理</span>
            </button>
          )}

          {(currentUser.role === 'admin' || currentUser.role === 'stage_staff') && (
            <button
              type="button"
              onClick={() => setActiveTab('schedule')}
              className={`shrink-0 whitespace-nowrap px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'schedule'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              <Calendar className="w-4 h-4 shrink-0 text-theme" />
              <span>公演進行</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setActiveTab('bulletin')}
            className={`shrink-0 whitespace-nowrap px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'bulletin'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
            }`}
          >
            <MessageSquare className="w-4 h-4 shrink-0 text-theme" />
            <span>掲示板管理</span>
          </button>

          {currentUser.role === 'admin' ? (
            <>
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className={`shrink-0 whitespace-nowrap px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'settings'
                    ? 'bg-white text-theme shadow-xs font-black'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                <Globe className="w-4 h-4 shrink-0 text-theme" />
                <span>全体設定</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('moderation')}
                className={`shrink-0 whitespace-nowrap px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'moderation'
                    ? 'bg-white text-purple-700 shadow-xs font-black'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                <Ban className="w-4 h-4 shrink-0 text-purple-600" />
                <span>投稿制限</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('stamp')}
                className={`shrink-0 whitespace-nowrap px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'stamp'
                    ? 'bg-white text-theme shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                <Award className="w-4 h-4 shrink-0 text-theme" />
                <span>スタンプ・景品</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('lost_item')}
                className={`shrink-0 whitespace-nowrap px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'lost_item'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                <PackageSearch className="w-4 h-4 shrink-0 text-theme" />
                <span>忘れ物管理</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('emergency')}
                className={`shrink-0 whitespace-nowrap px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'emergency'
                    ? 'bg-white text-red-600 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                <Megaphone className="w-4 h-4 shrink-0 text-red-600" />
                <span>緊急アナウンス</span>
              </button>
            </>
          ) : null}
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-5 overflow-y-auto [scrollbar-gutter:stable] space-y-4 flex-1">
          {/* ================= TAB: BOOTH MANAGEMENT ================= */}
          {activeTab === 'booth' && (currentUser.role === 'admin' || currentUser.role === 'booth_staff') && (
            <BoothTab
              boothSaveSuccess={boothSaveSuccess}
              currentUser={currentUser}
              isDirectBoothEdit={isDirectBoothEdit}
              setIsCreatingBooth={setIsCreatingBooth}
              setIsAddingNewBoothMenu={setIsAddingNewBoothMenu}
              resetMenuDraft={resetMenuDraft}
              currentBooth={currentBooth}
              setSelectedBoothId={setSelectedBoothId}
              booths={booths}
              currentBoothBan={currentBoothBan}
              onToggleBanAuthor={onToggleBanAuthor}
              isCreatingBooth={isCreatingBooth}
              handleCreateBooth={handleCreateBooth}
              newBoothCategory={newBoothCategory}
              setNewBoothCategory={setNewBoothCategory}
              setNewBoothOrg={setNewBoothOrg}
              newBoothStatusMessage={newBoothStatusMessage}
              setNewBoothStatusMessage={setNewBoothStatusMessage}
              showEmoji={showEmoji}
              isCreatingVending={isCreatingVending}
              newBoothName={newBoothName}
              setNewBoothName={setNewBoothName}
              newBoothOrg={newBoothOrg}
              newBoothLocation={newBoothLocation}
              setNewBoothLocation={setNewBoothLocation}
              setNewBoothFloor={setNewBoothFloor}
              setNewBoothPinCoords={setNewBoothPinCoords}
              setNewBoothCongestion={setNewBoothCongestion}
              newBoothCongestion={newBoothCongestion}
              newBoothDesc={newBoothDesc}
              setNewBoothDesc={setNewBoothDesc}
              newBoothHighlights={newBoothHighlights}
              setNewBoothHighlights={setNewBoothHighlights}
              renderPinPickerMap={renderPinPickerMap}
              newBoothFloor={newBoothFloor}
              newBoothPinCoords={newBoothPinCoords}
              newBoothLogoUrl={newBoothLogoUrl}
              newFileInputRef={newFileInputRef}
              handleNewBoothLogoUpload={handleNewBoothLogoUpload}
              handlePasteNewBoothLogo={handlePasteNewBoothLogo}
              setNewBoothLogoUrl={setNewBoothLogoUrl}
              newBoothInstagramUrl={newBoothInstagramUrl}
              setNewBoothInstagramUrl={setNewBoothInstagramUrl}
              newBoothTwitterUrl={newBoothTwitterUrl}
              setNewBoothTwitterUrl={setNewBoothTwitterUrl}
              newBoothWebsiteUrl={newBoothWebsiteUrl}
              setNewBoothWebsiteUrl={setNewBoothWebsiteUrl}
              setNewBoothHasStamp={setNewBoothHasStamp}
              newBoothHasStamp={newBoothHasStamp}
              isAddingNewBoothMenu={isAddingNewBoothMenu}
              newMenuName={newMenuName}
              setNewMenuName={setNewMenuName}
              newMenuPrice={newMenuPrice}
              setNewMenuPrice={setNewMenuPrice}
              newMenuDesc={newMenuDesc}
              setNewMenuDesc={setNewMenuDesc}
              newMenuAllergensText={newMenuAllergensText}
              setNewMenuAllergensText={setNewMenuAllergensText}
              handleAddNewBoothMenuItem={handleAddNewBoothMenuItem}
              newBoothMenuItems={newBoothMenuItems}
              handleToggleNewBoothMenuSoldOut={handleToggleNewBoothMenuSoldOut}
              handleDeleteNewBoothMenuItem={handleDeleteNewBoothMenuItem}
              onCloseAllBooths={onCloseAllBooths}
              isEditingVending={isEditingVending}
              setCongestion={setCongestion}
              setStatusMessage={setStatusMessage}
              setBoothSaveSuccess={setBoothSaveSuccess}
              editBoothCategory={editBoothCategory}
              setEditBoothCategory={setEditBoothCategory}
              setEditBoothOrg={setEditBoothOrg}
              editBoothName={editBoothName}
              setEditBoothName={setEditBoothName}
              editBoothOrg={editBoothOrg}
              editBoothLocation={editBoothLocation}
              setEditBoothLocation={setEditBoothLocation}
              setPinFloor={setPinFloor}
              setPinCoords={setPinCoords}
              onUpdateBooth={onUpdateBooth}
              congestion={congestion}
              statusMessage={statusMessage}
              descriptionText={descriptionText}
              setDescriptionText={setDescriptionText}
              highlightsText={highlightsText}
              setHighlightsText={setHighlightsText}
              pinFloor={pinFloor}
              pinCoords={pinCoords}
              logoUrl={logoUrl}
              logoIcon={logoIcon}
              fileInputRef={fileInputRef}
              handleLogoUpload={handleLogoUpload}
              handlePasteLogo={handlePasteLogo}
              setLogoUrl={setLogoUrl}
              instagramUrl={instagramUrl}
              setInstagramUrl={setInstagramUrl}
              twitterUrl={twitterUrl}
              setTwitterUrl={setTwitterUrl}
              websiteUrl={websiteUrl}
              setWebsiteUrl={setWebsiteUrl}
              hasStamp={hasStamp}
              setHasStamp={setHasStamp}
              setIsAddingMenu={setIsAddingMenu}
              isAddingMenu={isAddingMenu}
              handleAddNewMenuItem={handleAddNewMenuItem}
              menuItems={menuItems}
              editingMenuId={editingMenuId}
              setEditingMenuId={setEditingMenuId}
              setEditMenuName={setEditMenuName}
              setEditMenuPrice={setEditMenuPrice}
              setEditMenuDesc={setEditMenuDesc}
              setEditMenuAllergens={setEditMenuAllergens}
              handleToggleSoldOut={handleToggleSoldOut}
              handleDeleteMenuItem={handleDeleteMenuItem}
              editMenuName={editMenuName}
              editMenuPrice={editMenuPrice}
              editMenuDesc={editMenuDesc}
              editMenuAllergens={editMenuAllergens}
              formatPriceWithYen={formatPriceWithYen}
              setMenuItems={setMenuItems}
              confirmingDeleteBooth={confirmingDeleteBooth}
              handleDeleteCurrentBooth={handleDeleteCurrentBooth}
              setConfirmingDeleteBooth={setConfirmingDeleteBooth}
              handleSaveBooth={handleSaveBooth}
            />
          )}

          {/* ================= TAB: STAGE MANAGEMENT & OPERATIONS DASHBOARD ================= */}
          {activeTab === 'schedule' &&
            (currentUser.role === 'admin' || currentUser.role === 'stage_staff') &&
            <ScheduleTab
              settings={settings}
              currentUser={currentUser}
              onUpdateSettings={onUpdateSettings}
              stageSaveSuccess={stageSaveSuccess}
              setIsCreatingStageEvent={setIsCreatingStageEvent}
              setStageOpsDayFilter={setStageOpsDayFilter}
              stageOpsDayFilter={stageOpsDayFilter}
              showEmoji={showEmoji}
              setStageOpsVenueFilter={setStageOpsVenueFilter}
              stageOpsVenueFilter={stageOpsVenueFilter}
              gymOperationMode={gymOperationMode}
              setGymOperationMode={setGymOperationMode}
              hallOperationMode={hallOperationMode}
              setHallOperationMode={setHallOperationMode}
              setStageSaveSuccess={setStageSaveSuccess}
              isCreatingStageEvent={isCreatingStageEvent}
              handleCreateStageEvent={handleCreateStageEvent}
              newStageTitle={newStageTitle}
              setNewStageTitle={setNewStageTitle}
              newStagePerformer={newStagePerformer}
              setNewStagePerformer={setNewStagePerformer}
              newStageDay={newStageDay}
              setNewStageDay={setNewStageDay}
              newStageId={newStageId}
              setNewStageId={setNewStageId}
              setNewStageLocation={setNewStageLocation}
              newStageStartTime={newStageStartTime}
              setNewStageStartTime={setNewStageStartTime}
              newStageEndTime={newStageEndTime}
              setNewStageEndTime={setNewStageEndTime}
              newStageCategory={newStageCategory}
              setNewStageCategory={setNewStageCategory}
              newStageDesc={newStageDesc}
              setNewStageDesc={setNewStageDesc}
              newStageHighlights={newStageHighlights}
              setNewStageHighlights={setNewStageHighlights}
              newStageInstagram={newStageInstagram}
              setNewStageInstagram={setNewStageInstagram}
              newStageTwitter={newStageTwitter}
              setNewStageTwitter={setNewStageTwitter}
              newStageStatusMessage={newStageStatusMessage}
              setNewStageStatusMessage={setNewStageStatusMessage}
              timeline={timeline}
              normalizeStageVenue={normalizeStageVenue}
              editingStageId={editingStageId}
              setEditingStageId={setEditingStageId}
              handleStartEditStageDetail={handleStartEditStageDetail}
              confirmingDeleteStageId={confirmingDeleteStageId}
              onDeleteStageEvent={onDeleteStageEvent}
              setConfirmingDeleteStageId={setConfirmingDeleteStageId}
              editStageTitle={editStageTitle}
              setEditStageTitle={setEditStageTitle}
              editStagePerformer={editStagePerformer}
              setEditStagePerformer={setEditStagePerformer}
              editStageDay={editStageDay}
              setEditStageDay={setEditStageDay}
              editStageVenueId={editStageVenueId}
              setEditStageVenueId={setEditStageVenueId}
              editStageStartTime={editStageStartTime}
              setEditStageStartTime={setEditStageStartTime}
              editStageEndTime={editStageEndTime}
              setEditStageEndTime={setEditStageEndTime}
              editStageCategory={editStageCategory}
              setEditStageCategory={setEditStageCategory}
              editStageDesc={editStageDesc}
              setEditStageDesc={setEditStageDesc}
              editStageHighlights={editStageHighlights}
              setEditStageHighlights={setEditStageHighlights}
              editStageInstagram={editStageInstagram}
              setEditStageInstagram={setEditStageInstagram}
              editStageTwitter={editStageTwitter}
              setEditStageTwitter={setEditStageTwitter}
              handleSaveStageDetail={handleSaveStageDetail}
              handleQuickStartStage={handleQuickStartStage}
              handleQuickEndStage={handleQuickEndStage}
              handleQuickAdjustDelay={handleQuickAdjustDelay}
              onUpdateStageEvent={onUpdateStageEvent}
              stageMessageDrafts={stageMessageDrafts}
              setStageMessageDrafts={setStageMessageDrafts}
              commitStageMessage={commitStageMessage}
            />}

          {/* ================= TAB: BULLETIN POST & MANAGEMENT ================= */}
          {activeTab === 'bulletin' && (
            <BulletinTab
              bulletinSuccess={bulletinSuccess}
              handleSubmitBulletin={handleSubmitBulletin}
              currentBulletinAuthorName={currentBulletinAuthorName}
              setBulletinTag={setBulletinTag}
              bulletinTag={bulletinTag}
              bulletinContent={bulletinContent}
              setBulletinContent={setBulletinContent}
              currentUser={currentUser}
              bulletinPosts={bulletinPosts}
              canDeletePost={canDeletePost}
              onDeleteBulletinPost={onDeleteBulletinPost}
              confirmingDeletePostId={confirmingDeletePostId}
              setConfirmingDeletePostId={setConfirmingDeletePostId}
            />
          )}

          {/* ================= TAB: STAMP RALLY ================= */}
          {activeTab === 'stamp' && currentUser.role === 'admin' && (
            <StampTab
              stampSaveSuccess={stampSaveSuccess}
              statPrizesRemaining={statPrizesRemaining}
              statPrizeAlertThreshold={statPrizeAlertThreshold}
              showEmoji={showEmoji}
              handleAdjustPrizesRemaining={handleAdjustPrizesRemaining}
              setStatPrizesRemaining={setStatPrizesRemaining}
              parseNonNegativeInt={parseNonNegativeInt}
              handleUpdateDirectPrizesRemaining={handleUpdateDirectPrizesRemaining}
              statTotalPrizes={statTotalPrizes}
              setStatTotalPrizes={setStatTotalPrizes}
              handleUpdateTotalPrizes={handleUpdateTotalPrizes}
              setStatPrizeAlertThreshold={setStatPrizeAlertThreshold}
              handleUpdatePrizeAlertThreshold={handleUpdatePrizeAlertThreshold}
              statParticipants={statParticipants}
              statCompletions={statCompletions}
              stampSpots={stampSpots}
              setIsCreatingStampSpot={setIsCreatingStampSpot}
              isCreatingStampSpot={isCreatingStampSpot}
              handleCreateStampSpot={handleCreateStampSpot}
              newSpotTitle={newSpotTitle}
              setNewSpotTitle={setNewSpotTitle}
              newSpotLocation={newSpotLocation}
              setNewSpotLocation={setNewSpotLocation}
              newSpotHint={newSpotHint}
              setNewSpotHint={setNewSpotHint}
              newSpotCode={newSpotCode}
              setNewSpotCode={setNewSpotCode}
              onReorderStampSpots={onReorderStampSpots}
              onUpdateStampSpot={onUpdateStampSpot}
              confirmingDeleteSpotId={confirmingDeleteSpotId}
              handleDeleteStampSpot={handleDeleteStampSpot}
              setConfirmingDeleteSpotId={setConfirmingDeleteSpotId}
            />
          )}

          {/* ================= TAB: GLOBAL SETTINGS & MODULE VISIBILITY ================= */}
          {activeTab === 'settings' && currentUser.role === 'admin' && (
            <div className="space-y-4 text-xs">
              {settingsSuccess && (
                <div className="p-3 bg-emerald-50 rounded-xl font-black text-emerald-800 flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{settingsSuccess}</span>
                </div>
              )}
          
              {/* サブタブ切替バー */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-200/80">
                {SETTINGS_SUB_TABS.map((sub) => {
                  const isActive = settingsSubTab === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setSettingsSubTab(sub.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-black whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                        isActive
                          ? 'bg-theme text-white shadow-xs'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                      }`}
                    >
                      {sub.label}
                    </button>
                  );
                })}
              </div>
          
              {/* ---------- SUB TAB 1: 基本・公開 ---------- */}
              {settingsSubTab === 'basic' && (
                <BasicSettingsTab
              settings={settings}
              showEmoji={showEmoji}
              onUpdateSettings={onUpdateSettings}
              siteLogoUrl={siteLogoUrl}
              siteLogoText={siteLogoText}
              setSiteLogoText={setSiteLogoText}
              siteLogoInputRef={siteLogoInputRef}
              setSiteLogoUrl={setSiteLogoUrl}
              themeColor={themeColor}
              setThemeColor={setThemeColor}
              setShowDecorativeEmojis={setShowDecorativeEmojis}
              showDecorativeEmojis={showDecorativeEmojis}
              siteTitle={siteTitle}
              setSiteTitle={setSiteTitle}
              editionNumber={editionNumber}
              setEditionNumber={setEditionNumber}
              subTitle={subTitle}
              setSubTitle={setSubTitle}
              academicYear={academicYear}
              setAcademicYear={setAcademicYear}
              openHoursDay1={openHoursDay1}
              setOpenHoursDay1={setOpenHoursDay1}
              openHoursDay2={openHoursDay2}
              setOpenHoursDay2={setOpenHoursDay2}
              gymCustomName={gymCustomName}
              setGymCustomName={setGymCustomName}
              hallCustomName={hallCustomName}
              setHallCustomName={setHallCustomName}
              gymOperationMode={gymOperationMode}
              setGymOperationMode={setGymOperationMode}
              hallOperationMode={hallOperationMode}
              setHallOperationMode={setHallOperationMode}
              footerTitle={footerTitle}
              setFooterTitle={setFooterTitle}
              footerSubtitle={footerSubtitle}
              setFooterSubtitle={setFooterSubtitle}
              votingFormUrl={votingFormUrl}
              setVotingFormUrl={setVotingFormUrl}
              votingButtonLabel={votingButtonLabel}
              setVotingButtonLabel={setVotingButtonLabel}
              countdownsList={countdownsList}
              activeCountdownId={activeCountdownId}
              setActiveCountdownId={setActiveCountdownId}
              setCountdownsList={setCountdownsList}
              setSettingsSuccess={setSettingsSuccess}
            />
              )}
          
              {/* ---------- SUB TAB 2: 挨拶・ルール ---------- */}
              {settingsSubTab === 'guide' && (
                <GuideSettingsTab
              showEmoji={showEmoji}
              setEditableGuide={setEditableGuide}
              editableGuide={editableGuide}
              settingsSuccess={settingsSuccess}
              onUpdateSettings={onUpdateSettings}
              setSettingsSuccess={setSettingsSuccess}
              isAddingGreeting={isAddingGreeting}
              editingGreetingId={editingGreetingId}
              setIsAddingGreeting={setIsAddingGreeting}
              setEditingGreetingId={setEditingGreetingId}
              setNewGreetingTitle={setNewGreetingTitle}
              setNewGreetingRole={setNewGreetingRole}
              setNewGreetingName={setNewGreetingName}
              setNewGreetingIcon={setNewGreetingIcon}
              setNewGreetingMessage={setNewGreetingMessage}
              setConfirmingDeleteGreetingId={setConfirmingDeleteGreetingId}
              greetingFormRef={greetingFormRef}
              newGreetingMessage={newGreetingMessage}
              settings={settings}
              newGreetingTitle={newGreetingTitle}
              newGreetingRole={newGreetingRole}
              newGreetingName={newGreetingName}
              newGreetingIcon={newGreetingIcon}
              confirmingDeleteGreetingId={confirmingDeleteGreetingId}
            />
              )}
          
              {/* ---------- SUB TAB 3: 豆知識 ---------- */}
              {settingsSubTab === 'trivia' && (
                <div className="space-y-4">
                  {onSaveTriviaCard && onDeleteTriviaCard && onReorderTriviaCards ? (
                    <div className="p-4 bg-slate-50 rounded-2xl space-y-3">
                      <TriviaConsoleSection
                        cards={triviaCards || []}
                        onSaveCard={onSaveTriviaCard}
                        onDeleteCard={onDeleteTriviaCard}
                        onReorderCards={onReorderTriviaCards}
                      />
                    </div>
                  ) : (
                    <div className="p-4 bg-slate-50 rounded-2xl text-slate-500 font-bold text-center">
                      豆知識の管理機能がまだ接続されていません
                    </div>
                  )}
                </div>
              )}
          
              {/* ---------- SUB TAB 4: よくある質問 ---------- */}
              {settingsSubTab === 'faq' && (
                <div className="space-y-4">
                  {onSaveFaqItem && onDeleteFaqItem && onReorderFaqItems ? (
                    <div className="p-4 bg-slate-50 rounded-2xl space-y-3">
                      <FaqManagerPanel
                        items={faqItems}
                        onSave={onSaveFaqItem}
                        onDelete={onDeleteFaqItem}
                        onReorder={onReorderFaqItems}
                      />
                    </div>
                  ) : (
                    <div className="p-4 bg-slate-50 rounded-2xl text-slate-500 font-bold text-center">
                      FAQ管理機能（App.tsx からの受け渡し）がまだ接続されていません
                    </div>
                  )}
                </div>
              )}
          
              {/* ---------- SUB TAB 5: ユーザー管理 ---------- */}
              {settingsSubTab === 'users' && (
                <div className="space-y-4">
                  <div className="p-4 bg-slate-50 rounded-2xl space-y-3">
                    <StaffUserConsoleSection
                      currentUserId={(currentUser as any)?.userId}
                      booths={booths}
                      timeline={timeline}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
          {/* ================= TAB: MODERATION ================= */}
          {activeTab === 'moderation' && currentUser.role === 'admin' && (
            <ModerationTab
              moderationSuccess={moderationSuccess}
              settings={settings}
              booths={booths}
              timeline={timeline}
              showEmoji={showEmoji}
              onToggleBanAuthor={onToggleBanAuthor}
              setModerationSuccess={setModerationSuccess}
            />
          )}

          {/* ================= TAB: LOST ITEMS ================= */}
          {activeTab === 'lost_item' && currentUser.role === 'admin' && (
            <LostItemTab
              lostSuccess={lostSuccess}
              handleRegisterLostItem={handleRegisterLostItem}
              lostTitle={lostTitle}
              setLostTitle={setLostTitle}
              lostCategory={lostCategory}
              setLostCategory={setLostCategory}
              showEmoji={showEmoji}
              lostLocation={lostLocation}
              setLostLocation={setLostLocation}
              lostTime={lostTime}
              setLostTime={setLostTime}
              lostStorage={lostStorage}
              setLostStorage={setLostStorage}
              lostItems={lostItems}
              onUpdateLostItemStatus={onUpdateLostItemStatus}
            />
          )}

          {/* ================= TAB: EMERGENCY ANNOUNCEMENT ================= */}
          {activeTab === 'emergency' && currentUser.role === 'admin' && (
            <EmergencyTab
              annFormRef={annFormRef}
              handleSubmitEmergency={handleSubmitEmergency}
              editingAnnId={editingAnnId}
              annSuccess={annSuccess}
              annTitle={annTitle}
              setAnnTitle={setAnnTitle}
              annContent={annContent}
              setAnnContent={setAnnContent}
              annUrgency={annUrgency}
              setAnnUrgency={setAnnUrgency}
              showEmoji={showEmoji}
              annCategory={annCategory}
              setAnnCategory={setAnnCategory}
              resetAnnouncementForm={resetAnnouncementForm}
              announcements={announcements}
              onUpdateAnnouncement={onUpdateAnnouncement}
              handleStartEditAnnouncement={handleStartEditAnnouncement}
              onDeleteAnnouncement={onDeleteAnnouncement}
            />
          )}
        </div>
      </div>
    </div>
  );
};
