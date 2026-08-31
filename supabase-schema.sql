-- =========================================================================
-- FESTIVAL NAVI 2026 - COMPLETE SUPABASE REALTIME SCHEMA
-- Run this in your Supabase Dashboard -> SQL Editor
-- =========================================================================

-- 1. BOOTHS TABLE (ブース混雑・詳細・SNS・お気に入り数)
CREATE TABLE IF NOT EXISTS public.booths (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  organization TEXT NOT NULL,
  category TEXT NOT NULL,
  "buildingId" TEXT NOT NULL,
  floor INTEGER NOT NULL DEFAULT 1,
  "locationName" TEXT NOT NULL,
  "mapCoordinates" JSONB NOT NULL DEFAULT '{"x": 50, "y": 50}',
  description TEXT NOT NULL DEFAULT '',
  "priceRange" TEXT,
  "menuOrHighlights" JSONB DEFAULT '[]',
  "menuItems" JSONB DEFAULT '[]',
  "logoUrl" TEXT,
  "logoIcon" TEXT DEFAULT '🎪',
  congestion TEXT NOT NULL DEFAULT 'moderate',
  "waitTimeMinutes" INTEGER NOT NULL DEFAULT 0,
  "statusMessage" TEXT NOT NULL DEFAULT '',
  "lastUpdated" TEXT NOT NULL DEFAULT 'たった今',
  "hasStamp" BOOLEAN NOT NULL DEFAULT false,
  "stampSecretCode" TEXT NOT NULL DEFAULT '0000',
  "favoriteCount" INTEGER NOT NULL DEFAULT 0,
  "imageUrl" TEXT,
  passcode TEXT DEFAULT '1234',
  sns JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. TIMELINE EVENTS TABLE (ステージ・タイムスケジュール)
CREATE TABLE IF NOT EXISTS public.timeline_events (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  performer TEXT NOT NULL,
  "stageLocation" TEXT NOT NULL,
  "stageId" TEXT NOT NULL,
  day INTEGER NOT NULL DEFAULT 1,
  "startTime" TEXT NOT NULL,
  "endTime" TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  highlights JSONB DEFAULT '[]',
  status TEXT DEFAULT 'preparing',
  "delayMinutes" INTEGER DEFAULT 0,
  "statusMessage" TEXT DEFAULT '',
  "performerLogoUrl" TEXT,
  "performerLogoIcon" TEXT DEFAULT '🎤',
  passcode TEXT DEFAULT '1234',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. BULLETIN POSTS TABLE (関係者・ブース・運営委員会公式掲示板)
CREATE TABLE IF NOT EXISTS public.bulletin_posts (
  id TEXT PRIMARY KEY,
  "authorName" TEXT NOT NULL,
  "posterType" TEXT NOT NULL DEFAULT 'booth',
  role TEXT NOT NULL DEFAULT 'booth_member',
  category TEXT NOT NULL DEFAULT 'ブース',
  tag TEXT,
  content TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  likes INTEGER NOT NULL DEFAULT 0,
  "likedByMe" BOOLEAN DEFAULT false,
  "relatedBoothId" TEXT,
  "relatedStageEventId" TEXT,
  pinned BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. LOST ITEMS TABLE (落とし物センター)
CREATE TABLE IF NOT EXISTS public.lost_items (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  "foundLocation" TEXT NOT NULL,
  "foundTime" TEXT NOT NULL,
  "storageLocation" TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'stored',
  "reportedBy" TEXT NOT NULL,
  "registeredAt" TEXT NOT NULL,
  "photoEmoji" TEXT DEFAULT '📦',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. ANNOUNCEMENTS TABLE (緊急速報・重要・お知らせ)
CREATE TABLE IF NOT EXISTS public.announcements (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  urgency TEXT NOT NULL DEFAULT 'info',
  timestamp TEXT NOT NULL,
  read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. STAMP RALLY STATS TABLE (全体進行状況)
CREATE TABLE IF NOT EXISTS public.stamp_rally_stats (
  id TEXT PRIMARY KEY DEFAULT 'global_stats',
  "totalParticipants" INTEGER NOT NULL DEFAULT 0,
  "totalCompletions" INTEGER NOT NULL DEFAULT 0,
  "prizesRemaining" INTEGER NOT NULL DEFAULT 200,
  "totalPrizes" INTEGER NOT NULL DEFAULT 200,
  "lastUpdated" TEXT NOT NULL DEFAULT 'たった今',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. FESTIVAL SETTINGS TABLE (サイト設定・カウントダウン・ご挨拶・モジュール公開状態)
CREATE TABLE IF NOT EXISTS public.festival_settings (
  id TEXT PRIMARY KEY DEFAULT 'main',
  settings JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ENABLE ROW LEVEL SECURITY (RLS) & ALLOW ANONYMOUS ACCESS FOR FESTIVAL
ALTER TABLE public.booths ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timeline_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bulletin_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lost_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stamp_rally_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.festival_settings ENABLE ROW LEVEL SECURITY;

-- Allow Public Access (SELECT, INSERT, UPDATE, DELETE)
DO $$
BEGIN
  DROP POLICY IF EXISTS "Public Full Access on booths" ON public.booths;
  CREATE POLICY "Public Full Access on booths" ON public.booths FOR ALL USING (true) WITH CHECK (true);

  DROP POLICY IF EXISTS "Public Full Access on timeline_events" ON public.timeline_events;
  CREATE POLICY "Public Full Access on timeline_events" ON public.timeline_events FOR ALL USING (true) WITH CHECK (true);

  DROP POLICY IF EXISTS "Public Full Access on bulletin_posts" ON public.bulletin_posts;
  CREATE POLICY "Public Full Access on bulletin_posts" ON public.bulletin_posts FOR ALL USING (true) WITH CHECK (true);

  DROP POLICY IF EXISTS "Public Full Access on lost_items" ON public.lost_items;
  CREATE POLICY "Public Full Access on lost_items" ON public.lost_items FOR ALL USING (true) WITH CHECK (true);

  DROP POLICY IF EXISTS "Public Full Access on announcements" ON public.announcements;
  CREATE POLICY "Public Full Access on announcements" ON public.announcements FOR ALL USING (true) WITH CHECK (true);

  DROP POLICY IF EXISTS "Public Full Access on stamp_rally_stats" ON public.stamp_rally_stats;
  CREATE POLICY "Public Full Access on stamp_rally_stats" ON public.stamp_rally_stats FOR ALL USING (true) WITH CHECK (true);

  DROP POLICY IF EXISTS "Public Full Access on festival_settings" ON public.festival_settings;
  CREATE POLICY "Public Full Access on festival_settings" ON public.festival_settings FOR ALL USING (true) WITH CHECK (true);
END $$;

-- ENABLE REALTIME PUBLICATION
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.booths;
  ALTER PUBLICATION supabase_realtime ADD TABLE public.timeline_events;
  ALTER PUBLICATION supabase_realtime ADD TABLE public.bulletin_posts;
  ALTER PUBLICATION supabase_realtime ADD TABLE public.lost_items;
  ALTER PUBLICATION supabase_realtime ADD TABLE public.announcements;
  ALTER PUBLICATION supabase_realtime ADD TABLE public.stamp_rally_stats;
  ALTER PUBLICATION supabase_realtime ADD TABLE public.festival_settings;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;
