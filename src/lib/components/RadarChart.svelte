<script lang="ts">
  import { onMount } from "svelte";
  import type { FilmStock } from "$lib/data/filmStocks";
  import { t } from "$lib/i18n";
  import VectorscopeChart from "./VectorscopeChart.svelte";
  import { getAssumptionProfile } from "$lib/data/assumptionProfiles";

  interface Props {
    selectedFilms: FilmStock[];
    showReference: boolean;
  }

  let { selectedFilms, showReference }: Props = $props();

  type ChartView = "vectorscope" | "assumption";
  let activeView: ChartView = $state("vectorscope");

  function handleViewKey(event: KeyboardEvent) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    activeView = event.key === "Home" ? "vectorscope" : event.key === "End" ? "assumption" : activeView === "vectorscope" ? "assumption" : "vectorscope";
    document.getElementById(`tab-${activeView}`)?.focus();
  }

  let canvas: HTMLCanvasElement | null = $state(null);
  let ctx: CanvasRenderingContext2D | null = null;

  const colors = [
    { fill: "rgba(239, 68, 68, 0.15)", stroke: "#ef4444", name: "Film 1" },
    { fill: "rgba(245, 158, 11, 0.15)", stroke: "#f59e0b", name: "Film 2" },
    { fill: "rgba(139, 92, 246, 0.15)", stroke: "#8b5cf6", name: "Film 3" },
  ];

  const referenceColor = {
    fill: "rgba(107, 114, 128, 0.08)",
    stroke: "#6b7280",
  };

  // Color labels - will be updated when $t changes
  let colorLabels: string[] = [];
  $effect(() => {
    colorLabels = [$t.red, $t.yellow, $t.green, $t.cyan, $t.blue, $t.magenta];
    if (activeView === "assumption") drawChart();
  });

  const colorKeys = [
    "red",
    "yellow",
    "green",
    "cyan",
    "blue",
    "magenta",
  ] as const;

  function getFilmData(film: FilmStock): number[] | null {
    const profile = getAssumptionProfile(film.id);
    if (profile) return colorKeys.map((key) => profile.values[key]);
    const measuredProfile = film.rendition?.saturationByHue;
    if (measuredProfile)
      return colorKeys.map((key) => measuredProfile[key].value);
    const approximateProfile = film.rendition?.approximateOverlay;
    if (approximateProfile)
      return colorKeys.map((key) => approximateProfile.values[key]);
    return null;
  }

  function getComputedColor(varName: string): string {
    return typeof window !== "undefined"
      ? getComputedStyle(document.documentElement)
          .getPropertyValue(varName)
          .trim()
      : "";
  }

  function drawChart() {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;

    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.resetTransform();
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const maxRadius = Math.min(width, height) / 2 - 60;
    const levels = 5;
    const maximum = Math.max(
      2,
      ...selectedFilms.flatMap((film) => getFilmData(film) ?? []),
    );
    const angleStep = (Math.PI * 2) / 6;

    // Get theme-aware colors
    const gridColor =
      getComputedColor("--chart-grid") || "rgba(255, 255, 255, 0.06)";
    const axisColor =
      getComputedColor("--chart-axis") || "rgba(255, 255, 255, 0.08)";

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Draw grid circles
    for (let i = 1; i <= levels; i++) {
      const radius = (maxRadius / levels) * i;
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Draw axis lines and labels
    for (let i = 0; i < 6; i++) {
      const angle = angleStep * i - Math.PI / 2;
      const x = centerX + Math.cos(angle) * maxRadius;
      const y = centerY + Math.sin(angle) * maxRadius;

      // Axis lines
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(x, y);
      ctx.strokeStyle = axisColor;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Labels
      const labelRadius = maxRadius + 28;
      const labelX = centerX + Math.cos(angle) * labelRadius;
      const labelY = centerY + Math.sin(angle) * labelRadius;

      ctx.fillStyle = getColorForLabel(i);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(colorLabels[i] || "", labelX, labelY);
    }

    // Draw reference polygon if enabled
    if (showReference) {
      drawPolygon(
        colorKeys.map(() => 1),
        referenceColor.fill,
        referenceColor.stroke,
        1.5,
        true,
      );
    }

    // Draw measured profiles or explicitly labeled visual transcriptions
    selectedFilms.forEach((film, index) => {
      const data = getFilmData(film);
      if (!data) return;
      const color = colors[index];
      drawPolygon(data, color.fill, color.stroke, 2.5, false);
      drawDataPoints(data, color.stroke);
    });

    function drawPolygon(
      data: number[],
      fillColor: string,
      strokeColor: string,
      lineWidth: number,
      dashed: boolean,
    ) {
      ctx!.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = angleStep * i - Math.PI / 2;
        const radius = (data[i] / maximum) * maxRadius;
        const x = centerX + Math.cos(angle) * radius;
        const y = centerY + Math.sin(angle) * radius;

        if (i === 0) {
          ctx!.moveTo(x, y);
        } else {
          ctx!.lineTo(x, y);
        }
      }
      ctx!.closePath();

      // Fill
      ctx!.fillStyle = fillColor;
      ctx!.fill();

      // Stroke
      ctx!.strokeStyle = strokeColor;
      ctx!.lineWidth = lineWidth;
      if (dashed) {
        ctx!.setLineDash([5, 5]);
      } else {
        ctx!.setLineDash([]);
      }
      ctx!.stroke();
      ctx!.setLineDash([]);
    }

    function drawDataPoints(data: number[], color: string) {
      for (let i = 0; i < 6; i++) {
        const angle = angleStep * i - Math.PI / 2;
        const radius = (data[i] / maximum) * maxRadius;
        const x = centerX + Math.cos(angle) * radius;
        const y = centerY + Math.sin(angle) * radius;

        ctx!.beginPath();
        ctx!.arc(x, y, 7, 0, Math.PI * 2);
        ctx!.fillStyle = color;
        ctx!.fill();

        ctx!.beginPath();
        ctx!.arc(x, y, 2, 0, Math.PI * 2);
        ctx!.fillStyle = "#fff";
        ctx!.fill();
      }
    }
  }

  function getColorForLabel(index: number): string {
    const colorList = [
      "#ef4444",
      "#eab308",
      "#22c55e",
      "#06b6d4",
      "#3b82f6",
      "#d946ef",
    ];
    return getComputedColor(`--film-${colorKeys[index]}`) || colorList[index] || "#a0a0ab";
  }

  onMount(() => {
    if (activeView === "assumption") {
      drawChart();
    }

    if (canvas) {
      const ro = new ResizeObserver(() => {
        if (activeView === "assumption") {
          drawChart();
        }
      });
      ro.observe(canvas);

      const themeObserver = new MutationObserver(() => {
        if (activeView === "assumption") {
          drawChart();
        }
      });
      themeObserver.observe(document.documentElement, { attributes: true });

      return () => {
        ro.disconnect();
        themeObserver.disconnect();
      };
    }
  });

  $effect(() => {
    // Re-draw when view, films, or reference changes
    activeView;
    selectedFilms;
    showReference;
    colorLabels;
    if (activeView === "assumption") {
      requestAnimationFrame(() => drawChart());
    }
  });
</script>

<div class="multi-chart-root">
  <!-- View Mode Switcher -->
  <div
    class="view-switch-tabs"
    role="tablist"
    aria-label="Color analysis view mode"
  >
    <button
      class="view-tab-btn"
      class:active={activeView === "vectorscope"}
      onclick={() => (activeView = "vectorscope")}
      role="tab"
      tabindex={activeView === "vectorscope" ? 0 : -1}
      onkeydown={handleViewKey}
      aria-selected={activeView === "vectorscope"}
      id="tab-vectorscope"
      aria-controls="panel-vectorscope"
    >
      <svg
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
      >
        <circle cx="12" cy="12" r="10" /><line
          x1="12"
          y1="2"
          x2="12"
          y2="22"
        /><line x1="2" y1="12" x2="22" y2="12" />
      </svg>
      <span>{$t.viewVectorscope}</span>
    </button>

    <button
      class="view-tab-btn"
      class:active={activeView === "assumption"}
      onclick={() => {
        activeView = "assumption";
        requestAnimationFrame(() => drawChart());
      }}
      role="tab"
      tabindex={activeView === "assumption" ? 0 : -1}
      onkeydown={handleViewKey}
      aria-selected={activeView === "assumption"}
      id="tab-assumption"
      aria-controls="panel-assumption"
    >
      <svg
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
      >
        <polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline
          points="2 17 12 22 22 17"
        /><polyline points="2 12 12 17 22 12" />
      </svg>
      <span>{$t.viewAssumption}</span>
    </button>
  </div>

  <!-- Active View Panels -->
  <div
    id="panel-vectorscope"
    role="tabpanel"
    aria-labelledby="tab-vectorscope"
    class:hidden-panel={activeView !== "vectorscope"}
  >
    <VectorscopeChart {selectedFilms} {showReference} />
  </div>

  <div
    id="panel-assumption"
    role="tabpanel"
    aria-labelledby="tab-assumption"
    class="chart-container"
    class:hidden-panel={activeView !== "assumption"}
  >
    {#if selectedFilms.length > 0}
      {@const hasVideo = selectedFilms.some(
        (f) => getAssumptionProfile(f.id)?.basis === "video-transcription",
      )}
      {@const hasHeuristic = selectedFilms.some(
        (f) => getAssumptionProfile(f.id)?.basis === "datasheet-heuristic",
      )}
      <div class="data-notice approximate">
        {#if hasVideo && !hasHeuristic}
          <strong>Assumption based on Parvec video</strong>
          <p>
            Approximate visual transcriptions from the PARVEC video. They are not calibrated measurements.
          </p>
        {:else if hasHeuristic && !hasVideo}
          <strong>Assumption based on Datasheet & Emulsion Heuristic</strong>
          <p>
            6-axis relative saturation curves modeled from manufacturer
            technical specifications, spectral sensitivity curves, and
            photographic consensus.
          </p>
        {:else}
          <strong>Comparative 6-Axis Profile Assumption</strong>
          <p>
            Comparing approximate video transcriptions with modeled profiles. Both retain their assumptions and are excluded from verified calculations.
          </p>
        {/if}
        <a href="/research#methodology">How to read this chart</a>
      </div>
    {/if}

    <!-- svelte-ignore a11y_no_interactive_element_to_noninteractive_role -->
    <canvas
      bind:this={canvas}
      role="img"
      aria-label={$t.a11yRadarChartDescription}
    >
      <p>{$t.a11yRadarChartDescription}</p>
      <ul>
        {#each selectedFilms as film}
          <li>{film.name}: {film.description}</li>
        {/each}
      </ul>
    </canvas>

    <div class="legend">
      {#if showReference}
        <div class="legend-item">
          <span class="legend-color reference"></span>
          <span class="legend-text">{$t.reference}</span>
        </div>
      {/if}
      {#each selectedFilms as film, i}
        {@const profile = getAssumptionProfile(film.id)}
        <div class="legend-item">
          <span class="legend-color" style="background: {colors[i].stroke}"
          ></span>
          <span class="legend-text">
            {#if profile}
              {film.name} · {profile.basis === "video-transcription"
                ? "video transcription"
                : "datasheet heuristic"}
            {:else if film.rendition?.approximateOverlay}
              {film.name} · assumption overlay
            {:else}
              {film.name}
            {/if}
          </span>
        </div>
      {/each}
    </div>

    <div class="chart-info">
      <span class="info-label">R</span>={$t.red},
      <span class="info-label">Y</span>={$t.yellow},
      <span class="info-label">G</span>={$t.green},
      <span class="info-label">C</span>={$t.cyan},
      <span class="info-label">B</span>={$t.blue},
      <span class="info-label">M</span>={$t.magenta}
    </div>
  </div>
</div>

<style>
  .hidden-panel {
    display: none !important;
  }

  .multi-chart-root {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
  }

  /* Segmented pill switcher */
  .view-switch-tabs {
    display: flex;
    align-items: center;
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: 10px;
    padding: 0.25rem;
    gap: 0.25rem;
    width: fit-content;
    align-self: center;
  }

  .view-tab-btn {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    font-size: 0.75rem;
    font-weight: 500;
    min-height:44px;
    padding: 0.45rem 0.9rem;
    border-radius: 8px;
    background: transparent;
    color: var(--text-secondary);
    border: none;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .view-tab-btn:hover {
    color: var(--text-primary);
    background: rgba(255, 255, 255, 0.04);
  }

  .view-tab-btn.active {
    background: var(--bg-elevated);
    color: var(--text-primary);
    font-weight: 600;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
  }

  /* Radar canvas container */
  .chart-container {
    position: relative;
    width: 100%;
    min-height:0;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  canvas {
    width: 100%;
    height: clamp(360px, 50vh, 520px);
    flex: 0 0 clamp(360px, 50vh, 520px);
  }

  .legend {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 1.5rem;
    margin-top: 1rem;
    padding: 0.75rem 1.5rem;
    background: var(--bg-elevated);
    border-radius: 8px;
    transition: background-color 0.25s ease;
  }

  .legend-item {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .legend-color {
    width: 12px;
    height: 12px;
    border-radius: 50%;
  }

  .legend-color.reference {
    background: #6b7280;
    border: 2px dashed #6b7280;
    background: transparent;
  }

  .legend-text {
    font-size: 0.75rem;
    font-weight: 500;
    color: var(--text-secondary);
  }

  .chart-info {
    margin-top: 0.75rem;
    font-size: 0.7rem;
    color: var(--text-muted);
    font-family: "JetBrains Mono", monospace;
  }

  .info-label {
    color: var(--text-secondary);
    font-weight: 600;
  }

  .data-notice {
    width: 100%;
    border-bottom: 1px solid var(--border-subtle);
    padding: 0.75rem 0;
    font-size: 0.8rem;
    line-height: 1.5;
  }

  .data-notice.approximate {
    border-left: 2px solid var(--accent-warning);
    padding-left: 0.75rem;
  }

  .data-notice p {
    color: var(--text-muted);
  }

  .data-notice a {
    color: var(--accent-primary);
  }

  @media (max-width: 768px) {
    .view-switch-tabs {
      width: 100%;
      justify-content: space-between;
    }
    .view-tab-btn {
      flex: 1;
      justify-content: center;
      padding: 0.4rem 0.5rem;
      font-size: 0.7rem;
    }
    canvas {
      height: 320px;
      flex-basis: 320px;
    }
    .data-notice {
      padding-top: 0.5rem;
    }
  }
</style>
