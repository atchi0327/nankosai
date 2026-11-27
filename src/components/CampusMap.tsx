import React, { useState, useRef, useEffect } from 'react';
import { Booth, Building, FacilityMarker, CongestionLevel } from '../types';
import { CongestionBadge, getCongestionConfig } from './CongestionBadge';
import {
  MapPin,
  Building2,
  Navigation,
  Layers,
  Sparkles,
  Info,
  Clock,
  Heart,
  Edit3,
  Search,
  CheckCircle2,
  Shield,
  Coffee,
  Trash2,
  HelpCircle,
  Maximize2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Image as ImageIcon,
  Move,
  Upload,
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
  buildings,
  facilities,
  selectedBoothId,
  onSelectBooth,
  onOpenBoothManager,
  onCollectStamp,
  favorites,
  onToggleFavorite
}) => {
  const [selectedView, setSelectedView] = useState<string>('building-1'); // 'building-1' | 'gym' | 'courtyard' | 'all'
  const [selectedFloor, setSelectedFloor] = useState<number>(1);
  const [showFacilities, setShowFacilities] = useState<boolean>(true);
  const [showEvacuationRoutes, setShowEvacuationRoutes] = useState<boolean>(false);
  const [mapMode, setMapMode] = useState<'vector' | 'image'>('vector');
  const [customFloorMapUrl, setCustomFloorMapUrl] = useState<string | null>(null);

  // Pan and Zoom state
  const [scale, setScale] = useState<number>(1);
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartDistRef = useRef<number | null>(null);
  const touchCenterRef = useRef<{ x: number; y: number } | null>(null);

  const activeBuilding = buildings.find((b) => b.id === selectedView);
  const currentBooth = booths.find((b) => b.id === selectedBoothId);

  // Native non-passive Wheel Event & Touch Pinch Handler for desktop wheel / trackpad / mobile
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleWheelNative = (e: WheelEvent) => {
      e.preventDefault();
      
      const rect = el.getBoundingClientRect();
      const cursorX = e.clientX - rect.left - rect.width / 2;
      const cursorY = e.clientY - rect.top - rect.height / 2;

      // Sensitivity: Ctrl+Wheel (Pinch) or standard mouse wheel
      const zoomIntensity = e.ctrlKey ? 0.01 : 0.0018;
      const zoomDelta = -e.deltaY * zoomIntensity;
      
      setScale((prevScale) => {
        const newScale = Math.min(Math.max(prevScale * (1 + zoomDelta), 0.5), 4.0);
        const scaleRatio = newScale / prevScale;
        
        // Adjust position so zoom centers around cursor
        setPosition((prevPos) => ({
          x: cursorX - (cursorX - prevPos.x) * scaleRatio,
          y: cursorY - (cursorY - prevPos.y) * scaleRatio
        }));
        
        return newScale;
      });
    };

    el.addEventListener('wheel', handleWheelNative, { passive: false });
    return () => {
      el.removeEventListener('wheel', handleWheelNative);
    };
  }, []);

  // Zoom handlers
  const handleZoomIn = () => {
    setScale((prev) => Math.min(prev * 1.25, 4.0));
  };

  const handleZoomOut = () => {
    setScale((prev) => Math.max(prev * 0.8, 0.5));
  };

  const handleResetZoom = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  // Mouse Drag Handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y
    };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPosition({
      x: e.clientX - dragStartRef.current.x,
      y: e.clientY - dragStartRef.current.y
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Touch Handlers for Mobile (Single finger pan & two finger pinch)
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
      const dist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
      touchStartDistRef.current = dist;
      touchCenterRef.current = {
        x: (t1.clientX + t2.clientX) / 2,
        y: (t1.clientY + t2.clientY) / 2
      };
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
        setScale((prev) => Math.min(Math.max(prev * diff, 0.5), 4.0));
        touchStartDistRef.current = dist;
      }
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    touchStartDistRef.current = null;
    touchCenterRef.current = null;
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

  // Image Upload Handler
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setCustomFloorMapUrl(url);
      setMapMode('image');
      handleResetZoom();
    }
  };

  // Filter booths visible on current map view & floor
  const visibleBooths = booths.filter((booth) => {
    if (selectedView === 'gym') {
      return booth.buildingId === 'gym' || booth.locationName.includes('体育館');
    }
    if (selectedView === 'courtyard') {
      return booth.buildingId === 'courtyard' || booth.locationName.includes('屋台') || booth.locationName.includes('前庭') || booth.locationName.includes('中庭');
    }
    // 校舎（1F〜5F）表示時は選択階と一致するブースを表示
    return (booth.floor || 1) === selectedFloor;
  });

  const visibleFacilities = facilities.filter((fac) => {
    if (!showFacilities) return false;
    if (selectedView === 'gym') {
      return fac.buildingId === 'gym' || (fac.floor || 1) === 1;
    }
    return (fac.floor || 1) === selectedFloor;
  });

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

        {/* Area Quick Shortcuts */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none pt-2 border-t border-slate-100">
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
            <span>第1・第2体育館（1F左）</span>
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
            <span>前庭・屋外屋台（1F中央）</span>
          </button>
        </div>

        {/* Map Mode, Facility & Evacuation Route Controls */}
        <div className="flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setMapMode('vector')}
              className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 transition-all cursor-pointer ${
                mapMode === 'vector'
                  ? 'bg-white text-[#2F2F2F] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Navigation className="w-3.5 h-3.5 text-[#4ECDC4]" />
              <span>校舎案内図（{selectedFloor}F）</span>
            </button>
            <button
              onClick={() => setMapMode('image')}
              className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 transition-all cursor-pointer ${
                mapMode === 'image'
                  ? 'bg-white text-[#2F2F2F] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5 text-[#FF6B6B]" />
              <span>カスタム画像表示</span>
            </button>
          </div>

          {mapMode === 'image' && (
            <label className="cursor-pointer px-3 py-1.5 bg-[#FFE66D] hover:bg-[#fff085] text-[#8B4513] rounded-xl font-bold flex items-center gap-1 shadow-xs border border-[#8B4513]/10">
              <Upload className="w-3.5 h-3.5" />
              <span>案内図画像をアップロード</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>
          )}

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
              <span>トイレ・保健室・飲食会場</span>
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
              <span>避難経路・消火器表示</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Map Canvas with Drag & Zoom Controls */}
      <div className="relative bg-[#0F2027] rounded-3xl overflow-hidden shadow-xl border-4 border-[#4ECDC4] min-h-[420px] sm:min-h-[500px] select-none">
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
            {selectedFloor}F 案内図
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
          className={`w-full h-[460px] sm:h-[540px] flex items-center justify-center overflow-hidden touch-none select-none cursor-${
            isDragging ? 'grabbing' : 'grab'
          }`}
        >
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#203a43_1px,transparent_1px),linear-gradient(to_bottom,#203a43_1px,transparent_1px)] bg-[size:32px_32px] opacity-40 pointer-events-none"></div>

          <div
            style={{
              transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
              transformOrigin: 'center center',
              transition: isDragging ? 'none' : 'transform 0.15s ease-out'
            }}
            className="w-full h-full flex items-center justify-center"
          >
            {mapMode === 'vector' ? (
              /* 札幌南高校 1F〜5F 実建築レイアウト SVG */
              <svg
                viewBox="0 0 1000 660"
                className="w-full h-full max-h-[600px] object-contain p-2 sm:p-4 z-10"
              >
                <defs>
                  <filter id="glow-pin" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx="0" dy="4" stdDeviation="4" floodOpacity="0.5" />
                  </filter>
                  <marker id="evac-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#EF4444" />
                  </marker>
                </defs>

                {/* Base Campus Frame */}
                <rect x="20" y="20" width="960" height="620" rx="24" fill="#F8FAFC" stroke="#4ECDC4" strokeWidth="4" />

                {/* Floor Watermark */}
                <text x="55" y="75" fill="#0F172A" fontSize="34" fontWeight="900">
                  {selectedFloor}F
                </text>
                <text x="115" y="72" fill="#475569" fontSize="13" fontWeight="800">
                  北海道札幌南高等学校 校舎案内図
                </text>

                {/* ==================== 1F LAYOUT ==================== */}
                {selectedFloor === 1 && (
                  <g>
                    {/* 第2体育館 (左上) */}
                    <rect
                      x="55"
                      y="95"
                      width="115"
                      height="110"
                      rx="6"
                      fill={selectedView === 'gym' ? '#FEF2F2' : '#E2E8F0'}
                      stroke="#334155"
                      strokeWidth="2.5"
                    />
                    <text x="112" y="142" fill="#0F172A" fontSize="13" fontWeight="900" textAnchor="middle">第2体育館</text>
                    <text x="112" y="160" fill="#B91C1C" fontSize="10" fontWeight="800" textAnchor="middle">飲食会場・食品バザー</text>

                    {/* 柔剣道場 (左中) */}
                    <rect x="55" y="225" width="115" height="65" rx="6" fill="#F1F5F9" stroke="#334155" strokeWidth="2" />
                    <text x="112" y="262" fill="#334155" fontSize="12" fontWeight="800" textAnchor="middle">柔剣道場</text>

                    {/* 第1体育館 (左下) */}
                    <rect
                      x="55"
                      y="310"
                      width="135"
                      height="210"
                      rx="8"
                      fill={selectedView === 'gym' ? '#FEE2E2' : '#E2E8F0'}
                      stroke={selectedView === 'gym' ? '#EF4444' : '#334155'}
                      strokeWidth="3"
                    />
                    <rect x="65" y="325" width="24" height="180" rx="4" fill="#EF4444" opacity="0.85" />
                    <text x="135" y="408" fill="#0F172A" fontSize="14" fontWeight="900" textAnchor="middle">第1体育館</text>
                    <text x="135" y="428" fill="#DC2626" fontSize="11" fontWeight="800" textAnchor="middle">メインステージ</text>

                    {/* 渡り廊下 */}
                    <rect x="170" y="165" width="55" height="25" fill="#CBD5E1" stroke="#334155" strokeWidth="1.5" />
                    <rect x="190" y="340" width="45" height="22" fill="#CBD5E1" stroke="#334155" strokeWidth="1.5" />

                    {/* 北側棟（書道教室・ホール・工芸・美術） */}
                    <rect x="225" y="95" width="600" height="75" rx="6" fill="#FFFFFF" stroke="#334155" strokeWidth="2.5" />
                    <line x1="305" y1="95" x2="305" y2="170" stroke="#334155" strokeWidth="1.5" />
                    <text x="265" y="137" fill="#1E293B" fontSize="11" fontWeight="800" textAnchor="middle">体育職員室</text>

                    <line x1="405" y1="95" x2="405" y2="170" stroke="#334155" strokeWidth="1.5" />
                    <text x="355" y="137" fill="#1E293B" fontSize="12" fontWeight="900" textAnchor="middle">書道教室</text>

                    {/* 中央半円ホール */}
                    <path d="M 435 170 A 90 75 0 0 1 615 170 Z" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
                    <text x="525" y="135" fill="#92400E" fontSize="15" fontWeight="900" textAnchor="middle">1F ホール</text>
                    <text x="525" y="153" fill="#B45309" fontSize="10" fontWeight="700" textAnchor="middle">案内所・投票所・シンデレラ階段</text>

                    <line x1="650" y1="95" x2="650" y2="170" stroke="#334155" strokeWidth="1.5" />
                    <line x1="750" y1="95" x2="750" y2="170" stroke="#334155" strokeWidth="1.5" />
                    <text x="700" y="137" fill="#1E293B" fontSize="12" fontWeight="900" textAnchor="middle">工芸教室</text>
                    <text x="788" y="137" fill="#1E293B" fontSize="12" fontWeight="900" textAnchor="middle">美術教室</text>

                    {/* 生徒玄関（半円弧） */}
                    <path d="M 420 205 Q 525 270 630 205" fill="none" stroke="#334155" strokeWidth="3" />
                    <text x="525" y="225" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">生徒玄関（コルク部分土足厳禁）</text>

                    {/* 東側棟（クラブ室・ゴミ処理室・図書室） */}
                    <rect x="235" y="210" width="75" height="310" fill="#FFFFFF" stroke="#334155" strokeWidth="2" />
                    <text x="272" y="265" fill="#1E293B" fontSize="10" fontWeight="800" textAnchor="middle">クラブ室</text>
                    <rect x="235" y="285" width="75" height="28" fill="#ECFDF5" stroke="#059669" strokeWidth="1.5" />
                    <text x="272" y="303" fill="#065F46" fontSize="9.5" fontWeight="900" textAnchor="middle">ゴミ処理室</text>
                    <text x="272" y="365" fill="#475569" fontSize="10" fontWeight="700" textAnchor="middle">ボイラー・電気室</text>

                    <rect x="330" y="240" width="75" height="260" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
                    <text x="367" y="375" fill="#1E40AF" fontSize="13" fontWeight="900" textAnchor="middle">図書室</text>

                    {/* 中央楕円ロータリー・屋外屋台エリア */}
                    <ellipse
                      cx="525"
                      cy="395"
                      rx="75"
                      ry="110"
                      fill={selectedView === 'courtyard' ? '#D1FAE5' : '#F1F5F9'}
                      stroke="#059669"
                      strokeWidth="2.5"
                      strokeDasharray="6 4"
                    />
                    <text x="525" y="390" fill="#065F46" fontSize="12" fontWeight="900" textAnchor="middle">正面ロータリー</text>
                    <text x="525" y="408" fill="#047857" fontSize="10" fontWeight="800" textAnchor="middle">屋外屋台エリア</text>

                    {/* 西側棟（校長室・事務室・保健室・食堂・資料展示室） */}
                    <rect x="645" y="240" width="75" height="260" fill="#FFFFFF" stroke="#334155" strokeWidth="2" />
                    <text x="682" y="290" fill="#1E293B" fontSize="11" fontWeight="800" textAnchor="middle">校長室</text>
                    <line x1="645" y1="330" x2="720" y2="330" stroke="#334155" strokeWidth="1.5" />
                    <text x="682" y="390" fill="#1E293B" fontSize="12" fontWeight="900" textAnchor="middle">事務室</text>

                    <rect x="740" y="210" width="75" height="310" fill="#FFFFFF" stroke="#334155" strokeWidth="2" />
                    <rect x="740" y="280" width="75" height="45" fill="#FEF2F2" stroke="#DC2626" strokeWidth="1.5" />
                    <text x="777" y="307" fill="#B91C1C" fontSize="11" fontWeight="900" textAnchor="middle">保健室</text>
                    <text x="777" y="365" fill="#334155" fontSize="10" fontWeight="800" textAnchor="middle">会議室D</text>

                    {/* 食堂・資料展示室（右下円形・付属棟） */}
                    <circle cx="715" cy="545" r="42" fill="#FFFBEB" stroke="#D97706" strokeWidth="2" />
                    <text x="715" y="550" fill="#92400E" fontSize="12" fontWeight="900" textAnchor="middle">食堂</text>
                    <rect x="815" y="535" width="110" height="65" rx="6" fill="#F1F5F9" stroke="#334155" strokeWidth="2" />
                    <text x="870" y="572" fill="#1E293B" fontSize="11" fontWeight="800" textAnchor="middle">資料展示室</text>

                    {/* 避難経路オーバーレイ（1F避難要領に基づく赤矢印） */}
                    {showEvacuationRoutes && (
                      <g>
                        <path d="M 525 160 L 525 85" stroke="#EF4444" strokeWidth="4" markerEnd="url(#evac-arrow)" />
                        <path d="M 480 230 L 430 330" stroke="#EF4444" strokeWidth="4" markerEnd="url(#evac-arrow)" />
                        <path d="M 570 230 L 620 330" stroke="#EF4444" strokeWidth="4" markerEnd="url(#evac-arrow)" />
                        <path d="M 410 185 L 180 185 L 112 85" stroke="#EF4444" strokeWidth="4" fill="none" markerEnd="url(#evac-arrow)" />
                        <path d="M 320 450 L 320 560" stroke="#EF4444" strokeWidth="4" markerEnd="url(#evac-arrow)" />
                        <path d="M 635 450 L 635 560" stroke="#EF4444" strokeWidth="4" markerEnd="url(#evac-arrow)" />
                        <rect x="330" y="570" width="340" height="32" rx="10" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2" />
                        <text x="500" y="591" fill="#991B1B" fontSize="12" fontWeight="900" textAnchor="middle">
                          🚨 避難場所：陸上グラウンド（男女各1列・2列整列）
                        </text>
                      </g>
                    )}
                  </g>
                )}

                {/* ==================== 2F LAYOUT ==================== */}
                {selectedFloor === 2 && (
                  <g>
                    {/* 北側棟（生徒会室・放送室・作法室・ホール吹き抜け・会議室・学習室） */}
                    <rect x="210" y="95" width="580" height="75" rx="6" fill="#FFFFFF" stroke="#334155" strokeWidth="2.5" />
                    <text x="255" y="128" fill="#1E293B" fontSize="10.5" fontWeight="900" textAnchor="middle">全日制生徒会室</text>
                    <text x="255" y="154" fill="#475569" fontSize="10" fontWeight="800" textAnchor="middle">放送室</text>
                    <line x1="305" y1="95" x2="305" y2="170" stroke="#334155" strokeWidth="1.5" />
                    <text x="370" y="137" fill="#1E293B" fontSize="11" fontWeight="800" textAnchor="middle">作法室・準備室</text>

                    <path d="M 435 170 A 85 65 0 0 1 605 170 Z" fill="#F1F5F9" stroke="#64748B" strokeWidth="2" strokeDasharray="4 3" />
                    <text x="520" y="142" fill="#475569" fontSize="13" fontWeight="900" textAnchor="middle">2F ホール</text>

                    <line x1="630" y1="95" x2="630" y2="170" stroke="#334155" strokeWidth="1.5" />
                    <text x="680" y="137" fill="#1E293B" fontSize="11" fontWeight="800" textAnchor="middle">会議室 A・B・C</text>
                    <line x1="730" y1="95" x2="730" y2="170" stroke="#334155" strokeWidth="1.5" />
                    <text x="760" y="137" fill="#1E293B" fontSize="11" fontWeight="900" textAnchor="middle">学習室</text>

                    {/* 東側実験棟（化学・生物・物理・地学） */}
                    <rect x="225" y="220" width="80" height="270" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
                    <text x="265" y="275" fill="#1E40AF" fontSize="12" fontWeight="900" textAnchor="middle">化学教室</text>
                    <line x1="225" y1="350" x2="305" y2="350" stroke="#2563EB" strokeWidth="1.5" />
                    <text x="265" y="425" fill="#1E40AF" fontSize="12" fontWeight="900" textAnchor="middle">生物教室</text>

                    <rect x="325" y="220" width="80" height="270" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
                    <text x="365" y="275" fill="#1E40AF" fontSize="12" fontWeight="900" textAnchor="middle">物理教室</text>
                    <line x1="325" y1="350" x2="405" y2="350" stroke="#2563EB" strokeWidth="1.5" />
                    <text x="365" y="425" fill="#1E40AF" fontSize="12" fontWeight="900" textAnchor="middle">地学教室</text>

                    {/* 中央楕円棟（理科講義室・英語教室） */}
                    <ellipse cx="520" cy="360" rx="75" ry="50" fill="#F0FDF4" stroke="#16A34A" strokeWidth="2" />
                    <text x="520" y="365" fill="#15803D" fontSize="12" fontWeight="900" textAnchor="middle">理科講義室</text>
                    <ellipse cx="520" cy="465" rx="75" ry="48" fill="#F0FDF4" stroke="#16A34A" strokeWidth="2" />
                    <text x="520" y="470" fill="#15803D" fontSize="12" fontWeight="900" textAnchor="middle">英語教室</text>

                    {/* 西側管理棟（情報教室・進路室・全日制職員室） */}
                    <rect x="635" y="220" width="80" height="270" fill="#FFFFFF" stroke="#334155" strokeWidth="2" />
                    <text x="675" y="310" fill="#1E293B" fontSize="12" fontWeight="900" textAnchor="middle">情報教室</text>

                    <rect x="735" y="220" width="80" height="270" fill="#FFFFFF" stroke="#334155" strokeWidth="2" />
                    <text x="775" y="265" fill="#1E293B" fontSize="11.5" fontWeight="900" textAnchor="middle">進路室</text>
                    <line x1="735" y1="310" x2="815" y2="310" stroke="#334155" strokeWidth="1.5" />
                    <text x="775" y="405" fill="#1E293B" fontSize="12" fontWeight="900" textAnchor="middle">全日制職員室</text>

                    {/* 記念館研修室（右下） */}
                    <circle cx="715" cy="535" r="36" fill="#F8FAFC" stroke="#334155" strokeWidth="2" />
                    <text x="715" y="540" fill="#334155" fontSize="10" fontWeight="800" textAnchor="middle">多目的ホール</text>
                    <rect x="805" y="535" width="110" height="60" rx="6" fill="#F1F5F9" stroke="#334155" strokeWidth="2" />
                    <text x="860" y="570" fill="#1E293B" fontSize="11.5" fontWeight="900" textAnchor="middle">記念館研修室</text>
                  </g>
                )}

                {/* ==================== 3F & 4F LAYOUT ==================== */}
                {(selectedFloor === 3 || selectedFloor === 4) && (
                  <g>
                    {/* 北側教室列（108〜101 / 308〜301） */}
                    {['8', '7', '6', '5', 'HALL', '4', '3', '2', '1'].map((num, idx) => {
                      const x = 180 + idx * 72;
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
                            y="95"
                            width="70"
                            height="75"
                            fill={isHall ? '#FEF3C7' : '#FFFFFF'}
                            stroke="#334155"
                            strokeWidth="2"
                          />
                          <text x={x + 35} y="137" fill="#0F172A" fontSize="11" fontWeight="900" textAnchor="middle">
                            {roomLabel}
                          </text>
                        </g>
                      );
                    })}

                    {/* 東側特別教室（3F:調理・被服 / 4F:多目的4B） */}
                    <rect x="210" y="215" width="85" height="270" fill="#FFFFFF" stroke="#334155" strokeWidth="2" />
                    <text x="252" y="300" fill="#1E293B" fontSize="11.5" fontWeight="900" textAnchor="middle">
                      {selectedFloor === 3 ? '調理教室' : '多目的教室4B'}
                    </text>
                    <line x1="210" y1="355" x2="295" y2="355" stroke="#334155" strokeWidth="1.5" />
                    <text x="252" y="425" fill="#1E293B" fontSize="11.5" fontWeight="900" textAnchor="middle">
                      {selectedFloor === 3 ? '被服教室' : '特別教室'}
                    </text>

                    {/* 中央吹き抜け・テラス・視聴覚室・音楽室 */}
                    <rect x="335" y="215" width="330" height="190" fill="#F1F5F9" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="5 4" />
                    <text x="365" y="310" fill="#475569" fontSize="11" fontWeight="800" textAnchor="middle">テラス</text>
                    <text x="635" y="310" fill="#475569" fontSize="11" fontWeight="800" textAnchor="middle">テラス</text>

                    <ellipse cx="500" cy="365" rx="75" ry="48" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
                    <text x="500" y="370" fill="#1E40AF" fontSize="12" fontWeight="900" textAnchor="middle">
                      {selectedFloor === 3 ? '第1視聴覚室' : '第2視聴覚室'}
                    </text>

                    <ellipse cx="500" cy="465" rx="75" ry="46" fill="#FDF2F8" stroke="#DB2777" strokeWidth="2" />
                    <text x="500" y="470" fill="#9D174D" fontSize="12" fontWeight="900" textAnchor="middle">音楽教室</text>

                    {/* 西側棟（定時制職員室・社会科教室） */}
                    <rect x="705" y="215" width="85" height="270" fill="#FFFFFF" stroke="#334155" strokeWidth="2" />
                    <text x="747" y="285" fill="#1E293B" fontSize="11" fontWeight="800" textAnchor="middle">
                      {selectedFloor === 3 ? '定時制職員室' : '講義室'}
                    </text>
                    <line x1="705" y1="355" x2="790" y2="355" stroke="#334155" strokeWidth="1.5" />
                    <text x="747" y="425" fill="#1E293B" fontSize="11.5" fontWeight="900" textAnchor="middle">社会科教室</text>
                  </g>
                )}

                {/* ==================== 5F LAYOUT ==================== */}
                {selectedFloor === 5 && (
                  <g>
                    <text x="500" y="195" fill="#475569" fontSize="13" fontWeight="800" textAnchor="middle">
                      5階 フロアマップ（201〜208教室・飲食会場）
                    </text>
                    {[
                      { label: '多目的5B', type: 'room' },
                      { label: '208', type: 'room' },
                      { label: '207', type: 'room' },
                      { label: '飲食会場', type: 'dining' },
                      { label: '5F ホール', type: 'hall' },
                      { label: '飲食会場', type: 'dining' },
                      { label: '203', type: 'room' },
                      { label: '202', type: 'room' },
                      { label: '201 / 多目的5A', type: 'room' }
                    ].map((cell, idx) => {
                      const x = 145 + idx * 80;
                      const fill =
                        cell.type === 'dining'
                          ? '#FEF3C7'
                          : cell.type === 'hall'
                          ? '#E0F2FE'
                          : '#FFFFFF';
                      const stroke = cell.type === 'dining' ? '#D97706' : '#334155';
                      return (
                        <g key={idx}>
                          <rect
                            x={x}
                            y="240"
                            width="78"
                            height="110"
                            rx="6"
                            fill={fill}
                            stroke={stroke}
                            strokeWidth="2.5"
                          />
                          <text x={x + 39} y="300" fill="#0F172A" fontSize="11" fontWeight="900" textAnchor="middle">
                            {cell.label}
                          </text>
                        </g>
                      );
                    })}
                    {/* 階段・トイレ表示 */}
                    <rect x="235" y="365" width="130" height="42" rx="6" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.5" />
                    <text x="300" y="391" fill="#475569" fontSize="11" fontWeight="800" textAnchor="middle">東階段・生徒便所</text>
                    <rect x="635" y="365" width="130" height="42" rx="6" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.5" />
                    <text x="700" y="391" fill="#475569" fontSize="11" fontWeight="800" textAnchor="middle">西階段・生徒便所</text>
                  </g>
                )}

                {/* Facilities on Map */}
                {visibleFacilities.map((fac) => {
                  const posX = (fac.mapCoordinates.x / 100) * 900 + 50;
                  const posY = (fac.mapCoordinates.y / 100) * 560 + 50;
                  return (
                    <g key={fac.id} transform={`translate(${posX}, ${posY})`}>
                      <circle r="15" fill="#ffffff" stroke="#0D9488" strokeWidth="2.5" filter="url(#glow-pin)" />
                      <text x="0" y="5" fontSize="13" textAnchor="middle">
                        {fac.type === 'restroom' ? '🚻' : fac.type === 'first_aid' ? '🩹' : fac.type === 'trash' ? '♻️' : 'ℹ️'}
                      </text>
                    </g>
                  );
                })}

                {/* Interactive Dynamic Congestion Pins for Booths */}
                {visibleBooths.map((booth) => {
                  const config = getCongestionConfig(booth.congestion);
                  const posX = (booth.mapCoordinates.x / 100) * 900 + 50;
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
            ) : (
              /* Custom Floor Map / Campus Blueprint Image Mode */
              <div className="w-full h-full flex flex-col items-center justify-center p-4">
                {customFloorMapUrl ? (
                  <img
                    src={customFloorMapUrl}
                    alt="校内図・フロアマップ"
                    className="max-w-full max-h-[500px] object-contain rounded-2xl shadow-2xl border-2 border-white/30"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="text-center p-8 bg-slate-900/80 rounded-2xl border-2 border-dashed border-slate-600 text-white max-w-md space-y-3">
                    <ImageIcon className="w-12 h-12 text-[#FFE66D] mx-auto opacity-80" />
                    <h4 className="font-bold text-base">校内図（フロアマップ画像）</h4>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      学校から配布された校内案内図・フロア図画像をアップロードして、拡大縮小や移動しながら確認できます。
                    </p>
                    <label className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#FF6B6B] hover:bg-[#ff5252] text-white rounded-xl text-xs font-bold cursor-pointer transition-all shadow-md active:scale-95">
                      <Upload className="w-4 h-4" />
                      <span>校内図画像をアップロード</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                )}
              </div>
            )}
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

