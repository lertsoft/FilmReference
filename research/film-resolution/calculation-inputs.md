# Documents and inputs for calculated film megapixel equivalents

Checked 2 October 2026. Uses the supplied article’s formula and the reviewed registry from **Audit film datasheet matches**. All **45 unique archived PDFs** were assessed, and all **60 catalog films** appear below. The report identifies the documents that supply R, extracts usable values, and calculates the requested approximate MP equivalents.

**Ready now:** 20 catalog films have their own usable inputs: 8 published resolving-power records and 12 additional stocks with digitized MTF50. 2 more have confirmed, explicitly labeled base-stock estimates. For the other 38, 18 have a guide/sheet reference without spatial-resolution data and 20 lack a retrievable verified PDF reference.

```text
MP = W_mm × H_mm × (2 × R_cycles/mm)² / 1,000,000
35mm (36 × 24 mm): MP = 0.003456 × R²
6×7 example (56 × 67 mm): MP = 0.015008 × R²
```

Choose the criterion before calculating: low-contrast resolving power, high-contrast resolving power, MTF50, or a visible MTF10 layer crossing. These produce different, labeled equivalents. Values below use 36 × 24 mm; the JSON also contains the conditional 56 × 67 mm scenario and required sampling PPI. For another gate/crop, substitute its actual dimensions.

MTF axes explicitly use cycles/mm. The article’s line-pair interpretation is retained for resolving-power tables worded “lines/mm”; ADOX explicitly uses lp/mm. Approximate graph readings are rounded here, with original coordinates, hashes and full precision retained in the evidence files. No missing curves are extrapolated.

## Calculation inputs and results

| Film | Criterion / condition | R, cycles/mm | Calculated 35mm MP equivalent | Document / page |
|---|---|---:|---:|---|
| Fujicolor C200 (historical) | 1.6:1 | 50.00 | 8.64 | [PDF p. 5](https://asset.fujifilm.com/www/pl/files/2019-09/cce1e1943550fc3e76c22411066f0100/films_c200_datasheet_01.pdf#page=5) |
| Fujicolor C200 (historical) | 1000:1 | 125.00 | 54.00 | [PDF p. 5](https://asset.fujifilm.com/www/pl/files/2019-09/cce1e1943550fc3e76c22411066f0100/films_c200_datasheet_01.pdf#page=5) |
| Fujicolor Superia X-TRA 400 (historical) | 1.6:1 | 50.00 | 8.64 | [PDF p. 5](https://asset.fujifilm.com/www/pl/files/2019-09/af234c58ab3d3b67b41cde22b1155309/films_superia-xtra400_datasheet_01.pdf#page=5) |
| Fujicolor Superia X-TRA 400 (historical) | 1000:1 | 125.00 | 54.00 | [PDF p. 5](https://asset.fujifilm.com/www/pl/files/2019-09/af234c58ab3d3b67b41cde22b1155309/films_superia-xtra400_datasheet_01.pdf#page=5) |
| Fujicolor PRO 400H (historical) | 1.6:1 | 50.00 | 8.64 | [PDF p. 7](https://asset.fujifilm.com/www/pl/files/2019-09/d68b00b13f1b6234629342317be9cf2b/films_pro-400h_datasheet_01.pdf#page=7) |
| Fujicolor PRO 400H (historical) | 1000:1 | 125.00 | 54.00 | [PDF p. 7](https://asset.fujifilm.com/www/pl/files/2019-09/d68b00b13f1b6234629342317be9cf2b/films_pro-400h_datasheet_01.pdf#page=7) |
| Fujichrome Velvia 50 | 1.6:1 | 80.00 | 22.12 | [PDF p. 7](https://asset.fujifilm.com/www/pl/files/2019-09/3d88b84d7cbd43d8c3a32ca72d107ae4/films_velvia-50_datasheet_01.pdf#page=7) |
| Fujichrome Velvia 50 | 1000:1 | 160.00 | 88.47 | [PDF p. 7](https://asset.fujifilm.com/www/pl/files/2019-09/3d88b84d7cbd43d8c3a32ca72d107ae4/films_velvia-50_datasheet_01.pdf#page=7) |
| Fujichrome Velvia 100 | 1.6:1 | 80.00 | 22.12 | [PDF p. 8](https://asset.fujifilm.com/www/pl/files/2019-09/0eb6f2c8057e9e186e6975edf8d493ae/films_velvia-100_datasheet_01.pdf#page=8) |
| Fujichrome Velvia 100 | 1000:1 | 160.00 | 88.47 | [PDF p. 8](https://asset.fujifilm.com/www/pl/files/2019-09/0eb6f2c8057e9e186e6975edf8d493ae/films_velvia-100_datasheet_01.pdf#page=8) |
| Fujichrome Provia 100F | 1.6:1 | 60.00 | 12.44 | [PDF p. 6](https://asset.fujifilm.com/www/pl/files/2019-09/4ca5dfc19ecbea6b26c635b5079d6ff3/films_provia-100f_datasheet_01.pdf#page=6) |
| Fujichrome Provia 100F | 1000:1 | 140.00 | 67.74 | [PDF p. 6](https://asset.fujifilm.com/www/pl/files/2019-09/4ca5dfc19ecbea6b26c635b5079d6ff3/films_provia-100f_datasheet_01.pdf#page=6) |
| Fujifilm 200 | 1000:1 | 125.00 | 54.00 | [manufacturer specification page](https://www.fujifilm.com/us/en/consumer/films/consumer-film/fujifilm-200/specifications) |
| Fujifilm 400 | 1000:1 | 125.00 | 54.00 | [manufacturer specification page](https://www.fujifilm.com/us/en/consumer/films/consumer-film/fujifilm-400/specifications) |
| Kodak T-MAX 100 | 1.6:1 | 63.00 | 13.72 | [PDF p. 8](https://www.kodakprofessional.com/sites/default/files/wysiwyg/pro/resources/f4016_TMax_100.pdf#page=8) |
| Kodak T-MAX 100 | 1000:1 | 200.00 | 138.24 | [PDF p. 8](https://www.kodakprofessional.com/sites/default/files/wysiwyg/pro/resources/f4016_TMax_100.pdf#page=8) |
| Kodak T-MAX 400 | 1.6:1 | 50.00 | 8.64 | [PDF p. 7](https://www.kodakprofessional.com/sites/default/files/wysiwyg/pro/resources/f4043_TMax_400.pdf#page=7) |
| Kodak T-MAX 400 | 1000:1 | 200.00 | 138.24 | [PDF p. 7](https://www.kodakprofessional.com/sites/default/files/wysiwyg/pro/resources/f4043_TMax_400.pdf#page=7) |
| ADOX CMS 20 II PRO / ADOTECH IV | 1000:1 | 800.00 | 2211.84 | [PDF p. 2](https://www.fotoimpex.de/shop/images/products/media/30945_5_PDF-Datasheet.pdf#page=2) |
| Kodak Portra 160 | MTF50 | 35.04–65.93 | 4.24–15.02 | [PDF p. 4](https://www.kodakprofessional.com/sites/default/files/2025-07/e4051.pdf#page=4) |
| Kodak Portra 400 | MTF50 | 39.61–72.46 | 5.42–18.14 | [PDF p. 4](https://www.kodakprofessional.com/sites/default/files/2025-07/e4050.pdf#page=4) |
| Kodak Portra 800 | MTF50 | 33.83–72.90 | 3.96–18.36 | [PDF p. 5](https://www.kodakprofessional.com/sites/default/files/2025-07/e4040.pdf#page=5) |
| Kodak Ektar 100 | MTF50 | 35.62–55.23 | 4.38–10.54 | [PDF p. 4](https://www.kodakprofessional.com/sites/default/files/2025-07/e4046.pdf#page=4) |
| Kodak Ektachrome E100 | MTF50 | 28.62–45.50 | 2.83–7.15 | [PDF p. 3](https://www.kodakprofessional.com/sites/default/files/wysiwyg/pro/resources/e4000_ektachrome_100.pdf#page=3) |
| Kodak AEROCOLOR IV 2460 | MTF50 | 23.55–38.88 | 1.92–5.23 | [PDF p. 5](https://www.kodak.com/content/pdfs/amc/KODAK-AEROCOLOR-IV-Negative-Film-2460-datasheet-en.pdf#page=5) |
| Kodak VERITA 200D 5206/7206 | MTF50 | 30.44–44.45 | 3.20–6.83 | [PDF p. 3](https://www.kodak.com/content/pdfs/motion/KODAK-VERITA-200D-5206-7206-technical-information.pdf#page=3) |
| Kodak VISION3 50D | MTF50 | 34.54–44.25 | 4.12–6.77 | [PDF p. 3](https://www.kodak.com/content/products-brochures/motion-picture/KODAK-VISION3-50D-5203-7203-technical-information.pdf#page=3) |
| Kodak VISION3 200T | MTF50 | 37.50–66.51 | 4.86–15.29 | [PDF p. 3](https://www.kodak.com/content/products-brochures/motion-picture/KODAK-VISION3-200T-5213-7213-technical-information.pdf#page=3) |
| Kodak VISION3 250D | MTF50 | 33.38–63.51 | 3.85–13.94 | [PDF p. 3](https://www.kodak.com/content/products-brochures/motion-picture/KODAK-VISION3-250D-5207-7207-technical-information.pdf#page=3) |
| Kodak VISION3 500T | MTF50 | 33.46–61.05 | 3.87–12.88 | [PDF p. 3](https://www.kodak.com/content/products-brochures/motion-picture/KODAK-VISION3-5219-7219-technical-information.pdf#page=3) |
| Kodak EKTACHROME 100D 5294/7294 | MTF50 | 26.60–46.05 | 2.45–7.33 | [PDF p. 2](https://www.kodak.com/content/products-brochures/motion-picture/KODAK-EKTACHROME-100D-5294-7294-technical-information.pdf#page=2) |
| Kodak Ektachrome E100 | MTF10-partial-layer (R only) | 74.25 | 19.05 | [PDF p. 3](https://www.kodakprofessional.com/sites/default/files/wysiwyg/pro/resources/e4000_ektachrome_100.pdf#page=3) |
| Kodak AEROCOLOR IV 2460 | MTF10-partial-layer (R only) | 89.39 | 27.62 | [PDF p. 5](https://www.kodak.com/content/pdfs/amc/KODAK-AEROCOLOR-IV-Negative-Film-2460-datasheet-en.pdf#page=5) |
| Kodak VERITA 200D 5206/7206 | MTF10-partial-layer (Blue only) | 72.89 | 18.36 | [PDF p. 3](https://www.kodak.com/content/pdfs/motion/KODAK-VERITA-200D-5206-7206-technical-information.pdf#page=3) |
| Fujicolor Superia X-TRA 400 (historical) | MTF50 | 57.68 | 11.50 | [PDF p. 6](https://asset.fujifilm.com/www/pl/files/2019-09/af234c58ab3d3b67b41cde22b1155309/films_superia-xtra400_datasheet_01.pdf#page=6) |
| Fujicolor PRO 400H (historical) | MTF50 | 52.20 | 9.42 | [PDF p. 8](https://asset.fujifilm.com/www/pl/files/2019-09/d68b00b13f1b6234629342317be9cf2b/films_pro-400h_datasheet_01.pdf#page=8) |
| Fujichrome Velvia 100 | MTF50 | 45.32 | 7.10 | [PDF p. 8](https://asset.fujifilm.com/www/pl/files/2019-09/0eb6f2c8057e9e186e6975edf8d493ae/films_velvia-100_datasheet_01.pdf#page=8) |
| Kodak T-MAX 100 | MTF50 | 124.17 | 53.29 | [PDF p. 8](https://www.kodakprofessional.com/sites/default/files/wysiwyg/pro/resources/f4016_TMax_100.pdf#page=8) |
| Fujicolor C200 (historical) | MTF50 | 57.82 | 11.55 | [PDF p. 6](https://asset.fujifilm.com/www/pl/files/2019-09/cce1e1943550fc3e76c22411066f0100/films_c200_datasheet_01.pdf#page=6) |
| Fujichrome Provia 100F | MTF50 | 40.32 | 5.62 | [PDF p. 6](https://asset.fujifilm.com/www/pl/files/2019-09/4ca5dfc19ecbea6b26c635b5079d6ff3/films_provia-100f_datasheet_01.pdf#page=6) |
| Fujichrome Velvia 50 | MTF50 | 46.54 | 7.48 | [PDF p. 8](https://asset.fujifilm.com/www/pl/files/2019-09/3d88b84d7cbd43d8c3a32ca72d107ae4/films_velvia-50_datasheet_01.pdf#page=8) |
| Kodak EKTACHROME 100D 5294/7294 | MTF10-partial-layer (red plotted line only) | 72.03 | 17.93 | [PDF p. 2](https://www.kodak.com/content/products-brochures/motion-picture/KODAK-EKTACHROME-100D-5294-7294-technical-information.pdf#page=2) |
| Flic Film Elektra 100 · base-stock proxy | MTF50 | 23.55–38.88 | 1.92–5.23 | [PDF p. 5](https://www.kodak.com/content/pdfs/amc/KODAK-AEROCOLOR-IV-Negative-Film-2460-datasheet-en.pdf#page=5) |
| Flic Film Elektra 100 · base-stock proxy | MTF10-partial-layer (R only) | 89.39 | 27.62 | [PDF p. 5](https://www.kodak.com/content/pdfs/amc/KODAK-AEROCOLOR-IV-Negative-Film-2460-datasheet-en.pdf#page=5) |
| ILFOCHROME 100 · base-stock proxy | MTF50 | 26.60–46.05 | 2.45–7.33 | [PDF p. 2](https://www.kodak.com/content/products-brochures/motion-picture/KODAK-EKTACHROME-100D-5294-7294-technical-information.pdf#page=2) |
| ILFOCHROME 100 · base-stock proxy | MTF10-partial-layer (red plotted line only) | 72.03 | 17.93 | [PDF p. 2](https://www.kodak.com/content/products-brochures/motion-picture/KODAK-EKTACHROME-100D-5294-7294-technical-information.pdf#page=2) |

**Eight new MTF findings:** the six historical Fujifilm sheets now have MTF50 readings; T-MAX 100’s chart gives approximately 124.2 cycles/mm at MTF50; T-MAX 400’s published curve stops just above 50%, so it does not give an exact MTF50 crossing. Its direct 50/200 resolving-power values remain usable.

**MTF10:** E100, Aerocolor IV, VERITA and EKTACHROME 100D each show one layer reaching 10%. None supplies a complete three-layer MTF10 envelope in the selected sheet. The four VISION3 charts and six Fujifilm charts stop above 10%; Portra/Ektar’s selected curves do too. A chart axis extending to 600/1000 cycles/mm does not establish film detail at that frequency.

**Proxy conditions:** Elektra’s supplier identifies Aerocolor IV, but the source MTF was developed in AN-6 rather than retail C-41. The Japanese ILFOCHROME supplier identifies Eastman 5294. Both have computed base-stock estimates, explicitly separated from product-specific measurements. Historical Fuji data and March 2026 AHU VISION3 data retain their own documented generations/processes.

![Reviewed source charts with added MTF50/visible MTF10 crossings](additional-mtf-audit.png)

## Does each audited PDF contain the needed information?

A correct product match answers identity; the following audit separately answers calculation readiness. Every URL below has a local, hash-checked PDF in the registry. The assessment applies to that edition.

| Audited document | Input capability | Quantitative pages | Finding |
|---|---|---|---|
| [ADOX CMS 20 II PRO / ADOTECH IV Technical Data](https://www.fotoimpex.de/shop/images/products/media/30945_5_PDF-Datasheet.pdf) | published-resolving-power | R: 2 | Direct resolving-power figure supplies R; retain the dedicated development/test condition. |
| [Kodak T-MAX 100 Technical Data](https://www.kodakprofessional.com/sites/default/files/wysiwyg/pro/resources/f4016_TMax_100.pdf) | published-resolving-power-and-MTF | R: 8; MTF: 8 | Direct numbers and calibrated response curves are usable; retain their different criteria. |
| [Kodak T-MAX 400 Technical Data](https://www.kodakprofessional.com/sites/default/files/wysiwyg/pro/resources/f4043_TMax_400.pdf) | published-resolving-power-and-MTF | R: 7; MTF: 7 | Direct numbers and calibrated response curves are usable; retain their different criteria. |
| [FUJICHROME Provia 100F Data Sheet](https://asset.fujifilm.com/www/pl/files/2019-09/4ca5dfc19ecbea6b26c635b5079d6ff3/films_provia-100f_datasheet_01.pdf) | published-resolving-power-and-MTF | R: 6; MTF: 6 | Direct numbers and calibrated response curves are usable; retain their different criteria. |
| [FUJICHROME Velvia 100 Data Sheet](https://asset.fujifilm.com/www/pl/files/2019-09/0eb6f2c8057e9e186e6975edf8d493ae/films_velvia-100_datasheet_01.pdf) | published-resolving-power-and-MTF | R: 8; MTF: 8 | Direct numbers and calibrated response curves are usable; retain their different criteria. |
| [FUJICHROME Velvia 50 Data Sheet](https://asset.fujifilm.com/www/pl/files/2019-09/3d88b84d7cbd43d8c3a32ca72d107ae4/films_velvia-50_datasheet_01.pdf) | published-resolving-power-and-MTF | R: 7; MTF: 8 | Direct numbers and calibrated response curves are usable; retain their different criteria. |
| [FUJICOLOR C200 Data Sheet](https://asset.fujifilm.com/www/pl/files/2019-09/cce1e1943550fc3e76c22411066f0100/films_c200_datasheet_01.pdf) | published-resolving-power-and-MTF | R: 5; MTF: 6 | Direct numbers and calibrated response curves are usable; retain their different criteria. |
| [FUJICOLOR PRO 400H Data Sheet](https://asset.fujifilm.com/www/pl/files/2019-09/d68b00b13f1b6234629342317be9cf2b/films_pro-400h_datasheet_01.pdf) | published-resolving-power-and-MTF | R: 7; MTF: 8 | Direct numbers and calibrated response curves are usable; retain their different criteria. |
| [FUJICOLOR SUPERIA X-TRA 400 Data Sheet](https://asset.fujifilm.com/www/pl/files/2019-09/af234c58ab3d3b67b41cde22b1155309/films_superia-xtra400_datasheet_01.pdf) | published-resolving-power-and-MTF | R: 5; MTF: 6 | Direct numbers and calibrated response curves are usable; retain their different criteria. |
| [FUJIFILM 200 Data Sheet](https://asset.fujifilm.com/master/americas/files/2022-02/112b0a02e409bdf6b5429648695770a4/fujifilm-200-speed-film_data-sheet.pdf) | no-spatial-resolution-input | None | PDF has characteristic/spectral curves, but no spatial MTF or resolving-power value. Current US specification webpage supplies 125 lines/mm at 1000:1 separately. |
| [FUJIFILM 400 Color Negative Film Data Sheet](https://www.ishootfujifilm.com/uploads/SUPERIA%20400%20Data%20Sheet.pdf) | no-spatial-resolution-input | None | PDF has characteristic/spectral curves, but no spatial MTF or resolving-power value. Current US specification webpage supplies 125 lines/mm at 1000:1 separately. |
| [Fujifilm Professional Film Data Guide](https://asset.fujifilm.com/www/us/files/2020-03/d52487c5c6f84e7f935c299491c5c1ff/ProfessionalFilmDataGuide.pdf) | historical-collection-and-method | Historical charts: 24–34,53–54; methods: 61–62,64 | Multiple historical stock tables/charts at PDF pp.24–34,53–54; MTF method pp.61–62 and resolving-power method p.64. Match each historical product/generation before using it. Individual stock sheets used for calculations. |
| [HARMAN Phoenix 200 Technical Data Sheet](https://www.harmanphoto.co.uk/amfile/file/download/file/1963/product/2143/?___from_store=harman_photo_uk&___store=harman_photo_brochure) | no-spatial-resolution-input | None | Exposure/processing/scanning or spectral/density guidance; no numeric spatial-resolution input found. |
| [HARMAN Phoenix 200 Recommended Scanning Parameters](https://www.harmanphoto.co.uk/wp/wp-content/uploads/sites/3/2024/10/Phoenix-Scanning-Parameters-011024.pdf) | no-spatial-resolution-input | None | Exposure/processing/scanning or spectral/density guidance; no numeric spatial-resolution input found. |
| [HARMAN Phoenix II Data Sheet](https://www.harmanphoto.co.uk/amfile/file/download/file/1968/product/2208/) | no-spatial-resolution-input | None | Exposure/processing/scanning or spectral/density guidance; no numeric spatial-resolution input found. |
| [HARMAN Red 125 Technical Data Sheet](https://www.harmanphoto.co.uk/amfile/file/download/file/1965/product/2170/) | no-spatial-resolution-input | None | Exposure/processing/scanning or spectral/density guidance; no numeric spatial-resolution input found. |
| [HARMAN Switch Azure 125 Data Sheet](https://www.harmanphoto.co.uk/amfile/file/download/file/1969/product/2229/) | no-spatial-resolution-input | None | Exposure/processing/scanning or spectral/density guidance; no numeric spatial-resolution input found. |
| [KODAK AEROCOLOR IV Negative Film 2460 Technical Data](https://www.kodak.com/content/pdfs/amc/KODAK-AEROCOLOR-IV-Negative-Film-2460-datasheet-en.pdf) | MTF | MTF: 5 | Frequency axis supplies R at a selected response threshold; extracted values are approximate. |
| [KODAK EKTACHROME 100D 5294/7294 Technical Information](https://www.kodak.com/content/products-brochures/motion-picture/KODAK-EKTACHROME-100D-5294-7294-technical-information.pdf) | MTF | MTF: 2 | Frequency axis supplies R at a selected response threshold; extracted values are approximate. |
| [KODAK PROFESSIONAL EKTACHROME Film E100 Technical Data](https://www.kodakprofessional.com/sites/default/files/wysiwyg/pro/resources/e4000_ektachrome_100.pdf) | MTF | MTF: 3 | Frequency axis supplies R at a selected response threshold; extracted values are approximate. |
| [KODAK PROFESSIONAL EKTAR 100 Film Technical Data](https://www.kodakprofessional.com/sites/default/files/2025-07/e4046.pdf) | MTF | MTF: 4 | Frequency axis supplies R at a selected response threshold; extracted values are approximate. |
| [KODAK GOLD 200 Film Technical Data](https://www.kodakprofessional.com/sites/default/files/wysiwyg/pro/resources/E7022_Gold_200.pdf) | no-spatial-resolution-input | None | Grain information and exposure/spectral/density curves do not supply a spatial-frequency input. |
| [KODAK PROFESSIONAL PORTRA 160 Film Technical Data](https://www.kodakprofessional.com/sites/default/files/2025-07/e4051.pdf) | MTF | MTF: 4 | Frequency axis supplies R at a selected response threshold; extracted values are approximate. |
| [KODAK PROFESSIONAL PORTRA 400 Film Technical Data](https://www.kodakprofessional.com/sites/default/files/2025-07/e4050.pdf) | MTF | MTF: 4 | Frequency axis supplies R at a selected response threshold; extracted values are approximate. |
| [KODAK PROFESSIONAL PORTRA 800 Film Technical Data](https://www.kodakprofessional.com/sites/default/files/2025-07/e4040.pdf) | MTF | MTF: 5 | Frequency axis supplies R at a selected response threshold; extracted values are approximate. |
| [KODAK PROFESSIONAL PRO IMAGE 100 Film Technical Data (historical mirror)](https://analogfilm.space/assets/kodak-proimage-100.n3IH3y40.pdf) | no-spatial-resolution-input | None | Grain information and exposure/spectral/density curves do not supply a spatial-frequency input. |
| [KODAK ULTRAMAX 400 Film Technical Data](https://www.kodakprofessional.com/sites/default/files/wysiwyg/pro/resources/E7023_max_400.pdf) | no-spatial-resolution-input | None | Grain information and exposure/spectral/density curves do not supply a spatial-frequency input. |
| [KODAK VERITA 200D 5206 / 7206 Technical Information](https://www.kodak.com/content/pdfs/motion/KODAK-VERITA-200D-5206-7206-technical-information.pdf) | MTF | MTF: 3 | Frequency axis supplies R at a selected response threshold; extracted values are approximate. |
| [KODAK VISION3 200T 5213/7213 Technical Information](https://www.kodak.com/content/products-brochures/motion-picture/KODAK-VISION3-200T-5213-7213-technical-information.pdf) | MTF | MTF: 3 | Frequency axis supplies R at a selected response threshold; extracted values are approximate. |
| [KODAK VISION3 250D 5207/7207 Technical Information](https://www.kodak.com/content/products-brochures/motion-picture/KODAK-VISION3-250D-5207-7207-technical-information.pdf) | MTF | MTF: 3 | Frequency axis supplies R at a selected response threshold; extracted values are approximate. |
| [KODAK VISION3 500T 5219/7219 Technical Information](https://www.kodak.com/content/products-brochures/motion-picture/KODAK-VISION3-5219-7219-technical-information.pdf) | MTF | MTF: 3 | Frequency axis supplies R at a selected response threshold; extracted values are approximate. |
| [KODAK VISION3 50D 5203/7203 Technical Information](https://www.kodak.com/content/products-brochures/motion-picture/KODAK-VISION3-50D-5203-7203-technical-information.pdf) | MTF | MTF: 3 | Frequency axis supplies R at a selected response threshold; extracted values are approximate. |
| [Kodak VISION3 AHU catalog-number transition notice](https://www.kodak.com/content/pdfs/motion/PCN082225-AHU-Cat-Number-Changes-WW.pdf) | no-spatial-resolution-input | None | Backing-transition notice; no spatial-resolution input. |
| [LomoChrome Metropolis Film Guide](https://cdn.downloads.lomography.com/downloads/lomochrome-metropolis-film-guide.pdf) | no-spatial-resolution-input | None | Exposure, process, color effects and push/pull guide; no spatial-resolution input. |
| [LomoChrome Purple Film Guide (family reference)](https://cdn.downloads.lomography.com/downloads/lomochrome-purple-film-guide.pdf) | no-spatial-resolution-input | None | Exposure, process, color effects and push/pull guide; no spatial-resolution input. |
| [LomoChrome Turquoise Film Guide](https://cdn.downloads.lomography.com/downloads/turquoise-film-guide.pdf) | no-spatial-resolution-input | None | Exposure, process, color effects and push/pull guide; no spatial-resolution input. |
| [Lomography Color Negative 100 Film Guide](https://cdn.downloads.lomography.com/downloads/color-negative-100-film-guide.pdf) | no-spatial-resolution-input | None | Exposure, process, color effects and push/pull guide; no spatial-resolution input. |
| [Lomography Color Negative 400 Film Guide](https://cdn.downloads.lomography.com/downloads/color-negative-400-film-guide.pdf) | no-spatial-resolution-input | None | Exposure, process, color effects and push/pull guide; no spatial-resolution input. |
| [Lomography Color Negative 800 Film Guide](https://cdn.downloads.lomography.com/downloads/color-negative-800-film-guide.pdf) | no-spatial-resolution-input | None | Exposure, process, color effects and push/pull guide; no spatial-resolution input. |
| [WOLFEN NC400 Color Negative Film Datasheet](https://filmotec.de/wp-content/uploads/2023/08/Datenblatt-Wolfen-NC400.pdf) | no-spatial-resolution-input | None | ISO, base thickness and characteristic density curves; no spatial MTF or resolving-power number. |
| [WOLFEN NC500 Color Negative Film Datasheet](https://filmotec.de/wp-content/uploads/2023/04/Datenblatt-Wolfen-NC500.pdf) | no-spatial-resolution-input | None | ISO, base thickness and characteristic density curves; no spatial MTF or resolving-power number. |
| [ILFORD ILFOCOLOR Vintage Tone 400+ Technical Data Sheet (V2)](https://ilfocolor.com/wp-content/uploads/2024/09/datasheet_ILFORD_VintageTone400_V2.pdf) | no-spatial-resolution-input | None | ISO, base thickness and density/log-exposure characteristic curve; no spatial MTF or resolving-power number. |
| [SantaColor 100 Professional — Polyphoto distributor specification guide](https://fotospina.com/wp-content/uploads/2023/07/SantaFilm_SchedaTecnica.pdf) | no-spatial-resolution-input | None | Distributor-authored product specifications and handling guidance; no spatial MTF or resolving-power number. Does not identify Aerocolor IV 2460. |
| [Candido 800 Reserve — C-41 Technical Data Sheet (current version reference)](https://www.candidocollective.com/s/Candido-800-Reserve-C-41-Technical-Data-Sheet.pdf) | no-spatial-resolution-input | None | Current 800 Reserve process-specific exposure guide identifies VISION3 500T 5219, but provides no spatial MTF or resolving-power number. Coating generation and equivalence to older 800T samples remain unconfirmed. |
| [Candido 800 Reserve — ECN-2 Technical Data Sheet (current version reference)](https://www.candidocollective.com/s/Candido-800-Reserve-ECN-2-Technical-Data-Sheet.pdf) | no-spatial-resolution-input | None | Current 800 Reserve process-specific exposure guide identifies VISION3 500T 5219, but provides no spatial MTF or resolving-power number. Coating generation and equivalence to older 800T samples remain unconfirmed. |

## All 60 catalog films

“Ready” means the required spatial-frequency input is available for a labeled calculation. It does not require a published MP number. “PDF lacks input” means the retrieved edition has useful product information but no value/curve that supplies R.

| Film | Calculation readiness | Reviewed PDF |
|---|---|---|
| CineStill 50D | matching-PDF-not-available | Not available · not-located |
| Kodak Ektar 100 | ready-MTF50 | [kodak_ektar_100](https://www.kodakprofessional.com/sites/default/files/2025-07/e4046.pdf) |
| Film Onehundred 100 | matching-PDF-not-available | Not available · not-located |
| Kodak Pro Image 100 | PDF-lacks-spatial-resolution-input | [kodak_pro_image_100](https://analogfilm.space/assets/kodak-proimage-100.n3IH3y40.pdf) |
| Kodak Portra 160 | ready-MTF50 | [kodak_portra_160](https://www.kodakprofessional.com/sites/default/files/2025-07/e4051.pdf) |
| Kodak ColorPlus 200 | matching-PDF-not-available | Not available · not-located |
| Kodak Gold 200 | PDF-lacks-spatial-resolution-input | [kodak_gold_200](https://www.kodakprofessional.com/sites/default/files/wysiwyg/pro/resources/E7022_Gold_200.pdf) |
| Fujifilm 200 | ready-published-resolving-power · webpage supplies R; PDF does not | [fujifilm_200](https://asset.fujifilm.com/master/americas/files/2022-02/112b0a02e409bdf6b5429648695770a4/fujifilm-200-speed-film_data-sheet.pdf) |
| Harman Phoenix 200 | PDF-lacks-spatial-resolution-input | [harman_phoenix_200](https://www.harmanphoto.co.uk/amfile/file/download/file/1963/product/2143/?___from_store=harman_photo_uk&___store=harman_photo_brochure) |
| Kodak Portra 400 | ready-MTF50 | [kodak_portra_400](https://www.kodakprofessional.com/sites/default/files/2025-07/e4050.pdf) |
| Kodak UltraMax 400 | PDF-lacks-spatial-resolution-input | [kodak_ultramax_400](https://www.kodakprofessional.com/sites/default/files/wysiwyg/pro/resources/E7023_max_400.pdf) |
| Lomography Color Negative 400 | PDF-lacks-spatial-resolution-input | [lomography_color_400](https://cdn.downloads.lomography.com/downloads/color-negative-400-film-guide.pdf) |
| LomoChrome Color ’92 | matching-PDF-not-available | Not available · not-located |
| Candido 800T | PDF-lacks-spatial-resolution-input | [candido_800_reserve_c41](https://www.candidocollective.com/s/Candido-800-Reserve-C-41-Technical-Data-Sheet.pdf) |
| Kodak Portra 800 | ready-MTF50 | [kodak_portra_800](https://www.kodakprofessional.com/sites/default/files/2025-07/e4040.pdf) |
| CineStill 400Dynamic | matching-PDF-not-available | Not available · not-located |
| Fujifilm 400 | ready-published-resolving-power · webpage supplies R; PDF does not | [fujifilm_400](https://www.ishootfujifilm.com/uploads/SUPERIA%20400%20Data%20Sheet.pdf) |
| Harman Phoenix II 200 | PDF-lacks-spatial-resolution-input | [harman_phoenix_ii_200](https://www.harmanphoto.co.uk/amfile/file/download/file/1968/product/2208/) |
| Harman Red 125 | PDF-lacks-spatial-resolution-input | [harman_red_125](https://www.harmanphoto.co.uk/amfile/file/download/file/1965/product/2170/) |
| Harman Switch Azure 125 | PDF-lacks-spatial-resolution-input | [harman_switch_azure_125](https://www.harmanphoto.co.uk/amfile/file/download/file/1969/product/2229/) |
| Kodak Ektachrome E100 | ready-MTF50 | [kodak_ektachrome_e100](https://www.kodakprofessional.com/sites/default/files/wysiwyg/pro/resources/e4000_ektachrome_100.pdf) |
| Fujichrome Provia 100F | ready-published-resolving-power | [fujichrome_provia_100f](https://asset.fujifilm.com/www/pl/files/2019-09/4ca5dfc19ecbea6b26c635b5079d6ff3/films_provia-100f_datasheet_01.pdf) |
| Fujichrome Velvia 50 | ready-published-resolving-power | [fujichrome_velvia_50](https://asset.fujifilm.com/www/pl/files/2019-09/3d88b84d7cbd43d8c3a32ca72d107ae4/films_velvia-50_datasheet_01.pdf) |
| Fujichrome Velvia 100 | ready-published-resolving-power | [fujichrome_velvia_100](https://asset.fujifilm.com/www/pl/files/2019-09/0eb6f2c8057e9e186e6975edf8d493ae/films_velvia-100_datasheet_01.pdf) |
| Lomography Color Negative 100 | PDF-lacks-spatial-resolution-input | [lomography_color_100](https://cdn.downloads.lomography.com/downloads/color-negative-100-film-guide.pdf) |
| Lomography Color Negative 800 | PDF-lacks-spatial-resolution-input | [lomography_color_800](https://cdn.downloads.lomography.com/downloads/color-negative-800-film-guide.pdf) |
| LomoChrome Classicolor 200 | matching-PDF-not-available | Not available · not-located |
| LomoChrome Metropolis | PDF-lacks-spatial-resolution-input | [lomochrome_metropolis](https://cdn.downloads.lomography.com/downloads/lomochrome-metropolis-film-guide.pdf) |
| LomoChrome Purple Pétillant | PDF-lacks-spatial-resolution-input | [lomochrome_purple](https://cdn.downloads.lomography.com/downloads/lomochrome-purple-film-guide.pdf) |
| LomoChrome Turquoise | PDF-lacks-spatial-resolution-input | [lomochrome_turquoise](https://cdn.downloads.lomography.com/downloads/turquoise-film-guide.pdf) |
| WOLFEN NC400 | PDF-lacks-spatial-resolution-input | [wolfen_nc400](https://filmotec.de/wp-content/uploads/2023/08/Datenblatt-Wolfen-NC400.pdf) |
| WOLFEN NC500 | PDF-lacks-spatial-resolution-input | [wolfen_nc500](https://filmotec.de/wp-content/uploads/2023/04/Datenblatt-Wolfen-NC500.pdf) |
| ADOX Color Mission 200 | matching-PDF-not-available | Not available · not-located |
| ILFOCOLOR Vintage Tone 400 Plus | PDF-lacks-spatial-resolution-input | [ilfocolor_vintage_400_plus](https://ilfocolor.com/wp-content/uploads/2024/09/datasheet_ILFORD_VintageTone400_V2.pdf) |
| ILFOCOLOR Vivid 400 | matching-PDF-not-available | Not available · not-located |
| ILFOCHROME 100 | ready-base-stock-proxy | [kodak_ektachrome_100d](https://www.kodak.com/content/products-brochures/motion-picture/KODAK-EKTACHROME-100D-5294-7294-technical-information.pdf) |
| Kodak VISION3 50D | ready-MTF50 | [kodak_vision3_50d](https://www.kodak.com/content/products-brochures/motion-picture/KODAK-VISION3-50D-5203-7203-technical-information.pdf) |
| Kodak VISION3 200T | ready-MTF50 | [kodak_vision3_200t](https://www.kodak.com/content/products-brochures/motion-picture/KODAK-VISION3-200T-5213-7213-technical-information.pdf) |
| Kodak VISION3 250D | ready-MTF50 | [kodak_vision3_250d](https://www.kodak.com/content/products-brochures/motion-picture/KODAK-VISION3-250D-5207-7207-technical-information.pdf) |
| Kodak VISION3 500T | ready-MTF50 | [kodak_vision3_500t](https://www.kodak.com/content/products-brochures/motion-picture/KODAK-VISION3-5219-7219-technical-information.pdf) |
| Kodak AEROCOLOR IV 2460 | ready-MTF50 | [kodak_aerocolor_iv_2460](https://www.kodak.com/content/pdfs/amc/KODAK-AEROCOLOR-IV-Negative-Film-2460-datasheet-en.pdf) |
| CineStill 800T | matching-PDF-not-available | Not available · not-located |
| Kodak EKTACOLOR PRO 160 | matching-PDF-not-available | Not available · not-located |
| Kodak EKTACOLOR PRO 400 | matching-PDF-not-available | Not available · not-located |
| Kodak EKTACOLOR PRO 800 | matching-PDF-not-available | Not available · not-located |
| Kodak KODACOLOR 100 | matching-PDF-not-available | Not available · not-located |
| Kodak KODACOLOR 200 | matching-PDF-not-available | Not available · not-located |
| Kodak VERITA 200D 5206/7206 | ready-MTF50 | [kodak_verita_200d](https://www.kodak.com/content/pdfs/motion/KODAK-VERITA-200D-5206-7206-technical-information.pdf) |
| Kodak EKTACHROME 100D 5294/7294 | ready-MTF50 | [kodak_ektachrome_100d](https://www.kodak.com/content/products-brochures/motion-picture/KODAK-EKTACHROME-100D-5294-7294-technical-information.pdf) |
| Fujicolor C200 (historical) | ready-published-resolving-power | [fujicolor_c200](https://asset.fujifilm.com/www/pl/files/2019-09/cce1e1943550fc3e76c22411066f0100/films_c200_datasheet_01.pdf) |
| Fujicolor Superia X-TRA 400 (historical) | ready-published-resolving-power | [fujicolor_superia_xtra_400](https://asset.fujifilm.com/www/pl/files/2019-09/af234c58ab3d3b67b41cde22b1155309/films_superia-xtra400_datasheet_01.pdf) |
| Fujicolor PRO 400H (historical) | ready-published-resolving-power | [fujicolor_pro_400h](https://asset.fujifilm.com/www/pl/files/2019-09/d68b00b13f1b6234629342317be9cf2b/films_pro-400h_datasheet_01.pdf) |
| LomoChrome Color '92 Sun-kissed | matching-PDF-not-available | Not available · not-located |
| Flic Film Chrome 100 | matching-PDF-not-available | Not available · not-located |
| Flic Film Elektra 100 | ready-base-stock-proxy | [kodak_aerocolor_iv_2460](https://www.kodak.com/content/pdfs/amc/KODAK-AEROCOLOR-IV-Negative-Film-2460-datasheet-en.pdf) |
| Flic Film Aurora 400 | matching-PDF-not-available | Not available · not-located |
| Flic Film Apollo 18 | matching-PDF-not-available | Not available · not-located |
| Flic Film Psychedelic 400 | matching-PDF-not-available | Not available · not-located |
| SantaColor 100 | PDF-lacks-spatial-resolution-input | [santacolor_100_distributor_guide](https://fotospina.com/wp-content/uploads/2023/07/SantaFilm_SchedaTecnica.pdf) |
| RETO AMBER T640 AHU | matching-PDF-not-available | Not available · not-located |

## Additional source investigation

- **Current FUJIFILM 200/400:** rechecked the two [200](https://www.fujifilm.com/us/en/consumer/films/consumer-film/fujifilm-200/specifications) / [400](https://www.fujifilm.com/us/en/consumer/films/consumer-film/fujifilm-400/specifications) specification pages. Each states 125 lines/mm at 1000:1; this is sufficient for the article’s 54 MP calculation although neither PDF prints it. No historical low-contrast number is substituted.

- **Gold/UltraMax:** the [March 2022 Gold sheet](https://www.kodakprofessional.com/sites/default/files/wysiwyg/E7022-1.pdf), [2007 Gold edition](https://125px.com/docs/film/kodak/E7022-Gold_100_200.pdf), [2007 UltraMax edition](https://125px.com/docs/film/kodak/E7019_en-Ultra_Max_400.pdf) and [2009 UltraMax edition](https://125px.com/docs/film/kodak/E7023-Ultra_Max_400.pdf) were examined in addition to the archived audited editions. They have grain/exposure/density/spectral information, without a located resolving-power table or MTF input. The historical PDFs are manufacturer-authored archive copies. No resolution is inferred from PGI.

- **ILFOCOLOR Vintage Tone 400+:** the exact [10 September 2024 V2 technical PDF](https://ilfocolor.com/wp-content/uploads/2024/09/datasheet_ILFORD_VintageTone400_V2.pdf) was downloaded through the browser after command-line HTTP 403. Local bytes, extracted identity and the rendered page are verified. It shows ISO, base thickness and a density/log-exposure characteristic curve, without an R input. The metadata title misleadingly mentions Sprite 35-II; identity comes from visible document content.

- **SantaColor / Candido:** the [Polyphoto distributor sheet](https://fotospina.com/wp-content/uploads/2023/07/SantaFilm_SchedaTecnica.pdf) and current Candido 800 Reserve [C-41](https://www.candidocollective.com/s/Candido-800-Reserve-C-41-Technical-Data-Sheet.pdf) / [ECN-2](https://www.candidocollective.com/s/Candido-800-Reserve-ECN-2-Technical-Data-Sheet.pdf) technical guides were downloaded and visually/content verified. None supplies R. Candido explicitly names 5219, but the older tested 800T coating generation remains unconfirmed. The SantaColor document does not identify Aerocolor IV. See the complete [23-film follow-up](../datasheets/deep-research.md) for searches, rejected candidates and the 20 remaining download gaps.

- **ILFOCOLOR Vivid:** checked [ILFORD Japan’s product information](https://ilford.co.jp/photo/product/vivid400/) and searched for an exact film technical PDF. No numeric resolving-power/MTF input was located. C-41 chemical-kit PDFs, paper specifications and Vintage Tone documents are different products.

- **CineStill:** checked [manufacturer technical guidance](https://cinestill.film/blogs/news/cinestill-800t-in-your-toolbox) in addition to the product/FAQ links in the film ledger. Base-film descriptions and development guidance do not provide a calibrated CineStill-product MTF or numeric R. ECN-2 Kodak curves are not silently assigned to C-41 CineStill products.

For unresolved films, the next useful document must publish resolving power (with units/test contrast) or spatial MTF (with frequency and response axes). More ISO/base-thickness/sensitometry documents alone will not supply the missing variable. The per-film checked source IDs and links are retained in the JSON and the [datasheet identity investigation](../datasheets/README.md).

## Evidence and reproduction

- [calculation-inputs.json](calculation-inputs.json): all films, all 45 document assessments, source URLs/pages/hashes, numerical inputs, criterion labels, computed MP/PPI and proxy scope.
- [additional-mtf-estimates.json](additional-mtf-estimates.json): new curve calibrations, per-layer crossings and explicitly missing thresholds.
- [published-resolving-power.json](published-resolving-power.json), [mtf-estimates.json](mtf-estimates.json), [raster-mtf-estimates.json](raster-mtf-estimates.json): original extracted evidence.
- Run `python digitize_additional_mtf.py` then `python build_calculation_inputs.py` from this directory with [requirements.txt](requirements.txt). Run `bun research/film-resolution/validate.ts` from the repository root to validate coverage, hashes and every MP calculation.

T-MAX 400 is an additional repository-photo/FilmBench film; T-MAX 100 and CMS 20 II PRO are the article’s supplementary examples. They are included in the input table and archived documents without adding them to the 60-film color catalog. Calculations are mathematical equivalents under the supplied model; graph readings remain approximate and no independent roll measurements were made.
