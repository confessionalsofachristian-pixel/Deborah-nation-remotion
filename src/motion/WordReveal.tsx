import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { APPLE_SPRING, MotionConfig, drive } from './springs';
import { MOTION_THEME } from './theme';

export type RevealUnit = 'words' | 'characters';
export type RevealFrom = 'top' | 'bottom' | 'left' | 'right';

const axisFor = (from: RevealFrom, distance: number) => {
  switch (from) {
    case 'top':
      return { x: 0, y: -distance };
    case 'bottom':
      return { x: 0, y: distance };
    case 'left':
      return { x: -distance, y: 0 };
    case 'right':
      return { x: distance, y: 0 };
  }
};

/**
 * The code equivalent of an AE Text Animator with a Position offset, an Opacity
 * property and an Expression Selector.
 *
 * In AE you add Animate → Position, set Y to -100, add Opacity → 0%, then paste
 * an expression into the selector's Amount and switch "Based On" between
 * Characters and Words. Here that whole stack is four props.
 *
 * Rule of thumb from the source tutorial: headlines read better `based on
 * words`, numbers and prices read better `based on characters`.
 */
export const WordReveal: React.FC<{
  text: string;
  startInSeconds?: number;
  unit?: RevealUnit;
  from?: RevealFrom;
  /** Pixels the unit travels before settling. AE's Position offset. */
  distance?: number;
  /** Seconds between consecutive units. This is the selector's ramp. */
  stagger?: number;
  fontSize?: number;
  fontWeight?: number;
  color?: string;
  letterSpacing?: number;
  config?: MotionConfig;
}> = ({
  text,
  startInSeconds = 0,
  unit = 'words',
  from = 'top',
  distance = 100,
  stagger = 0.06,
  fontSize = 96,
  fontWeight = 600,
  color = MOTION_THEME.colors.ink,
  letterSpacing = -2,
  config = APPLE_SPRING.bounce,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pieces = unit === 'words' ? text.split(' ') : Array.from(text);

  return (
    <span
      style={{
        display: 'inline-flex',
        fontFamily: MOTION_THEME.fontFamily,
        fontSize,
        fontWeight,
        color,
        letterSpacing,
        lineHeight: 1.05,
        // Units travel in from outside their box; don't let that leak.
        overflow: 'hidden',
        padding: '0.12em 0',
      }}
    >
      {pieces.map((piece, i) => {
        const progress = drive({
          frame,
          fps,
          delayInSeconds: startInSeconds + i * stagger,
          config,
        });

        const offset = axisFor(from, distance);

        return (
          <span
            key={`${piece}-${i}`}
            style={{
              display: 'inline-block',
              whiteSpace: 'pre',
              opacity: Math.max(0, Math.min(1, progress)),
              transform: `translate(${offset.x * (1 - progress)}px, ${
                offset.y * (1 - progress)
              }px)`,
            }}
          >
            {piece}
            {unit === 'words' && i < pieces.length - 1 ? ' ' : ''}
          </span>
        );
      })}
    </span>
  );
};
