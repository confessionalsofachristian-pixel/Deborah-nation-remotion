import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { APPLE_SPRING, Keyframe, springKeyframes } from './springs';
import { useBrand } from '../brand';

/**
 * Background + the global rotation rig.
 *
 * The rig is the "pro tip" finisher from the source tutorial: create one null
 * object, parent everything except the background to it, and animate a barely
 * perceptible rotation across the whole piece. It is what stops a sequence of
 * individually-correct animations from feeling like separate clips — it
 * stitches them into one move.
 *
 * A degree or less. If you can see it rotating, it is too much. Passing through
 * zero into a negative value in the middle tends to read better than a single
 * one-directional drift.
 *
 * The background colour comes from the active brand, so the same stage is a
 * near-white field for one brand and near-black for another.
 */
export const AppleStage: React.FC<{
  children: React.ReactNode;
  /** Overrides the brand's background. Rarely needed. */
  background?: string;
  /** Degrees over time. Defaults to a subtle there-and-back drift. */
  rotation?: Keyframe[];
  /** Set false to render the contents without the rotation rig. */
  rig?: boolean;
  /**
   * Paint no background at all, so the composition can be rendered with an
   * alpha channel and laid over footage in an editor. Overlays generally beat
   * full-frame graphics: you keep the underlying shot instead of cutting away
   * from it.
   */
  transparent?: boolean;
}> = ({ children, background, rotation, rig = true, transparent = false }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const brand = useBrand();

  const seconds = durationInFrames / fps;
  const defaultRotation: Keyframe[] = [
    { at: 0, value: 0.6 },
    { at: seconds * 0.5, value: -0.4 },
    { at: seconds, value: 0.2 },
  ];

  const degrees = rig
    ? springKeyframes({
        frame,
        fps,
        keyframes: rotation ?? defaultRotation,
        config: APPLE_SPRING.ease,
      })
    : 0;

  return (
    <AbsoluteFill
      style={
        transparent
          ? undefined
          : { backgroundColor: background ?? brand.colors.background }
      }
    >
      <AbsoluteFill
        style={{
          transform: `rotate(${degrees}deg)`,
          transformOrigin: 'center center',
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
