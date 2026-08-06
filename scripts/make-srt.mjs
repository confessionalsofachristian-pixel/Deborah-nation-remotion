#!/usr/bin/env node
/**
 * Generate a numeric SRT file — countdowns and counters — for import into
 * CapCut, Premiere, Resolve or anything else that reads subtitles.
 *
 * Why a script and not a prompt: asking a model to "create an SRT file of
 * counting numbers from 1 to 1000" costs tokens, takes a while, and can drift
 * on long sequences. The output is fully determined by the inputs, so it should
 * be generated, not sampled. This runs instantly and is correct at any length.
 *
 * It also fixes the timing problem directly. Subtitle-based counters default to
 * one second per number, which is far too slow, and the usual workaround is to
 * compound the clip in the editor and stack speed multipliers. Here you just
 * set --interval.
 *
 * Usage:
 *   node scripts/make-srt.mjs --from 10 --to 1 --out out/countdown.srt
 *   node scripts/make-srt.mjs --from 1 --to 1000 --interval 0.05 --out out/counting.srt
 *   node scripts/make-srt.mjs --from 0 --to 100 --step 5 --pad 3 --suffix "%"
 *
 * Options:
 *   --from      First number (default 10)
 *   --to        Last number, inclusive. May be lower than --from to count down.
 *   --interval  Seconds each number is on screen (default 1)
 *   --step      Increment between numbers (default 1)
 *   --pad       Zero-pad to this width, e.g. --pad 3 gives 007
 *   --prefix    Text before each number
 *   --suffix    Text after each number
 *   --start     Seconds of offset before the first cue (default 0)
 *   --out       Output path. Omit to print to stdout.
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const parseArgs = (argv) => {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (!token.startsWith('--')) continue;
    const key = token.slice(2);
    const next = argv[i + 1];
    if (next === undefined || next.startsWith('--')) {
      args[key] = true;
    } else {
      args[key] = next;
      i++;
    }
  }
  return args;
};

const num = (value, fallback) => {
  if (value === undefined) return fallback;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    throw new Error(`Expected a number, got "${value}"`);
  }
  return parsed;
};

/** SRT timestamps are HH:MM:SS,mmm — comma, not period. */
const timestamp = (seconds) => {
  const ms = Math.round(seconds * 1000);
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  const s = Math.floor((ms % 60_000) / 1000);
  const millis = ms % 1000;
  const pad = (n, width = 2) => String(n).padStart(width, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)},${pad(millis, 3)}`;
};

export const buildSrt = ({
  from = 10,
  to = 1,
  interval = 1,
  step = 1,
  pad = 0,
  prefix = '',
  suffix = '',
  start = 0,
} = {}) => {
  if (interval <= 0) throw new Error('--interval must be greater than 0');
  if (step <= 0) throw new Error('--step must be greater than 0');

  const descending = to < from;
  const numbers = [];
  for (
    let value = from;
    descending ? value >= to : value <= to;
    value += descending ? -step : step
  ) {
    numbers.push(value);
  }

  return (
    numbers
      .map((value, i) => {
        const begin = start + i * interval;
        const end = begin + interval;
        const label = pad
          ? String(Math.abs(value)).padStart(pad, '0')
          : String(value);
        const sign = value < 0 ? '-' : '';
        return `${i + 1}\n${timestamp(begin)} --> ${timestamp(
          end
        )}\n${prefix}${sign}${label}${suffix}\n`;
      })
      .join('\n') + '\n'
  );
};

const isMain =
  process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop());

if (isMain) {
  try {
    const args = parseArgs(process.argv.slice(2));

    const srt = buildSrt({
      from: num(args.from, 10),
      to: num(args.to, 1),
      interval: num(args.interval, 1),
      step: num(args.step, 1),
      pad: num(args.pad, 0),
      prefix: typeof args.prefix === 'string' ? args.prefix : '',
      suffix: typeof args.suffix === 'string' ? args.suffix : '',
      start: num(args.start, 0),
    });

    if (typeof args.out === 'string') {
      mkdirSync(dirname(args.out), { recursive: true });
      writeFileSync(args.out, srt, 'utf8');
      const cues = srt.trim().split('\n\n').length;
      console.log(`Wrote ${cues} cues to ${args.out}`);
    } else {
      process.stdout.write(srt);
    }
  } catch (error) {
    console.error(`make-srt: ${error.message}`);
    process.exit(1);
  }
}
