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
  { id: "kodak_tmax_100", name: "Kodak T-MAX 100", manufacturer: "Kodak", process: "B&W · D-76 test", formats: [], description: "B&W benchmark film. Published resolving power and MTF50 readings apply to Kodak's documented D-76 developer test.", scope: "supplement" },
  { id: "kodak_tmax_400", name: "Kodak T-MAX 400", manufacturer: "Kodak", process: "B&W · D-76 test", formats: [], description: "B&W benchmark film. Published resolving power is usable, though the published MTF curve doesn't drop to 50% in the plotted range.", scope: "supplement" },
  { id: "adox_cms20_ii", name: "ADOX CMS 20 II PRO", manufacturer: "ADOX", process: "B&W · ADOTECH IV", formats: [], description: "Ultra-high-resolution B&W benchmark. Its lab resolving power depends on using ADOX's dedicated ADOTECH IV developer.", scope: "supplement" }
];
// Keep the IDs in the research ledger, including the article-only CMS record.
supplements[2].id = ledger.supplementalFilmIds.find(id => id.includes("cms")) ?? supplements[2].id;
const cineProducts = derivatives.supplementary.flic_cine_color.products;
const cineFilms: ResearchFilm[] = cineProducts.map(p => ({
  id: `flic_cine_color_${p.kodak35mmCode}`, name: p.product, manufacturer: "Flic Film", process: p.process,
  formats: ["35mm"], generation: "Marked as discontinued in Flic's catalog; exact retail batch unknown",
  description: p.resolutionUse, scope: "product-line"
}));
export const researchFilms = [...catalog, ...supplements, ...cineFilms];
export const researchFilmById = new Map(researchFilms.map(f => [f.id, f]));
const labels: Record<string, string> = {
  "strong-base-candidate": "Strong base-film match",
  "no-single-base-established": "Suspected base (unconfirmed)",
  "base-undisclosed": "Base film undisclosed",
  "strong-sampled-roll-evidence": "Strong roll-test evidence",
  "probable-not-manufacturer-certified": "Likely rebrand (unconfirmed)",
  "exact-stock-unresolved": "Exact base film unknown",
  "no-mainstream-identity-established": "No known mainstream base",
  "family-confirmed-exact-coating-unresolved": "Same family (version unconfirmed)",
  "candidate-only": "Suspected base (unconfirmed)",
  "family-confirmed-exact-code-unresolved": "Family confirmed (code unknown)",
  "plausible-exact-code-unconfirmed": "Likely base (code unknown)"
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
  { filmId: "flic_elektra_100", candidate: "Kodak AEROCOLOR IV 2460", label: "Confirmed respool", finding: "Flic names Aerocolor IV as the base film. Keep in mind Kodak's AN-6 aerial chart is a base-film reference, not a C-41 test of Flic's roll.", established: true, targetIds: ["kodak_aerocolor_iv_2460"], documentIds: ["kodak_aerocolor_iv_2460"], sourceIds: ["flic-film-catalog"] },
  { filmId: "ilfochrome_100", candidate: "Kodak EKTACHROME 100D 5294", label: "Confirmed base film", finding: "ILFORD Japan identifies Eastman 5294 as the base film, though exact batch age and coating version aren't specified.", established: true, targetIds: ["kodak_ektachrome_100d"], documentIds: ["kodak_ektachrome_100d"], sourceIds: ["ilfochrome-japan"] },
  { filmId: "candido_800t", candidate: "Current Reserve: VISION3 500T 5219", label: "Current version confirmed · older roll unconfirmed", finding: derivatives.supplementary.candido_800t, established: false, targetIds: ["kodak_vision3_500t"], documentIds: ["candido_800_reserve_c41", "candido_800_reserve_ecn2"].filter(id => documentMap.has(id)), sourceIds: ["candido-800-reserve-c41-sheet", "candido-800-reserve-ecn2-sheet"] }
);
for (const [i, p] of cineProducts.entries()) stockRelationships.push({
  filmId: cineFilms[i].id, candidate: `${p.baseStock} / ${p.kodak35mmCode}`, label: "Confirmed respool",
  finding: "Flic names the Kodak VISION3 base film and ECN-2 chemistry. The Kodak datasheet is a base-film reference—the Flic retail roll itself wasn't tested separately.",
  established: true, targetIds: p.document.id ? [p.document.id] : [], documentIds: [p.document.id], sourceIds: ["derivative:flic-catalog"]
});
export const relationshipByFilmId = new Map(stockRelationships.map(r => [r.filmId, r]));
export const criteria: { id: Criterion; label: string; explanation: string }[] = [
  { id: "MTF50", label: "MTF50", explanation: "Where contrast drops to 50% on the MTF chart. Readings are approximate, and ranges show the spread across red, green, and blue layers." },
  { id: "low", label: "Low contrast", explanation: "Manufacturer resolving power on a 1.6:1 test target—closer to everyday contrast than a 1000:1 lab chart." },
  { id: "high", label: "High contrast", explanation: "Manufacturer resolving power on a 1000:1 lab target—shows maximum theoretical detail rather than typical real-world contrast." },
  { id: "MTF10", label: "Partial MTF10", explanation: "Only the listed color layer reaches 10% inside the published graph, so this isn't a full-film MTF10 score." }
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
  return r.basis === "conditional" ? "Suspected base film" : r.basis === "base" ? "Base-film estimate" : r.input.derivation === "manufacturer-published-number" ? "Published figure" : "Read from MTF graph";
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
  return review ? documentationLabels[review.status] : researchFilmById.get(id)?.scope === "product-line" ? "Base-film datasheet" : getResearchDocuments(id).length ? "Reference sheet" : "No matching PDF";
}
export function resolutionSummary(id: string) {
  const own = resolutionInputs.filter(i => i.filmId === id && !i.proxy);
  if (own.some(i => i.derivation === "manufacturer-published-number")) return "Published figure";
  if (own.length) return "Read from MTF graph";
  if (resolutionInputs.some(i => i.filmId === id && i.proxy) || (relationshipByFilmId.get(id)?.established && relationshipByFilmId.get(id)?.targetIds.some(t => resolutionInputs.some(i => i.filmId === t)))) return "Base-film estimate";
  return "No resolution data";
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
