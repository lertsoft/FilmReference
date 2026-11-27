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
  import { t } from "$lib/i18n";
  import ResearchSummary from "./ResearchSummary.svelte";

  interface Props {
    selectedFilms: FilmStock[];
  }
  let { selectedFilms }: Props = $props();
  const colors = ["#ef4444", "#f59e0b", "#8b5cf6"];
</script>

<div class="analysis-container">
  <header class="analysis-header">
    <div class="header-icon" aria-hidden="true">
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
      >
        <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path
          d="M2 12l10 5 10-5"
        />
      </svg>
    </div>
    <div class="header-text">
      <h2>{$t.smartAnalysis}</h2>
      <span class="header-badge">{$t.colorScience}</span>
    </div>
  </header>
  {#if selectedFilms.length === 0}
    <div class="empty-state">
      <div class="empty-icon" aria-hidden="true">
        <svg
          width="32"
          height="32"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          ><circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" /></svg
        >
      </div>
      <p>{$t.selectFilmPrompt}</p>
    </div>
  {:else}
    {#if selectedFilms.length > 1}
      <div class="comparison-summary">
        <div class="summary-title">
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M18 20V10" /><path d="M12 20V4" /><path d="M6 20v-6" />
          </svg>
          <span>{$t.reportedDeltaTitle} (Comparison)</span>
        </div>
        <div class="summary-chips">
          {#each selectedFilms as film, idx}
            {@const metric = film.rendition?.overallSaturationDelta}
            <div class="summary-chip">
              <span class="chip-color-dot" style="background: {colors[idx]}"
              ></span>
              <span class="chip-name">{film.name}:</span>
              {#if metric}
                <span
                  class="chip-val"
                  class:positive={metric.value > 0 &&
                    metric.unit === "percent-delta"}
                  class:negative={metric.value < 0}
                >
                  {formatMeasurement(metric)}
                </span>
              {:else}
                <span class="chip-val muted">No delta</span>
              {/if}
            </div>
          {/each}
        </div>
      </div>
    {/if}

    <div class="records">
      {#each selectedFilms as film, i}
        {@const evidence = evidenceByFilmId.get(film.id)}
        {@const assumption = getAssumptionProfile(film.id)}
        <article class="record" style={`--film-color: ${colors[i]}`}>
          <header class="record-header">
            <div class="record-header-left">
              {#if film.image}
                <img
                  src={film.image}
                  alt={`${film.name} film packaging`}
                  width="160"
                  height="160"
                  decoding="async"
                  class="record-thumb"
                  loading="lazy"
                />
              {/if}
              <div>
                <span class="index">0{i + 1}</span>
                <h3>{film.name}</h3>
              </div>
            </div>
            <span class={`badge badge-${film.verificationStatus}`}
              >{film.verificationStatus}</span
            >
          </header>
          <p class="description">{film.description}</p>
          <div class="quick-spec-strip" aria-label="Key film specifications">
            <span class="quick-spec-pill">{film.speed.label}</span>
            <span class="quick-spec-pill">{film.process}</span>
            <span class="quick-spec-pill">{film.formats.join(", ")}</span>
            <span class="quick-spec-pill">{film.type}</span>
          </div>

          <!-- Assumption Profile Card -->
          {#if assumption}
            {@const assumptionSource = sourceById.get(assumption.sourceId)}
            <section class="assumption-card">
              <div class="assumption-card-header">
                <div class="assumption-card-title">
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <polygon points="12 2 2 7 12 12 22 7 12 2" />
                    <polyline points="2 17 12 22 22 17" />
                    <polyline points="2 12 12 17 22 12" />
                  </svg>
                  <span>Assumed 6-Axis Profile</span>
                </div>
                <span class="assumption-basis-badge {assumption.basis}">
                  {assumption.label}
                </span>
              </div>
              <p class="assumption-notes-text">{assumption.summary}</p>
              <div class="hue-mini-grid">
                {#each [{ label: "R", val: assumption.values.red, color: "#ef4444" }, { label: "Y", val: assumption.values.yellow, color: "#eab308" }, { label: "G", val: assumption.values.green, color: "#22c55e" }, { label: "C", val: assumption.values.cyan, color: "#06b6d4" }, { label: "B", val: assumption.values.blue, color: "#3b82f6" }, { label: "M", val: assumption.values.magenta, color: "#d946ef" }] as h}
                  <div class="hue-mini-cell">
                    <span class="hue-dot" style="background: {h.color}"></span>
                    <span class="hue-label">{h.label}</span>
                    <span class="hue-value">{h.val.toFixed(1)}x</span>
                  </div>
                {/each}
              </div>
              <details class="assumption-details" open>
                <summary>Assumptions &amp; gaps disclosure</summary>
                <div class="assumption-breakdown">
                  <div class="assumption-block">
                    <span class="assumption-sublabel">Assumptions used</span>
                    <ul>
                      {#each assumption.assumptions as item}
                        <li>{item}</li>
                      {/each}
                    </ul>
                  </div>
                  <div class="assumption-block">
                    <span class="assumption-sublabel">Not measured / unknown</span>
                    <ul>
                      {#each assumption.unknowns as item}
                        <li>{item}</li>
                      {/each}
                    </ul>
                  </div>
                  {#if assumptionSource}
                    <div class="assumption-source-row">
                      <span>Basis source:</span>
                      <a
                        href={assumptionSource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {assumptionSource.title} ↗
                      </a>
                    </div>
                  {/if}
                </div>
              </details>
            </section>
          {/if}

          <ResearchSummary filmId={film.id} />

          <!-- Technical Data Sheet Card -->
          {#if getFilmDatasheet(film.id)}
            {@const ds = getFilmDatasheet(film.id)!}
            {@const supplementalDocs = getSupplementalDocuments(film.id)}
            <section class="datasheet-card">
              <div class="datasheet-card-header">
                <div class="datasheet-card-title">
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <path
                      d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
                    />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                  </svg>
                  <span>{documentationLabels[ds.documentKind]}</span>
                </div>
                {#if ds.publicationCode}
                  <span class="datasheet-code-badge">{ds.publicationCode}</span>
                {/if}
              </div>
              <p class="datasheet-title-text">{ds.title}</p>
              {#if ds.documentKind !== "technical-data"}
                <p class="datasheet-scope-caveat">
                  Scope note: {documentationLabels[ds.documentKind]} — not a full sensitometric technical data sheet.
                </p>
              {/if}
              {#if ds.notes}
                <p class="datasheet-notes-text">{ds.notes}</p>
              {/if}
              <div class="datasheet-action-row">
                <a
                  href={ds.path}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="datasheet-action-btn primary"
                  download={ds.filename}
                >
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  <span
                    >Download PDF ({(ds.fileSizeBytes / 1024).toFixed(0)} KB)</span
                  >
                </a>
                <a
                  href={ds.path}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="datasheet-action-btn secondary"
                >
                  <span>View PDF ↗</span>
                </a>
                <a
                  href={ds.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="datasheet-action-btn secondary">Source ↗</a
                >
              </div>
              {#if supplementalDocs.length > 0}
                <div class="supplemental-docs-list">
                  <span class="assumption-sublabel">Supplemental local PDFs</span>
                  {#each supplementalDocs as sup}
                    <div class="supplemental-doc-row">
                      <span>{sup.title}</span>
                      <div class="supplemental-doc-links">
                        <a href={`/${sup.repositoryPath.replace(/^static\//, "")}`} target="_blank" rel="noopener noreferrer">View ↗</a>
                        <a href={`/${sup.repositoryPath.replace(/^static\//, "")}`} download>Download ({(sup.fileSizeBytes / 1024).toFixed(0)} KB)</a>
                      </div>
                    </div>
                  {/each}
                </div>
              {/if}
            </section>
          {:else if getFilmDocumentation(film.id)}
            {@const review = getFilmDocumentation(film.id)!}
            {@const supplementalDocs = getSupplementalDocuments(film.id)}
            <section class="datasheet-card">
              <p class="datasheet-title-text">
                {documentationLabels[review.status]}
              </p>
              <p class="datasheet-notes-text">{review.reason}</p>
              <a
                href="/research#datasheets"
                class="datasheet-action-btn secondary">Datasheet findings ↗</a
              >
              {#if supplementalDocs.length > 0}
                <div class="supplemental-docs-list">
                  <span class="assumption-sublabel">Supplemental local PDFs</span>
                  {#each supplementalDocs as sup}
                    <div class="supplemental-doc-row">
                      <span>{sup.title}</span>
                      <div class="supplemental-doc-links">
                        <a href={`/${sup.repositoryPath.replace(/^static\//, "")}`} target="_blank" rel="noopener noreferrer">View ↗</a>
                        <a href={`/${sup.repositoryPath.replace(/^static\//, "")}`} download>Download ({(sup.fileSizeBytes / 1024).toFixed(0)} KB)</a>
                      </div>
                    </div>
                  {/each}
                </div>
              {/if}
            </section>
          {/if}
          <!-- Reported Saturation Delta Card -->
          <section class="delta-card">
            <div class="delta-card-header">
              <div class="delta-card-title">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path d="M18 20V10" /><path d="M12 20V4" /><path
                    d="M6 20v-6"
                  />
                </svg>
                <span>{$t.reportedDeltaTitle}</span>
              </div>
              {#if film.rendition?.overallSaturationDelta}
                {@const metric = film.rendition.overallSaturationDelta}
                <span
                  class="delta-value-badge"
                  class:positive={metric.value > 0 &&
                    metric.unit === "percent-delta"}
                  class:negative={metric.value < 0}
                >
                  {formatMeasurement(metric)}
                </span>
              {/if}
            </div>

            {#if film.rendition?.overallSaturationDelta}
              {@const metric = film.rendition.overallSaturationDelta}
              <!-- Diverging visual scale meter -->
              <div class="delta-meter" aria-hidden="true">
                <div class="delta-meter-track">
                  <div class="delta-meter-center"></div>
                  {#if metric.unit === "percent-difference-magnitude"}
                    <div
                      class="delta-meter-fill unresolved"
                      style="left: calc(50% - {Math.min(
                        45,
                        Math.abs(metric.value) * 1.8,
                      )}%); width: {Math.min(
                        90,
                        Math.abs(metric.value) * 3.6,
                      )}%;"
                    ></div>
                  {:else if metric.value < 0}
                    <div
                      class="delta-meter-fill negative"
                      style="right: 50%; width: {Math.min(
                        48,
                        Math.abs(metric.value) * 2,
                      )}%;"
                    ></div>
                  {:else}
                    <div
                      class="delta-meter-fill positive"
                      style="left: 50%; width: {Math.min(
                        48,
                        Math.abs(metric.value) * 2,
                      )}%;"
                    ></div>
                  {/if}
                </div>
                <div class="delta-meter-labels">
                  <span>-25% desaturated</span>
                  <span class="center-label">0% baseline</span>
                  <span>+15% saturated</span>
                </div>
              </div>

              <div class="delta-summary-row">
                <p class="delta-reading">
                  {#if metric.unit === "percent-difference-magnitude"}
                    <strong>|{metric.value}%| delta</strong> relative to digital
                    target (polarity not stated)
                  {:else if metric.value < 0}
                    <strong>{Math.abs(metric.value)}% less saturated</strong> than
                    digital target baseline
                  {:else}
                    <strong>{metric.value}% more saturated</strong> than digital
                    target baseline
                  {/if}
                </p>
                {#if typeof metric.timestampSeconds === "number"}
                  <a
                    class="delta-timestamp-link"
                    href={`${sourceById.get(metric.sourceId)?.url}&t=${metric.timestampSeconds}s`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <polygon points="5 3 19 12 5 21 5 3" />
                    </svg>
                    <span
                      >Source video {Math.floor(
                        metric.timestampSeconds / 60,
                      )}:{String(metric.timestampSeconds % 60).padStart(2, "0")}
                      ↗</span
                    >
                  </a>
                {/if}
              </div>
              <p class="fine-print">
                <b>Method:</b>
                {metric.method} · <b>Uncertainty:</b>
                {metric.uncertainty === null
                  ? metric.uncertaintyNote
                  : `±${metric.uncertainty}%`}
              </p>
            {:else if film.rendition?.saturationByHue}
              <div class="delta-notice-inline">
                <p>
                  No overall saturation aggregate reported in source video.
                  6-axis hue approximations available in Assumption chart.
                </p>
              </div>
            {:else}
              <div class="delta-notice-inline">
                <p>
                  No reported saturation delta published for this film stock.
                </p>
              </div>
            {/if}
          </section>

          <div class="spec-section-header">
            <h4>Manufacturer Specifications</h4>
          </div>
          <dl class="spec-grid">
            <div>
              <dt>Speed</dt>
              <dd>{film.speed.label}</dd>
            </div>
            <div>
              <dt>Process</dt>
              <dd>{film.process}</dd>
            </div>
            <div>
              <dt>Lifecycle</dt>
              <dd>{film.lifecycle}</dd>
            </div>
            <div>
              <dt>Formats</dt>
              <dd>{film.formats.join(", ")}</dd>
            </div>
            <div>
              <dt>Generation</dt>
              <dd>{film.generation ?? "not established"}</dd>
            </div>
            <div>
              <dt>Emulsion family</dt>
              <dd>{film.emulsionFamilyId}</dd>
            </div>
          </dl>

          <details class="supporting-details">
            <summary>Study notes &amp; sources</summary>
            {#if film.bestFor && film.bestFor.length}
              <section class="block applications-block">
                <h4>Recommended Applications</h4>
                <div class="tag-list">
                  {#each film.bestFor as tag}
                    <span class="app-tag">{tag}</span>
                  {/each}
                </div>
                <p class="fine-print">
                  Manufacturer marketing and community guidance; not
                  experimental color measurements.
                </p>
              </section>
            {/if}

            {#if film.rendition}
              <section class="block rendition-block">
                <h4>Empirical Rendition Study (PARVEC Part 1)</h4>
                <p>{film.rendition.summary}</p>
                {#if film.rendition.saturationByHue}
                  <div class="metric">
                    <strong>Six-axis overlay</strong><span
                      >Source-linked saturation ratios; uncertainty is recorded
                      per channel.</span
                    >
                  </div>
                {/if}
                {#if film.rendition.hueObservations.length}
                  <dl class="observations">
                    {#each film.rendition.hueObservations as observation}<div>
                        <dt>{observation.family}</dt>
                        <dd>{observation.observation}</dd>
                      </div>{/each}
                  </dl>
                {/if}
                <details>
                  <summary>Method and limitations</summary>
                  <p>{film.rendition.methodology}</p>
                  <ul>
                    {#each film.rendition.limitations as limitation}<li>
                        {limitation}
                      </li>{/each}
                  </ul>
                </details>
              </section>
            {:else}
              <section class="block withheld">
                <b>Specification record only.</b> No defensible rendition study is
                attached, so no numeric color result is shown.
              </section>
            {/if}

            {#if evidence}
              <section class="block evidence">
                <div class="evidence-heading">
                  <h4>PARVEC analysis frame</h4>
                  <span>{evidence.timestampLabel}</span>
                </div>
                {#if evidence.rightsStatus === "cleared" && evidence.publicPath}
                  <img
                    src={evidence.publicPath}
                    width={evidence.cropDimensions.width}
                    height={evidence.cropDimensions.height}
                    decoding="async"
                    alt={`${film.name} vectorscope analysis frame from PARVEC at ${evidence.timestampLabel}`}
                    loading="lazy"
                  />
                {:else}
                  <div class="rights-gate">
                    <span
                      >Frame archived · rights review {evidence.rightsStatus ===
                      "pending-review"
                        ? "pending"
                        : "requires link-only use"}</span
                    ><a
                      href={evidence.deepLink}
                      target="_blank"
                      rel="noopener noreferrer">Open timestamped source ↗</a
                    >
                  </div>
                {/if}
                <p class="fine-print">
                  Captured {evidence.capturedAt} · {evidence.cropDimensions
                    .width}×{evidence.cropDimensions.height} JPEG · SHA-256 {evidence.cropSha256.slice(
                    0,
                    12,
                  )}…
                </p>
              </section>
            {/if}

            <section class="block sources">
              <h4>Specification sources</h4>
              <ul>
                {#each film.specificationSourceIds as sourceId}
                  {@const source = sourceById.get(sourceId)}
                  {#if source}<li>
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer">{source.title} ↗</a
                      ><span
                        >{source.official
                          ? "first-party"
                          : "research source"}</span
                      >
                    </li>{/if}
                {/each}
              </ul>
            </section>
          </details>
        </article>
      {/each}
    </div>
  {/if}
</div>

<style>
  .supporting-details {
    border-top: 1px solid var(--border-medium);
    margin-top: 1rem;
  }
  .supporting-details > summary {
    font-size: 0.82rem;
    font-weight: 600;
    padding: 0.75rem 0;
    color: var(--text-primary);
  }

  .analysis-container {
    height: 100%;
    min-block-size: 0;
    display: flex;
    flex-direction: column;
  }
  .analysis-header {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    border-bottom: 1px solid var(--border-subtle);
    padding-bottom: 0.65rem;
    margin-bottom: 0.75rem;
    flex-shrink: 0;
  }
  .header-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    background: var(--bg-elevated);
    border-radius: 8px;
    color: var(--accent-primary);
    flex-shrink: 0;
  }
  .header-text h2 {
    font-size: 0.96rem;
    font-weight: 600;
    color: var(--text-primary);
    margin: 0 0 0.1rem;
  }
  .header-badge {
    font-size: 0.72rem;
    color: var(--accent-primary);
    background: color-mix(in srgb, var(--accent-primary) 15%, transparent);
    padding: 0.125rem 0.5rem;
    border-radius: 9999px;
  }
  .badge,
  dt,
  .fine-print {
    font-family: "JetBrains Mono", monospace;
  }

  /* Comparison summary strip */
  .comparison-summary {
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: 8px;
    padding: 0.6rem 0.75rem;
    margin-bottom: 0.85rem;
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }
  .summary-title {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.65rem;
    text-transform: uppercase;
    letter-spacing: 0.07em;
    color: var(--text-muted);
    font-weight: 600;
  }
  .summary-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }
  .summary-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    background: var(--bg-elevated);
    border: 1px solid var(--border-subtle);
    border-radius: 6px;
    padding: 0.2rem 0.45rem;
    font-size: 0.7rem;
  }
  .chip-color-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
  }
  .chip-name {
    color: var(--text-secondary);
    font-size: 0.65rem;
  }
  .chip-val {
    font-family: "JetBrains Mono", monospace;
    font-weight: 600;
    font-size: 0.7rem;
  }
  .chip-val.positive {
    color: var(--accent-warning);
  }
  .chip-val.negative {
    color: var(--accent-secondary);
  }
  .chip-val.muted {
    color: var(--text-muted);
    font-weight: normal;
    font-size: 0.65rem;
  }

  .records {
    flex: 1 1 0;
    min-block-size: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-gutter: stable;
    display: grid;
    align-content: start;
    gap: 1.1rem;
    padding-right: 0.3rem;
  }
  .record {
    border: 1px solid var(--border-subtle);
    border-left: 3px solid var(--film-color);
    border-radius: 10px;
    background: var(--bg-secondary);
    padding: 1.1rem;
    min-width: 0;
  }
  .record-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.65rem;
  }
  .record-header-left {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    min-width: 0;
  }
  .record-thumb {
    width: 38px;
    height: 38px;
    object-fit: contain;
    border-radius: 6px;
    background: var(--bg-card);
    padding: 2px;
    border: 1px solid var(--border-subtle);
    flex-shrink: 0;
  }
  .record-header h3 {
    font-size: 1.05rem;
    line-height: 1.25;
    margin: 0;
    font-weight: 600;
  }
  .index {
    font-family: "JetBrains Mono", monospace;
    font-size: 0.72rem;
    font-weight: 600;
    color: var(--film-color);
  }
  .badge {
    font-size: 0.7rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    border: 1px solid currentColor;
    border-radius: 4px;
    padding: 0.2rem 0.45rem;
    color: var(--text-muted);
    flex-shrink: 0;
  }
  .badge-estimated,
  .badge-conflicting {
    color: var(--accent-warning);
  }
  .badge-verified,
  .badge-reported {
    color: var(--accent-success);
  }
  .measurement-source {
    font-size: 0.8rem;
  }
  .description {
    color: var(--text-primary);
    line-height: 1.62;
    font-size: 0.9rem;
    margin: 0.75rem 0 0.65rem;
  }
  .quick-spec-strip {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    margin-bottom: 0.85rem;
  }
  .quick-spec-pill {
    font-family: "JetBrains Mono", monospace;
    font-size: 0.75rem;
    color: var(--text-secondary);
    background: var(--bg-elevated);
    border: 1px solid var(--border-subtle);
    border-radius: 5px;
    padding: 0.2rem 0.5rem;
  }

  /* Assumption Profile Card */
  .assumption-card {
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: 8px;
    padding: 0.9rem 0.95rem;
    margin: 0.85rem 0;
    border-left: 3px solid var(--film-color);
  }
  .assumption-card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .assumption-card-title {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.74rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--text-secondary);
    font-weight: 600;
  }
  .assumption-basis-badge {
    font-size: 0.72rem;
    font-family: "JetBrains Mono", monospace;
    padding: 0.16rem 0.5rem;
    border-radius: 4px;
    letter-spacing: 0.02em;
  }
  .assumption-basis-badge.parvec-visual-transcription {
    background: rgba(245, 158, 11, 0.14);
    color: var(--accent-warning);
    border: 1px solid rgba(245, 158, 11, 0.28);
  }
  .assumption-basis-badge.datasheet-qualitative-estimate {
    background: rgba(6, 182, 212, 0.12);
    color: var(--accent-secondary);
    border: 1px solid rgba(6, 182, 212, 0.25);
  }
  .assumption-basis-badge.base-stock-analogy-estimate {
    background: rgba(139, 92, 246, 0.12);
    color: #a78bfa;
    border: 1px solid rgba(139, 92, 246, 0.28);
  }
  .assumption-basis-badge.editorial-qualitative-estimate {
    background: rgba(148, 163, 184, 0.14);
    color: var(--text-secondary);
    border: 1px solid var(--border-medium);
  }
  .assumption-notes-text {
    font-size: 0.84rem;
    color: var(--text-primary);
    opacity: 0.92;
    line-height: 1.55;
    margin: 0.55rem 0 0.75rem;
  }
  .assumption-details {
    margin-top: 0.75rem;
  }
  .assumption-details > summary {
    font-size: 0.78rem;
    font-weight: 600;
    color: var(--accent-primary);
  }
  .assumption-breakdown {
    margin-top: 0.55rem;
    padding-top: 0.55rem;
    border-top: 1px solid var(--border-subtle);
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
  }
  .assumption-block {
    background: var(--bg-secondary);
    border: 1px solid var(--border-subtle);
    border-radius: 6px;
    padding: 0.55rem 0.7rem;
  }
  .assumption-sublabel {
    display: block;
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--text-secondary);
    font-weight: 600;
    margin-bottom: 0.35rem;
  }
  .assumption-block ul {
    margin: 0;
    padding-left: 1.1rem;
    font-size: 0.81rem;
    color: var(--text-secondary);
    line-height: 1.55;
  }
  .assumption-block li + li {
    margin-top: 0.35rem;
  }
  .assumption-source-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    font-size: 0.78rem;
    color: var(--text-secondary);
  }
  .assumption-source-row a {
    color: var(--accent-primary);
    text-decoration: none;
  }
  .assumption-source-row a:hover {
    text-decoration: underline;
  }
  .datasheet-scope-caveat {
    font-size: 0.8rem;
    color: var(--accent-warning);
    margin: 0.3rem 0 0.45rem;
    line-height: 1.45;
  }
  .supplemental-docs-list {
    margin-top: 0.75rem;
    padding-top: 0.65rem;
    border-top: 1px solid var(--border-subtle);
  }
  .supplemental-doc-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
    flex-wrap: wrap;
    font-size: 0.8rem;
    color: var(--text-secondary);
    margin-top: 0.35rem;
  }
  .supplemental-doc-links {
    display: flex;
    gap: 0.75rem;
  }
  .supplemental-doc-links a {
    color: var(--accent-primary);
    text-decoration: none;
  }
  .supplemental-doc-links a:hover {
    text-decoration: underline;
  }
  .hue-mini-grid {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    gap: 0.4rem;
  }
  .hue-mini-cell {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.2rem;
    background: var(--bg-elevated);
    border: 1px solid var(--border-subtle);
    border-radius: 6px;
    padding: 0.4rem 0.25rem;
  }
  .hue-mini-cell .hue-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
  }
  .hue-mini-cell .hue-label {
    font-size: 0.72rem;
    font-weight: 600;
    color: var(--text-secondary);
  }
  .hue-mini-cell .hue-value {
    font-size: 0.78rem;
    font-weight: 600;
    font-family: "JetBrains Mono", monospace;
    color: var(--text-primary);
  }

  /* Reported Delta Card */
  .delta-card {
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: 8px;
    padding: 0.9rem 0.95rem;
    margin: 0.85rem 0;
    border-left: 3px solid var(--film-color);
  }
  .delta-card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }
  .delta-card-title {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.74rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--text-secondary);
    font-weight: 600;
  }
  .delta-value-badge {
    font-family: "JetBrains Mono", monospace;
    font-size: 0.82rem;
    font-weight: 700;
    padding: 0.15rem 0.45rem;
    border-radius: 5px;
    background: var(--bg-elevated);
    border: 1px solid var(--border-subtle);
    color: var(--film-color);
  }
  .delta-value-badge.positive {
    color: var(--accent-warning);
    background: rgba(245, 158, 11, 0.1);
    border-color: rgba(245, 158, 11, 0.3);
  }
  .delta-value-badge.negative {
    color: var(--accent-secondary);
    background: rgba(6, 182, 212, 0.1);
    border-color: rgba(6, 182, 212, 0.3);
  }

  .delta-meter {
    margin: 0.55rem 0 0.35rem;
  }
  .delta-meter-track {
    position: relative;
    height: 7px;
    background: var(--bg-elevated);
    border-radius: 4px;
    overflow: hidden;
    border: 1px solid var(--border-subtle);
  }
  .delta-meter-center {
    position: absolute;
    left: 50%;
    top: 0;
    bottom: 0;
    width: 2px;
    background: var(--text-muted);
    opacity: 0.6;
    z-index: 2;
  }
  .delta-meter-fill {
    position: absolute;
    top: 0;
    bottom: 0;
    border-radius: 3px;
    z-index: 1;
    transition: width 0.3s ease;
  }
  .delta-meter-fill.negative {
    background: linear-gradient(90deg, #3b82f6, #06b6d4);
  }
  .delta-meter-fill.positive {
    background: linear-gradient(90deg, #f59e0b, #ef4444);
  }
  .delta-meter-fill.unresolved {
    background: linear-gradient(90deg, #8b5cf6, #ec4899);
  }
  .delta-meter-labels {
    display: flex;
    justify-content: space-between;
    font-size: 0.68rem;
    color: var(--text-secondary);
    font-family: "JetBrains Mono", monospace;
    margin-top: 0.25rem;
  }
  .center-label {
    text-align: center;
    color: var(--text-secondary);
  }

  .delta-summary-row {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    margin-top: 0.55rem;
  }
  .delta-reading {
    font-size: 0.82rem;
    color: var(--text-secondary);
    line-height: 1.5;
    margin: 0;
  }
  .delta-reading strong {
    color: var(--text-primary);
  }
  .delta-timestamp-link {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.76rem;
    color: var(--accent-primary);
    font-family: "JetBrains Mono", monospace;
    text-decoration: none;
    padding: 0.25rem 0.55rem;
    background: color-mix(in srgb, var(--accent-primary) 8%, transparent);
    border: 1px solid color-mix(in srgb, var(--accent-primary) 20%, transparent);
    border-radius: 5px;
    width: fit-content;
    transition: background 0.2s ease;
  }
  .delta-timestamp-link:hover {
    background: color-mix(in srgb, var(--accent-primary) 16%, transparent);
    text-decoration: underline;
  }
  .delta-notice-inline {
    font-size: 0.8rem;
    color: var(--text-secondary);
    font-style: italic;
    padding: 0.3rem 0;
  }
  .delta-notice-inline p {
    margin: 0;
  }

  .spec-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    border: 1px solid var(--border-subtle);
    border-radius: 6px;
    overflow: hidden;
  }
  .spec-grid div {
    padding: 0.65rem 0.75rem;
    border-bottom: 1px solid var(--border-subtle);
  }
  .spec-grid div:nth-child(odd) {
    border-right: 1px solid var(--border-subtle);
  }
  dt {
    color: var(--text-muted);
    font-size: 0.7rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  dd {
    font-size: 0.84rem;
    color: var(--text-primary);
    overflow-wrap: anywhere;
    margin-top: 0.2rem;
  }
  .block {
    border-top: 1px solid var(--border-subtle);
    margin-top: 1rem;
    padding-top: 0.85rem;
  }
  .block h4 {
    font-size: 0.76rem;
    text-transform: uppercase;
    letter-spacing: 0.07em;
    margin-bottom: 0.5rem;
  }
  .block p,
  .block li {
    color: var(--text-secondary);
    font-size: 0.82rem;
    line-height: 1.55;
  }
  .metric {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    margin: 0.75rem 0;
    padding: 0.75rem;
    background: var(--bg-card);
    border-left: 2px solid var(--film-color);
  }
  .approximate-metric {
    border-left-style: dashed;
  }
  .metric strong {
    color: var(--film-color);
    font-family: "JetBrains Mono", monospace;
    font-size: 1.05rem;
    overflow-wrap: anywhere;
  }
  .metric span {
    color: var(--text-secondary);
    font-size: 0.76rem;
  }
  .withheld {
    border: 1px dashed var(--border-medium);
    padding: 0.75rem;
    color: var(--text-secondary);
    font-size: 0.8rem;
    line-height: 1.5;
  }
  .observations div {
    margin-top: 0.65rem;
  }
  details {
    margin-top: 0.8rem;
  }
  summary {
    cursor: pointer;
    color: var(--accent-primary);
    font-size: 0.8rem;
  }
  details p,
  details ul {
    margin-top: 0.5rem;
  }
  details ul {
    padding-left: 1rem;
  }
  .evidence-heading span {
    font-family: "JetBrains Mono", monospace;
    color: var(--film-color);
    font-size: 0.8rem;
  }
  .evidence img {
    width: 100%;
    height: auto;
    margin-top: 0.5rem;
  }
  .rights-gate {
    background: repeating-linear-gradient(
      -45deg,
      transparent 0 8px,
      var(--border-subtle) 8px 9px
    );
    border: 1px dashed var(--border-medium);
    padding: 0.8rem;
    display: grid;
    gap: 0.45rem;
    font-size: 0.8rem;
    line-height: 1.5;
  }
  a {
    color: var(--accent-primary);
  }
  .spec-section-header {
    margin-top: 0.9rem;
    margin-bottom: 0.5rem;
  }
  .spec-section-header h4 {
    font-size: 0.74rem;
    text-transform: uppercase;
    letter-spacing: 0.07em;
    color: var(--text-secondary);
  }
  .tag-list {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin: 0.4rem 0;
  }
  .app-tag {
    font-size: 0.76rem;
    padding: 0.25rem 0.55rem;
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: 5px;
    color: var(--text-primary);
  }
  .fine-print {
    color: var(--text-secondary) !important;
    font-size: 0.74rem !important;
    line-height: 1.45 !important;
    overflow-wrap: anywhere;
    margin-top: 0.5rem;
  }
  .sources ul {
    list-style: none;
    display: grid;
    gap: 0.55rem;
  }
  .sources li {
    display: flex;
    flex-direction: column;
  }
  .sources li span {
    color: var(--text-muted);
    font-family: "JetBrains Mono", monospace;
    font-size: 0.74rem;
  }
  .empty-state {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    color: var(--text-muted);
    padding: 2rem;
  }
  .empty-icon {
    margin-bottom: 1rem;
    opacity: 0.5;
  }
  .empty-state p {
    max-width: 220px;
    font-size: 0.875rem;
    line-height: 1.5;
  }

  /* Datasheet Card */
  .datasheet-card {
    background: var(--bg-card);
    border: 1px solid color-mix(in srgb, var(--accent-primary) 22%, transparent);
    border-radius: 8px;
    padding: 0.9rem 0.95rem;
    margin: 0.85rem 0;
  }
  .datasheet-card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }
  .datasheet-card-title {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.74rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--accent-primary);
    font-weight: 600;
  }
  .datasheet-code-badge {
    font-family: "JetBrains Mono", monospace;
    font-size: 0.7rem;
    font-weight: 600;
    padding: 0.14rem 0.45rem;
    border-radius: 4px;
    background: color-mix(in srgb, var(--accent-primary) 15%, transparent);
    color: var(--accent-primary);
    border: 1px solid color-mix(in srgb, var(--accent-primary) 30%, transparent);
  }
  .datasheet-title-text {
    font-size: 0.86rem;
    font-weight: 600;
    color: var(--text-primary);
    margin: 0.45rem 0 0.25rem;
    line-height: 1.4;
  }
  .datasheet-notes-text {
    font-size: 0.81rem;
    color: var(--text-secondary);
    line-height: 1.5;
    margin: 0.25rem 0 0.65rem;
  }
  .datasheet-action-row {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    margin-top: 0.55rem;
    flex-wrap: wrap;
  }
  .datasheet-action-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.76rem;
    font-weight: 500;
    padding: 0.35rem 0.65rem;
    border-radius: 5px;
    text-decoration: none;
    transition: all 0.15s ease;
  }
  .datasheet-action-btn.primary {
    background: color-mix(in srgb, var(--accent-primary) 18%, transparent);
    color: var(--accent-primary);
    border: 1px solid color-mix(in srgb, var(--accent-primary) 35%, transparent);
  }
  .datasheet-action-btn.primary:hover {
    background: color-mix(in srgb, var(--accent-primary) 30%, transparent);
    color: #ffffff;
    border-color: color-mix(in srgb, var(--accent-primary) 60%, transparent);
  }
  .datasheet-action-btn.secondary {
    background: var(--bg-elevated);
    color: var(--text-secondary);
    border: 1px solid var(--border-subtle);
  }
  .datasheet-action-btn.secondary:hover {
    background: var(--bg-card);
    color: var(--text-primary);
    border-color: var(--border-medium);
  }
</style>
