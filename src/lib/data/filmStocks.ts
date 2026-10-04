import { specificationResearchLinks } from "./specificationResearch";
import { additionalFilmStocks, additionalSpecificationSources } from "./researchCatalog";

export type VerificationStatus = "verified" | "reported" | "estimated" | "spec-only" | "pending" | "conflicting";
export type ConfidenceLevel = "high" | "medium" | "low";
export type MeasurementDerivation = "direct-statement" | "calculated" | "graph-digitized";
export type FilmLifecycle = "current" | "limited" | "discontinued" | "unknown";
export type HueFamily = "red" | "yellow" | "green" | "cyan" | "blue" | "magenta";

export interface SpeedRating {
  label: string;
  nominal?: number;
  minimum?: number;
  maximum?: number;
  standard: "ISO" | "EI" | "manufacturer guidance";
}

export interface NumericMeasurement {
  value: number;
  unit: "percent-delta" | "percent-difference-magnitude" | "ratio-to-reference";
  precision: number;
  derivation: MeasurementDerivation;
  confidence: ConfidenceLevel;
  uncertainty: number | null;
  uncertaintyNote: string;
  timestampSeconds?: number;
  extractionRecord?: string;
  sourceId: string;
  method: string;
  inputMeasurements?: string[];
}

export interface ApproximateOverlay {
  values: Record<HueFamily, number>;
  sourceId: string;
  basis: "legacy-video-transcription";
  label: string;
  warning: string;
}

export interface RenditionProfile {
  id: string;
  sourceId: string;
  status: Exclude<VerificationStatus, "spec-only">;
  summary: string;
  methodology: string;
  limitations: string[];
  overallSaturationDelta?: NumericMeasurement;
  saturationByHue?: Record<HueFamily, NumericMeasurement>;
  approximateOverlay?: ApproximateOverlay;
  hueObservations: Array<{ family: string; observation: string }>;
  evidenceId: string;
}

export interface FilmStock {
  id: string;
  name: string;
  manufacturer: string;
  emulsionFamilyId: string;
  aliases: string[];
  generation?: string;
  speed: SpeedRating;
  type: "Color Negative" | "Color Reversal" | "Creative Color Negative" | "Aerial Color Negative";
  process: "C-41" | "E-6" | "ECN-2" | "C-41 / lab dependent";
  formats: string[];
  lifecycle: FilmLifecycle;
  description: string;
  image?: string;
  bestFor: string[];
  specificationSourceIds: string[];
  verificationStatus: VerificationStatus;
  rendition?: RenditionProfile;
}

const parvecMethodology =
  "SpyderCHECKR 24 under a controlled high-CRI lamp; consistent camera and lens; exposure bracketed ±1 stop; lab development; camera scanning with a fixed light and white balance; grayscale normalized before HSL comparison.";

const parvecLimitations = [
  "Development, scanning, inversion and grading can materially change the result.",
  "The creator's raw patch measurements and aggregate formula are not publicly available.",
  "The archived video frame is traceability evidence, not colorimetric pixel data.",
];

// These normalized coordinates preserve the site's original comparison shapes.
// They are visual transcriptions, not measurements, and are excluded from all
// aggregate calculations and measurement validation.
const approximateOverlays: Record<string, Record<HueFamily, number>> = {
  kodak_gold_200: { red: 1.2, yellow: 1.5, green: 0.9, cyan: 0.7, blue: 0.6, magenta: 0.8 },
  kodak_ultramax_400: { red: 1.3, yellow: 1.3, green: 1.1, cyan: 1.0, blue: 1.2, magenta: 1.1 },
  lomography_color_400: { red: 1.2, yellow: 1.3, green: 1.4, cyan: 0.9, blue: 1.1, magenta: 1.0 },
  harman_phoenix_200: { red: 1.6, yellow: 1.4, green: 0.6, cyan: 0.5, blue: 0.8, magenta: 1.2 },
  kodak_ektar_100: { red: 1.5, yellow: 1.4, green: 1.3, cyan: 1.3, blue: 1.4, magenta: 1.4 },
  kodak_portra_400: { red: 1.1, yellow: 1.2, green: 1.0, cyan: 1.0, blue: 1.0, magenta: 1.0 },
  kodak_portra_160: { red: 1.0, yellow: 1.1, green: 0.9, cyan: 0.9, blue: 0.9, magenta: 0.9 },
  kodak_colorplus_200: { red: 1.1, yellow: 1.4, green: 1.0, cyan: 0.8, blue: 0.8, magenta: 0.9 },
  fujifilm_200: { red: 1.0, yellow: 1.1, green: 1.1, cyan: 1.0, blue: 1.0, magenta: 1.1 },
  candido_800t: { red: 1.0, yellow: 0.8, green: 1.0, cyan: 1.2, blue: 1.3, magenta: 1.1 },
  cinestill_50d: { red: 0.9, yellow: 0.7, green: 0.8, cyan: 1.1, blue: 1.2, magenta: 0.8 },
  film_onehundred_100: { red: 1.3, yellow: 0.8, green: 1.1, cyan: 1.0, blue: 1.0, magenta: 1.2 },
  kodak_pro_image_100: { red: 1.0, yellow: 0.9, green: 0.9, cyan: 0.9, blue: 0.9, magenta: 0.9 },
  lomochrome_color_92: { red: 0.9, yellow: 0.9, green: 1.0, cyan: 0.9, blue: 1.4, magenta: 0.8 },
};

function approximateOverlay(filmId: string): ApproximateOverlay | undefined {
  const values = approximateOverlays[filmId];
  if (!values) return undefined;
  return {
    values,
    sourceId: "parvec-part-1",
    basis: "legacy-video-transcription",
    label: "Approximate video overlay",
    warning: "Shape-only visual transcription; not calibrated, not independently reproducible, and not used for calculations.",
  };
}

function parvecRendition(
  filmId: string,
  summary: string,
  hueObservations: RenditionProfile["hueObservations"],
  overallSaturationDelta?: NumericMeasurement,
): RenditionProfile {
  return {
    id: `parvec-part-1-${filmId}`,
    sourceId: "parvec-part-1",
    status: overallSaturationDelta?.unit === "percent-difference-magnitude" || filmId === "kodak_ultramax_400"
      ? "conflicting" : overallSaturationDelta ? "reported" : "estimated",
    summary,
    methodology: parvecMethodology,
    limitations: parvecLimitations,
    overallSaturationDelta,
    approximateOverlay: approximateOverlay(filmId),
    hueObservations,
    evidenceId: `parvec-${filmId}`,
  };
}

function statedDelta(value: number, precision: number, timestampSeconds: number, unsigned = false): NumericMeasurement {
  return {
    value,
    unit: unsigned ? "percent-difference-magnitude" : "percent-delta",
    precision,
    derivation: "direct-statement",
    confidence: "low",
    uncertainty: null,
    uncertaintyNote: "Not reported by the author; decimal precision is not an error estimate.",
    timestampSeconds,
    sourceId: "parvec-part-1",
    method: "Transcribed from PARVEC's spoken overall-saturation comparison; retained as a sourced observation because the aggregate formula is unavailable.",
  };
}

const iso = (nominal: number): SpeedRating => ({ label: `ISO ${nominal}`, nominal, standard: "ISO" });
const ei = (nominal: number): SpeedRating => ({ label: `EI ${nominal}`, nominal, standard: "EI" });
const isoRange = (minimum: number, maximum: number): SpeedRating => ({
  label: `EI ${minimum}–${maximum}`,
  minimum,
  maximum,
  standard: "manufacturer guidance",
});

export const filmStocks: FilmStock[] = [
  {
    id: "cinestill_50d", name: "CineStill 50D", manufacturer: "CineStill", emulsionFamilyId: "cinestill-50d", aliases: [],
    speed: ei(50), type: "Color Negative", process: "C-41", formats: ["35mm", "120"], lifecycle: "current",
    description: "Daylight-balanced, fine-grain color negative film prepared for standard C-41 processing.", image: "/films/cinestill_50d.webp",
    bestFor: ["Bright daylight", "Fine detail", "Cinematic work"], specificationSourceIds: ["cinestill-catalog"], verificationStatus: "estimated",
    rendition: parvecRendition("cinestill_50d", "PARVEC's vectorscope frame is archived, but no reproducible aggregate or six-channel values have been published.", [{ family: "Blue/cyan", observation: "The archived scope provides a visible cool-axis comparison; no numeric magnitude is claimed here." }]),
  },
  {
    id: "kodak_ektar_100", name: "Kodak Ektar 100", manufacturer: "Kodak", emulsionFamilyId: "kodak-ektar-100", aliases: [],
    speed: iso(100), type: "Color Negative", process: "C-41", formats: ["35mm", "120"], lifecycle: "current",
    description: "Professional ISO 100 color negative film marketed for ultra-fine grain and vivid color.", image: "/films/kodak_ektar_100.webp",
    bestFor: ["Landscape", "Product", "Architecture"], specificationSourceIds: ["kodak-professional-catalog"], verificationStatus: "estimated",
    rendition: parvecRendition("kodak_ektar_100", "The vectorscope comparison is preserved as an approximate overlay; its coordinates are not treated as calibrated per-hue measurements.", [{ family: "Red/yellow", observation: "The frame shows the measured warm-color vectors relative to PARVEC's reference target." }]),
  },
  {
    id: "film_onehundred_100", name: "Film Onehundred 100", manufacturer: "Onehundred Film", emulsionFamilyId: "onehundred-100", aliases: [],
    speed: iso(100), type: "Color Negative", process: "C-41", formats: ["35mm"], lifecycle: "unknown",
    description: "A boutique ISO 100 color-negative stock included in PARVEC's controlled comparison.", image: "/films/film_onehundred_100.webp",
    bestFor: ["Creative color", "Daylight"], specificationSourceIds: ["parvec-part-1"], verificationStatus: "estimated",
    rendition: parvecRendition("film_onehundred_100", "The film-specific scope is archived and the comparison shape remains visible as an approximation; exact red dominance is not claimed.", [{ family: "All patches", observation: "Use the timestamped scope for the visible comparison until raw values are available." }]),
  },
  {
    id: "kodak_pro_image_100", name: "Kodak Pro Image 100", manufacturer: "Kodak", emulsionFamilyId: "kodak-pro-image-100", aliases: [],
    speed: iso(100), type: "Color Negative", process: "C-41", formats: ["35mm"], lifecycle: "current",
    description: "Professional ISO 100 color negative film designed for portrait and social photography.", image: "/films/kodak_pro_image_100.webp",
    bestFor: ["Portrait", "Travel", "Daylight"], specificationSourceIds: ["kodak-professional-catalog"], verificationStatus: "estimated",
    rendition: parvecRendition("kodak_pro_image_100", "PARVEC notes that this tested roll rendered unusually subdued; that result should not be generalized to every batch or workflow.", [{ family: "Overall", observation: "The archived scope is treated as one tested sample, not a universal emulsion specification." }]),
  },
  {
    id: "kodak_portra_160", name: "Kodak Portra 160", manufacturer: "Kodak", emulsionFamilyId: "kodak-portra-160", aliases: [],
    speed: iso(160), type: "Color Negative", process: "C-41", formats: ["35mm", "120", "sheet"], lifecycle: "current",
    description: "Fine-grain professional color negative film intended for controlled portrait and commercial work.", image: "/films/kodak_portra_160.webp",
    bestFor: ["Portrait", "Studio", "Fashion"], specificationSourceIds: ["kodak-professional-catalog"], verificationStatus: "estimated",
    rendition: parvecRendition("kodak_portra_160", "The vectorscope is verified against the video; no exact aggregate value is claimed.", [{ family: "Skin-tone patches", observation: "The frame preserves PARVEC's measured placement for direct visual review." }]),
  },
  {
    id: "kodak_colorplus_200", name: "Kodak ColorPlus 200", manufacturer: "Kodak", emulsionFamilyId: "kodak-colorplus-200", aliases: [],
    speed: iso(200), type: "Color Negative", process: "C-41", formats: ["35mm"], lifecycle: "current",
    description: "General-purpose daylight color negative film.", image: "/films/kodak_colorplus_200.webp",
    bestFor: ["Everyday photography", "Daylight", "Travel"], specificationSourceIds: ["kodak-professional-catalog"], verificationStatus: "estimated",
    rendition: parvecRendition("kodak_colorplus_200", "The narration gives an approximately 8% difference without an explicit sign. The ranking does not resolve the direction; the former positive sign is withheld.", [{ family: "Yellow", observation: "The scope shows a pronounced yellow response in this test." }], statedDelta(8, 0, 1741, true)),
  },
  {
    id: "kodak_gold_200", name: "Kodak Gold 200", manufacturer: "Kodak", emulsionFamilyId: "kodak-gold-200", aliases: [],
    speed: iso(200), type: "Color Negative", process: "C-41", formats: ["35mm", "120"], lifecycle: "current",
    description: "General-purpose daylight color negative film with a consumer-oriented specification.", image: "/films/kodak_gold_200.webp",
    bestFor: ["Everyday photography", "Travel", "Daylight"], specificationSourceIds: ["kodak-professional-catalog"], verificationStatus: "estimated",
    rendition: parvecRendition("kodak_gold_200", "The original comparison shape remains available as an approximate overlay; no exact overall figure is asserted.", [{ family: "Warm patches", observation: "The scope records PARVEC's warm-patch placement without converting it into an undocumented warm score." }]),
  },
  {
    id: "fujifilm_200", name: "Fujifilm 200", manufacturer: "Fujifilm", emulsionFamilyId: "fujifilm-200-us", aliases: [], generation: "Current US-market product",
    speed: iso(200), type: "Color Negative", process: "C-41", formats: ["35mm"], lifecycle: "current",
    description: "Current-market daylight ISO 200 color negative film; generation and region are explicit because older Fujicolor products differ.", image: "/films/fujifilm_200.webp",
    bestFor: ["Everyday photography", "Daylight"], specificationSourceIds: ["fujifilm-200"], verificationStatus: "estimated",
    rendition: parvecRendition("fujifilm_200", "PARVEC presents a direct scope comparison with ColorPlus 200; the site does not convert visual similarity into an unverified emulsion identity claim.", [{ family: "All patches", observation: "The evidence frame places Fujifilm 200 and ColorPlus 200 side by side." }]),
  },
  {
    id: "harman_phoenix_200", name: "Harman Phoenix 200", manufacturer: "HARMAN", emulsionFamilyId: "harman-phoenix", aliases: [], generation: "Original / first generation",
    speed: iso(200), type: "Color Negative", process: "C-41", formats: ["35mm", "120"], lifecycle: "limited",
    description: "HARMAN's first-generation experimental color negative film, kept distinct from Phoenix II.", image: "/films/harman_phoenix_200.webp",
    bestFor: ["Experimental work", "High contrast scenes"], specificationSourceIds: ["parvec-part-1", "harman-phoenix-ii"], verificationStatus: "estimated",
    rendition: parvecRendition("harman_phoenix_200", "PARVEC reports roughly sixteen percent lower overall saturation for the tested first-generation stock; this is not an independently reproduced result.", [{ family: "Hue shifts", observation: "Changes in hue direction cannot be represented by a saturation-only radar plot." }], statedDelta(-16, 0, 1762)),
  },
  {
    id: "kodak_portra_400", name: "Kodak Portra 400", manufacturer: "Kodak", emulsionFamilyId: "kodak-portra-400", aliases: [],
    speed: iso(400), type: "Color Negative", process: "C-41", formats: ["35mm", "120", "sheet"], lifecycle: "current",
    description: "Professional color negative film designed for natural skin tones and broad exposure latitude.", image: "/films/kodak_portra_400.webp",
    bestFor: ["Portrait", "Wedding", "Mixed lighting"], specificationSourceIds: ["kodak-professional-catalog"], verificationStatus: "estimated",
    rendition: parvecRendition("kodak_portra_400", "PARVEC reports roughly eighteen percent lower overall saturation, contradicting the previous +5% site value. The raw calculation remains unavailable.", [{ family: "Cool patches", observation: "The scope shows comparatively restrained cool-color vectors in this workflow." }], statedDelta(-18, 0, 1762)),
  },
  {
    id: "kodak_ultramax_400", name: "Kodak UltraMax 400", manufacturer: "Kodak", emulsionFamilyId: "kodak-ultramax-400", aliases: [],
    speed: iso(400), type: "Color Negative", process: "C-41", formats: ["35mm"], lifecycle: "current",
    description: "General-purpose high-speed daylight color negative film.", image: "/films/kodak_ultramax_400.webp",
    bestFor: ["Travel", "Street", "Variable light"], specificationSourceIds: ["kodak-professional-catalog"], verificationStatus: "estimated",
    rendition: parvecRendition("kodak_ultramax_400", "The narration explicitly describes a 7.15% increase, but the ranking graphic uses unsigned differences. Retained as an author-reported statement with unresolved chart semantics, not a verified calculation.", [{ family: "Overall", observation: "The original +16.7% site aggregate was not reproducible from source measurements." }], statedDelta(7.15, 2, 1732)),
  },
  {
    id: "lomography_color_400", name: "Lomography Color Negative 400", manufacturer: "Lomography", emulsionFamilyId: "lomography-color-negative-400", aliases: ["Lomography Color 400"],
    speed: iso(400), type: "Color Negative", process: "C-41", formats: ["35mm", "120"], lifecycle: "current",
    description: "All-purpose Lomography color negative film available in 35mm and 120.", image: "/films/lomography_color_400.webp",
    bestFor: ["Everyday photography", "Cloudy daylight", "Travel"], specificationSourceIds: ["lomography-color-negative"], verificationStatus: "estimated",
    rendition: parvecRendition("lomography_color_400", "The narration gives an approximately 8.2% difference without an explicit sign. Direction remains unresolved; no positive sign is assigned.", [{ family: "Yellow/green", observation: "The evidence frame preserves the measured yellow and green vectors." }], statedDelta(8.2, 1, 1741, true)),
  },
  {
    id: "lomochrome_color_92", name: "LomoChrome Color ’92", manufacturer: "Lomography", emulsionFamilyId: "lomochrome-color-92", aliases: ["LomoChrome Color '92"],
    speed: iso(400), type: "Color Negative", process: "C-41", formats: ["35mm", "120", "110"], lifecycle: "current",
    description: "A Lomography color-negative emulsion designed for a distinctly retro rendering.", image: "/films/lomochrome_color_92.webp",
    bestFor: ["Creative work", "Street", "Retro styling"], specificationSourceIds: ["lomography-lomochrome"], verificationStatus: "estimated",
    rendition: parvecRendition("lomochrome_color_92", "PARVEC reports roughly twenty-one percent lower overall saturation, replacing the site's previous -1.7% aggregate. Raw measurements are unavailable.", [{ family: "Warm patches", observation: "The evidence frame shows uneven warm-patch extension rather than a uniformly saturated profile." }], statedDelta(-21, 0, 1762)),
  },
  {
    id: "candido_800t", name: "Candido 800T", manufacturer: "Candido", emulsionFamilyId: "candido-800t-tested-sample", aliases: [],
    speed: ei(800), type: "Color Negative", process: "C-41", formats: ["35mm"], lifecycle: "unknown",
    description: "The Candido-branded tungsten-balanced sample in PARVEC's study. Specifications here describe that tested product; equivalence to CineStill is not established.",
    bestFor: ["Tungsten light", "Night"], specificationSourceIds: ["parvec-part-1"], verificationStatus: "estimated",
    rendition: parvecRendition("candido_800t", "The source scope is labeled Candido 800T. Its observations are not transferred to the separate CineStill 800T product record.", [{ family: "Tungsten balance", observation: "Color balance depends strongly on illuminant and filtration; no universal daylight score is asserted." }]),
  },

  ...[
    ["kodak_portra_800", "Kodak Portra 800", "Kodak", "kodak-portra-800", iso(800), "Color Negative", "C-41", ["35mm", "120"], "current", "High-speed professional color negative film for natural skin tones and difficult light.", ["Portrait", "Low light"], ["kodak-portra-800"]],
    ["cinestill_400d", "CineStill 400Dynamic", "CineStill", "cinestill-400d", ei(400), "Color Negative", "C-41", ["35mm", "120", "4×5"], "current", "Daylight-balanced color negative film designed for still photography with wide exposure latitude.", ["Everyday photography", "Mixed light"], ["cinestill-400d"]],
    ["fujifilm_400", "Fujifilm 400", "Fujifilm", "fujifilm-400", iso(400), "Color Negative", "C-41", ["35mm"], "current", "Current ISO 400 daylight consumer color negative film.", ["Everyday photography", "Variable light"], ["fujifilm-400"]],
    ["harman_phoenix_ii_200", "Harman Phoenix II 200", "HARMAN", "harman-phoenix-ii", iso(200), "Color Negative", "C-41", ["35mm", "120"], "current", "Second-generation HARMAN color film, explicitly separated from the original Phoenix tested by PARVEC.", ["Creative color", "Daylight"], ["harman-phoenix-ii"]],
    ["harman_red_125", "Harman Red 125", "HARMAN", "harman-red-125", iso(125), "Creative Color Negative", "C-41", ["35mm", "120"], "current", "Creative redscale-style color film for non-naturalistic rendering.", ["Experimental work"], ["harman-red-125"]],
    ["harman_switch_azure_125", "Harman Switch Azure 125", "HARMAN", "harman-switch-azure", iso(125), "Creative Color Negative", "C-41", ["35mm", "120"], "current", "Creative false-color film whose color relationships intentionally switch.", ["Experimental work"], ["harman-switch-azure"]],
    ["kodak_ektachrome_e100", "Kodak Ektachrome E100", "Kodak", "kodak-ektachrome-e100", iso(100), "Color Reversal", "E-6", ["35mm", "120", "sheet"], "current", "Professional daylight color reversal film with a neutral tone scale and moderately enhanced color.", ["Landscape", "Studio", "Projection"], ["kodak-ektachrome-e100"]],
    ["fujichrome_provia_100f", "Fujichrome Provia 100F", "Fujifilm", "fujichrome-provia-100f", iso(100), "Color Reversal", "E-6", ["35mm", "120", "sheet"], "current", "Medium-saturation professional reversal film with ultra-fine grain.", ["Product", "Landscape", "Portrait"], ["fujifilm-reversal"]],
    ["fujichrome_velvia_50", "Fujichrome Velvia 50", "Fujifilm", "fujichrome-velvia-50", iso(50), "Color Reversal", "E-6", ["35mm", "120"], "current", "High-saturation daylight reversal film for color-intensive subjects.", ["Landscape", "Nature"], ["fujifilm-velvia-50"]],
    ["fujichrome_velvia_100", "Fujichrome Velvia 100", "Fujifilm", "fujichrome-velvia-100", iso(100), "Color Reversal", "E-6", ["35mm", "120", "sheet"], "limited", "High-saturation daylight reversal film; Fujifilm ended US distribution in 2021 and regional availability varies.", ["Landscape", "Nature"], ["fujifilm-velvia-100"]],
    ["lomography_color_100", "Lomography Color Negative 100", "Lomography", "lomography-color-negative-100", iso(100), "Color Negative", "C-41", ["35mm", "120"], "current", "Fine-grain daylight color negative film from Lomography's standard color family.", ["Bright daylight"], ["lomography-color-negative"]],
    ["lomography_color_800", "Lomography Color Negative 800", "Lomography", "lomography-color-negative-800", iso(800), "Color Negative", "C-41", ["35mm", "120"], "current", "High-speed color negative film from Lomography's standard color family.", ["Low light", "Action"], ["lomography-color-negative"]],
    ["lomochrome_classicolor_200", "LomoChrome Classicolor 200", "Lomography", "lomochrome-classicolor-200", iso(200), "Color Negative", "C-41", ["35mm", "110"], "current", "A 2025-formula handcrafted LomoChrome emulsion aimed at comparatively true-to-life color.", ["Everyday photography"], ["lomography-lomochrome"]],
    ["lomochrome_metropolis", "LomoChrome Metropolis", "Lomography", "lomochrome-metropolis-2021", isoRange(100, 400), "Creative Color Negative", "C-41", ["35mm", "120", "110"], "current", "Creative color-negative film marketed for muted tones and punchy contrast.", ["Urban scenes", "Creative work"], ["lomography-lomochrome"]],
    ["lomochrome_purple", "LomoChrome Purple Pétillant", "Lomography", "lomochrome-purple-2021", isoRange(100, 400), "Creative Color Negative", "C-41", ["35mm", "120", "110"], "current", "Creative color-shifting negative film with a purple-oriented palette.", ["Experimental work"], ["lomography-lomochrome"]],
    ["lomochrome_turquoise", "LomoChrome Turquoise", "Lomography", "lomochrome-turquoise-2021", isoRange(100, 400), "Creative Color Negative", "C-41", ["35mm", "120", "110"], "current", "Creative color-shifting negative film with turquoise-oriented rendering.", ["Experimental work"], ["lomography-lomochrome"]],
    ["wolfen_nc400", "WOLFEN NC400", "ORWO / Filmotec", "wolfen-nc400", iso(400), "Color Negative", "C-41", ["35mm"], "limited", "German-made color negative film documented by Filmotec.", ["Creative color", "Daylight"], ["wolfen-nc400"]],
    ["wolfen_nc500", "WOLFEN NC500", "ORWO / Filmotec", "wolfen-nc500", iso(400), "Color Negative", "C-41", ["35mm"], "limited", "The manufacturer datasheet specifies ISO 400/27, despite the NC500 product name.", ["Creative color", "Variable light"], ["wolfen-nc500"]],
    ["adox_color_mission_200", "ADOX Color Mission 200", "ADOX", "adox-color-mission-200", iso(200), "Color Negative", "C-41", ["35mm"], "limited", "Limited color film sold to fund ADOX's long-term color-film research program.", ["Daylight", "Community-funded research"], ["adox-color-mission"]],
    ["ilfocolor_vintage_400_plus", "ILFOCOLOR Vintage Tone 400 Plus", "ILFORD ILFOCOLOR", "ilfocolor-vintage-400-plus", iso(400), "Color Negative", "C-41", ["35mm"], "current", "Daylight-balanced ISO 400 color negative film marketed for a vintage palette.", ["Street", "Overcast light"], ["ilfocolor-catalog"]],
    ["ilfocolor_vivid_400", "ILFOCOLOR Vivid 400", "ILFORD ILFOCOLOR", "ilfocolor-vivid-400", iso(400), "Color Negative", "C-41", ["35mm"], "current", "ISO 400 color negative film marketed for vivid color and moderate contrast.", ["Everyday photography"], ["ilfocolor-catalog"]],
    ["ilfochrome_100", "ILFOCHROME 100", "ILFORD ILFOCOLOR", "eastman-5294", iso(100), "Color Reversal", "E-6", ["35mm"], "current", "ISO 100 color reversal respool identified by ILFOCOLOR as Eastman 5294.", ["Projection", "Color accuracy"], ["ilfochrome-100"]],
    ["kodak_vision3_50d", "Kodak VISION3 50D", "Kodak", "kodak-vision3-50d", ei(50), "Color Negative", "ECN-2", ["35mm bulk", "16mm", "65mm"], "current", "Daylight-balanced motion-picture negative film; retail still-photo respools must remain linked to this emulsion family.", ["Cinema", "Bright daylight"], ["kodak-vision3"]],
    ["kodak_vision3_200t", "Kodak VISION3 200T", "Kodak", "kodak-vision3-200t", ei(200), "Color Negative", "ECN-2", ["35mm bulk", "16mm", "65mm"], "current", "Tungsten-balanced motion-picture negative film.", ["Cinema", "Tungsten light"], ["kodak-vision3"]],
    ["kodak_vision3_250d", "Kodak VISION3 250D", "Kodak", "kodak-vision3-250d", ei(250), "Color Negative", "ECN-2", ["35mm bulk", "16mm", "65mm"], "current", "Daylight-balanced motion-picture negative film.", ["Cinema", "Daylight"], ["kodak-vision3"]],
    ["kodak_vision3_500t", "Kodak VISION3 500T", "Kodak", "kodak-vision3-500t", ei(500), "Color Negative", "ECN-2", ["35mm bulk", "16mm", "65mm"], "current", "High-speed tungsten-balanced motion-picture negative film.", ["Cinema", "Low light"], ["kodak-vision3"]],
    ["kodak_aerocolor_iv_2460", "Kodak AEROCOLOR IV 2460", "Kodak", "kodak-aerocolor-iv-2460", { label: "Aerial exposure index varies", standard: "manufacturer guidance" }, "Aerial Color Negative", "C-41 / lab dependent", ["aerial bulk roll"], "current", "Aerial color-negative film; consumer respools should be aliases, not separate measured emulsions.", ["Aerial imaging", "Specialist respooling"], ["kodak-aerocolor-iv"]],
  ].map(([id, name, manufacturer, emulsionFamilyId, speed, type, process, formats, lifecycle, description, bestFor, specificationSourceIds]) => ({
    id, name, manufacturer, emulsionFamilyId,
    aliases: id === "ilfochrome_100" ? ["Eastman 5294 respool"] : [],
    speed, type, process, formats, lifecycle, description, bestFor, specificationSourceIds, verificationStatus: "spec-only",
  } as FilmStock)),
  ...additionalFilmStocks,
];

for (const film of filmStocks) {
  if (film.rendition) film.verificationStatus = film.rendition.status;
  if (film.id === "lomography_color_100") film.specificationSourceIds = ["lomo-color-100"];
  if (film.id === "lomography_color_800") film.specificationSourceIds = ["lomo-color-800"];
  const references = [...(additionalSpecificationSources[film.id] ?? []), ...(specificationResearchLinks[film.id] ?? [])];
  if (references) film.specificationSourceIds = [...new Set([...film.specificationSourceIds, ...references])];
  if (film.id === "kodak_ektar_100") film.formats = ["35mm", "120", "sheet"];
  if (film.id === "kodak_aerocolor_iv_2460") {
    film.lifecycle = "unknown";
    film.description = "Aerial negative film documented for AN-6 and compatible with C-41. Aerial exposure guidance is not a ground-photography ISO speed. The historical sheet does not establish current supply.";
  }
  if (!film.image) {
    film.image = `/films/${film.id}.webp`;
  }
}

export const filmById = new Map(filmStocks.map((film) => [film.id, film]));

export function formatFilmSpeed(speed: SpeedRating): string {
  return speed.label;
}

export function formatMeasurement(metric: NumericMeasurement): string {
  const sign = metric.unit === "percent-delta" && metric.value > 0 ? "+" : "";
  const suffix = metric.unit === "percent-difference-magnitude" ? "% difference (sign unresolved)" : metric.unit === "percent-delta" ? "%" : "x";
  return `${sign}${metric.value.toFixed(metric.precision)}${suffix}`;
}
