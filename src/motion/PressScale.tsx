import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { APPLE_SPRING, Keyframe, MotionConfig, springKeyframes } from './springs';

/**
 * The button press.
 *
 * In AE this is three scale keyframes — normal, squashed, normal — where the
 * third is a copy of the first. It is what makes the next thing on screen feel
 * *caused* rather than arriving out of nowhere, which is the note the source
 * tutorial keeps returning to: every motion should be visibly triggered.
 */
export const PressScale: React.FC<{
  /** Seconds at which the press bottoms out. */
  pressAt: number;
  /** How far it squashes. 0.94 is a firm press, 0.98 is a tap. */
  depth?: number;
  /** Seconds for the down stroke (and again for the release). */
  duration?: number;
  config?: MotionConfig;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({
  pressAt,
  depth = 0.94,
  duration = 0.08,
  config = APPLE_SPRING.bounce,
  children,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const keyframes: Keyframe[] = [
    { at: pressAt - duration, value: 1 },
    { at: pressAt, value: depth },
    { at: pressAt + duration, value: 1 },
  ];

  const scale = springKeyframes({ frame, fps, keyframes, config });

  return (
    <div
      style={{
        transform: `scale(${scale})`,
        transformOrigin: 'center center',
        ...style,
      }}
    >
      {children}
    </div>
  );
};
