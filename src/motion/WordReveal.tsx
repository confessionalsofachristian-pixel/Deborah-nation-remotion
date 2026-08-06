import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { APPLE_SPRING, MotionConfig, drive } from './springs';
import { useBrand } from '../brand';

export type RevealUnit = 'words' | 'characters';
export type RevealFrom = 'top' | 'bottom' | 'left' | 'right';
/** Which of the brand's three type roles this text belongs to. */
export type TypeRole = 'display' | 'body' | 'label';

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
 *
 * Typeface, weight, tracking, colour and case all come from the active brand's
 * `role`. Set the role and the brand decides — an editorial brand renders a
 * `display` line as a serif and a `label` as tracked uppercase sans, while a
 * consumer brand may use one sans for everything.
 */
export const WordReveal: React.FC<{
  text: string;
  startInSeconds?: number;
  unit?: RevealUnit;
  from?: RevealFrom;
  /** Which brand type role to use. Drives font, weight, tracking and case. */
  role?: TypeRole;
  /** Pixels the unit travels before settling. AE's Position offset. */
  distance?: number;
  /** Seconds between consecutive units. This is the selector's ramp. */
  stagger?: number;
  fontSize?: number;
  /** Overrides the brand's weight for this role. */
  fontWeight?: number;
  /** Overrides the brand's ink colour. */
  color?: string;
  /** Overrides the brand's tracking, in em. */
  letterSpacing?: number;
  config?: MotionConfig;
}> = ({
  text,
  startInSeconds = 0,
  unit = 'words',
  from = 'top',
  role = 'display',
  distance = 100,
  stagger = 0.06,
  fontSize = 96,
  fontWeight,
  color,
  letterSpacing,
  config = APPLE_SPRING.bounce,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const brand = useBrand();

  const isLabel = role === 'label';
  const rendered =
    isLabel && brand.type.labelUppercase ? text.toUpperCase() : text;

  const resolvedWeight =
    fontWeight ??
    (role === 'display' ? brand.type.displayWeight : brand.type.bodyWeight);

  const resolvedTracking =
    letterSpacing ??
    (isLabel ? brand.type.labelTracking : brand.type.displayTracking);

  const resolvedColor =
    color ?? (role === 'body' ? brand.colors.inkMuted : brand.colors.ink);

  const pieces =
    unit === 'words' ? rendered.split(' ') : Array.from(rendered);

  return (
    <span
      style={{
        display: 'inline-flex',
        fontFamily: brand.fonts[role],
        fontSize,
        fontWeight: resolvedWeight,
        color: resolvedColor,
        letterSpacing: `${resolvedTracking}em`,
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
