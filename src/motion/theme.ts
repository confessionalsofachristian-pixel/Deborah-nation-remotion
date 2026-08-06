/**
 * Motion-system constants that are genuinely style-wide rather than brand-wide.
 *
 * Colour, typography and radii used to live here. They now live in
 * `src/brand/` and are read with `useBrand()`, so one editing style can be
 * rendered in any brand. What remains here is the part that belongs to the
 * *technique* rather than to any brand.
 */

/**
 * 60fps is not a stylistic preference, it is the technique. The smoothness that
 * reads as premium comes largely from the frame rate, and it is the same
 * requirement no matter whose colours are on screen.
 */
export const MOTION_FPS = 60;
