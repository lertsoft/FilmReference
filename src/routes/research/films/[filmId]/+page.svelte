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

<SeoHead title={`${film.name} Datasheets & Resolution | Film Color Reference`} description={`Find ${film.name} technical datasheets, ${film.process} processing details, stock relationships and resolution research, with sources and documented gaps.`} />

<div class="research-workbench">
  <div class="detail-header">
    <a href="/research" class="back-link">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="19" y1="12" x2="5" y2="12" />
        <polyline points="12 19 5 12 12 5" />
      </svg>
      <span>All researched films</span>
    </a>
    <span class="detail-badge">{film.scope === "catalog" ? "Catalog Film" : "Research Supplement"}</span>
  </div>

  <main id="main-content">
    <section class="research-detail-intro">
      <p class="kicker">
        {film.manufacturer} • {film.process} • CHECKED {researchDate}
      </p>
      <h1>{film.name}</h1>
      <p>{film.description}</p>
      <dl class="detail-specs">
        <div>
          <dt>Process</dt>
          <dd>{film.process}</dd>
        </div>
        <div>
          <dt>Catalog formats</dt>
          <dd>{film.formats.length ? film.formats.join(", ") : "Not asserted for this supplement"}</dd>
        </div>
        <div>
          <dt>Generation</dt>
          <dd>{film.generation ?? "Not established in this record"}</dd>
        </div>
      </dl>
    </section>

    <dl class="detail-statuses">
      <div>
        <dt>DOCUMENTS</dt>
        <dd>{documentationSummary(film.id)}</dd>
      </div>
      <div>
        <dt>STOCK RELATIONSHIP</dt>
        <dd>{relation?.label ?? "No relationship recorded"}</dd>
      </div>
      <div>
        <dt>RESOLUTION</dt>
        <dd>{resolutionSummary(film.id)}</dd>
      </div>
    </dl>

    <nav class="detail-nav" aria-label="Film research sections">
      <a href="#documents">Documents &amp; PDFs</a>
      <a href="#relationship">Stock lineage</a>
      <a href="#resolution">Resolution equivalent</a>
      <a href="#sources">Sources &amp; audit</a>
      <a href={`/research?view=resolution&film1=${film.id}`}>Open playground →</a>
    </nav>

    <section id="documents">
      <div class="section-heading">
        <div>
          <p class="kicker">DOCUMENTS &amp; EDITIONS</p>
          <h2>Original Technical Sheets</h2>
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
              <strong>Resolution content:</strong>
              {getDocumentCapability(doc.id)!.calculationCapability.replaceAll("-", " ")}. {getDocumentCapability(doc.id)!.reviewNotes}
            </p>
          {/if}
          <p>
            {doc.publisher} · Checked {doc.verifiedAt}. {doc.hosting === "manufacturer" ? "Manufacturer-hosted." : `Hosting: ${doc.hosting}.`}
          </p>
          <div class="document-actions">
            {#if publicDocumentPath(doc.repositoryPath)}
              <a href={publicDocumentPath(doc.repositoryPath)} target="_blank" rel="noreferrer">View PDF ↗</a>
              <a href={publicDocumentPath(doc.repositoryPath)} download>Download PDF</a>
            {/if}
            <a href={doc.sourceUrl} target="_blank" rel="noreferrer">Original source ↗</a>
          </div>
          <details>
            <summary>Document identity &amp; checksum</summary>
            <p>The title retains the document edition where identified. Research check dates are not publication dates. Consult the PDF for printed revision and process conditions.</p>
            <p class="fine">SHA-256: {doc.sha256}</p>
          </details>
        </article>
      {:else}
        <p class="empty-message">A matching downloadable PDF was not located in the reviewed sources. Available product-page evidence is listed below.</p>
      {/each}

      {#if supplementalDocs.length}
        <h3>Supplemental manufacturer guides</h3>
        <p>Additional manufacturer guides hosted locally for scanning, remjet-free processing or format coverage for {film.name}.</p>
        {#each supplementalDocs as doc}
          <article class="document-card">
            <p class="kicker">{doc.kind.replaceAll("-", " ")} • {doc.pageCount} PAGES</p>
            <h3>{doc.title}</h3>
            <p>{doc.publisher} · Checked {doc.verifiedAt}.</p>
            <div class="document-actions">
              {#if publicDocumentPath(doc.repositoryPath)}
                <a href={publicDocumentPath(doc.repositoryPath)} target="_blank" rel="noreferrer">View PDF ↗</a>
                <a href={publicDocumentPath(doc.repositoryPath)} download>Download PDF</a>
              {/if}
              <a href={doc.sourceUrl} target="_blank" rel="noreferrer">Original source ↗</a>
            </div>
            <details>
              <summary>Document identity &amp; checksum</summary>
              <p class="fine">SHA-256: {doc.sha256}</p>
            </details>
          </article>
        {/each}
      {/if}

      {#if candidates.length}
        <h3>Related stock references</h3>
        <p>These describe the named base or candidate stock. They are not a matching technical sheet for {film.name}.</p>
        {#each candidates as doc}
          <article class="document-card">
            <span class="pill">{relation?.established ? "Base-stock reference" : "Candidate reference"}</span>
            <h3>{doc.title}</h3>
            {#if getDocumentCapability(doc.id)}
              <p>
                <strong>Resolution content:</strong>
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
          <p class="kicker">STOCK FAMILY &amp; ORIGIN</p>
          <h2>Emulsion Lineage</h2>
        </div>
      </div>
      <FilmFamilyExplorer filmId={film.id} />
    </section>

    <section id="resolution">
      <div class="section-heading">
        <div>
          <p class="kicker">RESOLUTION ESTIMATES</p>
          <h2>Spatial Frequency &amp; Equivalent MP</h2>
        </div>
        <a href={`/research?view=resolution&film1=${film.id}`}>Compare in playground →</a>
      </div>
      <p>Results below use a 36 × 24 mm image area and ideal two-sample spatial sampling. Approximate graph readings retain their source process; a color-layer envelope is not an uncertainty interval.</p>
      <div class="detail-inputs">
        {#each inputs as input}
          <article class="detail-input">
            <span class="pill">{input.proxy ? "Base-stock estimate" : input.derivation === "manufacturer-published-number" ? "Manufacturer-published input" : "Approximate graph reading"}</span>
            <h3>{inputLabel(input)}</h3>
            <strong>~{formatRange(input.cyclesPerMmRange.map((r) => calculateSampling(r, 36, 24)!.megapixels))} MP</strong>
            <p>{formatRange(input.cyclesPerMmRange)} cycles/mm · 36 × 24 mm</p>
            <p>{input.processingConditions}</p>
            {#if input.proxyConditions}
              <p>{input.proxyConditions}</p>
            {/if}
            <a href={sourcePageUrl(input)} target="_blank" rel="noreferrer">
              {input.page ? `Inspect source page ${input.page}` : "Inspect specification page"} ↗
            </a>
            <details>
              <summary>Calculation &amp; units</summary>
              <p>MP = 36 × 24 × (2 × R)² / 1,000,000</p>
              <p>Original unit: {input.originalUnit}. {input.unitInterpretation ?? "Spatial frequency from the labeled MTF axis."}</p>
              <p>Derivation: {input.derivation.replaceAll("-", " ")}. Formal uncertainty is not established for digitized curves.</p>
              {#if input.missingLayersReason}
                <p>{input.missingLayersReason}</p>
              {/if}
            </details>
          </article>
        {:else}
          <p class="empty-message">
            No product-specific spatial-resolution input is established here. {relation?.targetIds.length
              ? "You can explore a labeled base-stock scenario in the playground; it does not establish this retail film’s performance."
              : "ISO, visible grain and sensitometric curves cannot fill this gap."}
          </p>
        {/each}
      </div>
      {#if inputs.some((i) => i.evidenceFile)}
        <details>
          <summary>Inspect annotated chart excerpts</summary>
          <p>Audit excerpts show approximate threshold readings across several source films. Follow the source-page link for this film’s complete axes, process and legend.</p>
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
          <p class="kicker">INSPECTABLE EVIDENCE</p>
          <h2>Sources &amp; Audit Trail</h2>
        </div>
      </div>
      {#if relation?.nextEvidence}
        <p><strong>Still needed:</strong> {relation.nextEvidence}</p>
      {/if}
      {#each references as source}
        <article class="research-source">
          <p class="kicker">{source.type.replaceAll("-", " ")} • CHECKED {source.checkedAt}</p>
          <h3><a href={source.url} target="_blank" rel="noreferrer">{source.title} ↗</a></h3>
          <p>{source.finding}</p>
        </article>
      {:else}
        <p>No additional identity source recorded.</p>
      {/each}
      <p class="fine">Historical editions, coating revisions, development and retail batches retain their own scope. Research supplements do not change the main color-film catalog.</p>
    </section>
  </main>
</div>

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
