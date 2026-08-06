import React from 'react';
import { Composition } from 'remotion';
import {
  AppleMotionDemo,
  appleMotionDemoDefaults,
} from './compositions/AppleMotionDemo';
import { LowerThird, lowerThirdDefaults } from './compositions/LowerThird';
import { MOTION_FPS } from './motion/theme';

/**
 * Every composition takes a `brand` prop, so the same piece can be rendered in
 * any registered brand without a second composition:
 *
 *   npm run render:capcut -- LowerThird --format alpha-mov --props '{"brand":"coc"}'
 *
 * The named variants below exist only because the Studio sidebar cannot pass
 * props — they are shortcuts for previewing, not separate designs.
 */
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="AppleMotionDemo"
        component={AppleMotionDemo}
        durationInFrames={MOTION_FPS * 10}
        fps={MOTION_FPS}
        width={1920}
        height={1080}
        defaultProps={appleMotionDemoDefaults}
      />

      {/* Same motion, TCP design system. */}
      <Composition
        id="AppleMotionDemoTCP"
        component={AppleMotionDemo}
        durationInFrames={MOTION_FPS * 10}
        fps={MOTION_FPS}
        width={1920}
        height={1080}
        defaultProps={{ brand: 'tcp' as const }}
      />

      {/*
        Transparent overlay. Render with an alpha codec and drop it on a track
        above your footage — see `npm run render:capcut`.
      */}
      <Composition
        id="LowerThird"
        component={LowerThird}
        durationInFrames={MOTION_FPS * 5}
        fps={MOTION_FPS}
        width={1920}
        height={1080}
        defaultProps={lowerThirdDefaults}
      />

      {/* Same overlay, framed for vertical delivery. */}
      <Composition
        id="LowerThirdVertical"
        component={LowerThird}
        durationInFrames={MOTION_FPS * 5}
        fps={MOTION_FPS}
        width={1080}
        height={1920}
        defaultProps={{ ...lowerThirdDefaults, exitAt: 4.0 }}
      />
    </>
  );
};
