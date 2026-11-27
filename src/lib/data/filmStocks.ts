import { specificationResearchLinks } from "./specificationResearch";
import { additionalFilmStocks, additionalSpecificationSources } from "./researchCatalog";
import { assumptionProfiles } from "./assumptionProfiles";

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
  basis: "parvec-visual-transcription";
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
  process: "C-41" | "E-6" | "ECN-2" | "C-41 / ECN-2" | "C-41 / lab dependent";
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

// Approximate vectorscope overlays read directly from the verified PARVEC
// visual transcriptions in assumptionProfiles so coordinates stay single-sourced.
// They are uncalibrated visual transcriptions and are excluded from calculations.
function approximateOverlay(filmId: string): ApproximateOverlay | undefined {
  const profile = assumptionProfiles[filmId];
  if (!profile || profile.basis !== "parvec-visual-transcription") return undefined;
  return {
    values: profile.values,
    sourceId: "parvec-part-1",
    basis: "parvec-visual-transcription",
    label: "PARVEC visual transcription (uncalibrated)",
    warning: "Uncalibrated radial transcription from PARVEC video frame; not colorimetric patch data and not used for calculations.",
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
    rendition: parvecRendition("cinestill_50d", "PARVEC's vectorscope frame is archived, but no reproducible aggregate or six-channel values have been published.", [{ family: "Cyan & magenta", observation: "Frame 567s extends cyan/yellow-red rays to near/above reference while keeping magenta short (~0.6x)." }]),
  },
  {
    id: "kodak_ektar_100", name: "Kodak Ektar 100", manufacturer: "Kodak", emulsionFamilyId: "kodak-ektar-100", aliases: [],
    speed: iso(100), type: "Color Negative", process: "C-41", formats: ["35mm", "120", "sheet"], lifecycle: "current",
    description: "Professional ISO 100 color negative film marketed for ultra-fine grain and vivid color.", image: "/films/kodak_ektar_100.webp",
    bestFor: ["Landscape", "Product", "Architecture"], specificationSourceIds: ["kodak-professional-catalog"], verificationStatus: "estimated",
    rendition: parvecRendition("kodak_ektar_100", "The vectorscope comparison is preserved as an uncalibrated transcription matching PARVEC's statement that Ektar evenly desaturates several hues.", [{ family: "Balanced chroma", observation: "Frame 645s holds red/blue/magenta near 1.0x reference with slightly shorter green (~0.8x) and cyan (~0.9x)." }]),
  },
  {
    id: "film_onehundred_100", name: "1Hundred Film", manufacturer: "Hundred Film", emulsionFamilyId: "onehundred-100", aliases: ["Film Onehundred 100"],
    speed: { label: "EI 100 (ISO 125 base)", nominal: 100, standard: "manufacturer guidance" }, type: "Color Negative", process: "C-41", formats: ["35mm"], lifecycle: "current",
    description: "Boutique ISO 125 color-negative emulsion rated by Hundred Film at EI 100 and featured in PARVEC's Part 1 comparison ('1 Hundred Film').", image: "/films/film_onehundred_100.webp",
    bestFor: ["Creative color", "Daylight"], specificationSourceIds: ["hundred-film-product", "hundred-film-home", "parvec-part-1"], verificationStatus: "estimated",
    rendition: parvecRendition("film_onehundred_100", "The film-specific scope is archived ('1 Hundred Film' at 708s) and visually shows strong green, cyan, and magenta vectors; no numeric overall delta was published.", [{ family: "All patches", observation: "Frame 708s shows extended magenta (~1.3x), green (~1.2x), and cyan (~1.2x) vectors with slightly pulled-back yellow (~0.9x)." }]),
  },
  {
    id: "kodak_pro_image_100", name: "Kodak Pro Image 100", manufacturer: "Kodak", emulsionFamilyId: "kodak-pro-image-100", aliases: [],
    speed: iso(100), type: "Color Negative", process: "C-41", formats: ["35mm"], lifecycle: "current",
    description: "Professional ISO 100 color negative film designed for portrait and social photography.", image: "/films/kodak_pro_image_100.webp",
    bestFor: ["Portrait", "Travel", "Daylight"], specificationSourceIds: ["kodak-professional-catalog"], verificationStatus: "estimated",
    rendition: parvecRendition("kodak_pro_image_100", "PARVEC excluded Pro Image 100 from its Part 1 ranking at 13:50 due to an exposure/development anomaly; the subdued scope reflects only that tested roll.", [{ family: "Overall", observation: "Frame 859s shows uniformly restrained warm/green/magenta vectors (~0.7x–0.8x) due to the flagged roll anomaly." }]),
  },
  {
    id: "kodak_portra_160", name: "Kodak Portra 160", manufacturer: "Kodak", emulsionFamilyId: "kodak-portra-160", aliases: [],
    speed: iso(160), type: "Color Negative", process: "C-41", formats: ["35mm", "120", "sheet"], lifecycle: "current",
    description: "Fine-grain professional color negative film intended for controlled portrait and commercial work.", image: "/films/kodak_portra_160.webp",
    bestFor: ["Portrait", "Studio", "Fashion"], specificationSourceIds: ["kodak-professional-catalog"], verificationStatus: "estimated",
    rendition: parvecRendition("kodak_portra_160", "The vectorscope is transcribed from frame 891s; no exact aggregate percentage was published in Part 1.", [{ family: "Skin-tone patches", observation: "Frame 891s stays tight around 0.9x–1.0x reference across every hue channel." }]),
  },
  {
    id: "kodak_colorplus_200", name: "Kodak ColorPlus 200", manufacturer: "Kodak", emulsionFamilyId: "kodak-colorplus-200", aliases: [],
    speed: iso(200), type: "Color Negative", process: "C-41", formats: ["35mm"], lifecycle: "current",
    description: "General-purpose daylight color negative film.", image: "/films/kodak_colorplus_200.webp",
    bestFor: ["Everyday photography", "Daylight", "Travel"], specificationSourceIds: ["kodak-professional-catalog"], verificationStatus: "estimated",
    rendition: parvecRendition("kodak_colorplus_200", "The narration gives an approximately 8% difference on the unsigned Mean Absolute Difference chart; direction (+ or -) stays unresolved.", [{ family: "Yellow & cyan", observation: "Frame 964s extends yellow (~1.1x) and cyan (~1.2x) with shorter magenta (~0.8x)." }], statedDelta(8, 0, 1741, true)),
  },
  {
    id: "kodak_gold_200", name: "Kodak Gold 200", manufacturer: "Kodak", emulsionFamilyId: "kodak-gold-200", aliases: [],
    speed: iso(200), type: "Color Negative", process: "C-41", formats: ["35mm", "120"], lifecycle: "current",
    description: "General-purpose daylight color negative film with a consumer-oriented specification.", image: "/films/kodak_gold_200.webp",
    bestFor: ["Everyday photography", "Travel", "Daylight"], specificationSourceIds: ["kodak-professional-catalog"], verificationStatus: "estimated",
    rendition: parvecRendition("kodak_gold_200", "The comparison shape is transcribed directly from archived frame 1042s; no exact overall percentage was published.", [{ family: "Cyan & magenta", observation: "Frame 1042s shows strong cyan (~1.2x) and yellow (~1.1x) extension alongside pulled-back magenta (~0.6x)." }]),
  },
  {
    id: "fujifilm_200", name: "Fujifilm 200", manufacturer: "Fujifilm", emulsionFamilyId: "fujifilm-200-us", aliases: [], generation: "Current US-market product",
    speed: iso(200), type: "Color Negative", process: "C-41", formats: ["35mm"], lifecycle: "current",
    description: "Current-market daylight ISO 200 color negative film; generation and region are explicit because older Fujicolor products differ.", image: "/films/fujifilm_200.webp",
    bestFor: ["Everyday photography", "Daylight"], specificationSourceIds: ["fujifilm-200"], verificationStatus: "estimated",
    rendition: parvecRendition("fujifilm_200", "PARVEC presents a side-by-side comparison with ColorPlus 200 at 1080s; the site does not infer unverified emulsion equivalence from scope similarity.", [{ family: "All patches", observation: "Left scope in 1080s keeps red, green, cyan, and magenta slightly shorter (~0.9x) than ColorPlus 200." }]),
  },
  {
    id: "harman_phoenix_200", name: "Harman Phoenix 200", manufacturer: "HARMAN", emulsionFamilyId: "harman-phoenix", aliases: [], generation: "Original / first generation (retired)",
    speed: iso(200), type: "Color Negative", process: "C-41", formats: ["35mm", "120"], lifecycle: "discontinued",
    description: "HARMAN's retired first-generation experimental color negative film (succeeded by Phoenix II / Phoenix 125; product page retired 404).", image: "/films/harman_phoenix_200.webp",
    bestFor: ["Experimental work", "High contrast scenes"], specificationSourceIds: ["parvec-part-1", "harman-phoenix-ii", "harman-phoenix-generation"], verificationStatus: "estimated",
    rendition: parvecRendition("harman_phoenix_200", "PARVEC reports -16% overall saturation difference; frame 1220s shows collapsed magenta paired with strong red/green/cyan extensions and severe hue rotation.", [{ family: "Hue shifts & magenta", observation: "Frame 1220s collapses magenta near origin (~0.2x) and rotates reds toward orange and blues toward cyan—angles radial spokes cannot depict." }], statedDelta(-16, 0, 1762)),
  },
  {
    id: "kodak_portra_400", name: "Kodak Portra 400", manufacturer: "Kodak", emulsionFamilyId: "kodak-portra-400", aliases: [],
    speed: iso(400), type: "Color Negative", process: "C-41", formats: ["35mm", "120", "sheet"], lifecycle: "current",
    description: "Professional color negative film designed for natural skin tones and broad exposure latitude.", image: "/films/kodak_portra_400.webp",
    bestFor: ["Portrait", "Wedding", "Mixed lighting"], specificationSourceIds: ["kodak-professional-catalog"], verificationStatus: "estimated",
    rendition: parvecRendition("kodak_portra_400", "PARVEC reports roughly eighteen percent lower overall saturation (-18%), with frame 1328s keeping all sectors subdued (~0.7x–0.8x) except deep blue (~1.0x).", [{ family: "Blue vs. warm/green", observation: "Frame 1328s confirms PARVEC's remark ('only blue stands out') with restrained warm, green, and cyan rays." }], statedDelta(-18, 0, 1762)),
  },
  {
    id: "kodak_ultramax_400", name: "Kodak UltraMax 400", manufacturer: "Kodak", emulsionFamilyId: "kodak-ultramax-400", aliases: [],
    speed: iso(400), type: "Color Negative", process: "C-41", formats: ["35mm"], lifecycle: "current",
    description: "General-purpose high-speed daylight color negative film.", image: "/films/kodak_ultramax_400.webp",
    bestFor: ["Travel", "Street", "Variable light"], specificationSourceIds: ["kodak-professional-catalog"], verificationStatus: "estimated",
    rendition: parvecRendition("kodak_ultramax_400", "PARVEC narrates a +7.15% saturation increase, while the ranking bar chart uses unsigned Mean Absolute Difference %. Retained as an author-reported figure with unresolved chart semantics.", [{ family: "Overall", observation: "Frame 1412s reaches near/above 1.0x–1.2x across all six sectors relative to PARVEC's reference targets." }], statedDelta(7.15, 2, 1732)),
  },
  {
    id: "lomography_color_400", name: "Lomography Color Negative 400", manufacturer: "Lomography", emulsionFamilyId: "lomography-color-negative-400", aliases: ["Lomography Color 400"],
    speed: iso(400), type: "Color Negative", process: "C-41", formats: ["35mm", "120"], lifecycle: "current",
    description: "All-purpose Lomography color negative film available in 35mm and 120.", image: "/films/lomography_color_400.webp",
    bestFor: ["Everyday photography", "Cloudy daylight", "Travel"], specificationSourceIds: ["lomography-color-negative"], verificationStatus: "estimated",
    rendition: parvecRendition("lomography_color_400", "The narration gives ~8.2% on the Mean Absolute Difference chart without an explicit + or - sign.", [{ family: "Yellow, cyan & magenta", observation: "Frame 1459s extends yellow (~1.1x), cyan (~1.2x), and magenta (~1.2x) while shifting greens slightly yellowward." }], statedDelta(8.2, 1, 1741, true)),
  },
  {
    id: "lomochrome_color_92", name: "LomoChrome Color ’92", manufacturer: "Lomography", emulsionFamilyId: "lomochrome-color-92", aliases: ["LomoChrome Color '92"],
    speed: iso(400), type: "Color Negative", process: "C-41", formats: ["35mm", "120", "110"], lifecycle: "current",
    description: "A Lomography color-negative emulsion designed for a distinctly retro rendering.", image: "/films/lomochrome_color_92.webp",
    bestFor: ["Creative work", "Street", "Retro styling"], specificationSourceIds: ["lomography-lomochrome"], verificationStatus: "estimated",
    rendition: parvecRendition("lomochrome_color_92", "PARVEC reports roughly twenty-one percent lower overall saturation (-21%); frame 1560s matches muted warm/green sectors paired with stronger cyan/blue.", [{ family: "Cyan & subdued warm", observation: "Frame 1560s shows cyan reaching ~1.2x while red, yellow, green, and magenta drop to ~0.6x–0.8x." }], statedDelta(-21, 0, 1762)),
  },
  {
    id: "candido_800t", name: "Candido 800T", manufacturer: "Candido", emulsionFamilyId: "candido-800t-tested-sample", aliases: [],
    speed: ei(800), type: "Color Negative", process: "C-41", formats: ["35mm"], lifecycle: "unknown",
    description: "Candido-branded tungsten-balanced film tested in PARVEC's C-41 run (separate Reserve guide also documents ECN-2). Equivalence to CineStill 800T is not assumed despite #10 ranking slot sharing both logos.",
    image: "/films/candido_800t.webp",
    bestFor: ["Tungsten light", "Night"], specificationSourceIds: ["parvec-part-1"], verificationStatus: "estimated",
    rendition: parvecRendition("candido_800t", "Scope frame 1624s is titled Candido 800T while Part 1's #10 chart slot displays both Candido 800T and CineStill 800T; observations are kept on Candido 800T only.", [{ family: "Tungsten balance", observation: "Frame 1624s shows active red, yellow, and cyan rays (~1.1x) with pulled-back green (~0.7x) and magenta (~0.8x)." }]),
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
    ["lomography_color_100", "Lomography Color Negative 100", "Lomography", "lomography-color-negative-100", iso(100), "Color Negative", "C-41", ["35mm", "120"], "current", "Fine-grain daylight color negative film from Lomography's standard color family.", ["Bright daylight"], ["lomo-color-100"]],
    ["lomography_color_800", "Lomography Color Negative 800", "Lomography", "lomography-color-negative-800", iso(800), "Color Negative", "C-41", ["35mm", "120"], "current", "High-speed color negative film from Lomography's standard color family.", ["Low light", "Action"], ["lomo-color-800"]],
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
    ["kodak_aerocolor_iv_2460", "Kodak AEROCOLOR IV 2460", "Kodak", "kodak-aerocolor-iv-2460", { label: "Aerial exposure index varies", standard: "manufacturer guidance" }, "Aerial Color Negative", "C-41 / lab dependent", ["aerial bulk roll"], "unknown", "Aerial negative film documented for AN-6 and compatible with C-41. Aerial exposure guidance is not a ground-photography ISO speed. The historical sheet does not establish current supply.", ["Aerial imaging", "Specialist respooling"], ["kodak-aerocolor-iv"]],
  ].map(([id, name, manufacturer, emulsionFamilyId, speed, type, process, formats, lifecycle, description, bestFor, specificationSourceIds]) => ({
    id, name, manufacturer, emulsionFamilyId,
    aliases: id === "ilfochrome_100" ? ["Eastman 5294 respool"] : [],
    speed, type, process, formats, lifecycle, description, bestFor, specificationSourceIds, verificationStatus: "spec-only",
  } as FilmStock)),
  ...additionalFilmStocks,
];

for (const film of filmStocks) {
  if (film.rendition) film.verificationStatus = film.rendition.status;
  const references = [...(additionalSpecificationSources[film.id] ?? []), ...(specificationResearchLinks[film.id] ?? [])];
  if (references.length) film.specificationSourceIds = [...new Set([...film.specificationSourceIds, ...references])];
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
