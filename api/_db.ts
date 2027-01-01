import { neon, type NeonQueryFunction } from '@neondatabase/serverless';

export type SqlClient = NeonQueryFunction<false, false>;

let schemaReadyPromise: Promise<void> | null = null;

/**
 * Reads DATABASE_URL (preferred) or POSTGRES_URL fallback strictly from server env.
 * Returns null when running without a connected Neon Postgres instance.
 */
export function getDatabaseUrl(): string | null {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  return url && url.trim().length > 0 ? url.trim() : null;
}

export function getSql(): SqlClient | null {
  const url = getDatabaseUrl();
  if (!url) return null;
  return neon(url);
}

/**
 * Idempotently initializes the Uki sync tables on first connection.
 */
export async function ensureSchema(sql: SqlClient): Promise<void> {
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS sync_profiles (
          id TEXT PRIMARY KEY,
          code_hash TEXT NOT NULL UNIQUE,
          pin_hash TEXT,
          pin_salt TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS lesson_progress (
          profile_id TEXT NOT NULL REFERENCES sync_profiles(id) ON DELETE CASCADE,
          lesson_id TEXT NOT NULL,
          completed BOOLEAN NOT NULL DEFAULT TRUE,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          PRIMARY KEY (profile_id, lesson_id)
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS practice_sessions (
          id TEXT PRIMARY KEY,
          profile_id TEXT NOT NULL REFERENCES sync_profiles(id) ON DELETE CASCADE,
          session_date DATE NOT NULL,
          duration_minutes INTEGER NOT NULL CHECK (duration_minutes >= 1 AND duration_minutes <= 600),
          source TEXT NOT NULL DEFAULT 'manual' CHECK (source IN ('manual', 'metronome', 'tuner', 'songs')),
          note TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS song_preferences (
          profile_id TEXT NOT NULL REFERENCES sync_profiles(id) ON DELETE CASCADE,
          song_id TEXT NOT NULL,
          bookmarked BOOLEAN NOT NULL DEFAULT FALSE,
          transpose INTEGER NOT NULL DEFAULT 0 CHECK (transpose >= -6 AND transpose <= 6),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          PRIMARY KEY (profile_id, song_id)
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_practice_sessions_profile_date
        ON practice_sessions (profile_id, session_date DESC)
      `;
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }

  return schemaReadyPromise;
}
