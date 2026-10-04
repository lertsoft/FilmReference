#!/usr/bin/env python3
"""Verify PDF contents, restore reviewed downloads, or stage source investigations.

Never rewrites the reviewed manifest or promotes candidates to film downloads.
Requires pypdf. Network operations are opt-in via --restore / --investigate.
"""
import argparse
import concurrent.futures
import hashlib
import html
import io
import json
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path

try:
    from pypdf import PdfReader
except ImportError:
    raise SystemExit("PDF audit requires pypdf. Use the bundled workspace Python or install scripts/requirements-datasheets.txt.")

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = ROOT / "src/lib/data/datasheetDocuments.json"
SKIP = {".git", "node_modules", ".svelte-kit", ".vercel"}


def digest(data):
    return hashlib.sha256(data).hexdigest()


def normalize(text):
    return re.sub(r"[^a-z0-9]", "", text.lower())


def inspect_pdf(data, doc=None):
    if not data.startswith(b"%PDF-"):
        raise ValueError("Response is not a PDF (possibly an HTML error page)")
    reader = PdfReader(io.BytesIO(data))
    if reader.is_encrypted and not reader.decrypt(""):
        raise ValueError("Encrypted PDF requires manual review")
    pages = [page.extract_text() or "" for page in reader.pages]
    if not pages or not any(normalize(p) for p in pages):
        raise ValueError("No extractable PDF identity; render/OCR and manually review before registration")
    text_hash = digest(normalize("\n".join(pages)).encode())
    if doc:
        if len(pages) != doc["pageCount"]:
            raise ValueError("Page count differs from reviewed document")
        for check in doc["identityChecks"]:
            # Check a specific page: comparison labels elsewhere do not prove identity.
            page = normalize(pages[check["page"] - 1])
            missing = [s for s in check["allOf"] if normalize(s) not in page]
            if missing:
                raise ValueError(f"Wrong PDF identity on page {check['page']}: missing {missing}")
        if text_hash != doc["normalizedTextSha256"]:
            raise ValueError("Extracted PDF text changed; inspect the content before repinning")
    return {"pageCount": len(pages), "normalizedTextSha256": text_hash,
            "identityExcerpt": " ".join(pages[min(1, len(pages)-1) if doc is None else doc['identityChecks'][0]['page']-1].split())[:900]}


def pdf_paths():
    # Directory traversal excludes generated/dependency trees and symlinks.
    def visit(path):
        for p in sorted(path.iterdir()):
            if p.is_symlink():
                continue
            if p.is_dir() and p.name not in SKIP:
                yield from visit(p)
            elif p.is_file() and p.suffix.lower() == ".pdf":
                yield p
    return list(visit(ROOT))


def verify(manifest):
    errors, rows, hashes, text_hashes = [], [], {}, {}
    registered = {d["repositoryPath"] for d in manifest["documents"]}
    for doc in manifest["documents"]:
        if doc.get("publicPath"):
            public_path = doc["publicPath"]
            if not re.fullmatch(r"/research-assets/documents/[\w.-]+\.pdf", public_path):
                errors.append(f"Unexpected public PDF path: {public_path}")
                continue
            relative = "static" + public_path
            registered.add(relative)
            path = ROOT / relative
            if not path.exists() or digest(path.read_bytes()) != doc["sha256"]:
                errors.append(f"Reviewed public PDF checksum changed or missing: {relative}")
    for p in pdf_paths():
        relative = p.relative_to(ROOT).as_posix()
        if relative not in registered:
            errors.append(f"Unreviewed PDF: {relative}")
    for doc in manifest["documents"]:
        name = doc["repositoryPath"]
        try:
            data = (ROOT / name).read_bytes()
            sha = digest(data)
            if sha != doc["sha256"] or len(data) != doc["fileSizeBytes"]:
                raise ValueError("Bytes differ from the reviewed hash/size")
            info = inspect_pdf(data, doc)
            for seen, value, kind in [(hashes, sha, "bytes"), (text_hashes, info["normalizedTextSha256"], "normalized text")]:
                if value in seen:
                    raise ValueError(f"Duplicate PDF {kind}: also stored at {seen[value]}")
                seen[value] = name
            rows.append({"path": name, "sha256": sha, **info})
        except Exception as exc:
            errors.append(f"{name}: {exc}")
    return {"checkedAt": datetime.now(timezone.utc).isoformat(), "documents": rows, "errors": errors}


class DocumentLinks(HTMLParser):
    """Capture normal PDFs plus extensionless manufacturer download endpoints."""
    def __init__(self):
        super().__init__()
        self.links = set()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag != "a":
            return
        url = attrs.get("href", "")
        label = " ".join(value for value in attrs.values() if isinstance(value, str))
        if ".pdf" in url.lower() or "/amfile/file/download/" in url or ("/get/" in url and re.search(r"film.guide\.pdf", label.lower())):
            self.links.add(url)


def fetch(url):
    request = urllib.request.Request(url, headers={"User-Agent": "FilmReference datasheet audit/1.0"})
    with urllib.request.urlopen(request, timeout=30) as response:
        # Film documents are small. Bound memory and refuse oversized unrelated responses.
        data = response.read(32 * 1024 * 1024 + 1)
        if len(data) > 32 * 1024 * 1024:
            raise ValueError("Response exceeds 32 MiB review limit")
        return data, {"status": response.status, "finalUrl": response.url,
                      "contentType": response.headers.get("Content-Type", ""),
                      "fileSizeBytes": len(data), "sha256": digest(data)}


def restore(manifest):
    """Restore only the immutable reviewed documents; do not accept changed URLs' bytes."""
    errors, restored, kept = [], [], []
    for doc in manifest["documents"]:
        path = ROOT / doc["repositoryPath"]
        if path.is_file():
            data = path.read_bytes()
            if digest(data) == doc["sha256"]:
                kept.append(doc["id"])
                continue
            errors.append(f"{doc['id']}: existing file differs; preserved for investigation")
            continue
        try:
            data, _ = fetch(doc["sourceUrl"])
            if digest(data) != doc["sha256"] or len(data) != doc["fileSizeBytes"]:
                raise ValueError("Source changed; stage a candidate and inspect before accepting")
            inspect_pdf(data, doc)
            path.parent.mkdir(parents=True, exist_ok=True)
            # Exclusive creation protects against a concurrent writer.
            with path.open("xb") as out:
                out.write(data)
            restored.append(doc["id"])
        except Exception as exc:
            errors.append(f"{doc['id']}: {exc}")
    return {"restored": restored, "alreadyPresent": kept, "errors": errors}


def investigate(input_data, manifest, output):
    output.mkdir(parents=True, exist_ok=True)
    checked = datetime.now(timezone.utc).isoformat()
    sources = {s["id"]: s for s in input_data["sources"]}
    ids = {sid for film in manifest["films"].values() for sid in film["checkedSourceIds"]}
    targets = {}
    for sid in sorted(ids):
        if sources[sid]["kind"] != "video":
            url = sources[sid]["url"]
            targets.setdefault(url, {"url": url, "sourceIds": []})["sourceIds"].append(sid)
    for doc in manifest["documents"]:
        targets.setdefault(doc["sourceUrl"], {"url": doc["sourceUrl"], "sourceIds": []})
    targets.setdefault("https://cdn.downloads.lomography.com/downloads/", {"url": "https://cdn.downloads.lomography.com/downloads/", "sourceIds": []})
    known_hashes = {doc["sha256"]: doc["id"] for doc in manifest["documents"]}
    known_text = {doc["normalizedTextSha256"]: doc["id"] for doc in manifest["documents"]}

    def check(target):
        row = {**target, "checkedAt": checked}
        try:
            data, info = fetch(target["url"])
            row.update(info)
            if data.startswith(b"%PDF-"):
                info = inspect_pdf(data)
                row.update(info)
                row["matchesDocumentId"] = known_hashes.get(row["sha256"]) or known_text.get(info["normalizedTextSha256"])
                if not row["matchesDocumentId"]:
                    path = output / "candidates" / (row["sha256"] + ".pdf")
                    path.parent.mkdir(exist_ok=True)
                    if not path.exists():
                        path.write_bytes(data)
                    row["candidatePath"] = str(path)
                    row["reviewRequired"] = "Check film, speed, generation, process and publisher; never infer identity from the URL or filename."
            else:
                parser = DocumentLinks()
                parser.feed(data.decode("utf-8", errors="replace"))
                row["documentLinks"] = sorted({urllib.parse.urljoin(row["finalUrl"], html.unescape(u)) for u in parser.links})
                row["outcome"] = "linked-documents" if row["documentLinks"] else "no-pdf-linked-on-this-page"
        except urllib.error.HTTPError as exc:
            row.update(status=exc.code, error=str(exc), outcome="source-unavailable")
        except Exception as exc:
            row.update(error=str(exc), outcome="source-unavailable-or-invalid")
        return row

    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        first = list(pool.map(check, targets.values()))
        links = {u for r in first for u in r.get("documentLinks", []) if urllib.parse.urlparse(u).scheme == "https"}
        second = list(pool.map(check, [{"url": u, "sourceIds": []} for u in sorted(links - targets.keys())]))
    rows = sorted(first + second, key=lambda r: r["url"])
    result = {"checkedAt": checked, "sources": rows,
              "policy": "Fetched candidates stay in the investigation folder. No automatic film mappings or manifest updates. A page with no link is not proof that a datasheet does not exist."}
    (output / "source-checks.json").write_text(json.dumps(result, indent=2) + "\n")
    return {"checkedSources": len(rows), "stagedCandidates": len({r["sha256"] for r in rows if r.get("candidatePath")}), "unavailableSources": len([r for r in rows if r.get("error")]), "report": str(output / "source-checks.json"), "errors": []}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    modes = parser.add_mutually_exclusive_group()
    modes.add_argument("--restore", action="store_true", help="Download only missing reviewed PDFs; refuse changed bytes")
    modes.add_argument("--investigate", type=Path, metavar="INPUT_JSON", help="Check exported film/source catalog and stage new PDF candidates")
    parser.add_argument("--output", type=Path, help="Report path (verify) or investigation folder (--investigate)")
    args = parser.parse_args()
    manifest = json.loads(MANIFEST.read_text())
    if args.investigate:
        if not args.output:
            parser.error("--investigate requires --output; use a temporary folder outside the repo for unreviewed PDFs")
        if args.output.resolve().is_relative_to(ROOT):
            parser.error("Investigation candidates must stay outside the repo until manually reviewed")
        result = investigate(json.loads(args.investigate.read_text()), manifest, args.output)
    elif args.restore:
        result = restore(manifest)
    else:
        result = verify(manifest)
        if args.output:
            args.output.parent.mkdir(parents=True, exist_ok=True)
            args.output.write_text(json.dumps(result, indent=2) + "\n")
    if result["errors"]:
        print("PDF audit failed:\n- " + "\n- ".join(result["errors"]), file=sys.stderr)
        return 1
    if "documents" in result:
        print(f"PDF audit passed: {len(result['documents'])} unique documents; page identities, full text and SHA-256 agree.")
    else:
        print(json.dumps(result, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
