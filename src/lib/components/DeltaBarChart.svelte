<script lang="ts">
  import type { FilmStock } from "$lib/data/filmStocks";
  import { formatMeasurement } from "$lib/data/filmStocks";
  import { sourceById } from "$lib/data/sources";
  import { t } from "$lib/i18n";

  interface Props {
    selectedFilms: FilmStock[];
    showReference: boolean;
  }

  let { selectedFilms, showReference }: Props = $props();

  const colors = ["#ef4444", "#f59e0b", "#8b5cf6"];

  // Reference benchmarks reported in PARVEC Part 1
  const benchmarkFilms = [
    { id: "kodak_ultramax_400", name: "UltraMax 400", delta: 7.15, unit: "percent-delta" as const, note: "Spoken increase; ranking chart uses unsigned numbers" },
    { id: "kodak_colorplus_200", name: "ColorPlus 200", delta: 8, unit: "percent-difference-magnitude" as const, note: "Sign unresolved in narration" },
    { id: "lomography_color_400", name: "Lomography 400", delta: 8.2, unit: "percent-difference-magnitude" as const, note: "Sign unresolved in narration" },
    { id: "harman_phoenix_200", name: "Phoenix 200 (1st Gen)", delta: -16, unit: "percent-delta" as const, note: "Reported decrease" },
    { id: "kodak_portra_400", name: "Portra 400", delta: -18, unit: "percent-delta" as const, note: "Reported decrease" },
    { id: "lomochrome_color_92", name: "Color ’92", delta: -21, unit: "percent-delta" as const, note: "Reported decrease" },
  ];

  let showBenchmarks = $state(false);

  function getBarWidth(value: number): number {
    // Range is roughly -25% to +15%
    return Math.min(100, Math.abs(value) * 3.5);
  }
</script>

<div class="delta-chart-container">
  <header class="chart-header">
    <div class="header-titles">
      <h4>{$t.reportedDeltaTitle}</h4>
      <p class="subtitle">{$t.digitalTargetBaseline}</p>
    </div>
    <button
      class="benchmark-toggle"
      onclick={() => (showBenchmarks = !showBenchmarks)}
      aria-expanded={showBenchmarks}
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M3 3v18h18" />
        <path d="M18 9l-5 5-4-4-4 4" />
      </svg>
      <span>{showBenchmarks ? "Hide all 6 benchmarks" : "Show all 6 benchmarks"}</span>
    </button>
  </header>

  <!-- Visual Scale Indicator -->
  <div class="scale-bar" aria-hidden="true">
    <div class="scale-label left">-25% desaturated</div>
    <div class="scale-center-line">
      <span class="center-marker">0% (Digital Target)</span>
    </div>
    <div class="scale-label right">+15% saturated</div>
  </div>

  <div class="bars-list">
    <!-- Reference Baseline Row if enabled -->
    {#if showReference}
      <div class="film-row reference-row">
        <div class="film-meta">
          <span class="film-badge reference-badge">Baseline</span>
          <span class="film-title">{$t.digitalTargetBaseline}</span>
        </div>
        <div class="bar-track">
          <div class="center-zero"></div>
          <div class="reference-point" title="Control capture under high-CRI light"></div>
        </div>
        <div class="metric-col">
          <span class="metric-val zero">0.0%</span>
          <span class="metric-sub">Normalized</span>
        </div>
      </div>
    {/if}

    <!-- Selected Films Rows -->
    {#each selectedFilms as film, i}
      {@const metric = film.rendition?.overallSaturationDelta}
      <div class="film-row" style="--film-accent: {colors[i]}">
        <div class="film-meta">
          <span class="film-indicator-dot" style="background: {colors[i]}"></span>
          <div class="name-block">
            <span class="film-title">{film.name}</span>
            <span class="film-sub">{film.speed.label} · {film.manufacturer}</span>
          </div>
        </div>

        <div class="bar-track">
          <div class="center-zero"></div>

          {#if metric}
            {#if metric.unit === "percent-delta"}
              {#if metric.value < 0}
                <!-- Negative Delta Bar: extends left from center -->
                <div
                  class="bar negative"
                  style="width: {getBarWidth(metric.value)}%; background: {colors[i]}"
                >
                  <span class="bar-inner-label">{metric.value}%</span>
                </div>
              {:else}
                <!-- Positive Delta Bar: extends right from center -->
                <div
                  class="bar positive"
                  style="width: {getBarWidth(metric.value)}%; background: {colors[i]}"
                >
                  <span class="bar-inner-label">+{metric.value}%</span>
                </div>
              {/if}
            {:else}
              <!-- Unresolved Magnitude: symmetric indicator -->
              <div class="unresolved-indicator">
                <span class="unresolved-span" style="width: {getBarWidth(metric.value) * 1.5}%">
                  ↔ ±{metric.value}% (sign unresolved)
                </span>
              </div>
            {/if}
          {:else}
            <!-- No aggregate published -->
            <div class="no-data-track">
              <span>{film.verificationStatus === "spec-only" ? "Spec-only (no study)" : "No published aggregate in Part 1"}</span>
            </div>
          {/if}
        </div>

        <div class="metric-col">
          {#if metric}
            <span class="metric-val" style="color: {colors[i]}">
              {formatMeasurement(metric)}
            </span>
            {#if metric.timestampSeconds}
              <a
                class="source-link"
                href={`${sourceById.get(metric.sourceId)?.url}&t=${metric.timestampSeconds}s`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Source {Math.floor(metric.timestampSeconds / 60)}:{String(metric.timestampSeconds % 60).padStart(2, "0")} ↗
              </a>
            {/if}
          {:else}
            <span class="metric-val muted">—</span>
            <span class="metric-sub">Withheld</span>
          {/if}
        </div>
      </div>
    {:else}
      <div class="empty-state">
        <p>Select up to 3 films on the left to compare saturation against the reference.</p>
      </div>
    {/each}
  </div>

  <!-- Optional All 6 Benchmarks Table -->
  {#if showBenchmarks}
    <div class="benchmarks-drawer">
      <h5>All 6 Author-Reported Benchmarks (PARVEC Part 1)</h5>
      <p class="benchmarks-caption">
        These are the only overall figures reported in the video (28:52–29:33). The other 8 films in the test only had visual vectorscopes published.
      </p>
      <div class="benchmarks-grid">
        {#each benchmarkFilms as bench}
          <div class="benchmark-item">
            <div class="bench-header">
              <strong>{bench.name}</strong>
              <span class="bench-delta" class:negative={bench.delta < 0} class:positive={bench.delta > 0 && bench.unit === "percent-delta"} class:unresolved={bench.unit === "percent-difference-magnitude"}>
                {bench.unit === "percent-difference-magnitude" ? `±${bench.delta}%` : (bench.delta > 0 ? `+${bench.delta}%` : `${bench.delta}%`)}
              </span>
            </div>
            <p class="bench-note">{bench.note}</p>
          </div>
        {/each}
      </div>
    </div>
  {/if}

  <footer class="chart-footer">
    <div class="scientific-note">
      <strong>Scientific Integrity Note:</strong> Relative saturation change is defined as <code>100 * (S_film / S_ref - 1)</code>. Films reporting negative deltas (like Portra 400 at -18%) rendered less saturated than the digital baseline. Unsigned values (ColorPlus and Lomography 400) reflect narration differences whose algebraic sign is ambiguous in the ranking graphic.
    </div>
  </footer>
</div>

<style>
  .delta-chart-container {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 1rem;
    padding: 0.5rem 0;
  }

  .chart-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 1rem;
    padding-bottom: 0.75rem;
    border-bottom: 1px solid var(--border-subtle);
  }

  .header-titles h4 {
    font-size: 0.95rem;
    font-weight: 600;
    color: var(--text-primary);
    margin: 0 0 0.2rem;
  }

  .subtitle {
    font-size: 0.75rem;
    color: var(--text-secondary);
    margin: 0;
  }

  .benchmark-toggle {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.72rem;
    color: var(--accent-primary);
    background: rgba(139, 92, 246, 0.1);
    border: 1px solid rgba(139, 92, 246, 0.2);
    border-radius: 6px;
    padding: 0.35rem 0.65rem;
    cursor: pointer;
    transition: all 0.2s ease;
    white-space: nowrap;
  }

  .benchmark-toggle:hover {
    background: rgba(139, 92, 246, 0.2);
  }

  /* Scale indicator bar */
  .scale-bar {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    padding: 0.25rem 1rem;
    font-size: 0.68rem;
    font-family: 'JetBrains Mono', monospace;
    color: var(--text-muted);
    background: var(--bg-card);
    border-radius: 6px;
    border: 1px solid var(--border-subtle);
  }

  .scale-label.left {
    text-align: left;
    color: #38bdf8;
  }

  .scale-label.right {
    text-align: right;
    color: #f59e0b;
  }

  .scale-center-line {
    text-align: center;
    color: var(--text-primary);
    font-weight: 600;
  }

  /* Bars List */
  .bars-list {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    margin-top: 0.25rem;
  }

  .film-row {
    display: grid;
    grid-template-columns: 180px 1fr 110px;
    align-items: center;
    gap: 1rem;
    padding: 0.85rem 1rem;
    background: var(--bg-card);
    border-radius: 8px;
    border: 1px solid var(--border-subtle);
    transition: background-color 0.2s ease, border-color 0.2s ease;
  }

  .film-row:hover {
    background: var(--bg-card-hover);
    border-color: var(--border-medium);
  }

  .film-meta {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    min-width: 0;
  }

  .film-indicator-dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .name-block {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .film-title {
    font-size: 0.82rem;
    font-weight: 600;
    color: var(--text-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .film-sub {
    font-size: 0.68rem;
    color: var(--text-muted);
    font-family: 'JetBrains Mono', monospace;
  }

  /* Bar track & center line */
  .bar-track {
    position: relative;
    height: 32px;
    background: rgba(0, 0, 0, 0.25);
    border-radius: 6px;
    display: flex;
    align-items: center;
    overflow: hidden;
    border: 1px solid var(--border-subtle);
  }

  .center-zero {
    position: absolute;
    left: 50%;
    top: 0;
    bottom: 0;
    width: 2px;
    background: rgba(255, 255, 255, 0.2);
    z-index: 2;
  }

  .reference-point {
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: #6b7280;
    border: 2px solid #9ca3af;
    z-index: 3;
  }

  .reference-row {
    background: transparent;
    border-style: dashed;
  }

  .reference-badge {
    font-size: 0.62rem;
    font-family: 'JetBrains Mono', monospace;
    background: rgba(107, 114, 128, 0.2);
    color: #9ca3af;
    padding: 0.15rem 0.4rem;
    border-radius: 4px;
  }

  .bar {
    position: absolute;
    top: 4px;
    bottom: 4px;
    border-radius: 4px;
    display: flex;
    align-items: center;
    padding: 0 0.5rem;
    z-index: 1;
    transition: width 0.4s cubic-bezier(0.16, 1, 0.3, 1);
  }

  .bar.negative {
    right: 50%;
    justify-content: flex-start;
    border-top-right-radius: 0;
    border-bottom-right-radius: 0;
  }

  .bar.positive {
    left: 50%;
    justify-content: flex-end;
    border-top-left-radius: 0;
    border-bottom-left-radius: 0;
  }

  .bar-inner-label {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.68rem;
    font-weight: 700;
    color: #ffffff;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.8);
  }

  .unresolved-indicator {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    z-index: 2;
  }

  .unresolved-span {
    display: inline-block;
    padding: 0.2rem 0.5rem;
    background: rgba(245, 158, 11, 0.18);
    border: 1px dashed #f59e0b;
    border-radius: 4px;
    color: #fbbf24;
    font-size: 0.65rem;
    font-family: 'JetBrains Mono', monospace;
    text-align: center;
    white-space: nowrap;
  }

  .no-data-track {
    width: 100%;
    text-align: center;
    color: var(--text-muted);
    font-size: 0.68rem;
    font-style: italic;
  }

  /* Metric column */
  .metric-col {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    text-align: right;
  }

  .metric-val {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.88rem;
    font-weight: 700;
  }

  .metric-val.zero {
    color: #9ca3af;
  }

  .metric-val.muted {
    color: var(--text-muted);
  }

  .metric-sub {
    font-size: 0.62rem;
    color: var(--text-muted);
  }

  .source-link {
    font-size: 0.62rem;
    color: var(--accent-primary);
    text-decoration: none;
    margin-top: 0.15rem;
  }

  .source-link:hover {
    text-decoration: underline;
  }

  /* Benchmarks drawer */
  .benchmarks-drawer {
    margin-top: 0.5rem;
    padding: 1rem;
    background: var(--bg-secondary);
    border: 1px solid var(--border-subtle);
    border-radius: 8px;
  }

  .benchmarks-drawer h5 {
    font-size: 0.8rem;
    margin: 0 0 0.25rem;
    color: var(--text-primary);
  }

  .benchmarks-caption {
    font-size: 0.7rem;
    color: var(--text-secondary);
    margin: 0 0 0.75rem;
    line-height: 1.4;
  }

  .benchmarks-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 0.5rem;
  }

  .benchmark-item {
    padding: 0.6rem;
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: 6px;
  }

  .bench-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 0.75rem;
  }

  .bench-delta {
    font-family: 'JetBrains Mono', monospace;
    font-weight: 700;
  }

  .bench-delta.negative { color: #38bdf8; }
  .bench-delta.positive { color: #f59e0b; }
  .bench-delta.unresolved { color: #fbbf24; }

  .bench-note {
    font-size: 0.62rem;
    color: var(--text-muted);
    margin: 0.25rem 0 0;
  }

  .chart-footer {
    border-top: 1px solid var(--border-subtle);
    padding-top: 0.75rem;
  }

  .scientific-note {
    font-size: 0.68rem;
    line-height: 1.5;
    color: var(--text-muted);
  }

  .scientific-note code {
    font-family: 'JetBrains Mono', monospace;
    background: var(--bg-card);
    padding: 0.1rem 0.3rem;
    border-radius: 3px;
  }

  .empty-state {
    padding: 2rem;
    text-align: center;
    color: var(--text-muted);
    font-size: 0.8rem;
  }

  @media (max-width: 768px) {
    .film-row {
      grid-template-columns: 1fr;
      gap: 0.5rem;
    }
    .metric-col {
      align-items: flex-start;
      text-align: left;
    }
  }
</style>
