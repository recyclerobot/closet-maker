# Closet Maker

Browser app that turns a parametric built-in-closet design into a
print-ready cut plan for a CNC operator.

- **Stack:** Vite + TypeScript + React + react-three-fiber (Three.js)
- **Deploys to:** GitHub Pages from the `docs/` folder of `main`
- **Output:** 3D preview + per-sheet 2D cut diagrams (printable / SVG)

## Features (MVP)

- Parametric closet: total width, depth, toe kick height, multiple sections
- Per-section options: width, adjustable shelf count, hanging rod, drawer stack
- **Ceiling types:** flat, slanted (shed), gable (peak in middle) — vertical
  panels are auto-trimmed to the ceiling slope and emitted as trapezoidal parts
- Material spec: carcass thickness, back thickness, sheet size, kerf
- MAXRECTS-style guillotine bin packer (kerf-aware, rotation, grouped by stock thickness)
- Cut sheet output: one SVG per sheet with labels, dimensions, and trim lines for
  trapezoidal parts. Print-friendly (`window.print()`).

## Domain notes / best practices baked in

Drawn from common cabinet-shop / CNC practice (Frameless / Euro 32mm system,
SketchList3D, OpenCutList, CutList Optimizer, Cabinet Vision, Mozaik):

- Carcass parts default to 18 mm ply, backs to 6 mm
- Shelves are inset 25 mm from the front and slightly under-sized for clearance
- Sloped-ceiling closets switch full top panels for front + back stretchers,
  letting the carcass clear the slope while keeping a face for doors
- Kerf is treated as guaranteed separation between adjacent parts
- Parts of different thickness are packed onto separate sheets

## Local development

```sh
npm install
npm run dev          # http://localhost:5173
npm test             # run unit tests
npm run build        # production build -> dist/
npm run build:docs   # production build -> docs/  (what GitHub Pages serves)
```

## GitHub Pages deployment

Two paths are supported and both protect `docs/CNAME`:

1. **Pre-commit hook (default).** Husky runs `.husky/pre-commit` on every commit,
   which rebuilds `docs/`, restores `docs/CNAME` if present, and stages the
   result. After `npm install`, run once:
   ```sh
   npx husky install
   chmod +x .husky/pre-commit
   ```
2. **GitHub Actions.** `.github/workflows/deploy.yml` rebuilds and deploys on
   every push to `main` using the same CNAME-preserving flow.

In the repo's GitHub settings, set Pages to either:

- **Branch: `main` / folder: `/docs`** (uses the committed build), or
- **Source: GitHub Actions** (uses the workflow above).

### Custom domain

Place a single-line file at `docs/CNAME` containing your domain
(e.g. `closets.example.com`). Both the pre-commit hook and the CI workflow will
preserve it on every rebuild.

## Project layout

```
src/
  domain/
    types.ts       # ClosetSpec, MaterialSpec, ClosetSection, Part, defaults
    parts.ts       # generateParts() + ceilingHeightAt()
    cutPlan.ts     # MAXRECTS-style packer + summarize()
  components/
    ControlsPanel.tsx
    ClosetPreview.tsx     # react-three-fiber 3D scene
    CutSheet.tsx          # SVG cut-plan renderer
  state/store.ts          # zustand store
  App.tsx
  main.tsx
test/
  domain.test.ts          # vitest unit tests
.husky/pre-commit         # rebuild docs/, never overwrite CNAME
.github/workflows/deploy.yml
```

## Roadmap (post-MVP)

- Drawer box construction (sides, front, back, bottom)
- Door panels with hinge cup positions (35mm)
- Shelf-pin hole pattern (System 32) on the cut sheet
- Edge-banding linear-foot tally
- Grain-direction-aware packing
- DXF / G-code export
- Save/load designs to URL (sharable presets)
