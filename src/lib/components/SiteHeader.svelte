<script lang="ts">
  import { page } from "$app/state";
  import { goto } from "$app/navigation";
  import { language, t } from "$lib/i18n";
  import { globalSearchQuery } from "$lib/data/searchStore";
  import LanguageSwitcher from "./LanguageSwitcher.svelte";
  import ThemeToggle from "./ThemeToggle.svelte";

  const labels = $derived(
    ({
      en: { compare: "Compare", research: "Research", about: "About" },
      es: { compare: "Comparar", research: "Investigación", about: "Acerca de" },
      fr: { compare: "Comparer", research: "Recherche", about: "À propos" },
    })[$language]
  );

  function handleSearchInput(e: Event) {
    const val = (e.target as HTMLInputElement).value;
    $globalSearchQuery = val;
    if (page.url.pathname !== "/" && !page.url.pathname.startsWith("/research")) {
      goto(`/?q=${encodeURIComponent(val)}`);
    }
  }

  function handleSearchKeyDown(e: KeyboardEvent) {
    if (e.key === "Enter" && page.url.pathname !== "/" && !page.url.pathname.startsWith("/research")) {
      goto(`/?q=${encodeURIComponent($globalSearchQuery)}`);
    }
  }
</script>

<a class="skip-link" href="#main-content">{$t.a11ySkipToContent}</a>

<header class="site-header">
  <div class="header-left">
    <a href="/" class="site-brand" aria-label="Film Color Reference home">
      <div class="brand-icon">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="2" y="2" width="20" height="20" rx="4" />
          <line x1="7" y1="2" x2="7" y2="22" />
          <line x1="17" y1="2" x2="17" y2="22" />
          <line x1="2" y1="12" x2="22" y2="12" />
          <circle cx="12" cy="7" r="1.5" fill="currentColor" />
          <circle cx="12" cy="17" r="1.5" fill="currentColor" />
        </svg>
      </div>
      <div class="brand-text">
        <span class="brand-title">{$t.appTitle}</span>
        <span class="brand-subtitle">{$t.appSubtitle}</span>
      </div>
    </a>
  </div>

  <div class="header-center">
    <div class="search-box" role="search">
      <svg
        width="15"
        height="15"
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
        id="header-search"
        type="search"
        placeholder={$t.searchPlaceholder}
        value={$globalSearchQuery}
        oninput={handleSearchInput}
        onkeydown={handleSearchKeyDown}
        aria-label={$t.searchPlaceholder}
      />
    </div>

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
    <LanguageSwitcher />
    <ThemeToggle />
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
    gap: 1.25rem;
    min-block-size: var(--site-header-height, 56px);
    padding: 0.45rem 1.25rem;
    background: var(--glass-bg);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border-bottom: 1px solid var(--border-subtle);
    transition: background-color var(--transition-base);
  }

  .header-left {
    display: flex;
    align-items: center;
    flex-shrink: 0;
  }

  .site-brand {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    text-decoration: none;
    color: var(--text-primary);
  }

  .brand-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    background: linear-gradient(135deg, #4c1d95 0%, #4338ca 100%);
    border-radius: 10px;
    color: #ffffff;
    flex-shrink: 0;
    box-shadow: 0 2px 10px rgba(139, 92, 246, 0.3);
  }

  .brand-text {
    display: flex;
    flex-direction: column;
  }

  .brand-title {
    font-size: 1.05rem;
    font-weight: 700;
    letter-spacing: -0.02em;
    color: var(--text-primary);
    line-height: 1.2;
  }

  .brand-subtitle {
    font-size: 0.7rem;
    color: var(--text-muted);
    line-height: 1.2;
    margin-top: 2px;
  }

  .header-center {
    display: flex;
    align-items: center;
    gap: 1.25rem;
    flex: 1;
    max-width: 600px;
    justify-content: center;
  }

  .search-box {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.45rem 0.85rem;
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-full);
    width: 100%;
    max-width: 260px;
    transition: all var(--transition-fast);
  }

  .search-box:focus-within {
    border-color: var(--accent-primary);
    background: var(--bg-card-hover);
    box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.15);
  }

  .search-box svg {
    color: var(--text-muted);
    flex-shrink: 0;
  }

  .search-box input {
    background: none;
    border: none;
    color: var(--text-primary);
    font-size: 0.825rem;
    width: 100%;
    outline: none;
  }

  .search-box input::placeholder {
    color: var(--text-muted);
  }

  .nav-links {
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }

  .nav-link {
    display: inline-flex;
    align-items: center;
    padding: 0.45rem 0.85rem;
    font-size: 0.85rem;
    font-weight: 500;
    color: var(--text-secondary);
    border-radius: var(--radius-sm);
    text-decoration: none;
    transition: all var(--transition-fast);
  }

  .nav-link:hover {
    color: var(--text-primary);
    background: var(--bg-card-hover);
  }

  .nav-link.active {
    color: var(--accent-primary);
    background: rgba(139, 92, 246, 0.12);
    font-weight: 600;
  }

  .header-right {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    flex-shrink: 0;
  }

  @media (max-width: 900px) {
    .site-header {
      padding: 0.65rem 1rem;
      gap: 0.75rem;
    }

    .brand-subtitle {
      display: none;
    }

    .brand-title {
      font-size: 0.95rem;
    }

    .search-box {
      max-width: 180px;
    }
  }

  @media (max-width: 680px) {
    .site-header {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 8px;
    }

    .site-brand { gap: 8px; }
    .brand-icon { width: 28px; height: 28px; }
    .brand-title { font-size: 0.85rem; }
    .header-right { grid-column: 2; grid-row: 1; gap: 8px; }
    .header-center { display: contents; }

    .search-box {
      display: none;
    }

    .nav-links {
      grid-row: 2;
      grid-column: 1 / -1;
      justify-content: center;
      border-top: 1px solid var(--border-subtle);
      padding-top: 4px;
      gap: 0;
    }

    .nav-link {
      padding: 0.4rem 0.6rem;
      min-height: 44px;
      font-size: 0.8rem;
    }
  }
</style>
