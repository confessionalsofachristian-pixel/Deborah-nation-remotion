import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AppleStage } from '../motion/AppleStage';
import { MorphPill, MorphStep } from '../motion/MorphPill';
import { WordReveal } from '../motion/WordReveal';
import { PressScale } from '../motion/PressScale';
import { APPLE_SPRING, drive, springKeyframes } from '../motion/springs';
import { MOTION_THEME } from '../motion/theme';

const CENTER = { x: 960, y: 540 };

/**
 * The whole piece as a timeline, in seconds. Everything below reads off this,
 * so retiming the sequence means editing one object rather than hunting through
 * components.
 *
 * `holdA` / `holdB` are not beats you see — they are the moment a shape stops
 * before its next move. Without them every shape drifts continuously toward its
 * next state and the individual beats stop reading. In After Effects you get
 * holds for free by leaving a gap between keyframes; here they have to be
 * written down.
 */
const BEATS = {
  appear: 0.2,
  settled: 0.8,
  widen: 1.7,
  holdA: 3.0,
  expand: 3.5,
  headline: 3.7,
  price: 4.2,
  holdB: 5.9,
  press: 6.1,
  collapse: 6.4,
  outro: 6.9,
} as const;

const { colors, radius, fontFamily } = MOTION_THEME;

const cardSteps: MorphStep[] = [
  { at: BEATS.appear, x: CENTER.x, y: CENTER.y, width: 0, height: 0, radius: radius.pill },
  { at: BEATS.settled, x: CENTER.x, y: CENTER.y, width: 240, height: 240, radius: radius.pill },
  // Constrain-proportions off: only the X axis grows, so the button reads as
  // physically shoving the card open.
  { at: BEATS.widen, x: CENTER.x, y: CENTER.y, width: 1020, height: 240, radius: radius.pill },
  { at: BEATS.holdA, x: CENTER.x, y: CENTER.y, width: 1020, height: 240, radius: radius.pill },
  {
    at: BEATS.expand,
    x: CENTER.x,
    y: 500,
    width: 1020,
    height: 560,
    radius: radius.card,
    bend: -50,
    config: APPLE_SPRING.glide,
  },
  { at: BEATS.holdB, x: CENTER.x, y: 500, width: 1020, height: 560, radius: radius.card },
  { at: BEATS.collapse, x: CENTER.x, y: CENTER.y, width: 520, height: 150, radius: radius.pill },
];

const buttonSteps: MorphStep[] = [
  { at: BEATS.appear, x: CENTER.x, y: CENTER.y, width: 0, height: 0, color: colors.accent },
  { at: BEATS.settled, x: CENTER.x, y: CENTER.y, width: 168, height: 168, color: colors.accent },
  { at: BEATS.widen, x: 1330, y: CENTER.y, width: 168, height: 168, color: colors.accent },
  { at: BEATS.holdA, x: 1330, y: CENTER.y, width: 168, height: 168, color: colors.accent },
  {
    at: BEATS.expand,
    x: CENTER.x,
    y: 690,
    width: 620,
    height: 132,
    color: colors.accent,
    bend: 70,
    config: APPLE_SPRING.glide,
  },
  { at: BEATS.holdB, x: CENTER.x, y: 690, width: 620, height: 132, color: colors.accent },
  { at: BEATS.collapse, x: CENTER.x, y: CENTER.y, width: 520, height: 150, color: colors.accent },
];

/** A chevron, drawn rather than imported, so the demo has no asset dependency. */
const Arrow: React.FC<{ opacity: number; scale: number }> = ({ opacity, scale }) => (
  <svg
    width={54}
    height={54}
    viewBox="0 0 54 54"
    style={{ opacity, transform: `scale(${scale})` }}
  >
    <path
      d="M20 13 L34 27 L20 41"
      fill="none"
      stroke={colors.onAccent}
      strokeWidth={6}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const AppleMotionDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // The arrow lags the button by 0.1s — the `.valueAtTime(time - 0.1)` habit.
  const arrowScale = drive({ frame, fps, delayInSeconds: BEATS.appear + 0.1 });

  // It hides once the button is about to carry a text label instead.
  const arrowOpacity = springKeyframes({
    frame,
    fps,
    keyframes: [
      { at: BEATS.holdA, value: 1 },
      { at: BEATS.expand, value: 0 },
    ],
    config: APPLE_SPRING.ease,
  });

  // Entry of each text is owned by its own WordReveal. This only takes them all
  // away at the collapse, so it holds at 1 for everything before that.
  const contentOpacity = springKeyframes({
    frame,
    fps,
    keyframes: [
      { at: BEATS.collapse - 0.25, value: 1 },
      { at: BEATS.collapse + 0.2, value: 0 },
    ],
    config: APPLE_SPRING.ease,
  });

  const cardOpacity = springKeyframes({
    frame,
    fps,
    keyframes: [
      { at: BEATS.collapse - 0.1, value: 1 },
      { at: BEATS.collapse + 0.25, value: 0 },
    ],
    config: APPLE_SPRING.ease,
  });

  return (
    <AppleStage>
      <MorphPill steps={cardSteps} style={{ opacity: cardOpacity }} />

      {/* Headline sits inside the opened card. */}
      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'flex-start',
          paddingTop: 292,
          opacity: contentOpacity,
        }}
      >
        <WordReveal
          text="iPhone 17 Pro"
          startInSeconds={BEATS.headline}
          unit="words"
          from="top"
          fontSize={104}
        />
      </AbsoluteFill>

      {/* Price: characters, from the right — numbers read better per-character. */}
      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'flex-start',
          paddingTop: 440,
          opacity: contentOpacity,
        }}
      >
        <WordReveal
          text="$1099"
          startInSeconds={BEATS.price}
          unit="characters"
          from="right"
          distance={60}
          stagger={0.04}
          fontSize={56}
          fontWeight={400}
          color={colors.inkMuted}
        />
      </AbsoluteFill>

      {/* The button, with the press that triggers the final morph. */}
      <PressScale pressAt={BEATS.press}>
        <MorphPill steps={buttonSteps}>
          <Arrow opacity={arrowOpacity} scale={arrowScale} />
        </MorphPill>
      </PressScale>

      {/* Label riding the button, once it is wide enough to hold text. */}
      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'flex-start',
          paddingTop: 660,
          opacity: contentOpacity,
          pointerEvents: 'none',
        }}
      >
        <WordReveal
          text="Pay"
          startInSeconds={BEATS.expand + 0.25}
          unit="words"
          from="top"
          distance={60}
          fontSize={48}
          color={colors.onAccent}
        />
      </AbsoluteFill>

      {/* Outro label rising from below inside the collapsed pill. */}
      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily,
          pointerEvents: 'none',
        }}
      >
        <WordReveal
          text="Track order"
          startInSeconds={BEATS.outro}
          unit="words"
          from="bottom"
          distance={70}
          fontSize={52}
          color={colors.onAccent}
        />
      </AbsoluteFill>
    </AppleStage>
  );
};
