import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AppleStage } from '../motion/AppleStage';
import { MorphPill, MorphStep } from '../motion/MorphPill';
import { WordReveal } from '../motion/WordReveal';
import { PressScale } from '../motion/PressScale';
import { APPLE_SPRING, drive, springKeyframes } from '../motion/springs';
import { BrandId, BrandProvider, useBrand } from '../brand';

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

const buildCardSteps = (c: ReturnType<typeof useBrand>): MorphStep[] => [
  { at: BEATS.appear, x: CENTER.x, y: CENTER.y, width: 0, height: 0, radius: c.radius.pill },
  { at: BEATS.settled, x: CENTER.x, y: CENTER.y, width: 240, height: 240, radius: c.radius.pill },
  // Constrain-proportions off: only the X axis grows, so the button reads as
  // physically shoving the card open.
  { at: BEATS.widen, x: CENTER.x, y: CENTER.y, width: 1020, height: 240, radius: c.radius.pill },
  { at: BEATS.holdA, x: CENTER.x, y: CENTER.y, width: 1020, height: 240, radius: c.radius.pill },
  {
    at: BEATS.expand,
    x: CENTER.x,
    y: 500,
    width: 1020,
    height: 560,
    radius: c.radius.card,
    bend: -50,
    config: APPLE_SPRING.glide,
  },
  { at: BEATS.holdB, x: CENTER.x, y: 500, width: 1020, height: 560, radius: c.radius.card },
  { at: BEATS.collapse, x: CENTER.x, y: CENTER.y, width: 520, height: 150, radius: c.radius.pill },
];

const buildButtonSteps = (c: ReturnType<typeof useBrand>): MorphStep[] => [
  { at: BEATS.appear, x: CENTER.x, y: CENTER.y, width: 0, height: 0, color: c.colors.buttonFill },
  { at: BEATS.settled, x: CENTER.x, y: CENTER.y, width: 168, height: 168, color: c.colors.buttonFill },
  { at: BEATS.widen, x: 1330, y: CENTER.y, width: 168, height: 168, color: c.colors.buttonFill },
  { at: BEATS.holdA, x: 1330, y: CENTER.y, width: 168, height: 168, color: c.colors.buttonFill },
  {
    at: BEATS.expand,
    x: CENTER.x,
    y: 690,
    width: 620,
    height: 132,
    color: c.colors.buttonFill,
    bend: 70,
    config: APPLE_SPRING.glide,
  },
  { at: BEATS.holdB, x: CENTER.x, y: 690, width: 620, height: 132, color: c.colors.buttonFill },
  { at: BEATS.collapse, x: CENTER.x, y: CENTER.y, width: 520, height: 150, color: c.colors.buttonFill },
];

/** A chevron, drawn rather than imported, so the demo has no asset dependency. */
const Arrow: React.FC<{ opacity: number; scale: number; stroke: string }> = ({
  opacity,
  scale,
  stroke,
}) => (
  <svg
    width={54}
    height={54}
    viewBox="0 0 54 54"
    style={{ opacity, transform: `scale(${scale})` }}
  >
    <path
      d="M20 13 L34 27 L20 41"
      fill="none"
      stroke={stroke}
      strokeWidth={6}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const AppleMotionDemoInner: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const brand = useBrand();
  const cardSteps = buildCardSteps(brand);
  const buttonSteps = buildButtonSteps(brand);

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
          role="body"
        />
      </AbsoluteFill>

      {/* The button, with the press that triggers the final morph. */}
      <PressScale pressAt={BEATS.press}>
        <MorphPill steps={buttonSteps}>
          <Arrow
            opacity={arrowOpacity}
            scale={arrowScale}
            stroke={brand.colors.buttonInk}
          />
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
          color={brand.colors.buttonInk}
        />
      </AbsoluteFill>

      {/* Outro label rising from below inside the collapsed pill. */}
      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'center',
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
          color={brand.colors.buttonInk}
        />
      </AbsoluteFill>
    </AppleStage>
  );
};

export type AppleMotionDemoProps = { brand: BrandId };

export const AppleMotionDemo: React.FC<AppleMotionDemoProps> = ({ brand }) => (
  <BrandProvider brand={brand}>
    <AppleMotionDemoInner />
  </BrandProvider>
);

export const appleMotionDemoDefaults: AppleMotionDemoProps = { brand: 'neutral' };
