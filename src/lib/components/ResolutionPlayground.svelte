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

  const rState = $derived(readResearchState(page.url.searchParams));
  let catalogSort: "mp" | "name" = $state("mp");

  const slotColors = [
    "var(--comparison-1)",
    "var(--comparison-2)",
    "var(--comparison-3)",
  ];

  const rows = $derived(
    rState.filmIds.map((id) => ({
      film: researchFilmById.get(id)!,
      relation: relationshipByFilmId.get(id),
      result: getResolution(
        id,
        rState.criterion,
        rState.scope,
        page.url.searchParams.get(`candidate-${id}`) ?? undefined,
      ),
    })),
  );

  const catalogueRows = $derived.by(() => {
    const mapped = researchFilms
      .filter((f) => f.scope === "catalog")
      .map((f) => {
        const result = getResolution(
          f.id,
          rState.criterion,
          rState.scope,
          page.url.searchParams.get(`candidate-${f.id}`) ?? undefined,
        );
        const maxMp = result
          ? Math.max(
              ...result.input.cyclesPerMmRange.map(
                (r) => calculateSampling(r, rState.width, rState.height)!.megapixels,
              ),
            )
          : -1;
        return { film: f, result, maxMp };
      });
    return [...mapped].sort((a, b) => {
      if (catalogSort === "mp" && b.maxMp !== a.maxMp) return b.maxMp - a.maxMp;
      return a.film.name.localeCompare(b.film.name);
    });
  });

  const maximum = $derived(
    Math.max(
      1,
      ...rows.flatMap((row) =>
        row.result
          ? row.result.input.cyclesPerMmRange.map(
              (r) => calculateSampling(r, rState.width, rState.height)!.megapixels,
            )
          : [],
      ),
    ),
  );

  const explanation = $derived(
    criteria.find((c) => c.id === rState.criterion)!.explanation,
  );

  function selectFilm(slot: number, value: string) {
    const ids = [...rState.filmIds];
    const existing = ids.indexOf(value);
    if (value && existing >= 0 && existing !== slot) ids[existing] = ids[slot];
    ids[slot] = value;
    updateResearchUrl({ film1: ids[0], film2: ids[1] ?? "", film3: ids[2] ?? "" });
  }

  function loadIntoNextSlot(filmId: string) {
    if (rState.filmIds.includes(filmId)) return;
    if (rState.filmIds.length < 3) {
      selectFilm(rState.filmIds.length, filmId);
    } else {
      selectFilm(2, filmId);
    }
  }

  const presets = [
    { name: "Half-frame", width: 18, height: 24 },
    { name: "35mm", width: 36, height: 24 },
    { name: "XPan", width: 65, height: 24 },
    { name: "6×4.5", width: 56, height: 41.5 },
    { name: "6×6", width: 56, height: 56 },
    { name: "6×7", width: 67, height: 56 },
    { name: "6×9", width: 84, height: 56 },
  ];
</script>

<div class="resolution-playground">
  <!-- Unified Interactive Stage: Controls + Live Constant-Scale Frame Diagram Side-by-Side -->
  <div class="playground-stage">
    <div class="stage-controls">
      <div class="film-selectors">
        {#each [0, 1, 2] as slot}
          <label>
            <span class="slot-label-row">
              <span class="slot-dot-sm" style="background: {slotColors[slot]}"></span>
              Film 0{slot + 1}
            </span>
            <select
              aria-label={`Compare film ${slot + 1}`}
              value={rState.filmIds[slot] ?? ""}
              onchange={(e) => selectFilm(slot, e.currentTarget.value)}
            >
              {#if slot === 2}
                <option value="">Optional 3rd film</option>
              {/if}
              {#each researchFilms as f}
                <option
                  value={f.id}
                  disabled={rState.filmIds.includes(f.id) && rState.filmIds[slot] !== f.id}
                >
                  {f.name}{f.scope !== "catalog" ? " · reference" : ""}
                </option>
              {/each}
            </select>
          </label>
        {/each}
      </div>

      <fieldset>
        <legend>Frame format ({rState.width} × {rState.height} mm)</legend>
        <div class="segmented">
          {#each presets as p}
            <button
              type="button"
              class:chosen={rState.width === p.width && rState.height === p.height}
              aria-pressed={rState.width === p.width && rState.height === p.height}
              onclick={() => updateResearchUrl({ width: p.width, height: p.height })}
            >
              {p.name}
            </button>
          {/each}
        </div>
      </fieldset>

      <div class="sliders-inline">
        <label>
          <span class="slider-head">Width <strong class="tabular-nums">{rState.width} mm</strong></span>
          <input
            aria-label="Frame width"
            type="range"
            min="10"
            max="100"
            step="0.5"
            value={rState.width}
            oninput={(e) => updateResearchUrl({ width: e.currentTarget.value })}
          />
        </label>
        <label>
          <span class="slider-head">Height <strong class="tabular-nums">{rState.height} mm</strong></span>
          <input
            aria-label="Frame height"
            type="range"
            min="10"
            max="100"
            step="0.5"
            value={rState.height}
            oninput={(e) => updateResearchUrl({ height: e.currentTarget.value })}
          />
        </label>
      </div>

      <div class="criterion-scope-row">
        <fieldset>
          <legend>Test criterion</legend>
          <div class="segmented">
            {#each criteria as c}
              <button
                type="button"
                class:chosen={rState.criterion === c.id}
                aria-pressed={rState.criterion === c.id}
                onclick={() => updateResearchUrl({ criterion: c.id })}
              >
                {c.label}
              </button>
            {/each}
          </div>
        </fieldset>

        <label>
          Evidence scope
          <select
            aria-label="Resolution data scope"
            value={rState.scope}
            onchange={(e) => updateResearchUrl({ scope: e.currentTarget.value })}
          >
            <option value="product">This film's own data only</option>
            <option value="base">Include confirmed base films</option>
            <option value="conditional">Include suspected base films (what-if)</option>
          </select>
        </label>
      </div>

      <p class="fine" style="margin:0;">{explanation}</p>
      {#if rState.scope !== "product"}
        <p class="notice" style="margin:0;">
          {rState.scope === "conditional"
            ? "Suspected base films are unconfirmed. Numbers reflect the parent stock's original chemistry and edition."
            : "Base-film estimates reflect the parent stock's original chemistry and edition rather than independent retail tests."}
        </p>
      {/if}
    </div>

    <!-- Constant-Scale Frame Diagram Right Beside Controls -->
    <div class="frame-stage" aria-label={`Image area ${rState.width} by ${rState.height} millimetres`}>
      <div class="frame-ruler">CONSTANT SCALE · 35MM DASHED REFERENCE</div>
      <svg viewBox="0 0 280 240" role="img" aria-label={`Frame rectangle, ${rState.width} by ${rState.height} millimetres`}>
        <defs>
          <pattern id="frame-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M20 0H0V20" fill="none" stroke="currentColor" opacity=".08" />
          </pattern>
        </defs>
        <rect width="280" height="240" fill="url(#frame-grid)" />
        <!-- 35mm Ghost Reference (36x24 scaled 2.0x) -->
        <rect
          class="frame-ref-35"
          x={140 - 36}
          y={120 - 24}
          width={72}
          height={48}
          rx="2"
        />
        <!-- Active Frame Area (scaled 2.0x) -->
        <rect
          class="frame-outline"
          x={140 - rState.width}
          y={120 - rState.height}
          width={rState.width * 2}
          height={rState.height * 2}
          rx="3"
        />
        <text x="140" y="116" text-anchor="middle" fill="currentColor" font-size="14" font-weight="600">
          {rState.width} × {rState.height} mm
        </text>
        <text x="140" y="135" text-anchor="middle" fill="currentColor" opacity="0.72" font-size="11">
          {(rState.width * rState.height).toLocaleString("en-US")} mm² ({((rState.width * rState.height) / 864).toFixed(2)}× 35mm)
        </text>
      </svg>
      <p class="frame-scan-note tabular-nums">
        4,000 PPI scan: ~{(((rState.width / 25.4) * 4000 * (rState.height / 25.4) * 4000) / 1e6).toFixed(1)} MP file
      </p>
    </div>
  </div>

  <!-- Live Screen Reader Announcement -->
  <p class="visually-hidden" role="status">
    {rState.width} by {rState.height} millimetres. {criteria.find((c) => c.id === rState.criterion)!.label}.
    {rows
      .map(
        (row) =>
          row.film.name +
          ": " +
          (row.result
            ? formatRange(
                row.result.input.cyclesPerMmRange.map(
                  (r) => calculateSampling(r, rState.width, rState.height)!.megapixels,
                ),
              ) +
              " megapixels, " +
              evidenceLabel(row.result)
            : "unavailable"),
      )
      .join(". ")}
  </p>

  <!-- Live Comparison Cards -->
  <div class="face-off" style={`--columns: ${rows.length}`}>
    {#each rows as row, index}
      <article class="comparison-card" style={`--card-accent: ${slotColors[index]}`}>
        <header class="card-head">
          <div class="card-head-top">
            <span class="film-number-pill" style="background: {slotColors[index]}">0{index + 1}</span>
            <span class="pill">{row.film.process}</span>
          </div>
          <h3><a href={`/research/films/${row.film.id}`}>{row.film.name}</a></h3>
        </header>

        {#if rState.scope === "conditional" && row.relation && row.relation.targetIds.length > 1}
          <label style="margin-top:0.5rem;">
            Proposed source stock
            <select
              aria-label={`Source stock for ${row.film.name}`}
              value={page.url.searchParams.get(`candidate-${row.film.id}`) ?? row.relation.targetIds[0]}
              onchange={(e) =>
                updateResearchUrl({ [`candidate-${row.film.id}`]: e.currentTarget.value })}
            >
              {#each row.relation.targetIds as id}
                <option value={id}>{researchFilmById.get(id)?.name ?? id}</option>
              {/each}
            </select>
          </label>
        {/if}

        {#if row.result}
          {@const result = row.result}
          {@const samples = result.input.cyclesPerMmRange.map(
            (r) => calculateSampling(r, rState.width, rState.height)!,
          )}
          <span class="evidence-tag" class:conditional={result.basis === "conditional"}>
            {evidenceLabel(result)}
          </span>
          {#key `${rState.criterion}-${rState.width}-${rState.height}-${result.input.id}-${result.basis}`}
            <div class="result-value">
              <strong class="tabular-nums">~{formatRange(samples.map((s) => s.megapixels))}</strong>
              <span>MP equivalent · {rState.width} × {rState.height} mm</span>
            </div>
          {/key}
          <div class="comparison-meter" aria-hidden="true">
            <div
              class:assumed={result.basis !== "product"}
              style={`width:${(samples[samples.length - 1].megapixels / maximum) * 100}%`}
            ></div>
          </div>
          <p class="sampling-dimensions tabular-nums">
            {formatRange(samples.map((s) => s.widthPixels), 0)} × {formatRange(samples.map((s) => s.heightPixels), 0)} samples · {formatRange(result.input.cyclesPerMmRange)} cycles/mm
          </p>
          <details>
            <summary>Math &amp; source page</summary>
            <p>{result.note}</p>
            <p>
              Original unit: {result.input.originalUnit}. {result.input.unitInterpretation ?? "MTF frequency is stated in cycles/mm."}
            </p>
            <p><code>MP = {rState.width} × {rState.height} × (2 × R)² / 1,000,000</code></p>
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
            <p>
              No {criteria.find((c) => c.id === rState.criterion)!.label} measurement found with the current scope.
            </p>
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

        <div class="card-footer-links">
          <a class="text-link" href={`/research/films/${row.film.id}`}>Full research →</a>
          <a class="text-link muted-link" href={`/?film=${row.film.id}`}>Color profile →</a>
        </div>
      </article>
    {/each}
  </div>

  <!-- Ranked All-60 Film Resolution Index -->
  <details class="resolution-catalogue">
    <summary>
      Browse all {catalogueRows.length} color films at {criteria.find((c) => c.id === rState.criterion)!.label} ({rState.width} × {rState.height} mm)
    </summary>
    <div class="catalogue-sort-bar">
      <span class="fine">Sorted by:</span>
      <button
        type="button"
        class="chip-btn"
        class:active={catalogSort === "mp"}
        onclick={() => (catalogSort = "mp")}
      >
        Highest MP
      </button>
      <button
        type="button"
        class="chip-btn"
        class:active={catalogSort === "name"}
        onclick={() => (catalogSort = "name")}
      >
        Name (A–Z)
      </button>
    </div>
    <div class="catalogue-results">
      {#each catalogueRows as row}
        {@const isLoaded = rState.filmIds.includes(row.film.id)}
        <div class="catalogue-row">
          <a href={`/research/films/${row.film.id}`}>{row.film.name}</a>
          {#if row.result}
            <strong class="cat-mp tabular-nums">
              ~{formatRange(
                row.result.input.cyclesPerMmRange.map(
                  (r) => calculateSampling(r, rState.width, rState.height)!.megapixels,
                ),
              )} MP
            </strong>
            <span class="fine">{evidenceLabel(row.result)}</span>
          {:else}
            <span class="cat-mp muted">—</span>
            <span class="fine">No data for this test</span>
          {/if}
          <button
            type="button"
            disabled={isLoaded}
            onclick={() => loadIntoNextSlot(row.film.id)}
          >
            {isLoaded ? "Loaded" : "+ Compare"}
          </button>
        </div>
      {/each}
    </div>
  </details>
</div>
