<script lang="ts">
  import { page } from "$app/state";
  import { readResearchState } from "$lib/data/researchState";
  import { updateResearchUrl } from "./researchUrl";
  import {
    researchFilms,
    researchFilmById,
    relationshipByFilmId,
    criteria,
    getResolution,
    calculateSampling,
    formatRange,
    evidenceLabel,
    documentationSummary,
    resolutionSummary,
    sourcePageUrl,
  } from "$lib/data/filmResearch";

  const state = $derived(readResearchState(page.url.searchParams));
  const rows = $derived(
    state.filmIds.map((id) => ({
      film: researchFilmById.get(id)!,
      relation: relationshipByFilmId.get(id),
      result: getResolution(
        id,
        state.criterion,
        state.scope,
        page.url.searchParams.get(`candidate-${id}`) ?? undefined
      ),
    }))
  );
  const catalogueRows = $derived(
    researchFilms
      .filter((f) => f.scope === "catalog")
      .map((f) => ({
        film: f,
        result: getResolution(
          f.id,
          state.criterion,
          state.scope,
          page.url.searchParams.get(`candidate-${f.id}`) ?? undefined
        ),
      }))
  );
  const maximum = $derived(
    Math.max(
      1,
      ...rows.flatMap((row) =>
        row.result
          ? row.result.input.cyclesPerMmRange.map(
              (r) => calculateSampling(r, state.width, state.height)!.megapixels
            )
          : []
      )
    )
  );
  const explanation = $derived(criteria.find((c) => c.id === state.criterion)!.explanation);

  function selectFilm(slot: number, value: string) {
    const ids = [...state.filmIds];
    const existing = ids.indexOf(value);
    if (value && existing >= 0 && existing !== slot) ids[existing] = ids[slot];
    ids[slot] = value;
    updateResearchUrl({ film1: ids[0], film2: ids[1] ?? "", film3: ids[2] ?? "" });
  }

  const presets = [
    { name: "35mm", width: 36, height: 24 },
    { name: "6×4.5", width: 56, height: 41.5 },
    { name: "6×6", width: 56, height: 56 },
    { name: "6×7", width: 67, height: 56 },
  ];
</script>

<div class="resolution-playground">
  <div class="section-heading">
    <div>
      <p class="kicker">01 / SIDE-BY-SIDE</p>
      <h2>Compare film resolution by frame size</h2>
    </div>
    <p>Pick up to 3 films, choose a frame format and test type—the cards below update live.</p>
  </div>

  <!-- Unified Controls Toolbar -->
  <div class="playground-toolbar">
    <div class="film-selectors">
      {#each [0, 1, 2] as slot}
        <label>
          Film {slot + 1}
          <select
            aria-label={`Compare film ${slot + 1}`}
            value={state.filmIds[slot] ?? ""}
            onchange={(e) => selectFilm(slot, e.currentTarget.value)}
          >
            {#if slot === 2}
              <option value="">Optional 3rd film</option>
            {/if}
            {#each researchFilms as f}
              <option value={f.id} disabled={state.filmIds.includes(f.id) && state.filmIds[slot] !== f.id}>
                {f.name}{f.scope !== "catalog" ? " · supplement" : ""}
              </option>
            {/each}
          </select>
        </label>
      {/each}
    </div>

    <div class="toolbar-subgrid">
      <fieldset>
        <legend>Frame format ({state.width} × {state.height} mm)</legend>
        <div class="segmented">
          {#each presets as p}
            <button
              type="button"
              class:chosen={state.width === p.width && state.height === p.height}
              aria-pressed={state.width === p.width && state.height === p.height}
              onclick={() => updateResearchUrl({ width: p.width, height: p.height })}
            >
              {p.name}
            </button>
          {/each}
        </div>
      </fieldset>

      <fieldset>
        <legend>Test type</legend>
        <div class="segmented">
          {#each criteria as c}
            <button
              type="button"
              class:chosen={state.criterion === c.id}
              aria-pressed={state.criterion === c.id}
              onclick={() => updateResearchUrl({ criterion: c.id })}
            >
              {c.label}
            </button>
          {/each}
        </div>
      </fieldset>

      <label>
        Data to include
        <select
          aria-label="Resolution data scope"
          value={state.scope}
          onchange={(e) => updateResearchUrl({ scope: e.currentTarget.value })}
        >
          <option value="product">This film's own data only</option>
          <option value="base">Include confirmed base films</option>
          <option value="conditional">Include suspected base films (what-if)</option>
        </select>
      </label>
    </div>

    <p class="fine" style="margin:0.75rem 0 0;">{explanation}</p>
    {#if state.scope !== "product"}
      <p class="notice" style="margin:0.75rem 0 0;">
        {state.scope === "conditional"
          ? "Suspected base films are unconfirmed. These numbers come from the parent stock using its original chemistry and version."
          : "Base-film estimates use the parent stock's original chemistry and version—they aren't independent lab tests of the respooled roll."}
      </p>
    {/if}
  </div>

  <!-- Live Comparison Cards Immediately Visible -->
  <p class="visually-hidden" role="status">
    {state.width} by {state.height} millimetres. {criteria.find((c) => c.id === state.criterion)!.label}.
    {rows
      .map(
        (row) =>
          row.film.name +
          ": " +
          (row.result
            ? formatRange(
                row.result.input.cyclesPerMmRange.map((r) => calculateSampling(r, state.width, state.height)!.megapixels)
              ) +
              " megapixels, " +
              evidenceLabel(row.result)
            : "unavailable")
      )
      .join(". ")}
  </p>

  <div class="face-off" style={`--columns: ${rows.length}`}>
    {#each rows as row, index}
      <article
        class="comparison-card"
        style={`--card-accent: ${["var(--comparison-1)", "var(--comparison-2)", "var(--comparison-3)"][index]}`}
      >
        <header>
          <span class="film-number">0{index + 1}</span>
          <h3><a href={`/research/films/${row.film.id}`}>{row.film.name}</a></h3>
          <span class="pill">{row.film.process}</span>
        </header>

        {#if state.scope === "conditional" && row.relation && row.relation.targetIds.length > 1}
          <label style="margin-top:0.65rem;">
            Proposed source stock
            <select
              aria-label={`Source stock for ${row.film.name}`}
              value={page.url.searchParams.get(`candidate-${row.film.id}`) ?? row.relation.targetIds[0]}
              onchange={(e) => updateResearchUrl({ [`candidate-${row.film.id}`]: e.currentTarget.value })}
            >
              {#each row.relation.targetIds as id}
                <option value={id}>{researchFilmById.get(id)?.name ?? id}</option>
              {/each}
            </select>
          </label>
        {/if}

        {#if row.result}
          {@const result = row.result}
          {@const samples = result.input.cyclesPerMmRange.map((r) => calculateSampling(r, state.width, state.height)!)}
          <span class="evidence-tag" class:conditional={result.basis === "conditional"}>
            {evidenceLabel(result)}
          </span>
          {#key `${state.criterion}-${state.width}-${state.height}-${result.input.id}-${result.basis}`}
            <div class="result-value">
              <strong>~{formatRange(samples.map((s) => s.megapixels))}</strong>
              <span>MP equivalent · {state.width} × {state.height} mm</span>
            </div>
          {/key}
          <div class="comparison-meter" aria-hidden="true">
            <div
              class:assumed={result.basis !== "product"}
              style={`width:${(samples[samples.length - 1].megapixels / maximum) * 100}%`}
            ></div>
          </div>
          <p class="sampling-dimensions">
            {formatRange(samples.map((s) => s.widthPixels), 0)} × {formatRange(samples.map((s) => s.heightPixels), 0)} samples · {formatRange(result.input.cyclesPerMmRange)} cycles/mm
          </p>
          <details>
            <summary>Math &amp; source page</summary>
            <p>{result.note}</p>
            <p>Original unit: {result.input.originalUnit}. {result.input.unitInterpretation ?? "MTF frequency is stated in cycles/mm."}</p>
            <p>MP = {state.width} × {state.height} × (2 × R)² / 1,000,000</p>
            <a href={sourcePageUrl(result.input)} target="_blank" rel="noreferrer">
              {result.input.page ? `Source page ${result.input.page}` : "Specification page"} ↗
            </a>
            {#if result.input.missingLayersReason}
              <p>{result.input.missingLayersReason}</p>
            {/if}
          </details>
        {:else}
          <div class="unavailable">
            <strong>No data for this test</strong>
            <p>No {criteria.find((c) => c.id === state.criterion)!.label} measurement found with the current filter.</p>
            <p class="fine">{resolutionSummary(row.film.id)}</p>
          </div>
        {/if}

        <dl class="comparison-facts">
          <div class:differs={new Set(rows.map((r) => r.film.process)).size > 1}>
            <dt>Processing</dt>
            <dd>{row.film.process}</dd>
          </div>
          <div class:differs={new Set(rows.map((r) => documentationSummary(r.film.id))).size > 1}>
            <dt>Datasheet</dt>
            <dd>{documentationSummary(row.film.id)}</dd>
          </div>
          <div class:differs={new Set(rows.map((r) => r.relation?.candidate ?? "None recorded")).size > 1}>
            <dt>Base film</dt>
            <dd>
              {row.relation?.candidate ?? "None recorded"}
              <span>{row.relation?.label ?? "Standalone film"}</span>
            </dd>
          </div>
        </dl>
        <a class="text-link" href={`/research/films/${row.film.id}`}>Full research →</a>
      </article>
    {/each}
  </div>

  <!-- Interactive Frame Area Sliders -->
  <div class="section-heading face-off-heading">
    <div>
      <p class="kicker">02 / CUSTOM FRAME SIZE</p>
      <h2>Fine-tune frame width &amp; height</h2>
    </div>
    <p>Rows highlighted above differ between your selected films. Estimates use ideal 2× Nyquist sampling.</p>
  </div>

  <div class="playground-grid">
    <div class="controls">
      <label>
        Width <span>{state.width} mm</span>
        <input
          aria-label="Frame width"
          type="range"
          min="10"
          max="100"
          step="0.5"
          value={state.width}
          oninput={(e) => updateResearchUrl({ width: e.currentTarget.value })}
        />
      </label>
      <label>
        Height <span>{state.height} mm</span>
        <input
          aria-label="Frame height"
          type="range"
          min="10"
          max="100"
          step="0.5"
          value={state.height}
          oninput={(e) => updateResearchUrl({ height: e.currentTarget.value })}
        />
      </label>
      <div class="dimensions">
        <label>
          Width (mm)
          <input
            aria-label="Exact frame width"
            type="number"
            min="10"
            max="100"
            step="0.5"
            value={state.width}
            onchange={(e) => updateResearchUrl({ width: e.currentTarget.value })}
          />
        </label>
        <label>
          Height (mm)
          <input
            aria-label="Exact frame height"
            type="number"
            min="10"
            max="100"
            step="0.5"
            value={state.height}
            onchange={(e) => updateResearchUrl({ height: e.currentTarget.value })}
          />
        </label>
      </div>
      <p class="fine">
        Scanning a {state.width} × {state.height} mm frame at 4,000 PPI produces a ~{(((state.width / 25.4) * 4000 * (state.height / 25.4) * 4000) / 1e6).toFixed(1)}M pixel file—but higher scan DPI can't add optical detail that isn't already on the film.
      </p>
    </div>

    <div class="frame-stage" aria-label={`Image area ${state.width} by ${state.height} millimetres`}>
      <div class="frame-ruler">IMAGE AREA / CONSTANT SCALE</div>
      <svg viewBox="0 0 340 240" role="img" aria-label={`Frame rectangle, ${state.width} by ${state.height} millimetres`}>
        <defs>
          <pattern id="frame-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M20 0H0V20" fill="none" stroke="currentColor" opacity=".1" />
          </pattern>
        </defs>
        <rect width="340" height="240" fill="url(#frame-grid)" />
        <rect
          class="frame-outline"
          x={170 - state.width * 1.1}
          y={120 - state.height * 1.1}
          width={state.width * 2.2}
          height={state.height * 2.2}
          rx="3"
        />
        <text x="170" y="116" text-anchor="middle" fill="currentColor" font-size="16">{state.width} × {state.height} mm</text>
        <text x="170" y="138" text-anchor="middle" fill="currentColor" font-size="12">
          {(state.width * state.height).toLocaleString("en-US")} mm² ({((state.width * state.height) / 864).toFixed(2)}× 35mm)
        </text>
      </svg>
    </div>
  </div>

  <details class="resolution-catalogue">
    <summary>Browse all {catalogueRows.length} color films at {criteria.find((c) => c.id === state.criterion)!.label} ({state.width} × {state.height} mm)</summary>
    <div class="catalogue-results">
      {#each catalogueRows as row}
        <div class="catalogue-row">
          <a href={`/research/films/${row.film.id}`}>{row.film.name}</a>
          {#if row.result}
            <strong class="cat-mp">
              ~{formatRange(
                row.result.input.cyclesPerMmRange.map((r) => calculateSampling(r, state.width, state.height)!.megapixels)
              )} MP
            </strong>
            <span class="fine">{evidenceLabel(row.result)}</span>
          {:else}
            <span class="cat-mp muted">—</span>
            <span class="fine">No data for this test</span>
          {/if}
          <button type="button" onclick={() => selectFilm(0, row.film.id)}>Load slot 1</button>
        </div>
      {/each}
    </div>
  </details>
</div>
