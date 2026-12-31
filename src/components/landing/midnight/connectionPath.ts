export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Point {
  x: number;
  y: number;
}

/** Cubic Bezier in stage pixels: card anchor, two controls, galaxy core. */
export type Curve = readonly [Point, Point, Point, Point];

const round = (value: number) => Math.round(value * 10) / 10;

/**
 * Top cards leave downwards and arrive sideways, bottom cards leave sideways and arrive from
 * below, so the four streams swirl with the arms instead of crossing at the core.
 */
export function connectionCurve(card: Box, core: Point): Curve {
  const middle = card.x + card.width / 2;
  const above = card.y + card.height / 2 < core.y;
  const side = middle < core.x ? card.x + card.width : card.x;
  // A bottom card that nearly reaches under the core has no room to leave sideways.
  if (!above && (middle < core.x ? core.x - side : side - core.x) > 40) {
    const y = card.y + card.height / 2;
    return [{ x: side, y }, { x: side + (core.x - side) * 0.6, y }, { x: core.x, y: y + (core.y - y) * 0.4 }, core];
  }
  const y = above ? card.y + card.height : card.y;
  return [
    { x: middle, y },
    { x: middle, y: y + (core.y - y) * 0.6 },
    { x: middle + (core.x - middle) * 0.45, y: core.y },
    core,
  ];
}

export function pointOnCurve([a, b, c, d]: Curve, t: number): Point {
  const u = 1 - t;
  const p = u * u * u;
  const q = 3 * u * u * t;
  const r = 3 * u * t * t;
  const s = t * t * t;
  return { x: p * a.x + q * b.x + r * c.x + s * d.x, y: p * a.y + q * b.y + r * c.y + s * d.y };
}

export function connectionPath([a, b, c, d]: Curve): string {
  const at = (point: Point) => `${round(point.x)} ${round(point.y)}`;
  return `M ${at(a)} C ${at(b)}, ${at(c)}, ${at(d)}`;
}
