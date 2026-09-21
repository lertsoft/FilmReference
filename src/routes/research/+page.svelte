<script lang="ts">
  import { sources, type SourceKind } from "$lib/data/sources";
  import { filmStocks } from "$lib/data/filmStocks";
  import ThemeToggle from "$lib/components/ThemeToggle.svelte";
  let query = $state("");
  let kind = $state<SourceKind | "all">("all");
  const kinds: SourceKind[] = ["manufacturer-datasheet", "manufacturer-page", "research-page", "dataset", "video"];
  const matching = $derived(sources.filter((source) => (kind === "all" || source.kind === kind) &&
    `${source.title} ${source.author} ${source.notes ?? ""} ${filmStocks.filter((film) => film.specificationSourceIds.includes(source.id)).map((film) => film.name).join(" ")}`.toLowerCase().includes(query.trim().toLowerCase())));
</script>

<svelte:head><title>Research &amp; Audit | Film Color Reference</title><meta name="description" content="Source library and calculation audit: film technical sheets, color references, spectral models and unresolved measurements." /></svelte:head>

<div class="research-page">
  <header><a href="/">Film Color Reference</a><nav aria-label="Research navigation"><a href="#methodology">Audit</a><a href="#library">Sources</a><ThemeToggle /></nav></header>
  <main>
    <section class="intro"><p class="eyebrow">RESEARCH REVIEW / 15 SEPTEMBER 2026</p><h1>Film Sources &amp; Color Audit</h1><p>{filmStocks.length} product records. {sources.length} references. 14 approximate overlays; no verified six-hue measurement sets.</p></section>
    <section id="methodology">
      <h2>What the evidence supports</h2>
      <div class="findings">
        <article><h3>Reported, not reproduced</h3><p>The video reports saturation decreases of 21% for Color '92, 18% for Portra 400 and 16% for original Phoenix. ColorPlus's 8% and Lomography 400's 8.2% have unresolved signs. UltraMax's spoken +7.15% conflicts with the ranking's unsigned presentation. <a href="https://www.youtube.com/watch?v=AVFTtE-8C94&amp;t=1732s" target="_blank" rel="noreferrer">Source comparison, 28:52</a>.</p></article>
        <article><h3>Overlay retained, measurements withheld</h3><p>The comparison shapes remain useful, so the 14 original overlays are retained as approximate video transcriptions. They are stored separately from measurements, excluded from calculations, and visibly labeled. Their coordinates still lack patch-level extraction records; decimal places do not establish confidence or error bounds.</p></article>
        <article><h3>Specifications are not color measurements</h3><p>Characteristic curves describe density against log exposure. Spectral sensitivity describes wavelength response. Neither is a finished sRGB palette: development, illumination, dyes, scanner response, inversion and grading all matter. <a href="https://www.kodakprofessional.com/sites/default/files/2025-07/e4050.pdf" target="_blank" rel="noreferrer">Portra 400 technical data</a>.</p></article>
        <article><h3>Brand and generation matter</h3><p>The tested Candido 800T is separate from CineStill 800T. Original Phoenix is separate from Phoenix II; Color '92 is separate from Sun-kissed. WOLFEN NC500 is <strong>ISO 400</strong>, despite its name. <a href="https://filmotec.de/wp-content/uploads/2023/04/Datenblatt-Wolfen-NC500.pdf" target="_blank" rel="noreferrer">NC500 manufacturer sheet</a>.</p></article>
      </div>
      <h2>Calculation rules</h2>
      <dl class="rules">
        <div><dt>Relative saturation change</dt><dd><code>100 * (S_film / S_reference - 1)</code>. Undefined when reference saturation is zero; unstable near zero. This is not the same as a percentage-point difference.</dd></div>
        <div><dt>Aggregation</dt><dd>The mean of patch ratios is generally not the ratio of mean saturations. An unweighted average of six hue labels cannot reproduce an undocumented aggregate of chart patches. No aggregate is calculated from the retired profiles.</dd></div>
        <div><dt>Hue direction</dt><dd>A hue error wraps at 360 degrees: 359 to 1 degrees is a 2-degree change, not 358. Fixed-axis saturation plots discard this dimension and cannot establish color accuracy.</dd></div>
        <div><dt>Density</dt><dd><code>D = -log10(T)</code>. Density is logarithmic transmission, not an RGB channel value or a saturation multiplier.</dd></div>
      </dl>
      <h2>Color-reference accuracy</h2>
      <p>The red, yellow, green, cyan, blue and magenta interface colors are category labels, not measured SpyderCHECKR swatches. A ratio-one baseline is a mathematical reference, not a calibrated physical target. HSL is not perceptually uniform. <a href="https://www.w3.org/TR/css-color-4/#the-hsl-notation" target="_blank" rel="noreferrer">W3C color specification</a>.</p>
      <p>Use the correct target edition and patch IDs, documented reference values and illuminant, a color-managed scan pipeline, and matched comparison conditions. Evaluate lightness, chroma and hue, with a validated color-difference implementation such as CIEDE2000 where appropriate. A screen capture cannot establish a film's spectral response. <a href="https://www.datacolor.com/spyder/wp-content/uploads/2023/05/Spyder-Checkr-24-UserGuide.pdf" target="_blank" rel="noreferrer">Datacolor target guide</a> / <a href="https://www.colour-science.org/" target="_blank" rel="noreferrer">Colour implementations</a>.</p>
      <details><summary>What is still needed for independent verification?</summary><ul><li>Original per-patch reference and film measurements, with patch IDs and aggregation formula.</li><li>Target edition, lamp spectrum, exposure selection, film batch and processing records.</li><li>Camera/scanner characterization, inversion settings, working color space and normalization steps.</li><li>Repeated captures and processing runs to estimate variability, plus a documented digitization procedure if source graphs are used.</li></ul><p>The <a href="https://www.parvec.es/35-mm-color-science-project" target="_blank" rel="noreferrer">creator's project page</a> offers project resources, but no reproducible raw-patch table was located. Presets and modeled profiles must not be relabeled as independent measurements.</p></details>
    </section>

    <section id="library">
      <h2>Reference library</h2>
      <div class="filters"><label>Search sources<input type="search" bind:value={query} placeholder="Film, manufacturer or topic" /></label><label>Source type<select bind:value={kind}><option value="all">All sources</option>{#each kinds as item}<option value={item}>{item.replaceAll("-", " ")}</option>{/each}</select></label></div>
      <p class="result-count" aria-live="polite">{matching.length} {matching.length === 1 ? "reference" : "references"}</p>
      <p class="scope-note">Dates record research access, not publication or retail availability. Historical sheets may list obsolete formats. Source counts include derived datasets and multiple documents per film, not independent experiments.</p>
      <div class="source-list">
        {#each matching as source}
          <article class="source"><div><span class="source-kind">{source.kind.replaceAll("-", " ")}</span><h3><a href={source.url} target="_blank" rel="noopener noreferrer">{source.title}</a></h3><p>{source.notes ?? "Existing catalog reference; specifications do not establish a measured color profile."}</p></div><div class="source-meta"><span>{source.author}</span><span>{source.official ? "Manufacturer-hosted" : "Research / third-party host"}</span><time datetime={source.accessedAt}>{source.accessedAt}</time></div></article>
        {:else}<p class="no-results">No sources match this search.</p>{/each}
      </div>
    </section>
  </main>
</div>

<style>
  .research-page { max-width: 1100px; margin: auto; padding: 0 24px 64px; color: var(--text-primary); }
  header, nav { display: flex; align-items: center; justify-content: space-between; gap: 20px; }
  header { min-height: 76px; border-bottom: 1px solid var(--border-subtle); }
  a { color: var(--accent-primary); text-underline-offset: 3px; }
  header > a { font-weight: 600; color: var(--text-primary); }
  .intro { padding-top: 40px; }
  .eyebrow, .source-kind, .source-meta, .result-count { font-family: 'JetBrains Mono', monospace; font-size: 12px; color: var(--text-muted); }
  h1 { font-size: 32px; line-height: 1.2; margin: 12px 0; }
  h2 { font-size: 22px; margin: 24px 0 16px; } h3 { font-size: 16px; line-height: 1.4; margin-bottom: 8px; }
  p, dd, li { font-size: 14px; line-height: 1.7; color: var(--text-secondary); } p { margin: 8px 0; }
  section { border-bottom: 1px solid var(--border-subtle); padding: 24px 0; scroll-margin-top: 16px; }
  .findings { display: grid; grid-template-columns: 1fr 1fr; gap: 24px 32px; }
  .rules > div { display: grid; grid-template-columns: 190px minmax(0, 1fr); gap: 20px; padding: 14px 0; border-bottom: 1px solid var(--border-subtle); }
  dt { font-size: 14px; font-weight: 600; } code { font-size: 12px; overflow-wrap: anywhere; }
  details { margin: 24px 0 8px; } summary { cursor: pointer; font-weight: 600; font-size: 14px; } ul { padding-left: 20px; margin: 12px 0; }
  .filters { display: grid; grid-template-columns: minmax(0, 1fr) 240px; gap: 20px; }
  label { display: grid; gap: 8px; font-size: 13px; }
  input, select { width: 100%; min-width: 0; height: 42px; padding: 8px 12px; border: 1px solid var(--border-medium); border-radius: 4px; background: var(--bg-secondary); color: var(--text-primary); font: inherit; }
  .result-count { margin-top: 16px; } .scope-note { max-width: 780px; font-size: 12px; }
  .source { display: grid; grid-template-columns: minmax(0, 1fr) 230px; gap: 32px; padding: 22px 0; border-top: 1px solid var(--border-subtle); }
  .source h3 { margin-top: 6px; } .source p { font-size: 13px; max-width: 750px; } .source-meta { display: flex; flex-direction: column; gap: 8px; line-height: 1.5; }
  .source-list { margin-top: 20px; } .no-results { padding: 32px 0; }
  @media (max-width: 640px) { .research-page { padding: 0 16px 40px; } header { gap: 12px; font-size: 13px; } nav { gap: 12px; } h1 { font-size: 28px; } .findings, .filters, .source, .rules > div { grid-template-columns: 1fr; gap: 12px; } .source-meta { font-size: 11px; } }
</style>
