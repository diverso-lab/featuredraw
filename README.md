# FeatureDraw

Web app for drawing **Feature Models** with drag & drop and importing / exporting **UVL** (Universal Variability Language).

## Stack
- Next.js 14 (App Router, static export) + React 18 + TypeScript
- React Flow (`@xyflow/react`) for the visual editor
- Zustand for state management
- Tailwind CSS
- Docker + docker-compose (nginx in production, hot reload in development)

## Getting started

Development, with hot reload:

```bash
docker compose -f docker-compose.dev.yml up --build
```

Open http://localhost:3000

Production builds a static export and serves it with nginx, also on port 3000:

```bash
docker compose up -d --build
```

## Features
- Visual editor with grid, snap, zoom, pan, minimap
- Feature nodes with type (Boolean / Integer / Real / String), attributes and cardinality
- Edges with FODA-style **mandatory** (●) / **optional** (○) markers
- Groups: **or**, **alternative (XOR)** and **cardinality [n..m]** rendered with a sibling arc
- Cross-tree constraints — visual editor for `requires` / `excludes` plus an advanced mode for free-form UVL expressions (`& | ! => <=>`)
- Multi-selection (drag box or Shift+click) with context menu: bulk delete, copy / paste, group / ungroup, change type / parent relation, align, distribute
- Bidirectional highlighting between the UVL code view and the diagram (click a feature name or relation keyword to select it on the canvas, and vice versa)
- Undo / redo (⌘Z / ⇧⌘Z), search palette (⌘K), fit view (⌘0), duplicate (⌘D)
- Autosave to localStorage with a "Saved · Xs ago" indicator
- Export **SVG / PNG / JPG / PDF** with optional transparent background, legend and constraints block. PDF is true vector with embedded Inter / JetBrains Mono so it stays crisp at any zoom — ready for LaTeX / Overleaf
- Import / export **UVL** (the eShop example from the UVL paper is loaded by default)

## Project structure
- `src/app/` — Next.js App Router entry points
- `src/components/` — `Canvas`, `Sidebar`, `FeatureNode`, `FeatureEdge`, `GroupArcs`, `EdgeMarkers`, `ContextMenu`, `SearchPalette`, `UvlCodeView`, `TabBar`
- `src/lib/store.ts` — Zustand store (model, history, clipboard, tabs)
- `src/lib/uvl.ts` — UVL exporter
- `src/lib/uvlParser.ts` — UVL importer
- `src/lib/constraintParser.ts` — visual/advanced constraint parsing
- `src/lib/layout.ts` — tidy-tree auto-layout
- `src/lib/exporter.ts` — SVG / PNG / JPG / PDF export

## In the flamapy IDE
[flamapyide-plugin-featuredraw](https://github.com/flamapy/flamapyide-plugin-featuredraw) shows
this canvas in the flamapy IDE. It uses the code of this repository (a git submodule), with the
store's `readOnly`, `src/lib/storage.ts` and the exporter's `setSaveFile`.

## License
[LGPL-3.0](LICENSE.md), like flamapy.
