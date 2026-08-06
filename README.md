# Deborah Nation — Remotion Post-Production Engine

Code-driven cinematic documentary system for Deborah Nation. Every visual
decision (typography, scripture animation, color grade, motion graphics,
transitions) lives in reusable, brand-consistent React components — so once
this is built once, every future episode is a data file, not a rebuild.

## Status

The **motion-graphics system is installed, type-checked and rendered** — the
10-second `AppleMotionDemo` renders to 1920×1080 @ 60fps end to end.

The **episode engine described below is not in the repo yet.** An earlier
session documented it but the `src/` files were never committed, and
`package.json` still has `render` / `render:demo` scripts pointing at
`EpisodeComposition` and `EpisodeDemo`, which do not exist. Those two commands
will fail until those compositions are written. `npm start` and
`npm run render:motion` work today.

Note that `remotion` was pinned to `4.0.190`, a version that has never existed
on npm, so `npm install` could not have succeeded. It is now pinned to
`4.0.506`.

## What's in here now

```
src/
  brand/
    types.ts                    The BrandTokens contract
    index.ts                    Registry, BrandProvider, useBrand()
    brands/
      the-christ-perspective.ts Real TCP tokens (mirrors the brand-deck profile)
      confessions-of-a-christian.ts  PLACEHOLDER — needs real values
      neutral.ts                Unbranded control palette
  motion/
    theme.ts                    MOTION_FPS (colour/type now live in brand/)
    springs.ts                  Motion presets, drive(), springKeyframes()
    curve.ts                    curvedPoint() — arced travel between two points
    MorphPill.tsx               Rounded rect morphing through a list of steps
    WordReveal.tsx              Per-word / per-character text entry
    PressScale.tsx              The button-press dip
    AppleStage.tsx              Background + global rotation rig
  compositions/
    AppleMotionDemo.tsx         Worked example: circle → pill → card → press → pill
    LowerThird.tsx              Transparent, parameterised speaker ID overlay
  Root.tsx / index.ts           Remotion registration
scripts/
  make-srt.mjs                  Countdown / counter SRT generator
  render-capcut.mjs             CapCut-ready export, incl. verified alpha channel
.claude/skills/
  tcp-ytc-edit-style/           The TCP house motion style and its rules
  brand-design-system/          Applying any brand's tokens to any style
  capcut-pipeline/              Getting assets out of here and into an editor
```

## Brands

Style (how things move) and brand (how things look) are independent, so any
composition renders in any brand via a prop:

```bash
npm run render:capcut -- LowerThird --format alpha-mov --props '{"brand":"tcp"}'
npm run render:capcut -- LowerThird --format alpha-mov --props '{"brand":"coc"}'
```

`tcp` mirrors the canonical brand-deck profile — dark editorial, ivory text,
one gold accent held under ~5% of frame. `coc` tokens are **placeholders** and
need real values. `neutral` is the unbranded control.

## Exporting for CapCut

```bash
npm run render:capcut -- LowerThird --format alpha-mov
npm run render:capcut -- AppleMotionDemo --format mp4
npm run render:capcut -- LowerThirdVertical --format alpha-mov \
  --props '{"name":"Barak","role":"Commander of Israel"}'
```

Prefer transparent overlays (`alpha-mov`) over full-frame graphics — an overlay
sits on a track above your footage instead of cutting away from it. The script
probes the finished file and fails loudly if the alpha channel didn't survive,
because an opaque "transparent" render looks fine until it's on the timeline.

Verified on Remotion 4.0.506: `alpha-mov` (ProRes 4444) produces real alpha
(`yuva444p12le`); `alpha-webm` does not with the bundled encoder and is reported
as a failure rather than shipped silently.

## What's still to build

```
src/
  components/     TitleCard, SectionHeading, ScriptureVerse, Timeline,
                  MapReveal, StatCallout, IconCallout, TransitionWipe, ColorGrade
  data/           sceneSchema.ts + episode scene data
  compositions/   EpisodeDemo.tsx, EpisodeComposition.tsx
```

## Brand palettes

Superseded by `src/brand/` (see **Brands** above). The Christ Perspective now
carries its real tokens, taken from the canonical `brand-deck` profile rather
than inferred. Confessions of a Christian is still a placeholder and needs real
hex values, fonts and accent rules — edit
`src/brand/brands/confessions-of-a-christian.ts` and the whole system follows.

There is no Deborah Nation brand registered yet. Add one the same way: copy
`src/brand/brands/neutral.ts`, fill in the tokens, register it in
`src/brand/index.ts`.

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

## Commands (after `npm install`)

```bash
npm start              # opens Remotion Studio — scrub/preview interactively
npm run typecheck      # tsc --noEmit
npm run render:motion  # renders AppleMotionDemo to out/apple-motion.mp4   ✅ works
npm run render:demo    # EpisodeDemo — not built yet
npm run render         # EpisodeComposition — not built yet
```

Remotion downloads its own Chrome on first render. Where that download is
blocked (CI, offline, restricted egress), point it at an existing browser:

```bash
CHROME_PATH=/path/to/chrome npm run render:motion
```

## Numeric overlays

```bash
node scripts/make-srt.mjs --from 10 --to 1 --out out/countdown.srt
node scripts/make-srt.mjs --from 1 --to 1000 --interval 0.05 --out out/counting.srt
```

Import the `.srt` into CapCut via **Text → Local captions** (or drag it onto the
timeline), style one cue and "apply to all". `--interval` controls seconds per
number, so fast counters don't need speed-stacking in the editor.
