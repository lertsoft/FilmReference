import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { filmStocks, formatMeasurement } from "../src/lib/data/filmStocks";
import { parvecEvidence } from "../src/lib/data/parvecEvidence";
import { sourceById, sources } from "../src/lib/data/sources";
import { assumptionProfiles } from "../src/lib/data/assumptionProfiles";
import { filmDatasheets } from "../src/lib/data/datasheets";
import { validateDatasheets } from "./validate-datasheets";

const projectRoot = resolve(import.meta.dir, "..");
const errors: string[] = [];
const requiredParvecFilms = [
  "cinestill_50d", "kodak_ektar_100", "film_onehundred_100", "kodak_pro_image_100",
  "kodak_portra_160", "kodak_colorplus_200", "kodak_gold_200", "fujifilm_200",
  "harman_phoenix_200", "kodak_portra_400", "kodak_ultramax_400", "lomography_color_400",
  "lomochrome_color_92", "candido_800t",
] as const;
const expectedParvecDeltas: Record<string, number> = {
  kodak_ultramax_400: 7.15, kodak_colorplus_200: 8, lomography_color_400: 8.2,
  lomochrome_color_92: -21, kodak_portra_400: -18, harman_phoenix_200: -16,
};
const expectedApproximateOverlays = 14;

function fail(message: string) { errors.push(message); }
function sha256(path: string) { return createHash("sha256").update(readFileSync(path)).digest("hex"); }

function validateMetric(filmId: string, label: string, metric: NonNullable<NonNullable<(typeof filmStocks)[number]["rendition"]>["overallSaturationDelta"]>) {
  if (!Number.isFinite(metric.value) || !metric.unit || metric.precision < 0) fail(`${filmId}/${label}: invalid numeric metric`);
  if (!metric.sourceId || !metric.method || !metric.confidence || !metric.derivation) fail(`${filmId}/${label}: metric lacks provenance metadata`);
  if (!sourceById.has(metric.sourceId)) fail(`${filmId}/${label}: metric has unknown source`);
  if (metric.uncertainty !== null && (!Number.isFinite(metric.uncertainty) || metric.uncertainty < 0)) fail(`${filmId}/${label}: invalid uncertainty`);
  if (!metric.uncertaintyNote) fail(`${filmId}/${label}: uncertainty requires a basis or explicit unknown explanation`);
  if (metric.derivation === "graph-digitized" && (!metric.extractionRecord || !existsSync(resolve(projectRoot, metric.extractionRecord)))) fail(`${filmId}/${label}: graph digitization requires an inspectable extraction record`);
  if (metric.unit === "percent-difference-magnitude" && metric.value < 0) fail(`${filmId}/${label}: unsigned magnitude cannot be negative`);
  if (metric.derivation === "direct-statement" && metric.sourceId === "parvec-part-1" && (!metric.timestampSeconds || metric.timestampSeconds >= 2112)) fail(`${filmId}/${label}: spoken value requires an exact video timestamp`);
}

if (sourceById.size !== sources.length) fail("Duplicate source IDs");
for (const source of sources) {
  if (!source.title || !source.author || !/^https:\/\//.test(source.url)) fail(`${source.id}: incomplete source`);
}

const filmIds = new Set<string>();
for (const film of filmStocks) {
  if (filmIds.has(film.id)) fail(`Duplicate film id: ${film.id}`);
  filmIds.add(film.id);
  if (!film.name || !film.manufacturer || !film.emulsionFamilyId) fail(`${film.id}: incomplete identity fields`);
  if (!film.speed.label || !film.speed.standard) fail(`${film.id}: incomplete speed rating`);
  if (!film.specificationSourceIds.length) fail(`${film.id}: missing attributable specification source`);
  for (const sourceId of film.specificationSourceIds) if (!sourceById.has(sourceId)) fail(`${film.id}: unknown source ${sourceId}`);
  if (!film.image) fail(`${film.id}: missing image path`);
  else if (!existsSync(resolve(projectRoot, "static", film.image.replace(/^\//, "")))) {
    fail(`${film.id}: image file not found at ${film.image}`);
  }
  const assumption = assumptionProfiles[film.id];
  if (!assumption) fail(`${film.id}: missing assumption profile`);
  else {
    const validBases = [
      "parvec-visual-transcription",
      "datasheet-qualitative-estimate",
      "base-stock-analogy-estimate",
      "editorial-qualitative-estimate",
    ];
    if (!validBases.includes(assumption.basis)) fail(`${film.id}: invalid assumption basis ${assumption.basis}`);
    if (assumption.confidence !== "uncalibrated-visual-transcription" && assumption.confidence !== "qualitative-estimate") {
      fail(`${film.id}: invalid assumption confidence ${assumption.confidence}`);
    }
    if (assumption.basis === "datasheet-qualitative-estimate" && !filmDatasheets[film.id]) {
      fail(`${film.id}: datasheet-qualitative-estimate requires an entry in filmDatasheets`);
    }
    if (!assumption.summary.trim() || !assumption.assumptions.length || !assumption.unknowns.length) {
      fail(`${film.id}: assumption profile must provide summary, assumptions[], and unknowns[]`);
    }
    if (!sourceById.has(assumption.sourceId)) fail(`${film.id}: assumption profile unknown source ${assumption.sourceId}`);
    for (const family of ["red", "yellow", "green", "cyan", "blue", "magenta"] as const) {
      if (!Number.isFinite(assumption.values[family]) || assumption.values[family] <= 0) {
        fail(`${film.id}: invalid assumption coordinate (${family})`);
      }
    }
  }
  if (film.verificationStatus === "spec-only" && film.rendition) fail(`${film.id}: spec-only record must not carry rendition data`);
  if (!film.rendition) continue;
  if (!sourceById.has(film.rendition.sourceId)) fail(`${film.id}: unknown rendition source`);
  if (!film.rendition.methodology || !film.rendition.limitations.length) fail(`${film.id}: rendition lacks method or limitations`);
  const metric = film.rendition.overallSaturationDelta;
  if (metric) validateMetric(film.id, "overall", metric);
  if (film.verificationStatus !== film.rendition.status) fail(`${film.id}: status disagrees with rendition`);
  if (film.rendition.saturationByHue) {
    for (const family of ["red", "yellow", "green", "cyan", "blue", "magenta"] as const) {
      const hueMetric = film.rendition.saturationByHue[family];
      if (!hueMetric) fail(`${film.id}: incomplete six-axis profile (${family})`);
      else validateMetric(film.id, family, hueMetric);
      if (hueMetric?.unit !== "ratio-to-reference") fail(`${film.id}/${family}: radar requires a ratio`);
    }
  }
  const overlay = film.rendition.approximateOverlay;
  if (overlay) {
    if (overlay.sourceId !== film.rendition.sourceId || !sourceById.has(overlay.sourceId)) fail(`${film.id}: approximate overlay lacks a matching source`);
    if (overlay.basis !== "parvec-visual-transcription" || !overlay.warning.includes("not used for calculations")) fail(`${film.id}: approximate overlay must remain visibly non-measurement data`);
    for (const family of ["red", "yellow", "green", "cyan", "blue", "magenta"] as const) {
      if (!Number.isFinite(overlay.values[family]) || overlay.values[family] <= 0) fail(`${film.id}: invalid approximate overlay coordinate (${family})`);
      if (assumption && Math.abs(assumption.values[family] - overlay.values[family]) > 1e-9) {
        fail(`${film.id}: assumptionProfiles and approximateOverlay drifted on ${family}`);
      }
    }
  }
}

errors.push(...validateDatasheets(projectRoot, filmStocks, filmDatasheets, new Set(sourceById.keys())));

const evidenceIds = new Set<string>();
for (const evidence of parvecEvidence) {
  if (evidenceIds.has(evidence.id)) fail(`Duplicate evidence id: ${evidence.id}`);
  evidenceIds.add(evidence.id);
  if (!requiredParvecFilms.includes(evidence.filmId as (typeof requiredParvecFilms)[number])) fail(`Unexpected PARVEC evidence: ${evidence.filmId}`);
  if (evidence.timestampSeconds <= 0 || evidence.timestampSeconds >= 2112) fail(`${evidence.filmId}: invalid timestamp`);
  if (!evidence.deepLink.endsWith(`t=${evidence.timestampSeconds}s`)) fail(`${evidence.filmId}: timestamp link mismatch`);
  if (evidence.rightsStatus !== "cleared" && evidence.publicPath) fail(`${evidence.filmId}: uncleared evidence has a public path`);
  for (const [kind, relativePath, expectedHash] of [["raw", evidence.rawFile, evidence.rawSha256], ["crop", evidence.cropFile, evidence.cropSha256]] as const) {
    const absolutePath = resolve(projectRoot, relativePath);
    if (!existsSync(absolutePath)) { fail(`${evidence.filmId}: missing ${kind} evidence file`); continue; }
    if (sha256(absolutePath) !== expectedHash) fail(`${evidence.filmId}: ${kind} checksum mismatch`);
    const bytes = readFileSync(absolutePath).subarray(0, 3);
    if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) fail(`${evidence.filmId}: ${kind} file is not JPEG`);
  }
}

for (const filmId of requiredParvecFilms) {
  const film = filmStocks.find((candidate) => candidate.id === filmId);
  const evidence = parvecEvidence.find((candidate) => candidate.filmId === filmId);
  if (!film) fail(`Missing required PARVEC film: ${filmId}`);
  if (!evidence) fail(`Missing required PARVEC evidence: ${filmId}`);
  if (film?.rendition?.evidenceId !== evidence?.id) fail(`${filmId}: rendition/evidence link mismatch`);
}
for (const [filmId, expected] of Object.entries(expectedParvecDeltas)) {
  const actual = filmStocks.find((film) => film.id === filmId)?.rendition?.overallSaturationDelta?.value;
  if (actual === undefined || Math.abs(actual - expected) > 0.001) fail(`${filmId}: expected ${expected}, received ${String(actual)}`);
}

for (const id of ["kodak_colorplus_200", "lomography_color_400"]) {
  const film = filmStocks.find((entry) => entry.id === id)!;
  const metric = film.rendition!.overallSaturationDelta!;
  if (metric.unit !== "percent-difference-magnitude" || film.verificationStatus !== "conflicting") fail(`${id}: unresolved sign must remain explicit`);
  if (formatMeasurement(metric).startsWith("+") || !formatMeasurement(metric).includes("sign unresolved")) fail(`${id}: formatter invents a sign`);
}
for (const film of filmStocks.filter((entry) => entry.rendition)) {
  if (film.rendition?.saturationByHue) fail(`${film.id}: no reproducible PARVEC per-hue dataset is currently available`);
  if (film.rendition?.overallSaturationDelta?.uncertainty != null) fail(`${film.id}: author did not publish numeric error bounds`);
}
const approximateCount = filmStocks.filter((film) => film.rendition?.approximateOverlay).length;
if (approximateCount !== expectedApproximateOverlays) fail(`Expected ${expectedApproximateOverlays} approximate overlays, received ${approximateCount}`);
for (const film of filmStocks.filter((entry) => entry.verificationStatus === "spec-only")) {
  if (film.rendition?.approximateOverlay) fail(`${film.id}: spec-only records cannot receive inherited overlays`);
}
if (filmStocks.find((film) => film.id === "cinestill_800t")?.rendition) fail("Candido rendition must not be transferred to CineStill");
if (filmStocks.find((film) => film.id === "wolfen_nc500")?.speed.nominal !== 400) fail("NC500 must use manufacturer ISO 400 rating");
if (!filmStocks.find((film) => film.id === "harman_phoenix_200")?.formats.includes("120")) fail("Original Phoenix includes documented 120 format");
if (filmStocks.find((film) => film.id === "film_onehundred_100")?.name !== "1Hundred Film") fail("1Hundred Film should match official branding");
if (filmStocks.find((film) => film.id === "flic_chrome_100")?.emulsionFamilyId !== "flic-chrome-100") fail("Flic Chrome 100 must not assume unverified Eastman 5294 equivalence");
const portra = filmStocks.find((film) => film.id === "kodak_portra_400")!.rendition!.overallSaturationDelta!;
if (formatMeasurement(portra) !== "-18%") fail("Signed reported decreases must retain their sign");

if (errors.length) {
  console.error(`Film data validation failed (${errors.length}):\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
const measured = filmStocks.filter((film) => film.rendition?.overallSaturationDelta).length;
const profiled = filmStocks.filter((film) => film.rendition?.saturationByHue).length;
const specOnly = filmStocks.filter((film) => film.verificationStatus === "spec-only").length;
const datasheetCount = Object.keys(filmDatasheets).length;
console.log(`Film data valid: ${filmStocks.length} films, ${parvecEvidence.length} evidence records, ${measured} sourced overall results, ${profiled} measured six-axis profiles, ${approximateCount} approximate overlays, ${datasheetCount} validated datasheets, ${specOnly} spec-only records.`);
