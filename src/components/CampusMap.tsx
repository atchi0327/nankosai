import React, { useState, useRef, useEffect } from 'react';
import { CampusFloorBlueprint, SelectedMapRoom } from './CampusFloorBlueprint';
import { Booth, Building, FacilityMarker, FestivalSettings } from '../types';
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
import { soundManager } from '../utils/soundEffects';
import { computeCampusRoute } from '../utils/campusRouting';
import { decorEmoji } from '../utils/themeColors';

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
  '脱出ゲーム': { label: '脱出ゲーム', emoji: '🧪', shortLabel: '謎', badgeClass: 'bg-cyan-50 text-cyan-900' }
};

const getBoothGenreMeta = (category?: string) => {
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
  onSelectBooth: (boothId: string | null) => void;
  onSelectBoothForDetail?: (booth: Booth) => void;
  onOpenBoothManager: (boothId: string) => void;
  onCollectStamp?: (boothId: string) => void;
  favorites: string[];
  onToggleFavorite: (boothId: string) => void;
  themeColor?: string;
  settings?: FestivalSettings;
}

export const CampusMap: React.FC<CampusMapProps> = ({
  booths,
  selectedBoothId,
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

  const [isInteracting, setIsInteracting] = useState<boolean>(false);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const pointerDownPosRef = useRef<{ x: number; y: number } | null>(null);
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

  const applyTransformToDom = (next: { x: number; y: number; scale: number }) => {
    transformRef.current = next;
    if (transformLayerRef.current) {
      transformLayerRef.current.style.transform = `translate(${next.x}px, ${next.y}px) scale(${next.scale})`;
    }
  };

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
