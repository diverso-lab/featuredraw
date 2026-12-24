import type { FMEdge, FMNode } from "../lib/store";
import type { Constraint, FeatureType, Group } from "../lib/types";
import type { TreeNode } from "./ide";

export type Model = {
  nodes: FMNode[];
  edges: FMEdge[];
  groups: Group[];
  constraints: Constraint[];
};

type Relation = { min: number; max: number; size: number };

const GROUP = (relation: Relation) => {
  if (relation.size > 1 && relation.min === 1 && relation.max === 1) return "alternative";
  if (relation.size > 1 && relation.min === 1 && relation.max === relation.size) return "or";
  if (relation.size === 1 && relation.max === 1) return null; // mandatory or optional
  return "cardinality";
};

// The canvas only prints the upper bound.
const upper = (max: number) => (max === -1 ? "*" : max) as number;

/** The model of the canvas, from the tree that flamapy read. */
export function modelFromTree(root: TreeNode, constraints: string[]): Model {
  const model: Model = {
    nodes: [],
    edges: [],
    groups: [],
    constraints: constraints.map((expr, i) => ({ id: `c${i}`, expr })),
  };

  const add = (feature: TreeNode, parentRel: "mandatory" | "optional", inGroup: boolean): string => {
    const id = `f${model.nodes.length}`;
    const { isAbstract, featureType, isMultifeature, featureCardinality, attributes, relations } =
      feature.attributes;
    model.nodes.push({
      id,
      type: "feature",
      position: { x: 0, y: 0 },
      data: {
        name: feature.name,
        featureType: featureType as FeatureType,
        abstract: isAbstract,
        attributes: attributes.map(({ name, value }) => ({ key: name, value })),
        parentRel,
        inGroup,
        cardinality: isMultifeature
          ? { lower: featureCardinality.min, upper: upper(featureCardinality.max) }
          : undefined,
      },
    });

    const children = feature.children ?? [];
    if (children.length > 0 && !relations) {
      throw new Error("This plugin needs a newer version of the flamapy IDE.");
    }
    let next = 0;
    for (const relation of relations ?? []) {
      const type = GROUP(relation);
      const rel = relation.min === 0 ? "optional" : "mandatory";
      const childrenIds = children.slice(next, next + relation.size).map((child) => {
        const childId = add(child, rel, type !== null);
        model.edges.push({
          id: `e_${id}_${childId}`,
          source: id,
          target: childId,
          type: "feature",
          data: { parentRel: rel, inGroup: type !== null },
        });
        return childId;
      });
      next += relation.size;
      if (type) {
        model.groups.push({
          id: `g_${id}_${model.groups.length}`,
          parentId: id,
          childrenIds,
          type,
          cardinality:
            type === "cardinality" ? { lower: relation.min, upper: upper(relation.max) } : undefined,
        });
      }
    }
    return id;
  };

  add(root, "mandatory", false);
  return model;
}

/** The lines of the `constraints` block, as they are written and without comments. */
export function constraintLines(uvl: string): string[] {
  // Names and texts in quotes can have what looks like a comment.
  const lines = uvl
    .replace(/"[^"\n]*"|'[^'\n]*'|\/\*[\s\S]*?\*\/|\/\/.*/g, (found) =>
      found.startsWith("/") ? "" : found,
    )
    .split("\n");
  const start = lines.findIndex((line) => /^constraints\s*$/.test(line));
  return start === -1 ? [] : lines.slice(start + 1).map((line) => line.trim()).filter(Boolean);
}
