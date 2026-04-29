import { describe, it, expect } from "vitest";
import { generateParts, ceilingHeightAt } from "../src/domain/parts";
import { packParts, summarize } from "../src/domain/cutPlan";
import { DEFAULT_CLOSET, type ClosetSpec } from "../src/domain/types";

describe("ceilingHeightAt", () => {
  it("returns flat height everywhere for flat ceiling", () => {
    expect(ceilingHeightAt(DEFAULT_CLOSET, 0)).toBe(244);
    expect(ceilingHeightAt(DEFAULT_CLOSET, 120)).toBe(244);
    expect(ceilingHeightAt(DEFAULT_CLOSET, 240)).toBe(244);
  });

  it("interpolates linearly for slanted ceilings", () => {
    const spec: ClosetSpec = {
      ...DEFAULT_CLOSET,
      ceiling: { type: "slanted", heightLeft: 200, heightRight: 260 },
    };
    expect(ceilingHeightAt(spec, 0)).toBe(200);
    expect(ceilingHeightAt(spec, 120)).toBe(230);
    expect(ceilingHeightAt(spec, 240)).toBe(260);
  });

  it("peaks at center for gable ceilings", () => {
    const spec: ClosetSpec = {
      ...DEFAULT_CLOSET,
      ceiling: { type: "gable", heightLeft: 200, heightRight: 280 },
    };
    expect(ceilingHeightAt(spec, 0)).toBe(200);
    expect(ceilingHeightAt(spec, 120)).toBe(280);
    expect(ceilingHeightAt(spec, 240)).toBe(200);
  });
});

describe("generateParts", () => {
  it("generates a non-empty parts list for the default closet", () => {
    const parts = generateParts(DEFAULT_CLOSET);
    expect(parts.length).toBeGreaterThan(0);
    // expect 4 vertical panels (3 sections -> 4 verticals)
    const verticals = parts.filter((p) => p.id.startsWith("panel-"));
    expect(verticals).toHaveLength(4);
  });

  it("marks side panels as trapezoidal under a slanted ceiling", () => {
    const spec: ClosetSpec = {
      ...DEFAULT_CLOSET,
      ceiling: { type: "slanted", heightLeft: 200, heightRight: 260 },
    };
    const parts = generateParts(spec);
    const verticals = parts.filter((p) => p.id.startsWith("panel-"));
    expect(verticals.every((p) => p.angledTop)).toBe(true);
    for (const p of verticals) {
      expect(p.shortEdge).toBeDefined();
      expect(p.shortEdge!).toBeLessThanOrEqual(p.length);
    }
  });
});

describe("packParts", () => {
  it("packs the default closet into a sane number of sheets", () => {
    const parts = generateParts(DEFAULT_CLOSET);
    const sheets = packParts(parts, 122, 244, 0.3);
    const summary = summarize(sheets);
    expect(summary.sheetCount).toBeGreaterThan(0);
    expect(summary.sheetCount).toBeLessThan(10);
    expect(summary.wastePercent).toBeGreaterThanOrEqual(0);
    expect(summary.wastePercent).toBeLessThan(100);
  });

  it("separates parts of different thicknesses onto different sheets", () => {
    const parts = generateParts(DEFAULT_CLOSET);
    const sheets = packParts(parts, 122, 244, 0.3);
    for (const sheet of sheets) {
      const thicknesses = new Set(
        sheet.placements.map((p) => p.part.thickness),
      );
      expect(thicknesses.size).toBe(1);
    }
  });

  it("respects kerf — placed parts do not overlap (by ≥ kerf)", () => {
    const parts = generateParts(DEFAULT_CLOSET);
    const kerf = 0.3;
    const sheets = packParts(parts, 122, 244, kerf);
    for (const sheet of sheets) {
      const placements = sheet.placements;
      for (let i = 0; i < placements.length; i++) {
        for (let j = i + 1; j < placements.length; j++) {
          const a = placements[i];
          const b = placements[j];
          const overlapX =
            a.x < b.x + b.drawnLength && b.x < a.x + a.drawnLength;
          const overlapY = a.y < b.y + b.drawnWidth && b.y < a.y + a.drawnWidth;
          expect(overlapX && overlapY).toBe(false);
        }
      }
    }
  });
});
