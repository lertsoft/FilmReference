<script lang="ts">
  import { onMount } from "svelte";
  import type { FilmStock } from "$lib/data/filmStocks";
  import { evidenceByFilmId } from "$lib/data/parvecEvidence";
  import { t } from "$lib/i18n";

  interface Props {
    selectedFilms: FilmStock[];
    showReference: boolean;
  }

  let { selectedFilms, showReference }: Props = $props();

  const verifiedFilms = $derived(selectedFilms.filter((f) => f.rendition?.approximateOverlay));
  const unverifiedFilms = $derived(selectedFilms.filter((f) => !f.rendition?.approximateOverlay));

  let canvas: HTMLCanvasElement;
  let ctx: CanvasRenderingContext2D | null = null;

  const filmColors = ["#ef4444", "#f59e0b", "#8b5cf6"];

  // Standard polar chromaticity vectorscope targets:
  // In polar math: 0 deg = East (+X), 90 deg = North (-Y in canvas), etc.
  // Standard video vectorscope alignment:
  // Red: ~0° (right), Yellow: ~60° (top-right), Green: ~120° (top-left),
  // Cyan: ~180° (left), Blue: ~240° (bottom-left), Magenta: ~300° (bottom-right).
  const targets = [
    { label: "R", angleDeg: 0, color: "#ef4444", name: "Red" },
    { label: "Y", angleDeg: 60, color: "#eab308", name: "Yellow" },
    { label: "G", angleDeg: 120, color: "#22c55e", name: "Green" },
    { label: "C", angleDeg: 180, color: "#06b6d4", name: "Cyan" },
    { label: "B", angleDeg: 240, color: "#3b82f6", name: "Blue" },
    { label: "M", angleDeg: 300, color: "#d946ef", name: "Magenta" },
  ];

  function getComputedColor(varName: string): string {
    return typeof window !== "undefined"
      ? getComputedStyle(document.documentElement).getPropertyValue(varName).trim()
      : "";
  }

  function drawVectorscope() {
    if (!canvas) return;
    ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dpr = window.devicePixelRatio || 1;

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const maxRadius = Math.min(width, height) / 2 - 45;

    const gridColor = getComputedColor("--chart-grid") || "rgba(255, 255, 255, 0.08)";
    const axisColor = getComputedColor("--chart-axis") || "rgba(255, 255, 255, 0.12)";
    const textMuted = getComputedColor("--text-muted") || "#6b6b75";

    // Clear
    ctx.clearRect(0, 0, width, height);

    // Draw concentric range rings (25%, 50%, 75%, 100%)
    const rings = [0.25, 0.5, 0.75, 1.0];
    rings.forEach((ratio, idx) => {
      ctx!.beginPath();
      ctx!.arc(centerX, centerY, maxRadius * ratio, 0, Math.PI * 2);
      ctx!.strokeStyle = idx === rings.length - 1 ? "rgba(255, 255, 255, 0.35)" : gridColor;
      ctx!.lineWidth = idx === rings.length - 1 ? 1.5 : 1;
      ctx!.stroke();
    });

    // Crosshairs
    ctx.beginPath();
    ctx.moveTo(centerX - maxRadius, centerY);
    ctx.lineTo(centerX + maxRadius, centerY);
    ctx.moveTo(centerX, centerY - maxRadius);
    ctx.lineTo(centerX, centerY + maxRadius);
    ctx.strokeStyle = axisColor;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Center origin dot (neutral white / gray)
    ctx.beginPath();
    ctx.arc(centerX, centerY, 3, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
    ctx.fill();

    // Draw target boxes & labels
    targets.forEach((tgt) => {
      const rad = (tgt.angleDeg * Math.PI) / 180;
      // In canvas: +Y is down, so invert sin for Cartesian orientation
      const targetX = centerX + Math.cos(rad) * maxRadius;
      const targetY = centerY - Math.sin(rad) * maxRadius;

      // Tick mark perpendicular to radial line
      const tickLen = 6;
      const normalAngle = rad + Math.PI / 2;
      ctx!.beginPath();
      ctx!.moveTo(
        targetX - Math.cos(normalAngle) * tickLen,
        targetY + Math.sin(normalAngle) * tickLen
      );
      ctx!.lineTo(
        targetX + Math.cos(normalAngle) * tickLen,
        targetY - Math.sin(normalAngle) * tickLen
      );
      ctx!.strokeStyle = tgt.color;
      ctx!.lineWidth = 2;
      ctx!.stroke();

      // Axis label
      const labelDistance = maxRadius + 22;
      const labelX = centerX + Math.cos(rad) * labelDistance;
      const labelY = centerY - Math.sin(rad) * labelDistance;

      ctx!.fillStyle = tgt.color;
      ctx!.font = "600 12px 'JetBrains Mono', monospace";
      ctx!.textAlign = "center";
      ctx!.textBaseline = "middle";
      ctx!.fillText(tgt.label, labelX, labelY);
    });

    // If Reference Target Baseline enabled: draw reference circle
    if (showReference) {
      ctx.beginPath();
      ctx.arc(centerX, centerY, maxRadius * 0.7, 0, Math.PI * 2);
      ctx.strokeStyle = "#6b7280";
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Draw film vectors from origin
    selectedFilms.forEach((film, filmIndex) => {
      const overlay = film.rendition?.approximateOverlay;
      if (!overlay) return;

      const color = filmColors[filmIndex];
      const hueKeys = ["red", "yellow", "green", "cyan", "blue", "magenta"] as const;

      // Draw radiated vector spokes matching PARVEC's vectorscope style
      targets.forEach((tgt, tIdx) => {
        const key = hueKeys[tIdx];
        const ratio = overlay.values[key]; // relative to reference
        const rad = (tgt.angleDeg * Math.PI) / 180;
        const radius = Math.min(maxRadius * 1.1, maxRadius * 0.7 * ratio);

        const pointX = centerX + Math.cos(rad) * radius;
        const pointY = centerY - Math.sin(rad) * radius;

        // Spoke line
        ctx!.beginPath();
        ctx!.moveTo(centerX, centerY);
        ctx!.lineTo(pointX, pointY);
        ctx!.strokeStyle = color;
        ctx!.globalAlpha = 0.55;
        ctx!.lineWidth = 1.8;
        ctx!.stroke();
        ctx!.globalAlpha = 1.0;

        // End node
        ctx!.beginPath();
        ctx!.arc(pointX, pointY, 4.5, 0, Math.PI * 2);
        ctx!.fillStyle = color;
        ctx!.fill();
        ctx!.beginPath();
        ctx!.arc(pointX, pointY, 1.5, 0, Math.PI * 2);
        ctx!.fillStyle = "#ffffff";
        ctx!.fill();
      });

      // Connect nodes into an envelope polygon with dashed stroke
      ctx!.beginPath();
      targets.forEach((tgt, tIdx) => {
        const key = hueKeys[tIdx];
        const ratio = overlay.values[key];
        const rad = (tgt.angleDeg * Math.PI) / 180;
        const radius = Math.min(maxRadius * 1.1, maxRadius * 0.7 * ratio);
        const px = centerX + Math.cos(rad) * radius;
        const py = centerY - Math.sin(rad) * radius;
        if (tIdx === 0) ctx!.moveTo(px, py);
        else ctx!.lineTo(px, py);
      });
      ctx!.closePath();
      ctx!.fillStyle = color;
      ctx!.globalAlpha = 0.08;
      ctx!.fill();
      ctx!.globalAlpha = 1.0;
      ctx!.strokeStyle = color;
      ctx!.setLineDash([3, 3]);
      ctx!.lineWidth = 1;
      ctx!.stroke();
      ctx!.setLineDash([]);
    });
  }

  onMount(() => {
    ctx = canvas.getContext("2d");
    drawVectorscope();

    const resizeObserver = new ResizeObserver(() => drawVectorscope());
    resizeObserver.observe(canvas);

    const themeObserver = new MutationObserver(() => drawVectorscope());
    themeObserver.observe(document.documentElement, { attributes: true });

    return () => {
      resizeObserver.disconnect();
      themeObserver.disconnect();
    };
  });

  $effect(() => {
    selectedFilms;
    showReference;
    drawVectorscope();
  });
</script>

<div class="vectorscope-container">
  <header class="scope-header">
    <div>
      <h4>{$t.viewVectorscope}</h4>
      <p class="subtitle">{$t.viewVectorscopeDesc}</p>
    </div>
    <span class="polar-badge">Polar Reticle (0°–360°)</span>
  </header>

  {#if selectedFilms.length > 0 && verifiedFilms.length === 0}
    <div class="vectorscope-notice">
      <div class="notice-icon" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      </div>
      <div class="notice-content">
        <strong>Vectorscope Requires Verified Evidence</strong>
        <p>
          Vectorscope chromaticity plotting is strictly preserved for film stocks with empirical laboratory or calibrated video evidence (such as the 14 PARVEC study films).
          None of the currently selected films have verified video vectorscope evidence.
        </p>
        <div class="notice-tips">
          Tip: Switch to the <strong>Assumption</strong> tab above to view their 6-axis color profiles, or select a tested film (e.g. Kodak Gold 200, Portra 400, CineStill 50D).
        </div>
      </div>
    </div>
  {:else if verifiedFilms.length > 0 && unverifiedFilms.length > 0}
    <div class="vectorscope-notice subtle">
      <p>
        Plotting verified vectorscope data for <strong>{verifiedFilms.map(f => f.name).join(", ")}</strong>.
        {unverifiedFilms.map(f => f.name).join(", ")} {unverifiedFilms.length === 1 ? "is" : "are"} spec-only without video vectorscope evidence (switch to Assumption tab to view 6-axis profiles).
      </p>
    </div>
  {/if}

  <div class="canvas-wrapper">
    <!-- svelte-ignore a11y_no_interactive_element_to_noninteractive_role -->
    <canvas
      bind:this={canvas}
      role="img"
      aria-label="Polar chromaticity vectorscope displaying color vector positions for selected film stocks."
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

  <!-- Source Evidence Frames Bar -->
  <div class="evidence-callouts">
    {#each selectedFilms as film, i}
      {@const evidence = evidenceByFilmId.get(film.id)}
      <div class="film-evidence-card" style="border-left-color: {filmColors[i]}">
        <div class="evidence-info">
          <span class="film-name">{film.name}</span>
          {#if evidence}
            <span class="timestamp-tag">Archived Frame: {evidence.timestampLabel}</span>
          {:else}
            <span class="timestamp-tag muted">Spec-only · No video scope</span>
          {/if}
        </div>
        {#if evidence}
          <a
            class="video-deeplink"
            href={evidence.deepLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            Watch scope at {evidence.timestampLabel} ↗
          </a>
        {/if}
      </div>
    {/each}
  </div>

  <div class="geometry-note">
    <strong>Color Geometry Note:</strong> Unlike 1-dimensional saturation metrics, a vectorscope tracks chromaticity in polar coordinates $(r, \theta)$. Radial distance from center reflects chroma saturation, while angular rotation reflects hue shifts (e.g. warm skin-tone deflection).
  </div>
</div>

<style>
  .vectorscope-container {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .scope-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid var(--border-subtle);
    padding-bottom: 0.75rem;
  }

  .scope-header h4 {
    font-size: 0.95rem;
    font-weight: 600;
    margin: 0 0 0.2rem;
  }

  .subtitle {
    font-size: 0.75rem;
    color: var(--text-secondary);
    margin: 0;
  }

  .polar-badge {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.65rem;
    padding: 0.2rem 0.5rem;
    background: rgba(6, 182, 212, 0.12);
    color: var(--accent-secondary);
    border: 1px solid rgba(6, 182, 212, 0.25);
    border-radius: 9999px;
  }

  .canvas-wrapper {
    position: relative;
    width: 100%;
    height: clamp(340px, 45vh, 460px);
    display: flex;
    align-items: center;
    justify-content: center;
    background: radial-gradient(circle at center, rgba(20, 20, 30, 0.6) 0%, rgba(10, 10, 15, 0.9) 100%);
    border-radius: 12px;
    border: 1px solid var(--border-subtle);
    overflow: hidden;
  }

  canvas {
    width: 100%;
    height: 100%;
  }

  .scope-legend {
    display: flex;
    justify-content: center;
  }

  .target-pills {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.5rem;
  }

  .target-pill {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.68rem;
    font-family: 'JetBrains Mono', monospace;
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    padding: 0.2rem 0.5rem;
    border-radius: 6px;
    color: var(--text-secondary);
  }

  .pill-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--tgt-color);
  }

  .vectorscope-notice {
    display: flex;
    gap: 0.75rem;
    padding: 0.85rem 1rem;
    background: rgba(245, 158, 11, 0.08);
    border: 1px solid rgba(245, 158, 11, 0.25);
    border-radius: 8px;
    font-size: 0.82rem;
    color: var(--text-primary);
  }

  .vectorscope-notice.subtle {
    background: rgba(255, 255, 255, 0.03);
    border-color: var(--border-subtle);
    color: var(--text-secondary);
    padding: 0.6rem 0.85rem;
    font-size: 0.76rem;
  }

  .vectorscope-notice p {
    margin: 0.25rem 0 0;
    line-height: 1.45;
    color: var(--text-secondary);
  }

  .notice-tips {
    margin-top: 0.4rem;
    font-size: 0.76rem;
    color: var(--text-muted);
  }

  .notice-icon {
    color: #f59e0b;
    flex-shrink: 0;
    margin-top: 2px;
  }

  .evidence-callouts {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 0.75rem;
  }

  .film-evidence-card {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-left: 3px solid var(--film-accent, var(--accent-primary));
    padding: 0.65rem 0.85rem;
    border-radius: 6px;
    font-size: 0.75rem;
  }

  .evidence-info {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
  }

  .film-name {
    font-weight: 600;
    color: var(--text-primary);
  }

  .timestamp-tag {
    font-size: 0.65rem;
    font-family: 'JetBrains Mono', monospace;
    color: var(--text-muted);
  }

  .timestamp-tag.muted {
    font-style: italic;
  }

  .video-deeplink {
    font-size: 0.68rem;
    color: var(--accent-primary);
    text-decoration: none;
    white-space: nowrap;
  }

  .video-deeplink:hover {
    text-decoration: underline;
  }

  .geometry-note {
    font-size: 0.68rem;
    color: var(--text-muted);
    line-height: 1.5;
    border-top: 1px solid var(--border-subtle);
    padding-top: 0.75rem;
  }
</style>
