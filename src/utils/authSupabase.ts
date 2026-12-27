import { supabase } from '../lib/supabase'; // ← 既存の Supabase クライアントのパスに合わせる

export type StaffRoleType = 'admin' | 'booth_staff' | 'stage_staff';

export interface StaffRoleRecord {
  user_id: string;
  email: string;
  display_name: string;
  role: StaffRoleType;
  assigned_booth_id: string | null;
  assigned_booth_name?: string | null;
  assigned_stage_event_id?: string | null;
  assigned_stage_event_title?: string | null;
  created_at?: string;
}

const extractFunctionError = async (error: unknown, fallback: string): Promise<string> => {
  const errObj = error as { context?: Response; message?: string };
  if (errObj?.context && typeof errObj.context.json === 'function') {
    try {
      const body = await errObj.context.json();
      if (body?.error) return String(body.error);
    } catch {
      // JSONでない場合はフォールバックへ
    }
  }
  return errObj?.message || fallback;
};

export async function fetchMyStaffRole(userId: string): Promise<StaffRoleRecord | null> {
  const { data, error } = await supabase
    .from('staff_roles')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw error;
  return (data as StaffRoleRecord | null) ?? null;
}

export async function listStaffRoles(): Promise<StaffRoleRecord[]> {
  const { data, error } = await supabase
    .from('staff_roles')
    .select('*')
    .order('created_at', { ascending: true });

  if (error) throw error;
  return (data as StaffRoleRecord[]) ?? [];
}

export async function createStaffUser(params: {
  email: string;
  password: string;
  displayName: string;
  role: StaffRoleType;
  assignedBoothId?: string | null;
  assignedBoothName?: string | null;
  assignedStageEventId?: string | null;
  assignedStageEventTitle?: string | null;
}): Promise<StaffRoleRecord> {
  const { data, error } = await supabase.functions.invoke('manage-staff-users', {
    body: {
      action: 'create',
      ...params,
    },
  });

  if (error) {
    throw new Error(await extractFunctionError(error, 'ユーザー追加に失敗しました'));
  }
  if (!data?.user) {
    throw new Error('ユーザー情報の取得に失敗しました');
  }
  return data.user as StaffRoleRecord;
}

export async function updateStaffRole(
  userId: string,
  updates: { role: StaffRoleType; assigned_booth_id: string | null; display_name: string; assigned_booth_name?: string | null; assigned_stage_event_id?: string | null; assigned_stage_event_title?: string | null }
): Promise<StaffRoleRecord> {
  const { data, error } = await supabase
    .from('staff_roles')
    .update(updates)
    .eq('user_id', userId)
    .select()
    .single();

  if (error) throw error;
  return data as StaffRoleRecord;
}

export async function deleteStaffUser(userId: string): Promise<void> {
  const { error } = await supabase.functions.invoke('manage-staff-users', {
    body: {
      action: 'delete',
      userId,
    },
  });

  if (error) {
    throw new Error(await extractFunctionError(error, 'ユーザー削除に失敗しました'));
  }
}
