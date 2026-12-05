<script lang="ts">
  import SeoHead from "$lib/components/SeoHead.svelte";
  import { onMount, untrack } from "svelte";
  import { page } from "$app/state";
  import { replaceState } from "$app/navigation";
  import { browser } from "$app/environment";
  import { filmStocks, type FilmStock } from "$lib/data/filmStocks";
  import RadarChart from "$lib/components/RadarChart.svelte";
  import FilmSelector from "$lib/components/FilmSelector.svelte";
  import AnalysisPanel from "$lib/components/AnalysisPanel.svelte";
  import AttributionBanner from "$lib/components/AttributionBanner.svelte";
  import SiteFooter from "$lib/components/SiteFooter.svelte";
  import { globalSearchQuery } from "$lib/data/searchStore";
  import { t } from "$lib/i18n";
  import { openFeedback } from "$lib/feedback.svelte";

  let { data } = $props();

  const filmById = new Map(filmStocks.map((f) => [f.id, f]));
  const slotVars = [
    "var(--comparison-1)",
    "var(--comparison-2)",
    "var(--comparison-3)",
  ] as const;

  const presets: { label: string; ids: string[] }[] = [
    { label: "Portra 400 vs UltraMax", ids: ["kodak_portra_400", "kodak_ultramax_400"] },
    { label: "Gold 200 vs ColorPlus", ids: ["kodak_gold_200", "kodak_colorplus_200"] },
    { label: "Ektar 100 vs Portra 160", ids: ["kodak_ektar_100", "kodak_portra_160"] },
    { label: "50D vs Candido 800T", ids: ["cinestill_50d", "candido_800t"] },
  ];

  function resolveFilmIds(ids: string[]): FilmStock[] {
    const out: FilmStock[] = [];
    for (const id of ids) {
      const match = filmById.get(id);
      if (match && !out.some((f) => f.id === match.id) && out.length < 3) {
        out.push(match);
      }
    }
    return out;
  }

  let selectedFilms: FilmStock[] = $state(untrack(() => resolveFilmIds(data.initialFilms ?? [])));
  let showReference = $state(true);
  let activeTab: "films" | "chart" | "analysis" = $state("chart");
  let shareCopied = $state(false);

  function syncUrl(films: FilmStock[]) {
    if (!browser) return;
    const nextUrl = new URL(window.location.href);
    nextUrl.searchParams.delete("film");
    if (films.length === 0) {
      nextUrl.searchParams.set("films", "none");
    } else {
      nextUrl.searchParams.set("films", films.map((f) => f.id).join(","));
    }
    replaceState(nextUrl.pathname + nextUrl.search + nextUrl.hash, {});
  }

  onMount(() => {
    const q = page.url.searchParams.get("q");
    if (q) {
      $globalSearchQuery = q;
    }
    const filmsParam = page.url.searchParams.get("films");
    const filmParam = page.url.searchParams.get("film");
    if (filmsParam === "none") {
      selectedFilms = [];
    } else if (filmsParam) {
      selectedFilms = resolveFilmIds(filmsParam.split(",").map((s) => s.trim()));
    } else if (filmParam) {
      const match = filmById.get(filmParam);
      if (match) selectedFilms = [match];
    }
  });

  const filteredFilms = $derived(
    filmStocks.filter((film) => {
      const q = $globalSearchQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        film.name.toLowerCase().includes(q) ||
        film.manufacturer.toLowerCase().includes(q) ||
        film.process.toLowerCase().includes(q) ||
        film.speed.label.toLowerCase().includes(q) ||
        film.aliases.some((alias) => alias.toLowerCase().includes(q)) ||
        film.emulsionFamilyId.toLowerCase().includes(q)
      );
    }),
  );

  function toggleFilm(film: FilmStock) {
    const exists = selectedFilms.some((f) => f.id === film.id);
    if (exists) {
      selectedFilms = selectedFilms.filter((f) => f.id !== film.id);
    } else if (selectedFilms.length < 3) {
      selectedFilms = [...selectedFilms, film];
    } else {
      return;
    }
    syncUrl(selectedFilms);
  }

  function clearFilms() {
    selectedFilms = [];
    syncUrl(selectedFilms);
  }

  function applyPreset(ids: string[]) {
    selectedFilms = resolveFilmIds(ids);
    syncUrl(selectedFilms);
  }

  function isPresetActive(ids: string[]): boolean {
    return (
      selectedFilms.length === ids.length &&
      ids.every((id, idx) => selectedFilms[idx]?.id === id)
    );
  }

  function toggleReference() {
    showReference = !showReference;
  }

  async function copyCompareLink() {
    if (!browser) return;
    syncUrl(selectedFilms);
    try {
      await navigator.clipboard.writeText(window.location.href);
      shareCopied = true;
      setTimeout(() => (shareCopied = false), 1800);
    } catch {
      shareCopied = false;
    }
  }
</script>

<SeoHead
  title="Film Stock Comparison | Film Color Reference"
  description="Compare analog film stocks, ISO speeds, processing and color research. Find technical datasheets and check the sources behind each observation."
/>

<div class="app-container">
  <div class="workspace-strip">
    <div class="strip-left">
      <h1>Compare film stocks</h1>
      <div class="preset-group desktop-only" role="group" aria-label="Quick comparison presets">
        {#each presets as preset}
          <button
            type="button"
            class="preset-chip"
            class:active={isPresetActive(preset.ids)}
            onclick={() => applyPreset(preset.ids)}
          >
            {preset.label}
          </button>
        {/each}
      </div>
    </div>

    <div class="strip-right">
      {#if selectedFilms.length > 0}
        <button type="button" class="strip-action desktop-only" onclick={copyCompareLink}>
          {#if shareCopied}
            Link copied
          {:else}
            Copy link
          {/if}
        </button>
      {/if}
      <a class="strip-link" href="/research">Datasheets &amp; resolution →</a>
      <button
        type="button"
        class="strip-feedback mobile-only"
        onclick={() =>
          openFeedback({
            topic: "fix",
            contextLabel: selectedFilms.map((f) => f.name).join(", "),
          })}
      >
        {$t.feedbackButton}
      </button>
    </div>
  </div>

  <AttributionBanner initiallyDismissed={data.bannerDismissed} />

  <!-- Mobile Tab Navigation -->
  <nav class="mobile-tabs mobile-only" aria-label="Mobile workspace views">
    <button
      type="button"
      class="tab-btn"
      class:active={activeTab === "films"}
      onclick={() => (activeTab = "films")}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
      <span>{$t.films}</span>
      {#if selectedFilms.length > 0}
        <span class="badge-count">{selectedFilms.length}</span>
      {/if}
    </button>
    <button
      type="button"
      class="tab-btn"
      class:active={activeTab === "chart"}
      onclick={() => (activeTab = "chart")}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <line x1="12" y1="3" x2="12" y2="21" />
        <line x1="3" y1="12" x2="21" y2="12" />
      </svg>
      <span>{$t.chart}</span>
    </button>
    <button
      type="button"
      class="tab-btn"
      class:active={activeTab === "analysis"}
      onclick={() => (activeTab = "analysis")}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
      </svg>
      <span>{$t.analysis}</span>
    </button>
  </nav>

  <!-- Mobile Search Bar in films tab -->
  {#if activeTab === "films"}
    <div class="mobile-search mobile-only" role="search">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
      <input
        type="search"
        placeholder={$t.searchPlaceholder}
        bind:value={$globalSearchQuery}
        aria-label={$t.searchPlaceholder}
      />
    </div>
  {/if}

  <!-- Main 3-Column Content -->
  <main id="main-content" class="main-content" class:has-mobile-bar={selectedFilms.length > 0}>
    <div class="visually-hidden" role="status" aria-live="polite" aria-atomic="true">
      {#if $globalSearchQuery && filteredFilms.length !== filmStocks.length}
        {filteredFilms.length} {$t.a11ySearchResults}
      {/if}
    </div>

    <aside
      class="panel left-panel"
      class:mobile-hidden={activeTab !== "films"}
      aria-label={$t.a11yFilmSelection}
    >
      <FilmSelector
        films={filteredFilms}
        {selectedFilms}
        {showReference}
        onToggleFilm={toggleFilm}
        onClearFilms={clearFilms}
        onToggleReference={toggleReference}
      />
    </aside>

    <section
      class="panel center-panel"
      class:mobile-hidden={activeTab !== "chart"}
      aria-label={$t.a11yColorChart}
    >
      <div class="chart-wrapper">
        <RadarChart {selectedFilms} {showReference} onApplyPreset={applyPreset} />
      </div>
    </section>

    <aside
      class="panel right-panel"
      class:mobile-hidden={activeTab !== "analysis"}
      aria-label={$t.a11yAnalysisResults}
    >
      <AnalysisPanel {selectedFilms} />
    </aside>
  </main>

  <!-- Selected Films Floating Indicator (Mobile) -->
  {#if selectedFilms.length > 0}
    <div class="mobile-selection-bar mobile-only" role="region" aria-label="Selected film stocks">
      <div class="selection-pills">
        {#each selectedFilms as film, i}
          <div class="selection-pill">
            <span class="pill-swatch" style="background: {slotVars[i]}" aria-hidden="true"></span>
            <button
              type="button"
              class="pill-name"
              onclick={() => (activeTab = "analysis")}
            >
              {film.name}
            </button>
            <button
              type="button"
              class="pill-remove"
              aria-label={`Remove ${film.name}`}
              onclick={() => toggleFilm(film)}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        {/each}
      </div>
    </div>
  {/if}

  <div class="desktop-footer-wrap desktop-only">
    <SiteFooter
      compact
      topic="fix"
      contextLabel={selectedFilms.map((f) => f.name).join(", ")}
      pagePath="/"
    />
  </div>
</div>

<style>
  .app-container {
    flex: 1 1 0;
    min-block-size: 0;
    block-size: calc(100dvh - var(--site-header-height, 54px));
    max-block-size: 100%;
    overflow: clip;
    display: flex;
    flex-direction: column;
    position: relative;
  }

  .workspace-strip {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem 1.25rem;
    padding: 0.42rem 1.25rem;
    border-bottom: 1px solid var(--border-subtle);
    background: var(--bg-primary);
    flex-shrink: 0;
  }

  .strip-left {
    display: flex;
    align-items: center;
    gap: 1rem;
    min-width: 0;
    flex-wrap: wrap;
  }

  .workspace-strip h1 {
    font-size: 0.9rem;
    font-weight: 600;
    letter-spacing: -0.015em;
    color: var(--text-primary);
    white-space: nowrap;
  }

  .preset-group {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    flex-wrap: wrap;
  }

  .preset-chip {
    font-size: 0.73rem;
    font-weight: 500;
    padding: 0.22rem 0.58rem;
    border-radius: var(--radius-full);
    border: 1px solid var(--border-subtle);
    background: var(--bg-secondary);
    color: var(--text-secondary);
    transition: background-color var(--transition-fast), border-color var(--transition-fast), color var(--transition-fast);
  }

  .preset-chip:hover {
    color: var(--text-primary);
    border-color: var(--border-medium);
    background: var(--bg-card-hover);
  }

  .preset-chip.active {
    background: var(--accent-primary-tint);
    border-color: var(--accent-primary-border);
    color: var(--accent-primary);
    font-weight: 600;
  }

  .strip-right {
    display: flex;
    align-items: center;
    gap: 0.85rem;
    flex-shrink: 0;
  }

  .strip-action {
    font-family: var(--font-mono);
    font-size: 0.72rem;
    font-weight: 500;
    padding: 0.22rem 0.58rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-medium);
    background: var(--bg-card);
    color: var(--text-secondary);
    transition: border-color var(--transition-fast), color var(--transition-fast), background-color var(--transition-fast);
  }

  .strip-action:hover {
    color: var(--text-primary);
    border-color: var(--border-strong);
    background: var(--bg-card-hover);
  }

  .strip-link {
    font-size: 0.78rem;
    font-weight: 500;
    color: var(--accent-primary);
    white-space: nowrap;
  }

  .strip-link:hover {
    text-decoration: underline;
  }

  .strip-feedback {
    font-size: 0.78rem;
    font-weight: 500;
    color: var(--text-secondary);
  }

  .desktop-only {
    display: flex;
  }

  .desktop-footer-wrap {
    display: block;
    flex-shrink: 0;
  }

  .mobile-only {
    display: none;
  }

  /* Main 3-Column Workbench */
  .main-content {
    display: grid;
    grid-template-columns: 288px minmax(0, 1fr) clamp(395px, 32vw, 490px);
    gap: 0.75rem;
    padding: 0.65rem 1rem;
    flex: 1 1 0;
    min-block-size: 0;
    overflow: clip;
    align-items: stretch;
    max-width: 1840px;
    width: 100%;
    margin: 0 auto;
  }

  .panel {
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-lg);
    padding: 0.85rem 0.9rem;
    min-block-size: 0;
    min-inline-size: 0;
    transition: border-color var(--transition-fast);
  }

  .left-panel,
  .right-panel {
    display: flex;
    flex-direction: column;
    block-size: 100%;
    max-block-size: 100%;
    overflow: clip;
  }

  .center-panel {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    justify-content: flex-start;
    block-size: 100%;
    max-block-size: 100%;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-gutter: stable;
  }

  .chart-wrapper {
    width: 100%;
    flex: 1 1 0;
    min-block-size: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  /* Mobile Tabs & Controls */
  .mobile-tabs {
    display: none;
  }

  .tab-btn {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.4rem;
    min-height: 40px;
    padding: 0.45rem 0.5rem;
    border-radius: var(--radius-sm);
    color: var(--text-secondary);
    font-size: 0.8rem;
    font-weight: 500;
    transition: background-color var(--transition-fast), color var(--transition-fast);
  }

  .tab-btn:hover {
    color: var(--text-primary);
    background: var(--bg-card-hover);
  }

  .tab-btn.active {
    color: var(--accent-primary);
    background: var(--accent-primary-tint);
    font-weight: 600;
  }

  .badge-count {
    font-family: var(--font-mono);
    font-size: 0.66rem;
    font-weight: 700;
    padding: 0.08rem 0.36rem;
    background: var(--accent-primary);
    color: var(--accent-primary-ink);
    border-radius: var(--radius-full);
  }

  .mobile-search {
    display: none;
  }

  .mobile-search svg {
    color: var(--text-muted);
    flex-shrink: 0;
  }

  .mobile-search input {
    background: none;
    border: none;
    color: var(--text-primary);
    font-size: 0.88rem;
    width: 100%;
    outline: none;
  }

  .mobile-selection-bar {
    display: none;
  }

  .selection-pills {
    display: flex;
    gap: 0.45rem;
    overflow-x: auto;
  }

  .selection-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.32rem 0.55rem;
    background: var(--bg-card);
    border: 1px solid var(--border-medium);
    border-radius: var(--radius-sm);
    font-size: 0.76rem;
    color: var(--text-primary);
    white-space: nowrap;
  }

  .pill-swatch {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .pill-name {
    font-weight: 500;
    color: var(--text-primary);
  }

  .pill-remove {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    border-radius: 4px;
    color: var(--text-muted);
  }

  .pill-remove:hover {
    color: var(--text-primary);
    background: var(--bg-elevated);
  }

  @media (max-width: 1320px) {
    .main-content {
      grid-template-columns: 262px minmax(0, 1fr) clamp(355px, 34vw, 430px);
      gap: 0.65rem;
      padding: 0.6rem 0.8rem;
    }
  }

  @media (max-width: 1024px) {
    .app-container {
      block-size: auto;
      max-block-size: none;
      min-block-size: calc(100dvh - var(--site-header-height, 54px));
      overflow: visible;
    }

    .workspace-strip {
      padding: 0.6rem 0.9rem;
    }

    .desktop-only {
      display: none !important;
    }

    .mobile-only {
      display: flex !important;
    }

    .mobile-tabs {
      display: flex;
      background: var(--bg-secondary);
      border-bottom: 1px solid var(--border-subtle);
      padding: 0.4rem 0.75rem;
      gap: 0.4rem;
      position: sticky;
      top: 54px;
      z-index: 50;
    }

    .mobile-search {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.6rem 0.9rem;
      background: var(--bg-card);
      border-bottom: 1px solid var(--border-subtle);
    }

    .mobile-selection-bar {
      display: block;
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      padding: 0.6rem 0.85rem;
      background: var(--chrome-bg);
      border-top: 1px solid var(--border-medium);
      z-index: 40;
    }

    .main-content {
      display: flex;
      flex-direction: column;
      padding: 0.85rem;
      gap: 0.85rem;
    }

    .main-content.has-mobile-bar {
      padding-bottom: 4.5rem;
    }

    .panel {
      width: 100%;
      height: auto;
      max-height: none;
      position: static;
    }

    .mobile-hidden {
      display: none !important;
    }

    .left-panel,
    .right-panel {
      min-height: 400px;
    }
  }
</style>
