import { Config } from '@remotion/cli/config';

// Only genuinely global settings live here.
//
// Codec, pixel format, CRF and image format are deliberately NOT set globally.
// They are properties of a particular output, not of the project: an opaque
// H.264 deliverable and a transparent ProRes 4444 overlay need different and
// mutually incompatible values. Setting them here leaks them into every render
// — `--crf` is rejected outright by the prores codec, and a global
// `yuv420p` / `jpeg` silently strips the alpha channel from overlay renders,
// which you only notice once the graphic is sitting on a black box above your
// footage.
//
// Per-output settings are passed by the render scripts instead. See
// `scripts/render-capcut.mjs` and the `render:*` scripts in package.json.
Config.setOverwriteOutput(true);
Config.setConcurrency(2);

// Remotion normally downloads its own Chrome Headless Shell on first render.
// On CI runners, offline machines or locked-down sandboxes that download is
// blocked, so allow pointing at an already-installed Chromium instead:
//   CHROME_PATH=/path/to/chrome npm run render:motion
const browserExecutable = process.env.CHROME_PATH;
if (browserExecutable) {
  Config.setBrowserExecutable(browserExecutable);
}
