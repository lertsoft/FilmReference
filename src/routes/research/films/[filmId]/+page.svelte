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
  import { getFilmDocumentation, getSupplementalDocuments } from "$lib/data/datasheetAudit";
  import FilmFamilyExplorer from "$lib/components/FilmFamilyExplorer.svelte";
  import { openFeedback } from "$lib/feedback.svelte";
  import { t } from "$lib/i18n";
  import "$lib/components/research.css";

  let { data }: { data: { filmId: string } } = $props();
  const film = $derived(researchFilmById.get(data.filmId)!);
  const relation = $derived(relationshipByFilmId.get(film.id));
  const docs = $derived(getResearchDocuments(film.id));
  const supplementalDocs = $derived(
    getSupplementalDocuments(film.id).filter((doc) => !docs.some((own) => own.id === doc.id)),
  );
  const candidates = $derived(getCandidateDocuments(film.id).filter((d) => !docs.some((own) => own.id === d.id)));
  const inputs = $derived(resolutionInputs.filter((i) => i.filmId === film.id));
  const references = $derived(sourcesForFilm(film.id));
  const documentation = $derived(getFilmDocumentation(film.id));
</script>

<SeoHead title={`${film.name} Datasheets & Resolution | Film Color Reference`} description={`Find ${film.name} technical datasheets, ${film.process} processing details, base film links, and resolution estimates.`} />

<div class="research-workbench">
  <div class="detail-header">
    <a href="/research" class="back-link">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="19" y1="12" x2="5" y2="12" />
        <polyline points="12 19 5 12 12 5" />
      </svg>
      <span>Back to all films</span>
    </a>
    <span class="detail-badge">{film.scope === "catalog" ? "Color catalog" : "Reference film"}</span>
  </div>

  <main id="main-content">
    <section class="research-detail-intro">
      <p class="kicker">
        {film.manufacturer} • {film.process} • UPDATED {researchDate}
      </p>
      <h1>{film.name}</h1>
      <p>{film.description}</p>
      <dl class="detail-specs">
        <div>
          <dt>Process</dt>
          <dd>{film.process}</dd>
        </div>
        <div>
          <dt>Formats</dt>
          <dd>{film.formats.length ? film.formats.join(", ") : "Varies / not listed for this reference"}</dd>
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
      <a href="#relationship">Film family</a>
      <a href="#resolution">Resolution</a>
      <a href="#sources">Sources</a>
      <a href={`/research?view=resolution&film1=${film.id}`}>Compare resolution →</a>
    </nav>

    <section id="documents">
      <div class="section-heading">
        <div>
          <p class="kicker">DATASHEETS &amp; GUIDES</p>
          <h2>Technical sheets</h2>
        </div>
      </div>
      {#if documentation}
        <p class="doc-reason">{documentation.reason}</p>
      {/if}
      {#each docs as doc}
        <article class="document-card">
          <p class="kicker">{doc.kind.replaceAll("-", " ")} • {doc.pageCount} PAGES</p>
          <h3>{doc.title}</h3>
          {#if getDocumentCapability(doc.id)}
            <p>
              <strong>Resolution data in PDF:</strong>
              {getDocumentCapability(doc.id)!.calculationCapability.replaceAll("-", " ")}. {getDocumentCapability(doc.id)!.reviewNotes}
            </p>
          {/if}
          <p>
            {doc.publisher} · Last checked {doc.verifiedAt}. {doc.hosting === "manufacturer" ? "Official manufacturer PDF." : `Source: ${doc.hosting}.`}
          </p>
          <div class="document-actions">
            {#if publicDocumentPath(doc.repositoryPath)}
              <a href={publicDocumentPath(doc.repositoryPath)} target="_blank" rel="noreferrer">View PDF ↗</a>
              <a href={publicDocumentPath(doc.repositoryPath)} download>Download PDF</a>
            {/if}
            <a href={doc.sourceUrl} target="_blank" rel="noreferrer">Original source ↗</a>
          </div>
          <details>
            <summary>File details &amp; checksum</summary>
            <p>Dates shown here reflect when we last checked the link, not when the PDF was originally published. Check the PDF itself for revision dates and lab conditions.</p>
            <p class="fine">SHA-256: {doc.sha256}</p>
          </details>
        </article>
      {:else}
        <p class="empty-message">We haven't found an official downloadable PDF for this film yet. The manufacturer pages we checked are listed under Sources below.</p>
      {/each}

      {#if supplementalDocs.length}
        <h3>Extra manufacturer guides</h3>
        <p>Additional manufacturer notes hosted locally covering scanning, remjet-free processing, or format details for {film.name}.</p>
        {#each supplementalDocs as doc}
          <article class="document-card">
            <p class="kicker">{doc.kind.replaceAll("-", " ")} • {doc.pageCount} PAGES</p>
            <h3>{doc.title}</h3>
            <p>{doc.publisher} · Last checked {doc.verifiedAt}.</p>
            <div class="document-actions">
              {#if publicDocumentPath(doc.repositoryPath)}
                <a href={publicDocumentPath(doc.repositoryPath)} target="_blank" rel="noreferrer">View PDF ↗</a>
                <a href={publicDocumentPath(doc.repositoryPath)} download>Download PDF</a>
              {/if}
              <a href={doc.sourceUrl} target="_blank" rel="noreferrer">Original source ↗</a>
            </div>
            <details>
              <summary>File details &amp; checksum</summary>
              <p class="fine">SHA-256: {doc.sha256}</p>
            </details>
          </article>
        {/each}
      {/if}

      {#if candidates.length}
        <h3>Related base-film sheets</h3>
        <p>These sheets are for the confirmed or suspected parent stock—they aren't a direct datasheet for {film.name}.</p>
        {#each candidates as doc}
          <article class="document-card">
            <span class="pill">{relation?.established ? "Confirmed base film" : "Suspected base film"}</span>
            <h3>{doc.title}</h3>
            {#if getDocumentCapability(doc.id)}
              <p>
                <strong>Resolution data in PDF:</strong>
                {getDocumentCapability(doc.id)!.calculationCapability.replaceAll("-", " ")}. {getDocumentCapability(doc.id)!.reviewNotes}
              </p>
            {/if}
            <p>{doc.publisher} · {doc.kind.replaceAll("-", " ")} · {doc.pageCount} pages</p>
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

    <section id="relationship">
      <div class="section-heading">
        <div>
          <p class="kicker">FILM FAMILY</p>
          <h2>Base film &amp; respools</h2>
        </div>
      </div>
      <FilmFamilyExplorer filmId={film.id} />
    </section>

    <section id="resolution">
      <div class="section-heading">
        <div>
          <p class="kicker">RESOLUTION</p>
          <h2>Sharpness &amp; megapixel estimates</h2>
        </div>
        <a href={`/research?view=resolution&film1=${film.id}`}>Compare in playground →</a>
      </div>
      <p>Estimates below use a 35mm frame (36 × 24 mm) and ideal 2× Nyquist sampling. Numbers read off MTF graphs reflect the source film's original chemistry, and ranges span the red, green, and blue layers.</p>
      <div class="detail-inputs">
        {#each inputs as input}
          <article class="detail-input">
            <span class="pill">{input.proxy ? "Base-film estimate" : input.derivation === "manufacturer-published-number" ? "Published figure" : "Read from MTF graph"}</span>
            <h3>{inputLabel(input)}</h3>
            <strong>~{formatRange(input.cyclesPerMmRange.map((r) => calculateSampling(r, 36, 24)!.megapixels))} MP</strong>
            <p>{formatRange(input.cyclesPerMmRange)} cycles/mm · 36 × 24 mm</p>
            <p>{input.processingConditions}</p>
            {#if input.proxyConditions}
              <p>{input.proxyConditions}</p>
            {/if}
            <a href={sourcePageUrl(input)} target="_blank" rel="noreferrer">
              {input.page ? `Open source PDF (page ${input.page})` : "Open source page"} ↗
            </a>
            <details>
              <summary>Math &amp; units</summary>
              <p>MP = 36 × 24 × (2 × R)² / 1,000,000</p>
              <p>Original unit: {input.originalUnit}. {input.unitInterpretation ?? "Spatial frequency from the labeled MTF axis."}</p>
              <p>Method: {input.derivation.replaceAll("-", " ")}. Graph-digitized numbers are approximate.</p>
              {#if input.missingLayersReason}
                <p>{input.missingLayersReason}</p>
              {/if}
            </details>
          </article>
        {:else}
          <p class="empty-message">
            We don't have resolution data for this film yet. {relation?.targetIds.length
              ? "You can try a what-if comparison using the suspected base film in the playground, though it isn't a direct test of this retail roll."
              : "ISO and grain size alone can't be converted into a resolution number."}
          </p>
        {/each}
      </div>
      {#if inputs.some((i) => i.evidenceFile)}
        <details>
          <summary>See annotated MTF chart readings</summary>
          <p>These annotated excerpts show where we read the 50% and 10% thresholds on the manufacturer MTF graphs. Open the source PDF link above for the full original chart.</p>
          <img
            class="audit-image"
            src="/research-assets/mtf-chart-audit.webp"
            width="1500" height="2100" decoding="async"
            alt="Twelve source MTF chart excerpts with approximate 50 percent threshold readings"
            loading="lazy"
          />
          <img
            class="audit-image"
            src="/research-assets/additional-mtf-audit.webp"
            width="1500" height="1740" decoding="async"
            alt="Additional source chart excerpts showing MTF50 readings and visible partial MTF10 crossings"
            loading="lazy"
          />
        </details>
      {/if}
    </section>

    <section id="sources">
      <div class="section-heading">
        <div>
          <p class="kicker">REFERENCES</p>
          <h2>Sources &amp; notes</h2>
        </div>
      </div>
      {#if relation?.nextEvidence}
        <p><strong>What would confirm this:</strong> {relation.nextEvidence}</p>
      {/if}
      {#each references as source}
        <article class="research-source">
          <p class="kicker">{source.type.replaceAll("-", " ")} • LAST CHECKED {source.checkedAt}</p>
          <h3><a href={source.url} target="_blank" rel="noreferrer">{source.title} ↗</a></h3>
          <p>{source.finding}</p>
        </article>
      {:else}
        <p>No extra sources listed.</p>
      {/each}
      <p class="fine">Older batches, coating updates, and different processing labs can change how any roll behaves.</p>

      <div class="feedback-callout">
        <p>Have a better datasheet for {film.name}, or spot something wrong here?</p>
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

<footer class="research-footer">
  <p>
    {#each $t.madeWith.split("<RONNY>") as part, i}
      <span>{part}</span>
      {#if i < $t.madeWith.split("<RONNY>").length - 1}
        <a href="https://ron.nyc" target="_blank" rel="noopener noreferrer">Ronny</a>
      {/if}
    {/each}
    <span class="footer-dot">•</span>
    <button
      type="button"
      class="footer-feedback-btn"
      onclick={() =>
        openFeedback({
          topic: "fix",
          contextLabel: film.name,
          pagePath: `/research/films/${film.id}`,
        })}
    >
      {$t.feedbackButton}
    </button>
  </p>
</footer>

<style>
  .detail-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1.25rem 0;
    border-bottom: 1px solid var(--border-subtle);
    margin-bottom: 1.5rem;
  }

  .back-link {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.85rem;
    font-weight: 500;
    color: var(--text-secondary);
    text-decoration: none;
    transition: color var(--transition-fast);
  }

  .back-link:hover {
    color: var(--accent-primary);
  }

  .detail-badge {
    font-size: 0.725rem;
    font-family: 'JetBrains Mono', monospace;
    padding: 0.2rem 0.6rem;
    background: rgba(139, 92, 246, 0.12);
    color: var(--accent-primary);
    border: 1px solid rgba(139, 92, 246, 0.25);
    border-radius: var(--radius-full);
  }

  .doc-reason {
    font-size: 0.9rem;
    color: var(--text-muted);
    margin-bottom: 1.25rem;
  }

  section {
    scroll-margin-top: 80px;
    margin-bottom: 3rem;
  }

  .fine {
    overflow-wrap: anywhere;
  }
</style>
