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
  checkIsBanned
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
  Square
} from 'lucide-react';
import { soundManager } from '../utils/soundEffects';
import { decorEmoji } from '../utils/themeColors';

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
