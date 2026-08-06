#!/usr/bin/env node
/**
 * Render a composition in a format you can drop straight onto a CapCut
 * timeline.
 *
 * The point of this script is the flag combinations. Alpha-channel rendering
 * needs three settings changed together — codec, image format and pixel format
 * — and getting any one of them wrong silently produces a video with a black
 * background instead of a transparent one, which you don't discover until it is
 * already sitting on top of your footage. Encoding those combinations once,
 * here, is the whole value.
 *
 * Usage:
 *   node scripts/render-capcut.mjs LowerThird --format alpha-webm
 *   node scripts/render-capcut.mjs AppleMotionDemo --format mp4
 *   node scripts/render-capcut.mjs LowerThirdVertical --format alpha-mov --props '{"name":"Barak"}'
 *
 * Formats:
 *   mp4         H.264, opaque. Universal. Use for full-frame graphics.
 *   alpha-webm  VP9 + alpha. Transparent overlays, CapCut desktop.
 *   alpha-mov   ProRes 4444 + alpha. Larger, widest editor support.
 *
 * Options:
 *   --format  One of the above (default: mp4)
 *   --props   JSON passed to the composition as input props
 *   --out     Output path (default: out/capcut/<Composition>.<ext>)
 *
 * If Remotion cannot download its own Chrome (CI, offline, restricted egress),
 * set CHROME_PATH to an existing browser first.
 */

import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const FORMATS = {
  mp4: {
    extension: 'mp4',
    args: [
      '--codec=h264',
      '--image-format=jpeg',
      '--pixel-format=yuv420p',
      '--crf=16',
    ],
    note: 'Opaque H.264.',
  },
  'alpha-mov': {
    extension: 'mov',
    alpha: true,
    args: [
      '--codec=prores',
      '--prores-profile=4444',
      '--image-format=png',
      '--pixel-format=yuva444p10le',
    ],
    note: 'Transparent ProRes 4444. The reliable alpha path. Large files (~4 MB/s).',
  },
  'alpha-webm': {
    extension: 'webm',
    alpha: true,
    args: ['--codec=vp8', '--image-format=png', '--pixel-format=yuva420p'],
    note:
      'Transparent VP8. Much smaller, but alpha support depends on the bundled\n' +
      'encoder build and is verified after rendering — on Remotion 4.0.506 it\n' +
      'came out opaque, so expect to fall back to alpha-mov.',
  },
};

const parseArgs = (argv) => {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith('--')) {
        flags[key] = true;
      } else {
        flags[key] = next;
        i++;
      }
    } else {
      positional.push(token);
    }
  }
  return { positional, flags };
};

const { positional, flags } = parseArgs(process.argv.slice(2));
const composition = positional[0];

if (!composition) {
  console.error(
    'Usage: node scripts/render-capcut.mjs <CompositionId> [--format mp4|alpha-webm|alpha-mov]'
  );
  process.exit(1);
}

const formatName = typeof flags.format === 'string' ? flags.format : 'mp4';
const format = FORMATS[formatName];

if (!format) {
  console.error(
    `Unknown --format "${formatName}". Expected one of: ${Object.keys(
      FORMATS
    ).join(', ')}`
  );
  process.exit(1);
}

const out =
  typeof flags.out === 'string'
    ? flags.out
    : `out/capcut/${composition}.${format.extension}`;

mkdirSync(dirname(out), { recursive: true });

const args = [
  'remotion',
  'render',
  'src/index.ts',
  composition,
  out,
  ...format.args,
];

if (typeof flags.props === 'string') {
  args.push(`--props=${flags.props}`);
}

console.log(`Rendering ${composition} as ${formatName} → ${out}`);
console.log(format.note);

const result = spawnSync('npx', args, { stdio: 'inherit' });

if (result.status !== 0) {
  process.exit(result.status ?? 1);
}

if (!format.alpha) {
  process.exit(0);
}

// Verify the alpha channel actually survived, rather than trusting the flags.
//
// This is the failure this script exists to prevent. A transparent render that
// silently comes out opaque looks completely fine until it is on the timeline
// above a shot, and by then you have re-rendered, re-imported and lost time.
// Whether a given encoder build supports alpha varies, so assert it.
const probe = spawnSync('npx', ['remotion', 'ffprobe', out], {
  encoding: 'utf8',
});
const probeOutput = `${probe.stdout ?? ''}${probe.stderr ?? ''}`;
const pixelFormat = probeOutput.match(/\b(yuva?[0-9a-z]*)\(/)?.[1] ?? 'unknown';
const hasAlpha = pixelFormat.startsWith('yuva');

if (hasAlpha) {
  console.log(
    `\n✅ Alpha channel confirmed (${pixelFormat}).\n` +
      'Put this on a track ABOVE your footage in CapCut — dropping it onto the\n' +
      'main track replaces the shot instead of overlaying it.'
  );
  process.exit(0);
}

console.error(
  `\n❌ NO ALPHA CHANNEL. Encoded as "${pixelFormat}", expected a yuva* format.\n` +
    'The graphic will appear on an opaque black box over your footage.\n\n' +
    'This encoder build does not support alpha for this codec. Re-render with:\n' +
    `  node scripts/render-capcut.mjs ${composition} --format alpha-mov\n` +
    'ProRes 4444 is the reliable path; the file is much larger but it works.'
);
process.exit(1);
