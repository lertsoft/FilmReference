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
  "SpyderCHECKR 24 shot under a high-CRI light with the same camera and lens, bracketed ±1 stop, lab developed, camera-scanned with fixed light and white balance, then normalized to gray before comparing HSL.";

const parvecLimitations = [
  "Lab chemistry, scanner profiles, and how you invert the negative can noticeably shift the colors.",
  "PARVEC hasn't published raw per-patch measurements or the exact summary formula yet.",
  "Video screenshots are here for reference, not as calibrated color data.",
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
    label: "PARVEC video reading (approximate)",
    warning: "Approximate shape read from PARVEC's video frame; not lab-calibrated and not used for calculations.",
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
    uncertaintyNote: "No margin of error reported in the video.",
    timestampSeconds,
    sourceId: "parvec-part-1",
    method: "Quoted from PARVEC's spoken saturation summary in Part 1.",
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
    description: "Daylight-balanced, fine-grain color negative film designed for standard C-41 processing.", image: "/films/cinestill_50d.webp",
    bestFor: ["Bright daylight", "Fine detail", "Cinematic work"], specificationSourceIds: ["cinestill-catalog"], verificationStatus: "estimated",
    rendition: parvecRendition("cinestill_50d", "PARVEC's vectorscope frame is archived, though no overall saturation percentage was announced.", [{ family: "Cyan & magenta", observation: "Frame 567s pushes cyan and yellow-red near or above reference while keeping magenta short (~0.6x)." }]),
  },
  {
    id: "kodak_ektar_100", name: "Kodak Ektar 100", manufacturer: "Kodak", emulsionFamilyId: "kodak-ektar-100", aliases: [],
    speed: iso(100), type: "Color Negative", process: "C-41", formats: ["35mm", "120", "sheet"], lifecycle: "current",
    description: "Professional ISO 100 color negative film known for ultra-fine grain and vivid color.", image: "/films/kodak_ektar_100.webp",
    bestFor: ["Landscape", "Product", "Architecture"], specificationSourceIds: ["kodak-professional-catalog"], verificationStatus: "estimated",
    rendition: parvecRendition("kodak_ektar_100", "Read visually from the PARVEC frame; matches the video's observation that Ektar evenly pulls back several hues.", [{ family: "Balanced chroma", observation: "Frame 645s keeps red, blue, and magenta near 1.0x reference with slightly shorter green (~0.8x) and cyan (~0.9x)." }]),
  },
  {
    id: "film_onehundred_100", name: "1Hundred Film", manufacturer: "Hundred Film", emulsionFamilyId: "onehundred-100", aliases: ["Film Onehundred 100"],
    speed: { label: "EI 100 (ISO 125 base)", nominal: 100, standard: "manufacturer guidance" }, type: "Color Negative", process: "C-41", formats: ["35mm"], lifecycle: "current",
    description: "Boutique ISO 125 color negative film rated by Hundred Film at EI 100 and featured in PARVEC's Part 1 comparison ('1 Hundred Film').", image: "/films/film_onehundred_100.webp",
    bestFor: ["Creative color", "Daylight"], specificationSourceIds: ["hundred-film-product", "hundred-film-home", "parvec-part-1"], verificationStatus: "estimated",
    rendition: parvecRendition("film_onehundred_100", "Read from the '1 Hundred Film' scope at 708s, showing strong green, cyan, and magenta; no overall saturation percentage was announced.", [{ family: "All patches", observation: "Frame 708s shows extended magenta (~1.3x), green (~1.2x), and cyan (~1.2x) with slightly pulled-back yellow (~0.9x)." }]),
  },
  {
    id: "kodak_pro_image_100", name: "Kodak Pro Image 100", manufacturer: "Kodak", emulsionFamilyId: "kodak-pro-image-100", aliases: [],
    speed: iso(100), type: "Color Negative", process: "C-41", formats: ["35mm"], lifecycle: "current",
    description: "Professional ISO 100 color negative film made for portraits and everyday daylight.", image: "/films/kodak_pro_image_100.webp",
    bestFor: ["Portrait", "Travel", "Daylight"], specificationSourceIds: ["kodak-professional-catalog"], verificationStatus: "estimated",
    rendition: parvecRendition("kodak_pro_image_100", "PARVEC left Pro Image 100 out of the Part 1 ranking at 13:50 because of an exposure/dev issue on that roll, so this subdued scope only reflects that test roll.", [{ family: "Overall", observation: "Frame 859s shows uniformly subdued warm, green, and magenta vectors (~0.7x–0.8x) from the flagged roll issue." }]),
  },
  {
    id: "kodak_portra_160", name: "Kodak Portra 160", manufacturer: "Kodak", emulsionFamilyId: "kodak-portra-160", aliases: [],
    speed: iso(160), type: "Color Negative", process: "C-41", formats: ["35mm", "120", "sheet"], lifecycle: "current",
    description: "Fine-grain professional color negative film built for portraits and studio work.", image: "/films/kodak_portra_160.webp",
    bestFor: ["Portrait", "Studio", "Fashion"], specificationSourceIds: ["kodak-professional-catalog"], verificationStatus: "estimated",
    rendition: parvecRendition("kodak_portra_160", "Read visually from frame 891s; no overall saturation percentage was announced in Part 1.", [{ family: "Skin-tone patches", observation: "Frame 891s stays tight around 0.9x–1.0x reference across every color channel." }]),
  },
  {
    id: "kodak_colorplus_200", name: "Kodak ColorPlus 200", manufacturer: "Kodak", emulsionFamilyId: "kodak-colorplus-200", aliases: [],
    speed: iso(200), type: "Color Negative", process: "C-41", formats: ["35mm"], lifecycle: "current",
    description: "Classic consumer ISO 200 daylight color negative film.", image: "/films/kodak_colorplus_200.webp",
    bestFor: ["Everyday photography", "Daylight", "Travel"], specificationSourceIds: ["kodak-professional-catalog"], verificationStatus: "estimated",
    rendition: parvecRendition("kodak_colorplus_200", "PARVEC mentions an ~8% difference on the unsigned chart, so whether it's +8% or -8% isn't clear from the video alone.", [{ family: "Yellow & cyan", observation: "Frame 964s pushes yellow (~1.1x) and cyan (~1.2x) with shorter magenta (~0.8x)." }], statedDelta(8, 0, 1741, true)),
  },
  {
    id: "kodak_gold_200", name: "Kodak Gold 200", manufacturer: "Kodak", emulsionFamilyId: "kodak-gold-200", aliases: [],
    speed: iso(200), type: "Color Negative", process: "C-41", formats: ["35mm", "120"], lifecycle: "current",
    description: "Warm, classic consumer daylight color negative film.", image: "/films/kodak_gold_200.webp",
    bestFor: ["Everyday photography", "Travel", "Daylight"], specificationSourceIds: ["kodak-professional-catalog"], verificationStatus: "estimated",
    rendition: parvecRendition("kodak_gold_200", "Read visually from frame 1042s; no overall saturation percentage was announced in Part 1.", [{ family: "Cyan & magenta", observation: "Frame 1042s shows strong cyan (~1.2x) and yellow (~1.1x) alongside pulled-back magenta (~0.6x)." }]),
  },
  {
    id: "fujifilm_200", name: "Fujifilm 200", manufacturer: "Fujifilm", emulsionFamilyId: "fujifilm-200-us", aliases: [], generation: "Current US-market product",
    speed: iso(200), type: "Color Negative", process: "C-41", formats: ["35mm"], lifecycle: "current",
    description: "Current US-market ISO 200 color negative film, kept separate from the discontinued Japanese Fujicolor C200.", image: "/films/fujifilm_200.webp",
    bestFor: ["Everyday photography", "Daylight"], specificationSourceIds: ["fujifilm-200"], verificationStatus: "estimated",
    rendition: parvecRendition("fujifilm_200", "Shown side by side with ColorPlus 200 at 1080s; we don't treat a similar scope shape as proof they're the same emulsion.", [{ family: "All patches", observation: "Left scope at 1080s keeps red, green, cyan, and magenta slightly shorter (~0.9x) than ColorPlus 200." }]),
  },
  {
    id: "harman_phoenix_200", name: "Harman Phoenix 200", manufacturer: "HARMAN", emulsionFamilyId: "harman-phoenix", aliases: [], generation: "Original / first generation (retired)",
    speed: iso(200), type: "Color Negative", process: "C-41", formats: ["35mm", "120"], lifecycle: "discontinued",
    description: "HARMAN's original experimental color negative film (now replaced by Phoenix II / Phoenix 125).", image: "/films/harman_phoenix_200.webp",
    bestFor: ["Experimental work", "High contrast scenes"], specificationSourceIds: ["parvec-part-1", "harman-phoenix-ii", "harman-phoenix-generation"], verificationStatus: "estimated",
    rendition: parvecRendition("harman_phoenix_200", "PARVEC reports -16% overall saturation; frame 1220s shows collapsed magenta paired with strong red, green, and cyan plus noticeable hue shifts.", [{ family: "Hue shifts & magenta", observation: "Frame 1220s pulls magenta near the center (~0.2x) and rotates reds toward orange and blues toward cyan." }], statedDelta(-16, 0, 1762)),
  },
  {
    id: "kodak_portra_400", name: "Kodak Portra 400", manufacturer: "Kodak", emulsionFamilyId: "kodak-portra-400", aliases: [],
    speed: iso(400), type: "Color Negative", process: "C-41", formats: ["35mm", "120", "sheet"], lifecycle: "current",
    description: "Professional color negative film known for natural skin tones and wide exposure latitude.", image: "/films/kodak_portra_400.webp",
    bestFor: ["Portrait", "Wedding", "Mixed lighting"], specificationSourceIds: ["kodak-professional-catalog"], verificationStatus: "estimated",
    rendition: parvecRendition("kodak_portra_400", "PARVEC reports roughly 18% lower overall saturation (-18%), with frame 1328s keeping most colors subdued (~0.7x–0.8x) while deep blue holds near 1.0x.", [{ family: "Blue vs. warm/green", observation: "Frame 1328s matches PARVEC's note ('only blue stands out') with restrained warm, green, and cyan tones." }], statedDelta(-18, 0, 1762)),
  },
  {
    id: "kodak_ultramax_400", name: "Kodak UltraMax 400", manufacturer: "Kodak", emulsionFamilyId: "kodak-ultramax-400", aliases: [],
    speed: iso(400), type: "Color Negative", process: "C-41", formats: ["35mm"], lifecycle: "current",
    description: "Versatile, punchy high-speed daylight consumer color negative film.", image: "/films/kodak_ultramax_400.webp",
    bestFor: ["Travel", "Street", "Variable light"], specificationSourceIds: ["kodak-professional-catalog"], verificationStatus: "estimated",
    rendition: parvecRendition("kodak_ultramax_400", "PARVEC mentions a +7.15% saturation boost in the narration, though the ranking graphic labels the axis as unsigned Mean Absolute Difference %.", [{ family: "Overall", observation: "Frame 1412s reaches ~1.0x–1.2x across all six color sectors compared to PARVEC's digital target." }], statedDelta(7.15, 2, 1732)),
  },
  {
    id: "lomography_color_400", name: "Lomography Color Negative 400", manufacturer: "Lomography", emulsionFamilyId: "lomography-color-negative-400", aliases: ["Lomography Color 400"],
    speed: iso(400), type: "Color Negative", process: "C-41", formats: ["35mm", "120"], lifecycle: "current",
    description: "All-purpose Lomography color negative film available in 35mm and 120.", image: "/films/lomography_color_400.webp",
    bestFor: ["Everyday photography", "Cloudy daylight", "Travel"], specificationSourceIds: ["lomography-color-negative"], verificationStatus: "estimated",
    rendition: parvecRendition("lomography_color_400", "PARVEC notes ~8.2% on the Mean Absolute Difference chart without specifying whether it's +8.2% or -8.2%.", [{ family: "Yellow, cyan & magenta", observation: "Frame 1459s extends yellow (~1.1x), cyan (~1.2x), and magenta (~1.2x) while shifting greens slightly toward yellow." }], statedDelta(8.2, 1, 1741, true)),
  },
  {
    id: "lomochrome_color_92", name: "LomoChrome Color ’92", manufacturer: "Lomography", emulsionFamilyId: "lomochrome-color-92", aliases: ["LomoChrome Color '92"],
    speed: iso(400), type: "Color Negative", process: "C-41", formats: ["35mm", "120", "110"], lifecycle: "current",
    description: "A Lomography color-negative emulsion made for a distinct retro look.", image: "/films/lomochrome_color_92.webp",
    bestFor: ["Creative work", "Street", "Retro styling"], specificationSourceIds: ["lomography-lomochrome"], verificationStatus: "estimated",
    rendition: parvecRendition("lomochrome_color_92", "PARVEC reports roughly 21% lower overall saturation (-21%); frame 1560s shows muted warm and green tones paired with stronger cyan and blue.", [{ family: "Cyan & subdued warm", observation: "Frame 1560s shows cyan reaching ~1.2x while red, yellow, green, and magenta drop to ~0.6x–0.8x." }], statedDelta(-21, 0, 1762)),
  },
  {
    id: "candido_800t", name: "Candido 800T", manufacturer: "Candido", emulsionFamilyId: "candido-800t-tested-sample", aliases: [],
    speed: ei(800), type: "Color Negative", process: "C-41", formats: ["35mm"], lifecycle: "unknown",
    description: "Candido-branded tungsten-balanced film tested in PARVEC's C-41 run (separate Reserve guides also cover ECN-2). Kept separate from CineStill 800T even though slot #10 in the video shows both logos.",
    image: "/films/candido_800t.webp",
    bestFor: ["Tungsten light", "Night"], specificationSourceIds: ["parvec-part-1"], verificationStatus: "estimated",
    rendition: parvecRendition("candido_800t", "Frame 1624s is labeled Candido 800T while slot #10 in the ranking shows both Candido 800T and CineStill 800T, so these notes stay on Candido 800T only.", [{ family: "Tungsten balance", observation: "Frame 1624s shows active red, yellow, and cyan (~1.1x) with pulled-back green (~0.7x) and magenta (~0.8x)." }]),
  },

  ...[
    ["kodak_portra_800", "Kodak Portra 800", "Kodak", "kodak-portra-800", iso(800), "Color Negative", "C-41", ["35mm", "120"], "current", "High-speed professional color negative film for natural skin tones and difficult light.", ["Portrait", "Low light"], ["kodak-portra-800"]],
    ["cinestill_400d", "CineStill 400Dynamic", "CineStill", "cinestill-400d", ei(400), "Color Negative", "C-41", ["35mm", "120", "4×5"], "current", "Daylight-balanced color negative film designed for still photography with wide exposure latitude.", ["Everyday photography", "Mixed light"], ["cinestill-400d"]],
    ["fujifilm_400", "Fujifilm 400", "Fujifilm", "fujifilm-400", iso(400), "Color Negative", "C-41", ["35mm"], "current", "Current ISO 400 daylight consumer color negative film.", ["Everyday photography", "Variable light"], ["fujifilm-400"]],
    ["harman_phoenix_ii_200", "Harman Phoenix II 200", "HARMAN", "harman-phoenix-ii", iso(200), "Color Negative", "C-41", ["35mm", "120"], "current", "Second-generation HARMAN color film—kept separate from the original Phoenix tested by PARVEC.", ["Creative color", "Daylight"], ["harman-phoenix-ii"]],
    ["harman_red_125", "Harman Red 125", "HARMAN", "harman-red-125", iso(125), "Creative Color Negative", "C-41", ["35mm", "120"], "current", "Creative redscale color film made for heavy amber and red shifts.", ["Experimental work"], ["harman-red-125"]],
    ["harman_switch_azure_125", "Harman Switch Azure 125", "HARMAN", "harman-switch-azure", iso(125), "Creative Color Negative", "C-41", ["35mm", "120"], "current", "Creative false-color film that flips warm and cool tones.", ["Experimental work"], ["harman-switch-azure"]],
    ["kodak_ektachrome_e100", "Kodak Ektachrome E100", "Kodak", "kodak-ektachrome-e100", iso(100), "Color Reversal", "E-6", ["35mm", "120", "sheet"], "current", "Professional daylight slide film with clean neutrals and moderately punchy color.", ["Landscape", "Studio", "Projection"], ["kodak-ektachrome-e100"]],
    ["fujichrome_provia_100f", "Fujichrome Provia 100F", "Fujifilm", "fujichrome-provia-100f", iso(100), "Color Reversal", "E-6", ["35mm", "120", "sheet"], "current", "Balanced, ultra-fine-grain professional slide film.", ["Product", "Landscape", "Portrait"], ["fujifilm-reversal"]],
    ["fujichrome_velvia_50", "Fujichrome Velvia 50", "Fujifilm", "fujichrome-velvia-50", iso(50), "Color Reversal", "E-6", ["35mm", "120"], "current", "High-saturation daylight slide film built for vivid landscapes.", ["Landscape", "Nature"], ["fujifilm-velvia-50"]],
    ["fujichrome_velvia_100", "Fujichrome Velvia 100", "Fujifilm", "fujichrome-velvia-100", iso(100), "Color Reversal", "E-6", ["35mm", "120", "sheet"], "limited", "High-saturation daylight slide film; Fujifilm ended US distribution in 2021, so availability depends on region.", ["Landscape", "Nature"], ["fujifilm-velvia-100"]],
    ["lomography_color_100", "Lomography Color Negative 100", "Lomography", "lomography-color-negative-100", iso(100), "Color Negative", "C-41", ["35mm", "120"], "current", "Fine-grain daylight color negative film from Lomography's standard line.", ["Bright daylight"], ["lomo-color-100"]],
    ["lomography_color_800", "Lomography Color Negative 800", "Lomography", "lomography-color-negative-800", iso(800), "Color Negative", "C-41", ["35mm", "120"], "current", "High-speed color negative film from Lomography's standard line.", ["Low light", "Action"], ["lomo-color-800"]],
    ["lomochrome_classicolor_200", "LomoChrome Classicolor 200", "Lomography", "lomochrome-classicolor-200", iso(200), "Color Negative", "C-41", ["35mm", "110"], "current", "A 2025-formula handcrafted LomoChrome emulsion aimed at more true-to-life color.", ["Everyday photography"], ["lomography-lomochrome"]],
    ["lomochrome_metropolis", "LomoChrome Metropolis", "Lomography", "lomochrome-metropolis-2021", isoRange(100, 400), "Creative Color Negative", "C-41", ["35mm", "120", "110"], "current", "Creative color negative film known for muted tones and punchy contrast.", ["Urban scenes", "Creative work"], ["lomography-lomochrome"]],
    ["lomochrome_purple", "LomoChrome Purple Pétillant", "Lomography", "lomochrome-purple-2021", isoRange(100, 400), "Creative Color Negative", "C-41", ["35mm", "120", "110"], "current", "Creative color-shifting film that turns greens purple.", ["Experimental work"], ["lomography-lomochrome"]],
    ["lomochrome_turquoise", "LomoChrome Turquoise", "Lomography", "lomochrome-turquoise-2021", isoRange(100, 400), "Creative Color Negative", "C-41", ["35mm", "120", "110"], "current", "Creative color-shifting film that swings warm tones toward turquoise.", ["Experimental work"], ["lomography-lomochrome"]],
    ["wolfen_nc400", "WOLFEN NC400", "ORWO / Filmotec", "wolfen-nc400", iso(400), "Color Negative", "C-41", ["35mm"], "limited", "German-made color negative film documented by Filmotec.", ["Creative color", "Daylight"], ["wolfen-nc400"]],
    ["wolfen_nc500", "WOLFEN NC500", "ORWO / Filmotec", "wolfen-nc500", iso(400), "Color Negative", "C-41", ["35mm"], "limited", "Despite the NC500 name, Filmotec's datasheet rates this film at ISO 400/27°.", ["Creative color", "Variable light"], ["wolfen-nc500"]],
    ["adox_color_mission_200", "ADOX Color Mission 200", "ADOX", "adox-color-mission-200", iso(200), "Color Negative", "C-41", ["35mm"], "limited", "Limited color film sold to help fund ADOX's long-term color film R&D.", ["Daylight", "Community-funded research"], ["adox-color-mission"]],
    ["ilfocolor_vintage_400_plus", "ILFOCOLOR Vintage Tone 400 Plus", "ILFORD ILFOCOLOR", "ilfocolor-vintage-400-plus", iso(400), "Color Negative", "C-41", ["35mm"], "current", "Daylight-balanced ISO 400 color negative film tuned for a warm vintage look.", ["Street", "Overcast light"], ["ilfocolor-catalog"]],
    ["ilfocolor_vivid_400", "ILFOCOLOR Vivid 400", "ILFORD ILFOCOLOR", "ilfocolor-vivid-400", iso(400), "Color Negative", "C-41", ["35mm"], "current", "ISO 400 color negative film marketed for punchy color and moderate contrast.", ["Everyday photography"], ["ilfocolor-catalog"]],
    ["ilfochrome_100", "ILFOCHROME 100", "ILFORD ILFOCOLOR", "eastman-5294", iso(100), "Color Reversal", "E-6", ["35mm"], "current", "ISO 100 color slide film identified by ILFOCOLOR as respooled Eastman 5294.", ["Projection", "Color accuracy"], ["ilfochrome-100"]],
    ["kodak_vision3_50d", "Kodak VISION3 50D", "Kodak", "kodak-vision3-50d", ei(50), "Color Negative", "ECN-2", ["35mm bulk", "16mm", "65mm"], "current", "Daylight-balanced motion-picture negative film—often respooled for 35mm still photography.", ["Cinema", "Bright daylight"], ["kodak-vision3"]],
    ["kodak_vision3_200t", "Kodak VISION3 200T", "Kodak", "kodak-vision3-200t", ei(200), "Color Negative", "ECN-2", ["35mm bulk", "16mm", "65mm"], "current", "Tungsten-balanced motion-picture negative film.", ["Cinema", "Tungsten light"], ["kodak-vision3"]],
    ["kodak_vision3_250d", "Kodak VISION3 250D", "Kodak", "kodak-vision3-250d", ei(250), "Color Negative", "ECN-2", ["35mm bulk", "16mm", "65mm"], "current", "Daylight-balanced motion-picture negative film.", ["Cinema", "Daylight"], ["kodak-vision3"]],
    ["kodak_vision3_500t", "Kodak VISION3 500T", "Kodak", "kodak-vision3-500t", ei(500), "Color Negative", "ECN-2", ["35mm bulk", "16mm", "65mm"], "current", "High-speed tungsten-balanced motion-picture negative film.", ["Cinema", "Low light"], ["kodak-vision3"]],
    ["kodak_aerocolor_iv_2460", "Kodak AEROCOLOR IV 2460", "Kodak", "kodak-aerocolor-iv-2460", { label: "Aerial exposure index varies", standard: "manufacturer guidance" }, "Aerial Color Negative", "C-41 / lab dependent", ["aerial bulk roll"], "unknown", "Clear-base aerial negative film (documented for AN-6, also develops in C-41). Aerial exposure ratings work differently from standard still-film ISO.", ["Aerial imaging", "Specialist respooling"], ["kodak-aerocolor-iv"]],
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
