import { describe, expect, it } from "vitest";
import { toUVL } from "../uvl";
import { parseUVL } from "../uvlParser";

const roundTrip = (uvl: string) => {
  const m = parseUVL(uvl);
  return toUVL(m.nodes, m.edges, m.groups, m.constraints);
};

describe("import and export", () => {
  it("keeps what is mandatory and what is optional", () => {
    const uvl = `features
  A
    mandatory
      B
    optional
      C
        optional
          D
    or
      E
      F
    [1..2]
      G
      H
      I

constraints
    B => C
`;
    expect(roundTrip(uvl)).toBe(uvl);
  });
});
