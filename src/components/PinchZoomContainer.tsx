import React, { useState, useRef } from 'react';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

interface PinchZoomContainerProps {
  children: React.ReactNode;
  maxScale?: number;
  className?: string;
}

export const PinchZoomContainer: React.FC<PinchZoomContainerProps> = ({
  children,
  maxScale = 3.5,
  className = ''
}) => {
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const initialDistanceRef = useRef<number | null>(null);
  const initialScaleRef = useRef<number>(1);
  const lastTouchRef = useRef<{ x: number; y: number } | null>(null);
  const lastTapTimeRef = useRef<number>(0);

  const getDistance = (t1: React.Touch, t2: React.Touch) => {
    return Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
  };

  const resetZoom = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      initialDistanceRef.current = getDistance(e.touches[0], e.touches[1]);
      initialScaleRef.current = scale;
      lastTouchRef.current = null;
    } else if (e.touches.length === 1) {
      // ダブルタップで拡大 / リセット
      const now = Date.now();
      if (now - lastTapTimeRef.current < 280) {
        if (scale > 1) {
          resetZoom();
        } else {
          setScale(2);
        }
        lastTapTimeRef.current = 0;
        return;
      }
      lastTapTimeRef.current = now;

      if (scale > 1) {
        lastTouchRef.current = {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY
        };
      }
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && initialDistanceRef.current !== null) {
      const currentDistance = getDistance(e.touches[0], e.touches[1]);
      const nextScale = Math.min(
        maxScale,
        Math.max(1, initialScaleRef.current * (currentDistance / initialDistanceRef.current))
      );
      setScale(nextScale);
      if (nextScale === 1) {
        setPosition({ x: 0, y: 0 });
      }
    } else if (e.touches.length === 1 && scale > 1 && lastTouchRef.current) {
      const dx = e.touches[0].clientX - lastTouchRef.current.x;
      const dy = e.touches[0].clientY - lastTouchRef.current.y;
      setPosition((prev) => ({
        x: prev.x + dx,
        y: prev.y + dy
      }));
      lastTouchRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY
      };
    }
  };

  const handleTouchEnd = () => {
    initialDistanceRef.current = null;
    lastTouchRef.current = null;
  };

  const zoomBy = (delta: number) => {
    setScale((prev) => {
      const next = Math.min(maxScale, Math.max(1, Number((prev + delta).toFixed(2))));
      if (next === 1) setPosition({ x: 0, y: 0 });
      return next;
    });
  };

  return (
    <div
      className={`relative overflow-hidden select-none ${className}`}
      style={{ touchAction: 'none' }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div
        style={{
          transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
          transformOrigin: 'center center',
          transition: initialDistanceRef.current || lastTouchRef.current ? 'none' : 'transform 0.15s ease-out'
        }}
      >
        {children}
      </div>

      {/* 右下のズーム操作ボタン */}
      <div
        className="absolute bottom-3 right-3 z-10 flex items-center gap-1.5 bg-white/95 backdrop-blur-xs p-1.5 rounded-xl shadow-md"
        onTouchStart={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => zoomBy(-0.5)}
          disabled={scale <= 1}
          aria-label="縮小"
          className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 disabled:opacity-40 cursor-pointer"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <span className="text-[11px] font-extrabold text-slate-700 px-1 min-w-[38px] text-center">
          {Math.round(scale * 100)}%
        </span>
        <button
          type="button"
          onClick={() => zoomBy(0.5)}
          disabled={scale >= maxScale}
          aria-label="拡大"
          className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 disabled:opacity-40 cursor-pointer"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        {scale > 1 && (
          <button
            type="button"
            onClick={resetZoom}
            aria-label="リセット"
            className="p-1.5 rounded-lg bg-slate-800 text-white hover:bg-slate-700 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
