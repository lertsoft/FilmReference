# Changelog

All notable changes to the **Film Rendition Reference** project are documented in this file. Instead of following version numbers, this log is organized chronologically by month.

---

## September 2026

### Added
- **Research & Methodology Section (`/research`)**:
  - Added a dedicated research catalog and documentation page detailing empirical methodologies, calculation standards, source citations, and experimental boundaries.
  - Documented strict distinctions between laboratory-measured data, author-reported figures, and manufacturer technical specifications.
- **New Data Visualizations**:
  - **Vectorscope Color Projection (`VectorscopeChart.svelte`)**: Interactive vectorscope chart visualizing color shifts and chromaticity relative to standard color chart targets.
  - **Delta Bar Chart (`DeltaBarChart.svelte`)**: Component illustrating relative overall saturation deltas and color differences with clear uncertainty indicators.
  - **Assumption Profiles Engine (`assumptionProfiles.ts`)**: 6-axis relative saturation curves modeled from manufacturer technical specifications, spectral sensitivity curves, and photographic consensus.
- **Technical Datasheets & Asset Library**:
  - Integrated 30+ official manufacturer PDF datasheets (`static/datasheets/`, `src/lib/data/datasheets.ts`) covering Kodak, Fujifilm, CineStill, Harman, Lomography, Wolfen, SantaColor, and Flic Film.
  - Added 40+ high-resolution film stock packaging and canister preview assets in `static/films/`.
  - Added direct datasheet downloads, specification scope tags, and emulsion metadata badges in `AnalysisPanel.svelte`.
- **Evidence Audit & Validation Infrastructure**:
  - Introduced the comprehensive September 2026 Evidence and Calculation Audit (`research/2026-09-15-audit.md`).
  - Cataloged raw empirical video frames, crops, and contact sheets from the PARVEC Part 1 study (`research/parvec-part-1/`).
  - Added timestamped, checksummed evidence records (`parvecEvidence.ts`) with rights-gated display logic.
  - Implemented automated data validation test suite (`scripts/validate-film-data.ts`, `bun run validate:data`) enforcing schema invariants, checksum verification, unsigned delta formatting, and uncertainty declarations.
- **Catalog Expansion**:
  - Expanded catalog to 60 product records and 68 references across still, cinema, creative, reversal, and historical emulsions.

### Changed & Refactored
- **Measurement and Uncertainty Rigor**:
  - Replaced invented/arbitrary error bars with explicit unknown uncertainty flags (`null`) and detailed explanatory disclaimers.
  - Replaced signed deltas with unsigned magnitude units for values where direction was not explicitly asserted in source narration (e.g., ColorPlus 200, Lomography Color 400).
  - Clarified approximate radar chart overlays as visual video transcriptions rather than calibrated laboratory measurements, strictly excluding them from mathematical aggregations.
  - Updated film verification status to `estimated` for products lacking direct physical lab measurements.
  - Refined radar chart notices to explicitly differentiate empirical video transcriptions from datasheet heuristics.
- **Product Attribution Corrections**:
  - Reattributed the 800T experimental vectorscope sample to Candido 800T based on archived study footage, separating CineStill 800T as an independent specification record.
  - Corrected historical emulsion specifications (e.g., WOLFEN NC500 rated ISO 400/27° rather than 500; corrected sheet availability for Ektar 100).
- **Offline & Deployment Updates**:
  - Added `/research` route to service worker pre-cache list for offline navigation.
  - Pinned Vercel adapter build runtime to Node.js 24 (`runtime: 'nodejs24.x'`) in `svelte.config.js`.

---

## January 2026

### Added
- **Project Initialization**:
  - Initialized SvelteKit project powered by the Bun runtime.
  - Established responsive design system and dark theme aesthetics (`src/app.css`).
  - Created core interactive UI components:
    - `RadarChart.svelte`: 6-axis (Red, Yellow, Green, Cyan, Blue, Magenta) comparative canvas radar chart.
    - `FilmSelector.svelte`: Searchable, filterable film stock browser with tag-based filtering.
    - `AnalysisPanel.svelte`: Side drawer displaying film profiles, ISO speeds, processes, formats, contrast, and color biases.
    - `AttributionBanner.svelte`: Sourced research attribution banner.
    - `LanguageSwitcher.svelte` & `ThemeToggle.svelte`: Multilingual selection and theme toggling.
- **Film Stock Dataset**:
  - Seeded initial catalog of 14 popular 35mm film stocks with identity, manufacturer, and rendition characteristics.
- **Internationalization (i18n)**:
  - Built multilingual localization system supporting English, Spanish, Japanese, and German (`src/lib/i18n/`).
  - Localized film descriptions, shooting recommendations ("best for"), and bias characteristics across all supported languages.
- **Progressive Web App (PWA) & Offline Support**:
  - Implemented service worker (`src/service-worker.ts`) and web app manifest (`static/manifest.json`) for PWA installation.
  - Added cache-first caching strategy for static assets and network-first fallback for navigation requests.
  - Pre-cached core HTML routes (`/` and `/about`) during install for seamless offline browsing on mobile and desktop.
- **Pages & Documentation**:
  - Implemented primary comparison dashboard (`/`) and About page (`/about`).
  - Published comprehensive `README.md` covering architecture, tech stack, data attribution, local development with Bun, and contribution guidelines.

### Changed & Refactored
- **Deployment Adapter**:
  - Switched SvelteKit deployment adapter to `@sveltejs/adapter-vercel` for streamlined production deployments.
- **Content Improvements**:
  - Refined film stock descriptions, overall bias summaries, and best-for shooting recommendations across all supported locales.

### Fixed
- **Safari Compatibility**:
  - Resolved layout rendering and viewport display issues specific to Safari browsers.
- **Documentation**:
  - Corrected typos and formatting issues in the README.
