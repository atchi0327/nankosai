import React, { useEffect, useState } from 'react';
import { Booth } from '../types';
import {
  StaffRoleRecord,
  StaffRoleType,
  listStaffRoles,
  createStaffUser,
  deleteStaffUser,
  updateStaffRole,
} from '../utils/authSupabase';
import { UserPlus, Trash2, Shield, Check, X, Loader2, RefreshCw } from 'lucide-react';

interface StaffUserConsoleSectionProps {
  currentUserId?: string;
  booths: Booth[];
}

const ROLE_LABELS: Record<StaffRoleType, string> = {
  admin: '運営委員会（全権限）',
  booth_staff: 'ブース担当',
  stage_staff: 'ステージ担当',
};

export const StaffUserConsoleSection: React.FC<StaffUserConsoleSectionProps> = ({
  currentUserId,
  booths,
}) => {
  const [users, setUsers] = useState<StaffRoleRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<StaffRoleType>('booth_staff');
  const [assignedBoothId, setAssignedBoothId] = useState('');

  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const showMessage = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    if (type === 'success') {
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const loadUsers = async () => {
    setIsLoading(true);
    try {
      const list = await listStaffRoles();
      setUsers(list);
    } catch {
      showMessage('error', 'ユーザー一覧の取得に失敗しました。');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleCreate = async () => {
    if (!email.trim() || !password) {
      showMessage('error', 'メールアドレスと初期パスワードを入力してください。');
      return;
    }
    if (password.length < 8) {
      showMessage('error', 'パスワードは8文字以上にしてください。');
      return;
    }
    if (role === 'booth_staff' && !assignedBoothId) {
      showMessage('error', 'ブース担当の担当ブースを選択してください。');
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await createStaffUser({
        email: email.trim().toLowerCase(),
        password,
        displayName: displayName.trim(),
        role,
        assignedBoothId: role === 'booth_staff' ? assignedBoothId : null,
      });
      setUsers((prev) => [...prev, created]);
      setDisplayName('');
      setEmail('');
      setPassword('');
      setRole('booth_staff');
      setAssignedBoothId('');
      showMessage('success', `「${created.display_name}」を追加しました`);
    } catch (err) {
      showMessage('error', err instanceof Error ? err.message : '追加に失敗しました。');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRoleChange = async (user: StaffRoleRecord, nextRole: StaffRoleType) => {
    if (user.user_id === currentUserId) return;
    const nextBoothId =
      nextRole === 'booth_staff' ? user.assigned_booth_id || booths[0]?.id || null : null;

    setIsSubmitting(true);
    try {
      const updated = await updateStaffRole(user.user_id, {
        role: nextRole,
        assigned_booth_id: nextBoothId,
        display_name: user.display_name,
      });
      setUsers((prev) => prev.map((u) => (u.user_id === user.user_id ? updated : u)));
      showMessage('success', '権限を更新しました');
    } catch {
      showMessage('error', '権限の更新に失敗しました。');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBoothChange = async (user: StaffRoleRecord, nextBoothId: string) => {
    setIsSubmitting(true);
    try {
      const updated = await updateStaffRole(user.user_id, {
        role: user.role,
        assigned_booth_id: nextBoothId || null,
        display_name: user.display_name,
      });
      setUsers((prev) => prev.map((u) => (u.user_id === user.user_id ? updated : u)));
      showMessage('success', '担当ブースを更新しました');
    } catch {
      showMessage('error', '担当ブースの更新に失敗しました。');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (user: StaffRoleRecord) => {
    if (user.user_id === currentUserId) return;
    if (!window.confirm(`「${user.display_name || user.email}」を削除しますか？`)) return;

    setIsSubmitting(true);
    try {
      await deleteStaffUser(user.user_id);
      setUsers((prev) => prev.filter((u) => u.user_id !== user.user_id));
      showMessage('success', 'ユーザーを削除しました');
    } catch (err) {
      showMessage('error', err instanceof Error ? err.message : '削除に失敗しました。');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <h3 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-indigo-600" />
            スタッフアカウント管理（運営委員会専用）
          </h3>
          <p className="text-[11px] font-bold text-slate-500">
            新規アカウントの追加・権限変更・削除ができます
          </p>
        </div>

        <button
          type="button"
          onClick={loadUsers}
          disabled={isLoading || isSubmitting}
          className="px-2.5 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>更新</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-red-50 text-red-700'
          }`}
        >
          {feedback.type === 'success' ? (
            <Check className="w-4 h-4 shrink-0" />
          ) : (
            <X className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* ユーザー追加フォーム（<form>干渉を避けるためボタン送信） */}
      <div className="p-4 rounded-2xl bg-white ring-1 ring-slate-200 space-y-3">
        <div className="text-xs font-black text-slate-700 flex items-center gap-1.5">
          <UserPlus className="w-4 h-4 text-indigo-600" />
          <span>新しいスタッフを追加</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="text-[11px] font-bold text-slate-600 block mb-1">
              表示名
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="例：1-A 焼きそば担当"
              className="w-full px-3 py-2 bg-slate-100 rounded-xl text-xs font-bold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-400"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-600 block mb-1">
              メールアドレス（ログインID）
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="例：booth-1a@example.jp"
              className="w-full px-3 py-2 bg-slate-100 rounded-xl text-xs font-bold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-400"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-600 block mb-1">
              初期パスワード（8文字以上）
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="8文字以上で設定"
              className="w-full px-3 py-2 bg-slate-100 rounded-xl text-xs font-bold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-400"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-600 block mb-1">
              権限ロール
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as StaffRoleType)}
              className="w-full px-3 py-2 bg-slate-100 rounded-xl text-xs font-bold text-slate-800"
            >
              <option value="booth_staff">ブース担当（自ブースのみ更新可）</option>
              <option value="stage_staff">ステージ担当</option>
              <option value="admin">運営委員会（全権限・ユーザー追加可）</option>
            </select>
          </div>
        </div>

        {role === 'booth_staff' && (
          <div>
            <label className="text-[11px] font-bold text-slate-600 block mb-1">
              担当ブース
            </label>
            <select
              value={assignedBoothId}
              onChange={(e) => setAssignedBoothId(e.target.value)}
              className="w-full px-3 py-2 bg-slate-100 rounded-xl text-xs font-bold text-slate-800"
            >
              <option value="">担当ブースを選択してください</option>
              {booths.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}（{b.organization}）
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleCreate}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <UserPlus className="w-3.5 h-3.5" />
            )}
            <span>アカウントを追加</span>
          </button>
        </div>
      </div>

      {/* 登録済み一覧 */}
      <div className="space-y-2">
        {isLoading ? (
          <div className="p-5 text-center text-xs font-bold text-slate-400">読み込み中...</div>
        ) : users.length === 0 ? (
          <div className="p-5 text-center text-xs font-bold text-slate-400">
            登録済みユーザーがいません
          </div>
        ) : (
          users.map((u) => {
            const isSelf = u.user_id === currentUserId;
            return (
              <div
                key={u.user_id}
                className="p-3 bg-white rounded-2xl ring-1 ring-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-black text-slate-900">
                      {u.display_name || '名称未設定'}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                        u.role === 'admin'
                          ? 'bg-indigo-100 text-indigo-700'
                          : u.role === 'booth_staff'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {ROLE_LABELS[u.role]}
                    </span>
                    {isSelf && (
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                        ログイン中
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] font-medium text-slate-500 truncate">{u.email}</div>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap shrink-0">
                  <select
                    disabled={isSelf || isSubmitting}
                    value={u.role}
                    onChange={(e) => handleRoleChange(u, e.target.value as StaffRoleType)}
                    className="px-2 py-1 rounded-lg bg-slate-100 text-[11px] font-bold text-slate-700 disabled:opacity-50"
                  >
                    <option value="admin">運営委員会</option>
                    <option value="booth_staff">ブース担当</option>
                    <option value="stage_staff">ステージ担当</option>
                  </select>

                  {u.role === 'booth_staff' && (
                    <select
                      disabled={isSubmitting}
                      value={u.assigned_booth_id || ''}
                      onChange={(e) => handleBoothChange(u, e.target.value)}
                      className="px-2 py-1 rounded-lg bg-slate-100 text-[11px] font-bold text-slate-700 max-w-[160px]"
                    >
                      {booths.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  )}

                  <button
                    type="button"
                    disabled={isSelf || isSubmitting}
                    onClick={() => handleDelete(u)}
                    title={isSelf ? '自分自身は削除できません' : 'アカウントを削除'}
                    className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 disabled:opacity-30 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
