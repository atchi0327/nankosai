import React, { useState, useRef, useEffect } from 'react';
import { CampusFloorBlueprint, SelectedMapRoom } from './CampusFloorBlueprint';
import { Booth, Building, FacilityMarker } from '../types';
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
  HelpCircle
} from 'lucide-react';
import { soundManager } from '../utils/soundEffects';

interface GraphNode {
  id: string;
  floor: number;
  svgX: number;
  svgY: number;
  isOutdoor?: boolean;
  stairName?: string;
}

interface GraphEdge {
  from: string;
  to: string;
  cost: number;
}

const ROUTING_NODES: GraphNode[] = [
  // 1F 屋外（ドーム下・体育館側）
  { id: '1f-outdoor-gym', floor: 1, svgX: 195, svgY: 360, isOutdoor: true },
  { id: '1f-outdoor-dome', floor: 1, svgX: 530, svgY: 275, isOutdoor: true },

  // 1F 生徒玄関（唯一の屋内・屋外接続ゲート）
  { id: '1f-entrance', floor: 1, svgX: 530, svgY: 214 },

  // 1F 校舎内廊下
  { id: '1f-west-corr', floor: 1, svgX: 318, svgY: 166 },
  { id: '1f-west-stair', floor: 1, svgX: 278, svgY: 195, stairName: '西階段' },
  { id: '1f-center', floor: 1, svgX: 530, svgY: 166 },
  { id: '1f-east-corr', floor: 1, svgX: 743, svgY: 166 },
  { id: '1f-east-stair', floor: 1, svgX: 782, svgY: 195, stairName: '東階段' },
  { id: '1f-west-south', floor: 1, svgX: 318, svgY: 410 },
  { id: '1f-east-south', floor: 1, svgX: 743, svgY: 410 },
  { id: '1f-east-bottom', floor: 1, svgX: 743, svgY: 528 },
  { id: '1f-gym-corr', floor: 1, svgX: 167, svgY: 166 },

  // 2F 廊下・階段
  { id: '2f-west-end', floor: 2, svgX: 235, svgY: 166 },
  { id: '2f-west-corr', floor: 2, svgX: 320, svgY: 166 },
  { id: '2f-west-stair', floor: 2, svgX: 278, svgY: 195, stairName: '西階段' },
  { id: '2f-center', floor: 2, svgX: 520, svgY: 166 },
  { id: '2f-east-corr', floor: 2, svgX: 720, svgY: 166 },
  { id: '2f-east-stair', floor: 2, svgX: 760, svgY: 195, stairName: '東階段' },
  { id: '2f-east-end', floor: 2, svgX: 805, svgY: 166 },
  { id: '2f-west-south', floor: 2, svgX: 320, svgY: 400 },
  { id: '2f-center-mid', floor: 2, svgX: 520, svgY: 400 },
  { id: '2f-east-south', floor: 2, svgX: 720, svgY: 400 },

  // 3F 廊下・階段
  { id: '3f-west-end', floor: 3, svgX: 235, svgY: 166 },
  { id: '3f-west-corr', floor: 3, svgX: 311, svgY: 166 },
  { id: '3f-west-stair', floor: 3, svgX: 268, svgY: 195, stairName: '西階段' },
  { id: '3f-center-top', floor: 3, svgX: 520, svgY: 166 },
  { id: '3f-east-corr', floor: 3, svgX: 729, svgY: 166 },
  { id: '3f-east-stair', floor: 3, svgX: 770, svgY: 195, stairName: '東階段' },
  { id: '3f-east-end', floor: 3, svgX: 805, svgY: 166 },
  { id: '3f-west-mid', floor: 3, svgX: 311, svgY: 310 },
  { id: '3f-east-mid', floor: 3, svgX: 729, svgY: 310 },
  { id: '3f-west-low', floor: 3, svgX: 311, svgY: 431 },
  { id: '3f-center-low', floor: 3, svgX: 520, svgY: 431 },
  { id: '3f-east-low', floor: 3, svgX: 729, svgY: 431 },

  // 4F 廊下・階段
  { id: '4f-west-end', floor: 4, svgX: 235, svgY: 168 },
  { id: '4f-west-corr', floor: 4, svgX: 278, svgY: 168 },
  { id: '4f-west-stair', floor: 4, svgX: 278, svgY: 198, stairName: '西階段' },
  { id: '4f-center', floor: 4, svgX: 520, svgY: 168 },
  { id: '4f-east-corr', floor: 4, svgX: 762, svgY: 168 },
  { id: '4f-east-stair', floor: 4, svgX: 762, svgY: 198, stairName: '東階段' },
  { id: '4f-east-end', floor: 4, svgX: 805, svgY: 168 },

  // 5F 廊下・階段
  { id: '5f-west-end', floor: 5, svgX: 235, svgY: 168 },
  { id: '5f-west-corr', floor: 5, svgX: 278, svgY: 168 },
  { id: '5f-west-stair', floor: 5, svgX: 278, svgY: 198, stairName: '西階段' },
  { id: '5f-center', floor: 5, svgX: 520, svgY: 168 },
  { id: '5f-east-corr', floor: 5, svgX: 762, svgY: 168 },
  { id: '5f-east-stair', floor: 5, svgX: 762, svgY: 198, stairName: '東階段' },
  { id: '5f-east-end', floor: 5, svgX: 805, svgY: 168 }
];

const ROUTING_EDGES: GraphEdge[] = [
  { from: '1f-outdoor-gym', to: '1f-outdoor-dome', cost: 280 },
  { from: '1f-outdoor-dome', to: '1f-entrance', cost: 60 },
  { from: '1f-entrance', to: '1f-center', cost: 45 },

  { from: '1f-west-corr', to: '1f-center', cost: 210 },
  { from: '1f-center', to: '1f-east-corr', cost: 210 },
  { from: '1f-west-corr', to: '1f-west-stair', cost: 35 },
  { from: '1f-west-corr', to: '1f-west-south', cost: 220 },
  { from: '1f-east-corr', to: '1f-east-stair', cost: 35 },
  { from: '1f-east-corr', to: '1f-east-south', cost: 220 },
  { from: '1f-east-south', to: '1f-east-bottom', cost: 135 },
  { from: '1f-gym-corr', to: '1f-west-corr', cost: 150 },

  { from: '2f-west-end', to: '2f-west-corr', cost: 70 },
  { from: '2f-west-corr', to: '2f-center', cost: 200 },
  { from: '2f-center', to: '2f-east-corr', cost: 200 },
  { from: '2f-east-corr', to: '2f-east-end', cost: 70 },
  { from: '2f-west-corr', to: '2f-west-stair', cost: 35 },
  { from: '2f-west-corr', to: '2f-west-south', cost: 220 },
  { from: '2f-east-corr', to: '2f-east-stair', cost: 35 },
  { from: '2f-east-corr', to: '2f-east-south', cost: 220 },
  { from: '2f-west-south', to: '2f-center-mid', cost: 200 },
  { from: '2f-center-mid', to: '2f-east-south', cost: 200 },

  { from: '3f-west-end', to: '3f-west-corr', cost: 75 },
  { from: '3f-west-corr', to: '3f-center-top', cost: 210 },
  { from: '3f-center-top', to: '3f-east-corr', cost: 210 },
  { from: '3f-east-corr', to: '3f-east-end', cost: 75 },
  { from: '3f-west-corr', to: '3f-west-stair', cost: 35 },
  { from: '3f-west-corr', to: '3f-west-mid', cost: 140 },
  { from: '3f-west-mid', to: '3f-west-low', cost: 130 },
  { from: '3f-east-corr', to: '3f-east-stair', cost: 35 },
  { from: '3f-east-corr', to: '3f-east-mid', cost: 140 },
  { from: '3f-east-mid', to: '3f-east-low', cost: 130 },
  { from: '3f-west-low', to: '3f-center-low', cost: 210 },
  { from: '3f-center-low', to: '3f-east-low', cost: 210 },

  { from: '4f-west-end', to: '4f-west-corr', cost: 75 },
  { from: '4f-west-corr', to: '4f-center', cost: 210 },
  { from: '4f-center', to: '4f-east-corr', cost: 210 },
  { from: '4f-east-corr', to: '4f-east-end', cost: 75 },
  { from: '4f-west-corr', to: '4f-west-stair', cost: 35 },
  { from: '4f-east-corr', to: '4f-east-stair', cost: 35 },

  { from: '5f-west-end', to: '5f-west-corr', cost: 75 },
  { from: '5f-west-corr', to: '5f-center', cost: 210 },
  { from: '5f-center', to: '5f-east-corr', cost: 210 },
  { from: '5f-east-corr', to: '5f-east-end', cost: 75 },
  { from: '5f-west-corr', to: '5f-west-stair', cost: 35 },
  { from: '5f-east-corr', to: '5f-east-stair', cost: 35 },

  { from: '1f-west-stair', to: '2f-west-stair', cost: 180 },
  { from: '2f-west-stair', to: '3f-west-stair', cost: 180 },
  { from: '3f-west-stair', to: '4f-west-stair', cost: 180 },
  { from: '4f-west-stair', to: '5f-west-stair', cost: 180 },
  { from: '1f-east-stair', to: '2f-east-stair', cost: 180 },
  { from: '2f-east-stair', to: '3f-east-stair', cost: 180 },
  { from: '3f-east-stair', to: '4f-east-stair', cost: 180 },
  { from: '4f-east-stair', to: '5f-east-stair', cost: 180 }
];

const computeCampusRoute = (
  start: { label: string; floor: number; svgX: number; svgY: number },
  goal: { label: string; floor: number; svgX: number; svgY: number }
) => {
  const isOutdoorPoint = (floor: number, x: number, y: number) =>
    floor === 1 && x > 420 && x < 640 && y > 255;

  const nearestNode = (floor: number, x: number, y: number) => {
    const outdoor = isOutdoorPoint(floor, x, y);
    const candidates = ROUTING_NODES.filter(
      (n) => n.floor === floor && Boolean(n.isOutdoor) === outdoor
    );
    let best = candidates[0];
    let bestD = Infinity;
    for (const c of candidates) {
      const d = Math.hypot(c.svgX - x, c.svgY - y);
      if (d < bestD) {
        bestD = d;
        best = c;
      }
    }
    return best ? best.id : `${floor}f-center`;
  };

  const startId = nearestNode(start.floor, start.svgX, start.svgY);
  const goalId = nearestNode(goal.floor, goal.svgX, goal.svgY);

  const dist: Record<string, number> = {};
  const prev: Record<string, string | null> = {};
  const unvisited = new Set(ROUTING_NODES.map((n) => n.id));
  for (const n of ROUTING_NODES) {
    dist[n.id] = Infinity;
    prev[n.id] = null;
  }
  dist[startId] = 0;

  while (unvisited.size > 0) {
    let curr: string | null = null;
    let minVal = Infinity;
    for (const id of unvisited) {
      if (dist[id] < minVal) {
        minVal = dist[id];
        curr = id;
      }
    }
    if (!curr || curr === goalId) break;
    unvisited.delete(curr);

    for (const edge of ROUTING_EDGES) {
      const next = edge.from === curr ? edge.to : edge.to === curr ? edge.from : null;
      if (!next || !unvisited.has(next)) continue;
      const alt = dist[curr] + edge.cost;
      if (alt < dist[next]) {
        dist[next] = alt;
        prev[next] = curr;
      }
    }
  }

  const pathNodes: GraphNode[] = [];
  let trace: string | null = goalId;
  while (trace) {
    const node = ROUTING_NODES.find((n) => n.id === trace);
    if (node) pathNodes.unshift(node);
    trace = prev[trace];
  }

  const pointsByFloor: Record<number, { x: number; y: number }[]> = {};
  for (const node of pathNodes) {
    if (!pointsByFloor[node.floor]) pointsByFloor[node.floor] = [];
    pointsByFloor[node.floor].push({ x: node.svgX, y: node.svgY });
  }

  if (!pointsByFloor[start.floor]) pointsByFloor[start.floor] = [];
  pointsByFloor[start.floor].unshift({ x: start.svgX, y: start.svgY });

  if (!pointsByFloor[goal.floor]) pointsByFloor[goal.floor] = [];
  pointsByFloor[goal.floor].push({ x: goal.svgX, y: goal.svgY });

  const passesEntrance = pathNodes.some((n) => n.id === '1f-entrance');
  let stairUsed: string | null = null;
  for (let i = 0; i < pathNodes.length - 1; i++) {
    if (pathNodes[i].floor !== pathNodes[i + 1].floor) {
      stairUsed = pathNodes[i].stairName || '階段';
      break;
    }
  }

  const steps: string[] = [];
  if (passesEntrance && isOutdoorPoint(start.floor, start.svgX, start.svgY)) {
    steps.push('① ドーム下前の「生徒玄関」から校舎内へ入ります');
  } else if (passesEntrance && isOutdoorPoint(goal.floor, goal.svgX, goal.svgY)) {
    steps.push('① 1F「生徒玄関」から屋外エリアへ出ます');
  }

  if (start.floor === goal.floor) {
    steps.push(`${steps.length > 0 ? '② ' : ''}${start.floor}Fの通路を通って「${goal.label}」へ進みます`);
  } else {
    const dir = goal.floor > start.floor ? '上がる' : '下りる';
    const stepNum1 = steps.length > 0 ? '② ' : '① ';
    const stepNum2 = steps.length > 0 ? '③ ' : '② ';
    steps.push(`${stepNum1}${start.floor}Fの${stairUsed}から${goal.floor}Fへ${dir}`);
    steps.push(`${stepNum2}${goal.floor}Fの廊下を通って「${goal.label}」へ`);
  }

  return { pointsByFloor, steps, fromFloor: start.floor, toFloor: goal.floor, stairUsed };
};

const GENRE_META_MAP: Record<string, { label: string; emoji: string; badgeClass: string }> = {
  '屋台': { label: '屋台', emoji: '🍳', badgeClass: 'bg-white text-slate-800 border-slate-300' },
  'クラブ': { label: 'クラブ', emoji: '🎺', badgeClass: 'bg-sky-50 text-sky-900 border-sky-300' },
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
    label: category || '企画・展示',
    emoji: '🎪',
    badgeClass: 'bg-white text-slate-800 border-slate-300'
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
}

export const CampusMap: React.FC<CampusMapProps> = ({
  booths,
  selectedBoothId,
  onSelectBooth,
  onSelectBoothForDetail,
  onOpenBoothManager,
  favorites,
  onToggleFavorite
}) => {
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
    pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
    dragStartRef.current = {
      x: e.clientX - transformRef.current.x,
      y: e.clientY - transformRef.current.y
    };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isInteracting || pinchStartRef.current) return;
    applyTransformToDom({
      x: e.clientX - dragStartRef.current.x,
      y: e.clientY - dragStartRef.current.y,
      scale: transformRef.current.scale
    });
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (!isInteracting) return;
    setIsInteracting(false);
    setTransform({ ...transformRef.current });

    if (pointerDownPosRef.current) {
      const moved = Math.hypot(
        e.clientX - pointerDownPosRef.current.x,
        e.clientY - pointerDownPosRef.current.y
      );
      if (moved < 6) {
        onSelectBooth(null);
        setSelectedRoom(null);
      }
      pointerDownPosRef.current = null;
    }
  };

  // Touch Handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    setIsInteracting(true);
    if (e.touches.length === 1) {
      pinchStartRef.current = null;
      pointerDownPosRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY
      };
      dragStartRef.current = {
        x: e.touches[0].clientX - transformRef.current.x,
        y: e.touches[0].clientY - transformRef.current.y
      };
    } else if (e.touches.length === 2 && containerRef.current) {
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

      if (pointerDownPosRef.current && e.changedTouches.length > 0) {
        const t = e.changedTouches[0];
        const moved = Math.hypot(
          t.clientX - pointerDownPosRef.current.x,
          t.clientY - pointerDownPosRef.current.y
        );
        if (moved < 8) {
          onSelectBooth(null);
          setSelectedRoom(null);
        }
      }
      pointerDownPosRef.current = null;
    } else if (e.touches.length === 1) {
      pinchStartRef.current = null;
      pointerDownPosRef.current = null;
      dragStartRef.current = {
        x: e.touches[0].clientX - transformRef.current.x,
        y: e.touches[0].clientY - transformRef.current.y
      };
    }
  };

  const visibleBooths = booths.filter((booth) => {
    if (!booth.mapCoordinates) return false;
    if (selectedView === 'gym') {
      return booth.buildingId === 'gym' || booth.locationName.includes('体育館');
    }
    return (booth.floor || 1) === selectedFloor;
  });

  return (
    <div
      id="campus-map-container"
      className="relative w-full h-full bg-[#0F2027] overflow-hidden select-none"
    >
      {/* 1. TOP-LEFT FLOATING CONTROLS: フロア切替 (1F〜5F) & 設備・避難経路トグル */}
      <div className="absolute top-3 left-3 z-30 flex flex-col items-start gap-2 max-w-[calc(100%-4.5rem)]">
        {/* フロア切替ピルバー */}
        <div className="flex items-center gap-1 bg-white/95 backdrop-blur-md p-1 rounded-2xl shadow-lg border border-slate-200/80">
          {[1, 2, 3, 4, 5].map((floor) => {
            const isCurrent = selectedView === 'building-1' && selectedFloor === floor;
            return (
              <button
                key={floor}
                id={`floor-btn-${floor}`}
                onClick={() => {
                  soundManager.playPop();
                  setSelectedView('building-1');
                  setSelectedFloor(floor);
                }}
                className={`px-3 sm:px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer ${
                  isCurrent
                    ? 'bg-[#FF6B6B] text-white shadow-xs'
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
            onClick={() => {
              soundManager.playPop();
              setShowFacilities((prev) => !prev);
            }}
            className={`px-2.5 py-1.5 rounded-full text-[11px] font-extrabold flex items-center gap-1 shadow-md backdrop-blur-md border transition-all cursor-pointer ${
              showFacilities
                ? 'bg-emerald-600/95 text-white border-emerald-400'
                : 'bg-white/90 text-slate-600 border-slate-200'
            }`}
          >
            <Shield className="w-3 h-3" />
            <span>トイレ・設備</span>
          </button>

          <button
            onClick={() => {
              soundManager.playPop();
              setShowEvacuationRoutes((prev) => !prev);
            }}
            className={`px-2.5 py-1.5 rounded-full text-[11px] font-extrabold flex items-center gap-1 shadow-md backdrop-blur-md border transition-all cursor-pointer ${
              showEvacuationRoutes
                ? 'bg-red-600/95 text-white border-red-400'
                : 'bg-white/90 text-slate-600 border-slate-200'
            }`}
          >
            <Info className="w-3 h-3" />
            <span>避難経路</span>
          </button>
        </div>

        {/* 経路案内アクティブ時のフローティングナビ */}
        {(routeStart || routeGoal) && (
          <div className="w-full max-w-sm bg-white/95 backdrop-blur-md rounded-2xl p-3 border-2 border-orange-400 shadow-xl space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-black text-orange-700">
                <Navigation className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                <span>経路案内</span>
              </div>
              <button
                onClick={() => {
                  setRouteStart(null);
                  setRouteGoal(null);
                }}
                className="text-[11px] font-bold text-slate-500 hover:text-slate-800 px-2 py-0.5 rounded-lg bg-slate-100"
              >
                終了 ×
              </button>
            </div>

            <div className="grid grid-cols-1 gap-1.5 text-[11px]">
              <div className="bg-sky-50 px-2.5 py-1.5 rounded-xl border border-sky-200 flex items-center gap-2">
                <span className="w-4 h-4 rounded-full bg-sky-600 text-white font-black flex items-center justify-center text-[10px] shrink-0">
                  S
                </span>
                <span className="font-bold text-slate-800 truncate">
                  {routeStart ? `${routeStart.label} (${routeStart.floor}F)` : '出発地を選択'}
                </span>
              </div>
              <div className="bg-orange-50 px-2.5 py-1.5 rounded-xl border border-orange-200 flex items-center gap-2">
                <span className="w-4 h-4 rounded-full bg-orange-600 text-white font-black flex items-center justify-center text-[10px] shrink-0">
                  G
                </span>
                <span className="font-bold text-slate-800 truncate">
                  {routeGoal ? `${routeGoal.label} (${routeGoal.floor}F)` : '目的地を選択'}
                </span>
              </div>
            </div>

            {activeRoute && (
              <div className="bg-slate-50 rounded-xl p-2 border border-slate-200 space-y-1">
                {activeRoute.steps.map((step, i) => (
                  <div key={i} className="text-[11px] font-bold text-slate-700 leading-snug">
                    {step}
                  </div>
                ))}
                {activeRoute.fromFloor !== activeRoute.toFloor && (
                  <div className="flex items-center gap-1.5 pt-1">
                    <button
                      onClick={() => setSelectedFloor(activeRoute.fromFloor)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold border ${
                        selectedFloor === activeRoute.fromFloor
                          ? 'bg-sky-600 text-white border-sky-600'
                          : 'bg-white text-sky-700 border-sky-300'
                      }`}
                    >
                      出発階 ({activeRoute.fromFloor}F)
                    </button>
                    <button
                      onClick={() => setSelectedFloor(activeRoute.toFloor)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold border ${
                        selectedFloor === activeRoute.toFloor
                          ? 'bg-orange-600 text-white border-orange-600'
                          : 'bg-white text-orange-700 border-orange-300'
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
      <div className="absolute top-3 right-3 z-30 flex flex-col items-center gap-1.5 bg-slate-900/85 backdrop-blur-md p-1.5 rounded-2xl border border-white/20 shadow-lg text-white">
        <button
          id="map-zoom-in-btn"
          onClick={handleZoomIn}
          className="p-2 hover:bg-white/20 active:bg-white/30 rounded-xl transition-colors"
          title="拡大"
        >
          <ZoomIn className="w-4 h-4 text-[#FFE66D]" />
        </button>
        <button
          id="map-zoom-out-btn"
          onClick={handleZoomOut}
          className="p-2 hover:bg-white/20 active:bg-white/30 rounded-xl transition-colors"
          title="縮小"
        >
          <ZoomOut className="w-4 h-4 text-[#FFE66D]" />
        </button>
        <div className="w-full h-px bg-white/20 my-0.5" />
        <button
          id="map-zoom-reset-btn"
          onClick={handleResetZoom}
          className="p-2 hover:bg-white/20 active:bg-white/30 rounded-xl transition-colors"
          title="位置・倍率をリセット"
        >
          <RotateCcw className="w-4 h-4 text-white" />
        </button>
        <span className="text-[10px] font-mono font-bold text-slate-300 pb-0.5">
          {Math.round(transform.scale * 100)}%
        </span>
        <div className="w-full h-px bg-white/20 my-0.5" />
        <button
          onClick={() => setIsLegendOpen((prev) => !prev)}
          className={`p-2 rounded-xl transition-colors ${
            isLegendOpen ? 'bg-[#FFE66D] text-slate-900' : 'hover:bg-white/20 text-white'
          }`}
          title="ピンの見方・凡例"
        >
          <HelpCircle className="w-4 h-4" />
        </button>
      </div>

      {/* 凡例ポップオーバー（？ボタン押下時のみ表示） */}
      {isLegendOpen && (
        <div className="absolute top-3 right-16 z-30 w-64 bg-white/95 backdrop-blur-md rounded-2xl p-3.5 shadow-2xl border border-slate-200 text-xs space-y-2.5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
            <span className="font-black text-slate-800">マップピンの見方</span>
            <button
              onClick={() => setIsLegendOpen(false)}
              className="p-1 rounded-lg hover:bg-slate-100 text-slate-500"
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
            </div>
          </div>
          <div className="space-y-1 pt-1.5 border-t border-slate-100">
            <div className="text-[11px] font-bold text-slate-500">ジャンルアイコン</div>
            <div className="flex flex-wrap gap-x-2.5 gap-y-1 text-[11px] font-bold text-slate-700">
              <span>🍳屋台</span>
              <span>🎺クラブ</span>
              <span>✨有志</span>
              <span>☕飲食</span>
              <span>🎯縁日</span>
              <span>👻お化け</span>
              <span>🎪企画</span>
              <span>♠️カジノ</span>
              <span>🧪脱出</span>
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
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className={`w-full h-full flex items-center justify-center overflow-hidden touch-none select-none cursor-${
          isInteracting ? 'grabbing' : 'grab'
        }`}
      >
        <div
          ref={transformLayerRef}
          style={{
            transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
            transformOrigin: 'center center',
            transition: isInteracting ? 'none' : 'transform 0.12s ease-out'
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
              stroke="#4ECDC4"
              strokeWidth="4"
            />

            {/* Floor Header */}
            <text x="46" y="64" fill="#0F172A" fontSize="32" fontWeight="900">
              {selectedFloor}F
            </text>
            <text x="102" y="61" fill="#475569" fontSize="13" fontWeight="800">
              北海道札幌南高等学校 校舎案内図（薄黄色＝廊下・連絡通路）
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
                onSelectBooth(null);
                setSelectedRoom(room);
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
                        🚪 避難口（生徒玄関）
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
            {activeRoute && activeRoute.pointsByFloor[selectedFloor]?.length >= 2 && (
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

              const crowd = String(booth.congestion || '').trim();
              let pinColor = '#10B981';
              let pinStroke = '#065F46';
              let isBusy = false;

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

              const genreMeta = getBoothGenreMeta(booth.category);

              return (
                <g
                  key={booth.id}
                  transform={`translate(${svgX}, ${svgY}) scale(${isSelected ? 1.25 : 1})`}
                  onClick={(e) => {
                    e.stopPropagation();
                    soundManager.playPop();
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
                    y="-21"
                    fontSize="13.5"
                    textAnchor="middle"
                    style={{ userSelect: 'none' }}
                  >
                    {genreMeta.emoji}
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
                        stroke="#FFFFFF"
                        strokeWidth="1.5"
                      />
                      <text
                        x="0"
                        y="-3"
                        fill="#FFFFFF"
                        fontSize="10"
                        fontWeight="800"
                        textAnchor="middle"
                      >
                        {`${genreMeta.emoji} ${booth.name.length > 9 ? `${booth.name.slice(0, 9)}…` : booth.name}`}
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
          <div className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/15 text-[11px] font-bold text-white pointer-events-none shadow-md">
            ピンをタップして詳細・経路を表示
          </div>
        )}
      </div>

      {/* 4. BOTTOM SHEET: 部屋タップ時のコンパクトシート */}
      {selectedRoom && !currentBooth && (
        <div className="absolute inset-x-3 bottom-3 z-40 max-w-xl mx-auto bg-white/95 backdrop-blur-lg rounded-2xl p-3.5 border border-slate-200 shadow-2xl animate-in slide-in-from-bottom-4 duration-200">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <span className="px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800 text-xs font-black shrink-0">
                {selectedRoom.floor}F
              </span>
              <span className="font-black text-sm sm:text-base text-slate-900 truncate">
                {selectedRoom.label}
              </span>
            </div>
            <button
              onClick={() => setSelectedRoom(null)}
              className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 shrink-0"
              aria-label="閉じる"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => {
                setRouteStart({
                  label: selectedRoom.label,
                  floor: selectedRoom.floor,
                  svgX: selectedRoom.svgX,
                  svgY: selectedRoom.svgY
                });
                setSelectedRoom(null);
              }}
              className="py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-black transition-all active:scale-95"
            >
              🚩 ここから出発
            </button>
            <button
              onClick={() => {
                setRouteGoal({
                  label: selectedRoom.label,
                  floor: selectedRoom.floor,
                  svgX: selectedRoom.svgX,
                  svgY: selectedRoom.svgY
                });
                setSelectedRoom(null);
              }}
              className="py-2.5 px-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-black transition-all active:scale-95"
            >
              📍 ここに行く
            </button>
          </div>
        </div>
      )}

      {/* 5. BOTTOM SHEET: ブースタップ時のプラチナマップ風スライドアップシート */}
      {currentBooth && (() => {
        const selectedGenreMeta = getBoothGenreMeta(currentBooth.category);
        return (
          <div
            id="map-selected-booth-card"
            className="absolute inset-x-2.5 sm:inset-x-4 bottom-2.5 sm:bottom-4 z-40 max-w-2xl mx-auto bg-white/98 backdrop-blur-xl rounded-3xl p-4 sm:p-5 border border-slate-200/90 shadow-[0_-8px_30px_rgba(15,23,42,0.28)] space-y-3 max-h-[52dvh] overflow-y-auto animate-in slide-in-from-bottom-4 duration-200"
          >
            {/* ハンドル＆ヘッダー */}
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className={`text-[11px] font-black px-2 py-0.5 rounded-full border ${selectedGenreMeta.badgeClass}`}>
                    {selectedGenreMeta.emoji} {selectedGenreMeta.label}
                  </span>
                  <span className="text-[11px] font-bold text-[#8B4513] bg-[#FFE66D] px-2 py-0.5 rounded-full">
                    {currentBooth.organization}
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#E8F8F5] text-[#00796B] font-bold">
                    📍 {currentBooth.locationName}
                  </span>
                  {currentBooth.hasStamp && (
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#FF6B6B] text-white font-bold flex items-center gap-0.5">
                      <Sparkles className="w-3 h-3 text-[#FFE66D]" />
                      スタンプ
                    </span>
                  )}
                </div>
                <h3
                  onClick={() => onSelectBoothForDetail?.(currentBooth)}
                  className="text-base sm:text-lg font-black text-slate-900 hover:text-[#FF6B6B] transition-colors cursor-pointer truncate"
                >
                  {currentBooth.name}
                </h3>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  id="toggle-fav-btn"
                  onClick={() => onToggleFavorite(currentBooth.id)}
                  className={`p-2 rounded-xl border transition-all ${
                    favorites.includes(currentBooth.id)
                      ? 'bg-rose-50 border-rose-300 text-rose-600'
                      : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-slate-700'
                  }`}
                  title="お気に入り"
                >
                  <Heart className={`w-4 h-4 ${favorites.includes(currentBooth.id) ? 'fill-rose-500 text-rose-500' : ''}`} />
                </button>
                <button
                  onClick={() => onSelectBooth(null)}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
                  aria-label="閉じる"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* 混雑状況＆ひとことメモ */}
            <div className="p-2.5 bg-slate-50 rounded-2xl border border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <CongestionBadge
                  level={currentBooth.congestion}
                  waitTimeMinutes={currentBooth.waitTimeMinutes}
                  size="sm"
                />
                <span className="text-[11px] text-slate-400">({currentBooth.lastUpdated})</span>
              </div>
              {currentBooth.statusMessage && (
                <div className="font-bold text-slate-800 bg-white px-2.5 py-1 rounded-lg border border-slate-200 text-[11px]">
                  📢 {currentBooth.statusMessage}
                </div>
              )}
            </div>

            {/* アクションボタン行 */}
            <div className="grid grid-cols-2 sm:flex items-center gap-2 pt-1">
              {currentBooth.mapCoordinates && (
                <>
                  <button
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
                    className="py-2.5 px-3 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-black transition-all active:scale-95"
                  >
                    🚩 ここから出発
                  </button>
                  <button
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
                    className="py-2.5 px-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-black transition-all active:scale-95"
                  >
                    📍 ここに行く
                  </button>
                </>
              )}

              {onSelectBoothForDetail && (
                <button
                  id="open-detail-from-map-btn"
                  onClick={() => {
                    soundManager.playPop();
                    onSelectBoothForDetail(currentBooth);
                  }}
                  className="col-span-2 sm:flex-1 py-2.5 px-3.5 bg-[#FF6B6B] hover:bg-[#ff5252] text-white rounded-xl text-xs font-black flex items-center justify-center gap-1.5 shadow-xs active:scale-95"
                >
                  <Info className="w-3.5 h-3.5" />
                  <span>詳細・メニューを見る</span>
                </button>
              )}

              <button
                id="open-manager-from-map-btn"
                onClick={() => onOpenBoothManager(currentBooth.id)}
                className="col-span-2 sm:w-auto py-2.5 px-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1 active:scale-95"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>更新</span>
              </button>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
