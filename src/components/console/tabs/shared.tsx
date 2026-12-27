import React from 'react';
import { Booth, CongestionLevel, UserSession, LostItem, LostItemStatus, BulletinPost, MenuItem, Announcement, TimelineEvent, StampSpot, StampRallyStats, BoothCategory, FestivalSettings, TriviaCard } from '../../../types';
import { Megaphone, ShieldCheck, MessageSquareQuote, GraduationCap, User, Users, Building2, Leaf, Sparkles, Music, Info } from 'lucide-react';
import { FaqItem } from '../../../types';

export type StaffConsoleTab =
  | 'booth'
  | 'schedule'
  | 'lost_item'
  | 'bulletin'
  | 'emergency'
  | 'stamp'
  | 'settings'
  | 'moderation';

export interface StaffConsoleModalProps {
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

export const normalizeHexColor = (raw?: string): string => {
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

export const LEGACY_GREETING_ICON_MAP: Record<string, string> = {
  '👨‍🏫': 'graduation',
  '🧑‍🎓': 'users',
  '🎓': 'graduation',
  '🎤': 'music',
  '🎪': 'sparkles'
};

export const GREETING_ICON_OPTIONS = [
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

export function resolveGreetingIconKey(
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

export function renderGreetingIcon(iconKey: string, className = 'w-4 h-4') {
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
