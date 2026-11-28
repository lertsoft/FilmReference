<script lang="ts">
  import { page } from "$app/state";
  import { readResearchState } from "$lib/data/researchState";
  import { updateResearchUrl } from "./researchUrl";
  import ResolutionPlayground from "./ResolutionPlayground.svelte";
  import FilmFamilyExplorer from "./FilmFamilyExplorer.svelte";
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
  let sortBy: SortMode = $state("name");
  let pickedIds: string[] = $state([]);
  let showAllSources = $state(false);

  const referenceDocs = getReferenceDocuments();
  const urlState = $derived(readResearchState(page.url.searchParams));
  const view = $derived(
    !page.url.searchParams.has("view") && ["#library", "#methodology"].includes(page.url.hash)
      ? "sources"
      : urlState.view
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

  function compareHref(ids: string[]) {
    const p = new URLSearchParams({ view: "resolution" });
    if (ids[0]) p.set("film1", ids[0]);
    if (ids[1]) p.set("film2", ids[1]);
    if (ids[2]) p.set("film3", ids[2]);
    return `/research?${p.toString()}`;
  }

  const visibleFilms = $derived.by(() => {
    const q = urlState.query.trim().toLowerCase();
    const list = researchFilms.filter((f) => {
      if (!urlState.supplements && f.scope !== "catalog") return false;
      const rel = relationshipByFilmId.get(f.id);
      const docs = getResearchDocuments(f.id);
      const hasPdf = docs.some((d) => Boolean(publicDocumentPath(d.repositoryPath)));
      const hasRes = Boolean(getResolution(f.id, "MTF50", "base"));
      const text = `${f.name} ${f.manufacturer} ${f.process} ${documentationSummary(f.id)} ${rel?.candidate ?? ""} ${rel?.label ?? ""}`.toLowerCase();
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
        const pdfA = getResearchDocuments(a.id).some((d) => publicDocumentPath(d.repositoryPath)) ? 1 : 0;
        const pdfB = getResearchDocuments(b.id).some((d) => publicDocumentPath(d.repositoryPath)) ? 1 : 0;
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
  const matchingSources = $derived(
    researchSources.filter(
      (s) =>
        (sourceType === "all" || s.type === sourceType) &&
        `${s.title} ${s.author} ${s.finding}`.toLowerCase().includes(sourceQuery.toLowerCase())
    )
  );
  const displayedSources = $derived(
    showAllSources || sourceQuery.trim().length > 0 || sourceType !== "all"
      ? matchingSources
      : matchingSources.slice(0, 24)
  );

  const hasFilters = $derived(
    Boolean(
      urlState.query ||
        urlState.manufacturer !== "all" ||
        urlState.process !== "all" ||
        urlState.documents !== "all" ||
        urlState.relationship !== "all" ||
        urlState.resolution !== "all" ||
        urlState.supplements
    )
  );

  const views = [
    { id: "films", title: "Films & PDFs", detail: `${researchCounts.catalog} color stocks` },
    { id: "resolution", title: "Resolution", detail: "Frame size & MP" },
    { id: "family", title: "Film families", detail: "Respools & base stocks" },
    { id: "sources", title: "Method & sources", detail: "How it works & links" },
  ];

  function viewHref(viewId: string) {
    const next = new URLSearchParams(page.url.searchParams);
    next.set("view", viewId);
    return `/research?${next.toString()}`;
  }
</script>

<div class="research-workbench">
  <section class="research-intro" class:compact={view !== "films"}>
    <div>
      <p class="kicker">FILM RESEARCH · UPDATED {researchDate}</p>
      <h1>{view === "films" ? "Datasheets, resolution & film families" : views.find((v) => v.id === view)?.title}</h1>
      <p>Browse official manufacturer PDFs, estimate how film resolution compares across frame sizes, and trace which stocks share a base emulsion.</p>
    </div>
    <div class="coverage-strip">
      <div><strong>{researchCounts.catalog}</strong><span>color films</span></div>
      <div><strong>{researchCounts.downloads}</strong><span>with PDFs</span></div>
      <div><strong>{researchCounts.productInputs}</strong><span>with resolution data</span></div>
      <div><strong>{researchCounts.gaps}</strong><span>missing PDFs</span></div>
    </div>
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

        <div class="quick-chips" role="group" aria-label="Quick filters">
          <button
            type="button"
            class="chip-btn"
            class:active={urlState.documents === "all" && urlState.resolution === "all" && urlState.process === "all"}
            onclick={() => updateResearchUrl({ documents: "all", resolution: "all", process: "all" })}
          >
            All films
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
            Has resolution data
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

        <div class="toolbar-footer">
          <span class="fine" aria-live="polite">
            Showing <strong>{visibleFilms.length}</strong> films · Pick up to 3 to compare resolution
          </span>
          <div class="toolbar-right-actions">
            {#if hasFilters}
              <button
                type="button"
                class="reset-button"
                onclick={() => {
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
                }}
              >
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
                    width="48"
                    height="48"
                    loading="lazy"
                    decoding="async"
                  />
                {:else}
                  <span class="card-monogram" aria-hidden="true">{f.name.slice(0, 2).toUpperCase()}</span>
                {/if}
                <div class="card-titles">
                  <span class="card-kicker">{f.manufacturer} · {f.process}{f.scope !== "catalog" ? " · Supplement" : ""}</span>
                  <h3><a href={`/research/films/${f.id}`}>{f.name}</a></h3>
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
                <span class="status-pill mp">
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
              {documentationSummary(f.id)}{#if rel} · {rel.established ? "Base film:" : "Suspected base:"} <strong>{rel.candidate}</strong>{/if}
            </p>

            <div class="card-actions">
              <a class="card-link-primary" href={`/research/films/${f.id}`}>Details →</a>
              {#if primaryDoc}
                <a
                  href={publicDocumentPath(primaryDoc.repositoryPath)}
                  target="_blank"
                  rel="noreferrer"
                >
                  PDF ↗
                </a>
              {/if}
              <a href={`/research?view=resolution&film1=${f.id}`}>Resolution</a>
              {#if rel}
                <a href={`/research?view=family&family=${f.id}`}>Family</a>
              {/if}
            </div>
          </article>
        {:else}
          <div class="empty-card">
            <p class="empty-message">No films match these filters.</p>
            <button
              type="button"
              onclick={() =>
                updateResearchUrl({
                  q: "",
                  manufacturer: "all",
                  process: "all",
                  documents: "all",
                  relationship: "all",
                  resolution: "all",
                  supplements: "0",
                })}
            >
              Reset all filters
            </button>
          </div>
        {/each}
      </div>

      {#if pickedIds.length > 0}
        <div class="compare-tray" role="region" aria-label="Selected films to compare">
          <div class="tray-picks">
            <span class="kicker">Compare ({pickedIds.length}/3)</span>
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
            <a class="tray-go-btn" href={compareHref(pickedIds)}>Open comparison →</a>
          </div>
        </div>
      {/if}

      <details class="supplement-links">
        <summary>Reference B&amp;W films &amp; Flic Cine Color ({researchFilms.filter((f) => f.scope !== "catalog").length})</summary>
        <p class="fine">These extra stocks aren't part of the 60-film color catalog, but they're useful MTF benchmarks and respool references.</p>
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
    <section id="methodology">
      <div class="section-heading">
        <div>
          <p class="kicker">HOW IT WORKS</p>
          <h2>Resolution math &amp; limits</h2>
        </div>
      </div>
      <div class="method-grid">
        <article>
          <h3>How megapixels are estimated</h3>
          <p><code>MP = W × H × (2 × R)² / 1,000,000</code></p>
          <p>W and H are the frame width and height in millimetres, and R is the spatial frequency in cycles/mm. It gives a theoretical 2× Nyquist equivalent—helpful for comparing frame sizes, not a real-world camera test.</p>
        </article>
        <article>
          <h3>Why the test type matters</h3>
          <p>Low-contrast targets (1.6:1), high-contrast targets (1000:1), MTF50, and partial MTF10 measure very different things. Numbers read off MTF graphs are approximate, and differences between RGB layers aren't error bars.</p>
        </article>
        <article>
          <h3>Base film vs. retail roll</h3>
          <p>Chemistry and film versions change results. Old aerial AN-6 sheets or cinema ECN-2 curves don't automatically match what you'll get from a retail C-41 roll.</p>
        </article>
        <article>
          <h3>Raw data downloads</h3>
          <p>{researchCounts.productInputs} color films have their own resolution numbers, and {researchCounts.baseEstimates} use confirmed base-film proxies. Want to inspect the raw numbers? Download the JSON files behind this page:</p>
          <p><a href="/research-assets/calculation-inputs.json" download>Calculation data (JSON)</a> · <a href="/research-assets/derivative-investigation.json" download>Film family notes (JSON)</a></p>
        </article>
        <article class="span-2">
          <h3>Reference guides &amp; target sheets</h3>
          <p class="fine" style="margin-bottom: 0.5rem;">Extra target charts and reference catalogs hosted locally so you can open them directly:</p>
          <ul class="ref-pdf-list">
            {#each referenceDocs as doc}
              <li>
                <a href={`/${doc.repositoryPath.replace(/^static\//, "")}`} target="_blank" rel="noreferrer">{doc.title} ↗</a>
                <span class="fine">({(doc.fileSizeBytes / 1024).toFixed(0)} KB · {doc.pageCount} pp.)</span>
              </li>
            {/each}
          </ul>
        </article>
      </div>
    </section>

    <section id="library">
      <div class="section-heading">
        <div>
          <p class="kicker">REFERENCES</p>
          <h2>Sources ({matchingSources.length})</h2>
        </div>
        <p>Dates show when we last checked each link, not when a film was released or discontinued.</p>
      </div>

      <div class="toolbar-card">
        <div class="source-filters">
          <label>
            Search references
            <input
              type="search"
              aria-label="Search research sources"
              placeholder="Title, author, or finding…"
              value={sourceQuery}
              oninput={(e) => updateResearchUrl({ sourceQuery: e.currentTarget.value })}
            />
          </label>
          <label>
            Source type
            <select
              aria-label="Research source type"
              value={sourceType}
              onchange={(e) => updateResearchUrl({ sourceType: e.currentTarget.value })}
            >
              <option value="all">All types</option>
              {#each sourceTypes as t}
                <option value={t}>{t.replaceAll("-", " ")}</option>
              {/each}
            </select>
          </label>
        </div>
        <div class="quick-chips">
          <button
            type="button"
            class="chip-btn"
            class:active={sourceType === "all"}
            onclick={() => updateResearchUrl({ sourceType: "all" })}
          >
            All ({researchSources.length})
          </button>
          {#each sourceTypes as t}
            <button
              type="button"
              class="chip-btn"
              class:active={sourceType === t}
              onclick={() => updateResearchUrl({ sourceType: sourceType === t ? "all" : t })}
            >
              {t.replaceAll("-", " ")}
            </button>
          {/each}
        </div>
      </div>

      <div class="source-card-grid">
        {#each displayedSources as s (s.id)}
          <article class="research-source-card">
            <div class="source-card-meta">
              <span class="kicker">{s.type.replaceAll("-", " ")}</span>
              <span class="fine">Last checked {s.checkedAt}</span>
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
