import { expect, it } from "vitest";
import { groupArc } from "../groupArc";

const radius = (path: string) => Number(path.match(/A ([\d.]+)/)![1]);

it("draws the arc next to the parent, or where it can be seen", () => {
  const parent = { x: 0, y: 0 };
  expect(radius(groupArc(parent, [{ x: -100, y: 60 }, { x: 100, y: 60 }])!.path)).toBe(28);

  const far = [{ x: 800, y: 60 }, { x: 960, y: 60 }];
  const r = radius(groupArc(parent, far)!.path);
  expect(r).toBeGreaterThan(400);
  expect(r).toBeLessThan(Math.hypot(800, 60));
  expect(groupArc(parent, [{ x: 5, y: 60 }])).toBeNull();
});
