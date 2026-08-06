---
name: tcp-ytc-edit-style
description: The house motion-graphics style for The Christ Perspective YouTube channel — minimal, premium, Apple-style UI animation built as Remotion components — plus numeric countdown/counter SRT files for CapCut and other editors. Use when asked for the TCP edit style, the channel's house style, an on-brand motion graphic, Apple-style motion graphics, UI animation, morphing shape sequences, a product or title reveal, animated stat/feature cards, or a countdown or fast-counting number overlay.
---

# TCP YouTube channel edit style

The house motion-graphics language for The Christ Perspective: minimal,
low-contrast, premium — the visual grammar Apple uses for product UI, applied
to our titles, callouts and reveals.

It is built in code rather than by hand in After Effects. The payoff is that
the motion character is defined once and reused across every episode, so the
channel stays visually consistent without anyone rebuilding a timeline — a
sequence is a data structure you can edit, diff and re-render.

## The rules that actually make it look right

These matter more than any individual component. Most attempts fail on rule 1
or rule 2, not on the code.

1. **Everything is one shape becoming another.** Don't cut between elements or
   fade a new one in. The circle *becomes* the button *becomes* the card. Use a
   single `MorphPill` moving through steps rather than several elements
   appearing and disappearing.
2. **Nothing moves at the same time as anything else.** Offset every element
   from its neighbour by 0.05–0.15s. This is the single highest-leverage habit
   in the style — simultaneous motion is what makes work look amateur.
3. **Nothing moves without being caused.** A card doesn't just expand; a button
   pushes it. Put a `PressScale` or a shove immediately before any large change
   so the viewer sees the trigger.
4. **Never move in a straight line on a large travel.** Add a small `bend`. If
   the arc is visible it's too much.
5. **60fps, low contrast, tight letter-spacing.** The premium read comes from
   frame rate and restraint, not from colour. Backgrounds are between white and
   grey, never pure white.

Then the finisher: `AppleStage` applies a barely-perceptible global rotation to
everything except the background. Under a degree. It's what makes a series of
separate animations feel like one continuous piece.

## The primitives

| File | What it does | AE equivalent it replaces |
|---|---|---|
| `src/motion/springs.ts` | `APPLE_SPRING` presets, `drive()`, `springKeyframes()` | The pasted bounce expression; F9 Easy Ease |
| `src/motion/MorphPill.tsx` | Rounded rect morphing through `MorphStep[]` | Shape layer + Size/Position keyframes with Constrain Proportions off |
| `src/motion/WordReveal.tsx` | Per-word or per-character entry with offset + fade | Text Animator + Expression Selector, "Based On: Words/Characters" |
| `src/motion/PressScale.tsx` | The button press dip | Three scale keyframes, third copied from the first |
| `src/motion/AppleStage.tsx` | Background + global rotation rig | The "all 1" null object everything is parented to |
| `src/motion/curve.ts` | `curvedPoint()` arc between two points | Dragging the motion path with the pen tool |
| `src/motion/theme.ts` | Palette, type, `MOTION_FPS` | — |

`src/compositions/AppleMotionDemo.tsx` is a complete worked example: circle →
wide pill → product card → press → collapsed pill. Read it before writing a new
sequence; copy its shape.

## Building a new sequence

1. **Write the timeline first.** A `BEATS` object of named times in seconds at
   the top of the composition. Every component reads off it, so retiming later
   means editing one object.
2. **Lay out the morph as `MorphStep[]`.** One array per morphing surface.
   Width and height are independent, so stretch one axis at a time.
3. **Add holds.** See the gotcha below — this is the mistake to expect.
4. **Add text with `WordReveal`.** Headlines `unit="words"`; numbers, prices and
   codes `unit="characters"`.
5. **Register it** in `src/Root.tsx` with `fps={MOTION_FPS}`.
6. **Verify visually** — see below. Do not skip this.

## Verify by looking at frames, not by reading the code

Motion bugs are invisible in source. Render stills at the key beats and actually
look at them:

```bash
npx remotion still src/index.ts <CompositionId> out/check.png --frame=<n>
```

Pick frames mid-beat and mid-transition, not just the settled poses — most bugs
(elements drifting when they should be held, text arriving before its container,
things overlapping) only show up between the beats. Then render the whole thing:

```bash
npm run render:motion
```

If Chrome can't be downloaded (CI, offline, sandboxed egress), point Remotion at
an existing browser: `CHROME_PATH=/path/to/chrome npm run render:motion`.

## Gotchas that will bite

- **Missing holds.** `MorphPill` springs continuously from each step to the next,
  so a shape starts drifting toward its next state the instant the previous one
  lands. If a shape should stay put between beats you must add a duplicate step
  at the moment the hold ends. Without holds every beat blurs into the next and
  none of them read.
- **Opacity gates run backwards.** `springKeyframes` returns the *first*
  keyframe's value for any frame before it. So `[{at: 3, value: 1}, {at: 5,
  value: 0}]` is fully visible from frame 0, not hidden until 3s. Let each
  `WordReveal` own its own entry, and use wrapper opacity only to take things
  away.
- **Text escaping its container.** `WordReveal` units travel in from outside
  their box. Position text against the container's state *at the time the text
  appears*, not its final state.
- **Don't add a webfont.** `theme.ts` uses a system stack on purpose so renders
  are identical offline and in CI.

## Counters and countdowns

For numeric overlays — countdowns, fast-counting numbers, percentages — don't
animate them and don't ask a model to write the file. Generate it:

```bash
node scripts/make-srt.mjs --from 10 --to 1 --out out/countdown.srt
node scripts/make-srt.mjs --from 1 --to 1000 --interval 0.05 --out out/counting.srt
node scripts/make-srt.mjs --from 0 --to 100 --step 5 --suffix "%" --out out/pct.srt
```

The output is fully determined by the inputs, so it should be computed, not
sampled — it's instant and correct at any length. Import the `.srt` into CapCut
via **Text → Local captions**, or drag it onto the timeline; style one cue with
"apply to all". `--interval` sets the on-screen time per number directly, which
avoids the usual workaround of compounding the clip and stacking speed
multipliers to escape the one-second-per-cue default.
