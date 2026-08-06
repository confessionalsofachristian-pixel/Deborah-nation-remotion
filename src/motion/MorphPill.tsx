import React from 'react';
import {
  interpolateColors,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { APPLE_SPRING, MotionConfig } from './springs';
import { curvedPoint } from './curve';
import { useBrand } from '../brand';

/**
 * One state of the morphing surface. Read a list of these like a timeline: the
 * shape springs from each step to the next.
 *
 * Width and height are independent on purpose — that is the code equivalent of
 * unchecking "Constrain Proportions" so a shape can stretch on one axis only,
 * which is what makes a button look like it is physically shoving a card wider.
 */
export type MorphStep = {
  /** Seconds. */
  at: number;
  /** Centre position in composition pixels. */
  x: number;
  y: number;
  width: number;
  height: number;
  color?: string;
  radius?: number;
  /**
   * Perpendicular arc, in pixels, for the travel *into* this step. Replaces
   * dragging the motion path with the pen tool. Keep it small.
   */
  bend?: number;
  /** Override the motion character for the travel into this step. */
  config?: MotionConfig;
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * A rounded rectangle that morphs through a list of steps.
 *
 * Everything in this style is one shape becoming another, so this single
 * component covers the circle, the button and the card — they are the same
 * object at different sizes and radii.
 */
export const MorphPill: React.FC<{
  steps: MorphStep[];
  config?: MotionConfig;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ steps, config = APPLE_SPRING.bounce, children, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const brand = useBrand();

  if (steps.length === 0) {
    throw new Error('MorphPill needs at least one step');
  }

  let index = 0;
  for (let i = 0; i < steps.length - 1; i++) {
    if (frame >= steps[i].at * fps) {
      index = i;
    }
  }

  const from = steps[index];
  const to = steps[index + 1] ?? from;

  const beforeStart = frame <= steps[0].at * fps;
  const durationInFrames = Math.max(1, Math.round((to.at - from.at) * fps));

  const t =
    beforeStart || to === from
      ? 0
      : spring({
          frame: frame - from.at * fps,
          fps,
          from: 0,
          to: 1,
          config: to.config ?? config,
          durationInFrames,
        });

  const point = curvedPoint(
    { x: from.x, y: from.y },
    { x: to.x, y: to.y },
    to.bend ?? 0,
    t
  );

  const width = lerp(from.width, to.width, t);
  const height = lerp(from.height, to.height, t);
  const radius = lerp(
    from.radius ?? brand.radius.pill,
    to.radius ?? brand.radius.pill,
    t
  );

  const fromColor = from.color ?? brand.colors.surface;
  const toColor = to.color ?? fromColor;
  const color =
    fromColor === toColor
      ? fromColor
      : interpolateColors(Math.max(0, Math.min(1, t)), [0, 1], [
          fromColor,
          toColor,
        ]);

  return (
    <div
      style={{
        position: 'absolute',
        left: point.x - width / 2,
        top: point.y - height / 2,
        width,
        height,
        borderRadius: radius,
        backgroundColor: color,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        ...style,
      }}
    >
      {children}
    </div>
  );
};
