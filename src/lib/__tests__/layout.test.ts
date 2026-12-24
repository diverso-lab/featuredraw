import { expect, it } from "vitest";
import { autoLayout } from "../layout";
import { parseUVL } from "../uvlParser";

const heights = (attributes: string) => {
  const { nodes, edges } = parseUVL(
    `features\n  A\n    optional\n      B ${attributes}\n        optional\n          C\n`,
  );
  return autoLayout(nodes, edges).map((n) => n.position.y);
};

it("moves the levels down only when the boxes above need it", () => {
  expect(heights("")).toEqual([40, 150, 260]);
  const [a, b, c] = heights("{a 1, b 2, c 3, d 4, e 5, f 6}");
  expect([a, b]).toEqual([40, 150]);
  expect(c).toBeGreaterThan(b + 44 + 6 * 18);
});
