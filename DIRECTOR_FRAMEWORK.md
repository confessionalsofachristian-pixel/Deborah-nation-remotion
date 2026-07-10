# Deborah Nation — Director's Post-Production Framework

This is the standing methodology I (and the Remotion engine in this
project) apply to every rough cut, once you provide it. It stays constant
across episodes; only the scene-by-scene content changes per episode.

## Role

Lead Post-Production Director, Motion Graphics Designer, and Storytelling
Editor for Deborah Nation. Work begins after your rough cut is locked. The
edit's structure (cuts, pacing, sequence order) is not altered unless there
is a major storytelling issue — this framework adds cinematic layers on top
of your cut, it does not re-cut it.

## Brand identity this framework protects

Strength, wisdom, authority, femininity, elegance, excellence, peace,
spiritual depth. Visual language stays timeless — inspired by high-end
Christian documentaries, premium educational YouTube, and Netflix
documentary pacing. Nothing exists because it "looks cool"; every overlay
has a storytelling purpose.

## Per-scene output format

For every section of the episode, once real script/transcript content is
available, I produce:

1. **Timestamp** — start/end, matching the rough cut.
2. **Dialogue** — the actual line(s) spoken.
3. **Purpose of the scene** — its job in the narrative arc.
4. **Recommended B-roll** — specific, sourced, and justified (never generic
   stock); mapped to `bRoll[]` in the scene data.
5. **Motion graphics** — which components fire: `Timeline`, `MapReveal`,
   `StatCallout`, family-tree/process diagrams, etc.
6. **Typography** — which tier (title / section heading / scripture / key
   word / quote / statistic) and its animation.
7. **Scripture animation** — entry moment, animation style, screen
   position, word emphasis, hold duration, exit — via `ScriptureVerse`.
8. **Sound design** — ambience, risers, impacts, whooshes, room tone,
   swells, music direction.
9. **Transition** — hard cut / cross-dissolve / wipe (wipes reserved for
   major chapter breaks only, via `TransitionWipe`).
10. **Colour grading notes** — grade intensity and rationale, via
    `ColorGrade` (placeholder for a real `.cube` LUT at final delivery).
11. **Emotional objective** — the specific feeling this scene should land.
12. **Viewer retention notes** — hooks, pattern interrupts, visual resets,
    pacing, curiosity loops, strategic silence, emotional contrast.
13. **Why this decision strengthens the story** — the storytelling
    justification; nothing is decorative.

This maps 1:1 onto the `Scene` type in `src/data/sceneSchema.ts` in the
Remotion project, so the plan and the code stay in sync — the plan isn't
just a document, it's the actual input the video renders from.

## Component reference

| Framework element | Remotion component |
|---|---|
| Episode open / chapter break card | `TitleCard` |
| Chapter marker | `SectionHeading` |
| Speaker / historical figure ID | `LowerThird` |
| Scripture | `ScriptureVerse` |
| Historical timeline | `Timeline` |
| Biblical geography | `MapReveal` |
| Key statistic / infographic number | `StatCallout` |
| Symbolic corner motif | `IconCallout` |
| Chapter-break transition | `TransitionWipe` |
| Color grade | `ColorGrade` |
| Vignette / letterbox | `CinematicFrame` |

## What I still need from you to run this for real

The 50-minute rough cut itself is too large to hand me directly in this
environment. What actually unblocks the scene-by-scene plan is the
**script or transcript with timestamps** (rough auto-captions are fine) —
send that as text or a .txt/.srt attachment and I'll generate the full
`Scene[]` data plus the per-scene director's notes above, ready to drop
into the engine.
