import { spring } from 'remotion';

/**
 * Motion character presets.
 *
 * These are the code equivalent of the "bounce expression" an After Effects
 * tutorial tells you to paste onto Size / Position / Scale. Instead of one
 * pasted expression, the character lives here and every component borrows it —
 * which is the whole reason this is worth doing in code.
 */
export type MotionConfig = {
  damping: number;
  mass: number;
  stiffness: number;
  overshootClamping?: boolean;
};

export const APPLE_SPRING = {
  /** Slight overshoot, then settles. The default for anything that "pops". */
  bounce: { damping: 14, mass: 0.8, stiffness: 140 },
  /** Heavier and calmer. For large layout moves that shouldn't feel springy. */
  glide: { damping: 26, mass: 1, stiffness: 90 },
  /** No overshoot at all — the equivalent of hitting F9 (Easy Ease). */
  ease: { damping: 200, mass: 1, stiffness: 100, overshootClamping: true },
} satisfies Record<string, MotionConfig>;

/**
 * A single spring value.
 *
 * `delayInSeconds` is the direct equivalent of the AE trick of appending
 * `.valueAtTime(time - 0.1)` to an expression so a child element lags behind
 * its parent. Offsetting elements instead of moving them simultaneously is the
 * single highest-leverage habit in this style.
 */
export const drive = ({
  frame,
  fps,
  from = 0,
  to = 1,
  delayInSeconds = 0,
  config = APPLE_SPRING.bounce,
  durationInFrames,
}: {
  frame: number;
  fps: number;
  from?: number;
  to?: number;
  delayInSeconds?: number;
  config?: MotionConfig;
  durationInFrames?: number;
}) =>
  spring({
    frame: frame - Math.round(delayInSeconds * fps),
    fps,
    from,
    to,
    config,
    durationInFrames,
  });

export type Keyframe = {
  /** Time in seconds, matching how you'd read a timeline. */
  at: number;
  value: number;
};

/**
 * Spring between a list of keyframes.
 *
 * Each pair of adjacent keyframes becomes one spring that is stretched to land
 * exactly on the next keyframe's time — so the timeline reads the way an AE
 * timeline does, while the easing stays physical rather than linear.
 *
 * Keyframes must be sorted by `at`.
 */
export const springKeyframes = ({
  frame,
  fps,
  keyframes,
  config = APPLE_SPRING.bounce,
}: {
  frame: number;
  fps: number;
  keyframes: Keyframe[];
  config?: MotionConfig;
}): number => {
  if (keyframes.length === 0) {
    throw new Error('springKeyframes needs at least one keyframe');
  }

  const first = keyframes[0];
  if (frame <= first.at * fps) {
    return first.value;
  }

  let index = 0;
  for (let i = 0; i < keyframes.length - 1; i++) {
    if (frame >= keyframes[i].at * fps) {
      index = i;
    }
  }

  const from = keyframes[index];
  const to = keyframes[index + 1];
  if (!to) {
    return from.value;
  }

  return spring({
    frame: frame - from.at * fps,
    fps,
    from: from.value,
    to: to.value,
    config,
    durationInFrames: Math.max(1, Math.round((to.at - from.at) * fps)),
  });
};
