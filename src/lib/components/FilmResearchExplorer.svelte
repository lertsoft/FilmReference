<script lang="ts">
  import { page } from "$app/state";
  import { readResearchState } from "$lib/data/researchState";
  import { updateResearchUrl } from "./researchUrl";
  import ResolutionPlayground from "./ResolutionPlayground.svelte";
  import FilmFamilyExplorer from "./FilmFamilyExplorer.svelte";
  import ColorResearchMethods from "./ColorResearchMethods.svelte";
  import {
    researchFilms,
    researchSources,
    researchDate,
    researchCounts,
    relationshipByFilmId,
    documentationSummary,
    getResearchDocuments,
    publicDocumentPath,
    getResolution,
    calculateSampling,
    formatRange,
  } from "$lib/data/filmResearch";
  import { getReferenceDocuments } from "$lib/data/datasheetAudit";
  import { openFeedback } from "$lib/feedback.svelte";

  type SortMode = "name" | "mp-desc" | "pdf-first" | "manufacturer";
  type CatalogLayout = "cards" | "table";

  let sortBy: SortMode = $state("name");
  let catalogLayout: CatalogLayout = $state("cards");
  let pickedIds: string[] = $state([]);
  let showAllSources = $state(false);
  let methodTab: "color" | "resolution" = $state("color");

  const referenceDocs = getReferenceDocuments();
  const urlState = $derived(readResearchState(page.url.searchParams));
  const view = $derived(
    !page.url.searchParams.has("view") &&
      ["#library", "#methodology", "#color-methodology"].includes(page.url.hash)
      ? "sources"
      : urlState.view,
  );

  const manufacturers = [...new Set(researchFilms.map((f) => f.manufacturer))].sort();
  const quickProcesses = ["C-41", "E-6", "ECN-2"];

  function togglePick(id: string) {
    if (pickedIds.includes(id)) {
      pickedIds = pickedIds.filter((x) => x !== id);
    } else if (pickedIds.length < 3) {
      pickedIds = [...pickedIds, id];
    }
  }

  function compareResolutionHref(ids: string[]) {
    const p = new URLSearchParams({ view: "resolution" });
    if (ids[0]) p.set("film1", ids[0]);
    if (ids[1]) p.set("film2", ids[1]);
    if (ids[2]) p.set("film3", ids[2]);
    return `/research?${p.toString()}`;
  }

  function compareColorHref(ids: string[]) {
    return `/?films=${encodeURIComponent(ids.join(","))}`;
  }

  const visibleFilms = $derived.by(() => {
    const q = urlState.query.trim().toLowerCase();
    const list = researchFilms.filter((f) => {
      if (!urlState.supplements && f.scope !== "catalog") return false;
      const rel = relationshipByFilmId.get(f.id);
      const docs = getResearchDocuments(f.id);
      const hasPdf = docs.some((d) => Boolean(publicDocumentPath(d.repositoryPath)));
      const hasRes = Boolean(getResolution(f.id, "MTF50", "base"));
      const text =
        `${f.name} ${f.manufacturer} ${f.process} ${documentationSummary(f.id)} ${rel?.candidate ?? ""} ${rel?.label ?? ""}`.toLowerCase();
      if (q && !text.includes(q)) return false;
      if (urlState.manufacturer !== "all" && f.manufacturer !== urlState.manufacturer) return false;
      if (urlState.process !== "all" && !f.process.includes(urlState.process)) return false;
      if (urlState.documents === "available" && !hasPdf) return false;
      if (urlState.documents === "missing" && hasPdf) return false;
      if (urlState.relationship === "established" && !rel?.established) return false;
      if (urlState.relationship === "proposed" && (!rel || rel.established)) return false;
      if (urlState.relationship === "none" && rel) return false;
      if (urlState.resolution === "available" && !hasRes) return false;
      if (urlState.resolution === "missing" && hasRes) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "mp-desc") {
        const mpA = getResolution(a.id, "MTF50", "base")?.input.cyclesPerMmRange[1] ?? -1;
        const mpB = getResolution(b.id, "MTF50", "base")?.input.cyclesPerMmRange[1] ?? -1;
        if (mpB !== mpA) return mpB - mpA;
      } else if (sortBy === "pdf-first") {
        const pdfA = getResearchDocuments(a.id).some((d) => publicDocumentPath(d.repositoryPath))
          ? 1
          : 0;
        const pdfB = getResearchDocuments(b.id).some((d) => publicDocumentPath(d.repositoryPath))
          ? 1
          : 0;
        if (pdfB !== pdfA) return pdfB - pdfA;
      } else if (sortBy === "manufacturer") {
        const mCmp = a.manufacturer.localeCompare(b.manufacturer);
        if (mCmp !== 0) return mCmp;
      }
      return a.name.localeCompare(b.name);
    });
  });

  const sourceQuery = $derived(page.url.searchParams.get("sourceQuery") ?? "");
  const sourceType = $derived(page.url.searchParams.get("sourceType") ?? "all");
  const sourceTypes = [...new Set(researchSources.map((s) => s.type))].sort();
  const sourceCountsByType = $derived(
    Object.fromEntries(
      sourceTypes.map((st) => [st, researchSources.filter((s) => s.type === st).length]),
    ),
  );
  const matchingSources = $derived(
    researchSources.filter(
      (s) =>
        (sourceType === "all" || s.type === sourceType) &&
        `${s.title} ${s.author} ${s.finding}`
          .toLowerCase()
          .includes(sourceQuery.toLowerCase()),
    ),
  );
  const displayedSources = $derived(
    showAllSources || sourceQuery.trim().length > 0 || sourceType !== "all"
      ? matchingSources
      : matchingSources.slice(0, 24),
  );

  const hasFilters = $derived(
    Boolean(
      urlState.query ||
        urlState.manufacturer !== "all" ||
        urlState.process !== "all" ||
        urlState.documents !== "all" ||
        urlState.relationship !== "all" ||
        urlState.resolution !== "all" ||
        urlState.supplements,
    ),
  );

  const views = [
    { id: "films", title: "Films & PDFs", detail: `${researchCounts.catalog} stocks` },
    { id: "resolution", title: "Resolution", detail: "Frame size & MP" },
    { id: "family", title: "Film families", detail: "Respools & bases" },
    { id: "sources", title: "Method & sources", detail: `${researchSources.length} references` },
  ];

  function viewHref(viewId: string) {
    const next = new URLSearchParams(page.url.searchParams);
    next.set("view", viewId);
    return `/research?${next.toString()}`;
  }

  function resetAllFilters() {
    sortBy = "name";
    updateResearchUrl({
      q: "",
      manufacturer: "all",
      process: "all",
      documents: "all",
      relationship: "all",
      resolution: "all",
      supplements: "0",
    });
  }
</script>

<div class="research-workbench">
  <section class="research-intro" class:compact={view !== "films"}>
    <div class="intro-copy">
      <div class="intro-title-row">
        <h1>
          {view === "films"
            ? "Datasheets, resolution & film families"
            : views.find((v) => v.id === view)?.title}
        </h1>
        <span class="updated-stamp tabular-nums">Updated {researchDate}</span>
      </div>
      <p>
        Browse official manufacturer PDFs, estimate film resolution across frame sizes, and trace shared base emulsions.
      </p>
    </div>

    {#if view === "films"}
      <div class="coverage-strip" role="group" aria-label="Filter catalog by coverage">
        <button
          type="button"
          class="coverage-stat"
          class:active={urlState.documents === "all" && urlState.resolution === "all"}
          onclick={() => updateResearchUrl({ documents: "all", resolution: "all" })}
        >
          <strong class="tabular-nums">{researchCounts.catalog}</strong>
          <span>Color films</span>
        </button>
        <button
          type="button"
          class="coverage-stat"
          class:active={urlState.documents === "available"}
          onclick={() =>
            updateResearchUrl({
              documents: urlState.documents === "available" ? "all" : "available",
              resolution: "all",
            })}
        >
          <strong class="tabular-nums">{researchCounts.downloads}</strong>
          <span>With PDFs</span>
        </button>
        <button
          type="button"
          class="coverage-stat"
          class:active={urlState.resolution === "available"}
          onclick={() =>
            updateResearchUrl({
              resolution: urlState.resolution === "available" ? "all" : "available",
              documents: "all",
            })}
        >
          <strong class="tabular-nums">{researchCounts.productInputs}</strong>
          <span>With MTF data</span>
        </button>
        <button
          type="button"
          class="coverage-stat"
          class:active={urlState.documents === "missing"}
          onclick={() =>
            updateResearchUrl({
              documents: urlState.documents === "missing" ? "all" : "missing",
              resolution: "all",
            })}
        >
          <strong class="tabular-nums">{researchCounts.gaps}</strong>
          <span>Missing PDFs</span>
        </button>
      </div>
    {/if}
  </section>

  <nav class="research-views" aria-label="Research views">
    {#each views as v}
      <a
        class:active={view === v.id}
        aria-current={view === v.id ? "page" : undefined}
        href={viewHref(v.id)}
        onclick={(e) => {
          e.preventDefault();
          updateResearchUrl({ view: v.id }, { navigate: true });
        }}
      >
        <strong>{v.title}</strong>
        <span>{v.detail}</span>
      </a>
    {/each}
  </nav>

  {#if view === "films"}
    <section id="datasheets">
      <div class="toolbar-card">
        <div class="research-filters-row">
          <label class="search-field">
            Search films
            <input
              type="search"
              aria-label="Search film research"
              placeholder="Name, brand, process, or base stock…"
              value={urlState.query}
              oninput={(e) => updateResearchUrl({ q: e.currentTarget.value })}
            />
          </label>
          <label>
            Manufacturer
            <select
              value={urlState.manufacturer}
              onchange={(e) => updateResearchUrl({ manufacturer: e.currentTarget.value })}
            >
              <option value="all">All manufacturers</option>
              {#each manufacturers as m}
                <option value={m}>{m}</option>
              {/each}
            </select>
          </label>
          <label>
            Sort by
            <select bind:value={sortBy} aria-label="Sort films">
              <option value="name">Name (A–Z)</option>
              <option value="mp-desc">Highest MTF50 MP</option>
              <option value="pdf-first">PDF available first</option>
              <option value="manufacturer">Manufacturer</option>
            </select>
          </label>
        </div>

        <div class="quick-chips-row">
          <div class="quick-chips" role="group" aria-label="Quick filters">
            <button
              type="button"
              class="chip-btn"
              class:active={urlState.documents === "all" && urlState.resolution === "all" && urlState.process === "all"}
              onclick={() => updateResearchUrl({ documents: "all", resolution: "all", process: "all" })}
            >
              All
            </button>
            <button
              type="button"
              class="chip-btn"
              class:active={urlState.documents === "available"}
              onclick={() => updateResearchUrl({ documents: urlState.documents === "available" ? "all" : "available" })}
            >
              Has PDF
            </button>
            <button
              type="button"
              class="chip-btn"
              class:active={urlState.documents === "missing"}
              onclick={() => updateResearchUrl({ documents: urlState.documents === "missing" ? "all" : "missing" })}
            >
              Missing PDF
            </button>
            <button
              type="button"
              class="chip-btn"
              class:active={urlState.resolution === "available"}
              onclick={() => updateResearchUrl({ resolution: urlState.resolution === "available" ? "all" : "available" })}
            >
              Has resolution
            </button>
            <span class="chip-divider" aria-hidden="true"></span>
            {#each quickProcesses as proc}
              <button
                type="button"
                class="chip-btn"
                class:active={urlState.process === proc}
                onclick={() => updateResearchUrl({ process: urlState.process === proc ? "all" : proc })}
              >
                {proc}
              </button>
            {/each}
          </div>

          <div class="layout-toggle" role="group" aria-label="Catalog display layout">
            <button
              type="button"
              class="layout-btn"
              class:active={catalogLayout === "cards"}
              aria-pressed={catalogLayout === "cards"}
              onclick={() => (catalogLayout = "cards")}
            >
              Cards
            </button>
            <button
              type="button"
              class="layout-btn"
              class:active={catalogLayout === "table"}
              aria-pressed={catalogLayout === "table"}
              onclick={() => (catalogLayout = "table")}
            >
              Table
            </button>
          </div>
        </div>

        <div class="toolbar-footer">
          <span class="fine tabular-nums" aria-live="polite">
            Showing <strong>{visibleFilms.length}</strong> films · Pick up to 3 to compare color or resolution
          </span>
          <div class="toolbar-right-actions">
            {#if hasFilters}
              <button type="button" class="reset-button" onclick={resetAllFilters}>
                Reset all
              </button>
            {/if}
            <details class="more-filters-toggle" open={urlState.relationship !== "all" || urlState.supplements}>
              <summary>More filters</summary>
              <div class="more-filters-popover">
                <label>
                  Base film relationship
                  <select
                    value={urlState.relationship}
                    onchange={(e) => updateResearchUrl({ relationship: e.currentTarget.value })}
                  >
                    <option value="all">All relationships</option>
                    <option value="established">Confirmed base film</option>
                    <option value="proposed">Suspected / unconfirmed</option>
                    <option value="none">No base film listed</option>
                  </select>
                </label>
                <label class="check-label">
                  <input
                    type="checkbox"
                    checked={urlState.supplements}
                    onchange={(e) => updateResearchUrl({ supplements: e.currentTarget.checked ? "1" : "0" })}
                  />
                  Include B&amp;W reference films &amp; Flic Cine Color
                </label>
              </div>
            </details>
          </div>
        </div>
      </div>

      {#if catalogLayout === "table"}
        <div class="catalog-table-wrap">
          <table class="catalog-table">
            <thead>
              <tr>
                <th scope="col">Film Stock</th>
                <th scope="col">Process</th>
                <th scope="col">MTF50 (35mm)</th>
                <th scope="col">Base Emulsion</th>
                <th scope="col">Datasheet</th>
                <th scope="col" class="col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {#each visibleFilms as f (f.id)}
                {@const rel = relationshipByFilmId.get(f.id)}
                {@const docs = getResearchDocuments(f.id)}
                {@const primaryDoc = docs.find((d) => publicDocumentPath(d.repositoryPath))}
                {@const preview = getResolution(f.id, "MTF50", "base")}
                {@const isPicked = pickedIds.includes(f.id)}
                <tr class:picked={isPicked}>
                  <td class="cell-stock">
                    <div class="table-identity">
                      {#if f.image}
                        <img src={f.image} alt="" width="28" height="28" loading="lazy" decoding="async" />
                      {:else}
                        <span class="table-mono-badge" aria-hidden="true">{f.name.slice(0, 2).toUpperCase()}</span>
                      {/if}
                      <div>
                        <a class="table-stock-name" href={`/research/films/${f.id}`}>{f.name}</a>
                        <span class="table-sub">{f.manufacturer}</span>
                      </div>
                    </div>
                  </td>
                  <td class="mono">{f.process}</td>
                  <td class="mono tabular-nums">
                    {#if preview}
                      <span class="mp-val">
                        ~{formatRange(preview.input.cyclesPerMmRange.map((r) => calculateSampling(r, 36, 24)!.megapixels))} MP
                      </span>
                      <span class="table-sub">{preview.basis !== "product" ? "base proxy" : "product"}</span>
                    {:else}
                      <span class="muted">—</span>
                    {/if}
                  </td>
                  <td>
                    {#if rel}
                      <span class="table-base-name">{rel.candidate}</span>
                      <span class="table-sub">{rel.established ? "Confirmed" : "Suspected"}</span>
                    {:else}
                      <span class="muted">None recorded</span>
                    {/if}
                  </td>
                  <td>
                    {#if primaryDoc}
                      <a
                        class="table-pdf-link"
                        href={publicDocumentPath(primaryDoc.repositoryPath)}
                        target="_blank"
                        rel="noreferrer"
                      >
                        PDF ({primaryDoc.pageCount}p) ↗
                      </a>
                    {:else}
                      <span class="muted">None</span>
                    {/if}
                  </td>
                  <td class="col-actions">
                    <div class="table-actions">
                      <button
                        type="button"
                        class="pick-btn"
                        class:picked={isPicked}
                        disabled={!isPicked && pickedIds.length >= 3}
                        aria-pressed={isPicked}
                        onclick={() => togglePick(f.id)}
                      >
                        {isPicked ? "✓ Picked" : "+ Compare"}
                      </button>
                      <a class="table-detail-link" href={`/research/films/${f.id}`}>Details →</a>
                    </div>
                  </td>
                </tr>
              {:else}
                <tr>
                  <td colspan="6" class="table-empty">
                    No films match these filters.
                    <button type="button" class="reset-button" onclick={resetAllFilters}>Reset filters</button>
                  </td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      {:else}
        <div class="film-card-grid">
          {#each visibleFilms as f (f.id)}
            {@const rel = relationshipByFilmId.get(f.id)}
            {@const docs = getResearchDocuments(f.id)}
            {@const primaryDoc = docs.find((d) => publicDocumentPath(d.repositoryPath))}
            {@const preview = getResolution(f.id, "MTF50", "base")}
            {@const isPicked = pickedIds.includes(f.id)}
            <article class="research-film-card" class:picked={isPicked}>
              <div class="card-top">
                <div class="card-identity">
                  {#if f.image}
                    <img
                      src={f.image}
                      alt={`${f.name} film packaging`}
                      width="44"
                      height="44"
                      loading="lazy"
                      decoding="async"
                    />
                  {:else}
                    <span class="card-monogram" aria-hidden="true">{f.name.slice(0, 2).toUpperCase()}</span>
                  {/if}
                  <div class="card-titles">
                    <h3><a href={`/research/films/${f.id}`}>{f.name}</a></h3>
                    <span class="card-meta-line">{f.manufacturer} · {f.process}{f.scope !== "catalog" ? " · Reference" : ""}</span>
                  </div>
                </div>
                <button
                  type="button"
                  class="pick-btn"
                  class:picked={isPicked}
                  disabled={!isPicked && pickedIds.length >= 3}
                  aria-pressed={isPicked}
                  onclick={() => togglePick(f.id)}
                >
                  {isPicked ? "✓ Picked" : "+ Compare"}
                </button>
              </div>

              <div class="status-strip">
                {#if primaryDoc}
                  <span class="status-pill ok">PDF available</span>
                {:else}
                  <span class="status-pill muted">No PDF</span>
                {/if}

                {#if preview}
                  <span class="status-pill mp tabular-nums">
                    ~{formatRange(preview.input.cyclesPerMmRange.map((r) => calculateSampling(r, 36, 24)!.megapixels))} MP
                    {preview.basis !== "product" ? "· base" : "· MTF50"}
                  </span>
                {:else}
                  <span class="status-pill muted">No MTF data</span>
                {/if}

                {#if rel}
                  <span class="status-pill" class:ok={rel.established} class:proposed={!rel.established}>
                    {rel.established ? "Confirmed base" : "Suspected base"}
                  </span>
                {/if}
              </div>

              <p class="card-summary">
                {documentationSummary(f.id)}{#if rel} · {rel.established ? "Base:" : "Suspected base:"} <strong>{rel.candidate}</strong>{/if}
              </p>

              <div class="card-actions">
                <a class="card-link-primary" href={`/research/films/${f.id}`}>Details →</a>
                {#if primaryDoc}
                  <a href={publicDocumentPath(primaryDoc.repositoryPath)} target="_blank" rel="noreferrer">
                    PDF ↗
                  </a>
                {/if}
                <a href={`/?film=${f.id}`}>Color</a>
                <a href={`/research?view=resolution&film1=${f.id}`}>Resolution</a>
                {#if rel}
                  <a href={`/research?view=family&family=${f.id}`}>Family</a>
                {/if}
              </div>
            </article>
          {:else}
            <div class="empty-card">
              <p class="empty-message">No films match these filters.</p>
              <button type="button" onclick={resetAllFilters}>Reset all filters</button>
            </div>
          {/each}
        </div>
      {/if}

      {#if pickedIds.length > 0}
        <div class="compare-tray" role="region" aria-label="Selected films to compare">
          <div class="tray-picks">
            <span class="tray-count tabular-nums">Selected ({pickedIds.length}/3)</span>
            {#each pickedIds as id}
              {@const pickedFilm = researchFilms.find((x) => x.id === id)}
              {#if pickedFilm}
                <span class="tray-chip">
                  <span>{pickedFilm.name}</span>
                  <button type="button" aria-label={`Remove ${pickedFilm.name}`} onclick={() => togglePick(id)}>×</button>
                </span>
              {/if}
            {/each}
          </div>
          <div class="tray-actions">
            <button type="button" class="reset-button" onclick={() => (pickedIds = [])}>Clear</button>
            <a class="tray-secondary-btn" href={compareColorHref(pickedIds)}>Compare colors →</a>
            <a class="tray-go-btn" href={compareResolutionHref(pickedIds)}>Compare resolution →</a>
          </div>
        </div>
      {/if}

      <details class="supplement-links">
        <summary>
          Reference B&amp;W films &amp; Flic Cine Color ({researchFilms.filter((f) => f.scope !== "catalog").length})
        </summary>
        <p class="fine">
          These extra stocks sit outside the 60-film color catalog as MTF benchmarks and respool references.
        </p>
        <ul>
          {#each researchFilms.filter((f) => f.scope !== "catalog") as supplement}
            <li><a href={`/research/films/${supplement.id}`}>{supplement.name}</a></li>
          {/each}
        </ul>
      </details>

      <div class="feedback-callout">
        <p>Spotted a broken PDF, missing stock, or something that looks off?</p>
        <button
          type="button"
          class="feedback-callout-btn"
          onclick={() => openFeedback({ topic: "datasheet", contextLabel: "Research library" })}
        >
          Suggest a fix →
        </button>
      </div>
    </section>
  {:else if view === "resolution"}
    <ResolutionPlayground />
  {:else if view === "family"}
    <FilmFamilyExplorer />
  {:else}
    <!-- Unified Methodology FIRST, then Searchable Source Index -->
    <section id="methodology">
      <div class="section-heading">
        <div>
          <h2>Methodology &amp; data limits</h2>
          <p class="section-sub">How color observations, visual estimates, and MTF megapixel equivalents are constructed.</p>
        </div>
        <div class="method-tabs" role="tablist" aria-label="Methodology topic">
          <button
            type="button"
            role="tab"
            aria-selected={methodTab === "color"}
            class="method-tab-btn"
            class:active={methodTab === "color"}
            onclick={() => (methodTab = "color")}
          >
            Color &amp; PARVEC
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={methodTab === "resolution"}
            class="method-tab-btn"
            class:active={methodTab === "resolution"}
            onclick={() => (methodTab = "resolution")}
          >
            Resolution &amp; MTF
          </button>
        </div>
      </div>

      {#if methodTab === "color"}
        <ColorResearchMethods />
      {:else}
        <div class="method-grid">
          <article>
            <h3>How megapixels are estimated</h3>
            <p><code>MP = W × H × (2 × R)² / 1,000,000</code></p>
            <p>
              W and H are the frame width and height in millimetres, and R is the spatial frequency in cycles/mm. It gives a theoretical 2× Nyquist equivalent—useful for comparing frame sizes, not a real-world lens test.
            </p>
          </article>
          <article>
            <h3>Why the test type matters</h3>
            <p>
              Low-contrast targets (1.6:1), high-contrast targets (1000:1), MTF50, and partial MTF10 measure very different things. Numbers read off MTF graphs are approximate, and RGB layer spreads aren't error bars.
            </p>
          </article>
          <article>
            <h3>Base film vs. retail roll</h3>
            <p>
              Chemistry and emulsion revisions change results. Aerial AN-6 sheets or cinema ECN-2 curves don't automatically match retail C-41 rolls.
            </p>
          </article>
          <article>
            <h3>Raw data downloads</h3>
            <p>
              {researchCounts.productInputs} color films have product-level resolution numbers, and {researchCounts.baseEstimates} use confirmed base-film proxies.
            </p>
            <p>
              <a href="/research-assets/calculation-inputs.json" download>Calculation data (JSON)</a> ·
              <a href="/research-assets/derivative-investigation.json" download>Film family notes (JSON)</a>
            </p>
          </article>
          <article class="span-2">
            <h3>Reference guides &amp; target sheets</h3>
            <ul class="ref-pdf-list">
              {#each referenceDocs as doc}
                <li>
                  <a href={`/${doc.repositoryPath.replace(/^static\//, "")}`} target="_blank" rel="noreferrer">{doc.title} ↗</a>
                  <span class="fine tabular-nums">({(doc.fileSizeBytes / 1024).toFixed(0)} KB · {doc.pageCount} pp.)</span>
                </li>
              {/each}
            </ul>
          </article>
        </div>
      {/if}
    </section>

    <section id="library">
      <div class="section-heading">
        <div>
          <h2>Source library ({matchingSources.length})</h2>
          <p class="section-sub">Dates show when each link was last verified, not film release or discontinuation dates.</p>
        </div>
      </div>

      <div class="toolbar-card">
        <div class="source-search-row">
          <label class="search-field">
            Search references
            <input
              type="search"
              aria-label="Search research sources"
              placeholder="Title, author, or finding…"
              value={sourceQuery}
              oninput={(e) => updateResearchUrl({ sourceQuery: e.currentTarget.value })}
            />
          </label>
        </div>
        <div class="quick-chips" role="group" aria-label="Filter sources by type">
          <button
            type="button"
            class="chip-btn"
            class:active={sourceType === "all"}
            onclick={() => updateResearchUrl({ sourceType: "all" })}
          >
            All ({researchSources.length})
          </button>
          {#each sourceTypes as st}
            <button
              type="button"
              class="chip-btn"
              class:active={sourceType === st}
              onclick={() => updateResearchUrl({ sourceType: sourceType === st ? "all" : st })}
            >
              {st.replaceAll("-", " ")} ({sourceCountsByType[st]})
            </button>
          {/each}
        </div>
      </div>

      <div class="source-card-grid">
        {#each displayedSources as s (s.id)}
          <article class="research-source-card">
            <div class="source-card-meta">
              <span class="source-type-tag">{s.type.replaceAll("-", " ")}</span>
              <span class="fine tabular-nums">Checked {s.checkedAt}</span>
            </div>
            <h3><a href={s.url} target="_blank" rel="noreferrer">{s.title} ↗</a></h3>
            <p>{s.finding}</p>
            <span class="fine">{s.author}</span>
          </article>
        {:else}
          <p class="empty-message">No references match your search.</p>
        {/each}
      </div>

      {#if matchingSources.length > displayedSources.length}
        <div class="show-more-wrap">
          <button type="button" class="show-more-btn" onclick={() => (showAllSources = true)}>
            Show all {matchingSources.length} sources ({matchingSources.length - displayedSources.length} more)
          </button>
        </div>
      {/if}
    </section>
  {/if}
</div>
