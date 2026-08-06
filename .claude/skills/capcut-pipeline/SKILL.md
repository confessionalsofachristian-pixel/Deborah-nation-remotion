---
name: capcut-pipeline
description: Produce motion graphics and numeric overlays in this repo and export them in a format that drops straight onto a CapCut (or Premiere/Resolve) timeline, including transparent alpha-channel overlays. Use when asked to make a graphic for CapCut, export an overlay, build a lower third or title card for footage, render a transparent video, or get a Remotion composition into an editor.
---

# Getting graphics out of here and into CapCut

The editing stays in CapCut. This repo produces the assets CapCut is bad at
making: precise, repeatable, branded motion graphics. The handoff is a file.

## Pick the right kind of asset first

This is the decision that matters most, and the obvious choice is usually the
wrong one.

**Prefer a transparent overlay over a full-frame graphic.** A full-frame MP4
forces a cut — you leave the shot to show the graphic. An overlay with an alpha
channel sits on a track above the footage, so the graphic and the shot coexist.
Lower thirds, callouts, stats, captions and logos should almost always be
overlays. Reserve full-frame for title cards and section breaks, where leaving
the footage is the point.

## Formats

| Format | Use for | Alpha | Notes |
|---|---|---|---|
| `mp4` | Full-frame graphics, title cards | No | H.264. Universal. |
| `alpha-mov` | Overlays | **Yes — verified** | ProRes 4444. ~4 MB/s, so a 5s overlay is ~20 MB. The reliable path. |
| `alpha-webm` | Overlays, when it works | Depends on build | VP8. Far smaller, but on Remotion 4.0.506's bundled encoder it silently came out opaque. The script checks and fails loudly. |

Render:

```bash
node scripts/render-capcut.mjs LowerThird --format alpha-mov
node scripts/render-capcut.mjs AppleMotionDemo --format mp4
node scripts/render-capcut.mjs LowerThirdVertical --format alpha-mov \
  --props '{"name":"Barak","role":"Commander of Israel"}'
```

The script asserts the alpha channel actually survived by probing the output. Do
not bypass that check — a transparent render that silently comes out opaque
looks fine until it is on the timeline above a shot, and by then you have
re-rendered and re-imported for nothing.

## Building the asset

Compositions are React. Use the primitives in `src/motion/` — see the
`tcp-ytc-edit-style` skill for the motion technique and its rules. For an
overlay:

1. Wrap in `<AppleStage transparent rig={false}>`. `transparent` paints no
   background; `rig={false}` drops the global rotation, which is a full-frame
   flourish and reads as a wobble when composited over a locked-off shot.
2. Derive positions from `useVideoConfig()` width/height rather than hardcoding
   1920×1080 numbers, so the same overlay serves horizontal and vertical
   delivery. `LowerThird.tsx` does this — copy its approach.
3. Register it in `src/Root.tsx` with `defaultProps`, so content can be passed
   per render with `--props` instead of editing code for every speaker.
4. Keep the composition duration tight. You are rendering an asset, not a
   sequence — the editor controls when it appears.

`src/compositions/LowerThird.tsx` is the worked example: parameterised, alpha,
resolution-aware.

## Importing into CapCut

- **Overlays (alpha):** drag onto a track **above** your footage. Dropping it on
  the main track replaces the shot rather than overlaying it. If you see a black
  box, the file has no alpha — re-render with `alpha-mov`.
- **Full-frame MP4:** drag onto the main track like any clip.
- **Numeric SRTs:** `Text → Local captions → import`, or drag the `.srt` onto the
  timeline. Style one cue, then "apply to all".

Renders include a silent audio track. Harmless, but detach and delete it if
CapCut's audio waveform view gets cluttered.

## Numbers: don't animate them, generate them

For countdowns, counters and percentages use `scripts/make-srt.mjs` rather than
building a composition — it's covered in the `tcp-ytc-edit-style` skill.
`--interval` sets seconds per number directly, which avoids compounding the clip
and stacking speed multipliers in the editor to escape the one-second-per-cue
default.

## Gotchas

- **Global render settings break multi-format output.** `remotion.config.ts`
  deliberately does not set codec, pixel format, CRF or image format. Those are
  properties of a particular output, not the project: `--crf` is rejected
  outright by ProRes, and a global `yuv420p`/`jpeg` silently strips alpha from
  every overlay render. If you add a global there, alpha exports will break and
  the failure will be invisible. Put per-output flags in the render script.
- **A transparent still is not proof of a transparent video.** Check the still
  renders as `rgba` to confirm the *composition* is right, then check the encoded
  file's pixel format is `yuva*` to confirm the *encode* is right. They fail
  independently, and the second one is the one that bites.
- **ProRes files are large.** Fine for a handful of overlays; don't batch-render
  a hundred without checking disk.
- **Chrome download blocked?** `CHROME_PATH=/path/to/chrome node scripts/...`
