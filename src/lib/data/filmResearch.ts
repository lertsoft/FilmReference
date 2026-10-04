import ledger from "./reviewedResearch/calculation-inputs.json";
import derivatives from "./reviewedResearch/derivative-investigation.json";
import { filmStocks } from "./filmStocks";
import { sources } from "./sources";
import { datasheetDocuments, getFilmDocumentation, documentationLabels } from "./datasheetAudit";

export type Criterion = "MTF50" | "low" | "high" | "MTF10";
export type EvidenceScope = "product" | "base" | "conditional";
export interface ResolutionInput {
  id: string; filmId: string; sourceFilmId: string; criterion: string;
  testObjectContrast?: string | null; cyclesPerMmRange: number[];
  derivation: string; originalUnit: string; originalValue?: number;
  sourceFile: string | null; sourceUrl: string; sourceSha256: string | null; page: number | null;
  processingConditions: string; proxy: boolean; scope: string;
  proxyConditions?: string; visibleCurveLabels?: string[]; missingLayersReason?: string;
  evidenceFile?: string; completeAcrossPublishedCurves?: boolean | null;
  unitInterpretation?: string;
}
export interface ResearchFilm {
  id: string; name: string; manufacturer: string; process: string; formats: string[];
  generation?: string; image?: string; description: string;
  scope: "catalog" | "supplement" | "product-line";
}
export interface StockRelationship {
  filmId: string; candidate: string; label: string; finding: string;
  established: boolean; targetIds: string[]; documentIds: string[]; sourceIds: string[];
  nextEvidence?: string; userProposal?: string;
}
export const researchDate = ledger.checkedAt;
export const resolutionInputs: ResolutionInput[] = ledger.inputs;
export const researchSources = [
  ...sources.map(s => ({ id: s.id, title: s.title, url: s.url, author: s.author, type: s.kind, checkedAt: s.accessedAt, finding: s.notes ?? "Catalog specification reference." })),
  ...derivatives.sources.map(s => ({ id: `derivative:${s.id}`, title: s.title, url: s.url, author: s.sourceType.startsWith("manufacturer") ? "Manufacturer" : "Brand / independent research", type: s.sourceType, checkedAt: s.checkedAt, finding: s.finding }))
];
export const researchSourceById = new Map(researchSources.map(s => [s.id, s]));
const catalog: ResearchFilm[] = filmStocks.map(f => ({ ...f, scope: "catalog" }));
const supplements: ResearchFilm[] = [
  { id: "kodak_tmax_100", name: "Kodak T-MAX 100", manufacturer: "Kodak", process: "B&W · D-76 test", formats: [], description: "Article supplement. Published resolving power and approximate MTF50 refer to the documented developer and test conditions.", scope: "supplement" },
  { id: "kodak_tmax_400", name: "Kodak T-MAX 400", manufacturer: "Kodak", process: "B&W · D-76 test", formats: [], description: "Supplemental black-and-white film record. Published resolving power is usable; the selected curve does not cross MTF50.", scope: "supplement" },
  { id: "adox_cms20_ii", name: "ADOX CMS 20 II PRO", manufacturer: "ADOX", process: "B&W · ADOTECH IV", formats: [], description: "Article supplement. Its laboratory high-contrast target result requires the dedicated development conditions.", scope: "supplement" }
];
// Keep the IDs in the research ledger, including the article-only CMS record.
supplements[2].id = ledger.supplementalFilmIds.find(id => id.includes("cms")) ?? supplements[2].id;
const cineProducts = derivatives.supplementary.flic_cine_color.products;
const cineFilms: ResearchFilm[] = cineProducts.map(p => ({
  id: `flic_cine_color_${p.kodak35mmCode}`, name: p.product, manufacturer: "Flic Film", process: p.process,
  formats: ["35mm"], generation: "Catalog marks no longer being produced; retail batch unestablished",
  description: p.resolutionUse, scope: "product-line"
}));
export const researchFilms = [...catalog, ...supplements, ...cineFilms];
export const researchFilmById = new Map(researchFilms.map(f => [f.id, f]));
const labels: Record<string, string> = {
  "strong-base-candidate": "Strong base-stock evidence",
  "no-single-base-established": "Proposed base · unresolved",
  "base-undisclosed": "Base undisclosed",
  "strong-sampled-roll-evidence": "Strong sampled-roll evidence",
  "probable-not-manufacturer-certified": "Probable rebrand",
  "exact-stock-unresolved": "Exact stock unresolved",
  "no-mainstream-identity-established": "No mainstream identity established",
  "family-confirmed-exact-coating-unresolved": "Family variant confirmed",
  "candidate-only": "Proposed base · unconfirmed",
  "family-confirmed-exact-code-unresolved": "Family confirmed · code unresolved",
  "plausible-exact-code-unconfirmed": "Plausible base · code unconfirmed"
};
const documentMap = new Map(datasheetDocuments.map(d => [d.id, d]));
export const stockRelationships: StockRelationship[] = derivatives.films.map(f => ({
  filmId: f.filmId, candidate: f.candidateStock, label: labels[f.confidence] ?? f.confidence,
  finding: f.finding, established: f.confidence === "family-confirmed-exact-coating-unresolved",
  targetIds: f.filmId === "lomochrome_color_92_sunkissed" ? ["lomochrome_color_92"] :
    f.filmId === "kodak_kodacolor_200" ? ["kodak_colorplus_200"] :
    f.filmId === "kodak_colorplus_200" ? ["kodak_kodacolor_200"] :
    [...new Set(f.candidateDocumentIds.flatMap(id => documentMap.get(id)?.catalogFilmIds ?? []))],
  documentIds: f.candidateDocumentIds, sourceIds: f.sourceIds.map(id => `derivative:${id}`),
  nextEvidence: f.nextEvidenceNeeded, userProposal: "userProposedRelationship" in f ? String(f.userProposedRelationship) : undefined
}));
stockRelationships.push(
  { filmId: "flic_elektra_100", candidate: "Kodak AEROCOLOR IV 2460", label: "Manufacturer-confirmed respool", finding: "Flic names Aerocolor IV. Its historical AN-6 chart is base-stock guidance, not a C-41 retail-film measurement.", established: true, targetIds: ["kodak_aerocolor_iv_2460"], documentIds: ["kodak_aerocolor_iv_2460"], sourceIds: ["flic-film-catalog"] },
  { filmId: "ilfochrome_100", candidate: "Kodak EKTACHROME 100D 5294", label: "Manufacturer-confirmed base", finding: "ILFORD Japan identifies Eastman 5294. Current sheet revision and retail batch equivalence remain separate questions.", established: true, targetIds: ["kodak_ektachrome_100d"], documentIds: ["kodak_ektachrome_100d"], sourceIds: ["ilfochrome-japan"] },
  { filmId: "candido_800t", candidate: "Current Reserve: VISION3 500T 5219", label: "Current version confirmed · older sample unresolved", finding: derivatives.supplementary.candido_800t, established: false, targetIds: ["kodak_vision3_500t"], documentIds: ["candido_800_reserve_c41", "candido_800_reserve_ecn2"].filter(id => documentMap.has(id)), sourceIds: ["candido-800-reserve-c41-sheet", "candido-800-reserve-ecn2-sheet"] }
);
for (const [i, p] of cineProducts.entries()) stockRelationships.push({
  filmId: cineFilms[i].id, candidate: `${p.baseStock} / ${p.kodak35mmCode}`, label: "Manufacturer-confirmed respool",
  finding: "Flic explicitly names the Kodak VISION3 base and ECN-2 process. The archived Kodak sheet is a base-stock reference; the Flic retail roll was not independently measured.",
  established: true, targetIds: p.document.id ? [p.document.id] : [], documentIds: [p.document.id], sourceIds: ["derivative:flic-catalog"]
});
export const relationshipByFilmId = new Map(stockRelationships.map(r => [r.filmId, r]));
export const criteria: { id: Criterion; label: string; explanation: string }[] = [
  { id: "MTF50", label: "MTF50", explanation: "Frequency where contrast transfer falls to 50%. Graph readings are approximate; ranges span color-layer curves, not confidence bounds." },
  { id: "low", label: "Low contrast", explanation: "Published resolving power for a 1.6:1 test target. This is a different test from MTF50." },
  { id: "high", label: "High contrast", explanation: "Published resolving power for a 1000:1 target. A laboratory target can reveal much finer detail than an ordinary scene." },
  { id: "MTF10", label: "Partial MTF10", explanation: "Only the identified layer reaches 10% in the published plot. No complete film-wide MTF10 result is available; missing tails are not extrapolated." }
];
export function matchesCriterion(input: ResolutionInput, criterion: Criterion) {
  return criterion === "low" ? input.criterion === "resolving-power-target" && input.testObjectContrast === "1.6:1" :
    criterion === "high" ? input.criterion === "resolving-power-target" && input.testObjectContrast === "1000:1" :
    criterion === "MTF10" ? input.criterion === "MTF10-partial-layer" : input.criterion === "MTF50";
}
export interface ResolutionResult { input: ResolutionInput; basis: "product" | "base" | "conditional"; note: string; }
export function getResolution(filmId: string, criterion: Criterion, scope: EvidenceScope = "product", candidateId?: string): ResolutionResult | undefined {
  const own = resolutionInputs.find(i => i.filmId === filmId && !i.proxy && matchesCriterion(i, criterion));
  if (own) return { input: own, basis: "product", note: own.processingConditions };
  if (scope === "product") return;
  const proxy = resolutionInputs.find(i => i.filmId === filmId && i.proxy && matchesCriterion(i, criterion));
  if (proxy) return { input: proxy, basis: "base", note: proxy.proxyConditions ?? "Underlying-stock reference; not independently measured retail performance." };
  const relation = relationshipByFilmId.get(filmId);
  if (!relation) return;
  if (!relation.established && scope !== "conditional") return;
  const target = candidateId && relation.targetIds.includes(candidateId) ? candidateId : relation.targetIds[0];
  const input = resolutionInputs.find(i => i.filmId === target && !i.proxy && matchesCriterion(i, criterion));
  if (!input) return;
  return { input, basis: relation.established ? "base" : "conditional", note: `${relation.label}. ${relation.finding} Source stock: ${researchFilmById.get(target)?.name ?? target}, ${researchFilmById.get(target)?.process ?? "process unestablished"}. ${researchFilmById.get(target)?.generation ?? "Source generation: see the PDF edition."} Source conditions: ${input.processingConditions}` };
}
export function calculateSampling(r: number, width: number, height: number) {
  if (![r, width, height].every(v => Number.isFinite(v) && v > 0)) return null;
  return { megapixels: width * height * (2 * r) ** 2 / 1e6, widthPixels: width * 2 * r, heightPixels: height * 2 * r, ppi: 25.4 * 2 * r };
}
export function formatRange(values: number[], digits = 1) {
  const format = (v: number) => v.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
  return values[0] === values[1] ? format(values[0]) : `${format(values[0])}–${format(values[1])}`;
}
export function inputLabel(i: ResolutionInput) {
  return i.criterion === "resolving-power-target" ? `Resolving power · ${i.testObjectContrast}` : i.criterion === "MTF10-partial-layer" ? `Partial MTF10 · ${(i.visibleCurveLabels ?? []).join(", ")}` : "Approximate MTF50";
}
export function evidenceLabel(r: ResolutionResult) {
  return r.basis === "conditional" ? "Conditional base-stock scenario" : r.basis === "base" ? "Base-stock estimate" : r.input.derivation === "manufacturer-published-number" ? "Published resolving power" : "Approximate graph reading";
}
export function publicDocumentPath(path: string | null) {
  if (!path) return;
  return path.startsWith("static/") ? path.slice(6) : path.startsWith("research/film-resolution/documents/") ? `/research-assets/documents/${path.split("/").pop()}` : undefined;
}
export function getResearchDocuments(id: string) {
  const record = getFilmDocumentation(id);
  const inputFiles = resolutionInputs.filter(i => i.filmId === id).map(i => i.sourceFile);
  return datasheetDocuments.filter(d => (d.catalogFilmIds as string[]).includes(id) || d.id === record?.documentId || inputFiles.includes(d.repositoryPath) || ((researchFilmById.get(id)?.scope === "product-line" || id === "candido_800t") && relationshipByFilmId.get(id)?.documentIds.includes(d.id)));
}
export function getCandidateDocuments(id: string) {
  const r = relationshipByFilmId.get(id);
  return datasheetDocuments.filter(d => r?.documentIds.includes(d.id));
}
export function documentationSummary(id: string) {
  const review = getFilmDocumentation(id);
  return review ? documentationLabels[review.status] : researchFilmById.get(id)?.scope === "product-line" ? "Underlying-stock reference" : getResearchDocuments(id).length ? "Research supplement reference" : "No matching document";
}
export function resolutionSummary(id: string) {
  const own = resolutionInputs.filter(i => i.filmId === id && !i.proxy);
  if (own.some(i => i.derivation === "manufacturer-published-number")) return "Published resolving power";
  if (own.length) return "Approximate MTF reading";
  if (resolutionInputs.some(i => i.filmId === id && i.proxy) || (relationshipByFilmId.get(id)?.established && relationshipByFilmId.get(id)?.targetIds.some(t => resolutionInputs.some(i => i.filmId === t)))) return "Base-stock estimate";
  return "Resolution unavailable";
}
export function sourcesForFilm(id: string) {
  const film = filmStocks.find(f => f.id === id);
  const review = getFilmDocumentation(id);
  const rel = relationshipByFilmId.get(id);
  const inputUrls = resolutionInputs.filter(i => i.filmId === id).map(i => i.sourceUrl);
  const ids = new Set([...(film?.specificationSourceIds ?? []), ...(review?.checkedSourceIds ?? []), ...(rel?.sourceIds ?? [])]);
  return researchSources.filter(s => ids.has(s.id) || inputUrls.includes(s.url));
}
export const researchCounts = {
  catalog: catalog.length, downloads: catalog.filter(f => getResearchDocuments(f.id).some(d => publicDocumentPath(d.repositoryPath))).length,
  productInputs: catalog.filter(f => resolutionInputs.some(i => i.filmId === f.id && !i.proxy)).length,
  baseEstimates: catalog.filter(f => resolutionInputs.some(i => i.filmId === f.id && i.proxy)).length,
  gaps: catalog.filter(f => getResearchDocuments(f.id).length === 0).length
};

export function sourcePageUrl(input: ResolutionInput) { return `${publicDocumentPath(input.sourceFile) ?? input.sourceUrl}${input.page ? `#page=${input.page}` : ""}`; }

export function getDocumentCapability(id: string) { return ledger.documentAssessments.find(d => d.id === id); }
