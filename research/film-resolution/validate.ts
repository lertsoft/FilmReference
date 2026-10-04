/** Validate research coverage and provenance against the live catalog and PDFs. */
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { filmStocks } from '../../src/lib/data/filmStocks';
import { filmDatasheets } from '../../src/lib/data/datasheets';
import catalog from './catalog.json';
import published from './published-resolving-power.json';
import vector from './mtf-estimates.json';
import raster from './raster-mtf-estimates.json';
import scenarios from './sampling-scenarios.json';
import inputs from './calculation-inputs.json';
import additional from './additional-mtf-estimates.json';
import registry from '../../src/lib/data/datasheetDocuments.json';

const root = resolve(import.meta.dir, '../..');
const assert = (ok: boolean, message: string) => { if (!ok) throw new Error(message); };
const digest = (path: string) => createHash('sha256').update(readFileSync(resolve(root, path))).digest('hex');
const almost = (a: number, b: number) => Math.abs(a-b) < 0.000001;
const expected = new Set(filmStocks.map(f => f.id));
assert(catalog.films.length === expected.size, 'Research scope no longer matches catalog');
assert(new Set(catalog.films.map(f => f.filmId)).size === expected.size, 'Duplicate research film');
for (const film of catalog.films) {
  assert(expected.has(film.filmId), `Unknown research film: ${film.filmId}`);
  assert(film.equivalentCameraMegapixels === null, `Unsupported camera equivalence: ${film.filmId}`);
  const ds = filmDatasheets[film.filmId];
  if (ds) assert(film.documents.some(d => d.repositoryPath === `static${ds.path}`), `Catalog download not covered: ${film.filmId}`);
  for (const doc of film.documents) {
    assert(doc.sha256 === digest(doc.repositoryPath), `Research PDF changed: ${doc.repositoryPath}`);
    assert(doc.bytes === readFileSync(resolve(root, doc.repositoryPath)).length, `Incorrect PDF size: ${doc.repositoryPath}`);
    assert(/^https:\/\//.test(doc.sourceUrl), `Missing source URL: ${film.filmId}`);
  }
  for (const path of film.resolutionRecords) assert(existsSync(resolve(import.meta.dir, path)), `Missing resolution evidence: ${path}`);
}
for (const r of published) {
  assert(r.equivalentCameraMegapixels === null, `Published target mistaken for camera: ${r.filmId}`);
  assert(r.sourceUrl.startsWith('https://') && !!r.conversionAssumption, `Missing units/source: ${r.filmId}`);
  if (r.sourceLocalFile) assert(r.sourceSha256 === digest(r.sourceLocalFile), `Published-value PDF changed: ${r.filmId}`);
  if ('supportingProductPdf' in r) assert(r.supportingProductPdfSha256 === digest(r.supportingProductPdf), `Supporting identity PDF changed: ${r.filmId}`);
  for (const v of r.values) {
    assert(v.testObjectContrast === '1.6:1' || v.testObjectContrast === '1000:1', `Unspecified contrast: ${r.filmId}`);
    assert(almost(v.minimumSampling35mmMegapixels, 4*24*36*v.interpretedCyclesPerMm**2/1e6), `35mm calculation: ${r.filmId}`);
    assert(almost(v.conditional56x67Megapixels, 4*56*67*v.interpretedCyclesPerMm**2/1e6), `6x7 calculation: ${r.filmId}`);
  }
}
assert(inputs.films.length === expected.size && new Set(inputs.films.map(f => f.filmId)).size === expected.size, 'Calculation input coverage changed');
assert(inputs.documentAssessments.length === registry.documents.length, 'Calculation PDF assessment coverage changed');
assert(new Set(inputs.documentAssessments.map(d => d.id)).size === registry.documents.length, 'Duplicate document assessment');
const documents = new Map(registry.documents.map(d => [d.id, d]));
for (const d of inputs.documentAssessments) {
  const original = documents.get(d.id);
  assert(!!original && original.sha256 === d.sha256 && original.repositoryPath === d.repositoryPath, `Assessment does not match reviewed PDF: ${d.id}`);
  assert(d.sha256 === digest(d.repositoryPath), `Assessment source changed: ${d.id}`);
  assert([...d.resolvingPowerPages, ...d.MTFPages].every(p => Number.isInteger(p) && p >= 1 && p <= d.pageCount), `Invalid calculation source page: ${d.id}`);
}
const inputById = new Map(inputs.inputs.map(i => [i.id, i]));
assert(inputById.size === inputs.inputs.length, 'Duplicate calculation input');
for (const r of inputs.inputs) {
  assert(r.cyclesPerMmRange.length === 2 && r.cyclesPerMmRange.every(v => v > 0 && Number.isFinite(v)), `Invalid frequency: ${r.id}`);
  assert(r.cyclesPerMmRange[0] <= r.cyclesPerMmRange[1], `Inverted calculation input: ${r.id}`);
  if (r.sourceFile) assert(r.sourceSha256 === digest(r.sourceFile), `Calculation source changed: ${r.id}`);
  if (r.criterion.endsWith('partial-layer')) assert(r.completeAcrossPublishedCurves === false, `Partial layer mislabeled complete: ${r.id}`);
  for (let i=0; i<2; i++) {
    const f=r.cyclesPerMmRange[i];
    assert(almost(r.calculatedMegapixelEquivalent35mmRange[i],4*36*24*f*f/1e6), `Calculated 35mm MP: ${r.id}`);
    assert(almost(r.conditionalMegapixelEquivalent56x67Range[i],4*56*67*f*f/1e6), `Calculated 6x7 MP: ${r.id}`);
    assert(almost(r.samplingPixelsPerInchRange[i],2*f*25.4), `Calculated sampling PPI: ${r.id}`);
  }
}
for (const f of inputs.films) {
  assert(expected.has(f.filmId), `Unknown calculation film: ${f.filmId}`);
  for (const id of f.inputIds) assert(inputById.get(id)?.filmId === f.filmId, `Calculation assigned to wrong film: ${id}`);
  assert(f.calculationStatus.startsWith('ready-') === (f.inputIds.length > 0), `Incorrect calculation readiness: ${f.filmId}`);
  for (const id of f.inputIds) {
    const r=inputById.get(id)!;
    if (r.proxy) {
      const binding=registry.films[f.filmId as keyof typeof registry.films];
      assert(binding.status === 'underlying-stock-reference' && 'identitySourceId' in binding && !!binding.identitySourceId, `Unconfirmed proxy identity: ${f.filmId}`);
      assert(r.sourceFilmId !== r.filmId, `Proxy hides its source film: ${id}`);
    } else assert(r.sourceFilmId === r.filmId, `Unlabeled base-film transfer: ${id}`);
  }
}
for (const r of additional) {
  assert(r.sourceSha256 === digest(r.sourceFile) && r.extrapolated === false, `Additional MTF provenance: ${r.filmId}`);
  const visible=r.curveReadings.filter(c => c.cyclesPerMm !== null);
  assert(r.completeAcrossPublishedCurves === (visible.length === r.curveReadings.length), `Additional MTF completeness: ${r.filmId}`);
  assert((r.cyclesPerMmRange !== null) === r.completeAcrossPublishedCurves, `Partial MTF promoted to envelope: ${r.filmId}`);
  for (const c of r.curveReadings) assert((c.cyclesPerMm !== null) === (c.status === 'crossing-visible'), `Missing crossing treated as value: ${r.filmId}`);
}
for (const r of [...vector, ...raster]) {
  assert(r.sourceSha256 === digest(r.sourceFile), `MTF source changed: ${r.filmId}`);
  assert(r.thresholdPercent === 50 && r.uncertainty === null && r.mtf10 === null, `MTF semantics changed: ${r.filmId}`);
  assert(r.cyclesPerMmRange[0] <= r.cyclesPerMmRange[1], `Inverted MTF range: ${r.filmId}`);
  r.cyclesPerMmRange.forEach((v, i) => assert(Math.abs(r.minimumSamplingMegapixels35mmRange[i] - 4*24*36*v*v/1e6) < 0.00001, `MTF sampling calculation: ${r.filmId}`));
}
for (const s of scenarios.scenarios) {
  for (const v of s.atCyclesPerMm) assert(almost(v.minimumSamplingMegapixels, 4*s.widthMm*s.heightMm*v.cyclesPerMm**2/1e6), `Scenario calculation: ${s.format}`);
  for (const v of s.atPixelsPerInch) assert(almost(v.fileMegapixels, s.widthMm*s.heightMm*(v.pixelsPerInch/25.4)**2/1e6), `PPI calculation: ${s.format}`);
}
console.log(`Research valid: ${catalog.films.length} catalog films, ${inputs.documentAssessments.length} PDF input assessments, ${inputs.inputs.length} labeled MP calculations; source hashes, coverage, proxy identities and calculations agree.`);
