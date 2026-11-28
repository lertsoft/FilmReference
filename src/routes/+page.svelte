<script lang="ts">
  import SeoHead from "$lib/components/SeoHead.svelte";
  import { onMount } from "svelte";
  import { page } from "$app/state";
  import { filmStocks, type FilmStock } from "$lib/data/filmStocks";
  import RadarChart from "$lib/components/RadarChart.svelte";
  import FilmSelector from "$lib/components/FilmSelector.svelte";
  import AnalysisPanel from "$lib/components/AnalysisPanel.svelte";
  import AttributionBanner from "$lib/components/AttributionBanner.svelte";
  import { globalSearchQuery } from "$lib/data/searchStore";
  import { t } from "$lib/i18n";
  import { openFeedback } from "$lib/feedback.svelte";

  let { data } = $props();
  let selectedFilms: FilmStock[] = $state(
    filmStocks.filter((film) => film.id === data.initialFilm),
  );
  let showReference = $state(true);

  // Mobile tab state
  let activeTab: "films" | "chart" | "analysis" = $state("chart");

  onMount(() => {
    const q = page.url.searchParams.get("q");
    if (q) {
      $globalSearchQuery = q;
    }
    // Pre-select reference film or default if needed
    const filmParam = page.url.searchParams.get("film");
    if (filmParam) {
      const match = filmStocks.find((f) => f.id === filmParam);
      if (match) selectedFilms = [match];
    }
  });

  const filteredFilms = $derived(
    filmStocks.filter(
      (film) =>
        film.name.toLowerCase().includes($globalSearchQuery.toLowerCase()) ||
        film.manufacturer
          .toLowerCase()
          .includes($globalSearchQuery.toLowerCase()) ||
        film.aliases.some((alias) =>
          alias.toLowerCase().includes($globalSearchQuery.toLowerCase()),
        ) ||
        film.emulsionFamilyId
          .toLowerCase()
          .includes($globalSearchQuery.toLowerCase()),
    ),
  );

  function toggleFilm(film: FilmStock) {
    const index = selectedFilms.findIndex((f) => f.id === film.id);
    if (index >= 0) {
      selectedFilms = selectedFilms.filter((f) => f.id !== film.id);
    } else if (selectedFilms.length < 3) {
      selectedFilms = [...selectedFilms, film];
    }
  }

  function toggleReference() {
    showReference = !showReference;
  }
</script>

<SeoHead
  title="Film Stock Comparison | Film Color Reference"
  description="Compare analog film stocks, ISO speeds, processing and color research. Find technical datasheets and check the sources behind each observation."
/>

<div class="app-container">
  <div class="comparison-intro">
    <h1>Compare film stocks</h1>
    <p>
      Choose up to three films to compare specs and color notes. <a
        href="/research">Browse datasheets &amp; resolution research</a
      >
      <span class="intro-feedback-mobile mobile-only">
        · <button
          type="button"
          class="inline-feedback-link"
          onclick={() =>
            openFeedback({
              topic: "fix",
              contextLabel: selectedFilms.map((f) => f.name).join(", "),
            })}
        >
          {$t.feedbackButton}
        </button>
      </span>
    </p>
  </div>

  <!-- Attribution Banner -->
  <AttributionBanner initiallyDismissed={data.bannerDismissed} />

  <!-- Mobile Tab Navigation -->
  <nav class="mobile-tabs mobile-only" aria-label="Mobile workspace views">
    <button
      type="button"
      class="tab-btn"
      class:active={activeTab === "films"}
      onclick={() => (activeTab = "films")}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
      >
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
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
      >
        <polygon points="12 2 2 7 12 12 22 7 12 2" />
        <polyline points="2 17 12 22 22 17" />
        <polyline points="2 12 12 17 22 12" />
      </svg>
      <span>{$t.chart}</span>
    </button>
    <button
      type="button"
      class="tab-btn"
      class:active={activeTab === "analysis"}
      onclick={() => (activeTab = "analysis")}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
      >
        <path
          d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"
        />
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
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
      >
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
  <main id="main-content" class="main-content">
    <!-- Screen reader announcements -->
    <div
      class="visually-hidden"
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      {#if $globalSearchQuery && filteredFilms.length !== filmStocks.length}
        {filteredFilms.length} {$t.a11ySearchResults}
      {/if}
    </div>

    <!-- Left Panel - Film Selector -->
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
        onToggleReference={toggleReference}
      />
    </aside>

    <!-- Center - Scope & Visualizer -->
    <section
      class="panel center-panel"
      class:mobile-hidden={activeTab !== "chart"}
      aria-label={$t.a11yColorChart}
    >
      <div class="chart-wrapper">
        <RadarChart {selectedFilms} {showReference} />
      </div>
    </section>

    <!-- Right Panel - Analysis & Description -->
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
    <div class="mobile-selection-bar mobile-only">
      <div class="selection-pills">
        {#each selectedFilms as film, i}
          <button
            type="button"
            class="selection-pill"
            style="--pill-color: {['#ef4444', '#f59e0b', '#8b5cf6'][i]}"
            onclick={() => toggleFilm(film)}
          >
            <span class="pill-name">{film.name}</span>
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        {/each}
      </div>
    </div>
  {/if}

  <!-- Footer (Desktop Only) -->
  <footer class="app-footer desktop-only">
    <div class="footer-content">
      <span class="footer-text">{$t.footerTitle}</span>
      <span class="footer-divider">•</span>
      <span class="footer-text">
        {#each $t.madeWith.split("<RONNY>") as part, i}
          <span>{part}</span>
          {#if i < $t.madeWith.split("<RONNY>").length - 1}
            <a href="https://ron.nyc" target="_blank" rel="noopener noreferrer"
              >Ronny</a
            >
          {/if}
        {/each}
      </span>
      <span class="footer-divider">•</span>
      <button
        type="button"
        class="footer-feedback-btn"
        onclick={() =>
          openFeedback({
            topic: "fix",
            contextLabel: selectedFilms.map((f) => f.name).join(", "),
          })}
      >
        {$t.feedbackButton}
      </button>
    </div>
  </footer>
</div>

<style>
  .comparison-intro {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.35rem 1rem;
    padding: 0.4rem 1.25rem;
    border-bottom: 1px solid var(--border-subtle);
    flex-shrink: 0;
  }
  .comparison-intro h1 {
    font-size: 1rem;
    font-weight: 600;
    margin: 0;
  }
  .comparison-intro p {
    font-size: 0.8rem;
    color: var(--text-secondary);
    margin: 0;
  }
  .app-container {
    flex: 1 1 0;
    min-block-size: 0;
    block-size: calc(100dvh - var(--site-header-height, 56px));
    max-block-size: 100%;
    overflow: clip;
    display: flex;
    flex-direction: column;
    position: relative;
    z-index: 1;
  }

  .desktop-only {
    display: flex;
  }
  .mobile-only {
    display: none;
  }

  /* Main Content Layout */
  .main-content {
    display: grid;
    grid-template-columns: 280px minmax(0, 1fr) clamp(380px, 31vw, 460px);
    gap: 0.9rem;
    padding: 0.75rem 1.25rem;
    flex: 1 1 0;
    min-block-size: 0;
    overflow: clip;
    align-items: stretch;
    max-width: 1760px;
    width: 100%;
    margin: 0 auto;
  }

  .panel {
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-lg);
    padding: 0.95rem 1rem;
    min-block-size: 0;
    min-inline-size: 0;
    transition: border-color var(--transition-base);
    box-shadow: var(--shadow-sm);
  }

  .panel:hover {
    border-color: var(--border-medium);
  }

  .left-panel {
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

  .right-panel {
    display: flex;
    flex-direction: column;
    block-size: 100%;
    max-block-size: 100%;
    overflow: clip;
  }

  /* Mobile Tabs */
  .mobile-tabs {
    display: none;
  }

  .tab-btn {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.45rem;
    padding: 0.65rem 0.5rem;
    border-radius: var(--radius-sm);
    color: var(--text-secondary);
    font-size: 0.8rem;
    font-weight: 500;
    transition: all var(--transition-fast);
  }

  .tab-btn:hover {
    color: var(--text-primary);
    background: var(--bg-card-hover);
  }

  .tab-btn.active {
    color: var(--accent-primary);
    background: rgba(139, 92, 246, 0.12);
    font-weight: 600;
  }

  .badge-count {
    font-size: 0.65rem;
    font-weight: 700;
    padding: 0.1rem 0.35rem;
    background: var(--accent-primary);
    color: #ffffff;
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
    font-size: 0.875rem;
    width: 100%;
    outline: none;
  }

  .mobile-selection-bar {
    display: none;
  }

  .selection-pills {
    display: flex;
    gap: 0.5rem;
    overflow-x: auto;
  }

  .selection-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.35rem 0.65rem;
    background: var(--bg-secondary);
    border: 1px solid var(--border-medium);
    border-left: 3px solid var(--pill-color);
    border-radius: var(--radius-sm);
    font-size: 0.75rem;
    color: var(--text-primary);
    white-space: nowrap;
  }

  /* Footer */
  .app-footer {
    padding: 0.35rem 1.25rem;
    border-top: 1px solid var(--border-subtle);
    background: var(--glass-bg);
    flex-shrink: 0;
  }

  .footer-content {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    font-size: 0.72rem;
    color: var(--text-muted);
  }

  .footer-divider {
    color: var(--border-medium);
  }

  .footer-text a {
    color: var(--accent-primary);
    font-weight: 500;
  }

  .footer-text a:hover {
    text-decoration: underline;
  }

  .footer-feedback-btn,
  .inline-feedback-link {
    color: var(--accent-primary);
    font-weight: 500;
    font-size: inherit;
    padding: 0;
  }

  .footer-feedback-btn:hover,
  .inline-feedback-link:hover {
    text-decoration: underline;
  }

  .intro-feedback-mobile {
    display: none;
  }

  /* Responsive media queries */
  @media (max-width: 1280px) {
    .main-content {
      grid-template-columns: 256px minmax(0, 1fr) clamp(345px, 33vw, 410px);
      gap: 0.75rem;
      padding: 0.65rem 0.9rem;
    }
  }

  @media (max-width: 1024px) {
    .app-container {
      block-size: auto;
      max-block-size: none;
      min-block-size: calc(100dvh - var(--site-header-height, 56px));
      overflow: visible;
    }
    .comparison-intro {
      padding: 14px 16px;
    }
    .desktop-only {
      display: none !important;
    }
    .mobile-only {
      display: flex !important;
    }

    .intro-feedback-mobile.mobile-only {
      display: inline !important;
    }

    .mobile-tabs {
      display: flex;
      background: var(--bg-card);
      border-bottom: 1px solid var(--border-subtle);
      padding: 0.5rem 1rem;
      gap: 0.5rem;
      position: sticky;
      top: 56px;
      z-index: 50;
    }

    .mobile-search {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.65rem 1rem;
      background: var(--bg-card);
      border-bottom: 1px solid var(--border-subtle);
    }

    .mobile-selection-bar {
      display: block;
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      padding: 0.75rem 1rem;
      background: var(--glass-bg);
      backdrop-filter: blur(20px);
      border-top: 1px solid var(--border-subtle);
      z-index: 40;
    }

    .main-content {
      display: flex;
      flex-direction: column;
      padding: 1rem;
      gap: 1rem;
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
