import { randomUUID } from 'node:crypto';
import { ensureSchema, getSql } from './_db.js';
import { hashPin, hashSyncCode, normalizeSyncCode, verifyPin } from './_auth.js';

interface LessonStateInput {
  completed: boolean;
  updatedAt: string;
}

interface PracticeSessionInput {
  id: string;
  date: string;
  durationMinutes: number;
  source: 'manual' | 'metronome' | 'tuner' | 'songs';
  note?: string;
  createdAt: string;
}

interface SongPreferenceInput {
  bookmarked: boolean;
  transpose: number;
  updatedAt: string;
}

interface SyncPayload {
  lessonStates: Record<string, LessonStateInput>;
  practiceSessions: PracticeSessionInput[];
  songPreferences: Record<string, SongPreferenceInput>;
}

interface VercelRequestLike {
  method?: string;
  body?: unknown;
}

interface VercelResponseLike {
  status: (code: number) => VercelResponseLike;
  json: (body: unknown) => void;
}

function isValidIso(value: unknown): value is string {
  return typeof value === 'string' && !Number.isNaN(Date.parse(value));
}

function isValidDate(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

const VALID_SOURCES = new Set(['manual', 'metronome', 'tuner', 'songs']);

export default async function handler(
  req: VercelRequestLike,
  res: VercelResponseLike
): Promise<void> {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const sql = getSql();
  if (!sql) {
    res.status(503).json({
      configured: false,
      mode: 'local-only',
      error: 'Database is not configured on this deployment.',
    });
    return;
  }

  try {
    await ensureSchema(sql);

    const body =
      typeof req.body === 'string' ? JSON.parse(req.body) : (req.body ?? {});
    const rawCode = typeof body.syncCode === 'string' ? body.syncCode : '';
    const normalizedCode = normalizeSyncCode(rawCode);

    if (normalizedCode.length < 4 || normalizedCode.length > 32) {
      res.status(400).json({
        error: 'Sync code must be 4 to 32 letters or numbers.',
      });
      return;
    }

    const rawPin =
      typeof body.pin === 'string' ? body.pin.trim() : '';
    if (rawPin.length > 0 && !/^\d{4,8}$/.test(rawPin)) {
      res.status(400).json({
        error: 'PIN must be 4 to 8 digits.',
      });
      return;
    }

    const payload: SyncPayload = {
      lessonStates:
        body.payload && typeof body.payload.lessonStates === 'object'
          ? body.payload.lessonStates
          : {},
      practiceSessions:
        body.payload && Array.isArray(body.payload.practiceSessions)
          ? body.payload.practiceSessions
          : [],
      songPreferences:
        body.payload && typeof body.payload.songPreferences === 'object'
          ? body.payload.songPreferences
          : {},
    };

    const codeHash = hashSyncCode(normalizedCode);

    // Look up or create profile
    const existingProfiles = await sql`
      SELECT id, pin_hash, pin_salt
      FROM sync_profiles
      WHERE code_hash = ${codeHash}
      LIMIT 1
    `;

    let profileId: string;
    if (existingProfiles.length === 0) {
      profileId = randomUUID();
      const pinData = rawPin ? hashPin(rawPin) : null;
      await sql`
        INSERT INTO sync_profiles (id, code_hash, pin_hash, pin_salt)
        VALUES (
          ${profileId},
          ${codeHash},
          ${pinData?.hash ?? null},
          ${pinData?.salt ?? null}
        )
      `;
    } else {
      const profile = existingProfiles[0] as {
        id: string;
        pin_hash: string | null;
        pin_salt: string | null;
      };
      profileId = profile.id;

      if (profile.pin_hash && profile.pin_salt) {
        if (!rawPin || !verifyPin(rawPin, profile.pin_hash, profile.pin_salt)) {
          res.status(401).json({
            error: rawPin
              ? 'Incorrect PIN for this sync code.'
              : 'PIN required for this sync code.',
            pinRequired: true,
          });
          return;
        }
      } else if (rawPin) {
        // Set optional PIN on an unprotected profile
        const pinData = hashPin(rawPin);
        await sql`
          UPDATE sync_profiles
          SET pin_hash = ${pinData.hash}, pin_salt = ${pinData.salt}, updated_at = NOW()
          WHERE id = ${profileId}
        `;
      } else {
        await sql`
          UPDATE sync_profiles
          SET updated_at = NOW()
          WHERE id = ${profileId}
        `;
      }
    }

    // 1. Merge lesson progress (Last-Write-Wins per lesson_id)
    for (const [lessonId, state] of Object.entries(payload.lessonStates)) {
      if (!lessonId || typeof state?.completed !== 'boolean') continue;
      const updatedAt = isValidIso(state.updatedAt)
        ? state.updatedAt
        : new Date().toISOString();
      await sql`
        INSERT INTO lesson_progress (profile_id, lesson_id, completed, updated_at)
        VALUES (${profileId}, ${lessonId}, ${state.completed}, ${updatedAt})
        ON CONFLICT (profile_id, lesson_id) DO UPDATE
        SET completed = EXCLUDED.completed,
            updated_at = EXCLUDED.updated_at
        WHERE EXCLUDED.updated_at >= lesson_progress.updated_at
      `;
    }

    // 2. Merge practice sessions (idempotent union by session id)
    for (const session of payload.practiceSessions.slice(0, 500)) {
      if (
        !session ||
        typeof session.id !== 'string' ||
        session.id.length < 4 ||
        !isValidDate(session.date)
      ) {
        continue;
      }
      const duration = Math.max(
        1,
        Math.min(600, Math.round(Number(session.durationMinutes) || 1))
      );
      const source = VALID_SOURCES.has(session.source)
        ? session.source
        : 'manual';
      const note =
        typeof session.note === 'string' ? session.note.slice(0, 120) : null;
      const createdAt = isValidIso(session.createdAt)
        ? session.createdAt
        : new Date().toISOString();

      await sql`
        INSERT INTO practice_sessions (
          id, profile_id, session_date, duration_minutes, source, note, created_at
        )
        VALUES (
          ${session.id}, ${profileId}, ${session.date}, ${duration}, ${source}, ${note}, ${createdAt}
        )
        ON CONFLICT (id) DO NOTHING
      `;
    }

    // 3. Merge song preferences (Last-Write-Wins per song_id)
    for (const [songId, pref] of Object.entries(payload.songPreferences)) {
      if (!songId || !pref) continue;
      const bookmarked = Boolean(pref.bookmarked);
      const transpose = Math.max(
        -6,
        Math.min(6, Math.round(Number(pref.transpose) || 0))
      );
      const updatedAt = isValidIso(pref.updatedAt)
        ? pref.updatedAt
        : new Date().toISOString();

      await sql`
        INSERT INTO song_preferences (
          profile_id, song_id, bookmarked, transpose, updated_at
        )
        VALUES (
          ${profileId}, ${songId}, ${bookmarked}, ${transpose}, ${updatedAt}
        )
        ON CONFLICT (profile_id, song_id) DO UPDATE
        SET bookmarked = EXCLUDED.bookmarked,
            transpose = EXCLUDED.transpose,
            updated_at = EXCLUDED.updated_at
        WHERE EXCLUDED.updated_at >= song_preferences.updated_at
      `;
    }

    // Fetch canonical merged state
    const [lessonRows, sessionRows, songRows] = await Promise.all([
      sql`
        SELECT lesson_id, completed, updated_at
        FROM lesson_progress
        WHERE profile_id = ${profileId}
      `,
      sql`
        SELECT id, TO_CHAR(session_date, 'YYYY-MM-DD') AS session_date, duration_minutes, source, note, created_at
        FROM practice_sessions
        WHERE profile_id = ${profileId}
        ORDER BY session_date DESC, created_at DESC
        LIMIT 500
      `,
      sql`
        SELECT song_id, bookmarked, transpose, updated_at
        FROM song_preferences
        WHERE profile_id = ${profileId}
      `,
    ]);

    const mergedLessons: Record<string, LessonStateInput> = {};
    for (const row of lessonRows as Array<{
      lesson_id: string;
      completed: boolean;
      updated_at: string | Date;
    }>) {
      mergedLessons[row.lesson_id] = {
        completed: row.completed,
        updatedAt: new Date(row.updated_at).toISOString(),
      };
    }

    const mergedSessions: PracticeSessionInput[] = (
      sessionRows as Array<{
        id: string;
        session_date: string;
        duration_minutes: number;
        source: PracticeSessionInput['source'];
        note: string | null;
        created_at: string | Date;
      }>
    ).map((row) => ({
      id: row.id,
      date: row.session_date,
      durationMinutes: Number(row.duration_minutes),
      source: row.source,
      note: row.note ?? undefined,
      createdAt: new Date(row.created_at).toISOString(),
    }));

    const mergedSongs: Record<string, SongPreferenceInput> = {};
    for (const row of songRows as Array<{
      song_id: string;
      bookmarked: boolean;
      transpose: number;
      updated_at: string | Date;
    }>) {
      mergedSongs[row.song_id] = {
        bookmarked: row.bookmarked,
        transpose: Number(row.transpose),
        updatedAt: new Date(row.updated_at).toISOString(),
      };
    }

    res.status(200).json({
      ok: true,
      configured: true,
      mode: 'neon',
      syncedAt: new Date().toISOString(),
      payload: {
        lessonStates: mergedLessons,
        practiceSessions: mergedSessions,
        songPreferences: mergedSongs,
      },
    });
  } catch (err) {
    console.error('Uki sync error:', err);
    res.status(500).json({
      error: 'Unable to sync with database right now. Your local progress is safe.',
    });
  }
}
