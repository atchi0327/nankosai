import { createClient, SupabaseClient, RealtimeChannel } from '@supabase/supabase-js';
import {
  Booth,
  TimelineEvent,
  BulletinPost,
  LostItem,
  Announcement,
  StampSpot,
  StampRallyStats,
  FestivalSettings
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
 * Format raw database timestamp into friendly Japanese time
 * Handles raw ISO strings like "2026-08-30 13:42:20.668377+00" safely
 */
export function formatTimestampDisplay(raw: string | undefined | null): string {
  if (!raw) return 'たった今 更新';
  if (raw.includes('分前') || raw.includes('更新') || raw.includes('たった今')) {
    return raw;
  }
  try {
    const d = new Date(raw);
    if (isNaN(d.getTime())) {
      // If parsing fails, try substring
      if (raw.includes('T')) {
        const timePart = raw.split('T')[1]?.slice(0, 5);
        if (timePart) return `${timePart} 更新`;
      }
      if (raw.includes(' ')) {
        const timePart = raw.split(' ')[1]?.slice(0, 5);
        if (timePart) return `${timePart} 更新`;
      }
      return raw;
    }
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes} 更新`;
  } catch {
    return raw;
  }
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
