<script lang="ts">
  import SeoHead from "$lib/components/SeoHead.svelte";
  import {
    researchFilmById,
    researchDate,
    relationshipByFilmId,
    resolutionInputs,
    getResearchDocuments,
    getCandidateDocuments,
    publicDocumentPath,
    documentationSummary,
    resolutionSummary,
    inputLabel,
    calculateSampling,
    formatRange,
    sourcesForFilm,
    sourcePageUrl,
    getDocumentCapability,
  } from "$lib/data/filmResearch";
  import { filmStocks, formatMeasurement } from "$lib/data/filmStocks";
  import { getAssumptionProfile } from "$lib/data/assumptionProfiles";
  import { sourceById } from "$lib/data/sources";
  import { getFilmDocumentation, getSupplementalDocuments } from "$lib/data/datasheetAudit";
  import FilmFamilyExplorer from "$lib/components/FilmFamilyExplorer.svelte";
  import SiteFooter from "$lib/components/SiteFooter.svelte";
  import { openFeedback } from "$lib/feedback.svelte";
  import "$lib/components/research.css";

  let { data }: { data: { filmId: string } } = $props();
  const film = $derived(researchFilmById.get(data.filmId)!);
  const catalogFilm = $derived(filmStocks.find((f) => f.id === film.id));
  const colorProfile = $derived(getAssumptionProfile(film.id));
  const relation = $derived(relationshipByFilmId.get(film.id));
  const docs = $derived(getResearchDocuments(film.id));
  const primaryDoc = $derived(docs.find((d) => publicDocumentPath(d.repositoryPath)));
  const supplementalDocs = $derived(
    getSupplementalDocuments(film.id).filter((doc) => !docs.some((own) => own.id === doc.id)),
  );
  const candidates = $derived(
    getCandidateDocuments(film.id).filter((d) => !docs.some((own) => own.id === d.id)),
  );
  const inputs = $derived(resolutionInputs.filter((i) => i.filmId === film.id));
  const references = $derived(sourcesForFilm(film.id));
  const documentation = $derived(getFilmDocumentation(film.id));

  let zoomImage: { src: string; alt: string } | null = $state(null);
  let zoomDialogEl: HTMLDialogElement | undefined = $state();

  const hueChannels = [
    { key: "red" as const, label: "Red", code: "R", color: "var(--film-red)" },
    { key: "yellow" as const, label: "Yellow", code: "Y", color: "var(--film-yellow)" },
    { key: "green" as const, label: "Green", code: "G", color: "var(--film-green)" },
    { key: "cyan" as const, label: "Cyan", code: "C", color: "var(--film-cyan)" },
    { key: "blue" as const, label: "Blue", code: "B", color: "var(--film-blue)" },
    { key: "magenta" as const, label: "Magenta", code: "M", color: "var(--film-magenta)" },
  ];

  function openZoom(src: string, alt: string) {
    zoomImage = { src, alt };
    zoomDialogEl?.showModal();
  }

  function closeZoom() {
    zoomDialogEl?.close();
    zoomImage = null;
  }
</script>

<SeoHead
  title={`${film.name} Datasheets & Resolution | Film Color Reference`}
  description={`Find ${film.name} technical datasheets, ${film.process} processing details, base film links, and resolution estimates.`}
/>

<div class="research-workbench">
  <main id="main-content">
    <!-- Technical Datasheet Hero -->
    <section class="dossier-hero">
      <div class="hero-main">
        {#if film.image}
          <img
            src={film.image}
            alt={`${film.name} film packaging`}
            width="68"
            height="68"
            class="hero-packaging"
          />
        {:else}
          <span class="hero-monogram" aria-hidden="true">{film.name.slice(0, 2).toUpperCase()}</span>
        {/if}

        <div class="hero-copy">
          <div class="hero-title-row">
            <h1>{film.name}</h1>
            <span class="detail-badge">{film.scope === "catalog" ? "Color catalog" : "Reference film"}</span>
          </div>
          <p class="hero-meta-line mono">
            {film.manufacturer} · {catalogFilm ? `${catalogFilm.speed.label} · ` : ""}{film.process} · Updated {researchDate}
          </p>
          <p class="hero-desc">{film.description}</p>
        </div>
      </div>

      <div class="hero-action-bar">
        {#if primaryDoc && publicDocumentPath(primaryDoc.repositoryPath)}
          <a
            class="hero-btn-primary"
            href={publicDocumentPath(primaryDoc.repositoryPath)}
            download
          >
            Download PDF ({(primaryDoc.fileSizeBytes / 1024).toFixed(0)} KB)
          </a>
          <a
            class="hero-btn-secondary"
            href={publicDocumentPath(primaryDoc.repositoryPath)}
            target="_blank"
            rel="noreferrer"
          >
            View PDF ↗
          </a>
        {/if}
        {#if catalogFilm}
          <a class="hero-btn-secondary" href={`/?film=${film.id}`}>
            Compare color →
          </a>
        {/if}
        <a class="hero-btn-secondary" href={`/research?view=resolution&film1=${film.id}`}>
          Compare resolution →
        </a>
      </div>

      <dl class="detail-specs">
        <div>
          <dt>Process</dt>
          <dd class="mono">{film.process}</dd>
        </div>
        {#if catalogFilm}
          <div>
            <dt>Speed</dt>
            <dd class="mono">{catalogFilm.speed.label}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>{catalogFilm.lifecycle}</dd>
          </div>
        {/if}
        <div>
          <dt>Formats</dt>
          <dd>{film.formats.length ? film.formats.join(", ") : "Varies / not listed"}</dd>
        </div>
        <div>
          <dt>Version / edition</dt>
          <dd>{film.generation ?? "Standard / not specified"}</dd>
        </div>
      </dl>
    </section>

    <dl class="detail-statuses">
      <div>
        <dt>DATASHEET</dt>
        <dd>{documentationSummary(film.id)}</dd>
      </div>
      <div>
        <dt>BASE FILM</dt>
        <dd>{relation?.label ?? "None recorded"}</dd>
      </div>
      <div>
        <dt>RESOLUTION</dt>
        <dd>{resolutionSummary(film.id)}</dd>
      </div>
    </dl>

    <nav class="detail-nav" aria-label="Film research sections">
      <a href="#documents">Datasheets</a>
      {#if colorProfile || catalogFilm?.rendition}
        <a href="#color">Color profile</a>
      {/if}
      <a href="#resolution">Resolution</a>
      <a href="#relationship">Film family</a>
      <a href="#sources">Sources ({references.length})</a>
    </nav>

    <!-- Datasheets -->
    <section id="documents">
      <div class="section-heading">
        <div>
          <h2>Technical sheets &amp; guides</h2>
          {#if documentation}
            <p class="section-sub">{documentation.reason}</p>
          {/if}
        </div>
      </div>

      {#each docs as doc}
        <article class="document-card">
          <div class="doc-meta-top">
            <span class="source-type-tag">{doc.kind.replaceAll("-", " ")}</span>
            <span class="fine mono">{doc.pageCount} pages · Checked {doc.verifiedAt}</span>
          </div>
          <h3>{doc.title}</h3>
          {#if getDocumentCapability(doc.id)}
            <p>
              <strong>Resolution data in PDF:</strong>
              {getDocumentCapability(doc.id)!.calculationCapability.replaceAll("-", " ")}. {getDocumentCapability(doc.id)!.reviewNotes}
            </p>
          {/if}
          <p class="fine">
            {doc.publisher} · {doc.hosting === "manufacturer" ? "Official manufacturer PDF" : `Source: ${doc.hosting}`}
          </p>
          <div class="document-actions">
            {#if publicDocumentPath(doc.repositoryPath)}
              <a href={publicDocumentPath(doc.repositoryPath)} target="_blank" rel="noreferrer">View PDF ↗</a>
              <a href={publicDocumentPath(doc.repositoryPath)} download>Download PDF</a>
            {/if}
            <a href={doc.sourceUrl} target="_blank" rel="noreferrer">Original source ↗</a>
          </div>
          <details>
            <summary>File verification &amp; SHA-256</summary>
            <p class="fine">
              Dates reflect link verification rather than original PDF publication date. Check inside the PDF for revision codes.
            </p>
            <p class="fine mono">SHA-256: {doc.sha256}</p>
          </details>
        </article>
      {:else}
        <p class="empty-message">
          No official downloadable PDF is archived for this film yet. Checked manufacturer pages are listed under Sources below.
        </p>
      {/each}

      {#if supplementalDocs.length}
        <h3 class="sub-section-title">Extra manufacturer guides</h3>
        {#each supplementalDocs as doc}
          <article class="document-card">
            <div class="doc-meta-top">
              <span class="source-type-tag">{doc.kind.replaceAll("-", " ")}</span>
              <span class="fine mono">{doc.pageCount} pages · Checked {doc.verifiedAt}</span>
            </div>
            <h3>{doc.title}</h3>
            <p class="fine">{doc.publisher}</p>
            <div class="document-actions">
              {#if publicDocumentPath(doc.repositoryPath)}
                <a href={publicDocumentPath(doc.repositoryPath)} target="_blank" rel="noreferrer">View PDF ↗</a>
                <a href={publicDocumentPath(doc.repositoryPath)} download>Download PDF</a>
              {/if}
              <a href={doc.sourceUrl} target="_blank" rel="noreferrer">Original source ↗</a>
            </div>
          </article>
        {/each}
      {/if}

      {#if candidates.length}
        <h3 class="sub-section-title">Related base-film sheets</h3>
        <p class="fine">These documents cover the confirmed or suspected parent emulsion—not a direct retail datasheet for {film.name}.</p>
        {#each candidates as doc}
          <article class="document-card">
            <span class="pill" class:established={relation?.established} class:proposed={!relation?.established}>
              {relation?.established ? "Confirmed base film" : "Suspected base film"}
            </span>
            <h3 style="margin-top:0.45rem;">{doc.title}</h3>
            {#if getDocumentCapability(doc.id)}
              <p>
                <strong>Resolution data in PDF:</strong>
                {getDocumentCapability(doc.id)!.calculationCapability.replaceAll("-", " ")}. {getDocumentCapability(doc.id)!.reviewNotes}
              </p>
            {/if}
            <p class="fine">{doc.publisher} · {doc.kind.replaceAll("-", " ")} · {doc.pageCount} pages</p>
            <div class="document-actions">
              {#if publicDocumentPath(doc.repositoryPath)}
                <a href={publicDocumentPath(doc.repositoryPath)} target="_blank" rel="noreferrer">View reference PDF ↗</a>
                <a href={publicDocumentPath(doc.repositoryPath)} download>Download reference PDF</a>
              {/if}
              <a href={doc.sourceUrl} target="_blank" rel="noreferrer">Original source ↗</a>
            </div>
          </article>
        {/each}
      {/if}
    </section>

    <!-- Embedded Color Profile Summary (Eliminates Context Switching) -->
    {#if colorProfile || catalogFilm?.rendition}
      <section id="color">
        <div class="section-heading">
          <div>
            <h2>Color profile &amp; saturation summary</h2>
            <p class="section-sub">
              {colorProfile ? `${colorProfile.label} relative to 1.0× digital target.` : "Color notes recorded for this stock."}
            </p>
          </div>
          <a href={`/?film=${film.id}`}>Open in interactive vectorscope →</a>
        </div>

        <div class="color-summary-grid">
          {#if colorProfile}
            <article class="detail-input">
              <div class="doc-meta-top">
                <h3>6-Color Saturation Shape</h3>
                <span class="pill">{colorProfile.label}</span>
              </div>
              <p class="fine">{colorProfile.summary}</p>
              <div class="detail-hue-bars">
                {#each hueChannels as ch}
                  {@const val = colorProfile.values[ch.key]}
                  <div class="detail-hue-row">
                    <span class="mono" style="color: {ch.color}; font-weight: 700;">{ch.code}</span>
                    <div class="detail-hue-track">
                      <div class="detail-hue-ref" aria-hidden="true"></div>
                      <div
                        class="detail-hue-fill"
                        style="width: {Math.min(100, (val / 1.6) * 100)}%; background: {ch.color}"
                      ></div>
                    </div>
                    <span class="mono tabular-nums">{val.toFixed(2)}×</span>
                  </div>
                {/each}
              </div>
            </article>
          {/if}

          <article class="detail-input">
            <h3>PARVEC Reported Saturation Delta</h3>
            {#if catalogFilm?.rendition?.overallSaturationDelta}
              {@const metric = catalogFilm.rendition.overallSaturationDelta}
              <strong class="tabular-nums">{formatMeasurement(metric)}</strong>
              <p>{catalogFilm.rendition.summary}</p>
              {#if typeof metric.timestampSeconds === "number"}
                <a
                  href={`${sourceById.get(metric.sourceId)?.url}&t=${metric.timestampSeconds}s`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Watch PARVEC video at {Math.floor(metric.timestampSeconds / 60)}:{String(metric.timestampSeconds % 60).padStart(2, "0")} ↗
                </a>
              {/if}
            {:else if catalogFilm?.rendition}
              <p>{catalogFilm.rendition.summary}</p>
              <p class="fine">No aggregate percentage reported in Part 1; visual vectorscope shape available in Compare.</p>
            {:else}
              <p class="fine">No PARVEC Part 1 measurement for this stock yet; 6-color shape is a qualitative datasheet/brand estimate.</p>
            {/if}
          </article>
        </div>
      </section>
    {/if}

    <!-- Resolution -->
    <section id="resolution">
      <div class="section-heading">
        <div>
          <h2>Sharpness &amp; megapixel estimates</h2>
          <p class="section-sub">
            35mm frame (36 × 24 mm) using ideal 2× Nyquist sampling on published MTF curves; ranges span RGB layers.
          </p>
        </div>
        <a href={`/research?view=resolution&film1=${film.id}`}>Compare in playground →</a>
      </div>

      <div class="detail-inputs">
        {#each inputs as input}
          <article class="detail-input">
            <span class="pill">
              {input.proxy
                ? "Base-film estimate"
                : input.derivation === "manufacturer-published-number"
                  ? "Published figure"
                  : "Read from MTF graph"}
            </span>
            <h3>{inputLabel(input)}</h3>
            <strong class="tabular-nums">
              ~{formatRange(input.cyclesPerMmRange.map((r) => calculateSampling(r, 36, 24)!.megapixels))} MP
            </strong>
            <p class="mono">{formatRange(input.cyclesPerMmRange)} cycles/mm · 36 × 24 mm</p>
            <p>{input.processingConditions}</p>
            {#if input.proxyConditions}
              <p class="fine">{input.proxyConditions}</p>
            {/if}
            <a href={sourcePageUrl(input)} target="_blank" rel="noreferrer">
              {input.page ? `Open source PDF (page ${input.page})` : "Open source page"} ↗
            </a>
            <details>
              <summary>Math &amp; units</summary>
              <p><code>MP = 36 × 24 × (2 × R)² / 1,000,000</code></p>
              <p>
                Original unit: {input.originalUnit}. {input.unitInterpretation ?? "Spatial frequency from labeled MTF axis."}
              </p>
              <p>Method: {input.derivation.replaceAll("-", " ")}. Graph-digitized readings are approximate.</p>
              {#if input.missingLayersReason}
                <p>{input.missingLayersReason}</p>
              {/if}
            </details>
          </article>
        {:else}
          <p class="empty-message">
            No resolution data recorded for this film yet. {relation?.targetIds.length
              ? "Try a what-if comparison using the suspected base film in the resolution playground."
              : "ISO and grain granularity alone cannot be converted into an MTF resolution number."}
          </p>
        {/each}
      </div>

      {#if inputs.some((i) => i.evidenceFile)}
        <details class="mtf-audit-box">
          <summary>Inspect annotated MTF chart excerpts (click image to zoom)</summary>
          <p class="fine">
            Annotated excerpts mark where 50% and 10% modulation thresholds were read from manufacturer MTF graphs.
          </p>
          <div class="audit-thumb-grid">
            <button
              type="button"
              class="audit-zoom-btn"
              onclick={() =>
                openZoom(
                  "/research-assets/mtf-chart-audit.webp",
                  "Twelve source MTF chart excerpts with approximate 50 percent threshold readings",
                )}
            >
              <img
                src="/research-assets/mtf-chart-audit.webp"
                width="1500"
                height="2100"
                decoding="async"
                alt="Twelve source MTF chart excerpts with approximate 50 percent threshold readings"
                loading="lazy"
              />
              <span>Zoom MTF50 audit sheet ↗</span>
            </button>
            <button
              type="button"
              class="audit-zoom-btn"
              onclick={() =>
                openZoom(
                  "/research-assets/additional-mtf-audit.webp",
                  "Additional source chart excerpts showing MTF50 readings and visible partial MTF10 crossings",
                )}
            >
              <img
                src="/research-assets/additional-mtf-audit.webp"
                width="1500"
                height="1740"
                decoding="async"
                alt="Additional source chart excerpts showing MTF50 readings and visible partial MTF10 crossings"
                loading="lazy"
              />
              <span>Zoom additional MTF10/50 sheet ↗</span>
            </button>
          </div>
        </details>
      {/if}
    </section>

    <!-- Film Family -->
    <section id="relationship">
      <div class="section-heading">
        <div>
          <h2>Base film &amp; respools</h2>
        </div>
      </div>
      <FilmFamilyExplorer filmId={film.id} />
    </section>

    <!-- Sources -->
    <section id="sources">
      <div class="section-heading">
        <div>
          <h2>Sources &amp; verification notes</h2>
        </div>
      </div>
      {#if relation?.nextEvidence}
        <p><strong>What would confirm this:</strong> {relation.nextEvidence}</p>
      {/if}
      {#each references as source}
        <article class="research-source">
          <div class="doc-meta-top">
            <span class="source-type-tag">{source.type.replaceAll("-", " ")}</span>
            <span class="fine mono">Checked {source.checkedAt}</span>
          </div>
          <h3><a href={source.url} target="_blank" rel="noreferrer">{source.title} ↗</a></h3>
          <p>{source.finding}</p>
        </article>
      {:else}
        <p class="fine">No extra sources listed.</p>
      {/each}

      <div class="feedback-callout">
        <p>Have a newer datasheet for {film.name}, or spot something wrong here?</p>
        <button
          type="button"
          class="feedback-callout-btn"
          onclick={() =>
            openFeedback({
              topic: "fix",
              contextLabel: film.name,
              pagePath: `/research/films/${film.id}`,
            })}
        >
          Suggest a fix for {film.name} →
        </button>
      </div>
    </section>
  </main>
</div>

<!-- Lightbox Dialog for MTF Audit Images -->
<dialog
  bind:this={zoomDialogEl}
  class="zoom-dialog"
  aria-label="Enlarged MTF chart excerpt"
  onclick={(e) => {
    if (e.target === zoomDialogEl) closeZoom();
  }}
>
  {#if zoomImage}
    <div class="zoom-header">
      <span>{zoomImage.alt}</span>
      <button type="button" class="zoom-close" onclick={closeZoom} aria-label="Close zoom view">
        Close (Esc)
      </button>
    </div>
    <div class="zoom-body">
      <img src={zoomImage.src} alt={zoomImage.alt} />
    </div>
  {/if}
</dialog>

<SiteFooter topic="fix" contextLabel={film.name} pagePath={`/research/films/${film.id}`} />

<style>
  .dossier-hero {
    padding: 1rem 0 1.25rem;
    border-bottom: 1px solid var(--border-subtle);
  }

  .hero-main {
    display: flex;
    align-items: flex-start;
    gap: 1.1rem;
  }

  .hero-packaging,
  .hero-monogram {
    width: 68px;
    height: 68px;
    border-radius: 10px;
    background: var(--bg-card);
    border: 1px solid var(--border-medium);
    flex-shrink: 0;
  }

  .hero-packaging {
    object-fit: contain;
    padding: 4px;
  }

  .hero-monogram {
    display: grid;
    place-items: center;
    font-family: var(--font-mono);
    font-size: 1.05rem;
    font-weight: 700;
    color: var(--text-muted);
  }

  .hero-copy {
    flex: 1;
    min-width: 0;
  }

  .hero-title-row {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.6rem;
  }

  .hero-title-row h1 {
    font-size: 1.85rem;
    line-height: 1.15;
    margin: 0;
  }

  .detail-badge {
    font-size: 0.7rem;
    font-family: var(--font-mono);
    padding: 0.16rem 0.55rem;
    background: var(--bg-secondary);
    color: var(--text-secondary);
    border: 1px solid var(--border-medium);
    border-radius: var(--radius-full);
  }

  .hero-meta-line {
    font-size: 0.78rem !important;
    color: var(--text-muted) !important;
    margin: 0.3rem 0 0 !important;
  }

  .hero-desc {
    max-width: 70ch;
    margin: 0.55rem 0 0 !important;
  }

  .hero-action-bar {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-top: 1rem;
  }

  .hero-btn-primary,
  .hero-btn-secondary {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 36px;
    padding: 0.42rem 0.85rem;
    border-radius: var(--radius-sm);
    font-size: 0.8rem;
    font-weight: 600;
    text-decoration: none;
  }

  .hero-btn-primary {
    background: var(--accent-primary);
    color: var(--accent-primary-ink) !important;
  }

  .hero-btn-primary:hover {
    background: var(--accent-primary-hover);
  }

  .hero-btn-secondary {
    background: var(--bg-card);
    border: 1px solid var(--border-medium);
    color: var(--text-primary) !important;
  }

  .hero-btn-secondary:hover {
    background: var(--bg-card-hover);
    border-color: var(--border-strong);
  }

  .detail-specs {
    display: flex;
    flex-wrap: wrap;
    gap: 0.85rem 2rem;
    margin-top: 1.15rem;
    padding-top: 1rem;
    border-top: 1px solid var(--border-subtle);
  }

  .detail-specs dt {
    font-family: var(--font-mono);
    font-size: 0.67rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-muted);
  }

  .detail-specs dd {
    font-size: 0.84rem;
    font-weight: 500;
    color: var(--text-primary);
    margin-top: 0.15rem;
  }

  .detail-nav {
    position: sticky;
    top: var(--site-header-height, 54px);
    z-index: 20;
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem 1rem;
    background: var(--chrome-bg);
    border-bottom: 1px solid var(--border-subtle);
    padding: 0.45rem 0;
    margin-bottom: 1.5rem;
    font-size: 0.82rem;
  }

  .detail-nav a {
    padding: 0.25rem 0;
    color: var(--text-secondary);
    font-weight: 500;
  }

  .detail-nav a:hover {
    color: var(--accent-primary);
  }

  .doc-meta-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin-bottom: 0.3rem;
  }

  .sub-section-title {
    margin: 1.5rem 0 0.45rem !important;
  }

  .color-summary-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.85rem;
  }

  .detail-hue-bars {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    margin-top: 0.35rem;
  }

  .detail-hue-row {
    display: grid;
    grid-template-columns: 18px minmax(0, 1fr) 44px;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.76rem;
  }

  .detail-hue-track {
    position: relative;
    height: 8px;
    background: var(--bg-elevated);
    border-radius: var(--radius-full);
    overflow: hidden;
  }

  .detail-hue-ref {
    position: absolute;
    left: 62.5%;
    top: 0;
    bottom: 0;
    width: 1px;
    background: var(--border-strong);
    z-index: 2;
  }

  .detail-hue-fill {
    height: 100%;
    border-radius: var(--radius-full);
  }

  .mtf-audit-box {
    margin-top: 1.15rem !important;
    padding: 0.85rem 1rem;
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
  }

  .audit-thumb-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.85rem;
    margin-top: 0.75rem;
  }

  .audit-zoom-btn {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    padding: 0.55rem;
    background: var(--bg-secondary) !important;
    border: 1px solid var(--border-subtle) !important;
    border-radius: var(--radius-md);
    text-align: left;
  }

  .audit-zoom-btn img {
    width: 100%;
    height: 220px;
    object-fit: cover;
    object-position: top;
    border-radius: var(--radius-sm);
  }

  .audit-zoom-btn span {
    font-size: 0.76rem;
    font-weight: 600;
    color: var(--accent-primary);
  }

  .zoom-dialog {
    margin: auto;
    max-width: min(1100px, 94vw);
    max-height: 92dvh;
    width: 100%;
    border: 1px solid var(--border-medium);
    border-radius: var(--radius-lg);
    background: var(--bg-secondary);
    color: var(--text-primary);
    padding: 0;
    overflow: hidden;
  }

  .zoom-dialog::backdrop {
    background: rgba(10, 10, 9, 0.78);
  }

  .zoom-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.75rem 1rem;
    border-bottom: 1px solid var(--border-subtle);
    font-size: 0.82rem;
    color: var(--text-secondary);
  }

  .zoom-close {
    font-family: var(--font-mono);
    font-size: 0.74rem;
    padding: 0.3rem 0.65rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-medium);
    background: var(--bg-card);
    color: var(--text-primary);
    white-space: nowrap;
  }

  .zoom-body {
    max-height: calc(92dvh - 54px);
    overflow: auto;
    padding: 0.75rem;
  }

  .zoom-body img {
    width: 100%;
    height: auto;
    display: block;
    border-radius: var(--radius-sm);
  }

  section {
    scroll-margin-top: 108px;
    margin-bottom: 2.5rem;
  }

  @media (max-width: 720px) {
    .hero-main {
      flex-direction: column;
    }

    .color-summary-grid,
    .audit-thumb-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
