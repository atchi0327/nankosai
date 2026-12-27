import { FESTIVAL_OFFICIAL_GUIDE } from '../data/initialData';
import { CampusFloorBlueprint, resolveAutoPinFromLocation } from './CampusFloorBlueprint';
import React, { useState, useEffect, useRef } from 'react';
import {
  Booth,
  CongestionLevel,
  UserSession,
  LostItem,
  LostItemCategory,
  LostItemStatus,
  BulletinPost,
  MenuItem,
  Announcement,
  TimelineEvent,
  StageStatus,
  StampSpot,
  StampRallyStats,
  BoothCategory,
  FestivalSettings,
  TriviaCard,
  checkIsBanned,
  isCongestionHidden
} from '../types';
import {
  X,
  Sliders,
  PackageSearch,
  MessageSquare,
  Megaphone,
  CheckCircle2,
  Plus,
  Trash2,
  Upload,
  Lock,
  Store,
  ShieldCheck,
  Clock,
  MapPin,
  Utensils,
  Image as ImageIcon,
  Calendar,
  Award,
  Radio,
  Check,
  Globe,
  Settings,
  ArrowUp,
  ArrowDown,
  Ban,
  ToggleLeft,
  ToggleRight,
  Edit3,
  Play,
  Square,
  Link2,
  MessageSquareQuote,
  GraduationCap,
  User,
  Users,
  Building2,
  Leaf,
  Sparkles,
  Music,
  Info
} from 'lucide-react';
import { decorEmoji } from '../utils/themeColors';
import { TriviaConsoleSection } from './TriviaConsoleSection';
import { StaffUserConsoleSection } from './StaffUserConsoleSection';
import { FaqItem } from '../types';
import { FaqManagerPanel } from './console/FaqManagerPanel';

export type StaffConsoleTab =
  | 'booth'
  | 'schedule'
  | 'lost_item'
  | 'bulletin'
  | 'emergency'
  | 'stamp'
  | 'settings'
  | 'moderation';

interface StaffConsoleModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: StaffConsoleTab;
  initialSelectedBoothId?: string;
  initialSelectedStageEventId?: string;
  isDirectBoothEdit?: boolean;
  currentUser: UserSession | null;
  onOpenLogin: () => void;
  booths: Booth[];
  onUpdateBooth: (
    boothId: string,
    updates: {
      name?: string;
      organization?: string;
      locationName?: string;
      category?: BoothCategory;
      congestion?: CongestionLevel;
      statusMessage?: string;
      description?: string;
      menuOrHighlights?: string[];
      menuItems?: MenuItem[];
      logoUrl?: string;
      logoIcon?: string;
      hasStamp?: boolean;
      floor?: number;
      mapCoordinates?: { x: number; y: number };
      sns?: {
        instagram?: string;
        twitter?: string;
        website?: string;
      };
    }
  ) => void;
  onCloseAllBooths?: () => void;
  onAddNewBooth?: (newBooth: Booth) => void;
  onDeleteBooth?: (boothId: string) => void;
  timeline?: TimelineEvent[];
  onUpdateStageEvent?: (eventId: string, updates: Partial<TimelineEvent>) => void;
  onAddNewStageEvent?: (newEvent: TimelineEvent) => void;
  onDeleteStageEvent?: (eventId: string) => void;
  stampSpots?: StampSpot[];
  stampStats?: StampRallyStats;
  onAddNewStampSpot?: (newSpot: StampSpot) => void;
  onDeleteStampSpot?: (spotId: string) => void;
  onUpdateStampSpot?: (spotId: string, updates: Partial<StampSpot>) => void;
  onReorderStampSpots?: (fromIndex: number, toIndex: number) => void;
  onUpdateStampStats?: (stats: Partial<StampRallyStats>) => void;
  lostItems: LostItem[];
  onAddLostItem: (item: Omit<LostItem, 'id' | 'registeredAt'>) => void;
  onUpdateLostItemStatus: (itemId: string, status: LostItemStatus) => void;
  bulletinPosts: BulletinPost[];
  onAddBulletinPost: (
    newPost: Omit<BulletinPost, 'id' | 'timestamp' | 'likes' | 'likedByMe'>
  ) => void;
  onDeleteBulletinPost?: (postId: string) => void;
  announcements?: Announcement[];
  onAddAnnouncement: (
    newAnnData: Omit<Announcement, 'id' | 'timestamp' | 'read'>
  ) => void;
  onDeleteAnnouncement?: (id: string) => void;
  onUpdateAnnouncement?: (
    id: string,
    updates: {
      title: string;
      content: string;
      urgency: 'normal' | 'important' | 'emergency';
      category: 'safety' | 'schedule_change' | 'lost_item' | 'general';
    }
  ) => void | Promise<void>;
  settings?: FestivalSettings;
  onUpdateSettings?: (updated: Partial<FestivalSettings>) => void;
  onToggleBanAuthor?: (authorName: string) => void;
  triviaCards?: TriviaCard[];
  onSaveTriviaCard?: (card: TriviaCard) => Promise<void>;
  onDeleteTriviaCard?: (id: string) => Promise<void>;
  onReorderTriviaCards?: (reordered: TriviaCard[]) => Promise<void>;
  faqItems?: FaqItem[];
  onSaveFaqItem?: (item: FaqItem) => Promise<void>;
  onDeleteFaqItem?: (id: string) => Promise<void>;
  onReorderFaqItems?: (reordered: FaqItem[]) => Promise<void>;
}

const normalizeHexColor = (raw?: string): string => {
  const presets: Record<string, string> = {
    coral: '#FF6B6B',
    indigo: '#4F46E5',
    emerald: '#059669',
    amber: '#D97706',
    rose: '#E11D48'
  };
  if (!raw) return '#1E293B';
  return presets[raw] || raw;
};

const LEGACY_GREETING_ICON_MAP: Record<string, string> = {
  '👨‍🏫': 'graduation',
  '🧑‍🎓': 'users',
  '🎓': 'graduation',
  '🎤': 'music',
  '🎪': 'sparkles'
};

const GREETING_ICON_OPTIONS = [
  { value: 'auto', label: '自動判別（見出し・役職から選択）' },
  { value: 'users', label: '部署・委員会・係（グループ）' },
  { value: 'building', label: '総務・統括・本部' },
  { value: 'leaf', label: '環境・美化・衛生' },
  { value: 'sparkles', label: '全校企画・装飾・アート' },
  { value: 'shield', label: '広報・接待・警備' },
  { value: 'music', label: 'ステージ・音楽・企画' },
  { value: 'megaphone', label: '放送・広報・告知' },
  { value: 'info', label: '注意事項・案内' },
  { value: 'graduation', label: '校長・先生・教職員' },
  { value: 'user', label: '個人・実行委員長' },
  { value: 'message', label: 'メッセージ（標準）' },
  { value: 'none', label: 'アイコンなし（文字のみ）' }
] as const;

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
      const nextTab: StaffConsoleTab =
        initialTab ||
        (initialSelectedBoothId
          ? 'booth'
          : initialSelectedStageEventId
          ? 'schedule'
          : 'booth');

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
            <div className="space-y-4">
              {boothSaveSuccess && (
                <div className="p-3 bg-emerald-50 rounded-xl text-xs font-black text-emerald-800 flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{boothSaveSuccess}</span>
                </div>
              )}

              {/* Booth Selector */}
              <div className="p-3.5 bg-slate-50 rounded-2xl space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-black text-slate-700 flex items-center gap-1.5 whitespace-nowrap">
                    <Store className="w-4 h-4 text-theme shrink-0" />
                    <span>対象ブース・施設</span>
                  </label>
                  {currentUser.role === 'admin' && !isDirectBoothEdit && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsCreatingBooth((p) => !p);
                        setIsAddingNewBoothMenu(false);
                        resetMenuDraft();
                      }}
                      className="px-2.5 py-1 bg-slate-900 text-white hover:bg-slate-800 rounded-lg text-xs font-bold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5 shrink-0" />
                      <span>新規ブース・自販機追加</span>
                    </button>
                  )}
                </div>

                {currentUser.role === 'admin' ? (
                  <select
                    value={currentBooth?.id || ''}
                    onChange={(e) => setSelectedBoothId(e.target.value)}
                    className="w-full p-2.5 bg-white rounded-xl text-xs sm:text-sm font-bold text-slate-800 shadow-2xs"
                  >
                    {booths.map((b) => {
                      const meta = [b.organization, b.locationName].filter(Boolean).join(' / ');
                      return (
                        <option key={b.id} value={b.id}>
                          {b.name}{meta ? `（${meta}）` : ''}
                        </option>
                      );
                    })}
                  </select>
                ) : (
                  <div className="px-3 py-2 bg-white rounded-xl text-xs sm:text-sm font-black text-slate-900 shadow-2xs">
                    {currentBooth?.organization ? `[${currentBooth.organization}] ` : ''}
                    {currentBooth?.name}
                    {currentBooth?.locationName ? ` (${currentBooth.locationName})` : ''}
                  </div>
                )}

                {currentBooth && (
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-2 border-t border-slate-200/70 text-xs">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-slate-600 font-bold text-[11px] whitespace-nowrap">
                        掲示板投稿ステータス:
                      </span>
                      {currentBoothBan ? (
                        <span className="text-[11px] font-black px-2.5 py-0.5 rounded-md bg-red-100 text-red-800 inline-flex items-center gap-1 whitespace-nowrap">
                          <Ban className="w-3 h-3 shrink-0" />
                          <span>
                            {currentBoothBan.bannedUntil === null
                              ? '無期限の制限中（投稿不可）'
                              : '一時制限中（投稿不可）'}
                          </span>
                        </span>
                      ) : (
                        <span className="text-[11px] font-black px-2.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 inline-flex items-center gap-1 whitespace-nowrap">
                          <Check className="w-3 h-3 shrink-0" />
                          <span>正常（投稿可能）</span>
                        </span>
                      )}
                    </div>

                    {currentUser.role === 'admin' && onToggleBanAuthor && (
                      <button
                        type="button"
                        onClick={() =>
                          onToggleBanAuthor(currentBoothBan ? currentBoothBan.key : currentBooth.id)
                        }
                        className="self-start sm:self-auto text-[11px] font-extrabold text-purple-700 hover:underline whitespace-nowrap cursor-pointer"
                      >
                        {currentBoothBan ? '制限を解除する' : 'この団体に投稿制限をかける'}
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* New Booth Form for Admin */}
              {isCreatingBooth && currentUser.role === 'admin' && (
                <form
                  onSubmit={handleCreateBooth}
                  className="p-4 sm:p-5 bg-amber-50/70 border border-amber-200/80 rounded-2xl space-y-4 animate-in fade-in"
                >
                  <div className="font-black text-xs sm:text-sm text-amber-900 flex items-center gap-1.5">
                    <Plus className="w-4 h-4" />
                    <span>新規出展団体（ブース）・施設 登録</span>
                  </div>

                  {/* 企画ジャンル */}
                  <div className="space-y-1">
                    <label className="text-xs font-black text-slate-700">
                      企画ジャンル（パンフレット表記）
                    </label>
                    <select
                      value={newBoothCategory}
                      onChange={(e) => {
                        const nextCat = e.target.value as BoothCategory;
                        setNewBoothCategory(nextCat);
                        if (isCongestionHidden({ category: nextCat } as Booth)) {
                          setNewBoothOrg('');
                          if (newBoothStatusMessage === 'オープンしました！ぜひお越しください！') {
                            setNewBoothStatusMessage('');
                          }
                        }
                      }}
                      className="w-full p-2.5 bg-white rounded-xl text-xs sm:text-sm font-bold text-slate-800 focus:ring-2 focus:ring-theme focus:outline-hidden"
                    >
                      <option value="屋台">{decorEmoji('🍳', showEmoji)}屋台</option>
                      <option value="クラブ">{decorEmoji('🎨', showEmoji)}クラブ</option>
                      <option value="有志団体">{decorEmoji('✨', showEmoji)}有志団体</option>
                      <option value="飲食店">{decorEmoji('☕', showEmoji)}飲食店</option>
                      <option value="縁日">{decorEmoji('🎯', showEmoji)}縁日</option>
                      <option value="お化け屋敷">{decorEmoji('👻', showEmoji)}お化け屋敷</option>
                      <option value="アトラクション">{decorEmoji('🎪', showEmoji)}アトラクション</option>
                      <option value="カジノ">{decorEmoji('♠️', showEmoji)}カジノ</option>
                      <option value="脱出ゲーム">{decorEmoji('🧪', showEmoji)}脱出ゲーム</option>
                      <option value="施設">{decorEmoji('🏢', showEmoji)}施設</option>
                    </select>
                  </div>

                  {/* ブース名・団体名・配置場所 */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className={isCreatingVending ? 'sm:col-span-2' : ''}>
                      <label className="text-xs font-black text-slate-700">
                        {isCreatingVending ? '名称（必須）' : 'ブース名（必須）'}
                      </label>
                      <input
                        required
                        placeholder={
                          isCreatingVending
                            ? '例: 本館1F 自動販売機（飲料） / 公衆電話'
                            : '例: 戦慄の廃校舎〜呪われた理科室〜'
                        }
                        value={newBoothName}
                        onChange={(e) => setNewBoothName(e.target.value)}
                        className="w-full p-2.5 bg-white rounded-xl text-xs sm:text-sm font-bold mt-1 focus:ring-2 focus:ring-theme focus:outline-hidden"
                      />
                    </div>
                    {!isCreatingVending && (
                      <div>
                        <label className="text-xs font-black text-slate-700">
                          団体名（クラス・部活・有志名・必須）
                        </label>
                        <input
                          required
                          placeholder="例: 3年C組"
                          value={newBoothOrg}
                          onChange={(e) => setNewBoothOrg(e.target.value)}
                          className="w-full p-2.5 bg-white rounded-xl text-xs sm:text-sm font-bold mt-1 focus:ring-2 focus:ring-theme focus:outline-hidden"
                        />
                      </div>
                    )}
                    <div className="sm:col-span-2">
                      <label className="text-xs font-black text-slate-700">
                        配置場所（例: 本館 2F 201教室）
                      </label>
                      <input
                        placeholder="例: 本館 2F 201教室"
                        value={newBoothLocation}
                        onChange={(e) => {
                          const val = e.target.value;
                          setNewBoothLocation(val);
                          const resolved = resolveAutoPinFromLocation(val);
                          if (resolved) {
                            setNewBoothFloor(resolved.floor);
                            setNewBoothPinCoords(resolved.coords);
                          }
                        }}
                        className="w-full p-2.5 bg-white rounded-xl text-xs sm:text-sm font-bold mt-1 focus:ring-2 focus:ring-theme focus:outline-hidden"
                      />
                    </div>
                  </div>

                  {/* 初期混雑状況 */}
                  {isCreatingVending ? (
                    <div className="p-2.5 bg-white/80 rounded-xl text-[11px] font-bold text-slate-600">
                      施設（自動販売機・公衆電話など）のため、団体名・混雑状況は自動で非表示になります。
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <label className="text-xs font-black text-slate-700">混雑状況（初期値）</label>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-xs font-bold">
                        {[
                          { id: 'vacant', emoji: '🟢', dot: 'bg-emerald-500', label: '空いている', color: 'text-emerald-800 bg-emerald-50' },
                          { id: 'moderate', emoji: '🟡', dot: 'bg-amber-400', label: 'やや混雑', color: 'text-amber-900 bg-amber-50' },
                          { id: 'crowded', emoji: '🟠', dot: 'bg-orange-500', label: '混雑中', color: 'text-orange-900 bg-orange-50' },
                          { id: 'very_crowded', emoji: '🔴', dot: 'bg-rose-500', label: '大行列', color: 'text-rose-900 bg-rose-50' },
                          { id: 'sold_out', emoji: '🟣', dot: 'bg-purple-500', label: '完売 / 終了', color: 'text-purple-900 bg-purple-50' }
                        ].map((level) => (
                          <button
                            key={level.id}
                            type="button"
                            onClick={() => setNewBoothCongestion(level.id as CongestionLevel)}
                            className={`p-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${level.color} ${
                              newBoothCongestion === level.id
                                ? 'ring-2 ring-slate-800 font-black shadow-xs'
                                : 'opacity-70 hover:opacity-100'
                            }`}
                          >
                            {showEmoji ? (
                              <span>{level.emoji}</span>
                            ) : (
                              <span className={`w-2 h-2 rounded-full ${level.dot}`} />
                            )}
                            <span>{level.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 来場者へのお知らせ・案内メモ */}
                  <div>
                    <label className="text-xs font-black text-slate-700">
                      {isCreatingVending
                        ? '案内メモ（任意・決済方法や利用条件など）'
                        : '来場者へのお知らせ・状況一言（任意）'}
                    </label>
                    <input
                      type="text"
                      value={newBoothStatusMessage}
                      onChange={(e) => setNewBoothStatusMessage(e.target.value)}
                      placeholder={
                        isCreatingVending
                          ? '例: 現金・交通系IC対応 / 硬貨・テレホンカード可'
                          : '例: オープンしました！ぜひお越しください！'
                      }
                      className="w-full p-2.5 bg-white rounded-xl text-xs sm:text-sm font-bold mt-1 focus:ring-2 focus:ring-theme focus:outline-hidden"
                    />
                  </div>

                  {/* 企画紹介・説明文 */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-slate-700">
                      {isCreatingVending ? '施設紹介・説明文' : '企画紹介・説明文'}
                    </label>
                    <textarea
                      rows={2}
                      value={newBoothDesc}
                      onChange={(e) => setNewBoothDesc(e.target.value)}
                      placeholder="例: ご希望の文字を葉書に筆で書いて無料でお渡しします。ぜひ1F書道教室にお越しください！"
                      className="w-full px-3 py-2 bg-white rounded-xl text-xs sm:text-sm font-bold text-slate-800 focus:ring-2 focus:ring-theme focus:outline-hidden"
                    />
                  </div>

                  {/* サービス内容・特徴タグ */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-slate-700">
                      サービス内容・特徴タグ（カンマ「,」区切りで複数入力）
                    </label>
                    <input
                      value={newBoothHighlights}
                      onChange={(e) => setNewBoothHighlights(e.target.value)}
                      placeholder="例: Meta Quest 3使用, ランキング表示, 自作ゲーム体験"
                      className="w-full px-3 py-2 bg-white rounded-xl text-xs sm:text-sm font-bold text-slate-800 focus:ring-2 focus:ring-theme focus:outline-hidden"
                    />
                  </div>

                  {renderPinPickerMap(
                    newBoothFloor,
                    setNewBoothFloor,
                    newBoothPinCoords,
                    setNewBoothPinCoords,
                    newBoothLocation
                  )}

                  {/* ブースロゴ・写真画像の設定 */}
                  <div className="p-3.5 bg-white/80 rounded-2xl space-y-2">
                    <label className="text-xs font-black text-slate-700 flex items-center gap-1.5">
                      <ImageIcon className="w-4 h-4 text-theme" />
                      <span>ブースロゴ・写真画像の設定</span>
                    </label>
                    <div className="flex items-center gap-3">
                      <div className="w-32 h-16 rounded-2xl bg-slate-50 flex items-center justify-center overflow-hidden shrink-0 shadow-2xs">
                        {newBoothLogoUrl ? (
                          <img src={newBoothLogoUrl} alt="Logo" className="w-full h-full object-contain" />
                        ) : (
                          <span className="text-2xl">{isCreatingVending ? '🏢' : '🎪'}</span>
                        )}
                      </div>
                      <div className="space-y-1.5 text-xs">
                        <input
                          type="file"
                          ref={newFileInputRef}
                          accept="image/*"
                          onChange={handleNewBoothLogoUpload}
                          className="hidden"
                        />
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => newFileInputRef.current?.click()}
                            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl font-bold text-slate-700 flex items-center gap-1.5 shadow-2xs cursor-pointer"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>画像を選択</span>
                          </button>
                          <button
                            type="button"
                            onClick={handlePasteNewBoothLogo}
                            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer"
                          >
                            <span>{decorEmoji('📋', showEmoji)}画像を貼り付け</span>
                          </button>
                        </div>
                        {newBoothLogoUrl && (
                          <button
                            type="button"
                            onClick={() => setNewBoothLogoUrl(undefined)}
                            className="text-[11px] text-red-600 font-bold hover:underline cursor-pointer block"
                          >
                            画像を削除
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* SNS・その他URL設定 */}
                  <div className="p-3.5 bg-white/80 rounded-2xl space-y-2.5">
                    <label className="text-xs font-black text-slate-700 block">
                      公式SNS・外部リンク（設定すると一覧・詳細にアイコンが表示されます）
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="text-[11px] font-bold text-pink-700 block mb-1">
                          Instagram URL
                        </label>
                        <input
                          type="url"
                          value={newBoothInstagramUrl}
                          onChange={(e) => setNewBoothInstagramUrl(e.target.value)}
                          placeholder="https://www.instagram.com/..."
                          className="w-full px-3 py-2 bg-slate-50 rounded-xl text-xs font-bold text-slate-800"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700 block mb-1">
                          X (旧Twitter) URL
                        </label>
                        <input
                          type="url"
                          value={newBoothTwitterUrl}
                          onChange={(e) => setNewBoothTwitterUrl(e.target.value)}
                          placeholder="https://x.com/..."
                          className="w-full px-3 py-2 bg-slate-50 rounded-xl text-xs font-bold text-slate-800"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1 mb-1">
                          <Link2 className="w-3.5 h-3.5 text-slate-500" />
                          <span>その他URL（公式Web・オンライン注文・予約サイトなど）</span>
                        </label>
                        <input
                          type="url"
                          value={newBoothWebsiteUrl}
                          onChange={(e) => setNewBoothWebsiteUrl(e.target.value)}
                          placeholder="https://example.com"
                          className="w-full px-3 py-2 bg-slate-50 rounded-xl text-xs font-bold text-slate-800"
                        />
                      </div>
                    </div>
                  </div>

                  {/* スタンプラリー対象施設の設定 */}
                  <div className="p-3.5 bg-white/80 rounded-2xl">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-black text-amber-900 flex items-center gap-1.5">
                        <Award className="w-4 h-4 text-amber-600" />
                        <span>スタンプラリー対象施設の設定</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setNewBoothHasStamp((prev) => !prev)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                          newBoothHasStamp
                            ? 'bg-amber-600 text-white shadow-xs'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {newBoothHasStamp ? (
                          <>
                            <ToggleRight className="w-4 h-4" />
                            <span>対象施設 ON</span>
                          </>
                        ) : (
                          <>
                            <ToggleLeft className="w-4 h-4" />
                            <span>対象外 OFF</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* メニュー・商品一覧 */}
                  <div className="space-y-2 p-3.5 bg-white/80 rounded-2xl">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-black text-slate-700 flex items-center gap-1.5">
                        <Utensils className="w-4 h-4 text-theme" />
                        <span>メニュー・商品一覧（完売設定）</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setIsAddingNewBoothMenu((p) => !p);
                          resetMenuDraft();
                        }}
                        className="px-2.5 py-1 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>メニュー追加</span>
                      </button>
                    </div>

                    {isAddingNewBoothMenu && (
                      <div className="p-3.5 bg-slate-50 rounded-xl space-y-2 text-xs animate-in fade-in">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div>
                            <label className="text-[11px] font-bold text-slate-600">商品名</label>
                            <input
                              placeholder="例: 特製たこ焼き 6個入"
                              value={newMenuName}
                              onChange={(e) => setNewMenuName(e.target.value)}
                              className="w-full p-2 bg-white rounded-lg font-bold mt-0.5"
                            />
                          </div>
                          <div>
                            <label className="text-[11px] font-bold text-slate-600">
                              価格（数字のみで自動¥付与・空欄は¥0）
                            </label>
                            <input
                              placeholder="例: 400"
                              value={newMenuPrice}
                              onChange={(e) => setNewMenuPrice(e.target.value)}
                              className="w-full p-2 bg-white rounded-lg font-bold mt-0.5"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-600">紹介文</label>
                          <input
                            placeholder="例: 焼きたて熱々！特製ソースたっぷり"
                            value={newMenuDesc}
                            onChange={(e) => setNewMenuDesc(e.target.value)}
                            className="w-full p-2 bg-white rounded-lg font-medium mt-0.5"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-600">
                            アレルギー表示（カンマ「,」区切り）
                          </label>
                          <input
                            placeholder="例: 卵, 乳, 小麦（未入力の場合は なし）"
                            value={newMenuAllergensText}
                            onChange={(e) => setNewMenuAllergensText(e.target.value)}
                            className="w-full p-2 bg-white rounded-lg font-bold mt-0.5"
                          />
                        </div>
                        <div className="flex justify-end gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setIsAddingNewBoothMenu(false);
                              resetMenuDraft();
                            }}
                            className="px-3 py-1.5 bg-slate-200 text-slate-600 rounded-lg font-bold cursor-pointer"
                          >
                            キャンセル
                          </button>
                          <button
                            type="button"
                            onClick={handleAddNewBoothMenuItem}
                            className="px-4 py-1.5 bg-theme text-white rounded-lg font-bold cursor-pointer"
                          >
                            追加
                          </button>
                        </div>
                      </div>
                    )}

                    {newBoothMenuItems.length === 0 ? (
                      <p className="text-xs text-slate-400 font-medium py-1">
                        登録されたメニューはありません。
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {newBoothMenuItems.map((item) => (
                          <div
                            key={item.id}
                            className="p-3 bg-slate-50 rounded-xl flex items-center justify-between gap-2 text-xs"
                          >
                            <div className="min-w-0">
                              <span
                                className={`font-black ${
                                  item.isSoldOut ? 'line-through text-slate-400' : 'text-slate-800'
                                }`}
                              >
                                {item.name}
                              </span>
                              <span className="ml-2 font-mono text-slate-500 font-bold">
                                {item.price}
                              </span>
                              {item.description && (
                                <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-1">
                                  {item.description}
                                </p>
                              )}
                              {item.allergens && item.allergens.length > 0 && (
                                <p className="text-[10px] text-amber-700 font-bold mt-0.5">
                                  アレルギー: {item.allergens.join(', ')}
                                </p>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleToggleNewBoothMenuSoldOut(item.id)}
                                className={`px-2.5 py-1 rounded-lg font-black text-xs cursor-pointer transition-colors ${
                                  item.isSoldOut
                                    ? 'bg-red-600 text-white'
                                    : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                                }`}
                              >
                                {item.isSoldOut ? '完売中 (解除)' : '完売にする'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteNewBoothMenuItem(item.id)}
                                className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setIsCreatingBooth(false);
                        setIsAddingNewBoothMenu(false);
                        resetMenuDraft();
                      }}
                      className="px-3.5 py-2 bg-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
                    >
                      キャンセル
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-black rounded-xl shadow-xs cursor-pointer"
                    >
                      {isCreatingVending ? '施設を登録' : 'ブースを登録'}
                    </button>
                  </div>
                </form>
              )}

              {/* Admin Bulk Close All Booths */}
              {currentUser?.role === 'admin' && onCloseAllBooths && (
                <div className="p-3.5 bg-purple-50 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-black text-purple-900">全体公開終了・一括ステータス変更</p>
                    <p className="text-[11px] font-bold text-purple-700">
                      全団体のステータスを「完売 / 終了」に一括変更します（施設は対象外）
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm('全団体のステータスを一括で「完売 / 終了」に変更しますか？（施設は除外されます）')) {
                        onCloseAllBooths();
                        if (!isEditingVending) {
                          setCongestion('sold_out');
                          setStatusMessage('');
                        }
                        setBoothSaveSuccess('全団体を一括で「完売 / 終了」に更新しました（施設は除外）');
                        setTimeout(() => setBoothSaveSuccess(''), 3000);
                      }
                    }}
                    className="px-3.5 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-black shadow-xs transition-all active:scale-95 shrink-0 cursor-pointer"
                  >
                    {decorEmoji('🟣', showEmoji)}全団体を一括で終了にする
                  </button>
                </div>
              )}

              {/* Edit Booth Basic Info */}
              <div id="staff-booth-editor" className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-black text-slate-700">
                    企画ジャンル（パンフレット表記）
                  </label>
                  <select
                    value={editBoothCategory}
                    onChange={(e) => {
                      const nextCat = e.target.value as BoothCategory;
                      setEditBoothCategory(nextCat);
                      if (isCongestionHidden({ category: nextCat } as Booth)) {
                        setEditBoothOrg('');
                      }
                    }}
                    className="w-full p-2.5 bg-slate-100/80 rounded-xl text-xs sm:text-sm font-bold text-slate-800 focus:bg-white focus:ring-2 focus:ring-theme focus:outline-hidden"
                  >
                    <option value="屋台">{decorEmoji('🍳', showEmoji)}屋台</option>
                    <option value="クラブ">{decorEmoji('🎨', showEmoji)}クラブ</option>
                    <option value="有志団体">{decorEmoji('✨', showEmoji)}有志団体</option>
                    <option value="飲食店">{decorEmoji('☕', showEmoji)}飲食店</option>
                    <option value="縁日">{decorEmoji('🎯', showEmoji)}縁日</option>
                    <option value="お化け屋敷">{decorEmoji('👻', showEmoji)}お化け屋敷</option>
                    <option value="アトラクション">{decorEmoji('🎪', showEmoji)}アトラクション</option>
                    <option value="カジノ">{decorEmoji('♠️', showEmoji)}カジノ</option>
                    <option value="脱出ゲーム">{decorEmoji('🧪', showEmoji)}脱出ゲーム</option>
                    <option value="施設">{decorEmoji('🏢', showEmoji)}施設</option>
                  </select>
                </div>

                <div className={isEditingVending ? 'sm:col-span-2' : ''}>
                  <label className="text-xs font-black text-slate-700">
                    {isEditingVending ? '名称' : 'ブース名'}
                  </label>
                  <input
                    type="text"
                    value={editBoothName}
                    onChange={(e) => setEditBoothName(e.target.value)}
                    placeholder={
                      isEditingVending
                        ? '例: 本館1F 自動販売機（飲料） / 公衆電話'
                        : '例: 戦慄の廃校舎〜呪われた理科室〜'
                    }
                    className="w-full p-2.5 bg-slate-100/80 rounded-xl text-xs sm:text-sm font-bold mt-1 focus:bg-white focus:ring-2 focus:ring-theme focus:outline-hidden"
                  />
                </div>
                {!isEditingVending && (
                  <div>
                    <label className="text-xs font-black text-slate-700">
                      団体名（クラス・部活・有志名）
                    </label>
                    <input
                      type="text"
                      value={editBoothOrg}
                      onChange={(e) => setEditBoothOrg(e.target.value)}
                      placeholder="例: 3年C組"
                      className="w-full p-2.5 bg-slate-100/80 rounded-xl text-xs sm:text-sm font-bold mt-1 focus:bg-white focus:ring-2 focus:ring-theme focus:outline-hidden"
                    />
                  </div>
                )}
                <div className="sm:col-span-2">
                  <label className="text-xs font-black text-slate-700">
                    配置場所（例: 本館 2F 201教室）
                  </label>
                  <input
                    type="text"
                    value={editBoothLocation}
                    onChange={(e) => {
                      const val = e.target.value;
                      setEditBoothLocation(val);
                      const resolved = resolveAutoPinFromLocation(val);
                      if (resolved) {
                        setPinFloor(resolved.floor);
                        setPinCoords(resolved.coords);
                      }
                    }}
                    placeholder="例: 本館 2F 201教室"
                    className="w-full p-2.5 bg-slate-100/80 rounded-xl text-xs sm:text-sm font-bold mt-1 focus:bg-white focus:ring-2 focus:ring-theme focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Congestion Level Selector */}
              {isEditingVending ? (
                <div className="p-2.5 bg-slate-100/80 rounded-xl text-[11px] font-bold text-slate-600">
                  施設（自動販売機・公衆電話など）のため、団体名・混雑状況は自動で非表示になります。
                </div>
              ) : (
                <div className="space-y-1.5">
                  <label className="text-xs font-black text-slate-700">混雑状況（リアルタイム反映）</label>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-xs font-bold">
                    {[
                      { id: 'vacant', emoji: '🟢', dot: 'bg-emerald-500', label: '空いている', color: 'text-emerald-800 bg-emerald-50' },
                      { id: 'moderate', emoji: '🟡', dot: 'bg-amber-400', label: 'やや混雑', color: 'text-amber-900 bg-amber-50' },
                      { id: 'crowded', emoji: '🟠', dot: 'bg-orange-500', label: '混雑中', color: 'text-orange-900 bg-orange-50' },
                      { id: 'very_crowded', emoji: '🔴', dot: 'bg-rose-500', label: '大行列', color: 'text-rose-900 bg-rose-50' },
                      { id: 'sold_out', emoji: '🟣', dot: 'bg-purple-500', label: '完売 / 終了', color: 'text-purple-900 bg-purple-50' }
                    ].map((level) => (
                      <button
                        key={level.id}
                        type="button"
                        onClick={() => {
                          if (!currentBooth) return;
                          const nextCongestion = level.id as CongestionLevel;
                          setCongestion(nextCongestion);
                          onUpdateBooth(currentBooth.id, { congestion: nextCongestion });
                          setBoothSaveSuccess(`混雑状況を「${level.label}」に即時反映しました`);
                          setTimeout(() => setBoothSaveSuccess(''), 2000);
                        }}
                        className={`p-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${level.color} ${
                          congestion === level.id ? 'ring-2 ring-slate-800 font-black shadow-xs' : 'opacity-70 hover:opacity-100'
                        }`}
                      >
                        {showEmoji ? (
                          <span>{level.emoji}</span>
                        ) : (
                          <span className={`w-2 h-2 rounded-full ${level.dot}`} />
                        )}
                        <span>{level.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Status Message */}
              <div>
                <label className="text-xs font-black text-slate-700">
                  {isEditingVending
                    ? '案内メモ（任意・決済方法や利用条件など）'
                    : '来場者へのお知らせ・状況一言（任意）'}
                </label>
                <input
                  type="text"
                  value={statusMessage}
                  onChange={(e) => setStatusMessage(e.target.value)}
                  placeholder={
                    isEditingVending
                      ? '例: 現金・交通系IC対応 / 硬貨・テレホンカード可'
                      : '例: 只今焼き立てをご提供中！残りわずかです'
                  }
                  className="w-full p-2.5 bg-slate-100/80 rounded-xl text-xs sm:text-sm font-bold mt-1 focus:bg-white focus:ring-2 focus:ring-theme focus:outline-hidden"
                />
              </div>

              {/* Booth Description */}
              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-700">
                  {isEditingVending ? '施設紹介・説明文' : '企画紹介・説明文'}
                </label>
                <textarea
                  rows={2}
                  value={descriptionText}
                  onChange={(e) => setDescriptionText(e.target.value)}
                  placeholder="例: ご希望の文字を葉書に筆で書いて無料でお渡しします。ぜひ1F書道教室にお越しください！"
                  className="w-full px-3 py-2 bg-slate-100/80 rounded-xl text-xs sm:text-sm font-bold text-slate-800 focus:ring-2 focus:ring-theme focus:outline-hidden"
                />
              </div>

              {/* Service / Feature Tags */}
              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-700">
                  サービス内容・特徴タグ（カンマ「,」区切りで複数入力）
                </label>
                <input
                  value={highlightsText}
                  onChange={(e) => setHighlightsText(e.target.value)}
                  placeholder="例: Meta Quest 3使用, ランキング表示, 自作ゲーム体験"
                  className="w-full px-3 py-2 bg-slate-100/80 rounded-xl text-xs sm:text-sm font-bold text-slate-800 focus:ring-2 focus:ring-theme focus:outline-hidden"
                />
                <p className="text-[11px] text-slate-500 font-medium">
                  ※詳細画面にタグバッジとして表示されます（下の「{isEditingVending ? '施設情報を保存・反映' : 'ブース情報を保存・反映'}」で反映）
                </p>
              </div>

              {/* Map Pin Location Picker */}
              {renderPinPickerMap(
                pinFloor,
                setPinFloor,
                pinCoords,
                setPinCoords,
                editBoothLocation || currentBooth?.locationName
              )}

              {/* Custom Logo Image Upload */}
              <div className="p-3.5 bg-slate-50 rounded-2xl space-y-2">
                <label className="text-xs font-black text-slate-700 flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-theme" />
                  <span>ブースロゴ・写真画像の設定</span>
                </label>
                <div className="flex items-center gap-3">
                  <div className="w-32 h-16 rounded-2xl bg-white flex items-center justify-center overflow-hidden shrink-0 shadow-2xs">
                    {logoUrl ? (
                      <img src={logoUrl} alt="Logo" className="w-full h-full object-contain" />
                    ) : (
                      <span className="text-2xl">{isEditingVending ? '🏢' : (logoIcon || '🎪')}</span>
                    )}
                  </div>
                  <div className="space-y-1.5 text-xs">
                    <input
                      type="file"
                      ref={fileInputRef}
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3 py-1.5 bg-white hover:bg-slate-100 rounded-xl font-bold text-slate-700 flex items-center gap-1.5 shadow-2xs cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>画像を選択</span>
                      </button>
                      <button
                        type="button"
                        onClick={handlePasteLogo}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>{decorEmoji('📋', showEmoji)}画像を貼り付け</span>
                      </button>
                    </div>
                    {logoUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setLogoUrl(undefined);
                          if (currentBooth) {
                            onUpdateBooth(currentBooth.id, { logoUrl: '' });
                          }
                        }}
                        className="text-[11px] text-red-600 font-bold hover:underline cursor-pointer block"
                      >
                        画像を削除
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* SNS Links Settings */}
              <div className="p-3.5 bg-slate-50 rounded-2xl space-y-2.5">
                <label className="text-xs font-black text-slate-700 block">
                  公式SNS・外部リンク（設定すると一覧・詳細にアイコンが表示されます）
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[11px] font-bold text-pink-700 block mb-1">
                      Instagram URL
                    </label>
                    <input
                      type="url"
                      value={instagramUrl}
                      onChange={(e) => setInstagramUrl(e.target.value)}
                      placeholder="https://www.instagram.com/..."
                      className="w-full px-3 py-2 bg-white rounded-xl text-xs font-bold text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">
                      X (旧Twitter) URL
                    </label>
                    <input
                      type="url"
                      value={twitterUrl}
                      onChange={(e) => setTwitterUrl(e.target.value)}
                      placeholder="https://x.com/..."
                      className="w-full px-3 py-2 bg-white rounded-xl text-xs font-bold text-slate-800"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1 mb-1">
                      <Link2 className="w-3.5 h-3.5 text-slate-500" />
                      <span>その他URL（公式Web・オンライン注文・予約サイトなど）</span>
                    </label>
                    <input
                      type="url"
                      value={websiteUrl}
                      onChange={(e) => setWebsiteUrl(e.target.value)}
                      placeholder="https://example.com"
                      className="w-full px-3 py-2 bg-white rounded-xl text-xs font-bold text-slate-800"
                    />
                  </div>
                </div>
              </div>

              {/* Stamp Rally Target Setting */}
              <div className="p-3.5 bg-amber-50/70 rounded-2xl">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-black text-amber-900 flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-amber-600" />
                    <span>スタンプラリー対象施設の設定</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const nextHasStamp = !hasStamp;
                      setHasStamp(nextHasStamp);
                      if (currentBooth) {
                        onUpdateBooth(currentBooth.id, {
                          hasStamp: nextHasStamp
                        });
                        setBoothSaveSuccess(
                          nextHasStamp
                            ? 'スタンプラリー対象施設に設定しました'
                            : 'スタンプラリー対象から解除しました'
                        );
                        setTimeout(() => setBoothSaveSuccess(''), 2000);
                      }
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                      hasStamp
                        ? 'bg-amber-600 text-white shadow-xs'
                        : 'bg-white text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {hasStamp ? (
                      <>
                        <ToggleRight className="w-4 h-4" />
                        <span>対象施設 ON</span>
                      </>
                    ) : (
                      <>
                        <ToggleLeft className="w-4 h-4" />
                        <span>対象外 OFF</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Menu Items & Sold Out Management */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black text-slate-700 flex items-center gap-1.5">
                    <Utensils className="w-4 h-4 text-theme" />
                    <span>メニュー・商品一覧（完売設定）</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddingMenu((p) => !p);
                      resetMenuDraft();
                    }}
                    className="px-2.5 py-1 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>メニュー追加</span>
                  </button>
                </div>

                {isAddingMenu && (
                  <form onSubmit={handleAddNewMenuItem} className="p-3.5 bg-slate-50 rounded-xl space-y-2 text-xs animate-in fade-in">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="text-[11px] font-bold text-slate-600">商品名</label>
                        <input
                          required
                          placeholder="例: 特製たこ焼き 6個入"
                          value={newMenuName}
                          onChange={(e) => setNewMenuName(e.target.value)}
                          className="w-full p-2 bg-white rounded-lg font-bold mt-0.5"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-600">価格（数字のみで自動¥付与・空欄は¥0）</label>
                        <input
                          placeholder="例: 400"
                          value={newMenuPrice}
                          onChange={(e) => setNewMenuPrice(e.target.value)}
                          className="w-full p-2 bg-white rounded-lg font-bold mt-0.5"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-600">紹介文</label>
                      <input
                        placeholder="例: 焼きたて熱々！特製ソースたっぷり"
                        value={newMenuDesc}
                        onChange={(e) => setNewMenuDesc(e.target.value)}
                        className="w-full p-2 bg-white rounded-lg font-medium mt-0.5"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-600">アレルギー表示（カンマ「,」区切り）</label>
                      <input
                        placeholder="例: 卵, 乳, 小麦（未入力の場合は なし）"
                        value={newMenuAllergensText}
                        onChange={(e) => setNewMenuAllergensText(e.target.value)}
                        className="w-full p-2 bg-white rounded-lg font-bold mt-0.5"
                      />
                    </div>
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setIsAddingMenu(false);
                          resetMenuDraft();
                        }}
                        className="px-3 py-1.5 bg-slate-200 text-slate-600 rounded-lg font-bold cursor-pointer"
                      >
                        キャンセル
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 bg-theme text-white rounded-lg font-bold cursor-pointer"
                      >
                        追加
                      </button>
                    </div>
                  </form>
                )}

                {menuItems.length === 0 ? (
                  <p className="text-xs text-slate-400 font-medium py-2">登録されたメニューはありません。</p>
                ) : (
                  <div className="space-y-2">
                    {menuItems.map((item) => {
                      const isEditing = editingMenuId === item.id;
                      return (
                        <div
                          key={item.id}
                          className="p-3 bg-slate-50 rounded-xl space-y-2 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <span className={`font-black ${item.isSoldOut ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                                {item.name}
                              </span>
                              <span className="ml-2 font-mono text-slate-500 font-bold">{item.price}</span>
                              {item.description && (
                                <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-1">{item.description}</p>
                              )}
                              {item.allergens && item.allergens.length > 0 && (
                                <p className="text-[10px] text-amber-700 font-bold mt-0.5">
                                  アレルギー: {item.allergens.join(', ')}
                                </p>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  if (isEditing) {
                                    setEditingMenuId(null);
                                  } else {
                                    setEditingMenuId(item.id);
                                    setEditMenuName(item.name);
                                    setEditMenuPrice(item.price);
                                    setEditMenuDesc(item.description || '');
                                    setEditMenuAllergens((item.allergens || []).join(', '));
                                  }
                                }}
                                className="px-2.5 py-1 rounded-lg font-bold text-xs bg-white text-slate-700 hover:bg-slate-100 cursor-pointer"
                              >
                                {isEditing ? '閉じる' : '編集'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleSoldOut(item.id)}
                                className={`px-2.5 py-1 rounded-lg font-black text-xs cursor-pointer transition-colors ${
                                  item.isSoldOut
                                    ? 'bg-red-600 text-white'
                                    : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                                }`}
                              >
                                {item.isSoldOut ? '完売中 (解除)' : '完売にする'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteMenuItem(item.id)}
                                className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {isEditing && (
                            <div className="pt-2 space-y-2 bg-white p-2.5 rounded-lg">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <div>
                                  <label className="text-[11px] font-bold text-slate-600">商品名</label>
                                  <input
                                    value={editMenuName}
                                    onChange={(e) => setEditMenuName(e.target.value)}
                                    className="w-full p-1.5 bg-slate-50 rounded-lg font-bold mt-0.5"
                                  />
                                </div>
                                <div>
                                  <label className="text-[11px] font-bold text-slate-600">価格</label>
                                  <input
                                    value={editMenuPrice}
                                    onChange={(e) => setEditMenuPrice(e.target.value)}
                                    className="w-full p-1.5 bg-slate-50 rounded-lg font-bold mt-0.5"
                                  />
                                </div>
                              </div>
                              <div>
                                <label className="text-[11px] font-bold text-slate-600">紹介文</label>
                                <input
                                  value={editMenuDesc}
                                  onChange={(e) => setEditMenuDesc(e.target.value)}
                                  placeholder="例: 焼きたて熱々！特製ソースたっぷり"
                                  className="w-full p-1.5 bg-slate-50 rounded-lg font-medium mt-0.5"
                                />
                              </div>
                              <div>
                                <label className="text-[11px] font-bold text-slate-600">
                                  アレルギー表示（カンマ「,」区切り）
                                </label>
                                <input
                                  value={editMenuAllergens}
                                  onChange={(e) => setEditMenuAllergens(e.target.value)}
                                  placeholder="例: 卵, 乳, 小麦（ない場合は なし）"
                                  className="w-full p-1.5 bg-slate-50 rounded-lg font-bold mt-0.5"
                                />
                              </div>
                              <div className="flex justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setEditingMenuId(null)}
                                  className="px-2.5 py-1 bg-slate-200 text-slate-700 rounded-lg font-bold cursor-pointer"
                                >
                                  キャンセル
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (!currentBooth) return;
                                    const parsedAllergens = editMenuAllergens
                                      .split(/[,、]/)
                                      .map((s) => s.trim())
                                      .filter(Boolean);
                                    const updated = menuItems.map((m) =>
                                      m.id === item.id
                                        ? {
                                            ...m,
                                            name: editMenuName.trim() || m.name,
                                            price: formatPriceWithYen(editMenuPrice),
                                            description: editMenuDesc.trim() || undefined,
                                            allergens: parsedAllergens.length > 0 ? parsedAllergens : ['なし']
                                          }
                                        : m
                                    );
                                    setMenuItems(updated);
                                    onUpdateBooth(currentBooth.id, { menuItems: updated });
                                    setEditingMenuId(null);
                                  }}
                                  className="px-3 py-1 bg-theme hover:bg-theme-dark text-white rounded-lg font-black cursor-pointer"
                                >
                                  メニューを保存
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-3">
                {currentUser.role === 'admin' ? (
                  confirmingDeleteBooth ? (
                    <div className="flex items-center gap-1.5 bg-red-50 rounded-xl p-1.5 animate-in fade-in">
                      <span className="text-xs font-bold text-red-700">本当に削除しますか？</span>
                      <button
                        type="button"
                        onClick={handleDeleteCurrentBooth}
                        className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-xs font-black rounded-lg cursor-pointer"
                      >
                        削除実行
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmingDeleteBooth(false)}
                        className="px-2.5 py-1 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-lg cursor-pointer"
                      >
                        キャンセル
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmingDeleteBooth(true)}
                      className="px-3 py-2 text-red-600 hover:bg-red-50 text-xs font-bold rounded-xl flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>{isEditingVending ? '施設を削除' : 'ブースを削除'}</span>
                    </button>
                  )
                ) : <div />}

                <button
                  type="button"
                  onClick={handleSaveBooth}
                  className="px-6 py-2.5 bg-theme hover:bg-theme-dark text-white text-xs sm:text-sm font-black rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer"
                >
                  {isEditingVending ? '施設情報を保存・反映' : 'ブース情報を保存・反映'}
                </button>
              </div>
            </div>
          )}

          {/* ================= TAB: STAGE MANAGEMENT & OPERATIONS DASHBOARD ================= */}
          {activeTab === 'schedule' &&
            (currentUser.role === 'admin' || currentUser.role === 'stage_staff') &&
            (() => {
              const parseScheduleDate = (v?: string) => {
                if (!v) return null;
                const m = v.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
                if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
                const d = new Date(v);
                return isNaN(d.getTime()) ? null : d;
              };
              const formatScheduleDate = (d: Date) => {
                const w = ['日', '月', '火', '水', '木', '金', '土'];
                return `${d.getMonth() + 1}/${d.getDate()} ${w[d.getDay()]}`;
              };
              const cdList =
                settings?.countdowns && settings.countdowns.length > 0
                  ? settings.countdowns
                  : settings?.countdownTargetDate
                  ? [{ id: 'default-cd', targetTime: settings.countdownTargetDate }]
                  : [];
              const activeCd =
                cdList.find((c) => c.id === settings?.activeCountdownId) || cdList[0];
              const cdDate = parseScheduleDate(activeCd?.targetTime);
              const scheduleDay1 = parseScheduleDate(settings?.scheduleDay1Date) || cdDate;
              const scheduleDay2 =
                parseScheduleDate(settings?.scheduleDay2Date) ||
                (scheduleDay1
                  ? new Date(
                      scheduleDay1.getFullYear(),
                      scheduleDay1.getMonth(),
                      scheduleDay1.getDate() + 1
                    )
                  : null);

              return (
                <div className="space-y-4">
                  {currentUser.role === 'admin' && onUpdateSettings && (
                    <div className="p-3.5 bg-slate-50 rounded-2xl space-y-2.5">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs font-black text-slate-800">
                          ステージスケジュール開催日設定（未設定時はカウントダウン日に自動連動）
                        </span>
                        {(settings?.scheduleDay1Date || settings?.scheduleDay2Date) && (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateSettings({
                                scheduleDay1Date: '',
                                scheduleDay2Date: ''
                              })
                            }
                            className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                          >
                            カウントダウン日に戻す
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            1日目の日付
                          </label>
                          <input
                            type="date"
                            value={settings?.scheduleDay1Date || ''}
                            onChange={(e) =>
                              onUpdateSettings({
                                scheduleDay1Date: e.target.value
                              })
                            }
                            className="w-full px-3 py-2 rounded-xl bg-white text-xs font-bold text-slate-800 shadow-2xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            2日目の日付（空欄なら1日目の翌日）
                          </label>
                          <input
                            type="date"
                            value={settings?.scheduleDay2Date || ''}
                            onChange={(e) =>
                              onUpdateSettings({
                                scheduleDay2Date: e.target.value
                              })
                            }
                            className="w-full px-3 py-2 rounded-xl bg-white text-xs font-bold text-slate-800 shadow-2xs"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {stageSaveSuccess && (
                    <div className="p-3 bg-emerald-50 rounded-xl text-xs font-black text-emerald-800 flex items-center gap-2 animate-in fade-in">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{stageSaveSuccess}</span>
                    </div>
                  )}

                  <div className="p-4 bg-slate-900 text-white rounded-2xl space-y-3 shadow-md">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-xl bg-red-500/20 text-red-400 flex items-center justify-center font-black">
                          <Radio className="w-4 h-4 animate-pulse" />
                        </div>
                        <div>
                          <h3 className="font-black text-sm text-white">
                            ステージ発表・進行管理コンソール
                          </h3>
                          <p className="text-[11px] text-slate-300">
                            1団体目終了時に「終了」、2団体目開始時に「開始」を押すだけで遅延時間を自動算出します
                          </p>
                        </div>
                      </div>

                      {currentUser.role === 'admin' && (
                        <button
                          type="button"
                          onClick={() => setIsCreatingStageEvent((p) => !p)}
                          className="px-3 py-1.5 bg-theme hover:bg-theme-dark text-white rounded-xl text-xs font-black flex items-center gap-1 cursor-pointer self-start sm:self-auto transition-all shadow-xs"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>新規公演を追加</span>
                        </button>
                      )}
                    </div>

                    {currentUser.role === 'admin' && (
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs">
                        <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-xl">
                          <button
                            type="button"
                            onClick={() => setStageOpsDayFilter(1)}
                            className={`px-3 py-1.5 rounded-lg font-black transition-all cursor-pointer ${
                              stageOpsDayFilter === 1
                                ? 'bg-theme text-white shadow-xs'
                                : 'text-slate-300 hover:text-white'
                            }`}
                          >
                            Day 1{scheduleDay1 ? ` (${formatScheduleDate(scheduleDay1)})` : ''}
                          </button>
                          <button
                            type="button"
                            onClick={() => setStageOpsDayFilter(2)}
                            className={`px-3 py-1.5 rounded-lg font-black transition-all cursor-pointer ${
                              stageOpsDayFilter === 2
                                ? 'bg-theme text-white shadow-xs'
                                : 'text-slate-300 hover:text-white'
                            }`}
                          >
                            Day 2{scheduleDay2 ? ` (${formatScheduleDate(scheduleDay2)})` : ''}
                          </button>
                        </div>

                        <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-xl overflow-x-auto">
                          {(
                            [
                              { id: 'all', label: '全会場' },
                              {
                                id: 'gym1',
                                label: `${decorEmoji('🏟️', showEmoji)}${settings?.gymCustomName || '第1体育館'}`
                              },
                              {
                                id: 'hall',
                                label: `${decorEmoji('🎤', showEmoji)}${
                                  settings?.hallCustomName || '1Fホール（ストリートパフォーマンス）'
                                }`
                              }
                            ] as const
                          ).map((v) => (
                            <button
                              key={v.id}
                              type="button"
                              onClick={() => setStageOpsVenueFilter(v.id)}
                              className={`px-2.5 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap cursor-pointer ${
                                stageOpsVenueFilter === v.id
                                  ? 'bg-white text-slate-900 font-black shadow-xs'
                                  : 'text-slate-300 hover:text-white'
                              }`}
                            >
                              {v.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {currentUser.role === 'admin' && (
                    <div className="space-y-2.5">
                      {[
                        {
                          id: 'gym1' as const,
                          icon: '🏟️',
                          name: settings?.gymCustomName || '第1体育館',
                          mode: gymOperationMode,
                          setMode: setGymOperationMode,
                          settingKey: 'gymOperationMode' as const,
                          defaultNote: 'ステージ係員による手動操作、または定刻自動進行に切替可能'
                        },
                        {
                          id: 'hall' as const,
                          icon: '🎤',
                          name: settings?.hallCustomName || '1Fホール（ストリートパフォーマンス）',
                          mode: hallOperationMode,
                          setMode: setHallOperationMode,
                          settingKey: 'hallOperationMode' as const,
                          defaultNote: '定刻スケジュール進行または手動操作・一時停止に切替可能'
                        }
                      ]
                        .filter((v) => stageOpsVenueFilter === 'all' || stageOpsVenueFilter === v.id)
                        .map((venue) => (
                          <div key={venue.id} className="p-3.5 bg-amber-50/80 rounded-2xl space-y-2">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                {showEmoji && <span className="text-lg">{venue.icon}</span>}
                                <div>
                                  <div className="text-xs font-black text-amber-950 flex items-center gap-2 flex-wrap">
                                    <span>{venue.name} 進行ステータス</span>
                                    <span
                                      className={`text-[10px] px-2 py-0.5 rounded-md font-black ${
                                        venue.mode === 'auto_schedule'
                                          ? 'bg-teal-600 text-white'
                                          : venue.mode === 'manual'
                                          ? 'bg-blue-600 text-white'
                                          : 'bg-red-600 text-white animate-pulse'
                                      }`}
                                    >
                                      {venue.mode === 'auto_schedule'
                                        ? `${decorEmoji('⏱️', showEmoji)}定刻自動進行中`
                                        : venue.mode === 'manual'
                                        ? `${decorEmoji('🖐️', showEmoji)}手動操作モード`
                                        : `${decorEmoji('⚠️', showEmoji)}一時停止中`}
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-amber-900 font-medium mt-0.5">
                                    {venue.mode === 'auto_schedule'
                                      ? venue.defaultNote
                                      : venue.mode === 'manual'
                                      ? '各公演の「開始」「終了」ボタンによる手動制御中'
                                      : '不測の事態・天候等によりプログラムが一時停止されています'}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto">
                                <button
                                  type="button"
                                  onClick={() => {
                                    venue.setMode('auto_schedule');
                                    onUpdateSettings?.({ [venue.settingKey]: 'auto_schedule' });
                                    setStageSaveSuccess(
                                      `${venue.name}を「定刻自動進行モード」に設定しました`
                                    );
                                    setTimeout(() => setStageSaveSuccess(''), 2500);
                                  }}
                                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                    venue.mode === 'auto_schedule'
                                      ? 'bg-teal-700 text-white font-black shadow-xs'
                                      : 'bg-white/90 hover:bg-white text-slate-700'
                                  }`}
                                >
                                  {decorEmoji('⏱️', showEmoji)}定刻自動
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    venue.setMode('manual');
                                    onUpdateSettings?.({ [venue.settingKey]: 'manual' });
                                    setStageSaveSuccess(
                                      `${venue.name}を「手動操作モード」に設定しました`
                                    );
                                    setTimeout(() => setStageSaveSuccess(''), 2500);
                                  }}
                                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                    venue.mode === 'manual'
                                      ? 'bg-blue-700 text-white font-black shadow-xs'
                                      : 'bg-white/90 hover:bg-white text-slate-700'
                                  }`}
                                >
                                  {decorEmoji('🖐️', showEmoji)}手動操作
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    venue.setMode('paused');
                                    onUpdateSettings?.({ [venue.settingKey]: 'paused' });
                                    setStageSaveSuccess(`${venue.name}の進行を一時停止しました`);
                                    setTimeout(() => setStageSaveSuccess(''), 2500);
                                  }}
                                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                    venue.mode === 'paused'
                                      ? 'bg-red-600 text-white font-black shadow-xs animate-pulse'
                                      : 'bg-red-100 hover:bg-red-200 text-red-800'
                                  }`}
                                >
                                  {decorEmoji('⏸️', showEmoji)}一時停止
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}

                  {isCreatingStageEvent && currentUser.role === 'admin' && (
                    <form
                      onSubmit={handleCreateStageEvent}
                      className="p-4 bg-slate-50 rounded-2xl space-y-3 animate-in fade-in"
                    >
                      <div className="font-black text-xs sm:text-sm text-slate-900 flex items-center gap-1.5">
                        <Plus className="w-4 h-4 text-theme" />
                        <span>新規ステージ公演登録（詳細情報もまとめて設定可能）</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                        <div>
                          <label className="font-bold text-slate-700 text-[11px]">
                            演目・タイトル *
                          </label>
                          <input
                            required
                            placeholder="例: 吹奏楽部スペシャルステージ"
                            value={newStageTitle}
                            onChange={(e) => setNewStageTitle(e.target.value)}
                            className="w-full p-2.5 bg-white rounded-xl font-bold mt-0.5"
                          />
                        </div>

                        <div>
                          <label className="font-bold text-slate-700 text-[11px]">
                            出演団体名 *
                          </label>
                          <input
                            required
                            placeholder="例: 吹奏楽局 / 3年A組有志"
                            value={newStagePerformer}
                            onChange={(e) => setNewStagePerformer(e.target.value)}
                            className="w-full p-2.5 bg-white rounded-xl font-bold mt-0.5"
                          />
                        </div>

                        <div>
                          <label className="font-bold text-slate-700 text-[11px]">
                            日程・会場
                          </label>
                          <div className="grid grid-cols-2 gap-1.5 mt-0.5">
                            <select
                              value={newStageDay}
                              onChange={(e) => setNewStageDay(Number(e.target.value) as 1 | 2)}
                              className="p-2.5 bg-white rounded-xl font-bold"
                            >
                              <option value={1}>
                                1日目{scheduleDay1 ? ` (${formatScheduleDate(scheduleDay1)})` : ''}
                              </option>
                              <option value={2}>
                                2日目{scheduleDay2 ? ` (${formatScheduleDate(scheduleDay2)})` : ''}
                              </option>
                            </select>

                            <select
                              value={newStageId === 'hall' ? 'hall' : 'gym1'}
                              onChange={(e) => {
                                const id = e.target.value as 'gym1' | 'hall';
                                setNewStageId(id);
                                setNewStageLocation(
                                  id === 'gym1'
                                    ? settings?.gymCustomName || '第1体育館'
                                    : settings?.hallCustomName ||
                                        '1Fホール（ストリートパフォーマンス）'
                                );
                              }}
                              className="p-2.5 bg-white rounded-xl font-bold"
                            >
                              <option value="gym1">
                                {decorEmoji('🏟️', showEmoji)}
                                {settings?.gymCustomName || '第1体育館'}
                              </option>
                              <option value="hall">
                                {decorEmoji('🎤', showEmoji)}
                                {settings?.hallCustomName || '1Fホール（ストリートパフォーマンス）'}
                              </option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="font-bold text-slate-700 text-[11px]">
                            時間・ジャンル
                          </label>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <input
                              type="time"
                              value={newStageStartTime}
                              onChange={(e) => setNewStageStartTime(e.target.value)}
                              className="p-2.5 bg-white rounded-xl font-bold font-mono"
                            />
                            <span>〜</span>
                            <input
                              type="time"
                              value={newStageEndTime}
                              onChange={(e) => setNewStageEndTime(e.target.value)}
                              className="p-2.5 bg-white rounded-xl font-bold font-mono"
                            />
                            <select
                              value={newStageCategory}
                              onChange={(e) => setNewStageCategory(e.target.value)}
                              className="flex-1 p-2.5 bg-white rounded-xl font-bold"
                            >
                              <option value="バンド">バンド</option>
                              <option value="吹奏楽">吹奏楽</option>
                              <option value="合唱">合唱</option>
                              <option value="ダンス">ダンス</option>
                              <option value="演劇">演劇</option>
                              <option value="アート">アート</option>
                              <option value="その他">その他</option>
                            </select>
                          </div>
                        </div>

                        <div className="sm:col-span-2">
                          <label className="font-bold text-slate-700 text-[11px]">
                            公演紹介文（PRメッセージ・任意）
                          </label>
                          <textarea
                            rows={2}
                            placeholder="公演の見どころや来場者へのメッセージを入力"
                            value={newStageDesc}
                            onChange={(e) => setNewStageDesc(e.target.value)}
                            className="w-full p-2.5 bg-white rounded-xl font-medium mt-0.5"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="font-bold text-slate-700 text-[11px]">
                            演奏曲目・見どころタグ（カンマ「,」区切りで複数入力・任意）
                          </label>
                          <input
                            placeholder="例: 宝島, 学園天国, アンコールあり"
                            value={newStageHighlights}
                            onChange={(e) => setNewStageHighlights(e.target.value)}
                            className="w-full p-2.5 bg-white rounded-xl font-bold mt-0.5"
                          />
                        </div>

                        <div>
                          <label className="font-bold text-slate-700 text-[11px]">
                            Instagram URL（任意）
                          </label>
                          <input
                            type="url"
                            placeholder="https://instagram.com/..."
                            value={newStageInstagram}
                            onChange={(e) => setNewStageInstagram(e.target.value)}
                            className="w-full p-2.5 bg-white rounded-xl font-medium mt-0.5"
                          />
                        </div>

                        <div>
                          <label className="font-bold text-slate-700 text-[11px]">
                            X（旧Twitter）URL（任意）
                          </label>
                          <input
                            type="url"
                            placeholder="https://x.com/..."
                            value={newStageTwitter}
                            onChange={(e) => setNewStageTwitter(e.target.value)}
                            className="w-full p-2.5 bg-white rounded-xl font-medium mt-0.5"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="font-bold text-slate-700 text-[11px]">
                            初期アナウンス・案内メッセージ（任意）
                          </label>
                          <input
                            placeholder="例: 開演5分前までにご着席ください"
                            value={newStageStatusMessage}
                            onChange={(e) => setNewStageStatusMessage(e.target.value)}
                            className="w-full p-2.5 bg-white rounded-xl font-medium mt-0.5"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setIsCreatingStageEvent(false)}
                          className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-lg cursor-pointer"
                        >
                          キャンセル
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-1.5 bg-theme hover:bg-theme-dark text-white text-xs font-black rounded-lg cursor-pointer shadow-xs"
                        >
                          公演を登録
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="space-y-3">
                    {timeline
                      .filter((ev) => {
                        if (currentUser.role === 'stage_staff') {
                          if (currentUser.assignedStageEventId) {
                            return ev.id === currentUser.assignedStageEventId;
                          }
                          return ev.performer === currentUser.displayName;
                        }
                        const matchDay = ev.day === stageOpsDayFilter;
                        const matchVenue =
                          stageOpsVenueFilter === 'all'
                            ? true
                            : normalizeStageVenue(ev.stageId, ev.stageLocation, settings).id ===
                              stageOpsVenueFilter;
                        return matchDay && matchVenue;
                      })
                      .map((ev) => {
                        const isInProgress = ev.status === 'in_progress';
                        const isEnded = ev.status === 'ended';
                        const isPreparing = !isInProgress && !isEnded;

                        return (
                          <div
                            key={ev.id}
                            id={`staff-stage-card-${ev.id}`}
                            className={`p-3.5 sm:p-4 rounded-2xl transition-all space-y-3 ${
                              isInProgress
                                ? 'bg-rose-50/90 shadow-md ring-2 ring-rose-400'
                                : isEnded
                                ? 'bg-slate-50 opacity-75'
                                : 'bg-white shadow-xs hover:shadow-md'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="px-2.5 py-1 bg-slate-800 text-white font-mono font-black text-xs rounded-lg">
                                  {ev.startTime} - {ev.endTime}
                                </span>
                                <span className="px-2 py-0.5 bg-slate-100 text-slate-700 font-bold text-[11px] rounded-md">
                                  {ev.stageLocation}
                                </span>
                                {isInProgress && (
                                  <span className="px-2.5 py-0.5 bg-red-600 text-white text-xs font-black rounded-full flex items-center gap-1.5 animate-pulse">
                                    <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                                    <span>進行中 (NOW)</span>
                                  </span>
                                )}
                                {isEnded && (
                                  <span className="px-2 py-0.5 bg-slate-200 text-slate-700 text-xs font-bold rounded-md">
                                    {decorEmoji('⚪', showEmoji)}終了
                                  </span>
                                )}
                                {isPreparing && (
                                  <span className="px-2 py-0.5 bg-theme-soft text-theme text-xs font-bold rounded-md">
                                    {decorEmoji('⏳', showEmoji)}準備中
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-1.5">
                                {(ev.delayMinutes || 0) > 0 ? (
                                  <span className="px-2.5 py-0.5 bg-amber-500 text-white font-black text-xs rounded-lg animate-bounce">
                                    {decorEmoji('⚠️', showEmoji)}+{ev.delayMinutes}分 遅延中
                                  </span>
                                ) : (
                                  <span className="text-[11px] text-slate-500 font-bold">
                                    定刻通り
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                              <div>
                                <div className="text-base font-black text-slate-900 flex items-center gap-2 flex-wrap">
                                  <span>{ev.performer}</span>
                                  <span className="text-sm font-bold text-slate-700">
                                    「{ev.title}」
                                  </span>
                                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-theme-soft text-theme">
                                    {ev.category}
                                  </span>
                                </div>
                                {ev.description && (
                                  <p className="text-xs text-slate-600 font-medium mt-1">
                                    {ev.description}
                                  </p>
                                )}
                                {ev.highlights && ev.highlights.length > 0 && (
                                  <div className="flex flex-wrap gap-1 mt-1.5">
                                    {ev.highlights.map((h, idx) => (
                                      <span
                                        key={idx}
                                        className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700"
                                      >
                                        {decorEmoji('🎵', showEmoji)}
                                        {h}
                                      </span>
                                    ))}
                                  </div>
                                )}
                                {ev.statusMessage && (
                                  <p className="text-[11px] font-bold text-theme bg-theme-soft px-2.5 py-0.5 rounded-md inline-block mt-1.5">
                                    {decorEmoji('📢', showEmoji)}アナウンス: {ev.statusMessage}
                                  </p>
                                )}
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                {(currentUser.role === 'admin' ||
                                  (currentUser.role === 'stage_staff' &&
                                    (currentUser.assignedStageEventId === ev.id ||
                                      currentUser.displayName === ev.performer))) && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      editingStageId === ev.id
                                        ? setEditingStageId(null)
                                        : handleStartEditStageDetail(ev)
                                    }
                                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                                      editingStageId === ev.id
                                        ? 'bg-slate-800 text-white'
                                        : 'bg-theme-soft hover:opacity-90 text-theme'
                                    }`}
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                    <span>
                                      {editingStageId === ev.id ? '編集を閉じる' : '公演詳細を編集'}
                                    </span>
                                  </button>
                                )}

                                {currentUser.role === 'admin' && (
                                  <div>
                                    {confirmingDeleteStageId === ev.id ? (
                                      <div className="flex items-center gap-1 bg-red-50 rounded p-1">
                                        <span className="text-[10px] text-red-700 font-bold">
                                          削除？
                                        </span>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            onDeleteStageEvent?.(ev.id);
                                            setConfirmingDeleteStageId(null);
                                            setStageSaveSuccess(`「${ev.title}」を削除しました`);
                                            setTimeout(() => setStageSaveSuccess(''), 2500);
                                          }}
                                          className="px-2 py-0.5 bg-red-600 hover:bg-red-700 text-white rounded text-[10px] font-black cursor-pointer"
                                        >
                                          はい
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setConfirmingDeleteStageId(null)}
                                          className="px-1.5 py-0.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded text-[10px] font-bold cursor-pointer"
                                        >
                                          ✕
                                        </button>
                                      </div>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => setConfirmingDeleteStageId(ev.id)}
                                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                                        title="公演を削除"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>

                            {editingStageId === ev.id && (
                              <div className="p-3.5 bg-slate-50 rounded-xl space-y-2.5 text-xs animate-in fade-in">
                                <div className="font-black text-slate-900 flex items-center gap-1.5">
                                  <Edit3 className="w-3.5 h-3.5 text-theme" />
                                  <span>公演詳細情報の編集（タイムテーブルに即時反映）</span>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  <div>
                                    <label className="font-bold text-slate-700 text-[11px]">
                                      演目・タイトル
                                    </label>
                                    <input
                                      value={editStageTitle}
                                      onChange={(e) => setEditStageTitle(e.target.value)}
                                      className="w-full p-2 bg-white rounded-lg font-bold mt-0.5"
                                    />
                                  </div>
                                  <div>
                                    <label className="font-bold text-slate-700 text-[11px]">
                                      出演団体名
                                    </label>
                                    <input
                                      value={editStagePerformer}
                                      onChange={(e) => setEditStagePerformer(e.target.value)}
                                      className="w-full p-2 bg-white rounded-lg font-bold mt-0.5"
                                    />
                                  </div>

                                  <div>
                                    <label className="font-bold text-slate-700 text-[11px]">
                                      日程・会場
                                    </label>
                                    <div className="grid grid-cols-2 gap-1.5 mt-0.5">
                                      <select
                                        value={editStageDay}
                                        onChange={(e) =>
                                          setEditStageDay(Number(e.target.value) as 1 | 2)
                                        }
                                        disabled={currentUser.role !== 'admin'}
                                        className="p-2 bg-white rounded-lg font-bold disabled:bg-slate-100"
                                      >
                                        <option value={1}>1日目</option>
                                        <option value={2}>2日目</option>
                                      </select>
                                      <select
                                        value={editStageVenueId === 'hall' ? 'hall' : 'gym1'}
                                        onChange={(e) =>
                                          setEditStageVenueId(e.target.value as 'gym1' | 'hall')
                                        }
                                        disabled={currentUser.role !== 'admin'}
                                        className="p-2 bg-white rounded-lg font-bold disabled:bg-slate-100"
                                      >
                                        <option value="gym1">
                                          {settings?.gymCustomName || '第1体育館'}
                                        </option>
                                        <option value="hall">
                                          {settings?.hallCustomName ||
                                            '1Fホール（ストリートパフォーマンス）'}
                                        </option>
                                      </select>
                                    </div>
                                  </div>

                                  <div>
                                    <label className="font-bold text-slate-700 text-[11px]">
                                      時間・ジャンル
                                    </label>
                                    <div className="flex items-center gap-1.5 mt-0.5">
                                      <input
                                        type="time"
                                        value={editStageStartTime}
                                        onChange={(e) => setEditStageStartTime(e.target.value)}
                                        disabled={currentUser.role !== 'admin'}
                                        className="p-2 bg-white rounded-lg font-mono font-bold disabled:bg-slate-100"
                                      />
                                      <span>〜</span>
                                      <input
                                        type="time"
                                        value={editStageEndTime}
                                        onChange={(e) => setEditStageEndTime(e.target.value)}
                                        disabled={currentUser.role !== 'admin'}
                                        className="p-2 bg-white rounded-lg font-mono font-bold disabled:bg-slate-100"
                                      />
                                      <select
                                        value={editStageCategory}
                                        onChange={(e) => setEditStageCategory(e.target.value)}
                                        className="flex-1 p-2 bg-white rounded-lg font-bold"
                                      >
                                        <option value="バンド">バンド</option>
                                        <option value="吹奏楽">吹奏楽</option>
                                        <option value="合唱">合唱</option>
                                        <option value="ダンス">ダンス</option>
                                        <option value="演劇">演劇</option>
                                        <option value="アート">アート</option>
                                        <option value="その他">その他</option>
                                      </select>
                                    </div>
                                  </div>

                                  <div className="sm:col-span-2">
                                    <label className="font-bold text-slate-700 text-[11px]">
                                      公演紹介文（PRメッセージ）
                                    </label>
                                    <textarea
                                      rows={2}
                                      value={editStageDesc}
                                      onChange={(e) => setEditStageDesc(e.target.value)}
                                      className="w-full p-2 bg-white rounded-lg font-medium mt-0.5"
                                    />
                                  </div>

                                  <div className="sm:col-span-2">
                                    <label className="font-bold text-slate-700 text-[11px]">
                                      演奏曲目・見どころタグ（カンマ「,」区切りで複数入力）
                                    </label>
                                    <input
                                      value={editStageHighlights}
                                      onChange={(e) => setEditStageHighlights(e.target.value)}
                                      placeholder="例: 宝島, 学園天国, アンコールあり"
                                      className="w-full p-2 bg-white rounded-lg font-bold mt-0.5"
                                    />
                                  </div>

                                  <div>
                                    <label className="font-bold text-slate-700 text-[11px]">
                                      Instagram URL（任意）
                                    </label>
                                    <input
                                      type="url"
                                      value={editStageInstagram}
                                      onChange={(e) => setEditStageInstagram(e.target.value)}
                                      placeholder="https://instagram.com/..."
                                      className="w-full p-2 bg-white rounded-lg font-medium mt-0.5"
                                    />
                                  </div>

                                  <div>
                                    <label className="font-bold text-slate-700 text-[11px]">
                                      X（旧Twitter）URL（任意）
                                    </label>
                                    <input
                                      type="url"
                                      value={editStageTwitter}
                                      onChange={(e) => setEditStageTwitter(e.target.value)}
                                      placeholder="https://x.com/..."
                                      className="w-full p-2 bg-white rounded-lg font-medium mt-0.5"
                                    />
                                  </div>
                                </div>
                                <div className="flex justify-end gap-2 pt-1">
                                  <button
                                    type="button"
                                    onClick={() => setEditingStageId(null)}
                                    className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-lg cursor-pointer"
                                  >
                                    キャンセル
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleSaveStageDetail(ev.id)}
                                    className="px-4 py-1.5 bg-theme hover:bg-theme-dark text-white font-black rounded-lg cursor-pointer shadow-xs"
                                  >
                                    詳細情報を保存
                                  </button>
                                </div>
                              </div>
                            )}

                            {currentUser.role === 'admin' ? (
                              <div className="pt-2 space-y-2.5">
                                <div className="grid grid-cols-2 gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleQuickStartStage(ev)}
                                    className={`py-2 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                                      ev.status === 'in_progress'
                                        ? 'bg-emerald-600 text-white shadow-xs'
                                        : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800'
                                    }`}
                                  >
                                    <Play className="w-3.5 h-3.5 fill-current" />
                                    <span>
                                      {ev.status === 'in_progress'
                                        ? '公演中 (開始時刻を更新)'
                                        : '公演開始 (今すぐ開始)'}
                                    </span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleQuickEndStage(ev)}
                                    className={`py-2 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                                      ev.status === 'ended'
                                        ? 'bg-slate-700 text-white'
                                        : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                                    }`}
                                  >
                                    <Square className="w-3.5 h-3.5 fill-current" />
                                    <span>{ev.status === 'ended' ? '終了済み' : '公演終了'}</span>
                                  </button>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                                  <div className="flex items-center gap-1 bg-slate-100 rounded-xl p-1">
                                    <span className="text-[11px] font-bold text-slate-600 px-1.5">
                                      遅延:
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleQuickAdjustDelay(ev, -5)}
                                      className="px-2 py-1 bg-white hover:bg-slate-50 rounded-lg text-[11px] font-black text-slate-700 cursor-pointer"
                                    >
                                      -5分
                                    </button>
                                    <span
                                      className={`px-2 py-0.5 text-xs font-black min-w-[44px] text-center ${
                                        (ev.delayMinutes || 0) > 0
                                          ? 'text-amber-700'
                                          : 'text-slate-600'
                                      }`}
                                    >
                                      {(ev.delayMinutes || 0) > 0 ? `+${ev.delayMinutes}分` : '0分'}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleQuickAdjustDelay(ev, 5)}
                                      className="px-2 py-1 bg-amber-100 hover:bg-amber-200 rounded-lg text-[11px] font-black text-amber-800 cursor-pointer"
                                    >
                                      +5分
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleQuickAdjustDelay(ev, 10)}
                                      className="px-2 py-1 bg-amber-200 hover:bg-amber-300 rounded-lg text-[11px] font-black text-amber-950 cursor-pointer"
                                    >
                                      +10分
                                    </button>
                                  </div>

                                  <div className="flex items-center gap-1.5">
                                    <select
                                      value={ev.status || 'preparing'}
                                      onChange={(e) => {
                                        const nextStatus = e.target.value as StageStatus;
                                        onUpdateStageEvent?.(ev.id, { status: nextStatus });
                                        setStageSaveSuccess(
                                          `「${ev.title}」のステータスを更新しました`
                                        );
                                        setTimeout(() => setStageSaveSuccess(''), 2000);
                                      }}
                                      className="p-1.5 bg-slate-100 rounded-lg text-xs font-bold text-slate-800 cursor-pointer"
                                    >
                                      <option value="preparing">
                                        {decorEmoji('⏳', showEmoji)}準備中
                                      </option>
                                      <option value="in_progress">
                                        {decorEmoji('🔴', showEmoji)}進行中 (NOW)
                                      </option>
                                      <option value="ended">
                                        {decorEmoji('⚪', showEmoji)}終了
                                      </option>
                                    </select>
                                  </div>
                                </div>

                                <div className="flex items-center gap-1.5 pt-1">
                                  <input
                                    type="text"
                                    value={stageMessageDrafts[ev.id] ?? ev.statusMessage ?? ''}
                                    onChange={(e) => {
                                      const nextVal = e.target.value;
                                      setStageMessageDrafts((prev) => ({
                                        ...prev,
                                        [ev.id]: nextVal
                                      }));
                                    }}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') {
                                        e.preventDefault();
                                        commitStageMessage(ev);
                                      }
                                    }}
                                    placeholder="進行・遅延メッセージを入力（例: 機材転換のため5分押しています）"
                                    className="flex-1 p-2 bg-slate-100/80 rounded-lg text-xs font-bold text-slate-800 focus:bg-white focus:ring-1 focus:ring-theme focus:outline-hidden"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => commitStageMessage(ev)}
                                    className="px-3 py-2 bg-theme hover:bg-theme-dark text-white rounded-lg text-xs font-black cursor-pointer shrink-0"
                                  >
                                    反映
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="pt-1 flex items-center justify-between text-[11px] text-slate-500 font-medium">
                                <span>
                                  ※進行状況（開始・終了・遅延）の操作は運営委員会が管理しています
                                </span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                  </div>
                </div>
              );
            })()}

          {/* ================= TAB: BULLETIN POST & MANAGEMENT ================= */}
          {activeTab === 'bulletin' && (
            <div className="space-y-4">
              {bulletinSuccess && (
                <div className="p-3 bg-emerald-50 rounded-xl text-xs font-black text-emerald-800 flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{bulletinSuccess}</span>
                </div>
              )}

              <form onSubmit={handleSubmitBulletin} className="p-4 bg-slate-50 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black text-slate-700 flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4 text-theme" />
                    <span>掲示板に速報を投稿</span>
                  </label>
                  <span className="text-[11px] font-bold text-slate-500">
                    投稿者名: {currentBulletinAuthorName}
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    ハッシュタグ（速報タグ・任意）
                  </label>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {[
                      '#整理券速報',
                      '#残りわずか',
                      '#大盛況',
                      '#タイムセール',
                      '#ライブ速報',
                      '#準備完了',
                      '#今すぐ入れる',
                      '#完売御礼'
                    ].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setBulletinTag(bulletinTag === st ? '' : st)}
                        className={`text-[11px] font-bold px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                          bulletinTag === st
                            ? 'bg-theme text-white shadow-xs'
                            : 'bg-white text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={bulletinTag}
                    onChange={(e) => setBulletinTag(e.target.value)}
                    placeholder="タグなし（必要な場合のみ選択または入力）"
                    className="w-full px-3 py-2 rounded-xl bg-white text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-theme"
                  />
                </div>

                <textarea
                  required
                  rows={3}
                  value={bulletinContent}
                  onChange={(e) => setBulletinContent(e.target.value)}
                  placeholder="来場者へのお知らせを入力してください（例: たこ焼き完売御礼！ご来店ありがとうございました）"
                  className="w-full p-2.5 bg-white rounded-xl text-xs sm:text-sm font-semibold focus:outline-hidden focus:ring-2 focus:ring-theme"
                />

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={!bulletinContent.trim()}
                    className="px-5 py-2 bg-theme hover:bg-theme-dark text-white text-xs font-black rounded-xl shadow-xs transition-all disabled:opacity-50 cursor-pointer"
                  >
                    掲示板に投稿する
                  </button>
                </div>
              </form>

              <div className="space-y-2 pt-2">
                <h4 className="text-xs font-black text-slate-700">
                  {currentUser.role === 'admin' ? '全投稿の管理（削除）' : '自団体の投稿履歴・削除'}
                </h4>
                <div className="space-y-2">
                  {bulletinPosts
                    .filter((p) => canDeletePost(p))
                    .map((post) => (
                      <div
                        key={post.id}
                        className="p-3 bg-slate-50 rounded-xl flex items-start justify-between gap-3 text-xs"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-black text-slate-900">{post.authorName}</span>
                            <span className="text-[10px] text-slate-400">{post.timestamp}</span>
                          </div>
                          <p className="text-slate-700 font-medium line-clamp-2">{post.content}</p>
                        </div>
                        {onDeleteBulletinPost && (
                          <div className="shrink-0">
                            {confirmingDeletePostId === post.id ? (
                              <div className="flex items-center gap-1 bg-red-50 rounded p-1">
                                <span className="text-[10px] text-red-700 font-bold">削除？</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteBulletinPost(post.id);
                                    setConfirmingDeletePostId(null);
                                  }}
                                  className="px-2 py-0.5 bg-red-600 hover:bg-red-700 text-white rounded text-[10px] font-black cursor-pointer"
                                >
                                  はい
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmingDeletePostId(null)}
                                  className="px-1.5 py-0.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded text-[10px] font-bold cursor-pointer"
                                >
                                  ✕
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmingDeletePostId(post.id)}
                                className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                                title="投稿を削除"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB: STAMP RALLY ================= */}
          {activeTab === 'stamp' && currentUser.role === 'admin' && (
            <div className="space-y-4 text-xs">
              {stampSaveSuccess && (
                <div className="p-3 bg-emerald-50 rounded-xl font-black text-emerald-800 flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{stampSaveSuccess}</span>
                </div>
              )}

              <div className="p-4 bg-slate-50 rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <div className="font-black text-slate-800 text-xs sm:text-sm flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-theme" />
                    <span>スタンプラリー景品残数・自動集計状況</span>
                  </div>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 font-black px-2 py-0.5 rounded-full flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    自動同期中
                  </span>
                </div>

                <div
                  className={`p-4 rounded-2xl transition-all ${
                    statPrizesRemaining === 0
                      ? 'bg-slate-200/70'
                      : statPrizesRemaining <= statPrizeAlertThreshold
                      ? 'bg-amber-50 shadow-xs'
                      : 'bg-white shadow-2xs'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-slate-800 text-sm">
                          {decorEmoji('🎁', showEmoji)}スタッフ手動カウント：景品残数
                        </span>
                        {statPrizesRemaining === 0 ? (
                          <span className="px-2 py-0.5 bg-slate-700 text-white rounded text-[10px] font-black">
                            配布終了（完売）
                          </span>
                        ) : statPrizesRemaining <= statPrizeAlertThreshold ? (
                          <span className="px-2 py-0.5 bg-amber-500 text-white rounded text-[10px] font-black animate-pulse">
                            {decorEmoji('⚠️', showEmoji)}残りわずか！
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded text-[10px] font-bold">
                            在庫あり
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                        景品を1つ渡すごとに「-1」を押して残数を更新してください。一般画面にリアルタイムで反映されます。
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                        <button
                          type="button"
                          onClick={() => handleAdjustPrizesRemaining(-5)}
                          className="px-2.5 py-2 bg-white hover:bg-slate-200 text-slate-700 font-black rounded-lg cursor-pointer shadow-2xs active:scale-95"
                          title="5個減らす"
                        >
                          -5
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdjustPrizesRemaining(-1)}
                          className="px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white font-black text-sm rounded-lg cursor-pointer shadow-2xs active:scale-95"
                          title="1個減らす（景品お渡し）"
                        >
                          -1
                        </button>

                        <div className="px-2 text-center min-w-[70px]">
                          <input
                            type="number"
                            min="0"
                            value={statPrizesRemaining}
                            onChange={(e) =>
                              setStatPrizesRemaining(parseNonNegativeInt(e.target.value, 0))
                            }
                            onBlur={(e) =>
                              handleUpdateDirectPrizesRemaining(
                                parseNonNegativeInt(e.target.value, 0)
                              )
                            }
                            className="w-16 text-center text-xl font-black font-mono text-slate-900 bg-white rounded-lg p-1 focus:ring-2 focus:ring-theme focus:outline-hidden"
                          />
                          <div className="text-[9px] font-bold text-slate-400 mt-0.5">
                            / {statTotalPrizes} 個
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleAdjustPrizesRemaining(1)}
                          className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm rounded-lg cursor-pointer shadow-2xs active:scale-95"
                          title="1個増やす（在庫戻し）"
                        >
                          +1
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdjustPrizesRemaining(5)}
                          className="px-2.5 py-2 bg-white hover:bg-slate-200 text-slate-700 font-black rounded-lg cursor-pointer shadow-2xs active:scale-95"
                          title="5個増やす"
                        >
                          +5
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  <div className="p-3 bg-white rounded-xl space-y-1">
                    <label className="font-bold text-slate-700 text-[11px] block">
                      景品総準備数（設定）
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={statTotalPrizes}
                      onChange={(e) =>
                        setStatTotalPrizes(Math.max(1, parseNonNegativeInt(e.target.value, 1)))
                      }
                      onBlur={(e) =>
                        handleUpdateTotalPrizes(
                          Math.max(1, parseNonNegativeInt(e.target.value, statTotalPrizes || 1))
                        )
                      }
                      className="w-full p-2 bg-slate-100 rounded-lg font-bold font-mono"
                    />
                    <span className="text-[10px] text-slate-400">全体で用意した景品の総数</span>
                  </div>

                  <div className="p-3 bg-white rounded-xl space-y-1">
                    <label className="font-bold text-slate-700 text-[11px] block">
                      残りわずか警告の閾値
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={statPrizeAlertThreshold}
                      onChange={(e) =>
                        setStatPrizeAlertThreshold(parseNonNegativeInt(e.target.value, 0))
                      }
                      onBlur={(e) =>
                        handleUpdatePrizeAlertThreshold(parseNonNegativeInt(e.target.value, 0))
                      }
                      className="w-full p-2 bg-slate-100 rounded-lg font-bold font-mono"
                    />
                    <span className="text-[10px] text-slate-400">この個数以下で黄色強調表示</span>
                  </div>

                  <div className="p-3 bg-theme-soft rounded-xl space-y-1">
                    <span className="font-bold text-theme text-[11px] block">
                      {decorEmoji('👥', showEmoji)}現在の総参加者数
                    </span>
                    <div className="text-xl font-black text-slate-900 font-mono">
                      {statParticipants.toLocaleString()}{' '}
                      <span className="text-xs font-bold text-slate-600">人</span>
                    </div>
                    <span className="text-[10px] text-slate-600">
                      スタンプを1個以上取得した人数
                    </span>
                  </div>

                  <div className="p-3 bg-emerald-50 rounded-xl space-y-1">
                    <span className="font-bold text-emerald-900 text-[11px] block">
                      {decorEmoji('🏆', showEmoji)}完全制覇者数
                    </span>
                    <div className="text-xl font-black text-emerald-800 font-mono">
                      {statCompletions.toLocaleString()}{' '}
                      <span className="text-xs font-bold text-slate-600">人</span>
                    </div>
                    <span className="text-[10px] text-emerald-700">全スポット達成した人数</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-black text-slate-800">
                    スタンプ設置場所一覧（{stampSpots.length}箇所）
                  </h4>
                  <button
                    type="button"
                    onClick={() => setIsCreatingStampSpot((p) => !p)}
                    className="px-2.5 py-1 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>スポット追加</span>
                  </button>
                </div>

                {isCreatingStampSpot && (
                  <form
                    onSubmit={handleCreateStampSpot}
                    className="p-3.5 bg-slate-50 rounded-xl space-y-2 animate-in fade-in"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        required
                        placeholder="スポット名（本館1F 総合案内所 など）"
                        value={newSpotTitle}
                        onChange={(e) => setNewSpotTitle(e.target.value)}
                        className="p-2 bg-white rounded-lg font-bold"
                      />
                      <input
                        required
                        placeholder="設置場所（本館 1F など）"
                        value={newSpotLocation}
                        onChange={(e) => setNewSpotLocation(e.target.value)}
                        className="p-2 bg-white rounded-lg font-bold"
                      />
                      <input
                        placeholder="ヒント（入口看板のすぐ横！ など）"
                        value={newSpotHint}
                        onChange={(e) => setNewSpotHint(e.target.value)}
                        className="p-2 bg-white rounded-lg font-bold"
                      />
                      <input
                        required
                        placeholder="シークレットコード"
                        value={newSpotCode}
                        onChange={(e) => setNewSpotCode(e.target.value)}
                        className="p-2 bg-white rounded-lg font-bold font-mono"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setIsCreatingStampSpot(false)}
                        className="px-3 py-1 bg-slate-200 text-slate-600 rounded-lg cursor-pointer"
                      >
                        キャンセル
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1 bg-theme text-white font-bold rounded-lg cursor-pointer"
                      >
                        追加する
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-2">
                  {stampSpots.map((spot, index) => (
                    <div
                      key={spot.id}
                      className="p-3 bg-slate-50 rounded-xl flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2">
                        <div className="flex flex-col gap-0.5">
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={() => onReorderStampSpots?.(index, index - 1)}
                            className="p-1 rounded bg-white hover:bg-slate-200 text-slate-600 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                            title="上に移動"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            disabled={index === stampSpots.length - 1}
                            onClick={() => onReorderStampSpots?.(index, index + 1)}
                            className="p-1 rounded bg-white hover:bg-slate-200 text-slate-600 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                            title="下に移動"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            const newIcon = window.prompt(
                              `「${spot.title}」のスタンプロゴ・絵文字を入力してください（空にすると消去）:`,
                              spot.icon || '🏆'
                            );
                            if (newIcon !== null) {
                              onUpdateStampSpot?.(spot.id, { icon: newIcon.trim() || undefined });
                            }
                          }}
                          className="w-8 h-8 rounded-lg bg-white hover:bg-slate-100 flex items-center justify-center text-base cursor-pointer shadow-2xs"
                          title="スタンプロゴ・絵文字を編集/消去"
                        >
                          {spot.icon ? (
                            spot.icon
                          ) : (
                            <span className="text-[10px] text-slate-400 font-bold">なし</span>
                          )}
                        </button>

                        <div className="min-w-0">
                          <div className="font-black text-slate-800 flex items-center gap-1.5">
                            <span>
                              {index + 1}. {spot.title}
                            </span>
                            <span className="text-[10px] text-slate-500 font-medium">
                              ({spot.location})
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 font-mono">
                            認証コード:{' '}
                            <span className="font-bold text-slate-800">{spot.secretCode}</span> |
                            ヒント: {spot.hint}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {confirmingDeleteSpotId === spot.id ? (
                          <div className="flex items-center gap-1 bg-red-50 rounded p-1">
                            <span className="text-[10px] text-red-700 font-bold">削除？</span>
                            <button
                              type="button"
                              onClick={() => handleDeleteStampSpot(spot.id)}
                              className="px-2 py-0.5 bg-red-600 hover:bg-red-700 text-white rounded text-[10px] font-black cursor-pointer"
                            >
                              はい
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmingDeleteSpotId(null)}
                              className="px-1.5 py-0.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded text-[10px] font-bold cursor-pointer"
                            >
                              ✕
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmingDeleteSpotId(spot.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer hover:bg-red-50 rounded"
                            title="スポットを削除"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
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
                <div className="space-y-5">
                  {/* 1. Module Visibility */}
                  <div className="p-4 bg-theme-soft rounded-2xl space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="font-black text-slate-900 text-xs sm:text-sm flex items-center gap-1.5">
                        <Sliders className="w-4 h-4 text-theme" />
                        <span>各機能の公開 / 公開準備中 切り替え</span>
                      </div>
                      <span className="text-[10px] bg-white text-theme px-2 py-0.5 rounded font-black">
                        即時反映
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-700 font-medium">
                      準備中の機能は、一般来場者のメニューから「準備中画面」が表示されます（管理者は準備中でもプレビュー・確認できます）。
                    </p>
          
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
                      {(
                        [
                          {
                            key: 'congestionList',
                            label: 'ブース一覧',
                            desc: '全ブースの一覧と混雑度'
                          },
                          { key: 'map', label: '校内マップ', desc: 'フロア別配置図' },
                          {
                            key: 'timelineSchedule',
                            label: 'タイムスケジュール',
                            desc: 'ステージ・公演の進行表'
                          },
                          {
                            key: 'bulletinBoard',
                            label: '来場者・公式掲示板',
                            desc: '写真・コメント投稿'
                          },
                          {
                            key: 'stampRally',
                            label: '校内スタンプラリー',
                            desc: 'QR/コード読取ラリー'
                          },
                          {
                            key: 'lostAndFound',
                            label: '落とし物・忘れ物情報',
                            desc: '拾得物の登録・検索'
                          },
                          {
                            key: 'geoGuessr',
                            label: '校内ジオゲッサー',
                            desc: '写真から校内の場所当て'
                          },
                          {
                            key: 'faq',
                            label: 'よくある質問',
                            desc: '来場者向けQ&A'
                          }
                        ] as const
                      ).map((mod) => {
                        const isVisible = settings?.moduleVisibility?.[mod.key] ?? true;
                        return (
                          <div
                            key={mod.key}
                            className={`p-3 rounded-xl flex items-center justify-between transition-all ${
                              isVisible ? 'bg-white shadow-2xs' : 'bg-white/60 opacity-75'
                            }`}
                          >
                            <div className="min-w-0 pr-2">
                              <div className="font-black text-slate-800 flex items-center gap-1.5">
                                <span>{mod.label}</span>
                                <span
                                  className={`text-[9px] font-black px-1.5 py-0.5 rounded ${
                                    isVisible
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-amber-100 text-amber-800'
                                  }`}
                                >
                                  {isVisible ? '公開中' : `準備中${decorEmoji(' 🚧', showEmoji)}`}
                                </span>
                              </div>
                              <div className="text-[10px] text-slate-500 font-medium truncate">
                                {mod.desc}
                              </div>
                            </div>
          
                            <button
                              type="button"
                              onClick={() => {
                                if (!onUpdateSettings || !settings) return;
                                const updatedVisibility = {
                                  ...settings.moduleVisibility,
                                  [mod.key]: !isVisible
                                };
                                onUpdateSettings({ moduleVisibility: updatedVisibility });
                              }}
                              className={`px-2.5 py-1.5 rounded-lg font-black text-[11px] shrink-0 cursor-pointer transition-all ${
                                isVisible
                                  ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                  : 'bg-amber-500 text-white hover:bg-amber-600'
                              }`}
                            >
                              {isVisible ? '公開中' : '準備中に設定'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
          
                  {/* 2. Global Portal Settings Form */}
                  <form
                    noValidate
                    onSubmit={(e) => e.preventDefault()}
                    className="p-4 bg-slate-50 rounded-2xl space-y-4"
                  >
                    <div className="font-black text-slate-800 text-xs sm:text-sm flex items-center gap-1.5">
                      <Settings className="w-4 h-4 text-theme" />
                      <span>サイト基本情報・ヘッダー・開催時間・テーマ編集</span>
                    </div>
          
                    {/* Site Logo Setting */}
                    <div className="p-3 bg-white rounded-xl space-y-2">
                      <label className="font-black text-slate-700 flex items-center gap-1.5">
                        <ImageIcon className="w-4 h-4 text-theme" />
                        <span>ポータルロゴ（文字アイコン または 画像アップロード）</span>
                      </label>
                      <div className="flex flex-wrap items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-theme text-white font-black text-lg flex items-center justify-center shadow-xs shrink-0 overflow-hidden">
                          {siteLogoUrl ? (
                            <img
                              src={siteLogoUrl}
                              alt="Site Logo"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span>{siteLogoText || '祭'}</span>
                          )}
                        </div>
          
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="text"
                            maxLength={2}
                            value={siteLogoText}
                            onChange={(e) => setSiteLogoText(e.target.value)}
                            placeholder="祭"
                            className="w-16 p-2 bg-slate-100 rounded-lg font-black text-center text-sm"
                            title="ロゴ文字（1〜2文字）"
                          />
          
                          <input
                            type="file"
                            ref={siteLogoInputRef}
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const reader = new FileReader();
                              reader.onload = (ev) => {
                                if (typeof ev.target?.result === 'string') {
                                  setSiteLogoUrl(ev.target.result);
                                }
                              };
                              reader.readAsDataURL(file);
                              e.target.value = '';
                            }}
                            className="hidden"
                          />
          
                          <button
                            type="button"
                            onClick={() => siteLogoInputRef.current?.click()}
                            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>ロゴ画像を選択</span>
                          </button>
          
                          {siteLogoUrl && (
                            <button
                              type="button"
                              onClick={() => setSiteLogoUrl(undefined)}
                              className="px-2.5 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg font-bold cursor-pointer"
                            >
                              画像を解除
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
          
                    {/* Theme Color & Visual Style Setting */}
                    <div className="p-4 bg-white rounded-2xl shadow-2xs space-y-4">
                      <div className="space-y-2">
                        <label className="font-black text-slate-800 flex items-center justify-between">
                          <span>ポータル全体のメインカラー（自由指定）</span>
                          <span className="text-[11px] font-mono text-slate-500 uppercase">
                            {themeColor}
                          </span>
                        </label>
                        <p className="text-[11px] text-slate-500">
                          パンフレットやポスターのテーマカラーに合わせて自由に選択できます（単色＋モノトーン構成が最も洗練されます）。
                        </p>
          
                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          <label className="flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer transition-colors">
                            <input
                              type="color"
                              value={(themeColor || '').startsWith('#') ? themeColor : '#1E293B'}
                              onChange={(e) => setThemeColor(e.target.value)}
                              className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent p-0"
                            />
                            <span className="text-xs font-bold text-slate-800">色を選ぶ</span>
                          </label>
          
                          <input
                            type="text"
                            value={themeColor}
                            onChange={(e) => setThemeColor(e.target.value)}
                            placeholder="#1E293B"
                            maxLength={7}
                            className="w-28 px-3 py-2 bg-slate-100 rounded-xl font-mono text-xs font-bold text-slate-800 uppercase focus:outline-hidden focus:ring-2 focus:ring-slate-400"
                          />
          
                          <div className="flex items-center gap-1.5">
                            {[
                              { hex: '#18181B', name: 'モノトーン黒' },
                              { hex: '#1D4ED8', name: 'ロイヤルブルー' },
                              { hex: '#0F766E', name: 'ディープティール' },
                              { hex: '#B91C1C', name: 'クリムゾンレッド' },
                              { hex: '#4338CA', name: 'インディゴ' }
                            ].map((swatch) => (
                              <button
                                key={swatch.hex}
                                type="button"
                                title={swatch.name}
                                onClick={() => setThemeColor(swatch.hex)}
                                style={{ backgroundColor: swatch.hex }}
                                className={`w-7 h-7 rounded-full transition-transform cursor-pointer ${
                                  (themeColor || '').toUpperCase() === swatch.hex
                                    ? 'scale-110 ring-2 ring-offset-2 ring-slate-800'
                                    : 'opacity-80 hover:opacity-100'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
          
                      {/* 装飾絵文字の表示ON/OFFスイッチ */}
                      <div className="pt-3 flex items-center justify-between gap-3 bg-slate-50 p-3 rounded-xl">
                        <div>
                          <div className="font-black text-slate-800 text-xs">
                            装飾用の絵文字表示（カテゴリ・混雑度など）
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            OFFにすると絵文字を非表示にし、シンプルなドットと文字だけのデザインになります
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowDecorativeEmojis((prev) => !prev)}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer shrink-0 ${
                            showDecorativeEmojis
                              ? 'bg-slate-800 text-white'
                              : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                          }`}
                        >
                          {showDecorativeEmojis ? 'ON（表示する）' : 'OFF（シンプル表示）'}
                        </button>
                      </div>
                    </div>
          
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="font-black text-slate-700">サイトタイトル</label>
                        <input
                          value={siteTitle}
                          onChange={(e) => setSiteTitle(e.target.value)}
                          className="w-full p-2.5 bg-white rounded-xl font-bold mt-1"
                        />
                      </div>
          
                      <div>
                        <label className="font-black text-slate-700">回数（数字）</label>
                        <input
                          type="number"
                          value={editionNumber}
                          onChange={(e) => setEditionNumber(Number(e.target.value))}
                          className="w-full p-2.5 bg-white rounded-xl font-bold mt-1"
                        />
                      </div>
          
                      <div>
                        <label className="font-black text-slate-700">
                          サブタイトル / スローガン・テーマ
                        </label>
                        <input
                          value={subTitle}
                          onChange={(e) => setSubTitle(e.target.value)}
                          className="w-full p-2.5 bg-white rounded-xl font-bold mt-1"
                        />
                      </div>
          
                      <div>
                        <label className="font-black text-slate-700">開催年度表記</label>
                        <input
                          value={academicYear}
                          onChange={(e) => setAcademicYear(e.target.value)}
                          className="w-full p-2.5 bg-white rounded-xl font-bold mt-1"
                        />
                      </div>
          
                      <div>
                        <label className="font-black text-slate-700">1日目 開催時間（一般公開）</label>
                        <input
                          value={openHoursDay1}
                          onChange={(e) => setOpenHoursDay1(e.target.value)}
                          placeholder="例: 7/11(土) 9:00 - 16:00"
                          className="w-full p-2.5 bg-white rounded-xl font-bold mt-1"
                        />
                      </div>
          
                      <div>
                        <label className="font-black text-slate-700">2日目 開催時間（一般公開）</label>
                        <input
                          value={openHoursDay2}
                          onChange={(e) => setOpenHoursDay2(e.target.value)}
                          placeholder="例: 7/12(日) 9:00 - 15:30"
                          className="w-full p-2.5 bg-white rounded-xl font-bold mt-1"
                        />
                      </div>
          
                      <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3 bg-white rounded-xl">
                        <div>
                          <label className="font-black text-slate-700 text-[11px]">
                            {decorEmoji('🏟️ ', showEmoji)}体育館の名称
                          </label>
                          <input
                            value={gymCustomName}
                            onChange={(e) => setGymCustomName(e.target.value)}
                            placeholder="第1体育館"
                            className="w-full p-2 bg-slate-100 rounded-lg font-bold mt-1"
                          />
                        </div>
          
                        <div>
                          <label className="font-black text-slate-700 text-[11px]">
                            {decorEmoji('🎬 ', showEmoji)}ホールの名称
                          </label>
                          <input
                            value={hallCustomName}
                            onChange={(e) => setHallCustomName(e.target.value)}
                            placeholder="ホール"
                            className="w-full p-2 bg-slate-100 rounded-lg font-bold mt-1"
                          />
                        </div>
                      </div>
          
                      <div>
                        <label className="font-black text-slate-700">第1体育館標準運用モード</label>
                        <select
                          value={gymOperationMode}
                          onChange={(e) =>
                            setGymOperationMode(
                              e.target.value as 'auto_schedule' | 'manual' | 'paused'
                            )
                          }
                          className="w-full p-2.5 bg-white rounded-xl font-bold mt-1"
                        >
                          <option value="auto_schedule">
                            {decorEmoji('⏱️ ', showEmoji)}定刻自動進行（基本無人のため）
                          </option>
                          <option value="manual">
                            {decorEmoji('🖐️ ', showEmoji)}手動操作モード（ステージ同様）
                          </option>
                          <option value="paused">
                            {decorEmoji('⚠️ ', showEmoji)}緊急一時停止
                          </option>
                        </select>
                      </div>
          
                      <div>
                        <label className="font-black text-slate-700">ホール標準運用モード</label>
                        <select
                          value={hallOperationMode}
                          onChange={(e) =>
                            setHallOperationMode(
                              e.target.value as 'auto_schedule' | 'manual' | 'paused'
                            )
                          }
                          className="w-full p-2.5 bg-white rounded-xl font-bold mt-1"
                        >
                          <option value="auto_schedule">
                            {decorEmoji('⏱️ ', showEmoji)}定刻自動進行（基本無人のため）
                          </option>
                          <option value="manual">
                            {decorEmoji('🖐️ ', showEmoji)}手動操作モード（ステージ同様）
                          </option>
                          <option value="paused">
                            {decorEmoji('⚠️ ', showEmoji)}緊急一時停止
                          </option>
                        </select>
                      </div>
          
                      <div>
                        <label className="font-black text-slate-700">
                          フッタータイトル（主催者表記）
                        </label>
                        <input
                          value={footerTitle}
                          onChange={(e) => setFooterTitle(e.target.value)}
                          className="w-full p-2.5 bg-white rounded-xl font-bold mt-1"
                        />
                      </div>
          
                      <div>
                        <label className="font-black text-slate-700">フッターサブタイトル</label>
                        <input
                          value={footerSubtitle}
                          onChange={(e) => setFooterSubtitle(e.target.value)}
                          className="w-full p-2.5 bg-white rounded-xl font-bold mt-1"
                        />
                      </div>
          
                      <div>
                        <label className="font-black text-slate-700">
                          投票フォームURL（Googleフォーム等）
                        </label>
                        <input
                          value={votingFormUrl}
                          onChange={(e) => setVotingFormUrl(e.target.value)}
                          placeholder="https://forms.gle/..."
                          className="w-full p-2.5 bg-white rounded-xl font-bold mt-1 font-mono"
                        />
                      </div>
          
                      <div>
                        <label className="font-black text-slate-700">投票ボタンのラベル名</label>
                        <input
                          value={votingButtonLabel}
                          onChange={(e) => setVotingButtonLabel(e.target.value)}
                          className="w-full p-2.5 bg-white rounded-xl font-bold mt-1"
                        />
                      </div>
                    </div>
          
                    {/* 3 Configurable Countdowns */}
                    <div className="p-4 bg-white rounded-2xl space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="font-black text-slate-900 text-xs sm:text-sm flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-theme" />
                          <span>カウントダウン設定（最大3件保持・ホーム表示を1件選択）</span>
                        </div>
                        <span className="text-[10px] text-theme bg-theme-soft px-2 py-0.5 rounded font-black">
                          終了後も勝手に切替わりません
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600">
                        ホーム画面に表示したいカウントダウンのラジオボタンを選択してください。3つの目標日時・タイトルを自由に保持できます。
                      </p>
          
                      <div className="space-y-2.5 pt-1">
                        {countdownsList.map((cd, index) => {
                          const isSelected = activeCountdownId === cd.id;
                          return (
                            <div
                              key={cd.id}
                              className={`p-3 rounded-xl transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                                isSelected ? 'bg-theme-soft ring-2 ring-theme shadow-2xs' : 'bg-slate-50'
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <label className="flex items-center gap-2 cursor-pointer">
                                  <input
                                    type="radio"
                                    name="activeCountdownGroup"
                                    checked={isSelected}
                                    onChange={() => setActiveCountdownId(cd.id)}
                                    className="w-4 h-4 cursor-pointer"
                                  />
                                  <span
                                    className={`text-xs font-black ${
                                      isSelected ? 'text-theme' : 'text-slate-700'
                                    }`}
                                  >
                                    スロット {index + 1} {isSelected && '(ホーム表示中)'}
                                  </span>
                                </label>
                              </div>
          
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1 max-w-xl">
                                <input
                                  type="text"
                                  placeholder="カウントダウン名（例: 南高祭 開催まで）"
                                  value={cd.title}
                                  onChange={(e) => {
                                    const updated = countdownsList.map((item) =>
                                      item.id === cd.id ? { ...item, title: e.target.value } : item
                                    );
                                    setCountdownsList(updated);
                                  }}
                                  className="w-full p-2 bg-white rounded-lg text-xs font-bold text-slate-800"
                                />
                                <input
                                  type="datetime-local"
                                  value={(cd.targetTime || '').slice(0, 16)}
                                  onChange={(e) => {
                                    const updated = countdownsList.map((item) =>
                                      item.id === cd.id ? { ...item, targetTime: e.target.value } : item
                                    );
                                    setCountdownsList(updated);
                                  }}
                                  className="w-full p-2 bg-white rounded-lg text-xs font-bold text-slate-800"
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
          
                    <div className="flex justify-end pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (!onUpdateSettings) return;
                          const activeSlot =
                            countdownsList.find((c) => c.id === activeCountdownId) || countdownsList[0];
          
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
                            countdowns: countdownsList
                          });
                          setSettingsSuccess(
                            '基本設定・開催時間・カウントダウンを保存・更新しました！'
                          );
                          setTimeout(() => setSettingsSuccess(''), 3000);
                        }}
                        className="px-6 py-2.5 bg-theme hover:bg-theme-dark text-white font-black rounded-xl shadow-xs transition-all cursor-pointer"
                      >
                        基本設定・開催時間・カウントダウンを保存
                      </button>
                    </div>
                  </form>
                </div>
              )}
          
              {/* ---------- SUB TAB 2: 挨拶・ルール ---------- */}
              {settingsSubTab === 'guide' && (
                <div className="space-y-5">
                  {/* Official Rules & Guidelines Dynamic Editor */}
                  <div className="p-4 bg-slate-50 rounded-2xl space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-black text-slate-800">
                        {decorEmoji('📋 ', showEmoji)}
                        観覧時の注意・飲食・ゴミ・避難ルールの内容編集（ホーム＆ブース一覧に即時反映）
                      </h4>
                    </div>
          
                    {(['stageRules', 'foodRules', 'wasteRules'] as const).map((sectionKey) => {
                      const sectionLabel =
                        sectionKey === 'stageRules'
                          ? `${decorEmoji('🎭 ', showEmoji)}ステージ発表を観覧する際の注意点`
                          : sectionKey === 'foodRules'
                          ? `${decorEmoji('🍔 ', showEmoji)}ブース・飲食ルール`
                          : `${decorEmoji('🌱 ', showEmoji)}ゴミ分別・エコステーション`;
          
                      return (
                        <div key={sectionKey} className="p-3.5 bg-white rounded-xl space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-black text-slate-700">{sectionLabel}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setEditableGuide((prev) => ({
                                  ...prev,
                                  [sectionKey]: [...prev[sectionKey], { title: '新しい項目', desc: '' }]
                                }))
                              }
                              className="px-2.5 py-1 bg-slate-800 text-white rounded-lg text-[11px] font-bold cursor-pointer"
                            >
                              + 項目を追加
                            </button>
                          </div>
          
                          {editableGuide[sectionKey].map((item, idx) => (
                            <div key={idx} className="p-2.5 bg-slate-50 rounded-lg space-y-1.5">
                              <div className="flex items-center gap-2">
                                <input
                                  value={item.title}
                                  onChange={(e) => {
                                    const next = [...editableGuide[sectionKey]];
                                    next[idx] = { ...next[idx], title: e.target.value };
                                    setEditableGuide((prev) => ({ ...prev, [sectionKey]: next }));
                                  }}
                                  placeholder="見出し"
                                  className="flex-1 px-2.5 py-1.5 bg-white rounded-lg text-xs font-bold"
                                />
                                  {[-1, 1].map((step) => (
                                  <button
                                    key={step}
                                    type="button"
                                    disabled={idx + step < 0 || idx + step >= editableGuide[sectionKey].length}
                                    onClick={() => {
                                      const next = [...editableGuide[sectionKey]];
                                      [next[idx], next[idx + step]] = [next[idx + step], next[idx]];
                                      setEditableGuide((prev) => ({ ...prev, [sectionKey]: next }));
                                    }}
                                    aria-label={step < 0 ? '上へ移動' : '下へ移動'}
                                    className="px-2.5 py-1 bg-white border border-slate-200 rounded text-xs font-bold disabled:opacity-30 cursor-pointer"
                                  >
                                    {step < 0 ? '↑' : '↓'}
                                  </button>
                                ))}
                                <button
                                  type="button"
                                  onClick={() => {
                                    const next = editableGuide[sectionKey].filter((_, i) => i !== idx);
                                    setEditableGuide((prev) => ({ ...prev, [sectionKey]: next }));
                                  }}
                                  className="px-2 py-1 text-red-600 hover:bg-red-50 rounded text-xs font-bold cursor-pointer"
                                >
                                  削除
                                </button>
                              </div>
                              <textarea
                                rows={2}
                                value={item.desc}
                                onChange={(e) => {
                                  const next = [...editableGuide[sectionKey]];
                                  next[idx] = { ...next[idx], desc: e.target.value };
                                  setEditableGuide((prev) => ({ ...prev, [sectionKey]: next }));
                                }}
                                placeholder="説明文"
                                className="w-full px-2.5 py-1.5 bg-white rounded-lg text-xs"
                              />
                            </div>
                          ))}
                        </div>
                      );
                    })}
          
                    {/* Evacuation Guide Editor */}
                    <div className="p-3.5 bg-red-50/70 rounded-xl space-y-2.5">
                      <div className="text-xs font-black text-red-800">
                        {decorEmoji('🚨 ', showEmoji)}避難要領・指定避難場所
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          value={editableGuide.evacuationGuide.title}
                          onChange={(e) =>
                            setEditableGuide((prev) => ({
                              ...prev,
                              evacuationGuide: { ...prev.evacuationGuide, title: e.target.value }
                            }))
                          }
                          placeholder="タイトル"
                          className="px-2.5 py-1.5 bg-white rounded-lg text-xs font-bold"
                        />
                        <input
                          value={editableGuide.evacuationGuide.assemblyPoint}
                          onChange={(e) =>
                            setEditableGuide((prev) => ({
                              ...prev,
                              evacuationGuide: {
                                ...prev.evacuationGuide,
                                assemblyPoint: e.target.value
                              }
                            }))
                          }
                          placeholder="指定避難場所（例: 陸上グラウンド）"
                          className="px-2.5 py-1.5 bg-white rounded-lg text-xs font-bold"
                        />
                      </div>
                      <textarea
                        rows={4}
                        value={editableGuide.evacuationGuide.instructions.join('\n')}
                        onChange={(e) =>
                          setEditableGuide((prev) => ({
                            ...prev,
                            evacuationGuide: {
                              ...prev.evacuationGuide,
                              instructions: e.target.value.split('\n')
                            }
                          }))
                        }
                        placeholder="1行につき1項目で入力してください"
                        className="w-full px-2.5 py-1.5 bg-white rounded-lg text-xs leading-relaxed"
                      />
                    </div>
          
                    {/* ルール編集エリア直下の保存ボタン */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2">
                      {settingsSuccess ? (
                        <span className="text-xs font-black text-emerald-700 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>{settingsSuccess}</span>
                        </span>
                      ) : (
                        <span className="text-[11px] font-bold text-slate-500">
                          ※編集後はこのボタンからそのまま保存できます
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          if (!onUpdateSettings) return;
                          const sanitizedGuide = {
                            ...editableGuide,
                            evacuationGuide: {
                              ...editableGuide.evacuationGuide,
                              instructions: editableGuide.evacuationGuide.instructions
                                .map((line) => line.trim())
                                .filter(Boolean)
                            }
                          };
                          onUpdateSettings({ officialGuide: sanitizedGuide });
                          setSettingsSuccess('観覧マナー・飲食・ゴミ・避難ルールを保存しました！');
                          setTimeout(() => setSettingsSuccess(''), 3000);
                        }}
                        className="px-6 py-2.5 bg-theme hover:bg-theme-dark text-white text-xs sm:text-sm font-black rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer self-end sm:self-auto shrink-0"
                      >
                        ルール・観覧マナーを保存
                      </button>
                    </div>
                  </div>
          
                  {/* 3. Greetings */}
                  <div className="p-4 bg-slate-50 rounded-2xl space-y-3">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="font-black text-slate-800 text-xs sm:text-sm flex items-center gap-1.5">
                        <Edit3 className="w-4 h-4 text-theme" />
                        <span>ご挨拶・各部署からのメッセージ管理</span>
                      </div>
                      {onUpdateSettings && (
                        <button
                          type="button"
                          onClick={() => {
                            if (isAddingGreeting && editingGreetingId === null) {
                              setIsAddingGreeting(false);
                              return;
                            }
                            setEditingGreetingId(null);
                            setNewGreetingTitle('');
                            setNewGreetingRole('');
                            setNewGreetingName('');
                            setNewGreetingIcon('auto');
                            setNewGreetingMessage('');
                            setConfirmingDeleteGreetingId(null);
                            setIsAddingGreeting(true);
                            setTimeout(() => {
                              greetingFormRef.current?.scrollIntoView({
                                behavior: 'smooth',
                                block: 'nearest'
                              });
                            }, 0);
                          }}
                          className="px-2.5 py-1 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg font-bold text-xs flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>メッセージを追加</span>
                        </button>
                      )}
                    </div>
          
                    {isAddingGreeting && (
                      <form
                        ref={greetingFormRef}
                        onSubmit={(e) => {
                          e.preventDefault();
                          const messageText = newGreetingMessage.trim();
                          if (!messageText || !onUpdateSettings || !settings) return;
          
                          const titleText = newGreetingTitle.trim();
                          const roleText = newGreetingRole.trim();
                          const nameText = newGreetingName.trim();
                          const currentList = settings.greetings || [];
          
                          // 'auto' はそのまま保存し、見出し・役職の変更時にアイコンも追従させる
                          const savedIcon = newGreetingIcon || 'auto';
          
                          if (editingGreetingId !== null) {
                            onUpdateSettings({
                              greetings: currentList.map((existing) =>
                                existing.id === editingGreetingId
                                  ? ({
                                      ...existing,
                                      title: titleText,
                                      roleTitle: roleText,
                                      authorRole: roleText,
                                      authorName: nameText,
                                      avatarIcon: savedIcon,
                                      message: messageText
                                    } as any)
                                  : existing
                              )
                            });
                          } else {
                            const newGreeting: any = {
                              id: `greeting-${Date.now()}`,
                              title: titleText,
                              roleTitle: roleText,
                              authorRole: roleText,
                              authorName: nameText,
                              avatarIcon: savedIcon,
                              message: messageText
                            };
                            onUpdateSettings({
                              greetings: [...currentList, newGreeting]
                            });
                          }
          
                          setIsAddingGreeting(false);
                          setEditingGreetingId(null);
                          setNewGreetingTitle('');
                          setNewGreetingRole('');
                          setNewGreetingName('');
                          setNewGreetingIcon('auto');
                          setNewGreetingMessage('');
                        }}
                        className="p-3.5 bg-white rounded-xl border border-slate-200/80 space-y-3 animate-in fade-in"
                      >
                        <div className="text-xs font-black text-slate-700">
                          {editingGreetingId !== null ? 'メッセージを編集' : '新規メッセージを追加'}
                        </div>
          
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label className="block text-[11px] font-bold text-slate-600 mb-1">
                              見出し・部署名（任意）
                            </label>
                            <input
                              placeholder="例：環境保全部より / 開催にあたって"
                              value={newGreetingTitle}
                              onChange={(e) => setNewGreetingTitle(e.target.value)}
                              className="w-full p-2 bg-slate-100 rounded-lg font-bold text-xs text-slate-800"
                            />
                          </div>
          
                          <div>
                            <label className="block text-[11px] font-bold text-slate-600 mb-1">
                              アイコン
                            </label>
                            <div className="flex items-center gap-2">
                              <span className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200/80 text-slate-700 flex items-center justify-center shrink-0">
                                {(() => {
                                  const previewKey = resolveGreetingIconKey(
                                    newGreetingIcon,
                                    newGreetingTitle,
                                    newGreetingRole,
                                    newGreetingName
                                  );
                                  return previewKey === 'none' ? (
                                    <span className="text-[10px] font-bold text-slate-400">無</span>
                                  ) : (
                                    renderGreetingIcon(previewKey, 'w-4 h-4')
                                  );
                                })()}
                              </span>
                              <select
                                value={newGreetingIcon}
                                onChange={(e) => setNewGreetingIcon(e.target.value)}
                                className="flex-1 min-w-0 p-2 bg-slate-100 rounded-lg font-bold text-xs text-slate-800"
                              >
                                {GREETING_ICON_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
          
                          <div>
                            <label className="block text-[11px] font-bold text-slate-600 mb-1">
                              役職・所属補足（任意）
                            </label>
                            <input
                              placeholder="空欄OK（例：校長 / 実行委員長）"
                              value={newGreetingRole}
                              onChange={(e) => setNewGreetingRole(e.target.value)}
                              className="w-full p-2 bg-slate-100 rounded-lg font-bold text-xs text-slate-800"
                            />
                          </div>
          
                          <div>
                            <label className="block text-[11px] font-bold text-slate-600 mb-1">
                              氏名（任意）
                            </label>
                            <input
                              placeholder="空欄OK（例：南高 太郎）"
                              value={newGreetingName}
                              onChange={(e) => setNewGreetingName(e.target.value)}
                              className="w-full p-2 bg-slate-100 rounded-lg font-bold text-xs text-slate-800"
                            />
                          </div>
                        </div>
          
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            メッセージ本文（必須）
                          </label>
                          <textarea
                            required
                            placeholder="メッセージ本文を入力（改行も反映されます）"
                            value={newGreetingMessage}
                            onChange={(e) => setNewGreetingMessage(e.target.value)}
                            rows={3}
                            className="w-full p-2 bg-slate-100 rounded-lg font-medium text-xs text-slate-800"
                          />
                        </div>
          
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setIsAddingGreeting(false);
                              setEditingGreetingId(null);
                              setNewGreetingTitle('');
                              setNewGreetingRole('');
                              setNewGreetingName('');
                              setNewGreetingIcon('auto');
                              setNewGreetingMessage('');
                            }}
                            className="px-3 py-1.5 bg-slate-200 text-slate-600 rounded-lg text-xs font-bold cursor-pointer"
                          >
                            キャンセル
                          </button>
                          <button
                            type="submit"
                            className="px-4 py-1.5 bg-theme text-white font-bold rounded-lg text-xs cursor-pointer"
                          >
                            {editingGreetingId !== null ? '変更を保存する' : '追加する'}
                          </button>
                        </div>
                      </form>
                    )}
          
                    <div className="space-y-2">
                      {(settings?.greetings || []).length === 0 ? (
                        <div className="p-4 text-center bg-white rounded-xl border border-slate-200/70 text-[11px] font-bold text-slate-400">
                          まだメッセージがありません。「メッセージを追加」から作成してください。
                        </div>
                      ) : (
                        (settings?.greetings || []).map((g, index, arr) => {
                          const item = g as any;
                          const titleText = (item.title || '').trim();
                          const roleText = (item.roleTitle || item.authorRole || '').trim();
                          const authorName = (item.authorName || '').trim();
                          const authorLabel = [roleText, authorName].filter(Boolean).join(' ');
          
                          const iconKey = resolveGreetingIconKey(
                            item.avatarIcon,
                            titleText,
                            roleText,
                            authorName
                          );
                          const iconNode = renderGreetingIcon(iconKey, 'w-4 h-4');
                          const isEditingThis = editingGreetingId === g.id;
          
                          const moveGreeting = (direction: -1 | 1) => {
                            if (!onUpdateSettings) return;
                            const targetIndex = index + direction;
                            if (targetIndex < 0 || targetIndex >= arr.length) return;
                            const copied = [...arr];
                            const [moved] = copied.splice(index, 1);
                            copied.splice(targetIndex, 0, moved);
                            onUpdateSettings({ greetings: copied });
                          };
          
                          const startEditGreeting = () => {
                            const rawIcon = item.avatarIcon || 'auto';
                            const mappedIcon = LEGACY_GREETING_ICON_MAP[rawIcon] || rawIcon;
                            const safeIcon = GREETING_ICON_OPTIONS.some(
                              (opt) => opt.value === mappedIcon
                            )
                              ? mappedIcon
                              : 'auto';
          
                            setEditingGreetingId(g.id);
                            setNewGreetingTitle(titleText);
                            setNewGreetingRole(roleText);
                            setNewGreetingName(authorName);
                            setNewGreetingIcon(safeIcon);
                            setNewGreetingMessage(g.message || '');
                            setConfirmingDeleteGreetingId(null);
                            setIsAddingGreeting(true);
                            setTimeout(() => {
                              greetingFormRef.current?.scrollIntoView({
                                behavior: 'smooth',
                                block: 'nearest'
                              });
                            }, 0);
                          };
          
                          return (
                            <div
                              key={g.id}
                              className={`p-3 rounded-xl border flex items-start justify-between gap-3 transition-colors ${
                                isEditingThis
                                  ? 'bg-amber-50/50 border-amber-400 ring-1 ring-amber-300'
                                  : 'bg-white border-slate-200/70'
                              }`}
                            >
                              <div className="min-w-0 flex items-start gap-2.5 flex-1">
                                {iconNode && (
                                  <span className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                                    {iconNode}
                                  </span>
                                )}
                                <div className="min-w-0 flex-1 space-y-1">
                                  {(titleText || authorLabel) && (
                                    <div className="font-black text-slate-800 text-xs flex items-center gap-2 flex-wrap">
                                      <span>{titleText || authorLabel}</span>
                                      {titleText && authorLabel && (
                                        <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-bold">
                                          {authorLabel}
                                        </span>
                                      )}
                                    </div>
                                  )}
                                  <p className="text-[11px] text-slate-600 font-medium line-clamp-2 whitespace-pre-wrap">
                                    {g.message}
                                  </p>
                                </div>
                              </div>
          
                              {onUpdateSettings && (
                                <div className="shrink-0 flex items-center gap-1">
                                  {confirmingDeleteGreetingId === g.id ? (
                                    <div className="flex items-center gap-1 bg-red-50 rounded p-1">
                                      <span className="text-[10px] text-red-700 font-bold">削除？</span>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          onUpdateSettings({
                                            greetings: arr.filter((x) => x.id !== g.id)
                                          });
                                          setConfirmingDeleteGreetingId(null);
                                          if (editingGreetingId === g.id) {
                                            setEditingGreetingId(null);
                                            setIsAddingGreeting(false);
                                            setNewGreetingTitle('');
                                            setNewGreetingRole('');
                                            setNewGreetingName('');
                                            setNewGreetingIcon('auto');
                                            setNewGreetingMessage('');
                                          }
                                        }}
                                        className="px-2 py-0.5 bg-red-600 hover:bg-red-700 text-white rounded text-[10px] font-black cursor-pointer"
                                      >
                                        はい
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmingDeleteGreetingId(null)}
                                        className="px-1.5 py-0.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded text-[10px] font-bold cursor-pointer"
                                      >
                                        ✕
                                      </button>
                                    </div>
                                  ) : (
                                    <>
                                      <button
                                        type="button"
                                        disabled={index === 0}
                                        onClick={() => moveGreeting(-1)}
                                        className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded disabled:opacity-30 cursor-pointer"
                                        title="上へ移動"
                                      >
                                        <ArrowUp className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        disabled={index === arr.length - 1}
                                        onClick={() => moveGreeting(1)}
                                        className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded disabled:opacity-30 cursor-pointer"
                                        title="下へ移動"
                                      >
                                        <ArrowDown className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={startEditGreeting}
                                        className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded cursor-pointer"
                                        title="メッセージを編集"
                                      >
                                        <Edit3 className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmingDeleteGreetingId(g.id)}
                                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded cursor-pointer"
                                        title="メッセージを削除"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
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
            <div className="space-y-4 text-xs">
              {moderationSuccess && (
                <div className="p-3 bg-purple-50 rounded-xl font-black text-purple-800 flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                  <span>{moderationSuccess}</span>
                </div>
              )}

              {(() => {
                const rawBanned = settings?.moderation?.bannedAuthors;
                const now = Date.now();
                const entries: { key: string; bannedUntil: number | null }[] = !rawBanned
                  ? []
                  : Array.isArray(rawBanned)
                  ? rawBanned.map((name) => ({ key: name, bannedUntil: null }))
                  : Object.entries(rawBanned)
                      .map(([k, rec]) => ({
                        key: k,
                        bannedUntil:
                          (rec as { bannedUntil?: number | null } | undefined)?.bannedUntil ?? null
                      }))
                      .filter(({ bannedUntil }) => bannedUntil === null || bannedUntil > now);

                const resolveLabel = (k: string) => {
                  const b = booths.find(
                    (item) => item.id === k || item.organization === k || item.name === k
                  );
                  if (b) return `${b.name}（${b.organization}）`;
                  const s = timeline.find((item) => item.id === k || item.performer === k);
                  if (s) return `${s.performer}「${s.title}」`;
                  return k;
                };

                return (
                  <div className="space-y-2">
                    <h4 className="font-black text-slate-800 flex items-center justify-between">
                      <span>現在制限中の投稿者一覧（{entries.length}件）</span>
                    </h4>

                    {entries.length === 0 ? (
                      <div className="p-6 bg-slate-50 rounded-xl text-center text-slate-400 font-bold">
                        現在、投稿制限を受けているユーザー・団体はいません（健全に運営中）
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        {entries.map(({ key, bannedUntil }) => (
                          <div
                            key={key}
                            className="p-3 bg-red-50 rounded-xl flex items-center justify-between gap-2"
                          >
                            <div className="flex items-center gap-2 flex-wrap min-w-0">
                              <span className="w-2 h-2 rounded-full bg-red-500 shrink-0" />
                              <span className="font-black text-red-950 truncate">
                                {resolveLabel(key)}
                              </span>
                              <span className="text-[10px] px-2 py-0.5 rounded bg-red-200 text-red-800 font-black whitespace-nowrap">
                                {bannedUntil === null
                                  ? '無期限の制限中'
                                  : `一時制限中（残り約${Math.ceil((bannedUntil - now) / 60000)}分）`}
                                {decorEmoji(' 🚫', showEmoji)}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                if (onToggleBanAuthor) {
                                  const label = resolveLabel(key);
                                  onToggleBanAuthor(key);
                                  setModerationSuccess(`「${label}」の制限を解除しました`);
                                  setTimeout(() => setModerationSuccess(''), 2500);
                                }
                              }}
                              className="px-3 py-1 bg-white hover:bg-slate-100 text-red-700 font-black rounded-lg whitespace-nowrap shrink-0 cursor-pointer text-[11px]"
                            >
                              制限を解除する
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          )}

          {/* ================= TAB: LOST ITEMS ================= */}
          {activeTab === 'lost_item' && currentUser.role === 'admin' && (
            <div className="space-y-4 text-xs">
              {lostSuccess && (
                <div className="p-3 bg-emerald-50 rounded-xl font-black text-emerald-800 flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{lostSuccess}</span>
                </div>
              )}

              <form onSubmit={handleRegisterLostItem} className="p-4 bg-slate-50 rounded-2xl space-y-3">
                <div className="font-black text-slate-800 text-xs sm:text-sm flex items-center gap-1.5">
                  <PackageSearch className="w-4 h-4 text-theme" />
                  <span>忘れ物・落とし物 新規登録</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    required
                    placeholder="品名（例: 黒色折りたたみ傘）"
                    value={lostTitle}
                    onChange={(e) => setLostTitle(e.target.value)}
                    className="p-2.5 bg-white rounded-xl font-bold"
                  />
                  <select
                    value={lostCategory}
                    onChange={(e) => setLostCategory(e.target.value as LostItemCategory)}
                    className="p-2.5 bg-white rounded-xl font-bold"
                  >
                    <option value="umbrella">
                      {decorEmoji('☔ ', showEmoji)}傘・レイングッズ
                    </option>
                    <option value="electronics">
                      {decorEmoji('📱 ', showEmoji)}電子機器・スマホ・充電器
                    </option>
                    <option value="wallet_card">
                      {decorEmoji('👛 ', showEmoji)}財布・定期・カード
                    </option>
                    <option value="stationery">
                      {decorEmoji('✏️ ', showEmoji)}文房具・ノート・筆箱
                    </option>
                    <option value="clothing">
                      {decorEmoji('👕 ', showEmoji)}衣類・タオル・帽子
                    </option>
                    <option value="keys_accessory">
                      {decorEmoji('🔑 ', showEmoji)}鍵・アクセサリー・装飾品
                    </option>
                    <option value="other">
                      {decorEmoji('📦 ', showEmoji)}その他
                    </option>
                  </select>
                  <input
                    placeholder="拾得場所（例: 体育館前通路）"
                    value={lostLocation}
                    onChange={(e) => setLostLocation(e.target.value)}
                    className="p-2.5 bg-white rounded-xl font-bold"
                  />
                  <input
                    placeholder="拾得時間（例: 13:20頃）"
                    value={lostTime}
                    onChange={(e) => setLostTime(e.target.value)}
                    className="p-2.5 bg-white rounded-xl font-bold"
                  />
                  <div className="sm:col-span-2">
                    <input
                      placeholder="保管場所（例: 本部総合案内所 本館1F）"
                      value={lostStorage}
                      onChange={(e) => setLostStorage(e.target.value)}
                      className="w-full p-2.5 bg-white rounded-xl font-bold"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2 bg-theme hover:bg-theme-dark text-white font-black rounded-xl cursor-pointer"
                  >
                    落とし物を登録する
                  </button>
                </div>
              </form>

              <div className="space-y-1.5">
                <h4 className="font-black text-slate-800">登録済み忘れ物一覧（返却対応）</h4>
                {lostItems.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 bg-slate-50 rounded-xl flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-black text-slate-800 flex items-center gap-2">
                        <span>{item.title}</span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                            item.status === 'stored'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {item.status === 'stored' ? '保管中' : '返却済'}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 font-medium">
                        場所: {item.foundLocation} | 保管: {item.storageLocation}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateLostItemStatus(
                          item.id,
                          item.status === 'stored' ? 'returned' : 'stored'
                        )
                      }
                      className="px-2.5 py-1 bg-white hover:bg-slate-100 rounded-lg font-bold text-slate-700 shrink-0 cursor-pointer"
                    >
                      {item.status === 'stored' ? '返却済みにする' : '保管中に戻す'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= TAB: EMERGENCY ANNOUNCEMENT ================= */}
          {activeTab === 'emergency' && currentUser.role === 'admin' && (
            <div className="space-y-4 text-xs">
              <form
                ref={annFormRef}
                onSubmit={handleSubmitEmergency}
                className={`space-y-3 p-4 rounded-2xl transition-colors ${
                  editingAnnId !== null
                    ? 'bg-amber-50/90 ring-1 ring-amber-300'
                    : 'bg-red-50/80'
                }`}
              >
                <div
                  className={`font-black text-xs sm:text-sm flex items-center justify-between gap-2 ${
                    editingAnnId !== null ? 'text-amber-900' : 'text-red-900'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    {editingAnnId !== null ? (
                      <Edit3 className="w-4 h-4 text-amber-600" />
                    ) : (
                      <Megaphone className="w-4 h-4 text-red-600" />
                    )}
                    <span>
                      {editingAnnId !== null
                        ? 'アナウンス内容の編集'
                        : '全端末への緊急アナウンス発信'}
                    </span>
                  </div>
                  {editingAnnId !== null && (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-amber-200/80 text-amber-900 font-black">
                      編集中
                    </span>
                  )}
                </div>
                <p
                  className={`text-[11px] font-medium ${
                    editingAnnId !== null ? 'text-amber-800' : 'text-red-800'
                  }`}
                >
                  {editingAnnId !== null
                    ? '変更を保存すると、来場者画面の上部バナーおよび通知センターの内容が更新されます。'
                    : '発信すると、すべての来場者画面の上部バナーおよび通知センターに即時通知されます。'}
                </p>

                {annSuccess && (
                  <div className="p-2.5 bg-white rounded-xl font-black text-emerald-800 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>{annSuccess}</span>
                  </div>
                )}

                <div className="space-y-2">
                  <input
                    required
                    placeholder="アナウンス件名（例: 【注意】ステージ一時中断のお知らせ）"
                    value={annTitle}
                    onChange={(e) => setAnnTitle(e.target.value)}
                    className="w-full p-2.5 bg-white rounded-xl font-bold"
                  />
                  <textarea
                    required
                    rows={3}
                    placeholder="詳細内容（例: 雨天のためステージを体育館へ変更します）"
                    value={annContent}
                    onChange={(e) => setAnnContent(e.target.value)}
                    className="w-full p-2.5 bg-white rounded-xl font-medium"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={annUrgency}
                      onChange={(e) =>
                        setAnnUrgency(e.target.value as 'normal' | 'important' | 'emergency')
                      }
                      className="p-2.5 bg-white rounded-xl font-bold"
                    >
                      <option value="important">
                        {decorEmoji('⚠️ ', showEmoji)}重要なお知らせ
                      </option>
                      <option value="emergency">
                        {decorEmoji('🚨 ', showEmoji)}緊急避難・安全連絡
                      </option>
                      <option value="normal">
                        {decorEmoji('📢 ', showEmoji)}通常アナウンス
                      </option>
                    </select>
                    <select
                      value={annCategory}
                      onChange={(e) =>
                        setAnnCategory(
                          e.target.value as
                            | 'safety'
                            | 'schedule_change'
                            | 'lost_item'
                            | 'general'
                        )
                      }
                      className="p-2.5 bg-white rounded-xl font-bold"
                    >
                      <option value="safety">安全・天候・避難</option>
                      <option value="schedule_change">ステージ日程変更</option>
                      <option value="lost_item">呼び出し・迷子</option>
                      <option value="general">全般連絡</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  {editingAnnId !== null && (
                    <button
                      type="button"
                      onClick={resetAnnouncementForm}
                      className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 font-bold rounded-xl cursor-pointer transition-colors"
                    >
                      キャンセル
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={!annTitle.trim() || !annContent.trim()}
                    className={`px-6 py-2 text-white font-black rounded-xl shadow-xs transition-all disabled:opacity-50 cursor-pointer ${
                      editingAnnId !== null
                        ? 'bg-amber-600 hover:bg-amber-700'
                        : 'bg-red-600 hover:bg-red-700'
                    }`}
                  >
                    {editingAnnId !== null ? '変更を保存' : 'アナウンスを発信'}
                  </button>
                </div>
              </form>

              <div className="space-y-2 pt-2">
                <h4 className="font-black text-slate-800">
                  発信済みお知らせ・緊急通知の編集・削除管理（{announcements.length}件）
                </h4>
                <div className="space-y-1.5">
                  {announcements.map((ann) => {
                    const isEditingThis = editingAnnId === ann.id;
                    return (
                      <div
                        key={ann.id}
                        className={`p-3 rounded-xl flex items-start justify-between gap-3 transition-colors ${
                          isEditingThis
                            ? 'bg-amber-50/70 ring-1 ring-amber-400'
                            : 'bg-slate-50'
                        }`}
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`text-[10px] font-black px-2 py-0.5 rounded ${
                                ann.urgency === 'emergency'
                                  ? 'bg-red-600 text-white'
                                  : ann.urgency === 'important'
                                  ? 'bg-amber-500 text-white'
                                  : 'bg-slate-200 text-slate-700'
                              }`}
                            >
                              {ann.urgency === 'emergency'
                                ? '緊急'
                                : ann.urgency === 'important'
                                ? '重要'
                                : '通常'}
                            </span>
                            <span className="font-black text-slate-900">{ann.title}</span>
                            <span className="text-[10px] text-slate-400 font-medium">
                              {ann.timestamp}
                            </span>
                          </div>
                          <p className="text-slate-600 text-[11px] font-medium line-clamp-2">
                            {ann.content}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {onUpdateAnnouncement && (
                            <button
                              type="button"
                              onClick={() => handleStartEditAnnouncement(ann)}
                              className="p-1.5 text-slate-400 hover:text-slate-800 hover:bg-white rounded-lg cursor-pointer"
                              title="お知らせを編集"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                          )}
                          {onDeleteAnnouncement && (
                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm(`お知らせ「${ann.title}」を削除しますか？`)) {
                                  if (editingAnnId === ann.id) {
                                    resetAnnouncementForm();
                                  }
                                  onDeleteAnnouncement(ann.id);
                                }
                              }}
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                              title="お知らせを削除"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
