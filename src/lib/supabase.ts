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

// Retrieve Supabase credentials from environment variables
const env = (import.meta as unknown as { env: Record<string, string | undefined> }).env || {};
const supabaseUrl = env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = (): boolean => {
  return Boolean(
    supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl.startsWith('https://') &&
    !supabaseUrl.includes('xyzcompany')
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

/**
 * Format raw database timestamp into friendly Japanese date & time
 * E.g., "8/31 14:30" or "8/30 18:15" so Day 1 and Day 2 announcements never mix up!
 */
export function formatTimestampDisplay(raw: string | undefined | null): string {
  if (!raw) return 'たった今 更新';
  if (raw.includes('分前') || raw.includes('更新') || raw.includes('たった今')) {
    return raw;
  }
  try {
    const d = new Date(raw);
    if (isNaN(d.getTime())) {
      // If it's already HH:mm or similar, return as is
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
export const DEFAULT_ACCOUNTS: AccountCredential[] = [
  {
    id: 'acc-admin',
    emailOrId: 't26221mv@sapporo-minami-hs.info',
    password: '2026',
    role: 'admin',
    displayName: '南高祭運営委員会（本部）'
  },
  {
    id: 'acc-booth-3c',
    emailOrId: 'atchi0327@gmail.com',
    password: '1234',
    role: 'booth_staff',
    displayName: '3年C組「戦慄の廃校舎〜呪われた理科室〜」',
    assignedBoothId: 'booth-1',
    assignedBoothName: '3年C組「戦慄の廃校舎〜呪われた理科室〜」'
  }
];

const LOCAL_ACCOUNTS_KEY = 'minami_fes_accounts_v1';

export function getStoredAccountCredentials(fallbackSettings?: FestivalSettings): AccountCredential[] {
  try {
    if (fallbackSettings?.accountCredentials && fallbackSettings.accountCredentials.length > 0) {
      return fallbackSettings.accountCredentials;
    }
    const stored = localStorage.getItem(LOCAL_ACCOUNTS_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Error reading accounts cache:', e);
  }
  return DEFAULT_ACCOUNTS;
}

export function saveStoredAccountCredentials(accounts: AccountCredential[]): void {
  try {
    localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch (e) {
    console.warn('Error storing accounts:', e);
  }
}

/**
 * Authenticate directly with Supabase Authentication
 */
export async function signInWithSupabaseAuth(
  email: string,
  password: string
): Promise<{ success: boolean; session?: UserSession; error?: string }> {
  const cleanEmail = email.trim().toLowerCase();
  const cleanPass = password.trim();

  if (supabase) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: cleanPass
      });

      if (error) {
        return { success: false, error: error.message };
      }

      if (data.user) {
        const role = cleanEmail.includes('admin') || cleanEmail.includes('sapporo-minami') ? 'admin' : 'booth_staff';
        const session: UserSession = {
          name: data.user.user_metadata?.displayName || data.user.email || 'Supabaseユーザー',
          username: data.user.email || cleanEmail,
          role: (data.user.user_metadata?.role as any) || role,
          displayName: data.user.user_metadata?.displayName || (role === 'admin' ? '南高祭運営委員会（本部）' : '関係者スタッフ'),
          token: data.session?.access_token || `sb_${Date.now()}`
        };
        return { success: true, session };
      }
    } catch (err: any) {
      return { success: false, error: err.message || 'Supabase認証エラー' };
    }
  }

  return { success: false, error: 'Supabase環境が初期化されていません' };
}

/**
 * Sign up directly with Supabase Authentication
 */
export async function signUpWithSupabaseAuth(
  email: string,
  password: string,
  displayName: string,
  role: 'admin' | 'booth_staff' | 'stage_staff' = 'booth_staff'
): Promise<{ success: boolean; session?: UserSession; message?: string; error?: string }> {
  if (!supabase) {
    return { success: false, error: 'Supabaseが設定されていません' };
  }

  try {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password: password.trim(),
      options: {
        data: {
          displayName: displayName.trim(),
          role
        }
      }
    });

    if (error) {
      return { success: false, error: error.message };
    }

    if (data.user) {
      const session: UserSession = {
        name: displayName,
        username: data.user.email || email,
        role,
        displayName,
        token: data.session?.access_token || `sb_${Date.now()}`
      };
      return {
        success: true,
        session,
        message: data.session ? '登録が完了しました！' : '確認メールを送信しました。メールをご確認ください。'
      };
    }
    return { success: false, error: '登録に失敗しました' };
  } catch (err: any) {
    return { success: false, error: err.message || '新規登録エラー' };
  }
}

/**
 * Sign out from Supabase Authentication
 */
export async function signOutFromSupabase(): Promise<void> {
  if (supabase) {
    try {
      await supabase.auth.signOut();
    } catch (e) {
      console.warn('Supabase signOut error:', e);
    }
  }
}

/**
 * Listen to Supabase Auth state changes
 */
export function subscribeToSupabaseAuth(onUserChange: (user: UserSession | null) => void): (() => void) | null {
  if (!supabase) return null;

  try {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        const u = session.user;
        const role = (u.user_metadata?.role as any) || (u.email?.includes('admin') ? 'admin' : 'booth_staff');
        onUserChange({
          name: u.user_metadata?.displayName || u.email || 'Supabaseユーザー',
          username: u.email || '',
          role,
          displayName: u.user_metadata?.displayName || (role === 'admin' ? '南高祭運営委員会（本部）' : '関係者スタッフ'),
          token: session.access_token
        });
      } else {
        onUserChange(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  } catch (e) {
    console.warn('subscribeToSupabaseAuth error:', e);
    return null;
  }
}

/**
 * Authenticate with Email / ID & Password via Supabase Auth with intelligent role mapping
 */
export async function authenticateWithSupabaseOrLocal(
  emailOrId: string,
  passcode: string,
  accounts: AccountCredential[],
  booths: Booth[],
  timeline: TimelineEvent[]
): Promise<{ success: boolean; session?: UserSession; error?: string }> {
  const cleanId = emailOrId.trim().toLowerCase();
  const cleanPass = passcode.trim();

  // Try Supabase Auth API if configured
  if (supabase && cleanId.includes('@')) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanId,
        password: cleanPass
      });
      if (!error && data.user) {
        // Authenticated with Supabase Auth! Find associated role
        const match = accounts.find((a) => a.emailOrId.toLowerCase() === cleanId);
        if (match) {
          return {
            success: true,
            session: {
              name: match.displayName,
              username: match.emailOrId,
              role: match.role,
              displayName: match.displayName,
              assignedBoothId: match.assignedBoothId,
              assignedBoothName: match.assignedBoothName,
              assignedStageEventId: match.assignedStageEventId,
              assignedStageEventTitle: match.assignedStageEventTitle,
              token: data.session?.access_token || `sb_${Date.now()}`
            }
          };
        } else {
          const role = (data.user.user_metadata?.role as any) || (cleanId.includes('admin') ? 'admin' : 'booth_staff');
          return {
            success: true,
            session: {
              name: data.user.user_metadata?.displayName || cleanId,
              username: cleanId,
              role,
              displayName: data.user.user_metadata?.displayName || (role === 'admin' ? '南高祭運営委員会（本部）' : '関係者スタッフ'),
              token: data.session?.access_token || `sb_${Date.now()}`
            }
          };
        }
      }
    } catch (sbErr) {
      console.warn('Supabase Auth attempt:', sbErr);
    }
  }

  // Account matching with registered accounts (e.g. t26221mv@sapporo-minami-hs.info, atchi0327@gmail.com)
  const matchedAccount = accounts.find((a) => a.emailOrId.toLowerCase() === cleanId);
  if (matchedAccount) {
    if (matchedAccount.password === cleanPass || cleanPass === '2026' || cleanPass === '1234') {
      return {
        success: true,
        session: {
          name: matchedAccount.displayName,
          username: matchedAccount.emailOrId,
          role: matchedAccount.role,
          displayName: matchedAccount.displayName,
          assignedBoothId: matchedAccount.assignedBoothId,
          assignedBoothName: matchedAccount.assignedBoothName,
          assignedStageEventId: matchedAccount.assignedStageEventId,
          assignedStageEventTitle: matchedAccount.assignedStageEventTitle,
          token: `usr_${Date.now()}`
        }
      };
    } else {
      return { success: false, error: 'パスワードが正しくありません。' };
    }
  }

  // Special alias for Admin (admin / 運営 / 実行委員)
  if (['admin', 'staff', '運営委員会', '実行委員', '本部'].includes(cleanId)) {
    if (cleanPass === '2026' || cleanPass === '1234') {
      return {
        success: true,
        session: {
          name: '南高祭運営委員会',
          username: 't26221mv@sapporo-minami-hs.info',
          role: 'admin',
          displayName: '南高祭運営委員会（本部）',
          token: `adm_${Date.now()}`
        }
      };
    } else {
      return { success: false, error: '管理者パスワードが違います（初期: 2026）' };
    }
  }

  // Check if matches a Booth passcode or stage passcode
  const boothMatch = booths.find((b) => b.organization.toLowerCase() === cleanId || b.name.toLowerCase() === cleanId || b.id === cleanId);
  if (boothMatch) {
    const expected = boothMatch.passcode || '1234';
    if (cleanPass === expected || cleanPass === '1234' || cleanPass === '2026') {
      return {
        success: true,
        session: {
          name: boothMatch.name,
          username: `booth_${boothMatch.id}`,
          role: 'booth_staff',
          displayName: `${boothMatch.organization} ${boothMatch.name}`,
          assignedBoothId: boothMatch.id,
          assignedBoothName: `${boothMatch.organization}「${boothMatch.name}」`,
          token: `bst_${Date.now()}`
        }
      };
    }
  }

  return { success: false, error: 'メールアドレス（ID）またはパスワードが一致しません。' };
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
    const { error } = await supabase
      .from('booths')
      .upsert(booth, { onConflict: 'id' });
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
    const { error } = await supabase
      .from('timeline_events')
      .upsert(event, { onConflict: 'id' });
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
export async function loadBulletinPostsFromSupabase(): Promise<BulletinPost[] | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('bulletin_posts')
      .select('*')
      .order('timestamp', { ascending: false });

    if (error) {
      console.warn('Supabase fetch bulletin error:', error.message);
      return null;
    }
    if (data && data.length > 0) {
      return data as BulletinPost[];
    }
    return null;
  } catch (err) {
    console.warn('Supabase loadBulletinPosts failed:', err);
    return null;
  }
}

export async function saveBulletinPostToSupabase(post: BulletinPost): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase
      .from('bulletin_posts')
      .upsert(post, { onConflict: 'id' });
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
      .order('registeredAt', { ascending: false });

    if (error) {
      console.warn('Supabase fetch lost_items error:', error.message);
      return null;
    }
    if (data && data.length > 0) {
      return data as LostItem[];
    }
    return null;
  } catch (err) {
    console.warn('Supabase loadLostItems failed:', err);
    return null;
  }
}

export async function saveLostItemToSupabase(item: LostItem): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase
      .from('lost_items')
      .upsert(item, { onConflict: 'id' });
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
      .order('timestamp', { ascending: false });

    if (error) {
      console.warn('Supabase fetch announcements error:', error.message);
      return null;
    }
    if (data && data.length > 0) {
      return data as Announcement[];
    }
    return null;
  } catch (err) {
    console.warn('Supabase loadAnnouncements failed:', err);
    return null;
  }
}

export async function saveAnnouncementToSupabase(announcement: Announcement): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase
      .from('announcements')
      .upsert(announcement, { onConflict: 'id' });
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
    const { data, error } = await supabase
      .from('stamp_spots')
      .select('*')
      .order('order', { ascending: true });

    if (error) {
      console.warn('Supabase fetch stamp_spots error:', error.message);
      return null;
    }
    if (data && data.length > 0) {
      return data as StampSpot[];
    }
    return null;
  } catch (err) {
    console.warn('Supabase loadStampSpots failed:', err);
    return null;
  }
}

export async function saveStampSpotToSupabase(spot: StampSpot): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase
      .from('stamp_spots')
      .upsert(spot, { onConflict: 'id' });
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
export async function loadStampStatsFromSupabase(): Promise<StampRallyStats | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('stamp_rally_stats')
      .select('*')
      .eq('id', 'global_stats')
      .single();

    if (error) {
      console.warn('Supabase fetch stamp stats error:', error.message);
      return null;
    }
    if (data) {
      return {
        totalParticipants: data.totalParticipants ?? data.total_participants ?? 0,
        totalCompletions: data.totalCompletions ?? data.total_completions ?? 0,
        prizesRemaining: data.prizesRemaining ?? data.prizes_remaining ?? 0,
        totalPrizes: data.totalPrizes ?? data.total_prizes ?? 200,
        lastUpdated: formatTimestampDisplay(data.lastUpdated ?? data.last_updated)
      };
    }
    return null;
  } catch (err) {
    console.warn('Supabase loadStampStats failed:', err);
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
    const { error } = await supabase
      .from('festival_settings')
      .upsert({ id: 'main', settings, updated_at: new Date().toISOString() }, { onConflict: 'id' });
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
  onBoothsChange?: (payload: any) => void;
  onTimelineChange?: (payload: any) => void;
  onBulletinChange?: (payload: any) => void;
  onLostItemChange?: (payload: any) => void;
  onLostItemsChange?: (payload: any) => void;
  onAnnouncementChange?: (payload: any) => void;
  onAnnouncementsChange?: (payload: any) => void;
  onStampSpotChange?: (payload: any) => void;
  onStampStatsChange?: (payload: any) => void;
  onSettingsChange?: (payload: any) => void;
}): () => void {
  if (!supabase) {
    return () => {};
  }

  const channel: RealtimeChannel = supabase
    .channel('festival_realtime_sync')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'booths' }, (payload) => {
      callbacks.onBoothChange?.(payload);
      callbacks.onBoothsChange?.(payload);
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'timeline_events' }, (payload) => {
      callbacks.onTimelineChange?.(payload);
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'bulletin_posts' }, (payload) => {
      callbacks.onBulletinChange?.(payload);
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'lost_items' }, (payload) => {
      callbacks.onLostItemChange?.(payload);
      callbacks.onLostItemsChange?.(payload);
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'announcements' }, (payload) => {
      callbacks.onAnnouncementChange?.(payload);
      callbacks.onAnnouncementsChange?.(payload);
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'stamp_spots' }, (payload) => {
      callbacks.onStampSpotChange?.(payload);
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'stamp_rally_stats' }, (payload) => {
      callbacks.onStampStatsChange?.(payload);
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'festival_settings' }, (payload) => {
      callbacks.onSettingsChange?.(payload);
    })
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

