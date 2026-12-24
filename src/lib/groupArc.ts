type Point = { x: number; y: number };

const RADIUS = 28;
const MIN_LENGTH = 18;

/**
 * The arc of a group: around the bottom of the parent, from the line of the first child to
 * the line of the last. When the children are far and close to each other the arc moves
 * away from the parent, up to near the children, until it is long enough to be seen.
 */
export function groupArc(parent: Point, childTops: Point[]) {
  const angles = childTops.map((c) => Math.atan2(c.y - parent.y, c.x - parent.x));
  const a1 = Math.min(...angles);
  const a2 = Math.max(...angles);
  if (!isFinite(a1) || !isFinite(a2) || a2 - a1 < 0.001) return null;
  const nearest = Math.min(...childTops.map((c) => Math.hypot(c.x - parent.x, c.y - parent.y)));
  const r = Math.max(RADIUS, Math.min(MIN_LENGTH / (a2 - a1), nearest * 0.85));
  const at = (angle: number) => `${parent.x + r * Math.cos(angle)} ${parent.y + r * Math.sin(angle)}`;
  const arc = `A ${r} ${r} 0 ${a2 - a1 > Math.PI ? 1 : 0} 1 ${at(a2)}`;
  const middle = (a1 + a2) / 2;
  return {
    path: `M ${at(a1)} ${arc}`,
    pie: `M ${parent.x} ${parent.y} L ${at(a1)} ${arc} Z`,
    /** Where the cardinality goes, under the arc. */
    label:
      r === RADIUS
        ? { x: parent.x, y: parent.y + r + 12 }
        : { x: parent.x + r * Math.cos(middle), y: parent.y + r * Math.sin(middle) + 18 },
  };
}
