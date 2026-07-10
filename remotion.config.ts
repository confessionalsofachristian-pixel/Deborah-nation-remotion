import { Config } from '@remotion/cli/config';

// Cinematic documentary defaults for Deborah Nation.
Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
Config.setPixelFormat('yuv420p');
Config.setCodec('h264');
Config.setCrf(16); // high quality, premium/cinematic bitrate
Config.setConcurrency(2);
