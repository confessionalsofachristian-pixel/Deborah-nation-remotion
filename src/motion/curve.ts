export type Point = { x: number; y: number };

/**
 * Curved travel between two points.
 *
 * In After Effects you fix "the movement looks linear and dead" by grabbing the
 * motion path with the pen tool and dragging it into an arc. This is that, in
 * code: a quadratic bezier whose control point is pushed perpendicular to the
 * A→B line by `bend` pixels.
 *
 * Positive `bend` arcs one way, negative the other. Keep it subtle — the arc
 * should be felt, not seen.
 */
export const curvedPoint = (
  from: Point,
  to: Point,
  bend: number,
  t: number
): Point => {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy) || 1;

  // Unit normal of the A→B line.
  const nx = -dy / length;
  const ny = dx / length;

  const control: Point = {
    x: (from.x + to.x) / 2 + nx * bend,
    y: (from.y + to.y) / 2 + ny * bend,
  };

  const inv = 1 - t;
  return {
    x: inv * inv * from.x + 2 * inv * t * control.x + t * t * to.x,
    y: inv * inv * from.y + 2 * inv * t * control.y + t * t * to.y,
  };
};
