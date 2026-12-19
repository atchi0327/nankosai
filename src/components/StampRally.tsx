import React, { useState, useEffect, useRef } from 'react';
import { StampSpot, Booth, StampRallyStats, UserSession, FestivalSettings } from '../types';
import { supabase, formatTimestampDisplay } from '../lib/supabase';
import { INITIAL_STAMP_STATS } from '../data/initialData';
import {
  Award,
  QrCode,
  CheckCircle2,
  Camera,
  Check,
  PartyPopper,
  Users,
  Flame,
  X,
  AlertCircle,
  MapPin,
  Lightbulb,
  Trophy,
  Gift
} from 'lucide-react';
import confetti from 'canvas-confetti';
import jsQR from 'jsqr';
import { getThemePalette, decorEmoji } from '../utils/themeColors';

interface StampRallyProps {
  stampSpots: StampSpot[];
  booths: Booth[];
  stats?: StampRallyStats;
  currentUser?: UserSession | null;
  themeColor?: string;
  settings?: FestivalSettings;
  pendingStamp?: { spotId?: string; code: string } | null;
  onClearPendingStamp?: () => void;
  onCollectStamp: (spotId: string) => void;
  onResetStamps?: () => void;
  onOpenStaffConsole?: (tab: 'booth' | 'schedule' | 'lost_item' | 'bulletin' | 'emergency' | 'stamp' | 'settings') => void;
}

interface CelebrationPopup {
  type: 'single' | 'complete';
  spotTitle: string;
  spotNumber: number;
  collectedCount: number;
  totalCount: number;
  fromUrl?: boolean;
}

function parseStampScanInput(rawText: string): { spotId?: string; code: string } | null {
  const trimmed = rawText.trim();
  if (!trimmed) return null;

  try {
    const url = new URL(trimmed, window.location.origin);
    const code = url.searchParams.get('stamp')?.trim();
    const spotId =
      url.searchParams.get('spot')?.trim() ||
      url.searchParams.get('spotId')?.trim() ||
      undefined;
    if (code) return { spotId, code };
  } catch {
    // URLでない場合は下の処理へ
  }

  if (trimmed.includes('stamp=')) {
    const queryPart = (trimmed.includes('?') ? trimmed.split('?')[1] : trimmed).split('#')[0];
    const params = new URLSearchParams(queryPart);
    const code = params.get('stamp')?.trim();
    const spotId =
      params.get('spot')?.trim() ||
      params.get('spotId')?.trim() ||
      undefined;
    if (code) return { spotId, code };
  }

  return { code: trimmed };
}

export const StampRally: React.FC<StampRallyProps> = ({
  stampSpots,
  stats,
  themeColor,
  settings,
  pendingStamp,
  onClearPendingStamp,
  onCollectStamp
}) => {
  const theme = getThemePalette(themeColor);
  const showEmoji = Boolean(settings?.showDecorativeEmojis);

  const [selectedSpotId, setSelectedSpotId] = useState<string>(stampSpots[0]?.id || '');
  const [inputCode, setInputCode] = useState<string>('');
  const [codeError, setCodeError] = useState<string | null>(null);
  const [celebration, setCelebration] = useState<CelebrationPopup | null>(null);
  const [showScannerModal, setShowScannerModal] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [certificateName, setCertificateName] = useState<string>('南高祭 探検隊員');

  const [failedAttempts, setFailedAttempts] = useState<number>(() => {
    return Number(localStorage.getItem('stamp_failed_attempts') || '0');
  });
  const [lockUntil, setLockUntil] = useState<number>(() => {
    return Number(localStorage.getItem('stamp_lock_until') || '0');
  });
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const handledPendingKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!selectedSpotId && stampSpots.length > 0) {
      setSelectedSpotId(stampSpots[0].id);
    }
  }, [stampSpots, selectedSpotId]);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      if (lockUntil > now) {
        setRemainingSeconds(Math.ceil((lockUntil - now) / 1000));
      } else {
        setRemainingSeconds(0);
        if (lockUntil !== 0) {
          setLockUntil(0);
          setFailedAttempts(0);
          localStorage.removeItem('stamp_lock_until');
          localStorage.removeItem('stamp_failed_attempts');
        }
      }
    }, 500);
    return () => clearInterval(timer);
  }, [lockUntil]);

  const collectedCount = stampSpots.filter((s) => s.collected).length;
  const totalCount = stampSpots.length;
  const isComplete = totalCount > 0 && collectedCount === totalCount;
  const progressPercent = totalCount > 0 ? Math.round((collectedCount / totalCount) * 100) : 0;

  const currentStats: StampRallyStats = stats || INITIAL_STAMP_STATS;
  const prizeThreshold = currentStats.prizeAlertThreshold ?? 15;
  const isPrizeSoldOut = currentStats.prizesRemaining <= 0;
  const isPrizeLowStock = !isPrizeSoldOut && currentStats.prizesRemaining <= prizeThreshold;

  const fireConfetti = (isGrandFinale: boolean) => {
    try {
      if (isGrandFinale) {
        confetti({
          particleCount: 120,
          spread: 85,
          origin: { y: 0.55 }
        });
        setTimeout(() => {
          confetti({
            particleCount: 80,
            angle: 60,
            spread: 60,
            origin: { x: 0, y: 0.65 }
          });
          confetti({
            particleCount: 80,
            angle: 120,
            spread: 60,
            origin: { x: 1, y: 0.65 }
          });
        }, 300);
      } else {
        confetti({
          particleCount: 65,
          spread: 65,
          origin: { y: 0.6 }
        });
      }
    } catch {
      // ignore
    }
  };

  // スタンプ1個獲得時の自動クローズ（URL経由時は案内を読めるよう少し長め）
  useEffect(() => {
    if (!celebration || celebration.type === 'complete') return;
    const delay = celebration.fromUrl ? 4500 : 2800;
    const timer = setTimeout(() => {
      setCelebration(null);
    }, delay);
    return () => clearTimeout(timer);
  }, [celebration]);

  // サーバー側RPC照合＋ロック判定の共通処理
  const verifyAndCollectSpot = async (
    fallbackTargetId: string,
    rawCode: string,
    fromUrl = false
  ) => {
    const parsed = parseStampScanInput(rawCode);
    if (!parsed || isVerifying) return;

    if (parsed.spotId && !stampSpots.some((s) => s.id === parsed.spotId)) {
      setCodeError('このQRコードに対応するスポットが見つかりませんでした。');
      return;
    }

    const targetId = parsed.spotId || fallbackTargetId;
    const clean = parsed.code;
    if (!targetId || !clean) return;

    if (Date.now() < lockUntil) {
      const left = Math.max(1, Math.ceil((lockUntil - Date.now()) / 1000));
      setCodeError(`入力ミスが続いたためロック中です（あと ${left} 秒）`);
      return;
    }

    const targetIndex = stampSpots.findIndex((s) => s.id === targetId);
    const targetSpot = stampSpots[targetIndex];
    if (!targetSpot) return;

    setSelectedSpotId(targetId);

    if (targetSpot.collected) {
      setCodeError('このスタンプは既に獲得済みです！');
      return;
    }

    setIsVerifying(true);
    setCodeError(null);

    try {
      const { data: isValid, error } = await supabase.rpc('verify_stamp_passcode', {
        target_spot_id: targetId,
        input_code: clean
      });

      if (error) throw error;

      if (isValid) {
        setFailedAttempts(0);
        setLockUntil(0);
        localStorage.removeItem('stamp_failed_attempts');
        localStorage.removeItem('stamp_lock_until');

        const nextCollectedCount = collectedCount + 1;
        const willBeComplete = totalCount > 0 && nextCollectedCount >= totalCount;

        if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
          navigator.vibrate(willBeComplete ? [100, 60, 120, 60, 220] : 70);
        }

        fireConfetti(willBeComplete);
        onCollectStamp(targetSpot.id);

        setInputCode('');
        stopCamera();
        setShowScannerModal(false);

        setCelebration({
          type: willBeComplete ? 'complete' : 'single',
          spotTitle: targetSpot.title,
          spotNumber: targetSpot.order || targetIndex + 1,
          collectedCount: nextCollectedCount,
          totalCount,
          fromUrl
        });
      } else {
        const nextAttempts = failedAttempts + 1;
        setFailedAttempts(nextAttempts);
        try {
          localStorage.setItem('stamp_failed_attempts', String(nextAttempts));
        } catch {}

        if (nextAttempts >= 3) {
          const until = Date.now() + 30 * 1000;
          setLockUntil(until);
          try {
            localStorage.setItem('stamp_lock_until', String(until));
          } catch {}
          setCodeError('3回連続で間違えたため、30秒間入力をロックしました。');
        } else {
          setCodeError(`シークレットコードが違います（残り試行回数: ${3 - nextAttempts}回）`);
        }
      }
    } catch (err) {
      console.error(err);
      setCodeError('通信エラーが発生しました。もう一度お試しください。');
    } finally {
      setIsVerifying(false);
    }
  };

  // 標準カメラ経由（?spot=...&stamp=...）の自動照合
  useEffect(() => {
    if (!pendingStamp) {
      handledPendingKeyRef.current = null;
      return;
    }
    if (stampSpots.length === 0) return;

    const key = `${pendingStamp.spotId ?? ''}::${pendingStamp.code}`;
    if (handledPendingKeyRef.current === key) return;
    handledPendingKeyRef.current = key;

    const fallbackId = pendingStamp.spotId || selectedSpotId || stampSpots[0]?.id;
    const rawInput = pendingStamp.spotId
      ? `?spot=${encodeURIComponent(pendingStamp.spotId)}&stamp=${encodeURIComponent(pendingStamp.code)}`
      : pendingStamp.code;

    void verifyAndCollectSpot(fallbackId, rawInput, true).finally(() => {
      onClearPendingStamp?.();
    });
  }, [pendingStamp, stampSpots]);

  const handleVerifyPasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = selectedSpotId || stampSpots[0]?.id;
    await verifyAndCollectSpot(targetId, inputCode);
  };

  // Real Camera QR Code Scanner with jsQR
  const startCamera = async () => {
    setCameraError(null);
    setShowScannerModal(true);

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('お使いのブラウザはカメラ機能に対応していません。コード手動入力をご利用ください。');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute('playsinline', 'true');
        await videoRef.current.play();
        requestAnimationFrame(tickScan);
      }
    } catch (err: any) {
      console.warn('Camera stream error:', err);
      setCameraError(
        'カメラの起動に失敗しました。カメラのアクセス許可が許可されているかご確認ください。（手動コード入力もご利用いただけます）'
      );
    }
  };

  const stopCamera = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  const tickScan = () => {
    if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
      const video = videoRef.current;
      const canvas = canvasRef.current || document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');

      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'dontInvert'
        });

        if (code && code.data) {
          const targetId = selectedSpotId || stampSpots[0]?.id;
          stopCamera();
          setShowScannerModal(false);
          verifyAndCollectSpot(targetId, code.data);
          return;
        }
      }
    }
    animationFrameRef.current = requestAnimationFrame(tickScan);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* スタンプ押印アニメーション用CSS */}
      <style>{`
        @keyframes mobileStampSlam {
          0% { transform: scale(2.6) rotate(-20deg); opacity: 0; }
          55% { transform: scale(0.9) rotate(4deg); opacity: 1; }
          78% { transform: scale(1.06) rotate(-2deg); }
          100% { transform: scale(1) rotate(0deg); opacity: 1; }
        }
        @keyframes mobileRingWave {
          0% { transform: scale(0.75); opacity: 0.9; }
          100% { transform: scale(2.15); opacity: 0; }
        }
        .stamp-slam-anim {
          animation: mobileStampSlam 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .stamp-ring-anim {
          animation: mobileRingWave 0.9s ease-out forwards;
        }
      `}</style>

      {/* 1. STAMP RALLY BANNER & REAL-TIME PROGRESS */}
      <div className={`bg-gradient-to-br ${theme.heroGradient} rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden`}>
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="bg-white/20 backdrop-blur-xs text-white text-xs font-black px-3 py-1 rounded-full">
              第74回南高祭 校内探検イベント
            </span>
            {isComplete && (
              <span className="bg-white text-slate-900 text-xs font-extrabold px-3 py-1 rounded-full shadow-md flex items-center gap-1.5 animate-bounce">
                {showEmoji ? (
                  <span>🎉</span>
                ) : (
                  <PartyPopper className="w-3.5 h-3.5 text-theme" />
                )}
                <span>全スタンプ制覇達成！</span>
              </span>
            )}
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              校内スタンプラリー 2026
            </h1>
            <p className="text-xs sm:text-sm text-white/90 mt-1 leading-relaxed">
              校内各所に設置されたQRコードをカメラで読み取るか、看板のシークレットコードを入力してスタンプを集めよう！
            </p>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between text-xs sm:text-sm font-bold">
              <span>獲得進捗状況</span>
              <span className="font-mono text-base">{collectedCount} / {totalCount} スポット ({progressPercent}%)</span>
            </div>
            <div className="w-full h-3.5 bg-black/20 rounded-full overflow-hidden p-0.5">
              <div
                className="h-full bg-white rounded-full transition-all duration-500 shadow-xs"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 2. REAL-TIME STATS CARD (全体進行＆景品状況) */}
      <div className="bg-white rounded-2xl p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-slate-800 flex items-center gap-2">
            <Users className="w-4 h-4 text-theme" />
            全体スタンプラリー進行＆景品状況
          </h2>
          <span className="text-[11px] text-slate-400 font-mono">
            {formatTimestampDisplay(currentStats.lastUpdated)}
          </span>
        </div>

        {/* Low Stock / Sold Out Alert Banner */}
        {isPrizeSoldOut && (
          <div className="p-3 bg-red-50 rounded-xl text-xs font-black text-red-800 flex items-center gap-2 animate-pulse">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>【お知らせ】先着景品の配布は終了（配布完了）いたしました。スタンプラリーは引き続きお楽しみいただけます！</span>
          </div>
        )}

        {isPrizeLowStock && (
          <div className="p-3 bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl text-xs font-black text-orange-950 flex items-center justify-between gap-2 shadow-2xs animate-pulse">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-orange-600 shrink-0 animate-bounce" />
              <span>【景品残りわずか】先着景品は残りあと <strong>{currentStats.prizesRemaining}個</strong> です！お早めにゴールへお越しください！</span>
            </div>
            <span className="px-2 py-0.5 bg-orange-600 text-white rounded text-[10px] shrink-0 font-bold">残りわずか</span>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 rounded-xl bg-slate-50 text-center">
            <div className="text-xs text-slate-500 font-bold">参加総人数</div>
            <div className="text-lg sm:text-xl font-extrabold text-slate-900 mt-0.5 font-mono">
              {currentStats.totalParticipants} 人
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 text-center">
            <div className="text-xs text-slate-500 font-bold">全制覇達成者</div>
            <div className="text-lg sm:text-xl font-extrabold text-emerald-600 mt-0.5 font-mono">
              {currentStats.totalCompletions} 人
            </div>
          </div>
          <div className={`p-3 rounded-xl text-center transition-all ${
            isPrizeSoldOut
              ? 'bg-red-50 text-red-700'
              : isPrizeLowStock
              ? 'bg-orange-50 shadow-xs'
              : 'bg-slate-50'
          }`}>
            <div className={`text-xs font-bold flex items-center justify-center gap-1 ${
              isPrizeSoldOut ? 'text-red-700' : isPrizeLowStock ? 'text-orange-900 font-black' : 'text-slate-500'
            }`}>
              <span>先着景品 残り</span>
              {isPrizeLowStock && <Flame className="w-3.5 h-3.5 text-orange-600 animate-bounce" />}
            </div>
            <div className={`text-lg sm:text-xl font-extrabold mt-0.5 font-mono ${
              isPrizeSoldOut ? 'text-red-600 line-through' : isPrizeLowStock ? 'text-orange-600' : 'text-theme'
            }`}>
              {currentStats.prizesRemaining} 個
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 text-center">
            <div className="text-xs text-slate-500 font-bold">景品総準備数</div>
            <div className="text-lg sm:text-xl font-extrabold text-slate-700 mt-0.5 font-mono">
              {currentStats.totalPrizes} 個
            </div>
          </div>
        </div>
      </div>

      {/* 3. QR SCAN & CODE INPUT ACTIONS */}
      <div className="bg-white rounded-2xl p-5 shadow-xs space-y-4">
        <h2 className="text-sm font-extrabold text-slate-800 flex items-center gap-2">
          <QrCode className="w-4 h-4 text-theme" />
          スタンプを押す（QRスキャン または コード入力）
        </h2>

        {/* QR Camera Scan Trigger Button */}
        <button
          onClick={startCamera}
          className={`w-full py-4 rounded-2xl bg-gradient-to-r ${theme.buttonGradient} text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all active:scale-98 cursor-pointer`}
        >
          <Camera className="w-5 h-5 animate-pulse" />
          <span>カメラを起動してQRコードを読み取る</span>
        </button>

        {/* Manual Code Input */}
        <form onSubmit={handleVerifyPasscode} className="space-y-3 pt-1">
          <div className="space-y-2.5">
            <select
              value={selectedSpotId}
              onChange={(e) => setSelectedSpotId(e.target.value)}
              className="w-full p-3 rounded-xl font-bold text-slate-800 bg-slate-100/80 text-xs sm:text-sm focus:bg-white focus:ring-2 focus:ring-theme focus:outline-hidden transition-colors"
            >
              {stampSpots.map((spot, idx) => (
                <option key={spot.id} value={spot.id}>
                  No.{spot.order || idx + 1} {spot.title} {spot.collected ? '（獲得済）' : ''}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value)}
              disabled={remainingSeconds > 0 || isVerifying}
              placeholder="シークレットコードを入力"
              className="w-full p-3 rounded-xl font-bold text-center tracking-wider bg-slate-100/80 text-slate-900 focus:bg-white focus:ring-2 focus:ring-theme focus:outline-hidden disabled:opacity-60 transition-colors"
            />
            <button
              type="submit"
              disabled={!inputCode.trim() || remainingSeconds > 0 || isVerifying}
              className={`w-full py-3 ${theme.primaryBg} ${theme.primaryHoverBg} text-white font-black rounded-xl shadow-xs disabled:opacity-50 transition-all cursor-pointer`}
            >
              {remainingSeconds > 0
                ? `ロック中（あと ${remainingSeconds} 秒）`
                : isVerifying
                ? '確認中...'
                : 'スタンプをゲット！'}
            </button>
          </div>

          {codeError && (
            <div className="p-3 bg-red-50 rounded-xl text-xs font-bold text-red-700 flex items-center gap-1.5 animate-shake">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{codeError}</span>
            </div>
          )}
        </form>
      </div>

      {/* 4. STAMP SPOTS LIST */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-slate-800 flex items-center gap-2">
            <Award className="w-4 h-4 text-theme" />
            スタンプ設置スポット ({collectedCount} / {totalCount} 獲得済み)
          </h2>
          <span className="text-xs font-mono font-bold text-slate-500">
            {progressPercent}% 完了
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {stampSpots.map((spot, index) => {
            const spotNumber = spot.order || index + 1;
            return (
              <div
                key={spot.id}
                className={`p-4 rounded-2xl transition-all flex items-center justify-between gap-3 relative overflow-hidden ${
                  spot.collected
                    ? `${theme.softBg} shadow-xs`
                    : 'bg-white shadow-xs hover:shadow-md'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0 z-10">
                  <div className="relative shrink-0">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center font-mono font-black text-lg transition-all ${
                        spot.collected
                          ? `${theme.primaryBg} text-white shadow-xs`
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <span>{spotNumber}</span>
                    </div>
                    {spot.collected && (
                      <span className="absolute -bottom-1 -right-1 bg-emerald-600 text-white rounded-full p-0.5 shadow-xs">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold text-slate-500 font-mono">
                        No.{spotNumber}
                      </span>
                      {spot.collected ? (
                        <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" /> 獲得済
                        </span>
                      ) : (
                        <span className="text-[10px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                          未獲得
                        </span>
                      )}
                    </div>
                    <h3 className="font-extrabold text-sm sm:text-base text-slate-900 truncate mt-0.5">
                      {spot.title}
                    </h3>
                    <p className="text-xs text-slate-500 truncate mt-0.5 flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-0.5 shrink-0">
                        {showEmoji ? (
                          <span>📍</span>
                        ) : (
                          <MapPin className="w-3 h-3 text-slate-400" />
                        )}
                        <span>{spot.location}</span>
                      </span>
                      {spot.hint && !spot.collected && (
                        <span className="text-[11px] text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded-md font-medium truncate max-w-[180px] inline-flex items-center gap-0.5">
                          {showEmoji ? (
                            <span>💡</span>
                          ) : (
                            <Lightbulb className="w-3 h-3 text-amber-600 shrink-0" />
                          )}
                          <span className="truncate">{spot.hint}</span>
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. COMPLETION CERTIFICATE (Shown when all collected) */}
      {isComplete && (
        <div className="bg-gradient-to-br from-amber-100 via-orange-50 to-amber-50 rounded-3xl p-6 sm:p-8 text-center space-y-4 shadow-xl">
          <div className="w-16 h-16 rounded-full bg-amber-400 text-white flex items-center justify-center mx-auto text-3xl shadow-md">
            {showEmoji ? '🏆' : <Trophy className="w-8 h-8" />}
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-amber-950">
              第74回南高祭 スタンプラリー制覇認定証
            </h2>
            <p className="text-xs sm:text-sm text-amber-800 mt-1">
              校内すべてのスポットを巡り、見事コンプリートしました！
            </p>
          </div>

          <div className="p-4 bg-white/95 rounded-2xl shadow-xs max-w-sm mx-auto space-y-2.5">
            <div className="text-xs text-slate-500 font-bold">認定者名</div>
            <input
              type="text"
              value={certificateName}
              onChange={(e) => setCertificateName(e.target.value)}
              className="w-full text-center font-black text-lg text-slate-900 bg-slate-50 rounded-xl py-1.5 px-3 focus:bg-white focus:ring-2 focus:ring-amber-400 focus:outline-hidden"
            />
            <div className="text-xs text-amber-800 font-bold pt-1 flex items-center justify-center gap-1">
              {showEmoji ? (
                <span>🎁</span>
              ) : (
                <Gift className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              )}
              <span>本部総合案内所（本館1F）にて画面を提示し、限定記念品をお受け取りください！</span>
            </div>
          </div>
        </div>
      )}

      {/* 6. CAMERA SCANNER MODAL */}
      {showScannerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/80 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-slate-900 text-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="p-4 bg-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-theme" />
                <h3 className="font-extrabold text-sm">QRコードをスキャン</h3>
              </div>
              <button
                onClick={() => {
                  stopCamera();
                  setShowScannerModal(false);
                }}
                className="p-1 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 space-y-3">
              {cameraError ? (
                <div className="p-6 text-center space-y-3">
                  <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
                  <p className="text-xs text-slate-300 leading-relaxed">{cameraError}</p>
                  <button
                    onClick={() => {
                      stopCamera();
                      setShowScannerModal(false);
                    }}
                    className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-xl text-xs font-bold cursor-pointer"
                  >
                    閉じて手動入力に戻る
                  </button>
                </div>
              ) : (
                <div className="relative aspect-square bg-black rounded-2xl overflow-hidden flex items-center justify-center">
                  <video
                    ref={videoRef}
                    className="w-full h-full object-cover"
                    autoPlay
                    playsInline
                    muted
                  />
                  <canvas ref={canvasRef} className="hidden" />

                  <div className="absolute inset-8 border-2 border-white/80 rounded-2xl pointer-events-none animate-pulse flex items-center justify-center">
                    <span className="text-[11px] font-bold text-white bg-black/60 px-2.5 py-1 rounded-lg">
                      QRコードを枠内に収めてください
                    </span>
                  </div>
                </div>
              )}

              <p className="text-center text-xs text-slate-400">
                ブース看板のQRコードをカメラに向けると自動でスタンプが押されます
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 7. スマホ最適化 スタンプ獲得＆全制覇 祝福アニメーションモーダル */}
      {celebration && (
        <div
          onClick={() => setCelebration(null)}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in duration-200 select-none"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-[330px] sm:max-w-sm rounded-3xl p-6 text-center shadow-2xl overflow-hidden ${
              celebration.type === 'complete'
                ? 'bg-gradient-to-b from-amber-50 via-white to-orange-50'
                : 'bg-white'
            }`}
          >
            <button
              type="button"
              onClick={() => setCelebration(null)}
              className="absolute top-3 right-3 p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition-colors cursor-pointer"
              aria-label="閉じる"
            >
              <X className="w-4 h-4" />
            </button>

            {/* 押印アニメーション領域 */}
            <div className="relative w-24 h-24 mx-auto my-2 flex items-center justify-center">
              <div
                className={`absolute inset-0 rounded-full border-4 stamp-ring-anim ${
                  celebration.type === 'complete' ? 'border-amber-400' : 'border-slate-300'
                }`}
              />
              <div
                className={`stamp-slam-anim w-22 h-22 rounded-full flex flex-col items-center justify-center shadow-lg text-white ${
                  celebration.type === 'complete'
                    ? 'bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500'
                    : `bg-gradient-to-br ${theme.buttonGradient}`
                }`}
              >
                {celebration.type === 'complete' ? (
                  <Award className="w-10 h-10 text-white drop-shadow-xs" />
                ) : (
                  <span className="font-mono font-black text-2xl leading-none">
                    No.{celebration.spotNumber}
                  </span>
                )}
                <span className="text-[10px] font-black tracking-widest mt-1 bg-black/20 px-2 py-0.5 rounded-full">
                  {celebration.type === 'complete' ? 'COMPLETE!' : 'STAMP GET!'}
                </span>
              </div>
            </div>

            {/* テキスト・進捗 */}
            <div className="mt-4 space-y-1.5">
              {celebration.type === 'complete' ? (
                <>
                  <div className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-black">
                    <PartyPopper className="w-3.5 h-3.5" />
                    <span>全スポット完全制覇達成！</span>
                  </div>
                  <h3 className="text-xl font-black text-slate-900 tracking-tight">
                    おめでとうございます！
                  </h3>
                  <p className="text-xs text-slate-600 font-medium leading-relaxed px-1">
                    全 <strong className="text-amber-700">{celebration.totalCount}箇所</strong> のスタンプを集めました！画面下の認定証を本部総合案内所でお見せください。
                  </p>
                </>
              ) : (
                <>
                  <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-black">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>スタンプ獲得！</span>
                  </div>
                  <h3 className="text-lg font-black text-slate-900 line-clamp-2 px-1">
                    {celebration.spotTitle}
                  </h3>
                  <p className="text-xs text-slate-500 font-bold">
                    現在の達成状況：
                    <span className="text-base font-black text-theme mx-1">
                      {celebration.collectedCount}
                    </span>
                    / {celebration.totalCount} 個
                  </p>
                  {celebration.fromUrl && (
                    <p className="text-[11px] font-bold text-slate-600 bg-slate-100 rounded-xl px-3 py-1.5 mt-2">
                      2個目からは「カメラを起動」ボタンで読み取れます
                    </p>
                  )}
                </>
              )}
            </div>

            {/* 進捗ゲージ */}
            <div className="mt-4">
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden p-0.5">
                <div
                  style={{
                    width: `${Math.min(100, Math.round((celebration.collectedCount / Math.max(1, celebration.totalCount)) * 100))}%`
                  }}
                  className={`h-full rounded-full transition-all duration-700 bg-gradient-to-r ${
                    celebration.type === 'complete'
                      ? 'from-amber-400 to-rose-500'
                      : theme.buttonGradient
                  }`}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setCelebration(null)}
              className={`mt-5 w-full py-3 rounded-2xl font-black text-xs sm:text-sm shadow-md active:scale-95 transition-transform cursor-pointer ${
                celebration.type === 'complete'
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white'
                  : 'bg-slate-900 text-white'
              }`}
            >
              {celebration.type === 'complete' ? '認定証を見る' : 'OK（つぎのスポットへ）'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
