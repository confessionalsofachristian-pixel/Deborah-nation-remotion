/**
 * Palette and type for the minimal "premium product" motion style.
 *
 * The tutorial this is derived from picks a background "in between white and
 * grey" and an almost-white foreground shape — the contrast is deliberately
 * low so the motion, not the colour, does the work. Change these values and
 * every component follows.
 */
export const MOTION_THEME = {
  colors: {
    /** Between white and grey — never pure #fff. */
    background: '#F0F0F2',
    /** The frame / card that everything morphs inside. */
    surface: '#FBFBFD',
    /** The button. */
    accent: '#0071E3',
    accentPressed: '#0062C4',
    ink: '#1D1D1F',
    inkMuted: '#6E6E73',
    onAccent: '#FFFFFF',
  },
  /**
   * System stack on purpose: no webfont fetch at render time, so this renders
   * identically offline and in CI.
   */
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", "Helvetica Neue", Arial, sans-serif',
  radius: {
    pill: 999,
    card: 44,
  },
} as const;

/**
 * 60fps is not a stylistic preference here, it is the technique. The smoothness
 * that reads as "premium" comes largely from the frame rate.
 */
export const MOTION_FPS = 60;
