import React, { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  AlertCircle,
  X,
  CheckCircle2,
  Mail,
  UserPlus,
  Database,
  KeyRound
} from 'lucide-react';
import { Booth, TimelineEvent, UserSession, FestivalSettings } from '../types';
import {
  signInWithSupabaseAuth,
  signUpWithSupabaseAuth,
  updateSupabaseUserPassword,
  isSupabaseConfigured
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
  onLogin,
  onLoginSuccess,
  onLogout
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'admin' | 'booth_staff' | 'stage_staff'>('booth_staff');
  const [assignedBoothId, setAssignedBoothId] = useState(booths[0]?.id || '');
  const [assignedStageEventId, setAssignedStageEventId] = useState(timeline[0]?.id || '');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // パスワード変更用 State
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwMessage, setPwMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isUpdatingPw, setIsUpdatingPw] = useState(false);

  const triggerLoginSuccess = (session: UserSession) => {
    soundManager.playLoginSuccess();
    if (typeof onLogin === 'function') {
      onLogin(session);
    }
    if (typeof onLoginSuccess === 'function') {
      onLoginSuccess(session);
    }
  };

  React.useEffect(() => {
    if (isOpen) {
      setErrorMessage('');
      setSuccessMessage('');
      setPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPwMessage(null);
      if (booths[0]?.id) setAssignedBoothId(booths[0].id);
      if (timeline[0]?.id) setAssignedStageEventId(timeline[0].id);
    }
  }, [isOpen, currentUser, booths, timeline]);

  if (!isOpen) return null;

  const handleLogoutClick = () => {
    setSuccessMessage('');
    setErrorMessage('');
    setPassword('');
    setEmail('');
    if (typeof onLogout === 'function') {
      onLogout();
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!email.trim()) {
      setErrorMessage('メールアドレスを入力してください');
      return;
    }
    if (!password.trim()) {
      setErrorMessage('パスワードを入力してください');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await signInWithSupabaseAuth(email, password);

      if (res.success && res.session) {
        triggerLoginSuccess(res.session);
        setSuccessMessage(`${res.session.displayName} として認証完了しました`);
        setTimeout(() => {
          setSuccessMessage('');
          onClose();
        }, 600);
      } else {
        setErrorMessage(res.error || 'ログイン認証に失敗しました。メールアドレスとパスワードをご確認ください。');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'ログイン処理中にエラーが発生しました。');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMessage(null);

    if (newPassword.trim().length < 6) {
      setPwMessage({ type: 'error', text: '新しいパスワードは6文字以上で入力してください' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwMessage({ type: 'error', text: '確認用パスワードが一致しません' });
      return;
    }

    setIsUpdatingPw(true);
    try {
      const res = await updateSupabaseUserPassword(newPassword);
      if (res.success) {
        soundManager.playLoginSuccess();
        setPwMessage({ type: 'success', text: 'パスワードを変更しました！次回から新しいパスワードでログインできます。' });
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setPwMessage({ type: 'error', text: res.error || 'パスワード変更に失敗しました。再ログイン後にお試しください。' });
      }
    } catch (err: any) {
      setPwMessage({ type: 'error', text: err.message || 'パスワード変更中にエラーが発生しました。' });
    } finally {
      setIsUpdatingPw(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('有効なメールアドレスを入力してください');
      return;
    }
    if (!password.trim() || password.length < 6) {
      setErrorMessage('パスワードは6文字以上で入力してください');
      return;
    }

    let calculatedDisplayName = '運営委員会';
    let assignedInfo: {
      assignedBoothId?: string;
      assignedBoothName?: string;
      assignedStageEventId?: string;
      assignedStageEventTitle?: string;
    } = {};

    if (role === 'admin') {
      calculatedDisplayName = '運営委員会';
    } else if (role === 'booth_staff') {
      const b = booths.find((x) => x.id === assignedBoothId);
      if (b) {
        calculatedDisplayName = b.name;
        assignedInfo.assignedBoothId = b.id;
        assignedInfo.assignedBoothName = `${b.organization}「${b.name}」`;
      } else {
        calculatedDisplayName = 'ブース担当者';
      }
    } else if (role === 'stage_staff') {
      const stg = timeline.find((x) => x.id === assignedStageEventId);
      if (stg) {
        calculatedDisplayName = stg.title;
        assignedInfo.assignedStageEventId = stg.id;
        assignedInfo.assignedStageEventTitle = stg.title;
      } else {
        calculatedDisplayName = 'ステージ担当者';
      }
    }

    setIsSubmitting(true);
    try {
      const res = await signUpWithSupabaseAuth(
        email,
        password,
        calculatedDisplayName,
        role,
        assignedInfo
      );

      if (res.success) {
        setSuccessMessage(`ユーザー「${calculatedDisplayName}」を新規登録しました`);
        setEmail('');
        setPassword('');
        if (!currentUser && res.session) {
          triggerLoginSuccess(res.session);
          setTimeout(() => {
            setSuccessMessage('');
            onClose();
          }, 600);
        }
      } else {
        setErrorMessage(res.error || 'アカウント作成に失敗しました。');
      }
    } catch (err: any) {
      setErrorMessage(err.message || '新規登録処理中にエラーが発生しました。');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isAdmin = currentUser?.role === 'admin';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={onClose} />

      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border-4 border-[#4ECDC4] overflow-hidden z-10 animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-[#FF6B6B] to-[#FFA07A] text-white flex items-center justify-between border-b-4 border-[#4ECDC4]">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-[#FFE66D]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-black text-base sm:text-lg">関係者認証 (Supabase Auth)</h3>
                {isSupabaseConfigured() && (
                  <span className="text-[10px] bg-emerald-500/90 text-white font-black px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Database className="w-2.5 h-2.5" />
                    Supabase連携
                  </span>
                )}
              </div>
              <p className="text-xs text-white/90">南高祭 運営委員会・ブース・ステージ担当者</p>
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
          {currentUser ? (
            <div className="space-y-4">
              {/* 現在のログイン情報 */}
              <div className="p-4 bg-emerald-50 rounded-2xl border-2 border-emerald-300 space-y-2">
                <div className="flex items-center gap-2 text-emerald-800 font-black text-sm">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>現在ログイン中</span>
                </div>
                <div className="text-xs text-emerald-900 space-y-1.5 pl-7">
                  <div>
                    <strong>ユーザー種別:</strong>{' '}
                    {currentUser.role === 'admin'
                      ? '運営委員会'
                      : currentUser.role === 'stage_staff'
                      ? 'ステージ公演担当者'
                      : 'ブース担当者'}
                  </div>
                  <div>
                    <strong>アカウント名:</strong> {currentUser.displayName}
                  </div>
                  <div>
                    <strong>メール:</strong> {currentUser.username}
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

              {/* パスワード変更フォーム（全ログインユーザー共通） */}
              <div className="p-4 bg-amber-50/70 rounded-2xl border-2 border-amber-200 space-y-2.5">
                <div className="font-black text-amber-950 text-xs sm:text-sm flex items-center gap-1.5">
                  <KeyRound className="w-4 h-4 text-amber-600" />
                  <span>パスワードを変更する</span>
                </div>
                <form onSubmit={handleChangePassword} className="space-y-2">
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="新しいパスワード（6文字以上）"
                    className="w-full px-3 py-2 bg-white border border-amber-300 rounded-xl text-xs font-bold text-slate-800 focus:outline-hidden focus:border-amber-500"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="新しいパスワード（確認用・再入力）"
                    className="w-full px-3 py-2 bg-white border border-amber-300 rounded-xl text-xs font-bold text-slate-800 focus:outline-hidden focus:border-amber-500"
                  />

                  {pwMessage && (
                    <div
                      className={`p-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                        pwMessage.type === 'success'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {pwMessage.type === 'success' ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                      ) : (
                        <AlertCircle className="w-4 h-4 shrink-0" />
                      )}
                      <span>{pwMessage.text}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isUpdatingPw || !newPassword || !confirmPassword}
                    className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-white font-black rounded-xl text-xs shadow-xs transition-all cursor-pointer disabled:opacity-50"
                  >
                    {isUpdatingPw ? '変更中...' : 'パスワードを変更する'}
                  </button>
                </form>
              </div>

              {/* 運営委員会専用：新規アカウント追加 */}
              {isAdmin && (
                <div className="p-4 bg-slate-50 rounded-2xl border-2 border-slate-200 space-y-3">
                  <div className="font-black text-slate-800 text-xs sm:text-sm flex items-center gap-1.5">
                    <UserPlus className="w-4 h-4 text-teal-600" />
                    <span>新規ユーザー（関係者アカウント）の追加</span>
                  </div>
                  <p className="text-[11px] text-slate-600">
                    運営委員会専用機能です。各団体・公演・本部のログインアカウントを発行します。
                  </p>

                  <form onSubmit={handleSignUp} className="space-y-3 pt-1">
                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-slate-700">
                        アカウント権限
                      </label>
                      <select
                        value={role}
                        onChange={(e) => setRole(e.target.value as any)}
                        className="w-full px-3 py-2 bg-white border-2 border-slate-300 rounded-xl text-xs font-bold text-[#2F2F2F] focus:outline-hidden focus:border-[#4ECDC4]"
                      >
                        <option value="admin">運営委員会</option>
                        <option value="booth_staff">ブース担当者</option>
                        <option value="stage_staff">ステージ公演担当者</option>
                      </select>
                    </div>

                    {role === 'booth_staff' && (
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-slate-700">
                          担当ブース（表示名に反映されます）
                        </label>
                        <select
                          value={assignedBoothId}
                          onChange={(e) => setAssignedBoothId(e.target.value)}
                          className="w-full px-3 py-2 bg-white border-2 border-slate-300 rounded-xl text-xs font-bold text-[#2F2F2F] focus:outline-hidden focus:border-[#4ECDC4]"
                        >
                          {booths.map((b) => (
                            <option key={b.id} value={b.id}>
                              {b.organization} - {b.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {role === 'stage_staff' && (
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-slate-700">
                          担当ステージ公演（表示名に反映されます）
                        </label>
                        <select
                          value={assignedStageEventId}
                          onChange={(e) => setAssignedStageEventId(e.target.value)}
                          className="w-full px-3 py-2 bg-white border-2 border-slate-300 rounded-xl text-xs font-bold text-[#2F2F2F] focus:outline-hidden focus:border-[#4ECDC4]"
                        >
                          {timeline.map((t) => (
                            <option key={t.id} value={t.id}>
                              Day{t.day} {t.startTime}〜 {t.performer}「{t.title}」
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-slate-700">
                        メールアドレス
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="メールアドレスを入力"
                          className="w-full pl-9 pr-3 py-2 bg-white border-2 border-slate-300 rounded-xl text-xs font-bold text-[#2F2F2F] focus:outline-hidden focus:border-[#4ECDC4]"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-slate-700">
                        パスワード (6文字以上)
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="password"
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="6文字以上のパスワードを入力"
                          className="w-full pl-9 pr-3 py-2 bg-white border-2 border-slate-300 rounded-xl text-xs font-bold text-[#2F2F2F] focus:outline-hidden focus:border-[#4ECDC4]"
                        />
                      </div>
                    </div>

                    {errorMessage && (
                      <div className="p-2.5 bg-red-50 text-red-700 rounded-xl border border-red-200 text-xs font-bold flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                        <span>{errorMessage}</span>
                      </div>
                    )}

                    {successMessage && (
                      <div className="p-2.5 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-200 text-xs font-bold flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span>{successMessage}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-2.5 bg-[#4ECDC4] hover:bg-[#3dbdb5] text-slate-900 font-black rounded-xl text-xs shadow-xs transition-all cursor-pointer disabled:opacity-50"
                    >
                      {isSubmitting ? 'ユーザー登録中...' : 'ユーザーを追加する'}
                    </button>
                  </form>
                </div>
              )}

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
                  className="w-full py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs sm:text-sm transition-colors shadow-xs cursor-pointer"
                >
                  閉じる
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <form onSubmit={handleSignIn} className="space-y-3.5">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">
                    メールアドレス
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="メールアドレスを入力"
                      className="w-full pl-9 pr-3 py-2.5 bg-[#F7FFF7] border-2 border-[#4ECDC4]/50 rounded-xl text-xs sm:text-sm font-bold text-[#2F2F2F] focus:outline-hidden focus:border-[#4ECDC4]"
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
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="パスワードを入力"
                      className="w-full pl-9 pr-3 py-2.5 bg-[#F7FFF7] border-2 border-[#4ECDC4]/50 rounded-xl text-xs sm:text-sm font-bold text-[#2F2F2F] focus:outline-hidden focus:border-[#4ECDC4]"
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
                  {isSubmitting ? 'Supabase認証確認中...' : 'ログイン'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
