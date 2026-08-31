import React, { useState } from 'react';
import { ShieldCheck, User, Lock, AlertCircle, X, CheckCircle2, Building, Store, Mic2 } from 'lucide-react';
import { Booth, TimelineEvent, UserSession } from '../types';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  booths: Booth[];
  timeline?: TimelineEvent[];
  currentUser: UserSession | null;
  onLogin?: (user: UserSession) => void;
  onLoginSuccess?: (user: UserSession) => void;
  onLogout?: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  booths,
  timeline = [],
  currentUser,
  onLogin,
  onLoginSuccess,
  onLogout
}) => {
  const [authType, setAuthType] = useState<'booth' | 'stage' | 'admin'>('booth');
  const [username, setUsername] = useState('');
  const [selectedBoothId, setSelectedBoothId] = useState(booths[0]?.id || 'booth-1');
  const [selectedEventId, setSelectedEventId] = useState(timeline[0]?.id || 'time-1');
  const [passcode, setPasscode] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const triggerLoginSuccess = (session: UserSession) => {
    if (typeof onLogin === 'function') {
      onLogin(session);
    }
    if (typeof onLoginSuccess === 'function') {
      onLoginSuccess(session);
    }
  };

  // Clear messages whenever modal state or user session changes
  React.useEffect(() => {
    if (isOpen) {
      setErrorMessage('');
      setSuccessMessage('');
      setPasscode('');
    }
  }, [isOpen, currentUser]);

  if (!isOpen) return null;

  const handleLogoutClick = () => {
    setSuccessMessage('');
    setErrorMessage('');
    setPasscode('');
    setUsername('');
    if (typeof onLogout === 'function') {
      onLogout();
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (authType === 'admin') {
      // Admin verification
      const trimmedUser = username.trim().toLowerCase();
      const validAdminUsers = ['admin', 'staff', '実行委員', '実行委員会', '生徒会', '本部'];
      const isValidUser = validAdminUsers.includes(trimmedUser) || trimmedUser.startsWith('admin');

      if (!isValidUser) {
        setErrorMessage('実行委員会アカウント名を入力してください（例: admin）');
        return;
      }

      if (passcode !== '2026' && passcode !== '1234') {
        setErrorMessage('管理者パスワードが違います（初期: 2026 または 1234）');
        return;
      }

      const session: UserSession = {
        name: trimmedUser,
        username: trimmedUser,
        role: 'admin',
        displayName: '南高祭運営委員会',
        token: `adm_${Date.now()}`
      };

      triggerLoginSuccess(session);
      setSuccessMessage('南高祭運営委員会としてログインしました');
      setTimeout(() => {
        setSuccessMessage('');
        onClose();
      }, 700);
    } else if (authType === 'stage') {
      // Stage staff verification
      const targetEvent = timeline.find((t) => t.id === selectedEventId);
      if (!targetEvent) {
        setErrorMessage('担当するステージ公演を選択してください');
        return;
      }

      const expectedPasscode = targetEvent.passcode || '1234';
      if (passcode !== expectedPasscode && passcode !== '2026' && passcode !== '1234') {
        setErrorMessage(`公演担当者パスワードが違います（初期設定: ${expectedPasscode}）`);
        return;
      }

      const session: UserSession = {
        name: targetEvent.performer,
        username: `stage_${targetEvent.id}`,
        role: 'stage_staff',
        displayName: `${targetEvent.performer}`,
        assignedStageEventId: targetEvent.id,
        assignedStageEventTitle: targetEvent.title,
        token: `stg_${Date.now()}`
      };

      triggerLoginSuccess(session);
      setSuccessMessage(`${targetEvent.performer} 担当者としてログインしました`);
      setTimeout(() => {
        setSuccessMessage('');
        onClose();
      }, 700);
    } else {
      // Booth staff verification
      const targetBooth = booths.find((b) => b.id === selectedBoothId);
      if (!targetBooth) {
        setErrorMessage('担当ブースを選択してください');
        return;
      }

      const expectedPasscode = targetBooth.passcode || '1234';
      if (passcode !== expectedPasscode && passcode !== '2026' && passcode !== '1234') {
        setErrorMessage(`ブース担当者パスワードが違います（初期設定: ${expectedPasscode}）`);
        return;
      }

      const session: UserSession = {
        name: targetBooth.name,
        username: `booth_${targetBooth.id}`,
        role: 'booth_staff',
        displayName: `${targetBooth.organization} ${targetBooth.name}`,
        assignedBoothId: targetBooth.id,
        assignedBoothName: targetBooth.name,
        token: `bst_${Date.now()}`
      };

      triggerLoginSuccess(session);
      setSuccessMessage(`${targetBooth.organization} 担当者としてログインしました`);
      setTimeout(() => {
        setSuccessMessage('');
        onClose();
      }, 700);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={onClose} />

      {/* Modal Card */}
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border-4 border-[#4ECDC4] overflow-hidden z-10 animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-[#FF6B6B] to-[#FFA07A] text-white flex items-center justify-between border-b-4 border-[#4ECDC4]">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-[#FFE66D]" />
            </div>
            <div>
              <h3 className="font-black text-base sm:text-lg">関係者ログイン</h3>
              <p className="text-xs text-white/90">実行委員会・ブース・公演担当者専用</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* If already logged in */}
          {currentUser ? (
            <div className="space-y-4">
              <div className="p-4 bg-emerald-50 rounded-2xl border-2 border-emerald-300 space-y-2">
                <div className="flex items-center gap-2 text-emerald-800 font-black text-sm">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>ログイン中</span>
                </div>
                <div className="text-xs text-emerald-900 space-y-1 pl-7">
                  <div>
                    <strong>ユーザー種別:</strong>{' '}
                    {currentUser.role === 'admin'
                      ? '学校祭実行委員会（全権限）'
                      : currentUser.role === 'stage_staff'
                      ? 'ステージ公演担当者'
                      : '各ブース担当者'}
                  </div>
                  <div>
                    <strong>表示名:</strong> {currentUser.displayName}
                  </div>
                  {currentUser.assignedBoothName && (
                    <div>
                      <strong>担当ブース:</strong> {currentUser.assignedBoothName}
                    </div>
                  )}
                  {currentUser.assignedStageEventTitle && (
                    <div>
                      <strong>担当公演:</strong> {currentUser.assignedStageEventTitle}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleLogoutClick}
                  className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs sm:text-sm transition-colors"
                >
                  ログアウトする
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-2.5 bg-[#4ECDC4] hover:bg-[#3dbdb5] text-white font-bold rounded-xl text-xs sm:text-sm transition-colors shadow-xs"
                >
                  閉じる
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              {/* Type Switcher */}
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-2xl">
                <button
                  type="button"
                  onClick={() => {
                    setAuthType('booth');
                    setErrorMessage('');
                  }}
                  className={`py-2 px-2 rounded-xl text-xs font-black flex items-center justify-center gap-1 transition-all ${
                    authType === 'booth'
                      ? 'bg-white text-[#2F2F2F] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Store className="w-3.5 h-3.5 text-[#FF6B6B]" />
                  <span>ブース担当</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthType('stage');
                    setErrorMessage('');
                  }}
                  className={`py-2 px-2 rounded-xl text-xs font-black flex items-center justify-center gap-1 transition-all ${
                    authType === 'stage'
                      ? 'bg-white text-[#2F2F2F] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Mic2 className="w-3.5 h-3.5 text-[#8B5CF6]" />
                  <span>公演担当</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthType('admin');
                    setErrorMessage('');
                  }}
                  className={`py-2 px-2 rounded-xl text-xs font-black flex items-center justify-center gap-1 transition-all ${
                    authType === 'admin'
                      ? 'bg-white text-[#2F2F2F] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#4ECDC4]" />
                  <span>実行委員本部</span>
                </button>
              </div>

              {/* Selector based on authType */}
              {authType === 'booth' ? (
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    担当するブースを選択
                  </label>
                  <select
                    value={selectedBoothId}
                    onChange={(e) => setSelectedBoothId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#F7FFF7] border-2 border-[#4ECDC4]/50 rounded-xl text-xs sm:text-sm font-bold text-[#2F2F2F] focus:outline-none focus:border-[#4ECDC4]"
                  >
                    {booths.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.organization} - {b.name}（{b.locationName}）
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-slate-500">
                    ※選択したブースの情報・混雑度・メニューのみ編集可能になります。
                  </p>
                </div>
              ) : authType === 'stage' ? (
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    担当するステージ公演を選択
                  </label>
                  <select
                    value={selectedEventId}
                    onChange={(e) => setSelectedEventId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#F7FFF7] border-2 border-[#8B5CF6]/50 rounded-xl text-xs sm:text-sm font-bold text-[#2F2F2F] focus:outline-none focus:border-[#8B5CF6]"
                  >
                    {timeline.map((t) => (
                      <option key={t.id} value={t.id}>
                        Day{t.day} {t.startTime}〜 {t.performer}「{t.title}」
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-slate-500">
                    ※選択した公演の進行状況・遅延連絡・メッセージを編集できます。
                  </p>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    実行委員会 ユーザー名
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="admin"
                      className="w-full pl-9 pr-3 py-2.5 bg-[#F7FFF7] border-2 border-[#4ECDC4]/50 rounded-xl text-xs sm:text-sm font-bold text-[#2F2F2F] focus:outline-none focus:border-[#4ECDC4]"
                    />
                  </div>
                </div>
              )}

              {/* Password Input */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  パスワード / パスコード
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder={authType === 'admin' ? '2026 または 1234' : '1234'}
                    className="w-full pl-9 pr-3 py-2.5 bg-[#F7FFF7] border-2 border-[#4ECDC4]/50 rounded-xl text-xs sm:text-sm font-bold text-[#2F2F2F] focus:outline-none focus:border-[#4ECDC4]"
                  />
                </div>
              </div>

              {/* Error & Success Messages */}
              {errorMessage && (
                <div className="p-3 bg-red-50 text-red-700 rounded-xl border border-red-200 text-xs font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {successMessage && (
                <div className="p-3 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-200 text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>{successMessage}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-[#FF6B6B] hover:bg-[#ff5252] text-white font-black rounded-xl text-xs sm:text-sm shadow-md transition-all active:scale-98"
              >
                ログインして認証する
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
