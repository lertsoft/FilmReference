import { researchFilmById, type Criterion, type EvidenceScope } from "./filmResearch";
export function readResearchState(params: URLSearchParams) {
  const validFilm = (id: string | null, fallback: string) => id && researchFilmById.has(id) ? id : fallback;
  const bounded = (key: string, fallback: number) => {
    const raw = params.get(key);
    const value = raw === null ? fallback : Number(raw);
    return Number.isFinite(value) ? Math.max(10, Math.min(100, value)) : fallback;
  };
  const criteria = ["MTF50", "low", "high", "MTF10"];
  const scopes = ["product", "base", "conditional"];
  const views = ["films", "resolution", "family", "sources"];
  const first = validFilm(params.get("film1"), "kodak_portra_400");
  const secondDefault = first === "fujichrome_velvia_50" ? "kodak_portra_400" : "fujichrome_velvia_50";
  const requestedSecond = validFilm(params.get("film2"), secondDefault);
  const second = requestedSecond === first ? secondDefault : requestedSecond;
  const filmIds = [...new Set([first, second, validFilm(params.get("film3"), "")].filter(Boolean))];
  return {
    filmIds, width: bounded("width", 36), height: bounded("height", 24),
    criterion: (criteria.includes(params.get("criterion") ?? "") ? params.get("criterion") : "MTF50") as Criterion,
    scope: (scopes.includes(params.get("scope") ?? "") ? params.get("scope") : "product") as EvidenceScope,
    view: views.includes(params.get("view") ?? "") ? params.get("view")! : "films",
    family: validFilm(params.get("family"), "cinestill_800t"),
    query: params.get("q") ?? "", manufacturer: params.get("manufacturer") ?? "all",
    process: params.get("process") ?? "all", documents: params.get("documents") ?? "all",
    relationship: params.get("relationship") ?? "all", resolution: params.get("resolution") ?? "all",
    supplements: params.get("supplements") === "1"
  };
}
