import { useCallback, useEffect, useState } from "react";
import Canvas from "@/components/Canvas";
import ExportPreviewModal, { type ExportOpts } from "@/components/ExportPreviewModal";
import { autoLayout } from "@/lib/layout";
import { useFM, type FMNode } from "@/lib/store";
import type { Analysis, PluginContext, TreeNode } from "./ide";
import { constraintLines, modelFromTree } from "./model";

type Position = { x: number; y: number };
/** The boxes the user moved, by name, in the model with this root. */
type Moved = { root: string; positions: Record<string, Position> };

const EXPORT_DEFAULTS: ExportOpts = {
  transparent: false,
  legend: true,
  legendPosition: "right",
  includeAttributes: true,
  drawConstraintLines: true,
  showConstraintsBlock: true,
  groupLegendAndConstraints: true,
  featureFontPx: 15,
  legendFontPx: 12,
  constraintFontPx: 11.5,
};

const button =
  "px-2.5 py-1.5 rounded-md bg-white border border-black/10 text-[12.5px] text-black/75 shadow-sm hover:bg-blue-50 hover:border-blue-300";

export function makeDrawView(ctx: PluginContext, analysis: Analysis) {
  // The automatic place of each box: the ones that are elsewhere were moved by the user.
  let automatic = new Map<string, Position>();

  const show = (root: TreeNode, constraints: string[]) => {
    const model = modelFromTree(root, constraints);
    const laid = autoLayout(model.nodes, model.edges);
    automatic = new Map(laid.map((node) => [node.data.name, node.position]));
    const moved = ctx.settings.get<Moved | null>("moved", null);
    const positions = moved?.root === root.name ? moved.positions : {};
    const routes = new Map(useFM.getState().constraints.map((c) => [c.expr, c.route]));
    useFM.setState({
      ...model,
      nodes: laid.map((node) => ({ ...node, position: positions[node.data.name] ?? node.position })),
      constraints: model.constraints.map((c) => ({ ...c, route: routes.get(c.expr) })),
      readOnly: true,
      selectedId: null,
      selectedEdgeId: null,
      // Undo only undoes moves: never back to another model.
      past: [],
      future: [],
    });
  };

  const rememberMoved = (nodes: FMNode[]) => {
    const positions: Moved["positions"] = {};
    for (const { data, position } of nodes) {
      const place = automatic.get(data.name);
      if (place && (place.x !== position.x || place.y !== position.y)) positions[data.name] = position;
    }
    ctx.settings.set<Moved>("moved", { root: nodes[0].data.name, positions });
  };

  return function DrawView() {
    const [ready, setReady] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [exporting, setExporting] = useState(false);
    const [exportOpts, setExportOpts] = useState<ExportOpts>(() => ({
      ...EXPORT_DEFAULTS,
      ...ctx.settings.get<Partial<ExportOpts>>("export", {}),
    }));
    const { nodes, edges, groups, constraints, hideConstraints, toggleHideConstraints, relayout } = useFM();
    const dragging = nodes.some((node) => node.dragging);

    useEffect(() => {
      let latest = 0;
      const load = () => {
        if (analysis.validation && !analysis.validation.valid) return;
        const request = ++latest;
        const constraints = constraintLines(ctx.shell.documents.getText());
        analysis
          .getFeatureTree()
          .then((tree) => {
            if (request !== latest) return;
            show(tree as TreeNode, constraints);
            setError(null);
            setReady(true);
          })
          .catch((reason) => {
            if (request === latest) setError(reason instanceof Error ? reason.message : String(reason));
          });
      };
      load();
      const subscription = analysis.onValidationChange(load);
      return () => {
        latest = -1;
        subscription.dispose();
      };
    }, []);

    useEffect(() => {
      if (ready && !dragging) rememberMoved(nodes);
    }, [ready, dragging, nodes]);

    const closeExport = useCallback(() => setExporting(false), []);

    if (error || !ready) {
      return (
        <div className="featuredraw flex-1 flex items-center justify-center text-sm text-gray-500">
          {error ?? "Drawing the model…"}
        </div>
      );
    }
    return (
      <div className="featuredraw" style={{ position: "relative", width: "100%", height: "100%" }}>
        <div className="absolute inset-0 bg-[#f6f7f9] text-[#111418]">
          <Canvas />
          <div className="absolute top-3 right-3 z-10 flex gap-1.5">
            {constraints.length > 0 && (
              <button type="button" className={button} onClick={toggleHideConstraints}>
                {hideConstraints ? "Show constraints" : "Hide constraints"}
              </button>
            )}
            <button type="button" className={button} onClick={relayout} title="Put every box in its automatic place">
              Reset layout
            </button>
            <button type="button" className={button} onClick={() => setExporting(true)}>
              Export…
            </button>
          </div>
        </div>
        <ExportPreviewModal
          open={exporting}
          onClose={closeExport}
          nodes={nodes}
          edges={edges}
          groups={groups}
          constraints={constraints}
          fileBase={nodes[0].data.name.replace(/[^\p{L}\p{N}_-]+/gu, "_")}
          opts={exportOpts}
          onOptsChange={(opts) => {
            setExportOpts(opts);
            ctx.settings.set("export", opts);
          }}
        />
      </div>
    );
  };
}
