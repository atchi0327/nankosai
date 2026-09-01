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
  Edit3
} from 'lucide-react';
import { soundManager } from '../utils/soundEffects';

export type StaffConsoleTab =
  | 'booth'
  | 'schedule'
  | 'passcode'
  | 'all_passcodes'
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
  currentUser: UserSession | null;
  onOpenLogin: () => void;
  booths: Booth[];
  onUpdateBooth: (
    boothId: string,
    updates: {
      congestion?: CongestionLevel;
      waitTimeMinutes?: number;
      statusMessage?: string;
      menuItems?: MenuItem[];
      logoUrl?: string;
      logoIcon?: string;
    }
  ) => void;
  onAddNewBooth?: (newBooth: Booth) => void;
  onDeleteBooth?: (boothId: string) => void;
  onUpdateBoothPasscode?: (boothId: string, passcode: string) => void;
  timeline?: TimelineEvent[];
  onUpdateStageEvent?: (eventId: string, updates: Partial<TimelineEvent>) => void;
  onAddNewStageEvent?: (newEvent: TimelineEvent) => void;
  onDeleteStageEvent?: (eventId: string) => void;
  onUpdateStagePasscode?: (eventId: string, passcode: string) => void;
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
  currentUser,
  onOpenLogin,
  booths,
  onUpdateBooth,
  onAddNewBooth,
  onDeleteBooth,
  onUpdateBoothPasscode,
  timeline = [],
  onUpdateStageEvent,
  onAddNewStageEvent,
  onDeleteStageEvent,
  onUpdateStagePasscode,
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

  // Booth Tab state
  const effectiveBoothId =
    currentUser?.role === 'booth_staff' && currentUser.assignedBoothId
      ? currentUser.assignedBoothId
      : initialSelectedBoothId || booths[0]?.id || '';

  const [selectedBoothId, setSelectedBoothId] = useState<string>(effectiveBoothId);
  const [congestion, setCongestion] = useState<CongestionLevel>('moderate');
  const [waitTime, setWaitTime] = useState<number>(10);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [logoUrl, setLogoUrl] = useState<string | undefined>(undefined);
  const [logoIcon, setLogoIcon] = useState<string>('🎪');
  const [boothSaveSuccess, setBoothSaveSuccess] = useState<string>('');

  // Admin New Booth Creation
  const [isCreatingBooth, setIsCreatingBooth] = useState(false);
  const [newBoothName, setNewBoothName] = useState('');
  const [newBoothOrg, setNewBoothOrg] = useState('');
  const [newBoothCategory, setNewBoothCategory] = useState<BoothCategory>('food');
  const [newBoothLocation, setNewBoothLocation] = useState('');
  const [newBoothDesc, setNewBoothDesc] = useState('');
  const [newBoothPasscode, setNewBoothPasscode] = useState('1234');

  // Menu Item creation inside booth
  const [newMenuName, setNewMenuName] = useState('');
  const [newMenuPrice, setNewMenuPrice] = useState('');
  const [newMenuAllergens, setNewMenuAllergens] = useState<string[]>([]);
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
  const [newStagePasscode, setNewStagePasscode] = useState('1234');

  // Password Change Tab State
  const [myNewPasscode, setMyNewPasscode] = useState('');
  const [passcodeSuccess, setPasscodeSuccess] = useState('');
  const [showAdminPasscodes, setShowAdminPasscodes] = useState(false);

  // Stamp Rally Tab State (Admin only, pure utilitarian)
  const [isCreatingStampSpot, setIsCreatingStampSpot] = useState(false);
  const [newSpotTitle, setNewSpotTitle] = useState('');
  const [newSpotLocation, setNewSpotLocation] = useState('');
  const [newSpotHint, setNewSpotHint] = useState('');
  const [newSpotCode, setNewSpotCode] = useState('');
  const [newSpotReward, setNewSpotReward] = useState('限定ステッカー');

  const [statParticipants, setStatParticipants] = useState(stampStats?.totalParticipants || 1284);
  const [statCompletions, setStatCompletions] = useState(stampStats?.totalCompletions || 412);
  const [statPrizesRemaining, setStatPrizesRemaining] = useState(stampStats?.prizesRemaining || 88);
  const [statTotalPrizes, setStatTotalPrizes] = useState(stampStats?.totalPrizes || 500);
  const [stampSaveSuccess, setStampSaveSuccess] = useState('');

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
  const [editionNumber, setEditionNumber] = useState(settings?.editionNumber || 74);
  const [subTitle, setSubTitle] = useState(settings?.subTitle || '南じゃもんじゃ');
  const [academicYear, setAcademicYear] = useState(settings?.academicYear || '2026年度');
  const [footerTitle, setFooterTitle] = useState(settings?.footerTitle || '北海道札幌南高等学校 第74回南高祭運営委員会');
  const [footerSubtitle, setFooterSubtitle] = useState(settings?.footerSubtitle || '全校生徒と来場者の笑顔のために');
  const [votingFormUrl, setVotingFormUrl] = useState(settings?.votingFormUrl || '');
  const [votingButtonLabel, setVotingButtonLabel] = useState(settings?.votingButtonLabel || '南高大賞 投票フォーム');
  const [publicHours, setPublicHours] = useState(settings?.publicHours || '9:00 - 16:00');
  const [countdownTargetDate, setCountdownTargetDate] = useState(settings?.countdownTargetDate || '2026-07-11T09:00:00');
  const [countdownLabel, setCountdownLabel] = useState(settings?.countdownLabel || '南高祭 開催まで');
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
      setEditionNumber(settings.editionNumber);
      setSubTitle(settings.subTitle);
      setAcademicYear(settings.academicYear);
      setFooterTitle(settings.footerTitle);
      setFooterSubtitle(settings.footerSubtitle);
      setVotingFormUrl(settings.votingFormUrl || '');
      setVotingButtonLabel(settings.votingButtonLabel || '南高大賞 投票フォーム');
      setPublicHours(settings.publicHours || '9:00 - 16:00');
      setCountdownTargetDate(settings.countdownTargetDate || '2026-07-11T09:00:00');
      setCountdownLabel(settings.countdownLabel || '南高祭 開催まで');
    }
  }, [settings, isOpen]);

  // Sync state when booth selection changes
  const currentBooth = booths.find((b) => b.id === selectedBoothId) || booths[0];
  const currentStageEvent = timeline.find((t) => t.id === selectedStageEventId) || timeline[0];

  useEffect(() => {
    if (currentBooth) {
      setCongestion(currentBooth.congestion);
      setWaitTime(currentBooth.waitTimeMinutes);
      setStatusMessage(currentBooth.statusMessage);
      setMenuItems(currentBooth.menuItems || []);
      setLogoUrl(currentBooth.logoUrl);
      setLogoIcon(currentBooth.logoIcon || '🎪');
    }
  }, [selectedBoothId, currentBooth?.id, isOpen]);

  useEffect(() => {
    if (currentStageEvent) {
      setStageStatus(currentStageEvent.status || 'preparing');
      setStageDelayMinutes(currentStageEvent.delayMinutes || 0);
      setStageStatusMessage(currentStageEvent.statusMessage || '');
    }
  }, [selectedStageEventId, currentStageEvent?.id, isOpen]);

  useEffect(() => {
    if (currentUser) {
      if (currentUser.role === 'booth_staff') {
        setActiveTab('booth');
        if (currentUser.assignedBoothId) {
          setSelectedBoothId(currentUser.assignedBoothId);
        }
      } else if (currentUser.role === 'stage_staff') {
        setActiveTab('schedule');
        if (currentUser.assignedStageEventId) {
          setSelectedStageEventId(currentUser.assignedStageEventId);
        }
      } else {
        if (initialTab) setActiveTab(initialTab);
        if (initialSelectedBoothId) setSelectedBoothId(initialSelectedBoothId);
        if (initialSelectedStageEventId) setSelectedStageEventId(initialSelectedStageEventId);
      }
    }
  }, [currentUser, initialTab, initialSelectedBoothId, initialSelectedStageEventId, isOpen]);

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
    onUpdateBooth(selectedBoothId, {
      congestion,
      waitTimeMinutes: waitTime,
      statusMessage: statusMessage.trim() || '混雑状況を更新しました',
      menuItems,
      logoUrl,
      logoIcon
    });

    setBoothSaveSuccess('ブース情報（混雑・完売・ロゴ）を保存しました');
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

  const handleAddNewMenuItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMenuName.trim()) return;

    const newItem: MenuItem = {
      id: `menu-${Date.now()}`,
      name: newMenuName.trim(),
      price: newMenuPrice.trim() || '¥0',
      isSoldOut: false,
      allergens: newMenuAllergens.length > 0 ? newMenuAllergens : ['なし'],
      description: newMenuDesc.trim() || undefined
    };

    const updated = [...menuItems, newItem];
    setMenuItems(updated);
    onUpdateBooth(selectedBoothId, { menuItems: updated });

    setNewMenuName('');
    setNewMenuPrice('');
    setNewMenuAllergens([]);
    setNewMenuDesc('');
    setIsAddingMenu(false);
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
      organization: newBoothOrg.trim() || '参加団体',
      category: newBoothCategory,
      buildingId: 'building-1',
      floor: 1,
      locationName: newBoothLocation.trim() || '本館 1F',
      mapCoordinates: { x: 50, y: 50 },
      description: newBoothDesc.trim() || '展示・販売を行います！ぜひお越しください！',
      priceRange: '¥100〜¥500',
      menuOrHighlights: ['イチオシ商品', 'お気軽にお立ち寄りください'],
      menuItems: [],
      logoIcon: '🎪',
      congestion: 'vacant',
      waitTimeMinutes: 0,
      statusMessage: '新設ブースです！準備完了！',
      lastUpdated: 'たった今',
      hasStamp: true,
      stampSecretCode: `${Math.floor(1000 + Math.random() * 9000)}`,
      favoriteCount: 0,
      passcode: newBoothPasscode.trim() || '1234'
    };

    onAddNewBooth(newBooth);
    setSelectedBoothId(newBooth.id);
    setIsCreatingBooth(false);
    setNewBoothName('');
    setNewBoothOrg('');
    setNewBoothLocation('');
    setNewBoothDesc('');
    setNewBoothPasscode('1234');
    setBoothSaveSuccess(`🎉 新規ブース「${newBooth.name}」を登録しました！`);
    setTimeout(() => setBoothSaveSuccess(''), 3000);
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

  // --- Handlers for Stage Event management ---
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
      statusMessage: '新設公演です',
      passcode: newStagePasscode.trim() || '1234'
    };

    onAddNewStageEvent(newEv);
    setSelectedStageEventId(newEv.id);
    setIsCreatingStageEvent(false);
    setNewStageTitle('');
    setNewStagePerformer('');
    setNewStageDesc('');
    setNewStagePasscode('1234');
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

  // --- Handlers for Passcode Management ---
  const handleUpdateMyPasscode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!myNewPasscode.trim()) return;

    if (currentUser.role === 'booth_staff' && currentUser.assignedBoothId && onUpdateBoothPasscode) {
      onUpdateBoothPasscode(currentUser.assignedBoothId, myNewPasscode.trim());
      setPasscodeSuccess('ブース担当者ログインパスワードを更新しました');
    } else if (currentUser.role === 'stage_staff' && currentUser.assignedStageEventId && onUpdateStagePasscode) {
      onUpdateStagePasscode(currentUser.assignedStageEventId, myNewPasscode.trim());
      setPasscodeSuccess('公演担当者ログインパスワードを更新しました');
    }
    setMyNewPasscode('');
    setTimeout(() => setPasscodeSuccess(''), 3000);
  };

  // --- Handlers for Stamp Rally (Utilitarian) ---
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

  const handleSaveStampStats = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onUpdateStampStats) return;

    onUpdateStampStats({
      totalParticipants: Number(statParticipants) || 0,
      totalCompletions: Number(statCompletions) || 0,
      prizesRemaining: Number(statPrizesRemaining) || 0,
      totalPrizes: Number(statTotalPrizes) || 500,
      lastUpdated: `${new Date().getHours()}:${String(new Date().getMinutes()).padStart(2, '0')} 更新`
    });

    setStampSaveSuccess('スタンプラリー全体統計数値を更新しました');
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

    const authorName =
      currentUser.role === 'admin'
        ? '南高祭運営委員会'
        : currentUser.role === 'booth_staff'
        ? currentUser.displayName
        : currentUser.role === 'stage_staff'
        ? currentUser.displayName
        : '関係者スタッフ';

    const role: 'staff' | 'booth_member' | 'stage_member' =
      currentUser.role === 'admin'
        ? 'staff'
        : currentUser.role === 'booth_staff'
        ? 'booth_member'
        : 'stage_member';

    onAddBulletinPost({
      authorName,
      role,
      tag: bulletinTag,
      content: bulletinContent.trim(),
      relatedBoothId:
        currentUser.role === 'booth_staff' ? currentUser.assignedBoothId : undefined,
      relatedStageEventId:
        currentUser.role === 'stage_staff' ? currentUser.assignedStageEventId : undefined
    });

    setBulletinContent('');
    setBulletinSuccess('掲示板に投稿しました');
    setTimeout(() => setBulletinSuccess(''), 2500);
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

  // Filter accessible posts for deletion in Bulletin tab
  const canDeletePost = (post: BulletinPost) => {
    if (currentUser.role === 'admin') return true;
    if (currentUser.role === 'booth_staff' && currentUser.assignedBoothId && post.relatedBoothId === currentUser.assignedBoothId) {
      return true;
    }
    if (currentUser.role === 'stage_staff' && currentUser.assignedStageEventId && post.relatedStageEventId === currentUser.assignedStageEventId) {
      return true;
    }
    return false;
  };

  return (
    <div
      id="staff-console-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div className="bg-white rounded-3xl w-full max-w-3xl max-h-[92vh] flex flex-col shadow-2xl border-4 border-[#4ECDC4] overflow-hidden text-[#2F2F2F]">
        {/* Utilitarian Plain Header */}
        <div className="px-4 py-3 bg-[#2F2F2F] text-white flex items-center justify-between shrink-0 border-b-2 border-slate-700">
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
        <div className="bg-slate-100 px-3 pt-2 border-b border-slate-200 flex items-center gap-1.5 overflow-x-auto text-xs font-black scrollbar-none">
          {/* Booth Staff or Admin: Booth Tab */}
          {(currentUser.role === 'admin' || currentUser.role === 'booth_staff') && (
            <button
              onClick={() => setActiveTab('booth')}
              className={`px-3 py-2 rounded-t-xl flex items-center gap-1.5 transition-colors border-t-2 border-x-2 cursor-pointer ${
                activeTab === 'booth'
                  ? 'bg-white border-slate-300 text-slate-900 -mb-px shadow-xs'
                  : 'bg-transparent border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <Sliders className="w-3.5 h-3.5 text-slate-600" />
              <span>ブース管理・混雑・ロゴ</span>
            </button>
          )}

          {/* Stage Staff or Admin: Stage Tab */}
          {(currentUser.role === 'admin' || currentUser.role === 'stage_staff') && (
            <button
              onClick={() => setActiveTab('schedule')}
              className={`px-3 py-2 rounded-t-xl flex items-center gap-1.5 transition-colors border-t-2 border-x-2 cursor-pointer ${
                activeTab === 'schedule'
                  ? 'bg-white border-slate-300 text-slate-900 -mb-px shadow-xs'
                  : 'bg-transparent border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <Calendar className="w-3.5 h-3.5 text-slate-600" />
              <span>公演進行・ステータス</span>
            </button>
          )}

          {/* Bulletin Tab for everyone */}
          <button
            onClick={() => setActiveTab('bulletin')}
            className={`px-3 py-2 rounded-t-xl flex items-center gap-1.5 transition-colors border-t-2 border-x-2 cursor-pointer ${
              activeTab === 'bulletin'
                ? 'bg-white border-slate-300 text-slate-900 -mb-px shadow-xs'
                : 'bg-transparent border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5 text-slate-600" />
            <span>掲示板速報・管理</span>
          </button>

          {/* Password Tab for Booth/Stage Staff */}
          {currentUser.role !== 'admin' && (
            <button
              onClick={() => setActiveTab('passcode')}
              className={`px-3 py-2 rounded-t-xl flex items-center gap-1.5 transition-colors border-t-2 border-x-2 cursor-pointer ${
                activeTab === 'passcode'
                  ? 'bg-white border-slate-300 text-slate-900 -mb-px shadow-xs'
                  : 'bg-transparent border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5 text-slate-600" />
              <span>パスワード変更</span>
            </button>
          )}

          {/* Admin Only Tabs */}
          {currentUser.role === 'admin' && (
            <>
              <button
                onClick={() => setActiveTab('settings')}
                className={`px-3 py-2 rounded-t-xl flex items-center gap-1.5 transition-colors border-t-2 border-x-2 cursor-pointer ${
                  activeTab === 'settings'
                    ? 'bg-white border-slate-300 text-teal-700 -mb-px shadow-xs font-black'
                    : 'bg-transparent border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <Globe className="w-3.5 h-3.5 text-teal-600" />
                <span>🌐 全体設定・公開準備中切替</span>
              </button>

              <button
                onClick={() => setActiveTab('moderation')}
                className={`px-3 py-2 rounded-t-xl flex items-center gap-1.5 transition-colors border-t-2 border-x-2 cursor-pointer ${
                  activeTab === 'moderation'
                    ? 'bg-white border-slate-300 text-purple-700 -mb-px shadow-xs font-black'
                    : 'bg-transparent border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <Ban className="w-3.5 h-3.5 text-purple-600" />
                <span>🚫 投稿制限管理</span>
              </button>

              <button
                onClick={() => setActiveTab('all_passcodes')}
                className={`px-3 py-2 rounded-t-xl flex items-center gap-1.5 transition-colors border-t-2 border-x-2 cursor-pointer ${
                  activeTab === 'all_passcodes'
                    ? 'bg-white border-slate-300 text-slate-900 -mb-px shadow-xs'
                    : 'bg-transparent border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5 text-slate-600" />
                <span>パスワード一覧</span>
              </button>

              <button
                onClick={() => setActiveTab('stamp')}
                className={`px-3 py-2 rounded-t-xl flex items-center gap-1.5 transition-colors border-t-2 border-x-2 cursor-pointer ${
                  activeTab === 'stamp'
                    ? 'bg-white border-slate-300 text-[#FF6B6B] -mb-px shadow-xs'
                    : 'bg-transparent border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <Award className="w-3.5 h-3.5 text-[#FF6B6B]" />
                <span>スタンプ設定・統計</span>
              </button>

              <button
                onClick={() => setActiveTab('lost_item')}
                className={`px-3 py-2 rounded-t-xl flex items-center gap-1.5 transition-colors border-t-2 border-x-2 cursor-pointer ${
                  activeTab === 'lost_item'
                    ? 'bg-white border-slate-300 text-slate-900 -mb-px shadow-xs'
                    : 'bg-transparent border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <PackageSearch className="w-3.5 h-3.5 text-slate-600" />
                <span>忘れ物管理</span>
              </button>

              <button
                onClick={() => setActiveTab('emergency')}
                className={`px-3 py-2 rounded-t-xl flex items-center gap-1.5 transition-colors border-t-2 border-x-2 cursor-pointer ${
                  activeTab === 'emergency'
                    ? 'bg-white border-slate-300 text-red-600 -mb-px shadow-xs'
                    : 'bg-transparent border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <Megaphone className="w-3.5 h-3.5 text-red-600" />
                <span>緊急アナウンス</span>
              </button>
            </>
          )}
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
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
                  {currentUser.role === 'admin' && (
                    <button
                      onClick={() => setIsCreatingBooth((p) => !p)}
                      className="px-2.5 py-1 bg-[#2F2F2F] text-white hover:bg-black rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>新規ブース追加</span>
                    </button>
                  )}
                </div>

                {currentUser.role === 'admin' ? (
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
                      placeholder="ブース名（例: チュロス本舗）"
                      value={newBoothName}
                      onChange={(e) => setNewBoothName(e.target.value)}
                      className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                    />
                    <input
                      required
                      placeholder="団体名（例: 2年B組, 茶道部）"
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
                      placeholder="配置場所（例: 本館2F 201教室）"
                      value={newBoothLocation}
                      onChange={(e) => setNewBoothLocation(e.target.value)}
                      className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                    />
                    <div className="sm:col-span-2">
                      <input
                        required
                        placeholder="担当者ログインパスワード（例: 1234）"
                        value={newBoothPasscode}
                        onChange={(e) => setNewBoothPasscode(e.target.value)}
                        className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold"
                      />
                    </div>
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

              {/* Congestion Level Standard Selector (Strictly normal sized, no huge icons) */}
              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-700">混雑状況（リアルタイム反映）</label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-xs font-bold">
                  {[
                    { id: 'vacant', label: '🟢 空きあり', color: 'border-emerald-400 text-emerald-800 bg-emerald-50' },
                    { id: 'moderate', label: '🟡 やや混雑', color: 'border-amber-400 text-amber-800 bg-amber-50' },
                    { id: 'crowded', label: '🟠 混雑中', color: 'border-orange-400 text-orange-800 bg-orange-50' },
                    { id: 'very_crowded', label: '🔴 大混雑', color: 'border-red-400 text-red-800 bg-red-50' },
                    { id: 'sold_out', label: '⚫ 完売・終了', color: 'border-slate-400 text-slate-800 bg-slate-100' }
                  ].map((level) => (
                    <button
                      key={level.id}
                      type="button"
                      onClick={() => {
                        soundManager.playPop();
                        setCongestion(level.id as CongestionLevel);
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
              </div>

              {/* Custom Logo Image Upload */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                <label className="text-xs font-black text-slate-700 flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-[#4ECDC4]" />
                  <span>ブースロゴ・写真画像の設定</span>
                </label>
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-2xl bg-white border-2 border-dashed border-slate-300 flex items-center justify-center overflow-hidden shrink-0">
                    {logoUrl ? (
                      <img src={logoUrl} alt="Logo" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-2xl">{logoIcon || '🎪'}</span>
                    )}
                  </div>
                  <div className="space-y-1 text-xs">
                    <input
                      type="file"
                      ref={fileInputRef}
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 rounded-xl font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>画像を選択してアップロード</span>
                    </button>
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
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        required
                        placeholder="商品名（例: 特製たこ焼き 6個入）"
                        value={newMenuName}
                        onChange={(e) => setNewMenuName(e.target.value)}
                        className="p-2 bg-slate-50 border rounded-lg font-bold"
                      />
                      <input
                        placeholder="価格（例: ¥400）"
                        value={newMenuPrice}
                        onChange={(e) => setNewMenuPrice(e.target.value)}
                        className="p-2 bg-slate-50 border rounded-lg font-bold"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setIsAddingMenu(false)}
                        className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg"
                      >
                        キャンセル
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1 bg-[#2F2F2F] text-white rounded-lg font-bold"
                      >
                        追加
                      </button>
                    </div>
                  </form>
                )}

                {menuItems.length === 0 ? (
                  <p className="text-xs text-slate-400 font-medium py-2">登録されたメニューはありません。</p>
                ) : (
                  <div className="space-y-1.5">
                    {menuItems.map((item) => (
                      <div
                        key={item.id}
                        className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <span className={`font-black ${item.isSoldOut ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                            {item.name}
                          </span>
                          <span className="ml-2 font-mono text-slate-500 font-bold">{item.price}</span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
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
                    ))}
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

          {/* ================= TAB: STAGE MANAGEMENT ================= */}
          {activeTab === 'schedule' && (currentUser.role === 'admin' || currentUser.role === 'stage_staff') && (
            <div className="space-y-4">
              {stageSaveSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-xs font-black text-emerald-800 flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{stageSaveSuccess}</span>
                </div>
              )}

              {/* Stage Event Selector */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black text-slate-700 flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-[#FF6B6B]" />
                    <span>対象公演・ステージ演目</span>
                  </label>
                  {currentUser.role === 'admin' && (
                    <button
                      onClick={() => setIsCreatingStageEvent((p) => !p)}
                      className="px-2.5 py-1 bg-[#2F2F2F] text-white hover:bg-black rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>新規公演追加</span>
                    </button>
                  )}
                </div>

                {currentUser.role === 'admin' ? (
                  <select
                    value={selectedStageEventId}
                    onChange={(e) => setSelectedStageEventId(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm font-bold text-slate-800 focus:ring-2 focus:ring-[#4ECDC4]"
                  >
                    {timeline.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        [Day {ev.day} {ev.startTime}] {ev.performer} - {ev.title} ({ev.stageLocation})
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm font-black text-slate-900">
                    [Day {currentStageEvent?.day} {currentStageEvent?.startTime}] {currentStageEvent?.performer} - {currentStageEvent?.title}
                  </div>
                )}
              </div>

              {/* New Stage Form for Admin */}
              {isCreatingStageEvent && currentUser.role === 'admin' && (
                <form onSubmit={handleCreateStageEvent} className="p-4 bg-teal-50/60 border-2 border-teal-300 rounded-2xl space-y-3 animate-in fade-in">
                  <div className="font-black text-xs sm:text-sm text-teal-900 flex items-center gap-1.5">
                    <Plus className="w-4 h-4" />
                    <span>新規ステージ公演登録</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <input
                      required
                      placeholder="演目名（例: サマーコンサート 2026）"
                      value={newStageTitle}
                      onChange={(e) => setNewStageTitle(e.target.value)}
                      className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                    />
                    <input
                      required
                      placeholder="出演団体（例: 吹奏楽部）"
                      value={newStagePerformer}
                      onChange={(e) => setNewStagePerformer(e.target.value)}
                      className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                    />
                    <select
                      value={newStageDay}
                      onChange={(e) => setNewStageDay(Number(e.target.value) as 1 | 2)}
                      className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                    >
                      <option value={1}>Day 1 (7/5 土)</option>
                      <option value={2}>Day 2 (7/6 日)</option>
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
                            : '視聴覚ホール'
                        );
                      }}
                      className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                    >
                      <option value="gym">🏟️ 体育館 メインステージ</option>
                      <option value="courtyard">🍢 中庭 特設ステージ</option>
                      <option value="hall">🎬 視聴覚ホール</option>
                    </select>
                    <input
                      required
                      placeholder="担当者ログインパスワード（例: 1234）"
                      value={newStagePasscode}
                      onChange={(e) => setNewStagePasscode(e.target.value)}
                      className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                    />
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

              {/* Simple 3-state Stage Progress (準備中 / 進行中 / 終了) */}
              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-700">公演進行ステータス</label>
                <div className="grid grid-cols-3 gap-2 text-xs font-bold">
                  {[
                    { id: 'preparing', label: '⏳ 準備中', desc: '開場前・リハーサル中', color: 'border-teal-400 text-teal-800 bg-teal-50' },
                    { id: 'in_progress', label: '🔴 進行中（NOW）', desc: '現在本番ステージ中', color: 'border-red-400 text-red-800 bg-red-50' },
                    { id: 'ended', label: '⚪ 終了', desc: '本番ステージ終了', color: 'border-slate-300 text-slate-600 bg-slate-100' }
                  ].map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        soundManager.playPop();
                        setStageStatus(st.id as StageStatus);
                      }}
                      className={`p-2.5 rounded-xl border-2 transition-all text-center cursor-pointer ${st.color} ${
                        stageStatus === st.id ? 'ring-2 ring-slate-800 font-black shadow-xs' : 'opacity-60 hover:opacity-100'
                      }`}
                    >
                      <div>{st.label}</div>
                      <div className="text-[10px] font-normal text-slate-500 mt-0.5">{st.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Delay Minutes & Message */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-black text-slate-700">遅延時間（分）※0で非表示</label>
                  <input
                    type="number"
                    min="0"
                    max="120"
                    step="5"
                    value={stageDelayMinutes}
                    onChange={(e) => setStageDelayMinutes(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm font-bold mt-1"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-black text-slate-700">来場者アナウンス一言</label>
                  <input
                    type="text"
                    value={stageStatusMessage}
                    onChange={(e) => setStageStatusMessage(e.target.value)}
                    placeholder="例: まもなく開演いたします！体育館へお集まりください"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm font-bold mt-1"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                {currentUser.role === 'admin' ? (
                  confirmingDeleteStage ? (
                    <div className="flex items-center gap-1.5 bg-red-50 border border-red-200 rounded-xl p-1.5 animate-in fade-in">
                      <span className="text-xs font-bold text-red-700">本当に削除しますか？</span>
                      <button
                        type="button"
                        onClick={handleDeleteCurrentStageEvent}
                        className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-xs font-black rounded-lg cursor-pointer"
                      >
                        削除実行
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmingDeleteStage(false)}
                        className="px-2.5 py-1 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-lg cursor-pointer"
                      >
                        キャンセル
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmingDeleteStage(true)}
                      className="px-3 py-2 text-red-600 hover:bg-red-50 text-xs font-bold rounded-xl flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>公演を削除</span>
                    </button>
                  )
                ) : <div />}

                <button
                  type="button"
                  onClick={handleSaveStageEvent}
                  className="px-6 py-2.5 bg-[#FF6B6B] hover:bg-[#ff5252] text-white text-xs sm:text-sm font-black rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer"
                >
                  公演ステータスを更新・反映
                </button>
              </div>
            </div>
          )}

          {/* ================= TAB: MY PASSCODE CHANGE (STAFF) ================= */}
          {activeTab === 'passcode' && currentUser.role !== 'admin' && (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-4 max-w-lg mx-auto">
              <div className="flex items-center gap-2 text-slate-900 font-black text-sm">
                <KeyRound className="w-4 h-4 text-[#FF6B6B]" />
                <span>担当者ログインパスワードの変更</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed font-medium">
                次回以降、ログインする際に入力する新しいパスワード（暗証番号）を設定できます。
              </p>

              {passcodeSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-xs font-black text-emerald-800 flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{passcodeSuccess}</span>
                </div>
              )}

              <form onSubmit={handleUpdateMyPasscode} className="space-y-3">
                <div>
                  <label className="text-xs font-bold text-slate-700">新しいパスワード</label>
                  <input
                    required
                    type="text"
                    value={myNewPasscode}
                    onChange={(e) => setMyNewPasscode(e.target.value)}
                    placeholder="新しいパスワード（例: 5678）"
                    className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm font-bold mt-1"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!myNewPasscode.trim()}
                  className="w-full py-2.5 bg-[#2F2F2F] hover:bg-black text-[#FFE66D] font-black text-xs rounded-xl transition-all disabled:opacity-50 cursor-pointer"
                >
                  パスワードを変更する
                </button>
              </form>
            </div>
          )}

          {/* ================= TAB: ALL PASSCODES (ADMIN ONLY) ================= */}
          {activeTab === 'all_passcodes' && currentUser.role === 'admin' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="text-xs sm:text-sm font-black text-slate-900 flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-[#FF6B6B]" />
                  <span>全団体・公演ログインパスワード管理（本部専用）</span>
                </div>
                <button
                  onClick={() => setShowAdminPasscodes((p) => !p)}
                  className="px-2.5 py-1 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-lg flex items-center gap-1 cursor-pointer"
                >
                  {showAdminPasscodes ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{showAdminPasscodes ? 'パスワードを隠す' : 'パスワードを表示'}</span>
                </button>
              </div>

              {/* Booths Passcodes */}
              <div className="space-y-2">
                <h4 className="text-xs font-black text-slate-700 flex items-center gap-1">
                  <Store className="w-3.5 h-3.5 text-[#FF6B6B]" />
                  <span>ブース一覧とパスワード</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {booths.map((b) => (
                    <div key={b.id} className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-black text-slate-800 truncate">{b.organization} {b.name}</div>
                        <div className="text-[10px] text-slate-500">{b.locationName}</div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="font-mono font-bold bg-white px-2 py-0.5 border border-slate-300 rounded text-slate-700">
                          {showAdminPasscodes ? b.passcode || '1234' : '••••'}
                        </span>
                        {onUpdateBoothPasscode && (
                          <button
                            onClick={() => {
                              const newP = window.prompt(`「${b.name}」の新しいパスワードを入力してください`, b.passcode || '1234');
                              if (newP && newP.trim()) {
                                onUpdateBoothPasscode(b.id, newP.trim());
                              }
                            }}
                            className="text-[10px] text-teal-700 font-bold hover:underline cursor-pointer"
                          >
                            変更
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Stages Passcodes */}
              <div className="space-y-2 pt-2 border-t border-slate-200">
                <h4 className="text-xs font-black text-slate-700 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#4ECDC4]" />
                  <span>ステージ公演一覧とパスワード</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {timeline.map((ev) => (
                    <div key={ev.id} className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-black text-slate-800 truncate">{ev.performer}</div>
                        <div className="text-[10px] text-slate-500">{ev.title}</div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="font-mono font-bold bg-white px-2 py-0.5 border border-slate-300 rounded text-slate-700">
                          {showAdminPasscodes ? ev.passcode || '1234' : '••••'}
                        </span>
                        {onUpdateStagePasscode && (
                          <button
                            onClick={() => {
                              const newP = window.prompt(`「${ev.performer}」の新しいパスワードを入力してください`, ev.passcode || '1234');
                              if (newP && newP.trim()) {
                                onUpdateStagePasscode(ev.id, newP.trim());
                              }
                            }}
                            className="text-[10px] text-teal-700 font-bold hover:underline cursor-pointer"
                          >
                            変更
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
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

          {/* ================= TAB: STAMP RALLY (PURE UTILITARIAN, NO LOGOS) ================= */}
          {activeTab === 'stamp' && currentUser.role === 'admin' && (
            <div className="space-y-4 text-xs">
              {stampSaveSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl font-black text-emerald-800 flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{stampSaveSuccess}</span>
                </div>
              )}

              {/* Utilitarian Stats Editor */}
              <form onSubmit={handleSaveStampStats} className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                <div className="font-black text-slate-800 text-xs sm:text-sm flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-[#FF6B6B]" />
                  <span>スタンプラリー全体参加状況・景品残数設定</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div>
                    <label className="font-bold text-slate-600 text-[11px]">総参加者数</label>
                    <input
                      type="number"
                      value={statParticipants}
                      onChange={(e) => setStatParticipants(Number(e.target.value))}
                      className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold mt-0.5"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-600 text-[11px]">完全制覇者数</label>
                    <input
                      type="number"
                      value={statCompletions}
                      onChange={(e) => setStatCompletions(Number(e.target.value))}
                      className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold mt-0.5"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-600 text-[11px]">景品残数</label>
                    <input
                      type="number"
                      value={statPrizesRemaining}
                      onChange={(e) => setStatPrizesRemaining(Number(e.target.value))}
                      className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold mt-0.5"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-600 text-[11px]">景品総準備数</label>
                    <input
                      type="number"
                      value={statTotalPrizes}
                      onChange={(e) => setStatTotalPrizes(Number(e.target.value))}
                      className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold mt-0.5"
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-[#2F2F2F] hover:bg-black text-[#FFE66D] font-black rounded-xl cursor-pointer"
                  >
                    統計数値を更新
                  </button>
                </div>
              </form>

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
                        placeholder="スポット名（例: 本館1F 総合案内所）"
                        value={newSpotTitle}
                        onChange={(e) => setNewSpotTitle(e.target.value)}
                        className="p-2 bg-slate-50 border rounded-lg font-bold"
                      />
                      <input
                        required
                        placeholder="設置場所（例: 本館1F）"
                        value={newSpotLocation}
                        onChange={(e) => setNewSpotLocation(e.target.value)}
                        className="p-2 bg-slate-50 border rounded-lg font-bold"
                      />
                      <input
                        placeholder="ヒント（例: 入口看板のすぐ横！）"
                        value={newSpotHint}
                        onChange={(e) => setNewSpotHint(e.target.value)}
                        className="p-2 bg-slate-50 border rounded-lg font-bold"
                      />
                      <input
                        required
                        placeholder="4桁暗証コード（例: 2026）"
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

                  const updatedCountdowns = settings?.countdowns && settings.countdowns.length > 0
                    ? settings.countdowns.map((cd, i) =>
                        i === 0
                          ? { ...cd, targetTime: countdownTargetDate, title: countdownLabel || cd.title }
                          : cd
                      )
                    : [
                        {
                          id: 'cd-1',
                          title: countdownLabel || '南高祭 開催まで',
                          targetTime: countdownTargetDate
                        }
                      ];

                  onUpdateSettings({
                    siteTitle,
                    editionNumber: Number(editionNumber),
                    subTitle,
                    academicYear,
                    footerTitle,
                    footerSubtitle,
                    votingFormUrl,
                    votingButtonLabel,
                    publicHours,
                    countdownTargetDate,
                    countdownLabel,
                    countdowns: updatedCountdowns
                  });
                  soundManager.playCelebration();
                  setSettingsSuccess('全ポータル設定（カウントダウン・基本情報）を保存・更新しました！');
                  setTimeout(() => setSettingsSuccess(''), 3000);
                }}
                className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-4"
              >
                <div className="font-black text-slate-800 text-xs sm:text-sm flex items-center gap-1.5">
                  <Settings className="w-4 h-4 text-teal-600" />
                  <span>サイト基本情報・ヘッダー・フッター・テーマ編集</span>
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
                    <label className="font-black text-slate-700">一般公開時間</label>
                    <input
                      value={publicHours}
                      onChange={(e) => setPublicHours(e.target.value)}
                      placeholder="例: 9:00 - 16:00"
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

                  <div>
                    <label className="font-black text-slate-700">カウントダウン目標日時</label>
                    <input
                      type="datetime-local"
                      value={countdownTargetDate}
                      onChange={(e) => setCountdownTargetDate(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold mt-1"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-black rounded-xl shadow-xs transition-all cursor-pointer"
                  >
                    基本設定・カウントダウンを保存
                  </button>
                </div>
              </form>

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
