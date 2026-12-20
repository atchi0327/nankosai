import {
  Booth,
  Building,
  UserSession,
  FestivalSettings,
  isCongestionHidden,
  isFacilityBooth
} from '../types';

export type CongestionLevel = 'vacant' | 'moderate' | 'crowded' | 'very_crowded' | 'sold_out';

// Specific booth categories requested by user
export type BoothCategory =
  | '屋台'
  | 'クラブ'
  | '有志団体'
  | '飲食店'
  | 'お化け屋敷'
  | '縁日'
  | 'アトラクション'
  | 'カジノ'
  | '脱出ゲーム'
  | '施設';

export interface MenuItem {
  id: string;
  name: string;
  price: string; // e.g. "¥400", "¥250", "無料"
  isSoldOut: boolean;
  allergens: string[]; // e.g. ["卵", "乳", "小麦", "大豆"]
  description?: string;
}

export interface BoothSNS {
  instagram?: string;
  twitter?: string;
  website?: string; // 公式HP・オンライン注文・予約サイトなど
}

export interface Booth {
  id: string;
  name: string;
  organization: string; // e.g. "3年A組", "軽音楽部", "美術部"（自動販売機・公衆電話などの施設で団体名なしは ""）
  category: BoothCategory;
  buildingId: string; // "building-1", "building-2", "gym", "courtyard"
  floor: number; // 1, 2, 3
  locationName: string; // "本館 2F 201教室"
  mapCoordinates?: {
    x: number;
    y: number;
  };
  description: string;
  priceRange?: string;
  menuOrHighlights: string[];
  menuItems?: MenuItem[]; // Detailed menus with allergens, prices, and sold-out flags
  logoUrl?: string; // Custom uploaded image (data URL) or preset image URL
  logoIcon?: string; // Fallback icon / emoji
  congestion: CongestionLevel;
  waitTimeMinutes: number;
  statusMessage: string;
  lastUpdated: string; // ISO string or relative format
  hasStamp: boolean;
  stampSecretCode: string;
  favoriteCount: number;
  imageUrl?: string;
  passcode?: string;
  sns?: BoothSNS;
}

// 施設（自動販売機・公衆電話など）は混雑情報・一括終了・混雑絞り込みの対象から自動で除外する
export function isCongestionHidden(
  booth?: Pick<Booth, 'category'> | null
): boolean {
  return booth?.category === '施設';
}

export interface Building {
  id: string;
  name: string;
  shortName: string;
  floors: number[];
  color: string;
  iconName: string;
  description: string;
}

export interface FacilityMarker {
  id: string;
  name: string;
  type: 'restroom' | 'first_aid' | 'info' | 'trash' | 'rest_area' | 'drink';
  buildingId: string;
  floor: number;
  locationName: string;
  mapCoordinates: { x: number; y: number };
}

export const isFacilityBooth = (booth: Pick<Booth, 'category'>): boolean => {
  const cat = String(booth.category || '');
  return cat === '施設' || cat === '自動販売機' || cat === '公衆電話';
};

export type StageStatus = 'preparing' | 'in_progress' | 'ended';

// Stage categories requested by user
export type StageCategory =
  | 'バンド'
  | '吹奏楽'
  | '合唱'
  | 'ダンス'
  | '演劇'
  | 'アート'
  | 'その他';

export type StageVenueId = 'gym1' | 'hall';

export interface TimelineEvent {
  id: string;
  title: string;
  performer: string;
  stageLocation: string; // "第1体育館", "視聴覚ホール"
  stageId: StageVenueId;
  day: 1 | 2;
  startTime: string; // "10:30"
  endTime: string; // "11:15"
  category: StageCategory;
  description: string;
  highlights: string[];
  status?: StageStatus;
  delayMinutes?: number;
  statusMessage?: string;
  performerLogoUrl?: string;
  performerLogoIcon?: string;
  passcode?: string;
  sns?: BoothSNS;
}

export type BulletinPosterType = 'booth' | 'stage' | 'street' | 'admin';

export interface BulletinPost {
  id: string;
  authorName: string; // e.g. "3年A組「純喫茶みなみ」", "南高祭運営委員会"
  posterType: BulletinPosterType;
  role: 'booth_member' | 'stage_member' | 'admin';
  category: 'ブース' | 'ステージ発表' | 'ストリートパフォーマンス' | '運営委員会';
  tag?: string;
  content: string;
  timestamp: string;
  likes: number;
  likedByMe?: boolean;
  relatedBoothId?: string;
  relatedStageEventId?: string;
  pinned?: boolean;
}

export type AnnouncementUrgency = 'emergency' | 'important' | 'info' | 'normal';

export interface Announcement {
  id: string;
  title: string;
  content: string;
  urgency: AnnouncementUrgency;
  priority?: 'urgent' | 'important' | 'normal';
  timestamp: string;
  read?: boolean;
  author?: string;
  category?: string;
}

export interface StampSpot {
  id: string;
  title: string;
  boothId?: string;
  location: string;
  hint: string;
  icon: string;
  logoUrl?: string;
  secretCode: string;
  collected: boolean;
  collectedAt?: string;
  order: number;
  rewardTag: string;
}

export interface StampRallyStats {
  totalParticipants: number;
  totalCompletions: number;
  prizesRemaining: number;
  totalPrizes: number;
  prizeAlertThreshold?: number;
  lastUpdated: string;
}

export type LostItemCategory = 'electronics' | 'wallet_card' | 'stationery' | 'umbrella' | 'clothing' | 'keys_accessory' | 'other';

export type LostItemStatus = 'stored' | 'returned';

export interface LostItem {
  id: string;
  title: string;
  category: LostItemCategory;
  description: string;
  foundLocation: string;
  foundTime: string;
  storageLocation: string; // e.g., "南高祭運営委員会（本館1F）"
  status: LostItemStatus;
  reportedBy: string; // e.g., "運営委員スタッフ", "本館巡回係"
  registeredAt: string;
  photoEmoji?: string;
}

export type StaffRole = 'admin' | 'booth_staff' | 'stage_staff';

export interface UserSession {
  role: StaffRole;
  name: string;
  displayName: string;
  username?: string;
  assignedBoothId?: string;
  assignedBoothName?: string;
  assignedStageEventId?: string;
  assignedStageEventTitle?: string;
  token?: string;
  userId?: string;
}

// Countdown configuration
export interface CountdownTarget {
  id: string;
  title: string; // e.g. "1日目 一般公開開始まで", "1日目終了まで", "2日目終了まで"
  targetTime: string; // ISO 8601 or "YYYY-MM-DDTHH:mm:ss"
  description?: string;
}

// Message/Greetings by Principal, Chairman, Departments
export interface GreetingMessage {
  id: string;
  roleTitle: string; // e.g. "学校長", "南高祭運営委員会 会長", "広報接待部", "環境美化部"
  authorName: string; // e.g. "山田 太郎", "佐藤 花子"
  message: string;
  avatarIcon?: string;
  title?: string;
  authorRole?: string;
}

// Module visibility (ready vs coming soon / lock)
export interface ModuleVisibility {
  boothList: boolean;
  timetable: boolean;
  map: boolean;
  bulletin: boolean;
  stampRally: boolean;
  lostAndFound: boolean;
  geoGuessr?: boolean;
  faq?: boolean;
}

// Moderation Settings
export interface BannedAuthorRecord {
  bannedUntil: number | null; // epoch timestamp in ms, or null for indefinite
  reason?: string;
  bannedAt: number;
}

export interface ModerationSettings {
  bannedAuthors: Record<string, BannedAuthorRecord> | string[]; // key: boothId, stageId, or authorName
  globalRateLimitMinutes: number; // 0, 1, 5, 10, 20, 30
}

export function checkIsBanned(
  bannedAuthors: Record<string, BannedAuthorRecord> | string[] | undefined | null,
  key: string | undefined | null
): boolean {
  if (!key || !bannedAuthors) return false;
  if (Array.isArray(bannedAuthors)) {
    return bannedAuthors.includes(key);
  }
  if (typeof bannedAuthors === 'object') {
    const record = bannedAuthors[key];
    if (!record) return false;
    if (record.bannedUntil === null || record.bannedUntil === undefined) return true;
    return record.bannedUntil > Date.now();
  }
  return false;
}

export interface AccountCredential {
  id: string; // e.g. "acc-admin", "acc-booth-3c"
  emailOrId: string; // e.g. "admin@festival.local" or "booth-3c"
  password: string;
  role: StaffRole;
  displayName: string;
  assignedBoothId?: string;
  assignedBoothName?: string;
  assignedStageEventId?: string;
  assignedStageEventTitle?: string;
}

// Global Festival Settings & Customization
export interface FestivalSettings {
  siteTitle: string; // "南高祭 公式ポータル"
  editionNumber: string | number; // "74" or 74
  subTitle: string; // "南じゃもんじゃ"
  academicYear: string; // "2026"
  footerTitle: string; // "北海道札幌南高等学校 第74回南高祭運営委員会"
  footerSubtitle: string; // "All rights reserved. Powered by 祭Navi"
  logoUrl?: string;
  voteFormUrl?: string; // "https://forms.google.com/..."
  voteFormLabel?: string; // "みなみ大賞に投票する！"
  votingFormUrl?: string;
  votingButtonLabel?: string;
  openHoursDay1?: string; // "9:30 〜 15:30（一般公開）"
  openHoursDay2?: string; // "9:00 〜 15:00（一般公開）"
  publicHours?: string;
  countdowns?: CountdownTarget[];
  activeCountdownId?: string;
  countdownTargetDate?: string;
  countdownLabel?: string;
  gymCustomName?: string;
  courtyardCustomName?: string;
  hallCustomName?: string;
  gymOperationMode?: 'auto_schedule' | 'manual' | 'paused';
  courtyardOperationMode?: 'auto_schedule' | 'manual' | 'paused';
  hallOperationMode?: 'auto_schedule' | 'manual' | 'paused';
  greetings?: GreetingMessage[];
  moduleVisibility?: ModuleVisibility;
  maintenanceMode?: boolean; // 公開準備中切り替え
  prizeAlertThreshold?: number; // 景品残数アラート閾値（例: 15個以下）
  moderation?: ModerationSettings;
  accountCredentials?: AccountCredential[];
  logoText?: string;
  themeColor?: string;
  showDecorativeEmojis?: boolean;
  scheduleDay1Date?: string;
  scheduleDay2Date?: string;
  officialGuide?: {
    wasteRules: Array<{ title: string; desc: string }>;
    foodRules: Array<{ title: string; desc: string }>;
    stageRules: Array<{ title: string; desc: string }>;
    evacuationGuide: {
      title: string;
      assemblyPoint: string;
      instructions: string[];
    };
  };
}

export interface TriviaCard {
  id: string;
  title: string;
  content: string;
  isSatsunanOnly: boolean; // true: "This is Satsunan!" / false: 高校の特色（中学との違い）
  sortOrder: number;
  updatedAt?: string;
}

export interface GeoGuessrQuestion {
  id: string;
  imageUrl: string; // 例: '/geoguessr/q01.webp'
  answerFloor: 1 | 2 | 3 | 4 | 5;
  answerCoords: { x: number; y: number }; // CampusMap 共通の正規化座標
  answerLabel: string; // 例: '2F 物理教室前の廊下'
  hint?: string;
  explanation?: string;
  difficulty?: 'easy' | 'normal' | 'hard';
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  sortOrder: number;
  isPublished: boolean;
  updatedAt?: string;
}
