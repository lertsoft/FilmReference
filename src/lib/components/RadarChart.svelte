<script lang="ts">
  import { onMount } from "svelte";
  import type { FilmStock } from "$lib/data/filmStocks";
  import { t } from "$lib/i18n";
  import VectorscopeChart from "./VectorscopeChart.svelte";
  import DeltaBarChart from "./DeltaBarChart.svelte";
  import { getAssumptionProfile } from "$lib/data/assumptionProfiles";

  interface Props {
    selectedFilms: FilmStock[];
    showReference: boolean;
    onApplyPreset?: (ids: string[]) => void;
  }

  let { selectedFilms, showReference, onApplyPreset }: Props = $props();

  type ChartView = "vectorscope" | "assumption" | "delta";
  const viewOrder: ChartView[] = ["vectorscope", "assumption", "delta"];
  let activeView: ChartView = $state("vectorscope");

  let activeChannelIdx: number | null = $state(null);
  let lockedChannelIdx: number | null = $state(null);
  const inspectedIdx = $derived(activeChannelIdx ?? lockedChannelIdx);

  function handleViewKey(event: KeyboardEvent) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const curIdx = viewOrder.indexOf(activeView);
    if (event.key === "Home") activeView = viewOrder[0];
    else if (event.key === "End") activeView = viewOrder[viewOrder.length - 1];
    else if (event.key === "ArrowRight") activeView = viewOrder[(curIdx + 1) % viewOrder.length];
    else activeView = viewOrder[(curIdx - 1 + viewOrder.length) % viewOrder.length];
    document.getElementById(`tab-${activeView}`)?.focus();
  }

  let canvas: HTMLCanvasElement | null = $state(null);
  let ctx: CanvasRenderingContext2D | null = null;

  const slotCssVars = ["--comparison-1", "--comparison-2", "--comparison-3"] as const;
  const slotFallbacks = ["#e5484d", "#3b9eff", "#30b983"] as const;

  const channels = [
    { key: "red" as const, code: "R", cssVar: "--film-red", fallback: "#ef4444" },
    { key: "yellow" as const, code: "Y", cssVar: "--film-yellow", fallback: "#eab308" },
    { key: "green" as const, code: "G", cssVar: "--film-green", fallback: "#22c55e" },
    { key: "cyan" as const, code: "C", cssVar: "--film-cyan", fallback: "#06b6d4" },
    { key: "blue" as const, code: "B", cssVar: "--film-blue", fallback: "#3b82f6" },
    { key: "magenta" as const, code: "M", cssVar: "--film-magenta", fallback: "#d946ef" },
  ];

  const colorLabels = $derived([$t.red, $t.yellow, $t.green, $t.cyan, $t.blue, $t.magenta]);

  function getFilmData(film: FilmStock): number[] | null {
    const profile = getAssumptionProfile(film.id);
    if (profile) return channels.map((ch) => profile.values[ch.key]);
    const measuredProfile = film.rendition?.saturationByHue;
    if (measuredProfile) return channels.map((ch) => measuredProfile[ch.key].value);
    const approximateProfile = film.rendition?.approximateOverlay;
    if (approximateProfile) return channels.map((ch) => approximateProfile.values[ch.key]);
    return null;
  }

  function getComputedColor(varName: string, fallback: string): string {
    if (typeof window === "undefined") return fallback;
    const val = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
    return val || fallback;
  }

  function handlePointerMove(e: PointerEvent) {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dx = e.clientX - rect.left - rect.width / 2;
    const dy = e.clientY - rect.top - rect.height / 2;
    const dist = Math.hypot(dx, dy);
    const maxR = Math.min(rect.width, rect.height) * 0.48;
    if (dist < 14 || dist > maxR) {
      activeChannelIdx = null;
      return;
    }
    // Axis 0 is at -PI/2 (top), clockwise
    let angle = Math.atan2(dy, dx) + Math.PI / 2;
    if (angle < 0) angle += Math.PI * 2;
    const nearest = Math.round(angle / ((Math.PI * 2) / 6)) % 6;
    activeChannelIdx = nearest;
  }

  function handlePointerLeave() {
    activeChannelIdx = null;
  }

  function handleCanvasClick() {
    if (activeChannelIdx !== null) {
      lockedChannelIdx = lockedChannelIdx === activeChannelIdx ? null : activeChannelIdx;
    } else {
      lockedChannelIdx = null;
    }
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
    const maxRadius = Math.min(width, height) / 2 - 44;
    if (maxRadius <= 20) return;

    const maximum = Math.max(
      1.6,
      ...selectedFilms.flatMap((film) => getFilmData(film) ?? []),
    );
    const angleStep = (Math.PI * 2) / 6;

    const isLight = document.documentElement.classList.contains("light");
    const gridColor = getComputedColor("--chart-grid", isLight ? "rgba(23,22,20,0.09)" : "rgba(242,241,237,0.08)");
    const axisColor = getComputedColor("--chart-axis", isLight ? "rgba(23,22,20,0.18)" : "rgba(242,241,237,0.16)");
    const textMuted = getComputedColor("--text-muted", isLight ? "#65625b" : "#8f8d85");
    const scopeBg = getComputedColor("--bg-scope", isLight ? "#f7f6f1" : "#0c0c0b");

    ctx.clearRect(0, 0, width, height);

    // Concentric calibration rings (0.5x, 1.0x, 1.5x)
    const ringVals = [0.5, 1.0, 1.5];
    for (const val of ringVals) {
      if (val > maximum) continue;
      const radius = (val / maximum) * maxRadius;
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.strokeStyle =
        val === 1.0
          ? isLight
            ? "rgba(23, 22, 20, 0.34)"
            : "rgba(242, 241, 237, 0.32)"
          : gridColor;
      ctx.lineWidth = val === 1.0 ? 1.3 : 1;
      ctx.setLineDash(val === 1.0 ? [4, 4] : []);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = textMuted;
      ctx.font = "500 10px 'JetBrains Mono', monospace";
      ctx.textAlign = "left";
      ctx.textBaseline = "bottom";
      ctx.fillText(`${val.toFixed(1)}×`, centerX + 5, centerY - radius - 2);
    }

    // Outer perimeter ring
    ctx.beginPath();
    ctx.arc(centerX, centerY, maxRadius, 0, Math.PI * 2);
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Axis spokes & labels
    for (let i = 0; i < 6; i++) {
      const angle = angleStep * i - Math.PI / 2;
      const x = centerX + Math.cos(angle) * maxRadius;
      const y = centerY + Math.sin(angle) * maxRadius;
      const isHighlighted = inspectedIdx === i;
      const chColor = getComputedColor(channels[i].cssVar, channels[i].fallback);

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(x, y);
      ctx.strokeStyle = isHighlighted ? chColor : axisColor;
      ctx.lineWidth = isHighlighted ? 1.8 : 1;
      ctx.stroke();

      const labelRadius = maxRadius + 22;
      const labelX = centerX + Math.cos(angle) * labelRadius;
      const labelY = centerY + Math.sin(angle) * labelRadius;

      ctx.fillStyle = chColor;
      ctx.font = isHighlighted
        ? "700 12.5px 'JetBrains Mono', monospace"
        : "600 11.5px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(colorLabels[i] || channels[i].code, labelX, labelY);
    }

    // Reference 1.0x hexagon
    if (showReference) {
      drawPolygon(
        channels.map(() => 1),
        getComputedColor("--chart-reference", "#807e77"),
        0.05,
        1.4,
        true,
      );
    }

    // Film series polygons
    selectedFilms.forEach((film, index) => {
      const data = getFilmData(film);
      if (!data) return;
      const stroke = getComputedColor(slotCssVars[index % 3], slotFallbacks[index % 3]);
      drawPolygon(data, stroke, 0.14, 2.25, false);
      drawDataPoints(data, stroke, scopeBg);
    });

    function drawPolygon(
      data: number[],
      strokeColor: string,
      fillAlpha: number,
      lineWidth: number,
      dashed: boolean,
    ) {
      ctx!.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = angleStep * i - Math.PI / 2;
        const radius = (data[i] / maximum) * maxRadius;
        const x = centerX + Math.cos(angle) * radius;
        const y = centerY + Math.sin(angle) * radius;
        if (i === 0) ctx!.moveTo(x, y);
        else ctx!.lineTo(x, y);
      }
      ctx!.closePath();

      ctx!.save();
      ctx!.globalAlpha = fillAlpha;
      ctx!.fillStyle = strokeColor;
      ctx!.fill();
      ctx!.restore();

      ctx!.strokeStyle = strokeColor;
      ctx!.lineWidth = lineWidth;
      ctx!.setLineDash(dashed ? [4, 4] : []);
      ctx!.stroke();
      ctx!.setLineDash([]);
    }

    function drawDataPoints(data: number[], color: string, bg: string) {
      for (let i = 0; i < 6; i++) {
        const angle = angleStep * i - Math.PI / 2;
        const radius = (data[i] / maximum) * maxRadius;
        const x = centerX + Math.cos(angle) * radius;
        const y = centerY + Math.sin(angle) * radius;
        const isHighlighted = inspectedIdx === i;

        ctx!.beginPath();
        ctx!.arc(x, y, isHighlighted ? 5.5 : 4, 0, Math.PI * 2);
        ctx!.fillStyle = color;
        ctx!.fill();
        ctx!.strokeStyle = bg;
        ctx!.lineWidth = 1.5;
        ctx!.stroke();
      }
    }
  }

  onMount(() => {
    if (activeView === "assumption") drawChart();

    if (canvas) {
      const ro = new ResizeObserver(() => {
        if (activeView === "assumption") drawChart();
      });
      ro.observe(canvas);

      const themeObserver = new MutationObserver(() => {
        if (activeView === "assumption") drawChart();
      });
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class"],
      });

      return () => {
        ro.disconnect();
        themeObserver.disconnect();
      };
    }
  });

  $effect(() => {
    activeView;
    selectedFilms;
    showReference;
    colorLabels;
    inspectedIdx;
    if (activeView === "assumption") {
      requestAnimationFrame(() => drawChart());
    }
  });
</script>

<div class="multi-chart-root">
  <!-- 3-Mode Segmented Switcher -->
  <div class="view-switch-tabs" role="tablist" aria-label="Color analysis view mode">
    <button
      type="button"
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
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <line x1="12" y1="3" x2="12" y2="21" />
        <line x1="3" y1="12" x2="21" y2="12" />
      </svg>
      <span>{$t.viewVectorscope}</span>
    </button>

    <button
      type="button"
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
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <polygon points="12 2 21 7 21 17 12 22 3 17 3 7 12 2" />
      </svg>
      <span>{$t.viewAssumption}</span>
    </button>

    <button
      type="button"
      class="view-tab-btn"
      class:active={activeView === "delta"}
      onclick={() => (activeView = "delta")}
      role="tab"
      tabindex={activeView === "delta" ? 0 : -1}
      onkeydown={handleViewKey}
      aria-selected={activeView === "delta"}
      id="tab-delta"
      aria-controls="panel-delta"
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <line x1="12" y1="3" x2="12" y2="21" />
        <rect x="4" y="6" width="8" height="4" rx="1" />
        <rect x="12" y="14" width="7" height="4" rx="1" />
      </svg>
      <span>Saturation Delta</span>
    </button>
  </div>

  <!-- Panel 1: PARVEC Vectorscope -->
  <div
    id="panel-vectorscope"
    role="tabpanel"
    aria-labelledby="tab-vectorscope"
    class="chart-panel"
    class:hidden-panel={activeView !== "vectorscope"}
  >
    <VectorscopeChart
      {selectedFilms}
      {showReference}
      onSwitchToProfile={() => {
        activeView = "assumption";
        requestAnimationFrame(() => drawChart());
      }}
      {onApplyPreset}
    />
  </div>

  <!-- Panel 2: 6-Color Profile (All 60 Films) -->
  <div
    id="panel-assumption"
    role="tabpanel"
    aria-labelledby="tab-assumption"
    class="chart-container"
    class:hidden-panel={activeView !== "assumption"}
  >
    <div class="radar-canvas-box">
      <!-- svelte-ignore a11y_no_interactive_element_to_noninteractive_role -->
      <canvas
        bind:this={canvas}
        role="img"
        aria-label={$t.a11yRadarChartDescription}
        onpointermove={handlePointerMove}
        onpointerleave={handlePointerLeave}
        onclick={handleCanvasClick}
      >
        <p>{$t.a11yRadarChartDescription}</p>
      </canvas>

      {#if inspectedIdx !== null && selectedFilms.length > 0}
        {@const ch = channels[inspectedIdx]}
        <div class="channel-hud" role="status" aria-live="polite">
          <span class="hud-channel">
            <span class="hud-dot" style="background: var({ch.cssVar})"></span>
            <strong>{colorLabels[inspectedIdx]}</strong>
          </span>
          <div class="hud-values">
            {#each selectedFilms as film, idx}
              {@const data = getFilmData(film)}
              {#if data}
                <span class="hud-item">
                  <span class="hud-series-dot" style="background: var({slotCssVars[idx]})"></span>
                  <span class="hud-film">{film.name}</span>
                  <strong class="tabular-nums">{data[inspectedIdx].toFixed(2)}×</strong>
                </span>
              {/if}
            {/each}
          </div>
        </div>
      {/if}
    </div>

    <div class="channel-bar" role="group" aria-label="Inspect color channel">
      {#each channels as ch, idx}
        <button
          type="button"
          class="channel-btn"
          class:active={inspectedIdx === idx}
          style="--ch-color: var({ch.cssVar})"
          aria-pressed={lockedChannelIdx === idx}
          onmouseenter={() => (activeChannelIdx = idx)}
          onmouseleave={() => (activeChannelIdx = null)}
          onclick={() => (lockedChannelIdx = lockedChannelIdx === idx ? null : idx)}
        >
          <span class="ch-dot" aria-hidden="true"></span>
          <span class="ch-code">{ch.code}</span>
          <span class="ch-name">{colorLabels[idx]}</span>
        </button>
      {/each}
    </div>

    <div class="legend">
      {#if showReference}
        <div class="legend-item">
          <span class="legend-line dashed" aria-hidden="true"></span>
          <span class="legend-text">1.0× {$t.reference}</span>
        </div>
      {/if}
      {#each selectedFilms as film, i}
        {@const profile = getAssumptionProfile(film.id)}
        <div class="legend-item">
          <span class="legend-color" style="background: var({slotCssVars[i]})" aria-hidden="true"></span>
          <span class="legend-text">
            <strong>{film.name}</strong>
            {#if profile}
              <span class="legend-basis">· {profile.label}</span>
            {/if}
          </span>
        </div>
      {/each}
    </div>

    <details class="profile-disclosure">
      <summary>How 6-color profiles are sourced</summary>
      <p>
        PARVEC Part 1 stocks use visual vectorscope transcriptions anchored to UltraMax (+7.15%) and Portra 400 (-18%). All other stocks use datasheet-, base-film-, or brand-based visual estimates—not lab spectrophotometer readings.
        <a href="/research?view=sources#color-methodology">Read color methodology →</a>
      </p>
    </details>
  </div>

  <!-- Panel 3: Reported Saturation Delta -->
  <div
    id="panel-delta"
    role="tabpanel"
    aria-labelledby="tab-delta"
    class="chart-panel"
    class:hidden-panel={activeView !== "delta"}
  >
    <DeltaBarChart {selectedFilms} {showReference} />
  </div>
</div>

<style>
  .hidden-panel {
    display: none !important;
  }

  .multi-chart-root {
    width: 100%;
    height: 100%;
    min-block-size: 0;
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
  }

  .view-switch-tabs {
    display: flex;
    align-items: center;
    background: var(--bg-secondary);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    padding: 0.22rem;
    gap: 0.22rem;
    width: fit-content;
    align-self: center;
    flex-shrink: 0;
  }

  .view-tab-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.77rem;
    font-weight: 500;
    min-height: 32px;
    padding: 0.3rem 0.72rem;
    border-radius: var(--radius-sm);
    color: var(--text-secondary);
    transition: background-color var(--transition-fast), color var(--transition-fast);
  }

  .view-tab-btn:hover {
    color: var(--text-primary);
    background: var(--bg-card-hover);
  }

  .view-tab-btn.active {
    background: var(--bg-elevated);
    color: var(--text-primary);
    font-weight: 600;
    border: 1px solid var(--border-medium);
  }

  .view-tab-btn.active svg {
    color: var(--accent-primary);
  }

  .chart-panel,
  .chart-container {
    width: 100%;
    flex: 1 1 0;
    min-block-size: 0;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .radar-canvas-box {
    position: relative;
    width: 100%;
    flex: 1 1 0;
    min-block-size: 290px;
    background: var(--bg-scope);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    overflow: hidden;
  }

  canvas {
    display: block;
    width: 100%;
    height: 100%;
    cursor: crosshair;
  }

  .channel-hud {
    position: absolute;
    left: 0.6rem;
    right: 0.6rem;
    bottom: 0.6rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.4rem 0.85rem;
    padding: 0.42rem 0.68rem;
    border-radius: var(--radius-sm);
    background: var(--chrome-bg);
    border: 1px solid var(--border-medium);
    font-size: 0.74rem;
    pointer-events: none;
  }

  .hud-channel {
    display: inline-flex;
    align-items: center;
    gap: 0.38rem;
    color: var(--text-primary);
  }

  .hud-dot,
  .hud-series-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .hud-values {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.35rem 0.8rem;
  }

  .hud-item {
    display: inline-flex;
    align-items: center;
    gap: 0.32rem;
    color: var(--text-secondary);
  }

  .hud-film {
    max-width: 130px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .hud-item strong {
    font-family: var(--font-mono);
    color: var(--text-primary);
  }

  .channel-bar {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 0.3rem;
    flex-shrink: 0;
  }

  .channel-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.3rem;
    padding: 0.3rem 0.35rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-subtle);
    background: var(--bg-secondary);
    font-size: 0.72rem;
    color: var(--text-secondary);
    transition: border-color var(--transition-fast), background-color var(--transition-fast), color var(--transition-fast);
  }

  .channel-btn:hover,
  .channel-btn.active {
    border-color: var(--ch-color);
    background: var(--bg-card-hover);
    color: var(--text-primary);
  }

  .ch-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--ch-color);
    flex-shrink: 0;
  }

  .ch-code {
    font-family: var(--font-mono);
    font-weight: 700;
    font-size: 0.7rem;
  }

  .ch-name {
    font-size: 0.7rem;
  }

  .legend {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.4rem;
    flex-shrink: 0;
  }

  .legend-item {
    display: inline-flex;
    align-items: center;
    gap: 0.38rem;
    padding: 0.24rem 0.58rem;
    background: var(--bg-secondary);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    font-size: 0.73rem;
    color: var(--text-secondary);
  }

  .legend-color {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .legend-line.dashed {
    width: 14px;
    border-top: 2px dashed var(--chart-reference);
  }

  .legend-text strong {
    color: var(--text-primary);
    font-weight: 600;
  }

  .legend-basis {
    color: var(--text-muted);
    font-size: 0.69rem;
  }

  .profile-disclosure {
    border-top: 1px solid var(--border-subtle);
    padding-top: 0.35rem;
    font-size: 0.74rem;
    color: var(--text-muted);
    flex-shrink: 0;
  }

  .profile-disclosure summary {
    cursor: pointer;
    font-weight: 500;
    color: var(--text-secondary);
    user-select: none;
  }

  .profile-disclosure p {
    margin-top: 0.35rem;
    line-height: 1.5;
  }

  @media (max-width: 768px) {
    .view-switch-tabs {
      width: 100%;
    }

    .view-tab-btn {
      flex: 1;
      justify-content: center;
      padding: 0.35rem 0.4rem;
      font-size: 0.72rem;
    }

    .ch-name {
      display: none;
    }

    .radar-canvas-box {
      min-block-size: 270px;
      height: 310px;
    }
  }
</style>
