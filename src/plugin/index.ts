import { setSaveFile } from "@/lib/exporter";
import { version } from "../../package.json";
import { makeDrawView } from "./DrawView";
import type { Analysis, PluginContext } from "./ide";
import css from "./plugin.css?inline";

/** FeatureDraw as a remote plugin of the flamapy IDE: the canvas, with flamapy's model. */
export default {
  manifest: {
    id: "diversolab.featuredraw",
    name: "FeatureDraw",
    version,
    engines: { pluginApi: "^1.1.0" },
    dependencies: ["flamapy.engine"],
    description:
      "Draws the feature model in the usual notation. Move the boxes, and export the drawing for a paper.",
    authors: [{ name: "David Romero", affiliation: "Diverso Lab, Universidad de Sevilla" }],
    repository: "https://github.com/diverso-lab/featuredraw",
    license: "LGPL-3.0-only",
  },
  activate(ctx: PluginContext) {
    const style = document.createElement("style");
    style.textContent = css;
    document.head.append(style);
    setSaveFile(ctx.shell.files.save);

    const analysis = ctx.services.get<Analysis>("flamapy.engine.analysis");
    ctx.subscriptions.push(
      { dispose: () => style.remove() },
      { dispose: () => setSaveFile() },
      ctx.shell.views.register({
        id: "diversolab.featuredraw.view",
        title: "Draw",
        order: 15,
        component: makeDrawView(ctx, analysis),
        async onBeforeOpen() {
          const validation = await analysis.ensureValidated();
          return validation?.valid
            ? { ok: true }
            : { ok: false, message: "The model is not valid. Fix its errors before drawing it." };
        },
      }),
    );
  },
};
