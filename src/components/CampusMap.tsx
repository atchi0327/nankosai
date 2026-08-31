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
  Upload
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
  const [selectedView, setSelectedView] = useState<string>('all'); // 'all' | 'building-1' | 'building-2' | 'gym' | 'courtyard'
  const [selectedFloor, setSelectedFloor] = useState<number>(1);
  const [showFacilities, setShowFacilities] = useState<boolean>(true);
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
    if (bId === 'building-1') setSelectedFloor(1);
    else if (bId === 'building-2') setSelectedFloor(1);
    else setSelectedFloor(1);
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

  // Filter booths visible on current map view
  const visibleBooths = booths.filter((booth) => {
    if (selectedView === 'all') return true;
    if (booth.buildingId !== selectedView) return false;
    if (activeBuilding && activeBuilding.floors.length > 1 && booth.floor !== selectedFloor) return false;
    return true;
  });

  const visibleFacilities = facilities.filter((fac) => {
    if (!showFacilities) return false;
    if (selectedView === 'all') return true;
    if (fac.buildingId !== selectedView) return false;
    if (activeBuilding && activeBuilding.floors.length > 1 && fac.floor !== selectedFloor) return false;
    return true;
  });

  return (
    <div id="campus-map-container" className="space-y-4">
      {/* Top Controls: View Selector & Floor Tabs */}
      <div className="bg-white rounded-2xl p-3.5 sm:p-5 border-4 border-[#4ECDC4] shadow-md space-y-3.5">
        {/* Main Building Selectors */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            id="map-tab-all"
            onClick={() => handleBuildingChange('all')}
            className={`px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl text-xs sm:text-sm font-black flex items-center gap-1.5 whitespace-nowrap transition-all ${
              selectedView === 'all'
                ? 'bg-[#FF6B6B] text-white shadow-md scale-102 border-2 border-white'
                : 'bg-[#F7FFF7] text-[#2F2F2F] hover:bg-[#E8F8F5] border border-slate-200'
            }`}
          >
            <Navigation className="w-4 h-4 text-[#FFE66D]" />
            <span>全体校内マップ</span>
          </button>

          {buildings.map((b) => (
            <button
              key={b.id}
              id={`map-tab-${b.id}`}
              onClick={() => handleBuildingChange(b.id)}
              className={`px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl text-xs sm:text-sm font-black flex items-center gap-1.5 whitespace-nowrap transition-all ${
                selectedView === b.id
                  ? 'bg-[#4ECDC4] text-white shadow-md scale-102 border-2 border-white'
                  : 'bg-[#F7FFF7] text-[#2F2F2F] hover:bg-[#E8F8F5] border border-slate-200'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>{b.name}</span>
            </button>
          ))}
        </div>

        {/* Floor Tabs if building has multiple floors */}
        {activeBuilding && activeBuilding.floors.length > 1 && (
          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <span className="text-xs font-bold text-[#2F2F2F] flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-[#FF6B6B]" />
              フロア切り替え:
            </span>
            <div className="flex items-center gap-1.5 bg-[#F7FFF7] p-1 rounded-xl border border-[#4ECDC4]/40">
              {activeBuilding.floors.map((floor) => (
                <button
                  key={floor}
                  id={`floor-btn-${floor}`}
                  onClick={() => {
                    soundManager.playPop();
                    setSelectedFloor(floor);
                  }}
                  className={`px-3.5 py-1 rounded-lg text-xs font-bold transition-all ${
                    selectedFloor === floor
                      ? 'bg-[#4ECDC4] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {floor}F
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Map Mode & Zoom / Image Switch Controls */}
        <div className="flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-slate-100 text-xs">
          {/* Map Display Toggle */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setMapMode('vector')}
              className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 transition-all ${
                mapMode === 'vector'
                  ? 'bg-white text-[#2F2F2F] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Navigation className="w-3.5 h-3.5 text-[#4ECDC4]" />
              <span>インタラクティブ図</span>
            </button>
            <button
              onClick={() => setMapMode('image')}
              className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 transition-all ${
                mapMode === 'image'
                  ? 'bg-white text-[#2F2F2F] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5 text-[#FF6B6B]" />
              <span>校内図画像（フロア図）</span>
            </button>
          </div>

          {/* Upload or Change Map Image */}
          {mapMode === 'image' && (
            <label className="cursor-pointer px-3 py-1.5 bg-[#FFE66D] hover:bg-[#fff085] text-[#8B4513] rounded-xl font-bold flex items-center gap-1 shadow-xs border border-[#8B4513]/10">
              <Upload className="w-3.5 h-3.5" />
              <span>校内図画像をアップロード</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>
          )}

          {/* Facility Toggle Filter */}
          <button
            onClick={() => setShowFacilities((prev) => !prev)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all ${
              showFacilities
                ? 'bg-[#E8F8F5] text-[#00796B] border-[#4ECDC4]'
                : 'bg-[#F7FFF7] text-slate-500 border-slate-200'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>トイレ・救護室 表示</span>
          </button>
        </div>
      </div>

      {/* Main Map Canvas with Drag & Zoom Controls */}
      <div className="relative bg-[#0F2027] rounded-3xl overflow-hidden shadow-xl border-4 border-[#4ECDC4] min-h-[380px] sm:min-h-[460px] select-none">
        {/* Floating Zoom & Pan Control Bar */}
        <div className="absolute top-3 right-3 z-30 flex flex-col items-center gap-1.5 bg-[#2F2F2F]/85 backdrop-blur-md p-1.5 rounded-2xl border border-white/20 shadow-lg text-white">
          <button
            id="map-zoom-in-btn"
            onClick={handleZoomIn}
            className="p-2 hover:bg-white/20 active:bg-white/30 rounded-xl transition-colors"
            title="拡大"
            aria-label="拡大"
          >
            <ZoomIn className="w-4 h-4 text-[#FFE66D]" />
          </button>
          <button
            id="map-zoom-out-btn"
            onClick={handleZoomOut}
            className="p-2 hover:bg-white/20 active:bg-white/30 rounded-xl transition-colors"
            title="縮小"
            aria-label="縮小"
          >
            <ZoomOut className="w-4 h-4 text-[#FFE66D]" />
          </button>
          <div className="w-full h-px bg-white/20 my-0.5"></div>
          <button
            id="map-zoom-reset-btn"
            onClick={handleResetZoom}
            className="p-2 hover:bg-white/20 active:bg-white/30 rounded-xl transition-colors text-[10px] font-mono font-bold"
            title="位置・倍率リセット"
            aria-label="リセット"
          >
            <RotateCcw className="w-4 h-4 text-white" />
          </button>
          <span className="text-[10px] font-mono font-bold text-slate-300 pb-1">
            {Math.round(scale * 100)}%
          </span>
        </div>

        {/* Pan & Drag Instruction Badge */}
        <div className="absolute top-3 left-3 z-30 bg-[#2F2F2F]/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 text-[11px] font-bold text-white flex items-center gap-1.5 pointer-events-none shadow-md">
          <Move className="w-3.5 h-3.5 text-[#4ECDC4]" />
          <span>ドラッグで自由に移動・ピンチで拡大縮小</span>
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
          className={`w-full h-[440px] sm:h-[520px] flex items-center justify-center overflow-hidden touch-none select-none cursor-${
            isDragging ? 'grabbing' : 'grab'
          }`}
        >
          {/* Subtle grid background */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#203a43_1px,transparent_1px),linear-gradient(to_bottom,#203a43_1px,transparent_1px)] bg-[size:32px_32px] opacity-40 pointer-events-none"></div>

          {/* Transform Layer for Pan & Zoom */}
          <div
            style={{
              transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
              transformOrigin: 'center center',
              transition: isDragging ? 'none' : 'transform 0.15s ease-out'
            }}
            className="w-full h-full flex items-center justify-center"
          >
            {mapMode === 'vector' ? (
              /* SVG Rendered Interactive Campus Architecture */
              <svg
                viewBox="0 0 1000 650"
                className="w-full h-full max-h-[580px] object-contain p-2 sm:p-4 z-10"
              >
                <defs>
                  <filter id="glow-pin" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx="0" dy="4" stdDeviation="4" floodOpacity="0.5" />
                  </filter>
                  <linearGradient id="grassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#134E4A" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#042F2E" stopOpacity="0.9" />
                  </linearGradient>
                  <linearGradient id="buildingGrad1" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#1E293B" />
                    <stop offset="100%" stopColor="#0F172A" />
                  </linearGradient>
                </defs>

                {/* Campus Grounds Background Outline */}
                <rect x="40" y="40" width="920" height="570" rx="28" fill="url(#grassGrad)" stroke="#4ECDC4" strokeWidth="3" />

                {/* Campus Pathway Paths */}
                <path
                  d="M 500 610 L 500 450 L 250 450 L 250 200 L 500 200 L 750 200 L 750 450 L 500 450"
                  fill="none"
                  stroke="#2C3E50"
                  strokeWidth="32"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M 500 610 L 500 450 L 250 450 L 250 200 L 500 200 L 750 200 L 750 450 L 500 450"
                  fill="none"
                  stroke="#FFE66D"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray="10 12"
                  opacity="0.8"
                />

                {/* Main Gate */}
                <g transform="translate(500, 600)">
                  <rect x="-80" y="-16" width="160" height="32" rx="12" fill="#FFE66D" stroke="#8B4513" strokeWidth="3" />
                  <text x="0" y="5" fill="#8B4513" fontSize="13" fontWeight="900" textAnchor="middle">
                    🏫 正面エントランス正門
                  </text>
                </g>

                {/* BUILDING 1: 本館 (1号館) */}
                <g
                  className="cursor-pointer transition-opacity"
                  onClick={() => handleBuildingChange('building-1')}
                  opacity={selectedView === 'all' || selectedView === 'building-1' ? 1 : 0.35}
                >
                  <rect
                    x="100"
                    y="100"
                    width="320"
                    height="260"
                    rx="20"
                    fill="url(#buildingGrad1)"
                    stroke={selectedView === 'building-1' ? '#FF6B6B' : '#4ECDC4'}
                    strokeWidth={selectedView === 'building-1' ? 5 : 3}
                  />
                  <rect x="120" y="120" width="130" height="100" rx="10" fill="#1e293b" stroke="#4ECDC4" strokeDasharray="4 4" />
                  <rect x="270" y="120" width="130" height="100" rx="10" fill="#1e293b" stroke="#4ECDC4" strokeDasharray="4 4" />
                  <rect x="120" y="240" width="280" height="100" rx="10" fill="#1e293b" stroke="#4ECDC4" strokeDasharray="4 4" />

                  <text x="260" y="80" fill="#FFE66D" fontSize="16" fontWeight="900" textAnchor="middle">
                    🏛️ 本館（1号館 1F〜3F）
                  </text>
                  <text x="260" y="235" fill="#94a3b8" fontSize="12" fontWeight="bold" textAnchor="middle">
                    お化け屋敷 / 喫茶 / 迷路 / 展示
                  </text>
                </g>

                {/* BUILDING 2: 西館 (2号館) */}
                <g
                  className="cursor-pointer transition-opacity"
                  onClick={() => handleBuildingChange('building-2')}
                  opacity={selectedView === 'all' || selectedView === 'building-2' ? 1 : 0.35}
                >
                  <rect
                    x="580"
                    y="100"
                    width="320"
                    height="220"
                    rx="20"
                    fill="url(#buildingGrad1)"
                    stroke={selectedView === 'building-2' ? '#FF6B6B' : '#4ECDC4'}
                    strokeWidth={selectedView === 'building-2' ? 5 : 3}
                  />
                  <rect x="600" y="120" width="130" height="180" rx="10" fill="#1e293b" stroke="#4ECDC4" strokeDasharray="4 4" />
                  <rect x="750" y="120" width="130" height="180" rx="10" fill="#1e293b" stroke="#4ECDC4" strokeDasharray="4 4" />

                  <text x="740" y="80" fill="#FFE66D" fontSize="16" fontWeight="900" textAnchor="middle">
                    🔬 西館（2号館 1F〜2F）
                  </text>
                  <text x="740" y="220" fill="#94a3b8" fontSize="12" fontWeight="bold" textAnchor="middle">
                    理科実験室 / VR体験 / 視聴覚ホール
                  </text>
                </g>

                {/* GYM: 体育館（メインステージ） */}
                <g
                  className="cursor-pointer transition-opacity"
                  onClick={() => handleBuildingChange('gym')}
                  opacity={selectedView === 'all' || selectedView === 'gym' ? 1 : 0.35}
                >
                  <rect
                    x="100"
                    y="400"
                    width="240"
                    height="180"
                    rx="20"
                    fill="url(#buildingGrad1)"
                    stroke={selectedView === 'gym' ? '#FFE66D' : '#FF6B6B'}
                    strokeWidth={selectedView === 'gym' ? 5 : 3}
                  />
                  <rect x="120" y="420" width="200" height="50" rx="8" fill="#FF6B6B" opacity="0.8" />
                  <text x="220" y="450" fill="#ffffff" fontSize="13" fontWeight="900" textAnchor="middle">
                    MAIN STAGE
                  </text>
                  <text x="220" y="385" fill="#FF6B6B" fontSize="15" fontWeight="900" textAnchor="middle">
                    🏟️ 体育館 メインステージ
                  </text>
                  <text x="220" y="520" fill="#cbd5e1" fontSize="11" fontWeight="bold" textAnchor="middle">
                    ライブ・ダンス・開会式
                  </text>
                </g>

                {/* COURTYARD: 中庭（模擬店＆野外広場） */}
                <g
                  className="cursor-pointer transition-opacity"
                  onClick={() => handleBuildingChange('courtyard')}
                  opacity={selectedView === 'all' || selectedView === 'courtyard' ? 1 : 0.35}
                >
                  <rect
                    x="420"
                    y="280"
                    width="280"
                    height="190"
                    rx="20"
                    fill="#065f46"
                    fillOpacity="0.7"
                    stroke={selectedView === 'courtyard' ? '#FFE66D' : '#34d399'}
                    strokeWidth={selectedView === 'courtyard' ? 4 : 2.5}
                  />
                  <text x="560" y="270" fill="#FFE66D" fontSize="15" fontWeight="900" textAnchor="middle">
                    🍢 中庭 模擬店ストリート・野外広場
                  </text>
                  <text x="560" y="380" fill="#a7f3d0" fontSize="12" fontWeight="bold" textAnchor="middle">
                    焼きそば / クレープ / タピオカ / 芝生広場
                  </text>
                </g>

                {/* Facilities on Map */}
                {visibleFacilities.map((fac) => {
                  const posX = (fac.mapCoordinates.x / 100) * 880 + 60;
                  const posY = (fac.mapCoordinates.y / 100) * 550 + 50;
                  return (
                    <g key={fac.id} transform={`translate(${posX}, ${posY})`}>
                      <circle r="13" fill="#ffffff" stroke="#4ECDC4" strokeWidth="2.5" />
                      <text x="0" y="4.5" fontSize="12" textAnchor="middle">
                        {fac.type === 'restroom' ? '🚻' : fac.type === 'first_aid' ? '🩹' : fac.type === 'trash' ? '♻️' : 'ℹ️'}
                      </text>
                    </g>
                  );
                })}

                {/* Interactive Dynamic Congestion Pins for Booths */}
                {visibleBooths.map((booth) => {
                  const config = getCongestionConfig(booth.congestion);
                  const posX = (booth.mapCoordinates.x / 100) * 880 + 60;
                  const posY = (booth.mapCoordinates.y / 100) * 550 + 50;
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
                      {/* Ping animation ripple for busy booths */}
                      {(booth.congestion === 'crowded' || booth.congestion === 'very_crowded') && (
                        <circle r={isSelected ? 34 : 26} fill={config.pinColor} opacity="0.4" className="animate-ping" />
                      )}

                      {/* Outer shadow glow ring */}
                      <circle
                        r={isSelected ? 26 : 20}
                        fill={config.pinColor}
                        opacity={isSelected ? 1 : 0.95}
                        stroke="#ffffff"
                        strokeWidth={isSelected ? 3.5 : 2.5}
                        filter="url(#glow-pin)"
                      />

                      {/* Inner icon / label */}
                      <text
                        x="0"
                        y="4.5"
                        fill="#ffffff"
                        fontSize={isSelected ? "14" : "11"}
                        fontWeight="bold"
                        textAnchor="middle"
                      >
                        {booth.category === 'food' ? '🍜' : booth.category === 'attraction' ? '🎪' : booth.category === 'stage' ? '🎤' : '🎨'}
                      </text>

                      {/* Stamp Rally Indicator Star on Pin */}
                      {booth.hasStamp && (
                        <g transform="translate(12, -12)">
                          <circle r="7" fill="#FFE66D" stroke="#8B4513" strokeWidth="1.5" />
                          <text x="0" y="3.5" fontSize="9" fill="#8B4513" textAnchor="middle" fontWeight="900">★</text>
                        </g>
                      )}

                      {/* Floating Wait Time Tooltip Tag */}
                      <g transform="translate(0, -26)">
                        <rect
                          x="-34"
                          y="-15"
                          width="68"
                          height="20"
                          rx="10"
                          fill="#2F2F2F"
                          stroke={config.pinColor}
                          strokeWidth="2"
                        />
                        <text x="0" y="-1" fill="#ffffff" fontSize="9.5" fontWeight="900" textAnchor="middle">
                          {booth.congestion === 'sold_out' ? '整理券' : `${booth.waitTimeMinutes}分待`}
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

