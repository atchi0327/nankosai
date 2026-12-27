import React, { useState, useEffect, useRef, useLayoutEffect } from 'react';
import { resolveThemeHex } from './utils/themeColors';
import {
  INITIAL_BUILDINGS,
  INITIAL_FACILITIES,
  INITIAL_BULLETIN,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_STAMP_STATS,
  INITIAL_FESTIVAL_SETTINGS
} from './data/initialData';
import {
  Booth,
  TimelineEvent,
  BulletinPost,
  Announcement,
  StampSpot,
  StampRallyStats,
  LostItem,
  LostItemStatus,
  UserSession,
  FestivalSettings,
  TriviaCard,
  isCongestionHidden
} from './types';
import type { FaqItem } from './types';
import {
  supabase,
  isSupabaseConfigured,
  loadBoothsFromSupabase,
  saveBoothToSupabase,
  deleteBoothFromSupabase,
  toggleBoothFavoriteViaRpc,
  loadTimelineFromSupabase,
  saveTimelineEventToSupabase,
  deleteTimelineEventFromSupabase,
  loadBulletinPostsFromSupabase,
  createBulletinPostToSupabase,
  toggleBulletinLikeViaRpc,
  deleteBulletinPostFromSupabase,
  loadLostItemsFromSupabase,
  saveLostItemToSupabase,
  loadAnnouncementsFromSupabase,
  saveAnnouncementToSupabase,
  deleteAnnouncementFromSupabase,
  loadStampSpotsFromSupabase,
  saveStampSpotToSupabase,
  deleteStampSpotFromSupabase,
  loadStampStatsFromSupabase,
  incrementStampStatViaRpc,
  saveStampStatsToSupabase,
  loadSettingsFromSupabase,
  saveSettingsToSupabase,
  subscribeToFestivalRealtime,
  subscribeToSupabaseAuth,
  signOutFromSupabase
} from './lib/supabase';
import { Sidebar, NavTabId } from './components/Sidebar';
import { HeaderMobile } from './components/HeaderMobile';
import { EmergencyBanner } from './components/EmergencyBanner';
import { HomeView } from './components/HomeView';
import { BoothList } from './components/BoothList';
import { CampusMap } from './components/CampusMap';
import { TimelineSchedule } from './components/TimelineSchedule';
import { BulletinBoard } from './components/BulletinBoard';
import { StampRally } from './components/StampRally';
import { LostAndFound } from './components/LostAndFound';
import { NotificationCenterModal } from './components/NotificationCenterModal';
import { LoginModal } from './components/LoginModal';
import { BoothDetailModal } from './components/BoothDetailModal';
import { StaffConsoleModal, StaffConsoleTab } from './components/StaffConsoleModal';
import {
  Store,
  CalendarDays,
  Home,
  MapPin,
  MessageSquare,
  Stamp,
  PackageSearch,
  Construction,
  ArrowLeft,
  ArrowUp,
  Camera
} from 'lucide-react';
import {
  fetchTriviaCards,
  upsertTriviaCard,
  deleteTriviaCard,
  reorderTriviaCards,
  subscribeTriviaCards
} from './utils/triviaSupabase';
import { fetchMyStaffRole } from './utils/authSupabase';
import { GeoGuessrView } from './components/GeoGuessrView';
import {
  fetchFaqItems,
  upsertFaqItem,
  deleteFaqItem,
  reorderFaqItems,
  subscribeFaqItems
} from './utils/faqSupabase';

// 容量上限（QuotaExceededError）でも画面をクラッシュさせない安全な保存関数
const safeSetItem = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch (err) {
    console.warn(`localStorage保存スキップ (${key}):`, err);
  }
};

export default function App() {
  const [authUserId, setAuthUserId] = useState<string | null>(null);

  useEffect(() => {
    const client = supabase;
    if (!client) return;

    client.auth.getSession().then(({ data: { session } }) => {
      setAuthUserId(session?.user?.id ?? null);
    });

    const {
      data: { subscription }
    } = client.auth.onAuthStateChange((_event, session) => {
      setAuthUserId(session?.user?.id ?? null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!authUserId) {
      setCurrentUser(null);
      return;
    }

    let cancelled = false;
    fetchMyStaffRole(authUserId)
      .then((roleRow) => {
        if (cancelled) return;
        if (!roleRow) {
          supabase?.auth.signOut();
          setCurrentUser(null);
          return;
        }
        setCurrentUser({
          userId: roleRow.user_id,
          email: roleRow.email,
          name: roleRow.display_name || roleRow.email,
          role: roleRow.role,
          assignedBoothId: roleRow.assigned_booth_id || undefined
        } as any);
      })
      .catch((err) => {
        console.error('Failed to load staff role:', err);
        if (!cancelled) setCurrentUser(null);
      });

    return () => {
      cancelled = true;
    };
  }, [authUserId]);

  // 1. Persistent State Initialization with localStorage
  const [settings, setSettings] = useState<FestivalSettings>(() => {
    try {
      const saved = localStorage.getItem('matsuri_festival_settings');
      return saved ? JSON.parse(saved) : INITIAL_FESTIVAL_SETTINGS;
    } catch {
      return INITIAL_FESTIVAL_SETTINGS;
    }
  });

  const [booths, setBooths] = useState<Booth[]>([]);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);

  const [bulletinPosts, setBulletinPosts] = useState<BulletinPost[]>(() => {
    try {
      const saved = localStorage.getItem('matsuri_bulletin');
      return saved ? JSON.parse(saved) : INITIAL_BULLETIN;
    } catch {
      return INITIAL_BULLETIN;
    }
  });

  const [announcements, setAnnouncements] = useState<Announcement[]>(() => {
    try {
      const saved = localStorage.getItem('matsuri_announcements');
      return saved ? JSON.parse(saved) : INITIAL_ANNOUNCEMENTS;
    } catch {
      return INITIAL_ANNOUNCEMENTS;
    }
  });

  const [readNotificationIds, setReadNotificationIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('matsuri_read_notifications');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [stampSpots, setStampSpots] = useState<StampSpot[]>([]);

  const [stampStats, setStampStats] = useState<StampRallyStats>(() => {
    try {
      const saved = localStorage.getItem('matsuri_stamp_stats');
      return saved ? JSON.parse(saved) : INITIAL_STAMP_STATS;
    } catch {
      return INITIAL_STAMP_STATS;
    }
  });

  const [lostItems, setLostItems] = useState<LostItem[]>([]);

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('matsuri_favorites');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return ['booth-1', 'booth-2'];
    }
  });

  const [myScheduleIds, setMyScheduleIds] = useState<string[]>(() => {
    try {
      const saved =
        localStorage.getItem('matsuri_my_schedule') ??
        localStorage.getItem('minami_my_schedule');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // 2. Persistent Authentication State
  const [currentUser, setCurrentUser] = useState<UserSession | null>(() => {
    try {
      const saved = localStorage.getItem('matsuri_user_session');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // QRコードURL（?spot=...&stamp=...）経由で開いたときの保持用
  const [pendingStamp, setPendingStamp] = useState<{
    spotId?: string;
    code: string;
  } | null>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const code = params.get('stamp')?.trim();
      if (!code) return null;
      const spotId =
        params.get('spot')?.trim() ||
        params.get('spotId')?.trim() ||
        undefined;
      return { spotId, code };
    } catch {
      return null;
    }
  });

  // 3. Navigation & Modals state
  const [activeTab, setActiveTab] = useState<NavTabId>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('stamp')?.trim()) return 'stamps';
      const saved = localStorage.getItem('matsuri_active_tab');
      return (saved as NavTabId) || 'home';
    } catch {
      return 'home';
    }
  });

  useEffect(() => {
    if (!pendingStamp) return;

    setActiveTab('stamps');

    // リロード時の再反応・共有ミス防止のためクエリを消す
    const params = new URLSearchParams(window.location.search);
    params.delete('stamp');
    params.delete('spot');
    params.delete('spotId');
    const nextQuery = params.toString();
    const nextUrl = `${window.location.pathname}${nextQuery ? `?${nextQuery}` : ''}${window.location.hash}`;
    window.history.replaceState({}, '', nextUrl);
  }, [pendingStamp]);

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [selectedBoothIdOnMap, setSelectedBoothIdOnMap] = useState<string | null>(null);
  const [mapFocusTrigger, setMapFocusTrigger] = useState<number>(0);
  const [isNotificationOpen, setIsNotificationOpen] = useState<boolean>(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);
  const [selectedBoothForDetail, setSelectedBoothForDetail] = useState<Booth | null>(null);

  // Staff Console Modal State
  const [isStaffConsoleOpen, setIsStaffConsoleOpen] = useState<boolean>(false);
  const [staffConsoleInitialTab, setStaffConsoleInitialTab] = useState<StaffConsoleTab>('booth');
  const [staffConsoleInitialBoothId, setStaffConsoleInitialBoothId] = useState<string | undefined>('booth-1');
  const [staffConsoleInitialStageEventId, setStaffConsoleInitialStageEventId] = useState<string | undefined>('time-1');
  const [isDirectBoothEdit, setIsDirectBoothEdit] = useState<boolean>(false);

  const [triviaCards, setTriviaCards] = useState<TriviaCard[]>([]);

  useEffect(() => {
    const load = () => {
      fetchTriviaCards()
        .then(setTriviaCards)
        .catch((err) => console.error('Failed to fetch trivia cards:', err));
    };
    load();
    const unsubscribe = subscribeTriviaCards(load);
    return unsubscribe;
  }, []);

  const handleSaveTriviaCard = async (card: TriviaCard) => {
    if (currentUser?.role !== 'admin') throw new Error('権限がありません');
    const saved = await upsertTriviaCard(card);
    setTriviaCards((prev) => {
      const exists = prev.some((c) => c.id === saved.id);
      const next = exists
        ? prev.map((c) => (c.id === saved.id ? saved : c))
        : [...prev, saved];
      return next.sort((a, b) => a.sortOrder - b.sortOrder);
    });
  };

  const handleDeleteTriviaCard = async (id: string) => {
    if (currentUser?.role !== 'admin') throw new Error('権限がありません');
    await deleteTriviaCard(id);
    setTriviaCards((prev) => prev.filter((c) => c.id !== id));
  };

  const handleReorderTriviaCards = async (reordered: TriviaCard[]) => {
    if (currentUser?.role !== 'admin') throw new Error('権限がありません');
    await reorderTriviaCards(reordered);
    setTriviaCards(reordered);
  };

  // Supabase Initial Hydration & Realtime Synchronization
  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    let isMounted = true;

    async function initSupabaseData() {
      try {
        const [
          remoteSettings,
          remoteBooths,
          remoteTimeline,
          remoteBulletin,
          remoteLost,
          remoteAnnouncements,
          remoteStampStats
        ] = await Promise.all([
          loadSettingsFromSupabase(),
          loadBoothsFromSupabase(),
          loadTimelineFromSupabase(),
          loadBulletinPostsFromSupabase(),
          loadLostItemsFromSupabase(),
          loadAnnouncementsFromSupabase(),
          loadStampStatsFromSupabase()
        ]);

        if (!isMounted) return;

        if (remoteSettings) {
          setSettings(remoteSettings);
        }
        if (remoteBooths && remoteBooths.length > 0) {
          setBooths(remoteBooths);
        }
        if (remoteTimeline && remoteTimeline.length > 0) {
          setTimeline(remoteTimeline);
        }
        if (remoteBulletin && remoteBulletin.length > 0) {
          setBulletinPosts(remoteBulletin);
        }
        if (remoteLost && remoteLost.length > 0) {
          setLostItems(remoteLost);
        }
        if (remoteAnnouncements && remoteAnnouncements.length > 0) {
          setAnnouncements(remoteAnnouncements);
        }
        if (remoteStampStats) {
          setStampStats(remoteStampStats);
        }
      } catch (err) {
        console.warn('Supabase data load notice:', err);
      }
    }

    initSupabaseData();

    const unsubscribe = subscribeToFestivalRealtime({
      onBoothsChange: (newBooths) => setBooths(newBooths),
      onTimelineChange: (newTimeline) => setTimeline(newTimeline),
      onBulletinChange: (newPosts) => setBulletinPosts(newPosts),
      onAnnouncementsChange: (newAnnouncements) => {
        setAnnouncements(newAnnouncements);
        if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
          const latest = newAnnouncements[0];
          if (latest && latest.priority === 'urgent') {
            new Notification(`🚨 ${latest.title}`, { body: latest.content, icon: '/favicon.ico' });
          }
        }
      },
      onLostItemsChange: (newLost) => setLostItems(newLost),
      onStampStatsChange: (newStats) => setStampStats(newStats),
      onSettingsChange: (newSettings) => setSettings(newSettings)
    });

    const unsubAuth = subscribeToSupabaseAuth((user) => {
      if (user) {
        setCurrentUser(user);
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
      if (unsubAuth) unsubAuth();
    };
  }, []);

  // スマホブラウザ標準の画面全体ピンチズームを無効化（ヘッダー・タブを原寸固定）
  useEffect(() => {
    const preventPinchZoom = (e: TouchEvent) => {
      if (e.touches.length > 1) {
        e.preventDefault();
      }
    };

    const preventGestureZoom = (e: Event) => {
      e.preventDefault();
    };

    document.addEventListener('touchmove', preventPinchZoom, { passive: false });
    document.addEventListener('gesturestart', preventGestureZoom, { passive: false });
    document.addEventListener('gesturechange', preventGestureZoom, { passive: false });

    return () => {
      document.removeEventListener('touchmove', preventPinchZoom);
      document.removeEventListener('gesturestart', preventGestureZoom);
      document.removeEventListener('gesturechange', preventGestureZoom);
    };
  }, []);

  // キーボードショートカット（Escで閉じる・検索フォーカス・タブ切替）
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing) return;

      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        if (isTyping && target) {
          target.blur();
          return;
        }
        setSelectedBoothForDetail(null);
        setIsStaffConsoleOpen(false);
        setIsDirectBoothEdit(false);
        setIsLoginModalOpen(false);
        setIsNotificationOpen(false);
        setSelectedBoothIdOnMap(null);
        return;
      }

      if (isTyping) return;

      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || e.key === '/') {
        e.preventDefault();
        setActiveTab('booths');
        setTimeout(() => {
          const searchInput = document.querySelector<HTMLInputElement>(
            'input[type="text"][placeholder*="ブース名"]'
          );
          searchInput?.focus();
        }, 50);
        return;
      }

      if (!e.ctrlKey && !e.metaKey && !e.altKey) {
        const tabMap: Record<string, NavTabId> = {
          '1': 'home',
          '2': 'booths',
          '3': 'schedule',
          '4': 'map',
          '5': 'bulletin'
        };
        if (tabMap[e.key]) {
          e.preventDefault();
          setActiveTab(tabMap[e.key]);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Save activeTab & Google Analytics page_view
  useEffect(() => {
    safeSetItem('matsuri_active_tab', activeTab);

    const gaId = import.meta.env.VITE_GA_MEASUREMENT_ID;
    if (gaId && typeof window !== 'undefined' && typeof (window as any).gtag === 'function') {
      (window as any).gtag('event', 'page_view', {
        page_title: `${settings.siteTitle} - ${activeTab}`,
        page_path: `/${activeTab}`,
        page_location: `${window.location.origin}/${activeTab}`
      });
    }
  }, [activeTab, settings.siteTitle]);

  useEffect(() => {
    if (currentUser?.role !== 'admin' || !isSupabaseConfigured()) return;
    let cancelled = false;
    Promise.all([
      loadBoothsFromSupabase(),
      loadTimelineFromSupabase(),
      loadLostItemsFromSupabase()
    ]).then(([remoteBooths, remoteTimeline, remoteLost]) => {
      if (cancelled) return;
      if (remoteBooths?.length) setBooths(remoteBooths);
      if (remoteTimeline?.length) setTimeline(remoteTimeline);
      if (remoteLost) setLostItems(remoteLost);
    });
    return () => {
      cancelled = true;
    };
  }, [currentUser?.role]);

  useEffect(() => {
    safeSetItem('matsuri_festival_settings', JSON.stringify(settings));

    const activeThemeHex = resolveThemeHex(settings.themeColor);
    document.documentElement.style.setProperty('--theme-color', activeThemeHex);

    const setHeadLink = (rel: string, href: string, extraAttrs?: Record<string, string>) => {
      const selector = extraAttrs?.sizes
        ? `link[rel='${rel}'][sizes='${extraAttrs.sizes}']`
        : `link[rel='${rel}']`;
      let link = document.querySelector(selector) as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement('link');
        link.rel = rel;
        if (extraAttrs) {
          Object.entries(extraAttrs).forEach(([k, v]) => link!.setAttribute(k, v));
        }
        document.head.appendChild(link);
      }
      link.href = href;
    };

    const setHeadMeta = (name: string, content: string) => {
      let meta = document.querySelector(`meta[name='${name}']`) as HTMLMetaElement | null;
      if (!meta) {
        meta = document.createElement('meta');
        meta.name = name;
        document.head.appendChild(meta);
      }
      meta.content = content;
    };

    // 1. ブラウザタブ用ファビコン（SVG / 設定画像）
    const logoText = (settings.logoText || '祭').slice(0, 2);
    if (settings.logoUrl) {
      setHeadLink('icon', settings.logoUrl);
    } else {
      const fontSize = logoText.length > 1 ? 28 : 38;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${activeThemeHex}"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-weight="900" font-size="${fontSize}">${logoText}</text></svg>`;
      setHeadLink('icon', `data:image/svg+xml,${encodeURIComponent(svg)}`);
    }

    // 2. ホーム画面追加用 PNG アイコン & マニフェストを全体設定から生成
    const appTitle = settings.siteTitle || '文化祭アプリ';
    setHeadMeta('apple-mobile-web-app-title', appTitle);
    setHeadMeta('mobile-web-app-capable', 'yes');
    setHeadMeta('apple-mobile-web-app-status-bar-style', 'default');
    setHeadMeta('theme-color', activeThemeHex);

    // 既存の deprecated な meta タグが残っていれば除去
    document.querySelector("meta[name='apple-mobile-web-app-capable']")?.remove();

    const applyHomeScreenIcons = (icon180: string, icon512: string) => {
      setHeadLink('apple-touch-icon', icon180, { sizes: '180x180' });

      const manifest = {
        name: appTitle,
        short_name: appTitle.slice(0, 12),
        start_url: window.location.origin + '/',
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: activeThemeHex,
        icons: [
          { src: icon180, sizes: '180x180', type: 'image/png', purpose: 'any' },
          { src: icon512, sizes: '512x512', type: 'image/png', purpose: 'any maskable' }
        ]
      };
      const manifestUrl = `data:application/manifest+json;charset=utf-8,${encodeURIComponent(
        JSON.stringify(manifest)
      )}`;
      setHeadLink('manifest', manifestUrl);
    };

    const renderTextIconPng = (size: number): string => {
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) return '';
      ctx.fillStyle = activeThemeHex;
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = '#ffffff';
      ctx.font = `900 ${Math.round(size * (logoText.length > 1 ? 0.42 : 0.56))}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(logoText, size / 2, size * 0.53);
      return canvas.toDataURL('image/png');
    };

    if (settings.logoUrl) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const drawLogoPng = (size: number) => {
            const canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d');
            if (!ctx) return settings.logoUrl!;
            // iOSで透過部分が黒くなるのを防ぐため白背景を敷く
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, size, size);
            const pad = Math.round(size * 0.1);
            const maxDim = size - pad * 2;
            const scale = Math.min(maxDim / img.width, maxDim / img.height);
            const w = img.width * scale;
            const h = img.height * scale;
            ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
            return canvas.toDataURL('image/png');
          };
          applyHomeScreenIcons(drawLogoPng(180), drawLogoPng(512));
        } catch {
          // 外部URLでCanvas書き出し制限がかかった場合は元のURLをそのまま適用
          applyHomeScreenIcons(settings.logoUrl!, settings.logoUrl!);
        }
      };
      img.onerror = () => {
        applyHomeScreenIcons(renderTextIconPng(180), renderTextIconPng(512));
      };
      img.src = settings.logoUrl;
    } else {
      applyHomeScreenIcons(renderTextIconPng(180), renderTextIconPng(512));
    }
  }, [settings]);

  useEffect(() => {
    safeSetItem('matsuri_booths', JSON.stringify(booths));
  }, [booths]);

  useEffect(() => {
    safeSetItem('matsuri_timeline', JSON.stringify(timeline));
  }, [timeline]);

  useEffect(() => {
    safeSetItem('matsuri_bulletin', JSON.stringify(bulletinPosts));
  }, [bulletinPosts]);

  useEffect(() => {
    safeSetItem('matsuri_announcements', JSON.stringify(announcements));
  }, [announcements]);

  useEffect(() => {
    safeSetItem('matsuri_read_notifications', JSON.stringify(readNotificationIds));
  }, [readNotificationIds]);

  useEffect(() => {
    safeSetItem('matsuri_stamps', JSON.stringify(stampSpots));
  }, [stampSpots]);

  useEffect(() => {
    safeSetItem('matsuri_stamp_stats', JSON.stringify(stampStats));
  }, [stampStats]);

  useEffect(() => {
    safeSetItem('matsuri_lost_items', JSON.stringify(lostItems));
  }, [lostItems]);

  useEffect(() => {
    safeSetItem('matsuri_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    safeSetItem('matsuri_my_schedule', JSON.stringify(myScheduleIds));
  }, [myScheduleIds]);

  useEffect(() => {
    if (currentUser) {
      safeSetItem('matsuri_user_session', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('matsuri_user_session');
    }
  }, [currentUser]);

  // Supabase スタンプスポット同期・取得
  const fetchStampSpots = async () => {
    const isAdmin = currentUser?.role === 'admin';
    const spots = await loadStampSpotsFromSupabase();

    if (spots && spots.length > 0) {
      let savedIds: string[] = [];
      try {
        savedIds = JSON.parse(localStorage.getItem('minami_collected_stamp_ids') || '[]');
      } catch {}

      setStampSpots((prev) => {
        const collectedMap = new Map(prev.map((s) => [s.id, s.collected]));
        return spots.map((spot: any) => ({
          ...spot,
          secretCode: isAdmin ? spot.secretCode || '' : '',
          collected: collectedMap.get(spot.id) || savedIds.includes(spot.id) || false
        }));
      });
    }
  };

  useEffect(() => {
    fetchStampSpots();

    const client = supabase;
    if (!client) return;

    const channelName = `stamp_spots_sync_${Date.now()}`;
    const channel = client
      .channel(channelName)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'stamp_spots' },
        () => {
          fetchStampSpots();
        }
      )
      .subscribe();

    return () => {
      client.removeChannel(channel);
    };
  }, [currentUser?.role]);

  // Read status enrichment for announcements
  const enrichedAnnouncements = announcements.map((a) => ({
    ...a,
    read: readNotificationIds.includes(a.id)
  }));
  const unreadCount = enrichedAnnouncements.filter((a) => !a.read).length;

  // Handlers
  const handleToggleFavorite = (boothId: string) => {
    const isFav = favorites.includes(boothId);
    const delta: 1 | -1 = isFav ? -1 : 1;

    setFavorites((prev) =>
      isFav ? prev.filter((id) => id !== boothId) : [...prev, boothId]
    );

    const targetBooth = booths.find((b) => b.id === boothId);
    if (!targetBooth) return;

    const currentCount = targetBooth.favoriteCount || 0;
    const optimisticCount = Math.max(0, currentCount + delta);

    setBooths((prev) =>
      prev.map((b) =>
        b.id === boothId ? { ...b, favoriteCount: optimisticCount } : b
      )
    );

    void toggleBoothFavoriteViaRpc(boothId, delta).then((serverCount) => {
      if (serverCount === null) {
        setFavorites((prev) =>
          isFav
            ? prev.includes(boothId)
              ? prev
              : [...prev, boothId]
            : prev.filter((id) => id !== boothId)
        );
        setBooths((prev) =>
          prev.map((b) =>
            b.id === boothId ? { ...b, favoriteCount: currentCount } : b
          )
        );
        return;
      }

      setBooths((prev) =>
        prev.map((b) =>
          b.id === boothId ? { ...b, favoriteCount: serverCount } : b
        )
      );
    });
  };

  const handleToggleMySchedule = (eventId: string) => {
    setMyScheduleIds((prev) =>
      prev.includes(eventId) ? prev.filter((id) => id !== eventId) : [...prev, eventId]
    );
  };

  const handleCloseAllBooths = () => {
    const nowTime = `${new Date().getHours()}:${String(new Date().getMinutes()).padStart(2, '0')} 更新`;
    const updated = booths.map((b) => {
      if (isCongestionHidden(b)) {
        return b;
      }
      const nb: Booth = {
        ...b,
        congestion: 'sold_out',
        waitTimeMinutes: 0,
        statusMessage: '',
        lastUpdated: nowTime
      };
      saveBoothToSupabase(nb);
      return nb;
    });
    setBooths(updated);
  };

  const handleUpdateBooth = (boothId: string, updates: Partial<Booth>) => {
    const normalizedUpdates: Partial<Booth> = {
      ...updates,
      ...(updates.logoUrl !== undefined
        ? { logoUrl: updates.logoUrl || undefined }
        : {})
    };

    const updated = booths.map((b) => {
      if (b.id === boothId) {
        const merged: Booth = {
          ...b,
          ...normalizedUpdates,
          lastUpdated: `${new Date().getHours()}:${String(new Date().getMinutes()).padStart(2, '0')} 更新`
        };
        const nb: Booth = isCongestionHidden(merged)
          ? { ...merged, organization: '' }
          : merged;
        saveBoothToSupabase(nb);
        return nb;
      }
      return b;
    });
    setBooths(updated);
  };

  const handleAddNewBooth = (newBooth: Booth) => {
    const normalizedBooth: Booth = isCongestionHidden(newBooth)
      ? { ...newBooth, organization: '' }
      : newBooth;
    setBooths((prev) => [normalizedBooth, ...prev]);
    saveBoothToSupabase(normalizedBooth);
  };

  const handleDeleteBooth = (boothId: string) => {
    setBooths((prev) => prev.filter((b) => b.id !== boothId));
    deleteBoothFromSupabase(boothId);
  };

  const handleUpdateStageEvent = (eventId: string, updates: Partial<TimelineEvent>) => {
    const updated = timeline.map((t) => {
      if (t.id === eventId) {
        const nt: TimelineEvent = { ...t, ...updates };
        saveTimelineEventToSupabase(nt);
        return nt;
      }
      return t;
    });
    setTimeline(updated);
  };

  const handleAddNewStageEvent = (newEvent: TimelineEvent) => {
    setTimeline((prev) => [...prev, newEvent]);
    saveTimelineEventToSupabase(newEvent);
  };

  const handleDeleteStageEvent = (eventId: string) => {
    setTimeline((prev) => prev.filter((t) => t.id !== eventId));
    deleteTimelineEventFromSupabase(eventId);
  };

  const handleAddBulletinPost = async (
    newPostData: Omit<BulletinPost, 'id' | 'timestamp' | 'likes' | 'likedByMe'>
  ) => {
    const newPost: BulletinPost = {
      ...newPostData,
      id: `post-${Date.now()}`,
      timestamp: `${new Date().getHours()}:${String(new Date().getMinutes()).padStart(2, '0')}`,
      likes: 0,
      likedByMe: false
    };
    setBulletinPosts((prev) => [newPost, ...prev]);

    const ok = await createBulletinPostToSupabase(newPost);
    if (!ok) {
      setBulletinPosts((prev) => prev.filter((p) => p.id !== newPost.id));
      console.error('掲示板への投稿保存に失敗しました');
    }
  };

  const handleDeleteBulletinPost = (postId: string) => {
    setBulletinPosts((prev) => prev.filter((p) => p.id !== postId));
    deleteBulletinPostFromSupabase(postId);
  };

  const handleToggleBulletinLike = (postId: string) => {
    let likedIds: string[] = [];
    try {
      likedIds = JSON.parse(localStorage.getItem('matsuri_liked_posts') || '[]');
    } catch {}

    const alreadyLiked = likedIds.includes(postId);
    const nextLikedIds = alreadyLiked
      ? likedIds.filter((id) => id !== postId)
      : [...likedIds, postId];
    safeSetItem('matsuri_liked_posts', JSON.stringify(nextLikedIds));

    const targetPost = bulletinPosts.find((p) => p.id === postId);
    const delta: 1 | -1 = alreadyLiked ? -1 : 1;

    setBulletinPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          const nextLikes = alreadyLiked
            ? Math.max(0, (p.likes || 0) - 1)
            : (p.likes || 0) + 1;
          return {
            ...p,
            likes: nextLikes,
            likedByMe: !alreadyLiked
          };
        }
        return p;
      })
    );

    if (targetPost) {
      void toggleBulletinLikeViaRpc(postId, delta).then((serverLikes) => {
        if (serverLikes === null) {
          try {
            const currentLiked: string[] = JSON.parse(
              localStorage.getItem('matsuri_liked_posts') || '[]'
            );
            const reverted = alreadyLiked
              ? currentLiked.includes(postId)
                ? currentLiked
                : [...currentLiked, postId]
              : currentLiked.filter((id) => id !== postId);
            safeSetItem('matsuri_liked_posts', JSON.stringify(reverted));
          } catch {}
          setBulletinPosts((prev) =>
            prev.map((p) =>
              p.id === postId
                ? { ...p, likes: targetPost.likes, likedByMe: alreadyLiked }
                : p
            )
          );
          return;
        }

        setBulletinPosts((prev) =>
          prev.map((p) =>
            p.id === postId ? { ...p, likes: serverLikes } : p
          )
        );
      });
    }
  };

  const handleAddAnnouncement = (
    newAnnData: Omit<Announcement, 'id' | 'timestamp' | 'read'>
  ) => {
    const newAnn: Announcement = {
      ...newAnnData,
      id: `ann-${Date.now()}`,
      timestamp: `${new Date().getHours()}:${String(new Date().getMinutes()).padStart(2, '0')}`
    };
    setAnnouncements((prev) => [newAnn, ...prev]);
    saveAnnouncementToSupabase(newAnn);
  };

  const handleMarkAllAnnouncementsRead = () => {
    const allIds = announcements.map((a) => a.id);
    setReadNotificationIds(allIds);
  };

  const handleToggleAnnouncementRead = (id: string) => {
    setReadNotificationIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleUpdateAnnouncement = (
    id: string,
    updates: Partial<Omit<Announcement, 'id' | 'timestamp' | 'read'>>
  ) => {
    const target = announcements.find((a) => a.id === id);
    if (!target) return;

    const updatedAnn: Announcement = {
      ...target,
      ...updates
    };

    setAnnouncements((prev) =>
      prev.map((a) => (a.id === id ? updatedAnn : a))
    );
    saveAnnouncementToSupabase(updatedAnn);
  };

  const handleCollectStamp = async (spotId: string) => {
    const updated = stampSpots.map((s) => (s.id === spotId ? { ...s, collected: true } : s));
    setStampSpots(updated);

    const collectedCount = updated.filter((s) => s.collected).length;
    const isCompleted = collectedCount === updated.length && updated.length > 0;

    let shouldIncrementParticipant = false;
    let shouldIncrementCompletion = false;

    try {
      const alreadyParticipant = localStorage.getItem('minami_stamp_participant_counted');
      if (!alreadyParticipant && collectedCount >= 1) {
        shouldIncrementParticipant = true;
      }

      const alreadyCompleted = localStorage.getItem('minami_stamp_completed_counted');
      if (!alreadyCompleted && isCompleted) {
        shouldIncrementCompletion = true;
      }
    } catch {}

    if (shouldIncrementParticipant) {
      safeSetItem('minami_stamp_participant_counted', 'true');
      const remoteStats = await incrementStampStatViaRpc('participants');
      if (remoteStats) {
        setStampStats(remoteStats);
      } else {
        try {
          localStorage.removeItem('minami_stamp_participant_counted');
        } catch {}
      }
    }

    if (shouldIncrementCompletion) {
      safeSetItem('minami_stamp_completed_counted', 'true');
      const remoteStats = await incrementStampStatViaRpc('completions');
      if (remoteStats) {
        setStampStats(remoteStats);
      } else {
        try {
          localStorage.removeItem('minami_stamp_completed_counted');
        } catch {}
      }
    }
  };

  const handleAddLostItem = (itemData: Omit<LostItem, 'id' | 'registeredAt'>) => {
    const newItem: LostItem = {
      ...itemData,
      id: `lost-${Date.now()}`,
      registeredAt: `${new Date().getHours()}:${String(new Date().getMinutes()).padStart(2, '0')}`
    };
    setLostItems((prev) => [newItem, ...prev]);
    saveLostItemToSupabase(newItem);
  };

  const handleUpdateLostItemStatus = (itemId: string, status: LostItemStatus) => {
    const updated = lostItems.map((item) => {
      if (item.id === itemId) {
        const ni = { ...item, status };
        saveLostItemToSupabase(ni);
        return ni;
      }
      return item;
    });
    setLostItems(updated);
  };

  const handleUpdateSettings = (updates: Partial<FestivalSettings>) => {
    const newSettings: FestivalSettings = { ...settings, ...updates };
    setSettings(newSettings);
    saveSettingsToSupabase(newSettings);
  };

  const handleDeleteAnnouncement = (id: string) => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
    deleteAnnouncementFromSupabase(id);
  };

  // スポット新規追加
  const handleAddNewStampSpot = async (newSpot: StampSpot) => {
    setStampSpots((prev) => [...prev, newSpot]);
    await saveStampSpotToSupabase(newSpot);
  };

  // スポット更新（アイコン変更など）
  const handleUpdateStampSpot = async (spotId: string, updates: Partial<StampSpot>) => {
    let updatedTarget: StampSpot | null = null;
    setStampSpots((prev) =>
      prev.map((s) => {
        if (s.id === spotId) {
          updatedTarget = { ...s, ...updates };
          return updatedTarget;
        }
        return s;
      })
    );
    if (updatedTarget) {
      await saveStampSpotToSupabase(updatedTarget);
    }
  };

  // スポット削除
  const handleDeleteStampSpot = async (spotId: string) => {
    setStampSpots((prev) => prev.filter((s) => s.id !== spotId));
    await deleteStampSpotFromSupabase(spotId);
  };

  // スポット並び替え
  const handleReorderStampSpots = async (fromIndex: number, toIndex: number) => {
    const updated = [...stampSpots];
    const [moved] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, moved);
    const reordered = updated.map((spot, idx) => ({ ...spot, order: idx + 1 }));
    setStampSpots(reordered);

    for (const spot of reordered) {
      await saveStampSpotToSupabase(spot);
    }
  };

  // 投稿制限（BAN）切り替え
  const handleToggleBanAuthor = (authorName: string) => {
    const rawBanned = settings.moderation?.bannedAuthors;
    const updatedBanned: Record<string, any> = {};

    if (Array.isArray(rawBanned)) {
      rawBanned.forEach((name) => {
        updatedBanned[name] = { bannedUntil: null, bannedAt: Date.now() };
      });
    } else if (rawBanned && typeof rawBanned === 'object') {
      Object.assign(updatedBanned, rawBanned);
    }

    if (updatedBanned[authorName]) {
      delete updatedBanned[authorName];
    } else {
      updatedBanned[authorName] = {
        bannedUntil: null,
        bannedAt: Date.now(),
        reason: '運営委員会による投稿制限'
      };
    }

    handleUpdateSettings({
      moderation: {
        ...settings.moderation,
        globalRateLimitMinutes: settings.moderation?.globalRateLimitMinutes || 0,
        bannedAuthors: updatedBanned
      }
    });
  };

  // View on map handler
  const handleViewBoothOnMap = (boothId: string) => {
    setSelectedBoothIdOnMap(boothId);
    setMapFocusTrigger((prev) => prev + 1);
    setActiveTab('map');
  };

  // Open staff console helper
  const handleOpenStaffConsole = (
    tab?: StaffConsoleTab,
    boothId?: string,
    stageEventId?: string
  ) => {
    setSelectedBoothForDetail(null);

    if (tab === 'booth' || boothId) {
      setStaffConsoleInitialTab('booth');
      setStaffConsoleInitialBoothId(boothId);
      setIsDirectBoothEdit(Boolean(boothId));
    } else if (tab === 'schedule' || stageEventId) {
      setStaffConsoleInitialTab('schedule');
      setStaffConsoleInitialBoothId(undefined);
      setIsDirectBoothEdit(false);
      if (stageEventId) {
        setStaffConsoleInitialStageEventId(stageEventId);
      }
    } else if (tab) {
      setStaffConsoleInitialTab(tab);
      setStaffConsoleInitialBoothId(undefined);
      setIsDirectBoothEdit(false);
    }

    setIsStaffConsoleOpen(true);
  };

  // タブごとの独立スクロール＆状態保持用
  const [visitedTabs, setVisitedTabs] = useState<Set<NavTabId>>(() => new Set([activeTab]));
  const scrollContainerRefs = useRef<Partial<Record<NavTabId, HTMLDivElement | null>>>({});
  const scrollPositionsRef = useRef<Partial<Record<NavTabId, number>>>({});
  const [showScrollTopBtn, setShowScrollTopBtn] = useState<boolean>(false);

  useEffect(() => {
    setVisitedTabs((prev) => (prev.has(activeTab) ? prev : new Set(prev).add(activeTab)));
  }, [activeTab]);

  useLayoutEffect(() => {
    if (activeTab === 'map') {
      setShowScrollTopBtn(false);
      return;
    }
    const el = scrollContainerRefs.current[activeTab];
    const savedTop = scrollPositionsRef.current[activeTab] ?? 0;
    if (el) {
      el.scrollTop = savedTop;
    }
    setShowScrollTopBtn(savedTop > 220);
  }, [activeTab]);

  const handleScrollToTop = () => {
    if (activeTab === 'map') return;
    const el = scrollContainerRefs.current[activeTab];
    if (el) {
      el.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Check if current active tab is under construction
  const isTabUnderConstruction = (tab: NavTabId): boolean => {
    const vis = (settings.moduleVisibility || {}) as any;
    if (tab === 'booths' && (vis.boothList === false || vis.congestionList === false)) return true;
    if (tab === 'map' && (vis.campusMap === false || vis.map === false)) return true;
    if (tab === 'schedule' && (vis.timeline === false || vis.timelineSchedule === false || vis.timetable === false)) return true;
    if (tab === 'bulletin' && (vis.bulletin === false || vis.bulletinBoard === false)) return true;
    if (tab === 'stamps' && vis.stampRally === false) return true;
    if (tab === 'lost' && vis.lostAndFound === false) return true;
    if (tab === 'geoguessr' && vis.geoGuessr === false) return true;
    return false;
  };

  const handleLogout = async () => {
    await signOutFromSupabase();
    setCurrentUser(null);
    setIsStaffConsoleOpen(false);
  };

  const [faqItems, setFaqItems] = useState<FaqItem[]>([]);

  useEffect(() => {
    const load = () => {
      fetchFaqItems()
        .then(setFaqItems)
        .catch((err) => console.error('Failed to fetch FAQ items:', err));
    };
    load();
    const unsubscribe = subscribeFaqItems(load);
    return unsubscribe;
  }, [currentUser?.role]);

  const handleSaveFaqItem = async (item: FaqItem) => {
    if (currentUser?.role !== 'admin') throw new Error('権限がありません');
    const saved = await upsertFaqItem(item);
    setFaqItems((prev) => {
      const exists = prev.some((i) => i.id === saved.id);
      const next = exists
        ? prev.map((i) => (i.id === saved.id ? saved : i))
        : [...prev, saved];
      return next.sort((a, b) => a.sortOrder - b.sortOrder);
    });
  };

  const handleDeleteFaqItem = async (id: string) => {
    if (currentUser?.role !== 'admin') throw new Error('権限がありません');
    await deleteFaqItem(id);
    setFaqItems((prev) => prev.filter((i) => i.id !== id));
  };

  const handleReorderFaqItems = async (reordered: FaqItem[]) => {
    if (currentUser?.role !== 'admin') throw new Error('権限がありません');
    await reorderFaqItems(reordered);
    setFaqItems(reordered);
  };

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-slate-100 text-slate-900 font-sans overscroll-none">
      {/* 1. SIDEBAR (Desktop & Mobile Drawer) */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOpenMobile={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        isCollapsedDesktop={isSidebarCollapsed}
        onToggleCollapseDesktop={() => setIsSidebarCollapsed((p) => !p)}
        unreadNotificationsCount={unreadCount}
        stampCollectedCount={stampSpots.filter((s) => s.collected).length}
        totalStampCount={stampSpots.length}
        storedLostItemsCount={lostItems.filter((i) => i.status === 'stored').length}
        currentUser={currentUser}
        onOpenLogin={() => setIsLoginModalOpen(true)}
        onLogout={handleLogout}
        onOpenStaffConsole={() => handleOpenStaffConsole('booth')}
        onOpenNotifications={() => setIsNotificationOpen(true)}
        settings={settings}
      />

      {/* 2. MAIN VIEW AREA */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Mobile Header（タイトル・余白タップで一番上へ戻る） */}
        <div
          onClick={(e) => {
            const target = e.target as HTMLElement;
            if (target.closest('button, a, input, select, [role="button"]')) return;
            handleScrollToTop();
          }}
          className="cursor-pointer"
          title="タップで一番上へ戻る"
        >
          <HeaderMobile
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            isMobileMenuOpen={isMobileMenuOpen}
            setIsMobileMenuOpen={setIsMobileMenuOpen}
            onOpenMenu={() => setIsMobileMenuOpen(true)}
            unreadCount={unreadCount}
            unreadNotificationsCount={unreadCount}
            onOpenNotifications={() => setIsNotificationOpen(true)}
            currentUser={currentUser}
            onOpenLogin={() => setIsLoginModalOpen(true)}
            onOpenStaffConsole={() => handleOpenStaffConsole('booth')}
            settings={settings}
          />
        </div>

        {/* スマホ専用：上部サブナビ（スタンプ・落とし物・場所当てに1タップアクセス） */}
        <div className="md:hidden bg-white/95 backdrop-blur-md px-2.5 py-1.5 flex items-center gap-1.5 shrink-0 z-20 shadow-2xs overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('stamps')}
            className={`grow shrink-0 whitespace-nowrap flex items-center justify-center gap-1 py-1.5 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'stamps'
                ? 'bg-theme text-white shadow-xs'
                : 'bg-slate-100/90 text-slate-700 hover:bg-slate-200/70'
            }`}
          >
            <Stamp className="w-3.5 h-3.5 shrink-0" />
            <span>スタンプ</span>
            {stampSpots.length > 0 && (
              <span
                className={`text-[10px] px-1.5 py-0.5 leading-none rounded-full font-mono font-extrabold tabular-nums whitespace-nowrap shrink-0 ${
                  activeTab === 'stamps'
                    ? 'bg-white/20 text-white'
                    : 'bg-theme-soft text-theme'
                }`}
              >
                {stampSpots.filter((s) => s.collected).length}/{stampSpots.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('lost')}
            className={`grow shrink-0 whitespace-nowrap flex items-center justify-center gap-1 py-1.5 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'lost'
                ? 'bg-theme text-white shadow-xs'
                : 'bg-slate-100/90 text-slate-700 hover:bg-slate-200/70'
            }`}
          >
            <PackageSearch className="w-3.5 h-3.5 shrink-0" />
            <span>落とし物</span>
            {lostItems.filter((i) => i.status === 'stored').length > 0 && (
              <span
                className={`text-[10px] px-1.5 py-0.5 leading-none rounded-full font-mono font-extrabold tabular-nums whitespace-nowrap shrink-0 ${
                  activeTab === 'lost'
                    ? 'bg-white/20 text-white'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {lostItems.filter((i) => i.status === 'stored').length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('geoguessr')}
            className={`grow shrink-0 whitespace-nowrap flex items-center justify-center gap-1 py-1.5 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'geoguessr'
                ? 'bg-theme text-white shadow-xs'
                : 'bg-slate-100/90 text-slate-700 hover:bg-slate-200/70'
            }`}
          >
            <Camera className="w-3.5 h-3.5 shrink-0" />
            <span>場所当て</span>
          </button>
        </div>

        {/* Emergency Banner (Top Alert) */}
        <EmergencyBanner
          announcements={enrichedAnnouncements}
          onOpenNotifications={() => setIsNotificationOpen(true)}
        />

        {/* Main Content Container（タブごとに独立スクロール＆マップ状態保持） */}
        <main className="flex-1 relative overflow-hidden">
          {(['home', 'booths', 'map', 'schedule', 'bulletin', 'stamps', 'lost', 'geoguessr'] as NavTabId[]).map((tabId) => {
            if (!visitedTabs.has(tabId)) return null;
            const isCurrent = activeTab === tabId;
            const isHiddenForPublic = isTabUnderConstruction(tabId);
            const isAdminPreview = isHiddenForPublic && currentUser?.role === 'admin';
            const underConstruction = isHiddenForPublic && !isAdminPreview;
            const isMapView = tabId === 'map' && !underConstruction;

            return (
              <div
                key={tabId}
                ref={(el) => {
                  scrollContainerRefs.current[tabId] = el;
                }}
                onScroll={(e) => {
                  if (isMapView) return;
                  const top = e.currentTarget.scrollTop;
                  scrollPositionsRef.current[tabId] = top;
                  if (isCurrent) {
                    setShowScrollTopBtn(top > 220);
                  }
                }}
                className={`${isCurrent ? 'block' : 'hidden'} ${
                  isMapView
                    ? 'w-full h-full relative overflow-hidden pb-16 md:pb-0'
                    : 'w-full h-full overflow-y-auto overscroll-y-contain p-3 sm:p-5 md:p-6 lg:p-8'
                }`}
              >
                {isCurrent && isAdminPreview && (
                  <div className="fixed top-16 md:top-3 right-3 z-30 pointer-events-none px-3 py-1 rounded-full bg-amber-500/95 text-white text-[11px] font-black shadow-md">
                    管理者プレビュー中（一般には準備中）
                  </div>
                )}
                <div className={isMapView ? 'w-full h-full' : 'max-w-6xl mx-auto pb-24 md:pb-8'}>
                  {underConstruction ? (
                    <div className="bg-white rounded-3xl p-8 sm:p-12 text-center shadow-xs space-y-4 max-w-lg mx-auto mt-10">
                      <div className="w-16 h-16 rounded-3xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto text-3xl">
                        <Construction className="w-8 h-8" />
                      </div>
                      <div>
                        <h2 className="text-xl font-extrabold text-slate-900">
                          現在、公開準備中です
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
                          この機能は南高祭運営委員会による公開準備中のため、一時的に制限されています。公開開始まで今しばらくお待ちください。
                        </p>
                      </div>
                      <button
                        onClick={() => setActiveTab('home')}
                        className="px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shadow-xs hover:bg-slate-800 cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>トップページに戻る</span>
                      </button>
                    </div>
                  ) : (
                    <>
                      {tabId === 'home' && (
                        <HomeView
                          settings={settings}
                          announcements={enrichedAnnouncements}
                          booths={booths}
                          timeline={timeline}
                          bulletinPosts={bulletinPosts}
                          onNavigate={(tab) => setActiveTab(tab)}
                          onOpenDetailModal={(booth) => setSelectedBoothForDetail(booth)}
                          onOpenNotifications={() => setIsNotificationOpen(true)}
                          triviaCards={triviaCards}
                          faqItems={faqItems}
                          isAdmin={currentUser?.role === 'admin'}
                        />
                      )}

                      {tabId === 'booths' && (
                        <BoothList
                          booths={booths}
                          buildings={INITIAL_BUILDINGS}
                          favorites={favorites}
                          onToggleFavorite={handleToggleFavorite}
                          onViewBoothOnMap={handleViewBoothOnMap}
                          onSelectBoothForDetail={(b) => setSelectedBoothForDetail(b)}
                          onOpenStaffConsole={(tab, boothId) => handleOpenStaffConsole(tab, boothId)}
                          currentUser={currentUser}
                          themeColor={settings.themeColor}
                          settings={settings}
                          isAdmin={currentUser?.role === 'admin'}
                        />
                      )}

                      {tabId === 'map' && (
                        <CampusMap
                          booths={booths}
                          buildings={INITIAL_BUILDINGS}
                          facilities={INITIAL_FACILITIES}
                          selectedBoothId={selectedBoothIdOnMap}
                          focusTrigger={mapFocusTrigger}
                          currentUser={currentUser}
                          onSelectBooth={(id) => setSelectedBoothIdOnMap(id)}
                          onSelectBoothForDetail={(b) => setSelectedBoothForDetail(b)}
                          onOpenBoothManager={
                            currentUser?.role === 'admin' ||
                            currentUser?.role === 'booth_staff'
                              ? (id) => {
                                  if (
                                    currentUser.role === 'booth_staff' &&
                                    currentUser.assignedBoothId !== id
                                  ) {
                                    return;
                                  }
                                  handleOpenStaffConsole('booth', id);
                                }
                              : undefined
                          }
                          favorites={favorites}
                          onToggleFavorite={handleToggleFavorite}
                          themeColor={settings.themeColor}
                          settings={settings}
                          isAdmin={currentUser?.role === 'admin'}
                        />
                      )}

                      {tabId === 'schedule' && (
                        <TimelineSchedule
                          timeline={timeline}
                          myScheduleIds={myScheduleIds}
                          currentUser={currentUser}
                          settings={settings}
                          onEditStageEvent={(arg1, arg2) => {
                            const targetEventId = arg2 || arg1;
                            handleOpenStaffConsole('schedule', undefined, targetEventId);
                          }}
                          onToggleMySchedule={handleToggleMySchedule}
                          onOpenStaffConsole={(tab, targetId) =>
                            handleOpenStaffConsole(tab as StaffConsoleTab, undefined, targetId)
                          }
                          isAdmin={currentUser?.role === 'admin'}
                        />
                      )}

                      {tabId === 'bulletin' && (
                        <BulletinBoard
                          posts={bulletinPosts.map((p) => {
                            try {
                              const likedIds = JSON.parse(localStorage.getItem('matsuri_liked_posts') || '[]');
                              return { ...p, likedByMe: likedIds.includes(p.id) };
                            } catch {
                              return p;
                            }
                          })}
                          booths={booths}
                          timeline={timeline}
                          currentUser={currentUser}
                          settings={settings}
                          onAddPost={handleAddBulletinPost}
                          onDeletePost={handleDeleteBulletinPost}
                          onToggleLike={handleToggleBulletinLike}
                          onViewBoothOnMap={handleViewBoothOnMap}
                          onOpenLogin={() => setIsLoginModalOpen(true)}
                          onUpdateSettings={handleUpdateSettings}
                          isAdmin={currentUser?.role === 'admin'}
                        />
                      )}

                      {tabId === 'stamps' && (
                        <StampRally
                          stampSpots={stampSpots}
                          booths={booths}
                          stats={stampStats}
                          currentUser={currentUser}
                          themeColor={settings.themeColor}
                          pendingStamp={pendingStamp}
                          onClearPendingStamp={() => setPendingStamp(null)}
                          onCollectStamp={handleCollectStamp}
                          isAdmin={currentUser?.role === 'admin'}
                        />
                      )}

                      {tabId === 'lost' && (
                        <LostAndFound
                          lostItems={lostItems}
                          currentUser={currentUser}
                          themeColor={settings.themeColor}
                          onOpenLogin={() => setIsLoginModalOpen(true)}
                          onAddLostItem={handleAddLostItem}
                          onUpdateStatus={handleUpdateLostItemStatus}
                          isAdmin={currentUser?.role === 'admin'}
                        />
                      )}
                      {tabId === 'geoguessr' && (
                        <GeoGuessrView
                          settings={settings}
                          isAdmin={currentUser?.role === 'admin'}
                        />
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}

          {/* 一番上へ戻るフローティングボタン（下スクロール時のみ表示） */}
          {activeTab !== 'map' && !isTabUnderConstruction(activeTab) && showScrollTopBtn && (
            <button
              type="button"
              onClick={handleScrollToTop}
              aria-label="一番上へ戻る"
              className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-30 flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-slate-900/90 hover:bg-slate-800 text-white text-xs font-extrabold shadow-lg backdrop-blur-md transition-all active:scale-95 cursor-pointer"
            >
              <ArrowUp className="w-3.5 h-3.5 text-white" />
              <span>一番上へ</span>
            </button>
          )}
        </main>
      </div>

      {/* スマホ専用：下部固定5タブバー（ブース・ステージ・ホーム・マップ・掲示板） */}
      <nav
        aria-label="メインナビゲーション"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-lg shadow-[0_-4px_20px_-4px_rgba(15,23,42,0.08)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 h-16">
          {[
            { id: 'booths' as NavTabId, label: 'ブース', icon: Store },
            { id: 'schedule' as NavTabId, label: 'ステージ', icon: CalendarDays },
            { id: 'home' as NavTabId, label: 'ホーム', icon: Home },
            { id: 'map' as NavTabId, label: 'マップ', icon: MapPin },
            { id: 'bulletin' as NavTabId, label: '掲示板', icon: MessageSquare }
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`relative flex flex-col items-center justify-center gap-1 transition-colors active:scale-95 cursor-pointer ${
                  isActive ? 'text-theme' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {isActive && (
                  <span className="absolute top-0 w-8 h-0.5 rounded-full bg-theme" />
                )}
                <div
                  className={`p-1 rounded-xl transition-colors ${
                    isActive ? 'bg-theme-soft text-theme' : ''
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-extrabold tracking-tight leading-none">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* 3. MODALS & POPUPS */}
      <BoothDetailModal
        isOpen={selectedBoothForDetail !== null}
        onClose={() => setSelectedBoothForDetail(null)}
        booth={
          selectedBoothForDetail
            ? booths.find((b) => b.id === selectedBoothForDetail.id) || selectedBoothForDetail
            : null
        }
        isFavorite={selectedBoothForDetail ? favorites.includes(selectedBoothForDetail.id) : false}
        onToggleFavorite={handleToggleFavorite}
        onViewOnMap={handleViewBoothOnMap}
        onOpenStaffTool={(id) => handleOpenStaffConsole('booth', id)}
        canEdit={
          currentUser?.role === 'admin' ||
          (currentUser?.role === 'booth_staff' &&
            currentUser?.assignedBoothId === selectedBoothForDetail?.id)
        }
      />

      {/* Notification Center Modal */}
      <NotificationCenterModal
        isOpen={isNotificationOpen}
        onClose={() => setIsNotificationOpen(false)}
        announcements={enrichedAnnouncements}
        onMarkAllAsRead={handleMarkAllAnnouncementsRead}
        onToggleRead={handleToggleAnnouncementRead}
      />

      {/* Login Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        booths={booths}
        timeline={timeline}
        currentUser={currentUser}
        onLogin={(session) => {
          setCurrentUser(session);
          setIsLoginModalOpen(false);
        }}
        onLoginSuccess={(session) => {
          setCurrentUser(session);
          setIsLoginModalOpen(false);
        }}
        onLogout={handleLogout}
      />

      {/* Staff Console Modal */}
      <StaffConsoleModal
        isOpen={isStaffConsoleOpen}
        onClose={() => setIsStaffConsoleOpen(false)}
        initialTab={staffConsoleInitialTab}
        initialSelectedBoothId={staffConsoleInitialBoothId}
        initialSelectedStageEventId={staffConsoleInitialStageEventId}
        isDirectBoothEdit={isDirectBoothEdit}
        currentUser={currentUser}
        onOpenLogin={() => setIsLoginModalOpen(true)}
        booths={booths}
        onUpdateBooth={handleUpdateBooth}
        onCloseAllBooths={handleCloseAllBooths}
        onAddNewBooth={handleAddNewBooth}
        onDeleteBooth={handleDeleteBooth}
        timeline={timeline}
        onUpdateStageEvent={handleUpdateStageEvent}
        onAddNewStageEvent={handleAddNewStageEvent}
        onDeleteStageEvent={handleDeleteStageEvent}
        stampSpots={stampSpots}
        stampStats={stampStats}
        onAddNewStampSpot={handleAddNewStampSpot}
        onDeleteStampSpot={handleDeleteStampSpot}
        onUpdateStampSpot={handleUpdateStampSpot}
        onReorderStampSpots={handleReorderStampSpots}
        onUpdateStampStats={(st) => {
          const ns = { ...stampStats, ...st };
          setStampStats(ns);
          saveStampStatsToSupabase(ns);
        }}
        lostItems={lostItems}
        onAddLostItem={handleAddLostItem}
        onUpdateLostItemStatus={handleUpdateLostItemStatus}
        bulletinPosts={bulletinPosts}
        onAddBulletinPost={handleAddBulletinPost}
        onDeleteBulletinPost={handleDeleteBulletinPost}
        announcements={announcements}
        onAddAnnouncement={handleAddAnnouncement}
        onDeleteAnnouncement={handleDeleteAnnouncement}
        onUpdateAnnouncement={handleUpdateAnnouncement}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onToggleBanAuthor={handleToggleBanAuthor}
        triviaCards={triviaCards}
        onSaveTriviaCard={handleSaveTriviaCard}
        onDeleteTriviaCard={handleDeleteTriviaCard}
        onReorderTriviaCards={handleReorderTriviaCards}
        faqItems={faqItems}
        onSaveFaqItem={handleSaveFaqItem}
        onDeleteFaqItem={handleDeleteFaqItem}
        onReorderFaqItems={handleReorderFaqItems}
      />
    </div>
  );
}
