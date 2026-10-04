# Film specifications, resolution and digital sampling equivalents

Research checked **2 October 2026**. Scope: every one of the **60 film entries in the website catalog**, plus **T-MAX 400**, which occurs in the repository’s photo folders and FilmBench labels. T-MAX 100 and ADOX CMS 20 II are additional subjects from the supplied November 2024 article; they were not added to the website’s color-film catalog. The existing FilmBench work and photo assets were left intact.

**Using the supplied article’s calculation:** `MP = W_mm × H_mm × (2 × R_cycles/mm)² / 1,000,000`. The [calculation input report](calculation-inputs.md) now assesses all **45 audited PDFs**, identifies the documents/pages supplying R, and calculates **46 labeled equivalents**. **20 catalog films** have their own usable inputs and **2** have confirmed base-stock estimates. Results retain their low/high-contrast or MTF50/MTF10 criterion and assumed frame dimensions. The [23-film deep search](../datasheets/deep-research.md) added four PDF references for three stocks; 20 download gaps remain. None of the additions supplies a direct R input.

Start with [calculation-inputs.md](calculation-inputs.md) for the current input-readiness assessment, [calculation-inputs.json](calculation-inputs.json) for the full data, and [additional-mtf-estimates.json](additional-mtf-estimates.json) for six newly digitized Fuji MTF50 curves, T-MAX threshold checks and four visible partial-layer MTF10 crossings. The original source investigation and twelve Kodak MTF50 readings are documented below.

## What was found

| Coverage across the 60 catalog entries | Count | Meaning |
|---|---:|---|
| Product-specific technical data | 29 | Exposure/processing data and curves; many sheets do not include spatial resolution |
| Historical manufacturer sheet from a third-party archive | 1 | Pro Image 100, July 1997; current coating equivalence is unproven |
| Product guides | 6 | Five Lomography guides and the SantaColor distributor sheet; no numeric spatial resolution found |
| Family/version guides | 2 | Purple family guide and current Candido 800 Reserve guidance; tested-product generation unconfirmed |
| Confirmed underlying-stock references | 2 | Elektra/Aerocolor and Japanese ILFOCHROME/Eastman 5294; retail performance not separately measured |
| Product-page evidence or unresolved documentation | 20 | A qualifying technical PDF was not located/retrieved; this does not prove none exists |

There are now **40 mapped PDF references** in the site, using 38 unique film-reference documents. ILFOCHROME and Elektra link canonical base-stock files with explicit underlying-stock labels. See the [complete PDF and datasheet audit](../datasheets/README.md). The research records source URLs, dates, PDF page counts, SHA-256 fingerprints and HTTP/browser outcomes; the follow-up checks 48 distinct URLs. This is a documented search, not a claim that every historical edition or every regional specification has been discovered.

For resolution specifically: **8 catalog products have published resolving-power numbers; 12 additional stocks have MTF curves digitized approximately here; 2 have confirmed base-stock MTF references; 38 have no quantitative spatial-resolution figure located.** Six of the eight products with published numbers also now have digitized MTF50, giving **18 catalog stocks with MTF50 inputs**. Published values are manufacturer claims, not independent measurements of your rolls. `null` means unknown/unestablished, never zero.

The complete machine-readable ledger is [catalog.json](catalog.json). Fetch successes and failures are in [source-checks.json](source-checks.json). Every catalog entry appears in the table below.

## Corrections to the existing PDF collection

- The four VISION3 downloads were identical copies of **PCN082225**, a backing-transition notice. They now contain separate **March 2026 AHU-generation technical sheets** with RGB MTF, granularity and sensitometry. The notice remains available as contextual documentation. The current [Kodak 50D resource page](https://www.kodak.com/en/motion/product/camera-films/50d-5203-7203/resources/) and corresponding stock resource pages supply the actual technical PDFs.
- Current **FUJIFILM 200** previously duplicated historical **C200**, and current **FUJIFILM 400** duplicated historical **Superia X-TRA 400**. They now have product-specific **AF3-0261E** and **AF3-0262E** sheets. The 400 download’s filename mentions SUPERIA, but its cover identifies FUJIFILM 400; the [current US specification page](https://www.fujifilm.com/us/en/consumer/films/consumer-film/fujifilm-400/specifications) links it. Product identity is determined from the document and linking page, not the filename.
- **SantaColor 100** had an Aerocolor PDF presented as its own specification. Its [supplier page](https://santa1000.com/santacolor-100) describes a US-made aerial stock but does not name Aerocolor IV 2460. The unsupported assignment and redundant file were removed. This does not assert SantaColor is a different emulsion; it means the identity was not established.
- **Elektra 100** can retain an explicitly labeled *underlying-stock reference*: [Flic’s current catalog](https://flicfilm.ca/film-paper/) directly identifies respoolled KODAK Aerocolor IV. Its historical aerial sheet is not a separate measurement of a C-41 retail roll. The obsolete catalog URL returned 404 and was corrected.
- Added missing EKTACHROME 100D, Pro Image archival data, five Lomography guides, and the manufacturer-linked Phoenix II PDF. Corrected Fujifilm publication codes from the actual sheets, removed invented Wolfen/HARMAN publication codes, and retained explicit revision dates where printed. Added regional ILFORD and Candido references without assigning unverified quantitative performance.

Historical duplicate hashes are retained in [previous-document-audit.json](previous-document-audit.json). Equal PDF hashes establish identical documents; they do not establish identical films.

## What “resolution” means here

**Resolving power** is the finest target pattern judged distinguishable under a specified test. A 1000:1 black/white target is much easier to distinguish than a 1.6:1 low-contrast pattern. Contrast, development, exposure, observer criteria and measurement method must accompany the number. The [ISO 6328 overview](https://www.iso.org/standard/22022.html) describes a photographic-material resolving-power test; it is not a digital camera rating.

**MTF** describes contrast transfer versus spatial frequency. MTF50 is the frequency at which response falls to 50%; it is neither the finest detectable detail nor the same measurement as a resolving-power target. Color films have separate layer curves. Their minimum/maximum frequencies are a layer envelope, not a statistical confidence interval or one overall film score. [Kodak’s filmmaker reference guide](https://www.kodak.com/content/products-brochures/Film/kodak-essential-reference-guide-for-filmmakers.pdf) explains the role of film MTF and the other components of the imaging chain.

**Grain, RMS granularity and Print Grain Index are not resolution.** A granularity measurement depends on density and measuring aperture. There is no supported conversion from Gold’s PGI or a film’s ISO number to lp/mm or megapixels. Characteristic curves describe density versus exposure; spectral curves describe wavelength response. Neither is spatial MTF.

**Units need care.** A cycle/line pair contains a dark bar and a light interval. Two individual line widths correspond to one line pair. [Image Engineering’s explanation](https://www.image-engineering.de/en/resources/image-quality/resolution/) distinguishes sampling, line pairs, line widths and response measurements. Fujifilm and Kodak resolving-power tables use the wording `lines/mm`; the tables below retain it and make the conventional line-pair interpretation explicit. This audit did not obtain Fujifilm’s underlying test-target definition. If a number instead counts *individual alternating line widths*, halve it before using the lp/mm formula: the resulting MP count is **four times smaller**. That sensitivity is retained in the JSON. The Kodak MTF axes explicitly state `cycles/mm`; the ADOX sheet explicitly states `Lp/mm`.

## Published resolving-power figures

**The MP columns below apply the article’s calculation to a 24 × 36 mm frame, assuming the published resolving-power counts mean line-pair cycles.** Low/high columns refer to **test-object contrast**, not confidence bounds, exposure latitude or MTF50. No low-contrast value is borrowed for current Fujifilm products.

| Film | Published at 1.6:1 | Published at 1000:1 | 35mm sampling MP, low / high | Source |
|---|---:|---:|---:|---|
| Fujicolor C200 (historical) | 50 | 125 | 8.64 / 54.00 | [manufacturer PDF p. 5](https://asset.fujifilm.com/www/pl/files/2019-09/cce1e1943550fc3e76c22411066f0100/films_c200_datasheet_01.pdf) |
| Fujicolor Superia X-TRA 400 (historical) | 50 | 125 | 8.64 / 54.00 | [manufacturer PDF p. 5](https://asset.fujifilm.com/www/pl/files/2019-09/af234c58ab3d3b67b41cde22b1155309/films_superia-xtra400_datasheet_01.pdf) |
| Fujicolor PRO 400H (historical) | 50 | 125 | 8.64 / 54.00 | [manufacturer PDF p. 7](https://asset.fujifilm.com/www/pl/files/2019-09/d68b00b13f1b6234629342317be9cf2b/films_pro-400h_datasheet_01.pdf) |
| Fujichrome Velvia 50 | 80 | 160 | 22.12 / 88.47 | [manufacturer PDF p. 7](https://asset.fujifilm.com/www/pl/files/2019-09/3d88b84d7cbd43d8c3a32ca72d107ae4/films_velvia-50_datasheet_01.pdf) |
| Fujichrome Velvia 100 | 80 | 160 | 22.12 / 88.47 | [manufacturer PDF p. 8](https://asset.fujifilm.com/www/pl/files/2019-09/0eb6f2c8057e9e186e6975edf8d493ae/films_velvia-100_datasheet_01.pdf) |
| Fujichrome Provia 100F | 60 | 140 | 12.44 / 67.74 | [manufacturer PDF p. 6](https://asset.fujifilm.com/www/pl/files/2019-09/4ca5dfc19ecbea6b26c635b5079d6ff3/films_provia-100f_datasheet_01.pdf) |
| Fujifilm 200 | Not published here | 125 | — / 54.00 | [manufacturer US page](https://www.fujifilm.com/us/en/consumer/films/consumer-film/fujifilm-200/specifications) |
| Fujifilm 400 | Not published here | 125 | — / 54.00 | [manufacturer US page](https://www.fujifilm.com/us/en/consumer/films/consumer-film/fujifilm-400/specifications) |
| Kodak T-MAX 100 † | 63 | 200 | 13.72 / 138.24 | [manufacturer PDF p. 8](https://www.kodakprofessional.com/sites/default/files/wysiwyg/pro/resources/f4016_TMax_100.pdf) |
| Kodak T-MAX 400 † | 50 | 200 | 8.64 / 138.24 | [manufacturer PDF p. 7](https://www.kodakprofessional.com/sites/default/files/wysiwyg/pro/resources/f4043_TMax_400.pdf) |
| ADOX CMS 20 II PRO / ADOTECH IV † | Not published here | 800 | — / 2211.84 | [manufacturer PDF p. 2](https://www.fotoimpex.de/shop/images/products/media/30945_5_PDF-Datasheet.pdf) |

† T-MAX 400 is in repository photo/FilmBench labels; T-MAX 100 and CMS 20 II are article supplements. T-MAX numbers refer to the documented D-76, 20 °C test; they are not transferable to any developer or older generation. CMS 20 II PRO’s sheet specifies 800 **lp/mm at 1000:1** and discusses its dedicated ADOTECH IV system. Its 2,211.84 MP conversion is a laboratory-target sampling calculation, not a 2.2-gigapixel ordinary photograph.

The numerical records, processing qualifiers, original units, conditional 56 × 67 mm calculations and alternate line-width interpretation are in [published-resolving-power.json](published-resolving-power.json).

## Approximate MTF50 readings

The following values were **derived here**, not stated as numeric MTF50 specifications by Kodak. Seven vector graphs were sampled from PDF paths; five raster graphs were read using calibrated horizontal probes around the 50% grid. Values are shown to one decimal for traceability, not as a claim of measurement accuracy. Formal uncertainty is unknown. Small differences, and overlapping layer envelopes, cannot establish a stock ranking.

The MP column applies the same formula **at the MTF50 response threshold**. This gives a calculated equivalent at that criterion; it should be compared with other MTF50 results rather than the high-contrast resolving-power MP table. Real images can retain useful high-contrast detail above MTF50.

| Film / document | Approximate layer envelope at MTF50, cycles/mm | Conditional 35mm sampling MP at MTF50 | Reading method / PDF page |
|---|---:|---:|---|
| [Kodak Portra 160](../../static/datasheets/kodak_portra_160.pdf) | ~35.0–65.9 | ~4.2–15.0 | Vector curves; p. 4 |
| [Kodak Portra 400](../../static/datasheets/kodak_portra_400.pdf) | ~39.6–72.5 | ~5.4–18.1 | Vector curves; p. 4 |
| [Kodak Portra 800](../../static/datasheets/kodak_portra_800.pdf) | ~33.8–72.9 | ~4.0–18.4 | Vector curves; p. 5 |
| [Kodak Ektar 100](../../static/datasheets/kodak_ektar_100.pdf) | ~35.6–55.2 | ~4.4–10.5 | Vector curves; p. 4 |
| [Kodak Ektachrome E100](../../static/datasheets/kodak_ektachrome_e100.pdf) | ~28.6–45.5 | ~2.8–7.2 | Vector curves; p. 3 |
| [Kodak AEROCOLOR IV 2460](../../static/datasheets/kodak_aerocolor_iv_2460.pdf) | ~23.6–38.9 | ~1.9–5.2 | Vector curves; p. 5 |
| [Kodak VERITA 200D 5206/7206](../../static/datasheets/kodak_verita_200d.pdf) | ~30.4–44.4 | ~3.2–6.8 | Vector curves; p. 3 |
| [Kodak VISION3 50D](../../static/datasheets/kodak_vision3_50d.pdf) | ~34.5–44.3 | ~4.1–6.8 | Raster envelope; p. 3 |
| [Kodak VISION3 200T](../../static/datasheets/kodak_vision3_200t.pdf) | ~37.5–66.5 | ~4.9–15.3 | Raster envelope; p. 3 |
| [Kodak VISION3 250D](../../static/datasheets/kodak_vision3_250d.pdf) | ~33.4–63.5 | ~3.9–13.9 | Raster envelope; p. 3 |
| [Kodak VISION3 500T](../../static/datasheets/kodak_vision3_500t.pdf) | ~33.5–61.1 | ~3.9–12.9 | Raster envelope; p. 3 |
| [Kodak EKTACHROME 100D 5294/7294](../../static/datasheets/kodak_ektachrome_100d.pdf) | ~26.6–46.0 | ~2.4–7.3 | Raster envelope; p. 2 |

Aerocolor’s result is from the **October 2009 aerial-film/AN-6 reference**. The VISION3 curves are **March 2026 AHU/ECN-2** evidence. A 24 × 36 mm conversion for these motion/aerial stocks is an illustrative still-frame area assumption, rather than their cinema camera gate size. The [current calculation table](calculation-inputs.md) includes **ILFOCHROME and Elektra as labeled base-stock estimates**, with their identity references and processing differences retained.

These original files contain MTF50 readings. The [additional threshold audit](additional-mtf-estimates.json) supplies four visible partial-layer MTF10 crossings and records where curves stop above 10%. No missing tail is extrapolated. Coordinates, hashes, chart pages and methods are retained in all three evidence files; the scripts reproduce the calculations.

![Twelve manufacturer chart excerpts with approximate 50% crossings](mtf-chart-audit.png)

Pink marks show the 50% threshold and calculated intersections/envelope. The raster curves may overlap; their envelope does not identify every layer independently. Inspect the linked PDFs for the full axes, process conditions and legends.

The six historical Fujifilm stocks in the resolving-power table publish MTF charts (C200 p. 6, Superia p. 6, PRO 400H p. 8, Velvia 50 p. 8, Velvia 100 p. 8, Provia p. 6). Their single curves are now digitized in [additional-mtf-estimates.json](additional-mtf-estimates.json), alongside the T-MAX threshold checks. They supplement the directly stated low/high-contrast values.

## The conversion, with assumptions visible

For a rectangular image area **W × H millimetres**, a spatial frequency **R line pairs/cycles per millimetre**, and **s samples per cycle**:

```text
samples across width  = W × s × R
samples across height = H × s × R
sampling megapixels   = W × H × (s × R)² / 1,000,000
sampling PPI          = 25.4 × s × R
```

For the ideal two-sample Nyquist boundary (`s = 2`), a 24 × 36 mm image gives `MP = 0.003456 × R²`. A 56 × 67 mm image gives `MP = 0.015008 × R²`.

Two samples/cycle is a theoretical sampling boundary for a band-limited signal. An exact-Nyquist pattern is phase-sensitive; sufficient sampling and anti-aliasing require margin in real capture. Three or four samples/cycle may be a useful oversampling choice, but produces **2.25× or 4× as many pixels** as the two-sample calculation, without creating additional scene detail. No universal “3–4×” optimal scanner setting is established for every film/scanner by these documents.

| Assumed frequency R, cycles/mm | Ideal PPI at 2 samples/cycle | 24 × 36 mm grid, MP | 56 × 67 mm grid, MP |
|---:|---:|---:|---:|
| 30 | 1,524 | 3.11 | 13.51 |
| 50 | 2,540 | 8.64 | 37.52 |
| 60 | 3,048 | 12.44 | 54.03 |
| 80 | 4,064 | 22.12 | 96.05 |
| 100 | 5,080 | 34.56 | 150.08 |
| 125 | 6,350 | 54.00 | 234.50 |
| 160 | 8,128 | 88.47 | 384.20 |
| 200 | 10,160 | 138.24 | 600.32 |

These are **frequency scenarios**, not measured typical results, stock ratings, or an assertion that a particular stock is sold in 6×7-compatible 120 format. Camera gates differ; use the measured image aperture. Film format increases the sampled area, not necessarily the emulsion’s cycles/mm. Lens performance can also change with format, focal length, aperture and magnification.

[Sampling scenarios JSON](sampling-scenarios.json) includes full-frame and half-frame 35mm, illustrative 6×4.5/6×6/6×7/6×9 apertures, and nominal 8×10 dimensions. For a given spatial frequency, 56 × 67 mm has about **4.34×** the sampling area of 24 × 36 mm; 18 × 24 mm half-frame has half the area.

## Scanner pixels versus recovered detail

```text
file MP = W_mm × H_mm × (sampling_PPI / 25.4)² / 1,000,000
```

| Requested sampling PPI | 24 × 36 mm file, MP | 56 × 67 mm file, MP |
|---:|---:|---:|
| 2,400 | 7.71 | 33.50 |
| 3,200 | 13.71 | 59.55 |
| 4,000 | 21.43 | 93.05 |
| 6,000 | 48.21 | 209.36 |
| 8,000 | 85.71 | 372.20 |
| 12,000 | 192.85 | 837.45 |

The camera/scanner’s actual optical MTF, focus, film flatness, illumination, noise and processing determine useful recovered detail. Software interpolation, pixel dimensions or a commanded DPI value do not establish optical resolution. Large scans can contain useful grain/rendering information without all pixels representing separate subject detail. Three RGB channels are not three times the spatial megapixels.

## Audit of the supplied article

| Article claim | Assessment and correction |
|---|---|
| Fuji Color 200, 125 lp/mm, about 54 MP | Arithmetic works for 24 × 36 mm if 125 represents cycles/mm. Name is ambiguous: distinguish historical C200 from current FUJIFILM 200. Their respective primary documents/pages publish a 1000:1 resolving-power figure; this is not a normal-scene camera rating. |
| C200 specification link | The pasted C200 link points to **VELVIA 50**, not C200. Replace it with the actual C200 sheet in the table above. |
| “Fuji Velvia 400H”, 160 lines/mm | Product-name error: **Velvia 50** and **PRO 400H** are different films. Velvia 50 publishes 80/160; PRO 400H publishes 50/125 for low/high target contrast. |
| Velvia 50, about 88.5 MP | Correct high-contrast sampling arithmetic under the line-pair assumption. Its low-contrast figure converts to about **22.1 MP**, demonstrating why the contrast condition must be stated. |
| T-MAX 100, 200 lp/mm, about 138 MP | Correct high-contrast sampling arithmetic under the standard resolving-power interpretation. Kodak also publishes **63** at 1.6:1, corresponding to about **13.7 MP** under the same conversion. State D-76/20 °C and the test conditions. |
| CMS 20 II, 800 lp/mm, 2,211 MP | Manufacturer-authored CMS 20 II PRO / ADOTECH IV sheet explicitly specifies **800 lp/mm at 1000:1**. Arithmetic is about **2,211.84 MP**. It is not demonstrated ordinary-photograph or digital-camera equivalence. Dedicated processing and full-system optics matter. |
| Kodak reports only print grain | Incorrect as a general statement. PORTRA, EKTAR, E100, VISION3, VERITA and Aerocolor sheets include MTF. T-MAX publishes numeric resolving power as well. Gold/UltraMax PGI cannot fill missing MTF. |
| 6×7 at 100 lp/mm = 150 MP | Correct conditional arithmetic at **56 × 67 mm**: **150.08 MP**. It does not prove that any particular film/lens/scan system reaches 100 cycles/mm. |
| “Realistically 25–150 MP” for medium-speed 6×7 negatives | No controlled, stock-specific benchmark supplied. Retain only as an explicitly unsupported broad assertion, or remove it. A scenario table is reproducible; an asserted typical range is not established here. |
| 6×7 at 12,000 DPI produces 837 MP | Approximately correct **file-size arithmetic**: **837.45 MP** for the assumed image area. A file of that size is not proof of 837 MP of scene detail. |
| 8×10 at 200 lp/mm resolves 8 gigapixels | Conditional sampling arithmetic is **8.258 gigapixels** for nominal 203.2 × 254 mm dimensions. Real exposed aperture is smaller and no 8×10 stock/system capability is established by the example. |
| Film can outperform most digital cameras, including 60 MP cameras | Not established by comparing laboratory film limits with camera pixel counts. Requires a matched end-to-end test at a defined response/noise criterion. Neither a universal superiority claim nor its reverse follows from this research. |

The [Vitale preservation paper](https://cool.culturalheritage.org/videopreservation/library/estimating_on-film_image_resolution_v8.pdf) is useful historical context for image-chain losses, not a modern batch-specific benchmark for these 60 products. Its system-resolution approximations must not be treated as exact general laws. The Cacreeks compilation and discussion forums are discovery aids; original manufacturer documents control the numeric claims here. The article’s 2024 date also predates the retrieved 2026 motion-film editions.

## Complete catalog coverage

“Unknown” below means no defensible quantitative spatial-resolution estimate was established from the retrieved evidence. It does not mean poor film. The document labels distinguish technical sheets, instructions, historical/family material and underlying-stock references. Local PDF links and original publisher URLs are both provided; product-page-only entries link to their best retrieved reference.

| Catalog film | Documentation / original source | Resolution evidence | Qualification or gap |
|---|---|---|---|
| ADOX Color Mission 200 | [Product information](https://www.fotoimpex.de/shop/filme/adox-color-mission-200.html) | Unknown | Original Color Mission 200 announcement and manufacturer-designated Fotoimpex product page checked; no exact-film PDF located. Linked m.adoxphoto.com microsite could not be inspected because certificate verification failed. Helios is a separate product. |
| Candido 800T | [Candido 800 Reserve — C-41 Technical Data Sheet (current version reference)](../../static/datasheets/candido_800_reserve_c41.pdf) · [source](https://www.candidocollective.com/s/Candido-800-Reserve-C-41-Technical-Data-Sheet.pdf) | Unknown | Current Candido 800 Reserve C-41 technical sheet, with a separate ECN-2 sheet in supplemental downloads. Current-version reference: same coating generation as the earlier tested Candido 800T is unconfirmed. No spatial MTF or resolving-power value appears in either sheet. |
| CineStill 400Dynamic | [Product page](https://cinestillfilm.com/collections/the-400d-film-family/products/400dynamic-35mm) | Unknown | Current CineStill product page and FAQ describe its own preparation/process. Do not equate this C-41 retail stock with a Kodak ECN-2 base-film MTF. |
| CineStill 50D | [Product page](https://cinestillfilm.com/pages/frequently-asked-questions) | Unknown | Current CineStill product page and FAQ describe its own preparation/process. Do not equate this C-41 retail stock with a Kodak ECN-2 base-film MTF. |
| CineStill 800T | [Product page](https://cinestillfilm.com/pages/frequently-asked-questions) | Unknown | Current CineStill product page and FAQ describe its own preparation/process. Do not equate this C-41 retail stock with a Kodak ECN-2 base-film MTF. |
| Film Onehundred 100 | [Product information](https://hundred.film/onehundredfilm) | Unknown | Supplier/product identity resolved as Hundred Film 1Hundred: official branding matches the repository image, and product/FAQ pages describe the stock. No downloadable film PDF located. North American emulsion origin and retailer Aerocolor claims do not establish a named base stock. |
| Flic Film Apollo 18 | [Product page](https://flicfilm.ca/film-paper/) | Unknown | Current Flic catalog describes ISO 400 C-41 and 18 full-frame / 36 half-frame exposures. No technical PDF or MTF located. |
| Flic Film Aurora 400 | [Product page](https://flicfilm.ca/film-paper/) | Unknown | Current Flic page mentions Aurora generically; stock-specific Aurora 400 documentation and generation not established. |
| Flic Film Chrome 100 | [Product page](https://flicfilm.ca/film-paper/) | Unknown | Specific current first-party technical sheet not located. Retailers identify a slide stock; unconfirmed base-stock measurements not transferred. |
| Flic Film Elektra 100 | [Base-stock reference](../../static/datasheets/kodak_aerocolor_iv_2460.pdf) · [source](https://www.kodak.com/content/pdfs/amc/KODAK-AEROCOLOR-IV-Negative-Film-2460-datasheet-en.pdf) | Base MTF only; retail unknown | Current Flic catalog explicitly identifies respoolled Kodak Aerocolor IV. Historical base-stock sheet is not a separate measurement of Elektra in a still-photo C-41 workflow. |
| Flic Film Psychedelic 400 | [Product page](https://flicfilm.ca/film-paper/) | Unknown | Specific current first-party technical sheet not located. Historical catalog identity retained; absence from current page is not proof of discontinuation. |
| Fujichrome Provia 100F | [Technical sheet](../../static/datasheets/fujichrome_provia_100f.pdf) · [source](https://asset.fujifilm.com/www/pl/files/2019-09/4ca5dfc19ecbea6b26c635b5079d6ff3/films_provia-100f_datasheet_01.pdf) | Published contrast-target figures | See source-specific contrast or approximate MTF record; this is film-only evidence. |
| Fujichrome Velvia 100 | [Technical sheet](../../static/datasheets/fujichrome_velvia_100.pdf) · [source](https://asset.fujifilm.com/www/pl/files/2019-09/0eb6f2c8057e9e186e6975edf8d493ae/films_velvia-100_datasheet_01.pdf) | Published contrast-target figures | See source-specific contrast or approximate MTF record; this is film-only evidence. |
| Fujichrome Velvia 50 | [Technical sheet](../../static/datasheets/fujichrome_velvia_50.pdf) · [source](https://asset.fujifilm.com/www/pl/files/2019-09/3d88b84d7cbd43d8c3a32ca72d107ae4/films_velvia-50_datasheet_01.pdf) | Published contrast-target figures | See source-specific contrast or approximate MTF record; this is film-only evidence. |
| Fujicolor C200 (historical) | [Technical sheet](../../static/datasheets/fujicolor_c200.pdf) · [source](https://asset.fujifilm.com/www/pl/files/2019-09/cce1e1943550fc3e76c22411066f0100/films_c200_datasheet_01.pdf) | Published contrast-target figures | See source-specific contrast or approximate MTF record; this is film-only evidence. |
| Fujicolor PRO 400H (historical) | [Technical sheet](../../static/datasheets/fujicolor_pro_400h.pdf) · [source](https://asset.fujifilm.com/www/pl/files/2019-09/d68b00b13f1b6234629342317be9cf2b/films_pro-400h_datasheet_01.pdf) | Published contrast-target figures | See source-specific contrast or approximate MTF record; this is film-only evidence. |
| Fujicolor Superia X-TRA 400 (historical) | [Technical sheet](../../static/datasheets/fujicolor_superia_xtra_400.pdf) · [source](https://asset.fujifilm.com/www/pl/files/2019-09/af234c58ab3d3b67b41cde22b1155309/films_superia-xtra400_datasheet_01.pdf) | Published contrast-target figures | See source-specific contrast or approximate MTF record; this is film-only evidence. |
| Fujifilm 200 | [Technical sheet](../../static/datasheets/fujifilm_200.pdf) · [source](https://asset.fujifilm.com/master/americas/files/2022-02/112b0a02e409bdf6b5429648695770a4/fujifilm-200-speed-film_data-sheet.pdf) | Published contrast-target figures | Current US specification page publishes 125 lines/mm at 1000:1; stock-specific sheet retrieved. No low-contrast figure borrowed from older C200/Superia. |
| Fujifilm 400 | [Technical sheet](../../static/datasheets/fujifilm_400.pdf) · [source](https://www.ishootfujifilm.com/uploads/SUPERIA%20400%20Data%20Sheet.pdf) | Published contrast-target figures | Current US specification page publishes 125 lines/mm at 1000:1; stock-specific sheet retrieved. No low-contrast figure borrowed from older C200/Superia. |
| Harman Phoenix 200 | [Technical sheet](../../static/datasheets/harman_phoenix_200.pdf) · [source](https://www.harmanphoto.co.uk/amfile/file/download/file/1963/product/2143/?___from_store=harman_photo_uk&___store=harman_photo_brochure) | Unknown | Original Phoenix sheet is distinct from Phoenix II. No quantitative sharpness or MTF found. |
| Harman Phoenix II 200 | [Technical sheet](../../static/datasheets/harman_phoenix_ii_200.pdf) · [source](https://www.harmanphoto.co.uk/amfile/file/download/file/1968/product/2208/) | Unknown | Improvement claims and characteristic curves are not numeric resolving-power measurements. |
| Harman Red 125 | [Technical sheet](../../static/datasheets/harman_red_125.pdf) · [source](https://www.harmanphoto.co.uk/amfile/file/download/file/1965/product/2170/) | Unknown | Redscale exposure/processing guidance; altered orientation does not justify importing normal Phoenix resolution. |
| Harman Switch Azure 125 | [Technical sheet](../../static/datasheets/harman_switch_azure_125.pdf) · [source](https://www.harmanphoto.co.uk/amfile/file/download/file/1969/product/2229/) | Unknown | False-color processing guidance; spectral and characteristic curves are not spatial MTF. |
| ILFOCHROME 100 | [Base-stock reference](../../static/datasheets/kodak_ektachrome_100d.pdf) · [source](https://www.kodak.com/content/products-brochures/motion-picture/KODAK-EKTACHROME-100D-5294-7294-technical-information.pdf) | Base MTF only; retail unknown | ILFORD Japan explicitly identifies Eastman 5294. EKTACHROME 100D sheet can guide the underlying stock; retail respool performance remains unmeasured. Not still-camera E100 or historical Ilfochrome print media. |
| ILFOCOLOR Vintage Tone 400 Plus | [ILFORD ILFOCOLOR Vintage Tone 400+ Technical Data Sheet (V2)](../../static/datasheets/ilfocolor_vintage_400_plus.pdf) · [source](https://ilfocolor.com/wp-content/uploads/2024/09/datasheet_ILFORD_VintageTone400_V2.pdf) | Unknown | Exact 10 September 2024 V2 manufacturer sheet downloaded through the browser and visually/content verified. It has a density/log-exposure characteristic curve, not spatial MTF or a resolving-power value. |
| ILFOCOLOR Vivid 400 | [Product information](https://ilford.co.jp/photo/post-1930/) | Unknown | Global catalog inspected successfully in the browser; Japanese product and launch pages checked. No exact Vivid 400 technical PDF located. Vintage Tone 400+ is a different product and is not substituted. |
| Kodak AEROCOLOR IV 2460 | [Technical sheet](../../static/datasheets/kodak_aerocolor_iv_2460.pdf) · [source](https://www.kodak.com/content/pdfs/amc/KODAK-AEROCOLOR-IV-Negative-Film-2460-datasheet-en.pdf) | Approximate MTF50 extracted | October 2009 AS-2652 aerial-film sheet, AN-6 guidance. Ground-photography C-41, exposure and respooling can differ; current supply not established by this sheet. |
| Kodak ColorPlus 200 | [Product page](https://www.kodakprofessional.com/photographers/film) | Unknown | Kodak catalog documents ColorPlus 200. A stock-specific technical PDF with MTF or resolving power was not located. Gold and historical Kodacolor VR are not substitutes. |
| Kodak EKTACHROME 100D 5294/7294 | [Technical sheet](../../static/datasheets/kodak_ektachrome_100d.pdf) · [source](https://www.kodak.com/content/products-brochures/motion-picture/KODAK-EKTACHROME-100D-5294-7294-technical-information.pdf) | Approximate MTF50 extracted | See source-specific contrast or approximate MTF record; this is film-only evidence. |
| Kodak Ektachrome E100 | [Technical sheet](../../static/datasheets/kodak_ektachrome_e100.pdf) · [source](https://www.kodakprofessional.com/sites/default/files/wysiwyg/pro/resources/e4000_ektachrome_100.pdf) | Approximate MTF50 extracted | See source-specific contrast or approximate MTF record; this is film-only evidence. |
| Kodak EKTACOLOR PRO 160 | [Product page](https://www.kodak.com/en/still-film/product/professional/ektacolor/ektacolor-pro-160-film/) | Unknown | Current Kodak product page retrieved; a product-specific quantitative technical sheet was not located. Do not assume equality with Portra. |
| Kodak EKTACOLOR PRO 400 | [Product page](https://www.kodak.com/en/still-film/product/professional/ektacolor/ektacolor-pro-400-film/) | Unknown | Current Kodak product page retrieved; a product-specific quantitative technical sheet was not located. Do not assume equality with Portra. |
| Kodak EKTACOLOR PRO 800 | [Product page](https://www.kodak.com/en/still-film/product/professional/ektacolor/ektacolor-pro-800-film/) | Unknown | Current Kodak product page retrieved; a product-specific quantitative technical sheet was not located. Do not assume equality with Portra. |
| Kodak Ektar 100 | [Technical sheet](../../static/datasheets/kodak_ektar_100.pdf) · [source](https://www.kodakprofessional.com/sites/default/files/2025-07/e4046.pdf) | Approximate MTF50 extracted | See source-specific contrast or approximate MTF record; this is film-only evidence. |
| Kodak Gold 200 | [Technical sheet](../../static/datasheets/kodak_gold_200.pdf) · [source](https://www.kodakprofessional.com/sites/default/files/wysiwyg/pro/resources/E7022_Gold_200.pdf) | Unknown | Print Grain Index and sensitometric curves are supplied; neither is a spatial-resolution number. |
| Kodak KODACOLOR 100 | [Product page](https://www.kodak.com/en/still-film/product/consumer/kodacolor-100-film/) | Unknown | Current Kodak product page retrieved; a product-specific quantitative technical sheet was not located. Do not assume equality with Pro Image or ColorPlus. |
| Kodak KODACOLOR 200 | [Product page](https://www.kodak.com/en/still-film/product/consumer/kodacolor-200-film/) | Unknown | Current Kodak product page retrieved; a product-specific quantitative technical sheet was not located. Do not assume equality with Pro Image or ColorPlus. |
| Kodak Portra 160 | [Technical sheet](../../static/datasheets/kodak_portra_160.pdf) · [source](https://www.kodakprofessional.com/sites/default/files/2025-07/e4051.pdf) | Approximate MTF50 extracted | See source-specific contrast or approximate MTF record; this is film-only evidence. |
| Kodak Portra 400 | [Technical sheet](../../static/datasheets/kodak_portra_400.pdf) · [source](https://www.kodakprofessional.com/sites/default/files/2025-07/e4050.pdf) | Approximate MTF50 extracted | See source-specific contrast or approximate MTF record; this is film-only evidence. |
| Kodak Portra 800 | [Technical sheet](../../static/datasheets/kodak_portra_800.pdf) · [source](https://www.kodakprofessional.com/sites/default/files/2025-07/e4040.pdf) | Approximate MTF50 extracted | See source-specific contrast or approximate MTF record; this is film-only evidence. |
| Kodak Pro Image 100 | [Historical sheet](../../static/datasheets/kodak_pro_image_100.pdf) · [source](https://analogfilm.space/assets/kodak-proimage-100.n3IH3y40.pdf) | Unknown | July 1997 manufacturer sheet is available from a mirror. Historical guidance only; PGI is not resolution. |
| Kodak UltraMax 400 | [Technical sheet](../../static/datasheets/kodak_ultramax_400.pdf) · [source](https://www.kodakprofessional.com/sites/default/files/wysiwyg/pro/resources/E7023_max_400.pdf) | Unknown | Print Grain Index and sensitometric curves are supplied; neither is a spatial-resolution number. |
| Kodak VERITA 200D 5206/7206 | [Technical sheet](../../static/datasheets/kodak_verita_200d.pdf) · [source](https://www.kodak.com/content/pdfs/motion/KODAK-VERITA-200D-5206-7206-technical-information.pdf) | Approximate MTF50 extracted | See source-specific contrast or approximate MTF record; this is film-only evidence. |
| Kodak VISION3 200T | [Technical sheet](../../static/datasheets/kodak_vision3_200t.pdf) · [source](https://www.kodak.com/content/products-brochures/motion-picture/KODAK-VISION3-200T-5213-7213-technical-information.pdf) | Approximate MTF50 extracted | March 2026 AHU-generation ECN-2 sheet with RGB MTF. Do not apply to an unidentified remjet generation or C-41 respool. |
| Kodak VISION3 250D | [Technical sheet](../../static/datasheets/kodak_vision3_250d.pdf) · [source](https://www.kodak.com/content/products-brochures/motion-picture/KODAK-VISION3-250D-5207-7207-technical-information.pdf) | Approximate MTF50 extracted | March 2026 AHU-generation ECN-2 sheet with RGB MTF. Do not apply to an unidentified remjet generation or C-41 respool. |
| Kodak VISION3 500T | [Technical sheet](../../static/datasheets/kodak_vision3_500t.pdf) · [source](https://www.kodak.com/content/products-brochures/motion-picture/KODAK-VISION3-5219-7219-technical-information.pdf) | Approximate MTF50 extracted | March 2026 AHU-generation ECN-2 sheet with RGB MTF. Do not apply to an unidentified remjet generation or C-41 respool. |
| Kodak VISION3 50D | [Technical sheet](../../static/datasheets/kodak_vision3_50d.pdf) · [source](https://www.kodak.com/content/products-brochures/motion-picture/KODAK-VISION3-50D-5203-7203-technical-information.pdf) | Approximate MTF50 extracted | March 2026 AHU-generation ECN-2 sheet with RGB MTF. Do not apply to an unidentified remjet generation or C-41 respool. |
| LomoChrome Classicolor 200 | [Product page](https://shop.lomography.com/us/lomochrome-classicolor-35-mm-iso-200) | Unknown | Product/family page retrieved; a generation-specific technical sheet with numeric resolution or MTF was not located. |
| LomoChrome Color '92 Sun-kissed | [Product page](https://shop.lomography.com/us/lomochrome-color-92-sun-kissed-35-mm-iso-400) | Unknown | Product/family page retrieved; a generation-specific technical sheet with numeric resolution or MTF was not located. |
| LomoChrome Color ’92 | [Product page](https://shop.lomography.com/us/film/lomochrome-film?film_size=5443) | Unknown | Product/family page retrieved; a generation-specific technical sheet with numeric resolution or MTF was not located. |
| LomoChrome Metropolis | [Product guide](../../static/datasheets/lomochrome_metropolis.pdf) · [source](https://cdn.downloads.lomography.com/downloads/lomochrome-metropolis-film-guide.pdf) | Unknown | Manufacturer guidance retrieved; no quantitative spatial resolution located. |
| LomoChrome Purple Pétillant | [Historical family guide](../../static/datasheets/lomochrome_purple.pdf) · [source](https://cdn.downloads.lomography.com/downloads/lomochrome-purple-film-guide.pdf) | Unknown | The retrieved guide identifies the Purple family; it does not establish the catalog Pétillant coating generation. Family reference only. |
| LomoChrome Turquoise | [Product guide](../../static/datasheets/lomochrome_turquoise.pdf) · [source](https://cdn.downloads.lomography.com/downloads/turquoise-film-guide.pdf) | Unknown | Manufacturer guidance retrieved; no quantitative spatial resolution located. |
| Lomography Color Negative 100 | [Product guide](../../static/datasheets/lomography_color_100.pdf) · [source](https://cdn.downloads.lomography.com/downloads/color-negative-100-film-guide.pdf) | Unknown | Manufacturer guidance retrieved; no quantitative spatial resolution located. |
| Lomography Color Negative 400 | [Product guide](../../static/datasheets/lomography_color_400.pdf) · [source](https://cdn.downloads.lomography.com/downloads/color-negative-400-film-guide.pdf) | Unknown | Manufacturer guidance retrieved; no quantitative spatial resolution located. |
| Lomography Color Negative 800 | [Product guide](../../static/datasheets/lomography_color_800.pdf) · [source](https://cdn.downloads.lomography.com/downloads/color-negative-800-film-guide.pdf) | Unknown | Manufacturer guidance retrieved; no quantitative spatial resolution located. |
| RETO AMBER T640 AHU | [Product page](https://retoproject.com/products/amber-640t-ahu-film-35mm-27exp) | Unknown | Supplier differentiates C-41 EI 640 and ECN-2 EI 500. Processing-specific guidance is not resolution evidence. |
| SantaColor 100 | [SantaColor 100 Professional — Polyphoto distributor specification guide](../../static/datasheets/santacolor_100_distributor_guide.pdf) · [source](https://fotospina.com/wp-content/uploads/2023/07/SantaFilm_SchedaTecnica.pdf) | Unknown | Exact SantaColor 100 Professional specification guide issued by Italian distributor Polyphoto and hosted by Fotospina. Distributor guidance, not a manufacturer resolution measurement. It does not name Aerocolor IV 2460; the rejected base-stock substitution remains excluded. |
| WOLFEN NC400 | [Technical sheet](../../static/datasheets/wolfen_nc400.pdf) · [source](https://filmotec.de/wp-content/uploads/2023/08/Datenblatt-Wolfen-NC400.pdf) | Unknown | Manufacturer exposure and sensitometry sheet; no numeric resolving power or spatial MTF located. |
| WOLFEN NC500 | [Technical sheet](../../static/datasheets/wolfen_nc500.pdf) · [source](https://filmotec.de/wp-content/uploads/2023/04/Datenblatt-Wolfen-NC500.pdf) | Unknown | Manufacturer sheet specifies ISO 400/27, despite the NC500 name. No numeric resolving power or spatial MTF located. |

### Repository photo stock outside the website catalog

**Kodak T-MAX 400** appears in `static/m5_roll055_202403_NYC_kodak400Tmax/` and FilmBench’s stock labels. Its [manufacturer sheet](documents/kodak-tmax-400-sheet.pdf), **F-4043, February 2016**, is archived in this research. Kodak documents 50 at 1.6:1 and 200 at 1000:1 with D-76/20 °C, and publishes MTF on p. 7. The sheet does not prove that the photographed roll used that developer, generation, or achieved that performance. The other three photo-folder stock labels correspond to catalog Gold 200, PRO 400H and PORTRA 400. No film-resolution values were estimated from those photographs.

### Remaining source gaps

- **ILFOCOLOR Vintage Tone 400 Plus:** the global V2 technical PDF was downloaded through the browser after command-line HTTP 403 and is registered. It contains a density/log-exposure curve but no spatial MTF or resolving-power value.
- **Onehundred 100:** first-party identity/generation and a technical sheet remain unresolved. Dealer descriptions are inconsistent. An Aerocolor identity or performance was not assumed.
- **ColorPlus, current EKTACOLOR PRO and KODACOLOR:** product references exist; separate quantitative technical sheets were not located. Brand changes do not authorize transferring older-stock measurements.
- **Flic Chrome/Aurora/Psychedelic:** stock-specific current first-party sheets were not found. The present catalog is insufficient to verify every historical edition; absence from it is not proof of discontinuation.
- **CineStill/Candido/RETO and other respools:** backing, preparation and processing can differ. A named base family, identical nominal speed or an anecdotal rebrand claim cannot establish identical end-to-end MTF.
- **Lomography creative editions:** a guide can span a family or older formula. Purple family documentation was not relabeled as a Pétillant measurement; original ’92 and Sun-kissed remain separate.

This work did not contact manufacturers, measure fresh samples, test scanner optical resolution, or benchmark digital cameras. Negative search results are bounded by the recorded sources and retrieval date. Where the remaining sheets cannot be retrieved, a batch-specific manufacturer confirmation or controlled test is needed to advance beyond unknown.

## How to establish practical digital-camera equivalence

A meaningful comparison would specify stock and coating generation/batch, actual frame aperture, exposure and target contrast, lens/aperture, focus, stabilization, developer/process, scanner optics or camera-scan setup, inversion, sharpening and noise. Measure the complete film-and-scan chain, then compare with a specified digital camera under the same subject, framing and output conditions.

Report **MTF50 and a defined lower response threshold such as MTF10**, along with noise/SNR and artifacts, in picture-normalized units. Use luminance and color-channel results rather than selecting only a film’s best layer. Keep raw/unsharpened and finished-output comparisons distinct. Repeat exposures and scans to quantify variation. Match the final print/display dimensions if the question is perceived detail.

For approximately linear, shift-invariant components at a compatible scale, system MTF can be modeled as the product of component MTFs. Film response is nonlinear and noise-dependent, so this is a qualified model, not a license to add resolving-power numbers or apply a universal reciprocal-resolution shortcut. No fixed film-to-camera conversion factor is supported for these products.

## Files and reproduction

| Artifact | Purpose |
|---|---|
| [catalog.json](catalog.json) | Every catalog film, document scope, publisher URL, local PDF, hash, page count, resolution status and explicit unknown camera equivalence |
| [source-checks.json](source-checks.json) | 95 dated retrieval attempts, HTTP failures, final URLs, byte counts, hashes and discovered document links |
| [previous-document-audit.json](previous-document-audit.json) | Original counts and identical-file groups before corrections |
| [published-resolving-power.json](published-resolving-power.json) | Contrast-specific original values, processing conditions, units and conditional sampling calculations |
| [mtf-estimates.json](mtf-estimates.json) | Seven approximate vector-curve extractions with calibrated coordinates and source hashes |
| [raster-mtf-estimates.json](raster-mtf-estimates.json) | Five approximate raster-envelope readings with probe coordinates and source hashes |
| [sampling-scenarios.json](sampling-scenarios.json) | Recalculable frame-area and scan-sampling examples |
| [digitize_mtf.py](digitize_mtf.py), [digitize_raster_mtf.py](digitize_raster_mtf.py) | Reproduce chart-derived calculations; require pdfplumber, pypdf and Pillow (audit versions in [requirements.txt](requirements.txt)) |
| [validate.ts](validate.ts) | Check live catalog coverage, PDF hashes/bytes, evidence links, contrast conditions and arithmetic |
| [documents/](documents/) | Supplemental T-MAX 100/400 and ADOX CMS 20 II PRO manufacturer-authored PDFs |

Run from the repository root:

```sh
python3 research/film-resolution/digitize_mtf.py
python3 research/film-resolution/digitize_raster_mtf.py
bun run research/film-resolution/validate.ts
bun run test
bun run build
```

The PDF calibrations are specific to the archived editions. If source hashes change, inspect the new graphs and recalibrate before reusing the results. Generated decimal precision is computational traceability, not experimental accuracy. Research estimates stay in this directory and do not populate the site’s verified color-rendition calculations or camera-MP fields.

## Verification completed

The catalog/PDF validator passes with 60 films and 40 mapped downloads. The independent research validator covers all 60 catalog entries, all 45 PDF assessments and 46 labeled MP calculations; archived PDF hashes and sampling arithmetic agree. Deep PDF parsing, the six Bun/five Python regressions, Svelte checking and production build are recorded in the [datasheet audit](../datasheets/README.md). These checks are source/document and software validation, not physical film, scanner or digital-camera measurements.

## Underlying-stock relationships

The [20-film derivative investigation](../datasheets/derivatives.md) and [structured evidence](../datasheets/derivative-investigation.json) assess candidate mainstream-stock relationships. Family ancestry, sampled-roll similarity and an exact manufacturer stock-code declaration remain separate claims. None of this follow-up promotes a candidate stock measurement into a verified retail-film calculation.
