import { Config } from '@remotion/cli/config';

// Cinematic documentary defaults for Deborah Nation.
Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
Config.setPixelFormat('yuv420p');
Config.setCodec('h264');
Config.setCrf(16); // high quality, premium/cinematic bitrate
Config.setConcurrency(2);

// Remotion normally downloads its own Chrome Headless Shell on first render.
// On CI runners, offline machines or locked-down sandboxes that download is
// blocked, so allow pointing at an already-installed Chromium instead:
//   CHROME_PATH=/path/to/chrome npm run render:motion
const browserExecutable = process.env.CHROME_PATH;
if (browserExecutable) {
  Config.setBrowserExecutable(browserExecutable);
}
