<script lang="ts">
  import { documentationSummary, resolutionSummary, relationshipByFilmId, getResolution, calculateSampling, formatRange, evidenceLabel } from "$lib/data/filmResearch";
  let { filmId }: { filmId: string } = $props();
  const relation = $derived(relationshipByFilmId.get(filmId));
  const result = $derived(getResolution(filmId, "MTF50", "base"));
</script>
<section class="research-summary" aria-label="Film research summary">
  <h4>Film research</h4>
  <dl><div><dt>Documents</dt><dd>{documentationSummary(filmId)}</dd></div><div><dt>Stock relationship</dt><dd>{relation?.label ?? "No relationship recorded"}</dd></div><div><dt>Resolution</dt><dd>{resolutionSummary(filmId)}</dd></div></dl>
  {#if result}<p><strong>~{formatRange(result.input.cyclesPerMmRange.map(r => calculateSampling(r, 36, 24)!.megapixels))} MP</strong> · MTF50 · 36 × 24 mm<br /><span>{evidenceLabel(result)}.{result.input.cyclesPerMmRange[0] !== result.input.cyclesPerMmRange[1] ? " Range spans color layers." : ""}</span><br /><span class="mp-assumption">Assumes 2× Nyquist sampling on cycles/mm across a 36 × 24 mm frame; curve readings and base-stock proxies are not measurements of your scanned roll.</span></p>{/if}
  <a href={`/research/films/${filmId}`}>Full research →</a>
  <a href={`/research?view=resolution&film1=${filmId}`}>Explore resolution →</a>
</section>
<style>
  .research-summary { padding: 0.9rem 0.95rem; margin: 0.85rem 0; border: 1px solid var(--border-medium); border-left: 3px solid var(--accent-primary); border-radius: 8px; background: var(--bg-secondary); }
  h4 { font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-primary); margin: 0 0 0.65rem; }
  dl { display: grid; gap: 0.5rem; }
  dl div { display: grid; grid-template-columns: 112px 1fr; gap: 0.6rem; align-items: baseline; }
  dt, dd, p, a { font-size: 0.82rem; line-height: 1.55; }
  dt, span { color: var(--text-secondary); }
  dd { margin: 0; color: var(--text-primary); }
  p { margin: 0.75rem 0; color: var(--text-primary); }
  .mp-assumption { display: inline-block; margin-top: 0.25rem; font-size: 0.76rem; color: var(--text-secondary); }
  a { display: inline-block; margin-right: 0.9rem; font-size: 0.78rem; font-weight: 500; color: var(--accent-primary); text-decoration: none; }
  a:hover { text-decoration: underline; }
</style>
