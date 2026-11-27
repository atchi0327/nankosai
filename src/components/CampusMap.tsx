import React, { useState, useRef, useEffect } from 'react';
import { Booth, Building, FacilityMarker } from '../types';
import { getCongestionConfig } from './CongestionBadge';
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
  Utensils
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
  facilities,
  selectedBoothId,
  onSelectBooth,
  onOpenBoothManager,
  favorites,
  onToggleFavorite
}) => {
  const [selectedView, setSelectedView] = useState<string>('building-1'); // 'building-1' | 'gym' | 'courtyard'
  const [selectedFloor, setSelectedFloor] = useState<number>(1);
  const [showFacilities, setShowFacilities] = useState<boolean>(true);
  const [showEvacuationRoutes, setShowEvacuationRoutes] = useState<boolean>(false);

  // Pan and Zoom state
  const [scale, setScale] = useState<number>(1);
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartDistRef = useRef<number | null>(null);

  const currentBooth = booths.find((b) => b.id === selectedBoothId);

  // Native non-passive Wheel Event for desktop wheel / trackpad zoom
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleWheelNative = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const cursorX = e.clientX - rect.left - rect.width / 2;
      const cursorY = e.clientY - rect.top - rect.height / 2;
      const zoomIntensity = e.ctrlKey ? 0.01 : 0.0018;
      const zoomDelta = -e.deltaY * zoomIntensity;

      setScale((prevScale) => {
        const newScale = Math.min(Math.max(prevScale * (1 + zoomDelta), 0.6), 4.0);
        const scaleRatio = newScale / prevScale;
        setPosition((prevPos) => ({
          x: cursorX - (cursorX - prevPos.x) * scaleRatio,
          y: cursorY - (cursorY - prevPos.y) * scaleRatio
        }));
        return newScale;
      });
    };

    el.addEventListener('wheel', handleWheelNative, { passive: false });
    return () => el.removeEventListener('wheel', handleWheelNative);
  }, []);

  const handleZoomIn = () => setScale((prev) => Math.min(prev * 1.25, 4.0));
  const handleZoomOut = () => setScale((prev) => Math.max(prev * 0.8, 0.6));
  const handleResetZoom = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  // Mouse Drag Handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX - position.x, y: e.clientY - position.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPosition({ x: e.clientX - dragStartRef.current.x, y: e.clientY - dragStartRef.current.y });
  };

  const handleMouseUp = () => setIsDragging(false);

  // Touch Handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      dragStartRef.current = {
        x: e.touches[0].clientX - position.x,
        y: e.touches[0].clientY - position.y
      };
      touchStartDistRef.current = null;
    } else if (e.touches.length === 2) {
      setIsDragging(false);
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      touchStartDistRef.current = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 1 && isDragging) {
      setPosition({
        x: e.touches[0].clientX - dragStartRef.current.x,
        y: e.touches[0].clientY - dragStartRef.current.y
      });
    } else if (e.touches.length === 2 && touchStartDistRef.current) {
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
      const diff = dist / touchStartDistRef.current;
      if (diff > 0.01) {
        setScale((prev) => Math.min(Math.max(prev * diff, 0.6), 4.0));
        touchStartDistRef.current = dist;
      }
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    touchStartDistRef.current = null;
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

  // Filter booths visible on current map view & floor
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

  // Helper to draw a realistic staircase icon in SVG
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

  // Helper to draw separate Female (pink) and Male (blue) restrooms
  const renderRestroomPair = (x: number, y: number, leftGender: '女' | '男', rightGender: '女' | '男') => (
    <g transform={`translate(${x}, ${y})`}>
      {/* Left stall */}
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
      {/* Right stall */}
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
        {/* Floor Selector Bar (1F - 5F) */}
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

        {/* Area Quick Shortcuts & Facility/Evacuation Toggles */}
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

      {/* Main Map Canvas with Drag & Zoom Controls */}
      <div className="relative bg-[#0F2027] rounded-3xl overflow-hidden shadow-xl border-4 border-[#4ECDC4] min-h-[440px] sm:min-h-[540px] select-none">
        {/* Floating Zoom & Pan Control Bar */}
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
            id="map-zoom-reset-btn"
            onClick={handleResetZoom}
            className="p-2 hover:bg-white/20 active:bg-white/30 rounded-xl transition-colors text-[10px] font-mono font-bold"
            title="位置・倍率リセット"
          >
            <RotateCcw className="w-4 h-4 text-white" />
          </button>
          <span className="text-[10px] font-mono font-bold text-slate-300 pb-1">
            {Math.round(scale * 100)}%
          </span>
        </div>

        {/* Floor & Pan Instruction Badge */}
        <div className="absolute top-3 left-3 z-30 flex items-center gap-2 pointer-events-none">
          <span className="bg-[#FF6B6B] text-white px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-black shadow-md border border-white/40">
            {selectedFloor}F 校舎案内図
          </span>
          <div className="hidden sm:flex bg-[#2F2F2F]/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 text-[11px] font-bold text-white items-center gap-1.5 shadow-md">
            <Move className="w-3.5 h-3.5 text-[#4ECDC4]" />
            <span>ドラッグで移動・ホイール/ピンチで拡大</span>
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
              transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
              transformOrigin: 'center center',
              transition: isDragging ? 'none' : 'transform 0.15s ease-out'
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
                北海道札幌南高等学校 校舎案内図（薄黄色＝廊下・通路）
              </text>

              {/* Legend Strip Top Center */}
              {showFacilities && (
                <g transform="translate(520, 44)">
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
                  {/* 1. 廊下・渡り廊下のベース構造（薄黄色 #FEF9C3 で明確に通路を可視化） */}
                  {/* 北側メイン廊下（東西貫通） */}
                  <rect x="175" y="158" width="690" height="36" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
                  {/* 東側縦廊下（北東〜南東） */}
                  <rect x="305" y="158" width="32" height="372" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
                  {/* 西側縦廊下（北西〜南西） */}
                  <rect x="728" y="158" width="32" height="372" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
                  {/* 体育館連絡渡り廊下（2本） */}
                  <rect x="165" y="164" width="60" height="24" fill="#FEF9C3" stroke="#64748B" strokeWidth="1.5" />
                  <rect x="185" y="336" width="50" height="22" fill="#FEF9C3" stroke="#64748B" strokeWidth="1.5" />
                  {/* 食堂・資料展示室連絡通路 */}
                  <rect x="728" y="510" width="32" height="45" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
                  <rect x="760" y="565" width="75" height="22" fill="#FEF9C3" stroke="#64748B" strokeWidth="1.5" />

                  {/* 2. 第2体育館・柔剣道場・第1体育館（左側） */}
                  <rect
                    x="45"
                    y="88"
                    width="120"
                    height="112"
                    rx="6"
                    fill={selectedView === 'gym' ? '#FEF2F2' : '#FFFFFF'}
                    stroke="#1E293B"
                    strokeWidth="2.5"
                  />
                  <text x="105" y="138" fill="#0F172A" fontSize="13" fontWeight="900" textAnchor="middle">第2体育館</text>
                  <text x="105" y="156" fill="#B91C1C" fontSize="10" fontWeight="800" textAnchor="middle">飲食会場・食品バザー</text>

                  <rect x="45" y="218" width="120" height="65" rx="6" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                  <text x="105" y="255" fill="#334155" fontSize="12" fontWeight="800" textAnchor="middle">柔剣道場</text>

                  <rect
                    x="45"
                    y="302"
                    width="140"
                    height="220"
                    rx="8"
                    fill={selectedView === 'gym' ? '#FEE2E2' : '#FFFFFF'}
                    stroke={selectedView === 'gym' ? '#EF4444' : '#1E293B'}
                    strokeWidth="3"
                  />
                  <rect x="55" y="318" width="22" height="188" rx="4" fill="#EF4444" />
                  <text x="128" y="405" fill="#0F172A" fontSize="14" fontWeight="900" textAnchor="middle">第1体育館</text>
                  <text x="128" y="424" fill="#DC2626" fontSize="10.5" fontWeight="800" textAnchor="middle">メインステージ</text>

                  {/* 3. 北側棟（体育職員室・書道教室・1Fホール・工芸教室・美術教室） */}
                  <rect x="220" y="88" width="85" height="70" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                  <text x="262" y="127" fill="#1E293B" fontSize="11" fontWeight="800" textAnchor="middle">体育職員室</text>

                  <rect x="305" y="88" width="125" height="70" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                  <text x="367" y="127" fill="#1E293B" fontSize="12" fontWeight="900" textAnchor="middle">書道教室</text>

                  {/* 中央半円ホール（売店・自販機・シンデレラ階段） */}
                  <path d="M 430 158 A 100 72 0 0 1 630 158 Z" fill="#FFFBEB" stroke="#D97706" strokeWidth="2.5" />
                  <text x="530" y="125" fill="#92400E" fontSize="15" fontWeight="900" textAnchor="middle">1F ホール</text>
                  <text x="530" y="143" fill="#B45309" fontSize="9.5" fontWeight="800" textAnchor="middle">売店・自販機・案内所</text>

                  <rect x="630" y="88" width="130" height="70" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                  <text x="695" y="127" fill="#1E293B" fontSize="12" fontWeight="900" textAnchor="middle">工芸教室</text>

                  <rect x="760" y="88" width="105" height="70" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                  <text x="812" y="127" fill="#1E293B" fontSize="12" fontWeight="900" textAnchor="middle">美術教室</text>

                  {/* 生徒玄関（半円弧） */}
                  <path d="M 425 194 Q 530 264 635 194" fill="#FFF7ED" stroke="#EA580C" strokeWidth="2.5" />
                  <text x="530" y="216" fill="#9A3412" fontSize="11.5" fontWeight="900" textAnchor="middle">生徒玄関（コルク部分土足厳禁）</text>

                  {/* 4. 東側棟（クラブ室・ゴミ処理室・図書室） */}
                  <rect x="230" y="215" width="75" height="315" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                  <text x="267" y="255" fill="#1E293B" fontSize="10.5" fontWeight="800" textAnchor="middle">全日制クラブ室</text>
                  <rect x="230" y="280" width="75" height="32" fill="#ECFDF5" stroke="#059669" strokeWidth="2" />
                  <text x="267" y="300" fill="#065F46" fontSize="10" fontWeight="900" textAnchor="middle">♻️ ゴミ処理室</text>
                  <text x="267" y="365" fill="#475569" fontSize="10" fontWeight="700" textAnchor="middle">ボイラー・水槽室</text>
                  <text x="267" y="450" fill="#475569" fontSize="10" fontWeight="700" textAnchor="middle">電気室</text>

                  <rect x="337" y="235" width="78" height="275" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
                  <text x="376" y="375" fill="#1E40AF" fontSize="13" fontWeight="900" textAnchor="middle">図書室</text>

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

                  {/* 6. 西側棟（校長室・事務室・相談室・保健室・食堂・資料展示室） */}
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

                  {/* 7. 階段＆男女別トイレ（実図面通り正確に配置） */}
                  {showFacilities && (
                    <g>
                      {/* 4箇所の階段 + シンデレラ階段 */}
                      {renderStairs(268, 200, '南東階段')}
                      {renderStairs(268, 512, '北東階段')}
                      {renderStairs(792, 200, '南西階段')}
                      {renderStairs(792, 512, '北西階段')}
                      {renderStairs(605, 146, 'シンデレラ階段')}

                      {/* 東側生徒便所（左: 女 / 右: 男） */}
                      {renderRestroomPair(376, 208, '女', '男')}
                      {/* 西側生徒便所（左: 男 / 右: 女） */}
                      {renderRestroomPair(686, 208, '男', '女')}
                      {/* 西側職員便所（上: 男 / 下: 女） */}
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
                  {/* 廊下ベース構造 */}
                  <rect x="200" y="158" width="640" height="36" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
                  <rect x="305" y="158" width="32" height="342" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
                  <rect x="703" y="158" width="32" height="342" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
                  <rect x="305" y="476" width="430" height="24" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />

                  {/* 北側棟 */}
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

                  {/* 東側実験棟（化学・生物・物理・地学） */}
                  <rect x="220" y="218" width="85" height="265" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
                  <text x="262" y="275" fill="#1E40AF" fontSize="12" fontWeight="900" textAnchor="middle">化学教室</text>
                  <line x1="220" y1="350" x2="305" y2="350" stroke="#2563EB" strokeWidth="1.5" />
                  <text x="262" y="420" fill="#1E40AF" fontSize="12" fontWeight="900" textAnchor="middle">生物教室</text>

                  <rect x="337" y="235" width="82" height="240" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
                  <text x="378" y="285" fill="#1E40AF" fontSize="12" fontWeight="900" textAnchor="middle">物理教室</text>
                  <line x1="337" y1="355" x2="419" y2="355" stroke="#2563EB" strokeWidth="1.5" />
                  <text x="378" y="420" fill="#1E40AF" fontSize="12" fontWeight="900" textAnchor="middle">地学教室</text>

                  {/* 中央楕円棟（理科講義室・英語教室） */}
                  <ellipse cx="520" cy="345" rx="76" ry="48" fill="#F0FDF4" stroke="#16A34A" strokeWidth="2" />
                  <text x="520" y="350" fill="#15803D" fontSize="12" fontWeight="900" textAnchor="middle">理科講義室</text>
                  <ellipse cx="520" cy="445" rx="76" ry="44" fill="#F0FDF4" stroke="#16A34A" strokeWidth="2" />
                  <text x="520" y="450" fill="#15803D" fontSize="12" fontWeight="900" textAnchor="middle">英語教室</text>

                  {/* 西側管理棟（情報教室・進路室・全日制職員室） */}
                  <rect x="621" y="235" width="82" height="240" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                  <text x="662" y="330" fill="#1E293B" fontSize="12" fontWeight="900" textAnchor="middle">情報教室</text>

                  <rect x="735" y="218" width="85" height="265" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                  <text x="777" y="262" fill="#1E293B" fontSize="11.5" fontWeight="900" textAnchor="middle">進路室</text>
                  <line x1="735" y1="305" x2="820" y2="305" stroke="#1E293B" strokeWidth="1.5" />
                  <text x="777" y="400" fill="#1E293B" fontSize="12" fontWeight="900" textAnchor="middle">全日制職員室</text>

                  {/* 記念館研修室 */}
                  <circle cx="718" cy="545" r="36" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                  <text x="718" y="550" fill="#334155" fontSize="10" fontWeight="800" textAnchor="middle">多目的ホール</text>
                  <rect x="805" y="540" width="115" height="60" rx="6" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                  <text x="862" y="575" fill="#1E293B" fontSize="11.5" fontWeight="900" textAnchor="middle">記念館研修室</text>

                  {/* 階段＆男女別トイレ（2F実配置） */}
                  {showFacilities && (
                    <g>
                      {renderStairs(262, 200, '南東階段')}
                      {renderStairs(262, 502, '北東階段')}
                      {renderStairs(777, 200, '南西階段')}
                      {renderStairs(777, 502, '北西階段')}

                      {/* 東側生徒便所（左: 女 / 右: 男） */}
                      {renderRestroomPair(378, 208, '女', '男')}
                      {/* 西側生徒便所（左: 男 / 右: 女） */}
                      {renderRestroomPair(662, 208, '男', '女')}
                    </g>
                  )}
                </g>
              )}

              {/* ==================== 3F & 4F LAYOUT ==================== */}
              {(selectedFloor === 3 || selectedFloor === 4) && (
                <g>
                  {/* 廊下ベース構造（北側横廊下＋東西縦廊下＋南側連絡通路） */}
                  <rect x="175" y="158" width="690" height="36" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
                  <rect x="295" y="158" width="32" height="342" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
                  <rect x="713" y="158" width="32" height="342" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
                  <rect x="295" y="474" width="450" height="24" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />

                  {/* 北側教室列（108〜101 / 308〜301） */}
                  {['8', '7', '6', '5', 'HALL', '4', '3', '2', '1'].map((num, idx) => {
                    const x = 175 + idx * 76.6;
                    const isHall = num === 'HALL';
                    const roomLabel = isHall
                      ? `${selectedFloor}F ホール`
                      : selectedFloor === 3
                      ? `10${num} (3F)`
                      : `30${num} (4F)`;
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

                  {/* 東側特別教室 */}
                  <rect x="205" y="218" width="90" height="265" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                  <text x="250" y="295" fill="#1E293B" fontSize="11.5" fontWeight="900" textAnchor="middle">
                    {selectedFloor === 3 ? '調理教室' : '多目的教室4B'}
                  </text>
                  <line x1="205" y1="350" x2="295" y2="350" stroke="#1E293B" strokeWidth="1.5" />
                  <text x="250" y="420" fill="#1E293B" fontSize="11.5" fontWeight="900" textAnchor="middle">
                    {selectedFloor === 3 ? '被服教室' : '特別教室'}
                  </text>

                  {/* 中央吹き抜け・テラス・視聴覚室・音楽室 */}
                  <rect x="335" y="220" width="370" height="175" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="5 4" />
                  <text x="368" y="305" fill="#475569" fontSize="11" fontWeight="800" textAnchor="middle">テラス</text>
                  <text x="672" y="305" fill="#475569" fontSize="11" fontWeight="800" textAnchor="middle">テラス</text>

                  <ellipse cx="520" cy="348" rx="76" ry="46" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
                  <text x="520" y="353" fill="#1E40AF" fontSize="12" fontWeight="900" textAnchor="middle">
                    {selectedFloor === 3 ? '第1視聴覚室' : '第2視聴覚室'}
                  </text>

                  <ellipse cx="520" cy="445" rx="76" ry="44" fill="#FDF2F8" stroke="#DB2777" strokeWidth="2" />
                  <text x="520" y="450" fill="#9D174D" fontSize="12" fontWeight="900" textAnchor="middle">音楽教室</text>

                  {/* 西側棟 */}
                  <rect x="745" y="218" width="90" height="265" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                  <text x="790" y="285" fill="#1E293B" fontSize="11" fontWeight="800" textAnchor="middle">
                    {selectedFloor === 3 ? '定時制職員室' : '講義室'}
                  </text>
                  <line x1="745" y1="350" x2="835" y2="350" stroke="#1E293B" strokeWidth="1.5" />
                  <text x="790" y="420" fill="#1E293B" fontSize="11.5" fontWeight="900" textAnchor="middle">社会科教室</text>

                  {/* 階段＆男女別トイレ（3F・4F実配置） */}
                  {showFacilities && (
                    <g>
                      {renderStairs(250, 200, '南東階段')}
                      {renderStairs(250, 502, '北東階段')}
                      {renderStairs(790, 200, '南西階段')}
                      {renderStairs(790, 502, '北西階段')}

                      {/* 東側生徒便所（左: 女子 / 右: 男子） */}
                      {renderRestroomPair(375, 208, '女', '男')}
                      {/* 西側生徒便所（左: 男子 / 右: 女子） */}
                      {renderRestroomPair(665, 208, '男', '女')}
                    </g>
                  )}
                </g>
              )}

              {/* ==================== 5F LAYOUT ==================== */}
              {selectedFloor === 5 && (
                <g>
                  {/* 5Fメイン廊下（薄黄色 #FEF9C3） */}
                  <rect x="145" y="340" width="750" height="42" rx="6" fill="#FEF9C3" stroke="#94A3B8" strokeWidth="2" />
                  <text x="520" y="366" fill="#78350F" fontSize="11" fontWeight="800" textAnchor="middle">
                    5F メイン廊下（201〜208教室・飲食会場）
                  </text>

                  {[
                    { label: '多目的5B', type: 'room' },
                    { label: '208', type: 'room' },
                    { label: '207', type: 'room' },
                    { label: '🍽️ 飲食会場', type: 'dining' },
                    { label: '5F ホール', type: 'hall' },
                    { label: '🍽️ 飲食会場', type: 'dining' },
                    { label: '203', type: 'room' },
                    { label: '202', type: 'room' },
                    { label: '201 / 多目的5A', type: 'room' }
                  ].map((cell, idx) => {
                    const x = 145 + idx * 83.3;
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
                          y="225"
                          width="81"
                          height="115"
                          rx="6"
                          fill={fill}
                          stroke={stroke}
                          strokeWidth="2.5"
                        />
                        <text x={x + 40.5} y="288" fill="#0F172A" fontSize="11" fontWeight="900" textAnchor="middle">
                          {cell.label}
                        </text>
                      </g>
                    );
                  })}

                  {/* 階段＆男女別トイレ（5F実配置：東側 女・男 / 西側 男・女） */}
                  {showFacilities && (
                    <g>
                      {renderStairs(245, 405, '南東階段')}
                      {renderRestroomPair(355, 405, '女', '男')}

                      {renderRestroomPair(685, 405, '男', '女')}
                      {renderStairs(795, 405, '南西階段')}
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

