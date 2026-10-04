import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve, relative } from "node:path";
import { datasheetDocuments, datasheetDocumentById, filmDocumentation } from "../src/lib/data/datasheetAudit";
import type { FilmDatasheet } from "../src/lib/data/datasheets";

/** The reviewed manifest pins both document bytes and film bindings independently. */
export function validateDatasheets(root: string, films: { id: string; specificationSourceIds: string[] }[], sheets: Record<string, FilmDatasheet>, sourceIds: Set<string>): string[] {
  const errors: string[] = [];
  const fail = (s: string) => errors.push(s);
  const filmIds = new Set(films.map((f) => f.id));
  const paths = new Set<string>();
  const hashes = new Map<string, string>();
  const textHashes = new Map<string, string>();
  if (datasheetDocumentById.size !== datasheetDocuments.length) fail("Duplicate document IDs");
  for (const doc of datasheetDocuments) {
    const path = resolve(root, doc.repositoryPath);
    if (!/^(static\/datasheets|research\/film-resolution\/documents)\/[\w.-]+\.pdf$/.test(doc.repositoryPath)) fail(`Unexpected PDF path: ${doc.repositoryPath}`);
    if (paths.has(doc.repositoryPath)) fail(`Duplicate document path: ${doc.repositoryPath}`);
    paths.add(doc.repositoryPath);
    if (!/^https:\/\//.test(doc.sourceUrl) || !doc.verifiedAt || !doc.publisher) fail(`${doc.id}: missing document provenance`);
    if (!/^[a-f0-9]{64}$/.test(doc.normalizedTextSha256) || !doc.identityChecks.length || doc.pageCount < 1) fail(`${doc.id}: missing PDF content review`);
    for (const check of doc.identityChecks) if (check.page < 1 || check.page > doc.pageCount || !check.allOf.length) fail(`${doc.id}: invalid identity page`);
    for (const id of doc.catalogFilmIds) if (!filmIds.has(id)) fail(`${doc.id}: unknown covered film ${id}`);
    for (const [map, hash, label] of [[hashes, doc.sha256, "bytes"], [textHashes, doc.normalizedTextSha256, "text"]] as const) {
      const duplicate = map.get(hash);
      if (duplicate) fail(`Duplicate PDF ${label}: ${duplicate} and ${doc.repositoryPath}; share the canonical file`);
      map.set(hash, doc.repositoryPath);
    }
    if (!existsSync(path)) { fail(`Reviewed PDF missing: ${doc.repositoryPath}`); continue; }
    const bytes = readFileSync(path);
    if (bytes.subarray(0, 5).toString() !== "%PDF-" || !bytes.subarray(-2048).includes(Buffer.from("%%EOF"))) fail(`Invalid PDF envelope: ${doc.repositoryPath}`);
    if (bytes.length !== doc.fileSizeBytes) fail(`Reviewed PDF size changed: ${doc.repositoryPath}`);
    if (createHash("sha256").update(bytes).digest("hex") !== doc.sha256) fail(`Reviewed PDF checksum changed: ${doc.repositoryPath}; investigate contents before updating the manifest`);
  }
  // Explicit generated public copies share the reviewed canonical document and checksum.
  for (const doc of datasheetDocuments) {
    if (!("publicPath" in doc) || typeof doc.publicPath !== "string") continue;
    if (!/^\/research-assets\/documents\/[\w.-]+\.pdf$/.test(doc.publicPath)) { fail(`Unexpected public PDF path: ${doc.publicPath}`); continue; }
    const publicPath = `static${doc.publicPath}`;
    paths.add(publicPath);
    const path = resolve(root, publicPath);
    if (!existsSync(path)) { fail(`Reviewed public PDF missing: ${publicPath}`); continue; }
    if (createHash("sha256").update(readFileSync(path)).digest("hex") !== doc.sha256) fail(`Reviewed public PDF checksum changed: ${publicPath}`);
  }
  const skip = new Set([".git", "node_modules", ".svelte-kit", ".vercel"]);
  function visit(dir: string) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = resolve(dir, entry.name);
      if (entry.isDirectory() && !skip.has(entry.name)) visit(path);
      else if (entry.isFile() && /\.pdf$/i.test(entry.name) && !paths.has(relative(root, path))) fail(`Unreviewed PDF: ${relative(root, path)}`);
    }
  }
  visit(root);
  for (const film of films) {
    const review = filmDocumentation[film.id];
    if (!review) { fail(`${film.id}: missing datasheet investigation outcome`); continue; }
    if (!review.reason || !/^\d{4}-\d{2}-\d{2}$/.test(review.checkedAt) || !review.checkedSourceIds.length) fail(`${film.id}: incomplete investigation`);
    for (const id of review.checkedSourceIds) if (!sourceIds.has(id)) fail(`${film.id}: unknown investigation source ${id}`);
    const sheet = sheets[film.id];
    if (!review.documentId) {
      if (sheet || !["not-located", "source-unavailable", "unverified"].includes(review.status)) fail(`${film.id}: unresolved investigation incorrectly offers a PDF`);
      continue;
    }
    const doc = datasheetDocumentById.get(review.documentId);
    if (!doc || !sheet) { fail(`${film.id}: missing reviewed download`); continue; }
    if (!doc.catalogFilmIds.includes(film.id) || doc.repositoryPath !== `static${sheet.path}`) fail(`${film.id}: PDF belongs to a different film than the reviewed binding`);
    if (sheet.filmId !== film.id || sheet.path !== `/datasheets/${sheet.filename}` || sheet.fileSizeBytes !== doc.fileSizeBytes || sheet.sourceUrl !== doc.sourceUrl) fail(`${film.id}: datasheet metadata disagrees with reviewed document`);
    if (sheet.documentKind !== review.status) fail(`${film.id}: misleading datasheet scope`);
    if (review.status === "underlying-stock-reference") {
      if (!review.identitySourceId || !sourceIds.has(review.identitySourceId) || !review.checkedSourceIds.includes(review.identitySourceId)) fail(`${film.id}: shared stock reference lacks first-party identity evidence`);
    } else if (sheet.documentKind !== doc.kind) fail(`${film.id}: document type mismatch`);
  }
  for (const id of Object.keys(filmDocumentation)) if (!filmIds.has(id)) fail(`Investigation for unknown film: ${id}`);
  for (const id of Object.keys(sheets)) if (!filmIds.has(id)) fail(`Datasheet for unknown film: ${id}`);
  return errors;
}
