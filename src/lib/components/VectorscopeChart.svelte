<script lang="ts">
  import { onMount } from "svelte";
  import type { FilmStock } from "$lib/data/filmStocks";
  import { t } from "$lib/i18n";

  interface Props {
    selectedFilms: FilmStock[];
    showReference: boolean;
  }

  let { selectedFilms, showReference }: Props = $props();

  const overlayFilms = $derived(selectedFilms.filter((f) => f.rendition?.approximateOverlay));
  const withoutOverlayFilms = $derived(selectedFilms.filter((f) => !f.rendition?.approximateOverlay));

  let canvas: HTMLCanvasElement;
  let ctx: CanvasRenderingContext2D | null = null;

  // The 6 standard broadcast vectorscope target points:
  // Red = 0°, Yellow = 60°, Green = 120°, Cyan = 180°, Blue = 240°, Magenta = 300°
  const targets = [
    { label: "R", name: "Red", angleDeg: 0, color: "#ef4444" },
    { label: "Y", name: "Yellow", angleDeg: 60, color: "#eab308" },
    { label: "G", name: "Green", angleDeg: 120, color: "#22c55e" },
    { label: "C", name: "Cyan", angleDeg: 180, color: "#06b6d4" },
    { label: "B", name: "Blue", angleDeg: 240, color: "#3b82f6" },
    { label: "M", name: "Magenta", angleDeg: 300, color: "#d946ef" },
  ];

  function getComputedColor(varName: string): string {
    if (typeof window === "undefined") return "";
    return getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  }

  function degToRad(deg: number): number {
    return (deg * Math.PI) / 180;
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
      1.25,
      ...overlayFilms.flatMap((f) =>
        Object.values(f.rendition?.approximateOverlay?.values ?? {}),
      ),
    );
    const maxRadius = (Math.min(centerX, centerY) * 0.88) / maxVal;

    ctx.clearRect(0, 0, width, height);

    const isLight = document.documentElement.classList.contains("light");
    const gridColor = isLight ? "rgba(0, 0, 0, 0.1)" : "rgba(255, 255, 255, 0.08)";
    const axisColor = isLight ? "rgba(0, 0, 0, 0.2)" : "rgba(255, 255, 255, 0.18)";
    const textMuted = isLight ? "#64748b" : "#94a3b8";

    // 1. Draw Concentric Graticule Rings (25%, 50%, 75%, 100% reference baseline, 125%)
    const rings = [0.25, 0.5, 0.75, 1.0, 1.25];
    rings.forEach((ratio, idx) => {
      ctx!.beginPath();
      ctx!.arc(centerX, centerY, maxRadius * ratio, 0, Math.PI * 2);
      ctx!.strokeStyle = idx === 3 ? (isLight ? "rgba(0, 0, 0, 0.35)" : "rgba(255, 255, 255, 0.35)") : gridColor;
      ctx!.lineWidth = idx === 3 ? 1.5 : 1;
      if (idx === 3) {
        ctx!.setLineDash([4, 4]);
      } else {
        ctx!.setLineDash([]);
      }
      ctx!.stroke();
      ctx!.setLineDash([]);
    });

    // 2. Crosshair Center Axes (I and Q lines & Hue spokes)
    ctx.strokeStyle = axisColor;
    ctx.lineWidth = 1;
    targets.forEach((tgt) => {
      const rad = degToRad(tgt.angleDeg);
      ctx!.beginPath();
      ctx!.moveTo(centerX, centerY);
      ctx!.lineTo(
        centerX + Math.cos(rad) * (maxRadius * 1.3),
        centerY - Math.sin(rad) * (maxRadius * 1.3)
      );
      ctx!.stroke();
    });

    // Center origin dot
    ctx.beginPath();
    ctx.arc(centerX, centerY, 3, 0, Math.PI * 2);
    ctx.fillStyle = isLight ? "rgba(0, 0, 0, 0.6)" : "rgba(255, 255, 255, 0.7)";
    ctx.fill();

    // 3. Draw Target Boxes & Labels for the 6 primary/secondary colors
    const boxSize = 10;
    const labelDistance = maxRadius * 1.15;
    targets.forEach((tgt) => {
      const rad = degToRad(tgt.angleDeg);
      const targetX = centerX + Math.cos(rad) * maxRadius;
      const targetY = centerY - Math.sin(rad) * maxRadius;

      // Small target reticle box
      ctx!.strokeStyle = tgt.color;
      ctx!.lineWidth = 1.5;
      ctx!.strokeRect(targetX - boxSize / 2, targetY - boxSize / 2, boxSize, boxSize);

      // Label at spoke edge
      const labelX = centerX + Math.cos(rad) * labelDistance;
      const labelY = centerY - Math.sin(rad) * labelDistance;

      ctx!.fillStyle = tgt.color;
      ctx!.font = "600 13px 'JetBrains Mono', monospace";
      ctx!.textAlign = "center";
      ctx!.textBaseline = "middle";
      ctx!.fillText(tgt.label, labelX, labelY);
    });

    // 4. Draw Digital Target Reference (Baseline 1.0 circle)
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
      ctx.strokeStyle = isLight ? "rgba(100, 116, 139, 0.45)" : "rgba(156, 163, 175, 0.45)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([3, 3]);
      ctx.stroke();
      ctx.fillStyle = isLight ? "rgba(100, 116, 139, 0.05)" : "rgba(156, 163, 175, 0.05)";
      ctx.fill();
      ctx.setLineDash([]);
    }

    // 5. Plot PARVEC Approximate Video Overlays
    const filmColors = ["#ef4444", "#f59e0b", "#8b5cf6"];
    selectedFilms.forEach((film, filmIdx) => {
      const color = filmColors[filmIdx % filmColors.length];
      const overlay = film.rendition?.approximateOverlay;
      if (!overlay) return;

      const values = overlay.values;
      const points: { x: number; y: number }[] = [];
      targets.forEach((tgt) => {
        const rad = degToRad(tgt.angleDeg);
        const key = tgt.name.toLowerCase() as keyof typeof values;
        const ratio = Math.max(0.15, values[key] ?? 1.0);
        const r = maxRadius * ratio;
        const px = centerX + Math.cos(rad) * r;
        const py = centerY - Math.sin(rad) * r;
        points.push({ x: px, y: py });
      });

      // Draw Polygon shape
      ctx!.beginPath();
      points.forEach((pt, i) => {
        if (i === 0) ctx!.moveTo(pt.x, pt.y);
        else ctx!.lineTo(pt.x, pt.y);
      });
      ctx!.closePath();

      // Translucent fill
      ctx!.fillStyle = color + "22";
      ctx!.fill();

      // Solid outline
      ctx!.strokeStyle = color;
      ctx!.lineWidth = 2.5;
      ctx!.stroke();

      // Vertex dots
      points.forEach((pt) => {
        ctx!.beginPath();
        ctx!.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
        ctx!.fillStyle = color;
        ctx!.fill();
        ctx!.strokeStyle = isLight ? "#ffffff" : "#0d0d12";
        ctx!.lineWidth = 1.5;
        ctx!.stroke();
      });
    });
  }

  $effect(() => {
    // Redraw whenever inputs change
    if (selectedFilms || showReference) {
      requestAnimationFrame(drawScope);
    }
  });

  onMount(() => {
    ctx = canvas?.getContext("2d") ?? null;
    drawScope();

    const handleResize = () => {
      requestAnimationFrame(drawScope);
    };

    const ro = typeof ResizeObserver !== "undefined" && canvas
      ? new ResizeObserver(() => requestAnimationFrame(drawScope))
      : null;
    if (ro && canvas) ro.observe(canvas);

    window.addEventListener("resize", handleResize);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", handleResize);
    };
  });
</script>

<div class="vectorscope-container">
  <header class="scope-header">
    <div class="header-titles">
      <h4>{$t.viewVectorscope}</h4>
      <p class="subtitle">{$t.viewVectorscopeDesc}</p>
    </div>
    <span class="polar-badge">Hue angle: 0°–360°</span>
  </header>

  {#if selectedFilms.length > 0 && overlayFilms.length === 0}
    <div class="vectorscope-notice">
      <div class="notice-icon" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      </div>
      <div class="notice-content">
        <strong>No source overlay available</strong>
        <p>
          None of the selected films have a transcribed source overlay.
          The 14 PARVEC study films have approximate visual transcriptions from the video; these are uncalibrated and not used for calculations.
        </p>
        <div class="notice-tips">
          Tip: Switch to the <strong>Profile estimates</strong> tab to view clearly labeled qualitative assumptions, or select a PARVEC film (e.g. CineStill 50D, Kodak Gold 200, Portra 400).
        </div>
      </div>
    </div>
  {:else if overlayFilms.length > 0 && withoutOverlayFilms.length > 0}
    <div class="vectorscope-notice subtle">
      <p>
        Plotting uncalibrated PARVEC visual transcriptions for <strong>{overlayFilms.map((f) => f.name).join(", ")}</strong>.
        {withoutOverlayFilms.map((f) => f.name).join(", ")} {withoutOverlayFilms.length === 1 ? "has" : "have"} no video vectorscope evidence (open Profile estimates to inspect labeled qualitative assumptions).
      </p>
    </div>
  {/if}

  <div class="canvas-wrapper">
    <!-- svelte-ignore a11y_no_interactive_element_to_noninteractive_role -->
    <canvas
      bind:this={canvas}
      role="img"
      aria-label="Vectorscope chromaticity polar scope"
      class="scope-canvas"
    ></canvas>
  </div>

  <div class="scope-legend">
    <div class="target-pills">
      {#each targets as tgt}
        <span class="target-pill" style="--tgt-color: {tgt.color}">
          <span class="pill-dot"></span>
          <strong>{tgt.label}</strong>: {tgt.name} ({tgt.angleDeg}°)
        </span>
      {/each}
    </div>
  </div>

  {#if overlayFilms.length > 0}
    <div class="film-chips">
      {#each overlayFilms as f, idx}
        {@const color = ["#ef4444", "#f59e0b", "#8b5cf6"][idx % 3]}
        <div class="film-chip">
          <span class="chip-dot" style="background: {color}"></span>
          <span class="chip-name">{f.name}</span>
          <span class="chip-badge">Approximate Video Overlay</span>
        </div>
      {/each}
    </div>
  {/if}

  <div class="geometry-note">
    <strong>Assumptions &amp; Limitations:</strong> Plotted shapes are uncalibrated 60° radial visual transcriptions of archived PARVEC Part 1 vectorscope frames anchored against UltraMax 400 (+7.15%) and Portra 400 (-18%). Hue-angle rotation (such as Harman Phoenix's red-to-orange and blue-to-cyan shifts) cannot be shown on fixed radial spokes, and raw SpyderCHECKR 24 patch tables remain unpublished.
  </div>
</div>

<style>
  .vectorscope-container {
    width: 100%;
    flex: 1 1 0;
    min-block-size: 0;
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
  }

  .scope-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 1rem;
    flex-shrink: 0;
  }

  .header-titles h4 {
    font-size: 0.98rem;
    font-weight: 700;
    color: var(--text-primary);
    margin: 0;
  }

  .header-titles .subtitle {
    font-size: 0.76rem;
    color: var(--text-muted);
    margin-top: 0.15rem;
  }

  .polar-badge {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.68rem;
    font-weight: 600;
    padding: 0.25rem 0.6rem;
    background: rgba(6, 182, 212, 0.12);
    color: var(--accent-secondary);
    border: 1px solid rgba(6, 182, 212, 0.25);
    border-radius: var(--radius-full);
    white-space: nowrap;
  }

  .canvas-wrapper {
    position: relative;
    width: 100%;
    flex: 1 1 0;
    min-block-size: 260px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: radial-gradient(circle at center, rgba(20, 20, 30, 0.7) 0%, rgba(10, 10, 15, 0.95) 100%);
    border-radius: var(--radius-lg);
    border: 1px solid var(--border-subtle);
    overflow: hidden;
    box-shadow: inset 0 0 40px rgba(0, 0, 0, 0.5);
  }

  :global(.light) .canvas-wrapper {
    background: radial-gradient(circle at center, rgba(248, 250, 252, 0.8) 0%, rgba(241, 245, 249, 0.95) 100%);
    box-shadow: inset 0 0 20px rgba(0, 0, 0, 0.04);
  }

  .scope-canvas {
    display: block;
    width: 100%;
    height: 100%;
  }

  .scope-legend {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 0.4rem;
    flex-shrink: 0;
  }

  .target-pills {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.4rem;
  }

  .target-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.72rem;
    font-family: 'JetBrains Mono', monospace;
    padding: 0.18rem 0.5rem;
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-full);
    color: var(--text-secondary);
  }

  .pill-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--tgt-color);
  }

  .film-chips {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.5rem;
  }

  .film-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.3rem 0.7rem;
    background: var(--bg-card);
    border: 1px solid var(--border-medium);
    border-radius: var(--radius-sm);
    font-size: 0.75rem;
  }

  .chip-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
  }

  .chip-name {
    font-weight: 600;
    color: var(--text-primary);
  }

  .chip-badge {
    font-size: 0.65rem;
    padding: 0.1rem 0.35rem;
    background: rgba(245, 158, 11, 0.14);
    color: var(--accent-warning);
    border: 1px solid rgba(245, 158, 11, 0.28);
    border-radius: 4px;
    font-weight: 500;
  }

  .vectorscope-notice {
    display: flex;
    align-items: flex-start;
    gap: 0.65rem;
    padding: 0.55rem 0.75rem;
    background: rgba(245, 158, 11, 0.08);
    border: 1px solid rgba(245, 158, 11, 0.25);
    border-radius: var(--radius-md);
    font-size: 0.78rem;
    flex-shrink: 0;
  }

  .vectorscope-notice.subtle {
    background: rgba(139, 92, 246, 0.08);
    border-color: rgba(139, 92, 246, 0.2);
    color: var(--text-secondary);
  }

  .notice-icon {
    color: var(--accent-warning);
    flex-shrink: 0;
    margin-top: 2px;
  }

  .notice-content strong {
    display: block;
    color: var(--accent-warning);
    margin-bottom: 0.25rem;
  }

  .notice-content p {
    color: var(--text-secondary);
    line-height: 1.5;
    margin: 0;
  }

  .notice-tips {
    margin-top: 0.4rem;
    font-size: 0.75rem;
    color: var(--text-muted);
  }

  .geometry-note {
    font-size: 0.73rem;
    color: var(--text-secondary);
    line-height: 1.45;
    padding: 0.55rem 0.75rem;
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    flex-shrink: 0;
  }

  .geometry-note strong {
    color: var(--text-secondary);
  }

  @media (max-width: 640px) {
    .canvas-wrapper {
      height: 300px;
    }
  }
</style>
