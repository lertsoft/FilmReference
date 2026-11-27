# PARVEC Part 1 Video & Frame Verification (2026-11-24)

Re-checked [`Every 35mm Film Color Science Explained - Part 1`](https://www.youtube.com/watch?v=AVFTtE-8C94) (2,113s, uploaded 2025-11-12) and the [@parvec](https://www.youtube.com/@parvec/videos) channel plus [parvec.es](https://www.parvec.es/35-mm-color-science-project) on **2026-11-24**.

## Part 2 & Raw Data Status

- **Part 2:** Not published on `@parvec` as of 2026-11-24 (creator has shared updates that Part 2 charts were photographed; subsequent channel uploads cover *I Tested Every Hundred Film Roll* and *Explaining the COLOR of HUNDRED FILM*).
- **Raw data:** `parvec.es/35-mm-color-science-project` still provides the free Lightroom preset pack and poster; no raw SpyderCHECKR 24 per-patch measurement table has been published.

## Timestamp & Spoken Delta Verification (Part 1)

| Film | Chapter in Video | Archived Evidence Timestamp | Spoken / Chart Metric | Verification Result |
|---|---|---:|---|---|
| CineStill 50D | 09:16–10:36 (`556–636s`) | `567s` (`9:27`) | Qualitative + vectorscope only | Confirmed |
| Kodak Ektar 100 | 10:36–11:39 (`636–699s`) | `645s` (`10:45`) | Qualitative + vectorscope only | Confirmed |
| 1Hundred Film (`film_onehundred_100`) | 11:39–13:45 (`699–825s`) | `708s` (`11:48`) | Qualitative + vectorscope only | Confirmed; frame title reads `"1 Hundred Film"` |
| Kodak Pro Image 100 | 13:45–14:41 (`825–881s`) | `859s` (`14:19`) | Excluded (`-`) from ranking (`13:50`) | Confirmed; PARVEC notes exposure/development issue |
| Kodak Portra 160 | 14:41–15:44 (`881–944s`) | `891s` (`14:51`) | Qualitative + vectorscope only | Confirmed |
| Kodak ColorPlus 200 | 15:44–16:40 (`944–1000s`) | `964s` (`16:04`) | `~8%` (`1741s`) | Confirmed; ranking chart is titled `"Mean Absolute Difference in %"`, so direction stays unresolved |
| Kodak Gold 200 | 16:40–17:34 (`1000–1054s`) | `1042s` (`17:22`) | Qualitative + vectorscope only | Confirmed |
| Fujifilm 200 | 17:34–19:42 (`1054–1182s`) | `1080s` (`18:00`) | Qualitative + side-by-side scope vs ColorPlus 200 | Confirmed |
| Harman Phoenix 200 | 19:42–21:59 (`1182–1319s`) | `1220s` (`20:20`) | `-16%` (`1762s`) | Confirmed |
| Kodak Portra 400 | 21:59–23:18 (`1319–1398s`) | `1328s` (`22:08`) | `-18%` (`1762s`) | Confirmed |
| Kodak UltraMax 400 | 23:18–24:10 (`1398–1450s`) | `1412s` (`23:32`) | `+7.15%` (`1732s`) | Confirmed; spoken increase vs unsigned Mean Absolute Difference chart (`conflicting`) |
| Lomography Color 400 | 24:10–25:20 (`1450–1520s`) | `1459s` (`24:19`) | `~8.2%` (`1741s`) | Confirmed; direction stays unresolved on Mean Absolute Difference chart |
| LomoChrome Color '92 | 25:20–26:34 (`1520–1594s`) | `1560s` (`26:00`) | `-21%` (`1762s`) | Confirmed |
| Candido 800T | 26:34–27:59 (`1594–1679s`) | `1624s` (`27:04`) | Qualitative + vectorscope only | Confirmed; scope title reads `Candido 800T`, while #10 ranking slot shows Candido + CineStill 800T |

## Vectorscope Frame Geometry Audit

Inspecting the 14 archived `crops/*.jpg` frames uncovered contradictions between the legacy `approximateOverlays` coordinates and the actual PARVEC vectorscope frames:

1. **Harman Phoenix 200 (`1220s`)**: Legacy values (`R=1.6, Y=1.4, G=0.6, C=0.5, B=0.8, M=1.2`) contradicted both the `-16%` drop and the frame itself, where magenta/violet vectors collapse near the origin (`~0.2x`), reds rotate strongly toward orange/yellow, and green/cyan extend close to the outer ring.
2. **Kodak Portra 400 (`1328s`)**: Legacy values (`1.1, 1.2, 1.0, 1.0, 1.0, 1.0`) reflected the pre-audit `+5%` mistake rather than the `-18%` drop and restrained warm/green/cyan vectors (with only deep blue reaching the outer ring).
3. **Kodak Ektar 100 (`645s`)** and **Kodak Gold 200 (`1042s`)**: Legacy values overstated Ektar 100 (`1.5, 1.4, 1.3, 1.3, 1.4, 1.4`) above UltraMax 400 and understated Gold 200's cyan extension.

All 14 `parvec-visual-transcription` overlays were re-measured against the white graticule ring in each archived crop (`research/parvec-part-1/crops/*.jpg`), normalized relative to sector baselines anchored on PARVEC's reported benchmarks (`UltraMax 400` `+7.15%`, `Portra 400` `-18%`). These remain **uncalibrated visual transcriptions** of fixed 60° hue sectors (hue-angle rotation is not captured on radial spokes).
