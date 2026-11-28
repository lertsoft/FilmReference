import audit from "./datasheetDocuments.json";

export type DocumentationStatus = "technical-data" | "product-guide" | "family-guide" | "historical-manufacturer-sheet" | "underlying-stock-reference" | "not-located" | "source-unavailable" | "unverified";
export interface FilmDocumentation {
  status: DocumentationStatus;
  documentId?: string;
  checkedAt: string;
  reason: string;
  checkedSourceIds: string[];
  identitySourceId?: string;
}

export const datasheetDocuments = audit.documents;
export const datasheetDocumentById = new Map(datasheetDocuments.map((doc) => [doc.id, doc]));
export const filmDocumentation: Record<string, FilmDocumentation> = audit.films as Record<string, FilmDocumentation>;
export const datasheetAuditDate = audit.auditedAt;
export const documentationLabels: Record<DocumentationStatus, string> = {
  "technical-data": "Technical datasheet",
  "product-guide": "Film guide",
  "family-guide": "Family guide (edition unconfirmed)",
  "historical-manufacturer-sheet": "Archived datasheet",
  "underlying-stock-reference": "Base-film datasheet",
  "not-located": "No PDF found yet",
  "source-unavailable": "Still checking sources",
  "unverified": "Needs verification",
};

export function getFilmDocumentation(filmId: string): FilmDocumentation | undefined {
  return Object.hasOwn(filmDocumentation, filmId) ? filmDocumentation[filmId] : undefined;
}

const supplementalDocumentIdsByFilmId: Record<string, string[]> = {
  kodak_vision3_50d: ["kodak_vision3_ahu_spec"],
  kodak_vision3_200t: ["kodak_vision3_ahu_spec"],
  kodak_vision3_250d: ["kodak_vision3_ahu_spec"],
  kodak_vision3_500t: ["kodak_vision3_ahu_spec"],
};

export function getSupplementalDocuments(filmId: string) {
  const primaryId = getFilmDocumentation(filmId)?.documentId;
  const explicitIds = supplementalDocumentIdsByFilmId[filmId] ?? [];
  return datasheetDocuments.filter(
    (doc) =>
      doc.id !== primaryId &&
      (((doc.catalogFilmIds as string[]).includes(filmId) && doc.purpose === "supplemental-guide") ||
        explicitIds.includes(doc.id)),
  );
}

export function getReferenceDocuments() {
  return datasheetDocuments.filter((doc) => doc.purpose === "reference-target" || doc.purpose === "historical-reference");
}
