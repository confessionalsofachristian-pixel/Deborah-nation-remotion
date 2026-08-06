import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AppleStage } from '../motion/AppleStage';
import { MorphPill, MorphStep } from '../motion/MorphPill';
import { WordReveal } from '../motion/WordReveal';
import { APPLE_SPRING, springKeyframes } from '../motion/springs';
import { BrandId, BrandProvider, resolveBrand, useBrand } from '../brand';

export type LowerThirdProps = {
  name: string;
  role: string;
  /** Seconds. When the bar appears. */
  enterAt: number;
  /** Seconds. When it starts leaving. */
  exitAt: number;
  /** Which brand's design system to render in. */
  brand: BrandId;
};

/**
 * Speaker identification, rendered with a transparent background so it can be
 * laid over a shot in any editor rather than cutting away to a full-frame card.
 *
 * The accent bar arrives *before* the pill and the pill grows out of it — the
 * bar is the visible cause of the pill, which is the difference between this
 * feeling designed and feeling like two things that happened to animate.
 *
 * Every colour, typeface and corner radius comes from the brand, so the same
 * component is an ivory-on-charcoal editorial slab for one brand and a rounded
 * warm pill for another. The motion is identical.
 */
const LowerThirdInner: React.FC<Omit<LowerThirdProps, 'brand'>> = ({
  name,
  role,
  enterAt,
  exitAt,
}) => {
  const frame = useCurrentFrame();
  const { fps, width: compWidth, height: compHeight } = useVideoConfig();
  const brand = useBrand();

  // Derived from the frame so the same overlay works for horizontal, vertical
  // and square delivery without a second copy of the choreography.
  const LEFT = Math.round(compWidth * 0.11);
  const WIDTH = Math.round(Math.min(compWidth * 0.76, 900));
  const HEIGHT = 148;
  const BASELINE = Math.round(compHeight * 0.78);
  const BAR_WIDTH = 12;

  // The bar is a thin element, so the accent is safe here even for brands with
  // a strict accent budget — this is exactly the hairline-and-tick usage they
  // reserve it for.
  const barSteps: MorphStep[] = [
    { at: enterAt, x: LEFT - 30, y: BASELINE, width: BAR_WIDTH, height: 0, color: brand.colors.accent, radius: 2 },
    { at: enterAt + 0.35, x: LEFT - 30, y: BASELINE, width: BAR_WIDTH, height: HEIGHT, color: brand.colors.accent, radius: 2 },
    { at: exitAt + 0.25, x: LEFT - 30, y: BASELINE, width: BAR_WIDTH, height: HEIGHT, color: brand.colors.accent, radius: 2 },
    { at: exitAt + 0.6, x: LEFT - 30, y: BASELINE, width: BAR_WIDTH, height: 0, color: brand.colors.accent, radius: 2 },
  ];

  // Growing rightward from a fixed left edge means moving the centre by half
  // the width as the width changes.
  const pillSteps: MorphStep[] = [
    { at: enterAt + 0.18, x: LEFT, y: BASELINE, width: 0, height: HEIGHT, color: brand.colors.surface, radius: brand.radius.card },
    {
      at: enterAt + 0.85,
      x: LEFT + WIDTH / 2,
      y: BASELINE,
      width: WIDTH,
      height: HEIGHT,
      color: brand.colors.surface,
      radius: brand.radius.card,
      config: APPLE_SPRING.glide,
    },
    { at: exitAt, x: LEFT + WIDTH / 2, y: BASELINE, width: WIDTH, height: HEIGHT, color: brand.colors.surface, radius: brand.radius.card },
    { at: exitAt + 0.45, x: LEFT, y: BASELINE, width: 0, height: HEIGHT, color: brand.colors.surface, radius: brand.radius.card },
  ];

  // Entry is owned by each WordReveal; this only takes the text away again.
  const textOpacity = springKeyframes({
    frame,
    fps,
    keyframes: [
      { at: exitAt - 0.1, value: 1 },
      { at: exitAt + 0.25, value: 0 },
    ],
    config: APPLE_SPRING.ease,
  });

  return (
    <AppleStage transparent rig={false}>
      <MorphPill steps={barSteps} />
      <MorphPill steps={pillSteps} />

      <AbsoluteFill
        style={{
          alignItems: 'flex-start',
          justifyContent: 'flex-start',
          paddingLeft: LEFT + 48,
          paddingTop: BASELINE - 74,
          opacity: textOpacity,
          pointerEvents: 'none',
        }}
      >
        <WordReveal
          text={name}
          startInSeconds={enterAt + 0.55}
          unit="words"
          from="top"
          role="display"
          distance={54}
          fontSize={58}
        />
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          alignItems: 'flex-start',
          justifyContent: 'flex-start',
          paddingLeft: LEFT + 52,
          paddingTop: BASELINE + 10,
          opacity: textOpacity,
          pointerEvents: 'none',
        }}
      >
        <WordReveal
          text={role}
          startInSeconds={enterAt + 0.72}
          unit="characters"
          from="right"
          role="label"
          distance={34}
          stagger={0.018}
          fontSize={24}
          color={brand.colors.inkFaint}
        />
      </AbsoluteFill>
    </AppleStage>
  );
};

export const LowerThird: React.FC<LowerThirdProps> = ({ brand, ...rest }) => (
  <BrandProvider brand={brand}>
    <LowerThirdInner {...rest} />
  </BrandProvider>
);

export const lowerThirdDefaults: LowerThirdProps = {
  name: 'Deborah',
  role: 'Prophetess and Judge of Israel',
  enterAt: 0.3,
  exitAt: 4.2,
  brand: 'tcp',
};

/** Re-exported so callers can pre-resolve tokens without importing two modules. */
export { resolveBrand };
