import { FESTIVAL_OFFICIAL_GUIDE } from '../data/initialData';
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
  checkIsBanned
} from '../types';
import { CongestionBadge } from './CongestionBadge';
import {
  X,
  Sliders,
  PackageSearch,
  MessageSquare,
  Megaphone,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Upload,
  Lock,
  Store,
  ShieldCheck,
  Tag,
  Clock,
  MapPin,
  Utensils,
  Image as ImageIcon,
  Calendar,
  Award,
  Users,
  Radio,
  AlertTriangle,
  Sparkles,
  Check,
  KeyRound,
  Eye,
  EyeOff,
  Globe,
  Settings,
  ArrowUp,
  ArrowDown,
  Ban,
  ToggleLeft,
  ToggleRight,
  HelpCircle,
  Edit3,
  Play,
  Square
} from 'lucide-react';
import { soundManager } from '../utils/soundEffects';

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
      congestion?: CongestionLevel;
      waitTimeMinutes?: number;
      statusMessage?: string;
      description?: string;
      menuOrHighlights?: string[];
      menuItems?: MenuItem[];
      logoUrl?: string;
      logoIcon?: string;
      hasStamp?: boolean;
      sns?: {
        instagram?: string;
        twitter?: string;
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
  settings?: FestivalSettings;
  onUpdateSettings?: (updated: Partial<FestivalSettings>) => void;
  onToggleBanAuthor?: (authorName: string) => void;
}

const COMMON_ALLERGENS = ['卵', '乳', '小麦', 'そば', '落花生', 'えび', 'かに', '大豆', '豚肉', 'なし'];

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
  settings,
  onUpdateSettings,
  onToggleBanAuthor
}) => {
  // Determine default tab based on user role to avoid showing wrong tabs
  const defaultTab: StaffConsoleTab = (
    currentUser
      ? currentUser.role === 'stage_staff'
        ? 'schedule'
        : currentUser.role === 'booth_staff'
        ? 'booth'
        : (initialTab || 'booth')
      : (initialTab || 'booth')
  ) as StaffConsoleTab;

  const [activeTab, setActiveTab] = useState<StaffConsoleTab>(defaultTab);
  const prevIsOpenRef = useRef<boolean>(false);

  // Booth Tab state
  const effectiveBoothId =
    currentUser?.role === 'booth_staff' && currentUser.assignedBoothId
      ? currentUser.assignedBoothId
      : initialSelectedBoothId || booths[0]?.id || '';

  const [selectedBoothId, setSelectedBoothId] = useState<string>(effectiveBoothId);
  const [congestion, setCongestion] = useState<CongestionLevel>('moderate');
  const [waitTime, setWaitTime] = useState<number>(10);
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

// Admin New Booth Creation
  const [isCreatingBooth, setIsCreatingBooth] = useState(false);
  const [newBoothName, setNewBoothName] = useState('');
  const [newBoothOrg, setNewBoothOrg] = useState('');
  const [newBoothCategory, setNewBoothCategory] = useState<BoothCategory>('food');
  const [newBoothLocation, setNewBoothLocation] = useState('');
  const [newBoothDesc, setNewBoothDesc] = useState('');
  const [newBoothHasStamp, setNewBoothHasStamp] = useState(false);

  // Menu Item creation inside booth
  const [instagramUrl, setInstagramUrl] = useState('');
  const [twitterUrl, setTwitterUrl] = useState('');
  const [newMenuName, setNewMenuName] = useState('');
  const [newMenuPrice, setNewMenuPrice] = useState('');
  const [newMenuAllergens, setNewMenuAllergens] = useState<string[]>([]);
  const [newMenuAllergensText, setNewMenuAllergensText] = useState('');
  const [newMenuDesc, setNewMenuDesc] = useState('');
  const [isAddingMenu, setIsAddingMenu] = useState(false);

  // Stage Tab state
  const effectiveStageEventId =
    currentUser?.role === 'stage_staff' && currentUser.assignedStageEventId
      ? currentUser.assignedStageEventId
      : initialSelectedStageEventId || timeline[0]?.id || '';

  const [selectedStageEventId, setSelectedStageEventId] = useState<string>(effectiveStageEventId);
  const [stageStatus, setStageStatus] = useState<StageStatus>('preparing');
  const [stageDelayMinutes, setStageDelayMinutes] = useState<number>(0);
  const [stageStatusMessage, setStageStatusMessage] = useState<string>('');
  const [stageSaveSuccess, setStageSaveSuccess] = useState<string>('');

  // Stage Event Detail Edit States
  const [editingStageId, setEditingStageId] = useState<string | null>(null);
  const [editStageTitle, setEditStageTitle] = useState('');
  const [editStagePerformer, setEditStagePerformer] = useState('');
  const [editStageDay, setEditStageDay] = useState<1 | 2>(1);
  const [editStageStartTime, setEditStageStartTime] = useState('');
  const [editStageEndTime, setEditStageEndTime] = useState('');
  const [editStageVenueId, setEditStageVenueId] = useState<'gym1' | 'courtyard' | 'hall'>('gym1');
  const [editStageCategory, setEditStageCategory] = useState<string>('吹奏楽');
  const [editStageDesc, setEditStageDesc] = useState('');
  const [editStageHighlights, setEditStageHighlights] = useState('');

  // Stage Operations View States
  const [stageOpsVenueFilter, setStageOpsVenueFilter] = useState<'all' | 'gym' | 'courtyard' | 'hall'>('all');
  const [stageOpsDayFilter, setStageOpsDayFilter] = useState<1 | 2>(1);

  // Admin New Stage Event Creation
  const [isCreatingStageEvent, setIsCreatingStageEvent] = useState(false);
  const [newStageTitle, setNewStageTitle] = useState('');
  const [newStagePerformer, setNewStagePerformer] = useState('');
  const [newStageLocation, setNewStageLocation] = useState('体育館 メインステージ');
  const [newStageId, setNewStageId] = useState<'gym' | 'courtyard' | 'hall'>('gym');
  const [newStageDay, setNewStageDay] = useState<1 | 2>(1);
  const [newStageStartTime, setNewStageStartTime] = useState('14:00');
  const [newStageEndTime, setNewStageEndTime] = useState('14:40');
  const [newStageCategory, setNewStageCategory] = useState<'music' | 'dance' | 'theatre' | 'talk' | 'ceremony'>('music');
  const [newStageDesc, setNewStageDesc] = useState('');

  // Stamp Rally Tab State (Admin only, pure utilitarian)
  const [isCreatingStampSpot, setIsCreatingStampSpot] = useState(false);
  const [newSpotTitle, setNewSpotTitle] = useState('');
  const [newSpotLocation, setNewSpotLocation] = useState('');
  const [newSpotHint, setNewSpotHint] = useState('');
  const [newSpotCode, setNewSpotCode] = useState('');
  const [newSpotReward, setNewSpotReward] = useState('限定ステッカー');

  const [statParticipants, setStatParticipants] = useState(stampStats?.totalParticipants || 0);
  const [statCompletions, setStatCompletions] = useState(stampStats?.totalCompletions || 0);
  const [statPrizesRemaining, setStatPrizesRemaining] = useState(stampStats?.prizesRemaining || 88);
  const [statTotalPrizes, setStatTotalPrizes] = useState(stampStats?.totalPrizes || 500);
  const [statPrizeAlertThreshold, setStatPrizeAlertThreshold] = useState(stampStats?.prizeAlertThreshold || 15);
  const [stampSaveSuccess, setStampSaveSuccess] = useState('');

  // Sync stamp stats from props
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
  const [lostReporter, setLostReporter] = useState('');
  const [lostSuccess, setLostSuccess] = useState('');

  // Bulletin Tab state
  const [bulletinTag, setBulletinTag] = useState<'recommendation' | 'food' | 'stage_hype' | 'lost_item' | 'general'>('food');
  const [bulletinContent, setBulletinContent] = useState('');
  const [bulletinSuccess, setBulletinSuccess] = useState('');

  // Emergency Announcement Tab state (Admin only)
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annUrgency, setAnnUrgency] = useState<'normal' | 'important' | 'emergency'>('important');
  const [annCategory, setAnnCategory] = useState<'general' | 'lost_item' | 'schedule_change' | 'safety' | 'booth_news'>('safety');
  const [annSuccess, setAnnSuccess] = useState('');

  // Settings Tab State (Admin only)
  const [siteTitle, setSiteTitle] = useState(settings?.siteTitle || '第74回南高祭 公式ポータル');
  const [siteLogoText, setSiteLogoText] = useState(settings?.logoText || '祭');
  const [siteLogoUrl, setSiteLogoUrl] = useState<string | undefined>(settings?.logoUrl);
  const [themeColor, setThemeColor] = useState<'coral' | 'indigo' | 'emerald' | 'amber' | 'rose'>(settings?.themeColor || 'coral');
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
  const [publicHours, setPublicHours] = useState(settings?.publicHours || '9:00 - 16:00');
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

  // Hall Operation Settings
  const [hallOperationMode, setHallOperationMode] = useState<'auto_schedule' | 'manual' | 'paused'>(
    settings?.hallOperationMode || 'auto_schedule'
  );
  const [gymOperationMode, setGymOperationMode] = useState<'auto_schedule' | 'manual' | 'paused'>(
    settings?.gymOperationMode || 'manual'
  );
  const [courtyardOperationMode, setCourtyardOperationMode] = useState<'auto_schedule' | 'manual' | 'paused'>(
    settings?.courtyardOperationMode || 'manual'
  );
  const [hallCustomName, setHallCustomName] = useState<string>(settings?.hallCustomName || 'ホール');
  const [gymCustomName, setGymCustomName] = useState<string>(settings?.gymCustomName || '第1体育館');
  const [courtyardCustomName, setCourtyardCustomName] = useState<string>(settings?.courtyardCustomName || '中庭');

  const [settingsSuccess, setSettingsSuccess] = useState('');

  // Moderation state
  const [newBanAuthor, setNewBanAuthor] = useState('');
  const [moderationSuccess, setModerationSuccess] = useState('');

  // Stamp spot edit modal / editing state
  const [editingSpotId, setEditingSpotId] = useState<string | null>(null);
  const [editingSpotTitle, setEditingSpotTitle] = useState('');
  const [editingSpotLocation, setEditingSpotLocation] = useState('');
  const [editingSpotHint, setEditingSpotHint] = useState('');
  // In-line confirmation states to replace window.confirm (compatible with iFrames)
  const [confirmingDeleteBooth, setConfirmingDeleteBooth] = useState(false);
  const [confirmingDeleteStage, setConfirmingDeleteStage] = useState(false);
  const [confirmingDeletePostId, setConfirmingDeletePostId] = useState<string | null>(null);
  const [confirmingDeleteSpotId, setConfirmingDeleteSpotId] = useState<string | null>(null);
  const [confirmingDeleteAnnouncementId, setConfirmingDeleteAnnouncementId] = useState<string | null>(null);
  const [confirmingDeleteGreetingId, setConfirmingDeleteGreetingId] = useState<string | null>(null);

  // New greeting form states
  const [isAddingGreeting, setIsAddingGreeting] = useState(false);
  const [newGreetingTitle, setNewGreetingTitle] = useState('');
  const [newGreetingRole, setNewGreetingRole] = useState('');
  const [newGreetingName, setNewGreetingName] = useState('');
  const [newGreetingMessage, setNewGreetingMessage] = useState('');

  const [editingSpotCode, setEditingSpotCode] = useState('');
  const [editingSpotIcon, setEditingSpotIcon] = useState('🏆');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync settings when props change
  useEffect(() => {
    if (settings) {
      setSiteTitle(settings.siteTitle);
      setSiteLogoText(settings.logoText || '祭');
      setSiteLogoUrl(settings.logoUrl);
      setThemeColor(settings.themeColor || 'coral');
      setEditionNumber(settings.editionNumber);
      setSubTitle(settings.subTitle);
      setAcademicYear(settings.academicYear);
      setFooterTitle(settings.footerTitle);
      setFooterSubtitle(settings.footerSubtitle);
      setVotingFormUrl(settings.votingFormUrl || settings.voteFormUrl || '');
      setVotingButtonLabel(settings.votingButtonLabel || settings.voteFormLabel || '南高大賞 投票フォーム');
      setOpenHoursDay1(settings.openHoursDay1 || '7/11(土) 9:00 - 16:00');
      setOpenHoursDay2(settings.openHoursDay2 || '7/12(日) 9:00 - 15:30');
      setPublicHours(settings.publicHours || '9:00 - 16:00');
      setGymOperationMode(settings.gymOperationMode || 'manual');
      setCourtyardOperationMode(settings.courtyardOperationMode || 'manual');
      setHallOperationMode(settings.hallOperationMode || 'auto_schedule');
      setHallCustomName(settings.hallCustomName || 'ホール');
      setGymCustomName(settings.gymCustomName || '第1体育館');
      setCourtyardCustomName(settings.courtyardCustomName || '中庭');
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
  const currentBooth = booths.find((b) => b.id === selectedBoothId) || booths[0];
  const currentStageEvent = timeline.find((t) => t.id === selectedStageEventId) || timeline[0];

    useEffect(() => {
        if (currentBooth) {
          setCongestion(currentBooth.congestion);
          setWaitTime(currentBooth.waitTimeMinutes);
          setStatusMessage(currentBooth.statusMessage || '');
          setDescriptionText(currentBooth.description || '');
          setMenuItems(currentBooth.menuItems || []);
          setHighlightsText((currentBooth.menuOrHighlights || []).join(', '));
          setEditingMenuId(null);
          setLogoUrl(currentBooth.logoUrl);
          setLogoIcon(currentBooth.logoIcon || '🎪');
          setHasStamp(Boolean(currentBooth.hasStamp));
          setInstagramUrl(currentBooth.sns?.instagram || '');
          setTwitterUrl(currentBooth.sns?.twitter || '');
        }
      }, [selectedBoothId, currentBooth?.id, currentBooth?.congestion, isOpen]);

  // Map Pin Picker states (for editing & creating booths)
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
  const pickerDragRef = useRef<{ startX: number; startY: number; moved: boolean } | null>(null);

  React.useEffect(() => {
    if (currentBooth) {
      setPinFloor(currentBooth.floor || 1);
      setPinCoords(currentBooth.mapCoordinates);
    }
  }, [currentBooth?.id]);

  
  useEffect(() => {
    if (currentStageEvent) {
      setStageStatus(currentStageEvent.status || 'preparing');
      setStageDelayMinutes(currentStageEvent.delayMinutes || 0);
      setStageStatusMessage(currentStageEvent.statusMessage || '');
    }
  }, [selectedStageEventId, currentStageEvent?.id, isOpen]);

 useEffect(() => {
    if (!isOpen) return;
    if (initialSelectedBoothId && currentUser?.role !== 'booth_staff') {
      setActiveTab('booth');
      setSelectedBoothId(initialSelectedBoothId);
    }
  }, [isOpen, initialSelectedBoothId, currentUser?.role]);

  useEffect(() => {
    const justOpened = isOpen && !prevIsOpenRef.current;
    prevIsOpenRef.current = isOpen;

    if (!justOpened || !currentUser) return;

    if (currentUser.role === 'booth_staff') {
      setActiveTab('booth');
      if (currentUser.assignedBoothId) {
        setSelectedBoothId(currentUser.assignedBoothId);
      }
    } else if (currentUser.role === 'stage_staff') {
      setActiveTab('schedule');
      const targetId = initialSelectedStageEventId || currentUser.assignedStageEventId;
      if (targetId) {
        setSelectedStageEventId(targetId);
        const assignedEv = timeline.find((t) => t.id === targetId);
        if (assignedEv) {
          setStageOpsDayFilter(assignedEv.day);
          const vId = (assignedEv.stageId as string) === 'gym' ? 'gym1' : assignedEv.stageId;
          setStageOpsVenueFilter(vId as any);
          handleStartEditStageDetail(assignedEv);
        }
      }
    } else {
      if (initialTab) setActiveTab(initialTab);
      if (initialSelectedBoothId) setSelectedBoothId(initialSelectedBoothId);
      if (initialSelectedStageEventId) {
        setSelectedStageEventId(initialSelectedStageEventId);
        const targetEv = timeline.find((t) => t.id === initialSelectedStageEventId);
        if (targetEv) {
          setStageOpsDayFilter(targetEv.day);
          const vId = (targetEv.stageId as string) === 'gym' ? 'gym1' : targetEv.stageId;
          setStageOpsVenueFilter(vId as any);
          handleStartEditStageDetail(targetEv);
        }
      }
    }
  }, [isOpen, currentUser, initialTab, initialSelectedBoothId, initialSelectedStageEventId]);

  if (!isOpen) return null;

  // Not logged in gatekeeper
  if (!currentUser) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
        <div className="bg-white rounded-3xl max-w-md w-full p-6 text-center space-y-4 shadow-xl border-4 border-[#4ECDC4]">
          <div className="w-14 h-14 rounded-2xl bg-[#FFF0F0] flex items-center justify-center mx-auto text-[#FF6B6B] border-2 border-[#FF6B6B]/40">
            <Lock className="w-7 h-7" />
          </div>
          <h3 className="font-black text-xl text-[#2F2F2F]">関係者・係員ログインが必要です</h3>
          <p className="text-xs text-slate-600 leading-relaxed font-medium">
            混雑更新、完売管理、公演進行、パスワード変更は関係者専用の機能です。
          </p>
          <div className="flex gap-2 pt-2">
            <button
              onClick={onClose}
              className="w-full py-2.5 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-200 cursor-pointer"
            >
              閉じる
            </button>
            <button
              onClick={() => {
                onClose();
                onOpenLogin();
              }}
              className="w-full py-2.5 bg-[#2F2F2F] text-[#FFE66D] text-xs font-bold rounded-xl hover:bg-black cursor-pointer"
            >
              ログイン画面を開く
            </button>
          </div>
        </div>
      </div>
    );
  }

// --- Handlers for Booth management ---
  const handleSaveBooth = () => {
    if (!currentBooth) return;
    const parsedHighlights = highlightsText
      .split(/[,、]/)
      .map((s) => s.trim())
      .filter(Boolean);

const ig = instagramUrl.trim();
    const tw = twitterUrl.trim();

    onUpdateBooth(currentBooth.id, {
      congestion,
      waitTimeMinutes: waitTime,
      statusMessage: statusMessage.trim() || '混雑状況を更新しました',
      description: descriptionText.trim(),
      menuOrHighlights: parsedHighlights,
      menuItems,
      logoUrl,
      logoIcon,
      hasStamp,
      floor: pinFloor,
      mapCoordinates: pinCoords,
      sns: ig || tw ? { instagram: ig || undefined, twitter: tw || undefined } : undefined
    });

    setBoothSaveSuccess('ブース情報（混雑・スタンプ設定・ロゴ）を保存しました');
    setTimeout(() => setBoothSaveSuccess(''), 2500);
  };
  
  const handleToggleSoldOut = (menuId: string) => {
    const updated = menuItems.map((m) =>
      m.id === menuId ? { ...m, isSoldOut: !m.isSoldOut } : m
    );
    setMenuItems(updated);
    onUpdateBooth(selectedBoothId, { menuItems: updated });
    soundManager.playClick();
  };

  const handleDeleteMenuItem = (menuId: string) => {
    const updated = menuItems.filter((m) => m.id !== menuId);
    setMenuItems(updated);
    onUpdateBooth(selectedBoothId, { menuItems: updated });
  };

  const formatPriceWithYen = (raw: string) => {
    const cleaned = raw.trim().replace(/^[¥￥]/, '').replace(/円$/, '').trim();
    if (!cleaned) return '¥0';
    return `¥${cleaned}`;
  };

  const handleAddNewMenuItem = (e: React.FormEvent) => {
    e.preventDefault();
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

    const updated = [...menuItems, newItem];
    setMenuItems(updated);
    onUpdateBooth(selectedBoothId, { menuItems: updated });

    setNewMenuName('');
    setNewMenuPrice('');
    setNewMenuAllergens([]);
    setNewMenuAllergensText('');
    setNewMenuDesc('');
    setIsAddingMenu(false);
  };

  const handlePasteLogo = async () => {
    try {
      const items = await navigator.clipboard.read();
      for (const item of items) {
        const imageType = item.types.find((t) => t.startsWith('image/'));
        if (imageType) {
          const blob = await item.getType(imageType);
          const reader = new FileReader();
          reader.onload = () => {
            const result = reader.result as string;
            setLogoUrl(result);
            if (currentBooth) {
              onUpdateBooth(selectedBoothId, { logoUrl: result });
            }
          };
          reader.readAsDataURL(blob);
          return;
        }
      }
      alert('クリップボードに画像が見つかりませんでした。画像をコピーしてから押してください。');
    } catch {
      alert('画像の貼り付けが許可されていません。ブラウザのクリップボード権限を確認してください。');
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setLogoUrl(dataUrl);
      if (currentBooth) {
        onUpdateBooth(selectedBoothId, { logoUrl: dataUrl });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateBooth = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBoothName.trim() || !onAddNewBooth) return;

    const newBooth: Booth = {
      id: `booth-${Date.now()}`,
      name: newBoothName.trim(),
      organization: newBoothOrg.trim() || '有志団体',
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
      menuItems: [],
      logoIcon: '🎪',
      congestion: 'vacant',
      waitTimeMinutes: 0,
      statusMessage: 'オープンしました！ぜひお越しください！',
      lastUpdated: new Date().toISOString(),
      hasStamp: newBoothHasStamp,
      stampSecretCode: `ST-${Math.floor(1000 + Math.random() * 9000)}`,
      favoriteCount: 0
    };

    onAddNewBooth(newBooth);
    setSelectedBoothId(newBooth.id);
    setNewBoothName('');
    setNewBoothOrg('');
    setNewBoothLocation('');
    setNewBoothHighlights('');
    setNewBoothHasStamp(false);
    setIsCreatingBooth(false);
    soundManager.playSuccess();
  };
  
  const handleDeleteCurrentBooth = () => {
    if (!currentBooth || !onDeleteBooth) return;
    onDeleteBooth(currentBooth.id);
    const remaining = booths.filter((b) => b.id !== currentBooth.id);
    if (remaining.length > 0) {
      setSelectedBoothId(remaining[0].id);
    }
    setConfirmingDeleteBooth(false);
    setBoothSaveSuccess('ブースを削除しました');
  };

  // 場所名（locationName）から階数と校内マップ上の正確な中心座標（0〜100%）を自動判定
  const resolveAutoPinFromLocation = (
    locationText: string
  ): { floor: number; coords: { x: number; y: number } } | null => {
    const text = locationText.replace(/\s+/g, '');
    if (!text) return null;

    // SVG座標 (0..1040, 0..680) を正規化座標 (0..100%) に変換するヘルパー
    const toNorm = (svgX: number, svgY: number) => ({
      x: Math.round(((svgX - 70) / 900) * 1000) / 10,
      y: Math.round(((svgY - 50) / 560) * 1000) / 10
    });

    // --- 5F (5F1〜5F8, 多目的5A/5B, 5Fホール, 飲食会場) ---
    if (text.includes('5F8') || text.includes('5-8')) return { floor: 5, coords: toNorm(190, 119) };
    if (text.includes('多目的5B')) return { floor: 5, coords: toNorm(190, 197) };
    if (text.includes('5F7') || text.includes('5-7')) return { floor: 5, coords: toNorm(275, 123) };
    if (text.includes('5F6') || text.includes('5-6')) return { floor: 5, coords: toNorm(357, 123) };
    if (text.includes('5Fホール') || text.includes('5階ホール')) return { floor: 5, coords: toNorm(520, 123) };
    if (text.includes('5F3') || text.includes('5-3')) return { floor: 5, coords: toNorm(683, 123) };
    if (text.includes('5F2') || text.includes('5-2')) return { floor: 5, coords: toNorm(764, 123) };
    if (text.includes('5F1') || text.includes('5-1')) return { floor: 5, coords: toNorm(850, 119) };
    if (text.includes('多目的5A')) return { floor: 5, coords: toNorm(850, 197) };

    // --- 4F (4F1〜4F8, 多目的4A/4B, 4Fホール) ---
    if (text.includes('4F8') || text.includes('4-8')) return { floor: 4, coords: toNorm(190, 119) };
    if (text.includes('多目的4B')) return { floor: 4, coords: toNorm(190, 197) };
    if (text.includes('4F7') || text.includes('4-7')) return { floor: 4, coords: toNorm(275, 123) };
    if (text.includes('4F6') || text.includes('4-6')) return { floor: 4, coords: toNorm(357, 123) };
    if (text.includes('4F5') || text.includes('4-5')) return { floor: 4, coords: toNorm(438, 123) };
    if (text.includes('4Fホール') || text.includes('4階ホール')) return { floor: 4, coords: toNorm(520, 123) };
    if (text.includes('4F4') || text.includes('4-4')) return { floor: 4, coords: toNorm(601, 123) };
    if (text.includes('4F3') || text.includes('4-3')) return { floor: 4, coords: toNorm(683, 123) };
    if (text.includes('4F2') || text.includes('4-2')) return { floor: 4, coords: toNorm(764, 123) };
    if (text.includes('4F1') || text.includes('4-1')) return { floor: 4, coords: toNorm(850, 119) };
    if (text.includes('多目的4A')) return { floor: 4, coords: toNorm(850, 197) };

    
    // --- 3F (3F1〜3F8, 多目的3A/3B, 調理, 被服, 第1視聴覚, 音楽, 社会科, 3Fホール) ---
    if (text.includes('3F8') || text.includes('3-8')) return { floor: 3, coords: toNorm(190, 119) };
    if (text.includes('多目的3B')) return { floor: 3, coords: toNorm(190, 197) };
    if (text.includes('3F7') || text.includes('3-7')) return { floor: 3, coords: toNorm(275, 123) };
    if (text.includes('3F6') || text.includes('3-6')) return { floor: 3, coords: toNorm(357, 123) };
    if (text.includes('3F5') || text.includes('3-5')) return { floor: 3, coords: toNorm(438, 123) };
    if (text.includes('3Fホール') || text.includes('3階ホール')) return { floor: 3, coords: toNorm(520, 123) };
    if (text.includes('3F4') || text.includes('3-4')) return { floor: 3, coords: toNorm(601, 123) };
    if (text.includes('3F3') || text.includes('3-3')) return { floor: 3, coords: toNorm(683, 123) };
    if (text.includes('3F2') || text.includes('3-2')) return { floor: 3, coords: toNorm(764, 123) };
    if (text.includes('3F1') || text.includes('3-1')) return { floor: 3, coords: toNorm(850, 119) };
    if (text.includes('多目的3A')) return { floor: 3, coords: toNorm(850, 197) };
    if (text.includes('調理')) return { floor: 3, coords: toNorm(250, 312) };
    if (text.includes('被服')) return { floor: 3, coords: toNorm(250, 427) };
    if (text.includes('視聴覚')) return { floor: 3, coords: toNorm(520, 348) };
    if (text.includes('音楽')) return { floor: 3, coords: toNorm(520, 445) };
    if (text.includes('社会')) return { floor: 3, coords: toNorm(790, 427) };

    // --- 2F (化学, 生物, 物理, 地学, 理科講義, 英語, 情報, 作法, 会議室, 2Fホール) ---
    if (text.includes('生徒会') || text.includes('放送')) return { floor: 2, coords: toNorm(252, 123) };
    if (text.includes('作法')) return { floor: 2, coords: toNorm(367, 123) };
    if (text.includes('2Fホール') || text.includes('2階ホール')) return { floor: 2, coords: toNorm(520, 132) };
    if (text.includes('会議室A') || text.includes('会議室B') || text.includes('会議室C')) return { floor: 2, coords: toNorm(672, 123) };
    if (text.includes('学習室')) return { floor: 2, coords: toNorm(787, 123) };
    if (text.includes('化学')) return { floor: 2, coords: toNorm(262, 280) };
    if (text.includes('生物')) return { floor: 2, coords: toNorm(262, 415) };
    if (text.includes('物理')) return { floor: 2, coords: toNorm(378, 290) };
    if (text.includes('地学')) return { floor: 2, coords: toNorm(378, 415) };
    if (text.includes('理科講義')) return { floor: 2, coords: toNorm(520, 345) };
    if (text.includes('英語')) return { floor: 2, coords: toNorm(520, 445) };
    if (text.includes('情報')) return { floor: 2, coords: toNorm(662, 345) };
    if (text.includes('記念館')) return { floor: 2, coords: toNorm(862, 570) };

    // --- 1F (第1体育館, 第2体育館, 格技場, 書道, 工芸, 美術, 図書, 1Fホール, ロータリー/屋台, 食堂, 資料展示) ---
    if (text.includes('第2体育館') || text.includes('第二体育館')) return { floor: 1, coords: toNorm(96, 140) };
    if (text.includes('格技') || text.includes('柔剣道')) return { floor: 1, coords: toNorm(96, 250) };
    if (text.includes('第1体育館') || text.includes('第一体育館') || text.includes('体育館') || text.includes('ステージ')) {
      return { floor: 1, coords: toNorm(115, 415) };
    }
    if (text.includes('書道')) return { floor: 1, coords: toNorm(367, 123) };
    if (text.includes('1Fホール') || text.includes('1階ホール')) return { floor: 1, coords: toNorm(530, 130) };
    if (text.includes('工芸')) return { floor: 1, coords: toNorm(695, 123) };
    if (text.includes('美術')) return { floor: 1, coords: toNorm(812, 123) };
    if (text.includes('図書')) return { floor: 1, coords: toNorm(375, 370) };
    if (text.includes('ロータリー') || text.includes('屋台') || text.includes('前庭') || text.includes('屋外')) {
      return { floor: 1, coords: toNorm(530, 395) };
    }
    if (text.includes('食堂')) return { floor: 1, coords: toNorm(725, 565) };
    if (text.includes('資料展示')) return { floor: 1, coords: toNorm(892, 575) };

    return null;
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
      // Converts screen click directly into 0..1040 x 0..680 SVG coordinates regardless of aspect ratio or zoom
      const svgPt = pt.matrixTransform(ctm.inverse());

      const normX = Math.min(Math.max(Math.round(((svgPt.x - 70) / 900) * 1000) / 10, 0), 100);
      const normY = Math.min(Math.max(Math.round(((svgPt.y - 50) / 560) * 1000) / 10, 0), 100);
      soundManager.playPop();
      onChangeCoords({ x: normX, y: normY });
    };

    const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
      pickerDragRef.current = {
        startX: e.clientX - pickerPan.x,
        startY: e.clientY - pickerPan.y,
        moved: false
      };
    };

    const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
      if (!pickerDragRef.current) return;
      const dx = e.clientX - (pickerDragRef.current.startX + pickerPan.x);
      const dy = e.clientY - (pickerDragRef.current.startY + pickerPan.y);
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

    return (
      <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2.5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <label className="text-xs font-black text-slate-700 flex items-center gap-1.5">
            <span>📍 校内マップ上のピン位置（タップで配置）</span>
          </label>
          <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200">
            {[1, 2, 3, 4, 5].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => onChangeFloor(f)}
                className={`px-2.5 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${
                  floor === f ? 'bg-[#FF6B6B] text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {f}F
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between flex-wrap gap-2 text-[11px]">
          {coords ? (
            <span className="font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
              ✅ {floor}F にピン配置中（X: {coords.x}%, Y: {coords.y}%）
            </span>
          ) : (
            <span className="font-bold text-slate-500 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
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
                    soundManager.playPop();
                    onChangeFloor(resolved.floor);
                    onChangeCoords(resolved.coords);
                  } else {
                    alert(`「${locationHint}」に一致する教室が見つかりませんでした。下のマップを直接タップして配置してください。`);
                  }
                }}
                className="px-2.5 py-1 bg-[#4ECDC4]/20 hover:bg-[#4ECDC4]/30 text-[#00796B] font-black rounded-lg border border-[#4ECDC4] cursor-pointer"
              >
                ✨ 「{locationHint}」へ自動配置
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

        <div className="relative bg-slate-900 rounded-xl p-1.5 border-2 border-[#4ECDC4] overflow-hidden">
          {/* Picker Zoom Controls */}
          <div className="absolute top-3 right-3 z-20 flex items-center gap-1 bg-slate-800/90 backdrop-blur-xs p-1 rounded-lg border border-white/20 text-white text-xs font-bold">
            <button
              type="button"
              onClick={() => setPickerZoom((z) => Math.min(z + 0.5, 3.5))}
              className="px-2 py-1 hover:bg-white/20 rounded cursor-pointer"
              title="拡大"
            >
              ＋
            </button>
            <span className="px-1 text-[10px] font-mono">{Math.round(pickerZoom * 100)}%</span>
            <button
              type="button"
              onClick={() => {
                setPickerZoom((z) => {
                  const next = Math.max(z - 0.5, 1);
                  if (next === 1) setPickerPan({ x: 0, y: 0 });
                  return next;
                });
              }}
              className="px-2 py-1 hover:bg-white/20 rounded cursor-pointer"
              title="縮小"
            >
              −
            </button>
            {pickerZoom > 1 && (
              <button
                type="button"
                onClick={() => {
                  setPickerZoom(1);
                  setPickerPan({ x: 0, y: 0 });
                }}
                className="px-1.5 py-1 text-[10px] bg-white/15 hover:bg-white/25 rounded cursor-pointer"
              >
                リセット
              </button>
            )}
          </div>

          <div className="w-full h-60 sm:h-72 overflow-hidden flex items-center justify-center touch-none">
            <div
              style={{
                transform: `translate(${pickerPan.x}px, ${pickerPan.y}px) scale(${pickerZoom})`,
                transformOrigin: 'center center'
              }}
              className="w-full h-full flex items-center justify-center"
            >
              <svg
                viewBox="0 0 1040 680"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                className="w-full h-full bg-[#F1F5F9] rounded-lg cursor-crosshair select-none"
              >
                <text x="36" y="54" fill="#0F172A" fontSize="28" fontWeight="900">{floor}F</text>
                <text x="90" y="52" fill="#475569" fontSize="13" fontWeight="800">
                  配置したい教室・場所をタップ（＋ボタンで拡大・ドラッグで移動）
                </text>

                {/* 1F schematic */}
                {floor === 1 && (
                  <g>
                    <rect x="155" y="158" width="710" height="36" fill="#FEF9C3" />
                    <rect x="155" y="128" width="24" height="185" fill="#FEF9C3" />
                    <rect x="303" y="158" width="32" height="382" fill="#FEF9C3" />
                    <rect x="728" y="158" width="32" height="382" fill="#FEF9C3" />
                    <rect x="38" y="88" width="117" height="106" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                    <text x="96" y="145" fontSize="12" fontWeight="900" textAnchor="middle">第2体育館</text>
                    <rect x="38" y="218" width="117" height="64" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                    <text x="96" y="255" fontSize="11" fontWeight="900" textAnchor="middle">格技場</text>
                    <rect x="38" y="306" width="142" height="220" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                    <text x="115" y="420" fontSize="13" fontWeight="900" textAnchor="middle">第1体育館</text>

                    <rect x="220" y="88" width="85" height="70" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                    <text x="262" y="127" fontSize="10" fontWeight="800" textAnchor="middle">体育職員室</text>
                    <rect x="305" y="88" width="125" height="70" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                    <text x="367" y="127" fontSize="12" fontWeight="900" textAnchor="middle">書道教室</text>
                    <path d="M 430 158 A 100 72 0 0 1 630 158 Z" fill="#FFFBEB" stroke="#D97706" strokeWidth="2" />
                    <text x="530" y="132" fontSize="13" fontWeight="900" textAnchor="middle">1F ホール</text>
                    <rect x="630" y="88" width="130" height="70" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                    <text x="695" y="127" fontSize="12" fontWeight="900" textAnchor="middle">工芸教室</text>
                    <rect x="760" y="88" width="105" height="70" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                    <text x="812" y="127" fontSize="12" fontWeight="900" textAnchor="middle">美術教室</text>

                    <rect x="228" y="215" width="75" height="315" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                    <text x="265" y="365" fontSize="10" fontWeight="700" textAnchor="middle">ボイラー・クラブ室</text>
                    <rect x="335" y="235" width="80" height="275" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
                    <text x="375" y="375" fontSize="12" fontWeight="900" textAnchor="middle">図書室</text>
                    <ellipse cx="530" cy="395" rx="82" ry="112" fill="#ECFDF5" stroke="#059669" strokeWidth="2" />
                    <text x="530" y="395" fontSize="12" fontWeight="900" textAnchor="middle">正面ロータリー・屋台</text>
                    <rect x="645" y="235" width="83" height="275" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                    <text x="686" y="375" fontSize="11" fontWeight="900" textAnchor="middle">校長室・事務室</text>
                    <rect x="760" y="215" width="85" height="315" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                    <text x="802" y="310" fontSize="11" fontWeight="900" textAnchor="middle">保健室・会議室D</text>
                    <circle cx="725" cy="565" r="42" fill="#FFFBEB" stroke="#D97706" strokeWidth="2" />
                    <text x="725" y="570" fontSize="11" fontWeight="900" textAnchor="middle">食堂</text>
                    <rect x="835" y="545" width="115" height="65" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                    <text x="892" y="582" fontSize="11" fontWeight="800" textAnchor="middle">資料展示室</text>
                  </g>
                )}

                {/* 2F schematic */}
                {floor === 2 && (
                  <g>
                    <rect x="200" y="158" width="640" height="36" fill="#FEF9C3" />
                    <rect x="305" y="158" width="32" height="342" fill="#FEF9C3" />
                    <rect x="703" y="158" width="32" height="342" fill="#FEF9C3" />
                    <rect x="200" y="88" width="105" height="70" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                    <text x="252" y="127" fontSize="10" fontWeight="900" textAnchor="middle">生徒会・放送</text>
                    <rect x="305" y="88" width="125" height="70" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                    <text x="367" y="127" fontSize="11" fontWeight="800" textAnchor="middle">作法室</text>
                    <path d="M 430 158 A 90 66 0 0 1 610 158 Z" fill="#FFFBEB" stroke="#D97706" strokeWidth="2" />
                    <text x="520" y="132" fontSize="13" fontWeight="900" textAnchor="middle">2F ホール</text>
                    <rect x="610" y="88" width="125" height="70" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                    <text x="672" y="127" fontSize="11" fontWeight="800" textAnchor="middle">会議室A・B・C</text>
                    <rect x="735" y="88" width="105" height="70" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                    <text x="787" y="127" fontSize="11" fontWeight="900" textAnchor="middle">学習室</text>

                    <rect x="220" y="218" width="85" height="265" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
                    <text x="262" y="340" fontSize="11" fontWeight="900" textAnchor="middle">化学・生物</text>
                    <rect x="337" y="235" width="82" height="240" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
                    <text x="378" y="340" fontSize="11" fontWeight="900" textAnchor="middle">物理・地学</text>
                    <ellipse cx="520" cy="345" rx="76" ry="48" fill="#F0FDF4" stroke="#16A34A" strokeWidth="2" />
                    <text x="520" y="350" fontSize="11" fontWeight="900" textAnchor="middle">理科講義室</text>
                    <ellipse cx="520" cy="445" rx="76" ry="44" fill="#F0FDF4" stroke="#16A34A" strokeWidth="2" />
                    <text x="520" y="450" fontSize="11" fontWeight="900" textAnchor="middle">英語教室</text>
                    <rect x="621" y="235" width="82" height="240" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                    <text x="662" y="340" fontSize="11" fontWeight="900" textAnchor="middle">情報教室</text>
                    <rect x="735" y="218" width="85" height="265" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                    <text x="777" y="340" fontSize="11" fontWeight="900" textAnchor="middle">職員室・進路室</text>
                  </g>
                )}

                {/* 3F schematic */}
                {floor === 3 && (
                  <g>
                    <rect x="235" y="158" width="570" height="36" fill="#FEF9C3" />
                    <rect x="295" y="158" width="32" height="342" fill="#FEF9C3" />
                    <rect x="713" y="158" width="32" height="342" fill="#FEF9C3" />
                    <rect x="145" y="80" width="90" height="78" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                    <text x="190" y="124" fontSize="12" fontWeight="900" textAnchor="middle">3F8</text>
                    <rect x="145" y="158" width="90" height="78" fill="#F8FAFC" stroke="#1E293B" strokeWidth="2" />
                    <text x="190" y="202" fontSize="11" fontWeight="900" textAnchor="middle">多目的3B</text>
                    {['3F7', '3F6', '3F5', '3Fホール', '3F4', '3F3', '3F2'].map((label, idx) => {
                      const x = 235 + idx * 81.4;
                      return (
                        <g key={label}>
                          <rect x={x} y="88" width="79.4" height="70" fill={label === '3Fホール' ? '#FFFBEB' : '#FFFFFF'} stroke="#1E293B" strokeWidth="2" />
                          <text x={x + 39.7} y="127" fontSize="11" fontWeight="900" textAnchor="middle">{label}</text>
                        </g>
                      );
                    })}
                    <rect x="805" y="80" width="90" height="78" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                    <text x="850" y="124" fontSize="12" fontWeight="900" textAnchor="middle">3F1</text>
                    <rect x="805" y="158" width="90" height="78" fill="#F8FAFC" stroke="#1E293B" strokeWidth="2" />
                    <text x="850" y="202" fontSize="11" fontWeight="900" textAnchor="middle">多目的3A</text>
                    <rect x="205" y="255" width="90" height="230" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                    <text x="250" y="370" fontSize="11" fontWeight="900" textAnchor="middle">調理・被服</text>
                    <ellipse cx="520" cy="348" rx="76" ry="46" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
                    <text x="520" y="353" fontSize="11" fontWeight="900" textAnchor="middle">第1視聴覚室</text>
                    <ellipse cx="520" cy="445" rx="76" ry="44" fill="#FDF2F8" stroke="#DB2777" strokeWidth="2" />
                    <text x="520" y="450" fontSize="11" fontWeight="900" textAnchor="middle">音楽教室</text>
                    <rect x="745" y="255" width="90" height="230" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                    <text x="790" y="370" fontSize="11" fontWeight="900" textAnchor="middle">社会科・職員室</text>
                  </g>
                )}

                {/* 4F & 5F schematic (same Y & height as 3F) */}
                {(floor === 4 || floor === 5) && (
                  <g>
                    <rect x="235" y="158" width="570" height="36" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
                    <rect x="145" y="80" width="90" height="78" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                    <text x="190" y="124" fontSize="12" fontWeight="900" textAnchor="middle">{floor === 4 ? '4F8' : '5F8'}</text>
                    <rect x="145" y="158" width="90" height="78" fill="#F8FAFC" stroke="#1E293B" strokeWidth="2" />
                    <text x="190" y="202" fontSize="11" fontWeight="900" textAnchor="middle">{floor === 4 ? '多目的4B' : '多目的5B'}</text>
                    {(floor === 4
                      ? ['4F7', '4F6', '4F5', '4Fホール', '4F4', '4F3', '4F2']
                      : ['5F7', '5F6', '飲食会場', '5Fホール', '飲食会場', '5F3', '5F2']
                    ).map((label, idx) => {
                      const x = 235 + idx * 81.4;
                      return (
                        <g key={idx}>
                          <rect x={x} y="88" width="79.4" height="70" fill={label.includes('ホール') ? '#FFFBEB' : '#FFFFFF'} stroke="#1E293B" strokeWidth="2" />
                          <text x={x + 39.7} y="127" fontSize="11" fontWeight="900" textAnchor="middle">{label}</text>
                        </g>
                      );
                    })}
                    <rect x="805" y="80" width="90" height="78" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                    <text x="850" y="124" fontSize="12" fontWeight="900" textAnchor="middle">{floor === 4 ? '4F1' : '5F1'}</text>
                    <rect x="805" y="158" width="90" height="78" fill="#F8FAFC" stroke="#1E293B" strokeWidth="2" />
                    <text x="850" y="202" fontSize="11" fontWeight="900" textAnchor="middle">{floor === 4 ? '多目的4A' : '多目的5A'}</text>
                  </g>
                )}
                {/* Pin marker preview ONLY when coords are set */}
                {coords && (
                  <g transform={`translate(${pinSvgX}, ${pinSvgY})`}>
                    <circle r="24" fill="#FF6B6B" opacity="0.3" />
                    <circle r="15" fill="#FF6B6B" stroke="#FFFFFF" strokeWidth="3" />
                    <text x="0" y="5" fill="#FFFFFF" fontSize="12" fontWeight="900" textAnchor="middle">📍</text>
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
    // Automatically calculate delay: current clock minutes vs scheduled start time minutes
    let computedDelay = 0;
    try {
      const parts = event.startTime.split(':');
      if (parts.length >= 2) {
        const schedH = parseInt(parts[0], 10);
        const schedM = parseInt(parts[1], 10);
        const now = new Date();
        const currentTotal = now.getHours() * 60 + now.getMinutes();
        const schedTotal = schedH * 60 + schedM;
        computedDelay = Math.max(0, currentTotal - schedTotal);
      }
    } catch {
      computedDelay = event.delayMinutes || 0;
    }

    soundManager.playPop();
    if (onUpdateStageEvent) {
      onUpdateStageEvent(event.id, {
        status: 'in_progress',
        delayMinutes: computedDelay,
        statusMessage: '🔴 只今本番ステージ進行中！'
      });
    }
    setStageSaveSuccess(`「${event.performer}」の公演を開始しました（遅延: +${computedDelay}分 自動計算）`);
    setTimeout(() => setStageSaveSuccess(''), 3000);
  };

  const handleQuickEndStage = (event: TimelineEvent) => {
    soundManager.playCelebration();
    if (onUpdateStageEvent) {
      onUpdateStageEvent(event.id, {
        status: 'ended',
        statusMessage: '本公演は終了いたしました。ありがとうございました！'
      });
    }
    setStageSaveSuccess(`「${event.performer}」の公演を終了に設定しました`);
    setTimeout(() => setStageSaveSuccess(''), 3000);
  };

  const handleQuickPreparingStage = (event: TimelineEvent) => {
    soundManager.playPop();
    if (onUpdateStageEvent) {
      onUpdateStageEvent(event.id, {
        status: 'preparing',
        statusMessage: '開場前・準備中'
      });
    }
    setStageSaveSuccess(`「${event.performer}」を準備中に戻しました`);
    setTimeout(() => setStageSaveSuccess(''), 3000);
  };

  const handleQuickAdjustDelay = (event: TimelineEvent, delta: number) => {
    const newDelay = Math.max(0, (event.delayMinutes || 0) + delta);
    if (onUpdateStageEvent) {
      onUpdateStageEvent(event.id, {
        delayMinutes: newDelay
      });
    }
    setStageSaveSuccess(`遅延時間を ${newDelay}分 に更新しました`);
    setTimeout(() => setStageSaveSuccess(''), 2500);
  };

  const handleQuickResetDelay = (event: TimelineEvent) => {
    if (onUpdateStageEvent) {
      onUpdateStageEvent(event.id, {
        delayMinutes: 0
      });
    }
    setStageSaveSuccess(`定刻通りの進行（遅れ0分）にリセットしました`);
    setTimeout(() => setStageSaveSuccess(''), 2500);
  };

  const handleQuickUpdateMessage = (event: TimelineEvent, message: string) => {
    if (onUpdateStageEvent) {
      onUpdateStageEvent(event.id, {
        statusMessage: message
      });
    }
    setStageSaveSuccess(`来場者向けメッセージを更新しました`);
    setTimeout(() => setStageSaveSuccess(''), 2000);
  };

 const handleSaveStageEvent = () => {
    if (!currentStageEvent || !onUpdateStageEvent) return;

    onUpdateStageEvent(selectedStageEventId, {
      status: stageStatus,
      delayMinutes: Number(stageDelayMinutes) || 0,
      statusMessage: stageStatusMessage.trim() || undefined
    });

    setStageSaveSuccess('公演の進行状況（ステータス・遅延）を更新しました');
    setTimeout(() => setStageSaveSuccess(''), 2500);
  };

  const handleStartEditStageDetail = (ev: TimelineEvent) => {
    setEditingStageId(ev.id);
    setEditStageTitle(ev.title);
    setEditStagePerformer(ev.performer);
    setEditStageDay(ev.day);
    setEditStageStartTime(ev.startTime);
    setEditStageEndTime(ev.endTime);
    const normalizedVenue =
      (ev.stageId as string) === 'gym' ? 'gym1' : (ev.stageId as 'gym1' | 'courtyard' | 'hall');
    setEditStageVenueId(normalizedVenue || 'gym1');
    setEditStageCategory(ev.category || '吹奏楽');
    setEditStageDesc(ev.description || '');
    setEditStageHighlights((ev.highlights || []).join(', '));
  };

  const handleSaveStageDetail = (eventId: string) => {
    const parsedHighlights = editStageHighlights
      .split(/[,、]/)
      .map((s) => s.trim())
      .filter(Boolean);

    onUpdateStageEvent(eventId, {
      title: editStageTitle.trim(),
      performer: editStagePerformer.trim(),
      description: editStageDesc.trim(),
      highlights: parsedHighlights
    });

    setEditingStageId(null);
    soundManager.playSuccess();
  };

  const handleCreateStageEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStageTitle.trim() || !onAddNewStageEvent) return;

    const newEv: TimelineEvent = {
      id: `time-${Date.now()}`,
      title: newStageTitle.trim(),
      performer: newStagePerformer.trim() || '出演団体',
      stageLocation: newStageLocation.trim(),
      stageId: newStageId,
      day: newStageDay,
      startTime: newStageStartTime.trim(),
      endTime: newStageEndTime.trim(),
      category: newStageCategory,
      description: newStageDesc.trim() || '素晴らしいステージ発表をお届けします！',
      highlights: ['必見パフォーマンス', '熱気あふれるステージ'],
      status: 'preparing',
      delayMinutes: 0,
      statusMessage: '新設公演です'
    };

    onAddNewStageEvent(newEv);
    setSelectedStageEventId(newEv.id);
    setIsCreatingStageEvent(false);
    setNewStageTitle('');
    setNewStagePerformer('');
    setNewStageDesc('');
    setStageSaveSuccess(`🎉 新規公演「${newEv.title}」を登録しました！`);
    setTimeout(() => setStageSaveSuccess(''), 3000);
  };

  const handleDeleteCurrentStageEvent = () => {
    if (!currentStageEvent || !onDeleteStageEvent) return;
    onDeleteStageEvent(currentStageEvent.id);
    const remaining = timeline.filter((t) => t.id !== currentStageEvent.id);
    if (remaining.length > 0) {
      setSelectedStageEventId(remaining[0].id);
    }
    setConfirmingDeleteStage(false);
    setStageSaveSuccess('公演を削除しました');
    setTimeout(() => setStageSaveSuccess(''), 2500);
  };

  // --- Handlers for Stamp Rally (Utilitarian & Manual Prize Adjustments) ---
  const handleAdjustPrizesRemaining = (delta: number) => {
    const nextVal = Math.max(0, (statPrizesRemaining || 0) + delta);
    setStatPrizesRemaining(nextVal);
    soundManager.playPop();
    if (onUpdateStampStats) {
      onUpdateStampStats({
        prizesRemaining: nextVal,
        totalPrizes: statTotalPrizes,
        prizeAlertThreshold: statPrizeAlertThreshold,
        lastUpdated: `${new Date().getHours()}:${String(new Date().getMinutes()).padStart(2, '0')} 更新`
      });
    }
    setStampSaveSuccess(`景品残数を ${nextVal} 個に更新しました`);
    setTimeout(() => setStampSaveSuccess(''), 2000);
  };

  const handleUpdateDirectPrizesRemaining = (newCount: number) => {
    const nextVal = Math.max(0, newCount);
    setStatPrizesRemaining(nextVal);
    if (onUpdateStampStats) {
      onUpdateStampStats({
        prizesRemaining: nextVal,
        totalPrizes: statTotalPrizes,
        prizeAlertThreshold: statPrizeAlertThreshold,
        lastUpdated: `${new Date().getHours()}:${String(new Date().getMinutes()).padStart(2, '0')} 更新`
      });
    }
  };

  const handleUpdatePrizeAlertThreshold = (threshold: number) => {
    const nextVal = Math.max(0, threshold);
    setStatPrizeAlertThreshold(nextVal);
    if (onUpdateStampStats) {
      onUpdateStampStats({
        prizeAlertThreshold: nextVal,
        prizesRemaining: statPrizesRemaining,
        totalPrizes: statTotalPrizes
      });
    }
  };

  const handleUpdateTotalPrizes = (total: number) => {
    const nextVal = Math.max(0, total);
    setStatTotalPrizes(nextVal);
    if (onUpdateStampStats) {
      onUpdateStampStats({
        totalPrizes: nextVal,
        prizesRemaining: statPrizesRemaining,
        prizeAlertThreshold: statPrizeAlertThreshold
      });
    }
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
    setStampSaveSuccess(`🎉 新規スタンプスポット「${newSpot.title}」を追加しました！`);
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
  const handleSubmitBulletin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulletinContent.trim()) return;

    // 1. 投稿制限（BAN）チェック（管理コンソールからの貫通を防止）
    if (currentUser.role !== 'admin') {
      const rawBanned = settings?.moderation?.bannedAuthors;
      const keysToCheck = [
        currentUser.assignedBoothId,
        currentUser.assignedStageEventId,
        currentUser.displayName,
        currentUser.name,
        currentUser.assignedBoothName,
        currentBooth?.organization,
        currentBooth?.name
      ].filter(Boolean) as string[];

      const isBanned = keysToCheck.some((k) => checkIsBanned(rawBanned, k));
      if (isBanned) {
        alert('⚠️ 運営委員会により投稿が一時制限されています。');
        return;
      }

      // 2. 連投インターバル制限チェック
      const limitMins = settings?.moderation?.globalRateLimitMinutes || 0;
      if (limitMins > 0) {
        const limitMs = limitMins * 60 * 1000;
        const lastPostKey = `minami_last_post_${currentUser.username || currentUser.name}`;
        const lastPostTime = Number(localStorage.getItem(lastPostKey) || '0');
        const now = Date.now();
        if (now - lastPostTime < limitMs) {
          const remainingMin = Math.ceil((limitMs - (now - lastPostTime)) / 60000);
          alert(`⚠️ 連投制限中: 前回の投稿から ${limitMins}分間 は再投稿できません（残り約 ${remainingMin}分）。`);
          return;
        }
      }
    }

    const authorName =
      currentUser.role === 'admin'
        ? '南高祭運営委員会'
        : currentUser.role === 'booth_staff'
        ? (currentBooth ? `${currentBooth.organization}「${currentBooth.name}」` : currentUser.displayName)
        : currentUser.role === 'stage_staff'
        ? currentUser.displayName
        : '関係者スタッフ';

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

    onAddBulletinPost({
      authorName,
      posterType: currentUser.role === 'admin' ? 'admin' : currentUser.role === 'booth_staff' ? 'booth' : 'stage',
      role,
      category,
      tag: bulletinTag.startsWith('#') ? bulletinTag : `#${bulletinTag}`,
      content: bulletinContent.trim(),
      relatedBoothId:
        currentUser.role === 'booth_staff' ? (currentUser.assignedBoothId || selectedBoothId) : undefined,
      relatedStageEventId:
        currentUser.role === 'stage_staff' ? (currentUser.assignedStageEventId || selectedStageEventId) : undefined
    });

    try {
      const lastPostKey = `minami_last_post_${currentUser.username || currentUser.name}`;
      localStorage.setItem(lastPostKey, String(Date.now()));
    } catch {}

    setBulletinContent('');
    setBulletinSuccess('掲示板に投稿しました');
    setTimeout(() => setBulletinSuccess(''), 2500);
  };

  // Filter accessible posts for deletion in Bulletin tab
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
  const handleSubmitEmergency = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annContent.trim()) return;

    onAddAnnouncement({
      title: annTitle.trim(),
      content: annContent.trim(),
      urgency: annUrgency,
      category: annCategory
    });

    soundManager.playEmergencyAlert();
    setAnnTitle('');
    setAnnContent('');
    setAnnSuccess('全端末へアナウンスを発信しました');
    setTimeout(() => setAnnSuccess(''), 2500);
  };

  

  return (
    <div
      id="staff-console-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div className="bg-white rounded-3xl w-full max-w-6xl h-[90vh] sm:h-[88vh] flex flex-col shadow-2xl border-4 border-[#4ECDC4] overflow-hidden text-[#2F2F2F]">
        {/* Utilitarian Plain Header */}
        <div className="px-4 sm:px-6 py-3 bg-[#2F2F2F] text-white flex items-center justify-between shrink-0 border-b-2 border-slate-700">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-slate-800 flex items-center justify-center text-[#FFE66D]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs sm:text-sm font-black flex items-center gap-2">
                <span>関係者管理コンソール</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-700 text-[#FFE66D]">
                  {currentUser.role === 'admin'
                    ? '南高祭運営委員会（全権限）'
                    : currentUser.role === 'stage_staff'
                    ? '公演・ステージ担当'
                    : 'ブース担当'}
                </span>
              </div>
              <p className="text-[11px] text-slate-300 font-medium">
                ログイン中: {currentUser.displayName}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-200 transition-colors cursor-pointer"
            aria-label="閉じる"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation (STRICTLY ROLE-FILTERED) */}
        <div className="bg-slate-100 px-3 sm:px-5 pt-2.5 pb-1.5 md:pb-2 border-b border-slate-200 flex md:flex-wrap items-center gap-1.5 overflow-x-auto md:overflow-x-visible whitespace-nowrap shrink-0 text-xs font-black">
          {/* Booth Staff or Admin: Booth Tab */}
          {(currentUser.role === 'admin' || currentUser.role === 'booth_staff') && (
            <button
              onClick={() => setActiveTab('booth')}
              className={`shrink-0 whitespace-nowrap px-3.5 py-2.5 rounded-t-xl flex items-center gap-1.5 transition-colors border-t-2 border-x-2 cursor-pointer ${
                activeTab === 'booth'
                  ? 'bg-white border-slate-300 text-slate-900 -mb-px shadow-xs'
                  : 'bg-transparent border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <Sliders className="w-4 h-4 shrink-0 text-slate-600" />
              <span>ブース管理</span>
            </button>
          )}

          {/* Stage Staff or Admin: Stage Tab */}
          {(currentUser.role === 'admin' || currentUser.role === 'stage_staff') && (
            <button
              onClick={() => setActiveTab('schedule')}
              className={`shrink-0 whitespace-nowrap px-3.5 py-2.5 rounded-t-xl flex items-center gap-1.5 transition-colors border-t-2 border-x-2 cursor-pointer ${
                activeTab === 'schedule'
                  ? 'bg-white border-slate-300 text-slate-900 -mb-px shadow-xs'
                  : 'bg-transparent border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <Calendar className="w-4 h-4 shrink-0 text-slate-600" />
              <span>公演進行</span>
            </button>
          )}

          {/* Bulletin Tab for everyone */}
          <button
            onClick={() => setActiveTab('bulletin')}
            className={`shrink-0 whitespace-nowrap px-3.5 py-2.5 rounded-t-xl flex items-center gap-1.5 transition-colors border-t-2 border-x-2 cursor-pointer ${
              activeTab === 'bulletin'
                ? 'bg-white border-slate-300 text-slate-900 -mb-px shadow-xs'
                : 'bg-transparent border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <MessageSquare className="w-4 h-4 shrink-0 text-slate-600" />
            <span>掲示板管理</span>
          </button>

          {/* Admin Only Tabs */}
          {currentUser.role === 'admin' && (
            <>
              <button
                onClick={() => setActiveTab('settings')}
                className={`shrink-0 whitespace-nowrap px-3.5 py-2.5 rounded-t-xl flex items-center gap-1.5 transition-colors border-t-2 border-x-2 cursor-pointer ${
                  activeTab === 'settings'
                    ? 'bg-white border-slate-300 text-teal-700 -mb-px shadow-xs font-black'
                    : 'bg-transparent border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
              >
                <Globe className="w-4 h-4 shrink-0 text-teal-600" />
                <span>全体設定</span>
              </button>

              <button
                onClick={() => setActiveTab('moderation')}
                className={`shrink-0 whitespace-nowrap px-3.5 py-2.5 rounded-t-xl flex items-center gap-1.5 transition-colors border-t-2 border-x-2 cursor-pointer ${
                  activeTab === 'moderation'
                    ? 'bg-white border-slate-300 text-purple-700 -mb-px shadow-xs font-black'
                    : 'bg-transparent border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
              >
                <Ban className="w-4 h-4 shrink-0 text-purple-600" />
                <span>投稿制限</span>
              </button>

              <button
                onClick={() => setActiveTab('stamp')}
                className={`shrink-0 whitespace-nowrap px-3.5 py-2.5 rounded-t-xl flex items-center gap-1.5 transition-colors border-t-2 border-x-2 cursor-pointer ${
                  activeTab === 'stamp'
                    ? 'bg-white border-slate-300 text-[#FF6B6B] -mb-px shadow-xs'
                    : 'bg-transparent border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
              >
                <Award className="w-4 h-4 shrink-0 text-[#FF6B6B]" />
                <span>スタンプ・景品</span>
              </button>

              <button
                onClick={() => setActiveTab('lost_item')}
                className={`shrink-0 whitespace-nowrap px-3.5 py-2.5 rounded-t-xl flex items-center gap-1.5 transition-colors border-t-2 border-x-2 cursor-pointer ${
                  activeTab === 'lost_item'
                    ? 'bg-white border-slate-300 text-slate-900 -mb-px shadow-xs'
                    : 'bg-transparent border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
              >
                <PackageSearch className="w-4 h-4 shrink-0 text-slate-600" />
                <span>忘れ物管理</span>
              </button>

              <button
                onClick={() => setActiveTab('emergency')}
                className={`shrink-0 whitespace-nowrap px-3.5 py-2.5 rounded-t-xl flex items-center gap-1.5 transition-colors border-t-2 border-x-2 cursor-pointer ${
                  activeTab === 'emergency'
                    ? 'bg-white border-slate-300 text-red-600 -mb-px shadow-xs'
                    : 'bg-transparent border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
              >
                <Megaphone className="w-4 h-4 shrink-0 text-red-600" />
                <span>緊急アナウンス</span>
              </button>
            </>
          )}
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-5 overflow-y-auto [scrollbar-gutter:stable] space-y-4 flex-1">
          {/* ================= TAB: BOOTH MANAGEMENT ================= */}
          {activeTab === 'booth' && (currentUser.role === 'admin' || currentUser.role === 'booth_staff') && (
            <div className="space-y-4">
              {boothSaveSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-xs font-black text-emerald-800 flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{boothSaveSuccess}</span>
                </div>
              )}

              {/* Booth Selector (Admin can switch or create; Staff is locked to their booth) */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black text-slate-700 flex items-center gap-1.5">
                    <Store className="w-4 h-4 text-[#FF6B6B]" />
                    <span>対象ブース</span>
                  </label>
                 {currentUser.role === 'admin' && !isDirectBoothEdit && (
                    <button
                      onClick={() => setIsCreatingBooth((p) => !p)}
                      className="px-2.5 py-1 bg-[#2F2F2F] text-white hover:bg-black rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>新規ブース追加</span>
                    </button>
                  )}
                </div>

                {currentUser.role === 'admin' && !isDirectBoothEdit ? (
                  <select
                    value={selectedBoothId}
                    onChange={(e) => setSelectedBoothId(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm font-bold text-slate-800 focus:ring-2 focus:ring-[#4ECDC4]"
                  >
                    {booths.map((b) => (
                      <option key={b.id} value={b.id}>
                        [{b.organization}] {b.name} ({b.locationName})
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm font-black text-slate-900">
                    [{currentBooth?.organization}] {currentBooth?.name} ({currentBooth?.locationName})
                  </div>
                )}

                {/* Moderation restriction indicator for this booth */}
                {currentBooth && (
                  <div className="flex items-center justify-between pt-1 border-t border-slate-200 text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="text-slate-600 font-bold text-[11px]">掲示板投稿ステータス:</span>
                      {checkIsBanned(settings?.moderation?.bannedAuthors, currentBooth.organization) ||
                      checkIsBanned(settings?.moderation?.bannedAuthors, currentBooth.name) ? (
                        <span className="text-[10px] font-black px-2 py-0.5 rounded bg-red-100 text-red-800 flex items-center gap-1">
                          <Ban className="w-3 h-3" /> 制限中（投稿不可）
                        </span>
                      ) : (
                        <span className="text-[10px] font-black px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 flex items-center gap-1">
                          <Check className="w-3 h-3" /> 正常（投稿可能）
                        </span>
                      )}
                    </div>

                    {currentUser.role === 'admin' && onToggleBanAuthor && (
                      <button
                        type="button"
                        onClick={() => onToggleBanAuthor(currentBooth.organization)}
                        className="text-[11px] font-bold text-purple-700 hover:underline cursor-pointer"
                      >
                        {checkIsBanned(settings?.moderation?.bannedAuthors, currentBooth.organization)
                          ? '制限を解除する'
                          : 'この団体に投稿制限をかける'}
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* New Booth Form Modal / Collapse for Admin */}
              {isCreatingBooth && currentUser.role === 'admin' && (
                <form onSubmit={handleCreateBooth} className="p-4 bg-amber-50/60 border-2 border-amber-300 rounded-2xl space-y-3 animate-in fade-in">
                  <div className="font-black text-xs sm:text-sm text-amber-900 flex items-center gap-1.5">
                    <Plus className="w-4 h-4" />
                    <span>新規出展団体（ブース）登録</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <input
                      required
                      placeholder="ブース名"
                      value={newBoothName}
                      onChange={(e) => setNewBoothName(e.target.value)}
                      className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                    />
                    <input
                      required
                      placeholder="団体名（クラス・部活・有志名）"
                      value={newBoothOrg}
                      onChange={(e) => setNewBoothOrg(e.target.value)}
                      className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                    />
                    <select
                      value={newBoothCategory}
                      onChange={(e) => setNewBoothCategory(e.target.value as BoothCategory)}
                      className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                    >
                      <option value="food">🍜 飲食・食品模擬店</option>
                      <option value="attraction">🎯 アトラクション・縁日</option>
                      <option value="exhibition">🎨 展示・体験・文化部</option>
                      <option value="stage">🎤 ステージ</option>
                      <option value="rest">☕ 休憩・カフェ</option>
                    </select>
                    <input
                      placeholder="配置場所（本館 2F 等）"
                      value={newBoothLocation}
                      onChange={(e) => setNewBoothLocation(e.target.value)}
                      className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                    />
                    <input
                      placeholder="サービス内容・特徴タグ（カンマ「,」区切り 例: Meta Quest 3使用, ランキング表示）"
                      value={newBoothHighlights}
                      onChange={(e) => setNewBoothHighlights(e.target.value)}
                      className="sm:col-span-2 p-2 bg-white border border-slate-300 rounded-xl font-bold"
                    />
                    <label className="sm:col-span-2 flex items-center gap-2 p-2 bg-white border border-slate-300 rounded-xl font-bold text-amber-900 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newBoothHasStamp}
                        onChange={(e) => setNewBoothHasStamp(e.target.checked)}
                        className="rounded text-amber-600 focus:ring-amber-500"
                      />
                      <span>スタンプラリー対象施設にする</span>
                    </label>

                    <div className="sm:col-span-2">
                      {renderPinPickerMap(
                        newBoothFloor,
                        setNewBoothFloor,
                        newBoothPinCoords,
                        setNewBoothPinCoords,
                        newBoothLocation
                      )}
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                      {renderPinPickerMap(
                        newBoothFloor,
                        setNewBoothFloor,
                        newBoothPinCoords,
                        setNewBoothPinCoords,
                        newBoothLocation
                      )}
                    </div>

                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsCreatingBooth(false)}
                      className="px-3 py-1.5 bg-slate-200 text-slate-700 text-xs font-bold rounded-lg cursor-pointer"
                    >
                      キャンセル
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-black rounded-lg cursor-pointer"
                    >
                      ブースを登録
                    </button>
                  </div>
                </form>
              )}

              {/* Admin Bulk Close All Booths */}
              {currentUser?.role === 'admin' && onCloseAllBooths && (
                <div className="p-3 bg-purple-50 border border-purple-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-black text-purple-900">全体公開終了・一括ステータス変更</p>
                    <p className="text-[11px] font-bold text-purple-700">
                      全団体のステータスを「完売 / 終了」に一括変更します
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm('全団体のステータスを一括で「完売 / 終了」に変更しますか？')) {
                        soundManager.playPop();
                        onCloseAllBooths();
                        setCongestion('sold_out');
                        setWaitTime(0);
                        setStatusMessage('本日の一般公開は終了しました');
                        setBoothSaveSuccess('全団体を一括で「完売 / 終了」に更新しました');
                        setTimeout(() => setBoothSaveSuccess(''), 3000);
                      }
                    }}
                    className="px-3.5 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-black shadow-xs transition-all active:scale-95 shrink-0 cursor-pointer"
                  >
                    🟣 全団体を一括で終了にする
                  </button>
                </div>
              )}

              {/* Congestion Level Standard Selector (Strictly normal sized, no huge icons) */}
              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-700">混雑状況（リアルタイム反映）</label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-xs font-bold">
                  {[
                    { id: 'vacant', label: '🟢 空いている', color: 'border-[#4ECDC4] text-[#00796B] bg-[#E8F8F5]' },
                    { id: 'moderate', label: '🟡 やや混雑', color: 'border-[#FFE66D] text-[#8B4513] bg-[#FFFDE7]' },
                    { id: 'crowded', label: '🟠 混雑中', color: 'border-[#FFA07A] text-[#E65100] bg-[#FFF3E0]' },
                    { id: 'very_crowded', label: '🔴 大行列', color: 'border-[#FF6B6B] text-[#C62828] bg-[#FFF0F0]' },
                    { id: 'sold_out', label: '🟣 完売 / 終了', color: 'border-[#BA68C8] text-[#6A1B9A] bg-[#F3E5F5]' }
                  ].map((level) => (
                    <button
                      key={level.id}
                      type="button"
                      onClick={() => {
                        const targetId = currentBooth?.id || selectedBoothId;
                        const nextCongestion = level.id as CongestionLevel;
                        soundManager.playPop();
                        setCongestion(nextCongestion);
                        if (targetId) {
                          if (!selectedBoothId) setSelectedBoothId(targetId);
                          onUpdateBooth(targetId, { congestion: nextCongestion });
                          setBoothSaveSuccess(`混雑状況を「${level.label}」に即時反映しました`);
                          setTimeout(() => setBoothSaveSuccess(''), 2000);
                        }
                      }}
                      className={`p-2 rounded-xl border-2 transition-all text-center cursor-pointer ${level.color} ${
                        congestion === level.id ? 'ring-2 ring-slate-800 font-black shadow-xs' : 'opacity-65 hover:opacity-100'
                      }`}
                    >
                      {level.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Wait Time & Status Message */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-black text-slate-700">待ち時間（分）</label>
                  <input
                    type="number"
                    min="0"
                    max="180"
                    step="5"
                    value={waitTime}
                    onChange={(e) => setWaitTime(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm font-bold mt-1"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-black text-slate-700">来場者へのお知らせ・状況一言</label>
                  <input
                    type="text"
                    value={statusMessage}
                    onChange={(e) => setStatusMessage(e.target.value)}
                    placeholder="例: 只今焼き立てをご提供中！残りわずかです"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm font-bold mt-1"
                  />
                </div>
                
                {/* Booth Description */}
                <div className="sm:col-span-3 space-y-1.5">
                  <label className="text-xs font-black text-slate-700">
                    企画紹介・説明文
                  </label>
                  <textarea
                    rows={2}
                    value={descriptionText}
                    onChange={(e) => setDescriptionText(e.target.value)}
                    placeholder="例: ご希望の文字を葉書に筆で書いて無料でお渡しします。ぜひ1F書道教室にお越しください！"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm font-bold text-slate-800"
                  />
                </div>

                {/* Service / Feature Tags (menuOrHighlights) */}
                <div className="sm:col-span-3 space-y-1.5">
                  <label className="text-xs font-black text-slate-700">
                    サービス内容・特徴タグ（カンマ「,」区切りで複数入力）
                  </label>
                  <input
                    value={highlightsText}
                    onChange={(e) => setHighlightsText(e.target.value)}
                    placeholder="例: Meta Quest 3使用, ランキング表示, 自作ゲーム体験"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm font-bold text-slate-800"
                  />
                  <p className="text-[11px] text-slate-500 font-medium">
                    ※詳細画面に「✓ タグ名」のバッジとして表示されます（下の「変更を保存」で反映）
                  </p>
                </div>
              </div>

              {/* Map Pin Location Picker */}
              {renderPinPickerMap(
                pinFloor,
                setPinFloor,
                pinCoords,
                setPinCoords,
                currentBooth?.locationName
              )}

              {/* Custom Logo Image Upload */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                <label className="text-xs font-black text-slate-700 flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-[#4ECDC4]" />
                  <span>ブースロゴ・写真画像の設定</span>
                </label>
                <div className="flex items-center gap-3">
                  <div className="w-32 h-16 rounded-2xl bg-white border-2 border-dashed border-slate-300 flex items-center justify-center overflow-hidden shrink-0">
                    {logoUrl ? (
                      <img src={logoUrl} alt="Logo" className="w-full h-full object-contain" />
                    ) : (
                      <span className="text-2xl">{logoIcon || '🎪'}</span>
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
                        className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 rounded-xl font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>画像を選択</span>
                      </button>
                      <button
                        type="button"
                        onClick={handlePasteLogo}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>📋 画像を貼り付け</span>
                      </button>
                    </div>
                    {logoUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setLogoUrl(undefined);
                          if (currentBooth) onUpdateBooth(selectedBoothId, { logoUrl: undefined });
                        }}
                        className="text-[11px] text-red-600 font-bold hover:underline cursor-pointer block"
                      >
                        画像を削除
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Map Pin Location Picker */}
              {renderPinPickerMap(pinFloor, setPinFloor, pinCoords, setPinCoords)}

              {/* SNS Links Settings */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2.5">
                <label className="text-xs font-black text-slate-700 block">
                  公式SNSリンク（設定すると一覧・詳細にアイコンが表示されます）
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
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-800"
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
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-800"
                    />
                  </div>
                </div>
              </div>
              
              {/* Stamp Rally Target Setting */}
              <div className="p-3.5 bg-amber-50/60 border border-amber-200 rounded-2xl">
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
                      soundManager.playClick();
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                      hasStamp
                        ? 'bg-amber-600 text-white shadow-xs'
                        : 'bg-white border border-slate-300 text-slate-600 hover:bg-slate-100'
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
                    <Utensils className="w-4 h-4 text-amber-600" />
                    <span>メニュー・商品一覧（完売設定）</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsAddingMenu((p) => !p)}
                    className="px-2.5 py-1 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>メニュー追加</span>
                  </button>
                </div>

                {isAddingMenu && (
                  <form onSubmit={handleAddNewMenuItem} className="p-3 bg-white border border-slate-200 rounded-xl space-y-2 text-xs animate-in fade-in">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="text-[11px] font-bold text-slate-600">商品名</label>
                        <input
                          required
                          placeholder="例: 特製たこ焼き 6個入"
                          value={newMenuName}
                          onChange={(e) => setNewMenuName(e.target.value)}
                          className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-bold mt-0.5"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-600">価格（数字のみで自動¥付与・空欄は¥0）</label>
                        <input
                          placeholder="例: 400"
                          value={newMenuPrice}
                          onChange={(e) => setNewMenuPrice(e.target.value)}
                          className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-bold mt-0.5"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-600">紹介文</label>
                      <input
                        placeholder="例: 焼きたて熱々！特製ソースたっぷり"
                        value={newMenuDesc}
                        onChange={(e) => setNewMenuDesc(e.target.value)}
                        className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-medium mt-0.5"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-600">アレルギー表示（カンマ「,」区切り）</label>
                      <input
                        placeholder="例: 卵, 乳, 小麦（未入力の場合は なし）"
                        value={newMenuAllergensText}
                        onChange={(e) => setNewMenuAllergensText(e.target.value)}
                        className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-bold mt-0.5"
                      />
                    </div>
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setIsAddingMenu(false)}
                        className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded-lg font-bold cursor-pointer"
                      >
                        キャンセル
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 bg-[#2F2F2F] text-white rounded-lg font-bold cursor-pointer"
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
                          className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs"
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
                                className="px-2.5 py-1 rounded-lg font-bold text-xs bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 cursor-pointer"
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
                            <div className="pt-2 border-t border-slate-200 space-y-2 bg-white p-2.5 rounded-lg">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <div>
                                  <label className="text-[11px] font-bold text-slate-600">商品名</label>
                                  <input
                                    value={editMenuName}
                                    onChange={(e) => setEditMenuName(e.target.value)}
                                    className="w-full p-1.5 border border-slate-300 rounded-lg font-bold mt-0.5"
                                  />
                                </div>
                                <div>
                                  <label className="text-[11px] font-bold text-slate-600">価格</label>
                                  <input
                                    value={editMenuPrice}
                                    onChange={(e) => setEditMenuPrice(e.target.value)}
                                    className="w-full p-1.5 border border-slate-300 rounded-lg font-bold mt-0.5"
                                  />
                                </div>
                              </div>
                              <div>
                                <label className="text-[11px] font-bold text-slate-600">紹介文</label>
                                <input
                                  value={editMenuDesc}
                                  onChange={(e) => setEditMenuDesc(e.target.value)}
                                  placeholder="例: 焼きたて熱々！特製ソースたっぷり"
                                  className="w-full p-1.5 border border-slate-300 rounded-lg font-medium mt-0.5"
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
                                  className="w-full p-1.5 border border-slate-300 rounded-lg font-bold mt-0.5"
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
                                    const targetId = currentBooth?.id || selectedBoothId;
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
                                    if (targetId) {
                                      onUpdateBooth(targetId, { menuItems: updated });
                                    }
                                    setEditingMenuId(null);
                                    soundManager.playPop();
                                  }}
                                  className="px-3 py-1 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-black cursor-pointer"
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
              <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                {currentUser.role === 'admin' ? (
                  confirmingDeleteBooth ? (
                    <div className="flex items-center gap-1.5 bg-red-50 border border-red-200 rounded-xl p-1.5 animate-in fade-in">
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
                      <span>ブースを削除</span>
                    </button>
                  )
                ) : <div />}

                <button
                  type="button"
                  onClick={handleSaveBooth}
                  className="px-6 py-2.5 bg-[#FF6B6B] hover:bg-[#ff5252] text-white text-xs sm:text-sm font-black rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer"
                >
                  ブース情報を保存・反映
                </button>
              </div>
            </div>
          )}

          {/* ================= TAB: STAGE MANAGEMENT & OPERATIONS DASHBOARD ================= */}
          {activeTab === 'schedule' && (currentUser.role === 'admin' || currentUser.role === 'stage_staff') && (
            <div className="space-y-4">
              {stageSaveSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-xs font-black text-emerald-800 flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{stageSaveSuccess}</span>
                </div>
              )}

              {/* Stage Dashboard Header & Controls */}
              <div className="p-4 bg-slate-900 text-white rounded-2xl space-y-3 shadow-md">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-red-500/20 text-red-400 flex items-center justify-center font-black">
                      <Radio className="w-4 h-4 animate-pulse" />
                    </div>
                    <div>
                      <h3 className="font-black text-sm text-white">ステージ発表・進行管理コンソール</h3>
                      <p className="text-[11px] text-slate-300">
                        1団体目終了時に「終了」、2団体目開始時に「開始」を押すだけで遅延時間を自動算出します
                      </p>
                    </div>
                  </div>

                  {currentUser.role === 'admin' && (
                    <button
                      type="button"
                      onClick={() => setIsCreatingStageEvent((p) => !p)}
                      className="px-3 py-1.5 bg-[#4ECDC4] hover:bg-[#3dbdb5] text-slate-900 rounded-xl text-xs font-black flex items-center gap-1 cursor-pointer self-start sm:self-auto transition-all shadow-xs"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>新規公演を追加</span>
                    </button>
                  )}
                </div>

                {/* Day & Venue Filter Tabs */}
                {currentUser.role === 'admin' && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800 text-xs">
                    {/* Day Filter */}
                    <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-xl">
                      <button
                        type="button"
                        onClick={() => setStageOpsDayFilter(1)}
                        className={`px-3 py-1.5 rounded-lg font-black transition-all cursor-pointer ${
                          stageOpsDayFilter === 1
                            ? 'bg-teal-500 text-slate-900 shadow-xs'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        Day 1 (7/11 土)
                      </button>
                      <button
                        type="button"
                        onClick={() => setStageOpsDayFilter(2)}
                        className={`px-3 py-1.5 rounded-lg font-black transition-all cursor-pointer ${
                          stageOpsDayFilter === 2
                            ? 'bg-teal-500 text-slate-900 shadow-xs'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        Day 2 (7/12 日)
                      </button>
                    </div>

                    {/* Venue Filter */}
                    <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-xl overflow-x-auto">
                      {[
                        { id: 'all', label: '全会場' },
                        { id: 'gym1', label: `🏟️ ${settings?.gymCustomName || '第1体育館'}` },
                        { id: 'courtyard', label: `🍢 ${settings?.courtyardCustomName || '中庭'}` },
                        { id: 'hall', label: `🎬 ${settings?.hallCustomName || 'ホール'}` }
                      ].map((v) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => setStageOpsVenueFilter(v.id as any)}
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

              {/* Venue Operation Mode Control Cards (Gym / Courtyard / Hall) - Admin Only */}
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
                      id: 'courtyard' as const,
                      icon: '🍢',
                      name: settings?.courtyardCustomName || '中庭',
                      mode: courtyardOperationMode,
                      setMode: setCourtyardOperationMode,
                      settingKey: 'courtyardOperationMode' as const,
                      defaultNote: '天候や進行状況に応じて手動・定刻自動・一時停止を切替可能'
                    },
                    {
                      id: 'hall' as const,
                      icon: '🎬',
                      name: settings?.hallCustomName || 'ホール',
                      mode: hallOperationMode,
                      setMode: setHallOperationMode,
                      settingKey: 'hallOperationMode' as const,
                      defaultNote: '基本無人のため定刻スケジュール通り自動進行中（不測の事態時は停止または手動に切替可能）'
                    }
                  ]
                    .filter((v) => stageOpsVenueFilter === 'all' || stageOpsVenueFilter === v.id)
                    .map((venue) => (
                      <div
                        key={venue.id}
                        className="p-3.5 bg-amber-50 border-2 border-amber-300 rounded-2xl space-y-2"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{venue.icon}</span>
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
                                    ? '⏱️ 定刻自動進行中'
                                    : venue.mode === 'manual'
                                    ? '🖐️ 手動操作モード'
                                    : '⚠️ 一時停止中'}
                                </span>
                              </div>
                              <p className="text-[11px] text-amber-900 font-medium mt-0.5">
                                {venue.mode === 'auto_schedule'
                                  ? venue.defaultNote
                                  : venue.mode === 'manual'
                                  ? '各公演の「開始」「終了」ボタンによる手動制御中'
                                  : '🚨 不測の事態・天候等によりプログラムが一時停止されています'}
                              </p>
                            </div>
                          </div>

                          {/* Mode Toggle Buttons */}
                          <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto">
                            <button
                              type="button"
                              onClick={() => {
                                venue.setMode('auto_schedule');
                                if (onUpdateSettings) onUpdateSettings({ [venue.settingKey]: 'auto_schedule' });
                                soundManager.playPop();
                                setStageSaveSuccess(`${venue.name}を「定刻自動進行モード」に設定しました`);
                                setTimeout(() => setStageSaveSuccess(''), 2500);
                              }}
                              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                venue.mode === 'auto_schedule'
                                  ? 'bg-teal-700 text-white font-black shadow-xs'
                                  : 'bg-white/80 hover:bg-white text-slate-700 border border-slate-300'
                              }`}
                            >
                              ⏱️ 定刻自動
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                venue.setMode('manual');
                                if (onUpdateSettings) onUpdateSettings({ [venue.settingKey]: 'manual' });
                                soundManager.playPop();
                                setStageSaveSuccess(`${venue.name}を「手動操作モード」に設定しました`);
                                setTimeout(() => setStageSaveSuccess(''), 2500);
                              }}
                              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                venue.mode === 'manual'
                                  ? 'bg-blue-700 text-white font-black shadow-xs'
                                  : 'bg-white/80 hover:bg-white text-slate-700 border border-slate-300'
                              }`}
                            >
                              🖐️ 手動操作
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                venue.setMode('paused');
                                if (onUpdateSettings) onUpdateSettings({ [venue.settingKey]: 'paused' });
                                soundManager.playEmergencyAlert();
                                setStageSaveSuccess(`⚠️ ${venue.name}の進行を一時停止しました`);
                                setTimeout(() => setStageSaveSuccess(''), 2500);
                              }}
                              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                venue.mode === 'paused'
                                  ? 'bg-red-600 text-white font-black shadow-xs animate-pulse'
                                  : 'bg-red-100 hover:bg-red-200 text-red-800 border border-red-300'
                              }`}
                            >
                              ⏸️ 一時停止
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}

              {/* Admin New Stage Form */}
              {isCreatingStageEvent && currentUser.role === 'admin' && (
                <form onSubmit={handleCreateStageEvent} className="p-4 bg-teal-50/70 border-2 border-teal-300 rounded-2xl space-y-3 animate-in fade-in">
                  <div className="font-black text-xs sm:text-sm text-teal-900 flex items-center gap-1.5">
                    <Plus className="w-4 h-4" />
                    <span>新規ステージ公演登録</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <input
                      required
                      placeholder="演目・公演名"
                      value={newStageTitle}
                      onChange={(e) => setNewStageTitle(e.target.value)}
                      className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                    />
                    <input
                      required
                      placeholder="出演団体（クラス・部活名等）"
                      value={newStagePerformer}
                      onChange={(e) => setNewStagePerformer(e.target.value)}
                      className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                    />
                    <select
                      value={newStageDay}
                      onChange={(e) => setNewStageDay(Number(e.target.value) as 1 | 2)}
                      className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                    >
                      <option value={1}>Day 1 (7/11 土)</option>
                      <option value={2}>Day 2 (7/12 日)</option>
                    </select>
                    <div className="flex gap-2">
                      <input
                        type="time"
                        value={newStageStartTime}
                        onChange={(e) => setNewStageStartTime(e.target.value)}
                        className="w-1/2 p-2 bg-white border border-slate-300 rounded-xl font-bold font-mono"
                      />
                      <input
                        type="time"
                        value={newStageEndTime}
                        onChange={(e) => setNewStageEndTime(e.target.value)}
                        className="w-1/2 p-2 bg-white border border-slate-300 rounded-xl font-bold font-mono"
                      />
                    </div>
                    <select
                      value={newStageId}
                      onChange={(e) => {
                        const id = e.target.value as 'gym' | 'courtyard' | 'hall';
                        setNewStageId(id);
                        setNewStageLocation(
                          id === 'gym'
                            ? '体育館 メインステージ'
                            : id === 'courtyard'
                            ? '中庭 特設ステージ'
                            : (settings?.hallCustomName || 'ホール')
                        );
                      }}
                      className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                    >
                      <option value="gym">🏟️ 体育館 メインステージ</option>
                      <option value="courtyard">🍢 中庭 特設ステージ</option>
                      <option value="hall">🎬 {settings?.hallCustomName || 'ホール'}</option>
                    </select>
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsCreatingStageEvent(false)}
                      className="px-3 py-1.5 bg-slate-200 text-slate-700 text-xs font-bold rounded-lg cursor-pointer"
                    >
                      キャンセル
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-teal-700 hover:bg-teal-800 text-white text-xs font-black rounded-lg cursor-pointer"
                    >
                      公演を登録
                    </button>
                  </div>
                </form>
              )}

              {/* Performances List with One-Touch Operation Buttons */}
              <div className="space-y-3">
                {timeline
                  .filter((ev) => {
                    // ステージ係員アカウントは自分の担当公演のみ表示（他団体は非表示・操作不可）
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
                        : stageOpsVenueFilter === 'gym1'
                        ? ev.stageId === 'gym1' || (ev.stageId as string) === 'gym'
                        : ev.stageId === stageOpsVenueFilter;
                    return matchDay && matchVenue;
                  })
                  .map((ev) => {
                    const isInProgress = ev.status === 'in_progress';
                    const isEnded = ev.status === 'ended';
                    const isPreparing = ev.status === 'preparing';

                    return (
                      <div
                        key={ev.id}
                        className={`p-3.5 sm:p-4 rounded-2xl border-2 transition-all space-y-3 ${
                          isInProgress
                            ? 'bg-red-50/90 border-red-400 shadow-md ring-2 ring-red-300'
                            : isEnded
                            ? 'bg-slate-50 border-slate-200 opacity-80'
                            : 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
                        }`}
                      >
                        {/* Top Info Bar */}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            {/* Time Badge */}
                            <span className="px-2.5 py-1 bg-slate-800 text-white font-mono font-black text-xs rounded-lg shadow-xs">
                              {ev.startTime} - {ev.endTime}
                            </span>
                            {/* Location Badge */}
                            <span className="px-2 py-0.5 bg-slate-100 border border-slate-200 text-slate-700 font-bold text-[11px] rounded-md">
                              {ev.stageLocation}
                            </span>
                            {/* Status Badge */}
                            {isInProgress && (
                              <span className="px-2.5 py-0.5 bg-red-600 text-white text-xs font-black rounded-full flex items-center gap-1.5 animate-pulse shadow-xs">
                                <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                                <span>進行中 (NOW)</span>
                              </span>
                            )}
                            {isEnded && (
                              <span className="px-2 py-0.5 bg-slate-300 text-slate-700 text-xs font-bold rounded-md">
                                ⚪ 終了
                              </span>
                            )}
                            {isPreparing && (
                              <span className="px-2 py-0.5 bg-teal-100 text-teal-800 text-xs font-bold rounded-md">
                                ⏳ 準備中
                              </span>
                            )}
                          </div>

                          {/* Delay Indicator Badge */}
                          <div className="flex items-center gap-1.5">
                            {(ev.delayMinutes || 0) > 0 ? (
                              <span className="px-2.5 py-0.5 bg-amber-500 text-white font-black text-xs rounded-lg shadow-xs animate-bounce">
                                ⚠️ +{ev.delayMinutes}分 遅延中
                              </span>
                            ) : (
                              <span className="text-[11px] text-slate-500 font-bold">定刻通り</span>
                            )}
                          </div>
                        </div>

                        {/* Middle Info: Performer and Title */}
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                          <div>
                            <div className="text-base font-black text-slate-900 flex items-center gap-2 flex-wrap">
                              <span>{ev.performer}</span>
                              <span className="text-sm font-bold text-slate-700">「{ev.title}」</span>
                              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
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
                                    🎵 {h}
                                  </span>
                                ))}
                              </div>
                            )}
                            {ev.statusMessage && (
                              <p className="text-[11px] font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded-md inline-block mt-1.5">
                                📢 アナウンス: {ev.statusMessage}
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
                                    ? 'bg-slate-700 text-white'
                                    : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200'
                                }`}
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>{editingStageId === ev.id ? '編集を閉じる' : '公演詳細を編集'}</span>
                              </button>
                            )}

                            {currentUser.role === 'admin' && (
                              <div>
                                {confirmingDeleteStage && selectedStageEventId === ev.id ? (
                                  <div className="flex items-center gap-1 bg-red-50 border border-red-200 rounded p-1">
                                    <span className="text-[10px] text-red-700 font-bold">削除？</span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (onDeleteStageEvent) onDeleteStageEvent(ev.id);
                                        setConfirmingDeleteStage(false);
                                        setStageSaveSuccess(`「${ev.title}」を削除しました`);
                                        setTimeout(() => setStageSaveSuccess(''), 2500);
                                      }}
                                      className="px-2 py-0.5 bg-red-600 hover:bg-red-700 text-white rounded text-[10px] font-black cursor-pointer"
                                    >
                                      はい
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmingDeleteStage(false)}
                                      className="px-1.5 py-0.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded text-[10px] font-bold cursor-pointer"
                                    >
                                      ✕
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedStageEventId(ev.id);
                                      setConfirmingDeleteStage(true);
                                    }}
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

                        {/* Inline Stage Detail Edit Panel (Available for Admin & Assigned Stage Staff) */}
                        {editingStageId === ev.id && (
                          <div className="p-3.5 bg-indigo-50/70 border-2 border-indigo-300 rounded-xl space-y-2.5 text-xs animate-in fade-in">
                            <div className="font-black text-indigo-950 flex items-center gap-1.5">
                              <Edit3 className="w-3.5 h-3.5 text-indigo-600" />
                              <span>公演詳細情報の編集（タイムテーブルに即時反映）</span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              <div>
                                <label className="font-bold text-slate-700 text-[11px]">演目・タイトル</label>
                                <input
                                  value={editStageTitle}
                                  onChange={(e) => setEditStageTitle(e.target.value)}
                                  className="w-full p-2 bg-white border border-slate-300 rounded-lg font-bold mt-0.5"
                                />
                              </div>
                              <div>
                                <label className="font-bold text-slate-700 text-[11px]">出演団体名</label>
                                <input
                                  value={editStagePerformer}
                                  onChange={(e) => setEditStagePerformer(e.target.value)}
                                  className="w-full p-2 bg-white border border-slate-300 rounded-lg font-bold mt-0.5"
                                />
                              </div>

                              <div>
                                <label className="font-bold text-slate-700 text-[11px]">日程・会場</label>
                                <div className="grid grid-cols-2 gap-1.5 mt-0.5">
                                  <select
                                    value={editStageDay}
                                    onChange={(e) => setEditStageDay(Number(e.target.value) as 1 | 2)}
                                    disabled={currentUser.role !== 'admin'}
                                    className="p-2 bg-white border border-slate-300 rounded-lg font-bold disabled:bg-slate-100"
                                  >
                                    <option value={1}>1日目</option>
                                    <option value={2}>2日目</option>
                                  </select>
                                  <select
                                    value={editStageVenueId}
                                    onChange={(e) => setEditStageVenueId(e.target.value as any)}
                                    disabled={currentUser.role !== 'admin'}
                                    className="p-2 bg-white border border-slate-300 rounded-lg font-bold disabled:bg-slate-100"
                                  >
                                    <option value="gym1">{settings?.gymCustomName || '第1体育館'}</option>
                                    <option value="courtyard">{settings?.courtyardCustomName || '中庭'}</option>
                                    <option value="hall">{settings?.hallCustomName || '視聴覚ホール'}</option>
                                  </select>
                                </div>
                              </div>

                              <div>
                                <label className="font-bold text-slate-700 text-[11px]">時間・ジャンル</label>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                  <input
                                    type="time"
                                    value={editStageStartTime}
                                    onChange={(e) => setEditStageStartTime(e.target.value)}
                                    disabled={currentUser.role !== 'admin'}
                                    className="p-2 bg-white border border-slate-300 rounded-lg font-mono font-bold disabled:bg-slate-100"
                                  />
                                  <span>〜</span>
                                  <input
                                    type="time"
                                    value={editStageEndTime}
                                    onChange={(e) => setEditStageEndTime(e.target.value)}
                                    disabled={currentUser.role !== 'admin'}
                                    className="p-2 bg-white border border-slate-300 rounded-lg font-mono font-bold disabled:bg-slate-100"
                                  />
                                  <select
                                    value={editStageCategory}
                                    onChange={(e) => setEditStageCategory(e.target.value)}
                                    className="flex-1 p-2 bg-white border border-slate-300 rounded-lg font-bold"
                                  >
                                    <option value="吹奏楽">吹奏楽</option>
                                    <option value="バンド">バンド</option>
                                    <option value="ダンス">ダンス</option>
                                    <option value="ダンスと歌">ダンスと歌</option>
                                    <option value="ボイパ">ボイパ</option>
                                    <option value="漫才">漫才</option>
                                  </select>
                                </div>
                              </div>

                              <div className="sm:col-span-2">
                                <label className="font-bold text-slate-700 text-[11px]">公演紹介文（PRメッセージ）</label>
                                <textarea
                                  rows={2}
                                  value={editStageDesc}
                                  onChange={(e) => setEditStageDesc(e.target.value)}
                                  className="w-full p-2 bg-white border border-slate-300 rounded-lg font-medium mt-0.5"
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
                                  className="w-full p-2 bg-white border border-slate-300 rounded-lg font-bold mt-0.5"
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
                                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-lg cursor-pointer shadow-xs"
                              >
                                詳細情報を保存
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Core One-Touch Controllers: START / END / DELAY / STATUS (Admin Only) */}
                        {currentUser.role === 'admin' ? (
                          <div className="pt-2 border-t border-slate-100 space-y-2.5">
                            {/* Primary Action Row: START & END */}
                            <div className="grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={() => handleQuickStartStage(ev)}
                                className={`py-2 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs ${
                                  ev.status === 'in_progress'
                                    ? 'bg-emerald-600 text-white ring-2 ring-emerald-300'
                                    : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300'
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
                                className={`py-2 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs ${
                                  ev.status === 'ended'
                                    ? 'bg-slate-600 text-white'
                                    : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300'
                                }`}
                              >
                                <Square className="w-3.5 h-3.5 fill-current" />
                                <span>{ev.status === 'ended' ? '終了済み' : '公演終了'}</span>
                              </button>
                            </div>

                            {/* Delay Controls & Quick Status Row */}
                            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                              {/* Delay Adjuster */}
                              <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-xl p-1">
                                <span className="text-[11px] font-bold text-slate-600 px-1.5">遅延:</span>
                                <button
                                  type="button"
                                  onClick={() => handleQuickAdjustDelay(ev, -5)}
                                  className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg text-[11px] font-black text-slate-700 cursor-pointer"
                                >
                                  -5分
                                </button>
                                <span
                                  className={`px-2 py-0.5 text-xs font-black min-w-[44px] text-center ${
                                    (ev.delayMinutes || 0) > 0 ? 'text-amber-700' : 'text-slate-600'
                                  }`}
                                >
                                  {(ev.delayMinutes || 0) > 0 ? `+${ev.delayMinutes}分` : '0分'}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleQuickAdjustDelay(ev, 5)}
                                  className="px-2 py-1 bg-amber-50 hover:bg-amber-100 border border-amber-300 rounded-lg text-[11px] font-black text-amber-800 cursor-pointer"
                                >
                                  +5分
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleQuickAdjustDelay(ev, 10)}
                                  className="px-2 py-1 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-lg text-[11px] font-black text-amber-900 cursor-pointer"
                                >
                                  +10分
                                </button>
                              </div>
                              

                              {/* Status & Message Quick Toggle */}
                              <div className="flex items-center gap-1.5">
                                <select
                                  value={ev.status || 'preparing'}
                                  onChange={(e) => {
                                    const nextStatus = e.target.value as StageStatus;
                                    if (onUpdateStageEvent) {
                                      onUpdateStageEvent(ev.id, { status: nextStatus });
                                    }
                                    soundManager.playPop();
                                    setStageSaveSuccess(`「${ev.title}」のステータスを更新しました`);
                                    setTimeout(() => setStageSaveSuccess(''), 2000);
                                  }}
                                  className="p-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold text-slate-800 cursor-pointer"
                                >
                                  <option value="preparing">⏳ 準備中</option>
                                  <option value="in_progress">🔴 進行中 (NOW)</option>
                                  <option value="ended">⚪ 終了</option>
                                </select>
                              </div>
                            </div>

                            {/* Direct Inline Announcement & Delay Message Editor */}
                            <div className="flex items-center gap-1.5 pt-1">
                              <input
                                type="text"
                                defaultValue={ev.statusMessage || ''}
                                key={`${ev.id}-${ev.statusMessage || ''}`}
                                onChange={(e) => {
                                  setSelectedStageEventId(ev.id);
                                  setStageStatusMessage(e.target.value);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    const val = (e.target as HTMLInputElement).value.trim();
                                    if (onUpdateStageEvent) {
                                      onUpdateStageEvent(ev.id, { statusMessage: val || '' });
                                    }
                                    soundManager.playPop();
                                    setStageSaveSuccess(`「${ev.title}」の進行・遅延メッセージを更新しました`);
                                    setTimeout(() => setStageSaveSuccess(''), 2500);
                                  }
                                }}
                                placeholder="進行・遅延メッセージを入力（例: 機材転換のため5分押しています）"
                                className="flex-1 p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-bold text-slate-800 focus:bg-white focus:ring-1 focus:ring-teal-500"
                              />
                              <button
                                type="button"
                                onClick={(e) => {
                                  const inputEl = e.currentTarget.previousElementSibling as HTMLInputElement | null;
                                  const val = (inputEl ? inputEl.value : stageStatusMessage).trim();
                                  if (onUpdateStageEvent) {
                                    onUpdateStageEvent(ev.id, { statusMessage: val || '' });
                                  }
                                  soundManager.playPop();
                                  setStageSaveSuccess(`「${ev.title}」の進行・遅延メッセージを更新しました`);
                                  setTimeout(() => setStageSaveSuccess(''), 2500);
                                }}
                                className="px-3 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-black cursor-pointer shrink-0"
                              >
                                反映
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-medium">
                            <span>※進行状況（開始・終了・遅延）の操作は運営委員会が管理しています</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* ================= TAB: BULLETIN POST & MANAGEMENT ================= */}
          {activeTab === 'bulletin' && (
            <div className="space-y-4">
              {bulletinSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-xs font-black text-emerald-800 flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{bulletinSuccess}</span>
                </div>
              )}

              {/* New Post Form */}
              <form onSubmit={handleSubmitBulletin} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black text-slate-700 flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4 text-[#FF6B6B]" />
                    <span>掲示板に速報を投稿</span>
                  </label>
                  <span className="text-[11px] font-bold text-slate-500">
                    投稿者名: {currentUser.role === 'admin' ? '本部実行委員会' : currentUser.displayName}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <select
                    value={bulletinTag}
                    onChange={(e) => setBulletinTag(e.target.value as any)}
                    className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                  >
                    <option value="recommendation">🌟 おすすめ・公式案内</option>
                    <option value="food">🍜 模擬店・グルメ速報</option>
                    <option value="stage_hype">🎤 ステージ熱気・開演案内</option>
                    <option value="lost_item">🔍 忘れ物・呼び出し</option>
                    <option value="general">💬 その他一般連絡</option>
                  </select>
                </div>

                <textarea
                  required
                  rows={3}
                  value={bulletinContent}
                  onChange={(e) => setBulletinContent(e.target.value)}
                  placeholder="来場者へのお知らせを入力してください（例: たこ焼き完売御礼！ご来店ありがとうございました）"
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#FF6B6B]"
                />

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={!bulletinContent.trim()}
                    className="px-5 py-2 bg-[#FF6B6B] hover:bg-[#ff5252] text-white text-xs font-black rounded-xl shadow-xs transition-all disabled:opacity-50 cursor-pointer"
                  >
                    掲示板に投稿する
                  </button>
                </div>
              </form>

              {/* Manage Existing Posts (Admin can delete all, Staff can delete own) */}
              <div className="space-y-2 pt-2 border-t border-slate-200">
                <h4 className="text-xs font-black text-slate-700">
                  {currentUser.role === 'admin' ? '全投稿の管理（削除）' : '自団体の投稿履歴・削除'}
                </h4>
                <div className="space-y-2">
                  {bulletinPosts
                    .filter((p) => canDeletePost(p))
                    .map((post) => (
                      <div
                        key={post.id}
                        className="p-3 bg-white border border-slate-200 rounded-xl flex items-start justify-between gap-3 text-xs"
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
                              <div className="flex items-center gap-1 bg-red-50 border border-red-200 rounded p-1">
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

          {/* ================= TAB: STAMP RALLY (PURE UTILITARIAN & MANUAL PRIZE COUNTER) ================= */}
          {activeTab === 'stamp' && currentUser.role === 'admin' && (
            <div className="space-y-4 text-xs">
              {stampSaveSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl font-black text-emerald-800 flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{stampSaveSuccess}</span>
                </div>
              )}

              {/* Realtime Live Sync Stamp Stats & Prize Management */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <div className="font-black text-slate-800 text-xs sm:text-sm flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-[#FF6B6B]" />
                    <span>スタンプラリー景品残数・自動集計状況</span>
                  </div>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 font-black px-2 py-0.5 rounded-full flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Supabase 自動同期中
                  </span>
                </div>

                {/* Main Highlight: Manual Prize Counter with +/- Buttons */}
                <div className={`p-4 rounded-2xl border-2 transition-all ${
                  statPrizesRemaining === 0
                    ? 'bg-slate-100 border-slate-300'
                    : statPrizesRemaining <= statPrizeAlertThreshold
                    ? 'bg-amber-50 border-amber-400 ring-2 ring-amber-300'
                    : 'bg-white border-slate-300'
                }`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-slate-800 text-sm">🎁 スタッフ手動カウント：景品残数</span>
                        {statPrizesRemaining === 0 ? (
                          <span className="px-2 py-0.5 bg-slate-700 text-white rounded text-[10px] font-black">
                            配布終了（完売）
                          </span>
                        ) : statPrizesRemaining <= statPrizeAlertThreshold ? (
                          <span className="px-2 py-0.5 bg-amber-500 text-white rounded text-[10px] font-black animate-pulse">
                            ⚠️ 残りわずか！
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

                    {/* Big Counter Display & Quick +/- Buttons */}
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                        <button
                          type="button"
                          onClick={() => handleAdjustPrizesRemaining(-5)}
                          className="px-2.5 py-2 bg-white hover:bg-slate-200 text-slate-700 font-black rounded-lg border border-slate-200 cursor-pointer shadow-xs active:scale-95"
                          title="5個減らす"
                        >
                          -5
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdjustPrizesRemaining(-1)}
                          className="px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white font-black text-sm rounded-lg cursor-pointer shadow-xs active:scale-95"
                          title="1個減らす（景品お渡し）"
                        >
                          -1
                        </button>

                        {/* Direct Number Input */}
                        <div className="px-2 text-center min-w-[70px]">
                          <input
                            type="number"
                            min="0"
                            value={statPrizesRemaining}
                            onChange={(e) => setStatPrizesRemaining(Math.max(0, parseInt(e.target.value, 10) || 0))}
                            onBlur={(e) => handleUpdateDirectPrizesRemaining(parseInt(e.target.value, 10) || 0)}
                            className="w-16 text-center text-xl font-black font-mono text-slate-900 bg-white border border-slate-300 rounded-lg p-1 focus:ring-2 focus:ring-teal-500"
                          />
                          <div className="text-[9px] font-bold text-slate-400 mt-0.5">/ {statTotalPrizes} 個</div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleAdjustPrizesRemaining(1)}
                          className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm rounded-lg cursor-pointer shadow-xs active:scale-95"
                          title="1個増やす（在庫戻し）"
                        >
                          +1
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdjustPrizesRemaining(5)}
                          className="px-2.5 py-2 bg-white hover:bg-slate-200 text-slate-700 font-black rounded-lg border border-slate-200 cursor-pointer shadow-xs active:scale-95"
                          title="5個増やす"
                        >
                          +5
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Sub Settings: Total Prize & Alert Threshold & Auto Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-1">
                    <label className="font-bold text-slate-700 text-[11px] block">
                      景品総準備数（設定）
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={statTotalPrizes}
                      onChange={(e) => setStatTotalPrizes(Math.max(1, parseInt(e.target.value, 10) || 1))}
                      onBlur={(e) => handleUpdateTotalPrizes(parseInt(e.target.value, 10) || 500)}
                      className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-bold font-mono"
                    />
                    <span className="text-[10px] text-slate-400">全体で用意した景品の総数</span>
                  </div>

                  <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-1">
                    <label className="font-bold text-slate-700 text-[11px] block">
                      残りわずか警告の閾値
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={statPrizeAlertThreshold}
                      onChange={(e) => setStatPrizeAlertThreshold(Math.max(0, parseInt(e.target.value, 10) || 0))}
                      onBlur={(e) => handleUpdatePrizeAlertThreshold(parseInt(e.target.value, 10) || 15)}
                      className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-bold font-mono"
                    />
                    <span className="text-[10px] text-slate-400">この個数以下で黄色強調表示</span>
                  </div>

                  <div className="p-3 bg-teal-50/50 border border-teal-200 rounded-xl space-y-1">
                    <span className="font-bold text-teal-900 text-[11px] block">
                      👥 現在の総参加者数
                    </span>
                    <div className="text-xl font-black text-teal-800 font-mono">
                      {statParticipants.toLocaleString()} <span className="text-xs font-bold text-slate-600">人</span>
                    </div>
                    <span className="text-[10px] text-teal-700">スタンプを1個以上取得した人数</span>
                  </div>

                  <div className="p-3 bg-purple-50/50 border border-purple-200 rounded-xl space-y-1">
                    <span className="font-bold text-purple-900 text-[11px] block">
                      🏆 完全制覇者数
                    </span>
                    <div className="text-xl font-black text-purple-800 font-mono">
                      {statCompletions.toLocaleString()} <span className="text-xs font-bold text-slate-600">人</span>
                    </div>
                    <span className="text-[10px] text-purple-700">全スポット達成した人数</span>
                  </div>
                </div>
              </div>

              {/* Stamp Spots Management (Clean list, no useless logo icons) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-black text-slate-800">スタンプ設置場所一覧（{stampSpots.length}箇所）</h4>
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
                  <form onSubmit={handleCreateStampSpot} className="p-3 bg-white border border-slate-300 rounded-xl space-y-2 animate-in fade-in">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        required
                        placeholder="スポット名（本館1F 総合案内所 など）"
                        value={newSpotTitle}
                        onChange={(e) => setNewSpotTitle(e.target.value)}
                        className="p-2 bg-slate-50 border rounded-lg font-bold"
                      />
                      <input
                        required
                        placeholder="設置場所（本館 1F など）"
                        value={newSpotLocation}
                        onChange={(e) => setNewSpotLocation(e.target.value)}
                        className="p-2 bg-slate-50 border rounded-lg font-bold"
                      />
                      <input
                        placeholder="ヒント（入口看板のすぐ横！ など）"
                        value={newSpotHint}
                        onChange={(e) => setNewSpotHint(e.target.value)}
                        className="p-2 bg-slate-50 border rounded-lg font-bold"
                      />
                      <input
                        required
                        placeholder="シークレットコード"
                        value={newSpotCode}
                        onChange={(e) => setNewSpotCode(e.target.value)}
                        className="p-2 bg-slate-50 border rounded-lg font-bold font-mono"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setIsCreatingStampSpot(false)}
                        className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg"
                      >
                        キャンセル
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1 bg-[#FF6B6B] text-white font-bold rounded-lg cursor-pointer"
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
                      className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2">
                        {/* Up / Down Reorder */}
                        <div className="flex flex-col gap-0.5">
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={() => onReorderStampSpots && onReorderStampSpots(index, index - 1)}
                            className="p-1 rounded bg-white hover:bg-slate-200 text-slate-600 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed border border-slate-200"
                            title="上に移動"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            disabled={index === stampSpots.length - 1}
                            onClick={() => onReorderStampSpots && onReorderStampSpots(index, index + 1)}
                            className="p-1 rounded bg-white hover:bg-slate-200 text-slate-600 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed border border-slate-200"
                            title="下に移動"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                        </div>

                        {/* Stamp Icon Picker / Eraser */}
                        <button
                          type="button"
                          onClick={() => {
                            const newIcon = window.prompt(
                              `「${spot.title}」のスタンプロゴ・絵文字を入力してください（空にすると消去）:`,
                              spot.icon || '🏆'
                            );
                            if (newIcon !== null && onUpdateStampSpot) {
                              onUpdateStampSpot(spot.id, { icon: newIcon.trim() || undefined });
                            }
                          }}
                          className="w-8 h-8 rounded-lg bg-white border border-slate-200 hover:border-teal-400 flex items-center justify-center text-base cursor-pointer"
                          title="スタンプロゴ・絵文字を編集/消去"
                        >
                          {spot.icon ? spot.icon : <span className="text-[10px] text-slate-400 font-bold">なし</span>}
                        </button>

                        <div className="min-w-0">
                          <div className="font-black text-slate-800 flex items-center gap-1.5">
                            <span>{index + 1}. {spot.title}</span>
                            <span className="text-[10px] text-slate-500 font-medium">({spot.location})</span>
                          </div>
                          <div className="text-[11px] text-slate-500 font-mono">
                            認証コード: <span className="font-bold text-slate-800">{spot.secretCode}</span> | ヒント: {spot.hint}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {confirmingDeleteSpotId === spot.id ? (
                          <div className="flex items-center gap-1 bg-red-50 border border-red-200 rounded p-1">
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

          {/* ================= TAB: GLOBAL SETTINGS & MODULE VISIBILITY (ADMIN ONLY) ================= */}
          {activeTab === 'settings' && currentUser.role === 'admin' && (
            <div className="space-y-5 text-xs">
              {settingsSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl font-black text-emerald-800 flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{settingsSuccess}</span>
                </div>
              )}

              {/* 1. Module Visibility (Coming Soon toggles) */}
              <div className="p-4 bg-teal-50/70 border-2 border-teal-300 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <div className="font-black text-teal-950 text-xs sm:text-sm flex items-center gap-1.5">
                    <Sliders className="w-4 h-4 text-teal-600" />
                    <span>各機能の公開 / 公開準備中 切り替え</span>
                  </div>
                  <span className="text-[10px] bg-teal-200/80 text-teal-900 px-2 py-0.5 rounded font-black">
                    即時反映
                  </span>
                </div>
                <p className="text-[11px] text-teal-800 font-medium">
                  準備中の機能は、一般来場者のメニューから「準備中画面」が表示されます（関係者ツールからいつでも公開に変更可能）。
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
                  {[
                    { key: 'congestionList', label: 'ブース混雑状況', desc: '全ブースの一覧と混雑度' },
                    { key: 'map', label: '校内マップ', desc: 'フロア別配置図' },
                    { key: 'timelineSchedule', label: 'タイムスケジュール', desc: 'ステージ・公演の進行表' },
                    { key: 'bulletinBoard', label: '来場者・公式掲示板', desc: '写真・コメント投稿' },
                    { key: 'stampRally', label: '校内スタンプラリー', desc: 'QR/コード読取ラリー' },
                    { key: 'lostAndFound', label: '落とし物・忘れ物情報', desc: '拾得物の登録・検索' },
                  ].map((mod) => {
                    const isVisible = settings?.moduleVisibility?.[mod.key as keyof typeof settings.moduleVisibility] ?? true;
                    return (
                      <div
                        key={mod.key}
                        className={`p-3 rounded-xl border flex items-center justify-between transition-all ${
                          isVisible
                            ? 'bg-white border-teal-300 shadow-xs'
                            : 'bg-slate-100 border-slate-300 opacity-80'
                        }`}
                      >
                        <div className="min-w-0 pr-2">
                          <div className="font-black text-slate-800 flex items-center gap-1.5">
                            <span>{mod.label}</span>
                            <span className={`text-[9px] font-black px-1.5 py-0.5 rounded ${
                              isVisible ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                            }`}>
                              {isVisible ? '公開中' : '準備中 🚧'}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-500 font-medium truncate">{mod.desc}</div>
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
                            soundManager.playToggle();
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
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!onUpdateSettings) return;

                  const activeSlot = countdownsList.find((c) => c.id === activeCountdownId) || countdownsList[0];

                  onUpdateSettings({
                    siteTitle,
                    logoText: siteLogoText.trim() || '祭',
                    logoUrl: siteLogoUrl,
                    themeColor,
                    editionNumber: Number(editionNumber),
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
                    courtyardCustomName,
                    hallCustomName,
                    gymOperationMode,
                    courtyardOperationMode,
                    hallOperationMode,
                    activeCountdownId,
                    countdownLabel: activeSlot?.title || '南高祭 開催まで',
                    countdownTargetDate: activeSlot?.targetTime || '2026-07-11T09:00:00',
                    countdowns: countdownsList,
                    officialGuide: editableGuide
                  });
                  soundManager.playCelebration();
                  setSettingsSuccess('全ポータル設定（開催時間・カウントダウン・基本情報）を保存・更新しました！');
                  setTimeout(() => setSettingsSuccess(''), 3000);
                }}
                className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-4"
              >
                <div className="font-black text-slate-800 text-xs sm:text-sm flex items-center gap-1.5">
                  <Settings className="w-4 h-4 text-teal-600" />
                  <span>サイト基本情報・ヘッダー・開催時間・テーマ編集</span>
                </div>

                {/* Site Logo Setting */}
                <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-2">
                  <label className="font-black text-slate-700 flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-teal-600" />
                    <span>ポータルロゴ（文字アイコン または 画像アップロード）</span>
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#FF6B6B] to-[#FF8E53] text-white font-black text-lg flex items-center justify-center shadow-xs shrink-0 overflow-hidden border border-slate-200">
                      {siteLogoUrl ? (
                        <img src={siteLogoUrl} alt="Site Logo" className="w-full h-full object-cover" />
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
                        className="w-16 p-2 bg-slate-50 border border-slate-300 rounded-lg font-black text-center text-sm"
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
                            const dataUrl = ev.target?.result as string;
                            setSiteLogoUrl(dataUrl);
                          };
                          reader.readAsDataURL(file);
                        }}
                        className="hidden"
                      />

                      <button
                        type="button"
                        onClick={() => siteLogoInputRef.current?.click()}
                        className="px-3 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer"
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

                {/* Theme Color Setting */}
                <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-2">
                  <label className="font-black text-slate-700 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-teal-600" />
                    <span>ポータル全体のテーマカラー</span>
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {[
                      { id: 'coral', label: 'コーラル＆ミント', dot: 'bg-[#FF6B6B]' },
                      { id: 'indigo', label: 'インディゴブルー', dot: 'bg-indigo-600' },
                      { id: 'emerald', label: 'エメラルドグリーン', dot: 'bg-emerald-600' },
                      { id: 'amber', label: 'サンセットアンバー', dot: 'bg-amber-500' },
                      { id: 'rose', label: 'ローズ＆パープル', dot: 'bg-pink-600' }
                    ].map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setThemeColor(c.id as any)}
                        className={`p-2 rounded-xl border-2 text-xs font-black flex items-center gap-2 transition-all cursor-pointer ${
                          themeColor === c.id
                            ? 'border-slate-900 bg-slate-100 text-slate-900 shadow-xs'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <span className={`w-3.5 h-3.5 rounded-full shrink-0 ${c.dot}`} />
                        <span className="truncate">{c.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-black text-slate-700">サイトタイトル</label>
                    <input
                      required
                      value={siteTitle}
                      onChange={(e) => setSiteTitle(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold mt-1"
                    />
                  </div>

                  <div>
                    <label className="font-black text-slate-700">回数（数字）</label>
                    <input
                      type="number"
                      required
                      value={editionNumber}
                      onChange={(e) => setEditionNumber(Number(e.target.value))}
                      className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold mt-1"
                    />
                  </div>

                  <div>
                    <label className="font-black text-slate-700">サブタイトル / スローガン・テーマ</label>
                    <input
                      value={subTitle}
                      onChange={(e) => setSubTitle(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold mt-1"
                    />
                  </div>

                  <div>
                    <label className="font-black text-slate-700">開催年度表記</label>
                    <input
                      value={academicYear}
                      onChange={(e) => setAcademicYear(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold mt-1"
                    />
                  </div>

                  {/* Separate Open Hours for Day 1 and Day 2 */}
                  <div>
                    <label className="font-black text-slate-700">1日目 開催時間（一般公開）</label>
                    <input
                      value={openHoursDay1}
                      onChange={(e) => setOpenHoursDay1(e.target.value)}
                      placeholder="例: 7/11(土) 9:00 - 16:00"
                      className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold mt-1"
                    />
                  </div>

                  <div>
                    <label className="font-black text-slate-700">2日目 開催時間（一般公開）</label>
                    <input
                      value={openHoursDay2}
                      onChange={(e) => setOpenHoursDay2(e.target.value)}
                      placeholder="例: 7/12(日) 9:00 - 15:30"
                      className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold mt-1"
                    />
                  </div>

                  <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-3 bg-white border border-slate-200 rounded-xl">
                    <div>
                      <label className="font-black text-slate-700 text-[11px]">🏟️ 体育館の名称</label>
                      <input
                        value={gymCustomName}
                        onChange={(e) => setGymCustomName(e.target.value)}
                        placeholder="第1体育館"
                        className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-bold mt-1"
                      />
                    </div>

                    <div>
                      <label className="font-black text-slate-700 text-[11px]">🎬 ホールの名称</label>
                      <input
                        value={hallCustomName}
                        onChange={(e) => setHallCustomName(e.target.value)}
                        placeholder="ホール"
                        className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-bold mt-1"
                      />
                    </div>

                    <div>
                      <label className="font-black text-slate-700 text-[11px]">🍢 中庭の名称</label>
                      <input
                        value={courtyardCustomName}
                        onChange={(e) => setCourtyardCustomName(e.target.value)}
                        placeholder="中庭"
                        className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-bold mt-1"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-black text-slate-700">第1体育館標準運用モード</label>
                    <select
                      value={hallOperationMode}
                      onChange={(e) => setGymOperationMode(e.target.value as any)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold mt-1"
                    >
                      <option value="auto_schedule">⏱️ 定刻自動進行（基本無人のため）</option>
                      <option value="manual">🖐️ 手動操作モード（ステージ同様）</option>
                      <option value="paused">⚠️ 緊急一時停止</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-black text-slate-700">中庭標準運用モード</label>
                    <select
                      value={hallOperationMode}
                      onChange={(e) => setCourtyardOperationMode(e.target.value as any)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold mt-1"
                    >
                      <option value="auto_schedule">⏱️ 定刻自動進行（基本無人のため）</option>
                      <option value="manual">🖐️ 手動操作モード（ステージ同様）</option>
                      <option value="paused">⚠️ 緊急一時停止</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-black text-slate-700">ホール標準運用モード</label>
                    <select
                      value={hallOperationMode}
                      onChange={(e) => setHallOperationMode(e.target.value as any)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold mt-1"
                    >
                      <option value="auto_schedule">⏱️ 定刻自動進行（基本無人のため）</option>
                      <option value="manual">🖐️ 手動操作モード（ステージ同様）</option>
                      <option value="paused">⚠️ 緊急一時停止</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-black text-slate-700">フッタータイトル（主催者表記）</label>
                    <input
                      value={footerTitle}
                      onChange={(e) => setFooterTitle(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold mt-1"
                    />
                  </div>

                  <div>
                    <label className="font-black text-slate-700">フッターサブタイトル</label>
                    <input
                      value={footerSubtitle}
                      onChange={(e) => setFooterSubtitle(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold mt-1"
                    />
                  </div>

                  <div>
                    <label className="font-black text-slate-700">投票フォームURL（Googleフォーム等）</label>
                    <input
                      value={votingFormUrl}
                      onChange={(e) => setVotingFormUrl(e.target.value)}
                      placeholder="https://forms.gle/..."
                      className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold mt-1 font-mono"
                    />
                  </div>

                  <div>
                    <label className="font-black text-slate-700">投票ボタンのラベル名</label>
                    <input
                      value={votingButtonLabel}
                      onChange={(e) => setVotingButtonLabel(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold mt-1"
                    />
                  </div>
                </div>

                {/* 3 Configurable Countdowns with Selection */}
                <div className="p-4 bg-white border-2 border-teal-200 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="font-black text-slate-900 text-xs sm:text-sm flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-teal-600" />
                      <span>カウントダウン設定（最大3件保持・ホーム表示を1件選択）</span>
                    </div>
                    <span className="text-[10px] text-teal-800 bg-teal-50 px-2 py-0.5 rounded font-black">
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
                          className={`p-3 rounded-xl border-2 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                            isSelected
                              ? 'bg-teal-50/80 border-teal-500 shadow-xs ring-1 ring-teal-400'
                              : 'bg-slate-50 border-slate-200'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="radio"
                                name="activeCountdownGroup"
                                checked={isSelected}
                                onChange={() => setActiveCountdownId(cd.id)}
                                className="w-4 h-4 text-teal-600 cursor-pointer"
                              />
                              <span className={`text-xs font-black ${isSelected ? 'text-teal-900' : 'text-slate-700'}`}>
                                スロット {index + 1} {isSelected && '(ホーム表示中)'}
                              </span>
                            </label>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1 max-w-xl">
                            <div>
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
                                className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-bold text-slate-800"
                              />
                            </div>
                            <div>
                              <input
                                type="datetime-local"
                                value={cd.targetTime}
                                onChange={(e) => {
                                  const updated = countdownsList.map((item) =>
                                    item.id === cd.id ? { ...item, targetTime: e.target.value } : item
                                  );
                                  setCountdownsList(updated);
                                }}
                                className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-bold text-slate-800"
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-black rounded-xl shadow-xs transition-all cursor-pointer"
                  >
                    基本設定・開催時間・カウントダウンを保存
                  </button>
                </div>
              </form>

              {/* Official Rules & Guidelines Dynamic Editor */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-black text-slate-800">
                📋 観覧時の注意・飲食・ゴミ・避難ルールの内容編集（ホーム＆ブース一覧に即時反映）
              </h4>
            </div>

            {(['stageRules', 'foodRules', 'wasteRules'] as const).map((sectionKey) => {
              const sectionLabel =
                sectionKey === 'stageRules'
                  ? '🎭 ステージ発表を観覧する際の注意点'
                  : sectionKey === 'foodRules'
                  ? '🍔 模擬店・飲食ルール'
                  : '🌱 ゴミ分別・エコステーション';

              return (
                <div key={sectionKey} className="p-3 bg-white border border-slate-200 rounded-xl space-y-2.5">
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
                    <div key={idx} className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 space-y-1.5">
                      <div className="flex items-center gap-2">
                        <input
                          value={item.title}
                          onChange={(e) => {
                            const next = [...editableGuide[sectionKey]];
                            next[idx] = { ...next[idx], title: e.target.value };
                            setEditableGuide((prev) => ({ ...prev, [sectionKey]: next }));
                          }}
                          placeholder="見出し"
                          className="flex-1 px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold"
                        />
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
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                      />
                    </div>
                  ))}
                </div>
              );
            })}

            {/* Evacuation Guide Editor */}
            <div className="p-3 bg-white border border-red-200 rounded-xl space-y-2.5">
              <div className="text-xs font-black text-red-800">🚨 避難要領・指定避難場所</div>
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
                  className="px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-bold"
                />
                <input
                  value={editableGuide.evacuationGuide.assemblyPoint}
                  onChange={(e) =>
                    setEditableGuide((prev) => ({
                      ...prev,
                      evacuationGuide: { ...prev.evacuationGuide, assemblyPoint: e.target.value }
                    }))
                  }
                  placeholder="指定避難場所（例: 陸上グラウンド）"
                  className="px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-bold"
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
                className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs leading-relaxed"
              />
            </div>
          </div>
              
              {/* 3. Greetings (校長・実行委員長などの挨拶文編集) */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <div className="font-black text-slate-800 text-xs sm:text-sm flex items-center gap-1.5">
                    <Edit3 className="w-4 h-4 text-[#FF6B6B]" />
                    <span>ホーム画面 挨拶文（校長・実行委員長など）</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAddingGreeting((p) => !p)}
                    className="px-2.5 py-1 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>挨拶文を追加</span>
                  </button>
                </div>

                {isAddingGreeting && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newGreetingTitle.trim() || !onUpdateSettings || !settings) return;
                      const newGreeting = {
                        id: `greeting-${Date.now()}`,
                        title: newGreetingTitle.trim(),
                        authorRole: newGreetingRole.trim() || '役職',
                        authorName: newGreetingName.trim() || '氏名',
                        message: newGreetingMessage.trim() || '皆様のご来場を心よりお待ちしております。'
                      };
                      onUpdateSettings({
                        greetings: [...(settings.greetings || []), newGreeting]
                      });
                      setIsAddingGreeting(false);
                      setNewGreetingTitle('');
                      setNewGreetingRole('');
                      setNewGreetingName('');
                      setNewGreetingMessage('');
                    }}
                    className="p-3 bg-white border border-slate-300 rounded-xl space-y-2 animate-in fade-in"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        required
                        placeholder="タイトル（例: 開催にあたって）"
                        value={newGreetingTitle}
                        onChange={(e) => setNewGreetingTitle(e.target.value)}
                        className="p-2 bg-slate-50 border rounded-lg font-bold"
                      />
                      <input
                        placeholder="役職（例: 校長 / 実行委員長）"
                        value={newGreetingRole}
                        onChange={(e) => setNewGreetingRole(e.target.value)}
                        className="p-2 bg-slate-50 border rounded-lg font-bold"
                      />
                      <input
                        placeholder="氏名（例: 南高 太郎）"
                        value={newGreetingName}
                        onChange={(e) => setNewGreetingName(e.target.value)}
                        className="p-2 bg-slate-50 border rounded-lg font-bold"
                      />
                    </div>
                    <textarea
                      required
                      placeholder="メッセージ本文..."
                      value={newGreetingMessage}
                      onChange={(e) => setNewGreetingMessage(e.target.value)}
                      rows={3}
                      className="w-full p-2 bg-slate-50 border rounded-lg font-medium text-xs"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setIsAddingGreeting(false)}
                        className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-xs"
                      >
                        キャンセル
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1 bg-[#FF6B6B] text-white font-bold rounded-lg text-xs cursor-pointer"
                      >
                        追加する
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-2">
                  {(settings?.greetings || []).map((g) => (
                    <div key={g.id} className="p-3 bg-white border border-slate-200 rounded-xl flex items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1">
                        <div className="font-black text-slate-800 flex items-center gap-2">
                          <span>{g.title}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-bold">
                            {g.authorRole} {g.authorName}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 font-medium line-clamp-2">{g.message}</p>
                      </div>

                      {onUpdateSettings && (
                        <div className="shrink-0">
                          {confirmingDeleteGreetingId === g.id ? (
                            <div className="flex items-center gap-1 bg-red-50 border border-red-200 rounded p-1">
                              <span className="text-[10px] text-red-700 font-bold">削除？</span>
                              <button
                                type="button"
                                onClick={() => {
                                  onUpdateSettings({
                                    greetings: (settings.greetings || []).filter((item) => item.id !== g.id)
                                  });
                                  setConfirmingDeleteGreetingId(null);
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
                            <button
                              type="button"
                              onClick={() => setConfirmingDeleteGreetingId(g.id)}
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded cursor-pointer"
                              title="挨拶文を削除"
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

          {/* ================= TAB: MODERATION & POSTING RESTRICTIONS (ADMIN ONLY) ================= */}
          {activeTab === 'moderation' && currentUser.role === 'admin' && (
            <div className="space-y-4 text-xs">
              {moderationSuccess && (
                <div className="p-3 bg-purple-50 border border-purple-300 rounded-xl font-black text-purple-800 flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                  <span>{moderationSuccess}</span>
                </div>
              )}

              <div className="p-4 bg-purple-50/70 border-2 border-purple-300 rounded-2xl space-y-3">
                <div className="font-black text-purple-950 text-xs sm:text-sm flex items-center gap-1.5">
                  <Ban className="w-4 h-4 text-purple-600" />
                  <span>投稿制限・モデレーション状況の確認・設定</span>
                </div>
                <p className="text-[11px] text-purple-800 font-medium">
                  制限されたユーザーやブースは、掲示板・コメントへの新規投稿がブロックされます。現在の制限ステータスを一覧で確認し、ワンクリックで制限・解除が可能です。
                </p>

                {/* Add new ban manually */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newBanAuthor.trim() || !onToggleBanAuthor) return;
                    onToggleBanAuthor(newBanAuthor.trim());
                    setNewBanAuthor('');
                    setModerationSuccess(`「${newBanAuthor.trim()}」の投稿制限状態を更新しました`);
                    setTimeout(() => setModerationSuccess(''), 2500);
                  }}
                  className="flex gap-2 pt-1"
                >
                  <input
                    placeholder="制限したい投稿者名・団体名を入力（例: 悪質投稿者）"
                    value={newBanAuthor}
                    onChange={(e) => setNewBanAuthor(e.target.value)}
                    className="flex-1 p-2 bg-white border border-purple-300 rounded-xl font-bold"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white font-black rounded-xl cursor-pointer"
                  >
                    制限リストに追加 / 解除
                  </button>
                </form>
              </div>

              {/* Banned list */}
              {(() => {
                const rawBanned = settings?.moderation?.bannedAuthors;
                const bannedList: string[] = !rawBanned
                  ? []
                  : Array.isArray(rawBanned)
                  ? rawBanned
                  : Object.keys(rawBanned);

                return (
                  <div className="space-y-2">
                    <h4 className="font-black text-slate-800 flex items-center justify-between">
                      <span>現在制限中の投稿者一覧（{bannedList.length}件）</span>
                    </h4>

                    {bannedList.length === 0 ? (
                      <div className="p-6 bg-slate-50 border border-slate-200 rounded-xl text-center text-slate-400 font-bold">
                        現在、投稿制限を受けているユーザー・団体はいません（健全に運営中）
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        {bannedList.map((name) => (
                          <div
                            key={name}
                            className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between gap-2"
                          >
                            <div className="flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-red-500" />
                              <span className="font-black text-red-950">{name}</span>
                              <span className="text-[10px] px-2 py-0.5 rounded bg-red-200 text-red-800 font-black">
                                投稿制限中 🚫
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                if (onToggleBanAuthor) {
                                  onToggleBanAuthor(name);
                                  setModerationSuccess(`「${name}」の制限を解除しました`);
                                  setTimeout(() => setModerationSuccess(''), 2500);
                                }
                              }}
                              className="px-3 py-1 bg-white hover:bg-slate-100 border border-red-300 text-red-700 font-black rounded-lg cursor-pointer text-[11px]"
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

          {/* ================= TAB: LOST ITEMS (ADMIN ONLY) ================= */}
          {activeTab === 'lost_item' && currentUser.role === 'admin' && (
            <div className="space-y-4 text-xs">
              {lostSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl font-black text-emerald-800 flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{lostSuccess}</span>
                </div>
              )}

              {/* Register form */}
              <form onSubmit={handleRegisterLostItem} className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                <div className="font-black text-slate-800 text-xs sm:text-sm flex items-center gap-1.5">
                  <PackageSearch className="w-4 h-4 text-[#FF6B6B]" />
                  <span>忘れ物・落とし物 新規登録</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    required
                    placeholder="品名（例: 黒色折りたたみ傘）"
                    value={lostTitle}
                    onChange={(e) => setLostTitle(e.target.value)}
                    className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                  />
                  <select
                    value={lostCategory}
                    onChange={(e) => setLostCategory(e.target.value as LostItemCategory)}
                    className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                  >
                    <option value="umbrella">☔ 傘・レイングッズ</option>
                    <option value="electronics">📱 電子機器・スマホ・充電器</option>
                    <option value="wallet_card">👛 財布・定期・カード</option>
                    <option value="stationery">✏️ 文房具・ノート・筆箱</option>
                    <option value="clothing">👕 衣類・タオル・帽子</option>
                    <option value="keys_accessory">🔑 鍵・アクセサリー・装飾品</option>
                    <option value="other">📦 その他</option>
                  </select>
                  <input
                    placeholder="拾得場所（例: 体育館前通路）"
                    value={lostLocation}
                    onChange={(e) => setLostLocation(e.target.value)}
                    className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                  />
                  <input
                    placeholder="拾得時間（例: 13:20頃）"
                    value={lostTime}
                    onChange={(e) => setLostTime(e.target.value)}
                    className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                  />
                  <div className="sm:col-span-2">
                    <input
                      placeholder="保管場所（例: 本部総合案内所 本館1F）"
                      value={lostStorage}
                      onChange={(e) => setLostStorage(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#FF6B6B] hover:bg-[#ff5252] text-white font-black rounded-xl cursor-pointer"
                  >
                    落とし物を登録する
                  </button>
                </div>
              </form>

              {/* Status change list */}
              <div className="space-y-1.5">
                <h4 className="font-black text-slate-800">登録済み忘れ物一覧（返却対応）</h4>
                {lostItems.map((item) => (
                  <div
                    key={item.id}
                    className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-black text-slate-800 flex items-center gap-2">
                        <span>{item.title}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${item.status === 'stored' ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-600'}`}>
                          {item.status === 'stored' ? '保管中' : '返却済'}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 font-medium">
                        場所: {item.foundLocation} | 保管: {item.storageLocation}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onUpdateLostItemStatus(item.id, item.status === 'stored' ? 'returned' : 'stored')}
                      className="px-2.5 py-1 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg font-bold text-slate-700 shrink-0 cursor-pointer"
                    >
                      {item.status === 'stored' ? '返却済みにする' : '保管中に戻す'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= TAB: EMERGENCY ANNOUNCEMENT (ADMIN ONLY) ================= */}
          {activeTab === 'emergency' && currentUser.role === 'admin' && (
            <div className="space-y-4 text-xs">
              <form onSubmit={handleSubmitEmergency} className="space-y-3 p-4 bg-red-50/70 border-2 border-red-300 rounded-2xl">
                <div className="font-black text-red-900 text-xs sm:text-sm flex items-center gap-1.5">
                  <Megaphone className="w-4 h-4 text-red-600" />
                  <span>全端末への緊急アナウンス発信</span>
                </div>
                <p className="text-[11px] text-red-800 font-medium">
                  発信すると、すべての来場者画面の上部バナーおよび通知センターに即時通知されます。
                </p>

                {annSuccess && (
                  <div className="p-2.5 bg-white border border-emerald-300 rounded-xl font-black text-emerald-800 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>{annSuccess}</span>
                  </div>
                )}

                <div className="space-y-2">
                  <input
                    required
                    placeholder="アナウンス件名（例: 【注意】中庭ステージ一時中断のお知らせ）"
                    value={annTitle}
                    onChange={(e) => setAnnTitle(e.target.value)}
                    className="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-bold"
                  />
                  <textarea
                    required
                    rows={3}
                    placeholder="詳細内容（例: 雨天のため中庭ステージを体育館へ変更します）"
                    value={annContent}
                    onChange={(e) => setAnnContent(e.target.value)}
                    className="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-medium"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={annUrgency}
                      onChange={(e) => setAnnUrgency(e.target.value as any)}
                      className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                    >
                      <option value="important">⚠️ 重要なお知らせ</option>
                      <option value="emergency">🚨 緊急避難・安全連絡</option>
                      <option value="normal">📢 通常アナウンス</option>
                    </select>
                    <select
                      value={annCategory}
                      onChange={(e) => setAnnCategory(e.target.value as any)}
                      className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                    >
                      <option value="safety">安全・天候・避難</option>
                      <option value="schedule_change">ステージ日程変更</option>
                      <option value="lost_item">呼び出し・迷子</option>
                      <option value="general">全般連絡</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    disabled={!annTitle.trim()}
                    className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-black rounded-xl shadow-xs transition-all disabled:opacity-50 cursor-pointer"
                  >
                    アナウンスを発信
                  </button>
                </div>
              </form>

              {/* Announcements Management (Delete existing) */}
              <div className="space-y-2 pt-2 border-t border-slate-200">
                <h4 className="font-black text-slate-800">
                  発信済みお知らせ・緊急通知の削除管理（{announcements.length}件）
                </h4>
                <div className="space-y-1.5">
                  {announcements.map((ann) => (
                    <div
                      key={ann.id}
                      className="p-3 bg-white border border-slate-200 rounded-xl flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded ${
                            ann.urgency === 'emergency' ? 'bg-red-600 text-white' : ann.urgency === 'important' ? 'bg-amber-500 text-white' : 'bg-slate-200 text-slate-700'
                          }`}>
                            {ann.urgency === 'emergency' ? '緊急' : ann.urgency === 'important' ? '重要' : '通常'}
                          </span>
                          <span className="font-black text-slate-900">{ann.title}</span>
                          <span className="text-[10px] text-slate-400 font-medium">{ann.timestamp}</span>
                        </div>
                        <p className="text-slate-600 text-[11px] font-medium line-clamp-2">{ann.content}</p>
                      </div>
                      {onDeleteAnnouncement && (
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`お知らせ「${ann.title}」を削除しますか？`)) {
                              onDeleteAnnouncement(ann.id);
                            }
                          }}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg shrink-0 cursor-pointer"
                          title="お知らせを削除"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
