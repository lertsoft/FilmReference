<script lang="ts">
  import type { FilmStock } from "$lib/data/filmStocks";
  import { filmStocks, formatMeasurement } from "$lib/data/filmStocks";
  import { sourceById } from "$lib/data/sources";
  import { t } from "$lib/i18n";

  interface Props {
    selectedFilms: FilmStock[];
    showReference: boolean;
  }

  let { selectedFilms, showReference }: Props = $props();

  const slotColors = [
    "var(--comparison-1)",
    "var(--comparison-2)",
    "var(--comparison-3)",
  ];

  const benchmarkFilms = filmStocks
    .filter((f) => f.rendition?.overallSaturationDelta)
    .map((f) => {
      const m = f.rendition!.overallSaturationDelta!;
      return {
        id: f.id,
        name: f.name,
        delta: m.value,
        unit: m.unit,
        note:
          m.unit === "percent-difference-magnitude"
            ? "Sign unresolved in narration"
            : f.verificationStatus === "conflicting"
              ? "Spoken increase; ranking chart uses unsigned MAD"
              : "Reported decrease",
      };
    })
    .sort((a, b) => b.delta - a.delta);

  let showBenchmarks = $state(false);

  function getBarWidth(value: number): number {
    return Math.min(48, Math.abs(value) * 1.9);
  }
</script>

<div class="delta-chart-container">
  <header class="chart-header">
    <div class="header-titles">
      <h4>{$t.reportedDeltaTitle}</h4>
      <p class="subtitle">{$t.digitalTargetBaseline}</p>
    </div>
    <button
      type="button"
      class="benchmark-toggle"
      class:active={showBenchmarks}
      onclick={() => (showBenchmarks = !showBenchmarks)}
      aria-expanded={showBenchmarks}
    >
      <span>{showBenchmarks ? "Hide 6 PARVEC benchmarks" : "Show all 6 PARVEC benchmarks"}</span>
    </button>
  </header>

  <div class="scale-bar" aria-hidden="true">
    <span class="scale-tick left">-25% desaturated</span>
    <span class="scale-tick center">0% baseline</span>
    <span class="scale-tick right">+15% saturated</span>
  </div>

  <div class="bars-list">
    {#if showReference}
      <div class="film-row reference-row">
        <div class="film-meta">
          <span class="reference-badge">0.0%</span>
          <span class="film-title">Digital Target</span>
        </div>
        <div class="bar-track">
          <div class="center-zero"></div>
          <div class="reference-point" title="Control capture under high-CRI light"></div>
        </div>
        <div class="metric-col">
          <span class="metric-val zero tabular-nums">0.0%</span>
          <span class="metric-sub">Baseline</span>
        </div>
      </div>
    {/if}

    {#each selectedFilms as film, i}
      {@const metric = film.rendition?.overallSaturationDelta}
      <div class="film-row">
        <div class="film-meta">
          <span class="film-indicator-dot" style="background: {slotColors[i]}"></span>
          <div class="name-block">
            <span class="film-title">{film.name}</span>
            <span class="film-sub">{film.speed.label} · {film.process}</span>
          </div>
        </div>

        <div class="bar-track">
          <div class="center-zero"></div>
          {#if metric}
            {#if metric.unit === "percent-delta"}
              {#if metric.value < 0}
                <div
                  class="bar negative"
                  style="width: {getBarWidth(metric.value)}%; background: {slotColors[i]}"
                >
                  <span class="bar-inner-label tabular-nums">{metric.value}%</span>
                </div>
              {:else}
                <div
                  class="bar positive"
                  style="width: {getBarWidth(metric.value)}%; background: {slotColors[i]}"
                >
                  <span class="bar-inner-label tabular-nums">+{metric.value}%</span>
                </div>
              {/if}
            {:else}
              <div class="unresolved-indicator">
                <span class="unresolved-span tabular-nums">
                  ±{metric.value}% (sign unresolved)
                </span>
              </div>
            {/if}
          {:else}
            <div class="no-data-track">
              <span>{film.verificationStatus === "spec-only" ? "Spec-only (no color study)" : "No published aggregate in Part 1"}</span>
            </div>
          {/if}
        </div>

        <div class="metric-col">
          {#if metric}
            <span class="metric-val tabular-nums" style="color: {slotColors[i]}">
              {formatMeasurement(metric)}
            </span>
            {#if typeof metric.timestampSeconds === "number"}
              <a
                class="source-link"
                href={`${sourceById.get(metric.sourceId)?.url}&t=${metric.timestampSeconds}s`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {Math.floor(metric.timestampSeconds / 60)}:{String(metric.timestampSeconds % 60).padStart(2, "0")} ↗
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
        <p>Select up to three film stocks on the left to compare reported saturation changes.</p>
      </div>
    {/each}
  </div>

  {#if showBenchmarks}
    <div class="benchmarks-drawer">
      <h5>All 6 Author-Reported Benchmarks (PARVEC Part 1, 28:52–29:33)</h5>
      <div class="benchmarks-grid">
        {#each benchmarkFilms as bench}
          <div class="benchmark-item">
            <div class="bench-header">
              <strong>{bench.name}</strong>
              <span
                class="bench-delta tabular-nums"
                class:negative={bench.delta < 0}
                class:positive={bench.delta > 0 && bench.unit === "percent-delta"}
                class:unresolved={bench.unit === "percent-difference-magnitude"}
              >
                {bench.unit === "percent-difference-magnitude"
                  ? `±${bench.delta}%`
                  : bench.delta > 0
                    ? `+${bench.delta}%`
                    : `${bench.delta}%`}
              </span>
            </div>
            <p class="bench-note">{bench.note}</p>
          </div>
        {/each}
      </div>
    </div>
  {/if}

  <details class="delta-disclosure">
    <summary>Formula &amp; measurement notes</summary>
    <p>
      Relative saturation change is <code>100 * (S_film / S_ref - 1)</code>. Negative values (e.g., Portra 400 at -18%) indicate lower saturation than the digital control target. ColorPlus and Lomography 400 are marked sign-unresolved because narration and graphic polarity were ambiguous.
    </p>
  </details>
</div>

<style>
  .delta-chart-container {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
    padding: 0.15rem 0;
  }

  .chart-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.5rem 1rem;
    padding-bottom: 0.5rem;
    border-bottom: 1px solid var(--border-subtle);
  }

  .header-titles h4 {
    font-size: 0.9rem;
    font-weight: 600;
    color: var(--text-primary);
    margin: 0;
  }

  .subtitle {
    font-size: 0.74rem;
    color: var(--text-muted);
    margin: 0.1rem 0 0;
  }

  .benchmark-toggle {
    font-size: 0.74rem;
    font-weight: 500;
    color: var(--text-secondary);
    background: var(--bg-secondary);
    border: 1px solid var(--border-medium);
    border-radius: var(--radius-sm);
    padding: 0.34rem 0.65rem;
    transition: background-color var(--transition-fast), border-color var(--transition-fast), color var(--transition-fast);
  }

  .benchmark-toggle:hover,
  .benchmark-toggle.active {
    background: var(--accent-primary-tint);
    border-color: var(--accent-primary-border);
    color: var(--accent-primary);
  }

  .scale-bar {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    padding: 0.25rem 0.75rem;
    font-size: 0.68rem;
    font-family: var(--font-mono);
    color: var(--text-muted);
    background: var(--bg-secondary);
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-subtle);
  }

  .scale-tick.left {
    text-align: left;
    color: var(--accent-secondary);
  }

  .scale-tick.center {
    text-align: center;
    color: var(--text-primary);
    font-weight: 600;
  }

  .scale-tick.right {
    text-align: right;
    color: var(--accent-primary);
  }

  .bars-list {
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
  }

  .film-row {
    display: grid;
    grid-template-columns: 165px minmax(0, 1fr) 88px;
    align-items: center;
    gap: 0.85rem;
    padding: 0.65rem 0.8rem;
    background: var(--bg-secondary);
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
  }

  .reference-row {
    background: transparent;
    border-style: dashed;
  }

  .film-meta {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    min-width: 0;
  }

  .film-indicator-dot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .name-block {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .film-title {
    font-size: 0.81rem;
    font-weight: 600;
    color: var(--text-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .film-sub {
    font-size: 0.67rem;
    color: var(--text-muted);
    font-family: var(--font-mono);
  }

  .reference-badge {
    font-size: 0.65rem;
    font-family: var(--font-mono);
    background: var(--bg-elevated);
    color: var(--text-secondary);
    padding: 0.12rem 0.36rem;
    border-radius: 4px;
  }

  .bar-track {
    position: relative;
    height: 28px;
    background: var(--bg-scope);
    border-radius: var(--radius-sm);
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
    width: 1.5px;
    background: var(--border-strong);
    z-index: 2;
  }

  .reference-point {
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: var(--chart-reference);
    z-index: 3;
  }

  .bar {
    position: absolute;
    top: 4px;
    bottom: 4px;
    border-radius: 4px;
    display: flex;
    align-items: center;
    padding: 0 0.4rem;
    z-index: 1;
    transition: width var(--transition-base);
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
    font-family: var(--font-mono);
    font-size: 0.66rem;
    font-weight: 700;
    color: #ffffff;
  }

  .unresolved-indicator {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    z-index: 2;
  }

  .unresolved-span {
    display: inline-block;
    padding: 0.14rem 0.45rem;
    background: var(--accent-primary-tint);
    border: 1px dashed var(--accent-primary);
    border-radius: 4px;
    color: var(--accent-primary);
    font-size: 0.65rem;
    font-family: var(--font-mono);
    white-space: nowrap;
  }

  .no-data-track {
    width: 100%;
    text-align: center;
    color: var(--text-muted);
    font-size: 0.69rem;
  }

  .metric-col {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    text-align: right;
  }

  .metric-val {
    font-family: var(--font-mono);
    font-size: 0.84rem;
    font-weight: 700;
  }

  .metric-val.zero,
  .metric-val.muted {
    color: var(--text-muted);
  }

  .metric-sub {
    font-size: 0.65rem;
    color: var(--text-muted);
  }

  .source-link {
    font-family: var(--font-mono);
    font-size: 0.66rem;
    color: var(--accent-primary);
  }

  .source-link:hover {
    text-decoration: underline;
  }

  .benchmarks-drawer {
    padding: 0.85rem;
    background: var(--bg-secondary);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
  }

  .benchmarks-drawer h5 {
    font-size: 0.78rem;
    margin: 0 0 0.55rem;
    color: var(--text-primary);
  }

  .benchmarks-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
    gap: 0.45rem;
  }

  .benchmark-item {
    padding: 0.55rem 0.65rem;
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
  }

  .bench-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.75rem;
  }

  .bench-delta {
    font-family: var(--font-mono);
    font-weight: 700;
  }

  .bench-delta.negative {
    color: var(--accent-secondary);
  }

  .bench-delta.positive,
  .bench-delta.unresolved {
    color: var(--accent-primary);
  }

  .bench-note {
    font-size: 0.66rem;
    color: var(--text-muted);
    margin: 0.2rem 0 0;
  }

  .delta-disclosure {
    border-top: 1px solid var(--border-subtle);
    padding-top: 0.4rem;
    font-size: 0.74rem;
    color: var(--text-muted);
  }

  .delta-disclosure summary {
    cursor: pointer;
    font-weight: 500;
    color: var(--text-secondary);
  }

  .delta-disclosure p {
    margin-top: 0.35rem;
    line-height: 1.5;
  }

  .delta-disclosure code {
    font-size: 0.72rem;
    background: var(--bg-secondary);
    padding: 0.1rem 0.3rem;
    border-radius: 4px;
    color: var(--text-primary);
  }

  .empty-state {
    padding: 2rem 1rem;
    text-align: center;
    color: var(--text-muted);
    font-size: 0.82rem;
  }

  @media (max-width: 720px) {
    .film-row {
      grid-template-columns: 1fr;
      gap: 0.45rem;
    }

    .metric-col {
      flex-direction: row;
      justify-content: space-between;
      align-items: center;
      text-align: left;
    }
  }
</style>
