import React, { useState, useEffect } from 'react';
import { Booth, CongestionLevel, UserSession } from '../types';
import { CongestionBadge } from './CongestionBadge';
import {
  X,
  Plus,
  Minus,
  Lock,
  KeyRound,
  Store,
  CheckCircle2,
  Send
} from 'lucide-react';

interface BoothManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  booths: Booth[];
  initialSelectedBoothId?: string;
  currentUser: UserSession | null;
  onOpenLogin: () => void;
  onUpdateBooth: (
    boothId: string,
    updates: {
      congestion: CongestionLevel;
      waitTimeMinutes: number;
      statusMessage: string;
    }
  ) => void;
}

const PRESET_MESSAGES = [
  '焼きたて・出来たてを提供中！',
  'ただいまスムーズにご案内できます！',
  '待ち列が短縮されています！',
  '整理券を教室前で配布中です！',
  '残りわずか！お早めにお越しください！',
  '午後の回は14:00よりスタート！',
  '冷房が効いていて涼しいです🎐',
  '本日の分は完売いたしました🙇'
];

export const BoothManagerModal: React.FC<BoothManagerModalProps> = ({
  isOpen,
  onClose,
  booths,
  initialSelectedBoothId,
  currentUser,
  onOpenLogin,
  onUpdateBooth
}) => {
  // If booth_staff, force assigned booth
  const effectiveInitialBoothId =
    currentUser?.role === 'booth_staff' && currentUser.assignedBoothId
      ? currentUser.assignedBoothId
      : initialSelectedBoothId || booths[0]?.id || '';

  const [selectedBoothId, setSelectedBoothId] = useState<string>(effectiveInitialBoothId);
  const [congestion, setCongestion] = useState<CongestionLevel>('moderate');
  const [waitTime, setWaitTime] = useState<number>(10);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  // Sync if assigned booth
  useEffect(() => {
    if (currentUser?.role === 'booth_staff' && currentUser.assignedBoothId) {
      setSelectedBoothId(currentUser.assignedBoothId);
    } else if (initialSelectedBoothId) {
      setSelectedBoothId(initialSelectedBoothId);
    }
  }, [currentUser, initialSelectedBoothId]);

  const currentBooth = booths.find((b) => b.id === selectedBoothId) || booths[0];

  useEffect(() => {
    if (currentBooth) {
      setCongestion(currentBooth.congestion);
      setWaitTime(currentBooth.waitTimeMinutes);
      setStatusMessage(currentBooth.statusMessage);
    }
  }, [selectedBoothId, currentBooth?.id]);

  if (!isOpen) return null;

  const handleLevelSelect = (level: CongestionLevel) => {
    setCongestion(level);
    if (level === 'vacant') setWaitTime(0);
    else if (level === 'moderate' && (waitTime === 0 || waitTime > 15)) setWaitTime(10);
    else if (level === 'crowded' && (waitTime < 20 || waitTime > 35)) setWaitTime(25);
    else if (level === 'very_crowded' && waitTime < 40) setWaitTime(45);
    else if (level === 'sold_out') setWaitTime(30);
  };

  const handleAdjustWait = (delta: number) => {
    setWaitTime((prev) => Math.max(0, Math.min(180, prev + delta)));
  };

  const handleSave = () => {
    if (!currentBooth) return;
    onUpdateBooth(selectedBoothId, {
      congestion,
      waitTimeMinutes: waitTime,
      statusMessage: statusMessage.trim() || '混雑状況を更新しました'
    });

    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      onClose();
    }, 1200);
  };

  return (
    <div
      id="booth-manager-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div className="bg-white rounded-2xl w-full max-w-xl max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-[#FF6B6B] to-[#FFA07A] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-white/20 rounded-xl backdrop-blur-xs">
              <Lock className="w-5 h-5 text-[#FFE66D]" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold flex items-center gap-2">
                <span>【関係者専用】混雑状況・管理パネル</span>
              </h2>
              <p className="text-xs text-white/90">
                {currentUser
                  ? currentUser.role === 'admin'
                    ? '実行委員会（全ブース編集可）'
                    : `担当: ${currentUser.displayName}`
                  : '関係者ログインが必要です'}
              </p>
            </div>
          </div>
          <button
            id="close-manager-modal-btn"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/20 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Not Authenticated Screen */}
        {!currentUser ? (
          <div className="p-6 sm:p-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 border-2 border-amber-200 text-amber-600 flex items-center justify-center mx-auto">
              <KeyRound className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h3 className="font-black text-base text-slate-800">関係者ログインが必要です</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                混雑度・待ち時間の更新は、実行委員会または各ブースの担当者のみ行うことができます。
              </p>
            </div>
            <div className="pt-2 flex justify-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs"
              >
                キャンセル
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenLogin();
                }}
                className="px-5 py-2.5 bg-[#FF6B6B] hover:bg-[#ff5252] text-white font-bold rounded-xl text-xs shadow-md active:scale-95"
              >
                ログイン画面を開く
              </button>
            </div>
          </div>
        ) : (
          /* Main Authenticated Editor Form */
          <div className="p-4 sm:p-6 overflow-y-auto space-y-5">
            {/* Booth Selector (Locked if booth_staff) */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">更新対象ブース</label>
              {currentUser.role === 'booth_staff' ? (
                <div className="p-3 bg-[#E8F8F5] rounded-xl border-2 border-[#4ECDC4] flex items-center gap-2 text-xs font-bold text-[#00796B]">
                  <Store className="w-4 h-4 text-[#4ECDC4]" />
                  <span>担当ブース: {currentBooth?.organization} - {currentBooth?.name}</span>
                </div>
              ) : (
                <select
                  id="manager-select-booth"
                  value={selectedBoothId}
                  onChange={(e) => setSelectedBoothId(e.target.value)}
                  className="w-full p-2.5 bg-[#F7FFF7] border-2 border-[#4ECDC4]/50 rounded-xl text-xs sm:text-sm font-bold text-[#2F2F2F] focus:outline-none focus:border-[#4ECDC4]"
                >
                  {booths.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.organization} - {b.name}（{b.locationName}）
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Congestion Level Selection Buttons */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">現在の混雑度</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  { level: 'vacant', label: '🟢 空いている', desc: '待ちなし・スムーズ' },
                  { level: 'moderate', label: '🟡 やや混雑', desc: '5〜15分待ち' },
                  { level: 'crowded', label: '🟠 混雑中', desc: '20〜35分待ち' },
                  { level: 'very_crowded', label: '🔴 大行列', desc: '40分以上・長蛇の列' },
                  { level: 'sold_out', label: '🟣 整理券・完売', desc: '受付一時停止' }
                ].map((item) => (
                  <button
                    key={item.level}
                    type="button"
                    onClick={() => handleLevelSelect(item.level as CongestionLevel)}
                    className={`p-2.5 rounded-xl text-left border-2 transition-all ${
                      congestion === item.level
                        ? 'border-[#FF6B6B] bg-[#FFF0F0] text-[#FF6B6B] shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 text-slate-700'
                    }`}
                  >
                    <div className="text-xs font-bold">{item.label}</div>
                    <div className="text-[10px] text-slate-500">{item.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Wait Time Stepper */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">目安待ち時間（分）</label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleAdjustWait(-5)}
                  className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold flex items-center justify-center text-lg"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <div className="flex-1 text-center py-2 bg-[#F7FFF7] rounded-xl border border-[#4ECDC4]/40">
                  <span className="text-2xl font-black text-[#2F2F2F]">{waitTime}</span>
                  <span className="text-xs font-bold text-slate-500 ml-1">分</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleAdjustWait(5)}
                  className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold flex items-center justify-center text-lg"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Status Message & Presets */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">来場者向けメッセージ</label>
              <input
                type="text"
                value={statusMessage}
                onChange={(e) => setStatusMessage(e.target.value)}
                placeholder="例: ただいま出来たてを提供中！"
                className="w-full p-2.5 bg-[#F7FFF7] border-2 border-[#4ECDC4]/50 rounded-xl text-xs sm:text-sm font-bold text-[#2F2F2F] focus:outline-none focus:border-[#4ECDC4]"
              />

              {/* Preset Chips */}
              <div className="flex items-center gap-1.5 flex-wrap pt-1">
                {PRESET_MESSAGES.map((msg, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setStatusMessage(msg)}
                    className="text-[11px] px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-medium transition-colors"
                  >
                    {msg}
                  </button>
                ))}
              </div>
            </div>

            {/* Save Button */}
            <div className="pt-2">
              {saveSuccess ? (
                <div className="py-3 bg-emerald-50 border-2 border-emerald-300 rounded-xl text-center text-emerald-800 text-xs font-bold flex items-center justify-center gap-2 animate-bounce">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>混雑状況を更新・反映しました！</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleSave}
                  className="w-full py-3 bg-[#FF6B6B] hover:bg-[#ff5252] text-white font-black rounded-xl text-sm shadow-md transition-all active:scale-98 flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>混雑状況を保存して全体に反映する</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
