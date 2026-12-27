import React, { useState, useRef, useMemo, useEffect, useCallback } from 'react';
import {
  Camera,
  MapPin,
  Check,
  ChevronRight,
  RotateCcw,
  Lightbulb,
  Trophy,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Share2,
  Copy,
  X,
  Crosshair,
  AlertCircle
} from 'lucide-react';
import { FestivalSettings, GeoGuessrQuestion } from '../types';
import { resolveThemeHex } from '../utils/themeColors';
import { CampusFloorBlueprint } from './CampusFloorBlueprint';
import { GEO_GUESSR_QUESTIONS } from '../data/geoGuessrQuestions';
import {
  calculateGeoGuessrScore,
  getScoreComment,
  getTotalRankLabel,
  GuessResult
} from '../utils/geoGuessrScoring';

interface GeoGuessrViewProps {
  settings: FestivalSettings;
  isAdmin?: boolean;
}

type GamePhase = 'intro' | 'playing' | 'result' | 'summary' | 'picker';
type FloorNum = 1 | 2 | 3 | 4 | 5;

interface RoundRecord {
  question: GeoGuessrQuestion;
  guessFloor: FloorNum;
  guessCoords: { x: number; y: number };
  usedHint: boolean;
  result: GuessResult;
}

const FLOORS: FloorNum[] = [1, 2, 3, 4, 5];
const ROUND_COUNT = 5;
const BEST_SCORE_STORAGE_KEY = 'matsuri_geoguessr_best';

// 1F〜5Fの図面全体が余裕をもって収まるviewBox
const VIEW_BOX = { x: 10, y: 50, w: 965, h: 635 };

const normToSvg = (c: { x: number; y: number }) => ({
  svgX: 70 + (c.x / 100) * 900,
  svgY: 50 + (c.y / 100) * 560
});

const svgToNorm = (svgX: number, svgY: number) => ({
  x: Math.round(((svgX - 70) / 900) * 1000) / 10,
  y: Math.round(((svgY - 50) / 560) * 1000) / 10
});

const pickRandomQuestions = (pool: GeoGuessrQuestion[], count: number): GeoGuessrQuestion[] => {
  const arr = [...pool];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, Math.min(count, arr.length));
};

const safeLoadBestScore = (): number => {
  try {
    const raw = localStorage.getItem(BEST_SCORE_STORAGE_KEY);
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
};

const safeSaveBestScore = (score: number) => {
  try {
    localStorage.setItem(BEST_SCORE_STORAGE_KEY, String(score));
  } catch {
    // 容量制限等の場合は無視
  }
};

const MapPinShape: React.FC<{
  svgX: number;
  svgY: number;
  color: string;
  label?: string;
  zoom: number;
  showPulse?: boolean;
}> = ({ svgX, svgY, color, label, zoom, showPulse = false }) => {
  const pinScale = Math.max(0.5, Math.min(1.1, 0.95 / Math.pow(zoom, 0.65)));
  return (
    <g
      transform={`translate(${svgX}, ${svgY}) scale(${pinScale})`}
      style={{ pointerEvents: 'none' }}
    >
      {showPulse && (
        <circle cx="0" cy="0" r="14" fill={color} opacity="0.22" />
      )}
      <ellipse cx="0" cy="0" rx="7" ry="2.6" fill="rgba(15,23,42,0.28)" />
      <path
        d="M 0 0 C -2 -8, -12 -14, -12 -22 A 12 12 0 1 1 12 -22 C 12 -14, 2 -8, 0 0 Z"
        fill={color}
        stroke="#FFFFFF"
        strokeWidth="2.4"
      />
      <circle cx="0" cy="-22" r="4.5" fill="#FFFFFF" />
      {label && (
        <g transform="translate(0, -40)">
          <rect
            x={-Math.max(24, label.length * 6.5)}
            y="-14"
            width={Math.max(48, label.length * 13)}
            height="17"
            rx="8.5"
            fill="#0F172A"
            fillOpacity="0.88"
          />
          <text
            x="0"
            y="-2.2"
            fill="#FFFFFF"
            fontSize="10"
            fontWeight="800"
            textAnchor="middle"
          >
            {label}
          </text>
        </g>
      )}
    </g>
  );
};

export const GeoGuessrView: React.FC<GeoGuessrViewProps> = ({ settings, isAdmin = false }) => {
  const themeHex = useMemo(
    () => resolveThemeHex(settings.themeColor) || '#E11D48',
    [settings.themeColor]
  );

  const [phase, setPhase] = useState<GamePhase>('intro');
  const [questions, setQuestions] = useState<GeoGuessrQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [activeFloor, setActiveFloor] = useState<FloorNum>(1);
  const [guessFloor, setGuessFloor] = useState<FloorNum | null>(null);
  const [guessCoords, setGuessCoords] = useState<{ x: number; y: number } | null>(null);
  const [usedHint, setUsedHint] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [records, setRecords] = useState<RoundRecord[]>([]);
  const [bestScore, setBestScore] = useState<number>(() => safeLoadBestScore());
  const [isNewBest, setIsNewBest] = useState<boolean>(false);
  const [isPhotoZoomed, setIsPhotoZoomed] = useState<boolean>(false);
  const [imageError, setImageError] = useState<boolean>(false);
  const [shareCopied, setShareCopied] = useState<boolean>(false);

  // 管理用：座標取得モードの入力補助
  const [pickerId, setPickerId] = useState<string>('q01');
  const [pickerLabel, setPickerLabel] = useState<string>('');
  const [pickerHint, setPickerHint] = useState<string>('');
  const [pickerExplanation, setPickerExplanation] = useState<string>('');
  const [pickerCopied, setPickerCopied] = useState<boolean>(false);

  // マップのパン・ズーム状態
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const zoomRef = useRef<number>(1);
  const panRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const svgRef = useRef<SVGSVGElement | null>(null);
  const activePointersRef = useRef(new Map<number, { x: number; y: number }>());
  const pointerDownPosRef = useRef<{ x: number; y: number } | null>(null);
  const prevPinchRef = useRef<{ dist: number; midSvg: { x: number; y: number } } | null>(null);
  const didDragRef = useRef<boolean>(false);
  const wasPinchingRef = useRef<boolean>(false);
  const lastPointerPlaceAtRef = useRef<number>(0);
  const lastDragEndAtRef = useRef<number>(0);

  const currentQuestion = questions[currentIndex];
  const latestRecord = records[records.length - 1];
  const totalScore = records.reduce((sum, r) => sum + r.result.score, 0);
  const maxPossibleScore = Math.max(questions.length, 1) * 1000;

  const setZoomAndPan = useCallback((nextZoom: number, nextPan: { x: number; y: number }) => {
    zoomRef.current = nextZoom;
    panRef.current = nextPan;
    setZoom(nextZoom);
    setPan(nextPan);
  }, []);

  const resetMapTransform = useCallback(() => {
    setZoomAndPan(1, { x: 0, y: 0 });
  }, [setZoomAndPan]);

  const clearPointerState = useCallback(() => {
    if (activePointersRef.current instanceof Map) {
      activePointersRef.current.clear();
    } else {
      activePointersRef.current = new Map();
    }
    pointerDownPosRef.current = null;
    prevPinchRef.current = null;
    didDragRef.current = false;
    wasPinchingRef.current = false;
  }, []);

  // 画面切替やウィンドウフォーカス外れでポインタが残らないように掃除
  useEffect(() => {
    clearPointerState();
    const handleBlur = () => clearPointerState();
    window.addEventListener('blur', handleBlur);
    return () => window.removeEventListener('blur', handleBlur);
  }, [phase, clearPointerState]);

  const clientToSvgPoint = useCallback((clientX: number, clientY: number) => {
  const svgEl = svgRef.current;
  if (!svgEl) return null;

  // ブラウザが実際に描画したSVG変換行列を優先して使う
  const ctm = svgEl.getScreenCTM();
  if (ctm && ctm.a !== 0 && ctm.d !== 0) {
    const pt = svgEl.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const svgPt = pt.matrixTransform(ctm.inverse());
    return { x: svgPt.x, y: svgPt.y, fitScale: Math.abs(ctm.a) };
  }

  // フォールバック
  const rect = svgEl.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return null;
  const fitScale = Math.min(rect.width / VIEW_BOX.w, rect.height / VIEW_BOX.h);
  if (fitScale <= 0) return null;
  const offsetX = (rect.width - VIEW_BOX.w * fitScale) / 2;
  const offsetY = (rect.height - VIEW_BOX.h * fitScale) / 2;
  return {
    x: VIEW_BOX.x + (clientX - rect.left - offsetX) / fitScale,
    y: VIEW_BOX.y + (clientY - rect.top - offsetY) / fitScale,
    fitScale
  };
}, []);

  const placePinAtClientPos = useCallback(
    (clientX: number, clientY: number) => {
      const svgPt = clientToSvgPoint(clientX, clientY);
      if (!svgPt) return;

      const curZoom = zoomRef.current;
      const curPan = panRef.current;
      if (curZoom <= 0) return;

      const localX = (svgPt.x - curPan.x) / curZoom;
      const localY = (svgPt.y - curPan.y) / curZoom;

      const clampedSvgX = Math.max(VIEW_BOX.x, Math.min(VIEW_BOX.x + VIEW_BOX.w, localX));
      const clampedSvgY = Math.max(VIEW_BOX.y, Math.min(VIEW_BOX.y + VIEW_BOX.h, localY));
      const norm = svgToNorm(clampedSvgX, clampedSvgY);

      setGuessFloor(activeFloor);
      setGuessCoords(norm);
    },
    [activeFloor, clientToSvgPoint]
  );

  // デスクトップ向けマウスホイールズーム
  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const cursorSvg = clientToSvgPoint(e.clientX, e.clientY);
      if (!cursorSvg) return;

      const prevZoom = zoomRef.current;
      const prevPan = panRef.current;
      const factor = e.deltaY < 0 ? 1.18 : 1 / 1.18;
      const nextZoom = Math.max(0.85, Math.min(4.5, prevZoom * factor));

      const localX = (cursorSvg.x - prevPan.x) / prevZoom;
      const localY = (cursorSvg.y - prevPan.y) / prevZoom;

      setZoomAndPan(nextZoom, {
        x: cursorSvg.x - localX * nextZoom,
        y: cursorSvg.y - localY * nextZoom
      });
    };

    svgEl.addEventListener('wheel', onWheel, { passive: false });
    return () => svgEl.removeEventListener('wheel', onWheel);
  }, [phase, clientToSvgPoint, setZoomAndPan]);

  const zoomByCenter = (factor: number) => {
    const prevZoom = zoomRef.current;
    const prevPan = panRef.current;
    const nextZoom = Math.max(0.85, Math.min(4.5, prevZoom * factor));
    const centerSvgX = VIEW_BOX.x + VIEW_BOX.w / 2;
    const centerSvgY = VIEW_BOX.y + VIEW_BOX.h / 2;
    const localX = (centerSvgX - prevPan.x) / prevZoom;
    const localY = (centerSvgY - prevPan.y) / prevZoom;

    setZoomAndPan(nextZoom, {
      x: centerSvgX - localX * nextZoom,
      y: centerSvgY - localY * nextZoom
    });
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    const svgEl = svgRef.current;
    if (!svgEl) return;

    // マウス操作時は古いポインタ残りをクリア
    if (e.pointerType === 'mouse') {
      if (activePointersRef.current instanceof Map) {
        activePointersRef.current.clear();
      } else {
        activePointersRef.current = new Map();
      }
    }

    try {
      svgEl.setPointerCapture(e.pointerId);
    } catch {
      // 未対応・例外発生時はそのまま継続
    }

    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 1) {
      pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
      didDragRef.current = false;
      wasPinchingRef.current = false;
      prevPinchRef.current = null;
    } else if (activePointersRef.current.size === 2) {
      wasPinchingRef.current = true;
      didDragRef.current = true;
      const pts = Array.from(activePointersRef.current.values()) as { x: number; y: number }[];
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const midSvg = clientToSvgPoint((pts[0].x + pts[1].x) / 2, (pts[0].y + pts[1].y) / 2);
      if (midSvg && dist > 0) {
        prevPinchRef.current = { dist, midSvg };
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const svgEl = svgRef.current;
    if (!svgEl || !activePointersRef.current.has(e.pointerId)) return;

    const prevPos = activePointersRef.current.get(e.pointerId)!;
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values()) as { x: number; y: number }[];
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const midSvg = clientToSvgPoint((pts[0].x + pts[1].x) / 2, (pts[0].y + pts[1].y) / 2);
      const prevPinch = prevPinchRef.current;

      if (midSvg && prevPinch && prevPinch.dist > 0 && dist > 0) {
        const prevZoom = zoomRef.current;
        const prevPan = panRef.current;
        const nextZoom = Math.max(0.85, Math.min(4.5, prevZoom * (dist / prevPinch.dist)));
        const localX = (prevPinch.midSvg.x - prevPan.x) / prevZoom;
        const localY = (prevPinch.midSvg.y - prevPan.y) / prevZoom;

        setZoomAndPan(nextZoom, {
          x: midSvg.x - localX * nextZoom,
          y: midSvg.y - localY * nextZoom
        });
        prevPinchRef.current = { dist, midSvg };
      }
      return;
    }

    if (activePointersRef.current.size === 1 && !wasPinchingRef.current) {
      const start = pointerDownPosRef.current;
      if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) {
        didDragRef.current = true;
      }

      if (didDragRef.current) {
        const rect = svgEl.getBoundingClientRect();
        const fitScale = Math.min(rect.width / VIEW_BOX.w, rect.height / VIEW_BOX.h);
        if (fitScale <= 0) return;
        const dxSvg = (e.clientX - prevPos.x) / fitScale;
        const dySvg = (e.clientY - prevPos.y) / fitScale;
        setZoomAndPan(zoomRef.current, {
          x: panRef.current.x + dxSvg,
          y: panRef.current.y + dySvg
        });
      }
    }
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<SVGSVGElement>, isCancel = false) => {
    const svgEl = svgRef.current;
    try {
      if (svgEl && svgEl.hasPointerCapture?.(e.pointerId)) {
        svgEl.releasePointerCapture(e.pointerId);
      }
    } catch {
      // 例外は無視
    }

    const hadPointer = activePointersRef.current.delete(e.pointerId);

    if (activePointersRef.current.size === 1) {
      prevPinchRef.current = null;
      return;
    }

    if (activePointersRef.current.size === 0) {
      const canPlacePin =
        !isCancel &&
        hadPointer &&
        !didDragRef.current &&
        !wasPinchingRef.current &&
        (phase === 'playing' || phase === 'picker');

      if (canPlacePin) {
        placePinAtClientPos(e.clientX, e.clientY);
        lastPointerPlaceAtRef.current = Date.now();
      } else if (isCancel || didDragRef.current || wasPinchingRef.current) {
        lastDragEndAtRef.current = Date.now();
      }

      pointerDownPosRef.current = null;
      prevPinchRef.current = null;
      didDragRef.current = false;
      wasPinchingRef.current = false;
    }
  };

  const handleLostPointerCapture = (e: React.PointerEvent<SVGSVGElement>) => {
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size === 0) {
      pointerDownPosRef.current = null;
      prevPinchRef.current = null;
      didDragRef.current = false;
      wasPinchingRef.current = false;
    }
  };

  // Pointer系イベントを取りこぼすブラウザ向けのフォールバック
  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (phase !== 'playing' && phase !== 'picker') return;
    const now = Date.now();
    if (now - lastPointerPlaceAtRef.current < 400 || now - lastDragEndAtRef.current < 400) {
      return;
    }
    placePinAtClientPos(e.clientX, e.clientY);
  };

  const startGame = () => {
    if (GEO_GUESSR_QUESTIONS.length === 0) return;
    const picked = pickRandomQuestions(GEO_GUESSR_QUESTIONS, ROUND_COUNT);
    setQuestions(picked);
    setCurrentIndex(0);
    setRecords([]);
    setGuessFloor(null);
    setGuessCoords(null);
    setUsedHint(false);
    setShowHint(false);
    setImageError(false);
    setIsNewBest(false);
    setShareCopied(false);
    setActiveFloor(1);
    resetMapTransform();
    setPhase('playing');
  };

  const openPickerMode = () => {
    setGuessFloor(1);
    setGuessCoords(null);
    setActiveFloor(1);
    setPickerCopied(false);
    resetMapTransform();
    setPhase('picker');
  };

  const handleSubmitGuess = () => {
    if (phase !== 'playing' || !currentQuestion || guessFloor === null || !guessCoords) return;

    const result = calculateGeoGuessrScore(
      guessFloor,
      guessCoords,
      currentQuestion.answerFloor,
      currentQuestion.answerCoords,
      usedHint
    );

    const record: RoundRecord = {
      question: currentQuestion,
      guessFloor,
      guessCoords,
      usedHint,
      result
    };

    setRecords((prev) => [...prev, record]);
    setActiveFloor(currentQuestion.answerFloor);
    resetMapTransform();
    setPhase('result');
  };

  const handleNextRound = () => {
    if (currentIndex + 1 >= questions.length) {
      if (totalScore > bestScore) {
        setBestScore(totalScore);
        setIsNewBest(true);
        safeSaveBestScore(totalScore);
      }
      setPhase('summary');
      return;
    }

    setCurrentIndex((prev) => prev + 1);
    setGuessFloor(null);
    setGuessCoords(null);
    setUsedHint(false);
    setShowHint(false);
    setImageError(false);
    setActiveFloor(1);
    resetMapTransform();
    setPhase('playing');
  };

  const handleShareResult = async () => {
    const lines = [
      `【${settings.siteTitle} ジオゲッサー】`,
      `スコア: ${totalScore} / ${maxPossibleScore} pt（${getTotalRankLabel(totalScore, maxPossibleScore)}）`,
      records.map((r) => (r.result.sameFloor ? '🎯' : '📍') + `${r.result.score}pt`).join(' / ')
    ];
    const text = lines.join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2000);
    } catch {
      setShareCopied(false);
    }
  };

  const pickerSnippet = useMemo(() => {
    if (guessFloor === null || !guessCoords) return '';
    const safeId = pickerId.trim() || 'q01';
    const safeLabel = pickerLabel.trim() || `${guessFloor}F ○○付近`;
    const optionalLines: string[] = [];
    if (pickerHint.trim()) optionalLines.push(`  hint: '${pickerHint.trim().replace(/'/g, "\\'")}',`);
    if (pickerExplanation.trim()) {
      optionalLines.push(`  explanation: '${pickerExplanation.trim().replace(/'/g, "\\'")}',`);
    }
    return [
      '{',
      `  id: '${safeId.replace(/'/g, "\\'")}',`,
      `  imageUrl: '/geoguessr/${safeId.replace(/'/g, "\\'")}.webp',`,
      `  answerFloor: ${guessFloor},`,
      `  answerCoords: { x: ${guessCoords.x}, y: ${guessCoords.y} },`,
      `  answerLabel: '${safeLabel.replace(/'/g, "\\'")}',`,
      ...optionalLines,
      "  difficulty: 'normal'",
      '},'
    ].join('\n');
  }, [guessFloor, guessCoords, pickerId, pickerLabel, pickerHint, pickerExplanation]);

  const handleCopyPickerSnippet = async () => {
    if (!pickerSnippet) return;
    try {
      await navigator.clipboard.writeText(pickerSnippet);
      setPickerCopied(true);
      setTimeout(() => setPickerCopied(false), 2000);
    } catch {
      setPickerCopied(false);
    }
  };

  // --- 共通マップSVG描画 ---
  const renderMapPanel = () => {
    const isResult = phase === 'result' && Boolean(latestRecord);
    const showGuessPin =
      !isResult && guessFloor === activeFloor && guessCoords !== null;
    const showResultGuessPin =
      isResult && latestRecord && latestRecord.guessFloor === activeFloor;
    const showResultAnswerPin =
      isResult && latestRecord && latestRecord.question.answerFloor === activeFloor;
    const showConnectorLine =
      isResult &&
      latestRecord &&
      latestRecord.guessFloor === activeFloor &&
      latestRecord.question.answerFloor === activeFloor;

    const guessSvg =
      showGuessPin && guessCoords
        ? normToSvg(guessCoords)
        : showResultGuessPin && latestRecord
          ? normToSvg(latestRecord.guessCoords)
          : null;
    const answerSvg =
      showResultAnswerPin && latestRecord
        ? normToSvg(latestRecord.question.answerCoords)
        : null;

    return (
      <div className="bg-white rounded-3xl shadow-xs overflow-hidden flex flex-col">
        {/* フロア切替バー */}
        <div className="px-3 py-2.5 bg-slate-50 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            {FLOORS.map((f) => {
              const isActive = activeFloor === f;
              const isGuessHere = isResult
                ? latestRecord?.guessFloor === f
                : guessFloor === f && guessCoords !== null;
              const isAnswerHere = isResult && latestRecord?.question.answerFloor === f;

              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => setActiveFloor(f)}
                  className={`relative px-2.5 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-theme text-white shadow-xs'
                      : 'bg-white text-slate-600 hover:bg-slate-200/70'
                  }`}
                >
                  {f}F
                  {isAnswerHere && (
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
                  )}
                  {!isAnswerHere && isGuessHere && (
                    <span
                      className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full border-2 border-white"
                      style={{ backgroundColor: isResult ? '#F97316' : '#0F172A' }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => zoomByCenter(1.25)}
              aria-label="拡大"
              className="p-1.5 rounded-lg bg-white text-slate-600 hover:bg-slate-200/70 cursor-pointer"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => zoomByCenter(1 / 1.25)}
              aria-label="縮小"
              className="p-1.5 rounded-lg bg-white text-slate-600 hover:bg-slate-200/70 cursor-pointer"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={resetMapTransform}
              aria-label="表示をリセット"
              className="p-1.5 rounded-lg bg-white text-slate-600 hover:bg-slate-200/70 cursor-pointer"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* SVG マップ本体 */}
        <div className="relative bg-slate-100/80 aspect-[4/3] sm:aspect-[16/11] w-full overflow-hidden select-none">
          <svg
            ref={svgRef}
            viewBox={`${VIEW_BOX.x} ${VIEW_BOX.y} ${VIEW_BOX.w} ${VIEW_BOX.h}`}
            preserveAspectRatio="xMidYMid meet"
            style={{ touchAction: 'none' }}
            className={`block w-full h-full touch-none ${
              phase === 'playing' || phase === 'picker'
                ? 'cursor-crosshair'
                : 'cursor-grab active:cursor-grabbing'
            }`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={(e) => handlePointerUpOrCancel(e, false)}
            onPointerCancel={(e) => handlePointerUpOrCancel(e, true)}
            onLostPointerCapture={handleLostPointerCapture}
            onClick={handleSvgClick}
          >
            {/* 背景余白含めて全面でイベントを受け取る透明面 */}
            <rect
              x={VIEW_BOX.x}
              y={VIEW_BOX.y}
              width={VIEW_BOX.w}
              height={VIEW_BOX.h}
              fill="transparent"
            />

            <g transform={`translate(${pan.x} ${pan.y}) scale(${zoom})`}>
              {/* 図面側の内部クリック・選択判定を完全に無効化してどこでもピンを刺せるようにする */}
              <g className="pointer-events-none" style={{ pointerEvents: 'none' }}>
                <CampusFloorBlueprint floor={activeFloor} showFacilities />
              </g>

              {showConnectorLine && guessSvg && answerSvg && (
                <line
                  x1={guessSvg.svgX}
                  y1={guessSvg.svgY}
                  x2={answerSvg.svgX}
                  y2={answerSvg.svgY}
                  stroke="#0F172A"
                  strokeWidth={Math.max(1.5, 2.5 / zoom)}
                  strokeDasharray="6 5"
                  strokeLinecap="round"
                  opacity="0.75"
                  style={{ pointerEvents: 'none' }}
                />
              )}

              {guessSvg && (
                <MapPinShape
                  svgX={guessSvg.svgX}
                  svgY={guessSvg.svgY}
                  color={isResult ? '#F97316' : themeHex}
                  label={isResult ? '予想' : phase === 'picker' ? '座標' : 'ここ？'}
                  zoom={zoom}
                  showPulse={!isResult}
                />
              )}

              {answerSvg && (
                <MapPinShape
                  svgX={answerSvg.svgX}
                  svgY={answerSvg.svgY}
                  color="#10B981"
                  label="正解"
                  zoom={zoom}
                />
              )}
            </g>
          </svg>

          {/* 結果表示時：階が違うときのワンタップ切替 */}
          {isResult && latestRecord && !latestRecord.result.sameFloor && (
            <div className="absolute top-2.5 left-2.5 right-2.5 flex flex-wrap gap-1.5 pointer-events-none">
              <button
                type="button"
                onClick={() => setActiveFloor(latestRecord.question.answerFloor)}
                className="pointer-events-auto px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-emerald-600 text-white shadow-sm cursor-pointer"
              >
                正解の {latestRecord.question.answerFloor}F
              </button>
              <button
                type="button"
                onClick={() => setActiveFloor(latestRecord.guessFloor)}
                className="pointer-events-auto px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-orange-500 text-white shadow-sm cursor-pointer"
              >
                自分の予想 {latestRecord.guessFloor}F
              </button>
            </div>
          )}

          {/* 未選択時の操作ガイド */}
          {(phase === 'playing' || phase === 'picker') && !guessCoords && (
            <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full bg-slate-900/80 text-white text-[11px] font-bold pointer-events-none whitespace-nowrap">
              マップをタップしてピンを置こう（ドラッグで移動）
            </div>
          )}
        </div>

        {/* 確定バー（プレイ中のみ） */}
        {phase === 'playing' && (
          <div className="p-3 bg-white border-t border-slate-100 flex items-center justify-between gap-3">
            <div className="text-xs font-bold text-slate-600 flex items-center gap-1.5 min-w-0">
              <MapPin
                className="w-4 h-4 shrink-0"
                style={{ color: guessCoords ? themeHex : '#94A3B8' }}
              />
              {guessFloor !== null && guessCoords ? (
                <span className="truncate text-slate-900">
                  {guessFloor}F にピンを置いています
                </span>
              ) : (
                <span className="truncate text-slate-400">まだ選ばれていません</span>
              )}
            </div>
            <button
              type="button"
              onClick={handleSubmitGuess}
              disabled={guessFloor === null || !guessCoords}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 transition-all ${
                guessFloor !== null && guessCoords
                  ? 'bg-theme text-white shadow-xs hover:opacity-90 active:scale-95 cursor-pointer'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Check className="w-4 h-4" />
              <span>ここに決定！</span>
            </button>
          </div>
        )}
      </div>
    );
  };

  // --- INTRO ---
  if (phase === 'intro') {
    const hasQuestions = GEO_GUESSR_QUESTIONS.length > 0;
    const playCount = Math.min(ROUND_COUNT, GEO_GUESSR_QUESTIONS.length);

    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xs space-y-5 text-center">
          <div className="w-16 h-16 rounded-3xl bg-theme-soft text-theme flex items-center justify-center mx-auto">
            <Camera className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              校内ジオゲッサー
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              校内で撮った1枚の写真から、撮影された場所をマップで当てよう！
              <br />
              近いほど高得点（1問1000点満点・ランダム{playCount || ROUND_COUNT}問出題）。
            </p>
          </div>

          {bestScore > 0 && (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-amber-50 text-amber-800 text-xs font-extrabold">
              <Trophy className="w-4 h-4 text-amber-600" />
              <span>自己ベスト: {bestScore.toLocaleString()} pt</span>
            </div>
          )}

          {hasQuestions ? (
            <button
              type="button"
              onClick={startGame}
              className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-theme text-white text-sm font-extrabold shadow-sm hover:opacity-90 active:scale-95 transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>チャレンジ開始</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <div className="p-4 rounded-2xl bg-slate-50 text-slate-500 text-xs font-bold">
              問題写真を準備中です（現在登録: 0問）
            </div>
          )}

          {isAdmin && (
            <div className="pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={openPickerMode}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-slate-800 cursor-pointer"
              >
                <Crosshair className="w-3.5 h-3.5" />
                <span>管理者用：問題作成の座標取得モード</span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // --- ADMIN PICKER ---
  if (phase === 'picker') {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Crosshair className="w-5 h-5 text-theme" />
              <span>問題登録用・座標取得モード</span>
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              マップをタップすると <code className="bg-slate-200/70 px-1 rounded">geoGuessrQuestions.ts</code> 用のコードが生成されます
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPhase('intro')}
            className="px-3.5 py-2 rounded-xl bg-white text-slate-700 text-xs font-bold shadow-xs hover:bg-slate-50 cursor-pointer"
          >
            トップへ戻る
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
          {renderMapPanel()}

          <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-xs space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-[11px] font-bold text-slate-500 block mb-1">問題ID（ファイル名）</label>
                <input
                  type="text"
                  value={pickerId}
                  onChange={(e) => setPickerId(e.target.value)}
                  placeholder="q01"
                  className="w-full px-3 py-2 rounded-xl bg-slate-100 text-xs font-bold text-slate-900 outline-none"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-500 block mb-1">選択中の座標</label>
                <div className="px-3 py-2 rounded-xl bg-slate-100 text-xs font-mono font-bold text-slate-700">
                  {guessFloor !== null && guessCoords
                    ? `${guessFloor}F (${guessCoords.x}, ${guessCoords.y})`
                    : '未選択'}
                </div>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">正解ラベル</label>
              <input
                type="text"
                value={pickerLabel}
                onChange={(e) => setPickerLabel(e.target.value)}
                placeholder="例: 2F 物理教室前の廊下"
                className="w-full px-3 py-2 rounded-xl bg-slate-100 text-xs font-bold text-slate-900 outline-none"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">ヒント（任意）</label>
              <input
                type="text"
                value={pickerHint}
                onChange={(e) => setPickerHint(e.target.value)}
                placeholder="例: 窓の外に中庭が見える"
                className="w-full px-3 py-2 rounded-xl bg-slate-100 text-xs font-bold text-slate-900 outline-none"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">解説（任意）</label>
              <input
                type="text"
                value={pickerExplanation}
                onChange={(e) => setPickerExplanation(e.target.value)}
                placeholder="例: 手すりの色が目印！"
                className="w-full px-3 py-2 rounded-xl bg-slate-100 text-xs font-bold text-slate-900 outline-none"
              />
            </div>

            {pickerSnippet && (
              <div className="space-y-2 pt-1">
                <pre className="p-3 rounded-2xl bg-slate-900 text-slate-100 text-[11px] font-mono overflow-x-auto leading-relaxed">
                  {pickerSnippet}
                </pre>
                <button
                  type="button"
                  onClick={handleCopyPickerSnippet}
                  className="w-full py-2.5 rounded-xl bg-theme text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer hover:opacity-90"
                >
                  <Copy className="w-4 h-4" />
                  <span>{pickerCopied ? 'コピーしました！' : 'コードをコピー'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // --- SUMMARY ---
  if (phase === 'summary') {
    const rankLabel = getTotalRankLabel(totalScore, maxPossibleScore);

    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xs text-center space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
            <Trophy className="w-8 h-8" />
          </div>

          <div className="space-y-1">
            <div className="text-xs font-extrabold text-theme">{rankLabel}</div>
            <div className="text-4xl sm:text-5xl font-black text-slate-900 font-mono tracking-tight">
              {totalScore.toLocaleString()}
              <span className="text-lg font-bold text-slate-400 ml-1">/ {maxPossibleScore.toLocaleString()}</span>
            </div>
            {isNewBest && (
              <div className="inline-block mt-1 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-extrabold">
                自己ベスト更新！
              </div>
            )}
          </div>

          <div className="flex flex-wrap justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleShareResult}
              className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer hover:bg-slate-800"
            >
              <Share2 className="w-4 h-4" />
              <span>{shareCopied ? 'コピーしました！' : '結果をコピー'}</span>
            </button>
            <button
              type="button"
              onClick={startGame}
              className="px-5 py-2.5 rounded-xl bg-theme text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer hover:opacity-90"
            >
              <RotateCcw className="w-4 h-4" />
              <span>もう一回あそぶ</span>
            </button>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-xs space-y-2.5">
          <h2 className="text-sm font-extrabold text-slate-900 px-1">問題ごとの結果</h2>
          {records.map((r, idx) => (
            <div
              key={`${r.question.id}-${idx}`}
              className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50"
            >
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-slate-400">
                  第{idx + 1}問 ・ {r.result.sameFloor ? '階ピッタリ' : `予想 ${r.guessFloor}F / 正解 ${r.question.answerFloor}F`}
                </div>
                <div className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                  {r.question.answerLabel}
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-sm font-black font-mono text-theme">
                  +{r.result.score}
                </div>
                <div className="text-[10px] font-bold text-slate-400">pt</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // --- PLAYING & RESULT ---
  if (!currentQuestion) return null;

  const progressPct = ((currentIndex + (phase === 'result' ? 1 : 0)) / questions.length) * 100;

  return (
    <div className="space-y-4">
      {/* 上部ステータスバー */}
      <div className="bg-white rounded-2xl px-4 py-3 shadow-xs space-y-2">
        <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
          <div className="text-slate-900">
            第 <span className="text-theme font-mono">{currentIndex + 1}</span> / {questions.length} 問
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-slate-700">
              合計 <span className="text-slate-900 font-black">{totalScore.toLocaleString()}</span> pt
            </span>
            <button
              type="button"
              onClick={() => setPhase('intro')}
              className="text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              やめる
            </button>
          </div>
        </div>
        <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full rounded-full bg-theme transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* メイン2カラム（スマホ縦積み / PC左右） */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        {/* 左：写真＋結果カード */}
        <div className="space-y-3">
          <div className="relative bg-slate-900 rounded-3xl overflow-hidden shadow-xs aspect-[4/3] flex items-center justify-center">
            {imageError ? (
              <div className="text-center px-6 space-y-2 text-slate-300">
                <AlertCircle className="w-8 h-8 mx-auto text-amber-400" />
                <div className="text-xs font-bold">画像を読み込めませんでした</div>
                <div className="text-[11px] font-mono text-slate-400 break-all">
                  {currentQuestion.imageUrl}
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsPhotoZoomed(true)}
                className="w-full h-full flex items-center justify-center cursor-zoom-in"
                aria-label="写真を拡大表示"
              >
                <img
                  src={currentQuestion.imageUrl}
                  alt={`第${currentIndex + 1}問の写真`}
                  onError={() => setImageError(true)}
                  className="w-full h-full object-contain"
                />
              </button>
            )}
            {!imageError && (
              <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-full bg-slate-900/75 text-white text-[10px] font-bold pointer-events-none">
                タップで拡大
              </span>
            )}
          </div>

          {/* プレイ中：ヒント */}
          {phase === 'playing' && currentQuestion.hint && (
            <div className="bg-white rounded-2xl p-3.5 shadow-xs">
              {showHint ? (
                <div className="flex items-start gap-2 text-xs font-bold text-amber-900">
                  <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <span>{currentQuestion.hint}</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setUsedHint(true);
                    setShowHint(true);
                  }}
                  className="w-full flex items-center justify-center gap-1.5 text-xs font-bold text-amber-700 hover:text-amber-900 cursor-pointer"
                >
                  <Lightbulb className="w-4 h-4" />
                  <span>ヒントを見る（この問題のスコア −15%）</span>
                </button>
              )}
            </div>
          )}

          {/* 結果カード */}
          {phase === 'result' && latestRecord && (
            <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-extrabold text-emerald-700">
                    {getScoreComment(latestRecord.result.score, latestRecord.result.sameFloor)}
                  </div>
                  <div className="text-lg font-black text-slate-900 mt-0.5">
                    {latestRecord.question.answerLabel}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-2xl font-black font-mono text-theme">
                    +{latestRecord.result.score}
                  </div>
                  <div className="text-[10px] font-bold text-slate-400">
                    / 1000 pt{latestRecord.usedHint ? '（ヒント）' : ''}
                  </div>
                </div>
              </div>

              {latestRecord.question.explanation && (
                <p className="text-xs text-slate-600 bg-slate-50 rounded-2xl p-3 leading-relaxed">
                  {latestRecord.question.explanation}
                </p>
              )}

              <button
                type="button"
                onClick={handleNextRound}
                className="w-full py-3 rounded-2xl bg-theme text-white text-sm font-extrabold inline-flex items-center justify-center gap-1.5 shadow-xs hover:opacity-90 active:scale-95 transition-all cursor-pointer"
              >
                <span>{currentIndex + 1 >= questions.length ? '最終結果を見る' : '次の問題へ'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* 右：回答・確認マップ */}
        {renderMapPanel()}
      </div>

      {/* 写真拡大ライトボックス */}
      {isPhotoZoomed && !imageError && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsPhotoZoomed(false)}
        >
          <button
            type="button"
            onClick={() => setIsPhotoZoomed(false)}
            aria-label="拡大表示を閉じる"
            className="absolute top-4 right-4 p-2 rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={currentQuestion.imageUrl}
            alt="拡大写真"
            className="max-w-full max-h-[88vh] object-contain rounded-xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};
