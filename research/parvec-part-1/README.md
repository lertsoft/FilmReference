# PARVEC Part 1 evidence archive

This directory preserves traceability frames from [PARVEC's film color-science comparison](https://www.youtube.com/watch?v=AVFTtE-8C94). The canonical machine-readable manifest is [`src/lib/data/parvecEvidence.ts`](../../src/lib/data/parvecEvidence.ts).

## Capture policy

- `raw/` contains untouched full-browser captures at the recorded timestamp.
- `crops/` contains crop-only derivatives showing the analysis region. No recoloring, enhancement, or redrawing is permitted.
- Captures are JPEG because the browser capture API returned JPEG bytes. Their extensions, MIME metadata, dimensions, and SHA-256 checksums record that fact rather than claiming lossless PNG provenance.
- `contact-sheet.png` is an internal visual-QA aid, not a measurement source.
- Video pixels must never be sampled as colorimetric measurements. YouTube encoding, compression, display conversion, and browser color management can change them.
- All captures are `pending-review` and live outside `static/`; the website serves timestamped source links until rights clearance is documented.

Run `bun run validate:data` to check the 14 required records, timestamps, evidence links, file signatures, and checksums.
