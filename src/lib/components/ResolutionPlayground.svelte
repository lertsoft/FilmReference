<script lang="ts">
  import { page } from "$app/state";
  import { readResearchState } from "$lib/data/researchState";
  import { updateResearchUrl } from "./researchUrl";
  import { researchFilms, researchFilmById, relationshipByFilmId, criteria, getResolution, calculateSampling, formatRange, evidenceLabel, publicDocumentPath, documentationSummary, resolutionSummary, sourcePageUrl } from "$lib/data/filmResearch";
  const state = $derived(readResearchState(page.url.searchParams));
  const rows = $derived(state.filmIds.map(id => ({ film: researchFilmById.get(id)!, relation: relationshipByFilmId.get(id), result: getResolution(id, state.criterion, state.scope, page.url.searchParams.get(`candidate-${id}`) ?? undefined) })));
  const catalogueRows = $derived(researchFilms.filter(f => f.scope === "catalog").map(f => ({ film: f, result: getResolution(f.id, state.criterion, state.scope, page.url.searchParams.get(`candidate-${f.id}`) ?? undefined) })));
  const maximum = $derived(Math.max(1, ...rows.flatMap(row => row.result ? row.result.input.cyclesPerMmRange.map(r => calculateSampling(r, state.width, state.height)!.megapixels) : [])));
  const explanation = $derived(criteria.find(c => c.id === state.criterion)!.explanation);
  function selectFilm(slot: number, value: string) {
    const ids = [...state.filmIds];
    const existing = ids.indexOf(value);
    if (value && existing >= 0 && existing !== slot) ids[existing] = ids[slot];
    ids[slot] = value;
    updateResearchUrl({ film1: ids[0], film2: ids[1] ?? "", film3: ids[2] ?? "" });
  }
  const presets = [{ name: "35mm", width: 36, height: 24 }, { name: "6×4.5", width: 56, height: 41.5 }, { name: "6×6", width: 56, height: 56 }, { name: "6×7", width: 67, height: 56 }];
</script>
<div class="resolution-playground">
  <div class="section-heading"><div><p class="kicker">01 / RESOLUTION PLAYGROUND</p><h2>Compare film resolution by frame size</h2></div><p>Choose the frame dimensions and a resolution test criterion.</p></div>
  <div class="film-selectors">{#each [0, 1, 2] as slot}<label>Film {slot + 1}<select aria-label={`Compare film ${slot + 1}`} value={state.filmIds[slot] ?? ""} onchange={e => selectFilm(slot, e.currentTarget.value)}>{#if slot === 2}<option value="">Add a third film</option>{/if}{#each researchFilms as f}<option value={f.id} disabled={state.filmIds.includes(f.id) && state.filmIds[slot] !== f.id}>{f.name}{f.scope !== "catalog" ? " · supplement" : ""}</option>{/each}</select></label>{/each}</div>
  <div class="playground-grid">
    <div class="controls">
      <fieldset><legend>Image area</legend><div class="segmented">{#each presets as p}<button class:chosen={state.width === p.width && state.height === p.height} aria-pressed={state.width === p.width && state.height === p.height} onclick={() => updateResearchUrl({ width: p.width, height: p.height })}>{p.name}</button>{/each}</div></fieldset>
      <label>Width <span>{state.width} mm</span><input aria-label="Frame width" type="range" min="10" max="100" step="0.5" value={state.width} oninput={e => updateResearchUrl({ width: e.currentTarget.value })} /></label>
      <label>Height <span>{state.height} mm</span><input aria-label="Frame height" type="range" min="10" max="100" step="0.5" value={state.height} oninput={e => updateResearchUrl({ height: e.currentTarget.value })} /></label>
      <details class="exact-dimensions"><summary>Enter exact dimensions</summary>      <div class="dimensions"><label>Width in mm<input aria-label="Exact frame width" type="number" min="10" max="100" step="0.5" value={state.width} onchange={e => updateResearchUrl({ width: e.currentTarget.value })} /></label><label>Height in mm<input aria-label="Exact frame height" type="number" min="10" max="100" step="0.5" value={state.height} onchange={e => updateResearchUrl({ height: e.currentTarget.value })} /></label></div></details>
      <p class="fine">Image-area scenarios; actual camera gates vary. A preset does not mean every stock is available in that format.</p>
    </div>
    <div class="frame-stage" aria-label={`Image area ${state.width} by ${state.height} millimetres`}>
      <div class="frame-ruler">IMAGE AREA / CONSTANT SCALE</div>
      <svg viewBox="0 0 340 290" role="img" aria-label={`Frame rectangle, ${state.width} by ${state.height} millimetres`}>
        <defs><pattern id="frame-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="currentColor" opacity=".1" /></pattern></defs>
        <rect width="340" height="290" fill="url(#frame-grid)" />
        <rect class="frame-outline" x={170 - state.width * 1.1} y={145 - state.height * 1.1} width={state.width * 2.2} height={state.height * 2.2} rx="3" />
        <text x="170" y="141" text-anchor="middle" fill="currentColor" font-size="17">{state.width} × {state.height} mm</text><text x="170" y="163" text-anchor="middle" fill="currentColor" font-size="12">{(state.width * state.height).toLocaleString("en-US")} mm²</text>
      </svg>
      <p><strong>{(state.width * state.height / 864).toFixed(2)}×</strong> the area of a 36 × 24 mm frame</p>
      {#if rows[0].result}
        {@const result = rows[0].result}
        {@const samples = result.input.cyclesPerMmRange.map(r => calculateSampling(r, state.width, state.height)!)}
        <p class="fine">{rows[0].film.name} · {evidenceLabel(result)}<br /><strong>{formatRange(samples.map(s => s.widthPixels), 0)} × {formatRange(samples.map(s => s.heightPixels), 0)} samples</strong><br />~{formatRange(samples.map(s => s.megapixels))} MP at this criterion</p>
      {:else}<p class="fine">{rows[0].film.name}: no resolution input at this criterion / scope.</p>{/if}
    </div>
  </div>
  <div class="criterion-controls"><p class="kicker">02 / CONTRAST SWITCH</p><fieldset><legend>Choose the resolution criterion</legend><div class="segmented">{#each criteria as c}<button class:chosen={state.criterion === c.id} aria-pressed={state.criterion === c.id} onclick={() => updateResearchUrl({ criterion: c.id })}>{c.label}</button>{/each}</div></fieldset><p>{explanation}</p></div>
  <label class="scope-select">Evidence used<select aria-label="Resolution evidence scope" value={state.scope} onchange={e => updateResearchUrl({ scope: e.currentTarget.value })}><option value="product">Product-specific inputs</option><option value="base">Include established base-stock estimates</option><option value="conditional">Explore proposed base-stock scenarios</option></select></label>
  {#if state.scope !== "product"}<p class="notice">{state.scope === "conditional" ? "Proposed stock identities are assumptions. The numbers below describe the named source stock, with its original process and generation." : "Base-stock estimates retain the source stock’s process and generation. They are not independent retail-film measurements."}</p>{/if}
  <div class="section-heading face-off-heading"><div><p class="kicker">03 / FILM COMPARISON</p><h2>Compare up to three films</h2></div><p>Use the same test criterion and frame dimensions for each film.</p></div>

  <p class="visually-hidden" role="status">{state.width} by {state.height} millimetres. {criteria.find(c => c.id === state.criterion)!.label}. {rows.map(row => row.film.name + ": " + (row.result ? formatRange(row.result.input.cyclesPerMmRange.map(r => calculateSampling(r, state.width, state.height)!.megapixels)) + " megapixels, " + evidenceLabel(row.result) : "unavailable")).join(". ")}</p>
  <div class="face-off" style={`--columns: ${rows.length}`}>
    {#each rows as row, index}
      <article class="comparison-card" style={`--card-accent: ${["var(--comparison-1)", "var(--comparison-2)", "var(--comparison-3)"][index]}`}>
        <header><span class="film-number">0{index + 1}</span><h3><a href={`/research/films/${row.film.id}`}>{row.film.name}</a></h3><span class="pill">{row.film.process}</span></header>
        {#if state.scope === "conditional" && row.relation && row.relation.targetIds.length > 1}<label>Proposed source stock<select aria-label={`Source stock for ${row.film.name}`} value={page.url.searchParams.get(`candidate-${row.film.id}`) ?? row.relation.targetIds[0]} onchange={e => updateResearchUrl({ [`candidate-${row.film.id}`]: e.currentTarget.value })}>{#each row.relation.targetIds as id}<option value={id}>{researchFilmById.get(id)?.name ?? id}</option>{/each}</select></label>{/if}
        {#if row.result}
          {@const result = row.result}
          {@const samples = result.input.cyclesPerMmRange.map(r => calculateSampling(r, state.width, state.height)!)}
          <span class="evidence-tag" class:conditional={result.basis === "conditional"}>{evidenceLabel(result)}</span>
          {#key `${state.criterion}-${state.width}-${state.height}-${result.input.id}-${result.basis}`}<div class="result-value"><strong>~{formatRange(samples.map(s => s.megapixels))}</strong><span>MP equivalent</span></div>{/key}
          <div class="comparison-meter" aria-hidden="true"><div class:assumed={result.basis !== "product"} style={`width:${samples[samples.length - 1].megapixels / maximum * 100}%`}></div></div>
          <p class="sampling-dimensions">{formatRange(samples.map(s => s.widthPixels), 0)} × {formatRange(samples.map(s => s.heightPixels), 0)} samples</p>
          <p class="fine">{formatRange(result.input.cyclesPerMmRange)} cycles/mm{state.criterion === "MTF10" ? ` · ${(result.input.visibleCurveLabels ?? []).join(", ")} only` : result.input.cyclesPerMmRange[0] !== result.input.cyclesPerMmRange[1] ? " · color-layer envelope" : ""}</p>
          <details><summary>Trace this result</summary><p>{result.note}</p><p>Original unit: {result.input.originalUnit}. {result.input.unitInterpretation ?? "MTF frequency is stated in cycles/mm."}</p><p>MP = {state.width} × {state.height} × (2 × R)² / 1,000,000</p><a href={sourcePageUrl(result.input)} target="_blank" rel="noreferrer">{result.input.page ? `Source page ${result.input.page}` : "Specification page"} ↗</a>{#if result.input.missingLayersReason}<p>{result.input.missingLayersReason}</p>{/if}</details>
        {:else}<div class="unavailable"><strong>Unavailable</strong><p>No usable {criteria.find(c => c.id === state.criterion)!.label} input in this evidence scope.</p><p class="fine">{resolutionSummary(row.film.id)}</p></div>{/if}
        <dl class="comparison-facts"><div class:differs={new Set(rows.map(r => r.film.process)).size > 1}><dt>Processing</dt><dd>{row.film.process}</dd></div><div class:differs={new Set(rows.map(r => documentationSummary(r.film.id))).size > 1}><dt>Documentation</dt><dd>{documentationSummary(row.film.id)}</dd></div><div class:differs={new Set(rows.map(r => r.relation?.candidate ?? "No recorded base")).size > 1}><dt>Underlying stock</dt><dd>{row.relation?.candidate ?? "No recorded base relationship"}<span>{row.relation?.label ?? "Product-specific record"}</span></dd></div></dl>
        <a class="text-link" href={`/research/films/${row.film.id}`}>Full research →</a>
      </article>
    {/each}
  </div>
  <p class="fine">Highlighted rows differ between selections. Results use ideal two-sample spatial sampling; they are not measured digital-camera ratings. Lens, exposure, development and scanning also affect delivered detail.</p>
  <details class="resolution-catalogue"><summary>Browse all catalog films at this criterion</summary><p class="fine">The same frame, criterion and evidence scope apply to every row. Unavailable values are retained.</p><div class="catalogue-results">{#each catalogueRows as row}<div><a href={`/research/films/${row.film.id}`}>{row.film.name}</a>{#if row.result}<span>~{formatRange(row.result.input.cyclesPerMmRange.map(r => calculateSampling(r, state.width, state.height)!.megapixels))} MP</span><span class="fine">{evidenceLabel(row.result)}</span>{:else}<span>Unavailable</span><span class="fine">No input at this criterion / scope</span>{/if}<button onclick={() => selectFilm(0, row.film.id)}>Compare</button></div>{/each}</div></details>
  <details class="scanner"><summary>Scanner file size is a separate calculation</summary><p>A {state.width} × {state.height} mm frame sampled at 4,000 PPI creates approximately {(state.width / 25.4 * 4000 * state.height / 25.4 * 4000 / 1e6).toFixed(1)} million pixels. That file size does not establish resolved film detail.</p></details>
</div>
