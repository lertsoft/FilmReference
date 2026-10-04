<script lang="ts">
  import { documentationSummary, resolutionSummary, relationshipByFilmId, getResolution, calculateSampling, formatRange, evidenceLabel } from "$lib/data/filmResearch";
  let { filmId }: { filmId: string } = $props();
  const relation = $derived(relationshipByFilmId.get(filmId));
  const result = $derived(getResolution(filmId, "MTF50", "base"));
</script>
<section class="research-summary" aria-label="Film research summary">
  <h4>Film research</h4>
  <dl><div><dt>Documents</dt><dd>{documentationSummary(filmId)}</dd></div><div><dt>Stock relationship</dt><dd>{relation?.label ?? "No relationship recorded"}</dd></div><div><dt>Resolution</dt><dd>{resolutionSummary(filmId)}</dd></div></dl>
  {#if result}<p><strong>~{formatRange(result.input.cyclesPerMmRange.map(r => calculateSampling(r, 36, 24)!.megapixels))} MP</strong> · MTF50 · 36 × 24 mm<br /><span>{evidenceLabel(result)}.{result.input.cyclesPerMmRange[0] !== result.input.cyclesPerMmRange[1] ? " Range spans color layers." : ""}</span></p>{/if}
  <a href={`/research/films/${filmId}`}>Full research →</a>
  <a href={`/research?view=resolution&film1=${filmId}`}>Explore resolution →</a>
</section>
<style>
  .research-summary { padding: 14px; margin: 12px 0; border: 1px solid var(--border-medium); border-left: 3px solid var(--accent-primary); border-radius: 6px; background: var(--bg-secondary); }
  h4 { font-size: 13px; margin-bottom: 10px; } dl { display:grid; gap:8px; } dl div { display:grid; grid-template-columns:100px 1fr; gap:8px; } dt, dd, p, a { font-size:12px; line-height:1.6; } dt, span { color:var(--text-secondary); } dd { margin:0; } p { margin:12px 0; } a { display:inline-block; margin-right:14px; color:var(--accent-primary); }
</style>
