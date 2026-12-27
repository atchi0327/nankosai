import React, { useState, useRef, useEffect } from 'react';
import { CampusFloorBlueprint, SelectedMapRoom } from './CampusFloorBlueprint';
import {
  Booth,
  Building,
  FacilityMarker,
  FestivalSettings,
  UserSession,
  isCongestionHidden
} from '../types';
import { CongestionBadge } from './CongestionBadge';
import {
  Navigation,
  Sparkles,
  Info,
  Heart,
  Edit3,
  Shield,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  X,
  HelpCircle,
  Megaphone
} from 'lucide-react';
import { computeCampusRoute } from '../utils/campusRouting';
import { decorEmoji } from '../utils/themeColors';

const formatLastUpdated = (value?: string): string => {
  if (!value) return '-';
  if (/^\d{4}-\d{2}-\d{2}T/.test(value)) {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) {
      return date.toLocaleTimeString('ja-JP', {
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  }
  return value;
};

const GENRE_META_MAP: Record<
  string,
  { label: string; emoji: string; shortLabel: string; badgeClass: string }
> = {
  '屋台': { label: '屋台', emoji: '🍳', shortLabel: '屋', badgeClass: 'bg-slate-100 text-slate-800' },
  'クラブ': { label: 'クラブ', emoji: '🎨', shortLabel: '部', badgeClass: 'bg-sky-50 text-sky-900' },
  '有志団体': { label: '有志団体', emoji: '✨', shortLabel: '有', badgeClass: 'bg-purple-50 text-purple-900' },
  '飲食店': { label: '飲食店', emoji: '☕', shortLabel: '飲', badgeClass: 'bg-slate-100 text-slate-800' },
  '縁日': { label: '縁日', emoji: '🎯', shortLabel: '縁', badgeClass: 'bg-fuchsia-50 text-fuchsia-900' },
  'お化け屋敷': { label: 'お化け屋敷', emoji: '👻', shortLabel: '怖', badgeClass: 'bg-indigo-50 text-indigo-900' },
  'アトラクション': { label: 'アトラクション', emoji: '🎪', shortLabel: '企', badgeClass: 'bg-blue-50 text-blue-900' },
  'カジノ': { label: 'カジノ', emoji: '♠️', shortLabel: '遊', badgeClass: 'bg-violet-50 text-violet-900' },
  '脱出ゲーム': { label: '脱出ゲーム', emoji: '🧪', shortLabel: '謎', badgeClass: 'bg-cyan-50 text-cyan-900' },
  '施設': { label: '施設', emoji: '🏢', shortLabel: '施', badgeClass: 'bg-cyan-50 text-cyan-900' }
};

const getBoothGenreMeta = (category?: string) => {
  if (category === '自動販売機' || category === '公衆電話') {
    return GENRE_META_MAP['施設'];
  }
  if (category && GENRE_META_MAP[category]) {
    return GENRE_META_MAP[category];
  }
  return {
    label: category || '企画・展示',
    emoji: '🎪',
    shortLabel: '企',
    badgeClass: 'bg-slate-100 text-slate-800'
  };
};

interface CampusMapProps {
  booths: Booth[];
  buildings: Building[];
  facilities: FacilityMarker[];
  selectedBoothId: string | null;
  focusTrigger?: number;
  currentUser?: UserSession | null;
  onSelectBooth: (boothId: string | null) => void;
  onSelectBoothForDetail?: (booth: Booth) => void;
  onOpenBoothManager?: (boothId: string) => void;
  onCollectStamp?: (boothId: string) => void;
  favorites: string[];
  onToggleFavorite: (boothId: string) => void;
  themeColor?: string;
  settings?: FestivalSettings;
}

export const CampusMap: React.FC<CampusMapProps> = ({
  booths,
  selectedBoothId,
  focusTrigger = 0,
  currentUser,
  onSelectBooth,
  onSelectBoothForDetail,
  onOpenBoothManager,
  favorites,
  onToggleFavorite,
  settings
}) => {
  const showEmoji = Boolean(settings?.showDecorativeEmojis);

  const [selectedView, setSelectedView] = useState<string>('building-1');
  const [selectedFloor, setSelectedFloor] = useState<number>(1);
  const [showFacilities, setShowFacilities] = useState<boolean>(true);
  const [showEvacuationRoutes, setShowEvacuationRoutes] = useState<boolean>(false);
  const [isLegendOpen, setIsLegendOpen] = useState<boolean>(false);

  // Pure Pan & Focal Zoom state
  const [transform, setTransform] = useState<{ x: number; y: number; scale: number }>({
    x: 0,
    y: 0,
    scale: 1
  });
  const transformRef = useRef(transform);
  transformRef.current = transform;

  const boothsRef = useRef(booths);
  boothsRef.current = booths;

  const [isInteracting, setIsInteracting] = useState<boolean>(false);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const pointerDownPosRef = useRef<{ x: number; y: number } | null>(null);
  const didDragRef = useRef<boolean>(false);
  const roomJustSelectedRef = useRef<boolean>(false);
  const pinchStartRef = useRef<{
    dist: number;
    startScale: number;
    startX: number;
    startY: number;
    focalX: number;
    focalY: number;
  } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const transformLayerRef = useRef<HTMLDivElement>(null);

  const currentBooth = booths.find((b) => b.id === selectedBoothId);
  const hasTargetBooth = Boolean(selectedBoothId && currentBooth);

  const [selectedRoom, setSelectedRoom] = useState<SelectedMapRoom | null>(null);
  const [routeStart, setRouteStart] = useState<{
    label: string;
    floor: number;
    svgX: number;
    svgY: number;
  } | null>(null);
  const [routeGoal, setRouteGoal] = useState<{
    label: string;
    floor: number;
    svgX: number;
    svgY: number;
  } | null>(null);

  const activeRoute =
    routeStart && routeGoal ? computeCampusRoute(routeStart, routeGoal) : null;

    // 所要時間の目安（実際に歩いて数字を調整する）
  const UNITS_PER_SECOND = 8; // 地図上で1秒に進む距離（仮の値）
  const SECONDS_PER_FLOOR = 20; // 1階分の階段にかかる秒数（仮の値）

  const routeMinutes = activeRoute
    ? Math.max(1, Math.ceil((
        (Object.values(activeRoute.pointsByFloor) as { x: number; y: number }[][]).reduce(
          (total, points) =>
            total + points.slice(1).reduce(
              (sum, p, i) => sum + Math.hypot(p.x - points[i].x, p.y - points[i].y), 0),
          0
        ) / UNITS_PER_SECOND +
        Math.abs(activeRoute.toFloor - activeRoute.fromFloor) * SECONDS_PER_FLOOR
      ) / 60))
    : null;
  
  const applyTransformToDom = (next: { x: number; y: number; scale: number }) => {
    transformRef.current = next;
    if (transformLayerRef.current) {
      transformLayerRef.current.style.transform = `translate(${next.x}px, ${next.y}px) scale(${next.scale})`;
    }
  };

  // 外部（ブース一覧等）からの「マップで確認」遷移時に階を切り替え、ピン位置へフォーカス
  useEffect(() => {
    if (!selectedBoothId || !hasTargetBooth) return;
    const targetBooth = boothsRef.current.find((b) => b.id === selectedBoothId);
    if (!targetBooth) return;

    setSelectedRoom(null);

    // 1. 該当ブースの階・建物へ切り替え
    if (targetBooth.buildingId === 'gym' || (targetBooth.locationName || '').includes('体育館')) {
      setSelectedView('gym');
    } else {
      setSelectedView('building-1');
      setSelectedFloor(targetBooth.floor || 1);
    }

    // 2. 座標がある場合は該当ピンが画面中央（シートに被らない位置）に来るようズーム＆移動
    if (!targetBooth.mapCoordinates) return;
    const { x: coordX, y: coordY } = targetBooth.mapCoordinates;

    let cancelled = false;
    let attempts = 0;

    const centerOnBooth = () => {
      if (cancelled) return;
      const el = containerRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      // タブ切替直後でまだ描画サイズが0の場合は少し待って再試行
      if (rect.width === 0 || rect.height === 0) {
        if (attempts < 15) {
          attempts += 1;
          requestAnimationFrame(centerOnBooth);
        }
        return;
      }

      const svgX = 70 + (coordX / 100) * 900;
      const svgY = 50 + (coordY / 100) * 560;

      // viewBox="0 0 1040 680" がコンテナ内で object-contain 表示される基準スケール
      const baseScale = Math.min(rect.width / 1040, rect.height / 680);
      const targetScale =
        focusTrigger > 0 ? Math.max(transformRef.current.scale, 1.65) : transformRef.current.scale;

      const dx = (svgX - 520) * baseScale;
      const dy = (svgY - 340) * baseScale;

      // 下部に詳細シートが表示されるため、ピンを少し上寄り(-12%)に配置
      const verticalOffset = rect.height * 0.12;
      const next = {
        x: -dx * targetScale,
        y: -dy * targetScale - verticalOffset,
        scale: targetScale
      };

      applyTransformToDom(next);
      setTransform(next);
    };

    const timer = setTimeout(centerOnBooth, 40);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [selectedBoothId, focusTrigger, hasTargetBooth]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleWheelNative = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const cursorX = e.clientX - rect.left - rect.width / 2;
      const cursorY = e.clientY - rect.top - rect.height / 2;

      const zoomIntensity = e.ctrlKey ? 0.012 : 0.002;
      const zoomFactor = Math.exp(-e.deltaY * zoomIntensity);

      const prev = transformRef.current;
      const nextScale = Math.min(Math.max(prev.scale * zoomFactor, 0.55), 4.5);
      const ratio = nextScale / prev.scale;

      const next = {
        x: cursorX - (cursorX - prev.x) * ratio,
        y: cursorY - (cursorY - prev.y) * ratio,
        scale: nextScale
      };
      applyTransformToDom(next);
      setTransform(next);
    };

    const preventBrowserTouch = (e: TouchEvent) => {
      e.preventDefault();
    };

    el.addEventListener('wheel', handleWheelNative, { passive: false });
    el.addEventListener('touchmove', preventBrowserTouch, { passive: false });
    return () => {
      el.removeEventListener('wheel', handleWheelNative);
      el.removeEventListener('touchmove', preventBrowserTouch);
    };
  }, []);

  const handleZoomIn = () => {
    const prev = transformRef.current;
    const nextScale = Math.min(prev.scale * 1.25, 4.5);
    const ratio = nextScale / prev.scale;
    const next = { x: prev.x * ratio, y: prev.y * ratio, scale: nextScale };
    applyTransformToDom(next);
    setTransform(next);
  };

  const handleZoomOut = () => {
    const prev = transformRef.current;
    const nextScale = Math.max(prev.scale * 0.8, 0.55);
    const ratio = nextScale / prev.scale;
    const next = { x: prev.x * ratio, y: prev.y * ratio, scale: nextScale };
    applyTransformToDom(next);
    setTransform(next);
  };

  const handleResetZoom = () => {
    const next = { x: 0, y: 0, scale: 1 };
    applyTransformToDom(next);
    setTransform(next);
  };

  // Mouse Drag Handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    setIsInteracting(true);
    didDragRef.current = false;
    pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
    dragStartRef.current = {
      x: e.clientX - transformRef.current.x,
      y: e.clientY - transformRef.current.y
    };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isInteracting || pinchStartRef.current) return;
    if (pointerDownPosRef.current) {
      const moved = Math.hypot(
        e.clientX - pointerDownPosRef.current.x,
        e.clientY - pointerDownPosRef.current.y
      );
      if (moved >= 6) {
        didDragRef.current = true;
      }
    }
    applyTransformToDom({
      x: e.clientX - dragStartRef.current.x,
      y: e.clientY - dragStartRef.current.y,
      scale: transformRef.current.scale
    });
  };

  const handleMouseUp = () => {
    if (!isInteracting) return;
    setIsInteracting(false);
    setTransform({ ...transformRef.current });
    pointerDownPosRef.current = null;
  };

  const handleMouseLeave = () => {
    if (!isInteracting) return;
    setIsInteracting(false);
    setTransform({ ...transformRef.current });
    pointerDownPosRef.current = null;
    didDragRef.current = false;
  };

  // Touch Handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    setIsInteracting(true);
    if (e.touches.length === 1) {
      pinchStartRef.current = null;
      didDragRef.current = false;
      pointerDownPosRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY
      };
      dragStartRef.current = {
        x: e.touches[0].clientX - transformRef.current.x,
        y: e.touches[0].clientY - transformRef.current.y
      };
    } else if (e.touches.length === 2 && containerRef.current) {
      didDragRef.current = true;
      pointerDownPosRef.current = null;
      const rect = containerRef.current.getBoundingClientRect();
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
      const focalX = (t1.clientX + t2.clientX) / 2 - rect.left - rect.width / 2;
      const focalY = (t1.clientY + t2.clientY) / 2 - rect.top - rect.height / 2;

      pinchStartRef.current = {
        dist,
        startScale: transformRef.current.scale,
        startX: transformRef.current.x,
        startY: transformRef.current.y,
        focalX,
        focalY
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 1 && !pinchStartRef.current) {
      if (pointerDownPosRef.current) {
        const moved = Math.hypot(
          e.touches[0].clientX - pointerDownPosRef.current.x,
          e.touches[0].clientY - pointerDownPosRef.current.y
        );
        if (moved >= 8) {
          didDragRef.current = true;
        }
      }
      applyTransformToDom({
        x: e.touches[0].clientX - dragStartRef.current.x,
        y: e.touches[0].clientY - dragStartRef.current.y,
        scale: transformRef.current.scale
      });
    } else if (e.touches.length === 2 && pinchStartRef.current && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const currentDist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
      const currentFocalX = (t1.clientX + t2.clientX) / 2 - rect.left - rect.width / 2;
      const currentFocalY = (t1.clientY + t2.clientY) / 2 - rect.top - rect.height / 2;

      const start = pinchStartRef.current;
      if (start.dist <= 0) return;

      const rawScale = start.startScale * (currentDist / start.dist);
      const nextScale = Math.min(Math.max(rawScale, 0.55), 4.5);
      const ratio = nextScale / start.startScale;

      const nextX = currentFocalX - (start.focalX - start.startX) * ratio;
      const nextY = currentFocalY - (start.focalY - start.startY) * ratio;

      applyTransformToDom({
        x: nextX,
        y: nextY,
        scale: nextScale
      });
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (e.touches.length === 0) {
      pinchStartRef.current = null;
      setIsInteracting(false);
      setTransform({ ...transformRef.current });
      pointerDownPosRef.current = null;
    } else if (e.touches.length === 1) {
      pinchStartRef.current = null;
      pointerDownPosRef.current = null;
      didDragRef.current = true;
      dragStartRef.current = {
        x: e.touches[0].clientX - transformRef.current.x,
        y: e.touches[0].clientY - transformRef.current.y
      };
    }
  };

  const handleBackgroundClick = () => {
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }
    if (roomJustSelectedRef.current) {
      roomJustSelectedRef.current = false;
      return;
    }
    onSelectBooth(null);
    setSelectedRoom(null);
  };

  const visibleBooths = booths.filter((booth) => {
    if (!booth.mapCoordinates) return false;
    if (selectedView === 'gym') {
      return booth.buildingId === 'gym' || (booth.locationName || '').includes('体育館');
    }
    return (booth.floor || 1) === selectedFloor;
  });

  // ログイン済みかつ権限があるユーザーのみ混雑・ステータス更新ボタンを表示
  const canEditCurrentBooth = Boolean(
    currentBooth &&
      onOpenBoothManager &&
      currentUser &&
      (currentUser.role === 'admin' ||
        (currentUser.role === 'booth_staff' &&
          currentUser.assignedBoothId === currentBooth.id))
  );

  return (
    <div
      id="campus-map-container"
      className="relative w-full h-full bg-[#0F2027] overflow-hidden select-none"
    >
      {/* 1. TOP-LEFT FLOATING CONTROLS: フロア切替 (1F〜5F) & 設備・避難経路トグル */}
      <div className="absolute top-3 left-3 z-30 flex flex-col items-start gap-2 max-w-[calc(100%-4.5rem)]">
        {/* フロア切替ピルバー */}
        <div className="flex items-center gap-1 bg-white/95 backdrop-blur-md p-1 rounded-2xl shadow-lg">
          {[1, 2, 3, 4, 5].map((floor) => {
            const isCurrent = selectedView === 'building-1' && selectedFloor === floor;
            return (
              <button
                key={floor}
                type="button"
                id={`floor-btn-${floor}`}
                onClick={() => {
                  setSelectedView('building-1');
                  setSelectedFloor(floor);
                }}
                className={`px-3 sm:px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer ${
                  isCurrent
                    ? 'bg-theme text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {floor}F
              </button>
            );
          })}
        </div>

        {/* 設備・避難経路コンパクトチップ */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => {
              setShowFacilities((prev) => !prev);
            }}
            className={`px-3 py-1.5 rounded-full text-[11px] font-extrabold flex items-center gap-1 shadow-md backdrop-blur-md transition-all cursor-pointer ${
              showFacilities
                ? 'bg-emerald-600/95 text-white'
                : 'bg-white/90 text-slate-600 hover:bg-white'
            }`}
          >
            <Shield className="w-3 h-3" />
            <span>トイレ・設備</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setShowEvacuationRoutes((prev) => !prev);
            }}
            className={`px-3 py-1.5 rounded-full text-[11px] font-extrabold flex items-center gap-1 shadow-md backdrop-blur-md transition-all cursor-pointer ${
              showEvacuationRoutes
                ? 'bg-red-600/95 text-white'
                : 'bg-white/90 text-slate-600 hover:bg-white'
            }`}
          >
            <Info className="w-3 h-3" />
            <span>避難経路</span>
          </button>
        </div>

        {/* 経路案内アクティブ時のフローティングナビ */}
        {(routeStart || routeGoal) && (
          <div className="w-full max-w-sm bg-white/95 backdrop-blur-md rounded-2xl p-3.5 shadow-xl space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-black text-orange-700">
                <Navigation className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                <span>経路案内</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setRouteStart(null);
                  setRouteGoal(null);
                }}
                className="text-[11px] font-bold text-slate-500 hover:text-slate-800 px-2 py-0.5 rounded-lg bg-slate-100 cursor-pointer"
              >
                終了 ×
              </button>
            </div>

            <div className="grid grid-cols-1 gap-1.5 text-[11px]">
              <div className="bg-sky-50 px-2.5 py-1.5 rounded-xl flex items-center gap-2">
                <span className="w-4 h-4 rounded-full bg-sky-600 text-white font-black flex items-center justify-center text-[10px] shrink-0">
                  S
                </span>
                <span className="font-bold text-slate-800 truncate">
                  {routeStart
                    ? `${routeStart.label.replace(/\s*\(\d+F\)$/, '')} (${routeStart.floor}F)`
                    : '出発地を選択'}
                </span>
              </div>
              <div className="bg-orange-50 px-2.5 py-1.5 rounded-xl flex items-center gap-2">
                <span className="w-4 h-4 rounded-full bg-orange-600 text-white font-black flex items-center justify-center text-[10px] shrink-0">
                  G
                </span>
                <span className="font-bold text-slate-800 truncate">
                  {routeGoal
                    ? `${routeGoal.label.replace(/\s*\(\d+F\)$/, '')} (${routeGoal.floor}F)`
                    : '目的地を選択'}
                </span>
              </div>
            </div>

            {activeRoute && (
              <div className="bg-slate-50 rounded-xl p-2.5 space-y-1.5">
               <div className="text-xs font-black text-orange-700">
                  所要時間の目安：約{routeMinutes}分
                </div>
                {activeRoute.steps.map((step, i) => (
                  <div key={i} className="text-[11px] font-bold text-slate-700 leading-snug">
                    {step}
                  </div>
                ))}
                {activeRoute.fromFloor !== activeRoute.toFloor && (
                  <div className="flex items-center gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedView('building-1');
                        setSelectedFloor(activeRoute.fromFloor);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer ${
                        selectedFloor === activeRoute.fromFloor
                          ? 'bg-sky-600 text-white'
                          : 'bg-white text-sky-700'
                      }`}
                    >
                      出発階 ({activeRoute.fromFloor}F)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedView('building-1');
                        setSelectedFloor(activeRoute.toFloor);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer ${
                        selectedFloor === activeRoute.toFloor
                          ? 'bg-orange-600 text-white'
                          : 'bg-white text-orange-700'
                      }`}
                    >
                      目的階 ({activeRoute.toFloor}F)
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 2. TOP-RIGHT FLOATING CONTROLS: ズーム・リセット・凡例ヘルプ */}
      <div className="absolute top-3 right-3 z-30 flex flex-col items-center gap-1.5 bg-slate-900/85 backdrop-blur-md p-1.5 rounded-2xl shadow-lg text-white">
        <button
          type="button"
          id="map-zoom-in-btn"
          onClick={handleZoomIn}
          className="p-2 hover:bg-white/20 active:bg-white/30 rounded-xl transition-colors cursor-pointer"
          title="拡大"
        >
          <ZoomIn className="w-4 h-4 text-amber-300" />
        </button>
        <button
          type="button"
          id="map-zoom-out-btn"
          onClick={handleZoomOut}
          className="p-2 hover:bg-white/20 active:bg-white/30 rounded-xl transition-colors cursor-pointer"
          title="縮小"
        >
          <ZoomOut className="w-4 h-4 text-amber-300" />
        </button>
        <div className="w-full h-px bg-white/15 my-0.5" />
        <button
          type="button"
          id="map-zoom-reset-btn"
          onClick={handleResetZoom}
          className="p-2 hover:bg-white/20 active:bg-white/30 rounded-xl transition-colors cursor-pointer"
          title="位置・倍率をリセット"
        >
          <RotateCcw className="w-4 h-4 text-white" />
        </button>
        <span className="text-[10px] font-mono font-bold text-slate-300 pb-0.5">
          {Math.round(transform.scale * 100)}%
        </span>
        <div className="w-full h-px bg-white/15 my-0.5" />
        <button
          type="button"
          onClick={() => setIsLegendOpen((prev) => !prev)}
          className={`p-2 rounded-xl transition-colors cursor-pointer ${
            isLegendOpen ? 'bg-amber-300 text-slate-900' : 'hover:bg-white/20 text-white'
          }`}
          title="ピンの見方・凡例"
        >
          <HelpCircle className="w-4 h-4" />
        </button>
      </div>

      {/* 凡例ポップオーバー（？ボタン押下時のみ表示） */}
      {isLegendOpen && (
        <div className="absolute top-3 right-16 z-30 w-64 bg-white/95 backdrop-blur-md rounded-2xl p-3.5 shadow-2xl text-xs space-y-2.5">
          <div className="flex items-center justify-between pb-1">
            <span className="font-black text-slate-800">マップピンの見方</span>
            <button
              type="button"
              onClick={() => setIsLegendOpen(false)}
              className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              aria-label="凡例を閉じる"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-1.5">
            <div className="text-[11px] font-bold text-slate-500">ピンの色（混雑状況）</div>
            <div className="grid grid-cols-2 gap-1.5 font-bold text-slate-700">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                空いている
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                やや混雑
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                混雑・大行列
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-500" />
                完売・終了
              </span>
              <span className="flex items-center gap-1.5 col-span-2">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-600" />
                施設（自動販売機・公衆電話／混雑表示なし）
              </span>
            </div>
          </div>
          <div className="space-y-1 pt-1">
            <div className="text-[11px] font-bold text-slate-500">ジャンル表示</div>
            <div className="flex flex-wrap gap-x-2.5 gap-y-1 text-[11px] font-bold text-slate-700">
              {showEmoji ? (
                <>
                  <span>🍳屋台</span>
                  <span>🎨クラブ</span>
                  <span>✨有志</span>
                  <span>☕飲食</span>
                  <span>🎯縁日</span>
                  <span>👻お化け</span>
                  <span>🎪企画</span>
                  <span>♠️カジノ</span>
                  <span>🧪脱出</span>
                  <span>🏢施設</span>
                </>
              ) : (
                <>
                  <span>[屋] 屋台</span>
                  <span>[部] クラブ</span>
                  <span>[有] 有志</span>
                  <span>[飲] 飲食</span>
                  <span>[縁] 縁日</span>
                  <span>[怖] お化け</span>
                  <span>[企] 企画</span>
                  <span>[遊] カジノ</span>
                  <span>[謎] 脱出</span>
                  <span>[施] 施設</span>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3. FULLSCREEN INTERACTIVE MAP VIEWPORT */}
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onClick={handleBackgroundClick}
        className={`w-full h-full flex items-center justify-center overflow-hidden touch-none select-none ${
          isInteracting ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        <div
          ref={transformLayerRef}
          style={{
            transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
            transformOrigin: 'center center',
            transition: isInteracting ? 'none' : 'transform 0.18s ease-out'
          }}
          className="w-full h-full flex items-center justify-center"
        >
          <svg
            viewBox="0 0 1040 680"
            className="w-full h-full object-contain p-1 sm:p-3 z-10"
          >
            <defs>
              <marker
                id="evac-arrow"
                viewBox="0 0 10 10"
                refX="7"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#EF4444" />
              </marker>
            </defs>

            {/* Outer Grounds Background */}
            <rect
              x="16"
              y="16"
              width="1008"
              height="648"
              rx="24"
              fill="#F1F5F9"
              stroke="#CBD5E1"
              strokeWidth="2"
            />

            {/* Floor Header */}
            <text x="46" y="64" fill="#0F172A" fontSize="32" fontWeight="900">
              {selectedView === 'gym' ? '体育館' : `${selectedFloor}F`}
            </text>

            {/* Legend Strip */}
            {showFacilities && (
              <g transform="translate(530, 44)">
                <rect x="-15" y="-12" width="18" height="18" rx="3" fill="#FCE7F3" stroke="#DB2777" strokeWidth="1.5" />
                <text x="-6" y="1" fill="#9D174D" fontSize="10" fontWeight="900" textAnchor="middle">女</text>
                <text x="10" y="1" fill="#334155" fontSize="11" fontWeight="800">女子トイレ</text>

                <rect x="78" y="-12" width="18" height="18" rx="3" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1.5" />
                <text x="87" y="1" fill="#1E40AF" fontSize="10" fontWeight="900" textAnchor="middle">男</text>
                <text x="103" y="1" fill="#334155" fontSize="11" fontWeight="800">男子トイレ</text>

                <rect x="172" y="-12" width="22" height="18" rx="3" fill="#E2E8F0" stroke="#475569" strokeWidth="1.5" />
                <line x1="178" y1="-9" x2="178" y2="3" stroke="#334155" strokeWidth="1.2" />
                <line x1="183" y1="-9" x2="183" y2="3" stroke="#334155" strokeWidth="1.2" />
                <line x1="188" y1="-9" x2="188" y2="3" stroke="#334155" strokeWidth="1.2" />
                <text x="200" y="1" fill="#334155" fontSize="11" fontWeight="800">階段</text>

                <rect x="242" y="-7" width="12" height="5" rx="1.5" fill="#F97316" stroke="#FFFFFF" strokeWidth="1" />
                <text x="260" y="1" fill="#334155" fontSize="11" fontWeight="800">教室入口</text>
              </g>
            )}

            <CampusFloorBlueprint
              floor={selectedFloor}
              showFacilities={showFacilities}
              selectedRoomId={selectedRoom?.id}
              onSelectRoom={(room) => {
                roomJustSelectedRef.current = true;
                onSelectBooth(null);
                setSelectedRoom(room);
                setTimeout(() => {
                  roomJustSelectedRef.current = false;
                }, 0);
              }}
            />

            {/* 避難経路レイヤー */}
            {showEvacuationRoutes && (
              <g className="pointer-events-none">
                {selectedFloor === 1 && (
                  <>
                    <polyline
                      points="180,166 318,166 518,166"
                      fill="none"
                      stroke="#EF4444"
                      strokeWidth="4"
                      strokeDasharray="8 6"
                      markerEnd="url(#evac-arrow)"
                    />
                    <polyline
                      points="318,405 318,178"
                      fill="none"
                      stroke="#EF4444"
                      strokeWidth="4"
                      strokeDasharray="8 6"
                      markerEnd="url(#evac-arrow)"
                    />
                    <polyline
                      points="743,520 743,410 743,178"
                      fill="none"
                      stroke="#EF4444"
                      strokeWidth="4"
                      strokeDasharray="8 6"
                      markerEnd="url(#evac-arrow)"
                    />
                    <polyline
                      points="743,166 542,166"
                      fill="none"
                      stroke="#EF4444"
                      strokeWidth="4"
                      strokeDasharray="8 6"
                      markerEnd="url(#evac-arrow)"
                    />
                    <polyline
                      points="530,172 530,262"
                      fill="none"
                      stroke="#DC2626"
                      strokeWidth="5"
                      strokeDasharray="8 5"
                      markerEnd="url(#evac-arrow)"
                    />
                    <g transform="translate(530, 292)">
                      <rect x="-56" y="-13" width="112" height="24" rx="7" fill="#DC2626" stroke="#FFFFFF" strokeWidth="2" />
                      <text y="3" fill="#FFFFFF" fontSize="11" fontWeight="900" textAnchor="middle">
                        避難口（生徒玄関）
                      </text>
                    </g>
                  </>
                )}

                {selectedFloor === 2 && (
                  <>
                    <polyline points="235,166 278,166 278,186" fill="none" stroke="#EF4444" strokeWidth="4" strokeDasharray="8 6" markerEnd="url(#evac-arrow)" />
                    <polyline points="505,166 320,166 286,190" fill="none" stroke="#EF4444" strokeWidth="4" strokeDasharray="8 6" markerEnd="url(#evac-arrow)" />
                    <polyline points="505,400 320,400 320,178" fill="none" stroke="#EF4444" strokeWidth="4" strokeDasharray="8 6" markerEnd="url(#evac-arrow)" />
                    <polyline points="805,166 760,166 760,186" fill="none" stroke="#EF4444" strokeWidth="4" strokeDasharray="8 6" markerEnd="url(#evac-arrow)" />
                    <polyline points="535,166 720,166 752,190" fill="none" stroke="#EF4444" strokeWidth="4" strokeDasharray="8 6" markerEnd="url(#evac-arrow)" />
                    <polyline points="535,400 720,400 720,178" fill="none" stroke="#EF4444" strokeWidth="4" strokeDasharray="8 6" markerEnd="url(#evac-arrow)" />
                    <g transform="translate(278, 224)">
                      <rect x="-38" y="-11" width="76" height="20" rx="6" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.5" />
                      <text y="3" fill="#FFFFFF" fontSize="10" fontWeight="900" textAnchor="middle">⬇ 避難階段</text>
                    </g>
                    <g transform="translate(760, 224)">
                      <rect x="-38" y="-11" width="76" height="20" rx="6" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.5" />
                      <text y="3" fill="#FFFFFF" fontSize="10" fontWeight="900" textAnchor="middle">⬇ 避難階段</text>
                    </g>
                  </>
                )}

                {selectedFloor === 3 && (
                  <>
                    <polyline points="235,166 268,166 268,186" fill="none" stroke="#EF4444" strokeWidth="4" strokeDasharray="8 6" markerEnd="url(#evac-arrow)" />
                    <polyline points="505,166 311,166 276,190" fill="none" stroke="#EF4444" strokeWidth="4" strokeDasharray="8 6" markerEnd="url(#evac-arrow)" />
                    <polyline points="505,431 311,431 311,310 311,178" fill="none" stroke="#EF4444" strokeWidth="4" strokeDasharray="8 6" markerEnd="url(#evac-arrow)" />
                    <polyline points="805,166 770,166 770,186" fill="none" stroke="#EF4444" strokeWidth="4" strokeDasharray="8 6" markerEnd="url(#evac-arrow)" />
                    <polyline points="535,166 729,166 762,190" fill="none" stroke="#EF4444" strokeWidth="4" strokeDasharray="8 6" markerEnd="url(#evac-arrow)" />
                    <polyline points="535,431 729,431 729,310 729,178" fill="none" stroke="#EF4444" strokeWidth="4" strokeDasharray="8 6" markerEnd="url(#evac-arrow)" />
                    <g transform="translate(268, 224)">
                      <rect x="-38" y="-11" width="76" height="20" rx="6" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.5" />
                      <text y="3" fill="#FFFFFF" fontSize="10" fontWeight="900" textAnchor="middle">⬇ 避難階段</text>
                    </g>
                    <g transform="translate(770, 224)">
                      <rect x="-38" y="-11" width="76" height="20" rx="6" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.5" />
                      <text y="3" fill="#FFFFFF" fontSize="10" fontWeight="900" textAnchor="middle">⬇ 避難階段</text>
                    </g>
                  </>
                )}

                {(selectedFloor === 4 || selectedFloor === 5) && (
                  <>
                    <polyline points="235,168 278,168 278,189" fill="none" stroke="#EF4444" strokeWidth="4" strokeDasharray="8 6" markerEnd="url(#evac-arrow)" />
                    <polyline points="505,168 278,168 278,189" fill="none" stroke="#EF4444" strokeWidth="4" strokeDasharray="8 6" markerEnd="url(#evac-arrow)" />
                    <polyline points="805,168 762,168 762,189" fill="none" stroke="#EF4444" strokeWidth="4" strokeDasharray="8 6" markerEnd="url(#evac-arrow)" />
                    <polyline points="535,168 762,168 762,189" fill="none" stroke="#EF4444" strokeWidth="4" strokeDasharray="8 6" markerEnd="url(#evac-arrow)" />
                    <g transform="translate(278, 226)">
                      <rect x="-38" y="-11" width="76" height="20" rx="6" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.5" />
                      <text y="3" fill="#FFFFFF" fontSize="10" fontWeight="900" textAnchor="middle">⬇ 避難階段</text>
                    </g>
                    <g transform="translate(762, 226)">
                      <rect x="-38" y="-11" width="76" height="20" rx="6" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.5" />
                      <text y="3" fill="#FFFFFF" fontSize="10" fontWeight="900" textAnchor="middle">⬇ 避難階段</text>
                    </g>
                  </>
                )}
              </g>
            )}

            {/* 経路案内ルート線の描画 */}
            {activeRoute && (activeRoute.pointsByFloor[selectedFloor]?.length ?? 0) >= 2 && (
              <g className="pointer-events-none">
                <polyline
                  points={activeRoute.pointsByFloor[selectedFloor]
                    .map((p) => `${p.x},${p.y}`)
                    .join(' ')}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.9"
                />
                <polyline
                  points={activeRoute.pointsByFloor[selectedFloor]
                    .map((p) => `${p.x},${p.y}`)
                    .join(' ')}
                  fill="none"
                  stroke="#F97316"
                  strokeWidth="5"
                  strokeDasharray="10 7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            )}

            {/* 出発地（S）・目的地（G）マーカー */}
            {routeStart && routeStart.floor === selectedFloor && (
              <g transform={`translate(${routeStart.svgX}, ${routeStart.svgY})`} className="pointer-events-none">
                <circle r="13" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2.5" />
                <text y="4" fill="#FFFFFF" fontSize="11" fontWeight="900" textAnchor="middle">S</text>
              </g>
            )}
            {routeGoal && routeGoal.floor === selectedFloor && (
              <g transform={`translate(${routeGoal.svgX}, ${routeGoal.svgY})`} className="pointer-events-none">
                <circle r="13" fill="#EA580C" stroke="#FFFFFF" strokeWidth="2.5" />
                <text y="4" fill="#FFFFFF" fontSize="11" fontWeight="900" textAnchor="middle">G</text>
              </g>
            )}

            {/* ブースピン描画 */}
            {visibleBooths.map((booth) => {
              if (!booth.mapCoordinates) return null;
              const svgX = 70 + (booth.mapCoordinates.x / 100) * 900;
              const svgY = 50 + (booth.mapCoordinates.y / 100) * 560;
              const isSelected = selectedBoothId === booth.id;
              const genreMeta = getBoothGenreMeta(booth.category);
              const hideCongestion = isCongestionHidden({
                category: genreMeta.label as Booth['category']
              });

              let pinColor = '#10B981';
              let pinStroke = '#065F46';
              let isBusy = false;

              if (hideCongestion) {
                pinColor = '#0891B2';
                pinStroke = '#155E75';
                isBusy = false;
              } else {
                const crowd = String(booth.congestion || '').trim();
                if (/完売|終了|休止|closed|ended|sold/i.test(crowd)) {
                  pinColor = '#64748B';
                  pinStroke = '#334155';
                } else if (/大行列|満員|非常に混雑|激混み|very|full|jam/i.test(crowd)) {
                  pinColor = '#DC2626';
                  pinStroke = '#7F1D1D';
                  isBusy = true;
                } else if (/混雑|混み|high|crowded|red/i.test(crowd)) {
                  pinColor = '#EF4444';
                  pinStroke = '#991B1B';
                  isBusy = true;
                } else if (/やや|少し|普通|並|medium|moderate|yellow/i.test(crowd)) {
                  pinColor = '#F59E0B';
                  pinStroke = '#92400E';
                }
              }

              return (
                <g
                  key={booth.id}
                  transform={`translate(${svgX}, ${svgY}) scale(${isSelected ? 1.25 : 1})`}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (didDragRef.current) {
                      didDragRef.current = false;
                      return;
                    }
                    setSelectedRoom(null);
                    onSelectBooth(booth.id);
                  }}
                  className="cursor-pointer transition-transform duration-150"
                >
                  {isBusy && (
                    <circle
                      cx="0"
                      cy="-24"
                      r="18"
                      fill={pinColor}
                      opacity="0.32"
                      className="animate-ping"
                      style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                    />
                  )}

                  <path
                    d="M 0 0 C -10 -10 -15 -18 -15 -26 A 15 15 0 1 1 15 -26 C 15 -18 10 -10 0 0 Z"
                    fill={pinColor}
                    stroke={isSelected ? '#FFFFFF' : pinStroke}
                    strokeWidth={isSelected ? '2.8' : '1.8'}
                  />
                  <circle cx="0" cy="-26" r="11" fill="#FFFFFF" />
                  <text
                    x="0"
                    y={showEmoji ? '-21' : '-22'}
                    fill="#0F172A"
                    fontSize={showEmoji ? '13.5' : '11'}
                    fontWeight="900"
                    textAnchor="middle"
                    style={{ userSelect: 'none' }}
                  >
                    {showEmoji ? genreMeta.emoji : genreMeta.shortLabel}
                  </text>

                  {isSelected && (
                    <g transform="translate(0, -48)">
                      <rect
                        x="-70"
                        y="-16"
                        width="140"
                        height="20"
                        rx="6"
                        fill="#0F172A"
                      />
                      <text
                        x="0"
                        y="-3"
                        fill="#FFFFFF"
                        fontSize="10"
                        fontWeight="800"
                        textAnchor="middle"
                      >
                        {`${decorEmoji(genreMeta.emoji, showEmoji)}${
                          booth.name.length > 9 ? `${booth.name.slice(0, 9)}…` : booth.name
                        }`}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* 未選択時のみ下部に控えめなガイドチップを表示 */}
        {!currentBooth && !selectedRoom && (
          <div className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-full text-[11px] font-bold text-white pointer-events-none shadow-md">
            ピンをタップして詳細・経路を表示
          </div>
        )}
      </div>

      {/* 4. BOTTOM SHEET: 部屋タップ時のコンパクトシート */}
      {selectedRoom && !currentBooth && (
        <div className="absolute inset-x-3 bottom-3 z-40 max-w-xl mx-auto bg-white/95 backdrop-blur-lg rounded-2xl p-4 shadow-2xl animate-in slide-in-from-bottom-4 duration-200">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2 min-w-0">
              <span className="px-2.5 py-0.5 rounded-md bg-theme-soft text-theme text-xs font-black shrink-0">
                {selectedRoom.floor}F
              </span>
              <span className="font-black text-sm sm:text-base text-slate-900 truncate">
                {selectedRoom.label}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSelectedRoom(null)}
              className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 shrink-0 cursor-pointer"
              aria-label="閉じる"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setRouteStart({
                  label: selectedRoom.label,
                  floor: selectedRoom.floor,
                  svgX: selectedRoom.svgX,
                  svgY: selectedRoom.svgY
                });
                setSelectedRoom(null);
              }}
              className="py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-black transition-all active:scale-95 cursor-pointer"
            >
              {decorEmoji('🚩', showEmoji)}ここから出発
            </button>
            <button
              type="button"
              onClick={() => {
                setRouteGoal({
                  label: selectedRoom.label,
                  floor: selectedRoom.floor,
                  svgX: selectedRoom.svgX,
                  svgY: selectedRoom.svgY
                });
                setSelectedRoom(null);
              }}
              className="py-2.5 px-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-black transition-all active:scale-95 cursor-pointer"
            >
              {decorEmoji('📍', showEmoji)}ここに行く
            </button>
          </div>
        </div>
      )}

      {/* 5. BOTTOM SHEET: ブースタップ時のスライドアップシート */}
      {currentBooth && (() => {
        const selectedGenreMeta = getBoothGenreMeta(currentBooth.category);
        const hideCongestion = isCongestionHidden({
          category: selectedGenreMeta.label as Booth['category']
        });
        const orgLabel = (currentBooth.organization || '').trim();
        return (
          <div
            id="map-selected-booth-card"
            className="absolute inset-x-2.5 sm:inset-x-4 bottom-2.5 sm:bottom-4 z-40 max-w-2xl mx-auto bg-white/98 backdrop-blur-xl rounded-3xl p-4 sm:p-5 shadow-[0_-8px_30px_rgba(15,23,42,0.22)] space-y-3 max-h-[52dvh] overflow-y-auto animate-in slide-in-from-bottom-4 duration-200"
          >
            {/* ハンドル＆ヘッダー */}
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className={`text-[11px] font-black px-2.5 py-0.5 rounded-md ${selectedGenreMeta.badgeClass}`}>
                    {decorEmoji(selectedGenreMeta.emoji, showEmoji)}
                    {selectedGenreMeta.label}
                  </span>
                  {orgLabel && (
                    <span className="text-[11px] font-bold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-md">
                      {orgLabel}
                    </span>
                  )}
                  <span className="text-[11px] px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 font-bold">
                    {decorEmoji('📍', showEmoji)}
                    {currentBooth.locationName}
                  </span>
                  {currentBooth.hasStamp && (
                    <span className="text-[11px] px-2.5 py-0.5 rounded-md bg-theme text-white font-bold flex items-center gap-0.5">
                      <Sparkles className="w-3 h-3 text-amber-200" />
                      スタンプ
                    </span>
                  )}
                </div>
                <h3
                  onClick={() => onSelectBoothForDetail?.(currentBooth)}
                  className="text-base sm:text-lg font-black text-slate-900 hover:text-theme transition-colors cursor-pointer truncate"
                >
                  {currentBooth.name}
                </h3>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  id="toggle-fav-btn"
                  onClick={() => onToggleFavorite(currentBooth.id)}
                  className={`p-2 rounded-xl transition-all cursor-pointer ${
                    favorites.includes(currentBooth.id)
                      ? 'bg-rose-50 text-rose-600'
                      : 'bg-slate-100 hover:bg-slate-200/70 text-slate-400 hover:text-slate-700'
                  }`}
                  title="お気に入り"
                >
                  <Heart className={`w-4 h-4 ${favorites.includes(currentBooth.id) ? 'fill-rose-500 text-rose-500' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={() => onSelectBooth(null)}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors cursor-pointer"
                  aria-label="閉じる"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* 混雑状況＆ひとことメモ（施設は混雑状況・更新時刻を自動で非表示） */}
            {(!hideCongestion || currentBooth.statusMessage) && (
              <div className="p-2.5 bg-slate-50 rounded-2xl flex flex-wrap items-center justify-between gap-2 text-xs">
                {!hideCongestion && (
                  <div className="flex items-center gap-2">
                    <CongestionBadge
                      level={currentBooth.congestion}
                      waitTimeMinutes={currentBooth.waitTimeMinutes}
                      size="sm"
                    />
                    <span className="text-[11px] text-slate-400">
                      ({formatLastUpdated(currentBooth.lastUpdated)})
                    </span>
                  </div>
                )}
                {currentBooth.statusMessage && (
                  <div className="font-bold text-slate-800 bg-white px-2.5 py-1 rounded-lg text-[11px] flex items-center gap-1.5 shadow-2xs">
                    {showEmoji ? (
                      <span>📢</span>
                    ) : (
                      <Megaphone className="w-3 h-3 text-theme shrink-0" />
                    )}
                    <span>{currentBooth.statusMessage}</span>
                  </div>
                )}
              </div>
            )}

            {/* アクションボタン行 */}
            <div className="grid grid-cols-2 sm:flex items-center gap-2 pt-1">
              {currentBooth.mapCoordinates && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      const svgX = 70 + (currentBooth.mapCoordinates!.x / 100) * 900;
                      const svgY = 50 + (currentBooth.mapCoordinates!.y / 100) * 560;
                      setRouteStart({
                        label: `${currentBooth.name} (${currentBooth.locationName})`,
                        floor: currentBooth.floor || selectedFloor,
                        svgX,
                        svgY
                      });
                      onSelectBooth(null);
                    }}
                    className="py-2.5 px-3 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-black transition-all active:scale-95 cursor-pointer"
                  >
                    {decorEmoji('🚩', showEmoji)}ここから出発
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const svgX = 70 + (currentBooth.mapCoordinates!.x / 100) * 900;
                      const svgY = 50 + (currentBooth.mapCoordinates!.y / 100) * 560;
                      setRouteGoal({
                        label: `${currentBooth.name} (${currentBooth.locationName})`,
                        floor: currentBooth.floor || selectedFloor,
                        svgX,
                        svgY
                      });
                      onSelectBooth(null);
                    }}
                    className="py-2.5 px-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-black transition-all active:scale-95 cursor-pointer"
                  >
                    {decorEmoji('📍', showEmoji)}ここに行く
                  </button>
                </>
              )}

              {onSelectBoothForDetail && (
                <button
                  type="button"
                  id="open-detail-from-map-btn"
                  onClick={() => {
                    onSelectBoothForDetail(currentBooth);
                  }}
                  className="col-span-2 sm:flex-1 py-2.5 px-3.5 bg-theme hover:bg-theme-dark text-white rounded-xl text-xs font-black flex items-center justify-center gap-1.5 shadow-xs active:scale-95 cursor-pointer"
                >
                  <Info className="w-3.5 h-3.5" />
                  <span>{hideCongestion ? '詳細・案内を見る' : '詳細・メニューを見る'}</span>
                </button>
              )}

              {canEditCurrentBooth && (
                <button
                  type="button"
                  id="open-manager-from-map-btn"
                  onClick={() => onOpenBoothManager?.(currentBooth.id)}
                  className="col-span-2 sm:w-auto py-2.5 px-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1 active:scale-95 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{hideCongestion ? '編集' : '更新'}</span>
                </button>
              )}
            </div>
          </div>
        );
      })()}
    </div>
  );
};
