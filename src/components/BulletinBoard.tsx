import React, { useState } from 'react';
import {
  BulletinPost,
  Booth,
  UserSession,
  TimelineEvent,
  FestivalSettings,
  BulletinPosterType
} from '../types';
import { matchFuzzyText } from '../utils/searchFuzzy';
import {
  MessageSquare,
  Send,
  Heart,
  Search,
  Sparkles,
  Utensils,
  Mic2,
  AlertCircle,
  Plus,
  X,
  ShieldCheck,
  Store,
  Trash2,
  Lock,
  Clock,
  Ban,
  Sliders,
  Megaphone,
  CheckCircle2,
  Tag,
  Flame,
  Info
} from 'lucide-react';
import { soundManager } from '../utils/soundEffects';

interface BulletinBoardProps {
  posts: BulletinPost[];
  booths: Booth[];
  timeline?: TimelineEvent[];
  currentUser: UserSession | null;
  settings: FestivalSettings;
  onAddPost: (newPost: Omit<BulletinPost, 'id' | 'timestamp' | 'likes' | 'likedByMe'>) => void;
  onDeletePost?: (postId: string) => void;
  onToggleLike: (postId: string) => void;
  onViewBoothOnMap: (boothId: string) => void;
  onOpenLogin: () => void;
  onUpdateSettings?: (updates: Partial<FestivalSettings>) => void;
}

const GENRE_META_MAP: Record<string, { label: string; emoji: string; badgeClass: string }> = {
  '屋台': { label: '屋台', emoji: '🍳', badgeClass: 'bg-white text-slate-800 border-slate-300' },
  'クラブ': { label: 'クラブ', emoji: '🎨', badgeClass: 'bg-sky-50 text-sky-900 border-sky-300' },
  '有志団体': { label: '有志団体', emoji: '✨', badgeClass: 'bg-purple-50 text-purple-900 border-purple-300' },
  '飲食店': { label: '飲食店', emoji: '☕', badgeClass: 'bg-white text-slate-800 border-slate-300' },
  '縁日': { label: '縁日', emoji: '🎯', badgeClass: 'bg-fuchsia-50 text-fuchsia-900 border-fuchsia-300' },
  'お化け屋敷': { label: 'お化け屋敷', emoji: '👻', badgeClass: 'bg-indigo-50 text-indigo-900 border-indigo-300' },
  'アトラクション': { label: 'アトラクション', emoji: '🎪', badgeClass: 'bg-blue-50 text-blue-900 border-blue-300' },
  'カジノ': { label: 'カジノ', emoji: '♠️', badgeClass: 'bg-violet-50 text-violet-900 border-violet-300' },
  '脱出ゲーム': { label: '脱出ゲーム', emoji: '🧪', badgeClass: 'bg-cyan-50 text-cyan-900 border-cyan-300' }
};

const getBoothGenreMeta = (category?: string) => {
  if (category && GENRE_META_MAP[category]) {
    return GENRE_META_MAP[category];
  }
  return {
    label: category || 'ブース',
    emoji: '🎪',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-300'
  };
};

export const BulletinBoard: React.FC<BulletinBoardProps> = ({
  posts,
  booths,
  timeline = [],
  currentUser,
  settings,
  onAddPost,
  onDeletePost,
  onToggleLike,
  onViewBoothOnMap,
  onOpenLogin,
  onUpdateSettings
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isNewPostOpen, setIsNewPostOpen] = useState<boolean>(false);
  const [isModerationModalOpen, setIsModerationModalOpen] = useState<boolean>(false);

  // New post form fields
  const [category, setCategory] = useState<'ブース' | 'ステージ発表' | 'ストリートパフォーマンス' | '運営委員会'>('ブース');
  const [tag, setTag] = useState<string>('');
  const [content, setContent] = useState<string>('');
  const [selectedBoothId, setSelectedBoothId] = useState<string>('');
  const [selectedStageId, setSelectedStageId] = useState<string>('');
  const [customAuthorName, setCustomAuthorName] = useState<string>('');

  // Moderation state for quick banning
  const [targetBanAuthor, setTargetBanAuthor] = useState<{ id: string; name: string } | null>(null);
  const [banDurationMinutes, setBanDurationMinutes] = useState<number | 'infinite'>(15);
  const [confirmingDeletePostId, setConfirmingDeletePostId] = useState<string | null>(null);

  const categories = [
    { id: 'all', label: 'すべての投稿' },
    { id: '運営委員会', label: '📢 南高祭運営委員会' },
    { id: 'ブース', label: '🎪 ブース' },
    { id: 'ステージ発表', label: '🎤 ステージ発表' },
    { id: 'ストリートパフォーマンス', label: '🤹 ストリート' }
  ];

  const suggestedTags = [
    '#整理券速報',
    '#残りわずか',
    '#大盛況',
    '#タイムセール',
    '#ライブ速報',
    '#準備完了',
    '#今すぐ入れる',
    '#完売御礼'
  ];

  // Filtering
  const filteredPosts = posts.filter((p) => {
    if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.trim();
      const targets = [p.content, p.authorName, p.category, p.tag || ''].join(' ');
      if (!matchFuzzyText(targets, q)) return false;
    }
    return true;
  });

  // Check if current user is banned
  const checkIsUserBanned = (): { isBanned: boolean; remainingText?: string } => {
    if (!currentUser) return { isBanned: false };
    if (currentUser.role === 'admin') return { isBanned: false };

    const rawBanned = settings.moderation?.bannedAuthors;
    if (!rawBanned) return { isBanned: false };

    const key = currentUser.assignedBoothId || currentUser.assignedStageEventId || currentUser.name || currentUser.displayName;
    if (!key) return { isBanned: false };

    if (Array.isArray(rawBanned)) {
      if (rawBanned.includes(key) || rawBanned.includes(currentUser.name || '') || (currentUser.assignedBoothName && rawBanned.includes(currentUser.assignedBoothName))) {
        return { isBanned: true, remainingText: '運営委員会による投稿制限中' };
      }
      return { isBanned: false };
    }

    const banRecord = rawBanned[key] || (currentUser.name ? rawBanned[currentUser.name] : undefined);
    if (!banRecord) return { isBanned: false };

    if (banRecord.bannedUntil === null || banRecord.bannedUntil === undefined) {
      return { isBanned: true, remainingText: '無期限の投稿制限中' };
    }

    const now = Date.now();
    if (banRecord.bannedUntil > now) {
      const remainingMin = Math.ceil((banRecord.bannedUntil - now) / (1000 * 60));
      return { isBanned: true, remainingText: `残り ${remainingMin}分間 投稿制限中` };
    }

    return { isBanned: false };
  };

  const userBanStatus = checkIsUserBanned();

  const handleOpenNewPost = () => {
    if (!currentUser) {
      onOpenLogin();
      return;
    }
    if (userBanStatus.isBanned) {
      alert(`⚠️ 運営委員会により投稿が一時制限されています（${userBanStatus.remainingText}）。`);
      return;
    }

    // Auto set defaults based on current user role（タグはデフォルト空欄）
    setTag('');
    if (currentUser.role === 'admin') {
      setCategory('運営委員会');
    } else if (currentUser.role === 'booth_staff') {
      setCategory('ブース');
      setSelectedBoothId(currentUser.assignedBoothId || (booths[0]?.id ?? ''));
    } else if (currentUser.role === 'stage_staff') {
      setCategory('ステージ発表');
      setSelectedStageId(currentUser.assignedStageEventId || (timeline[0]?.id ?? ''));
    }
    setIsNewPostOpen(true);
  };

  const handleSubmitPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !currentUser) return;

    /// Rate limiting check
    const limitMins = settings.moderation?.globalRateLimitMinutes || 0;
    if (currentUser.role !== 'admin' && limitMins > 0) {
      const limitMs = limitMins * 60 * 1000;
      const lastPostKey = `minami_last_post_${currentUser.username || currentUser.name}`;
      const lastPostTime = Number(localStorage.getItem(lastPostKey) || '0');
      const now = Date.now();
      if (now - lastPostTime < limitMs) {
        const remainingSec = Math.ceil((limitMs - (now - lastPostTime)) / 1000);
        const mins = Math.floor(remainingSec / 60);
        const secs = remainingSec % 60;
        alert(
          `⚠️ 現在 ${limitMins}分の投稿間隔が設定されています。あと ${mins}分${String(secs).padStart(2, '0')}秒 お待ちください。`
        );
        return;
      }
    }

    let authorName = '';
    let posterType: BulletinPosterType = 'booth';
    let relatedBoothId: string | undefined = undefined;
    let relatedStageEventId: string | undefined = undefined;

    if (currentUser.role === 'admin') {
      authorName = '南高祭運営委員会';
      posterType = 'admin';
    } else if (currentUser.role === 'booth_staff' || category === 'ブース') {
      posterType = 'booth';
      const targetBoothId = currentUser.assignedBoothId || selectedBoothId || booths[0]?.id;
      const targetBooth = booths.find((b) => b.id === targetBoothId);
      authorName = targetBooth ? `${targetBooth.organization}「${targetBooth.name}」` : (currentUser.displayName || currentUser.name || 'ブース担当');
      relatedBoothId = targetBooth?.id || targetBoothId;
    } else if (currentUser.role === 'stage_staff' || category === 'ステージ発表') {
      posterType = 'stage';
      const targetStageId = currentUser.assignedStageEventId || selectedStageId || timeline[0]?.id;
      const targetStage = timeline.find((t) => t.id === targetStageId);
      authorName = targetStage ? targetStage.performer : (currentUser.displayName || currentUser.name || 'ステージ出演者');
      relatedStageEventId = targetStage?.id || targetStageId;
    } else if (category === 'ストリートパフォーマンス') {
      posterType = 'street';
      authorName = customAuthorName.trim() || currentUser.displayName || currentUser.name || 'ストリートパフォーマー';
    }

    onAddPost({
      authorName,
      posterType,
      role: currentUser.role === 'admin' ? 'admin' : (category === 'ステージ発表' || currentUser.role === 'stage_staff') ? 'stage_member' : 'booth_member',
      category: currentUser.role === 'booth_staff' ? 'ブース' : currentUser.role === 'stage_staff' ? 'ステージ発表' : category,
      tag: tag.trim() ? (tag.trim().startsWith('#') ? tag.trim() : `#${tag.trim()}`) : '',
      content: content.trim(),
      relatedBoothId,
      relatedStageEventId,
      pinned: currentUser.role === 'admin'
    });

    // Record last post time for rate limit
    try {
      const lastPostKey = `minami_last_post_${currentUser.username || currentUser.name}`;
      localStorage.setItem(lastPostKey, String(Date.now()));
    } catch {}

    soundManager.playPop();
    setContent('');
    setIsNewPostOpen(false);
  };


  // Moderation: Apply ban to an author
  const handleApplyBan = () => {
    if (!targetBanAuthor || !onUpdateSettings) return;

    const now = Date.now();
    let bannedUntil: number | null = null;
    if (banDurationMinutes !== 'infinite') {
      bannedUntil = now + banDurationMinutes * 60 * 1000;
    }

    const rawBanned = settings.moderation?.bannedAuthors;
    const currentBanned: Record<string, { bannedUntil: number | null; bannedAt: number; reason?: string }> = {};

    if (Array.isArray(rawBanned)) {
      rawBanned.forEach((name) => {
        currentBanned[name] = { bannedUntil: null, bannedAt: now, reason: '運営委員会による制限' };
      });
    } else if (rawBanned && typeof rawBanned === 'object') {
      Object.assign(currentBanned, rawBanned);
    }

    currentBanned[targetBanAuthor.id] = {
      bannedUntil,
      bannedAt: now,
      reason: '運営委員会によるモデレーション措置'
    };

    onUpdateSettings({
      moderation: {
        ...settings.moderation,
        bannedAuthors: currentBanned
      }
    });

    soundManager.playClick();
    setTargetBanAuthor(null);
    alert(`「${targetBanAuthor.name}」に投稿制限を適用しました。`);
  };

  // Moderation: Remove ban
  const handleRemoveBan = (authorId: string) => {
    if (!onUpdateSettings) return;
    const rawBanned = settings.moderation?.bannedAuthors;
    const currentBanned: Record<string, { bannedUntil: number | null; bannedAt: number; reason?: string }> = {};

    if (Array.isArray(rawBanned)) {
      rawBanned.forEach((name) => {
        if (name !== authorId) {
          currentBanned[name] = { bannedUntil: null, bannedAt: Date.now() };
        }
      });
    } else if (rawBanned && typeof rawBanned === 'object') {
      Object.assign(currentBanned, rawBanned);
      delete currentBanned[authorId];
    }

    onUpdateSettings({
      moderation: {
        ...settings.moderation,
        bannedAuthors: currentBanned
      }
    });
    soundManager.playClick();
  };

  // Moderation: Change Global Rate Limit
  const handleChangeGlobalRateLimit = (mins: number) => {
    if (!onUpdateSettings) return;
    onUpdateSettings({
      moderation: {
        ...settings.moderation,
        globalRateLimitMinutes: mins
      }
    });
    soundManager.playClick();
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* 1. TOP BANNER & POST BUTTON */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-[#FF6B6B]" />
              南高祭 公式速報＆ブース掲示板
            </h2>
            <span className="text-xs bg-rose-100 text-rose-800 font-bold px-2 py-0.5 rounded-full">
              関係者公認
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            南高祭運営委員会、各ブース、ステージ出演者によるリアルタイム速報・お知らせ
          </p>
        </div>

        {currentUser && (
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {currentUser.role === 'admin' && (
              <button
                onClick={() => setIsModerationModalOpen(true)}
                className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-indigo-600" />
                <span>荒らし対策・制限設定</span>
              </button>
            )}

            <button
              onClick={handleOpenNewPost}
              className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FF6B6B] to-[#FF8E53] hover:from-[#FF5252] hover:to-[#FF7A3D] text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>速報・お知らせを投稿</span>
            </button>
          </div>
        )}
      </div>

      {/* Global Rate Limit Warning if active */}
      {settings.moderation?.globalRateLimitMinutes > 0 && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs font-bold text-amber-900 flex items-center gap-2">
          <Clock className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            現在、混雑緩和のため全体の連続投稿が「{settings.moderation.globalRateLimitMinutes}分間隔」に制限されています。
          </span>
        </div>
      )}

      {/* 2. CATEGORY PILLS & FUZZY SEARCH */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-3">
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="掲示板内を検索（例: 整理券, 完売, プリン, ライブ, 運営委員会）"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm focus:ring-2 focus:ring-[#FF6B6B] focus:outline-hidden"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedCategory === cat.id
                  ? 'bg-slate-900 text-white shadow-xs scale-105'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3. POSTS LIST */}
      {filteredPosts.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-2">
          <MessageSquare className="w-10 h-10 text-slate-300 mx-auto" />
          <div className="text-base font-bold text-slate-700">投稿がありません</div>
          <p className="text-xs text-slate-400">検索条件を変更するか、新しい速報を投稿してください。</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredPosts.map((post) => {
            const isAdmin = post.category === '運営委員会' || post.posterType === 'admin';
            const relatedBooth = !isAdmin
              ? booths.find(
                  (b) =>
                    (post.relatedBoothId && b.id === post.relatedBoothId) ||
                    post.authorName === `${b.organization}「${b.name}」` ||
                    post.authorName === b.name
                )
              : undefined;
            const genreMeta = relatedBooth ? getBoothGenreMeta(relatedBooth.category) : null;

            const canDelete =
              currentUser &&
              (currentUser.role === 'admin' ||
                (currentUser.role === 'booth_staff' && currentUser.assignedBoothId === post.relatedBoothId) ||
                (currentUser.role === 'stage_staff' && currentUser.assignedStageEventId === post.relatedStageEventId));

            return (
              <div
                key={post.id}
                className={`rounded-2xl transition-all overflow-hidden ${
                  isAdmin
                    ? 'bg-gradient-to-br from-rose-900 via-slate-900 to-indigo-950 text-white p-5 sm:p-6 shadow-xl border-2 border-rose-500/80 ring-4 ring-rose-500/20'
                    : 'bg-white p-4 sm:p-5 border border-slate-200 shadow-xs hover:shadow-md'
                }`}
              >
                {/* Header: Author Name, Badge, Time & Actions */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`rounded-xl flex items-center justify-center font-bold text-xl shrink-0 overflow-hidden ${
                        relatedBooth?.logoUrl ? 'w-20 h-11' : 'w-11 h-11'
                      } ${
                        isAdmin
                          ? 'bg-rose-500 text-white shadow-md'
                          : relatedBooth?.logoUrl
                          ? 'bg-white border border-slate-200 shadow-xs'
                          : post.category === 'ステージ発表'
                          ? 'bg-indigo-100 text-indigo-700'
                          : post.category === 'ストリートパフォーマンス'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-100 text-slate-800 border border-slate-200'
                      }`}
                    >
                      {isAdmin ? (
                        '📢'
                      ) : relatedBooth?.logoUrl ? (
                        <img
                          src={relatedBooth.logoUrl}
                          alt={relatedBooth.name}
                          className="w-full h-full object-cover"
                        />
                      ) : relatedBooth ? (
                        relatedBooth.logoIcon || genreMeta?.emoji || '🎪'
                      ) : post.category === 'ステージ発表' ? (
                        '🎤'
                      ) : post.category === 'ストリートパフォーマンス' ? (
                        '🤹'
                      ) : (
                        '🎪'
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        {isAdmin ? (
                          <span className="bg-rose-500 text-white text-[11px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-xs">
                            ★ 南高祭運営委員会 公式
                          </span>
                        ) : genreMeta ? (
                          <span
                            className={`text-[11px] font-black px-2.5 py-0.5 rounded-full border ${genreMeta.badgeClass}`}
                          >
                            {genreMeta.emoji} {genreMeta.label}
                          </span>
                        ) : (
                          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                            {post.category}
                          </span>
                        )}
                        {post.tag && (
                          <span
                            className={`text-[11px] font-black px-2 py-0.5 rounded-md ${
                              isAdmin
                                ? 'bg-white/20 text-rose-200 border border-white/20'
                                : 'bg-rose-50 text-rose-700 border border-rose-200'
                            }`}
                          >
                            {post.tag}
                          </span>
                        )}
                      </div>
                      <h3
                        className={`text-sm sm:text-base font-extrabold truncate mt-0.5 ${
                          isAdmin ? 'text-white' : 'text-slate-900'
                        }`}
                      >
                        {post.authorName}
                      </h3>
                    </div>
                  </div>

                  {/* Top Right: Timestamp, Mod actions & Delete */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`text-xs font-mono font-medium ${
                        isAdmin ? 'text-slate-300' : 'text-slate-400'
                      }`}
                    >
                      {post.timestamp}
                    </span>

                    {/* Admin Moderation Button for non-admin posts */}
                    {currentUser?.role === 'admin' && !isAdmin && (
                      <button
                        onClick={() => {
                          const targetId = post.relatedBoothId || post.relatedStageEventId || post.authorName;
                          setTargetBanAuthor({ id: targetId, name: post.authorName });
                        }}
                        title="このブースの投稿を制限"
                        className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        <Ban className="w-4 h-4" />
                      </button>
                    )}

                    {/* Delete Post with Inline Confirmation */}
                    {canDelete && onDeletePost && (
                      <div className="relative">
                        {confirmingDeletePostId === post.id ? (
                          <div className="flex items-center gap-1 bg-red-50 border border-red-200 rounded-lg p-1 animate-in fade-in">
                            <span className="text-[10px] font-bold text-red-700 px-1">削除？</span>
                            <button
                              onClick={() => {
                                onDeletePost(post.id);
                                setConfirmingDeletePostId(null);
                              }}
                              className="px-2 py-0.5 bg-red-600 hover:bg-red-700 text-white rounded text-[10px] font-black cursor-pointer"
                            >
                              はい
                            </button>
                            <button
                              onClick={() => setConfirmingDeletePostId(null)}
                              className="px-1.5 py-0.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded text-[10px] font-bold cursor-pointer"
                            >
                              ✕
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setConfirmingDeletePostId(post.id)}
                            title="投稿を削除"
                            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                              isAdmin
                                ? 'text-rose-300 hover:text-white hover:bg-white/10'
                                : 'text-slate-400 hover:text-red-600 hover:bg-slate-100'
                            }`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Content */}
                <p
                  className={`mt-3 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                    isAdmin ? 'text-slate-100 font-medium' : 'text-slate-700'
                  }`}
                >
                  {post.content}
                </p>

                {/* Footer: Related Booth Jump & Like Button */}
                <div
                  className={`mt-4 pt-3 flex items-center justify-between flex-wrap gap-2 ${
                    isAdmin ? 'border-t border-white/15' : 'border-t border-slate-100'
                  }`}
                >
                  {post.relatedBoothId && (
                    <button
                      onClick={() => onViewBoothOnMap(post.relatedBoothId!)}
                      className={`text-xs font-bold flex items-center gap-1 transition-colors ${
                        isAdmin
                          ? 'text-rose-300 hover:text-white'
                          : 'text-[#FF6B6B] hover:text-[#FF5252]'
                      }`}
                    >
                      <span>📍 ブースの場所をマップで見る</span>
                    </button>
                  )}
                  {!post.relatedBoothId && <div />}

                  {/* Like Button */}
                  <button
                    onClick={() => onToggleLike(post.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                      post.likedByMe
                        ? isAdmin
                          ? 'bg-white/20 text-rose-300 border border-rose-400/40'
                          : 'bg-rose-50 text-rose-600 border border-rose-200'
                        : isAdmin
                        ? 'bg-black/30 hover:bg-black/50 text-slate-300'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-500 border border-slate-200'
                    }`}
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${
                        post.likedByMe ? 'fill-rose-500 text-rose-500' : ''
                      }`}
                    />
                    <span>いいね ({post.likes || 0})</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 4. NEW POST MODAL */}
      {isNewPostOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl border border-slate-200 overflow-hidden">
            <div className="p-4 sm:p-5 bg-gradient-to-r from-[#FF6B6B] to-[#FF8E53] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Send className="w-5 h-5" />
                <h3 className="font-extrabold text-base">公式速報・お知らせを投稿</h3>
              </div>
              <button
                onClick={() => setIsNewPostOpen(false)}
                className="p-1 rounded-full bg-black/20 hover:bg-black/40 text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitPost} className="p-5 space-y-4">
              {/* Poster Category */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  投稿元カテゴリ
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  disabled={currentUser?.role !== 'admin'}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800"
                >
                  {currentUser?.role === 'admin' && <option value="運営委員会">📢 南高祭運営委員会</option>}
                  <option value="ブース">🎪 ブース</option>
                  <option value="ステージ発表">🎤 ステージ発表</option>
                  <option value="ストリートパフォーマンス">🤹 ストリートパフォーマンス</option>
                </select>
              </div>

              {/* Target Booth selector (if booth category) */}
              {category === 'ブース' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    対象ブース
                  </label>
                  {currentUser?.role === 'booth_staff' ? (
                    <div className="p-3 bg-teal-50 border border-teal-200 rounded-xl text-xs font-black text-teal-800 flex items-center justify-between">
                      <span>{currentUser.assignedBoothName || '担当ブース'}</span>
                      <span className="text-[10px] bg-teal-200 text-teal-900 px-2 py-0.5 rounded-full font-bold">
                        固定（変更不可）
                      </span>
                    </div>
                  ) : (
                    <select
                      value={selectedBoothId}
                      onChange={(e) => setSelectedBoothId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800"
                    >
                      {booths.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.organization} - {b.name}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              )}


              {/* Target Stage selector (if stage category) */}
              {category === 'ステージ発表' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    対象演目
                  </label>
                  <select
                    value={selectedStageId}
                    onChange={(e) => setSelectedStageId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800"
                  >
                    {timeline.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.stageLocation} : {t.performer} - {t.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Tag / Suggested Tags */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ハッシュタグ（速報タグ）
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {suggestedTags.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setTag(tag === st ? '' : st)}
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-md transition-all ${
                        tag === st
                          ? 'bg-[#FF6B6B] text-white shadow-xs'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={tag}
                  onChange={(e) => setTag(e.target.value)}
                  placeholder="#整理券速報 など"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:ring-2 focus:ring-[#FF6B6B]"
                />
              </div>

              {/* Content */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  投稿本文
                </label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={4}
                  required
                  placeholder="現在の整理券状況や残り個数、ステージの熱気などを簡潔に入力してください。"
                  className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm focus:ring-2 focus:ring-[#FF6B6B]"
                />
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewPostOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-700"
                >
                  キャンセル
                </button>
                <button
                  type="submit"
                  disabled={!content.trim()}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FF6B6B] to-[#FF8E53] text-white font-extrabold text-xs shadow-md hover:from-[#FF5252] disabled:opacity-50"
                >
                  投稿する
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. MODERATION & BAN SETTINGS MODAL */}
      {isModerationModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl border border-slate-200 overflow-hidden">
            <div className="p-4 sm:p-5 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-indigo-400" />
                <h3 className="font-extrabold text-base">掲示板モデレーション・荒らし対策</h3>
              </div>
              <button
                onClick={() => setIsModerationModalOpen(false)}
                className="p-1 rounded-full bg-white/10 hover:bg-white/20 text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-6">
              {/* Global Rate Limit Settings */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-800">
                  全体投稿インターバル制限（全ブース対象・運営委員会除く）
                </label>
                <p className="text-[11px] text-slate-500">
                  荒らし連投や混雑時の過密投稿を防ぐため、1ブースあたりの最低間隔を指定します。
                </p>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                  {[0, 1, 5, 10, 20, 30].map((mins) => (
                    <button
                      key={mins}
                      onClick={() => handleChangeGlobalRateLimit(mins)}
                      className={`py-2 rounded-xl text-xs font-black transition-all ${
                        (settings.moderation?.globalRateLimitMinutes || 0) === mins
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {mins === 0 ? '制限なし' : `${mins}分`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Current Banned Authors List */}
              {(() => {
                const rawBanned = settings.moderation?.bannedAuthors;
                const entries: { key: string; bannedUntil: number | null }[] = !rawBanned
                  ? []
                  : Array.isArray(rawBanned)
                  ? rawBanned.map((name) => ({ key: name, bannedUntil: null }))
                  : Object.entries(rawBanned).map(([k, rec]) => ({
                      key: k,
                      bannedUntil: (rec as { bannedUntil?: number | null } | undefined)?.bannedUntil ?? null
                    }));

                return (
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-800">
                      現在制限中のブース・出演者一覧（{entries.length}件）
                    </label>
                    {entries.length === 0 ? (
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-400">
                        現在制限中の団体はありません。
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {entries.map(({ key, bannedUntil }) => (
                          <div
                            key={key}
                            className="p-2.5 rounded-xl bg-red-50 border border-red-200 flex items-center justify-between text-xs"
                          >
                            <div>
                              <div className="font-bold text-red-900">{key}</div>
                              <div className="text-[10px] text-red-600">
                                {bannedUntil
                                  ? `解除予定: ${new Date(bannedUntil).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })}`
                                  : '無期限制限'}
                              </div>
                            </div>
                            <button
                              onClick={() => handleRemoveBan(key)}
                              className="px-2.5 py-1 bg-white border border-red-300 text-red-700 rounded-lg text-xs font-bold hover:bg-red-100"
                            >
                              制限解除
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setIsModerationModalOpen(false)}
                className="px-5 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs"
              >
                閉じる
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. QUICK BAN DIALOG (When clicking shield on post) */}
      {targetBanAuthor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl border border-slate-200 p-5 space-y-4">
            <div className="flex items-center gap-2 text-red-600 font-extrabold text-sm">
              <Ban className="w-5 h-5" />
              <span>投稿一時制限の適用</span>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              「<strong>{targetBanAuthor.name}</strong>」からの掲示板投稿を一時的に停止します。
            </p>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">制限期間</label>
              <div className="grid grid-cols-3 gap-1.5">
                {[5, 15, 30, 60, 'infinite'].map((val) => (
                  <button
                    key={String(val)}
                    type="button"
                    onClick={() => setBanDurationMinutes(val as any)}
                    className={`py-2 rounded-xl text-xs font-bold ${
                      banDurationMinutes === val
                        ? 'bg-red-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {val === 'infinite' ? '無期限' : `${val}分間`}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setTargetBanAuthor(null)}
                className="px-3 py-1.5 text-xs font-bold text-slate-500"
              >
                キャンセル
              </button>
              <button
                onClick={handleApplyBan}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs shadow-md"
              >
                制限を適用
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
