import { createClient, SupabaseClient, RealtimeChannel } from '@supabase/supabase-js';
import {
  Booth,
  TimelineEvent,
  BulletinPost,
  LostItem,
  Announcement,
  StampSpot,
  StampRallyStats,
  FestivalSettings,
  UserSession,
  AccountCredential
} from '../types';

// Retrieve Supabase credentials from environment variables or project config
const env = (import.meta as unknown as { env: Record<string, string | undefined> }).env || {};
const supabaseUrl = env.VITE_SUPABASE_URL || 'https://bdbohyllnodabjxiwbei.supabase.co';
const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_qYW6FirAbWqN0-wo8GDy8g_Y2k7ukuD';

export const STORAGE_BUCKET_NAME = 'festival-images';

export const isSupabaseConfigured = (): boolean => {
  return Boolean(
    supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl.startsWith('https://')
  );
};

export const supabase: SupabaseClient | null = isSupabaseConfigured()
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true
      },
      realtime: {
        params: {
          eventsPerSecond: 10
        }
      }
    })
  : null;

// ==========================================
// SUPABASE STORAGE IMAGE UPLOAD & COMPRESSION
// ==========================================

/**
 * File または Base64文字列(data:image/...) を自動リサイズ・軽量WebP圧縮し、
 * Supabase Storage にアップロードして公開URLを返す
 */
export async function uploadImageToStorage(
  source: File | string,
  folder: 'booths' | 'settings' | 'bulletin' | 'lost' | 'general' = 'general',
  maxWidth = 800
): Promise<string> {
  if (!supabase) {
    throw new Error('Supabaseが初期化されていません');
  }

  // すでに通常のURL（https://... や /...）ならそのまま返す
  if (typeof source === 'string' && !source.startsWith('data:image/')) {
    return source;
  }

  const { blob, ext, contentType } = await compressToOptimizedImage(source, maxWidth, 0.82);
  const fileName = `${folder}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET_NAME)
    .upload(fileName, blob, {
      contentType,
      cacheControl: '31536000',
      upsert: false
    });

  if (uploadError) {
    throw new Error(`Storageアップロードエラー: ${uploadError.message}`);
  }

  const { data } = supabase.storage
    .from(STORAGE_BUCKET_NAME)
    .getPublicUrl(fileName);

  return data.publicUrl;
}

/**
 * Canvasで指定幅以下にリサイズし、軽量なWebP Blobへ変換する
 */
function compressToOptimizedImage(
  source: File | string,
  maxWidth: number,
  quality: number
): Promise<{ blob: Blob; ext: string; contentType: string }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const isFile = typeof source !== 'string';
    const objectUrl = isFile ? URL.createObjectURL(source) : source;

    img.onload = () => {
      if (isFile) URL.revokeObjectURL(objectUrl);

      let { width, height } = img;
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvasコンテキストの取得に失敗しました'));
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error('画像のBlob変換に失敗しました'));
            return;
          }
          const actualType = blob.type || 'image/webp';
          const ext = actualType.includes('webp')
            ? 'webp'
            : actualType.includes('png')
            ? 'png'
            : 'jpg';
          resolve({ blob, ext, contentType: actualType });
        },
        'image/webp',
        quality
      );
    };

    img.onerror = () => {
      if (isFile) URL.revokeObjectURL(objectUrl);
      reject(new Error('画像の読み込みに失敗しました'));
    };

    img.src = objectUrl;
  });
}

/**
 * オブジェクト内の data:image/... 文字列を再帰的に検出し、Storageの公開URLへ自動置換する
 */
async function replaceBase64WithStorageUrls<T>(
  input: T,
  folder: 'booths' | 'settings' | 'bulletin' | 'lost' | 'general',
  maxWidth = 800
): Promise<T> {
  if (!supabase || input === null || input === undefined) return input;

  if (typeof input === 'string') {
    if (input.startsWith('data:image/')) {
      try {
        return (await uploadImageToStorage(input, folder, maxWidth)) as unknown as T;
      } catch (err) {
        console.warn('Storage自動変換をスキップ（元のデータを維持）:', err);
        return input;
      }
    }
    return input;
  }

  if (Array.isArray(input)) {
    const converted = await Promise.all(
      input.map((item) => replaceBase64WithStorageUrls(item, folder, maxWidth))
    );
    return converted as unknown as T;
  }

  if (typeof input === 'object') {
    const result: Record<string, any> = {};
    for (const [key, value] of Object.entries(input)) {
      result[key] = await replaceBase64WithStorageUrls(value, folder, maxWidth);
    }
    return result as T;
  }

  return input;
}

/**
 * DB内に残っている既存のBase64画像を一括でSupabase Storageへ移行する
 */
export async function migrateExistingBase64ToStorage(
  onProgress?: (message: string) => void
): Promise<{ migratedBooths: number; migratedSettings: boolean; errors: string[] }> {
  const errors: string[] = [];
  let migratedBooths = 0;
  let migratedSettings = false;

  if (!supabase) {
    return { migratedBooths: 0, migratedSettings: false, errors: ['Supabase未接続'] };
  }

  // 1. booths テーブルの移行
  onProgress?.('ブース画像をチェック中...');
  const booths = await loadBoothsFromSupabase();
  if (booths) {
    for (const booth of booths) {
      if (booth.logoUrl && booth.logoUrl.startsWith('data:image/')) {
        try {
          onProgress?.(`移行中: ${booth.name || booth.id}`);
          const publicUrl = await uploadImageToStorage(booth.logoUrl, 'booths', 600);
          const ok = await saveBoothToSupabase({ ...booth, logoUrl: publicUrl });
          if (ok) {
            migratedBooths++;
          } else {
            errors.push(`${booth.name}: DB更新に失敗`);
          }
        } catch (err: any) {
          errors.push(`${booth.name}: ${err.message}`);
        }
      }
    }
  }

  // 2. festival_settings テーブルの移行（ロゴやマップ画像など）
  onProgress?.('全体設定の画像をチェック中...');
  const settings = await loadFestivalSettingsFromSupabase();
  if (settings && JSON.stringify(settings).includes('data:image/')) {
    try {
      const updatedSettings = await replaceBase64WithStorageUrls(settings, 'settings', 1400);
      const ok = await saveFestivalSettingsToSupabase(updatedSettings);
      if (ok) {
        migratedSettings = true;
      } else {
        errors.push('全体設定のDB更新に失敗');
      }
    } catch (err: any) {
      errors.push(`全体設定: ${err.message}`);
    }
  }

  onProgress?.('移行処理が完了しました');
  return { migratedBooths, migratedSettings, errors };
}

/**
 * Format raw database timestamp into friendly Japanese date & time
 * E.g., "8/31 14:30" or "8/30 18:15" so Day 1 and Day 2 announcements never mix up!
 */
export function formatTimestampDisplay(raw: string | undefined | null): string {
  if (!raw) return 'ちょうど今 更新';
  if (raw.includes('分前') || raw.includes('更新') || raw.includes('ちょうど今')) {
    return raw;
  }
  try {
    const d = new Date(raw);
    if (isNaN(d.getTime())) {
      return raw;
    }
    const month = d.getMonth() + 1;
    const day = d.getDate();
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${month}/${day} ${hours}:${minutes}`;
  } catch {
    return raw;
  }
}

export function formatAnnouncementDateTime(raw: string | undefined | null): string {
  return formatTimestampDisplay(raw);
}

// ==========================================
// SUPABASE AUTH & ACCOUNT CREDENTIALS MANAGEMENT
// ==========================================
export const DEFAULT_ACCOUNTS: AccountCredential[] = [];

const LOCAL_ACCOUNTS_KEY = 'minami_fes_accounts_v1';

export interface StaffRoleRow {
  user_id: string;
  email: string;
  display_name: string;
  role: 'admin' | 'booth_staff' | 'stage_staff';
  assigned_booth_id: string | null;
  assigned_booth_name: string | null;
  assigned_stage_event_id: string | null;
  assigned_stage_event_title: string | null;
  created_at?: string;
}

function buildSessionFromStaffRole(
  roleRow: StaffRoleRow,
  fallbackEmail: string,
  token: string
): UserSession {
  const defaultDisplayName =
    roleRow.role === 'admin'
      ? '南高祭運営委員会（本部）'
      : roleRow.role === 'stage_staff'
      ? 'ステージ担当者'
      : 'ブース担当者';
  const displayName = roleRow.display_name || defaultDisplayName;

  return {
    userId: roleRow.user_id,
    name: displayName,
    username: roleRow.email || fallbackEmail,
    role: roleRow.role,
    displayName,
    assignedBoothId: roleRow.assigned_booth_id || undefined,
    assignedBoothName: roleRow.assigned_booth_name || undefined,
    assignedStageEventId: roleRow.assigned_stage_event_id || undefined,
    assignedStageEventTitle: roleRow.assigned_stage_event_title || undefined,
    token
  };
}

export async function fetchStaffRoleRow(userId: string): Promise<StaffRoleRow | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('staff_roles')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw error;
  return (data as StaffRoleRow | null) ?? null;
}

export async function extractEdgeFunctionError(error: unknown, fallback: string): Promise<string> {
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
}

export function getStoredAccountCredentials(_fallbackSettings?: FestivalSettings): AccountCredential[] {
  return DEFAULT_ACCOUNTS;
}

export function saveStoredAccountCredentials(_accounts: AccountCredential[]): void {
  try {
    localStorage.removeItem(LOCAL_ACCOUNTS_KEY);
  } catch {
    // 無視
  }
}

/**
 * Authenticate with Supabase Auth and resolve role strictly from staff_roles
 */
export async function signInWithSupabaseAuth(
  email: string,
  password: string
): Promise<{ success: boolean; session?: UserSession; error?: string }> {
  const cleanEmail = email.trim().toLowerCase();
  const cleanPass = password.trim();

  if (!supabase) {
    return { success: false, error: 'Supabase環境が初期化されていません' };
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password: cleanPass
    });

    if (error) {
      if (
        error.message.includes('Invalid login credentials') ||
        error.message.includes('invalid_credentials')
      ) {
        return { success: false, error: 'メールアドレスまたはパスワードが正しくありません。' };
      }
      if (error.message.includes('Email not confirmed')) {
        return { success: false, error: 'メールアドレスの確認が完了していません。' };
      }
      return { success: false, error: error.message };
    }

    if (!data.user) {
      return { success: false, error: 'ログイン情報の取得に失敗しました' };
    }

    const roleRow = await fetchStaffRoleRow(data.user.id);
    if (!roleRow) {
      await supabase.auth.signOut();
      return {
        success: false,
        error: 'このアカウントにはスタッフ権限が登録されていません。運営委員会にお問い合わせください。'
      };
    }

    const session = buildSessionFromStaffRole(
      roleRow,
      data.user.email || cleanEmail,
      data.session?.access_token || ''
    );
    return { success: true, session };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Supabase認証エラー' };
  }
}

/**
 * Create a staff account securely via Edge Function (manage-staff-users)
 */
export async function signUpWithSupabaseAuth(
  email: string,
  password: string,
  displayName: string,
  role: 'admin' | 'booth_staff' | 'stage_staff' = 'booth_staff',
  extraMetadata: {
    assignedBoothId?: string;
    assignedBoothName?: string;
    assignedStageEventId?: string;
    assignedStageEventTitle?: string;
  } = {}
): Promise<{ success: boolean; session?: UserSession; message?: string; error?: string }> {
  if (!supabase) {
    return { success: false, error: 'Supabaseが設定されていません' };
  }

  try {
    const { data, error } = await supabase.functions.invoke('manage-staff-users', {
      body: {
        action: 'create',
        email: email.trim().toLowerCase(),
        password: password.trim(),
        displayName: displayName.trim(),
        role,
        assignedBoothId: extraMetadata.assignedBoothId ?? null,
        assignedBoothName: extraMetadata.assignedBoothName ?? null,
        assignedStageEventId: extraMetadata.assignedStageEventId ?? null,
        assignedStageEventTitle: extraMetadata.assignedStageEventTitle ?? null
      }
    });

    if (error) {
      return {
        success: false,
        error: await extractEdgeFunctionError(error, 'アカウント作成に失敗しました')
      };
    }

    if (!data?.user) {
      return { success: false, error: '作成されたユーザー情報の取得に失敗しました' };
    }

    // 運営委員会でログイン中のまま別アカウントを追加するため、sessionは返さない（上書き防止）
    return {
      success: true,
      message: 'アカウントを追加しました！'
    };
  } catch (err: any) {
    return { success: false, error: err?.message || '新規登録エラー' };
  }
}

export async function updateSupabaseUserPassword(
  newPassword: string
): Promise<{ success: boolean; error?: string }> {
  if (!supabase) return { success: false, error: 'Supabaseが未設定です' };
  try {
    const { error } = await supabase.auth.updateUser({ password: newPassword.trim() });
    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'パスワード変更エラー' };
  }
}

export async function signOutFromSupabase(): Promise<void> {
  if (supabase) {
    try {
      await supabase.auth.signOut();
    } catch (e) {
      console.warn('Supabase signOut error:', e);
    }
  }
}

export function subscribeToSupabaseAuth(
  onUserChange: (user: UserSession | null) => void
): (() => void) | null {
  if (!supabase) return null;

  const client = supabase;
  let active = true;
  let requestSeq = 0;

  try {
    const {
      data: { subscription }
    } = client.auth.onAuthStateChange((_event, session) => {
      const currentSeq = ++requestSeq;

      if (!session?.user) {
        if (active) onUserChange(null);
        return;
      }

      const userId = session.user.id;
      const userEmail = session.user.email || '';
      const accessToken = session.access_token;

      // onAuthStateChange 内での直接 await による詰まりを回避
      setTimeout(async () => {
        if (!active || currentSeq !== requestSeq) return;
        try {
          const roleRow = await fetchStaffRoleRow(userId);
          if (!active || currentSeq !== requestSeq) return;

          if (!roleRow) {
            await client.auth.signOut();
            onUserChange(null);
            return;
          }

          onUserChange(buildSessionFromStaffRole(roleRow, userEmail, accessToken));
        } catch (err) {
          console.error('Failed to load staff role:', err);
          if (active && currentSeq === requestSeq) {
            onUserChange(null);
          }
        }
      }, 0);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  } catch (e) {
    console.warn('subscribeToSupabaseAuth error:', e);
    return null;
  }
}

/**
 * Backward-compatible wrapper (no local password fallback)
 */
export async function authenticateWithSupabaseOrLocal(
  emailOrId: string,
  passcode: string,
  _accounts: AccountCredential[],
  _booths: Booth[],
  _timeline: TimelineEvent[]
): Promise<{ success: boolean; session?: UserSession; error?: string }> {
  return signInWithSupabaseAuth(emailOrId, passcode);
}

// ==========================================
// BOOTHS SYNC & REALTIME
// ==========================================
export async function loadBoothsFromSupabase(): Promise<Booth[] | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('booths')
      .select('*')
      .order('id', { ascending: true });

    if (error) {
      console.warn('Supabase fetch booths error:', error.message);
      return null;
    }
    if (data && data.length > 0) {
      return data as Booth[];
    }
    return null;
  } catch (err) {
    console.warn('Supabase loadBooths failed:', err);
    return null;
  }
}

export async function saveBoothToSupabase(booth: Booth): Promise<boolean> {
  if (!supabase) return false;
  try {
    // Base64画像が含まれていれば自動でStorageへアップロードして公開URLに変換
    let resolvedLogoUrl = booth.logoUrl || null;
    if (resolvedLogoUrl && resolvedLogoUrl.startsWith('data:image/')) {
      try {
        resolvedLogoUrl = await uploadImageToStorage(resolvedLogoUrl, 'booths', 600);
      } catch (uploadErr) {
        console.warn('ロゴのStorage自動アップロード失敗（Base64のまま保存します）:', uploadErr);
      }
    }

    const payload = {
      ...booth,
      logoUrl: resolvedLogoUrl,
      sns: booth.sns ?? null
    };
    const { error } = await supabase
      .from('booths')
      .upsert(payload, { onConflict: 'id' });
    if (error) {
      console.error('Supabase upsert booth error:', error);
      return false;
    }
    return true;
  } catch (err) {
    console.error('Supabase saveBooth error:', err);
    return false;
  }
}

export async function deleteBoothFromSupabase(boothId: string): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase.from('booths').delete().eq('id', boothId);
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Supabase deleteBooth error:', err);
    return false;
  }
}

// ==========================================
// TIMELINE / STAGE EVENTS SYNC & REALTIME
// ==========================================
export async function loadTimelineFromSupabase(): Promise<TimelineEvent[] | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('timeline_events')
      .select('*')
      .order('startTime', { ascending: true });

    if (error) {
      console.warn('Supabase fetch timeline error:', error.message);
      return null;
    }
    if (data && data.length > 0) {
      return data as TimelineEvent[];
    }
    return null;
  } catch (err) {
    console.warn('Supabase loadTimeline failed:', err);
    return null;
  }
}

export async function saveTimelineEventToSupabase(event: TimelineEvent): Promise<boolean> {
  if (!supabase) return false;
  try {
    const convertedEvent = await replaceBase64WithStorageUrls(event, 'general', 800);
    const payload = {
      ...convertedEvent,
      sns: convertedEvent.sns ?? null
    };
    const { error } = await supabase
      .from('timeline_events')
      .upsert(payload, { onConflict: 'id' });
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Supabase saveTimelineEvent error:', err);
    return false;
  }
}

export async function deleteTimelineEventFromSupabase(eventId: string): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase.from('timeline_events').delete().eq('id', eventId);
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Supabase deleteTimelineEvent error:', err);
    return false;
  }
}

// ==========================================
// BULLETIN BOARD SYNC & REALTIME
// ==========================================
// ==========================================
// BULLETIN BOARD SYNC & REALTIME
// ==========================================
export async function loadBulletinPostsFromSupabase(): Promise<BulletinPost[] | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('bulletin_posts')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.warn('Supabase fetch bulletin error:', error.message);
      return null;
    }
    return (data || []) as BulletinPost[];
  } catch (err) {
    console.warn('Supabase loadBulletinPosts failed:', err);
    return null;
  }
}

/**
 * 来場者・運営の新規投稿用（INSERT のみ行うため、UPDATE を閉じた RLS でも動作）
 */
export async function createBulletinPostToSupabase(post: BulletinPost): Promise<boolean> {
  if (!supabase) return false;
  try {
    const convertedPost = await replaceBase64WithStorageUrls(post, 'bulletin', 1000);
    const { error } = await supabase
      .from('bulletin_posts')
      .insert(convertedPost);
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Supabase createBulletinPost error:', err);
    return false;
  }
}

/**
 * 運営委員会の編集用（UPDATE のみ・admin 権限が必要）
 */
export async function updateBulletinPostToSupabase(
  postId: string,
  updates: Partial<BulletinPost>
): Promise<boolean> {
  if (!supabase) return false;
  try {
    const convertedUpdates = await replaceBase64WithStorageUrls(updates, 'bulletin', 1000);
    const { id: _id, ...payload } = convertedUpdates;
    const { error } = await supabase
      .from('bulletin_posts')
      .update(payload)
      .eq('id', postId);
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Supabase updateBulletinPost error:', err);
    return false;
  }
}

/**
 * 来場者の「いいね」数を +1 / -1 する（RPC経由・RLSを閉じたままで安全に動作）
 */
export async function toggleBulletinLikeViaRpc(
  postId: string,
  delta: 1 | -1
): Promise<number | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.rpc('toggle_bulletin_like', {
      p_post_id: postId,
      p_delta: delta
    });
    if (error) {
      console.error('Supabase toggle_bulletin_like error:', error);
      return null;
    }
    return typeof data === 'number' ? data : null;
  } catch (err) {
    console.error('toggleBulletinLikeViaRpc failed:', err);
    return null;
  }
}

/**
 * 既存呼び出し元との互換用（運営の編集など upsert が必要な場合向け）
 * ※ 来場者の新規投稿は createBulletinPostToSupabase、いいねは toggleBulletinLikeViaRpc を使用
 */
export async function saveBulletinPostToSupabase(post: BulletinPost): Promise<boolean> {
  if (!supabase) return false;
  try {
    const convertedPost = await replaceBase64WithStorageUrls(post, 'bulletin', 1000);
    const { error } = await supabase
      .from('bulletin_posts')
      .upsert(convertedPost, { onConflict: 'id' });
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Supabase saveBulletinPost error:', err);
    return false;
  }
}

export async function deleteBulletinPostFromSupabase(postId: string): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase.from('bulletin_posts').delete().eq('id', postId);
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Supabase deleteBulletinPost error:', err);
    return false;
  }
}

// ==========================================
// LOST & FOUND SYNC & REALTIME
// ==========================================
export async function loadLostItemsFromSupabase(): Promise<LostItem[] | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('lost_items')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.warn('Supabase fetch lost_items error:', error.message);
      return null;
    }
    return (data || []) as LostItem[];
  } catch (err) {
    console.warn('Supabase loadLostItems failed:', err);
    return null;
  }
}

export async function saveLostItemToSupabase(item: LostItem): Promise<boolean> {
  if (!supabase) return false;
  try {
    const convertedItem = await replaceBase64WithStorageUrls(item, 'lost', 800);
    const { error } = await supabase
      .from('lost_items')
      .upsert(convertedItem, { onConflict: 'id' });
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Supabase saveLostItem error:', err);
    return false;
  }
}

// ==========================================
// EMERGENCY ANNOUNCEMENTS SYNC & REALTIME
// ==========================================
export async function loadAnnouncementsFromSupabase(): Promise<Announcement[] | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('announcements')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.warn('Supabase fetch announcements error:', error.message);
      return null;
    }
    return (data || []).map((row: any) => ({
      ...row,
      priority: row.priority || row.urgency || 'info',
      urgency: row.urgency || row.priority || 'info',
    })) as Announcement[];
  } catch (err) {
    console.warn('Supabase loadAnnouncements failed:', err);
    return null;
  }
}

export async function saveAnnouncementToSupabase(announcement: Announcement): Promise<boolean> {
  if (!supabase) return false;
  try {
    const payload = {
      ...announcement,
      urgency: (announcement as any).urgency || (announcement as any).priority || 'info',
      priority: (announcement as any).priority || (announcement as any).urgency || 'info',
    };
    const { error } = await supabase
      .from('announcements')
      .upsert(payload, { onConflict: 'id' });
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Supabase saveAnnouncement error:', err);
    return false;
  }
}

export async function deleteAnnouncementFromSupabase(announcementId: string): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase.from('announcements').delete().eq('id', announcementId);
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Supabase deleteAnnouncement error:', err);
    return false;
  }
}

// ==========================================
// STAMP SPOTS SYNC & REALTIME
// ==========================================
export async function loadStampSpotsFromSupabase(): Promise<StampSpot[] | null> {
  if (!supabase) return null;
  try {
    const { data: { session } } = await supabase.auth.getSession();
    const columns = session ? '*' : 'id,title,location,hint,icon,order,reward_tag';

    const { data, error } = await supabase
      .from('stamp_spots')
      .select(columns)
      .order('order', { ascending: true });

    if (error) {
      console.warn('Supabase fetch stamp_spots error:', error.message);
      return null;
    }

    return (data || []).map((row: any) => ({
      id: row.id,
      title: row.title,
      location: row.location,
      hint: row.hint || '',
      icon: row.icon || '🏆',
      secretCode: row.secret_code ?? row.secretCode ?? '',
      collected: false,
      order: row.order ?? 1,
      rewardTag: row.reward_tag ?? row.rewardTag ?? '景品引換',
    }));
  } catch (err) {
    console.warn('Supabase loadStampSpots failed:', err);
    return null;
  }
}

export async function saveStampSpotToSupabase(spot: StampSpot): Promise<boolean> {
  if (!supabase) return false;
  try {
    const payload = {
      id: spot.id,
      title: spot.title,
      location: spot.location,
      hint: spot.hint || '',
      icon: spot.icon || '🏆',
      secret_code: spot.secretCode || '',
      order: spot.order ?? 1,
      reward_tag: spot.rewardTag || '景品引換',
    };

    const { error } = await supabase
      .from('stamp_spots')
      .upsert(payload, { onConflict: 'id' });
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Supabase saveStampSpot error:', err);
    return false;
  }
}

export async function deleteStampSpotFromSupabase(spotId: string): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase.from('stamp_spots').delete().eq('id', spotId);
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Supabase deleteStampSpot error:', err);
    return false;
  }
}

// ==========================================
// STAMP RALLY STATS SYNC & REALTIME
// ==========================================
/**
 * 来場者のお気に入り数を +1 / -1 する（RPC経由・RLSを閉じたままで安全に動作）
 */
export async function toggleBoothFavoriteViaRpc(
  boothId: string,
  delta: 1 | -1
): Promise<number | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.rpc('toggle_booth_favorite', {
      p_booth_id: boothId,
      p_delta: delta
    });
    if (error) {
      console.error('Supabase toggle_booth_favorite error:', error);
      return null;
    }
    return typeof data === 'number' ? data : null;
  } catch (err) {
    console.error('toggleBoothFavoriteViaRpc failed:', err);
    return null;
  }
}
export async function loadStampStatsFromSupabase(): Promise<StampRallyStats | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('stamp_rally_stats')
      .select('*')
      .eq('id', 'global_stats')
      .maybeSingle();

    if (error || !data) {
      if (error) console.warn('Supabase fetch stamp_rally_stats error:', error.message);
      return null;
    }

    return {
      totalParticipants: data.totalParticipants ?? 0,
      totalCompletions: data.totalCompletions ?? 0,
      prizesRemaining: data.prizesRemaining ?? 0,
      totalPrizes: data.totalPrizes ?? 200,
      prizeAlertThreshold: data.prizeAlertThreshold ?? 15,
      lastUpdated: formatTimestampDisplay(data.lastUpdated)
    };
  } catch (err) {
    console.warn('Supabase loadStampStats failed:', err);
    return null;
  }
}

/**
 * 来場者のスタンプラリー統計（参加数 / 達成数）を +1 する（RPC経由）
 */
export async function incrementStampStatViaRpc(
  metric: 'participants' | 'completions'
): Promise<StampRallyStats | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.rpc('increment_stamp_stat', {
      p_metric: metric
    });
    if (error || !data) {
      console.error('Supabase increment_stamp_stat error:', error);
      return null;
    }
    return {
      totalParticipants: data.totalParticipants ?? 0,
      totalCompletions: data.totalCompletions ?? 0,
      prizesRemaining: data.prizesRemaining ?? 0,
      totalPrizes: data.totalPrizes ?? 200,
      prizeAlertThreshold: data.prizeAlertThreshold ?? 15,
      lastUpdated: formatTimestampDisplay(data.lastUpdated)
    };
  } catch (err) {
    console.error('incrementStampStatViaRpc failed:', err);
    return null;
  }
}

/**
 * 運営委員会用：景品残数を安全に -1 する（admin専用RPC・同時操作対策済み）
 */
export async function redeemStampPrizeViaRpc(): Promise<StampRallyStats | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.rpc('redeem_stamp_prize');
    if (error || !data) {
      console.error('Supabase redeem_stamp_prize error:', error);
      return null;
    }
    return {
      totalParticipants: data.totalParticipants ?? 0,
      totalCompletions: data.totalCompletions ?? 0,
      prizesRemaining: data.prizesRemaining ?? 0,
      totalPrizes: data.totalPrizes ?? 200,
      prizeAlertThreshold: data.prizeAlertThreshold ?? 15,
      lastUpdated: formatTimestampDisplay(data.lastUpdated)
    };
  } catch (err) {
    console.error('redeemStampPrizeViaRpc failed:', err);
    return null;
  }
}

export async function saveStampStatsToSupabase(stats: StampRallyStats): Promise<boolean> {
  if (!supabase) return false;
  try {
    const formattedStats = {
      id: 'global_stats',
      totalParticipants: stats.totalParticipants,
      totalCompletions: stats.totalCompletions,
      prizesRemaining: stats.prizesRemaining,
      totalPrizes: stats.totalPrizes,
      prizeAlertThreshold: stats.prizeAlertThreshold ?? 15,
      lastUpdated: new Date().toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' }) + ' 更新'
    };

    const { error } = await supabase
      .from('stamp_rally_stats')
      .upsert(formattedStats, { onConflict: 'id' });
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Supabase saveStampStats error:', err);
    return false;
  }
}

// ==========================================
// FESTIVAL SETTINGS SYNC & REALTIME
// ==========================================
export async function loadFestivalSettingsFromSupabase(): Promise<FestivalSettings | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('festival_settings')
      .select('*')
      .eq('id', 'main')
      .single();

    if (error || !data) return null;
    return data.settings as FestivalSettings;
  } catch (err) {
    console.warn('Supabase loadFestivalSettings failed:', err);
    return null;
  }
}

export const loadSettingsFromSupabase = loadFestivalSettingsFromSupabase;

export async function saveFestivalSettingsToSupabase(settings: FestivalSettings): Promise<boolean> {
  if (!supabase) return false;
  try {
    // 設定内の画像（logoUrl・校内マップ画像など）も自動でStorageへアップロード
    const convertedSettings = await replaceBase64WithStorageUrls(settings, 'settings', 1400);
    const { error } = await supabase
      .from('festival_settings')
      .upsert(
        { id: 'main', settings: convertedSettings, updated_at: new Date().toISOString() },
        { onConflict: 'id' }
      );
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Supabase saveFestivalSettings error:', err);
    return false;
  }
}

export const saveSettingsToSupabase = saveFestivalSettingsToSupabase;

// ==========================================
// MULTI-CLIENT REALTIME SUBSCRIPTION
// ==========================================
export function subscribeToFestivalRealtime(callbacks: {
  onBoothChange?: (payload: any) => void;
  onBoothsChange?: (booths: Booth[]) => void;
  onTimelineChange?: (timeline: TimelineEvent[]) => void;
  onBulletinChange?: (posts: BulletinPost[]) => void;
  onLostItemChange?: (payload: any) => void;
  onLostItemsChange?: (items: LostItem[]) => void;
  onAnnouncementChange?: (payload: any) => void;
  onAnnouncementsChange?: (announcements: Announcement[]) => void;
  onStampSpotChange?: (spots: StampSpot[]) => void;
  onStampStatsChange?: (stats: StampRallyStats) => void;
  onSettingsChange?: (settings: FestivalSettings) => void;
}): () => void {
  if (!supabase) {
    return () => {};
  }

  const syncAll = async () => {
    const [booths, timeline, posts, items, announcements, spots, stats, settings] = await Promise.all([
      loadBoothsFromSupabase(),
      loadTimelineFromSupabase(),
      loadBulletinPostsFromSupabase(),
      loadLostItemsFromSupabase(),
      loadAnnouncementsFromSupabase(),
      loadStampSpotsFromSupabase(),
      loadStampStatsFromSupabase(),
      loadFestivalSettingsFromSupabase()
    ]);
    if (booths && booths.length > 0) callbacks.onBoothsChange?.(booths);
    if (timeline && timeline.length > 0) callbacks.onTimelineChange?.(timeline);
    if (posts !== null) callbacks.onBulletinChange?.(posts);
    if (items !== null) callbacks.onLostItemsChange?.(items);
    if (announcements !== null) callbacks.onAnnouncementsChange?.(announcements);
    if (spots && spots.length > 0) callbacks.onStampSpotChange?.(spots);
    if (stats) callbacks.onStampStatsChange?.(stats);
    if (settings) callbacks.onSettingsChange?.(settings);
  };

  const channel: RealtimeChannel = supabase
    .channel(`festival_realtime_sync_${Date.now()}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'booths' }, async () => {
      const booths = await loadBoothsFromSupabase();
      if (booths && booths.length > 0) callbacks.onBoothsChange?.(booths);
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'timeline_events' }, async () => {
      const timeline = await loadTimelineFromSupabase();
      if (timeline && timeline.length > 0) callbacks.onTimelineChange?.(timeline);
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'bulletin_posts' }, async () => {
      const posts = await loadBulletinPostsFromSupabase();
      if (posts !== null) callbacks.onBulletinChange?.(posts);
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'lost_items' }, async () => {
      const items = await loadLostItemsFromSupabase();
      if (items !== null) callbacks.onLostItemsChange?.(items);
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'announcements' }, async () => {
      const announcements = await loadAnnouncementsFromSupabase();
      if (announcements !== null) callbacks.onAnnouncementsChange?.(announcements);
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'stamp_spots' }, async () => {
      const spots = await loadStampSpotsFromSupabase();
      if (spots && spots.length > 0) callbacks.onStampSpotChange?.(spots);
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'stamp_rally_stats' }, async () => {
      const stats = await loadStampStatsFromSupabase();
      if (stats) callbacks.onStampStatsChange?.(stats);
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'festival_settings' }, async () => {
      const settings = await loadFestivalSettingsFromSupabase();
      if (settings) callbacks.onSettingsChange?.(settings);
    })
    .subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        syncAll();
      }
    });

  // スマホでタブ切り替え・スリープ復帰した瞬間に最新データを自動取得
  const handleVisibilityChange = () => {
    if (document.visibilityState === 'visible') {
      syncAll();
    }
  };
  document.addEventListener('visibilitychange', handleVisibilityChange);

  return () => {
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    supabase.removeChannel(channel);
  };
}
