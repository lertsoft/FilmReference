<script lang="ts">
  import { getReferenceDocuments } from "$lib/data/datasheetAudit";
  const referenceDocs = getReferenceDocuments();
</script>
<div class="color-methods">
    <section id="color-methodology">
      <h2>What the color data actually shows</h2>
      <div class="findings">
        <article><h3>Numbers from the PARVEC video</h3><p>In Part 1, PARVEC reports overall saturation drops of 21% for Color '92, 18% for Portra 400, and 16% for original Phoenix. ColorPlus's 8% and Lomography 400's 8.2% are shown without a clear + or - sign, and UltraMax's spoken +7.15% sits on an unsigned ranking chart. <a href="https://www.youtube.com/watch?v=AVFTtE-8C94&amp;t=1732s" target="_blank" rel="noreferrer">Watch comparison at 28:52 ↗</a>.</p></article>
        <article><h3>Why the charts are approximate</h3><p>Because PARVEC hasn't published raw per-patch spreadsheets yet, the 14 video overlays are read visually from the video's vectorscope frames. They're useful for seeing the general shape of a film, but they aren't lab-calibrated measurements or inputs for further math.</p></article>
        <article><h3>Datasheets don't equal final colors</h3><p>Manufacturer sheets show characteristic curves (density vs. exposure) and spectral sensitivity—not finished sRGB photos. Development, light temperature, scanner profiles, and inversion settings all shape the final image. <a href="https://www.kodakprofessional.com/sites/default/files/2025-07/e4050.pdf" target="_blank" rel="noreferrer">Portra 400 datasheet ↗</a>.</p></article>
        <article><h3>Watch out for rebrands &amp; new versions</h3><p>We keep similar-sounding stocks separate when they aren't proven identical: the Candido 800T tested by PARVEC isn't merged with CineStill 800T, original Phoenix stays separate from Phoenix II, Color '92 stays separate from Sun-kissed, and WOLFEN NC500 is actually rated <strong>ISO 400</strong>. <a href="https://filmotec.de/wp-content/uploads/2023/04/Datenblatt-Wolfen-NC500.pdf" target="_blank" rel="noreferrer">NC500 datasheet ↗</a>.</p></article>
      </div>
      <h2>How we build the visual estimates</h2>
      <div class="findings">
        <article><h3>PARVEC video readings</h3><p>For the 14 films tested in PARVEC Part 1, we read the six vectorscope spokes directly off the archived frames using UltraMax (+7.15%) and Portra 400 (-18%) as visual anchors. Fixed spokes show saturation strength, not hue rotation (like Phoenix's reds shifting toward orange), which we note in text instead.</p></article>
        <article><h3>Qualitative 6-color profiles</h3><p>For the other 46 films, each 6-axis shape is clearly tagged as a Datasheet Estimate, Base-Film Estimate (for confirmed respools like ILFOCHROME 100 and Flic Elektra 100), or Editorial Estimate—so you always know it's an educated summary, not a lab reading.</p></article>
        <article><h3>Megapixel resolution estimates</h3><p>Megapixel numbers assume ideal 2× Nyquist sampling on manufacturer MTF50 or resolving-power figures across a 36 × 24 mm frame. Graph readings and base-film proxies are marked clearly with their limitations.</p></article>
        <article><h3>Target guides &amp; reference PDFs</h3><p>All SpyderCHECKR patch tables, target guides, and historical catalogs are hosted locally alongside the film datasheets so you can open and check them anytime:</p>
          <ul>{#each referenceDocs as doc}<li><a href={`/${doc.repositoryPath.replace(/^static\//, "")}`} target="_blank" rel="noreferrer">{doc.title}</a> ({(doc.fileSizeBytes / 1024).toFixed(0)} KB, {doc.pageCount} pp.)</li>{/each}</ul>
        </article>
      </div>
      <h2>A few color-science basics</h2>
      <dl class="rules">
        <div><dt>Relative saturation change</dt><dd><code>100 * (S_film / S_reference - 1)</code>. This measures percentage change relative to the target, which isn't the same as a simple percentage-point difference and gets noisy when reference saturation is near zero.</dd></div>
        <div><dt>Averages don't commute</dt><dd>Averaging individual patch ratios isn't the same as dividing overall averages—so six broad color axes can't reconstruct an undocumented chart total on their own.</dd></div>
        <div><dt>Hue wraps around 360°</dt><dd>A shift from 359° to 1° is a 2° hue rotation, not 358°. Fixed-angle saturation plots only show how strong a color is, not where its hue shifted.</dd></div>
        <div><dt>Film density</dt><dd><code>D = -log10(T)</code>. Characteristic curves plot logarithmic light transmission, which doesn't map 1-to-1 to RGB saturation.</dd></div>
      </dl>
      <h2>Reading the color charts</h2>
      <p>The red, yellow, green, cyan, blue, and magenta colors in the UI are visual labels—not calibrated SpyderCHECKR swatches—and the 1.0× baseline ring is a mathematical reference rather than a physical chart. HSL also isn't perceptually uniform. <a href="https://www.w3.org/TR/css-color-4/#the-hsl-notation" target="_blank" rel="noreferrer">W3C color spec ↗</a>.</p>
      <p>To measure film color rigorously in a lab, you'd need exact patch IDs, a known illuminant, a color-managed scan pipeline, and perceptual metrics like CIEDE2000—a YouTube video frame can't replace a spectrophotometer. <a href="https://www.datacolor.com/spyder/wp-content/uploads/2023/05/Spyder-Checkr-24-UserGuide.pdf" target="_blank" rel="noreferrer">Datacolor target guide ↗</a> · <a href="https://www.colour-science.org/" target="_blank" rel="noreferrer">Colour science tools ↗</a>.</p>
      <details><summary>What would it take to measure this independently?</summary><ul><li>Raw per-patch reference and film values, plus the exact aggregation formula.</li><li>Target edition, lamp spectrum, exposure bracket chosen, film batch, and lab chemistry notes.</li><li>Camera or scanner profile, negative inversion settings, working color space, and white-balance steps.</li><li>Multiple rolls and processing runs to see batch-to-batch variation.</li></ul><p>The <a href="https://www.parvec.es/35-mm-color-science-project" target="_blank" rel="noreferrer">PARVEC project page</a> shares presets and project info, though raw SpyderCHECKR patch tables haven't been published there yet.</p></details>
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
