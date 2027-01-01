-- Uki Step 3: Cross-Device Sync Schema (Neon Postgres)
-- Compatible with Vercel + Neon Postgres (reads DATABASE_URL or POSTGRES_URL server-side only).

CREATE TABLE IF NOT EXISTS sync_profiles (
  id TEXT PRIMARY KEY,
  code_hash TEXT NOT NULL UNIQUE,
  pin_hash TEXT,
  pin_salt TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS lesson_progress (
  profile_id TEXT NOT NULL REFERENCES sync_profiles(id) ON DELETE CASCADE,
  lesson_id TEXT NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (profile_id, lesson_id)
);

CREATE TABLE IF NOT EXISTS practice_sessions (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL REFERENCES sync_profiles(id) ON DELETE CASCADE,
  session_date DATE NOT NULL,
  duration_minutes INTEGER NOT NULL CHECK (duration_minutes >= 1 AND duration_minutes <= 600),
  source TEXT NOT NULL DEFAULT 'manual' CHECK (source IN ('manual', 'metronome', 'tuner', 'songs')),
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS song_preferences (
  profile_id TEXT NOT NULL REFERENCES sync_profiles(id) ON DELETE CASCADE,
  song_id TEXT NOT NULL,
  bookmarked BOOLEAN NOT NULL DEFAULT FALSE,
  transpose INTEGER NOT NULL DEFAULT 0 CHECK (transpose >= -6 AND transpose <= 6),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (profile_id, song_id)
);

CREATE INDEX IF NOT EXISTS idx_practice_sessions_profile_date
  ON practice_sessions (profile_id, session_date DESC);

CREATE INDEX IF NOT EXISTS idx_lesson_progress_profile
  ON lesson_progress (profile_id);

CREATE INDEX IF NOT EXISTS idx_song_preferences_profile
  ON song_preferences (profile_id);
