<script lang="ts">
  import { getReferenceDocuments } from "$lib/data/datasheetAudit";
  const referenceDocs = getReferenceDocuments();
</script>

<div class="color-methods" id="color-methodology">
  <div class="findings">
    <article>
      <h3>Numbers from the PARVEC video</h3>
      <p>
        In Part 1, PARVEC reports overall saturation drops of 21% for Color '92, 18% for Portra 400, and 16% for original Phoenix. ColorPlus's 8% and Lomography 400's 8.2% are shown without a clear + or - sign, and UltraMax's spoken +7.15% sits on an unsigned ranking chart.
        <a href="https://www.youtube.com/watch?v=AVFTtE-8C94&amp;t=1732s" target="_blank" rel="noreferrer">Watch at 28:52 ↗</a>
      </p>
    </article>
    <article>
      <h3>Why the charts are approximate</h3>
      <p>
        Because PARVEC hasn't published raw per-patch spreadsheets yet, the 14 video overlays are read visually from the video's vectorscope frames. They show relative shape well, but aren't lab spectrophotometer readings or calculation inputs.
      </p>
    </article>
    <article>
      <h3>Datasheets don't equal final colors</h3>
      <p>
        Manufacturer sheets show characteristic curves (density vs. exposure) and spectral sensitivity—not finished sRGB photos. Development, light temperature, scanner profiles, and inversion settings all shape the final frame.
        <a href="https://www.kodakprofessional.com/sites/default/files/2025-07/e4050.pdf" target="_blank" rel="noreferrer">Portra 400 datasheet ↗</a>
      </p>
    </article>
    <article>
      <h3>Rebrands &amp; emulsion revisions</h3>
      <p>
        Similar-sounding stocks stay separate unless proven identical: Candido 800T stays separate from CineStill 800T, original Phoenix from Phoenix II, Color '92 from Sun-kissed, and WOLFEN NC500 is rated <strong>ISO 400</strong>.
        <a href="https://filmotec.de/wp-content/uploads/2023/04/Datenblatt-Wolfen-NC500.pdf" target="_blank" rel="noreferrer">NC500 datasheet ↗</a>
      </p>
    </article>
  </div>

  <dl class="rules">
    <div>
      <dt>Relative saturation change</dt>
      <dd>
        <code>100 * (S_film / S_reference - 1)</code> — percentage change relative to target; noisy when reference saturation is near zero.
      </dd>
    </div>
    <div>
      <dt>Averages don't commute</dt>
      <dd>
        Averaging individual patch ratios differs from dividing overall averages—six color axes can't reconstruct an undocumented total alone.
      </dd>
    </div>
    <div>
      <dt>Hue wraps around 360°</dt>
      <dd>
        359° to 1° is a 2° rotation, not 358°. Fixed-angle saturation plots show saturation magnitude rather than hue rotation.
      </dd>
    </div>
    <div>
      <dt>Film density</dt>
      <dd>
        <code>D = -log10(T)</code> — characteristic curves plot logarithmic transmission, not linear RGB saturation.
      </dd>
    </div>
  </dl>

  <details class="methods-disclosure">
    <summary>Independent lab requirements &amp; hosted target PDFs</summary>
    <p>
      UI R/Y/G/C/B/M colors are visual labels—not calibrated SpyderCHECKR swatches. Rigorous colorimetry requires raw patch IDs, a known illuminant, color-managed scan pipeline, perceptual metrics like CIEDE2000, and multi-roll repeatability.
      <a href="https://www.parvec.es/35-mm-color-science-project" target="_blank" rel="noreferrer">PARVEC project page ↗</a> ·
      <a href="https://www.colour-science.org/" target="_blank" rel="noreferrer">Colour Science ↗</a>
    </p>
    <ul>
      {#each referenceDocs as doc}
        <li>
          <a href={`/${doc.repositoryPath.replace(/^static\//, "")}`} target="_blank" rel="noreferrer">{doc.title} ↗</a>
          <span class="fine tabular-nums">({(doc.fileSizeBytes / 1024).toFixed(0)} KB · {doc.pageCount} pp.)</span>
        </li>
      {/each}
    </ul>
  </details>
</div>

<style>
  .color-methods {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .findings {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.85rem;
  }

  .findings article {
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    padding: 1rem 1.1rem;
  }

  .findings h3 {
    font-size: 0.94rem;
    font-weight: 600;
    margin: 0 0 0.35rem;
    color: var(--text-primary);
  }

  .findings p {
    font-size: 0.84rem;
    line-height: 1.6;
    color: var(--text-secondary);
    margin: 0;
  }

  .rules {
    display: grid;
    gap: 0.65rem;
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    padding: 1rem 1.15rem;
  }

  .rules > div {
    display: grid;
    grid-template-columns: 195px 1fr;
    gap: 0.85rem;
    padding-bottom: 0.65rem;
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

  dd {
    margin: 0;
    font-size: 0.83rem;
    line-height: 1.55;
    color: var(--text-secondary);
  }

  .methods-disclosure {
    margin: 0;
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    padding: 0.75rem 1.05rem;
  }

  .methods-disclosure summary {
    cursor: pointer;
    font-size: 0.84rem;
    font-weight: 600;
    color: var(--text-primary);
  }

  .methods-disclosure p {
    font-size: 0.83rem;
    line-height: 1.6;
    color: var(--text-secondary);
    margin: 0.55rem 0;
  }

  .methods-disclosure ul {
    padding-left: 1.15rem;
    display: grid;
    gap: 0.3rem;
    font-size: 0.82rem;
  }

  @media (max-width: 720px) {
    .findings,
    .rules > div {
      grid-template-columns: 1fr;
      gap: 0.45rem;
    }
  }
</style>
