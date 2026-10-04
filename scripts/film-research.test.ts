import { expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { calculateSampling, getResolution, matchesCriterion, researchFilms, researchCounts, resolutionInputs, researchSourceById, stockRelationships, publicDocumentPath } from "../src/lib/data/filmResearch";
import { readResearchState } from "../src/lib/data/researchState";

test("the article formula scales with area and the square of spatial frequency", () => {
  expect(calculateSampling(100, 36, 24)?.megapixels).toBeCloseTo(34.56);
  expect(calculateSampling(100, 67, 56)?.megapixels).toBeCloseTo(150.08);
  expect(calculateSampling(50, 36, 24)?.megapixels).toBeCloseTo(8.64);
  expect(calculateSampling(100, 36, 24)?.widthPixels).toBe(7200);
  for (const value of [0, -1, NaN, Infinity]) expect(calculateSampling(value, 36, 24)).toBeNull();
});
test("unknown resolution and different criteria never fall back to an unrelated number", () => {
  expect(getResolution("kodak_gold_200", "MTF50", "conditional")).toBeUndefined();
  expect(getResolution("fujifilm_200", "low")).toBeUndefined();
  const high = getResolution("fujifilm_200", "high")!;
  expect(high.input.cyclesPerMmRange).toEqual([125, 125]);
  expect(matchesCriterion(high.input, "MTF50")).toBe(false);
});
test("proposed CineStill ancestry requires explicit conditional scope", () => {
  expect(getResolution("cinestill_400d", "MTF50", "product")).toBeUndefined();
  expect(getResolution("cinestill_400d", "MTF50", "base")).toBeUndefined();
  const scenario = getResolution("cinestill_400d", "MTF50", "conditional")!;
  expect(scenario.basis).toBe("conditional");
  expect(scenario.input.filmId).toBe("kodak_vision3_250d");
  expect(scenario.note).toContain("repackaged");
});
test("established proxies preserve process limits and partial-layer scope", () => {
  expect(getResolution("flic_elektra_100", "MTF50")).toBeUndefined();
  const base = getResolution("flic_elektra_100", "MTF50", "base")!;
  expect(base.basis).toBe("base");
  expect(base.note).toContain("AN-6");
  const partial = getResolution("ilfochrome_100", "MTF10", "base")!;
  expect(partial.input.completeAcrossPublishedCurves).toBe(false);
  expect(partial.input.visibleCurveLabels?.length).toBeGreaterThan(0);
});
test("research supplements do not change catalog counts; all relationships have valid targets and sources", () => {
  expect(researchCounts.catalog).toBe(60);
  expect(researchFilms.filter(f => f.scope === "catalog")).toHaveLength(60);
  const ids = new Set(researchFilms.map(f => f.id));
  expect(ids.size).toBe(researchFilms.length);
  for (const relation of stockRelationships) {
    expect(ids.has(relation.filmId)).toBe(true);
    for (const id of relation.targetIds) expect(ids.has(id)).toBe(true);
    for (const id of relation.sourceIds) expect(researchSourceById.has(id)).toBe(true);
  }
  expect(getResolution("flic_cine_color_5213", "MTF50", "base")?.input.filmId).toBe("kodak_vision3_200t");
});
test("published public results retain their reviewed PDF hash and page", () => {
  for (const input of resolutionInputs) {
    expect(input.cyclesPerMmRange.every(r => Number.isFinite(r) && r > 0)).toBe(true);
    if (!input.sourceFile) continue;
    expect(existsSync(input.sourceFile)).toBe(true);
    expect(createHash("sha256").update(readFileSync(input.sourceFile)).digest("hex")).toBe(input.sourceSha256!);
    expect(input.page).toBeGreaterThan(0);
    expect(publicDocumentPath(input.sourceFile)).toBeDefined();
  }
});
test("URL input is bounded, known and limited to distinct selections", () => {
  const state = readResearchState(new URLSearchParams("width=Infinity&height=-50&criterion=bad&scope=verified&film1=missing&film2=kodak_portra_400&film3=missing"));
  expect(state.width).toBe(36);
  expect(state.height).toBe(10);
  expect(state.criterion).toBe("MTF50");
  expect(state.scope).toBe("product");
  expect(state.filmIds).toEqual(["kodak_portra_400", "fujichrome_velvia_50"]);
  const directLink = readResearchState(new URLSearchParams("film1=fujichrome_velvia_50"));
  expect(directLink.filmIds).toEqual(["fujichrome_velvia_50", "kodak_portra_400"]);
});

test("generated app and downloadable ledgers match the canonical research files", () => {
  for (const [canonical, name] of [["research/film-resolution/calculation-inputs.json", "calculation-inputs.json"], ["research/datasheets/derivative-investigation.json", "derivative-investigation.json"]]) {
    const expected = readFileSync(canonical, "utf8");
    expect(readFileSync(`src/lib/data/reviewedResearch/${name}`, "utf8")).toBe(expected);
    expect(readFileSync(`static/research-assets/${name}`, "utf8")).toBe(expected);
  }
});
