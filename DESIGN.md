---
name: Uki
description: A calm, acoustic companion for learning the standard G-C-E-A ukulele from scratch.
colors:
  obsidian: "#000000"
  charcoal: "#0C0A09"
  espresso: "#14110F"
  hairline: "#292524"
  spruce: "#D97706"
  amber-glow: "#F59E0B"
  ivory: "#FAFAF9"
  stone-muted: "#A8A29E"
  stone-dim: "#8F8881"
typography:
  display:
    fontFamily: "Newsreader, Iowan Old Style, Palatino Linotype, Georgia, serif"
    fontSize: "2.25rem"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Newsreader, Iowan Old Style, Palatino Linotype, Georgia, serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Instrument Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "0em"
  label:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.6875rem"
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: "0.08em"
rounded:
  md: "12px"
  lg: "16px"
  xl: "24px"
  pill: "9999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "20px"
  lg: "28px"
components:
  button-primary:
    backgroundColor: "{colors.spruce}"
    textColor: "{colors.obsidian}"
    rounded: "{rounded.pill}"
    padding: "10px 20px"
  button-primary-hover:
    backgroundColor: "{colors.amber-glow}"
    textColor: "{colors.obsidian}"
  button-secondary:
    backgroundColor: "{colors.obsidian}"
    textColor: "{colors.ivory}"
    rounded: "{rounded.pill}"
    padding: "10px 18px"
  card-surface:
    backgroundColor: "{colors.charcoal}"
    textColor: "{colors.ivory}"
    rounded: "{rounded.xl}"
    padding: "24px"
  card-active:
    backgroundColor: "{colors.espresso}"
    textColor: "{colors.ivory}"
    rounded: "{rounded.lg}"
    padding: "16px"
  nav-dock:
    backgroundColor: "{colors.charcoal}"
    textColor: "{colors.stone-dim}"
    rounded: "{rounded.pill}"
    padding: "6px"
---

# Design System: Uki

## Overview
**Creative North Star: "The Quiet Acoustic Stand"**

Uki is designed to disappear softly on a phone or tablet resting on a music stand while you play. Instead of neon gamification or stark corporate dark mode, it borrows from warm spruce wood, brushed ebony fretboards, and low-glare AMOLED obsidian so strings, fret dots, and chord names stay effortless to read in a dim room.

Every surface relies on subtle tonal layering (`#000000` → `#0C0A09` → `#14110F`) and crisp single-pixel hairline borders (`#292524`) rather than heavy drop shadows. Amber and spruce accents are reserved strictly for live interaction, active strings, in-tune confirmation, and primary actions.

**Key Characteristics:**
- AMOLED-friendly pure obsidian canvas paired with warm charcoal and espresso cards.
- Single warm accent family (spruce `#D97706` and amber glow `#F59E0B`) signaling sound, tuning accuracy, and active state.
- Distinct literary-acoustic typography pairing (`Newsreader` display, `Instrument Sans` body, `JetBrains Mono` data).
- Floating pill navigation dock anchored safely above mobile home indicators.

## Colors
A warm, restrained acoustic dark palette built around ebony surfaces and spruce wood highlights.

### Primary
- **Spruce** (#D97706): Primary buttons, active chord dots, progress bars, and live accents.
- **Amber Glow** (#F59E0B): Hover/active highlights, in-tune confirmation, active bottom-nav state, and chord symbols above song lyrics.

### Neutral
- **Obsidian** (#000000): Root AMOLED background, inner inset wells, and button text on amber surfaces.
- **Charcoal** (#0C0A09): Primary card surface, floating navigation dock, and header badge background.
- **Espresso** (#14110F): Elevated selected/active card surface (selected chord card, expanded lesson, active song pill).
- **Hairline** (#292524): All subtle 1px structural borders, fret lines, and dividers.
- **Ivory** (#FAFAF9): Primary typography and active high-contrast labels.
- **Stone Muted** (#A8A29E): Secondary prose and supporting descriptions.
- **Stone Dim** (#8F8881): Tertiary metadata, inactive nav icons, and subtle mono labels (calibrated for ≥ 5.4:1 contrast on Charcoal).

### Named Rules
**The One-Wood Accent Rule.** Never introduce competing blues, greens, or purples; spruce and amber carry all interactive focus, active audio, and completion feedback.

## Typography
**Display:** Newsreader (serif with optical sizing) brings warm acoustic craftsmanship to chord names (`C`, `Am`, `G7`), tuner notes, and section headings.
**Body:** Instrument Sans provides clean, legible UI labels and concise lesson tips at arm's length.
**Label / Mono:** JetBrains Mono anchors numeric data (BPM, Hz, cents, fret arrays, transpose offset, dates) with tabular numerals to prevent jitter.

### Hierarchy
- **Display** (600, 36px–48px, line-height 1.1, tracking -0.02em): Active chord title, tuner note readout (scaled larger for stand readability), BPM counter.
- **Title** (600, 20px–24px, line-height 1.2): Card titles, chord grid symbols, song titles.
- **Body** (400–500, 14px–16px, line-height 1.55): Playing tips, lesson checklists, song lyrics (scalable `S`/`M`/`L`).
- **Label** (500, 10px–11px, uppercase tracking 0.08em–0.16em): Metadata tags, string labels (`G · C · E · A`), beat counters.

## Layout
Single-column centered stage (`max-w-4xl`, `20px–24px` horizontal padding) with generous bottom clearance (`128px`) so the floating navigation dock never obscures content. Grids scale cleanly from 2 columns on phones to 3 on tablets and 5 on desktop for the chord library.

## Elevation & Depth
Mostly flat tonal layering with a single grounded shadow reserved for the floating navigation dock.

- **Dock Shadow:** `0 20px 50px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(255, 255, 255, 0.05)` — lifts the floating bottom nav above scrolling song sheets and chord grids.
- **Focus Ring:** `2px solid #F59E0B` with `2px` offset on `:focus-visible` for keyboard and switch navigation.

## Shapes
- **Pills (`9999px`)**: Primary/secondary buttons, filter groups, status badges, and the floating bottom navigation dock.
- **Large Cards (`24px` / `1.5rem`)**: Feature stages (Active Chord, Live Tuner, Metronome Deck, Song Controls).
- **Compact Cards (`16px` / `1rem`)**: Chord grid items, lesson accordions, strumming patterns, stat tiles.
- **Inset Wells & Inputs (`12px` / `0.75rem`)**: Form inputs, chord string readouts, app mark container.

## Components
- **Primary Button:** Spruce pill (`#D97706`) with obsidian text (`#000000`), transitioning to Amber Glow on hover and subtle `scale(0.98)` on press.
- **Secondary Button:** Obsidian pill with 1px hairline border (`#292524`) and ivory text; border warms on hover.
- **Floating Bottom Dock:** Translucent Charcoal (`#0C0A09/95`) with backdrop blur, 1px hairline border, 5 equal-width pill tabs (**Learn**, **Chords**, **Tuner**, **Tools**, **Songs**), active tab highlighted in Amber Glow.
- **SVG Chord Diagram (Signature):** Hairline fret grid with thicker ivory nut bar (or shifted fret indicator), hollow open-string circles, amber finger dots with optional `1–4` numerals, and interactive tap-to-pluck hit zones.

## Do's and Don'ts
### Do:
- **Do** use `tabular-nums` on dynamic numeric readouts (BPM, Hz, cents, streaks, minutes).
- **Do** preserve `1px solid #292524` borders around cards and inset wells instead of heavy drop shadows.
- **Do** keep body and muted metadata text at or above `#8F8881` on dark surfaces for reliable AA contrast.
- **Do** honor `prefers-reduced-motion` for all pulse, ripple, and glow animations.

### Don't:
- **Don't** introduce pure white backgrounds or competing accent hues outside the spruce/amber wood spectrum.
- **Don't** cache `/api/*` responses in the service worker or expose database URLs to the client.
- **Don't** use gradient text or decorative glass blur outside the floating navigation dock.
