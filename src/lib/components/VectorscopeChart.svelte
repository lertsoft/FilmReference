<script lang="ts">
  import { onMount } from "svelte";
  import type { FilmStock } from "$lib/data/filmStocks";

  interface Props {
    selectedFilms: FilmStock[];
    showReference: boolean;
    onSwitchToProfile?: () => void;
    onApplyPreset?: (ids: string[]) => void;
  }

  let {
    selectedFilms,
    showReference,
    onSwitchToProfile,
    onApplyPreset,
  }: Props = $props();

  const overlayEntries = $derived(
    selectedFilms
      .map((film, slotIdx) => ({ film, slotIdx }))
      .filter(({ film }) => Boolean(film.rendition?.approximateOverlay)),
  );
  const withoutOverlayFilms = $derived(
    selectedFilms.filter((f) => !f.rendition?.approximateOverlay),
  );

  let canvas: HTMLCanvasElement;
  let ctx: CanvasRenderingContext2D | null = null;
  let activeChannelIdx: number | null = $state(null);
  let lockedChannelIdx: number | null = $state(null);

  const inspectedIdx = $derived(activeChannelIdx ?? lockedChannelIdx);

  const targets = [
    { key: "red" as const, label: "R", name: "Red", angleDeg: 0, cssVar: "--film-red", fallback: "#ef4444" },
    { key: "yellow" as const, label: "Y", name: "Yellow", angleDeg: 60, cssVar: "--film-yellow", fallback: "#eab308" },
    { key: "green" as const, label: "G", name: "Green", angleDeg: 120, cssVar: "--film-green", fallback: "#22c55e" },
    { key: "cyan" as const, label: "C", name: "Cyan", angleDeg: 180, cssVar: "--film-cyan", fallback: "#06b6d4" },
    { key: "blue" as const, label: "B", name: "Blue", angleDeg: 240, cssVar: "--film-blue", fallback: "#3b82f6" },
    { key: "magenta" as const, label: "M", name: "Magenta", angleDeg: 300, cssVar: "--film-magenta", fallback: "#d946ef" },
  ];

  const slotCssVars = ["--comparison-1", "--comparison-2", "--comparison-3"] as const;
  const slotFallbacks = ["#e5484d", "#3b9eff", "#30b983"] as const;

  function getComputedColor(varName: string, fallback: string): string {
    if (typeof window === "undefined") return fallback;
    const val = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
    return val || fallback;
  }

  function degToRad(deg: number): number {
    return (deg * Math.PI) / 180;
  }

  function handlePointerMove(e: PointerEvent) {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dx = e.clientX - rect.left - rect.width / 2;
    const dy = -(e.clientY - rect.top - rect.height / 2);
    const dist = Math.hypot(dx, dy);
    const maxR = Math.min(rect.width, rect.height) * 0.48;
    if (dist < 14 || dist > maxR) {
      activeChannelIdx = null;
      return;
    }
    let deg = (Math.atan2(dy, dx) * 180) / Math.PI;
    if (deg < 0) deg += 360;
    const nearest = Math.round(deg / 60) % 6;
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

  function toggleChannelLock(idx: number) {
    lockedChannelIdx = lockedChannelIdx === idx ? null : idx;
  }

  function drawScope() {
    if (!canvas) return;
    if (!ctx) ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);

    ctx.resetTransform();
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const maxVal = Math.max(
      1.28,
      ...overlayEntries.flatMap(({ film }) =>
        Object.values(film.rendition?.approximateOverlay?.values ?? {}),
      ),
    );
    const maxRadius = (Math.min(centerX, centerY) * 0.82) / maxVal;

    ctx.clearRect(0, 0, width, height);

    const isLight = document.documentElement.classList.contains("light");
    const gridColor = getComputedColor("--chart-grid", isLight ? "rgba(23,22,20,0.09)" : "rgba(242,241,237,0.08)");
    const axisColor = getComputedColor("--chart-axis", isLight ? "rgba(23,22,20,0.18)" : "rgba(242,241,237,0.16)");
    const textMuted = getComputedColor("--text-muted", isLight ? "#65625b" : "#8f8d85");
    const scopeBg = getComputedColor("--bg-scope", isLight ? "#f7f6f1" : "#0c0c0b");

    // 1. Concentric Graticule Rings (25%, 50%, 75%, 100% baseline, 125%)
    const rings = [0.25, 0.5, 0.75, 1.0, 1.25];
    rings.forEach((ratio, idx) => {
      const r = maxRadius * ratio;
      ctx!.beginPath();
      ctx!.arc(centerX, centerY, r, 0, Math.PI * 2);
      ctx!.strokeStyle =
        idx === 3
          ? isLight
            ? "rgba(23, 22, 20, 0.34)"
            : "rgba(242, 241, 237, 0.32)"
          : gridColor;
      ctx!.lineWidth = idx === 3 ? 1.35 : 1;
      ctx!.setLineDash(idx === 3 ? [4, 4] : []);
      ctx!.stroke();
      ctx!.setLineDash([]);

      // Subtle scale markers on the 50% and 100% rings
      if (ratio === 0.5 || ratio === 1.0) {
        ctx!.fillStyle = textMuted;
        ctx!.font = "500 10px 'JetBrains Mono', monospace";
        ctx!.textAlign = "left";
        ctx!.textBaseline = "bottom";
        ctx!.fillText(`${ratio.toFixed(1)}×`, centerX + 5, centerY - r - 2);
      }
    });

    // 2. Hue Spokes
    targets.forEach((tgt, idx) => {
      const rad = degToRad(tgt.angleDeg);
      const isHighlighted = inspectedIdx === idx;
      const spokeLen = maxRadius * (maxVal * 1.03);
      ctx!.beginPath();
      ctx!.moveTo(centerX, centerY);
      ctx!.lineTo(centerX + Math.cos(rad) * spokeLen, centerY - Math.sin(rad) * spokeLen);
      ctx!.strokeStyle = isHighlighted
        ? getComputedColor(tgt.cssVar, tgt.fallback)
        : axisColor;
      ctx!.lineWidth = isHighlighted ? 1.8 : 1;
      ctx!.stroke();
    });

    // Origin cross
    ctx.beginPath();
    ctx.arc(centerX, centerY, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = isLight ? "rgba(23, 22, 20, 0.5)" : "rgba(242, 241, 237, 0.65)";
    ctx.fill();

    // 3. Target Reticle Boxes & Edge Labels
    const boxSize = 9;
    const labelDistance = maxRadius * (maxVal * 1.13);
    targets.forEach((tgt, idx) => {
      const rad = degToRad(tgt.angleDeg);
      const color = getComputedColor(tgt.cssVar, tgt.fallback);
      const isHighlighted = inspectedIdx === idx;
      const targetX = centerX + Math.cos(rad) * maxRadius;
      const targetY = centerY - Math.sin(rad) * maxRadius;

      ctx!.strokeStyle = color;
      ctx!.lineWidth = isHighlighted ? 2.2 : 1.4;
      ctx!.strokeRect(targetX - boxSize / 2, targetY - boxSize / 2, boxSize, boxSize);

      const labelX = centerX + Math.cos(rad) * labelDistance;
      const labelY = centerY - Math.sin(rad) * labelDistance;
      ctx!.fillStyle = color;
      ctx!.font = isHighlighted
        ? "700 13px 'JetBrains Mono', monospace"
        : "600 12px 'JetBrains Mono', monospace";
      ctx!.textAlign = "center";
      ctx!.textBaseline = "middle";
      ctx!.fillText(tgt.label, labelX, labelY);
    });

    // 4. Digital Target Reference Polygon (1.0x)
    if (showReference) {
      ctx.beginPath();
      targets.forEach((tgt, i) => {
        const rad = degToRad(tgt.angleDeg);
        const x = centerX + Math.cos(rad) * maxRadius;
        const y = centerY - Math.sin(rad) * maxRadius;
        if (i === 0) ctx!.moveTo(x, y);
        else ctx!.lineTo(x, y);
      });
      ctx.closePath();
      ctx.strokeStyle = isLight ? "rgba(113, 110, 102, 0.55)" : "rgba(155, 152, 145, 0.5)";
      ctx.lineWidth = 1.4;
      ctx.setLineDash([3, 3]);
      ctx.stroke();
      ctx.fillStyle = isLight ? "rgba(113, 110, 102, 0.05)" : "rgba(155, 152, 145, 0.05)";
      ctx.fill();
      ctx.setLineDash([]);
    }

    // 5. Plot PARVEC Overlays using each film's true slot color
    overlayEntries.forEach(({ film, slotIdx }) => {
      const strokeColor = getComputedColor(
        slotCssVars[slotIdx % 3],
        slotFallbacks[slotIdx % 3],
      );
      const overlay = film.rendition?.approximateOverlay;
      if (!overlay) return;

      const points = targets.map((tgt) => {
        const rad = degToRad(tgt.angleDeg);
        const ratio = Math.max(0.15, overlay.values[tgt.key] ?? 1.0);
        const r = maxRadius * ratio;
        return {
          x: centerX + Math.cos(rad) * r,
          y: centerY - Math.sin(rad) * r,
        };
      });

      ctx!.beginPath();
      points.forEach((pt, i) => {
        if (i === 0) ctx!.moveTo(pt.x, pt.y);
        else ctx!.lineTo(pt.x, pt.y);
      });
      ctx!.closePath();

      ctx!.save();
      ctx!.globalAlpha = 0.14;
      ctx!.fillStyle = strokeColor;
      ctx!.fill();
      ctx!.restore();

      ctx!.strokeStyle = strokeColor;
      ctx!.lineWidth = 2.25;
      ctx!.stroke();

      points.forEach((pt, ptIdx) => {
        const isHighlighted = inspectedIdx === ptIdx;
        ctx!.beginPath();
        ctx!.arc(pt.x, pt.y, isHighlighted ? 5.5 : 3.8, 0, Math.PI * 2);
        ctx!.fillStyle = strokeColor;
        ctx!.fill();
        ctx!.strokeStyle = scopeBg;
        ctx!.lineWidth = 1.5;
        ctx!.stroke();
      });
    });
  }

  $effect(() => {
    selectedFilms;
    showReference;
    inspectedIdx;
    requestAnimationFrame(drawScope);
  });

  onMount(() => {
    ctx = canvas?.getContext("2d") ?? null;
    drawScope();

    const ro =
      typeof ResizeObserver !== "undefined" && canvas
        ? new ResizeObserver(() => requestAnimationFrame(drawScope))
        : null;
    if (ro && canvas) ro.observe(canvas);

    const themeObserver = new MutationObserver(() => requestAnimationFrame(drawScope));
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    const handleResize = () => requestAnimationFrame(drawScope);
    window.addEventListener("resize", handleResize);
    return () => {
      ro?.disconnect();
      themeObserver.disconnect();
      window.removeEventListener("resize", handleResize);
    };
  });
</script>

<div class="vectorscope-container">
  {#if selectedFilms.length === 0}
    <div class="scope-notice neutral">
      <p>Select up to three film stocks on the left, or load a PARVEC anchor pair to begin.</p>
      {#if onApplyPreset}
        <button
          type="button"
          class="notice-action"
          onclick={() => onApplyPreset?.(["kodak_portra_400", "kodak_ultramax_400"])}
        >
          Load Portra 400 vs UltraMax 400
        </button>
      {/if}
    </div>
  {:else if overlayEntries.length === 0}
    <div class="scope-notice warn">
      <div class="notice-body">
        <strong>No PARVEC video vectorscope frame</strong>
        <p>
          None of the selected stocks were tested in PARVEC Part 1. Switch to 6-Color Profile for datasheet- and family-based estimates.
        </p>
      </div>
      {#if onSwitchToProfile}
        <button type="button" class="notice-action" onclick={onSwitchToProfile}>
          Open 6-Color Profile →
        </button>
      {/if}
    </div>
  {:else if withoutOverlayFilms.length > 0}
    <div class="scope-notice subtle">
      <p>
        Plotting PARVEC frames for <strong>{overlayEntries.map((e) => e.film.name).join(", ")}</strong>.
        {withoutOverlayFilms.map((f) => f.name).join(", ")} not in Part 1.
      </p>
      {#if onSwitchToProfile}
        <button type="button" class="notice-link-btn" onclick={onSwitchToProfile}>
          View all in 6-Color Profile →
        </button>
      {/if}
    </div>
  {/if}

  <div class="canvas-wrapper">
    <!-- svelte-ignore a11y_no_interactive_element_to_noninteractive_role -->
    <canvas
      bind:this={canvas}
      role="img"
      aria-label="Vectorscope chromaticity polar scope. Use the channel buttons below to inspect individual hue values."
      class="scope-canvas"
      onpointermove={handlePointerMove}
      onpointerleave={handlePointerLeave}
      onclick={handleCanvasClick}
    ></canvas>

    <!-- Live Hover / Focus Channel HUD -->
    {#if inspectedIdx !== null && overlayEntries.length > 0}
      {@const ch = targets[inspectedIdx]}
      <div class="channel-hud" role="status" aria-live="polite">
        <span class="hud-channel">
          <span class="hud-dot" style="background: var({ch.cssVar})"></span>
          <strong>{ch.name}</strong>
          <span class="hud-angle">{ch.angleDeg}°</span>
        </span>
        <div class="hud-values">
          {#each overlayEntries as { film, slotIdx }}
            {@const val = film.rendition?.approximateOverlay?.values[ch.key]}
            {#if typeof val === "number"}
              <span class="hud-item">
                <span class="hud-series-dot" style="background: var({slotCssVars[slotIdx]})"></span>
                <span class="hud-film">{film.name}</span>
                <strong class="tabular-nums">{val.toFixed(2)}×</strong>
              </span>
            {/if}
          {/each}
        </div>
      </div>
    {/if}
  </div>

  <!-- Interactive Channel Inspector Bar (also serves as accessible legend) -->
  <div class="channel-bar" role="group" aria-label="Inspect hue channel">
    {#each targets as tgt, idx}
      <button
        type="button"
        class="channel-btn"
        class:active={inspectedIdx === idx}
        style="--ch-color: var({tgt.cssVar})"
        aria-pressed={lockedChannelIdx === idx}
        onmouseenter={() => (activeChannelIdx = idx)}
        onmouseleave={() => (activeChannelIdx = null)}
        onclick={() => toggleChannelLock(idx)}
      >
        <span class="ch-dot" aria-hidden="true"></span>
        <span class="ch-code">{tgt.label}</span>
        <span class="ch-name">{tgt.name}</span>
      </button>
    {/each}
  </div>

  {#if overlayEntries.length > 0}
    <div class="film-legend" aria-label="Plotted films">
      {#if showReference}
        <span class="legend-chip reference">
          <span class="chip-line dashed" aria-hidden="true"></span>
          <span>1.0× Digital Target</span>
        </span>
      {/if}
      {#each overlayEntries as { film, slotIdx }}
        <span class="legend-chip">
          <span class="chip-dot" style="background: var({slotCssVars[slotIdx]})" aria-hidden="true"></span>
          <span class="chip-name">{film.name}</span>
          <span class="chip-tag">PARVEC frame</span>
        </span>
      {/each}
    </div>
  {/if}

  <details class="scope-disclosure">
    <summary>Calibration &amp; scope limits</summary>
    <p>
      Shapes are transcribed visually from PARVEC Part 1 vectorscope frames, anchored to UltraMax 400 (+7.15%) and Portra 400 (-18%). Fixed spokes compare saturation strength rather than hue rotation (such as Phoenix reds leaning orange), and raw per-patch spreadsheets have not been published.
      <a href="/research?view=sources#color-methodology">Read color methodology →</a>
    </p>
  </details>
</div>

<style>
  .vectorscope-container {
    width: 100%;
    flex: 1 1 0;
    min-block-size: 0;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .scope-notice {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.5rem 0.75rem;
    padding: 0.5rem 0.75rem;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-secondary);
    font-size: 0.77rem;
    color: var(--text-secondary);
    flex-shrink: 0;
  }

  .scope-notice.warn {
    border-color: var(--accent-warning-border);
    background: var(--accent-warning-tint);
  }

  .notice-body strong {
    display: block;
    color: var(--text-primary);
    font-size: 0.79rem;
    margin-bottom: 0.1rem;
  }

  .notice-body p,
  .scope-notice p {
    margin: 0;
    line-height: 1.4;
  }

  .notice-action {
    font-size: 0.75rem;
    font-weight: 600;
    padding: 0.34rem 0.68rem;
    border-radius: var(--radius-sm);
    background: var(--accent-primary);
    color: var(--accent-primary-ink);
    white-space: nowrap;
  }

  .notice-action:hover {
    background: var(--accent-primary-hover);
  }

  .notice-link-btn {
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--accent-primary);
    white-space: nowrap;
  }

  .notice-link-btn:hover {
    text-decoration: underline;
  }

  .canvas-wrapper {
    position: relative;
    width: 100%;
    flex: 1 1 0;
    min-block-size: 290px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--bg-scope);
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    overflow: hidden;
  }

  .scope-canvas {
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

  .hud-angle {
    font-family: var(--font-mono);
    font-size: 0.68rem;
    color: var(--text-muted);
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

  .film-legend {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.4rem;
    flex-shrink: 0;
  }

  .legend-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.38rem;
    padding: 0.24rem 0.58rem;
    background: var(--bg-secondary);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    font-size: 0.74rem;
    color: var(--text-secondary);
  }

  .chip-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .chip-line.dashed {
    width: 14px;
    border-top: 2px dashed var(--chart-reference);
  }

  .chip-name {
    font-weight: 600;
    color: var(--text-primary);
  }

  .chip-tag {
    font-family: var(--font-mono);
    font-size: 0.64rem;
    color: var(--text-muted);
  }

  .scope-disclosure {
    border-top: 1px solid var(--border-subtle);
    padding-top: 0.35rem;
    font-size: 0.74rem;
    color: var(--text-muted);
    flex-shrink: 0;
  }

  .scope-disclosure summary {
    cursor: pointer;
    font-weight: 500;
    color: var(--text-secondary);
    user-select: none;
  }

  .scope-disclosure p {
    margin-top: 0.35rem;
    line-height: 1.5;
  }

  @media (max-width: 720px) {
    .ch-name {
      display: none;
    }

    .canvas-wrapper {
      min-block-size: 270px;
      height: 310px;
    }
  }
</style>
