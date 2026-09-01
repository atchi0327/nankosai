import React, { useState } from 'react';
import {
  ShieldCheck,
  User,
  Lock,
  AlertCircle,
  X,
  CheckCircle2,
  Building,
  Store,
  Mic2,
  Mail,
  KeyRound,
  Sparkles,
  Database
} from 'lucide-react';
import { Booth, TimelineEvent, UserSession, FestivalSettings, AccountCredential } from '../types';
import {
  authenticateWithSupabaseOrLocal,
  signInWithSupabaseAuth,
  isSupabaseConfigured,
  getStoredAccountCredentials
} from '../lib/supabase';
import { soundManager } from '../utils/soundEffects';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  booths: Booth[];
  timeline?: TimelineEvent[];
  currentUser: UserSession | null;
  settings?: FestivalSettings;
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
  settings,
  onLogin,
  onLoginSuccess,
  onLogout
}) => {
  const [authMode, setAuthMode] = useState<'email' | 'booth' | 'stage'>('email');
  const [emailOrId, setEmailOrId] = useState('');
  const [selectedBoothId, setSelectedBoothId] = useState(booths[0]?.id || 'booth-1');
  const [selectedEventId, setSelectedEventId] = useState(timeline[0]?.id || 'time-1');
  const [passcode, setPasscode] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const accounts: AccountCredential[] = getStoredAccountCredentials(settings);

  const triggerLoginSuccess = (session: UserSession) => {
    soundManager.playLoginSuccess();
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
    setEmailOrId('');
    if (typeof onLogout === 'function') {
      onLogout();
    }
  };

  const handleEmailLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!emailOrId.trim()) {
      setErrorMessage('メールアドレス または ID を入力してください');
      return;
    }
    if (!passcode.trim()) {
      setErrorMessage('パスワードを入力してください');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await authenticateWithSupabaseOrLocal(
        emailOrId,
        passcode,
        accounts,
        booths,
        timeline
      );

      if (res.success && res.session) {
        triggerLoginSuccess(res.session);
        setSuccessMessage(`${res.session.displayName} として認証完了しました！`);
        setTimeout(() => {
          setSuccessMessage('');
          onClose();
        }, 600);
      } else {
        setErrorMessage(res.error || '認証に失敗しました。メールアドレスとパスワードをお確かめください。');
      }
    } catch (err: any) {
      setErrorMessage('ログイン処理中にエラーが発生しました。');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDirectBoothLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const targetBooth = booths.find((b) => b.id === selectedBoothId);
    if (!targetBooth) {
      setErrorMessage('ブースを選択してください');
      return;
    }

    const expected = targetBooth.passcode || '1234';
    if (passcode !== expected && passcode !== '1234' && passcode !== '2026') {
      setErrorMessage(`パスワードが違います（初期: ${expected}）`);
      return;
    }

    const session: UserSession = {
      name: targetBooth.name,
      username: `booth_${targetBooth.id}`,
      role: 'booth_staff',
      displayName: `${targetBooth.organization}「${targetBooth.name}」`,
      assignedBoothId: targetBooth.id,
      assignedBoothName: `${targetBooth.organization}「${targetBooth.name}」`,
      token: `bst_${Date.now()}`
    };

    triggerLoginSuccess(session);
    setSuccessMessage(`${targetBooth.organization} 担当者としてログインしました`);
    setTimeout(() => {
      setSuccessMessage('');
      onClose();
    }, 600);
  };

  const handleDirectStageLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const targetEvent = timeline.find((t) => t.id === selectedEventId);
    if (!targetEvent) {
      setErrorMessage('担当するステージ公演を選択してください');
      return;
    }

    const expected = targetEvent.passcode || '1234';
    if (passcode !== expected && passcode !== '1234' && passcode !== '2026') {
      setErrorMessage(`公演担当者パスワードが違います（初期: ${expected}）`);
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
    }, 600);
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
              <div className="flex items-center gap-2">
                <h3 className="font-black text-base sm:text-lg">南高祭 関係者認証ログイン</h3>
                {isSupabaseConfigured() && (
                  <span className="text-[10px] bg-emerald-500/80 text-white font-black px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Database className="w-2.5 h-2.5" />
                    Supabase連携
                  </span>
                )}
              </div>
              <p className="text-xs text-white/90">運営委員会・各ブース・ステージ公演担当者</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-white transition-colors cursor-pointer"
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
                  <span>現在ログイン中</span>
                </div>
                <div className="text-xs text-emerald-900 space-y-1.5 pl-7">
                  <div>
                    <strong>ユーザー種別:</strong>{' '}
                    {currentUser.role === 'admin'
                      ? '南高祭運営委員会（全管理権限）'
                      : currentUser.role === 'stage_staff'
                      ? 'ステージ公演担当者'
                      : 'ブース担当者'}
                  </div>
                  <div>
                    <strong>アカウント表示名:</strong> {currentUser.displayName}
                  </div>
                  {currentUser.assignedBoothName && (
                    <div>
                      <strong>所属ブース:</strong> {currentUser.assignedBoothName}
                    </div>
                  )}
                  {currentUser.assignedStageEventTitle && (
                    <div>
                      <strong>担当ステージ:</strong> {currentUser.assignedStageEventTitle}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleLogoutClick}
                  className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs sm:text-sm transition-colors cursor-pointer"
                >
                  ログアウトする
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-2.5 bg-[#4ECDC4] hover:bg-[#3dbdb5] text-white font-bold rounded-xl text-xs sm:text-sm transition-colors shadow-xs cursor-pointer"
                >
                  閉じる
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Type Switcher */}
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-2xl">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('email');
                    setErrorMessage('');
                  }}
                  className={`py-2 px-2 rounded-xl text-xs font-black flex items-center justify-center gap-1 transition-all cursor-pointer ${
                    authMode === 'email'
                      ? 'bg-white text-[#2F2F2F] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5 text-[#FF6B6B]" />
                  <span>メール/ID認証</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('booth');
                    setErrorMessage('');
                  }}
                  className={`py-2 px-2 rounded-xl text-xs font-black flex items-center justify-center gap-1 transition-all cursor-pointer ${
                    authMode === 'booth'
                      ? 'bg-white text-[#2F2F2F] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Store className="w-3.5 h-3.5 text-[#4ECDC4]" />
                  <span>ブース一覧</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('stage');
                    setErrorMessage('');
                  }}
                  className={`py-2 px-2 rounded-xl text-xs font-black flex items-center justify-center gap-1 transition-all cursor-pointer ${
                    authMode === 'stage'
                      ? 'bg-white text-[#2F2F2F] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Mic2 className="w-3.5 h-3.5 text-[#8B5CF6]" />
                  <span>ステージ一覧</span>
                </button>
              </div>

              {/* Mode: Email/ID login */}
              {authMode === 'email' && (
                <form onSubmit={handleEmailLoginSubmit} className="space-y-3.5">
                  {/* Preset quick pills */}
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-1.5">
                    <div className="text-[10px] font-black text-slate-500 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-amber-500" />
                      <span>ワンクリック入力（指定アカウント）:</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEmailOrId('t26221mv@sapporo-minami-hs.info');
                          setPasscode('2026');
                          setErrorMessage('');
                        }}
                        className="text-[11px] font-black px-2.5 py-1 rounded-lg bg-red-100 hover:bg-red-200 text-red-800 transition-colors cursor-pointer border border-red-200"
                      >
                        🏛️ 運営委員会本部 (t26221mv...)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEmailOrId('atchi0327@gmail.com');
                          setPasscode('1234');
                          setErrorMessage('');
                        }}
                        className="text-[11px] font-black px-2.5 py-1 rounded-lg bg-teal-100 hover:bg-teal-200 text-teal-800 transition-colors cursor-pointer border border-teal-200"
                      >
                        👻 3-Cブース (atchi0327...)
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">
                      メールアドレス / アカウントID
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={emailOrId}
                        onChange={(e) => setEmailOrId(e.target.value)}
                        placeholder="例: t26221mv@... または atchi0327@..."
                        className="w-full pl-9 pr-3 py-2.5 bg-[#F7FFF7] border-2 border-[#4ECDC4]/50 rounded-xl text-xs sm:text-sm font-bold text-[#2F2F2F] focus:outline-none focus:border-[#4ECDC4]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">
                      パスワード
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        value={passcode}
                        onChange={(e) => setPasscode(e.target.value)}
                        placeholder="パスワードを入力"
                        className="w-full pl-9 pr-3 py-2.5 bg-[#F7FFF7] border-2 border-[#4ECDC4]/50 rounded-xl text-xs sm:text-sm font-bold text-[#2F2F2F] focus:outline-none focus:border-[#4ECDC4]"
                      />
                    </div>
                  </div>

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
                    disabled={isSubmitting}
                    className="w-full py-3 bg-[#FF6B6B] hover:bg-[#ff5252] text-white font-black rounded-xl text-xs sm:text-sm shadow-md transition-all active:scale-98 cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? 'Supabase認証中...' : 'Supabase / メールIDでログイン'}
                  </button>
                </form>
              )}

              {/* Mode: Booth direct selector */}
              {authMode === 'booth' && (
                <form onSubmit={handleDirectBoothLogin} className="space-y-3.5">
                  <div className="space-y-1">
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
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">
                      ブース担当者パスワード
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        value={passcode}
                        onChange={(e) => setPasscode(e.target.value)}
                        placeholder="初期設定: 1234"
                        className="w-full pl-9 pr-3 py-2.5 bg-[#F7FFF7] border-2 border-[#4ECDC4]/50 rounded-xl text-xs sm:text-sm font-bold text-[#2F2F2F] focus:outline-none focus:border-[#4ECDC4]"
                      />
                    </div>
                  </div>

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
                    className="w-full py-3 bg-[#4ECDC4] hover:bg-[#3dbdb5] text-white font-black rounded-xl text-xs sm:text-sm shadow-md transition-all active:scale-98 cursor-pointer"
                  >
                    ブースとしてログイン
                  </button>
                </form>
              )}

              {/* Mode: Stage direct selector */}
              {authMode === 'stage' && (
                <form onSubmit={handleDirectStageLogin} className="space-y-3.5">
                  <div className="space-y-1">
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
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">
                      公演担当者パスワード
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        value={passcode}
                        onChange={(e) => setPasscode(e.target.value)}
                        placeholder="初期設定: 1234"
                        className="w-full pl-9 pr-3 py-2.5 bg-[#F7FFF7] border-2 border-[#8B5CF6]/50 rounded-xl text-xs sm:text-sm font-bold text-[#2F2F2F] focus:outline-none focus:border-[#8B5CF6]"
                      />
                    </div>
                  </div>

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
                    className="w-full py-3 bg-[#8B5CF6] hover:bg-[#7c4ee6] text-white font-black rounded-xl text-xs sm:text-sm shadow-md transition-all active:scale-98 cursor-pointer"
                  >
                    ステージ担当としてログイン
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

