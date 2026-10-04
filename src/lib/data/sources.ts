import { researchSources } from "./researchCatalog";
import { specificationResearchSources } from "./specificationResearch";

export type SourceKind = "video" | "manufacturer-page" | "manufacturer-datasheet" | "research-page" | "dataset";

export interface SourceReference {
  id: string;
  title: string;
  author: string;
  url: string;
  kind: SourceKind;
  official: boolean;
  accessedAt: string;
  notes?: string;
}

export const sources: SourceReference[] = [
  {
    id: "parvec-part-1",
    title: "Every 35mm Film Color Science Explained — Part 1",
    author: "PARVEC",
    url: "https://www.youtube.com/watch?v=AVFTtE-8C94",
    kind: "video",
    official: false,
    accessedAt: "2026-08-13",
    notes: "Controlled comparative test; raw patch measurements and aggregate formulas are not publicly available.",
  },
  {
    id: "kodak-professional-catalog",
    title: "KODAK Professional Film Catalog",
    author: "Kodak Alaris",
    url: "https://www.kodakprofessional.com/photographers/film",
    kind: "manufacturer-page",
    official: true,
    accessedAt: "2026-08-13",
  },
  {
    id: "kodak-portra-800",
    title: "KODAK PROFESSIONAL PORTRA 800 Film",
    author: "Kodak Alaris",
    url: "https://www.kodakprofessional.com/sites/default/files/2025-07/e4040.pdf",
    kind: "manufacturer-datasheet",
    official: true,
    accessedAt: "2026-08-13",
  },
  {
    id: "kodak-ektachrome-e100",
    title: "KODAK PROFESSIONAL EKTACHROME Film E100",
    author: "Kodak Alaris",
    url: "https://www.kodakprofessional.com/photographers/film/color/filme-kodak-professional-ektachrome-e100/531",
    kind: "manufacturer-page",
    official: true,
    accessedAt: "2026-08-13",
  },
  {
    id: "kodak-vision3",
    title: "KODAK Motion Picture Camera Films",
    author: "Eastman Kodak Company",
    url: "https://www.kodak.com/en/motion/products/camera-films/",
    kind: "manufacturer-page",
    official: true,
    accessedAt: "2026-08-13",
  },
  {
    id: "kodak-aerocolor-iv",
    title: "KODAK AEROCOLOR IV Negative Film 2460",
    author: "Eastman Kodak Company",
    url: "https://www.kodak.com/content/pdfs/amc/KODAK-AEROCOLOR-IV-Negative-Film-2460-datasheet-en.pdf",
    kind: "manufacturer-datasheet",
    official: true,
    accessedAt: "2026-08-13",
  },
  {
    id: "cinestill-catalog",
    title: "CineStill Color Film",
    author: "CineStill Film",
    url: "https://cinestillfilm.com/collections/product-catalog",
    kind: "manufacturer-page",
    official: true,
    accessedAt: "2026-08-13",
  },
  {
    id: "cinestill-400d",
    title: "400Dynamic Versatile Color Negative Film",
    author: "CineStill Film",
    url: "https://cinestillfilm.com/collections/the-400d-film-family/products/400dynamic-35mm",
    kind: "manufacturer-page",
    official: true,
    accessedAt: "2026-08-13",
  },
  {
    id: "fujifilm-200",
    title: "FUJIFILM 200 Specifications",
    author: "Fujifilm",
    url: "https://www.fujifilm.com/us/en/consumer/films/consumer-film/fujifilm-200/specifications",
    kind: "manufacturer-page",
    official: true,
    accessedAt: "2026-08-13",
  },
  {
    id: "fujifilm-400",
    title: "FUJIFILM 400 Specifications",
    author: "Fujifilm",
    url: "https://www.fujifilm.com/us/en/consumer/films/consumer-film/fujifilm-400/specifications",
    kind: "manufacturer-page",
    official: true,
    accessedAt: "2026-08-13",
  },
  {
    id: "fujifilm-reversal",
    title: "FUJICHROME Provia 100F",
    author: "Fujifilm",
    url: "https://www.fujifilm.com/us/en/business/professional-photography/film/provia-100f",
    kind: "manufacturer-page",
    official: true,
    accessedAt: "2026-08-13",
  },
  {
    id: "fujifilm-velvia-50",
    title: "FUJICHROME Velvia 50 Specifications",
    author: "Fujifilm",
    url: "https://www.fujifilm.com/us/en/business/professional-photography/film/velvia-50/specifications",
    kind: "manufacturer-page",
    official: true,
    accessedAt: "2026-08-13",
  },
  {
    id: "fujifilm-velvia-100",
    title: "FUJICHROME Velvia 100 Specifications and US lifecycle notice",
    author: "Fujifilm",
    url: "https://www.fujifilm.com/us/en/business/professional-photography/film/velvia-100",
    kind: "manufacturer-page",
    official: true,
    accessedAt: "2026-08-13",
    notes: "Fujifilm discontinued US distribution in 2021; availability is region-dependent.",
  },
  {
    id: "harman-phoenix-ii",
    title: "HARMAN PHOTO launches Phoenix II",
    author: "HARMAN Technology",
    url: "https://www.harmantechnology.com/the-journey-continues-harman-photo-launches-harman-phoenix-ii/",
    kind: "manufacturer-page",
    official: true,
    accessedAt: "2026-08-13",
  },
  {
    id: "harman-red-125",
    title: "HARMAN Red 125",
    author: "HARMAN Technology",
    url: "https://www.harmanphoto.co.uk/harman-red-125-35mm",
    kind: "manufacturer-page",
    official: true,
    accessedAt: "2026-08-13",
  },
  {
    id: "harman-switch-azure",
    title: "HARMAN Switch Azure",
    author: "HARMAN Technology",
    url: "https://www.harmanphoto.co.uk/harman-switch-azure-35mm",
    kind: "manufacturer-page",
    official: true,
    accessedAt: "2026-08-13",
  },
  {
    id: "lomography-color-negative",
    title: "Lomography Color Negative 400 Film Guide",
    author: "Lomography",
    url: "https://cdn.downloads.lomography.com/downloads/color-negative-400-film-guide.pdf",
    kind: "manufacturer-datasheet",
    official: true,
    accessedAt: "2026-08-13",
  },
  {
    id: "lomography-lomochrome",
    title: "LomoChrome Films",
    author: "Lomography",
    url: "https://shop.lomography.com/us/film/lomochrome-film?film_size=5443",
    kind: "manufacturer-page",
    official: true,
    accessedAt: "2026-08-13",
  },
  {
    id: "wolfen-nc400",
    title: "WOLFEN NC400 Datasheet",
    author: "Filmotec",
    url: "https://filmotec.de/wp-content/uploads/2023/08/Datenblatt-Wolfen-NC400.pdf",
    kind: "manufacturer-datasheet",
    official: true,
    accessedAt: "2026-08-13",
  },
  {
    id: "wolfen-nc500",
    title: "WOLFEN NC500",
    author: "ORWO",
    url: "https://filmotec.de/wp-content/uploads/2023/04/Datenblatt-Wolfen-NC500.pdf",
    kind: "manufacturer-datasheet",
    official: true,
    accessedAt: "2026-08-13",
  },
  {
    id: "adox-color-mission",
    title: "ADOX COLOR MISSION",
    author: "ADOX Fotowerke",
    url: "https://www.adox.de/adox-color-mission/",
    kind: "manufacturer-page",
    official: true,
    accessedAt: "2026-08-13",
  },
  {
    id: "ilfocolor-catalog",
    title: "ILFOCOLOR Film",
    author: "ILFORD ILFOCOLOR",
    url: "https://ilfocolor.com/ilfocolor-film/",
    kind: "manufacturer-page",
    official: true,
    accessedAt: "2026-08-13",
  },
  {
    id: "ilfochrome-100",
    title: "ILFOCHROME Color Reversal Film 36 EXP",
    author: "ILFORD ILFOCOLOR",
    url: "https://ilfocolor.com/product/ilfochrome-color-reversal-film-36-exp/",
    kind: "manufacturer-page",
    official: true,
    accessedAt: "2026-08-13",
    notes: "The first-party product page identifies Eastman 5294 as the underlying film.",
  },
  ...researchSources,
  ...specificationResearchSources,
];

for (const id of ["parvec-part-1", "kodak-portra-800", "cinestill-catalog", "wolfen-nc500"]) {
  const source = sources.find((entry) => entry.id === id);
  if (source) source.accessedAt = "2026-09-15";
}

export const sourceById = new Map(sources.map((source) => [source.id, source]));
