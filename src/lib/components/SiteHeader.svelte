<script lang="ts">
  import { page } from "$app/state";
  import { goto } from "$app/navigation";
  import { language, t } from "$lib/i18n";
  import { globalSearchQuery } from "$lib/data/searchStore";
  import { filmStocks } from "$lib/data/filmStocks";
  import { updateResearchUrl } from "./researchUrl";
  import LanguageSwitcher from "./LanguageSwitcher.svelte";
  import ThemeToggle from "./ThemeToggle.svelte";

  let searchInputEl: HTMLInputElement | undefined = $state();
  let searchFocused = $state(false);
  let activeSuggestionIdx = $state(-1);

  const isComparePage = $derived(page.url.pathname === "/");
  const isResearchListPage = $derived(page.url.pathname === "/research");

  const labels = $derived(
    ({
      en: { compare: "Compare", research: "Research", about: "About" },
      es: { compare: "Comparar", research: "Investigación", about: "Acerca de" },
      fr: { compare: "Comparer", research: "Recherche", about: "À propos" },
    })[$language],
  );

  // Keep header search synced with /research ?q= when on the research catalog
  $effect(() => {
    if (isResearchListPage) {
      const urlQ = page.url.searchParams.get("q") ?? "";
      if ($globalSearchQuery !== urlQ) {
        $globalSearchQuery = urlQ;
      }
    }
  });

  const quickMatches = $derived.by(() => {
    const q = $globalSearchQuery.trim().toLowerCase();
    if (!q || isComparePage || isResearchListPage) return [];
    return filmStocks
      .filter(
        (film) =>
          film.name.toLowerCase().includes(q) ||
          film.manufacturer.toLowerCase().includes(q) ||
          film.aliases.some((alias) => alias.toLowerCase().includes(q)),
      )
      .slice(0, 6);
  });

  const showQuickResults = $derived(
    searchFocused && quickMatches.length > 0 && !isComparePage && !isResearchListPage,
  );

  function handleSearchInput(e: Event) {
    const val = (e.target as HTMLInputElement).value;
    $globalSearchQuery = val;
    activeSuggestionIdx = -1;
    if (isResearchListPage) {
      updateResearchUrl({ q: val, view: page.url.searchParams.get("view") ?? "films" });
    }
  }

  function clearSearch() {
    $globalSearchQuery = "";
    activeSuggestionIdx = -1;
    if (isResearchListPage) {
      updateResearchUrl({ q: "" });
    }
    searchInputEl?.focus();
  }

  function handleSearchKeyDown(e: KeyboardEvent) {
    if (e.key === "Escape") {
      searchFocused = false;
      searchInputEl?.blur();
      return;
    }
    if (showQuickResults) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        activeSuggestionIdx = (activeSuggestionIdx + 1) % quickMatches.length;
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        activeSuggestionIdx =
          activeSuggestionIdx <= 0 ? quickMatches.length - 1 : activeSuggestionIdx - 1;
        return;
      }
      if (e.key === "Enter" && activeSuggestionIdx >= 0) {
        e.preventDefault();
        const picked = quickMatches[activeSuggestionIdx];
        searchFocused = false;
        goto(`/?film=${encodeURIComponent(picked.id)}`);
        return;
      }
    }
    if (e.key === "Enter" && !isComparePage && !isResearchListPage) {
      searchFocused = false;
      goto(`/?q=${encodeURIComponent($globalSearchQuery.trim())}`);
    }
  }

  function handleGlobalKeyDown(e: KeyboardEvent) {
    if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
    const target = e.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT" ||
        target.isContentEditable)
    ) {
      return;
    }
    e.preventDefault();
    searchInputEl?.focus();
    searchInputEl?.select();
  }
</script>

<svelte:window onkeydown={handleGlobalKeyDown} />

<a class="skip-link" href="#main-content">{$t.a11ySkipToContent}</a>

<header class="site-header">
  <div class="header-left">
    <a href="/" class="site-brand" aria-label="Film Color Reference home">
      <div class="brand-icon" aria-hidden="true">
        <img src="/favicon.svg" alt="" width="34" height="34" class="brand-logo" />
      </div>
      <div class="brand-text">
        <span class="brand-title">{$t.appTitle}</span>
        <span class="brand-subtitle">{$t.appSubtitle}</span>
      </div>
    </a>

    <nav class="nav-links" aria-label={$t.a11yMainNavigation}>
      <a
        href="/"
        class="nav-link"
        class:active={page.url.pathname === "/"}
        aria-current={page.url.pathname === "/" ? "page" : undefined}
      >
        {labels.compare}
      </a>
      <a
        href="/research"
        class="nav-link"
        class:active={page.url.pathname.startsWith("/research")}
        aria-current={page.url.pathname.startsWith("/research") ? "page" : undefined}
      >
        {labels.research}
      </a>
      <a
        href="/about"
        class="nav-link"
        class:active={page.url.pathname === "/about"}
        aria-current={page.url.pathname === "/about" ? "page" : undefined}
      >
        {labels.about}
      </a>
    </nav>
  </div>

  <div class="header-right">
    <div class="search-shell">
      <div class="search-box" role="search">
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <label for="header-search" class="visually-hidden">{$t.searchPlaceholder}</label>
        <input
          bind:this={searchInputEl}
          id="header-search"
          type="search"
          placeholder={$t.searchPlaceholder}
          value={$globalSearchQuery}
          oninput={handleSearchInput}
          onkeydown={handleSearchKeyDown}
          onfocus={() => (searchFocused = true)}
          onblur={() => setTimeout(() => (searchFocused = false), 160)}
          aria-label={$t.searchPlaceholder}
          autocomplete="off"
        />
        {#if $globalSearchQuery}
          <button
            type="button"
            class="search-clear"
            onclick={clearSearch}
            aria-label="Clear search"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        {:else}
          <kbd class="search-kbd" aria-hidden="true">/</kbd>
        {/if}
      </div>

      {#if showQuickResults}
        <div class="quick-jump-menu" role="listbox" aria-label="Matching film stocks">
          {#each quickMatches as film, idx}
            <div class="quick-jump-row" class:highlighted={idx === activeSuggestionIdx} role="option" aria-selected={idx === activeSuggestionIdx}>
              <a
                href={`/?film=${encodeURIComponent(film.id)}`}
                class="quick-jump-main"
                onmousedown={(e) => e.preventDefault()}
                onclick={() => (searchFocused = false)}
              >
                <span class="qj-name">{film.name}</span>
                <span class="qj-meta">{film.speed.label} · {film.process}</span>
              </a>
              <a
                href={`/research/films/${film.id}`}
                class="qj-dossier"
                onmousedown={(e) => e.preventDefault()}
                onclick={() => (searchFocused = false)}
              >
                PDF/Spec →
              </a>
            </div>
          {/each}
        </div>
      {/if}
    </div>

    <div class="header-controls">
      <LanguageSwitcher />
      <ThemeToggle />
    </div>
  </div>
</header>

<style>
  .site-header {
    position: sticky;
    top: 0;
    z-index: 100;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    min-block-size: var(--site-header-height, 54px);
    padding: 0.4rem 1.25rem;
    background: var(--chrome-bg);
    border-bottom: 1px solid var(--border-subtle);
    transition: background-color var(--transition-base), border-color var(--transition-base);
  }

  .header-left {
    display: flex;
    align-items: center;
    gap: 1.35rem;
    min-width: 0;
  }

  .site-brand {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    text-decoration: none;
    color: var(--text-primary);
    flex-shrink: 0;
  }

  .brand-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    flex-shrink: 0;
  }

  .brand-logo {
    width: 100%;
    height: 100%;
    display: block;
  }

  .brand-text {
    display: flex;
    flex-direction: column;
  }

  .brand-title {
    font-size: 0.96rem;
    font-weight: 700;
    letter-spacing: -0.02em;
    color: var(--text-primary);
    line-height: 1.15;
  }

  .brand-subtitle {
    font-size: 0.68rem;
    color: var(--text-muted);
    line-height: 1.2;
    margin-top: 1px;
  }

  .nav-links {
    display: flex;
    align-items: center;
    gap: 0.2rem;
    padding-left: 1.1rem;
    border-left: 1px solid var(--border-subtle);
  }

  .nav-link {
    position: relative;
    display: inline-flex;
    align-items: center;
    padding: 0.42rem 0.78rem;
    font-size: 0.84rem;
    font-weight: 500;
    color: var(--text-secondary);
    border-radius: var(--radius-sm);
    text-decoration: none;
    transition: color var(--transition-fast), background-color var(--transition-fast);
  }

  .nav-link:hover {
    color: var(--text-primary);
    background: var(--bg-card-hover);
  }

  .nav-link.active {
    color: var(--text-primary);
    background: var(--bg-elevated);
    font-weight: 600;
  }

  .nav-link.active::after {
    content: "";
    position: absolute;
    left: 0.65rem;
    right: 0.65rem;
    bottom: 2px;
    height: 2px;
    border-radius: 1px;
    background: var(--accent-primary);
  }

  .header-right {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    flex-shrink: 0;
  }

  .header-controls {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .search-shell {
    position: relative;
  }

  .search-box {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    height: 34px;
    padding: 0 0.65rem;
    background: var(--bg-card);
    border: 1px solid var(--border-medium);
    border-radius: var(--radius-sm);
    width: 240px;
    transition: border-color var(--transition-fast), background-color var(--transition-fast);
  }

  .search-box:focus-within {
    border-color: var(--accent-primary);
    background: var(--bg-secondary);
  }

  .search-box svg {
    color: var(--text-muted);
    flex-shrink: 0;
  }

  .search-box input {
    background: none;
    border: none;
    color: var(--text-primary);
    font-size: 0.81rem;
    width: 100%;
    min-width: 0;
    outline: none;
  }

  .search-box input::placeholder {
    color: var(--text-muted);
  }

  .search-box input::-webkit-search-cancel-button {
    display: none;
  }

  .search-kbd {
    font-family: var(--font-mono);
    font-size: 0.68rem;
    line-height: 1;
    padding: 0.16rem 0.36rem;
    border-radius: 4px;
    border: 1px solid var(--border-medium);
    color: var(--text-muted);
    background: var(--bg-secondary);
    flex-shrink: 0;
  }

  .search-clear {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    border-radius: 4px;
    color: var(--text-muted);
    flex-shrink: 0;
  }

  .search-clear:hover {
    color: var(--text-primary);
    background: var(--bg-elevated);
  }

  .quick-jump-menu {
    position: absolute;
    top: calc(100% + 6px);
    right: 0;
    width: 310px;
    background: var(--bg-card);
    border: 1px solid var(--border-medium);
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-lg);
    padding: 0.35rem;
    z-index: 200;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .quick-jump-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    padding: 0.42rem 0.55rem;
    border-radius: var(--radius-sm);
  }

  .quick-jump-row:hover,
  .quick-jump-row.highlighted {
    background: var(--bg-card-hover);
  }

  .quick-jump-main {
    display: flex;
    flex-direction: column;
    min-width: 0;
    flex: 1;
    color: var(--text-primary);
  }

  .qj-name {
    font-size: 0.82rem;
    font-weight: 600;
    color: var(--text-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .qj-meta {
    font-family: var(--font-mono);
    font-size: 0.68rem;
    color: var(--text-muted);
  }

  .qj-dossier {
    font-family: var(--font-mono);
    font-size: 0.68rem;
    font-weight: 500;
    color: var(--accent-primary);
    white-space: nowrap;
    padding: 0.2rem 0.4rem;
    border-radius: 4px;
  }

  .qj-dossier:hover {
    background: var(--accent-primary-tint);
  }

  @media (max-width: 1024px) {
    .brand-subtitle {
      display: none;
    }

    .search-box {
      width: 190px;
    }
  }

  @media (max-width: 760px) {
    .site-header {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 0.45rem 0.75rem;
      padding: 0.5rem 0.9rem;
    }

    .header-left {
      display: contents;
    }

    .site-brand {
      grid-column: 1;
      grid-row: 1;
    }

    .brand-icon {
      width: 28px;
      height: 28px;
    }

    .brand-title {
      font-size: 0.88rem;
    }

    .header-right {
      grid-column: 2;
      grid-row: 1;
      gap: 0.5rem;
    }

    .search-shell {
      display: none;
    }

    .nav-links {
      grid-row: 2;
      grid-column: 1 / -1;
      justify-content: center;
      border-left: 0;
      padding-left: 0;
      border-top: 1px solid var(--border-subtle);
      padding-top: 0.35rem;
      gap: 0.25rem;
    }

    .nav-link {
      flex: 1;
      justify-content: center;
      min-height: 40px;
      font-size: 0.82rem;
    }
  }
</style>
