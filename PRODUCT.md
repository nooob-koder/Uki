# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Beginner ukulele players learning standard re-entrant G-C-E-A tuning from scratch, primarily practicing with a phone or tablet (including Samsung Galaxy Tab S9 FE Plus) propped up on a desk or music stand in dim or living-room ambient lighting.

## Product Purpose

Uki is a calm, offline-first Progressive Web App companion for learning the G-C-E-A ukulele without clutter, accounts, or audio downloads. Success means a player can open Uki from their home screen, tune by ear or microphone, hear and visualize chords, drill steady strumming rhythms, follow a 5-day starter path, play public-domain chord sheets, and keep their streak synced across phone and tablet.

## Positioning

Combines zero-asset Karplus-Strong Web Audio nylon synthesis, YIN-style live pitch detection, a lookahead metronome with strumming cues, interactive SVG chord diagrams, and optional PIN-protected Neon Postgres sync—while remaining completely functional offline via `localStorage`.

## Operating Context

- Used hands-busy while holding a ukulele, often viewed from arm's length on a stand or tablet holder.
- Designed for quick 5–15 minute daily sessions across portrait phone and landscape tablet viewports.
- Hosted on Vercel with optional Neon Postgres (`DATABASE_URL` / `POSTGRES_URL`) for cross-device sync; falls back silently to local-only storage when unconfigured or offline.

## Capabilities and Constraints

- Standard G-C-E-A tuning across 10 beginner chords (`C`, `Am`, `F`, `G`, `G7`, `Dm`, `Em`, `A`, `D`, `E7`) with interactive SVG diagrams and per-string plucking.
- Live microphone pitch detection with clear permission-denied, unsupported, and error fallbacks plus tappable reference tones.
- Web Audio scheduler metronome (60–180 BPM, 4/4 and 3/4, tap tempo) and 4 strumming patterns with toggleable audio cues.
- 5-day guided starter path with persistent completion checkboxes and deep-linking into chords.
- 4 public-domain practice songs with chord-above-lyric formatting, semitone transpose (`-6` to `+6`), bookmarking, font sizing (`S`/`M`/`L`), inline chord preview, and smooth auto-scroll.
- Lightweight sync-code (+ optional salted PIN) cross-device merge; no heavy OAuth or client-side credentials.
- Service worker caches the app shell for offline use and explicitly bypasses all `/api/*` routes.

## Brand Commitments

- Name: **Uki**
- Aesthetic direction pinned by user brief: AMOLED-friendly obsidian (`#000000`), warm charcoal (`#0C0A09`), 1px hairline borders (`#292524`), warm spruce/amber wood accents (`#D97706` / `#F59E0B`), and crisp off-white typography (`#FAFAF9`).
- Typography preserved from Step 1: **Newsreader** (display), **Instrument Sans** (body), and **JetBrains Mono** (fret numbers, frequencies, numeric readouts).
- Tone: quiet, encouraging, practical, zero hype.

## Evidence on Hand

- Live app code under `src/`, `api/`, `db/schema.sql`, and `public/`.
- Original SVG brand marks at `public/icons/uki-icon.svg` and `public/icons/uki-maskable.svg`.
- No external testimonials, analytics, or user metrics exist yet; do not fabricate them.

## Product Principles

1. **Practice-first legibility:** Keep active chords, tuner needles, beat pulses, and song lyrics readable at arm's length with minimal chrome.
2. **Offline always works:** `localStorage` is the instant primary store; sync enhances continuity without blocking startup or practice.
3. **Calm tactile feedback:** Use subtle amber glow and organic nylon synthesis instead of loud gamification or harsh electronic beeps.
4. **Honest fallbacks:** Clearly communicate mic denials, local-only mode, and unmapped transposed chords without dead ends.

## Accessibility & Inclusion

- Target WCAG AA contrast (`≥ 4.5:1` for small/body text, `≥ 3:1` for large display text) on dark surfaces.
- Preserve clear keyboard focus indicators (`:focus-visible`), semantic ARIA labels on icon controls and tabs, and `prefers-reduced-motion` support.
- Large touch targets inside the floating bottom dock and practice controls for quick taps between strums.
