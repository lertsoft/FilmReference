import { afterAll, expect, test } from "bun:test";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, resolve } from "node:path";
import { filmStocks } from "../src/lib/data/filmStocks";
import { sources } from "../src/lib/data/sources";
import { datasheetDocuments, getReferenceDocuments, getSupplementalDocuments } from "../src/lib/data/datasheetAudit";
import { filmDatasheets } from "../src/lib/data/datasheets";
import { validateDatasheets } from "./validate-datasheets";

const project = resolve(import.meta.dir, "..");
const fixture = mkdtempSync(resolve(tmpdir(), "film-datasheet-regression-"));
for (const doc of datasheetDocuments) {
  const path = resolve(fixture, doc.repositoryPath);
  mkdirSync(dirname(path), { recursive: true });
  copyFileSync(resolve(project, doc.repositoryPath), path);
  if ("publicPath" in doc && typeof doc.publicPath === "string") {
    const publicPath = resolve(fixture, `static${doc.publicPath}`);
    mkdirSync(dirname(publicPath), { recursive: true });
    copyFileSync(resolve(project, doc.repositoryPath), publicPath);
  }
}
afterAll(() => rmSync(fixture, { recursive: true, force: true }));
const sourceIds = new Set(sources.map((s) => s.id));
const validate = (sheets = filmDatasheets) => validateDatasheets(fixture, filmStocks, sheets, sourceIds);

test("reviewed catalog accepts only explicit shared-stock mappings", () => {
  expect(validate()).toEqual([]);
  expect(filmDatasheets.flic_elektra_100.path).toBe(filmDatasheets.kodak_aerocolor_iv_2460.path);
  expect(filmDatasheets.ilfochrome_100.documentKind).toBe("underlying-stock-reference");
});

test("Portra 400 cannot be offered as Fuji PRO 400H, even with internally consistent metadata", () => {
  const swapped = { ...filmDatasheets, fujicolor_pro_400h: { ...filmDatasheets.kodak_portra_400, filmId: "fujicolor_pro_400h" } };
  expect(validate(swapped).some((e) => e.includes("fujicolor_pro_400h: PDF belongs to a different film"))).toBe(true);
});

test("a PDF replacement cannot pass by updating its size alone", () => {
  const target = resolve(fixture, "static/datasheets/kodak_portra_400.pdf");
  copyFileSync(resolve(project, "static/datasheets/fujicolor_pro_400h.pdf"), target);
  try {
    const swapped = { ...filmDatasheets, kodak_portra_400: { ...filmDatasheets.kodak_portra_400, fileSizeBytes: filmDatasheets.fujicolor_pro_400h.fileSizeBytes } };
    expect(validate(swapped).some((e) => e.includes("Reviewed PDF checksum changed: static/datasheets/kodak_portra_400.pdf"))).toBe(true);
  } finally {
    copyFileSync(resolve(project, "static/datasheets/kodak_portra_400.pdf"), target);
  }
});

test("orphan duplicate PDFs require review instead of silently entering the library", () => {
  const extra = resolve(fixture, "static/datasheets/fake_fuji.pdf");
  copyFileSync(resolve(project, "static/datasheets/kodak_portra_400.pdf"), extra);
  try { expect(validate()).toContain("Unreviewed PDF: static/datasheets/fake_fuji.pdf"); }
  finally { rmSync(extra); }
});

test("a new film must have a documented investigation outcome", () => {
  const errors = validateDatasheets(fixture, [...filmStocks, { id: "new_unknown_stock", specificationSourceIds: [] }], filmDatasheets, sourceIds);
  expect(errors).toContain("new_unknown_stock: missing datasheet investigation outcome");
});

test("a distributor guide cannot be replaced by an unsupported base-stock document", () => {
  const invented = { ...filmDatasheets, santacolor_100: { ...filmDatasheets.kodak_aerocolor_iv_2460, filmId: "santacolor_100" } };
  expect(validate(invented)).toContain("santacolor_100: PDF belongs to a different film than the reviewed binding");
});

test("generated public PDF copies retain the canonical reviewed checksum", () => {
  const target = resolve(fixture, "static/research-assets/documents/kodak-tmax-100-sheet.pdf");
  const source = resolve(project, "research/film-resolution/documents/kodak-tmax-100-sheet.pdf");
  copyFileSync(resolve(project, "static/datasheets/kodak_portra_400.pdf"), target);
  try { expect(validate()).toContain("Reviewed public PDF checksum changed: static/research-assets/documents/kodak-tmax-100-sheet.pdf"); }
  finally { copyFileSync(source, target); }
});

test("all 48 local PDFs including reference SpyderCHECKR and supplemental guides stay registered and discoverable", () => {
  expect(datasheetDocuments).toHaveLength(48);
  const referenceIds = getReferenceDocuments().map((doc) => doc.id);
  expect(referenceIds).toEqual(expect.arrayContaining([
    "datacolor_spydercheckr_24_guide",
    "datacolor_spydercheckr_color_data_v2",
    "chromaxion_spydercheckr_technical_report",
    "fujifilm_professional_guide",
  ]));
  expect(getSupplementalDocuments("kodak_vision3_500t").map((doc) => doc.id)).toContain("kodak_vision3_ahu_spec");
  expect(getSupplementalDocuments("harman_phoenix_200").map((doc) => doc.id)).toContain("harman_phoenix_200_scanning");
  expect(getSupplementalDocuments("candido_800t").map((doc) => doc.id)).toContain("candido_800_reserve_ecn2");
});
