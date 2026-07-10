# Deborah Nation — Remotion Post-Production Engine

Code-driven cinematic documentary system for Deborah Nation. Every visual
decision (typography, scripture animation, color grade, motion graphics,
transitions) lives in reusable, brand-consistent React components — so once
this is built once, every future episode is a data file, not a rebuild.

## ⚠️ Important: this project has NOT been installed or rendered yet

This code was authored in a sandboxed cloud workspace whose network policy
does **not** currently allow outbound access to the npm registry
(`registry.npmjs.org`), so `npm install` failed here with a 403 from the
sandbox's egress filter (not from npm itself). That means:

- The code below is hand-written against the real Remotion 4.x API and is
  believed correct, but it has **not been compiled or rendered** in this
  session — treat it as a strong first draft, not a verified build.
- To actually run/render it, do one of:
  1. **Run it on your own machine** (recommended, fastest): unzip the
     project, then `npm install && npm start` to open Remotion Studio, or
     `npm run render:demo` to render the 30-second demo reel straight away.
  2. **Widen this environment's network policy** to allow
     `registry.npmjs.org` (Settings → this environment's network egress
     rules — see https://code.claude.com/docs/en/claude-code-on-the-web),
     then ask me to install and render here in a follow-up message.

## What's in here

```
src/
  theme.ts                     Brand palette, fonts, type scale, timing constants
  components/
    TitleCard.tsx               Episode-open / chapter-break full card
    SectionHeading.tsx          Chapter marker + LowerThird (speaker/figure ID)
    ScriptureVerse.tsx          Sacred, slow-entrance scripture treatment
    Timeline.tsx                Progressive-reveal historical timeline
    MapReveal.tsx                Stylised biblical-geography map + marker
    StatCallout.tsx              Infographic-style key-number callout
    IconCallout.tsx               Small corner symbolic icon + word motif
    TransitionWipe.tsx           Restrained chapter-break wipe + cinematic letterbox/vignette
    ColorGrade.tsx                "Deborah Nation Warm Plum" CSS grade approximation
  data/
    sceneSchema.ts                The data contract — one Scene per story beat
    episodeScenes.sample.json     Example episode data (PLACEHOLDER content)
  compositions/
    EpisodeDemo.tsx               30s demo exercising every component
    EpisodeComposition.tsx        The engine: renders a full episode from Scene[] data
  Root.tsx / index.ts             Remotion registration
```

## Brand palette — PLACEHOLDER, needs your confirmation

No official hex codes were provided, so `src/theme.ts` proposes a palette
(deep regal plum, aged gold, ivory, dusky mauve, charcoal ink) inferred from
the brand brief and the purple tones in your existing thumbnails. Change the
hex values in `theme.ts` and the whole system updates — nothing else needs
touching.

## How to turn this into your actual 50-minute episode

The video file itself is too large to hand me directly, but I don't need
the video to build your director's plan and drive this engine — I need the
**script or transcript with timestamps**. Two ways to get me there:

1. Paste the transcript (even a rough one, YouTube auto-captions are fine)
   into the chat, or attach it as a .txt/.srt file — much lighter than the
   video.
2. Or fill out `src/data/episodeScenes.sample.json` yourself following the
   `Scene` shape in `sceneSchema.ts` — one object per beat, matching the
   13-point framework (timestamp, dialogue, purpose, b-roll, motion
   graphics, typography, scripture, sound design, transition, color grade,
   emotional objective, retention note, rationale).

Once real scene data exists, `EpisodeComposition.tsx` renders the *entire*
episode automatically — b-roll layer, graphics, scripture, transitions, all
in sync — with no further per-episode coding. You (or I, once network
access is available) then swap the placeholder b-roll `<AbsoluteFill>` in
`EpisodeComposition.tsx` for real `<OffthreadVideo>` layers pointing at your
exported rough-cut clips per scene.

## Commands (after `npm install` locally)

```bash
npm start              # opens Remotion Studio — scrub/preview interactively
npm run render:demo    # renders the 30s demo reel to out/demo.mp4
npm run render         # renders the full EpisodeComposition to out/episode.mp4
```
