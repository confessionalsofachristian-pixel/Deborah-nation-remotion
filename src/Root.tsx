import React from 'react';
import { Composition } from 'remotion';
import { AppleMotionDemo } from './compositions/AppleMotionDemo';
import { MOTION_FPS } from './motion/theme';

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
      />
    </>
  );
};
