import React, { useState, useRef, useEffect } from 'react';
import { Booth, Building, FacilityMarker } from '../types';
import { CongestionBadge, getCongestionConfig } from './CongestionBadge';
import {
  Building2,
  Navigation,
  Layers,
  Sparkles,
  Info,
  Heart,
  Edit3,
  Shield,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Move,
  Utensils,
  Compass
} from 'lucide-react';
import { soundManager } from '../utils/soundEffects';

interface CampusMapProps {
  booths: Booth[];
  buildings: Building[];
  facilities: FacilityMarker[];
  selectedBoothId: string | null;
  onSelectBooth: (boothId: string | null) => void;
  onOpenBoothManager: (boothId: string) => void;
  onCollectStamp?: (boothId: string) => void;
  favorites: string[];
  onToggleFavorite: (boothId: string) => void;
}

export const CampusMap: React.FC<CampusMapProps> = ({
  booths,
  selectedBoothId,
  onSelectBooth,
  onOpenBoothManager,
  favorites,
  onToggleFavorite
}) => {
  const [selectedView, setSelectedView] = useState<string>('building-1');
  const [selectedFloor, setSelectedFloor] = useState<number>(1);
  const [showFacilities, setShowFacilities] = useState<boolean>(true);
  const [showEvacuationRoutes, setShowEvacuationRoutes] = useState<boolean>(false);

  // Pan, Zoom & Rotation state (synced with refs so wheel/touch math never uses stale closures)
  const [transform, setTransform] = useState<{ x: number; y: number; scale: number; rotation: number }>({
    x: 0,
    y: 0,
    scale: 1,
    rotation: 0
  });
  const transformRef = useRef(transform);
  transformRef.current = transform;

  const [isDragging, setIsDragging] = useState<boolean>(false);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  // Two-finger gesture state
  const gestureRef = useRef<{
    dist: number;
    angle: number;
    centerX: number;
    centerY: number;
  } | null>(null);

  const currentBooth = booths.find((b) => b.id === selectedBoothId);

  // Native non-passive Wheel Event: zooms strictly around mouse cursor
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

      // Keep the exact point under cursor stationary
      const nextX = cursorX - (cursorX - prev.x) * ratio;
      const nextY = cursorY - (cursorY - prev.y) * ratio;

      setTransform({
        x: nextX,
        y: nextY,
        scale: nextScale,
        rotation: prev.rotation
      });
    };

    el.addEventListener('wheel', handleWheelNative, { passive: false });
    return () => el.removeEventListener('wheel', handleWheelNative);
  }, []);

  const handleZoomIn = () => {
    setTransform((prev) => {
      const nextScale = Math.min(prev.scale * 1.25, 4.5);
      const ratio = nextScale / prev.scale;
      return { ...prev, x: prev.x * ratio, y: prev.y * ratio, scale: nextScale };
    });
  };

  const handleZoomOut = () => {
    setTransform((prev) => {
      const nextScale = Math.max(prev.scale * 0.8, 0.55);
      const ratio = nextScale / prev.scale;
      return { ...prev, x: prev.x * ratio, y: prev.y * ratio, scale: nextScale };
    });
  };

  const handleResetRotation = () => {
    setTransform((prev) => ({ ...prev, rotation: 0 }));
  };

  const handleResetZoom = () => {
    setTransform({ x: 0, y: 0, scale: 1, rotation: 0 });
  };

  // Mouse Drag Handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX - transformRef.current.x,
      y: e.clientY - transformRef.current.y
    };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setTransform((prev) => ({
      ...prev,
      x: e.clientX - dragStartRef.current.x,
      y: e.clientY - dragStartRef.current.y
    }));
  };

  const handleMouseUp = () => setIsDragging(false);

  // Touch Handlers (1-finger pan, 2-finger focal pinch-zoom + free rotation)
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      dragStartRef.current = {
        x: e.touches[0].clientX - transformRef.current.x,
        y: e.touches[0].clientY - transformRef.current.y
      };
      gestureRef.current = null;
    } else if (e.touches.length === 2 && containerRef.current) {
      setIsDragging(false);
      const rect = containerRef.current.getBoundingClientRect();
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dx = t2.clientX - t1.clientX;
      const dy = t2.clientY - t1.clientY;
      gestureRef.current = {
        dist: Math.hypot(dx, dy),
        angle: (Math.atan2(dy, dx) * 180) / Math.PI,
        centerX: (t1.clientX + t2.clientX) / 2 - rect.left - rect.width / 2,
        centerY: (t1.clientY + t2.clientY) / 2 - rect.top - rect.height / 2
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 1 && isDragging) {
      setTransform((prev) => ({
        ...prev,
        x: e.touches[0].clientX - dragStartRef.current.x,
        y: e.touches[0].clientY - dragStartRef.current.y
      }));
    } else if (e.touches.length === 2 && gestureRef.current && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dx = t2.clientX - t1.clientX;
      const dy = t2.clientY - t1.clientY;

      const newDist = Math.hypot(dx, dy);
      const newAngle = (Math.atan2(dy, dx) * 180) / Math.PI;
      const newCenterX = (t1.clientX + t2.clientX) / 2 - rect.left - rect.width / 2;
      const newCenterY = (t1.clientY + t2.clientY) / 2 - rect.top - rect.height / 2;

      const prevGesture = gestureRef.current;
      const prev = transformRef.current;

      const scaleFactor = prevGesture.dist > 0 ? newDist / prevGesture.dist : 1;
      const nextScale = Math.min(Math.max(prev.scale * scaleFactor, 0.55), 4.5);
      const actualRatio = nextScale / prev.scale;

      let deltaAngle = newAngle - prevGesture.angle;
      if (deltaAngle > 180) deltaAngle -= 360;
      if (deltaAngle < -180) deltaAngle += 360;
      const nextRotation = prev.rotation + deltaAngle;

      // Rotate and scale vector from pinch center so focal point tracks fingers smoothly
      const rad = (deltaAngle * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      const relX = prev.x - prevGesture.centerX;
      const relY = prev.y - prevGesture.centerY;

      const nextX = newCenterX + (relX * cos - relY * sin) * actualRatio;
      const nextY = newCenterY + (relX * sin + relY * cos) * actualRatio;

      setTransform({
        x: nextX,
        y: nextY,
        scale: nextScale,
        rotation: nextRotation
      });

      gestureRef.current = {
        dist: newDist,
        angle: newAngle,
        centerX: newCenterX,
        centerY: newCenterY
      };
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    gestureRef.current = null;
  };

  const handleSelectPin = (boothId: string) => {
    soundManager.playPop();
    onSelectBooth(boothId);
  };

  const handleBuildingChange = (bId: string) => {
    soundManager.playPop();
    setSelectedView(bId);
    if (bId === 'gym' || bId === 'courtyard') {
      setSelectedFloor(1);
    }
  };

  const visibleBooths = booths.filter((booth) => {
    if (selectedView === 'gym') {
      return booth.buildingId === 'gym' || booth.locationName.includes('体育館');
    }
    if (selectedView === 'courtyard') {
      return (
        booth.buildingId === 'courtyard' ||
        booth.locationName.includes('屋台') ||
        booth.locationName.includes('前庭') ||
        booth.locationName.includes('中庭')
      );
    }
    return (booth.floor || 1) === selectedFloor;
  });

  const renderStairs = (x: number, y: number, label?: string) => (
    <g transform={`translate(${x}, ${y})`}>
      <rect x="-18" y="-14" width="36" height="28" rx="4" fill="#E2E8F0" stroke="#475569" strokeWidth="1.5" />
      <line x1="-12" y1="-10" x2="-12" y2="10" stroke="#334155" strokeWidth="1.5" />
      <line x1="-6" y1="-10" x2="-6" y2="10" stroke="#334155" strokeWidth="1.5" />
      <line x1="0" y1="-10" x2="0" y2="10" stroke="#334155" strokeWidth="1.5" />
      <line x1="6" y1="-10" x2="6" y2="10" stroke="#334155" strokeWidth="1.5" />
      <line x1="12" y1="-10" x2="12" y2="10" stroke="#334155" strokeWidth="1.5" />
      <line x1="-14" y1="0" x2="14" y2="0" stroke="#0F172A" strokeWidth="1.5" />
      {label && (
        <text x="0" y="24" fill="#334155" fontSize="8.5" fontWeight="900" textAnchor="middle">
          {label}
        </text>
      )}
    </g>
  );

  const renderRestroomPair = (x: number, y: number, leftGender: '女' | '男', rightGender: '女' | '男') => (
    <g transform={`translate(${x}, ${y})`}>
      <rect
        x="-26"
        y="-14"
        width="25"
        height="28"
        rx="4"
        fill={leftGender === '女' ? '#FCE7F3' : '#DBEAFE'}
        stroke={leftGender === '女' ? '#DB2777' : '#2563EB'}
        strokeWidth="1.5"
      />
      <text
        x="-13.5"
        y="4"
        fill={leftGender === '女' ? '#9D174D' : '#1E40AF'}
        fontSize="11"
        fontWeight="900"
        textAnchor="middle"
      >
        {leftGender}
      </text>
      <rect
        x="1"
        y="-14"
        width="25"
        height="28"
        rx="4"
        fill={rightGender === '女' ? '#FCE7F3' : '#DBEAFE'}
        stroke={rightGender === '女' ? '#DB2777' : '#2563EB'}
        strokeWidth="1.5"
      />
      <text
        x="13.5"
        y="4"
        fill={rightGender === '女' ? '#9D174D' : '#1E40AF'}
        fontSize="11"
        fontWeight="900"
        textAnchor="middle"
      >
        {rightGender}
      </text>
    </g>
  );

  return (
    <div id="campus-map-container" className="space-y-4">
      {/* Top Controls: Floor Tabs (1F〜5F) & Area Shortcuts */}
      <div className="bg-white rounded-2xl p-3.5 sm:p-5 border-4 border-[#4ECDC4] shadow-md space-y-3.5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <span className="text-xs sm:text-sm font-black text-[#2F2F2F] flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-[#FF6B6B]" />
            <span>札幌南高校 校舎フロア切替:</span>
          </span>
          <div className="flex items-center gap-1.5 bg-[#F7FFF7] p-1.5 rounded-xl border border-[#4ECDC4]/50 overflow-x-auto">
            {[1, 2, 3, 4, 5].map((floor) => (
              <button
                key={floor}
                id={`floor-btn-${floor}`}
                onClick={() => {
                  soundManager.playPop();
                  setSelectedView('building-1');
                  setSelectedFloor(floor);
                }}
                className={`px-3.5 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-black transition-all cursor-pointer ${
                  selectedView === 'building-1' && selectedFloor === floor
                    ? 'bg-[#FF6B6B] text-white shadow-sm scale-105'
                    : 'text-slate-600 hover:bg-white hover:text-slate-900'
                }`}
              >
                {floor}F
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <button
              onClick={() => {
                soundManager.playPop();
                setSelectedView('building-1');
                setSelectedFloor(1);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                selectedView === 'building-1'
                  ? 'bg-[#4ECDC4] text-white shadow-xs'
                  : 'bg-[#F7FFF7] text-[#2F2F2F] hover:bg-[#E8F8F5] border border-slate-200'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>校舎全体（1F〜5F）</span>
            </button>

            <button
              onClick={() => handleBuildingChange('gym')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                selectedView === 'gym'
                  ? 'bg-[#FF6B6B] text-white shadow-xs'
                  : 'bg-[#F7FFF7] text-[#2F2F2F] hover:bg-[#E8F8F5] border border-slate-200'
              }`}
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>第1・第2体育館</span>
            </button>

            <button
              onClick={() => handleBuildingChange('courtyard')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                selectedView === 'courtyard'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-[#F7FFF7] text-[#2F2F2F] hover:bg-[#E8F8F5] border border-slate-200'
              }`}
            >
              <Utensils className="w-3.5 h-3.5" />
              <span>正面ロータリー・屋外屋台</span>
            </button>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setShowFacilities((prev) => !prev)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                showFacilities
                  ? 'bg-[#E8F8F5] text-[#00796B] border-[#4ECDC4]'
                  : 'bg-[#F7FFF7] text-slate-500 border-slate-200'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>男女トイレ・階段・設備 表示</span>
            </button>

            <button
              onClick={() => setShowEvacuationRoutes((prev) => !prev)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                showEvacuationRoutes
                  ? 'bg-red-50 text-red-700 border-red-400'
                  : 'bg-[#F7FFF7] text-slate-500 border-slate-200'
              }`}
            >
              <Info className="w-3.5 h-3.5 text-red-500" />
              <span>避難経路表示</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Map Canvas with Focal Zoom, Pan & 2-Finger Rotation */}
      <div className="relative bg-[#0F2027] rounded-3xl overflow-hidden shadow-xl border-4 border-[#4ECDC4] min-h-[440px] sm:min-h-[540px] select-none">
        {/* Floating Zoom, Compass & Reset Control Bar */}
        <div className="absolute top-3 right-3 z-30 flex flex-col items-center gap-1.5 bg-[#2F2F2F]/85 backdrop-blur-md p-1.5 rounded-2xl border border-white/20 shadow-lg text-white">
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
          <div className="w-full h-px bg-white/20 my-0.5"></div>
          <button
            id="map-compass-reset-btn"
            onClick={handleResetRotation}
            className="p-2 hover:bg-white/20 active:bg-white/30 rounded-xl transition-colors"
            title="向き（回転）を北向きに戻す"
          >
            <Compass
              className="w-4 h-4 text-[#4ECDC4] transition-transform duration-150"
              style={{ transform: `rotate(${transform.rotation}deg)` }}
            />
          </button>
          <button
            id="map-zoom-reset-btn"
            onClick={handleResetZoom}
            className="p-2 hover:bg-white/20 active:bg-white/30 rounded-xl transition-colors text-[10px] font-mono font-bold"
            title="位置・倍率・向きをリセット"
          >
            <RotateCcw className="w-4 h-4 text-white" />
          </button>
          <span className="text-[10px] font-mono font-bold text-slate-300 pb-0.5">
            {Math.round(transform.scale * 100)}%
          </span>
        </div>

        {/* Floor & Gesture Instruction Badge */}
        <div className="absolute top-3 left-3 z-30 flex items-center gap-2 pointer-events-none">
          <span className="bg-[#FF6B6B] text-white px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-black shadow-md border border-white/40">
            {selectedFloor}F 校舎案内図
          </span>
          <div className="hidden sm:flex bg-[#2F2F2F]/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 text-[11px] font-bold text-white items-center gap-1.5 shadow-md">
            <Move className="w-3.5 h-3.5 text-[#4ECDC4]" />
            <span>ドラッグで移動・ピンチで拡大・2本指で回転</span>
          </div>
        </div>

        {/* Interactive Map Viewport Container */}
        <div
          ref={containerRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className={`w-full h-[480px] sm:h-[580px] flex items-center justify-center overflow-hidden touch-none select-none cursor-${
            isDragging ? 'grabbing' : 'grab'
          }`}
        >
          <div
            style={{
              transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale}) rotate(${transform.rotation}deg)`,
              transformOrigin: 'center center',
              transition: isDragging || gestureRef.current ? 'none' : 'transform 0.12s ease-out'
            }}
            className="w-full h-full flex items-center justify-center"
          >
            <svg
              viewBox="0 0 1040 680"
              className="w-full h-full max-h-[630px] object-contain p-2 sm:p-3 z-10"
            >
              <defs>
                <filter id="glow-pin" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="4" stdDeviation="4" floodOpacity="0.45" />
                </filter>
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
              <rect x="16" y="16" width="1008" height="648" rx="24" fill="#F1F5F9" stroke="#4ECDC4" strokeWidth="4" />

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
                </g>
              )}

              {/* ==================== 1F LAYOUT ==================== */}
              {selectedFloor === 1 && (
                <g>
                  {/* 1. 廊下・連絡通路のベース構造 */}
                  {/* 第1体育館 → 格技場 → 第2体育館 を縦につなぐ連絡廊下 */}
                  <rect x="92" y="190" width="26" height="125" fill="#FEF9C3" stroke="#64748B" strokeWidth="1.5" />
                  {/* 第2体育館側から校舎北側メイン廊下へつながる渡り廊下 */}
                  <rect x="165" y="162" width="65" height="28" fill="#FEF9C3" stroke="#64748B" strokeWidth="1.5" />
                  {/* 北側メイン廊下（東西貫通） */}
                  <rect x="220" y="158" width="645" height="36" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
                  {/* ボイラー・水槽・電気室の左側（東側外周側）に平行に通る縦廊下 */}
                  <rect x="200" y="162" width="28" height="378" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
                  {/* ボイラー・水槽・電気室の右側（図書室との間）の縦廊下 */}
                  <rect x="303" y="158" width="32" height="382" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
                  {/* 西側縦廊下（北西〜南西） */}
                  <rect x="728" y="158" width="32" height="382" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
                  {/* 食堂・資料展示室連絡通路 */}
                  <rect x="728" y="510" width="32" height="45" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
                  <rect x="760" y="565" width="75" height="22" fill="#FEF9C3" stroke="#64748B" strokeWidth="1.5" />

                  {/* 2. 第2体育館 → 格技場 → 第1体育館（縦廊下で直結） */}
                  <rect
                    x="45"
                    y="88"
                    width="120"
                    height="104"
                    rx="6"
                    fill={selectedView === 'gym' ? '#FEF2F2' : '#FFFFFF'}
                    stroke="#1E293B"
                    strokeWidth="2.5"
                  />
                  <text x="105" y="135" fill="#0F172A" fontSize="13" fontWeight="900" textAnchor="middle">第2体育館</text>
                  <text x="105" y="153" fill="#B91C1C" fontSize="9.5" fontWeight="800" textAnchor="middle">飲食会場・食品バザー</text>

                  <rect x="45" y="218" width="120" height="62" rx="6" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                  <text x="105" y="254" fill="#1E293B" fontSize="12" fontWeight="900" textAnchor="middle">格技場（柔剣道場）</text>

                  <rect
                    x="45"
                    y="306"
                    width="135"
                    height="220"
                    rx="8"
                    fill={selectedView === 'gym' ? '#FEE2E2' : '#FFFFFF'}
                    stroke={selectedView === 'gym' ? '#EF4444' : '#1E293B'}
                    strokeWidth="3"
                  />
                  <rect x="55" y="322" width="22" height="188" rx="4" fill="#EF4444" />
                  <text x="125" y="408" fill="#0F172A" fontSize="14" fontWeight="900" textAnchor="middle">第1体育館</text>
                  <text x="125" y="427" fill="#DC2626" fontSize="10.5" fontWeight="800" textAnchor="middle">メインステージ</text>

                  {/* 3. 北側棟 */}
                  <rect x="220" y="88" width="85" height="70" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                  <text x="262" y="127" fill="#1E293B" fontSize="11" fontWeight="800" textAnchor="middle">体育職員室</text>

                  <rect x="305" y="88" width="125" height="70" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                  <text x="367" y="127" fill="#1E293B" fontSize="12" fontWeight="900" textAnchor="middle">書道教室</text>

                  <path d="M 430 158 A 100 72 0 0 1 630 158 Z" fill="#FFFBEB" stroke="#D97706" strokeWidth="2.5" />
                  <text x="530" y="125" fill="#92400E" fontSize="15" fontWeight="900" textAnchor="middle">1F ホール</text>
                  <text x="530" y="143" fill="#B45309" fontSize="9.5" fontWeight="800" textAnchor="middle">売店・自販機・案内所</text>

                  <rect x="630" y="88" width="130" height="70" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                  <text x="695" y="127" fill="#1E293B" fontSize="12" fontWeight="900" textAnchor="middle">工芸教室</text>

                  <rect x="760" y="88" width="105" height="70" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                  <text x="812" y="127" fill="#1E293B" fontSize="12" fontWeight="900" textAnchor="middle">美術教室</text>

                  {/* 生徒玄関 */}
                  <path d="M 425 194 Q 530 264 635 194" fill="#FFF7ED" stroke="#EA580C" strokeWidth="2.5" />
                  <text x="530" y="216" fill="#9A3412" fontSize="11.5" fontWeight="900" textAnchor="middle">生徒玄関（コルク部分土足厳禁）</text>

                  {/* 4. 東側棟（両側に縦廊下あり） */}
                  <rect x="228" y="215" width="75" height="315" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                  <text x="265" y="255" fill="#1E293B" fontSize="10.5" fontWeight="800" textAnchor="middle">全日制クラブ室</text>
                  <rect x="228" y="280" width="75" height="32" fill="#ECFDF5" stroke="#059669" strokeWidth="2" />
                  <text x="265" y="300" fill="#065F46" fontSize="10" fontWeight="900" textAnchor="middle">♻️ ゴミ処理室</text>
                  <text x="265" y="365" fill="#475569" fontSize="10" fontWeight="700" textAnchor="middle">ボイラー・水槽室</text>
                  <text x="265" y="450" fill="#475569" fontSize="10" fontWeight="700" textAnchor="middle">電気室</text>

                  <rect x="335" y="235" width="80" height="275" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
                  <text x="375" y="375" fill="#1E40AF" fontSize="13" fontWeight="900" textAnchor="middle">図書室</text>

                  {/* 5. 中央楕円ロータリー・屋外屋台エリア */}
                  <ellipse
                    cx="530"
                    cy="395"
                    rx="82"
                    ry="112"
                    fill={selectedView === 'courtyard' ? '#D1FAE5' : '#ECFDF5'}
                    stroke="#059669"
                    strokeWidth="2.5"
                    strokeDasharray="6 4"
                  />
                  <text x="530" y="388" fill="#065F46" fontSize="12.5" fontWeight="900" textAnchor="middle">正面ロータリー</text>
                  <text x="530" y="407" fill="#047857" fontSize="10.5" fontWeight="800" textAnchor="middle">屋外屋台エリア</text>

                  {/* 6. 西側棟 */}
                  <rect x="645" y="235" width="83" height="275" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                  <text x="686" y="285" fill="#1E293B" fontSize="11.5" fontWeight="800" textAnchor="middle">校長室</text>
                  <line x1="645" y1="325" x2="728" y2="325" stroke="#1E293B" strokeWidth="1.5" />
                  <text x="686" y="395" fill="#1E293B" fontSize="12" fontWeight="900" textAnchor="middle">事務室</text>

                  <rect x="760" y="215" width="85" height="315" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                  <text x="802" y="255" fill="#1E293B" fontSize="11" fontWeight="800" textAnchor="middle">相談室</text>
                  <rect x="760" y="280" width="85" height="45" fill="#FEF2F2" stroke="#DC2626" strokeWidth="2" />
                  <text x="802" y="307" fill="#B91C1C" fontSize="11.5" fontWeight="900" textAnchor="middle">🩹 保健室</text>
                  <text x="802" y="370" fill="#334155" fontSize="10.5" fontWeight="800" textAnchor="middle">会議室D</text>
                  <text x="802" y="445" fill="#475569" fontSize="10" fontWeight="700" textAnchor="middle">書庫・物品庫</text>

                  {/* 食堂・資料展示室 */}
                  <circle cx="725" cy="565" r="42" fill="#FFFBEB" stroke="#D97706" strokeWidth="2" />
                  <text x="725" y="570" fill="#92400E" fontSize="12" fontWeight="900" textAnchor="middle">食堂</text>
                  <rect x="835" y="545" width="115" height="65" rx="6" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                  <text x="892" y="582" fill="#1E293B" fontSize="11.5" fontWeight="800" textAnchor="middle">資料展示室</text>

                  {/* 7. 階段＆男女別トイレ */}
                  {showFacilities && (
                    <g>
                      {renderStairs(266, 200, '南東階段')}
                      {renderStairs(266, 512, '北東階段')}
                      {renderStairs(792, 200, '南西階段')}
                      {renderStairs(792, 512, '北西階段')}
                      {renderStairs(605, 146, 'シンデレラ階段')}

                      {renderRestroomPair(375, 208, '女', '男')}
                      {renderRestroomPair(686, 208, '男', '女')}
                      <g transform="translate(686, 244)">
                        <rect x="-22" y="-10" width="21" height="16" rx="3" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1" />
                        <text x="-11.5" y="1" fill="#1E40AF" fontSize="8.5" fontWeight="900" textAnchor="middle">職男</text>
                        <rect x="1" y="-10" width="21" height="16" rx="3" fill="#FCE7F3" stroke="#DB2777" strokeWidth="1" />
                        <text x="11.5" y="1" fill="#9D174D" fontSize="8.5" fontWeight="900" textAnchor="middle">職女</text>
                      </g>
                    </g>
                  )}

                  {/* 避難経路オーバーレイ */}
                  {showEvacuationRoutes && (
                    <g>
                      <path d="M 530 155 L 530 78" stroke="#EF4444" strokeWidth="4" markerEnd="url(#evac-arrow)" />
                      <path d="M 480 225 L 430 330" stroke="#EF4444" strokeWidth="4" markerEnd="url(#evac-arrow)" />
                      <path d="M 580 225 L 630 330" stroke="#EF4444" strokeWidth="4" markerEnd="url(#evac-arrow)" />
                      <path d="M 410 176 L 175 176 L 105 78" stroke="#EF4444" strokeWidth="4" fill="none" markerEnd="url(#evac-arrow)" />
                      <path d="M 320 450 L 320 565" stroke="#EF4444" strokeWidth="4" markerEnd="url(#evac-arrow)" />
                      <path d="M 640 450 L 640 565" stroke="#EF4444" strokeWidth="4" markerEnd="url(#evac-arrow)" />
                      <rect x="330" y="582" width="360" height="32" rx="10" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2" />
                      <text x="510" y="603" fill="#991B1B" fontSize="12" fontWeight="900" textAnchor="middle">
                        🚨 避難場所：陸上グラウンド（男女各1列・2列整列）
                      </text>
                    </g>
                  )}
                </g>
              )}

              {/* ==================== 2F LAYOUT ==================== */}
              {selectedFloor === 2 && (
                <g>
                  <rect x="200" y="158" width="640" height="36" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
                  <rect x="305" y="158" width="32" height="342" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
                  <rect x="703" y="158" width="32" height="342" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
                  <rect x="305" y="476" width="430" height="24" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />

                  <rect x="200" y="88" width="105" height="70" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                  <text x="252" y="118" fill="#1E293B" fontSize="10.5" fontWeight="900" textAnchor="middle">全日制生徒会室</text>
                  <text x="252" y="144" fill="#475569" fontSize="10" fontWeight="800" textAnchor="middle">放送室</text>

                  <rect x="305" y="88" width="125" height="70" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                  <text x="367" y="127" fill="#1E293B" fontSize="11.5" fontWeight="800" textAnchor="middle">作法室・準備室</text>

                  <path d="M 430 158 A 90 66 0 0 1 610 158 Z" fill="#FFFBEB" stroke="#D97706" strokeWidth="2" />
                  <text x="520" y="132" fill="#92400E" fontSize="14" fontWeight="900" textAnchor="middle">2F ホール</text>

                  <rect x="610" y="88" width="125" height="70" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                  <text x="672" y="127" fill="#1E293B" fontSize="11.5" fontWeight="800" textAnchor="middle">会議室 A・B・C</text>

                  <rect x="735" y="88" width="105" height="70" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                  <text x="787" y="127" fill="#1E293B" fontSize="11.5" fontWeight="900" textAnchor="middle">学習室・面談室</text>

                  <rect x="220" y="218" width="85" height="265" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
                  <text x="262" y="275" fill="#1E40AF" fontSize="12" fontWeight="900" textAnchor="middle">化学教室</text>
                  <line x1="220" y1="350" x2="305" y2="350" stroke="#2563EB" strokeWidth="1.5" />
                  <text x="262" y="420" fill="#1E40AF" fontSize="12" fontWeight="900" textAnchor="middle">生物教室</text>

                  <rect x="337" y="235" width="82" height="240" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
                  <text x="378" y="285" fill="#1E40AF" fontSize="12" fontWeight="900" textAnchor="middle">物理教室</text>
                  <line x1="337" y1="355" x2="419" y2="355" stroke="#2563EB" strokeWidth="1.5" />
                  <text x="378" y="420" fill="#1E40AF" fontSize="12" fontWeight="900" textAnchor="middle">地学教室</text>

                  <ellipse cx="520" cy="345" rx="76" ry="48" fill="#F0FDF4" stroke="#16A34A" strokeWidth="2" />
                  <text x="520" y="350" fill="#15803D" fontSize="12" fontWeight="900" textAnchor="middle">理科講義室</text>
                  <ellipse cx="520" cy="445" rx="76" ry="44" fill="#F0FDF4" stroke="#16A34A" strokeWidth="2" />
                  <text x="520" y="450" fill="#15803D" fontSize="12" fontWeight="900" textAnchor="middle">英語教室</text>

                  <rect x="621" y="235" width="82" height="240" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                  <text x="662" y="330" fill="#1E293B" fontSize="12" fontWeight="900" textAnchor="middle">情報教室</text>

                  <rect x="735" y="218" width="85" height="265" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                  <text x="777" y="262" fill="#1E293B" fontSize="11.5" fontWeight="900" textAnchor="middle">進路室</text>
                  <line x1="735" y1="305" x2="820" y2="305" stroke="#1E293B" strokeWidth="1.5" />
                  <text x="777" y="400" fill="#1E293B" fontSize="12" fontWeight="900" textAnchor="middle">全日制職員室</text>

                  <circle cx="718" cy="545" r="36" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                  <text x="718" y="550" fill="#334155" fontSize="10" fontWeight="800" textAnchor="middle">多目的ホール</text>
                  <rect x="805" y="540" width="115" height="60" rx="6" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                  <text x="862" y="575" fill="#1E293B" fontSize="11.5" fontWeight="900" textAnchor="middle">記念館研修室</text>

                  {showFacilities && (
                    <g>
                      {renderStairs(262, 200, '南東階段')}
                      {renderStairs(262, 502, '北東階段')}
                      {renderStairs(777, 200, '南西階段')}
                      {renderStairs(777, 502, '北西階段')}
                      {renderRestroomPair(378, 208, '女', '男')}
                      {renderRestroomPair(662, 208, '男', '女')}
                    </g>
                  )}
                </g>
              )}

              {/* ==================== 3F LAYOUT ==================== */}
              {selectedFloor === 3 && (
                <g>
                  <rect x="175" y="158" width="690" height="36" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
                  <rect x="295" y="158" width="32" height="342" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
                  <rect x="713" y="158" width="32" height="342" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
                  <rect x="295" y="474" width="450" height="24" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />

                  {['8', '7', '6', '5', 'HALL', '4', '3', '2', '1'].map((num, idx) => {
                    const x = 175 + idx * 76.6;
                    const isHall = num === 'HALL';
                    const roomLabel = isHall ? '3F ホール' : `10${num} (3F)`;
                    return (
                      <g key={num}>
                        <rect
                          x={x}
                          y="88"
                          width="75"
                          height="70"
                          fill={isHall ? '#FFFBEB' : '#FFFFFF'}
                          stroke="#1E293B"
                          strokeWidth="2"
                        />
                        <text x={x + 37.5} y="127" fill="#0F172A" fontSize="11" fontWeight="900" textAnchor="middle">
                          {roomLabel}
                        </text>
                      </g>
                    );
                  })}

                  <rect x="205" y="218" width="90" height="265" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                  <text x="250" y="295" fill="#1E293B" fontSize="11.5" fontWeight="900" textAnchor="middle">調理教室</text>
                  <line x1="205" y1="350" x2="295" y2="350" stroke="#1E293B" strokeWidth="1.5" />
                  <text x="250" y="420" fill="#1E293B" fontSize="11.5" fontWeight="900" textAnchor="middle">被服教室</text>

                  <rect x="335" y="220" width="370" height="175" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="5 4" />
                  <text x="368" y="305" fill="#475569" fontSize="11" fontWeight="800" textAnchor="middle">テラス</text>
                  <text x="672" y="305" fill="#475569" fontSize="11" fontWeight="800" textAnchor="middle">テラス</text>

                  <ellipse cx="520" cy="348" rx="76" ry="46" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
                  <text x="520" y="353" fill="#1E40AF" fontSize="12" fontWeight="900" textAnchor="middle">第1視聴覚室</text>

                  <ellipse cx="520" cy="445" rx="76" ry="44" fill="#FDF2F8" stroke="#DB2777" strokeWidth="2" />
                  <text x="520" y="450" fill="#9D174D" fontSize="12" fontWeight="900" textAnchor="middle">音楽教室</text>

                  <rect x="745" y="218" width="90" height="265" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                  <text x="790" y="285" fill="#1E293B" fontSize="11" fontWeight="800" textAnchor="middle">定時制職員室</text>
                  <line x1="745" y1="350" x2="835" y2="350" stroke="#1E293B" strokeWidth="1.5" />
                  <text x="790" y="420" fill="#1E293B" fontSize="11.5" fontWeight="900" textAnchor="middle">社会科教室</text>

                  {showFacilities && (
                    <g>
                      {renderStairs(250, 200, '南東階段')}
                      {renderStairs(250, 502, '北東階段')}
                      {renderStairs(790, 200, '南西階段')}
                      {renderStairs(790, 502, '北西階段')}
                      {renderRestroomPair(375, 208, '女', '男')}
                      {renderRestroomPair(665, 208, '男', '女')}
                    </g>
                  )}
                </g>
              )}

              {/* ==================== 4F & 5F IDENTICAL LINEAR LAYOUT ==================== */}
              {(selectedFloor === 4 || selectedFloor === 5) && (
                <g>
                  {/* 4F・5F 共通メイン一本廊下（薄黄色 #FEF9C3） */}
                  <rect x="135" y="340" width="770" height="44" rx="6" fill="#FEF9C3" stroke="#94A3B8" strokeWidth="2" />
                  <text x="520" y="367" fill="#78350F" fontSize="11.5" fontWeight="800" textAnchor="middle">
                    {selectedFloor === 4
                      ? '4F メイン廊下（多目的4B / 308〜301教室 / 4Fホール / 多目的4A）'
                      : '5F メイン廊下（多目的5B / 208〜201教室 / 飲食会場 / 5Fホール / 多目的5A）'}
                  </text>

                  {(selectedFloor === 4
                    ? [
                        { label: '多目的4B', type: 'room' },
                        { label: '308', type: 'room' },
                        { label: '307', type: 'room' },
                        { label: '306 / 305', type: 'room' },
                        { label: '4F ホール', type: 'hall' },
                        { label: '304 / 303', type: 'room' },
                        { label: '302', type: 'room' },
                        { label: '301', type: 'room' },
                        { label: '多目的4A', type: 'room' }
                      ]
                    : [
                        { label: '多目的5B', type: 'room' },
                        { label: '208', type: 'room' },
                        { label: '207', type: 'room' },
                        { label: '🍽️ 飲食会場', type: 'dining' },
                        { label: '5F ホール', type: 'hall' },
                        { label: '🍽️ 飲食会場', type: 'dining' },
                        { label: '203', type: 'room' },
                        { label: '202', type: 'room' },
                        { label: '201 / 多目的5A', type: 'room' }
                      ]
                  ).map((cell, idx) => {
                    const x = 135 + idx * 85.5;
                    const fill =
                      cell.type === 'dining'
                        ? '#FEF3C7'
                        : cell.type === 'hall'
                        ? '#E0F2FE'
                        : '#FFFFFF';
                    const stroke = cell.type === 'dining' ? '#D97706' : '#1E293B';
                    return (
                      <g key={idx}>
                        <rect
                          x={x}
                          y="220"
                          width="83.5"
                          height="120"
                          rx="6"
                          fill={fill}
                          stroke={stroke}
                          strokeWidth="2.5"
                        />
                        <text x={x + 41.75} y="286" fill="#0F172A" fontSize="11" fontWeight="900" textAnchor="middle">
                          {cell.label}
                        </text>
                      </g>
                    );
                  })}

                  {/* 階段＆男女別トイレ（4F・5F共通実配置：東側 女・男 / 西側 男・女） */}
                  {showFacilities && (
                    <g>
                      {renderStairs(240, 412, '南東階段')}
                      {renderRestroomPair(355, 412, '女', '男')}

                      {renderRestroomPair(685, 412, '男', '女')}
                      {renderStairs(800, 412, '南西階段')}
                    </g>
                  )}
                </g>
              )}

              {/* Interactive Dynamic Congestion Pins for Booths */}
              {visibleBooths.map((booth) => {
                const config = getCongestionConfig(booth.congestion);
                const posX = (booth.mapCoordinates.x / 100) * 900 + 70;
                const posY = (booth.mapCoordinates.y / 100) * 560 + 50;
                const isSelected = selectedBoothId === booth.id;

                return (
                  <g
                    key={booth.id}
                    id={`map-pin-${booth.id}`}
                    transform={`translate(${posX}, ${posY})`}
                    className="cursor-pointer group"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectPin(booth.id);
                    }}
                  >
                    {(booth.congestion === 'crowded' || booth.congestion === 'very_crowded') && (
                      <circle r={isSelected ? 34 : 26} fill={config.pinColor} opacity="0.4" className="animate-ping" />
                    )}

                    <circle
                      r={isSelected ? 26 : 20}
                      fill={config.pinColor}
                      opacity={isSelected ? 1 : 0.95}
                      stroke="#ffffff"
                      strokeWidth={isSelected ? 3.5 : 2.5}
                      filter="url(#glow-pin)"
                    />

                    <text
                      x="0"
                      y="4.5"
                      fill="#ffffff"
                      fontSize={isSelected ? '14' : '11'}
                      fontWeight="bold"
                      textAnchor="middle"
                    >
                      {booth.logoIcon || '🎪'}
                    </text>

                    {booth.hasStamp && (
                      <g transform="translate(12, -12)">
                        <circle r="7" fill="#FFE66D" stroke="#8B4513" strokeWidth="1.5" />
                        <text x="0" y="3.5" fontSize="9" fill="#8B4513" textAnchor="middle" fontWeight="900">★</text>
                      </g>
                    )}

                    <g transform="translate(0, -26)">
                      <rect
                        x="-38"
                        y="-15"
                        width="76"
                        height="20"
                        rx="10"
                        fill="#2F2F2F"
                        stroke={config.pinColor}
                        strokeWidth="2"
                      />
                      <text x="0" y="-1" fill="#ffffff" fontSize="9.5" fontWeight="900" textAnchor="middle">
                        {booth.congestion === 'sold_out' ? '完売 / 終了' : `${booth.waitTimeMinutes}分待`}
                      </text>
                    </g>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Map Legend Overlay in corner */}
        <div className="absolute bottom-3 left-3 bg-[#2F2F2F]/90 backdrop-blur-md p-2.5 sm:p-3 rounded-2xl border border-[#4ECDC4] text-xs text-white pointer-events-none space-y-1 shadow-lg max-w-[280px]">
          <div className="font-bold text-[#FFE66D] flex items-center gap-1.5 text-[11px] sm:text-xs">
            <Info className="w-3.5 h-3.5 text-[#FFE66D]" />
            <span>ピンをタップして詳細を確認</span>
          </div>
          <div className="text-slate-300 text-[10px] sm:text-[11px]">★印 = スタンプラリー対象</div>
        </div>
      </div>

      {/* Selected Booth Slide-up Detail Card */}
      {currentBooth && (
        <div
          id="map-selected-booth-card"
          className="bg-white rounded-2xl p-4 sm:p-5 border-4 border-[#FF6B6B] shadow-xl space-y-3.5 animate-in slide-in-from-bottom-2 duration-200"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold text-[#8B4513] bg-[#FFE66D] px-2.5 py-0.5 rounded-full shadow-xs border border-[#8B4513]/10">
                  {currentBooth.organization}
                </span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#E8F8F5] text-[#00796B] font-bold border border-[#4ECDC4]/40">
                  📍 {currentBooth.locationName}
                </span>
                {currentBooth.hasStamp && (
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#FF6B6B] text-white font-bold shadow-xs flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-[#FFE66D]" />
                    スタンプスポット
                  </span>
                )}
              </div>
              <h3 className="text-base sm:text-lg font-bold text-[#2F2F2F]">{currentBooth.name}</h3>
            </div>

            <button
              id="toggle-fav-btn"
              onClick={() => onToggleFavorite(currentBooth.id)}
              className={`p-2 rounded-xl border transition-all ${
                favorites.includes(currentBooth.id)
                  ? 'bg-[#FFF0F0] border-[#FF6B6B] text-[#FF6B6B] shadow-xs'
                  : 'bg-[#F7FFF7] border-slate-200 text-slate-400 hover:text-slate-700'
              }`}
              title="お気に入りに追加"
            >
              <Heart className={`w-5 h-5 ${favorites.includes(currentBooth.id) ? 'fill-[#FF6B6B] text-[#FF6B6B]' : ''}`} />
            </button>
          </div>

          <div className="p-3 bg-[#F7FFF7] rounded-xl border border-[#4ECDC4]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2.5">
              <CongestionBadge
                level={currentBooth.congestion}
                waitTimeMinutes={currentBooth.waitTimeMinutes}
                size="sm"
              />
              <span className="text-slate-400">({currentBooth.lastUpdated}更新)</span>
            </div>
            <div className="font-bold text-[#2F2F2F] bg-white px-3 py-1.5 rounded-lg border border-[#4ECDC4]/30">
              📢 {currentBooth.statusMessage}
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{currentBooth.description}</p>

          <div className="flex items-center justify-between flex-wrap gap-2 text-xs">
            <div className="flex items-center gap-1.5 flex-wrap">
              {currentBooth.menuOrHighlights.map((item, idx) => (
                <span key={idx} className="bg-[#E8F8F5] text-[#00796B] px-2.5 py-0.5 rounded-lg font-bold border border-[#4ECDC4]/30">
                  ✨ {item}
                </span>
              ))}
            </div>
            {currentBooth.priceRange && (
              <span className="font-bold text-[#8B4513] bg-[#FFFDE7] px-2.5 py-0.5 rounded-lg border border-[#FFE66D]">
                価格: {currentBooth.priceRange}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 pt-2 border-t border-slate-100 flex-wrap sm:flex-nowrap justify-end">
            {currentBooth.hasStamp && (
              <div className="text-xs font-bold text-amber-700 bg-amber-50 px-3 py-2 rounded-xl border border-amber-200 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>★ 校内スタンプラリー設置スポット（看板のQRコードをスキャン）</span>
              </div>
            )}

            <button
              id="open-manager-from-map-btn"
              onClick={() => onOpenBoothManager(currentBooth.id)}
              className="w-full sm:w-auto px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all shadow-xs active:scale-95"
            >
              <Edit3 className="w-4 h-4 text-white" />
              <span>混雑度・情報を確認/更新</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

        {/* Map Legend Overlay in corner */}
        <div className="absolute bottom-3 left-3 bg-[#2F2F2F]/90 backdrop-blur-md p-2.5 sm:p-3 rounded-2xl border border-[#4ECDC4] text-xs text-white pointer-events-none space-y-1 shadow-lg max-w-[280px]">
          <div className="font-bold text-[#FFE66D] flex items-center gap-1.5 text-[11px] sm:text-xs">
            <Info className="w-3.5 h-3.5 text-[#FFE66D]" />
            <span>ピンをタップして詳細を確認</span>
          </div>
          <div className="text-slate-300 text-[10px] sm:text-[11px]">★印 = スタンプラリー対象</div>
        </div>
      </div>

      {/* Selected Booth Slide-up Detail Card */}
      {currentBooth && (
        <div
          id="map-selected-booth-card"
          className="bg-white rounded-2xl p-4 sm:p-5 border-4 border-[#FF6B6B] shadow-xl space-y-3.5 animate-in slide-in-from-bottom-2 duration-200"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold text-[#8B4513] bg-[#FFE66D] px-2.5 py-0.5 rounded-full shadow-xs border border-[#8B4513]/10">
                  {currentBooth.organization}
                </span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#E8F8F5] text-[#00796B] font-bold border border-[#4ECDC4]/40">
                  📍 {currentBooth.locationName}
                </span>
                {currentBooth.hasStamp && (
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#FF6B6B] text-white font-bold shadow-xs flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-[#FFE66D]" />
                    スタンプスポット
                  </span>
                )}
              </div>
              <h3 className="text-base sm:text-lg font-bold text-[#2F2F2F]">{currentBooth.name}</h3>
            </div>

            <button
              id="toggle-fav-btn"
              onClick={() => onToggleFavorite(currentBooth.id)}
              className={`p-2 rounded-xl border transition-all ${
                favorites.includes(currentBooth.id)
                  ? 'bg-[#FFF0F0] border-[#FF6B6B] text-[#FF6B6B] shadow-xs'
                  : 'bg-[#F7FFF7] border-slate-200 text-slate-400 hover:text-slate-700'
              }`}
              title="お気に入りに追加"
            >
              <Heart className={`w-5 h-5 ${favorites.includes(currentBooth.id) ? 'fill-[#FF6B6B] text-[#FF6B6B]' : ''}`} />
            </button>
          </div>

          {/* Congestion Status */}
          <div className="p-3 bg-[#F7FFF7] rounded-xl border border-[#4ECDC4]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2.5">
              <CongestionBadge
                level={currentBooth.congestion}
                waitTimeMinutes={currentBooth.waitTimeMinutes}
                size="sm"
              />
              <span className="text-slate-400">({currentBooth.lastUpdated}更新)</span>
            </div>
            <div className="font-bold text-[#2F2F2F] bg-white px-3 py-1.5 rounded-lg border border-[#4ECDC4]/30">
              📢 {currentBooth.statusMessage}
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{currentBooth.description}</p>

          {/* Highlights & Price */}
          <div className="flex items-center justify-between flex-wrap gap-2 text-xs">
            <div className="flex items-center gap-1.5 flex-wrap">
              {currentBooth.menuOrHighlights.map((item, idx) => (
                <span key={idx} className="bg-[#E8F8F5] text-[#00796B] px-2.5 py-0.5 rounded-lg font-bold border border-[#4ECDC4]/30">
                  ✨ {item}
                </span>
              ))}
            </div>
            {currentBooth.priceRange && (
              <span className="font-bold text-[#8B4513] bg-[#FFFDE7] px-2.5 py-0.5 rounded-lg border border-[#FFE66D]">
                価格: {currentBooth.priceRange}
              </span>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 pt-2 border-t border-slate-100 flex-wrap sm:flex-nowrap justify-end">
            {currentBooth.hasStamp && (
              <div className="text-xs font-bold text-amber-700 bg-amber-50 px-3 py-2 rounded-xl border border-amber-200 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>★ 校内スタンプラリー設置スポット（看板のQRコードをスキャン）</span>
              </div>
            )}

            <button
              id="open-manager-from-map-btn"
              onClick={() => onOpenBoothManager(currentBooth.id)}
              className="w-full sm:w-auto px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all shadow-xs active:scale-95"
            >
              <Edit3 className="w-4 h-4 text-white" />
              <span>混雑度・情報を確認/更新</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

