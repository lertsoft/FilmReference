import type { FilmStock } from "./filmStocks";
import type { SourceReference } from "./sources";

// Research checked 2026-09-15. These references do not supply measured radar profiles.
export const researchSources: SourceReference[] = [
  {
    id: "lomo-color-100", title: "Lomography Color Negative 100", author: "Lomography",
    url: "https://shop.lomography.com/us/lomography-color-negative-35-mm-iso-100",
    kind: "manufacturer-page", official: true, accessedAt: "2026-09-15",
    notes: "ISO 100, C-41, 35mm and 120 product specification. A 400-speed film guide is not a substitute for this stock's documentation."
  },
  {
    id: "lomo-color-800", title: "Lomography Color Negative 800", author: "Lomography",
    url: "https://shop.lomography.com/us/lomography-color-negative-35-mm-iso-800",
    kind: "manufacturer-page", official: true, accessedAt: "2026-09-15",
    notes: "Stock-specific ISO 800 color-negative reference; no measured per-hue dataset."
  },
  {
    "id": "kodak-portra-160-sheet",
    "title": "PORTRA 160 technical data E-4051",
    "author": "Kodak",
    "url": "https://www.kodakprofessional.com/sites/default/files/2025-07/e4051.pdf",
    "kind": "manufacturer-datasheet",
    "official": true,
    "accessedAt": "2026-09-15",
    "notes": "Exposure, processing and sensitometric curves; not a final scanned RGB rendition."
  },
  {
    "id": "kodak-portra-400-sheet",
    "title": "PORTRA 400 technical data E-4050",
    "author": "Kodak",
    "url": "https://www.kodakprofessional.com/sites/default/files/2025-07/e4050.pdf",
    "kind": "manufacturer-datasheet",
    "official": true,
    "accessedAt": "2026-09-15",
    "notes": "Manufacturer curves and exposure guidance. No PARVEC-style saturation percentages."
  },
  {
    "id": "kodak-ektar-100-sheet",
    "title": "EKTAR 100 technical data E-4046",
    "author": "Kodak",
    "url": "https://www.kodakprofessional.com/sites/default/files/2025-07/e4046.pdf",
    "kind": "manufacturer-datasheet",
    "official": true,
    "accessedAt": "2026-09-15",
    "notes": "Characteristic and spectral response data; sheet sizes are listed in the current color-film catalog."
  },
  {
    "id": "kodak-gold-200-sheet",
    "title": "GOLD 200 technical data E-7022",
    "author": "Kodak",
    "url": "https://www.kodakprofessional.com/sites/default/files/wysiwyg/pro/resources/E7022_Gold_200.pdf",
    "kind": "manufacturer-datasheet",
    "official": true,
    "accessedAt": "2026-09-15",
    "notes": "Sensitometry, exposure and processing documentation."
  },
  {
    "id": "kodak-ultramax-400-sheet",
    "title": "ULTRAMAX 400 technical data E-7023",
    "author": "Kodak",
    "url": "https://www.kodakprofessional.com/sites/default/files/wysiwyg/pro/resources/E7023_max_400.pdf",
    "kind": "manufacturer-datasheet",
    "official": true,
    "accessedAt": "2026-09-15",
    "notes": "Manufacturer technical data, independent of the video's scanning workflow."
  },
  {
    "id": "kodak-current-color",
    "title": "KODAK Professional color film catalog",
    "author": "Kodak",
    "url": "https://www.kodakprofessional.com/photographers/film/color",
    "kind": "manufacturer-page",
    "official": true,
    "accessedAt": "2026-09-15",
    "notes": "Product and format information; qualitative marketing descriptions are not measured color deltas."
  },
  {
    "id": "kodak-ektacolor-160",
    "title": "EKTACOLOR PRO 160",
    "author": "Kodak",
    "url": "https://www.kodak.com/en/still-film/product/professional/ektacolor/ektacolor-pro-160-film/",
    "kind": "manufacturer-page",
    "official": true,
    "accessedAt": "2026-09-15",
    "notes": "Current product listing. Kept separate from Portra; this page alone does not establish an independently new emulsion or interchangeable measurements."
  },
  {
    "id": "kodak-ektacolor-400",
    "title": "EKTACOLOR PRO 400",
    "author": "Kodak",
    "url": "https://www.kodak.com/en/still-film/product/professional/ektacolor/ektacolor-pro-400-film/",
    "kind": "manufacturer-page",
    "official": true,
    "accessedAt": "2026-09-15",
    "notes": "Current product listing. Kept separate from Portra; this page alone does not establish an independently new emulsion or interchangeable measurements."
  },
  {
    "id": "kodak-ektacolor-800",
    "title": "EKTACOLOR PRO 800",
    "author": "Kodak",
    "url": "https://www.kodak.com/en/still-film/product/professional/ektacolor/ektacolor-pro-800-film/",
    "kind": "manufacturer-page",
    "official": true,
    "accessedAt": "2026-09-15",
    "notes": "Current product listing. Kept separate from Portra; this page alone does not establish an independently new emulsion or interchangeable measurements."
  },
  {
    "id": "kodak-kodacolor-100",
    "title": "KODACOLOR 100",
    "author": "Kodak",
    "url": "https://www.kodak.com/en/still-film/product/consumer/kodacolor-100-film/",
    "kind": "manufacturer-page",
    "official": true,
    "accessedAt": "2026-09-15",
    "notes": "Current consumer-film product listing; no quantitative rendition dataset published here."
  },
  {
    "id": "kodak-kodacolor-200",
    "title": "KODACOLOR 200",
    "author": "Kodak",
    "url": "https://www.kodak.com/en/still-film/product/consumer/kodacolor-200-film/",
    "kind": "manufacturer-page",
    "official": true,
    "accessedAt": "2026-09-15",
    "notes": "Current consumer-film product listing; no quantitative rendition dataset published here."
  },
  {
    "id": "kodak-verita-200d",
    "title": "VERITA 200D 5206/7206 technical information",
    "author": "Kodak",
    "url": "https://www.kodak.com/content/pdfs/motion/KODAK-VERITA-200D-5206-7206-technical-information.pdf",
    "kind": "manufacturer-datasheet",
    "official": true,
    "accessedAt": "2026-09-15",
    "notes": "April 2026. EI 200 daylight, ECN-2; sensitometry, spectral and dye-density curves. Highlight behavior and post-production differ from VISION3."
  },
  {
    "id": "kodak-ektachrome-100d",
    "title": "EKTACHROME 100D motion-picture film",
    "author": "Kodak",
    "url": "https://www.kodak.com/en/motion/product/camera-films/ektachrome/",
    "kind": "manufacturer-page",
    "official": true,
    "accessedAt": "2026-09-15",
    "notes": "5294/7294 motion-picture product; do not silently transfer E100 still-film measurements."
  },
  {
    "id": "kodak-ahu-notice",
    "title": "VISION3 anti-halation-undercoat product change notice",
    "author": "Kodak",
    "url": "https://www.kodak.com/content/pdfs/motion/PCN082225-AHU-Cat-Number-Changes-WW.pdf",
    "kind": "manufacturer-datasheet",
    "official": true,
    "accessedAt": "2026-09-15",
    "notes": "2025 catalog-number transition. Record backing generation and processing; not every current VISION3 roll can be assumed to carry the old rem-jet backing."
  },
  {
    "id": "fuji-c200-sheet",
    "title": "FUJICOLOR C200 data sheet",
    "author": "Fujifilm",
    "url": "https://asset.fujifilm.com/www/pl/files/2019-09/cce1e1943550fc3e76c22411066f0100/films_c200_datasheet_01.pdf",
    "kind": "manufacturer-datasheet",
    "official": true,
    "accessedAt": "2026-09-15",
    "notes": "Historical C200, not proof of equivalence to current US Fujifilm 200 or of current availability."
  },
  {
    "id": "fuji-superia-sheet",
    "title": "SUPERIA X-TRA 400 data sheet",
    "author": "Fujifilm",
    "url": "https://asset.fujifilm.com/www/pl/files/2019-09/af234c58ab3d3b67b41cde22b1155309/films_superia-xtra400_datasheet_01.pdf",
    "kind": "manufacturer-datasheet",
    "official": true,
    "accessedAt": "2026-09-15",
    "notes": "Historical product curves; keep distinct from current Fujifilm 400."
  },
  {
    "id": "fuji-pro400h-sheet",
    "title": "FUJICOLOR PRO 400H data sheet",
    "author": "Fujifilm",
    "url": "https://asset.fujifilm.com/www/pl/files/2019-09/d68b00b13f1b6234629342317be9cf2b/films_pro-400h_datasheet_01.pdf",
    "kind": "manufacturer-datasheet",
    "official": true,
    "accessedAt": "2026-09-15",
    "notes": "Historical professional negative-film technical reference; not a stock-availability notice."
  },
  {
    "id": "fuji-velvia50-sheet",
    "title": "VELVIA 50 data sheet",
    "author": "Fujifilm",
    "url": "https://asset.fujifilm.com/www/pl/files/2019-09/3d88b84d7cbd43d8c3a32ca72d107ae4/films_velvia-50_datasheet_01.pdf",
    "kind": "manufacturer-datasheet",
    "official": true,
    "accessedAt": "2026-09-15",
    "notes": "Reversal-film technical curves and exposure guidance; historical formats may no longer be available."
  },
  {
    "id": "fuji-velvia100-sheet",
    "title": "VELVIA 100 data sheet",
    "author": "Fujifilm",
    "url": "https://asset.fujifilm.com/www/pl/files/2019-09/0eb6f2c8057e9e186e6975edf8d493ae/films_velvia-100_datasheet_01.pdf",
    "kind": "manufacturer-datasheet",
    "official": true,
    "accessedAt": "2026-09-15",
    "notes": "Technical reference, not proof of US availability."
  },
  {
    "id": "fuji-provia-sheet",
    "title": "PROVIA 100F data sheet",
    "author": "Fujifilm",
    "url": "https://asset.fujifilm.com/www/pl/files/2019-09/4ca5dfc19ecbea6b26c635b5079d6ff3/films_provia-100f_datasheet_01.pdf",
    "kind": "manufacturer-datasheet",
    "official": true,
    "accessedAt": "2026-09-15",
    "notes": "Reversal-film technical data and manufacturer color description."
  },
  {
    "id": "fuji-historical-guide",
    "title": "Fujifilm Professional Film Data Guide",
    "author": "Fujifilm",
    "url": "https://asset.fujifilm.com/www/us/files/2020-03/d52487c5c6f84e7f935c299491c5c1ff/ProfessionalFilmDataGuide.pdf",
    "kind": "manufacturer-datasheet",
    "official": true,
    "accessedAt": "2026-09-15",
    "notes": "Broad historical multi-stock reference. Archived guide, not a current catalog; individual generations require checking."
  },
  {
    "id": "harman-phoenix-original",
    "title": "Original PHOENIX 200 technical data",
    "author": "HARMAN",
    "url": "https://www.harmanphoto.co.uk/amfile/file/download/file/1963/product/2143/?___from_store=harman_photo_uk&___store=harman_photo_brochure",
    "kind": "manufacturer-datasheet",
    "official": true,
    "accessedAt": "2026-09-15",
    "notes": "September 2024; ISO 200, 35mm and 120, C-41. First generation, not Phoenix II."
  },
  {
    "id": "harman-red-sheet",
    "title": "RED 125 technical data",
    "author": "HARMAN",
    "url": "https://www.harmanphoto.co.uk/amfile/file/download/file/1965/product/2170/",
    "kind": "manufacturer-datasheet",
    "official": true,
    "accessedAt": "2026-09-15",
    "notes": "Creative redscale exposure and processing information; intentional color shifts are not color-accuracy defects."
  },
  {
    "id": "harman-azure-sheet",
    "title": "SWITCH AZURE 125 technical data",
    "author": "HARMAN",
    "url": "https://www.harmanphoto.co.uk/amfile/file/download/file/1969/product/2229/",
    "kind": "manufacturer-datasheet",
    "official": true,
    "accessedAt": "2026-09-15",
    "notes": "False-color rendering depends on exposure and scanning; not a natural-color target."
  },
  {
    "id": "harman-scanning",
    "title": "HARMAN color-film scanning guidance",
    "author": "HARMAN",
    "url": "https://www.harmanphoto.co.uk/scanning-tips/",
    "kind": "manufacturer-page",
    "official": true,
    "accessedAt": "2026-09-15",
    "notes": "Scanner and inversion settings materially affect the apparent film palette."
  },
  {
    "id": "cinestill-50d",
    "title": "CineStill 50D product and processing guidance",
    "author": "CineStill",
    "url": "https://cinestillfilm.com/products/50daylight-36exp-135-fine-grain-color-film-35mm-roll",
    "kind": "manufacturer-page",
    "official": true,
    "accessedAt": "2026-09-15",
    "notes": "EI 50. C-41 and ECN-2 do not produce interchangeable characteristic curves."
  },
  {
    "id": "cinestill-800t",
    "title": "CineStill 800T product family",
    "author": "CineStill",
    "url": "https://cinestillfilm.com/collections/800t-filmfamily",
    "kind": "manufacturer-page",
    "official": true,
    "accessedAt": "2026-09-15",
    "notes": "CineStill product reference; not evidence that the Candido-branded sample was a CineStill test."
  },
  {
    "id": "cinestill-faq",
    "title": "CineStill technical FAQ",
    "author": "CineStill",
    "url": "https://cinestillfilm.com/pages/frequently-asked-questions",
    "kind": "manufacturer-page",
    "official": true,
    "accessedAt": "2026-09-15",
    "notes": "Exposure index, processing and tungsten/daylight balance guidance."
  },
  {
    "id": "lomo-sunkissed",
    "title": "LomoChrome Color '92 Sun-kissed 400",
    "author": "Lomography",
    "url": "https://shop.lomography.com/us/lomochrome-color-92-sun-kissed-35-mm-iso-400",
    "kind": "manufacturer-page",
    "official": true,
    "accessedAt": "2026-09-15",
    "notes": "Separate edition from the original Color '92 sample. Product listing includes 35mm, 120 and 110."
  },
  {
    "id": "lomo-classicolor",
    "title": "LomoChrome Classicolor 200",
    "author": "Lomography",
    "url": "https://shop.lomography.com/us/lomochrome-classicolor-35-mm-iso-200",
    "kind": "manufacturer-page",
    "official": true,
    "accessedAt": "2026-09-15",
    "notes": "Manufacturer product specification; no controlled patch dataset."
  },
  {
    "id": "flic-film-catalog",
    "title": "Flic Film film and paper catalog",
    "author": "Flic Film",
    "url": "https://flicfilm.ca/film-paper/",
    "kind": "manufacturer-page",
    "official": true,
    "accessedAt": "2026-10-02",
    "notes": "Directly fetched 2026-10-02. Current catalog confirms Elektra as Kodak Aerocolor IV and describes Apollo 18. Specific Chrome 100, Aurora 400 and Psychedelic 400 technical sheets were not located; the older URL now returns 404."
  },
  {
    "id": "santacolor-100",
    "title": "SantaColor 100 product and scanning information",
    "author": "Santa Film",
    "url": "https://santa1000.com/santacolor-100",
    "kind": "manufacturer-page",
    "official": true,
    "accessedAt": "2026-09-15",
    "notes": "US aerial-derived stock, hand-spooled in Finland. The supplier does not identify the exact aerial emulsion here; do not assume Aerocolor identity."
  },
  {
    "id": "reflx-500t",
    "title": "Reflx Lab 500T 120",
    "author": "Reflx Lab",
    "url": "https://reflxlab.com/products/reflx-lab-500t-color-negative-film-120",
    "kind": "manufacturer-page",
    "official": true,
    "accessedAt": "2026-09-15",
    "notes": "Medium-format motion-film respool reference. Processing and batch identity must accompany any color measurement."
  },
  {
    "id": "reflx-250d",
    "title": "Reflx Lab 250D 35mm ECN-2",
    "author": "Reflx Lab",
    "url": "https://reflxlab.com/products/reflx-lab-250d-daylight-35mm-color-negative-film-ecn-2",
    "kind": "manufacturer-page",
    "official": true,
    "accessedAt": "2026-09-15",
    "notes": "A retail respool is not an independent measured emulsion."
  },
  {
    "id": "reto-amber-640t",
    "title": "RETO AMBER T640 AHU",
    "author": "RETO",
    "url": "https://retoproject.com/products/amber-640t-ahu-film-35mm-27exp",
    "kind": "manufacturer-page",
    "official": true,
    "accessedAt": "2026-09-15",
    "notes": "Process-dependent rating: 640 in C-41 or 500 in ECN-2. Keep AHU generation distinct from older AMBER T800."
  },
  {
    "id": "parvec-project",
    "title": "PARVEC 35mm Color Science Project",
    "author": "PARVEC",
    "url": "https://www.parvec.es/35-mm-color-science-project",
    "kind": "research-page",
    "official": false,
    "accessedAt": "2026-09-15",
    "notes": "Creator's project and preset resources. Organized raw measurements are not available here; manually refined presets are not raw experimental data."
  },
  {
    "id": "datacolor-checkr24",
    "title": "SpyderCHECKR 24 user guide",
    "author": "Datacolor",
    "url": "https://www.datacolor.com/spyder/wp-content/uploads/2023/05/Spyder-Checkr-24-UserGuide.pdf",
    "kind": "manufacturer-datasheet",
    "official": true,
    "accessedAt": "2026-09-15",
    "notes": "Reference-target workflow. Physical patch values and color-space conventions matter; UI hue colors are not calibrated patch colors."
  },
  {
    "id": "datacolor-patch-values",
    "title": "SpyderCHECKR color data V2",
    "author": "Datacolor",
    "url": "https://www.datacolor.com/wp-content/uploads/2018/01/SpyderCheckr_Color_Data_V2.pdf",
    "kind": "manufacturer-datasheet",
    "official": true,
    "accessedAt": "2026-11-24",
    "notes": "Official Datacolor reference table; local copy mirrored in static/datasheets. Confirm patch identifiers, target edition, illuminant and encoding before numerical use."
  },
  {
    "id": "chromaxion-checkr",
    "title": "SpyderCheckr Technical Report",
    "author": "Chromaxion",
    "url": "https://www.chromaxion.com/information/SpyderCheckr_Technical_Report.pdf",
    "kind": "research-page",
    "official": false,
    "accessedAt": "2026-09-15",
    "notes": "Independent target characterization. Different target units and measurement conditions are not automatically interchangeable."
  },
  {
    "id": "spektrafilm",
    "title": "Spektrafilm spectral film model and profiles",
    "author": "Andrea Volpato",
    "url": "https://github.com/andreavolpato/spektrafilm",
    "kind": "dataset",
    "official": false,
    "accessedAt": "2026-09-15",
    "notes": "Spectral film/print/scan model with digitized and modeled data. Some dye spectra are approximations. Model output is not a reproduction of PARVEC's experiment."
  },
  {
    "id": "darktable-spektrafilm",
    "title": "darktable Spektrafilm profile packaging",
    "author": "darktable contributors",
    "url": "https://github.com/darktable-org/darktable-spektrafilm",
    "kind": "dataset",
    "official": false,
    "accessedAt": "2026-09-15",
    "notes": "Derived profile collection, including monochrome and printing materials. Not an independent experimental dataset; inspect each profile's source metadata and license."
  },
  {
    "id": "filmcolors-archive",
    "title": "Historical film-color data-sheet archive",
    "author": "Timeline of Historical Film Colors",
    "url": "https://filmcolors.org/cat/Data-sheets/?sort=color_system-desc",
    "kind": "research-page",
    "official": false,
    "accessedAt": "2026-09-15",
    "notes": "Archival discovery index for older manufacturer documentation. Match process and generation before applying historical data."
  },
  {
    "id": "colour-science",
    "title": "Colour: open-source colour science",
    "author": "Colour Developers",
    "url": "https://www.colour-science.org/",
    "kind": "dataset",
    "official": false,
    "accessedAt": "2026-09-15",
    "notes": "Established color conversion and color-difference implementations for future reproducible validation; not a film measurement dataset."
  }
];

export const additionalFilmStocks: FilmStock[] = [
  {
    "id": "cinestill_800t",
    "name": "CineStill 800T",
    "manufacturer": "CineStill",
    "emulsionFamilyId": "cinestill-800t",
    "aliases": [],
    "speed": {
      "label": "EI 800",
      "nominal": 800,
      "standard": "EI"
    },
    "type": "Color Negative",
    "process": "C-41",
    "formats": [
      "35mm",
      "120"
    ],
    "lifecycle": "current",
    "description": "Tungsten-balanced C-41 film. No Candido test measurements are assigned to this record.",
    "bestFor": [],
    "specificationSourceIds": [
      "cinestill-800t"
    ],
    "verificationStatus": "spec-only"
  },
  {
    "id": "kodak_ektacolor_pro_160",
    "name": "Kodak EKTACOLOR PRO 160",
    "manufacturer": "Kodak",
    "emulsionFamilyId": "kodak-ektacolor-pro-160",
    "aliases": [],
    "speed": {
      "label": "ISO 160",
      "nominal": 160,
      "standard": "ISO"
    },
    "type": "Color Negative",
    "process": "C-41",
    "formats": [
      "35mm",
      "120",
      "4×5",
      "8×10"
    ],
    "lifecycle": "current",
    "description": "Current Kodak professional product listing. Kept separate from Portra pending primary-source equivalence and generation evidence.",
    "bestFor": [],
    "specificationSourceIds": [
      "kodak-ektacolor-160"
    ],
    "verificationStatus": "spec-only"
  },
  {
    "id": "kodak_ektacolor_pro_400",
    "name": "Kodak EKTACOLOR PRO 400",
    "manufacturer": "Kodak",
    "emulsionFamilyId": "kodak-ektacolor-pro-400",
    "aliases": [],
    "speed": {
      "label": "ISO 400",
      "nominal": 400,
      "standard": "ISO"
    },
    "type": "Color Negative",
    "process": "C-41",
    "formats": [
      "35mm",
      "120",
      "4×5",
      "8×10"
    ],
    "lifecycle": "current",
    "description": "Current Kodak professional product listing. Kept separate from Portra pending primary-source equivalence and generation evidence.",
    "bestFor": [],
    "specificationSourceIds": [
      "kodak-ektacolor-400"
    ],
    "verificationStatus": "spec-only"
  },
  {
    "id": "kodak_ektacolor_pro_800",
    "name": "Kodak EKTACOLOR PRO 800",
    "manufacturer": "Kodak",
    "emulsionFamilyId": "kodak-ektacolor-pro-800",
    "aliases": [],
    "speed": {
      "label": "ISO 800",
      "nominal": 800,
      "standard": "ISO"
    },
    "type": "Color Negative",
    "process": "C-41",
    "formats": [
      "35mm",
      "120"
    ],
    "lifecycle": "current",
    "description": "Current Kodak professional product listing. Kept separate from Portra pending primary-source equivalence and generation evidence.",
    "bestFor": [],
    "specificationSourceIds": [
      "kodak-ektacolor-800"
    ],
    "verificationStatus": "spec-only"
  },
  {
    "id": "kodak_kodacolor_100",
    "name": "Kodak KODACOLOR 100",
    "manufacturer": "Kodak",
    "emulsionFamilyId": "kodak-kodacolor-100",
    "aliases": [],
    "speed": {
      "label": "ISO 100",
      "nominal": 100,
      "standard": "ISO"
    },
    "type": "Color Negative",
    "process": "C-41",
    "formats": [
      "35mm"
    ],
    "lifecycle": "current",
    "description": "Current Kodak consumer-film product. No color-rendering measurements are published in the linked specification.",
    "bestFor": [],
    "specificationSourceIds": [
      "kodak-kodacolor-100"
    ],
    "verificationStatus": "spec-only"
  },
  {
    "id": "kodak_kodacolor_200",
    "name": "Kodak KODACOLOR 200",
    "manufacturer": "Kodak",
    "emulsionFamilyId": "kodak-kodacolor-200",
    "aliases": [],
    "speed": {
      "label": "ISO 200",
      "nominal": 200,
      "standard": "ISO"
    },
    "type": "Color Negative",
    "process": "C-41",
    "formats": [
      "35mm"
    ],
    "lifecycle": "current",
    "description": "Current Kodak consumer-film product. No color-rendering measurements are published in the linked specification.",
    "bestFor": [],
    "specificationSourceIds": [
      "kodak-kodacolor-200"
    ],
    "verificationStatus": "spec-only"
  },
  {
    "id": "kodak_verita_200d",
    "name": "Kodak VERITA 200D 5206/7206",
    "manufacturer": "Kodak",
    "emulsionFamilyId": "kodak-verita-200d",
    "aliases": [],
    "speed": {
      "label": "EI 200",
      "nominal": 200,
      "standard": "EI"
    },
    "type": "Color Negative",
    "process": "ECN-2",
    "formats": [
      "16mm",
      "35mm bulk",
      "65mm"
    ],
    "lifecycle": "limited",
    "description": "Daylight motion-picture negative for digital post-production. Manufacturer documents characteristic and spectral curves.",
    "bestFor": [],
    "specificationSourceIds": [
      "kodak-verita-200d"
    ],
    "verificationStatus": "spec-only",
    "generation": "2026"
  },
  {
    "id": "kodak_ektachrome_100d",
    "name": "Kodak EKTACHROME 100D 5294/7294",
    "manufacturer": "Kodak",
    "emulsionFamilyId": "eastman-5294",
    "aliases": [],
    "speed": {
      "label": "ISO 100",
      "nominal": 100,
      "standard": "ISO"
    },
    "type": "Color Reversal",
    "process": "E-6",
    "formats": [
      "35mm bulk",
      "16mm",
      "Super 8"
    ],
    "lifecycle": "current",
    "description": "Daylight reversal motion-picture stock; separate from E100 still-film test records.",
    "bestFor": [],
    "specificationSourceIds": [
      "kodak-ektachrome-100d"
    ],
    "verificationStatus": "spec-only"
  },
  {
    "id": "fujicolor_c200",
    "name": "Fujicolor C200 (historical)",
    "manufacturer": "Fujifilm",
    "emulsionFamilyId": "fujicolor-c200",
    "aliases": [],
    "speed": {
      "label": "ISO 200",
      "nominal": 200,
      "standard": "ISO"
    },
    "type": "Color Negative",
    "process": "C-41",
    "formats": [
      "35mm"
    ],
    "lifecycle": "discontinued",
    "description": "Discontinued Japanese C200 formulation; not a substitute specification for current US Fujifilm 200.",
    "bestFor": [],
    "specificationSourceIds": [
      "fuji-c200-sheet",
      "fujifilm-superia-xtra-400-status"
    ],
    "verificationStatus": "spec-only",
    "generation": "Historical data-sheet product"
  },
  {
    "id": "fujicolor_superia_xtra_400",
    "name": "Fujicolor Superia X-TRA 400 (historical)",
    "manufacturer": "Fujifilm",
    "emulsionFamilyId": "fujicolor-superia-xtra-400",
    "aliases": [],
    "speed": {
      "label": "ISO 400",
      "nominal": 400,
      "standard": "ISO"
    },
    "type": "Color Negative",
    "process": "C-41",
    "formats": [
      "35mm"
    ],
    "lifecycle": "discontinued",
    "description": "Discontinued Superia X-TRA 400 emulsion; current Fujifilm 400 equivalence is not assumed.",
    "bestFor": [],
    "specificationSourceIds": [
      "fuji-superia-sheet",
      "fujifilm-superia-xtra-400-status"
    ],
    "verificationStatus": "spec-only",
    "generation": "Historical data-sheet product"
  },
  {
    "id": "fujicolor_pro_400h",
    "name": "Fujicolor PRO 400H (historical)",
    "manufacturer": "Fujifilm",
    "emulsionFamilyId": "fujicolor-pro-400h",
    "aliases": [],
    "speed": {
      "label": "ISO 400",
      "nominal": 400,
      "standard": "ISO"
    },
    "type": "Color Negative",
    "process": "C-41",
    "formats": [
      "35mm",
      "120"
    ],
    "lifecycle": "discontinued",
    "description": "Discontinued professional negative film (ended Jan 2021). Formats reflect the historical data sheet.",
    "bestFor": [],
    "specificationSourceIds": [
      "fuji-pro400h-sheet",
      "fujifilm-pro400h-discontinuation"
    ],
    "verificationStatus": "spec-only",
    "generation": "Historical data-sheet product"
  },
  {
    "id": "lomochrome_color_92_sunkissed",
    "name": "LomoChrome Color '92 Sun-kissed",
    "manufacturer": "Lomography",
    "emulsionFamilyId": "lomochrome-color-92-sunkissed",
    "aliases": [],
    "speed": {
      "label": "ISO 400",
      "nominal": 400,
      "standard": "ISO"
    },
    "type": "Color Negative",
    "process": "C-41",
    "formats": [
      "35mm",
      "120",
      "110"
    ],
    "lifecycle": "limited",
    "description": "Separate Color '92 edition; the original film's PARVEC observations are not transferred.",
    "bestFor": [],
    "specificationSourceIds": [
      "lomo-sunkissed"
    ],
    "verificationStatus": "spec-only",
    "generation": "Sun-kissed edition"
  },
  {
    "id": "flic_chrome_100",
    "name": "Flic Film Chrome 100",
    "manufacturer": "Flic Film",
    "emulsionFamilyId": "flic-chrome-100",
    "aliases": [],
    "speed": {
      "label": "ISO 100",
      "nominal": 100,
      "standard": "ISO"
    },
    "type": "Color Reversal",
    "process": "E-6",
    "formats": [
      "35mm"
    ],
    "lifecycle": "limited",
    "description": "Flic Film E-6 color reversal stock; live catalog does not currently confirm a specific underlying base emulsion and no controlled rendition measurements exist.",
    "bestFor": [],
    "specificationSourceIds": [
      "flic-film-catalog"
    ],
    "verificationStatus": "spec-only"
  },
  {
    "id": "flic_elektra_100",
    "name": "Flic Film Elektra 100",
    "manufacturer": "Flic Film",
    "emulsionFamilyId": "kodak-aerocolor-iv-2460",
    "aliases": [],
    "speed": {
      "label": "ISO 100",
      "nominal": 100,
      "standard": "ISO"
    },
    "type": "Color Negative",
    "process": "C-41",
    "formats": [
      "35mm"
    ],
    "lifecycle": "current",
    "description": "Supplier identifies respooled Kodak Aerocolor IV. Retail speed and scanning differ from aerial-use guidance.",
    "bestFor": [],
    "specificationSourceIds": [
      "flic-film-catalog"
    ],
    "verificationStatus": "spec-only"
  },
  {
    "id": "flic_aurora_400",
    "name": "Flic Film Aurora 400",
    "manufacturer": "Flic Film",
    "emulsionFamilyId": "flic-aurora-400",
    "aliases": [],
    "speed": {
      "label": "ISO 400",
      "nominal": 400,
      "standard": "ISO"
    },
    "type": "Color Negative",
    "process": "C-41",
    "formats": [
      "35mm"
    ],
    "lifecycle": "current",
    "description": "Supplier describes native C-41 stock, not rem-jet-removed motion film.",
    "bestFor": [],
    "specificationSourceIds": [
      "flic-film-catalog"
    ],
    "verificationStatus": "spec-only"
  },
  {
    "id": "flic_apollo_18",
    "name": "Flic Film Apollo 18",
    "manufacturer": "Flic Film",
    "emulsionFamilyId": "flic-apollo-18",
    "aliases": [],
    "speed": {
      "label": "ISO 400",
      "nominal": 400,
      "standard": "ISO"
    },
    "type": "Color Negative",
    "process": "C-41",
    "formats": [
      "35mm"
    ],
    "lifecycle": "current",
    "description": "ISO 400 color film sold in 18-exposure rolls; independent emulsion identity is not established.",
    "bestFor": [],
    "specificationSourceIds": [
      "flic-film-catalog"
    ],
    "verificationStatus": "spec-only"
  },
  {
    "id": "flic_psychedelic_400",
    "name": "Flic Film Psychedelic 400",
    "manufacturer": "Flic Film",
    "emulsionFamilyId": "flic-psychedelic-400",
    "aliases": [],
    "speed": {
      "label": "ISO 400",
      "nominal": 400,
      "standard": "ISO"
    },
    "type": "Color Negative",
    "process": "C-41",
    "formats": [
      "35mm"
    ],
    "lifecycle": "current",
    "description": "Creative color-negative product. Marketing character is not a quantitative saturation measurement.",
    "bestFor": [],
    "specificationSourceIds": [
      "flic-film-catalog"
    ],
    "verificationStatus": "spec-only"
  },
  {
    "id": "santacolor_100",
    "name": "SantaColor 100",
    "manufacturer": "Santa Film",
    "emulsionFamilyId": "santacolor-100",
    "aliases": [],
    "speed": {
      "label": "ISO 100",
      "nominal": 100,
      "standard": "ISO"
    },
    "type": "Color Negative",
    "process": "C-41",
    "formats": [
      "35mm"
    ],
    "lifecycle": "unknown",
    "description": "Aerial-derived film with a clear base that can challenge automatic scanning. Exact source-emulsion identity is not established here.",
    "bestFor": [],
    "specificationSourceIds": [
      "santacolor-100"
    ],
    "verificationStatus": "spec-only"
  },
  {
    "id": "reto_amber_t640_ahu",
    "name": "RETO AMBER T640 AHU",
    "manufacturer": "RETO",
    "emulsionFamilyId": "reto-amber-t640-ahu",
    "aliases": [],
    "speed": {
      "label": "EI 640 (C-41); EI 500 (ECN-2)",
      "nominal": 640,
      "standard": "manufacturer guidance"
    },
    "type": "Color Negative",
    "process": "C-41 / ECN-2",
    "formats": [
      "35mm"
    ],
    "lifecycle": "current",
    "description": "Tungsten-balanced AHU film. Supplier rates it at 640 for C-41 or 500 for ECN-2; these workflows must not share measurements.",
    "bestFor": [],
    "specificationSourceIds": [
      "reto-amber-640t"
    ],
    "verificationStatus": "spec-only",
    "generation": "AHU"
  }
];

export const additionalSpecificationSources: Record<string, string[]> = {
  "cinestill_50d": [
    "cinestill-50d",
    "cinestill-faq"
  ],
  "cinestill_800t": [
    "cinestill-faq"
  ],
  "kodak_ektar_100": [
    "kodak-ektar-100-sheet",
    "kodak-current-color"
  ],
  "kodak_portra_160": [
    "kodak-portra-160-sheet"
  ],
  "kodak_portra_400": [
    "kodak-portra-400-sheet"
  ],
  "kodak_gold_200": [
    "kodak-gold-200-sheet"
  ],
  "kodak_ultramax_400": [
    "kodak-ultramax-400-sheet"
  ],
  "harman_phoenix_200": [
    "harman-phoenix-original",
    "harman-scanning"
  ],
  "harman_red_125": [
    "harman-red-sheet"
  ],
  "harman_switch_azure_125": [
    "harman-azure-sheet"
  ],
  "fujichrome_provia_100f": [
    "fuji-provia-sheet"
  ],
  "fujichrome_velvia_50": [
    "fuji-velvia50-sheet"
  ],
  "fujichrome_velvia_100": [
    "fuji-velvia100-sheet"
  ],
  "lomochrome_classicolor_200": [
    "lomo-classicolor"
  ],
  "kodak_vision3_50d": [
    "kodak-ahu-notice"
  ],
  "kodak_vision3_200t": [
    "kodak-ahu-notice"
  ],
  "kodak_vision3_250d": [
    "kodak-ahu-notice"
  ],
  "kodak_vision3_500t": [
    "kodak-ahu-notice"
  ]
};
