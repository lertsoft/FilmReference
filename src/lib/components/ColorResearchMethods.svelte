<script lang="ts">
  import { getReferenceDocuments } from "$lib/data/datasheetAudit";
  const referenceDocs = getReferenceDocuments();
</script>
<div class="color-methods">
    <section id="color-methodology">
      <h2>What the evidence supports</h2>
      <div class="findings">
        <article><h3>Reported, not reproduced</h3><p>The video reports saturation decreases of 21% for Color '92, 18% for Portra 400 and 16% for original Phoenix. ColorPlus's 8% and Lomography 400's 8.2% have unresolved signs. UltraMax's spoken +7.15% conflicts with the ranking's unsigned presentation. <a href="https://www.youtube.com/watch?v=AVFTtE-8C94&amp;t=1732s" target="_blank" rel="noreferrer">Source comparison, 28:52</a>.</p></article>
        <article><h3>Overlay retained, measurements withheld</h3><p>The comparison shapes remain useful, so the 14 original overlays are retained as approximate video transcriptions. They are stored separately from measurements, excluded from calculations, and visibly labeled. Their coordinates still lack patch-level extraction records; decimal places do not establish confidence or error bounds.</p></article>
        <article><h3>Specifications are not color measurements</h3><p>Characteristic curves describe density against log exposure. Spectral sensitivity describes wavelength response. Neither is a finished sRGB palette: development, illumination, dyes, scanner response, inversion and grading all matter. <a href="https://www.kodakprofessional.com/sites/default/files/2025-07/e4050.pdf" target="_blank" rel="noreferrer">Portra 400 technical data</a>.</p></article>
        <article><h3>Brand and generation matter</h3><p>The tested Candido 800T is separate from CineStill 800T. Original Phoenix is separate from Phoenix II; Color '92 is separate from Sun-kissed. WOLFEN NC500 is <strong>ISO 400</strong>, despite its name. <a href="https://filmotec.de/wp-content/uploads/2023/04/Datenblatt-Wolfen-NC500.pdf" target="_blank" rel="noreferrer">NC500 manufacturer sheet</a>.</p></article>
      </div>
      <h2>Assumptions we show &amp; why</h2>
      <div class="findings">
        <article><h3>PARVEC visual transcriptions</h3><p>The 14 PARVEC overlays are uncalibrated radial sector readings measured against each frame's graticule ring and anchored on UltraMax (+7.15%) and Portra 400 (-18%). Because radial spokes collapse hue rotation, directional shifts (e.g., Phoenix reds rotating toward orange) are explained in text rather than plotted on the spoke angle.</p></article>
        <article><h3>Qualitative 6-axis estimates</h3><p>For the 46 films not tested in PARVEC Part 1, 6-axis shapes are labeled as Datasheet Qualitative Estimates, Base-Stock Analogy Estimates (only for confirmed respools like ILFOCHROME 100 / Flic Elektra 100), or Editorial Qualitative Estimates—never as lab measurements.</p></article>
        <article><h3>Nyquist &amp; MP resolution assumptions</h3><p>Equivalent megapixel figures assume ideal 2× Nyquist sampling on manufacturer MTF50 or resolving-power cycles/mm across a 36 × 24 mm frame. Visual curve digitizations and base-stock proxies retain explicit uncertainty.</p></article>
        <article><h3>Local reference &amp; target PDFs</h3><p>All target guides, SpyderCHECKR patch tables, and historical multi-stock catalogs are hosted locally alongside manufacturer datasheets so claims can be audited offline:</p>
          <ul>{#each referenceDocs as doc}<li><a href={`/${doc.repositoryPath.replace(/^static\//, "")}`} target="_blank" rel="noreferrer">{doc.title}</a> ({(doc.fileSizeBytes / 1024).toFixed(0)} KB, {doc.pageCount} pp.)</li>{/each}</ul>
        </article>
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


</div>
<style>
  .color-methods {
    max-width: 1240px;
    margin: 0 auto 4rem;
    padding: 0 1.5rem;
    color: var(--text-primary);
  }
  h2 {
    font-family: var(--font-display);
    font-size: 1.45rem;
    font-weight: 700;
    margin: 2rem 0 1rem;
    color: var(--text-primary);
  }
  h3 {
    font-size: 1rem;
    font-weight: 600;
    margin: 0 0 0.45rem;
    color: var(--text-primary);
  }
  p, dd, li {
    font-size: 0.875rem;
    line-height: 1.65;
    color: var(--text-secondary);
  }
  p { margin: 0.5rem 0; }
  a { color: var(--accent-primary); }
  .findings {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
  }
  .findings article {
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    padding: 1.15rem 1.25rem;
  }
  .rules {
    display: grid;
    gap: 0.75rem;
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    padding: 1.15rem 1.25rem;
  }
  .rules > div {
    display: grid;
    grid-template-columns: 200px 1fr;
    gap: 1rem;
    padding-bottom: 0.75rem;
    border-bottom: 1px solid var(--border-subtle);
  }
  .rules > div:last-child {
    padding-bottom: 0;
    border-bottom: 0;
  }
  dt {
    font-size: 0.8rem;
    font-weight: 600;
    color: var(--text-primary);
  }
  dd { margin: 0; }
  details {
    margin: 1.25rem 0;
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    padding: 0.85rem 1.15rem;
  }
  summary {
    cursor: pointer;
    font-size: 0.875rem;
    font-weight: 600;
    color: var(--text-primary);
  }
  ul { padding-left: 1.25rem; margin-top: 0.5rem; }
  code {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.8rem;
    background: var(--bg-elevated);
    padding: 0.12rem 0.35rem;
    border-radius: 4px;
    overflow-wrap: anywhere;
  }
  @media (max-width: 720px) {
    .color-methods { padding: 0 1rem; }
    .findings, .rules > div { grid-template-columns: 1fr; gap: 0.5rem; }
  }
</style>
