import { describe, expect, it } from "vitest";
import type { TreeNode } from "./ide";
import { constraintLines, modelFromTree } from "./model";

const feature = (name: string, extra: Partial<TreeNode["attributes"]> = {}, children?: TreeNode[]): TreeNode => ({
  name,
  attributes: {
    isAbstract: false,
    featureType: "Boolean",
    isMultifeature: false,
    featureCardinality: { min: 1, max: 1 },
    attributes: [],
    relations: [],
    ...extra,
  },
  children,
});

describe("the model of the canvas", () => {
  it("has the groups of the tree, also several in one feature", () => {
    const relations = [
      { min: 1, max: 1, size: 1 },
      { min: 0, max: 1, size: 1 },
      { min: 1, max: 1, size: 2 },
      { min: 1, max: 2, size: 2 },
      { min: 2, max: -1, size: 3 },
    ];
    const root = feature("Root", { relations }, [..."ABCDEFGHI"].map((name) => feature(name)));
    const { nodes, edges, groups } = modelFromTree(root, []);
    const name = (id: string) => nodes.find((node) => node.id === id)!.data.name;
    expect(groups.map((g) => [g.type, g.childrenIds.map(name).join(""), g.cardinality])).toEqual([
      ["alternative", "CD", undefined],
      ["or", "EF", undefined],
      ["cardinality", "GHI", { lower: 2, upper: "*" }],
    ]);
    expect(edges.map((e) => (e.data?.inGroup ? "group" : e.data?.parentRel)).slice(0, 3)).toEqual([
      "mandatory", "optional", "group",
    ]);
  });

  it("has the types, attributes and cardinalities of the features", () => {
    const root = feature("Price", {
      isAbstract: true,
      featureType: "Real",
      isMultifeature: true,
      featureCardinality: { min: 1, max: -1 },
      attributes: [{ name: "cost", value: "3" }],
    });
    expect(modelFromTree(root, ["A => B"])).toMatchObject({
      nodes: [{ data: {
        name: "Price", featureType: "Real", abstract: true,
        attributes: [{ key: "cost", value: "3" }], cardinality: { lower: 1, upper: "*" },
      } }],
      constraints: [{ expr: "A => B" }],
    });
  });

  it("says that the IDE is too old instead of drawing wrong groups", () => {
    const root = feature("Root", { relations: undefined }, [feature("A")]);
    expect(() => modelFromTree(root, [])).toThrow("newer version");
  });
});

it("takes the constraints as they are written, without comments", () => {
  const uvl = `features
  A {url 'http://a.b'} // constraints
constraints
  A => "B // C" // why
  /* A => D
  */
  // E
  sum(cost) > 3
`;
  expect(constraintLines(uvl)).toEqual(['A => "B // C"', "sum(cost) > 3"]);
  expect(constraintLines("features\n  constraintsOnly\n")).toEqual([]);
});
