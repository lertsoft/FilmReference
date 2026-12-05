<script lang="ts">
  import type { FilmStock } from "$lib/data/filmStocks";
  import { formatMeasurement } from "$lib/data/filmStocks";
  import { evidenceByFilmId } from "$lib/data/parvecEvidence";
  import { sourceById } from "$lib/data/sources";
  import { getAssumptionProfile } from "$lib/data/assumptionProfiles";
  import { getFilmDatasheet } from "$lib/data/datasheets";
  import {
    getFilmDocumentation,
    getSupplementalDocuments,
    documentationLabels,
  } from "$lib/data/datasheetAudit";
  import {
    relationshipByFilmId,
    getResolution,
    calculateSampling,
    formatRange,
    documentationSummary,
  } from "$lib/data/filmResearch";
  import { t } from "$lib/i18n";

  interface Props {
    selectedFilms: FilmStock[];
  }

  let { selectedFilms }: Props = $props();

  const slotColors = [
    "var(--comparison-1)",
    "var(--comparison-2)",
    "var(--comparison-3)",
  ];

  const hueChannels = [
    { key: "red" as const, label: "R", color: "var(--film-red)" },
    { key: "yellow" as const, label: "Y", color: "var(--film-yellow)" },
    { key: "green" as const, label: "G", color: "var(--film-green)" },
    { key: "cyan" as const, label: "C", color: "var(--film-cyan)" },
    { key: "blue" as const, label: "B", color: "var(--film-blue)" },
    { key: "magenta" as const, label: "M", color: "var(--film-magenta)" },
  ];

  let panelMode: "matrix" | "dossier" = $state("matrix");
  let activeFilmIdx = $state(0);

  $effect(() => {
    if (activeFilmIdx >= selectedFilms.length) {
      activeFilmIdx = 0;
    }
  });

  const showMatrix = $derived(selectedFilms.length > 1 && panelMode === "matrix");
  const activeFilm = $derived(selectedFilms[activeFilmIdx] ?? selectedFilms[0] ?? null);

  function getMtfSummary(filmId: string): string {
    const res = getResolution(filmId, "MTF50", "base");
    if (!res) return "—";
    const mps = res.input.cyclesPerMmRange.map(
      (r) => calculateSampling(r, 36, 24)!.megapixels,
    );
    return `~${formatRange(mps)} MP`;
  }

  function rowDiffers(values: string[]): boolean {
    return new Set(values).size > 1;
  }

  function inspectDossier(idx: number) {
    activeFilmIdx = idx;
    panelMode = "dossier";
  }
</script>

<div class="analysis-container">
  <header class="analysis-header">
    <div class="header-title">
      <h2>{$t.smartAnalysis}</h2>
      <span class="header-count tabular-nums">
        {selectedFilms.length === 0 ? "None" : `${selectedFilms.length} active`}
      </span>
    </div>

    {#if selectedFilms.length > 1}
      <div class="mode-switch" role="tablist" aria-label="Analysis layout">
        <button
          type="button"
          role="tab"
          aria-selected={panelMode === "matrix"}
          class="mode-btn"
          class:active={panelMode === "matrix"}
          onclick={() => (panelMode = "matrix")}
        >
          Side-by-side
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={panelMode === "dossier"}
          class="mode-btn"
          class:active={panelMode === "dossier"}
          onclick={() => (panelMode = "dossier")}
        >
          Dossier
        </button>
      </div>
    {/if}
  </header>

  {#if selectedFilms.length === 0}
    <div class="empty-state">
      <p>{$t.selectFilmPrompt}</p>
    </div>
  {:else if showMatrix}
    <!-- Side-by-Side Comparison Matrix (Zero Scroll to Compare 2-3 Films) -->
    <div class="matrix-scroll">
      <div class="matrix-grid" style={`--cols: ${selectedFilms.length}`}>
        <!-- Column Headers -->
        <div class="matrix-row header-row">
          <div class="matrix-label">Stock</div>
          {#each selectedFilms as film, i}
            <button
              type="button"
              class="matrix-film-head"
              onclick={() => inspectDossier(i)}
              title={`Open full dossier for ${film.name}`}
            >
              <div class="head-top">
                <span class="slot-pill" style="background: {slotColors[i]}">0{i + 1}</span>
                {#if film.image}
                  <img src={film.image} alt="" width="24" height="24" class="head-thumb" loading="lazy" />
                {/if}
              </div>
              <span class="head-name">{film.name}</span>
              <span class="head-sub">{film.manufacturer}</span>
            </button>
          {/each}
        </div>

        <!-- ISO / Speed -->
        <div
          class="matrix-row"
          class:differs={rowDiffers(selectedFilms.map((f) => f.speed.label))}
        >
          <div class="matrix-label">Speed</div>
          {#each selectedFilms as film}
            <div class="matrix-cell mono">{film.speed.label}</div>
          {/each}
        </div>

        <!-- Process -->
        <div
          class="matrix-row"
          class:differs={rowDiffers(selectedFilms.map((f) => f.process))}
        >
          <div class="matrix-label">Process</div>
          {#each selectedFilms as film}
            <div class="matrix-cell mono">{film.process}</div>
          {/each}
        </div>

        <!-- Formats -->
        <div
          class="matrix-row"
          class:differs={rowDiffers(selectedFilms.map((f) => f.formats.join(", ")))}
        >
          <div class="matrix-label">Formats</div>
          {#each selectedFilms as film}
            <div class="matrix-cell">{film.formats.join(", ")}</div>
          {/each}
        </div>

        <!-- Reported Saturation Delta -->
        <div
          class="matrix-row"
          class:differs={rowDiffers(
            selectedFilms.map((f) =>
              f.rendition?.overallSaturationDelta
                ? formatMeasurement(f.rendition.overallSaturationDelta)
                : "—",
            ),
          )}
        >
          <div class="matrix-label">Sat. Delta</div>
          {#each selectedFilms as film, i}
            {@const metric = film.rendition?.overallSaturationDelta}
            <div class="matrix-cell">
              {#if metric}
                <strong class="mono tabular-nums" style="color: {slotColors[i]}">
                  {formatMeasurement(metric)}
                </strong>
                {#if typeof metric.timestampSeconds === "number"}
                  <a
                    class="cell-link"
                    href={`${sourceById.get(metric.sourceId)?.url}&t=${metric.timestampSeconds}s`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {Math.floor(metric.timestampSeconds / 60)}:{String(metric.timestampSeconds % 60).padStart(2, "0")} ↗
                  </a>
                {/if}
              {:else}
                <span class="muted">—</span>
              {/if}
            </div>
          {/each}
        </div>

        <!-- 6-Color Profile Micro-Bars -->
        <div class="matrix-row">
          <div class="matrix-label">6-Color</div>
          {#each selectedFilms as film}
            {@const profile = getAssumptionProfile(film.id)}
            <div class="matrix-cell">
              {#if profile}
                <div class="mini-spectrum" aria-label={`6-color profile for ${film.name}`}>
                  {#each hueChannels as ch}
                    {@const val = profile.values[ch.key]}
                    <div class="spec-col" title={`${ch.label}: ${val.toFixed(2)}×`}>
                      <div class="spec-bar-track">
                        <div
                          class="spec-bar-fill"
                          style="height: {Math.min(100, (val / 1.5) * 100)}%; background: {ch.color}"
                        ></div>
                      </div>
                      <span class="spec-ch">{ch.label}</span>
                    </div>
                  {/each}
                </div>
                <span class="cell-caption">{profile.label}</span>
              {:else}
                <span class="muted">—</span>
              {/if}
            </div>
          {/each}
        </div>

        <!-- MTF50 35mm Resolution -->
        <div
          class="matrix-row"
          class:differs={rowDiffers(selectedFilms.map((f) => getMtfSummary(f.id)))}
        >
          <div class="matrix-label">MTF50 35mm</div>
          {#each selectedFilms as film}
            <div class="matrix-cell mono">{getMtfSummary(film.id)}</div>
          {/each}
        </div>

        <!-- Base Film -->
        <div
          class="matrix-row"
          class:differs={rowDiffers(
            selectedFilms.map((f) => relationshipByFilmId.get(f.id)?.candidate ?? "Standalone"),
          )}
        >
          <div class="matrix-label">Base Film</div>
          {#each selectedFilms as film}
            {@const rel = relationshipByFilmId.get(film.id)}
            <div class="matrix-cell">
              {#if rel}
                <span>{rel.candidate}</span>
                <span class="cell-caption">{rel.established ? "Confirmed" : "Suspected"}</span>
              {:else}
                <span class="muted">None recorded</span>
              {/if}
            </div>
          {/each}
        </div>

        <!-- Datasheet / Links -->
        <div class="matrix-row">
          <div class="matrix-label">Datasheet</div>
          {#each selectedFilms as film, i}
            {@const ds = getFilmDatasheet(film.id)}
            <div class="matrix-cell cell-actions">
              {#if ds}
                <a
                  href={ds.path}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="cell-pdf-btn"
                >
                  PDF ({(ds.fileSizeBytes / 1024).toFixed(0)} KB) ↗
                </a>
              {:else}
                <span class="muted">No PDF</span>
              {/if}
              <button
                type="button"
                class="cell-dossier-btn"
                onclick={() => inspectDossier(i)}
              >
                Full notes →
              </button>
            </div>
          {/each}
        </div>
      </div>

      <p class="matrix-footnote">
        Shaded rows mark differences between selected stocks. Click any stock header to open its full dossier, video evidence, and sources.
      </p>
    </div>
  {:else if activeFilm}
    <!-- Focused Single-Film Dossier (with Quick Switcher when 2-3 selected) -->
    {@const film = activeFilm}
    {@const slotIdx = selectedFilms.findIndex((f) => f.id === film.id)}
    {@const evidence = evidenceByFilmId.get(film.id)}
    {@const assumption = getAssumptionProfile(film.id)}
    {@const relation = relationshipByFilmId.get(film.id)}
    {@const mtfResult = getResolution(film.id, "MTF50", "base")}
    {@const ds = getFilmDatasheet(film.id)}
    {@const supplementalDocs = getSupplementalDocuments(film.id)}

    {#if selectedFilms.length > 1}
      <div class="dossier-tabs" role="tablist" aria-label="Select film dossier">
        {#each selectedFilms as f, idx}
          <button
            type="button"
            role="tab"
            aria-selected={idx === activeFilmIdx}
            class="dossier-tab"
            class:active={idx === activeFilmIdx}
            onclick={() => (activeFilmIdx = idx)}
          >
            <span class="tab-dot" style="background: {slotColors[idx]}" aria-hidden="true"></span>
            <span class="tab-label">{f.name}</span>
          </button>
        {/each}
      </div>
    {/if}

    <div class="dossier-scroll">
      <article class="dossier">
        <header class="dossier-head">
          <div class="dossier-identity">
            {#if film.image}
              <img
                src={film.image}
                alt={`${film.name} film packaging`}
                width="42"
                height="42"
                decoding="async"
                class="dossier-thumb"
                loading="lazy"
              />
            {/if}
            <div class="dossier-titles">
              <div class="title-line">
                <span class="slot-pill" style="background: {slotColors[slotIdx >= 0 ? slotIdx : 0]}">
                  0{(slotIdx >= 0 ? slotIdx : 0) + 1}
                </span>
                <h3>{film.name}</h3>
              </div>
              <span class="dossier-sub">
                {film.manufacturer} · {film.type}
              </span>
            </div>
          </div>
          <span class={`status-badge status-${film.verificationStatus}`}>
            {film.verificationStatus}
          </span>
        </header>

        <p class="dossier-desc">{film.description}</p>

        <!-- Single Unified Specification Grid (No Duplication) -->
        <dl class="spec-grid">
          <div>
            <dt>Speed</dt>
            <dd class="mono">{film.speed.label}</dd>
          </div>
          <div>
            <dt>Process</dt>
            <dd class="mono">{film.process}</dd>
          </div>
          <div>
            <dt>Formats</dt>
            <dd>{film.formats.join(", ")}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>{film.lifecycle}</dd>
          </div>
          <div>
            <dt>MTF50 (35mm)</dt>
            <dd class="mono">
              {#if mtfResult}
                ~{formatRange(
                  mtfResult.input.cyclesPerMmRange.map(
                    (r) => calculateSampling(r, 36, 24)!.megapixels,
                  ),
                )} MP
              {:else}
                —
              {/if}
            </dd>
          </div>
          <div>
            <dt>Base film</dt>
            <dd>{relation ? relation.candidate : "None recorded"}</dd>
          </div>
        </dl>

        <!-- 6-Color Profile Breakdown -->
        {#if assumption}
          {@const assumptionSource = sourceById.get(assumption.sourceId)}
          <section class="dossier-block">
            <div class="block-head">
              <h4>6-Color Profile</h4>
              <span class="basis-pill">{assumption.label}</span>
            </div>
            <p class="block-copy">{assumption.summary}</p>
            <div class="hue-bars">
              {#each hueChannels as ch}
                {@const val = assumption.values[ch.key]}
                <div class="hue-row">
                  <span class="hue-code" style="color: {ch.color}">{ch.label}</span>
                  <div class="hue-track">
                    <div class="hue-ref-mark" aria-hidden="true"></div>
                    <div
                      class="hue-fill"
                      style="width: {Math.min(100, (val / 1.6) * 100)}%; background: {ch.color}"
                    ></div>
                  </div>
                  <span class="hue-val tabular-nums">{val.toFixed(2)}×</span>
                </div>
              {/each}
            </div>
            <details class="inline-disclosure">
              <summary>How this profile was estimated</summary>
              <div class="disclosure-body">
                <p class="sub-heading">Basis</p>
                <ul>
                  {#each assumption.assumptions as item}
                    <li>{item}</li>
                  {/each}
                </ul>
                <p class="sub-heading">Unknowns</p>
                <ul>
                  {#each assumption.unknowns as item}
                    <li>{item}</li>
                  {/each}
                </ul>
                {#if assumptionSource}
                  <p class="source-row">
                    Source:
                    <a href={assumptionSource.url} target="_blank" rel="noopener noreferrer">
                      {assumptionSource.title} ↗
                    </a>
                  </p>
                {/if}
              </div>
            </details>
          </section>
        {/if}

        <!-- Reported Saturation Delta -->
        <section class="dossier-block">
          <div class="block-head">
            <h4>{$t.reportedDeltaTitle}</h4>
            {#if film.rendition?.overallSaturationDelta}
              {@const metric = film.rendition.overallSaturationDelta}
              <span class="delta-badge tabular-nums">
                {formatMeasurement(metric)}
              </span>
            {/if}
          </div>

          {#if film.rendition?.overallSaturationDelta}
            {@const metric = film.rendition.overallSaturationDelta}
            <div class="delta-meter" aria-hidden="true">
              <div class="delta-track">
                <div class="delta-center"></div>
                {#if metric.unit === "percent-difference-magnitude"}
                  <div
                    class="delta-fill unresolved"
                    style="left: calc(50% - {Math.min(44, Math.abs(metric.value) * 1.8)}%); width: {Math.min(88, Math.abs(metric.value) * 3.6)}%;"
                  ></div>
                {:else if metric.value < 0}
                  <div
                    class="delta-fill negative"
                    style="right: 50%; width: {Math.min(48, Math.abs(metric.value) * 1.9)}%;"
                  ></div>
                {:else}
                  <div
                    class="delta-fill positive"
                    style="left: 50%; width: {Math.min(48, Math.abs(metric.value) * 1.9)}%;"
                  ></div>
                {/if}
              </div>
              <div class="delta-axis">
                <span>-25%</span>
                <span>0%</span>
                <span>+15%</span>
              </div>
            </div>

            <div class="delta-meta-row">
              <p class="block-copy">
                {#if metric.unit === "percent-difference-magnitude"}
                  <strong>|{metric.value}%| delta</strong> vs. digital target (sign not stated)
                {:else if metric.value < 0}
                  <strong>{Math.abs(metric.value)}% less saturated</strong> than digital target
                {:else}
                  <strong>{metric.value}% more saturated</strong> than digital target
                {/if}
              </p>
              {#if typeof metric.timestampSeconds === "number"}
                <a
                  class="timestamp-link"
                  href={`${sourceById.get(metric.sourceId)?.url}&t=${metric.timestampSeconds}s`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Video {Math.floor(metric.timestampSeconds / 60)}:{String(metric.timestampSeconds % 60).padStart(2, "0")} ↗
                </a>
              {/if}
            </div>
            <p class="fine-note">
              Method: {metric.method} · Uncertainty: {metric.uncertainty === null ? metric.uncertaintyNote : `±${metric.uncertainty}%`}
            </p>
          {:else}
            <p class="block-copy muted">
              No overall saturation delta published for this stock yet.
            </p>
          {/if}
        </section>

        <!-- Datasheet & Research Links -->
        <section class="dossier-block">
          <div class="block-head">
            <h4>{ds ? documentationLabels[ds.documentKind] : "Datasheet & Research"}</h4>
            {#if ds?.publicationCode}
              <span class="basis-pill mono">{ds.publicationCode}</span>
            {/if}
          </div>

          {#if ds}
            <p class="doc-title">{ds.title}</p>
            {#if ds.notes}
              <p class="block-copy">{ds.notes}</p>
            {/if}
            <div class="action-row">
              <a
                href={ds.path}
                target="_blank"
                rel="noopener noreferrer"
                class="btn-primary"
                download={ds.filename}
              >
                Download PDF ({(ds.fileSizeBytes / 1024).toFixed(0)} KB)
              </a>
              <a
                href={ds.path}
                target="_blank"
                rel="noopener noreferrer"
                class="btn-secondary"
              >
                View ↗
              </a>
              <a href={`/research/films/${film.id}`} class="btn-secondary">
                Full research →
              </a>
            </div>
          {:else}
            {@const review = getFilmDocumentation(film.id)}
            <p class="block-copy">
              {review ? review.reason : documentationSummary(film.id)}
            </p>
            <div class="action-row">
              <a href={`/research/films/${film.id}`} class="btn-secondary">
                Full research →
              </a>
              <a href={`/research?view=resolution&film1=${film.id}`} class="btn-secondary">
                Resolution playground →
              </a>
            </div>
          {/if}

          {#if supplementalDocs.length > 0}
            <div class="supp-list">
              <span class="sub-heading">Supplemental PDFs</span>
              {#each supplementalDocs as sup}
                <div class="supp-row">
                  <span>{sup.title}</span>
                  <a
                    href={`/${sup.repositoryPath.replace(/^static\//, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View ↗
                  </a>
                </div>
              {/each}
            </div>
          {/if}
        </section>

        <!-- Supporting Notes, PARVEC Evidence & Sources -->
        <details class="inline-disclosure supporting">
          <summary>Color notes, video evidence &amp; sources</summary>
          <div class="disclosure-body">
            {#if film.bestFor?.length}
              <p class="sub-heading">Common uses (manufacturer &amp; photographer notes)</p>
              <div class="tag-list">
                {#each film.bestFor as tag}
                  <span class="tag-pill">{tag}</span>
                {/each}
              </div>
            {/if}

            {#if film.rendition}
              <p class="sub-heading">PARVEC Part 1 observations</p>
              <p class="block-copy">{film.rendition.summary}</p>
              {#if film.rendition.hueObservations.length}
                <dl class="obs-list">
                  {#each film.rendition.hueObservations as obs}
                    <div>
                      <dt>{obs.family}</dt>
                      <dd>{obs.observation}</dd>
                    </div>
                  {/each}
                </dl>
              {/if}
            {/if}

            {#if evidence}
              <p class="sub-heading">PARVEC video frame ({evidence.timestampLabel})</p>
              {#if evidence.rightsStatus === "cleared" && evidence.publicPath}
                <img
                  src={evidence.publicPath}
                  width={evidence.cropDimensions.width}
                  height={evidence.cropDimensions.height}
                  decoding="async"
                  alt={`${film.name} vectorscope analysis frame at ${evidence.timestampLabel}`}
                  class="evidence-img"
                  loading="lazy"
                />
              {:else}
                <div class="rights-row">
                  <span>Frame archived locally</span>
                  <a href={evidence.deepLink} target="_blank" rel="noopener noreferrer">
                    Watch at {evidence.timestampLabel} ↗
                  </a>
                </div>
              {/if}
              <p class="fine-note">
                {evidence.capturedAt} · {evidence.cropDimensions.width}×{evidence.cropDimensions.height} · SHA-256 {evidence.cropSha256.slice(0, 12)}…
              </p>
            {/if}

            <p class="sub-heading">Specification sources</p>
            <ul class="source-list">
              {#each film.specificationSourceIds as sourceId}
                {@const source = sourceById.get(sourceId)}
                {#if source}
                  <li>
                    <a href={source.url} target="_blank" rel="noopener noreferrer">{source.title} ↗</a>
                    <span class="source-kind">{source.official ? "first-party" : "research"}</span>
                  </li>
                {/if}
              {/each}
            </ul>
          </div>
        </details>
      </article>
    </div>
  {/if}
</div>

<style>
  .analysis-container {
    height: 100%;
    min-block-size: 0;
    display: flex;
    flex-direction: column;
  }

  .analysis-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.65rem;
    padding-bottom: 0.6rem;
    margin-bottom: 0.6rem;
    border-bottom: 1px solid var(--border-subtle);
    flex-shrink: 0;
  }

  .header-title {
    display: flex;
    align-items: center;
    gap: 0.45rem;
  }

  .header-title h2 {
    font-size: 0.9rem;
    font-weight: 600;
    color: var(--text-primary);
    margin: 0;
  }

  .header-count {
    font-family: var(--font-mono);
    font-size: 0.68rem;
    padding: 0.1rem 0.42rem;
    border-radius: var(--radius-full);
    background: var(--bg-secondary);
    border: 1px solid var(--border-subtle);
    color: var(--text-muted);
  }

  .mode-switch {
    display: inline-flex;
    background: var(--bg-secondary);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    padding: 2px;
    gap: 2px;
  }

  .mode-btn {
    font-size: 0.72rem;
    font-weight: 500;
    padding: 0.24rem 0.56rem;
    border-radius: 4px;
    color: var(--text-secondary);
    transition: background-color var(--transition-fast), color var(--transition-fast);
  }

  .mode-btn:hover {
    color: var(--text-primary);
  }

  .mode-btn.active {
    background: var(--bg-elevated);
    color: var(--text-primary);
    font-weight: 600;
  }

  .empty-state {
    flex: 1;
    display: grid;
    place-items: center;
    text-align: center;
    padding: 2rem 1rem;
    color: var(--text-muted);
    font-size: 0.84rem;
  }

  /* Matrix View */
  .matrix-scroll,
  .dossier-scroll {
    flex: 1 1 0;
    min-block-size: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-gutter: stable;
    padding-right: 0.25rem;
  }

  .matrix-grid {
    display: flex;
    flex-direction: column;
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    overflow: hidden;
    background: var(--bg-secondary);
  }

  .matrix-row {
    display: grid;
    grid-template-columns: 78px repeat(var(--cols), minmax(0, 1fr));
    border-bottom: 1px solid var(--border-subtle);
  }

  .matrix-row:last-child {
    border-bottom: 0;
  }

  .matrix-row.differs {
    background: var(--bg-card);
  }

  .header-row {
    background: var(--bg-card);
  }

  .matrix-label {
    padding: 0.5rem 0.55rem;
    font-family: var(--font-mono);
    font-size: 0.65rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--text-muted);
    display: flex;
    align-items: center;
    border-right: 1px solid var(--border-subtle);
  }

  .matrix-film-head {
    padding: 0.55rem;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.22rem;
    text-align: left;
    border-right: 1px solid var(--border-subtle);
    transition: background-color var(--transition-fast);
  }

  .matrix-film-head:last-child {
    border-right: 0;
  }

  .matrix-film-head:hover {
    background: var(--bg-card-hover);
  }

  .head-top {
    display: flex;
    align-items: center;
    gap: 0.35rem;
  }

  .head-thumb {
    width: 22px;
    height: 22px;
    object-fit: contain;
    border-radius: 4px;
    background: var(--bg-elevated);
    padding: 1px;
  }

  .head-name {
    font-size: 0.78rem;
    font-weight: 600;
    color: var(--text-primary);
    line-height: 1.25;
  }

  .head-sub {
    font-size: 0.67rem;
    color: var(--text-muted);
  }

  .slot-pill {
    font-family: var(--font-mono);
    font-size: 0.63rem;
    font-weight: 700;
    padding: 0.08rem 0.34rem;
    border-radius: 4px;
    color: #ffffff;
    flex-shrink: 0;
  }

  .matrix-cell {
    padding: 0.5rem 0.55rem;
    font-size: 0.75rem;
    line-height: 1.35;
    color: var(--text-primary);
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 0.18rem;
    border-right: 1px solid var(--border-subtle);
    min-width: 0;
  }

  .matrix-cell:last-child {
    border-right: 0;
  }

  .mono {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
  }

  .muted {
    color: var(--text-muted);
  }

  .cell-caption {
    font-size: 0.65rem;
    color: var(--text-muted);
  }

  .cell-link {
    font-family: var(--font-mono);
    font-size: 0.65rem;
    color: var(--accent-primary);
  }

  .mini-spectrum {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    gap: 3px;
    align-items: end;
    height: 40px;
  }

  .spec-col {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    height: 100%;
  }

  .spec-bar-track {
    width: 100%;
    flex: 1;
    background: var(--bg-elevated);
    border-radius: 2px;
    display: flex;
    align-items: flex-end;
    overflow: hidden;
  }

  .spec-bar-fill {
    width: 100%;
    border-radius: 2px 2px 0 0;
  }

  .spec-ch {
    font-family: var(--font-mono);
    font-size: 0.58rem;
    color: var(--text-muted);
    line-height: 1;
  }

  .cell-actions {
    gap: 0.3rem;
  }

  .cell-pdf-btn {
    font-family: var(--font-mono);
    font-size: 0.67rem;
    font-weight: 600;
    color: var(--accent-primary);
  }

  .cell-pdf-btn:hover {
    text-decoration: underline;
  }

  .cell-dossier-btn {
    align-self: flex-start;
    font-size: 0.7rem;
    font-weight: 500;
    color: var(--text-secondary);
  }

  .cell-dossier-btn:hover {
    color: var(--text-primary);
    text-decoration: underline;
  }

  .matrix-footnote {
    margin-top: 0.65rem;
    font-size: 0.72rem;
    color: var(--text-muted);
    line-height: 1.45;
  }

  /* Dossier View */
  .dossier-tabs {
    display: flex;
    gap: 0.3rem;
    margin-bottom: 0.6rem;
    flex-shrink: 0;
  }

  .dossier-tab {
    flex: 1;
    min-width: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.35rem;
    padding: 0.36rem 0.5rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-subtle);
    background: var(--bg-secondary);
    font-size: 0.74rem;
    color: var(--text-secondary);
    transition: background-color var(--transition-fast), border-color var(--transition-fast), color var(--transition-fast);
  }

  .dossier-tab:hover {
    color: var(--text-primary);
    border-color: var(--border-medium);
  }

  .dossier-tab.active {
    background: var(--bg-elevated);
    border-color: var(--border-strong);
    color: var(--text-primary);
    font-weight: 600;
  }

  .tab-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .tab-label {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .dossier {
    display: flex;
    flex-direction: column;
    gap: 0.8rem;
  }

  .dossier-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.6rem;
  }

  .dossier-identity {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    min-width: 0;
  }

  .dossier-thumb {
    width: 40px;
    height: 40px;
    object-fit: contain;
    border-radius: 7px;
    background: var(--bg-secondary);
    border: 1px solid var(--border-subtle);
    padding: 2px;
    flex-shrink: 0;
  }

  .dossier-titles {
    min-width: 0;
  }

  .title-line {
    display: flex;
    align-items: center;
    gap: 0.4rem;
  }

  .title-line h3 {
    font-size: 1rem;
    font-weight: 600;
    color: var(--text-primary);
    margin: 0;
  }

  .dossier-sub {
    display: block;
    font-size: 0.74rem;
    color: var(--text-muted);
    margin-top: 0.12rem;
  }

  .status-badge {
    font-family: var(--font-mono);
    font-size: 0.65rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    padding: 0.16rem 0.44rem;
    border-radius: 4px;
    border: 1px solid var(--border-medium);
    color: var(--text-muted);
    flex-shrink: 0;
  }

  .status-verified,
  .status-reported {
    color: var(--accent-success);
    border-color: rgba(52, 179, 126, 0.35);
  }

  .status-estimated,
  .status-conflicting {
    color: var(--accent-warning);
    border-color: var(--accent-warning-border);
  }

  .dossier-desc {
    font-size: 0.84rem;
    line-height: 1.55;
    color: var(--text-secondary);
  }

  .spec-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.45rem;
  }

  .spec-grid > div {
    padding: 0.48rem 0.6rem;
    background: var(--bg-secondary);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
  }

  .spec-grid dt {
    font-family: var(--font-mono);
    font-size: 0.64rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-muted);
  }

  .spec-grid dd {
    font-size: 0.79rem;
    font-weight: 500;
    color: var(--text-primary);
    margin-top: 0.12rem;
  }

  .dossier-block {
    padding: 0.75rem;
    background: var(--bg-secondary);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .block-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }

  .block-head h4 {
    font-size: 0.78rem;
    font-weight: 600;
    color: var(--text-primary);
    margin: 0;
  }

  .basis-pill,
  .delta-badge {
    font-family: var(--font-mono);
    font-size: 0.66rem;
    font-weight: 600;
    padding: 0.12rem 0.42rem;
    border-radius: 4px;
    background: var(--bg-elevated);
    border: 1px solid var(--border-subtle);
    color: var(--text-secondary);
  }

  .delta-badge {
    color: var(--accent-primary);
    border-color: var(--accent-primary-border);
    background: var(--accent-primary-tint);
  }

  .doc-title {
    font-size: 0.82rem;
    font-weight: 600;
    color: var(--text-primary);
  }

  .block-copy {
    font-size: 0.78rem;
    line-height: 1.5;
    color: var(--text-secondary);
  }

  .hue-bars {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
  }

  .hue-row {
    display: grid;
    grid-template-columns: 16px minmax(0, 1fr) 38px;
    align-items: center;
    gap: 0.45rem;
  }

  .hue-code {
    font-family: var(--font-mono);
    font-size: 0.7rem;
    font-weight: 700;
  }

  .hue-track {
    position: relative;
    height: 7px;
    background: var(--bg-elevated);
    border-radius: var(--radius-full);
    overflow: hidden;
  }

  .hue-ref-mark {
    position: absolute;
    left: 62.5%;
    top: 0;
    bottom: 0;
    width: 1px;
    background: var(--border-strong);
    z-index: 2;
  }

  .hue-fill {
    height: 100%;
    border-radius: var(--radius-full);
  }

  .hue-val {
    font-family: var(--font-mono);
    font-size: 0.7rem;
    color: var(--text-secondary);
    text-align: right;
  }

  .delta-meter {
    display: flex;
    flex-direction: column;
    gap: 0.22rem;
  }

  .delta-track {
    position: relative;
    height: 12px;
    background: var(--bg-scope);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-full);
    overflow: hidden;
  }

  .delta-center {
    position: absolute;
    left: 50%;
    top: 0;
    bottom: 0;
    width: 1.5px;
    background: var(--border-strong);
    z-index: 2;
  }

  .delta-fill {
    position: absolute;
    top: 2px;
    bottom: 2px;
    border-radius: 4px;
  }

  .delta-fill.negative {
    background: var(--accent-secondary);
  }

  .delta-fill.positive {
    background: var(--accent-primary);
  }

  .delta-fill.unresolved {
    background: var(--accent-primary-tint);
    border: 1px dashed var(--accent-primary);
  }

  .delta-axis {
    display: flex;
    justify-content: space-between;
    font-family: var(--font-mono);
    font-size: 0.64rem;
    color: var(--text-muted);
  }

  .delta-meta-row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.35rem;
  }

  .timestamp-link {
    font-family: var(--font-mono);
    font-size: 0.7rem;
    font-weight: 600;
    color: var(--accent-primary);
  }

  .fine-note {
    font-family: var(--font-mono);
    font-size: 0.67rem;
    line-height: 1.45;
    color: var(--text-muted);
  }

  .action-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin-top: 0.15rem;
  }

  .btn-primary,
  .btn-secondary {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0.38rem 0.68rem;
    border-radius: var(--radius-sm);
    font-size: 0.75rem;
    font-weight: 600;
    transition: background-color var(--transition-fast), border-color var(--transition-fast), color var(--transition-fast);
  }

  .btn-primary {
    background: var(--accent-primary);
    color: var(--accent-primary-ink);
  }

  .btn-primary:hover {
    background: var(--accent-primary-hover);
    color: var(--accent-primary-ink);
  }

  .btn-secondary {
    background: var(--bg-card);
    border: 1px solid var(--border-medium);
    color: var(--text-secondary);
  }

  .btn-secondary:hover {
    background: var(--bg-card-hover);
    border-color: var(--border-strong);
    color: var(--text-primary);
  }

  .supp-list {
    margin-top: 0.25rem;
    padding-top: 0.45rem;
    border-top: 1px solid var(--border-subtle);
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
  }

  .supp-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.74rem;
    color: var(--text-secondary);
  }

  .inline-disclosure {
    border-top: 1px solid var(--border-subtle);
    padding-top: 0.4rem;
    font-size: 0.76rem;
  }

  .inline-disclosure.supporting {
    padding: 0.65rem 0.75rem;
    background: var(--bg-secondary);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
  }

  .inline-disclosure summary {
    cursor: pointer;
    font-weight: 600;
    color: var(--text-primary);
    user-select: none;
  }

  .disclosure-body {
    margin-top: 0.55rem;
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    color: var(--text-secondary);
  }

  .disclosure-body ul {
    padding-left: 1.1rem;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .sub-heading {
    font-family: var(--font-mono);
    font-size: 0.66rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-muted);
    margin-top: 0.25rem;
  }

  .tag-list {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem;
  }

  .tag-pill {
    font-size: 0.71rem;
    padding: 0.16rem 0.48rem;
    border-radius: var(--radius-full);
    background: var(--bg-elevated);
    color: var(--text-secondary);
  }

  .obs-list {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .obs-list > div {
    display: grid;
    grid-template-columns: 72px 1fr;
    gap: 0.45rem;
  }

  .obs-list dt {
    font-family: var(--font-mono);
    font-size: 0.7rem;
    font-weight: 600;
    color: var(--text-primary);
    text-transform: capitalize;
  }

  .obs-list dd {
    font-size: 0.75rem;
    color: var(--text-secondary);
  }

  .evidence-img {
    width: 100%;
    height: auto;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-subtle);
  }

  .rights-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
    padding: 0.45rem 0.6rem;
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    font-size: 0.74rem;
  }

  .source-list li {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 0.5rem;
  }

  .source-kind {
    font-family: var(--font-mono);
    font-size: 0.64rem;
    color: var(--text-muted);
    flex-shrink: 0;
  }

  .source-row {
    font-size: 0.73rem;
  }
</style>
