import { expect, it } from "vitest";
import { buildSVG } from "../exporter";
import { tint } from "../tint";
import { parseUVL } from "../uvlParser";

it("exports the highlighted features in their colour", () => {
  const { nodes, edges, groups } = parseUVL("features\n  A\n    optional\n      B\n");
  const svg = (highlights?: Map<string, string>) => buildSVG(nodes, edges, groups, { highlights });
  expect(tint("#dc2626")).toBe("#f9dcdc");
  expect(svg()).not.toContain("#dc2626");
  expect(svg(new Map([["B", "#dc2626"]])).match(/fill="#f9dcdc" stroke="#dc2626"/g)).toHaveLength(1);
});
